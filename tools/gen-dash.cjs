// node tools/gen-dash.cjs — 대시보드 화면(project/Dash.dc.html): 운영 > 홈 · 재무 > 손익. 261213부터 직접 그리지 않고 build-std 가 조립한다:
//   틀 원본 Full.dc.html + 부품(공용 머리 줄 tools/menus/parts/title-row.html(= 표 엔진 core/02-markup 머리 줄 + 홈 시계 dClock) · dash-body.html · dash-aside.cjs · dash-css.html · dash-code.js · dash-vals.cjs · dash-render.js, tools/std/lib-seed.js) + 값 tools/std/manifest/std-dash.json
//   (옛 직접 그리기 코드는 git show fe515b9b8:tools/gen-dash.cjs). 표 구역(▼표)은 tools/table-sync.cjs가 채우고 틀 구역은 tools/frame-sync.cjs가 복사한다(대표 261210). 과제 261207-v3디자인캔버스 · 대표 261208 "홈이랑 손익도 만들어줘"
const path = require("path");
require("child_process").execFileSync(process.execPath, [path.join(__dirname, "std", "build-std.cjs"), "std-dash", "x", path.join(__dirname, "../project/Dash.dc.html")], { stdio: "inherit" });
