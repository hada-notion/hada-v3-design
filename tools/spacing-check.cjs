// node tools/spacing-check.cjs [--write] [--list]  — 간격 규칙 검사(대표 261215)
//   규칙: 레이아웃 여백(화면 · 구역 · 카드 사이) = 8 · 16 · 24(간격-기본 · 간격-묶음 · 간격-틀) / 부품 안쪽 = 4 · 8 · 12(간격-붙임 · 간격-기본 · 간격-칸여백). 코드엔 이름만.
//   숫자 이름(⟦값:간격-N⟧ · ⟦값:여백-…⟧)은 옛 이름 — 새로 쓰지 못한다. 지금 쓰임은 '옛 목록'(tools/parts/values/spacing-legacy.json: 파일별 이름별 개수)으로 허용(개수 고정).
//   막는 것: 옛 목록에 없는 파일·이름에 숫자 간격이 생김 / 같은 칸의 개수가 늘어남. 줄어드는 것은 통과(→ --write 로 목록을 줄여 고정).
//   날 px 여백(margin · padding · gap에 직접 쓴 숫자)은 이번엔 세어서 보여 주기만(막지 않음).
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, ".."), LEG = path.join(__dirname, "parts/values/spacing-legacy.json"), WRITE = process.argv.includes("--write"), LIST = process.argv.includes("--list");
const files = cp.execSync("git -c core.quotepath=off ls-files tools project/Full.dc.html", { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(Boolean)
  .filter((f) => /\.(js|cjs|html|txt|css)$/.test(f) && !/(drafts|fixtures)\//.test(f) && !/^tools\/(editor|range)\//.test(f) && !/^tools\/parts\/(values\/|p\d|preal\/|fixtures)/.test(f) && f !== "tools/spacing-check.cjs");
const TOK = /⟦값:(간격-\d+|여백-[^⟧|]+)(?:\|[^⟧]*)?⟧/g, RAW = /(?:margin|padding|gap)(?:-[a-z]+)?:\s*(?:\d+px\s*)+/g;
const now = {}; let raw = 0;
for (const f of files) {
  const s = fs.readFileSync(path.join(ROOT, f), "utf8");
  for (const m of s.matchAll(TOK)) { (now[f] = now[f] || {})[m[1]] = ((now[f] || {})[m[1]] || 0) + 1; }
  raw += (s.match(RAW) || []).length;
}
const total = (o) => Object.values(o).reduce((a, b) => a + Object.values(b).reduce((x, y) => x + y, 0), 0);
if (WRITE) { const sorted = {}; for (const f of Object.keys(now).sort()) sorted[f] = Object.fromEntries(Object.entries(now[f]).sort()); fs.writeFileSync(LEG, JSON.stringify({ _설명: "숫자 간격 이름(간격-N · 여백-…)의 지금 쓰임 — 옛 목록(대표 261215). 늘리지 않는다(tools/spacing-check.cjs). 이름으로 바꿔 줄어들면 node tools/spacing-check.cjs --write 로 줄여 고정", ...sorted }, null, 1) + "\n"); console.log("썼음 " + total(now) + "곳 · " + Object.keys(now).length + "개 파일"); process.exit(0); }
const leg = JSON.parse(fs.readFileSync(LEG, "utf8")); delete leg._설명;
const bad = []; let fewer = 0;
for (const f of Object.keys(now)) for (const [n, c] of Object.entries(now[f])) { const o = (leg[f] || {})[n] || 0; if (c > o) bad.push(f + " · " + n + " " + o + " → " + c + (o ? "" : " (옛 목록에 없음)")); }
for (const f of Object.keys(leg)) for (const [n, o] of Object.entries(leg[f])) if (((now[f] || {})[n] || 0) < o) fewer++;
if (LIST) for (const f of Object.keys(now)) console.log(f + " " + JSON.stringify(now[f]));
if (bad.length) { console.log("✗ 숫자 간격 이름이 늘었음 — 새 코드는 이름으로 쓴다(레이아웃 8·16·24 = 간격-기본·묶음·틀 / 부품 안쪽 4·8·12 = 간격-붙임·기본·칸여백)"); bad.slice(0, 12).forEach((b) => console.log("      " + b)); process.exit(1); }
console.log("✓ 숫자 간격 이름 " + total(now) + "곳 — 옛 목록 안(늘지 않음)" + (fewer ? " · 줄어든 칸 " + fewer + "개 → node tools/spacing-check.cjs --write 로 목록을 줄여 고정" : "") + " · 날 px 여백 " + raw + "곳(세기만)");
