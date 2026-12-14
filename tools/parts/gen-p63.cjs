// node gen-p63.cjs <out> [높이] — C-P63 캘린더 보기 장: 일 · 주 · 달 · 해 + tray (대표 261214 "화면은 딱 보기까지", 2-2-26)
// 그림 = 앱(docs/app 학사일정 · 보강 화면, 1440×900)에서 cal-lib가 그린 DOM을 그대로 뜬 조각(tools/parts/view-sheets/frag/cal-*.html, 뜨는 법 = view-sheets/capture.cjs) — 장에 손으로 그리지 않음. 글은 일반 예시 값('일정 A')으로 바꿔 뜸.
// 4상태: ① 타이틀 줄 + 기간 머리 ② 보조창 열림 · 닫힘 ③ 빈 상태 ④ 끝남 접힘(부품에 없음 → 키 요청). 이미 있는 C-P05(캘린더 부품) · C-P37(공용 표 보기 · 캘린더) 위에 '보기 한 장' 더함.
const V = require("./view-sheet-lib.cjs"), { card, ul, note, tbl, L } = Object.assign({}, V, { ul: require("./parts-lib2.cjs").ul });
const S = V.makeSheet("q63");
const c01 = card("01", "타이틀 줄 + 기간 머리 — 일 · 주 · 달 · 해", "캘린더 보기 위쪽 두 줄: 타이틀 줄(아이콘 · 제목 · 보기 탭 · 도구) + 기간 머리(‹ 기간 › · 오늘 · 모양 단추). 앱 부품 cal-lib가 그림.",
  "기간 머리 = 공용 부품 period-nav(pnMake) — 일 ‹ 2026.12.14 › [오늘] · 주 ‹ 2026.12.13 – 12.19 › [이번 주] · 달 ‹ 2026년 12월 › [이번 달] · 해 ‹ 해 › 연간 격자. 모양 단추 = 주간 · 월간 · 연간(키 1 · 5 · 7 = 보이는 요일 — 1 = 일 보기).",
  S.stack([S.frame("cal-day", "일(주간 보기에서 보이는 요일 1일)"), S.frame("cal-week", "주"), S.frame("cal-month", "달"), S.frame("cal-year", "해")]) + ul(["보기 이름은 부품 내부 값 cv 0 목록 · 1 주간(cd=1 이 일) · 2 월간 · 3 연간.", "글 · 숫자는 예시 값(일정 A …). 모양 · 간격 · 색은 앱 그대로."]), 1);
const c02 = card("02", "보조창 닫힘 · 열림", "일정 하나를 누르면 오른쪽에 보조창(380)이 열리고 달력 폭이 그만큼 줄어듦. 닫기 · Esc · 바깥 누름으로 닫힘.",
  "닫힘 = 본문 전체 폭(1159) · 열림 = 본문 779 + 보조창 380. 열린 동안 누른 일정은 선택 테두리.", S.stack([S.frame("cal-month", "닫힘"), S.frame("cal-month-aside", "열림 — 일정을 누름")]), 1);
const c03 = card("03", "빈 상태", "보이는 일정이 하나도 없을 때(예: 검색 결과 0). 달력 격자는 그대로 두고 위에 안내 줄 하나.",
  "안내 글 = 부품 emptyOf 기본 글(탭 · 검색어를 따라 바뀜). 빈 칸을 끌거나 두 번 누르면 추가하는 메뉴는 그 안내가 붙음.", S.stack([S.frame("cal-month-empty", "빈 상태 — 검색 결과 0")]), 1);
const c04 = card("04", "tray — 주간 보기 안의 배정 대기 줄", "명세 cal.tray가 있을 때 주간 보기 위에 붙는 배정 대기 줄(트레이). 칩을 끌어 시간 칸에 놓으면 배정.",
  "지금 부품은 주간 보기 안에서만 트레이를 그림(cal-lib calTrayOn = 주간 · 읽기 전용 아님). 주 보기 밖(단형의 목록 단)에서 쓰기는 키 요청 ③.", S.stack([S.frame("cal-tray", "주간 + tray")]), 1);
const c05 = card("05", "끝남 접힘", "기간 안의 끝난 것을 한 줄('끝남 n')로 접어 두는 모양.", "부품에 없음 — 새로 그리지 않음. 키 요청 ①(period.done:'fold').", S.missing("끝남 접힘", "캘린더에는 끝난 일정을 접는 칸이 없음(끝난 일정도 날짜 칸에 그대로 놓임). 키가 생기면 이 칸에 그 결과를 실음.", "①"), 1);
const c06 = S.keyReq("06", "키 요청 목록", [
  ["캘린더", "끝남 접힘 — 기간 안 끝난 일정을 '끝남 n' 한 줄로 접기", "①", "period.done:'fold'. 지금은 끝난 일정도 날짜 칸에 그대로 보임(카드 05 비워 둠)"],
  ["캘린더", "밀린 것 위 — 지난 · 안 끝난 일정을 위로", "①", "period.overdue:true. 지금은 날짜 순으로만 놓임"],
  ["캘린더", "tray를 주 보기 밖에서 쓰기 — 단형 목록 단", "③", "cal.tray 는 주간 보기 안에서만 그려짐(카드 04)"],
  ["캘린더", "캘린더 맨 위 '그날 생긴 일' 줄(문의 등)", "③", "달 · 주 머리 위에 그날 일어난 일을 한 줄로 — 지금은 없음"],
]);
const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P63", no: ["07", "08"], title: "캘린더 보기 — 명세 cal + 보기 값",
  sources: ["tools/menus/parts/cal-lib.js — 캘린더 일 · 주 · 달 · 해 · 위 줄(pnMake) · 보조창 · 빈 상태 · tray", "tools/parts/tpl/period-nav.html — 기간 넘김 머리", "tools/parts/tpl/cal-bar.html · cal-month.html · cal-week.html · cal-year.html — 캘린더 마크업"],
  check: ["menus/parts/cal-lib.js", "menus/parts/chartfeed-lib.js"].map((f) => ({ file: "tools/" + f })),
  note: "이 장의 모양은 앱 DOM을 그대로 뜬 것(손그림 아님) — 그림을 정하는 입력은 메뉴 명세 SPEC()의 cal 칸 + 보기 값 vw.",
  notAvail: ["끝남 접힘(period.done:'fold') — 키 요청 ①", "주 보기 밖 tray · '그날 생긴 일' 줄 — 키 요청 ③"],
  vals: [
    ["cal", "묶음", "{ view, views, tray, allTabs, move }", "명세의 캘린더 선언. cal.off = 캘린더 끔 · 선언이 없으면 날짜 칸이 있는 화면이 자동으로 켬"],
    ["cal.views", "목록", "['월간','주간']", "보이는 모양 이름들(목록 · 주간 · 월간 · 연간 · 근무표). 없으면 목록 · 주간 · 월간 · 연간 전부"],
    ["cal.view", "숫자", "2", "처음 모양 — 0 목록 · 1 주간 · 2 월간 · 3 연간"],
    ["cal.tray", "묶음", "{ rows() }", "주간 보기 위 배정 대기 줄. rows() = 대기 줄 목록"],
    ["cal.allTabs", "참 · 거짓", "true", "탭 상관없이 이 화면의 모든 줄을 그림"],
    ["cv", "숫자", "2", "보기 값 — 캘린더 모양(0 목록 · 1 주간 · 2 월간 · 3 연간 · 4 근무표)"],
    ["cd", "숫자", "1", "보기 값 — 주간 모양의 보이는 요일 수(1 = 일 보기 · 5 · 7). 키 1 · 5 · 7"],
  ] });
const fs = require("fs");
let out = L.page("C-P63 · 캘린더 보기", "C-P63 · 캘린더 보기 — 일 · 주 · 달 · 해 + tray (타이틀 줄 · 기간 머리 · 보조창 열림/닫힘 · 빈 상태 · 끝남 접힘)", "예시 데이터로 도는 캘린더 보기 한 장. 앱 cal-lib가 그린 결과를 그대로 실음 — 없는 칸은 비워 두고 키 요청으로.", [c01, c02, c03, c04, c05, c06, tl].join("\n"), process.argv[3] ? Number(process.argv[3]) : undefined);
out = out.replace("</style>\n</helmet>", S.style() + "\n</style>\n</helmet>");
fs.writeFileSync(process.argv[2], out);
console.log("ok", Math.round(out.length / 1024) + "KB");
