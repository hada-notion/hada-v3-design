// node gen-p25.cjs <out> [height] — C-P25 보강 배정 흐름(보강 잡기 창 · 실제 앱 화면 조각)
const L = require("./parts-lib2.cjs");
const { KS } = require("./kbd.cjs");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, ERRB, OK, OKB, WARN, WARNB, INFO, INFOB, GRAY, PUR, PURB, CL, ic, card, ul, well, st, note, tag, pop, dialog, dot, pill, tbl, btn, radio, box2, dateIn, page } = L;

// ── 01 보강 잡기 창 = 앱에서 그대로 뜬 조각(tools/parts/p25/p25-*.html, 대표 261214 "실제 화면 그대로"): 수업 › 보강(docs/app/makeupstd.html) 줄 보조창 [보강 잡기]. 뜨는 법 = tools/parts/p25-capture.cjs. 옛 손그림(보강 시간 자리 · 세 묶음 팝오버 · 이 주만 옮기기 · 세 갈래 · 겹침)은 앱에 없어 02 한 칸으로 모음.
const css25 = new Map();
const S25 = (n) => {
  const h = L.fs.readFileSync(require("path").join(__dirname, "p25", "p25-" + n + ".html"), "utf8");
  return `<div class="p25" style="display:contents">` + h.replace(/ style="([^"]*)"/g, (m, s2) => { if (!css25.has(s2)) css25.set(s2, "q25-" + css25.size.toString(36)); return ` class="${css25.get(s2)}"`; }) + `</div>`;
};
const r01 = card("01", "보강 잡기 창 — 실제 화면(보강 수업 고르기 · 날짜 · 시각 · 강의실)", "수업 > 보강 > 배정 전 보강 줄 보조창의 [보강 잡기](원장 · 실장만, 조교는 단추가 꺼짐).",
  "가운데에 뜨는 창. 보강이 필요한 학생(이름 · 원래 수업 · 결석 날짜)을 위에 보이고, 보강 수업(새로 추가 또는 같은 반에 이미 잡힌 것) · 날짜 · 시작 · 끝 · 강의실을 고른 뒤 아래 \"이 일이 일으키는 것\"(명단 n → n+1 · 날짜 시각 · 결석 줄이 배정됨으로 바뀜)을 보고 [배정]. 끝은 시작보다 늦어야 하고, 지난 날짜는 막지 않고 경고 줄만.",
  well([
    st("처음 — 새 보강 수업 추가(날짜 내일 · 16:00–17:30)", S25("new")),
    st("지난 날짜를 고름 — 경고 줄(막지 않음)", S25("past")),
    st("같은 반에 이미 잡힌 보강 수업을 고름 — 명단 n → n+1", S25("exist")),
    st("배정한 뒤 — 알림 창", S25("done")),
  ].join(""), true) + ul([
    "앱이 지금 그리는 모습 그대로(예시 데이터). 보강 수업 칸 첫 값 = 새 보강 수업 추가, 그 아래는 같은 반 결석분에 이미 잡힌 보강 수업(날짜 · 시간 · 명단). 강의실 칸은 환경 설정에 켜진 강의실이 있을 때만.",
    "배정하면 보강 한 건이 저장되고(06 대조표 mk) 보조창 머리가 \"배정됨\"으로 바뀜. 학부모 보강 안내는 자동 발송 없음 — 담당자가 직접.",
    "근거: tools/menus/lesson/mkup-assign.js(mkAssignCtx · plBtns), tools/menus/parts/shared-win-lib.js(winMakeup). 옛 손그림은 02 한 칸으로 모음.",
  ]), true);

// ── 02 앱에 없음 — 옛 설계 견본을 한 칸으로 모음(앱에 없는 그림은 새로 만들지 않음, 대표 261214)
const r02 = card("02", "앱에 없음 — 옛 설계 견본", "보강 · 출결 · 수업일정 화면.",
  "아래 설계는 앱에 아직 없습니다. 앱의 보강은 01의 [보강 잡기] 창 하나로 잡습니다.",
  ul([
    "보강 시간의 정원 · 자리 표시 · 선착순(여러 반 학생이 같은 시간에 들어옴) · 가득 참 표시 — 앱의 보강 한 건에 정원 값이 없음",
    "출결 보조창의 보강 배정 팝오버(같은 진도 정규 수업 · 보강 시간 · 따로 시간 잡기 세 묶음) · 새 보강 시간 만들기 창(정원 칸)",
    "정규 수업 이 주만 옮기기(메뉴 · 새 날짜 시간 팝오버 · 저장 뒤 알림톡 물음) · 출결이 체크된 수업 세 갈래 창",
    "겹침 · 막힘 줄(담당 · 학생 겹침 경고, 같은 시간 막힘) — 앱의 보강 창에는 지난 날짜 경고 줄만 있음",
  ]));

const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P25", no: ["03", "04"], title: "보강 잡기 창(mkAssignDecl) · 보강 저장(mk)",
  sources: ["tools/menus/lesson/mkup-assign.js — mkAssignDecl(r) · mkSlotsOf(cls) · mkCanAssign()", "tools/menus/lesson/mkup-cal.js — 보강 캘린더 '배정 전' 트레이 put(key, o)", "tools/menus/lesson/mkup-vals.js — mkAtt() · mkNeeds()"],
  check: [{ file: "tools/menus/lesson/mkup-assign.js" }, { file: "tools/menus/lesson/mkup-cal.js" }, { file: "tools/menus/lesson/mkup-vals.js" }],
  note: "보강 잡기 공용 창의 입력 칸(slot · date · s0 · e0 · room)과 배정이 저장하는 보강 한 건(mk[결석키]). 서버 근거: 배정 = assignMakeup { absence, lesson } 1 결석 → 1 수업. 보강 시간 자리 수 · 선착순 · 팝오버 묶음 그림은 앱에 아직 없음 — 앱은 지금 보강 표 단추 하나로 이 창만 엶.",
  notAvail: ["정규 수업 '이 주만 옮기기' 창 · 출결 체크된 수업 세 갈래(앱은 저장 이름 lmv만 읽음)", "보강 시간의 정원 · 자리 표시(앱의 보강 한 건에 정원 값 없음)"],
  vals: [
    ["slot", "글", "\"\" | \"2026-12-12|10:00|12:00\"", "보강 수업 고르기. 빈 값 = 새 보강 수업 추가, 값 = 같은 반에 이미 잡힌 보강 수업(mkSlotsOf의 k)"],
    ["date", "글", "\"2026-12-12\"", "새 보강 날짜(YYYY-MM-DD). 기본 = 내일. 지난 날짜면 막지 않고 '완료'로 간다는 경고 줄"],
    ["s0", "글", "\"16:00\"", "시작 시각(HH:MM). 기본 16:00"],
    ["e0", "글", "\"17:30\"", "끝 시각(HH:MM). 시작보다 늦어야 함 — 아니면 배정 단추 꺼짐"],
    ["room", "글", "\"1강의실\"", "강의실. 환경 설정에 켜진 강의실이 있을 때만 칸이 나옴"],
    ["r", "묶음", "{ k0, status }", "배정할 보강 필요 줄. status가 '배정 전'일 때만 '보강 잡기' 단추가 보임"],
    ["mk", "묶음", "{ s:\"plan\", date, s0, e0, who, room, n, g, note, when, what }", "배정이 저장하는 보강 한 건(저장 hada-v3-screen-att의 mk[결석키]). 보강 캘린더 끌어 놓기도 같은 모양"],
    ["o", "묶음", "{ day, s, e, who, room }", "캘린더에 끌어 놓은 자리(put 인자): 날짜 · 시작 · 끝(시간 숫자) · 담당 · 강의실"],
  ] });
let out25 = page("C-P25 · 보강 잡기", "C-P25 · 보강 배정 흐름 · 보강 잡기 창", "01은 실제 앱 화면에서 뜬 그림, 옛 설계 견본은 앱에 없음 02 한 칸으로 모음. 날짜는 C-P19, 알림톡은 C-P23. 예시 데이터만 사용.", [r01, r02, tl].join("\n"), process.argv[3] || 2600);
const RESET25 = ":where(.p25) :where(button,input,select,textarea){border:0;font:inherit;color:inherit;text-align:inherit;letter-spacing:inherit;text-transform:inherit;text-indent:inherit;word-spacing:inherit;text-shadow:inherit;white-space:nowrap}";
out25 = out25.replace("</style>\n</helmet>", RESET25 + "\n" + [...css25].map(([s2, c]) => `.${c}{${s2.replace(/&quot;/g, '"').replace(/&amp;/g, "&")}}`).join("\n") + "\n</style>\n</helmet>");
L.fs.writeFileSync(process.argv[2], out25);
console.log("ok");
