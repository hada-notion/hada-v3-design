// 띄우는 판의 자리 한 곳 — 어디에도 가려지지 않게 화면 맨 위 층(popover)에 올리고, 입력칸(host) 옆에서 창 안에 다 보이는 자리에 놓는다.
//   place(host, pop, xEl) → 판을 띄우고 자리를 잡음. 이미 떠 있으면 자리만 다시 잡음. xEl = 왼쪽을 맞출 요소(없으면 host)
//     아래에 자리가 있으면 아래, 없고 위에 있으면 위(.up), 둘 다 모자라면 창 안에 다 보이게 밀어 놓음 · 좌우도 창 끝에서 떨어지게 밀어 놓음
//     창 크기 · 굴림 · 판 크기가 바뀌면 따라 움직임(판을 걷어 내면 저절로 그침). 판의 모양은 입력칸 폭을 --pop-w 로 쓸 수 있다
//   place(host, pop, xEl, true) = 판에 딸린 판: host(앞 판)의 오른쪽 옆에 xEl(누른 줄)과 위를 맞춰, 자리가 없으면 왼쪽 옆에
//   unplace(pop) → 요소를 남겨 둔 채 판을 내림
//   nudge(host, el) → 층에 올리지 않고 칸 위에 그대로 펼치는 입력칸(긴 글): 굴림 상자 밖으로 나간 만큼 --pop-x · --pop-y 로 당김
const EDGE = 12, GAP = 4;   /* 판과 창 끝 사이 · 판과 입력칸 사이 */
const live = new Map();
const clamp = (v, size, max) => Math.max(EDGE, Math.min(v, max - EDGE - size));
function put({ host, xEl, side }, pop) {
  const h = host.getBoundingClientRect(), S = pop.style;
  S.setProperty("--pop-w", h.width + "px");
  const w = pop.offsetWidth, t = pop.offsetHeight, H = window.innerHeight, down = H - EDGE - h.bottom - GAP >= t, up = h.top - GAP - t >= EDGE;
  if (side) { const R = h.right + GAP; S.left = Math.round(clamp(R + w <= window.innerWidth - EDGE || h.left - GAP - w < EDGE ? R : h.left - GAP - w, w, window.innerWidth)) + "px"; S.top = Math.round(clamp(xEl.getBoundingClientRect().top, t, H)) + "px"; return; }
  const on = up && (!down || pop.classList.contains("up"));   /* 한 번 위로 떴으면 줄어들어도 그대로 */
  pop.classList.toggle("up", on);
  S.left = Math.round(clamp((xEl || host).getBoundingClientRect().left, w, window.innerWidth)) + "px";
  S.top = Math.round(on ? h.top - GAP - t : clamp(h.bottom + GAP, t, H)) + "px";
}
export function unplace(pop) {
  const l = live.get(pop); if (!l) return;
  live.delete(pop); l.off(); if (pop.isConnected) pop.hidePopover();
}
export function place(host, pop, xEl, side) {
  if (!pop.isConnected) return;
  if (!live.has(pop)) {
    pop.setAttribute("popover", "manual");
    Object.assign(pop.style, { position: "fixed", inset: "auto", margin: "0", border: "0", color: "var(--회색-9)" });   /* 브라우저가 popover 에 주는 모양을 지움 */
    pop.classList.remove("up"); pop.showPopover();
    const l = {}, again = () => { if (pop.isConnected) put(l, pop); else unplace(pop); };
    const size = new ResizeObserver(again); size.observe(pop); size.observe(host);
    window.addEventListener("scroll", again, true); window.addEventListener("resize", again);
    l.off = () => { size.disconnect(); window.removeEventListener("scroll", again, true); window.removeEventListener("resize", again); };
    live.set(pop, l);
  }
  const l = Object.assign(live.get(pop), { host, xEl, side });   /* 다시 그려져 요소가 바뀌었으면 새 요소를 따라감 */
  put(l, pop);
}
export function nudge(host, el) {
  el.style.removeProperty("--pop-x"); el.style.removeProperty("--pop-y");
  let bottom = window.innerHeight, right = window.innerWidth, top = 0;
  for (let a = host.parentElement; a; a = a.parentElement) {
    const c = getComputedStyle(a); if (c.overflowY === "visible" && c.overflowX === "visible") continue;
    const b = a.getBoundingClientRect(); top = Math.max(top, b.top); bottom = Math.min(bottom, b.top + a.clientTop + a.clientHeight); right = Math.min(right, b.left + a.clientLeft + a.clientWidth);   /* 굴림 막대는 뺌 */
  }
  const r = el.getBoundingClientRect(), x = r.right - right, y = Math.min(r.bottom - bottom, r.top - top);   /* 끝에 딱 맞는 칸은 그대로 두고, 넘칠 때만 조금 떼어 당김 */
  if (x > 0) el.style.setProperty("--pop-x", -Math.round(x + EDGE / 2) + "px");
  if (y > 0) el.style.setProperty("--pop-y", -Math.round(Math.min(y + EDGE / 2, r.top - top)) + "px");
}
