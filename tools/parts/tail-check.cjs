// 두 카드('쓰는 곳' · '입력 값 규격')가 없는 부품 장을 셈 (대표 261213 "모든 장에 두 표")
//   node tools/parts/tail-check.cjs            — project/C-P*.dc.html 전부를 보고, 없는 장 이름과 수를 찍음(없는 장이 있어도 종료 0 — 알림용)
//   node tools/parts/tail-check.cjs --from 14  — C-P14 이후 장만 셈, 없는 장이 있으면 종료 1
// 카드 찾는 법: sheet-tail.cjs가 남기는 표지 data-tail="쓰는 곳" · "입력 값 규격" 또는 옛 도우미(gen-a-lib · p03-lib · parts-f-lib)의 카드 제목 글.
const fs = require("fs"), path = require("path");
const PROJ = path.join(__dirname, "..", "..", "project"), fi = process.argv.indexOf("--from"), FROM = fi >= 0 ? parseInt(process.argv[fi + 1], 10) : 0;
const has = (s, k) => s.includes('data-tail="' + k + '"') || new RegExp("font-size:17px;font-weight:700\">" + k + "(<| —)").test(s);
const bad = [];
let n = 0;
for (const f of fs.readdirSync(PROJ).filter((f) => /^C-P\d+[A-Za-z]?-.*\.dc\.html$/.test(f)).sort()) {
  if (parseInt(f.match(/^C-P(\d+)/)[1], 10) < FROM) continue;
  n++;
  const s = fs.readFileSync(path.join(PROJ, f), "utf8"), miss = ["쓰는 곳", "입력 값 규격"].filter((k) => !has(s, k));
  if (miss.length) bad.push(f.replace(/\.dc\.html$/, "") + " — 없음: " + miss.join(" · "));
}
bad.forEach((l) => console.log("✗ " + l));
console.log("두 카드 없는 장 " + bad.length + " / 장 " + n + (FROM ? " (C-P" + FROM + " 이후)" : ""));
process.exitCode = FROM && bad.length ? 1 : 0;
