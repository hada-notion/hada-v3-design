// 학원 스킨 계산 — 값 층 함수 한 곳(대표 261213: 설정 › 환경 설정이 부름 · 값 탭 시험도 같은 함수)
//   SKIN.read(값?) → '#RRGGBB' 또는 ''  ·  SKIN.make(색, 연한?) → { 강조, 연한바탕, 누름, 진함, 중간, 연함, 위글자, 대비, 메모 }
//     색 = 고른 강조 색(#RRGGBB). 연한 = 바탕 색을 주면 그대로(옵션 10색은 OPTPAL0 바탕), 없으면 같은 색상에서 만듦
//   규칙(한 줄씩):
//     ① 위글자 = 흰색. 강조와 흰 글자 대비 · 연한바탕 위 강조 글자 대비가 4.5 미만이면 같은 색상 · 채도로 Lab 밝기를 1씩 내려 둘 다 4.5가 될 때까지 진하게 + 메모 한 줄
//     ② 누름 = 강조에서 Lab 밝기 −8(같은 색상 · 채도, 색역 밖이면 채도를 줄여 맞춤)
//     ③ 연한바탕(주지 않을 때) = 같은 색상, Lab 밝기 96 · 채도 6
//     ④ 진함 · 중간(대표 261213, 학원 색 한 가지로): 기본 하다 파랑(#2F4FA8)에서 진함(#2349A3) · 중간(#8DABE8)까지의 Lab 밝기 차 · 채도 비 · 색상 차를 고른 색에 그대로 옮김 → 기본 색에서는 같은 값. 진함은 연한바탕 위 글자 대비 4.5 아래면 밝기를 1씩 내림
// 브라우저(window.SKIN) · node(require) 둘 다
(function (root) {
  const hx = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(h || "").trim()); return m ? "#" + m[1].toUpperCase() : null; };
  const lin = (c) => { c /= 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16));
  const lum = (h) => { const [r, g, b] = rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  function lch(h) { const [R, G, B] = rgb(h).map(lin), f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const X = f((R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047), Y = f(R * 0.2126 + G * 0.7152 + B * 0.0722), Z = f((R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883);
    const L = 116 * Y - 16, a = 500 * (X - Y), b = 200 * (Y - Z); return [L, Math.hypot(a, b), (Math.atan2(b, a) * 180) / Math.PI]; }
  function toHex(L, C, H) {   /* 색역 밖이면 채도를 줄여 맞춤 */
    for (let c = C; c >= 0; c -= 0.5) {
      const a = c * Math.cos((H * Math.PI) / 180), b = c * Math.sin((H * Math.PI) / 180), fy = (L + 16) / 116, inv = (t) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787);
      const X = inv(fy + a / 500) * 0.95047, Y = inv(fy), Z = inv(fy - b / 200) * 1.08883;
      const v = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z].map((x) => (x > 0.0031308 ? 1.055 * x ** (1 / 2.4) - 0.055 : 12.92 * x));
      if (v.every((x) => x >= -0.001 && x <= 1.001)) return "#" + v.map((x) => Math.round(Math.min(1, Math.max(0, x)) * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
    }
    return "#000000";
  }
  const ON = "#FFFFFF", MIN = 4.5, BASE = "#2F4FA8", DARK0 = "#2349A3", MID0 = "#8DABE8", PALE0 = "#E1EAFB";
  function derive(c, T, soft, minL) {   /* 기본색(BASE) → T 의 Lab 밝기 차 · 채도 비 · 색상 차를 c에 옮김. soft를 주면 soft 위 글자 대비 4.5 보장 */
    const [Lb, Cb, Hb] = lch(BASE), [Lt, Ct, Ht] = lch(T), [L, C, H] = lch(c);
    let l = Math.max(minL || 0, Math.min(97, L + (Lt - Lb))), out = toHex(l, Cb ? C * (Ct / Cb) : C, H + (Ht - Hb));
    while (soft && contrast(out, soft) < MIN && l > 5) { l -= 1; out = toHex(l, Cb ? C * (Ct / Cb) : C, H + (Ht - Hb)); }
    return out;
  }
  function make(color, soft) {
    let c = hx(color); if (!c) return null;
    const [L0, C, H] = lch(c), was = c, c0 = contrast(ON, c), 연한바탕 = hx(soft) || toHex(96, 6, H); let L = L0;
    while ((contrast(ON, c) < MIN || contrast(c, 연한바탕) < MIN) && L > 5) { L -= 1; c = toHex(L, C, H); }
    const 누름 = toHex(Math.max(0, lch(c)[0] - 8), C, H);
    const 메모 = c !== was ? "글자가 잘 안 읽혀(흰 글자 대비 " + c0.toFixed(1) + ") " + was + " → " + c + "로 진하게 했습니다(대비 " + contrast(ON, c).toFixed(1) + ")" : "";
    const 진함 = derive(c, DARK0, 연한바탕), 중간 = derive(c, MID0, null, 60), 연함 = derive(c, PALE0, null, 88);
    return { 강조: c, 연한바탕, 누름, 진함, 중간, 연함, 위글자: ON, 대비: { 흰글자_강조: +contrast(ON, c).toFixed(2), 흰글자_누름: +contrast(ON, 누름).toFixed(2), 강조_on_연한바탕: +contrast(c, 연한바탕).toFixed(2) }, 메모 };
  }
  /* 강조 값 읽기 한 함수(대표 261213): '#' 있든 없든 · 3자리·6자리 → '#RRGGBB' 대문자, 아니면 ''. 값을 안 주면 저장 열쇠 'hada-v3-accent'(학원 색)에서 읽음 — 틀 frSkin · 메뉴 accentGet이 같이 부름 */
  function read(v) {
    if (v === undefined) { try { v = root.localStorage.getItem("hada-v3-accent"); } catch (e) { v = ""; } }
    let s = String(v == null ? "" : v).trim().replace(/^#/, "");
    if (/^[0-9a-fA-F]{3}$/.test(s)) s = s.split("").map((c) => c + c).join("");
    return /^[0-9a-fA-F]{6}$/.test(s) ? "#" + s.toUpperCase() : "";
  }
  const SKIN = { make, read, contrast, MIN, RULE: "위글자 = 흰색, 흰 글자 · 선택 줄 글자 대비가 4.5 미만이면 같은 색상에서 진하게 · 누름 = 강조의 Lab 밝기 −8 · 연한바탕 = 옵션 바탕(직접 고르면 같은 색상 밝기 96 · 채도 6)" };
  if (typeof module !== "undefined" && module.exports) module.exports = SKIN; else root.SKIN = SKIN;
})(typeof window !== "undefined" ? window : globalThis);
