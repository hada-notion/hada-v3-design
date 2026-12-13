// 값 파일 초안 + 묶음 후보 (값 층 1단계 ②)
//   node tools/parts/values/draft.cjs          — values.json(이름 → 값, 초안)을 쓰고, decide.txt(대표가 정하는 표)가 없으면 만듦 · 묶음 후보 표는 부품 보기 값 탭(build-viewer가 draft()를 부름)
//   node tools/parts/values/draft.cjs --print  — 쓰지 않고 요약만
// 기둥 = 코드(시트 뺌)에서 PILLAR곳 이상 쓰인 값 → 이름을 받음. 나머지 = 가장 가까운 기둥의 '묶음 후보'(색 ΔE < NEAR.색 · 치수 ±NEAR.px)
//   가까운 기둥이 없으면 '홀로' — 대표가 쓸까/버릴까를 정함. 기둥끼리 가까우면 '기둥끼리 가까움'에 따로 적음
// 이름은 임시(용어는 다음 단계): 색 = 계열-밝기(1 밝음 ~ 9 어두움), 치수 = 종류-숫자
const fs = require("fs"), path = require("path");
const { survey } = require("./survey.cjs");
const PILLAR = { 색: 10, 글자: 10, 굵기: 10, 간격: 20, 모서리: 20 }, NEAR = { 색: 8, px: 1 };

function lab(h) {
  const [R, G, B] = [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16) / 255).map((c) => (c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92));
  const X = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, Y = R * 0.2126 + G * 0.7152 + B * 0.0722, Z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}
const dE = (a, b) => { const x = lab(a), y = lab(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
function family(h) {   // 계열 = HSL 색상각(채도 낮으면 회색) · 밝기 = Lab L을 1(밝음) ~ 9(어두움)
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1)), [L, A, B] = lab(h);
  let H = d === 0 ? 0 : mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; H = (H * 60 + 360) % 360;
  const fam = s < 0.15 || Math.hypot(A, B) < 5 ? "회색" : H < 15 || H >= 345 ? "빨강" : H < 40 ? "주황" : H < 65 ? "노랑" : H < 160 ? "초록" : H < 195 ? "청록" : H < 250 ? "파랑" : H < 290 ? "보라" : "분홍";
  return [fam, Math.min(9, Math.max(1, Math.round((100 - L) / 11) + 1))];
}
const slim = (x) => { const fl = Object.keys(x.files).filter((f) => !/^project\/C-P|^tools\/parts\/(gen-p|p37)/.test(f) && require("./survey.cjs").areaOf(f) !== "시트");
  return Object.assign({ v: x.v, code: x.code, areas: Object.fromEntries(Object.entries(x.areas).filter(([a]) => a !== "시트")), files: fl.length }, x.code < 20 ? { fl: fl.map((f) => f + (x.files[f] > 1 ? " ×" + x.files[f] : "")) } : {}); };

function draft() {
  const S = survey(), values = { _설명: "값 파일 초안(이름 → 값) — node tools/parts/values/draft.cjs가 만듦. 이름은 임시(용어는 다음 단계, 대표가 정함). 대표가 정한 뒤로는 이 파일이 원본(손으로 고침)이 되고 draft.cjs --write를 더 돌리지 않음" }, groups = {};
  // 색 (투명도 붙은 꼴 #RRGGBB/a 는 바탕 색 기둥 밑 '투명도 꼴'로)
  const col = S.values["색"].filter((x) => x.code), solid = col.filter((x) => /^#[0-9A-F]{6}$/.test(x.v)), odd = col.filter((x) => !/^#[0-9A-F]{6}$/.test(x.v));
  const P = solid.filter((x) => x.code >= PILLAR.색), used = new Set(P.map((x) => x.v)), names = {};
  const pill = P.map((x) => { const [f, l] = family(x.v); let n = f + "-" + l; if (names[n]) { let i = 2; while (names[n + "." + i]) i++; n = n + "." + i; } names[n] = x.v; return Object.assign(slim(x), { name: n, near: [], alpha: [] }); });
  for (const x of solid.filter((x) => !used.has(x.v))) {
    let best = null; for (const p of pill) { const d = dE(x.v, p.v); if (!best || d < best.d) best = { p, d }; }
    if (best && best.d < NEAR.색) best.p.near.push(Object.assign(slim(x), { d: +best.d.toFixed(1) })); else (groups.색홀로 = groups.색홀로 || []).push(Object.assign(slim(x), { name: family(x.v).join("-"), d: best ? +best.d.toFixed(1) : null, to: best ? best.p.name : null }));
  }
  for (const x of odd) { const base = x.v.slice(0, 7), p = pill.find((q) => q.v === base); if (p) p.alpha.push(slim(x)); else (groups.색홀로 = groups.색홀로 || []).push(Object.assign(slim(x), { name: "투명도 꼴", d: null, to: null })); }
  const close = []; for (let i = 0; i < pill.length; i++) for (let j = i + 1; j < pill.length; j++) { const d = dE(pill[i].v, pill[j].v); if (d < 4) close.push({ a: pill[i].name, b: pill[j].name, d: +d.toFixed(1) }); }
  values.색 = Object.fromEntries(pill.slice().sort((a, b) => a.name.localeCompare(b.name, "ko")).map((p) => [p.name, p.v]));
  groups.색 = pill; groups.색기둥끼리 = close;
  // 치수(글자 · 굵기 · 간격 · 모서리): 음수 간격은 같은 크기의 바깥쪽 당김 — 크기로 묶음
  for (const k of ["글자", "굵기", "간격", "모서리"]) {
    const L = S.values[k].filter((x) => x.code), mag = (v) => Math.abs(+v), Pp = L.filter((x) => x.code >= PILLAR[k] && +x.v >= 0);
    const pp = Pp.map((x) => Object.assign(slim(x), { name: k + "-" + x.v, near: [], neg: [] }));
    for (const x of L.filter((x) => !Pp.includes(x))) {
      const same = pp.find((p) => +p.v === mag(x.v)); if (same && +x.v < 0) { same.neg.push(slim(x)); continue; }
      let best = null; for (const p of pp) { const d = Math.abs(+p.v - mag(x.v)); if (!best || d < best.d) best = { p, d }; }
      const tag = k === "모서리" && +x.v >= 99 ? "동그란 면(규칙: 사각형 + 둥근 모서리) — 버림 후보" : null;
      if (best && best.d <= NEAR.px && k !== "굵기" && !tag) best.p.near.push(Object.assign(slim(x), { d: best.d })); else (groups[k + "홀로"] = groups[k + "홀로"] || []).push(Object.assign(slim(x), { name: k + "-" + x.v, d: best ? best.d : null, to: best ? best.p.name : null, tag }));
    }
    values[k] = Object.fromEntries(pp.slice().sort((a, b) => +a.v - +b.v).map((p) => [p.name, +p.v]));
    groups[k] = pp.sort((a, b) => +a.v - +b.v);
  }
  groups._설명 = "draft.cjs가 만듦 — 손으로 고치지 말 것. 기둥(이름 받은 값)마다 near = 같은 뜻 후보(색 ΔE · 치수 px 차이 d) · alpha = 투명도 꼴 · neg = 음수 간격. *홀로 = 가까운 기둥 없음. 색기둥끼리 = 기둥끼리 가까움(ΔE < 4)";
  groups._기준 = { PILLAR, NEAR, 조사: { 색: col.length, 글자: S.values.글자.filter((x) => x.code).length, 굵기: S.values.굵기.filter((x) => x.code).length, 간격: S.values.간격.filter((x) => x.code).length, 모서리: S.values.모서리.filter((x) => x.code).length }, 영역: S.areas };
  return { values, groups };
}
// 대표가 나노로 정하는 표: 줄마다 끝의 '?'를 '쓸'(따로 이름 받음) 또는 '버림'(→ 화살표의 기둥으로 묶음)으로 고침. 기둥 이름 줄은 '이름 바꿈: 새이름'도 됨
function decideText(G) {
  const L = ["# 값 묶음 정하기 — tools/parts/values/decide.txt (draft.cjs가 처음 한 번 만듦, 그 뒤로는 대표가 고침)",
    "# 줄 끝 ? 를 고침:  쓸 = 따로 이름을 받는 값으로 남김 · 버림 = → 오른쪽 기둥으로 묶음(2단계에서 그 값으로 바꿈)",
    "# 기둥 줄(= 로 시작)은 그대로 두면 이름 받음. 이름을 바꾸려면 줄 끝에 '이름: 새이름'",
    "# 숫자: 코드에서 쓰인 곳 수(시트 뺌) · ΔE = 색 차이(2 아래는 눈으로 거의 못 가림) · ±n = px 차이", ""];
  const kinds = ["색", "글자", "굵기", "간격", "모서리"];
  for (const k of kinds) {
    L.push("## " + k);
    for (const p of G[k]) { L.push("= " + p.name + "  " + p.v + "  (" + p.code + "곳)");
      for (const x of p.near) L.push("    " + x.v + "  (" + x.code + "곳, " + (k === "색" ? "ΔE " + x.d : "±" + x.d) + ")  → " + p.name + "  ?");
      for (const x of p.alpha || []) L.push("    " + x.v + "  (" + x.code + "곳, 투명도 꼴)  → " + p.name + " 투명도  ?"); }
    const H = G[k + "홀로"] || [];
    if (H.length) { L.push("  가까운 기둥 없음:"); for (const x of H) L.push("    " + x.v + "  (" + x.code + "곳" + (x.to ? ", 가장 가까운 " + x.to + " " + (k === "색" ? "ΔE " + x.d : "±" + x.d) : "") + (x.tag ? ", " + x.tag : "") + ")  ?"); }
    if (k === "색" && G.색기둥끼리.length) { L.push("  기둥끼리 가까움(ΔE < 4) — 하나로 합칠지:"); for (const c of G.색기둥끼리) L.push("    " + c.a + " ~ " + c.b + "  ΔE " + c.d + "  ?"); }
    L.push("");
  }
  return L.join("\n") + "\n";
}
module.exports = { draft, dE };
if (require.main === module) {
  const { values, groups } = draft();
  for (const k of ["색", "글자", "굵기", "간격", "모서리"]) {
    const g = groups[k], hol = groups[k + "홀로"] || [];
    console.log(k + ": 기둥 " + g.length + " · 묶음 후보 " + g.reduce((s, p) => s + p.near.length, 0) + " · 홀로 " + hol.length + (k === "색" ? " · 기둥끼리 가까움 " + groups.색기둥끼리.length : ""));
  }
  console.log(Object.entries(values.색).map(([n, v]) => n + " " + v).join(" | "));
  console.log(groups.색기둥끼리.map((c) => c.a + "~" + c.b + " ΔE" + c.d).join(" | "));
  if (!process.argv.includes("--print")) { { const VP = path.join(__dirname, "values.json"); let keep = null, keepT = null; try { const J = JSON.parse(fs.readFileSync(VP, "utf8")); keep = J.강조; keepT = J.투명; } catch (e) {}   /* 강조(스킨) · 투명(오버레이 · 그림자) 묶음은 손으로 두는 칸 — 다시 만들어도 그대로 */
      fs.writeFileSync(VP, JSON.stringify(Object.assign({ _설명: values._설명 }, keep ? { 강조: keep } : {}, keepT ? { 투명: keepT } : {}, values), null, 1) + "\n"); }
    const D = path.join(__dirname, "decide.txt");
    if (fs.existsSync(D) && !process.argv.includes("--decide")) console.log("decide.txt 있음 — 대표가 고치는 파일이라 덮지 않음(새로 만들려면 --decide)"); else { fs.writeFileSync(D, decideText(groups)); console.log("decide.txt 씀"); } }
}
