// 피드 맨 위의 쓰기 상자 — 제목 · 꼭 적는 칸 · 본문을 적고 [게시]를 눌러야 서버로 간다(표의 새 줄과 달리 다 쓴 뒤 한 번에).
//   writeBox(host, { noun, icon { icon, tone }, me 쓰는 사람 이름, title 제목 열(제목을 안 적는 자료면 없음 — 저절로 정해지는 이름, 대표 261225), meta [열 — 꼭 적는 칸과 세부], body 본문 열(없을 수 있음), need [열쇠], fit() → 미리 넣을 값, why() → 지금 쓸 수 없는 까닭, input(놓을 자리, 열 선언, 효과 받는 함수) 입력기 여는 함수, narrow(열, 값 읽는 함수) 적은 값에 따라 갈리는 선택지, post(값들), notice(글) }) → { destroy }
// 규칙 · 모양 원본: 서버 저장소 docs/기준/화면/보기-어긋남-261219.md 19장(쓰기 상자 — 제목 전까지 게시 흐림 · 빠진 것은 왼쪽 안내 한 줄)
import { css, style } from "../core/dom.js?v=c6384263";
import { josa } from "../core/josa.mjs?v=c6384263";
import { people } from "../icons/avatar.js?v=c6384263";
import { rowIcon } from "../icons/rowicon.js?v=c6384263";
export const writeCss = css`
.bw{display:flex;flex-direction:column}
.bw-in{display:flex;gap:var(--간격-칸여백);padding:var(--간격-묶음) var(--간격-틀) var(--간격-기본)}
.bw-in>.ri{align-self:flex-start;height:var(--크기-34)}   /* 아이콘은 제목 줄 옆(대표 261225) */
.bw-h{display:flex;align-items:center;gap:var(--간격-칸여백)}
.bw-h>.bw-c{flex:1;min-width:0}
.bw-n{flex:1;padding-left:var(--간격-기본);line-height:var(--크기-34);font-weight:var(--굵기-600)}
.bw-h,.bw-m,.bw-f>.bw-c{margin-left:calc(var(--간격-기본) * -1)}   /* 글이 제목 줄 시작선에 맞게 입력칸 여백만큼 */
.bw-c{position:relative}
.bw-c>:is(.in-t,.pk,.dt),.bw-c .in-lt-v,.bw-c .in-lt-a{padding-left:var(--간격-기본);padding-right:var(--간격-기본)}
.bw-c.t>.in-t.on,.bw-f>.bw-c>.in-lt:not(.err) .in-lt-a{box-shadow:none;resize:none}   /* 적는 동안 테두리 없음(대표 261223) */
.bw-f>.bw-c :is(.in-lt-v,.in-lt-a){min-height:calc(3lh + var(--간격-5) * 2)}   /* 내용은 처음부터 세 줄 자리(대표 261223) */
.bw-f>.bw-c>hada-doc{box-sizing:border-box;min-height:calc(3lh + var(--간격-5) * 2);padding:var(--간격-5) var(--간격-기본)}
.bw-f>.bw-c .in-lt-v{justify-content:flex-start;line-height:var(--줄높이-긴글)}
.bw-m{display:flex;flex-wrap:wrap;align-items:center;gap:var(--간격-붙임)}
.bw-m>.bw-c{border:var(--선-1) solid transparent;border-radius:var(--모서리-4);font-size:var(--글자-12);color:var(--회색-5)}
.bw-m>.bw-c>.dt{color:inherit}
.bw-m>.bw-c:hover{background:var(--바탕-종이)}
.bw-m>.bw-c>:is(.pk,.dt){min-height:var(--크기-28);font-size:inherit}
.bw-m>.bw-c.need{border:var(--선-점선);border-color:var(--주황-5)}
.bw-m>.bw-c.need .pk-ph{font-weight:var(--굵기-600);color:var(--주황-7)}
.bw-c.t .in-t{height:var(--크기-34);font-size:var(--글자-22);font-weight:var(--굵기-700)}
.bw-c.t .in-t::placeholder{color:var(--쓰기-자리글)}
.bw-b{display:flex;align-items:center;justify-content:flex-end;gap:var(--간격-기본);height:var(--크기-56);padding:0 var(--간격-틀);border-top:var(--선-구분);font-size:var(--글자-13);color:var(--회색-6)}
.bw-b>span{margin-right:auto;word-break:keep-all}
.bw-b>button{flex:none;height:var(--크기-36);padding:0 var(--간격-묶음);border:0;border-radius:var(--모서리-4);background:transparent;font-family:inherit;font-size:var(--글자-14);color:var(--회색-7);white-space:nowrap;cursor:pointer}
.bw-b>.go{background:var(--강조);font-weight:var(--굵기-600);color:var(--회색-1)}
.bw-b>.go:disabled{background:var(--회색-2);color:var(--회색-6);cursor:default}
`;
export function writeBox(host, o) {
  style(writeCss); let V = {}, L = [], live = {};   /* live = 치는 동안의 글(칸을 벗어나기 전) — 게시 단추가 치는 순간 켜지게 */
  const cols = (o.title ? [Object.assign({ cls: "t" }, o.title)] : []).concat(o.meta, o.body ? [o.body] : []), wide = o.meta.length ? '<div class="bw-m"></div>' : "";
  host.innerHTML = '<div class="bw" data-part="쓰기 상자"><div class="bw-in">' + rowIcon(o.icon) + '<div class="bw-f">' + '<div class="bw-h">' + (o.title ? "" : '<b class="bw-n">새 ' + o.noun + "</b>") + '<span class="bd-who">' + people(o.me) + "</span></div>" + wide + '</div></div><div class="bw-b"><span role="status"></span><button type="button" data-w="no">취소</button><button type="button" class="go" data-w="go">게시</button></div></div>';
  const f = host.querySelector(".bw-f"), top = host.querySelector(".bw-h"), m = host.querySelector(".bw-m"), say = host.querySelector(".bw-b>span"), go = host.querySelector(".go"), no = go.previousElementSibling, empty = (k) => { const v = k in live ? live[k] : V[k]; return v == null || String(v).trim() === ""; };
  function sync() { const miss = o.need.filter(empty).map((k) => cols.find((c) => c.key === k).label), on = cols.some((c) => !empty(c.key)); L.forEach((x) => x.el.classList.toggle("need", o.need.includes(x.key) && empty(x.key))); go.disabled = miss.length > 0; no.hidden = !on; say.textContent = miss.length ? miss.join(" · ") + josa(miss[miss.length - 1], "을", "를") + " 적으면 게시할 수 있습니다" : ""; }
  function fresh() {
    L.forEach((x) => { x.inp.destroy(); x.el.remove(); }); live = {}; V = o.fit();
    L = cols.map((c) => { const el = document.createElement("div"); el.className = "bw-c " + (c.cls || ""); el.onclick = () => { const x = L.find((y) => y.el === el).inp; if (x.view().mode !== "edit") x.send({ type: "open" }); };   /* 쓰는 상자라 한 번 누르면 바로 적음 */
      if (o.meta.includes(c)) m.append(el); else if (c.cls) top.prepend(el); else f.append(el);
      return { key: c.key, el, inp: o.input(el, Object.assign({}, c, c.split && o.narrow(c.key, (k) => (k in live ? live[k] : V[k])), { v: V[c.key] == null ? "" : V[c.key], ph: c.cls ? "제목" : c === o.body ? "내용을 입력하세요" : c.label }), (fx) => { if (fx.t === "save") { V[c.key] = fx.v; delete live[c.key]; sync(); } else if (fx.t === "enter" && c.doc) { if (!go.disabled) go.click(); } else if (fx.t === "notice") o.notice(fx.text); }) }; }); sync();
  }
  const doc = o.body && o.body.doc && o.tools, inDoc = (e) => { if (e.target.tagName === "HADA-DOC") o.tools(e.target); };
  const click = (e) => { const b = e.target.closest("[data-w]"); if (!b) return; if (doc) o.tools(null); if (b === no) return fresh(); const ed = host.querySelector("hada-doc"); if (ed && ed.busy) return o.notice("사진 · 파일을 올리는 중입니다. 잠시 뒤 게시해 주세요."); const why = o.why(); if (why) return o.notice(why); live = {}; const v = Object.fromEntries(Object.entries(V).filter(([k]) => !empty(k))); fresh(); o.post(v); };
  const typed = (e) => { const x = L.find((y) => y.el.contains(e.target)); if (x && e.target.tagName === "HADA-DOC") { live[x.key] = x.inp.now(); sync(); } else if (x && (x.el.classList.contains("t") || e.target.tagName === "TEXTAREA")) { live[x.key] = e.target.value; sync(); } };
  host.addEventListener("click", click); host.addEventListener("input", typed); if (doc) host.addEventListener("focusin", inDoc); fresh();
  return { destroy() { host.removeEventListener("click", click); host.removeEventListener("input", typed); if (doc) { host.removeEventListener("focusin", inDoc); o.tools(null); } L.forEach((x) => x.inp.destroy()); } };
}
