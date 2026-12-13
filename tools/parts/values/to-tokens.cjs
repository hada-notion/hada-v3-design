// 값 층 2단계 ③ 영역 파일의 색 hex → 이름표 ⟦값:이름⟧ (조립 때 inject-hook.cjs가 값으로 바꿈)
//   node tools/parts/values/to-tokens.cjs            — 바꿀 곳 수만 셈(파일 안 씀)
//   node tools/parts/values/to-tokens.cjs --write    — 파일에 씀(그 뒤 node tools/rebuild.cjs)
//   node tools/parts/values/to-tokens.cjs --impact   — 부품 밖 흩어진 값 자리 수(참고, 파일별) — 다른 영역을 이름표로 덮을 곳이 아님: 부품 밖은 scatter.cjs로 자리를 부품으로 바꾼다(부품 안 값만 이름표)
// 투명도: rgba(r,g,b,a)의 a가 values.json 투명도묶음에 있으면 묶음 대표 투명도로(같은 바탕 색 · 차이 ≤ 0.04, 대표 261213 카드 12)
// 바꾸는 것: 대문자 6자리 #RRGGBB 중 기둥 값(values.json 색) · 버림 값(values.json 버림 → 남은 기둥). '쓸' 값 · 투명도 꼴 · 소문자 · 3자리 · rgba는 글자 그대로(수만 보고)
// 대상(대표 지시): tools/parts/tpl/*.html · tools/menus/parts/opt-lib.js · tools/parts/*.html(부품 마크업)
//   뺌(다른 하위 작업 중): tools/parts/tpl/card-*.html · tools/menus/parts/val-lib.js · tools/parts/build-viewer.cjs · tools/parts/viewer-tpl.html · tools/menus/parts/core/* · prev-sets.json
//   엔진 조각 안 부품 복사 구역(▼부품:… ~ ▲부품:…)은 안 건드림(원본에서 rebuild가 다시 채움)
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, "../../.."), V = require("./values.json"), { areaOf } = require("./survey.cjs");
const BY = {}; for (const [n, h] of Object.entries(V.색)) if (!V.별칭[n] && !BY[h]) BY[h] = n;   // 합쳐진 이름 말고 남은 기둥 이름
for (const [h, n] of Object.entries(V.버림)) BY[h] = n;
const AL = V.투명도묶음 || {}, RGBA = /rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([\d.]+)\s*\)/g;
const HEXRE = /(^|[^&\w])(#[0-9A-Fa-f]{8}|#[0-9A-Fa-f]{6}|#[0-9A-Fa-f]{3,4})(?![0-9A-Za-z_-])/g, ZONE = /(?:<!--|\/\*) ▼부품:(\S+) 원본[\s\S]*?(?:<!--|\/\*) ▲부품:\1 ?(?:-->|\*\/)/g;
const SKIP = /^tools\/parts\/tpl\/card-|^tools\/menus\/parts\/val-lib\.js$|^tools\/parts\/(build-viewer\.cjs|viewer-tpl\.html)$|^tools\/menus\/parts\/core\/|prev-sets\.json$/;
const TARGET = /^tools\/parts\/tpl\/[^/]+\.html$|^tools\/menus\/parts\/opt-lib\.js$|^tools\/parts\/[^/]+\.html$/;
const files = cp.execSync("git ls-files", { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean);
const IMPACT = process.argv.includes("--impact"), WRITE = process.argv.includes("--write");
const rows = []; let tot = { tok: 0, keep: 0, other: 0, files: 0 };
for (const f of files) { if (!/\.(js|cjs|html|css|txt|json)$/.test(f)) continue;
  const inT = TARGET.test(f) && !SKIP.test(f); if (IMPACT ? (inT || !["값·부품", "기본틀", "보기", "메뉴", "휴대폰", "도구", "기타", "보고서 HTML"].includes(areaOf(f)) || /^docs\/|^project\/(?!Full)/.test(f)) : !inT) continue;
  const s = fs.readFileSync(path.join(ROOT, f), "utf8"); let tok = 0, keep = 0, other = 0; const zones = [];
  const masked = s.replace(ZONE, (m) => { zones.push(m); return "\u0000" + (zones.length - 1) + "\u0000"; });
  const t = masked.replace(HEXRE, (m, pre, h) => { if (!/^#[0-9A-F]{6}$/.test(h)) { other++; return m; } const n = BY[h]; if (n) { tok++; return pre + "⟦값:" + n + "⟧"; } keep++; return m; })
    .replace(RGBA, (m, r, g, b, a) => { const k = "#" + [r, g, b].map((x) => (+x).toString(16).padStart(2, "0")).join("").toUpperCase() + "/" + +a, to = AL[k]; if (!to) return m; tok++; return "rgba(" + r + "," + g + "," + b + "," + to.split("/")[1] + ")"; })
    .replace(/\u0000(\d+)\u0000/g, (m, i) => zones[+i]);
  const rg = (masked.match(/rgba?\(/g) || []).length; other += rg;
  if (tok || keep || other) rows.push([f, tok, keep, other]); if (tok) { tot.tok += tok; tot.files++; if (WRITE && !IMPACT) fs.writeFileSync(path.join(ROOT, f), t); }
  tot.keep += keep; tot.other += other; }
for (const [f, a, b, c] of rows) console.log(f.padEnd(60) + " 이름표 " + String(a).padStart(4) + " · 쓸(그대로) " + String(b).padStart(4) + " · 다른 꼴 " + String(c).padStart(4));
console.log((IMPACT ? "부품 밖 흩어진 값 자리 수(참고 · 안 바꿈) " : WRITE ? "바꿈 " : "바꿀 곳 ") + "합계: 파일 " + tot.files + " · 이름표 " + tot.tok + " · 쓸(그대로) " + tot.keep + " · 다른 꼴 " + tot.other);
