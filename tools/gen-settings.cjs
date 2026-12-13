// node tools/gen-settings.cjs — 설정 화면(project/Settings.dc.html) 추가. 261213부터 직접 그리지 않고 build-std 가 조립한다:
//   틀 원본 Full.dc.html + 부품(tools/menus/settings/set-head.html · set-body-a/b.html · set-vals.cjs · set-render.js, tools/parts/form-tpl.html · form-methods.js) + 값 tools/std/manifest/std-settings.json
//   (옛 직접 그리기 코드는 git show 81c5c9d9e:tools/gen-settings.cjs). 틀 구역은 tools/frame-sync.cjs가 복사(대표 261210). 구성: 과제 261208-v3설정페이지 결과\설정-구성안.md
const path = require("path");
require("child_process").execFileSync(process.execPath, [path.join(__dirname, "std", "build-std.cjs"), "std-settings", "x", path.join(__dirname, "../project/Settings.dc.html")], { stdio: "inherit" });
