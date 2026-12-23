// 학원 색 → 강조 자리의 색 묶음(순수 계산). 색코드는 받은 것만 다룬다.
//   skinOf(색, 연한바탕 또는 '', B) → { 강조, 연한바탕, 누름, 진함, 중간, 연함, was 진하게 고쳤으면 받은 색 } · B = 기본 색의 { 강조, 진함, 중간, 연함 }
//   흰 글자와의 대비 · 연한바탕 위 글자 대비가 4.5 아래면 같은 색상에서 진하게(대표 261213)
// 규칙: 서버 저장소 docs/결정/화면/학원-스킨.md · 셈 원본: tools/parts/values/skin-lib.js
const WHITE = "#" + "F".repeat(6), MIN = 4.5;
const lin = (h) => [1, 3, 5].map((i) => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; });
const lum = (h) => { const [r, g, b] = lin(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/* 색코드 ↔ [밝기 0~100, 채도, 색상 각도] */
function lch(h) {
  const [R, G, B] = lin(h), f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const X = f((R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047), Y = f(R * 0.2126 + G * 0.7152 + B * 0.0722), Z = f((R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883), a = 500 * (X - Y), b = 200 * (Y - Z);
  return [116 * Y - 16, Math.hypot(a, b), (Math.atan2(b, a) * 180) / Math.PI];
}
function toHex(L, C, H) {   /* 화면에 없는 색이면 채도를 줄여 맞춤 */
  const inv = (t) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787), y = (L + 16) / 116, w = (H * Math.PI) / 180;
  for (let c = C; ; c = Math.max(0, c - 0.5)) {
    const X = inv(y + (c * Math.cos(w)) / 500) * 0.95047, Y = inv(y), Z = inv(y - (c * Math.sin(w)) / 200) * 1.08883;
    const v = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z].map((x) => (x > 0.0031308 ? 1.055 * x ** (1 / 2.4) - 0.055 : 12.92 * x));
    if (!c || v.every((x) => x >= -0.001 && x <= 1.001)) return "#" + v.map((x) => Math.round(Math.min(1, Math.max(0, x)) * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
  }
}
export function skinOf(color, soft, B) {
  const [L0, C, H] = lch(color), pale = soft || toHex(96, 6, H); let c = color, L = L0;
  while (L > 5 && (contrast(WHITE, c) < MIN || contrast(c, pale) < MIN)) { L -= 1; c = toHex(L, C, H); }
  /* 기본 강조에서 그 색까지의 밝기 차 · 채도 비 · 색상 차를 고른 색에 그대로 옮김. 연함은 바탕이라 색상을 돌리지 않음(고른 색과 같은 색조) */
  const [l0, c0, h0] = lch(B.강조), [l1, c1, h1] = lch(c), far = (to, low, on, flat) => {
    const [l, k, h] = lch(to), at = (x) => toHex(x, (c1 * k) / c0, h1 + (flat ? 0 : h - h0)); let x = Math.max(low, Math.min(97, l1 + l - l0));
    while (on && x > 5 && contrast(at(x), on) < MIN) x -= 1; return at(x);
  };
  return { 강조: c, 연한바탕: pale, 누름: toHex(Math.max(0, l1 - 8), C, H), 진함: far(B.진함, 0, pale), 중간: far(B.중간, 60), 연함: far(B.연함, 88, "", true), was: c === color ? "" : color };
}
