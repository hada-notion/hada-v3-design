// 대시보드 보기 공용틀 한 벌(261211 대표 "홈작업 1번부터" · 과제 261208-v3공통틀표)
// 원본 = project/Screens.dc.html(학생 표)의 대시 구역. 표 구역(▼표) 안에 들어 있어서, 표를 받는 화면(Library · Progress)은 table-sync로 같이 받고
// 표가 아닌 화면(홈 Dash.dc.html 등)은 이 도구로 대시 구역만 받는다.
//   node tools/dash-sync.cjs                 — 원본 대시 구역을 TARGETS에 복사(바뀐 파일만 씀)
//   node tools/dash-sync.cjs --check         — 복사본이 원본과 한 글자라도 다르면 1로 끝남
//   node tools/dash-sync.cjs --dir <폴더> --to <파일>[,<파일>]  — 다른 폴더 · 파일에(시험용)
// 구역 셋: css(격자 폭 반응) · 본문(머리 줄: 종류 · 기간 · 편집 · 카드 추가) · 코드(dashGo · dashDef · numCalc · numCfg · dashWidgets · dashView · dashEd · listCard)
// 카드 한 장의 겉(차트 카드 틀 · 편집 겉 · 숫자 카드 칸)과 chWrap은 표(차트) 구역 몫 — 이 구역은 그것을 부르기만 한다.
const path = require("path"), { run } = require("./sync-core.cjs");
const SRC = "Screens.dc.html";
const TARGETS = ["Library.dc.html", "Progress.dc.html"];   // 홈(Dash.dc.html)은 홈 얹기 단계에서 추가
const NOTE = "원본 학생 표(Screens.dc.html) · tools/dash-sync.cjs가 복사 — 여기서 고치지 말 것";
const R = [
  { k: "css", a: "/* ▼대시:css " + NOTE + " */", b: "/* ▲대시:css */" },
  { k: "본문", a: "<!-- ▼대시:본문 " + NOTE + " (대시보드 머리 줄: 종류 · 기간 · 편집 · 카드 추가) -->", b: "<!-- ▲대시:본문 -->" },
  { k: "코드", a: "  // ▼대시:코드 " + NOTE + " (대시보드 보기 공용틀: dashGo · dashDef · numCalc · numCfg · dashWidgets · dashView · dashEd · listCard)", b: "  // ▲대시:코드" },
];
const args = process.argv.slice(2), opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const dir = opt("--dir") ? path.resolve(opt("--dir")) + path.sep : path.join(__dirname, "../project/");
const targets = opt("--to") ? opt("--to").split(",") : TARGETS;
process.exit(run({ dir, src: SRC, targets, regions: R, what: "대시", tool: "tools/dash-sync.cjs", check: args.includes("--check") }) ? 1 : 0);
