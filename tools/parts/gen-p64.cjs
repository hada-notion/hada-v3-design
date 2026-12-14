// node gen-p64.cjs <out> [높이] — C-P64 피드 보기 장: 목록 · 보조창 열림 · 빈 상태 (대표 261214 "화면은 딱 보기까지", 2-2-26)
// 그림 = 앱 피드 보기가 그린 DOM을 그대로 뜬 조각(tools/parts/view-sheets/frag/feed-*.html, 뜨는 법 = view-sheets/capture.cjs) — 장에 손으로 그리지 않음.
const V = require("./view-sheet-lib.cjs"), { card, ul, note, tbl, L } = Object.assign({}, V, { ul: require("./parts-lib2.cjs").ul });
const S = V.makeSheet("q64");
const c01 = card("01", "피드 — 시간순 기록 목록", "쓴 사람 · 날짜 · 본문이 한 카드로 쌓이는 목록(피드 보기 = 시간 붙은 목록). 새 글은 맨 위.",
  "피드 보기 = 같은 줄 묶음(rows())을 기록 카드로 그림. 카드 칸 = 명세 feed { by, at, body } 가 가리키는 칸.", S.stack([S.frame("feed-list", "피드 목록")]) + ul(["글 · 이름은 예시 값. 모양 · 간격 · 색은 앱 그대로.", "카드를 누르면 오른쪽 보조창(380)이 열림 — 카드 02."]), 1);
const c02 = card("02", "보조창 열림", "카드 하나를 누르면 오른쪽에 그 기록의 보조창이 열리고 목록 폭이 그만큼 줄어듦.",
  "열림 = 본문 779 + 보조창 380. 닫기 · Esc · 바깥 누름으로 닫힘.", S.stack([S.frame("feed-aside", "열림 — 카드를 누름")]), 1);
const c03 = card("03", "빈 상태", "보이는 기록이 하나도 없을 때. 안내 한 줄 + 새 글 자리.",
  "안내 글 = 부품 emptyOf 기본 글(탭 · 검색어를 따라 바뀜).", S.stack([S.frame("feed-empty", "빈 상태")]), 1);
const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P64", no: ["04", "05"], title: "피드 보기 — 명세 feed + 보기 값",
  sources: ["tools/menus/parts/chartfeed-lib.js — 피드 보기(기록 카드 목록) · 보조창 · 빈 상태"],
  check: ["menus/parts/chartfeed-lib.js"].map((f) => ({ file: "tools/" + f })),
  note: "이 장의 모양은 앱 DOM을 그대로 뜬 것(손그림 아님) — 그림을 정하는 입력은 메뉴 명세 SPEC()의 칸 + 보기 값 vw.",
  notAvail: [],
  vals: [["feed","묶음","{ by, at, body, open }","명세의 피드 선언. by = 쓴 사람 칸 · at = 날짜 칸 · body = 본문 칸 · open = 카드를 누르면 열리는 곳"]] });
const fs = require("fs");
let out = L.page("C-P64 · 피드 보기", "C-P64 · 피드 보기 — 목록 · 보조창 열림 · 빈 상태", "예시 데이터로 도는 피드 보기 한 장. 앱 chartfeed-lib가 그린 결과를 그대로 실음.", [c01, c02, c03, tl].join("\n"), process.argv[3] ? Number(process.argv[3]) : undefined);
out = out.replace("</style>\n</helmet>", S.style() + "\n</style>\n</helmet>");
fs.writeFileSync(process.argv[2], out);
console.log("ok", Math.round(out.length / 1024) + "KB");
