// 공용 표 한 벌(261208 대표 "학생 메뉴를 완전히 잡고 다른 표메뉴들은 바로 복사붙여넣기" · 과제 261208-v3공통틀표)
// 표 원본 = project/Screens.dc.html(학생 표, 표본 메뉴 페이지)의 표 구역. 다른 표 화면은 표 구역을 복사해 받고, 화면마다 다른 것은 명세 SPEC() 하나로.
//   node tools/table-sync.cjs                 — 원본 표 구역을 TARGETS에 복사(바뀐 파일만 씀)
//   node tools/table-sync.cjs --check         — 복사본이 원본과 한 글자라도 다르면 1로 끝남
//   node tools/table-sync.cjs --dir <폴더> --to <파일>[,<파일>]  — 다른 폴더 · 파일에(시험용)
// 표 구역 다섯: css(표 스타일) · 타이틀(탭 · 도구 줄 — 틀의 타이틀 자리 안) · 창(인쇄 · 필터 · 정렬 · 묶음 · 보기 설정 — 틀 타이틀과 본문 사이) · 본문(표 · 카드 · 인쇄 · 선택 막대 — 틀의 본문 자리 안) · 코드(표 함수)
// 표 구역 안 자리: 표-일괄(여러 줄 한 번에 추가 창 — 화면 몫, 학생만 씀) · 보조창-위 · 보조창-아래(보조창 몸통의 화면 블록). 보조창 구역(▼표:보조창)은 틀의 보조창 자리 안에 있음(261209 공용 보조창).
// 표 코드는 화면을 명세로만 부른다: SPEC()(열 · 탭 · 말 · 인쇄 · 줄 메뉴) · rows()(= SPEC().rows) · HK()(= SPEC().hooks: 줄 고치기 · 새 줄 · 일괄 추가 · 고르기 목록)
const path = require("path"), { run } = require("./sync-core.cjs");
const SRC = "Screens.dc.html";
const TARGETS = ["Library.dc.html", "Progress.dc.html"];   // 다음 표 화면부터 하나씩(대표 261208 "다른 화면은 건들지 말고" — 지금은 학생 표 하나)
const NOTE = "원본 학생 표(Screens.dc.html) · tools/table-sync.cjs가 복사 — 여기서 고치지 말 것";
const R = [
  { k: "css", a: "/* ▼표:css " + NOTE + " */", b: "/* ▲표:css */" },
  { k: "타이틀", a: "<!-- ▼표:타이틀 " + NOTE + " -->", b: "<!-- ▲표:타이틀 -->" },
  { k: "창", a: "<!-- ▼표:창 " + NOTE + " -->", b: "<!-- ▲표:창 -->" },
  { k: "본문", a: "<!-- ▼표:본문 " + NOTE + " -->", b: "<!-- ▲표:본문 -->" },
  { k: "보조창", a: "<!-- ▼표:보조창 " + NOTE + " -->", b: "<!-- ▲표:보조창 -->" },   // 공용 보조창(261209): 머리 · 탭 · 그림 · 속성 묶음 · 바닥 — 안 자리 보조창-위 · 보조창-아래는 화면 몫
  { k: "코드", a: "  // ▼표:코드 " + NOTE, b: "  // ▲표:코드" },
];
const args = process.argv.slice(2), opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const dir = opt("--dir") ? path.resolve(opt("--dir")) + path.sep : path.join(__dirname, "../project/");
const targets = opt("--to") ? opt("--to").split(",") : TARGETS;
// 표가 아닌 화면이 대시보드(차트 카드 · 목록 카드)를 쓰려고 받는 구역만 — 홈 · 손익(Dash.dc.html): 타이틀 · 창 · 보조창은 받지 않음(대표 261211 "홈의 차트도 대시보드로")
const PART = { "Dash.dc.html": ["css", "본문", "코드"] };
const chk = args.includes("--check"), one = (ts, regions) => run({ dir, src: SRC, targets: ts, regions, what: "표", tool: "tools/table-sync.cjs", check: chk });
let bad = one(targets, R);
if (!opt("--to")) for (const f of Object.keys(PART)) bad += one([f], R.filter((r) => PART[f].includes(r.k)));
process.exit(bad ? 1 : 0);
