// node gen-p22.cjs <out> [height] — C-P22 대상 고르기(기간 → 묶음 → 개인 넣고 빼기)
const L = require("./parts-lib2.cjs");
const { KS } = require("./kbd.cjs");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, ERRB, OK, WARN, WARNB, INFO, INFOB, GRAY, ic, card, ul, well, st, note, chip, tag, pop, dot, tbl, btn: btn0, range, page } = L;
// 체크박스 = 앱 값(16 · 둥글기 4 · 테두리 1.5 #8A877F, 점검 E22)
const cb = (on, part) => `<span style="width:16px;height:16px;box-sizing:border-box;border-radius:4px;flex:none;display:inline-flex;align-items:center;justify-content:center;${on || part ? `background:${A};` : `border:1.5px solid ⟦값:회색-5⟧;background:⟦값:회색-1⟧;`}">${on ? ic("check", 12, "⟦값:회색-1|글자⟧", 3) : part ? ic("minus", 12, "⟦값:회색-1|글자⟧", 3) : ""}</span>`;
// 비활성 주 버튼 = #EFEEEB + #6B6962(점검 E13)
const btn = (t, kind, o) => kind === "off" ? btn0(t, kind, o).replace(`color:${PH}`, `color:${G}`) : btn0(t, kind, o);

const head = (n, t, sub, on) => `<div style="display:flex;align-items:center;gap:8px"><span style="width:20px;height:20px;border-radius:50%;box-sizing:border-box;${on ? `background:${A};color:⟦값:회색-1⟧;` : `background:${SEL};color:${A};`}display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex:none">${n}</span><span style="font-size:13px;font-weight:700">${t}</span><span style="font-size:12px;color:${G}">${sub || ""}</span></div>`;
const seg = (on) => `<div style="display:inline-flex;border:1px solid ${BD};border-radius:6px;overflow:hidden;font-size:12px">${["반", "학년", "상태"].map((t) => `<span style="padding:5px 12px;${t === on ? `background:${SEL};color:${A};font-weight:700;` : `color:${GRAY};`}">${t}</span>`).join(`<span style="width:1px;background:${BD}"></span>`)}</div>`;
const gchip = (t, n, mode) => {
  if (mode === "part") return `<span style="height:32px;box-sizing:border-box;padding:0 10px;border-radius:6px;border:1px dashed ${A};background:#F4F6FC;color:${A};font-size:13px;font-weight:700;display:inline-flex;align-items:center;gap:6px;white-space:nowrap">${t}<span style="font-size:12px;font-weight:500">${n}</span></span>`;
  return chip(`${t} <span style="font-size:12px;font-weight:500;${mode === "on" ? "" : `color:${G};`}">${n}</span>`, mode);
};
const src = { g: tag("묶음", GRAY, "⟦값:회색-2|글자⟧"), me: tag("직접", INFO, INFOB), out: tag("뺌", ERR, ERRB) };
const row = (on, name, sub, kind, o = {}) => `<div style="display:flex;align-items:center;gap:10px;padding:8px 12px;border-top:1px solid ${LN};${o.hv ? "background:#F1F4FB;" : ""}${o.focus ? `box-shadow:inset 0 0 0 2px ${A};` : ""}">${cb(on)}<span style="font-size:13px;font-weight:500;${kind === "out" ? `color:${PH};text-decoration:line-through;` : ""}">${name}</span>${kind ? src[kind] : ""}${o.extra || ""}<span style="flex:1;text-align:right;font-size:12px;color:${G};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${sub}</span></div>`;
const search = (v, focus) => `<div style="height:36px;box-sizing:border-box;border:1px solid ${focus ? A : BD};${focus ? `box-shadow:0 0 0 3px ${RING};` : ""}border-radius:8px;padding:0 10px;display:flex;align-items:center;gap:8px;font-size:13px;background:⟦값:회색-1⟧">${ic("search", 14, G)}<span style="flex:1;color:${v ? INK : PH}">${v || "이름으로 넣기 · 빼기"}</span></div>`;
const sum = (n, parts, o = {}) => `<div style="display:flex;align-items:center;gap:10px;padding:12px 14px;border-top:1px solid ${LBD};background:${BG}"><div style="flex:1;line-height:1.45"><div style="font-size:14px;font-weight:700">${n ? `대상 ${n}명` : "대상 없음"}</div><div style="font-size:12px;color:${G}">${parts}</div></div>${btn(o.next || "다음", n ? "pri" : "off")}</div>`;
const panel = (inner, w = 520) => `<div style="width:${w}px;box-sizing:border-box;background:⟦값:회색-1⟧;border:1px solid ${LBD};border-radius:12px;overflow:hidden;display:flex;flex-direction:column">${inner}</div>`;
const sec = (inner, dim) => `<div style="padding:12px 14px;display:flex;flex-direction:column;gap:10px;${dim ? "opacity:.45;" : ""}border-top:1px solid ${LN}">${inner}</div>`;
const top = (t) => `<div style="display:flex;align-items:center;gap:8px;padding:14px;"><span style="font-size:15px;font-weight:700;flex:1">${t}</span><span style="color:${G};display:flex">${ic("x", 16)}</span></div>`;
const list = (rows) => `<div style="border:1px solid ${LBD};border-radius:8px;overflow:hidden;margin-top:-1px"><div style="display:flex;align-items:center;gap:10px;padding:7px 12px;background:${BG};font-size:12px;color:${G}">${cb(false, true)}<span style="flex:1">학생</span><span>소속</span></div>${rows.join("").replace(`border-top:1px solid ${LN};`, `border-top:1px solid ${LN};`)}</div>`;

// 01 한 판 세 단계
const p1 = panel(top("알림톡 대상 고르기") +
  sec(head(1, "기간", "이 기간에 수업이 있던 학생", true) + range("12월 1일", "12월 31일", { focus: true })) +
  sec(head(2, "묶음", "") + `<div>${seg("반")}</div>` + `<span style="font-size:12px;color:${PH}">기간을 고르면 그 기간의 반이 보입니다</span>`, true) +
  sec(head(3, "개인", "") + search(), true) + sum(0, "기간 → 묶음을 고르면 숫자가 생깁니다"));
const p2 = panel(top("알림톡 대상 고르기") +
  sec(head(1, "기간", "12월 1일 - 12월 31일") ) +
  sec(head(2, "묶음", "여러 개 고를 수 있음", true) + `<div>${seg("반")}</div>` + `<div style="display:flex;flex-wrap:wrap;gap:6px">${gchip("중2 수학 A반", 4, "on")}${gchip("중3 영어", 3, "on")}${gchip("고1 과학", 2, "rest")}${gchip("중1 국어", 5, "rest")}${chip("+ 4개 더", "more")}</div>`) +
  sec(head(3, "개인", "") + search() + list([
    row(true, "김서연", "중2 수학 A반", "g"), row(true, "윤민준", "중2 수학 A반 · 중3 영어", "g"), row(true, "고하준", "중2 수학 A반", "g"), row(true, "권지우", "중3 영어", "g"),
  ]) + note("… 2명 더(스크롤)")) + sum(6, "중2 수학 A반 4 · 중3 영어 3 · 두 반에 겹친 1명은 한 번만"));
const p3 = panel(top("알림톡 대상 고르기") +
  sec(head(1, "기간", "12월 1일 - 12월 31일")) +
  sec(head(2, "묶음", "중2 수학 A반 · 중3 영어")) +
  sec(head(3, "개인", "넣고 빼기", true) + search("노서", true) +
    pop(`<div style="display:flex;flex-direction:column;gap:2px;margin:-6px">${["노서윤 · 고1 과학", "노서진 · 중1 국어"].map((t, i) => `<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:6px;${i ? "" : "background:#F1F4FB;"}font-size:13px">${ic("plus", 14, i ? G : A)}<span style="flex:1">${t}</span>${i ? "" : `${KS("Enter")}`}</div>`).join("")}</div>`, 492) +
    list([row(true, "노서윤", "고1 과학", "me"), row(true, "김서연", "중2 수학 A반", "g"), row(false, "고하준", "중2 수학 A반", "out", { hv: true })])) +
  sum(6, "묶음 6 + 직접 넣음 1 − 뺌 1"));
const c01 = card("01", "대상 고르기 — 기간 → 묶음 → 개인", "알림톡 발송(C-P23) · 리포트 제작 · 수강료 안내 · 출석부 인쇄처럼 여러 학생을 한 번에 고르는 곳.",
  "한 판에 세 단계를 위에서 아래로. 앞 단계를 고르면 다음 단계가 살아남(그 전엔 옅게 45%). 고른 단계는 한 줄 요약으로 접히고, 누르면 다시 펼침. 맨 아래 요약 줄이 숫자를 늘 보여 줌.",
  well([st("1 기간 — 처음", p1, 520), st("2 묶음 — 반 두 개 고름", p2, 520), st("3 개인 — 한 명 넣고 한 명 뺌", p3, 520)].join("")) + ul([
    "기간은 C-P19 두 칸([시작일] - [종료일], 대시). 기간 안에 수업(정규·보강)이 한 번이라도 있던 학생이 후보. 기간이 필요 없는 쓰임은 1단계를 빼고 2단계부터.",
    "묶음은 반 · 학년 · 상태 세 갈래(맨 위 나눔 단추). 여러 묶음을 고르면 합침, 두 묶음에 겹친 학생은 한 번만 셈.",
    "개인 = 찾기 칸에서 이름을 쳐서 넣기(" + KS("Enter") + " = 첫 줄), 목록 체크를 끄면 빼기. 넣은 학생은 파랑 \"직접\", 뺀 학생은 줄을 남긴 채 취소선·빨강 \"뺌\" — 다시 체크하면 돌아옴.",
    "패널 폭 520(보조창 안이면 보조창 폭). 단계 머리 숫자 원 20px, 지금 단계 파랑 채움. 요약 줄은 늘 바닥에 붙음.",
  ]), true);

// 02 묶음 칩
const c02 = card("02", "묶음 칩", "2단계 묶음 줄.", "칩 안에 이름 + 인원 수. 고르면 파랑 채움, 그 묶음에서 누굴 빼면 점선 테두리 + \"3/4\"(일부). 기간에 수업이 없는 묶음은 회색으로 남겨 두되 못 누름.",
  well([
    st("기본", gchip("중2 수학 A반", 4, "rest")), st("마우스 올림", gchip("중2 수학 A반", 4, "hover")), st("고름", gchip("중2 수학 A반", 4, "on")),
    st("일부 뺌", gchip("중2 수학 A반", "3/4", "part")), st("키보드 포커스", gchip("중3 영어", 3, "focus")), st("기간에 수업 없음", chip(`고2 수학 <span style="font-size:12px">0</span>`, "off")), st("많을 때", chip("+ 4개 더", "more")),
  ].join("")) + well([st("반", `<div style="display:flex;flex-direction:column;gap:8px"><div>${seg("반")}</div><div style="display:flex;gap:6px;flex-wrap:wrap">${gchip("중2 수학 A반", 4, "on")}${gchip("중3 영어", 3, "rest")}</div></div>`), st("학년", `<div style="display:flex;flex-direction:column;gap:8px"><div>${seg("학년")}</div><div style="display:flex;gap:6px;flex-wrap:wrap">${gchip("중2", 9, "rest")}${gchip("중3", 7, "on")}${gchip("고1", 6, "rest")}</div></div>`), st("상태", `<div style="display:flex;flex-direction:column;gap:8px"><div>${seg("상태")}</div><div style="display:flex;gap:6px;flex-wrap:wrap">${gchip("재원", 42, "on")}${gchip("수강 예정", 3, "rest")}${gchip("신규문의", 5, "rest")}</div></div>`)].join("")) + ul([
    "칩 32px(C-P14 칩과 같음). 인원 수는 12px·500, 고르지 않은 칩은 회색 숫자.",
    "나눔 단추를 바꿔도 앞에서 고른 묶음은 남음(반 + 상태 = 합침). 고른 묶음은 2단계 접힌 요약에 모두 적힘.",
    "상태 묶음 기본값 = 재원. 퇴원·신규문의를 넣으려면 직접 고름.",
    "한 줄에 넘치면 \"+ n개 더\"(점선) → 누르면 펼침.",
  ]));

// 03 개인 줄
const c03 = card("03", "개인 줄 — 어떻게 들어왔나", "3단계 목록 · 발송 확인 창 대상 목록.", "줄마다 들어온 길을 꼬리표로: 묶음(회색) · 직접(파랑) · 뺌(빨강, 취소선). 소속은 오른쪽 회색, 두 반이면 \" · \"로 잇기.",
  well(`<div style="width:500px;border:1px solid ${LBD};border-radius:8px;overflow:hidden;background:⟦값:회색-1⟧">${[
    row(true, "김서연", "중2 수학 A반", "g"),
    row(true, "윤민준", "중2 수학 A반 · 중3 영어", "g", { extra: `<span style="font-size:11px;color:${G}">두 묶음 · 한 번만</span>` }),
    row(true, "노서윤", "고1 과학", "me"),
    row(false, "고하준", "중2 수학 A반", "out"),
    row(true, "권지우", "중3 영어", "g", { extra: dot(WARN, "보호자 연락처 없음") }),
    row(true, "강하은", "중3 영어", "g", { extra: tag("12월 20일 퇴원", GRAY, "⟦값:회색-2|글자⟧") }),
    row(true, "서시우", "중2 수학 A반", "g", { focus: true }),
  ].join("")}</div>`, true) + ul([
    "줄 높이 36px, 체크 16px(cbSync 방식 — 표시 = 상태). 줄 전체를 눌러도 체크가 바뀜. " + KS("Space") + " = 체크, " + KS("↑") + " " + KS("↓") + " = 줄 옮김.",
    "쓰임에 필요한 값이 없으면 주황 점 + 무엇이 없는지(알림톡 = 연락처). 대상에는 남지만 발송 확인 창에서 \"제외\"로 따로 셈(C-P23).",
    "기간 안에 퇴원한 학생은 회색 꼬리표로 날짜를 보여 줌 — 상태 묶음에서 재원만 골랐으면 처음부터 안 들어옴.",
  ]));

// 04 요약 줄
const c04 = card("04", "요약 줄", "패널 바닥(늘 보임).", "큰 글자 = 최종 인원, 작은 글자 = 어떻게 모였나. 0명이면 다음 단추 막힘. 경고가 있으면 주황 줄을 위에 하나 더.",
  well([
    st("아직 없음", `<div style="width:500px;border:1px solid ${LBD};border-radius:8px;overflow:hidden">${sum(0, "기간 → 묶음을 고르면 숫자가 생깁니다")}</div>`),
    st("묶음만", `<div style="width:500px;border:1px solid ${LBD};border-radius:8px;overflow:hidden">${sum(6, "중2 수학 A반 4 · 중3 영어 3 · 겹친 1명은 한 번만")}</div>`),
    st("넣고 뺌", `<div style="width:500px;border:1px solid ${LBD};border-radius:8px;overflow:hidden">${sum(6, "묶음 6 + 직접 넣음 1 − 뺌 1")}</div>`),
    st("경고 있음", `<div style="width:500px;border:1px solid ${LBD};border-radius:8px;overflow:hidden"><div style="display:flex;align-items:center;gap:8px;padding:8px 14px;background:${WARNB};color:${WARN};font-size:12px;font-weight:500">${ic("alert", 14)}<span style="flex:1">1명은 보호자 연락처가 없어 보내지 못합니다</span><span style="font-weight:700">그 학생 보기</span></div>${sum(6, "묶음 6 + 직접 넣음 1 − 뺌 1 · 보낼 수 있는 사람 5")}</div>`),
  ].join(""), true) + ul([
    "\"다음\" 글자는 쓰임마다: 알림톡 = \"미리보기\", 리포트 = \"리포트 제작\", 인쇄 = \"인쇄 미리보기\". 여기서 바로 보내지 않음 — 발송은 늘 다음 화면의 명시 버튼(C-P23).",
    "고른 대상은 쓰임이 끝날 때까지 기억(뒤로 와도 그대로). 창을 닫으면 버림.",
  ]));

// 05 빈 · 막힘
const emptyBox = (iconName, t, sub, act) => `<div style="width:380px;box-sizing:border-box;border:1px dashed ${BD};border-radius:10px;background:⟦값:회색-1⟧;padding:22px 16px;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center">${ic(iconName, 20, G)}<span style="font-size:13px;font-weight:500">${t}</span><span style="font-size:12px;color:${G};line-height:1.6">${sub}</span>${act || ""}</div>`;
const c05 = card("05", "빈 결과 · 막힘", "기간·묶음·찾기 결과가 없을 때.", "왜 없는지 + 다음에 할 일 하나. 빈 칸만 두지 않음.",
  well([
    st("기간에 수업 없음", emptyBox("cal", "이 기간에는 수업이 없습니다", "12월 25일 - 12월 25일 · 기간을 넓혀 보세요", L.textBtn("기간 바꾸기"))),
    st("찾기 결과 없음", emptyBox("search", "'노서아'에 맞는 학생이 없습니다", "퇴원 학생은 상태 묶음에서 퇴원을 고르면 찾을 수 있습니다")),
    st("이미 들어 있음", `<div style="width:380px;display:flex;flex-direction:column;gap:6px">${search("김서연", true)}${note("김서연 — 이미 대상입니다(중2 수학 A반 묶음). " + KS("Enter") + "를 눌러도 두 번 들어가지 않음.")}</div>`),
  ].join("")));

// 06 원본 · 쓰는 곳
const c06 = card("06", "어디서 뗐나 · 쓰는 곳", "정리 기록.", "WorkParts1(C-P09) \"다중 대상 선택기(X04·A05·L06)\"를 떼어 공용으로. 앞으로 대상 고르기는 이 시트만 봄.",
  tbl(["무엇", "전(WorkParts1)", "지금(C-P22)"], [
    ["묶음", "클래스 칩만(빠른 묶음 선택)", "반 · 학년 · 상태 세 갈래, 인원 수, 일부 뺌 표시"],
    ["기간", "없음", "1단계 기간(C-P19 두 칸) — 그 기간 수업 학생만 후보"],
    ["개인", "체크만", "찾아 넣기 · 빼기, 꼬리표(묶음·직접·뺌), 뺀 줄 남김"],
    ["요약", "선택됨 n명 + 이름 칩", "최종 인원 + 모인 길 + 경고 줄, 다음 단추"],
  ], [80, 170, 280]) + tbl(["쓰는 곳", "단계", "다음 단추"], [
    ["알림톡 발송(공지·안내)", "기간 · 묶음 · 개인", "미리보기 → C-P23"],
    ["리포트 제작", "기간 · 묶음 · 개인", "리포트 제작"],
    ["수강료 안내", "묶음 · 개인(기간 = 청구 달)", "미리보기 → C-P23"],
    ["출석부 인쇄", "기간 · 묶음", "인쇄 미리보기(C-P12)"],
  ], [190, 170, 170]));

const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P22", no: ["07", "08"], title: "대상 고르기 — 이 장 규칙이 정한 값",
  sources: ["이 장 손그림(gen-p22.cjs: gchip · row · sum · seg) — 앱에 같은 부품 없음(WorkParts1 '다중 대상 선택기'에서 떼어 온 공용 설계)", "넘겨주는 쪽(앱에 있음): tools/menus/parts/aside-lib.js asSendBtn({ kind, to, max, body, source … }) — 발송 확인 창이 받는 대상 목록(C-P23)"],
  check: [{ file: "tools/parts/gen-p22.cjs" }, { file: "tools/menus/parts/aside-lib.js" }],
  notAvail: ["대상 고르기 패널(기간 → 묶음 → 개인 · 묶음 칩 · 요약 줄) — 앱에 아직 없음. 지금 앱은 표에서 체크한 줄(일괄 막대)만 발송 확인 창으로 넘김. 아래 값 이름은 이 장 그림 · 규칙에서 읽은 것이고 앱 코드 근거 없음(만들 때 확정)"],
  note: "표 앞 6줄 = 이 장 규칙(칩 모양 gchip의 mode · 개인 줄 row의 kind · 나눔 단추 seg). 뒤 2줄 = 이 패널이 만든 대상을 받는 앱 쪽 실제 값(asSendBtn의 to 한 줄).",
  vals: [
    ["mode", "글", "'rest' | 'hover' | 'on' | 'part' | 'focus' | 'off' | 'more'", "묶음 칩 상태(gchip · chip): 기본 · 마우스 올림 · 고름 · 일부 뺌(점선 + 3/4) · 키보드 포커스 · 기간에 수업 없음(못 누름) · '+ n개 더'"],
    ["seg", "글", "'반' | '학년' | '상태'", "2단계 맨 위 나눔 단추 세 갈래. 바꿔도 앞에서 고른 묶음은 남음. 상태 묶음 기본값 = 재원"],
    ["kind (row)", "글", "'g' | 'me' | 'out'", "개인 줄 꼬리표: g 묶음(회색) · me 직접(파랑) · out 뺌(빨강, 취소선). 체크 on 참거짓은 따로"],
    ["n", "숫자 · 글", "6 · \"3/4\"", "요약 줄 최종 인원 / 칩 안 인원(일부 뺀 묶음은 '3/4'). 0명이면 다음 단추 막힘"],
    ["parts", "글", "\"묶음 6 + 직접 넣음 1 − 뺌 1\"", "요약 줄 작은 글: 어떻게 모였나. 두 묶음에 겹친 학생은 한 번만 셈"],
    ["다음 단추 글", "글", "\"미리보기\" | \"리포트 제작\" | \"인쇄 미리보기\"", "쓰임마다 다름(알림톡 · 리포트 · 출석부 인쇄). 여기서 바로 보내지 않음"],
    ["to[].name · tel", "글", "\"예시 학생\" · \"010-0000-0021\"", "asSendBtn이 받는 사람 한 줄. tel이 없으면 '연락처 없음'으로 따로 셈(발송 확인 창 경고)"],
    ["to[].body · source · warn · block · max", "글", "{ source:'리포트', warn:'두 반 학생', block:'사유' } · max: 100", "보낼 글(사람마다) · 보낸 곳 이름 · 경고 글 · 막음 사유(보내지 않음) · 한 번에 최대(기본 50)"],
  ] });

L.fs.writeFileSync(process.argv[2], page("C-P22 · 대상 고르기", "C-P22 · 대상 고르기 — 기간 → 묶음 → 개인", "여러 학생을 한 번에 고르는 공용 부품. 기간은 C-P19, 칩은 C-P14, 체크는 C-P04c 04 규칙. 발송·추가는 다음 화면의 명시 버튼에서만. 예시 데이터만 사용.", [c01, c02, c03, c04, c05, c06, tl].join("\n"), process.argv[3] || 2600));
console.log("ok");
