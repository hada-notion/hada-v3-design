// 값 전수 조사 (값 층 1단계 ①, 대표 261213 "구조 먼저, 값 층부터")
//   node tools/parts/values/survey.cjs            — 영역별 곳 수 · 값마다 곳 수 요약을 찍음(파일은 안 씀 — 부품 보기 값 탭은 build-viewer가 그릴 때 다시 셈)
//   node tools/parts/values/survey.cjs --json <파일> — 전체 결과(값 · 영역 · 파일별 곳 수)를 JSON으로
// 세는 것: 색(#hex · rgb/rgba) · 글자 크기(px) · 굵기 · 간격(padding · margin · gap, px) · 모서리(border-radius, px)
// 손그림(이름표로 바꿀 대상) = 색 · 글자 · 간격 · 모서리 · 그림자. 크기 px(width · height · top · left · min-/max- 등 폭 · 높이 · 위치)는 값 묶음이 없어 숫자 그대로 두고 손그림 셈에서 뺌(크기 묶음 만들지 않음).
// 세는 곳: 손으로 쓰는 원본만 — git이 추적하는 .js .cjs .html .css .txt .json
//   뺌: 만들어지는 파일(docs/app · docs/index.html · docs/parts · docs/range · docs/editor · project/*.dc.html 중 Full 아닌 조립 결과)
//       엔진 조각 안 부품 복사 구역(▼부품:… ~ ▲부품:…, 원본은 tools/parts/tpl 등에서 따로 셈) · 이 폴더 자신
//   시트(부품 그림: project/C-P* · 부품 시트 · gen-p*)는 '시트'로 따로 셈(화면 코드 아님)
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, "../../..");
const SHEETS = (() => { try { const c = require(ROOT + "/project/canvas.json"); return Object.keys(c.boards).filter((k) => c.boards[k].page === "common-parts"); } catch (e) { return []; } })();

// 영역 나누기(작업구조 영역 이름) — 위에서부터 첫 맞는 것
const AREA = [
  ["값·부품", /^tools\/parts\/values\//, "skip"],
  ["시안", /^tools\/parts\/drafts\//, "skip"],   /* 시안은 화면 코드 아님 — 대표 확인 전 그림 */
  ["시트", /^project\/C-P|^tools\/parts\/(gen-p|parts-lib|p37|p21-|fixtures)|^tools\/parts\/spec\//],
  ["휴대폰", /^tools\/(mobile|app\/mobile-)/],
  ["보고서 HTML", /^docs\/report\//],
  ["기본틀", /^project\/Full\.dc\.html$|^tools\/menus\/parts\/title-row\.html$|^tools\/(build-app\.cjs|app\/|mode\.js|role\.js|branch\.js|page-route\.js)/],
  ["값·부품", /^tools\/parts\/|^tools\/menus\/parts\/(opt-lib|val-lib)\.js$|^tools\/(range|editor)\/|^tools\/icons-feather\.js$/],
  ["보기", /^tools\/menus\/parts\/|^tools\/(gen-table|table-sync|motion)\./],
  ["메뉴", /^tools\/(menus|std)\/|^tools\/[^/]+\.js$|^tools\/(gen-dash|gen-settings|pnl-charts|gen-dash-vals|gen-settings-vals)\./],
  ["도구", /^tools\//],
  ["기타", /./],
];
const areaOf = (f) => { if (SHEETS.includes(f.replace(/^project\//, ""))) return "시트"; for (const [a, re, skip] of AREA) if (re.test(f)) return skip ? null : a; return "기타"; };
const GEN = [/^docs\/(app|parts|range|editor)\//, /^docs\/index\.html$/, /^project\/(?!Full\.dc\.html$|C-P)[^/]+\.dc\.html$/];

function files() {
  const all = cp.execSync("git ls-files --cached --others --exclude-standard", { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(Boolean).sort();
  return all.filter((f) => /\.(js|cjs|html|css|txt|json)$/.test(f) && !GEN.some((re) => re.test(f)) && !(SHEETS.includes(f.replace(/^project\//, "")) ? false : false));
}
// 부품 시트(Main · Components …)는 GEN 규칙에 걸리지만 시트로 셈
function fileList() { const L = files(); for (const s of SHEETS) if (!L.includes("project/" + s) && fs.existsSync(path.join(ROOT, "project", s))) L.push("project/" + s); return L; }

const hex6 = (h) => { h = h.slice(1).toUpperCase(); if (h.length === 3 || h.length === 4) h = h.split("").map((c) => c + c).join(""); return "#" + h; };
// rgb(r,g,b) = 같은 색 #hex로 · 투명도 있으면 #RRGGBB/투명도(rgba(0,0,0,0) = 투명)
const rgbHex = (m) => { const h = "#" + [m[1], m[2], m[3]].map((x) => (+x).toString(16).padStart(2, "0")).join("").toUpperCase(); return m[4] == null || +m[4] === 1 ? h : h + "/" + +m[4]; };
const px = (s) => (String(s).match(/-?\d+(?:\.\d+)?px/g) || []).map((x) => x.replace(/px$/, ""));
const RULES = {
  색: [[/(^|[^&\w])(#[0-9A-Fa-f]{8}|#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3,4})(?![0-9A-Za-z_-])/g, (m) => [hex6(m[2])]],
       [/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/g, (m) => [rgbHex(m)]]],
  글자: [[/font-size\s*:\s*([\d.]+)px/g, (m) => [m[1]]], [/fontSize\s*:\s*['"]?([\d.]+)/g, (m) => [m[1]]], [/\bfont\s*:\s*(?:italic\s+)?(?:\d{3}\s+)?([\d.]+)px/g, (m) => [m[1]]]],
  굵기: [[/font-weight\s*:\s*(\d{3}|bold)/g, (m) => [m[1] === "bold" ? "700" : m[1]]], [/fontWeight\s*:\s*['"]?(\d{3}|bold)/g, (m) => [m[1] === "bold" ? "700" : m[1]]], [/\bfont\s*:\s*(?:italic\s+)?(\d{3})\s+[\d.]+px/g, (m) => [m[1]]]],
  간격: [[/(?:^|[^-\w])(?:padding|margin|gap|row-gap|column-gap)(?:-(?:top|right|bottom|left|inline|block))?\s*:\s*([^;"'}<>]+)/g, (m) => px(m[1])],
         [/(?:padding|margin|gap)(?:Top|Right|Bottom|Left)?\s*:\s*['"]([^'"]+)['"]/g, (m) => px(m[1])]],
  모서리: [[/border(?:-(?:top|bottom)-(?:left|right))?-radius\s*:\s*([^;"'}<>]+)/g, (m) => px(m[1])], [/borderRadius\s*:\s*['"]?([^,'"}]+)/g, (m) => px(/px/.test(m[1]) ? m[1] : m[1] + "px")]],
};

function survey() {
  const out = {}, per = {};
  for (const k of Object.keys(RULES)) out[k] = {};
  for (const f of fileList()) {
    const area = areaOf(f); if (!area) continue;
    let s = fs.readFileSync(path.join(ROOT, f), "utf8");
    s = s.replace(/(?:<!--|\/\*) ▼부품:(\S+) 원본[\s\S]*?(?:<!--|\/\*) ▲부품:\1 ?(?:-->|\*\/)/g, "");   // 복사 구역은 원본에서 셈
    for (const [kind, rules] of Object.entries(RULES)) for (const [re, get] of rules) { re.lastIndex = 0; let m;
      while ((m = re.exec(s))) for (const v of get(m)) { if (v === "" || v == null) continue;
        const o = (out[kind][v] = out[kind][v] || { n: 0, areas: {}, files: {} }); o.n++; o.areas[area] = (o.areas[area] || 0) + 1; o.files[f] = (o.files[f] || 0) + 1;
        const p = (per[area] = per[area] || {}); p[kind] = (p[kind] || 0) + 1; } }
  }
  // 값 = 배열(많은 순). 숫자 열쇠 객체는 JS가 숫자 순으로 늘어놓아 많은 순이 깨지므로 배열로. code = 시트 뺀 곳 수
  for (const k of Object.keys(out)) out[k] = Object.entries(out[k]).map(([v, o]) => Object.assign({ v, code: o.n - (o.areas["시트"] || 0) }, o)).sort((a, b) => b.code - a.code || b.n - a.n);
  return { note: "node tools/parts/values/survey.cjs 가 만듦 — 손으로 고치지 말 것. 영역 나누기는 survey.cjs AREA", areas: per, values: out };
}
module.exports = { survey, areaOf };
if (require.main === module) {
  const r = survey();
  const kinds = Object.keys(r.values), areas = Object.keys(r.areas).sort();
  console.log("영역별 곳 수\n" + ["영역".padEnd(10)].concat(kinds.map((k) => k.padStart(6))).join("") + "\n" + areas.map((a) => a.padEnd(10) + kinds.map((k) => String(r.areas[a][k] || 0).padStart(7)).join("")).join("\n"));
  for (const k of kinds) { const e = r.values[k], c = e.filter((x) => x.code); console.log("\n" + k + " — 코드(시트 뺌) 서로 다른 값 " + c.length + "개 · 곳 " + c.reduce((s, x) => s + x.code, 0) + " | 시트 포함 " + e.length + "개 · 곳 " + e.reduce((s, x) => s + x.n, 0) + "\n  코드 많은 순 " + c.slice(0, 14).map((x) => x.v + "×" + x.code).join(" ")); }
  const ji = process.argv.indexOf("--json"); if (ji > 0 && process.argv[ji + 1]) fs.writeFileSync(process.argv[ji + 1], JSON.stringify(r) + "\n");
}
