// node gen-p24.cjs <out> [height] — C-P24 수업 블록 · 계획 vs 실제 · 일정 출처 칩
const L = require("./parts-lib2.cjs");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, ERRB, OK, OKB, WARN, WARNB, INFO, INFOB, GRAY, PUR, PURB, CL, ic, card, ul, well, st, note, tag, pop, dot, pill, tbl, btn, box2, page } = L;

const T = { move: tag("이 주만 옮김", INFO, INFOB), off: tag("휴강", GRAY, "⟦값:회색-2|글자⟧"), mk: tag("보강", PUR, PURB), time: tag("시간 바뀜", WARN, WARNB) };
// 블록: 옅은 바탕 + 왼쪽 띠 3px. ghost = 계획 자리(점선 테두리, 바탕 없음)
const blk = (o) => {
  const c = CL[o.c || "green"], h = o.h || 64, w = o.w ? `width:${o.w}px;` : "";
  if (o.ghost) return `<div style="${w}height:${h}px;box-sizing:border-box;border:1.5px dashed ${BD};border-radius:6px;padding:6px 8px;display:flex;flex-direction:column;gap:2px;overflow:hidden;background:repeating-linear-gradient(135deg,transparent 0 6px,rgba(0,0,0,.02) 6px 12px)"><span style="font-size:12px;font-weight:⟦값:굵기-500⟧;color:${G};white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${o.t}</span><span style="font-size:11px;color:${G}">${o.s}</span></div>`;
  const off = o.off ? `background:repeating-linear-gradient(135deg,⟦값:회색-2⟧ 0 6px,#E9E7E2 6px 12px);` : `background:${c[0]};`;
  return `<div style="${w}height:${h}px;box-sizing:border-box;${off}border-radius:6px;position:relative;overflow:hidden;padding:6px 8px 6px 11px;display:flex;flex-direction:column;gap:2px;${o.sel ? `box-shadow:0 0 0 2px ${A};` : ""}"><span style="position:absolute;left:0;top:0;bottom:0;width:3px;background:${o.off ? "#B5B2AA" : c[1]}"></span><div style="display:flex;align-items:center;gap:4px;min-width:0"><span style="font-size:12px;font-weight:⟦값:굵기-700⟧;color:${o.off ? G : INK};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${o.off ? "text-decoration:line-through;" : ""}">${o.t}</span>${o.icon ? ic(o.icon, 12, G) : ""}</div><span style="font-size:11px;color:${G};white-space:nowrap">${o.s}</span>${o.tag ? `<div style="display:flex;gap:4px;margin-top:2px">${o.tag}</div>` : ""}</div>`;
};
// 작은 주간 판: cols = [{d, items:[{top, ...blk}]}]
const week = (cols, o = {}) => {
  const hours = o.hours || ["16:00", "17:00", "18:00"], rowH = 48, H = hours.length * rowH, cw = o.cw || 150;
  return `<div style="display:flex;background:⟦값:회색-1⟧;border:1px solid ${LBD};border-radius:10px;overflow:hidden"><div style="width:44px;flex:none"><div style="height:30px;border-bottom:1px solid ${LBD}"></div>${hours.map((h) => `<div style="height:${rowH}px;box-sizing:border-box;font-size:10px;color:${G};text-align:right;padding:2px 6px 0 0">${h}</div>`).join("")}</div>${cols.map((c) => `<div style="width:${cw}px;flex:none;border-left:1px solid ${LN}"><div style="height:30px;box-sizing:border-box;border-bottom:1px solid ${LBD};font-size:12px;font-weight:⟦값:굵기-500⟧;display:flex;align-items:center;justify-content:center;gap:4px;color:${c.d.startsWith("토") ? "⟦값:파랑-7.2|글자⟧" : INK}">${c.d}</div><div style="position:relative;height:${H}px;background:repeating-linear-gradient(to bottom,transparent 0 ${rowH - 1}px,${LN} ${rowH - 1}px ${rowH}px)">${c.items.map((b) => `<div style="position:absolute;left:4px;right:4px;top:${b.top}px">${blk(b)}</div>`).join("")}</div></div>`).join("")}</div>`;
};

// 01 수업 블록 종류
const c01 = card("01", "수업 블록 — 종류", "일정 > 캘린더(주간·하루) · 출결 시간선 · 학생 보조창 시간표.",
  "모양은 CalParts 수업 블록(L01·L02·L04) 그대로: 반 색 옅은 바탕 + 왼쪽 띠 3px + 이름(12px·700) + 시간(11px). 종류는 색이 아니라 꼬리표로 더함(색 = 반, 꼬리표 = 이번에 무슨 일).",
  well([
    st("정규(시간표에서 생김)", blk({ t: "중2 수학 A반", s: "16:00–17:30 · 8명", w: 190, h: 64, icon: "repeat" }), 190),
    st("개별(1:1 세션)", blk({ t: "개별 수업 · 고하준", s: "17:00–17:50", c: "orange", w: 190, h: 64, icon: "user" }), 190),
    st("같은 시간 여러 클래스 — 한 블록", blk({ t: "18:00 개별수업 묶음", s: "클래스 3 · 학생 5", c: "blue", w: 190, h: 64, icon: "users" }), 190),
    st("보강 시간(클래스 비움)", blk({ t: "보강 시간", s: "18:00–19:00 · 여러 반 2/4", c: "purple", w: 190, h: 72, tag: T.mk }), 190),
    st("휴강", blk({ t: "중2 수학 A반", s: "16:00–17:30", off: true, w: 190, h: 72, tag: T.off }), 190),
    st("이 주만 옮김(새 자리)", blk({ t: "중2 수학 A반", s: "17:00–18:30", w: 190, h: 72, tag: T.move }), 190),
    st("시간만 바뀜", blk({ t: "중3 영어", s: `<s style="color:${PH}">16:00</s> 16:30–18:00`, c: "purple", w: 190, h: 72, tag: T.time }), 190),
    st("선택됨", blk({ t: "중2 수학 A반", s: "16:00–17:30 · 8명", w: 190, h: 64, sel: true, icon: "repeat" }), 190),
  ].join("")) + ul([
    "반복 아이콘 = 클래스 시간표에서 매주 생긴 수업. 사람 아이콘 = 개별, 두 사람 = 같은 시간 여러 클래스를 한 블록으로 묶은 것(3.0 A안: 데이터는 클래스별 수업 그대로, 화면에서만 묶음. 블록에 학생을 넣으면 그 학생의 등록 클래스로 들어감).",
    "보강 시간 = 클래스 없이 잡은 수업(여러 반 학생, 자리 n/정원). 보라 꼬리표 \"보강\" — 출결 꼬리표와 같은 색.",
    "휴강 = 블록을 지우지 않고 회색 빗금 + 이름 취소선 + \"휴강\". 출석·리포트에서는 빠짐.",
    "블록 높이 = 수업 시간 길이(최소 32px). 꼬리표가 들어갈 높이가 안 되면 꼬리표 대신 이름 앞 작은 점(꼬리표 색)으로.",
  ]), true);

// 02 계획 vs 실제
const planOn = week([
  { d: "월 7", items: [{ top: 2, ghost: true, t: "중2 수학 A반", s: "화 17:00로 옮김", h: 70 }] },
  { d: "화 8", items: [{ top: 50, t: "중2 수학 A반", s: "17:00–18:30", h: 70, tag: T.move }] },
  { d: "수 9", items: [{ top: 2, t: "중2 수학 A반", s: "16:00–17:30", h: 70, off: true, tag: T.off }] },
  { d: "토 12", items: [{ top: 2, t: "보강 시간", s: "16:00–17:00 · 2/4", h: 46, c: "purple", tag: "" }, { top: 52, t: "", s: "", h: 0, ghost: false, c: "gray" }].slice(0, 1) },
]);
const planOff = week([
  { d: "월 7", items: [] },
  { d: "화 8", items: [{ top: 50, t: "중2 수학 A반", s: "17:00–18:30", h: 70, tag: T.move }] },
  { d: "수 9", items: [{ top: 2, t: "중2 수학 A반", s: "16:00–17:30", h: 70, off: true, tag: T.off }] },
  { d: "토 12", items: [{ top: 2, t: "보강 시간", s: "16:00–17:00 · 2/4", h: 46, c: "purple" }] },
]);
const seg = (on) => `<div style="display:inline-flex;border:1px solid ${BD};border-radius:6px;overflow:hidden;font-size:12px">${["실제", "계획과 비교"].map((t) => `<span style="padding:5px 12px;${t === on ? `background:${SEL};color:${A};font-weight:⟦값:굵기-700⟧;` : `color:${GRAY};`}">${t}</span>`).join(`<span style="width:1px;background:${BD}"></span>`)}</div>`;
const c02 = card("02", "계획 vs 실제 — 캘린더에서", "일정 > 캘린더 주간·하루, 보기 팝오버 \"계획과 비교\".",
  "계획 = 클래스 시간표가 만든 자리, 실제 = 이번 주 실제로 하는 수업. 다르면 실제 블록에 꼬리표. \"계획과 비교\"를 켜면 비워진 계획 자리를 점선 칸으로 남겨 \"어디서 왔는지\"를 보여 줌.",
  well([
    st(`<span style="display:flex;align-items:center;gap:10px">계획과 비교 켬 ${seg("계획과 비교")}</span>`, planOn),
    st(`<span style="display:flex;align-items:center;gap:10px">실제만(기본) ${seg("실제")}</span>`, planOff),
  ].join("")) + ul([
    "점선 칸(계획 자리): 바탕 없음, 1.5px 점선 ⟦값:회색-3|글자⟧, 회색 글자 \"화 17:00로 옮김\". 누르면 옮겨 간 블록이 1초 파랑 테두리로 깜빡이고 그쪽으로 스크롤.",
    "(대표 확정 261208) \"계획과 비교\" 보기를 둠. 기본은 \"실제\"(점선 칸 숨김, 꼬리표만). \"계획과 비교\"는 보기 설정(C-P04b 레이아웃)에 두고 탭마다 기억.",
    "같은 칸에 점선 칸과 실제 블록이 겹치면 실제 블록이 위, 점선 칸은 왼쪽 절반으로 좁힘.",
  ]), true);

// 03 차이 꼬리표 규칙
const c03 = card("03", "차이 꼬리표 — 네 가지만", "캘린더 블록 · 목록 줄 · 출결 시간선 머리 · 학생 보조창 시간표.",
  "계획과 다를 때만 꼬리표. 같으면 아무것도 안 붙임. 한 블록에 꼬리표는 하나(우선: 휴강 > 이 주만 옮김 > 시간 바뀜, 보강은 따로 생긴 수업이라 늘 보강).",
  tbl(["꼬리표", "언제", "블록 모양", "알림톡"], [
    [T.move, "정규 수업을 이 주만 다른 날·시간으로", "새 자리에 보통 블록 + 꼬리표, 계획 자리는 점선 칸(비교 켰을 때)", "수업 일정 안내(원래 시간은 전달 사항)"],
    [T.time, "같은 날, 시작·끝 시간만", "원래 시작 시간 취소선 + 새 시간", "수업 일정 안내"],
    [T.off, "이번 수업 쉼", "회색 빗금 + 이름 취소선", "휴강 안내"],
    [T.mk, "결석분을 따로 잡은 수업", "보라 반 색(클래스 없음), 자리 n/정원", "보강 수업 안내"],
  ], [110, 150, 160, 110]) + ul([
    "이 주만 옮김은 휴강 + 보강으로 처리하지 않음 — 출석·리포트가 그대로 이어지게(C-P25 02).",
    "꼬리표 높이 18px, 11px·700(출결 꼬리표와 같음). 색은 상태색 옅은 바탕 + 진한 글자.",
  ]));

// 04 목록 보기 — 계획 / 실제 열
const diffRow = (d, cls, plan, real, t) => [d, cls, plan, real, t];
const c04 = card("04", "계획 vs 실제 — 목록에서", "수업 목록(표) · 출결·보강 > 이번 주 바뀐 수업.",
  "표에 계획·실제 두 열. 같으면 실제 칸은 \"그대로\"(회색). 다르면 실제 칸 검정 + 꼬리표. \"바뀐 수업만\" 필터 칩이 기본으로 켜진 보기 하나를 둠.",
  `<div style="display:flex;gap:6px">${L.chip("바뀐 수업만", "on")}${L.chip("이번 주", "rest")}</div>` +
  tbl(["날짜", "수업", "계획", "실제", "차이"], [
    diffRow("12/7 월", "중2 수학 A반", "16:00–17:30", `<span style="color:${PH}">-</span>`, T.move),
    diffRow("12/8 화", "중2 수학 A반", `<span style="color:${PH}">-</span>`, "17:00–18:30", T.move),
    diffRow("12/9 수", "중2 수학 A반", "16:00–17:30", `<span style="color:${G};text-decoration:line-through">16:00–17:30</span>`, T.off),
    diffRow("12/10 목", "중3 영어", "16:00–17:30", "16:30–18:00", T.time),
    diffRow("12/12 토", "보강 시간", `<span style="color:${PH}">-</span>`, "16:00–17:00", T.mk),
    diffRow("12/11 금", "고1 과학", "16:00–17:30", `<span style="color:${G}">그대로</span>`, ""),
  ], [74, 100, 108, 112, 100]) + note("옮긴 수업은 원래 날짜 줄(계획만)과 새 날짜 줄(실제만) 두 줄이 같은 꼬리표로 짝을 이룸. 한 줄을 누르면 짝 줄도 옅은 파랑."));

// 05 출처 칩
const SRC = {
  tt: ["시간표", "repeat", GRAY, "⟦값:회색-2|글자⟧"], move: ["이 주만", "move", INFO, INFOB], mk: ["보강", "undo", PUR, PURB], me: ["직접 추가", "pen", GRAY, "⟦값:회색-2|글자⟧"],
  neis: ["나이스", "school", GRAY, "⟦값:회색-2|글자⟧", true], acad: ["학원일정", "home", GRAY, "⟦값:회색-2|글자⟧"], todo: ["할 일", "todo", GRAY, "⟦값:회색-2|글자⟧"],
};
const src = (k, mode) => { const s = SRC[k]; const hv = mode === "hover"; return `<span style="height:22px;box-sizing:border-box;padding:0 7px;border-radius:5px;background:${hv ? "#E6E4DF" : s[3]};color:${s[2]};font-size:12px;font-weight:⟦값:굵기-500⟧;display:inline-flex;align-items:center;gap:4px;white-space:nowrap;${mode === "focus" ? `outline:2px solid ${A};outline-offset:1px;` : ""}">${ic(s[1], 12, s[2], 2)}${s[0]}${s[4] ? ic("lock", 11, s[2], 2) : ""}</span>`; };
const tip = (t) => `<div style="max-width:280px;box-sizing:border-box;background:⟦값:회색-8⟧;color:⟦값:회색-1⟧;border-radius:6px;padding:8px 10px;font-size:12px;line-height:1.55;position:relative;z-index:⟦값:층-팝오버⟧">${t}</div>`;
const c05 = card("05", "일정 출처 칩", "수업·일정 보조창 제목 아래 · 목록 \"출처\" 열 · 일정 카드(CalParts O02~O06) 아래.",
  "이 일정이 어디서 왔는지 한눈에 — 그리고 어디서 고쳐야 하는지. 22px 칩, 아이콘 + 글자, 회색이 기본이고 계획과 다른 것(이 주만·보강)만 색. 캘린더 블록 안에는 넣지 않음(꼬리표로 충분).",
  well([
    st("수업", `<div style="display:flex;gap:6px;flex-wrap:wrap">${src("tt")}${src("move")}${src("mk")}${src("me")}</div>`),
    st("일정", `<div style="display:flex;gap:6px;flex-wrap:wrap">${src("acad")}${src("neis")}${src("todo")}</div>`),
    st("상태", `<div style="display:flex;gap:10px;align-items:center">${src("tt", "hover")}${note("마우스 올림")}${src("tt", "focus")}${note("포커스")}</div>`),
  ].join("")) + well([
    st("시간표 칩에 마우스", `<div style="display:flex;flex-direction:column;gap:6px">${src("tt", "hover")}${tip("중2 수학 A반 시간표에서 생김 · 매주 월·수 16:00<br>이 수업만 고치면 \"이 주만\"으로 바뀝니다. 매주 바꾸려면 클래스 시간표에서.")}</div>`),
    st("나이스 칩에 마우스", `<div style="display:flex;flex-direction:column;gap:6px">${src("neis", "hover")}${tip("나이스 학사 일정에서 가져옴 · 잠김<br>학원에서 고치지 않습니다. 다음 가져오기 때 나이스 값으로 맞춰집니다.")}</div>`),
  ].join("")) + ul([
    "칩을 누르면 원본으로: 시간표 → 클래스 시간표, 이 주만 → 원래 자리(계획) 날짜, 보강 → 결석한 원 수업, 나이스 → 학교 페이지. 직접 추가·학원일정·할 일은 누를 곳이 없어 마우스 말풍선만.",
    "잠김(자물쇠): 이 화면에서 못 고치는 것. 칸들이 읽기 전용 회색(C-P14 lock)으로 바뀌고 고칠 곳 링크 하나.",
  ]));

// 06 보조창 머리 — 계획·실제 두 줄
const asideHead = `<div style="width:400px;box-sizing:border-box;background:⟦값:회색-1⟧;border:1px solid ${LBD};border-radius:10px;padding:16px;display:flex;flex-direction:column;gap:10px"><div style="display:flex;align-items:center;gap:8px"><span style="font-size:18px;font-weight:⟦값:굵기-700⟧;flex:1">중2 수학 A반</span>${src("move")}</div><div style="display:flex;flex-direction:column;gap:4px;font-size:13px"><div style="display:flex;gap:10px"><span style="width:40px;color:${G}">실제</span><b style="font-weight:⟦값:굵기-500⟧">12월 8일 (화) 17:00–18:30</b>${T.move}</div><div style="display:flex;gap:10px;color:${G}"><span style="width:40px">계획</span><span>12월 7일 (월) 16:00–17:30 · 시간표</span></div></div><div style="display:flex;gap:8px">${btn("원래대로", "line", { icon: "undo" })}${btn("수업 안내 전송 · 6명", "pri", { icon: "send" })}</div></div>`;
const asideSame = `<div style="width:400px;box-sizing:border-box;background:⟦값:회색-1⟧;border:1px solid ${LBD};border-radius:10px;padding:16px;display:flex;flex-direction:column;gap:10px"><div style="display:flex;align-items:center;gap:8px"><span style="font-size:18px;font-weight:⟦값:굵기-700⟧;flex:1">고1 과학</span>${src("tt")}</div><div style="display:flex;gap:10px;font-size:13px"><span style="width:40px;color:${G}">일시</span><b style="font-weight:⟦값:굵기-500⟧">12월 11일 (금) 16:00–17:30</b></div></div>`;
const c06 = card("06", "수업 보조창 머리 — 계획·실제", "수업 블록·목록 줄을 눌러 여는 보조창 맨 위.",
  "계획과 다르면 \"실제\"·\"계획\" 두 줄, 같으면 \"일시\" 한 줄. 다를 때만 \"원래대로\"(계획으로 되돌림, 휴강·보강은 없음).",
  well([st("이 주만 옮김", asideHead), st("그대로", asideSame)].join(""), true) + ul([
    "\"원래대로\"를 누르면 확인 없이 되돌리고 토스트 \"원래대로 돌렸습니다 · 되돌리기\"(한 건이라 5초 — 대표 261208 결정: 글만 3초 · 되돌리기 5초 · 많은 건 10초). 이미 안내를 보냈으면 먼저 묻기: \"수업 일정 안내를 이미 보냈습니다. 다시 안내하시겠습니까?\"",
    "수업 안내 버튼·현황은 C-P23 05 그대로.",
  ]));

const TL = require("./sheet-tail.cjs");
const tl = TL.tail({ id: "C-P24", no: ["07", "08"], title: "시간표 줄 · 일정 줄 — 앱에 있는 값",
  sources: ["tools/tt-store.js — 시간표 줄 저장 hada-v3-tt · ttL · ttSave · ttStatus · clsNm(계획 = 클래스 시간표 줄)", "tools/menus/ops/sched-block.js — 일정 줄(schData0 · schData · schWhen · kindC · 일정 종류 색)", "tools/att-enr.js — attLS(시간표 줄 → 수업 틀 { s, e, t, name, cls, day, from, to, room, teacher, n, who })"],
  check: [{ file: "tools/tt-store.js" }, { file: "tools/menus/ops/sched-block.js" }, { file: "tools/att-enr.js" }],
  notAvail: ["01 · 02 수업 블록 꼬리표(이 주만 옮김 · 휴강 · 보강 · 시간 바뀜) · 계획 vs 실제 비교(점선 계획 자리) · 03 차이 꼬리표 · 04 '이번 주 바뀐 수업' 목록 · 05 일정 출처 칩(시간표 · 이 주만 · 보강 · 직접 · 학원 · 나이스 · 할 일) · 06 수업 보조창 계획·실제 머리 — 앱에 아직 없음(앱에는 계획에 해당하는 시간표 줄과 일정 줄만 있고, 이번 주 바뀐 것을 담는 값이 없음). 꼬리표 · 칩 이름은 이 장 규칙이고 앱 코드 근거 없음"],
  note: "표는 이 장이 그리는 수업 · 일정이 앱에서 실제로 읽는 값. 꼬리표 · 칩 값 이름은 앱에 없어 적지 않음.",
  vals: [
    ["hada-v3-tt", "묶음", "{ v:1, L:[{ k, cls, day, s, e, room, from, to }] }", "시간표 줄 저장(브라우저). 한 줄 = 한 요일 수업. k 줄 열쇠 · cls 클래스 처음 이름 · day 요일 · s 시작 · e 끝('16:00') · room 강의실 · from 시작일 · to 종료일. ttL()로 읽고 ttSave(L)로 씀"],
    ["cls · clsNm(k0)", "글", "'중2 수학 A반'", "클래스 이름. 줄에는 처음 이름이 들어 있고 지금 이름은 clsNm(처음 이름)으로(이름을 고쳐도 시간표가 따라감)"],
    ["ttStatus(from, to)", "함수", "ttStatus('2026-12-01', '')", "시간표 줄 기간 상태: 시작이 오늘 뒤 = '예정' · 끝이 오늘 앞 = '완료' · 그 밖 = '적용 중'"],
    ["attLS 한 줄", "묶음", "{ s:16, e:17.5, t:'16:00–17:30', name, cls, day, room, teacher, n, who:[[학생, 학년]] }", "출결 · 캘린더가 시간표 줄에서 만든 수업 틀. s · e는 시(소수), n = 수강 학생 수, who = 수강 학생 [이름, 학년], bg · ink · band = 반 색"],
    ["name · kind", "글", "'강사 회의' · '학원 행사'", "일정 줄 이름 · 종류. 종류 값: 학원 행사 · 학원 휴원 · 직원 회의 · 할일 · 상담 · 테스트(kindNew가 옛 이름을 이 여섯으로 맞춤, kindC가 종류별 [바탕, 글자] 색)"],
    ["date · end", "글", "'2026.12.14' · '2026.12.18'", "일정 날짜 · 끝 날(여러 날일 때). 일시 글 = schWhen(줄): 날짜 · 날짜 시각–시각 · 날짜 – 끝 날"],
    ["st · et · place · who", "글", "'10:00' · '11:00' · '본관 교무실' · '강사 전체'", "시작 · 끝 시각(비면 종일) · 장소 · 대상"],
    ["status", "글", "'다가오는' | '지난'", "일정 줄 탭 값. 끝 날(없으면 날짜)이 오늘 앞이면 지난"],
  ] });

L.fs.writeFileSync(process.argv[2], page("C-P24 · 수업 블록 · 계획 vs 실제 · 출처 칩", "C-P24 · 수업 블록 — 계획 vs 실제 · 일정 출처 칩", "캘린더·목록·보조창에서 수업이 \"계획대로인지, 무엇이 바뀌었는지, 어디서 왔는지\"를 보이는 공용 부품. 블록 기본 모양은 CalParts, 꼬리표는 출결 꼬리표와 같은 크기, 알림톡은 C-P23. 예시 데이터만 사용.", [c01, c02, c03, c04, c05, c06, tl].join("\n"), process.argv[3] || 2800));
console.log("ok");
