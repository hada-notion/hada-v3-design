// node tools/menus/man/gen-manual.cjs — 매뉴얼 화면(project/Manual.dc.html) 추가. 261213부터 직접 그리지 않고 build-std 가 조립한다:
//   틀 원본 Full.dc.html + 부품(이 폴더의 man-vals.cjs(gen-manual-vals.js — 글 목록) · man-render.js + 공용 머리 단추 줄 tools/parts/head-links.html · 공용 읽기 화면 tools/parts/read-tpl.html · read-vals.cjs(read-methods.js + md-blocks.js)) + 값 tools/std/manifest/std-manual.json
//   (옛 직접 그리기 코드는 git show 3b0c10e2c:tools/menus/man/gen-manual.cjs). 내용은 화면에 적지 않음: 실행할 때 docs/manual/README.md(목차) · 각 매뉴얼 .md를 읽어 그림. 틀 구역은 tools/frame-sync.cjs가 복사(대표 261210). 과제 261208-v3매뉴얼메뉴
const path = require("path");
require("child_process").execFileSync(process.execPath, [path.join(__dirname, "../../std/build-std.cjs"), "std-manual", "x", path.join(__dirname, "../../../project/Manual.dc.html")], { stdio: "inherit" });
