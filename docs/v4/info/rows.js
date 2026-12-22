// 정보 줄 묶음 — 그리기 층. "이름 | 값" 줄을 그리고, 줄마다 입력기 하나를 값 자리에 놓는다. 작동 층(logic.mjs)의 효과를 처리한다.
//   infoRows(box, o) → { mark(줄 열쇠), cur() 고른 줄, refresh(), editing(), destroy() }
//     box = 줄들이 들어갈 상자(굴림 · 여백은 자리 몫). o = { title 구역 제목, nar 좁은 꼴(보조창), rows [{ key, label, … 입력기에 그대로 넘길 값(kind · ro · roKind …) }],
//       value(줄 열쇠) → 저장된 값, input(값 자리, 넘길 값, 효과 받는 함수) → { send, view, el, destroy } 입력기 여는 함수, save(줄 열쇠, 값), }
//   정보 줄은 어떤 입력기인지 모른다 — input 으로 받은 것에 이벤트(press · focus · blur · set)를 넣고 효과만 받는다.
//   mark = 밖에서 그 줄을 고른 꼴로(표 칸을 누르면 그 칸의 줄) · refresh = 밖에서 값이 바뀜(표 · 다른 자리에서 고침)
// 모양 원본: tools/parts/tpl/info-rows.html(.ifr 줄 높이 36 · 이름 칸 108 / 좁은 꼴 88 · 값 칸 292 · 줄 고른 바탕 · 구역 제목) · tools/menus/parts/info-lib.js(빈 값 '비어 있음')
import { css, esc, style } from "../core/dom.js";
import * as L from "./logic.mjs";

export const infoCss = css`
.if{display:flex;flex-direction:column;font-family:var(--글꼴-기본);font-size:var(--글자-14);color:var(--회색-9)}
.if-h{padding:var(--간격-붙임) 0 var(--간격-기본);font-weight:var(--굵기-600);color:var(--강조)}
.if-r{display:flex;align-items:flex-start;column-gap:var(--간격-붙임);box-sizing:content-box;min-height:var(--크기-36);max-width:calc(var(--정보-이름-폭) + var(--간격-칸여백) + var(--정보-값-폭) + var(--간격-틀));padding:0 var(--간격-기본);margin:0 calc(var(--간격-기본) * -1);border-radius:var(--모서리-6);cursor:pointer}
.if-r.on{background:var(--강조-연한바탕)}
.if-l{width:var(--정보-이름-폭);flex:none;min-height:var(--크기-36);display:flex;align-items:center;color:var(--회색-6);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.if-v{position:relative;flex:0 1 calc(var(--정보-값-폭) + var(--간격-기본));min-width:0}
.if.nar .if-r{max-width:none}
.if.nar .if-l{width:var(--정보-이름-폭-좁은)}
.if.nar .if-v{flex:1 1 0;margin-right:var(--간격-틀)}
.if-why{padding:0 0 var(--간격-붙임) calc(var(--정보-이름-폭) + var(--간격-칸여백));font-size:var(--글자꼴-세부설명-크기);line-height:var(--글자꼴-세부설명-줄높이);color:var(--회색-6)}
.if.nar .if-why{padding-left:calc(var(--정보-이름-폭-좁은) + var(--간격-칸여백))}
`;

export function infoRows(box, o) {
  style(infoCss);
  const R = new Map();   /* 줄 열쇠 → { el, inp, v } */
  let s = L.init({ rows: o.rows.map((r) => r.key) }), whyEl = null, dead = false;
  box.innerHTML = '<section class="if' + (o.nar ? " nar" : "") + '" aria-label="' + esc(o.title || "") + '">' + (o.title ? '<div class="if-h">' + esc(o.title) + "</div>" : "") +
    o.rows.map((r, i) => '<div class="if-r" data-if="' + i + '"><span class="if-l" title="' + esc(r.label) + '">' + esc(r.label) + '</span><div class="if-v"></div></div>').join("") + "</section>";
  const sec = box.firstChild;
  const modeOf = (x) => x.inp.view().mode;

  function paint() {
    const v = L.view(s);
    v.rows.forEach((q) => { const x = R.get(q.key); x.el.classList.toggle("on", !!modeOf(x)); });
    const w = v.rows.find((q) => q.why);
    if (w) { if (!whyEl) { whyEl = document.createElement("div"); whyEl.className = "if-why"; whyEl.setAttribute("role", "status"); } whyEl.textContent = w.why; R.get(w.key).el.after(whyEl); }
    else if (whyEl) { whyEl.remove(); whyEl = null; }
  }
  function apply(fx, e) {
    for (const f of fx) {
      const x = f.row != null ? R.get(f.row) : null;
      if (f.t === "eat") { if (e && e.preventDefault) e.preventDefault(); }
      else if (f.t === "save") { x.v = f.v; o.save(f.row, f.v); }
      else if (f.t === "unmark") { if (modeOf(x) && document.activeElement !== x.inp.el) x.inp.send({ type: "blur" }); }   /* 포커스 없이 고른 꼴이던 줄 */
      else if (f.t === "focus") { if (!modeOf(x)) x.inp.send({ type: "focus" }); if (!f.soft) x.inp.el.focus({ preventScroll: true }); }
      else if (f.t === "show") x.el.scrollIntoView({ block: "nearest" });
    }
  }
  function send(ev, e) { if (dead) return; const r = L.on(s, ev); s = r.s; apply(r.fx, e); paint(); }

  o.rows.forEach((r, i) => {
    const el = sec.querySelector('[data-if="' + i + '"]'), host = el.lastChild, v0 = o.value(r.key);
    const x = { el, v: v0, inp: null };
    R.set(r.key, x);
    x.inp = o.input(host, Object.assign({}, r, { v: v0, label: r.label, ph: "비어 있음", size: "기본" }), (f) => send({ type: "fx", row: r.key, f }));
    /* 누름: 한 번 = 고름 · 고른 줄을 한 번 더 = 입력. 입력 중이 아니면 브라우저가 먼저 포커스를 주지 않게(포커스 = 고름이라 첫 누름이 바로 입력이 됨) */
    el.addEventListener("mousedown", (e) => { if (e.button === 0 && modeOf(x) !== "edit") e.preventDefault(); });
    el.addEventListener("click", () => { if (modeOf(x) === "edit") return; x.inp.send({ type: "press" }); if (modeOf(x)) send({ type: "in", row: r.key }); });
    el.addEventListener("keydown", (e) => { if (modeOf(x) === "sel" && !e.defaultPrevented && !e.isComposing) send({ type: "key", row: r.key, key: e.key }, e); else paint(); });
    el.addEventListener("focusin", () => send({ type: "in", row: r.key }));
    el.addEventListener("focusout", () => setTimeout(paint, 0));
    el.addEventListener("input", paint);
  });
  paint();

  return {
    mark(key) { if (R.has(key)) send({ type: "mark", row: key }); },
    refresh() { R.forEach((x, key) => { const v = o.value(key); if (v !== x.v && modeOf(x) !== "edit") { x.v = v; x.inp.send({ type: "set", v }); } }); paint(); },
    cur: () => s.cur,
    editing: () => [...R.values()].some((x) => modeOf(x) === "edit"),
    destroy() { dead = true; R.forEach((x) => x.inp.destroy()); box.innerHTML = ""; },
  };
}
