// 사진 자르기 셈(그리기와 무관한 순수 계산) — 자르는 틀의 한 변을 1로 본다.
//   s = { W, H 그림의 원래 크기, k 배율(1 = 짧은 변이 틀에 꽉 참), x · y 그림 왼쪽 위의 자리, min 가장 작은 배율 }
//   start(W, H, whole) → 가운데에 꽉 찬 처음 자리(whole = 그림이 틀 안에 다 들어올 때까지 줄일 수 있음 — 로고) / move(s, dx, dy) / zoom(s, k) = 틀 가운데를 붙잡고 크기만 / box(s) → 그림의 자리와 크기 / out(s, max) → 잘라 낼 그림의 한 변(점)
export const MAX = 4;
const fit = (at, size) => (size <= 1 ? (1 - size) / 2 : Math.min(0, Math.max(1 - size, at)));   /* 틀보다 크면 빈 곳이 안 생기게, 작으면 가운데 */
export function box(s) { const m = Math.min(s.W, s.H); return { x: s.x, y: s.y, w: (s.W / m) * s.k, h: (s.H / m) * s.k }; }
const put = (s) => { const b = box(s); return Object.assign({}, s, { x: fit(s.x, b.w), y: fit(s.y, b.h) }); };
export function start(W, H, whole) { const s = { W, H, k: 1, min: whole ? Math.min(W, H) / Math.max(W, H) : 1, x: 0, y: 0 }, b = box(s); return put(Object.assign(s, { x: (1 - b.w) / 2, y: (1 - b.h) / 2 })); }
export const move = (s, dx, dy) => put(Object.assign({}, s, { x: s.x + dx, y: s.y + dy }));
export function zoom(s, k) { const n = Math.min(MAX, Math.max(s.min, k)), r = n / s.k; return put(Object.assign({}, s, { k: n, x: 0.5 - (0.5 - s.x) * r, y: 0.5 - (0.5 - s.y) * r })); }
export const out = (s, max) => Math.max(1, Math.min(max, Math.round(Math.min(s.W, s.H) / s.k)));
