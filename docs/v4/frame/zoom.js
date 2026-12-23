// 화면 크기 — 화면 전체를 한 배율로 키우고 줄인다(이 기기에서만). zoomTo(배율) · 1 = 보통
//   배율이 1이 아니면 브라우저가 주는 자리(요소 · 마우스)와 창 크기를 화면 안 치수로 바꿔 돌려준다 — 판 · 끌기 · 작은 창이 배율을 몰라도 제자리에 놓임
//   창 높이 · 폭에 맞추는 모양 글은 100vh 대신 calc(100vh / var(--hz,1))
// 원본: tools/build-app.cjs ZOOM_JS(대표 261213 · 261215)
const E = Element.prototype, R = Range.prototype, D = Document.prototype, M = MouseEvent.prototype, KEYS = ["clientX", "clientY", "pageX", "pageY", "x", "y"]; let cur = 1, on = false;
const rect = (r) => new DOMRect(r.x / cur, r.y / cur, r.width / cur, r.height / cur);
const getter = (o, k, f) => { const d = Object.getOwnPropertyDescriptor(o, k); Object.defineProperty(o, k, Object.assign({}, d, { get() { return f(d.get.call(this)); } })); };
/* 한 번만 바꿔 끼움. 배율 1 이면 받은 값 그대로 */
function hook() {
  on = true; [E, R].forEach((P) => { const one = P.getBoundingClientRect, all = P.getClientRects; P.getBoundingClientRect = function () { const r = one.call(this); return cur === 1 ? r : rect(r); }; P.getClientRects = function () { const L = all.call(this); return cur === 1 ? L : Array.from(L, rect); }; });
  KEYS.forEach((k) => getter(M, k, (v) => v / cur)); ["innerWidth", "innerHeight"].forEach((k) => getter(window, k, (v) => (cur === 1 ? v : Math.round(v / cur))));
  ["elementFromPoint", "elementsFromPoint"].forEach((k) => { const f = D[k]; D[k] = function (x, y) { return f.call(this, x * cur, y * cur); }; });
}
export function zoomTo(k) {
  if (k === cur) return; if (!on) hook();
  cur = k; const S = document.documentElement.style; S.zoom = k === 1 ? "" : k; S.setProperty("--hz", k); window.dispatchEvent(new Event("resize"));
}
