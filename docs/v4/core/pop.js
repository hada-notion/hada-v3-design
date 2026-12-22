// 띄우는 판의 자리 재기 한 곳 — 판은 자리 상자(host) 안에 놓이므로, 가장 가까운 굴림 상자(없으면 창) 안에서만 보인다.
//   clipOf(host) → { top, bottom, right } 판이 보일 수 있는 테두리(창 기준 px)
export function clipOf(host) {
  let lim = { top: 0, bottom: window.innerHeight, right: window.innerWidth };
  for (let a = host.parentElement; a; a = a.parentElement) {
    const c = getComputedStyle(a); if (c.overflowY === "visible" && c.overflowX === "visible") continue;
    const b = a.getBoundingClientRect(); lim = { top: Math.max(lim.top, b.top), bottom: Math.min(lim.bottom, b.bottom), right: Math.min(lim.right, b.right) };
  }
  return lim;
}
