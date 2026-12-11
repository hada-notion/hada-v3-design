// 메뉴 폴더의 '블록 파일'을 공용 엔진 project/Screens.dc.html 의 마커 자리에 조립한다(합치기만).
// 폴더 index.cjs:  blocks: [{ marker: "학생", file: "stu-block.js" }]   (file = 폴더 안 상대 경로)
// 마커 규칙: Screens 안 `  // ○<이름>` 줄부터 `  // ●<이름>` 줄까지(두 줄 포함)가 그 블록 파일의 내용과 같아야 함.
//   node tools/menus/assemble.cjs --check   → 다르면 목록 · 종료코드 1 (build 전 시험용)
//   node tools/menus/assemble.cjs --write   → 블록 파일 내용으로 Screens 의 그 자리를 덮음(그 뒤 Std 생성기가 마커로 그대로 잘라 씀)
// 블록이 하나도 없으면 아무 일도 안 함(0). 블록 파일이 원본, Screens 의 그 자리는 조립 결과.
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
if (write && blocks.length) fs.writeFileSync(SC, src);
if (!blocks.length) console.log("블록 없음");
process.exitCode = bad ? 1 : 0;
