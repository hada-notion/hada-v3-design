// node gen-p65.cjs <out> [높이] — C-P65 대시 카드형 보기 장: 카드 격자 · 보조창 열림 · 빈 상태 (대표 261214 "화면은 딱 보기까지", 2-2-26)
// 그림 = 앱 대시 화면이 그린 DOM을 그대로 뜬 조각(tools/parts/view-sheets/frag/dash-*.html, 뜨는 법 = view-sheets/capture.cjs) — 장에 손으로 그리지 않음.
const V = require("./view-sheet-lib.cjs"), { card, ul, note, tbl, L } = Object.assign({}, V, { ul: require("./parts-lib2.cjs").ul });
const S = V.makeSheet("q65");
const c01 = card("01", "카드형 대시 — 카드 격자", "숫자 카드 + 카드 격자(4칸)로 한눈에 보는 본문. 카드마다 목록 · 차트 · 숫자.",
  "대시 카드형 = 명세 dash { kpi, cards, grid }. 한 줄 합이 4칸(숫자 카드는 12 중 3 · 6).", S.stack([S.frame("dash-cards", "카드형 대시")]) + ul(["숫자 · 이름은 예시 값. 모양 · 간격 · 색은 앱 그대로."]), 1);
const c02 = card("02", "보조창 열림", "카드 안 줄을 누르면 오른쪽에 보조창(380)이 열림(go를 안 적은 카드의 기본 길).",
  "열림 = 본문 + 보조창 380.", S.stack([S.frame("dash-aside", "열림 — 카드 안 줄을 누름")]), 1);
const c03 = card("03", "빈 상태", "카드에 보여 줄 줄이 없을 때. 카드는 그대로 두고 안내 한 줄.",
  "안내 글 = 카드 선언의 none 글.", S.stack([S.frame("dash-empty", "빈 상태")]), 1);
const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P65", no: ["04", "05"], title: "대시 카드형 — 명세 dash",
  sources: ["tools/menus/parts/dash-lib.js — 카드형 대시(dashView) · 카드 격자 · 보조창 · 빈 상태"],
  check: ["menus/parts/dash-lib.js"].map((f) => ({ file: "tools/" + f })),
  note: "이 장의 모양은 앱 DOM을 그대로 뜬 것(손그림 아님) — 그림을 정하는 입력은 메뉴 명세 SPEC()의 칸 + 보기 값 vw.",
  notAvail: [],
  vals: [["dash","묶음","{ kpi, cards, grid, groups, periods }","명세의 대시 선언(카드형). 새 형태 단형은 dash.cols — 별도 장"],["dash.grid","묶음","{ cols: 4, gap, cardH }","카드 격자. 한 줄 합이 4칸"],["dash.cards","목록","[{ id, type, grp, span, h }]","카드 목록. type = chart · list · num"]] });
const fs = require("fs");
let out = L.page("C-P65 · 대시 카드형 보기", "C-P65 · 대시 카드형 보기 — 카드 격자 · 보조창 열림 · 빈 상태", "예시 데이터로 도는 카드형 대시 한 장. 앱 dash-lib가 그린 결과를 그대로 실음.", [c01, c02, c03, tl].join("\n"), process.argv[3] ? Number(process.argv[3]) : undefined);
out = out.replace("</style>\n</helmet>", S.style() + "\n</style>\n</helmet>");
fs.writeFileSync(process.argv[2], out);
console.log("ok", Math.round(out.length / 1024) + "KB");
