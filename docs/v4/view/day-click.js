// 달력의 날짜 칸(빈 곳)을 누름 = 그 날짜로 — 두 번 누르기(그 날짜에 추가)와 끌기는 그대로
//   dayClick(box, { quiet() 판이 열려 있는가(그때 누름은 판을 닫는 누름), twice() 두 번 누를 일이 있는가, go(날짜) }) → 떼는 함수
// 결정: 서버 저장소 docs/결정/화면/캘린더-날짜-칸은-하루-보기.md
import { css, style } from "../core/dom.js?v=279de8da";
const dayCss = css`
.dc .cx:not(.week) .cx-c{cursor:pointer}
`;
const TWICE_MS = 250;   /* 두 번째 누름을 기다리는 시간 */
export function dayClick(box, o) {
  style(dayCss); box.classList.add("dc"); let wait = 0, hush = false;
  const down = () => { hush = o.quiet(); }, hit = (e) => {
    clearTimeout(wait); const c = !e.target.closest("button") && e.target.closest(".cx:not(.week) .cx-c[data-day]"); if (!c || hush || e.detail > 1) return;
    wait = setTimeout(() => o.go(c.dataset.day), o.twice() ? TWICE_MS : 0);
  };
  window.addEventListener("pointerdown", down, true); box.addEventListener("click", hit, true);
  return () => { clearTimeout(wait); window.removeEventListener("pointerdown", down, true); box.removeEventListener("click", hit, true); };
}
