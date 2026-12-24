// 일정에 마우스를 올리면 뜨는 미리보기 — 제목과 속성 줄들. 무엇을 보일지는 부르는 쪽이 준다.
//   tipOn(box, card(일정 id) → { title, rows [[이름, 값]] } 또는 null) → { off() }
//   여러 날 막대에서는 마우스가 있는 날 옆에(대표 261214). 누르거나 끄는 동안 · 손가락 화면에서는 안 뜸
// 원본: tools/menus/parts/cal-lib.js calTipOn(350ms 뒤 · 칸 오른쪽, 자리 없으면 왼쪽)
import { css, esc, style } from "../core/dom.js?v=2bd8ca22";
import { place, unplace } from "../core/pop.js?v=2bd8ca22";
const tipCss = css`
.cx-tp{box-sizing:border-box;max-width:var(--크기-280);padding:var(--간격-칸여백);border-radius:var(--모서리-4);background:var(--회색-1);box-shadow:var(--그림자-메뉴);pointer-events:none;font-size:var(--글자-12);line-height:var(--글자꼴-세부설명-줄높이);overflow-wrap:anywhere}
.cx-tp>b{display:block;font-size:var(--글자-14);font-weight:var(--굵기-600)}
.cx-tp>div{display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--간격-붙임) var(--간격-칸여백);margin-top:var(--간격-기본);padding-top:var(--간격-기본);border-top:var(--선-구분)}
.cx-tp i{font-style:normal}
.cx-tp span{white-space:nowrap;color:var(--회색-6)}
`;
const WAIT = 350, WIDE = 1.2;
export function tipOn(box, card) {
  style(tipCss); let at = null, el = null, timer = 0;
  function off() { clearTimeout(timer); at = null; if (el) { unplace(el); el.remove(); el = null; } }
  /* 막대가 날짜 칸보다 넓으면 마우스 아래의 칸 */
  const spot = (b, x) => { const w = b.closest(".cx-w"), c = w && [...w.querySelectorAll(".cx-c")].find((d) => { const r = d.getBoundingClientRect(); return x >= r.left && x < r.right; }); return c && b.offsetWidth > c.offsetWidth * WIDE ? c : b; };
  box.addEventListener("pointermove", (e) => {
    const b = e.pointerType === "mouse" && !e.buttons && e.target.closest(".cx-ev"); if (!b) return off(); const to = spot(b, e.clientX); if (to === at) return; const was = el && el.from === b; if (!was) off(); at = to;
    if (was) return place(at, el, b, true);
    timer = setTimeout(() => {
      const c = b.isConnected && card(b.dataset.id); if (!c) return;
      el = document.createElement("div"); el.from = b; el.className = "cx-tp"; el.setAttribute("role", "tooltip"); el.innerHTML = "<b>" + esc(c.title) + "</b>" + (c.rows.length ? "<div>" + c.rows.map(([k, v]) => "<span>" + esc(k) + "</span><i>" + esc(v) + "</i>").join("") + "</div>" : "");
      box.parentElement.appendChild(el); place(at, el, b, true);
    }, WAIT);
  });
  ["pointerleave", "pointerdown", "wheel", "contextmenu"].forEach((k) => box.addEventListener(k, off, { passive: true }));
  return { off };
}
