// 작은 창 — 목록의 한 줄을 그 자리에서 더하거나 고치는 창. 안은 정보 줄(info/rows.js, 좁은 꼴) 그대로라 칸마다 바로 저장되고 저장 단추가 없다. 무엇의 줄인지 모른다.
//   subWin(home, { title, rows [열 선언], value(칸), save(칸, 값), drop 지울 수 있으면 함수, over() 닫힌 뒤 }) → { at(요소) 그 요소 아래(모자라면 위)에 놓음, refresh(), editing(), close() }
//     home = 창이 딸릴 자리(목록 상자). 닫기 = X · Esc(입력 중이면 그 칸의 Esc가 먼저) · 바깥 누름(입력 중이던 값은 저장하고 닫음 · 틀린 글이면 그대로)
// 모양 원본: 서버 저장소 test/screen/aside-window.html(대표 261223 — 결정 정보-탭-학적-가족은-목록과-작은창)
import { css, esc, style } from "../core/dom.js?v=8f1a2d79";
import { place, unplace } from "../core/pop.js?v=8f1a2d79";
import { icon } from "../icons/icon.js?v=8f1a2d79";
import { infoRows } from "../info/rows.js?v=8f1a2d79";
import { inputOf } from "./inputs.js?v=8f1a2d79";

const winCss = css`
.sw{box-sizing:border-box;width:calc(var(--보조창-폭-기본) - 2 * var(--간격-틀));padding:var(--간격-칸여백) var(--간격-묶음);background:var(--회색-1);border-radius:var(--모서리-4);box-shadow:var(--그림자-팝오버);overflow:visible;font-family:var(--글꼴-기본);font-size:var(--글자-14)}
.sw-h{display:flex;align-items:center;gap:var(--간격-붙임);padding-bottom:var(--간격-기본)}
.sw-t{flex:1;min-width:0;font-weight:var(--굵기-600)}
.sw-b{height:var(--크기-28);padding:0 var(--간격-6);border:0;border-radius:var(--모서리-4);background:transparent;color:var(--회색-6);display:flex;align-items:center;gap:var(--간격-붙임);font:inherit;cursor:pointer}
.sw-b:hover,.sw-b:focus-visible{background:var(--회색-2);color:var(--회색-9);outline:none}
`;
export const LATE = 90;   /* 입력 중이던 칸이 저장될 틈(ms) */
export function subWin(home, o) {
  style(winCss);
  const el = document.createElement("div"); el.className = "sw"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", o.title); el.dataset.part = "작은 창";
  el.innerHTML = '<div class="sw-h"><span class="sw-t">' + esc(o.title) + "</span>" + (o.drop ? '<button type="button" class="sw-b" data-sw="drop" title="휴지통으로">' + icon("trash", 16, 2) + "삭제</button>" : "") +
    '<button type="button" class="sw-b" data-sw="x" aria-label="닫기" title="닫기 (Esc)">' + icon("x", 16, 2) + "</button></div><div></div>";
  home.append(el);
  let shut = false;
  const info = infoRows(el.lastChild, { nar: true, groups: [{ title: "", rows: o.rows, subs: [] }], value: o.value, save: o.save, input: (h, io, cb) => inputOf(io).open(h, io, cb) });
  const soon = () => setTimeout(() => { if (!info.editing()) close(); }, LATE);   /* 입력 중이던 칸이 저장된 다음에 · 틀린 글로 붙잡혀 있으면 닫지 않음 */
  const out = (e) => { if (!el.contains(e.target) && !e.target.closest(".ak")) soon(); };   /* 확인 창(core/ask.js)은 바깥이 아님 */
  const esc1 = (e) => { if (e.key !== "Escape" || e.isComposing || info.editing() || document.querySelector(".ak")) return; e.preventDefault(); e.stopPropagation(); close(); };
  function close() { if (shut) return; shut = true; window.removeEventListener("pointerdown", out, true); window.removeEventListener("keydown", esc1, true); unplace(el); info.destroy(); el.remove(); o.over(); }
  window.addEventListener("pointerdown", out, true); window.addEventListener("keydown", esc1, true);
  el.addEventListener("click", (e) => { e.stopPropagation(); const b = e.target.closest("[data-sw]"); if (!b) return; if (b.dataset.sw === "drop") { o.drop(); close(); } else soon(); });
  return {
    at(x) { const first = !el.hasAttribute("popover"); place(x, el); if (!first) return; info.mark(o.rows[0].key); const f = el.querySelector(".if-r input,.if-r [tabindex]"); if (f) f.focus({ preventScroll: true }); },
    refresh: info.refresh, editing: info.editing, close,
  };
}
