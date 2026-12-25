// 메뉴 판 부품 — 열 머리 메뉴(표)와 줄 메뉴(표 우클릭 · 보조창 머리 ⋯)가 같은 꼴을 쓴다. 무엇을 할지는 모른다(고른 줄의 k 만 알림).
//   menuHtml(이름, 줄들) → 판 글. 줄 = { k, icon, label, sub 오른쪽 흐린 글, on 켜진 것, off 못 누름, red 되돌리기 어려운 일, line 위에 구분선 } · 누름 이름 = data-mn
//   popMenu({ label, items, x, y, from, pick(k) }) → 누른 자리(창 기준)에 띄움. 창 밖으로 넘치면 안으로 밀어 넣음 · ↑ ↓ Enter · Esc · 바깥 누름 · 굴림 = 닫힘. from = 여는 단추(판은 그 단추의 오른쪽 아래 · left = 왼쪽 끝 맞춤 · 한 번 더 누르면 닫힘)
// 모양 원본: tools/parts/tpl/table-grid.html 의 열 머리 메뉴(폭 200 · 줄 36 · 아이콘 16 · 켜진 것 강조 글자 · 못 누르는 것 흐린 글자) · 자리 · 닫힘 = tools/menus/parts/core/05-js.txt cmOpen · popPlace(창 끝에서 간격-기본)
import { css, esc, style } from "./dom.js?v=279de8da";
import { icon } from "../icons/icon.js?v=279de8da";

export const menuCss = css`
.mn{font-family:var(--글꼴-기본);width:var(--크기-200);box-sizing:border-box;background:var(--회색-1);border-radius:var(--모서리-4);box-shadow:var(--그림자-팝오버);padding:var(--간격-기본);display:flex;flex-direction:column;cursor:default}
.mn-b{height:var(--크기-36);flex:none;display:flex;align-items:center;gap:var(--간격-칸여백);padding:0 var(--간격-칸여백);border:0;border-radius:var(--모서리-4);background:transparent;font-family:inherit;font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);color:var(--회색-9);text-align:left;white-space:nowrap;cursor:pointer}
.mn-b.on{color:var(--강조)}
.mn-b.red{color:var(--빨강-7)}
.mn-b.off{color:var(--회색-4)}
.mn-l{flex:1}
.mn-s{font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-6)}
.mn-line{flex:none;margin:var(--간격-붙임) 0;border-top:var(--선-구분)}
.mn-pop{position:fixed;inset:0 auto auto 0;border:0;color:inherit;width:max-content;min-width:var(--크기-200);margin:var(--pop-y) 0 0 var(--pop-x)}
.mn-pop .mn-b:focus{background:var(--회색-2);outline:none}
`;
export const menuHtml = (label, items) => '<div class="mn" role="menu" aria-label="' + esc(label) + '">' + items.map((m) => (m.line ? '<span class="mn-line" role="separator"></span>' : "") +
  '<button type="button" role="menuitem" class="mn-b' + (m.on ? " on" : "") + (m.off ? " off" : "") + (m.red ? " red" : "") + '" data-mn="' + m.k + '"' + (m.off ? ' aria-disabled="true"' : "") + ">" + icon(m.icon, 16, 2) + '<span class="mn-l">' + esc(m.label) + '</span><span class="mn-s">' + esc(m.sub || "") + "</span></button>").join("") + "</div>";

let cur = null;   /* 떠 있는 판 하나 { el, from, close } */
export function popMenu(o) {
  const again = cur && o.from && cur.from === o.from; if (cur) cur.close(); if (again) return;
  style(menuCss);
  let took = false; const box = document.createElement("div"), was = document.activeElement; box.innerHTML = menuHtml(o.label, o.items);
  const el = box.firstChild, B = [...el.querySelectorAll(".mn-b")]; el.classList.add("mn-pop"); el.setAttribute("popover", "manual"); document.body.appendChild(el); el.showPopover();   /* 맨 위 층 — 휴대폰의 보조창에도 가려지지 않게 */
  const a = o.from && o.from.getBoundingClientRect(), gap = parseFloat(getComputedStyle(el).paddingTop), at = (n, size, max) => Math.max(gap, Math.min(n, max - size - gap)) + "px";
  el.style.setProperty("--pop-x", at(a ? (o.left ? a.left : a.right - el.offsetWidth) : o.x, el.offsetWidth, window.innerWidth)); el.style.setProperty("--pop-y", at(a ? a.bottom : o.y, el.offsetHeight, window.innerHeight));
  const stop = new AbortController(), out = (e) => { if (e.type === "blur" || !(e.target instanceof Node) || !(el.contains(e.target) || (o.from && o.from.contains(e.target)))) close(); };
  ["pointerdown", "wheel", "resize", "blur"].forEach((n) => window.addEventListener(n, out, { capture: n !== "blur", passive: true, signal: stop.signal }));
  function close(back) { if (!cur || cur.el !== el) return; cur = null; stop.abort(); el.remove(); if (back && was) was.focus({ preventScroll: true }); if (!took && o.over) o.over(); }   /* back = 열기 전 자리로 포커스 */
  cur = { el, from: o.from, close };
  el.addEventListener("contextmenu", (e) => e.preventDefault());
  el.addEventListener("click", (e) => { const b = e.target.closest(".mn-b"); if (!b || b.classList.contains("off")) return; took = true; close(true); o.pick(b.dataset.mn); });
  el.addEventListener("keydown", (e) => {
    e.stopPropagation(); const n = B.indexOf(document.activeElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); B[(n + (e.key === "ArrowDown" ? 1 : -1) + B.length) % B.length].focus(); }
    else if (e.key === "Escape" || e.key === "Tab") { e.preventDefault(); close(true); }
  });
  B[0].focus({ preventScroll: true });
}
