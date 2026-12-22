// 띄우는 판의 자리 재기 한 곳 — 판은 자리 상자(host) 안에 놓이므로, 가장 가까운 굴림 상자(없으면 창) 안에서만 보인다.
//   clipOf(host) → { top, bottom, right } 판이 보일 수 있는 테두리(창 기준 px)
//   place(host, pop) → 판 자리: 아래가 모자라고 위가 더 넓으면 위로(.up) · 오른쪽으로 넘치면 넘친 만큼 왼쪽으로(--pop-x — 판의 모양이 left 로 씀)
const EDGE = 8;   /* 판과 가장자리 사이 */
export function place(host, pop) {
  pop.classList.remove("up"); pop.style.removeProperty("--pop-x");
  const lim = clipOf(host), h = host.getBoundingClientRect(), p = pop.getBoundingClientRect();
  if (p.bottom > lim.bottom - EDGE && h.top - lim.top > lim.bottom - h.bottom) pop.classList.add("up");
  if (p.right > lim.right - EDGE) pop.style.setProperty("--pop-x", Math.round(lim.right - EDGE - p.right) + "px");
}
export function clipOf(host) {
  let lim = { top: 0, bottom: window.innerHeight, right: window.innerWidth };
  for (let a = host.parentElement; a; a = a.parentElement) {
    const c = getComputedStyle(a); if (c.overflowY === "visible" && c.overflowX === "visible") continue;
    const b = a.getBoundingClientRect(); lim = { top: Math.max(lim.top, b.top), bottom: Math.min(lim.bottom, b.bottom), right: Math.min(lim.right, b.right) };
  }
  return lim;
}
