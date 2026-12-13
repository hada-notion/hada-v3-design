// 칩·배지 손그림 곳 세기 — '셋 중 어디로' 표 (대표 261213 "3가지로 확정, 상태 점은 사각으로", 시안 S-261213-badge-3kinds 채택)
//   node tools/parts/values/badge-survey.cjs          — 영역별 표를 찍고 badges.json에 씀(값 탭 '칩·배지' · 끝 보고 '영향' 목록)
// 스타일 한 덩이(style="…" · CSS 규칙 { … })마다 모양을 보고 나눔(손으로 쓴 원본만, 시트 · 복사 구역 뺌 — survey.cjs와 같은 범위):
//   알약 = border-radius 99px 이상 + 바탕 → ② 상태 표시(알약 없앰)
//   둥근 점 = 폭 · 높이 10px 이하 + border-radius 50% → ② 상태 점(8 · 모서리 2 사각)  ※ 상태가 아닌 표시(아바타 · 라디오 · 진행 점)도 섞여 있어 '살펴볼 곳'
//   꼬리표 = 높이 16~20px + 글자 10~11px + 바탕 → ③ 꼬리표(valMake('tag'))
//   칩 = 높이 22~26px + 모서리 4~6px + 바탕 + 글자 12~13px → ① 옵션 칩(사용자가 고른 값, valMake('opt')) 또는 ② 상태 표시(시스템 상태 — 바탕 없앰)
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, "../../.."), { areaOf } = require("./survey.cjs");
const GEN = [/^docs\/(app|parts|range|editor)\//, /^docs\/index\.html$/, /^project\//];
const files = cp.execSync("git ls-files", { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter((f) => /\.(js|cjs|html|css|txt)$/.test(f) && !GEN.some((r) => r.test(f)) || f === "project/Full.dc.html");
const px = (s, k) => { const m = s.match(new RegExp("(?:^|[;\\s{\"'])" + k + "\\s*:\\s*(\\d+(?:\\.\\d+)?)px")); return m ? +m[1] : null; };
const KIND = [
  ["알약", "② 상태 표시(알약 없앰)", (s) => { const r = s.match(/border-radius\s*:\s*(\d+)px/); return r && +r[1] >= 99 && /background(-color)?\s*:\s*(?!transparent|none)[#a-z{]/i.test(s); }],
  ["둥근 점", "② 상태 점(사각) — 살펴볼 곳", (s) => { const w = px(s, "width"), h = px(s, "height"); return w != null && w <= 10 && h != null && h <= 10 && /border-radius\s*:\s*50%/.test(s); }],
  ["꼬리표", "③ 꼬리표 valMake('tag')", (s) => { const h = px(s, "height"), f = px(s, "font-size"); return h >= 16 && h <= 20 && f >= 10 && f <= 11 && /background\s*:/.test(s); }],
  ["칩", "① 옵션 칩 또는 ② 상태 표시", (s) => { const h = px(s, "height"), r = (s.match(/border-radius\s*:\s*(\d+)px/) || [])[1], f = px(s, "font-size"); return h >= 22 && h <= 26 && r >= 4 && r <= 6 && f >= 12 && f <= 13 && /background\s*:/.test(s); }],
];
function run() {
  const by = {}, files2 = {};
  for (const f of files) {
    const a = areaOf(f); if (!a || a === "시트") continue;
    let s = fs.readFileSync(path.join(ROOT, f), "utf8");
    s = s.replace(/(?:<!--|\/\*) ▼부품:(\S+) 원본[\s\S]*?(?:<!--|\/\*) ▲부품:\1 ?(?:-->|\*\/)/g, "");
    const blocks = (s.match(/style="[^"]*"|style='[^']*'|\{[^{}]{8,400}\}/g) || []);
    for (const b of blocks) for (const [k, to, t] of KIND) if (t(b)) { const o = (by[a] = by[a] || {}); o[k] = (o[k] || 0) + 1; const F = (files2[k] = files2[k] || {}); F[f] = (F[f] || 0) + 1; break; }
  }
  return { _설명: "badge-survey.cjs가 만듦 — 손으로 고치지 말 것", 갈래: KIND.map(([k, to]) => ({ k, to })), 영역: by, 파일: Object.fromEntries(Object.entries(files2).map(([k, F]) => [k, Object.entries(F).sort((x, y) => y[1] - x[1]).map(([f, n]) => ({ f, a: areaOf(f), n }))])) };
}
module.exports = { run };
if (require.main === module) {
  const R = run(), K = R.갈래.map((x) => x.k), A = Object.keys(R.영역).sort();
  console.log("영역".padEnd(10) + K.map((k) => k.padStart(7)).join("")); A.forEach((a) => console.log(a.padEnd(10) + K.map((k) => String(R.영역[a][k] || 0).padStart(8)).join("")));
  R.갈래.forEach((x) => console.log(x.k + " → " + x.to + " · 파일 많은 순 " + (R.파일[x.k] || []).slice(0, 6).map((y) => y.f.split("/").pop() + "×" + y.n).join(" ")));
  fs.writeFileSync(path.join(__dirname, "badges.json"), JSON.stringify(R, null, 1) + "\n");
}
