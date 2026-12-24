// 댓글 — 줄 하나의 댓글 방을 그 자리에서 읽고 쓴다. 피드(최근 둘만 · 말풍선을 누르면 쓰는 칸)와 보조창(모두 · 쓰는 칸이 늘 열림)이 같이 씀.
//   talk(host, { at { m 방, off() }(server/thread.mjs), count 읽기 전에 보일 수, me 내 이름, notice, full 모두 보임 }) → { editing(), destroy() }
//   키: Enter 보내기 · Shift+Enter 줄바꿈 · Esc 답글 풀기 → 쓰는 칸 닫기
// 모양 원본: 서버 저장소 docs/기준/화면/시안/보기-시안-41판.html 피드(cm2 · cmBox) · 규칙: 보기-어긋남-261219.md 19장
import { ask } from "../core/ask.js?v=250b06ea";
import { css, esc, put, style } from "../core/dom.js?v=250b06ea";
import { avatar } from "../icons/avatar.js?v=250b06ea";
import { icon } from "../icons/icon.js?v=250b06ea";
import { LIKE, tree } from "../server/thread.mjs?v=250b06ea";
const talkCss = css`
.tk{display:flex;flex-direction:column;gap:var(--간격-칸여백);cursor:default;font-size:var(--글자-14);color:var(--회색-9)}
.tk [hidden]{display:none}
.tk button{font-family:inherit;border:0;background:transparent;cursor:pointer;border-radius:var(--모서리-4)}
.tk-o{align-self:flex-start;display:flex;align-items:center;gap:var(--간격-기본);height:var(--크기-32);margin-left:calc(var(--간격-기본) * -1);padding:0 var(--간격-기본);color:var(--회색-6)}
.tk-o[aria-expanded="true"]{color:var(--강조)}
.tk-p{display:inline-flex;margin-left:var(--간격-붙임)}
.tk-p>.av{box-shadow:0 0 0 var(--선-굵게) var(--회색-1)}
.tk-p>.av+.av{margin-left:calc(var(--간격-6) * -1)}
[aria-expanded="true"]>.tk-p{visibility:hidden}
.tk-o:hover,.tk-a>button:hover{background:var(--회색-2);color:var(--회색-9)}
.tk-l{display:flex;flex-direction:column;gap:var(--간격-칸여백);padding:var(--간격-붙임) 0 0 var(--간격-칸여백);border-left:var(--선-굵게) solid var(--회색-2)}
.tk-l:empty{display:none}
.tk.full .tk-l{padding:0;border:0}
.tk-c{display:flex;gap:var(--간격-기본);min-width:0}
.tk-c.re{margin-left:var(--크기-30)}
.tk-c.ok .tk-t{color:var(--회색-6)}
.tk-m{flex:1;min-width:0}
.tk-h{display:flex;align-items:baseline;gap:var(--간격-기본);color:var(--회색-5)}
.tk-h>b{font-weight:var(--굵기-700);color:var(--회색-9)}
.tk-ok{color:var(--초록-6)}
.tk-t{line-height:1.6;color:var(--회색-8);white-space:pre-wrap;overflow-wrap:anywhere}
.tk-a{display:flex;gap:var(--간격-붙임);margin:var(--간격-붙임) 0 0 calc(var(--간격-6) * -1)}
.tk-a>button{display:flex;align-items:center;gap:var(--간격-붙임);height:var(--크기-26);padding:0 var(--간격-기본);font-size:var(--글자-12);color:var(--회색-6)}
.tk-a>button.on{color:var(--강조)}
.tk-a>.tk-ok{color:var(--초록-6)}
.tk .tk-more{align-self:flex-start;padding:0;font-size:inherit;color:var(--회색-6)}
.tk .tk-more:hover{color:var(--회색-9);text-decoration:underline}
.tk-w{display:flex;align-items:flex-end;gap:var(--간격-기본);margin-left:var(--간격-붙임);padding:var(--간격-6) var(--간격-기본);border-radius:var(--모서리-4);background:var(--댓글칸-바탕);cursor:text}
.tk-w:focus-within{outline:var(--선-1) solid var(--강조);background:var(--회색-1)}
.tk-w>.av{margin-bottom:var(--간격-5)}
.tk-in{flex:1;min-width:0}
.tk-in>textarea{display:block;width:100%;height:var(--h);min-height:var(--크기-32);max-height:var(--크기-160);box-sizing:border-box;margin:0;padding:var(--간격-6) var(--간격-붙임);border:0;outline:none;resize:none;background:transparent;font:inherit;line-height:var(--크기-20);color:inherit;caret-color:var(--강조)}
.tk-re{display:inline-flex;align-items:center;gap:var(--간격-붙임);padding:0 var(--간격-6);border-radius:var(--모서리-4);background:var(--강조-연한바탕);font-size:var(--글자-12);color:var(--강조)}
.tk .tk-go{height:var(--크기-30);margin-bottom:var(--간격-1);padding:0 var(--간격-칸여백);background:var(--강조);font-size:inherit;color:var(--회색-1)}
.tk .tk-go:disabled{background:var(--회색-2);color:var(--회색-6);cursor:default}
`;
const LAST = 2, two = (n) => String(n).padStart(2, "0");
const when = (at) => { const d = new Date(at), y = d.getFullYear(), h = d.getHours(); if (d.toDateString() === new Date().toDateString()) return (h < 12 ? "오전 " : "오후 ") + (h % 12 || 12) + ":" + two(d.getMinutes());
  return (y === new Date().getFullYear() ? "" : y + ".") + two(d.getMonth() + 1) + "." + two(d.getDate()) + " " + two(h) + ":" + two(d.getMinutes()); };
const nameOf = (x) => x.author || "직원", btn = (act, say, cls, more) => '<button type="button" data-tk="' + act + '" class="' + (cls || "") + '"' + (more || "") + ">" + say + "</button>";
function one(x, re, done) {
  const n = (x.reactions || {})[LIKE] || 0, mine = (x.my_reactions || []).includes(LIKE);
  return '<div class="tk-c' + (re ? " re" : "") + (done ? " ok" : "") + '" data-id="' + esc(x.id) + '">' + avatar(nameOf(x), true) + '<div class="tk-m"><div class="tk-h"><b>' + esc(nameOf(x)) + "</b><span>" + when(x.at) + (x.edited_at ? " · 수정됨" : "") + "</span>" + (done && !re ? '<span class="tk-ok">해결됨</span>' : "") + '</div><div class="tk-t">' + esc(x.body) + '</div><div class="tk-a">' +
    btn("like", icon("smile", 14) + (n || ""), mine ? "on" : "", ' aria-pressed="' + mine + '" aria-label="' + LIKE + (n ? " " + n : "") + '" title="' + LIKE + '"') + (done ? "" : btn("reply", "답글")) + (re ? "" : btn("done", done ? "해결 취소" : "해결", done ? "" : "tk-ok")) + (x.can_delete ? btn("drop", "삭제") : "") + "</div></div></div>";
}
export function talk(host, o) {
  style(talkCss); const m = o.at.m; let open = !!o.full, all = !!o.full, re = null, busy = false, dead = false;
  host.innerHTML = '<div class="tk' + (o.full ? " full" : "") + '" data-part="댓글">' + (o.full ? "" : btn("open", "", "tk-o")) + '<div class="tk-l"></div><div class="tk-w">' + avatar(o.me, true) + '<div class="tk-in"><span></span><textarea rows="1" maxlength="2000" aria-label="댓글 달기" placeholder="댓글 달기" title="Enter 보내기 · Shift+Enter 줄바꿈"></textarea></div>' + btn("send", "게시", "tk-go") + "</div></div>";
  const box = host.firstChild, tgl = box.querySelector(".tk-o"), list = box.querySelector(".tk-l"), pad = box.querySelector(".tk-w"), inp = pad.querySelector("textarea"), chip = inp.previousElementSibling, go = pad.lastElementChild;
  function draw() {
    if (dead) return; const R = m.rows(), ok = m.state() === "ok", n = ok ? R.length : o.count, tops = tree(R), show = all ? tops : tops.slice(-LAST), hid = R.length - show.reduce((a, q) => a + 1 + q.re.length, 0);
    if (tgl) { put(tgl, icon("talk", 18, 1.8) + (n ? "<span>" + n + "</span>" : "") + (R.length ? '<span class="tk-p">' + [...new Set(R.map(nameOf))].slice(0, 3).map((x) => avatar(x, true)).join("") + "</span>" : "")); tgl.setAttribute("aria-label", n ? "댓글 " + n : "댓글 달기"); tgl.setAttribute("aria-expanded", String(open)); }
    put(list, m.state() === "no" ? '<div class="tk-h" role="status">' + esc(m.why() || "댓글을 읽지 못했습니다") + "</div>" : (hid ? btn("all", "이전 댓글 " + hid + "개 더 보기", "tk-more") : "") + show.map((q) => { const done = !!q.x.resolved_at; return one(q.x, false, done) + q.re.map((x) => one(x, true, done)).join(""); }).join(""));
    pad.hidden = !open; put(chip, re ? '<span class="tk-re">' + esc(nameOf(re)) + "에게 답글" + btn("nore", icon("x", 12, 2), "", ' aria-label="답글 취소"') + "</span>" : ""); go.disabled = busy || !inp.value.trim();
  }
  const fit = () => { inp.style.setProperty("--h", "auto"); inp.style.setProperty("--h", inp.scrollHeight + "px"); };
  const tell = (r) => { if (!r.ok && !dead) o.notice(r.why); return r.ok; };
  async function send() {
    const v = inp.value.trim(); if (!v || busy) return; busy = true; draw(); const ok = tell(await m.post(v, re && (re.reply_to || re.id))); busy = false; if (dead) return;
    if (ok) { inp.value = ""; re = null; fit(); } draw();
  }
  const set = (on) => { open = on; re = null; draw(); if (on) { m.load(); inp.focus(); } };
  const ACT = {
    open: () => set(!open), all: () => { all = true; draw(); }, send, nore: () => { re = null; draw(); inp.focus(); }, like: (x) => m.react(x.id).then(tell), done: (x) => m.resolve(x.id, !x.resolved_at).then(tell),
    reply: (x) => { re = x; open = true; draw(); inp.focus(); },
    drop: async (x) => { const n = m.rows().filter((y) => y.reply_to === x.id).length; if (await ask({ title: "댓글 삭제", sub: (n ? "답글 " + n + "개도 같이 지워집니다 · " : "") + "되돌릴 수 없습니다", ok: "삭제" })) tell(await m.drop(x.id)); },
  };
  box.addEventListener("click", (e) => { const b = e.target.closest("[data-tk]"), c = b && b.closest("[data-id]"); if (b) ACT[b.dataset.tk](c && m.rows().find((x) => x.id === c.dataset.id)); else if (e.target.closest(".tk-w")) inp.focus(); });
  inp.addEventListener("input", () => { fit(); go.disabled = busy || !inp.value.trim(); });
  box.addEventListener("keydown", (e) => {
    if (e.isComposing) return; if (e.target === inp && e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
    else if (e.key === "Escape" && (re || (open && !o.full))) { e.preventDefault(); e.stopPropagation(); if (re) ACT.nore(); else { set(false); tgl.focus(); } }
  });
  const off = m.watch(draw), eye = new IntersectionObserver((L) => { if (L.some((x) => x.isIntersecting) && (o.full || o.count)) { eye.disconnect(); m.load(); } }); eye.observe(host); draw();   /* 보이는 방만 읽음 */
  return { editing: () => box.contains(document.activeElement) || !!inp.value.trim(), destroy() { dead = true; eye.disconnect(); off(); o.at.off(); } };
}
