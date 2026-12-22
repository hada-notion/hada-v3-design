// 입력기 ⑧ 시간 격자 — 그리기 층. 작동 층(logic.mjs)의 그릴 값을 닫힌 모습(요약 한 줄) + 판(날 넘기기 · 길이 단추 · 직원 × 시각 격자 · 요약 · 경고 줄)으로 그린다.
//   slotGrid(host, o, cb) → { send(ev), value(), view(), el, destroy() }
//     host = 자리가 주는 상자(position:relative). o = 작동 층 init 에 넘기는 값 그대로 + label · ph · ro(true | 못 고치는 까닭 글)
//     cb(효과) = 자리가 받을 것: save{v:{at, len, who}} · open · close · notice{text}
//   칸 누름 = 시작 · 담당을 정함(바로 save). ← → ↑ ↓ = 칸 옮기기, Enter = 그 칸 고름, Esc · 판 밖 누름 = 닫기.
// 모양 원본: tools/parts/tpl/confirm-box.html 시간 격자 칸(data-fd-slot) · tools/menus/parts/field-lib.js fieldSlot
import { css, style, esc, put, on } from "../../core/dom.js?v=ba819314";
import { icon } from "../../icons/icon.js?v=ba819314";
import { popFace } from "./pop.js?v=ba819314";
import * as L from "./logic.mjs?v=ba819314";

export const slotCss = css`
.in-sg{width:var(--크기-520)}
.in-sg-box{display:flex;flex-direction:column;gap:var(--간격-붙임);min-width:0}
.in-sg-top{display:flex;align-items:center;gap:var(--간격-기본)}
.in-sg-b{box-sizing:border-box;height:var(--크기-28);border:var(--선-테두리);border-radius:var(--모서리-기본);background:var(--bg,var(--회색-1));color:var(--ink,var(--회색-7));cursor:pointer;font-family:inherit;display:flex;align-items:center;justify-content:center}
.in-sg-b.nav{width:var(--크기-28);padding:0}
.in-sg-b.len{padding:0 var(--간격-기본);font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기)}
.in-sg-day{min-width:var(--크기-112);text-align:center;font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기);color:var(--회색-9)}
.in-sg-fill{flex:1}
.in-sg-none{padding:var(--간격-칸여백);font-size:var(--글자꼴-본문-크기);color:var(--회색-6)}
.in-sg-grid{overflow-x:auto;border:var(--선-테두리);border-radius:var(--모서리-기본);padding:var(--간격-붙임);outline-color:var(--강조)}
.in-sg-row{display:grid;grid-template-columns:var(--크기-72);grid-auto-flow:column;grid-auto-columns:minmax(var(--크기-16),1fr);gap:var(--선-1);min-width:max-content}
.in-sg-row+.in-sg-row{margin-top:var(--선-1)}
.in-sg-h{font-size:var(--글자꼴-세부설명-크기);color:var(--회색-6);white-space:nowrap;min-width:0}
.in-sg-who{align-self:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기);color:var(--회색-7)}
.in-sg-c{height:var(--크기-24);padding:0;border:var(--선-1) solid transparent;border-radius:var(--모서리-작은);background-color:var(--bg);cursor:pointer}
.in-sg-c.hatch{background-image:repeating-linear-gradient(135deg,var(--회색-3) 0,var(--회색-3) var(--선-1),transparent var(--선-1),transparent var(--간격-4))}
.in-sg-c.hv{border-color:var(--강조)}
.in-sg-sum{font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기);color:var(--강조-진함)}
.in-sg-warn{font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기);color:var(--주황-7)}
`;
const tone = (name) => "var(--" + name + ")";

export function slotGrid(host, o, cb) {
  style(slotCss);
  o = o || {};
  let s = L.init(o), dead = false;
  const pf = popFace(host, { label: o.label, ph: o.ph, ro: o.ro, kind: "in-sg" }, (f) => {
    if (f.t === "open") { paint(); grid().focus({ preventScroll: true }); }
    if (cb) cb(f);
  });
  const grid = () => pf.body.querySelector(".in-sg-grid");

  function paint() {
    const v = L.view(s);
    pf.face(v.sumOn ? v.sumT : "", v.warnOn ? v.warnT : "");
    if (!pf.isOpen()) return;
    const had = pf.body.contains(document.activeElement) && document.activeElement.closest(".in-sg-grid");
    const head = v.hd.map((h) => '<span class="in-sg-h">' + esc(h.t) + "</span>" + "<span></span>".repeat(h.span - 1)).join("");
    const rows = v.rows.map((r) => '<div class="in-sg-row" role="row"><span class="in-sg-who" role="rowheader">' + esc(r.who) + "</span>" + r.cells.map((c) =>
      '<button type="button" tabindex="-1" class="in-sg-c' + (c.hatch ? " hatch" : "") + (c.hover ? " hv" : "") + '" data-sg="cell" data-wi="' + c.wi + '" data-mi="' + c.mi + '" aria-pressed="' + c.sel + '" title="' + esc(c.tip) + '" aria-label="' + esc(r.who + " " + c.tip) + '" style="--bg:' + tone(c.bg) + '"></button>').join("") + "</div>").join("");
    put(pf.body, '<div class="in-sg-box"><div class="in-sg-top">'
      + '<button type="button" class="in-sg-b nav" data-sg="prev" aria-label="전날">' + icon("left", 16) + "</button>"
      + '<span class="in-sg-day">' + esc(v.dayT) + "</span>"
      + '<button type="button" class="in-sg-b nav" data-sg="next" aria-label="다음날">' + icon("right", 16) + "</button>"
      + '<span class="in-sg-fill"></span>'
      + v.lens.map((n) => '<button type="button" class="in-sg-b len" data-sg="len" data-n="' + n.n + '" aria-pressed="' + n.on + '" style="--bg:' + tone(n.bg) + ";--ink:" + tone(n.ink) + '">' + esc(n.t) + "</button>").join("")
      + "</div>"
      + (v.noneOn ? '<div class="in-sg-none">고를 수 있는 직원이 없습니다</div>' : "")
      + '<div class="in-sg-grid" tabindex="0" role="grid" aria-label="' + esc((o.label ? o.label + " " : "") + "시간 격자") + '"><div class="in-sg-row"><span></span>' + head + "</div>" + rows + "</div>"
      + (v.sumOn ? '<div class="in-sg-sum">' + esc(v.sumT) + "</div>" : "")
      + (v.warnOn ? '<div class="in-sg-warn" role="alert">' + esc(v.warnT) + "</div>" : "")
      + "</div>");
    if (had) grid().focus({ preventScroll: true });
  }
  function send(ev) {
    if (dead || !ev) return;
    const r = L.on(s, ev); s = r.s; paint();
    if (cb) r.fx.forEach((f) => cb(f));
  }
  /* 칸은 누르는 순간 고른다(초점은 격자에 둠 — 이어서 화살표로 옮길 수 있게) */
  on(pf.body, "mousedown", "data-sg", { cell: (t, e) => { e.preventDefault(); grid().focus({ preventScroll: true }); send({ type: "pick", wi: +t.dataset.wi, mi: +t.dataset.mi }); } });
  on(pf.body, "click", "data-sg", { prev: () => send({ type: "day", d: -1 }), next: () => send({ type: "day", d: 1 }), len: (t) => send({ type: "len", n: +t.dataset.n }) });
  pf.body.addEventListener("keydown", (e) => {
    if (!e.target.closest(".in-sg-grid") || !/^(Arrow(Left|Right|Up|Down)|Enter)$/.test(e.key) || e.isComposing) return;
    e.preventDefault(); send({ type: "key", key: e.key });
  });
  paint();

  return { el: host.querySelector(".in-pf"), send, value: () => ({ at: s.at, len: s.len, who: s.who }), view: () => L.view(s),
    destroy() { if (dead) return; dead = true; pf.destroy(); } };
}
