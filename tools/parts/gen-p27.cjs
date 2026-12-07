// node gen-p27.cjs <out> [height] — C-P27 보조창 칸 바로 고치기(학생 보조창 정보 탭 · 새 학생)
// 값 원본: 앱 docs/app/stu.html (커밋 d517964 22ab54e 7c39ba3 a0612d0 bc625ea 108a160 3fdd07c 5fcb157 db83e3b)
const L = require("./parts-lib2.cjs");
const { KS } = require("./kbd.cjs");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, ERRB, OK, OKB, WARN, WARNB, INFO, INFOB, GRAY, ic, card, ul, well, st, note, chip, tag, pop, dot, tbl, btn, page, errLine, toast } = L;

// 체크박스 = 앱 값(16 · 둥글기 4 · 테두리 1.5 #8A877F, 점검 E22)
const cb = (on, part) => `<span style="width:16px;height:16px;box-sizing:border-box;border-radius:4px;flex:none;display:inline-flex;align-items:center;justify-content:center;${on || part ? `background:${A};` : `border:1.5px solid #8A877F;background:#FFFFFF;`}">${on ? ic("check", 12, "#FFFFFF", 3) : part ? ic("minus", 12, "#FFFFFF", 3) : ""}</span>`;
const HOVER = "#F4F3F0", SEC = "#DAD8D2", HINT = "#A3A099";
const panel = (inner, w = 440) => `<div style="width:${w}px;box-sizing:border-box;background:#FFFFFF;border:1px solid ${LBD};border-radius:12px;padding:12px 18px;display:flex;flex-direction:column">${inner}</div>`;

// 입력 칸(그 자리 고치기 — 앱 .nwi: 36px · 6px · 14px)
const inp = (v, o = {}) => `<span style="height:36px;box-sizing:border-box;border:1px solid ${o.err ? ERR : A};${o.err ? "" : `box-shadow:0 0 0 3px ${RING};`}border-radius:6px;padding:0 10px;display:flex;align-items:center;font-size:14px;background:#FFFFFF;color:${v ? INK : PH};min-width:0">${v || o.ph || ""}${o.caret ? `<span style="display:inline-block;width:1.5px;height:18px;background:${INK};margin-left:1px"></span>` : ""}</span>`;
// 줄: 라벨 98px + 값. mode = view | hover | edit | err | saved
const irow = (k, v, mode = "view", o = {}) => {
  const bg = mode === "hover" ? `background:${HOVER};` : "";
  const val = o.node ? o.node : mode === "edit" || mode === "err" ? inp(v, { err: mode === "err", caret: mode === "edit", ph: o.ph }) : `<span style="color:${v ? (mode === "saved" ? INK : INK) : HINT};word-break:break-all">${v || "비어 있음"}</span>`;
  const err = mode === "err" ? errLine(o.errT || "") : "";
  const savedMark = mode === "saved" ? `<span style="flex:none;display:inline-flex;align-items:center;gap:3px;font-size:12px;color:${OK};padding-top:3px">${ic("check", 12, OK, 2.4)}저장됨</span>` : "";
  return `<div style="display:flex;align-items:flex-start;gap:12px;min-height:30px;padding:5px 6px;margin:0 -6px;border-radius:6px;font-size:14px;line-height:1.5;${bg}"><span style="width:98px;flex:none;color:${G};font-size:13px;padding-top:${mode === "edit" || mode === "err" ? "10px" : "0"}">${k}</span><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px">${val}${err}</div>${savedMark}</div>`;
};
const secT = (t) => `<div style="font-size:13px;font-weight:700;color:${A};padding-bottom:6px">${t}</div>`;
const grp = (t, rows, first) => `<div style="display:flex;flex-direction:column;${first ? "" : `border-top:1px solid ${SEC};padding-top:16px;margin-top:18px;`}">${secT(t)}${rows.join("")}</div>`;
// 값이 끝에 안 보이는 작은 부품들
const genderChips = (on, mode) => `<div style="display:flex;gap:6px">${["여학생", "남학생"].map((t) => chip(t, t === on ? "on" : "rest")).join("")}</div>`;
const caret = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${G}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="m6 9 6 6 6-6"></path></svg>`;
const opt = (t, o = {}) => `<div style="height:36px;box-sizing:border-box;flex:none;border-radius:6px;display:flex;align-items:center;gap:8px;padding:0 10px;font-size:14px;${o.on ? `background:${SEL};color:${A};font-weight:700;` : o.hv ? `background:#F1F4FB;color:${INK};` : `color:${INK};`}">${o.cb !== undefined ? cb(o.cb) : ""}<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t}</span>${o.sub ? `<span style="font-size:12px;font-weight:400;color:${G}">${o.sub}</span>` : ""}${o.on ? ic("check", 14, A, 2.4) : ""}</div>`;
const ddInput = (v) => `<span style="height:36px;box-sizing:border-box;border:1px solid ${A};box-shadow:0 0 0 3px ${RING};border-radius:6px;padding:0 8px 0 10px;display:flex;align-items:center;gap:6px;font-size:14px;background:#FFFFFF;color:${v ? INK : PH}"><span style="flex:1">${v || "고르거나 찾기"}</span>${caret}</span>`;
const undoToast = (t) => toast(t, "되돌리기");

// 01 칸 바로 고치기 상태
const c01 = card("01", "칸 바로 고치기 — 다섯 가지 모양", "학생 보조창 정보 탭의 줄 · 새 학생 칸 · 다른 보조창의 정보 줄.", "보기 줄과 입력 줄이 같은 자리·같은 높이라 눌러도 화면이 안 움직임. 따로 [수정] 단추 없음 — 칸을 누르면 그 자리에서 고침.",
  well([
    st("보기", panel(irow("학교", "새봄중학교", "view") + irow("생년월일", "", "view")), 440),
    st("마우스 올림 — 회색 " + HOVER, panel(irow("학교", "새봄중학교", "hover")), 440),
    st("고치는 중 — 칸이 입력 칸으로", panel(irow("학교", "새봄", "edit")), 440),
    st("오류 — 칸 아래 한 줄", panel(irow("생년월일", "2012.13.40", "err", { errT: "날짜 모양이 맞지 않습니다. 예: 2012.03.14" })), 440),
    st("저장됨 + 되돌리기 토스트", panel(irow("학교", "새봄고등학교", "saved")) + `<div style="margin-top:8px">${undoToast("학교를 바꿨습니다")}</div>`, 440),
    st("성별 — 칩이 바로 열림", panel(irow("성별", "", "view", { node: genderChips("여학생") })), 440),
  ].join("")) + ul([
    "고르기·" + KS("Enter") + "·바깥 누르기로 저장 → 토스트 \"되돌리기\"(C-P13). " + KS("Esc") + " = 취소(값 그대로). 이름(보조창 제목)도 눌러서 고침.",
    "학교·학년·문의 경로는 누르는 즉시 목록이 열리고(04), 성별은 칩 두 개가 바로 보임. 날짜·연락처·주소는 글자 입력(C-P14 05·06 규칙).",
    "줄 틀: 높이 30 이상, 위아래 5px, 라벨 98px(13px 회색), 값 14px. 마우스 올림 바탕 " + HOVER + ", 모서리 6px. 입력 칸 36px · 모서리 6px · 테두리 파랑 + 고리.",
    "오류는 칸을 떠날 때(또는 저장할 때) 칸 아래에 빨강 한 줄. 오류가 있는 채로 다른 줄을 누르면 그 칸에 머묾.",
  ]));

// 02 묶음 머리
const headBlock = `<div style="display:flex;flex-direction:column;gap:8px;padding-bottom:12px"><div style="display:flex;align-items:center;gap:8px"><span style="font-size:20px;font-weight:700;line-height:1.4">김서연</span><span style="display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 8px;border-radius:12px;background:${OKB};font-size:12px;font-weight:500;color:${OK}"><span style="width:7px;height:7px;border-radius:50%;background:${OK}"></span>재원</span></div><div style="font-size:13px;color:${G}">새봄중학교 · 중2</div><div style="font-size:13px;color:${G}">연락처 010-0000-0001 (예시)</div><div style="display:flex;border-bottom:1px solid ${LBD};margin:2px -18px 0;padding:0 12px">${["정보", "메모", "등록", "시간표", "학습기록", "수강료"].map((t, i) => `<span style="height:36px;box-sizing:border-box;display:flex;align-items:center;padding:0 9px;font-size:13px;white-space:nowrap;${i ? `color:${G};` : `color:${A};font-weight:700;border-bottom:2px solid ${A};`}margin-bottom:-1px">${t}</span>`).join("")}</div></div>`;
const c02 = card("02", "묶음 머리 · 이름 옆 상태 꼬리표 · 탭", "학생 보조창 머리와 정보 탭 · 새 학생 · 고치는 화면.", "정보 탭은 네 묶음(기본 · 연락처 · 문의 · 그 밖). 묶음 제목은 주 색 13px·700, 묶음 사이에만 선 " + SEC + " + 위 16px. 줄마다 선 없음.",
  well([
    st("머리 + 탭", panel(headBlock + grp("기본", [irow("학교", "새봄중학교"), irow("학년", "중2"), irow("성별", "여학생"), irow("생년월일", "2012.03.14"), irow("상태", "재원", "view", { node: `<span style="color:${INK}">재원</span><span style="font-size:12px;color:${G}">등록의 등록일 · 종료일로 자동</span>` })], true) + grp("연락처", [irow("학생", "010-0000-0001"), irow("보호자 · 어머니", "010-0000-0002 · 우선")]) + grp("문의", [irow("문의 일시", "2026.11.20 14:30"), irow("문의 경로", "지인 소개"), irow("희망 시작일", "2026.12.01")]) + grp("그 밖", [irow("주소", "새봄시 가온로 12"), irow("형제/자매", "윤민준")])), 440),
  ].join("")) + ul([
    "상태는 이름 옆 꼬리표(24px 알약, C-P03a 상태 색)로 옮김 — 정보 탭 \"상태\" 줄은 읽기만. 꼬리표에 마우스를 올리면 \"등록의 등록일·종료일로 저절로 정해집니다\".",
    "머리 아래 연락처 한 줄: \"연락처 010-0000-0001 (예시)\" 13px 회색(앱 stu 머리, 점검 261208 B23). 탭: 정보 · 메모 · 등록 · 시간표 · 학습기록 · 수강료. 열면 정보부터. 새 학생은 정보만.",
    "묶음 사이 간격 18px + 선 + 16px. 선이 묶음 안 줄 사이에는 없어서 \"묶음\"이 한눈에 보임(대표 A안).",
    "묶음 제목이 주 색이라 테마 색(accent)을 바꾸면 같이 바뀜.",
  ]));

// 03 스위치 줄
const sw = (on) => `<span style="display:inline-flex;align-items:center;gap:10px"><span aria-hidden="true" style="position:relative;flex:none;width:32px;height:18px;border-radius:9px;background:${on ? WARN : BD}"><span style="position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#FFFFFF;box-shadow:0 1px 2px rgba(0,0,0,.2);transform:translateX(${on ? 14 : 0}px)"></span></span><span style="display:flex;flex-direction:column;gap:1px"><span style="font-size:13px;font-weight:500;color:${INK}">등록 보류</span><span style="font-size:12px;color:${G}">${on ? "신규문의에서 빼 둠 · 끄면 되돌림" : "켜면 신규문의에서 빼 둡니다"}</span></span></span>`;
const stRow = (stt, c, bg, on, ro) => irow("상태", "", "view", { node: `<span style="display:inline-flex;align-items:center;gap:5px;color:${INK}"><span style="width:7px;height:7px;border-radius:50%;background:${c}"></span>${stt}</span>${ro ? "" : sw(on)}` });
const c03 = card("03", "켬/끔 스위치 줄", "정보 탭의 \"상태\" 줄(등록 없는 학생만) · 새 학생.", "등록이 없는 학생만 손으로 켜고 끔. 켜면 상태 \"등록 보류\"(주황), 끄면 \"신규문의\". 등록이 있으면 스위치 자체가 없음.",
  well([
    st("끔 — 신규문의", panel(stRow("신규문의", INFO, INFOB, false)), 440),
    st("켬 — 등록 보류", panel(stRow("등록 보류", WARN, WARNB, true)), 440),
    st("등록이 있는 학생 — 스위치 없음", panel(stRow("재원", OK, OKB, false, true)), 440),
  ].join("")) + ul([
    "스위치 32 × 18px, 켠 색 주황 " + WARN + "(저장 전이 아니라 \"보류 중\"이라는 뜻), 끈 색 " + BD + ". 줄 전체가 아니라 스위치와 글을 눌러 바꿈 → 바로 저장 + 되돌리기 토스트.",
    "글 두 줄: 이름 13px·500, 도움말 12px 회색(상태에 따라 바뀜). 스위치 줄은 줄 마우스 올림 회색이 없음(눌러 고치는 줄이 아님).",
    "등록이 생기면(등록일·종료일) 스위치는 사라지고 상태는 자동 계산: 수강 중 = 재원 · 예정 = 수강 예정 · 모두 종료 = 퇴원 · 등록일 없음 = 등록 보류 · 등록 없음 = 신규문의.",
  ]));

// 04 직접 입력 드롭다운
const ddPanel = (inner, w = 300) => `<div style="width:${w}px;box-sizing:border-box;padding:8px;background:#FFFFFF;border-radius:10px;box-shadow:0 8px 28px rgba(31,30,27,.16),0 0 0 1px ${LBD};display:flex;flex-direction:column;gap:2px;position:relative;z-index:100">${inner}</div>`;
const addLink = `<div style="height:36px;box-sizing:border-box;border-top:1px solid ${LN};margin-top:4px;padding:0 10px;display:flex;align-items:center;gap:6px;font-size:13px;color:${A};font-weight:500">${ic("plus", 14, A)}직접 입력</div>`;
const c04 = card("04", "직접 입력 되는 드롭다운", "학교 · 학년 · 문의 경로.", "칸을 누르면 목록이 바로 열림. 목록에 없으면 맨 아래 \"+ 직접 입력\"으로 적고 " + KS("Enter") + " — 넣은 값은 목록에 남아 다음에도 보임.",
  well([
    st("열림", `<div style="display:flex;flex-direction:column;gap:4px;width:300px">${ddInput("")}${ddPanel(opt("새봄중학교", { on: true }) + opt("가온중학교", { hv: true }) + opt("달빛중학교") + opt("한울고등학교") + addLink)}</div>`, 300),
    st("직접 입력 중", `<div style="display:flex;flex-direction:column;gap:4px;width:300px">${ddInput("")}${ddPanel(opt("새봄중학교") + opt("가온중학교") + `<div style="height:44px;box-sizing:border-box;border-top:1px solid ${LN};margin-top:4px;padding:6px 4px 0;display:flex">${inp("", { ph: "학교 이름 · Enter", caret: true })}</div>`)}</div>`, 300),
    st("넣은 뒤 — 목록에 남음", `<div style="display:flex;flex-direction:column;gap:4px;width:300px">${ddInput("")}${ddPanel(opt("새봄중학교") + opt("가온중학교") + opt("해든중학교", { on: true, sub: "직접" }) + addLink)}</div>`, 300),
    st("문의 경로 — 같은 모양", `<div style="display:flex;flex-direction:column;gap:4px;width:300px">${ddInput("")}${ddPanel(opt("지인 소개", { on: true }) + opt("블로그") + opt("전단지") + opt("현수막") + addLink)}</div>`, 300),
  ].join("")) + ul([
    "목록 팝오버 z-index 100, 폭 300 이하(보조창 폭 안), 줄 36px, 선택 줄 연한 파랑 + 체크. 방향키로 줄 옮기고 " + KS("Enter") + " = 고름, " + KS("Esc") + " = 닫고 취소.",
    "직접 입력은 칸 안에서 글자만(Enter로 넣기). 같은 이름이 이미 있으면 새로 만들지 않고 그것을 고름(C-P14 04와 같은 규칙).",
    "고르면 바로 저장 — 바깥 누르기·다음 줄 누르기도 저장.",
  ]));

// 05 학생 찾기 창 + 관계 칩
const relChip = (t, lv) => `<span style="display:inline-flex;align-items:center;gap:4px;height:28px;box-sizing:border-box;padding:0 2px 0 8px;border-radius:6px;border:1px solid ${LBD};background:#FFFFFF;font-size:13px;color:${INK};white-space:nowrap"><span aria-hidden="true" style="width:8px;height:8px;border-radius:2px;background:${INFO}"></span>${t}<span style="font-size:12px;color:${G}">${lv}</span><span style="width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;color:${G}">${ic("x", 12, G, 2)}</span></span>`;
const addChip = `<span style="display:inline-flex;align-items:center;gap:4px;height:28px;box-sizing:border-box;padding:0 8px;border-radius:6px;border:1px dashed ${BD};font-size:13px;color:${G};white-space:nowrap">${ic("plus", 12, G, 2)}학생 찾아 넣기</span>`;
const relBox = (chips) => `<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-height:44px;box-sizing:border-box;padding:7px 8px;border:1px solid ${BD};border-radius:8px;background:#FFFFFF">${chips}${addChip}</div>`;
const finder = `<div style="width:300px;box-sizing:border-box;padding:8px;background:#FFFFFF;border-radius:10px;box-shadow:0 8px 28px rgba(31,30,27,.16),0 0 0 1px ${LBD};display:flex;flex-direction:column;gap:4px;position:relative;z-index:100"><div style="height:36px;box-sizing:border-box;border:1px solid ${A};box-shadow:0 0 0 3px ${RING};border-radius:6px;padding:0 10px;display:flex;align-items:center;gap:8px;font-size:14px;margin-bottom:4px">${ic("search", 16, G, 2)}<span style="color:${PH}">이름·학교로 찾기</span></div>${opt("윤민준", { cb: true, sub: "새봄중 · 중2", hv: true })}${opt("고하준", { cb: false, sub: "가온중 · 중1" })}${opt("김서진", { cb: true, sub: "새봄초 · 초5" })}${opt("박도윤", { cb: false, sub: "달빛중 · 중3" })}<div style="display:flex;align-items:center;justify-content:space-between;border-top:1px solid ${LN};padding:6px 2px 0 10px"><span style="font-size:12px;color:${G}">2명 고름</span>${btn("완료", "pri", { h: 30, px: 12 })}</div></div>`;
const c05 = card("05", "학생 찾기 창 + 관계 칩", "형제/자매(학생 사이 관계 칸) · 앞으로 \"같이 오는 학생\"류.", "관계 칸은 칩 줄 + 맨 끝 점선 [+ 학생 찾아 넣기]. 누르면 찾기 창이 열리고 체크로 여러 명을 한 번에 고름 → [완료].",
  well([
    st("칸 — 칩과 추가 버튼", panel(irow("형제/자매", "", "view", { node: relBox(relChip("윤민준", "중2") + relChip("김서진", "초5")) })), 440),
    st("찾기 창 열림 — 체크로 여러 명", `<div style="width:300px">${finder}</div>`, 300),
    st("짝으로 양쪽 반영", `<div style="display:flex;flex-direction:column;gap:6px;width:440px">${panel(irow("형제/자매", "", "view", { node: relBox(relChip("윤민준", "중2")) }) + `<span style="font-size:12px;color:${G};padding-top:2px">김서연 쪽 · 윤민준을 넣음</span>`)}${panel(irow("형제/자매", "", "view", { node: relBox(relChip("김서연", "중2")) }) + `<span style="font-size:12px;color:${G};padding-top:2px">윤민준 쪽 · 저절로 김서연이 들어감</span>`)}</div>`, 440),
  ].join("")) + ul([
    "칩 28px · 모서리 6px · 앞에 파랑 네모 8px(학생 표시), 이름 + 학년(12px 회색) + × 버튼(22px). 빼기는 ×, 넣기는 [+ 학생 찾아 넣기](점선). 이름 칩 자체에는 누를 거리가 없음.",
    "찾기 창은 팝오버(z 100, 폭 300). 줄 36px, 체크 16px, 오른쪽 학교 · 학년 회색. 이미 넣은 학생은 체크가 켜진 채 보임. 맨 아래 \"n명 고름\" + [완료](" + KS("Esc") + " = 닫기만, 고른 것 유지).",
    "짝으로 이어짐: 한쪽에서 넣거나 빼면 상대 학생에도 그대로 반영(C-P10 관계 칸 수정 중과 같은 꼴). 자기 자신은 목록에 안 나옴.",
  ]));

// 06 보호자 칩 우선 버튼
const gp = (t, on, dotc, pri) => `<span style="height:32px;box-sizing:border-box;padding:0 10px;border-radius:6px;border:1px solid ${on ? A : BD};background:${on ? SEL : "#FFFFFF"};color:${on ? A : "#2E2D29"};font-size:13px;font-weight:${on ? 700 : 400};display:inline-flex;align-items:center;gap:6px;white-space:nowrap">${dotc ? `<span style="width:7px;height:7px;border-radius:50%;background:${dotc}"></span>` : ""}${t}${pri ? `<span style="height:18px;padding:0 6px;border-radius:4px;background:${INFOB};color:${INFO};font-size:11px;font-weight:700;line-height:18px">우선</span>` : ""}</span>`;
const priBtn = (on, off) => `<span style="margin-left:auto;height:32px;box-sizing:border-box;padding:0 10px;border-radius:6px;border:1px solid ${off ? LN : on ? A : BD};background:${off ? LN : on ? SEL : "#FFFFFF"};color:${off ? PH : on ? A : G};font-size:13px;font-weight:${on ? 700 : 500};display:inline-flex;align-items:center;gap:5px">${ic("check", 14, "currentColor", 2.4)}우선</span>`;
const c06 = card("06", "보호자 칩 · [✓ 우선] 버튼 · 기타 관계", "새 학생 · 정보 고치기의 보호자 칸.", "어머니 · 아버지 · 기타 칩마다 번호가 따로. 번호가 있는 칩에만 점. 우선 연락처는 칩 줄 오른쪽 [✓ 우선] 버튼으로 정함.",
  well([
    st("칩 + 우선 버튼", `<div style="width:440px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;align-items:center;gap:6px">${gp("어머니", true, A, true)}${gp("아버지", false, A)}${gp("기타", false)}${priBtn(true)}</div><div style="display:flex;align-items:center;gap:6px">${gp("어머니", false, A, true)}${gp("아버지", true, A)}${gp("기타", false)}${priBtn(false)}</div></div>`, 440),
    st("번호 없는 칩을 골랐을 때 — 우선 못 누름", `<div style="width:440px;display:flex;align-items:center;gap:6px">${gp("어머니", false, A, true)}${gp("아버지", false, A)}${gp("기타", true)}${priBtn(false, true)}</div>`, 440),
    st("기타 — 학생과의 관계", `<div style="width:440px;display:flex;flex-direction:column;gap:8px"><div style="display:flex;gap:6px;align-items:center">${gp("어머니", false, A, true)}${gp("아버지", false, A)}${gp("할머니", true, A)}${priBtn(false)}</div><span style="font-size:12px;font-weight:500;color:${G}">학생과의 관계</span><div style="display:flex;gap:6px;flex-wrap:wrap">${["할머니", "할아버지", "이모", "삼촌"].map((t) => chip(t, t === "할머니" ? "on" : "rest")).join("")}${chip("+ 직접 입력", "more")}</div></div>`, 440),
    st("정보 탭 보기 줄", panel(irow("보호자 · 어머니", "010-0000-0002 · 우선") + irow("보호자 · 할머니", "010-0000-0003")), 440),
  ].join("")) + ul([
    "기타를 고르면 \"학생과의 관계\" 줄이 나타남: 고르기(할머니·할아버지·이모·삼촌) + 직접 입력. 고른 관계가 칩 이름이 되고, 정보 탭 줄 제목도 \"보호자 · 할머니\".",
    "우선 칩은 이름 뒤 파랑 \"우선\" 작은 표(18px). 우선 버튼은 켠 칩이 우선일 때 파랑, 번호가 없으면 회색(막힘). 처음 적은 번호가 우선이 됨 → \"○○ 번호로 먼저 연락합니다(우선 연락처)\" 한 줄.",
    "칩 32px · 6px · 13px(C-P14 03 칩과 같음). 번호 칸은 칩마다 따로(C-P14 05 연락처 규칙).",
  ]));

// 07 새 학생 저장 줄
const nfoot = (o = {}) => `<div style="width:${o.w || 440}px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:12px 18px;border-top:1px solid ${LN};background:#FFFFFF"><span style="flex:1;font-size:12px;color:${o.warn ? WARN : G}">${o.t || ""}</span><span style="height:36px;padding:0 12px;display:inline-flex;align-items:center;font-size:14px;font-weight:500;color:${GRAY}">취소</span>${o.noTemp ? "" : `<span style="height:36px;box-sizing:border-box;padding:0 14px;display:inline-flex;align-items:center;border:1px solid ${BD};border-radius:8px;background:#FFFFFF;font-size:14px;font-weight:500">임시 저장</span>`}<span style="height:36px;padding:0 18px;display:inline-flex;align-items:center;border-radius:8px;background:${A};color:#FFFFFF;font-size:14px;font-weight:700">저장</span></div>`;
const newTop = (nm) => `<div style="padding:12px 18px 0"><div style="height:32px;box-sizing:border-box;border-bottom:${nm ? `1px solid ${LBD}` : `2px solid ${A}`};font-size:20px;font-weight:700;line-height:28px;color:${nm ? INK : PH}">${nm || "새 학생"}</div><div style="font-size:13px;color:${G};padding-top:2px">학생 · 새 학생 · 저장 전</div></div>`;
const newBox = (inner, foot) => `<div style="width:440px;box-sizing:border-box;background:#FFFFFF;border:1px solid ${LBD};border-radius:12px;overflow:hidden">${inner}${foot}</div>`;
const c07 = card("07", "새 학생 저장 줄 — 취소 · 임시 저장 · 저장", "학생 > 학생 > \"+ 학생 추가\" 보조창(C-P14를 이 규칙으로 바꿈).", "새 학생은 [저장]을 눌러야만 표에 들어감. 입력하는 동안은 표 · 탭 개수에 안 들어가고(\"저장 전\"), 칸 모양은 02와 같음.",
  well([
    st("막 열림", newBox(newTop("") + `<div style="padding:12px 18px">${grp("기본", [irow("학교", ""), irow("학년", ""), irow("성별", ""), irow("상태", "", "view", { node: `<span style="display:inline-flex;align-items:center;gap:5px;color:${INK}"><span style="width:7px;height:7px;border-radius:50%;background:${INFO}"></span>신규문의</span><span style="font-size:12px;color:${G}">· 자동</span>` })], true)}</div>`, nfoot({ t: "이름을 적으면 저장됩니다", noTemp: false })), 440),
    st("저장할 때 — 오류 칸을 열어 줌", newBox(newTop("김하늘") + `<div style="padding:12px 18px">${grp("기본", [irow("학교", "새봄중학교"), irow("생년월일", "2012.13.40", "err", { errT: "날짜 모양이 맞지 않습니다. 예: 2012.03.14" })], true)}${grp("문의", [irow("문의 일시", "2026.12.08 09:40", "view", { node: `<span style="color:${INK}">2026.12.08 09:40</span><span style="font-size:12px;color:${G}">만든 때로 자동 · 고칠 수 있음</span>` })])}</div>`, nfoot({ t: "고칠 곳이 있습니다", warn: true })), 440),
    st("닫으면 — 임시 저장 토스트", `<div style="width:440px;display:flex;flex-direction:column;gap:8px">${toast("임시 저장했습니다 · + 학생 추가에서 이어 씁니다", "열기")}</div>`, 440),
  ].join("")) + ul([
    "[취소] 글자 단추(" + GRAY + ") · [임시 저장] 흰 바탕 테두리 · [저장] 파랑 채움 700, 모두 36px · 모서리 8px. " + KS("Ctrl", "Enter") + " = 저장. 새 학생에는 [수정] · 입력하면 바로 저장이 없음.",
    "✕ · " + KS("Esc") + " · 바깥을 눌러 닫을 때 적은 것이 있으면 저절로 임시 저장 → \"+ 학생 추가\" 메뉴에서 이어 쓰기. 적은 것이 없으면 그냥 닫힘.",
    "상태 칸은 읽기 전용(\"신규문의 · 자동\"): 등록일·종료일이 생기면 계산. 등록 없는 새 학생은 03 스위치로 등록 보류. 문의 일시는 만든 때로 채우고 고칠 수 있음(신청서로 들어오면 접수 시각이 이김).",
    "저장을 눌렀는데 필수(이름)나 형식 오류가 있으면 첫 오류 칸을 입력 칸으로 열고 아래에 빨강 한 줄. 이미 저장된 학생을 고칠 때는 이 저장 줄 없이 01처럼 칸마다 바로 저장.",
  ]));

// 08 어디서 왔나
const c08 = card("08", "어디서 왔나 · 쓰는 곳", "정리 기록.", "학생 보조창 세션이 앱(학생 화면)에 만든 것을 공용 부품으로 올림(대표 261208). 값은 앱 docs/app/stu.html 그대로.",
  tbl(["부품", "앱 커밋", "이 시트"], [
    ["칸 바로 고치기 · 묶음 제목 주 색 · [수정] 없앰", "d517964", "01 · 02"],
    ["묶음 사이 구분선(A안)", "22ab54e · 7c39ba3", "02"],
    ["등록 보류 스위치 · 문의 일시 · 주소", "a0612d0", "03 · 07"],
    ["문의 경로 고르기 · 직접 입력", "bc625ea", "04"],
    ["형제/자매 학생 찾기 · 관계 칩", "108a160", "05"],
    ["보호자 기타 관계 · [✓ 우선] 버튼", "3fdd07c", "06"],
    ["상태 꼬리표 · 탭", "5fcb157", "02"],
    ["새 학생 [저장]으로만 · 임시 저장 · 상태 자동", "db83e3b", "03 · 07"],
    ["머리 연락처 줄 · 상태 알약 500 · \"우선\" 표 0 6 · 체크 상자 #8A877F", "점검 261208 B23 · E17 · E20 · E22", "02 · 06 · 05"],
  ], [250, 150, 100]) + tbl(["쓰는 곳", "쓰는 칸", "바뀐 점"], [
    ["학생 > 학생 보조창", "정보 탭 전체", "[수정] 폼 → 칸 바로 고치기"],
    ["새 학생 보조창", "정보 칸 + 저장 줄", "입력하면 바로 저장 → [저장]으로만"],
    ["다른 보조창(수업 · 직원 …)", "정보 줄", "같은 규칙으로 맞춰 갈 것"],
  ], [150, 150, 200]) + ul([
    "C-P14(학생 추가 부품)의 08 저장 표시 · 12 조립 견본은 이 규칙에 맞게 고침. C-P10 관계 칸 수정 중은 05로 이어짐.",
  ]));

L.fs.writeFileSync(process.argv[2], page("C-P27 · 보조창 칸 바로 고치기", "C-P27 · 보조창 칸 바로 고치기 — 정보 줄 · 묶음 · 스위치 · 찾기 · 새 학생 저장", "학생 보조창 정보 탭에서 칸을 누르면 그 자리에서 고치는 규칙(앱 stu 화면 기준, 대표 261208). 입력 기본은 C-P04a · C-P14, 팝오버 z 100 · 덮개 200, 토스트는 C-P13. 예시 데이터만 사용.", [c01, c02, c03, c04, c05, c06, c07, c08].join("\n"), process.argv[3] || 4400));
console.log("ok");
