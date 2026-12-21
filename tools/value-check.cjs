// node tools/value-check.cjs [--write] [--list]  — 날 값 늘지 않음 검사(값 층 정리, 대표 261216)
//   값에는 이름(⟦값:…⟧)이 있고 코드는 그 이름으로 쓴다. 이름표 밖에 날로 쓴 값(hex · px 여백 · font-size · font-weight · border-radius · border)이
//   지금(옛 목록 tools/parts/values/value-legacy.json: 파일별 종류별 개수)보다 늘면 막는다. 줄어드는 것은 통과(→ --write 로 목록을 줄여 고정).
//   새 색(대표 261221, 경고만): 날 hex · rgb/rgba의 색(#RRGGBB, 투명도는 안 봄)이 값 표(values.json)에도 '지금 쓰는 색' 기준선(tools/parts/values/value-colors.json)에도 없으면 알림.
//     개수 검사는 같은 파일 안에서 값을 새 색으로 바꾸면 못 잡음 → 이 검사가 잡음. 종료 코드는 바꾸지 않음(실패로 올리는 것은 총괄 판단). --write가 두 기준선을 같이 다시 씀
//   세는 곳: spacing-check와 같은 원본(생성물 · drafts · fixtures · tools/parts/p숫자…/(앱 캡처를 구운 시험 카드 사본 p37 등 — 이름표를 못 닮) 제외). 개수는 실제 줄 그대로(복제된 마크업도 그대로 센다).
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, ".."), LEG = path.join(__dirname, "parts/values/value-legacy.json"), WRITE = process.argv.includes("--write"), LIST = process.argv.includes("--list");
const COLS = path.join(__dirname, "parts/values/value-colors.json"), VALS = path.join(__dirname, "parts/values/values.json");
const RGB = /rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\b/g;
const hex6 = (h) => { h = h.replace("#", "").toUpperCase(); return "#" + (h.length === 3 ? h.replace(/./g, "$&$&") : h); };
const rgbHex = (r, g, b) => "#" + [r, g, b].map((x) => Math.min(255, +x).toString(16).padStart(2, "0")).join("").toUpperCase();
const colorsIn = (s, add) => { for (const m of s.matchAll(KINDS_HEX)) add(hex6(m[0])); for (const m of s.matchAll(RGB)) add(rgbHex(m[1], m[2], m[3])); };
const files = cp.execSync("git -c core.quotepath=off ls-files tools project/Full.dc.html", { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(Boolean)
  .filter((f) => /\.(js|cjs|html|txt|css)$/.test(f) && !/(drafts|fixtures)\//.test(f) && !/^tools\/(editor|range)\//.test(f) && !/^tools\/parts\/(values\/|p\d|preal\/|fixtures|view-sheets\/frag\/)/.test(f) && f !== "tools/value-check.cjs" && f !== "tools/spacing-check.cjs" && f !== "tools/value-name-tag.cjs");
const KINDS = {
  "날 hex": { re: /(?<![&\w#-])#(?:[0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})\b(?![-\w])/g },
  "날 px 여백": { re: /(?:margin|padding|gap)(?:-[a-z]+)?:\s*(?:-?[\d.]+(?:px)?\s*)+/g, keep: (t) => /[1-9]\d*(?:\.\d+)?px/.test(t) },
  "날 font-size": { re: /font-size:\s*[\d.]+(?:px|em|rem|pt)/g },
  "날 font-weight": { re: /font-weight:\s*(?:\d{3}|bold|bolder|lighter)\b/g },
  "날 border-radius": { re: /border-radius:\s*[\d.]+px/g },
  "날 border": { re: /\bborder(?:-(?:top|right|bottom|left))?:\s*[\d.]+px/g },
  "날 z-index": { re: /z-index:\s*(?!0\b)\d+/g },   /* 숫자 리터럴만(0 = 층 아님 · {{…}} · var(--z-…) 제외) → 값 표 층-… 이름표(대표 261216) */
  "날 box-shadow": { re: /box-shadow:\s*(?!inset)[^;"'}{$\n]*\d+px/g },   /* px 리터럴만(inset · {{…}} · ${…} 제외) → 그림자-… */
  "날 transition": { re: /transition:[^;"'}\n]*?\d*\.?\d+m?s\b/g },   /* 시간 리터럴 → 시간-… (.7s 연출 예외 · .12s .4s 같은 남는 값도 기준선에 고정) */
  "날 line-height": { re: /line-height:\s*\d*\.?\d+(?!\d|\.|px|em|rem|%)/g },   /* 무단위 숫자만(px로 칸 높이 맞추는 곳은 줄 높이가 아님) → 글자꼴 줄높이 */
};
const KINDS_HEX = KINDS["날 hex"].re;
// rebuild가 자식에 거는 이름표 풀기(inject-hook)는 fs.readFileSync를 감싼다 → 원본 글자 그대로 세려고 readSync로 읽음
const raw = (f) => { const fd = fs.openSync(path.join(ROOT, f), "r"); try { const b = Buffer.alloc(fs.fstatSync(fd).size); let o = 0; while (o < b.length) { const n = fs.readSync(fd, b, o, b.length - o, o); if (!n) break; o += n; } return b.toString("utf8"); } finally { fs.closeSync(fd); } };
const now = {}, seen = {};   /* seen: 색 → 처음 나온 파일 */
for (const f of files) {
  const s = raw(f);
  colorsIn(s, (c) => { if (!seen[c]) seen[c] = f; });
  for (const [k, d] of Object.entries(KINDS)) { let n = 0; for (const m of s.matchAll(d.re)) if (!d.keep || d.keep(m[0])) n++; if (n) (now[f] = now[f] || {})[k] = n; }
}
const total = (o) => { const t = {}; for (const f of Object.keys(o)) for (const [k, c] of Object.entries(o[f])) t[k] = (t[k] || 0) + c; return t; };
const fmt = (t) => Object.keys(KINDS).map((k) => k.replace("날 ", "") + " " + (t[k] || 0)).join(" · ");
if (WRITE) fs.writeFileSync(COLS, JSON.stringify({ _설명: "이름표 밖 날 색(hex · rgb/rgba의 #RRGGBB)으로 지금 원본에 쓰이는 색 목록(대표 261221). 여기에도 values.json에도 없는 색이 원본에 생기면 tools/value-check.cjs가 '새 색' 경고. 갱신 = node tools/value-check.cjs --write. # 없이 적음(다른 검사가 이 파일을 화면 코드의 날 hex로 세지 않게)", 색: Object.keys(seen).sort().map((c) => c.slice(1)) }, null, 1) + "\n");
if (WRITE) { const sorted = {}; for (const f of Object.keys(now).sort()) sorted[f] = Object.fromEntries(Object.entries(now[f]).sort()); fs.writeFileSync(LEG, JSON.stringify({ _설명: "이름표 밖 날 값(hex · px 여백 · font-size · font-weight · border-radius · border)의 지금 쓰임 — 옛 목록(대표 261216). 늘리지 않는다(tools/value-check.cjs). 이름표로 바꿔 줄어들면 node tools/value-check.cjs --write 로 줄여 고정", ...sorted }, null, 1) + "\n"); console.log("썼음 " + fmt(total(now)) + " · " + Object.keys(now).length + "개 파일"); process.exit(0); }
const leg = JSON.parse(fs.readFileSync(LEG, "utf8")); delete leg._설명;
const bad = []; let fewer = 0;
for (const f of Object.keys(now)) for (const [k, c] of Object.entries(now[f])) { const o = (leg[f] || {})[k] || 0; if (c > o) bad.push(f + " · " + k + " " + o + " → " + c + (leg[f] ? "" : " (옛 목록에 없는 파일)")); }
for (const f of Object.keys(leg)) for (const [k, o] of Object.entries(leg[f])) if (((now[f] || {})[k] || 0) < o) fewer++;
let newCols = [];
try {
  const known = new Set(JSON.parse(raw(path.relative(ROOT, COLS))).색.map((c) => "#" + c)); colorsIn(raw(path.relative(ROOT, VALS)), (c) => known.add(c));
  newCols = Object.keys(seen).filter((c) => !known.has(c)).sort();
  if (newCols.length) { console.log("△ 새 색 " + newCols.length + "개 — 값 표(values.json)에도 기준선에도 없음(경고만). 값 표 이름(⟦값:이름⟧)으로 바꾸거나 총괄에 값 추가 요청"); newCols.slice(0, 12).forEach((c) => console.log("      " + c + " · " + seen[c])); }
} catch (e) { console.log("△ 새 색 검사 건너뜀 — 기준선 없음(node tools/value-check.cjs --write)"); }
if (LIST) for (const f of Object.keys(now)) console.log(f + " " + JSON.stringify(now[f]));
if (bad.length) { console.log("✗ 날 값이 늘었음 — 새 코드는 값 표 이름(⟦값:이름⟧)으로 쓴다"); bad.slice(0, 12).forEach((b) => console.log("      " + b)); process.exit(1); }
console.log("✓ 날 값 " + fmt(total(now)) + " — 옛 목록 안(늘지 않음)" + (fewer ? " · 줄어든 칸 " + fewer + "개 → node tools/value-check.cjs --write 로 목록을 줄여 고정" : ""));
