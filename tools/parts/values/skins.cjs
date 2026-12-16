// 학원 색 스킨 — '강조' 묶음 후보 (대표 261213 기획 경유 "학원마다 하나 고르게 · 일괄 적용되는 스킨")
// 후보(대표 261213 고침) = 기본 하다 파랑 + 옵션 10색(OPTPAL0: 글자색 = 강조 · 바탕색 = 연한바탕, 누름은 skin-lib.js 규칙) + RGB 직접 고르기(skin-lib.js make)
// '이전' = 처음 만든 자동 검수 8벌(옵션과 안 겹치게 찾은 것) — 버림 후보, 재료 창고로 값 탭 '이전'에 둠. 아래 검수 ①~⑤는 그 8벌의 기준
//   node tools/parts/values/skins.cjs          — 후보를 찾고 검수해 skins.json에 씀(기본 = 하다 색은 values.json에서)
//   node tools/parts/values/skins.cjs --print  — 쓰지 않고 표만
// 묶음 = 강조(단추 바탕 · 링크 · 선택 글자) · 연한바탕(선택 줄 · 선택 탭 바탕) · 누름(단추 누름/올림) · 그위글자(강조 위 글자)
// 검수(모두 통과해야 후보):
//   ① 그위글자(흰색) 대비: 강조 ≥ 4.5 · 누름 ≥ 4.5 (WCAG AA)   ② 강조 글자 on 연한바탕 대비 ≥ 4.5 (선택 줄 글자)
//   ③ 옵션 색(엔진 OPTPAL0 — 서버 고정, 코드에서 읽음)과 안 겹침: 강조·누름 ↔ 옵션 글자·점 ΔE ≥ 15, 연한바탕 ↔ 옵션 바탕 ΔE ≥ 6
//   ④ 누름이 강조와 눈으로 갈림: ΔE ≥ 5   ⑤ 후보끼리 강조 ΔE ≥ 20(비슷한 스킨 두 개 안 냄)
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "../../..");
function optPal() {   /* 엔진 조각의 OPTPAL0()를 그대로 읽음(사본 아님) */
  const s = fs.readFileSync(path.join(ROOT, "tools/menus/parts/core/04-js.txt"), "utf8"), m = s.match(/OPTPAL0\(\) \{ return (\[\[[\s\S]*?\]\]); \}/);
  return eval(m[1]).map((r) => ({ name: r[4], bg: r[2], ink: r[3], dot: r[5] }));
}
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16));
const lin = (c) => { c /= 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; };
const lum = (h) => { const [r, g, b] = hexRgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
function lab(h) { const [R, G, B] = hexRgb(h).map(lin), X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = R * 0.2126 + G * 0.7152 + B * 0.0722, Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883, f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116); return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))]; }
const dE = (a, b) => { const x = lab(a), y = lab(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
function lch(L, C, H) {   /* LCh → #hex (색역 밖이면 null) */
  const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180), fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200, inv = (t) => (t ** 3 > 0.008856 ? t ** 3 : (t - 16 / 116) / 7.787);
  const X = inv(fx) * 0.95047, Y = inv(fy), Z = inv(fz) * 1.08883;
  const rgb = [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z].map((c) => (c > 0.0031308 ? 1.055 * c ** (1 / 2.4) - 0.055 : 12.92 * c));
  if (rgb.some((c) => c < -0.001 || c > 1.001)) return null;
  return "#" + rgb.map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, "0")).join("").toUpperCase();
}
const ON = "#FFFFFF";
function check(sk, P) {
  const r = {}, worst = (c, keys) => { let w = { d: 1e9 }; for (const p of P) for (const k of keys) { const d = dE(c, p[k]); if (d < w.d) w = { d, to: p.name + " " + k + " " + p[k] }; } return w; };
  r.흰글자_강조 = contrast(ON, sk.강조); r.흰글자_누름 = contrast(ON, sk.누름); r.강조_on_연한바탕 = contrast(sk.강조, sk.연한바탕);
  const a = worst(sk.강조, ["ink", "dot"]), b = worst(sk.누름, ["ink", "dot"]), c = worst(sk.연한바탕, ["bg"]);
  r.옵션과_강조 = a; r.옵션과_누름 = b; r.옵션과_연한바탕 = c; r.누름_강조 = dE(sk.누름, sk.강조);
  const fails = [];
  if (r.흰글자_강조 < 4.5) fails.push("흰 글자 대비(강조) " + r.흰글자_강조.toFixed(2));
  if (r.흰글자_누름 < 4.5) fails.push("흰 글자 대비(누름) " + r.흰글자_누름.toFixed(2));
  if (r.강조_on_연한바탕 < 4.5) fails.push("선택 줄 글자 대비 " + r.강조_on_연한바탕.toFixed(2));
  if (a.d < 15) fails.push("옵션 색과 겹침(강조 ~ " + a.to + " ΔE " + a.d.toFixed(1) + ")");
  if (b.d < 15) fails.push("옵션 색과 겹침(누름 ~ " + b.to + " ΔE " + b.d.toFixed(1) + ")");
  if (c.d < 6) fails.push("옵션 바탕과 겹침(연한바탕 ~ " + c.to + " ΔE " + c.d.toFixed(1) + ")");
  if (r.누름_강조 < 5) fails.push("누름이 강조와 안 갈림 ΔE " + r.누름_강조.toFixed(1));
  const rd = (x) => (typeof x === "number" ? +x.toFixed(2) : { d: +x.d.toFixed(1), to: x.to });
  return { pass: !fails.length, fails, n: Object.fromEntries(Object.entries(r).map(([k, v]) => [k, rd(v)])) };
}
// 후보 찾기: 색상각 H(5° 간격)마다 강조 L 28~52 · C 15~75, 누름 = 같은 H에서 L −8, 연한바탕 = 같은 H에서 L 95~98(옵션 바탕보다 밝게) — 검수 통과한 것 중 옵션과 멀고 선명한 것
const NAMES = [[0, "자두"], [20, "와인"], [40, "벽돌"], [60, "구리"], [80, "올리브"], [100, "올리브"], [120, "숲"], [140, "숲"], [160, "숲"], [180, "청록"], [200, "청록"], [215, "바다"], [230, "바다"], [250, "남색"], [265, "남색"], [280, "쪽빛"], [300, "포도"], [320, "자주"], [340, "자두"], [360, "자두"]];
const hueName = (H) => NAMES.reduce((b, x) => (Math.abs(x[0] - H) < Math.abs(b[0] - H) ? x : b))[1];
function search(P) {
  const all = [];
  for (let H = 0; H < 360; H += 5) { let best = null;
    for (let L = 28; L <= 52; L += 2) for (let C = 15; C <= 75; C += 5) {
      const 강조 = lch(L, C, H), 누름 = lch(L - 8, C, H); if (!강조 || !누름) continue;
      let sk = null, ck = null;   /* 연한바탕: 옵션 바탕(L 90~94)보다 밝은 쪽에서 처음 통과하는 것 */
      for (const [bl, bc] of [[95, 8], [95, 6], [96, 8], [96, 6], [97, 6], [97, 4], [98, 4]]) { const 연한바탕 = lch(bl, bc, H); if (!연한바탕) continue; const t = { 강조, 연한바탕, 누름, 그위글자: ON }, c = check(t, P); if (c.pass) { sk = t; ck = c; break; } }
      if (!sk) continue;
      const score = Math.min(ck.n.옵션과_강조.d, ck.n.옵션과_누름.d) + C / 10;   /* 옵션과 멀고 선명한 것 */
      if (!best || score > best.score) best = { H, L, C, sk, ck, score };
    }
    if (best) all.push(best); }
  all.sort((a, b) => b.score - a.score);
  const pick = []; for (const c of all) { if (pick.every((p) => dE(p.sk.강조, c.sk.강조) >= 20)) pick.push(c); if (pick.length >= 8) break; }
  pick.sort((a, b) => a.H - b.H);
  const used = {}; return pick.map((p) => { let n = hueName(p.H); used[n] = (used[n] || 0) + 1; if (used[n] > 1) n += used[n]; return Object.assign({ id: n, H: p.H }, p.sk, { check: p.ck }); });
}
function skins() {
  const P = optPal(), V = JSON.parse(fs.readFileSync(path.join(__dirname, "values.json"), "utf8"));
  const A = require("./accent-lib.cjs").accent(V), base = { id: "하다", 강조: A.강조, 연한바탕: A.연한바탕, 누름: A.누름, 그위글자: A.위글자 };   /* 기본 = values.json 강조 묶음(틀 머리 :root에 들어가는 값) */
  base.check = check(base, P);
  const SKIN = require("./skin-lib.js");
  const 후보 = P.map((p) => { const m = SKIN.make(p.ink, p.bg); return Object.assign({ id: p.name, from: "옵션 " + p.name + " 글자 " + p.ink + " · 바탕 " + p.bg, 강조: m.강조, 연한바탕: m.연한바탕, 누름: m.누름, 그위글자: m.위글자 }, { 대비: m.대비, 메모: m.메모 }); });
  base.대비 = { 흰글자_강조: +contrast(ON, base.강조).toFixed(2), 흰글자_누름: +contrast(ON, base.누름).toFixed(2), 강조_on_연한바탕: +contrast(base.강조, base.연한바탕).toFixed(2) };
  return { _설명: "skins.cjs가 만듦 — 손으로 고치지 말 것. 강조 묶음(강조 · 연한바탕 · 누름 · 그위글자). 기본 = 하다(values.json 강조) · 후보 = 옵션 " + P.length + "색(엔진 OPTPAL0) · 직접 고르기 = skin-lib.js · 이전 = 처음 자동 검수 8벌(버림 후보)", 규칙: SKIN.RULE, 옵션: P, 기본: base, 후보, 이전: search(P) };
}
module.exports = { skins, check, contrast, dE };
if (require.main === module) {
  const S = skins();
  const line = (s) => s.id.padEnd(5) + " " + s.강조 + " " + s.연한바탕 + " " + s.누름 + " · 흰글자 " + s.check.n.흰글자_강조 + "/" + s.check.n.흰글자_누름 + " · 선택글자 " + s.check.n.강조_on_연한바탕 + " · 옵션과 ΔE " + s.check.n.옵션과_강조.d + "(" + s.check.n.옵션과_강조.to + ")" + (s.check.pass ? " · 통과" : " · ✗ " + s.check.fails.join(" / "));
  console.log("옵션 " + S.옵션.length + "색: " + S.옵션.map((p) => p.name).join(" "));
  console.log("기본 " + line(S.기본)); S.후보.forEach((s) => console.log("후보 " + s.id.padEnd(4) + " " + s.강조 + " " + s.연한바탕 + " " + s.누름 + " · 흰글자 " + s.대비.흰글자_강조 + "/" + s.대비.흰글자_누름 + " · 선택글자 " + s.대비.강조_on_연한바탕 + (s.메모 ? " · " + s.메모 : "")));
  S.이전.forEach((s) => console.log("이전 " + line(s))); console.log("규칙: " + S.규칙);
  if (!process.argv.includes("--print")) fs.writeFileSync(path.join(__dirname, "skins.json"), JSON.stringify(S, null, 1) + "\n");
}
