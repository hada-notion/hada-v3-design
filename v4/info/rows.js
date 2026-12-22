// 정보 줄 묶음 — 그리기 층. "이름 | 주 입력 | 보조 입력" 줄을 그리고, 줄마다 입력기를 값 자리에 놓는다(보조는 줄 선언에 sub 가 있을 때만 — 없으면 주 입력이 값 칸을 다 씀). 작동 층(logic.mjs)의 효과를 처리한다.
//   infoRows(box, o) → { mark(줄 열쇠), enter(줄 열쇠, 검사) 그 줄을 입력 상태로(검사 = 지금 값을 바로 꼴 검사 — 꼭 넣는 줄이 비었으면 그 입력기의 오류 꼴), cur() 고른 줄, refresh(), editing(), destroy() }
//     box = 줄들이 들어갈 상자(굴림 · 여백은 자리 몫). o = { title 구역 제목, nar 좁은 꼴(보조창), rows [{ key, label, … 입력기에 그대로 넘길 값(kind · ro · roKind · req 꼭 넣는 줄 = 이름 뒤 별표 …), sub { key, label, … } 값에 딸린 보조 입력(단위 고르기 · 우선 체크처럼 서버의 다른 칸 — 대표 261222) }],
//       value(줄 열쇠) → 저장된 값, input(값 자리, 넘길 값, 효과 받는 함수) → { send, view, el, destroy } 입력기 여는 함수, save(줄 열쇠, 값), est(줄 열쇠) → 추정 값 글(흐린 글 '…(추정)' — 빈 글이면 추정 아님),
//       bad(줄 열쇠) → 저장 못 한 틀린 값 { t 적힌 글, err 까닭 } 또는 null(적힌 글 그대로 + 빨간 테두리 · 고르면 아래에 까닭), fix(줄 열쇠, 비움) = 그 칸을 고른 채 Delete(비움) · Esc(원래 값으로) }
//   값 칸 테두리는 입력 중 파랑 · 오류 빨강 둘뿐이고 입력기가 그린다(대표 261222)
//   정보 줄은 어떤 입력기인지 모른다 — input 으로 받은 것에 이벤트(press · focus · blur · set)를 넣고 효과만 받는다.
//   mark = 밖에서 그 줄을 고른 꼴로(표 칸을 누르면 그 칸의 줄) · refresh = 밖에서 값이 바뀜(표 · 다른 자리에서 고침)
// 모양 원본: tools/parts/tpl/info-rows.html(.ifr 줄 높이 36 · 이름 칸 108 / 좁은 꼴 88 · 값 칸 292 · 줄 고른 바탕 · 구역 제목) · tools/menus/parts/info-lib.js(빈 값 '비어 있음')
import { EST } from "../paste/own.mjs";
import { css, esc, style } from "../core/dom.js";
import * as L from "./logic.mjs";

export const infoCss = css`
.if{display:flex;flex-direction:column;font-family:var(--글꼴-기본);font-size:var(--글자-14);color:var(--회색-9)}
.if-h{padding:var(--간격-붙임) 0 var(--간격-기본);font-weight:var(--굵기-600);color:var(--강조)}
.if-r{display:flex;align-items:flex-start;column-gap:var(--간격-붙임);box-sizing:content-box;min-height:var(--크기-36);max-width:calc(var(--정보-이름-폭) + var(--간격-칸여백) + var(--정보-값-폭) + var(--간격-틀));padding:0 var(--간격-기본);margin:0 calc(var(--간격-기본) * -1);border-radius:var(--모서리-6);cursor:pointer}
.if-est[hidden]{display:none}
.if-est.bad{color:var(--회색-9);box-shadow:inset 0 0 0 var(--선-굵게) var(--빨강-7)}
.if-why.bad{color:var(--빨강-7)}
.if-r.on{background:var(--강조-연한바탕)}
.if-l{width:var(--정보-이름-폭);flex:none;min-height:var(--크기-36);display:flex;align-items:center;color:var(--회색-6);overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.if-req{color:var(--빨강-7)}
.if-v{position:relative;flex:0 1 calc(var(--정보-값-폭) + var(--간격-기본));min-width:0}
.if-v,.if-s{border-radius:var(--모서리-8)}
.if-est{position:absolute;inset:0;box-sizing:border-box;border-radius:inherit;pointer-events:none;display:flex;align-items:center;padding:0 var(--간격-칸여백) 0 var(--간격-묶음);background:var(--회색-1);color:var(--회색-5);white-space:nowrap;overflow:hidden}
.if-s{position:relative;flex:none;width:var(--정보-보조-폭)}
.if-r.two .if-v{flex-basis:calc(var(--정보-값-폭) + var(--간격-기본) - var(--정보-보조-폭) - var(--간격-붙임))}
.if.nar .if-r{max-width:none}
.if.nar .if-l{width:var(--정보-이름-폭-좁은)}
.if.nar .if-v{flex:1 1 0;margin-right:var(--간격-틀)}
.if-why{padding:0 0 var(--간격-붙임) calc(var(--정보-이름-폭) + var(--간격-칸여백));font-size:var(--글자꼴-세부설명-크기);line-height:var(--글자꼴-세부설명-줄높이);color:var(--회색-6)}
.if.nar .if-why{padding-left:calc(var(--정보-이름-폭-좁은) + var(--간격-칸여백))}
`;

export function infoRows(box, o) {
  style(infoCss);
  const R = new Map();   /* 줄 열쇠 → { el, inp, v, dim 추정 값의 흐린 글 } */
  const estOf = (key) => (o.est && o.est(key)) || "", badOf = (key) => (o.bad && o.bad(key)) || null;
  let s = L.init({ rows: o.rows.flatMap((r) => (r.sub ? [r.key, r.sub.key] : [r.key])) }), whyEl = null, dead = false;
  box.innerHTML = '<section class="if' + (o.nar ? " nar" : "") + '" aria-label="' + esc(o.title || "") + '">' + (o.title ? '<div class="if-h">' + esc(o.title) + "</div>" : "") +
    o.rows.map((r, i) => '<div class="if-r' + (r.sub ? " two" : "") + '" data-if="' + i + '"><span class="if-l" title="' + esc(r.label) + '">' + esc(r.label) + (r.req ? '<span class="if-req" role="img" aria-label="필수">*</span>' : "") + '</span><div class="if-v"></div>' + (r.sub ? '<div class="if-s"></div>' : "") + "</div>").join("") + "</section>";
  const sec = box.firstChild;
  const modeOf = (x) => x.inp.view().mode;

  function paint() {
    const v = L.view(s);
    const lit = new Map(); v.rows.forEach((q) => { const x = R.get(q.key); lit.set(x.el, lit.get(x.el) || !!modeOf(x)); });   /* 주 · 보조 어느 쪽을 골라도 그 줄이 고른 바탕 */
    lit.forEach((on, el) => el.classList.toggle("on", on));
    R.forEach((x, key) => { const b = modeOf(x) === "edit" ? null : badOf(key), t = b || modeOf(x) ? "" : estOf(key); x.dim.hidden = !b && !t; x.dim.classList.toggle("bad", !!b); x.dim.textContent = b ? b.t : t ? t + EST : ""; });   /* 추정 값: 흐린 글 '…(추정)'이 값 자리를 덮음 · 고르거나 입력하는 동안은 입력기가 제 값을 보임 */
    const b = s.cur != null && modeOf(R.get(s.cur)) !== "edit" ? badOf(s.cur) : null, w = b ? { key: s.cur, why: b.err } : v.rows.find((q) => q.why);
    if (w) { if (!whyEl) { whyEl = document.createElement("div"); whyEl.className = "if-why"; whyEl.setAttribute("role", "status"); } whyEl.classList.toggle("bad", !!b); whyEl.textContent = w.why; R.get(w.key).el.after(whyEl); }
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

  /* 입력기 하나를 자리에 놓는다. host = 값 자리(주 = .if-v · 보조 = .if-s), main = 줄의 이름 칸을 눌러도 이 입력기가 받는가 */
  function mount(r, el, host, main) {
    const v0 = o.value(r.key), x = { el, v: v0, inp: null, dim: null };
    R.set(r.key, x);
    x.inp = o.input(host, Object.assign({}, r, { v: v0, label: r.label, ph: "비어 있음", size: "기본" }), (f) => send({ type: "fx", row: r.key, f }));
    const side = main ? el.querySelector(".if-s") : null, mine = (e) => !side || !e.composedPath().includes(side);   /* 보조 칸 안의 누름은 보조 입력기 몫(입력기가 누름 중에 다시 그려도 길로 가린다) */
    /* 누름: 한 번 = 고름 · 고른 줄을 한 번 더 = 입력. 입력 중이 아니면 브라우저가 먼저 포커스를 주지 않게(포커스 = 고름이라 첫 누름이 바로 입력이 됨) */
    (main ? el : host).addEventListener("mousedown", (e) => { if (mine(e) && e.button === 0 && modeOf(x) !== "edit") e.preventDefault(); });
    (main ? el : host).addEventListener("click", (e) => { if (!mine(e) || modeOf(x) === "edit") return; x.inp.send({ type: "press" }); if (modeOf(x)) send({ type: "in", row: r.key }); });
    host.addEventListener("keydown", (e) => { if (modeOf(x) === "sel" && !e.defaultPrevented && !e.isComposing) send({ type: "key", row: r.key, key: e.key }, e); else paint(); });
    host.addEventListener("keydown", (e) => { if (modeOf(x) !== "sel" || !/^(Delete|Backspace|Escape)$/.test(e.key) || !badOf(r.key)) return; e.preventDefault(); e.stopPropagation(); o.fix(r.key, e.key !== "Escape"); }, true);
    host.addEventListener("focusin", () => send({ type: "in", row: r.key }));
    host.addEventListener("focusout", () => setTimeout(paint, 0));
    host.addEventListener("input", paint);
    x.dim = document.createElement("span"); x.dim.className = "if-est"; host.append(x.dim);
  }
  o.rows.forEach((r, i) => {
    const el = sec.querySelector('[data-if="' + i + '"]');
    mount(r, el, el.querySelector(".if-v"), true);
    if (r.sub) mount(r.sub, el, el.querySelector(".if-s"), false);
  });
  paint();

  return {
    enter(key, test) { if (!R.has(key)) return; send({ type: "mark", row: key }); const x = R.get(key); x.inp.el.focus({ preventScroll: true }); x.inp.send({ type: "open" }); if (test) x.inp.send({ type: "key", key: "Enter" }); },
    mark(key) { if (R.has(key)) send({ type: "mark", row: key }); },
    refresh() { R.forEach((x, key) => { const v = o.value(key); if (v !== x.v && modeOf(x) !== "edit") { x.v = v; x.inp.send({ type: "set", v }); } }); paint(); },
    cur: () => s.cur,
    editing: () => [...R.values()].some((x) => modeOf(x) === "edit"),
    destroy() { dead = true; R.forEach((x) => x.inp.destroy()); box.innerHTML = ""; },
  };
}
