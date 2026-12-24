// 칸 격자 — 눌러서 켜고 끄는 칸들을 그리는 마스터 하나. 무엇의 칸인지 모른다(진도 칸 · 루틴 체크가 같이 씀).
//   cellBoard(host, D, { row 주인 줄, first 묶음의 첫 것인가, run 일을 메뉴 표의 되돌리기로 보냄(view/page.js runJob), notice }) → { editing(), destroy() }
//     D = { title, live(주인 줄) → { m, off() } }(server/side-rows.mjs shared) · m = { state(), load(), watch(fn), ways [표기 — 첫째가 한 번 눌러 켜는 것], cells() [{ k, t 번호 글, name 이름, state, tip, lock 고칠 수 없는 까닭 }], say() 위의 한 줄, none 칸이 없을 때의 글, set([{ k, was, v }], run), adds 더 찾아 넣는 칸(없어도 됨) { ph 흐린 글, empty() 고를 것이 없을 때의 까닭(없어도 됨), opts() 선택지, pick(값, run) } } · 칸의 g(묶음 이름) = 이름 위에 묶음 머리(누르면 보이는 그 묶음을 모두 켜고 끔) · all = 묶음의 온 수(보이지 않는 것까지, 없으면 보이는 수)
//   누름 = 켜고 끔 · 끌면 지나간 칸 모두(첫 칸을 따라감) · 우클릭 = 표기 고르기 · 화살표로 옮기고 Space · Enter 로 켜고 끔. 이름이 있는 칸이 하나라도 있으면 한 줄에 하나씩
// 표기는 칸을 칠하지 않고 표시로(서버 저장소 docs/결정/제품/진도-칸-체크.md): 첫째 = ✓, 다른 표기 = 가로줄
import { css, esc, put, style } from "../core/dom.js?v=1bb946b6";
import { popMenu } from "../core/menu.js?v=1bb946b6";
import { pickCell, pickInput } from "../inputs/pick-board/draw.js?v=1bb946b6";
import { icon } from "../icons/icon.js?v=1bb946b6";
import { next, plan } from "./logic.mjs?v=1bb946b6";

const boardCss = css`
.ce-t,.ce-s{color:var(--회색-6)}
.ce-t{padding:var(--간격-칸여백) 0 var(--간격-기본)}
.ce-t.top{padding-top:0}
.ce-s{padding-bottom:var(--간격-기본);font-size:var(--글자-12)}
.ce{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--크기-44),1fr));border-top:var(--선-구분);border-left:var(--선-구분);user-select:none}
.ce.list{grid-template-columns:1fr;border-left:0}
.ce-b{height:var(--크기-40);margin:0;padding:0 var(--간격-붙임);border:0;border-right:var(--선-구분);border-bottom:var(--선-구분);background:transparent;font:inherit;font-size:var(--글자-12);color:var(--회색-6);display:flex;align-items:center;justify-content:center;gap:var(--간격-1);cursor:pointer;outline:none}
.ce.list .ce-b{justify-content:flex-start;gap:var(--간격-기본);border-right:0;padding:0}
.ce-b:hover,.ce-b:focus-visible{background:var(--바탕-종이)}
.ce-b.pick{background:var(--강조-연한바탕)}
.ce-n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left;font-size:var(--글자꼴-본문-크기);color:var(--회색-9)}
.ce-m{flex:none;display:inline-flex;align-items:center;justify-content:center;color:var(--초록-6);font-weight:var(--굵기-500)}
.ce.list .ce-m{width:var(--크기-20);height:var(--크기-20);border:var(--선-테두리);border-radius:var(--모서리-4)}
.ce-m.half{color:var(--강조)}
.ce-g{grid-column:1/-1;box-sizing:border-box;height:var(--크기-36);margin:0;padding:0;border:0;border-bottom:var(--선-구분);background:transparent;display:flex;align-items:center;gap:var(--간격-기본);font:inherit;font-size:var(--글자-12);color:var(--회색-6);cursor:pointer}
.ce-g:hover,.ce-g:focus-visible{color:var(--회색-9);outline:none}
.ce-a{position:relative;border:var(--선-테두리);border-radius:var(--모서리-4);margin-bottom:var(--간격-기본)}
.ce-a:focus-within{border-color:var(--강조)}
`;
export function cellBoard(host, D, o) {
  style(boardCss);
  const live = D.live(o.row), m = D.lock ? Object.assign({}, live.m, { adds: null }) : live.m, C = () => m.cells(); let drag = null, cur = 0, dead = false;   /* drag = { from, to 칸 차례, v 바꿀 표기 } */
  host.innerHTML = (D.title ? '<div class="ce-t' + (o.first ? " top" : "") + '">' + esc(D.title) + "</div>" : "") + '<div class="ce-s" role="status"></div>' + (m.adds ? '<div class="ce-a"></div>' : "") + '<div data-part="칸 격자"></div>';
  const say = host.querySelector(".ce-s"), box = host.lastElementChild, part = (d) => [Math.min(d.from, d.to), Math.max(d.from, d.to)], at = (e) => { const b = e.target.closest && e.target.closest(".ce-b"); return b && box.contains(b) ? +b.dataset.i : -1; };
  function draw() {
    if (dead) return; const L = m.state() === "ok" ? C() : [], list = L.some((c) => c.name), [a, z] = drag ? part(drag) : [-1, -1], had = box.contains(document.activeElement); cur = Math.min(cur, Math.max(0, L.length - 1));
    say.textContent = m.state() === "no" ? "읽지 못했습니다" : m.state() !== "ok" ? "" : L.length ? m.say() : m.none(); box.className = L.length ? "ce" + (list ? " list" : "") : "";
    const head = (c, i) => { if (!c.g || (i && L[i - 1].g === c.g)) return ""; const G = L.filter((x) => x.g === c.g), n = G.filter((x) => x.state === m.ways[0]).length; return '<button type="button" class="ce-g" data-g="' + esc(c.g) + '" title="' + (n === G.length ? "모두 풀기" : "모두 고르기") + '">' + pickCell({ opts: [c.head] }, c.g) + "<span>" + n + "/" + (c.all || G.length) + "</span></button>"; };
    put(box, L.map((c, i) => head(c, i) + '<button type="button" class="ce-b' + (i >= a && i <= z ? " pick" : "") + '" data-i="' + i + '" tabindex="' + (i === cur ? 0 : -1) + '" title="' + esc(c.tip) + '" aria-pressed="' + (c.state === m.ways[0]) + '" aria-label="' + esc([c.t, c.name, c.state || "빈 칸"].filter(Boolean).join(" ")) + '">' +
      (list ? '<span class="ce-m' + (c.state && c.state !== m.ways[0] ? " half" : "") + '">' + sign(c) + "</span>" : "") + (c.t ? "<span>" + esc(c.t) + "</span>" : "") + (list ? '<span class="ce-n">' + esc(c.name || "") + "</span>" : c.state ? '<span class="ce-m' + (c.state !== m.ways[0] ? " half" : "") + '">' + sign(c) + "</span>" : "") + "</button>").join(""));
    if (had && B()[cur]) B()[cur].focus({ preventScroll: true });
  }
  const B = () => box.querySelectorAll(".ce-b"), sign = (c) => (c.state === m.ways[0] ? icon("check", 14, 2) : c.state ? "―" : "");
  function set(L, v) { if (D.lock) return o.notice(D.lock); const p = plan(L, v); if (p.locked) o.notice(p.locked); if (p.edits.length) m.set(p.edits, o.run); }
  const flip = (i) => { const c = C()[i]; if (c) set([c], next(c, m.ways[0])); };
  function menu(i, x, y) {
    const c = C()[i], [a, z] = drag ? part(drag) : [i, i], L = i >= a && i <= z ? C().slice(a, z + 1) : [c]; if (!c) return;
    popMenu({ label: c.t + " 칸 메뉴", x, y, items: m.ways.map((w) => ({ k: w, icon: w === m.ways[0] ? "check" : "edit", label: w, on: L.every((q) => q.state === w) })).concat({ k: "", icon: "x", label: "풀기", off: L.every((q) => !q.state), line: true }), pick: (v) => set(L, v) });
  }
  box.addEventListener("pointerdown", (e) => { const i = at(e); if (i < 0 || e.button) return; cur = i; if (e.pointerType === "mouse") drag = { from: i, to: i, v: next(C()[i], m.ways[0]) }; });
  const move = (e) => { if (!drag) return; const i = at(e); if (i >= 0 && i !== drag.to) { drag.to = i; draw(); } }, up = (e) => { if (!drag) return; const d = drag; drag = null; if (d.from === d.to && !box.querySelector(".pick")) return; /* 한 칸만 눌렀으면 click 이 함 — 여기서 다시 그리면 눌린 칸이 바뀌어 click 이 오지 않음 */ if (d.from !== d.to && e.type === "pointerup") { const [a, z] = part(d); set(C().slice(a, z + 1), d.v); } draw(); };
  document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
  box.addEventListener("click", (e) => { const i = at(e), g = e.target.closest(".ce-g"); if (i >= 0) { cur = i; flip(i); } else if (g) { const G = C().filter((c) => c.g === g.dataset.g); set(G, G.every((c) => c.state === m.ways[0]) ? "" : m.ways[0]); } });
  const find = m.adds && pickInput(host.querySelector(".ce-a"), { opts: m.adds.opts, empty: m.adds.empty, ph: m.adds.ph, label: m.adds.ph, find: true, sys: false }, (f) => { if (f.t === "save" && f.v) { m.adds.pick(f.v, o.run); setTimeout(() => dead || find.send({ type: "set", v: "" }), 0); } else if (f.t === "notice") o.notice(f.text); });
  box.addEventListener("contextmenu", (e) => { const i = at(e); if (i < 0) return; e.preventDefault(); e.stopPropagation(); const r = B()[i].getBoundingClientRect(); menu(i, e.clientX || r.left, e.clientY || r.bottom); });
  box.addEventListener("keydown", (e) => {
    if (at(e) >= 0) cur = at(e);
    const wide = Math.max(1, Math.round(box.clientWidth / (B()[0] ? B()[0].offsetWidth : 1))), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -wide, ArrowDown: wide }[e.key]; if (!d || e.altKey || e.ctrlKey || e.metaKey) { if (/^( |Enter)$/.test(e.key)) e.stopPropagation(); return; }
    e.preventDefault(); e.stopPropagation(); if (B()[cur + d]) { cur += d; draw(); B()[cur].focus(); }
  });
  if (find) host.querySelector(".ce-a").addEventListener("click", (e) => { if (!e.target.closest(".pk-pop") && !find.view().open) find.send({ type: "focus" }), find.send({ type: "open" }); });   /* 한 번에 엶 */
  const off = m.watch(draw), t = setTimeout(() => m.load(), STAY); draw();
  return { editing: () => !!drag || !!(find && find.view().open), destroy() { dead = true; if (find) find.destroy(); clearTimeout(t); off(); live.off(); document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); } };
}
const STAY = 200;   /* 이만큼 머문 줄만 읽음(ms) — view/sub-list.js 와 같음 */
