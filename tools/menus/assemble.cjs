// 메뉴 폴더의 '블록 파일'을 공용 엔진 project/Screens.dc.html 의 마커 자리에 조립한다(합치기만).
// 폴더 index.cjs:  blocks: [{ marker: "학생", file: "stu-block.js" }]   (file = 폴더 안 상대 경로)
// 마커 규칙: Screens 안 `  // ○<이름>` 줄부터 `  // ●<이름>` 줄까지(두 줄 포함)가 그 블록 파일의 내용과 같아야 함.
//   node tools/menus/assemble.cjs --check   → 다르면 목록 · 종료코드 1 (build 전 시험용)
//   node tools/menus/assemble.cjs --write   → 블록 파일 내용으로 Screens 의 그 자리를 덮음(그 뒤 Std 생성기가 마커로 그대로 잘라 씀)
// 블록이 하나도 없으면 아무 일도 안 함(0). 블록 파일이 원본, Screens 의 그 자리는 조립 결과.
// 엔진 핵심(261212 부품 연결 시범 1단계): 블록 밖 줄도 parts/core/ 조각 파일이 원본 — parts/core/order.json 순서(core 조각 · block 마커)대로 이으면 Screens 전체와 같아야 함.
//   핵심을 고칠 때는 Screens 가 아니라 parts/core/*.txt 를 고치고 --write. (블록이 새로 생기면 order.json 에 그 마커를 넣어야 함 — 안 넣으면 어긋남)
const fs = require("fs"), path = require("path");
const SC = path.join(__dirname, "..", "..", "project", "Screens.dc.html");
const blocks = require("./load.cjs").blocks();
const write = process.argv.includes("--write");
let src = fs.readFileSync(SC, "utf8"), bad = 0;
for (const b of blocks) {
  const a = src.indexOf("  // ○" + b.marker), e0 = src.indexOf("  // ●" + b.marker);
  if (a < 0 || e0 < 0 || e0 < a) { console.error("마커 못 찾음: " + b.marker + " (" + b.from + ")"); bad++; continue; }
  const e = src.indexOf("\n", e0) + 1, cur = src.slice(a, e), want = fs.readFileSync(b.abs, "utf8");
  if (cur === want) { console.log("같음 " + b.marker + " ← " + b.from + "/" + b.file); continue; }
  if (write) { src = src.slice(0, a) + want + src.slice(e); console.log("조립 " + b.marker + " ← " + b.from + "/" + b.file); }
  else { console.log("어긋남 " + b.marker + " ← " + b.from + "/" + b.file + " (--write 로 조립)"); bad++; }
}
// ── 엔진 핵심 조각(parts/core) — 블록 + 조각을 order.json 순서로 이은 결과가 Screens 와 같아야 함
const { readCore } = require("./parts/core/read-core.cjs"), CD = path.join(__dirname, "parts", "core"), OJ = path.join(CD, "order.json");
if (fs.existsSync(OJ)) {
  const order = JSON.parse(fs.readFileSync(OJ, "utf8")).order; let want = "", miss = 0;
  for (const it of order) {
    if (it.core) want += readCore(path.join(CD, it.core));
    else { const b = blocks.find((x) => x.marker === it.block); if (!b) { console.error("order.json 의 블록이 폴더에 없음: " + it.block); miss++; bad++; } else want += fs.readFileSync(b.abs, "utf8"); }
  }
  for (const b of blocks) if (!order.some((x) => x.block === b.marker)) { console.error("블록 '" + b.marker + "' 이 parts/core/order.json 에 없음 — 순서에 넣으세요"); bad++; miss++; }
  if (!miss) { if (want === src) console.log("같음 엔진 핵심 조각 " + order.filter((x) => x.core).length + "개 + 블록 " + order.filter((x) => x.block).length + "개 = Screens"); else if (write) { src = want; console.log("조립 엔진 핵심 조각 → Screens"); } else { console.log("어긋남 엔진 핵심 — Screens 가 조각 · 블록을 이은 것과 다름(조각 파일을 고치고 --write 로 조립, Screens 를 직접 고쳤다면 그 변경을 해당 조각 파일로 옮기세요)"); bad++; } }
}
if (write && (blocks.length || fs.existsSync(OJ))) fs.writeFileSync(SC, src);
if (!blocks.length) console.log("블록 없음");
process.exitCode = bad ? 1 : 0;
