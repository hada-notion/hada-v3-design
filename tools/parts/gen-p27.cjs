// node gen-p27.cjs <out> [height] — C-P27 보조창 칸 바로 수정(학생 보조창 정보 탭 · 새 학생)
// 값 원본: 앱 docs/app/stu.html (커밋 d517964 22ab54e 7c39ba3 a0612d0 bc625ea 108a160 3fdd07c 5fcb157 db83e3b · 5c66d72 1ab3b18 c0af728 a73e817)
const L = require("./parts-lib2.cjs");
const { KS } = require("./kbd.cjs");
const SP = require("./values/values.json").간격;   // 값 이름 → 값(gen-p10과 같은 길)
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, ERRB, OK, OKB, WARN, WARNB, INFO, INFOB, GRAY, ic, card, ul, well, st, note, chip, tag, pop, dot, tbl, btn, page, errLine, toast } = L;

// 체크박스 = 앱 값(16 · 둥글기 4 · 테두리 1.5 #8A877F, 점검 E22)
const cb = (on, part) => `<span style="width:16px;height:16px;box-sizing:border-box;border-radius:4px;flex:none;display:inline-flex;align-items:center;justify-content:center;${on || part ? `background:${A};` : `border:1.5px solid ⟦값:회색-5⟧;background:⟦값:회색-1⟧;`}">${on ? ic("check", 12, "⟦값:회색-1|글자⟧", 3) : part ? ic("minus", 12, "⟦값:회색-1|글자⟧", 3) : ""}</span>`;
const HOVER = "#F4F3F0", SEC = "#DAD8D2", HINT = "#A3A099";
const panel = (inner, w = 440) => `<div style="width:${w}px;box-sizing:border-box;background:⟦값:회색-1⟧;border:1px solid ${LBD};border-radius:12px;padding:12px 18px;display:flex;flex-direction:column">${inner}</div>`;

// 입력 칸(그 자리 수정 — 앱 .nwi: 44px · 8px · 14px, a73e817)
const caretBar = `<span style="display:inline-block;width:1.5px;height:18px;background:${INK};margin-left:1px"></span>`;
const calIc = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><rect x="3" y="5" width="18" height="16" rx="2"></rect><path d="M16 3v4M8 3v4M3 10h18"></path></svg>`;
const inp = (v, o = {}) => `<span style="height:44px;box-sizing:border-box;border:1px solid ${o.err ? ERR : A};${o.err ? "" : `box-shadow:0 0 0 3px ${RING};`}border-radius:8px;padding:0 12px;display:flex;align-items:center;font-size:14px;background:⟦값:회색-1⟧;color:${v ? INK : PH};min-width:0;position:relative">${v || o.ph || ""}${o.caret ? caretBar : ""}${o.age ? `<span style="position:absolute;right:43px;top:0;line-height:42px;font-size:12px;color:${G}">${o.age}</span>` : ""}${o.cal ? `<span style="position:absolute;right:5px;top:5px;width:32px;height:32px;display:flex;align-items:center;justify-content:center;border-radius:6px;color:${G}">${calIc}</span>` : ""}</span>`;
// (?) 도움말 단추(앱 .hlpb: 24px 원 · 아이콘 15px · #9A978F, 올림·펼침 때 주 색 + #EEF2FB) — 설명은 줄 이름 옆에만
const hlpIc = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"></circle><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6"></path><circle cx="12" cy="17" r=".6" fill="currentColor"></circle></svg>`;
const hlp = (o = {}) => `<span style="position:relative;display:inline-flex"><span style="width:24px;height:24px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;color:${o.on ? A : "⟦값:회색-4|글자⟧"};${o.on ? "background:#EEF2FB;" : ""}">${hlpIc}</span></span>`;
// 말풍선(앱 .hlpt: 220px · 모서리 8 · 어두운 바탕 · 12px) — (?) 위 4px, 왼쪽으로 40px 당겨 붙음
const tip = (t, left = 0) => `<div style="width:220px;box-sizing:border-box;margin-left:${left}px;margin-bottom:-6px;position:relative;z-index:30;padding:10px 12px;border-radius:8px;background:⟦값:회색-9⟧;color:⟦값:회색-1⟧;font-size:12px;font-weight:400;line-height:1.55;box-shadow:0 6px 18px rgba(0,0,0,.18)">${t}</div>`;
// 줄: 높이 44 · 라벨 98px + 값. mode = view | hover | edit | err | saved. o.help = true(회색 (?)) | "on"(펼침) · o.age = 만 나이
const irow = (k, v, mode = "view", o = {}) => {
  const edit = mode === "edit" || mode === "err";
  const bg = mode === "hover" ? `background:${HOVER};` : "";
  const val = o.node ? o.node : edit ? inp(v, { err: mode === "err", caret: mode === "edit", ph: o.ph, age: o.age, cal: o.cal }) : `<span style="display:block;min-height:44px;box-sizing:border-box;padding:${SP["간격-10"]}px ${SP["간격-12"]}px;line-height:22px;color:${v ? INK : HINT};word-break:break-all">${v || "비어 있음"}${o.age ? `<span style="margin-left:8px;font-size:12px;color:${G}">${o.age}</span>` : ""}</span>`;
  const err = mode === "err" ? errLine(o.errT || "") : "";
  const savedMark = mode === "saved" ? `<span style="flex:none;display:inline-flex;align-items:center;gap:3px;font-size:12px;color:${OK};min-height:44px">${ic("check", 12, OK, 2.4)}저장됨</span>` : "";
  return `<div style="display:flex;align-items:flex-start;gap:12px;min-height:44px;padding:0 6px;margin:0 -6px;border-radius:6px;font-size:14px;line-height:1.5;${bg}"><span style="width:98px;flex:none;display:flex;align-items:center;gap:4px;min-height:44px;color:${G};font-size:13px;line-height:1.4">${k}${o.help ? hlp(o.help === "on" ? { on: true } : {}) : ""}</span><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px">${val}${err}</div>${savedMark}</div>`;
};
const secT = (t) => `<div style="font-size:13px;font-weight:700;color:${A};padding-bottom:6px">${t}</div>`;
const grp = (t, rows, first) => `<div style="display:flex;flex-direction:column;${first ? "" : `border-top:1px solid ${SEC};padding-top:16px;margin-top:18px;`}">${secT(t)}${rows.join("")}</div>`;
// 드롭다운(앱 nwDd: 닫힌 단추 44px · 8px, 목록은 단추 오른쪽 아래 · 폭 280 이하 · 줄 36px)
const caret = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="${G}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="m6 9 6 6 6-6"></path></svg>`;
const opt = (t, o = {}) => `<div style="height:36px;box-sizing:border-box;flex:none;border-radius:6px;display:flex;align-items:center;gap:${o.cb !== undefined ? 8 : 12}px;padding:0 10px;font-size:14px;${o.on ? `background:#F1F4FB;color:${A};font-weight:700;` : o.hv ? `background:#F1F4FB;color:${INK};` : `color:${INK};`}">${o.cb !== undefined ? cb(o.cb) : ""}<span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t}</span>${o.sub ? `<span style="flex:none;font-size:12px;font-weight:400;color:${G}">${o.sub}</span>` : ""}</div>`;
const ddBtn = (v, o = {}) => `<span style="width:100%;height:44px;box-sizing:border-box;padding:0 10px 0 12px;border:1px solid ${o.open ? A : BD};${o.open ? `box-shadow:0 0 0 3px ${RING};` : ""}border-radius:8px;background:⟦값:회색-1⟧;display:flex;align-items:center;gap:8px;font-size:14px;color:${v ? INK : "⟦값:회색-4|글자⟧"}"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${v || o.empty || ""}</span>${v && o.lv ? `<span style="flex:none;font-size:12px;color:${G}">${o.lv}</span>` : ""}${caret}</span>`;
const ddPop = (inner, w = 280) => `<div style="width:${w}px;max-width:100%;box-sizing:border-box;margin:4px 0 0 auto;padding:8px;background:⟦값:회색-1⟧;border-radius:12px;box-shadow:0 8px 28px rgba(31,30,27,.16),0 0 0 1px ${LBD};display:flex;flex-direction:column;gap:4px;position:relative;z-index:100">${inner}</div>`;
const ddSearch = (ph, q) => `<div style="position:relative;margin-bottom:4px"><span style="position:absolute;left:10px;top:10px;display:flex">${ic("search", 16, G, 2)}</span><span style="width:100%;height:36px;box-sizing:border-box;padding:0 10px 0 34px;border:1px solid ${A};box-shadow:0 0 0 3px ${RING};border-radius:6px;font-size:14px;display:flex;align-items:center;color:${q ? INK : PH}">${q || ph}${q ? caretBar : ""}</span></div>`;
const ddHint = (t) => `<span style="padding:2px 10px 4px;font-size:12px;color:${G}">${t}</span>`;
const ddNew = (q) => `<div style="border-top:1px solid ${LN};padding-top:4px"><div style="width:100%;height:36px;box-sizing:border-box;border-radius:6px;background:#F1F4FB;color:${A};font-size:14px;font-weight:500;padding:0 10px;display:flex;align-items:center;gap:8px">${ic("plus", 14, A, 2)}'${q}' 새로 추가</div></div>`;
const ddRow = (k, btn, pop, o = {}) => irow(k, "", "view", Object.assign({ node: btn + (pop || "") }, o));
const undoToast = (t) => toast(t, "되돌리기");

// 01 칸 바로 수정 상태
const c01 = card("01", "칸 바로 수정 — 여섯 가지 모양", "학생 보조창 정보 탭의 줄 · 새 학생 칸 · 다른 보조창의 정보 줄.", "보기 줄과 입력 줄이 같은 자리·같은 높이(44px)라 눌러도 화면이 안 움직임. 따로 [수정] 단추 없음 — 칸을 누르면 그 자리에서 고침. 고르는 칸은 모두 드롭다운.",
  well([
    st("보기", panel(irow("학교", "새봄중학교", "view") + irow("생년월일", "", "view")), 440),
    st("마우스 올림 — 회색 " + HOVER, panel(irow("학교", "새봄중학교", "hover")), 440),
    st("고치는 중 — 글자 칸(주소 · 연락처)", panel(irow("주소", "새봄시 가온", "edit")), 440),
    st("오류 — 칸 아래 한 줄", panel(irow("생년월일", "2012.13.40", "err", { cal: true, errT: "없는 날짜입니다. 월은 1~12로 적어 주세요." })), 440),
    st("저장됨 + 되돌리기 토스트", panel(irow("학교", "새봄고등학교", "saved")) + `<div style="margin-top:8px">${undoToast("학교를 바꿨습니다")}</div>`, 440),
    st("성별 — 칩이 아니라 드롭다운(닫힘)", panel(ddRow("성별", ddBtn("여학생", { empty: "성별 고르기" }))), 440),
  ].join("")) + ul([
    "고르기·" + KS("Enter") + "·바깥 누르기로 저장 → 토스트 \"되돌리기\"(C-P13). " + KS("Esc") + " = 취소(값 그대로). 이름(보조창 제목)도 눌러서 고침.",
    "학교·학년·성별·문의 경로·우선 연락·기타 관계는 누르면 드롭다운(04) — 칩 줄을 펼치지 않음. 생년월일·문의 일시·희망 시작일은 글자 입력 + 칸 오른쪽 달력 단추(09), 연락처·주소는 글자 입력(C-P14 05·06 규칙).",
    "줄 틀: 높이 44, 라벨 98px(13px 회색, 줄 이름 옆에 (?) 도움말 08), 값 14px. 마우스 올림 바탕 " + HOVER + ", 모서리 6px. 입력 칸 44px · 모서리 8px · 테두리 파랑 + 고리.",
    "오류는 칸을 떠날 때(또는 저장할 때) 칸 아래에 빨강 한 줄. 오류가 있는 채로 다른 줄을 누르면 그 칸에 머묾.",
    "표 칸과 이어짐: 표에서 같은 칸을 고르거나 고치면 이 줄이 켜지고(바탕 #EEF2FB + 안쪽 2px 주 색) 치는 글자가 그대로 보임, 이 줄을 고치면 표의 같은 칸이 골라짐(C-P26 08). 입력칸 꼴은 표 칸 입력창(C-P26 07)과 같은 부품.",
    "근거 커밋: 5c66d72(성별 드롭다운) · a73e817(44px 줄 · 입력 칸 44px/8px, 표 화면 22개) · ace2cc7(표 칸 잇기).",
  ]));

// 02 묶음 머리
const headBlock = `<div style="display:flex;flex-direction:column;gap:8px;padding-bottom:12px"><div style="display:flex;align-items:center;gap:8px"><span style="font-size:20px;font-weight:700;line-height:1.4">김서연</span><span style="display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 8px;border-radius:12px;background:${OKB};font-size:12px;font-weight:500;color:${OK}"><span style="width:7px;height:7px;border-radius:50%;background:${OK}"></span>재원</span></div><div style="font-size:13px;color:${G}">새봄중학교 · 중2</div><div style="font-size:13px;color:${G}">연락처 010-0000-0001 (예시)</div><div style="display:flex;border-bottom:1px solid ${LBD};margin:2px -18px 0;padding:0 12px">${["정보", "기록", "등록", "알림톡"].map((t, i) => `<span style="height:36px;box-sizing:border-box;display:flex;align-items:center;padding:0 9px;font-size:13px;white-space:nowrap;${i ? `color:${G};` : `color:${A};font-weight:700;border-bottom:2px solid ${A};`}margin-bottom:-1px">${t}</span>`).join("")}</div></div>`;
const c02 = card("02", "묶음 머리 · 이름 옆 상태 꼬리표 · 탭", "학생 보조창 머리와 정보 탭 · 새 학생 · 고치는 화면.", "정보 탭은 세 묶음(기본 · 연락처 · 문의). 묶음 제목은 주 색 13px·700, 묶음 사이에만 선 " + SEC + " + 위 16px. 줄마다 선 없음.",
  well([
    st("머리 + 탭", panel(headBlock + grp("기본", [irow("학교", "새봄중학교"), irow("학년", "중2"), irow("성별", "여학생"), irow("생년월일", "2012.03.14", "view", { age: "만 14세" }), irow("주소", "새봄시 가온로 12", "view", { help: true }), irow("형제/자매", "윤민준", "view", { help: true })], true) + grp("연락처", [irow("학생", "010-0000-0001"), irow("어머니", "010-0000-0002"), irow("아버지", ""), irow("기타", ""), irow("우선 연락", "어머니", "view", { help: true })]) + grp("문의", [irow("문의 일시", "2026.11.20 14:30"), irow("문의 경로", "지인 소개"), irow("희망 시작일", "2026.12.01")])), 440),
  ].join("")) + ul([
    "상태는 이름 옆 꼬리표(24px 알약, C-P03a 상태 색)로 옮김 — 정보 탭에 \"상태\" 줄 없음. 꼬리표에 마우스를 올리면 \"등록의 수강 시작일·수강 종료일로 저절로 정해집니다\".",
    "머리 아래 연락처 한 줄: \"연락처 010-0000-0001 (예시)\" 13px 회색(앱 stu 머리, 점검 261208 B23). 탭: 정보 · 기록 · 등록 · 알림톡(기록 = 상담 · 메모 피드, 대표 261208 결정). 열면 정보부터. 새 학생은 정보만.",
    "기본 묶음 = 학교 · 학년 · 성별 · 생년월일(옆에 만 나이, 10) · 주소 · 형제/자매. 연락처 묶음 = 학생 · 어머니 · 아버지 · 기타 · 우선 연락(드롭다운, 06). 문의 묶음 = 문의 일시 · 문의 경로 · 희망 시작일(+ 등록 없는 학생만 등록 보류, 03). 설명이 필요한 줄 이름 옆에만 (?)(08).",
    "묶음 사이 간격 18px + 선 + 16px. 선이 묶음 안 줄 사이에는 없어서 \"묶음\"이 한눈에 보임(대표 A안). 묶음 제목이 주 색이라 테마 색(accent)을 바꾸면 같이 바뀜.",
    "근거 커밋: c0af728(닫힌 생년월일 줄 만 나이) · 1ab3b18(주소·형제/자매 (?)) · 5c66d72(우선 연락 줄 · 설명 글 → (?)) · a73e817(44px 줄).",
  ]));

// 03 스위치 줄
const sw = (on) => `<span style="display:inline-flex;align-items:center;min-height:44px"><span aria-hidden="true" style="position:relative;flex:none;width:32px;height:18px;border-radius:⟦값:모서리-둥근⟧px;background:${on ? WARN : BD}"><span style="position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:⟦값:회색-1⟧;box-shadow:0 1px 2px rgba(0,0,0,.2);transform:translateX(${on ? 14 : 0}px)"></span></span></span>`;
const HLP = { hold: "등록이 없는 학생만 씁니다. 켜면 신규문의에서 빠져 등록 보류로 가고, 끄면 신규문의로 돌아옵니다.", pr: "알림톡·연락을 이 보호자 번호로 먼저 보냅니다. 번호를 적은 보호자만 고를 수 있습니다.", addr: "등·하원 차량이나 우편 안내에 씁니다. 동·호수까지 적지 않아도 됩니다.", sib: "이 학원에 다니는 형제·자매를 이어 둡니다. 이름이나 학교로 찾아 넣고, 이어 둔 학생은 서로의 정보에 함께 보입니다." };
const holdRow = (on, o = {}) => irow("등록 보류", "", o.mode || "view", { help: o.open ? "on" : true, node: sw(on) });
const c03 = card("03", "켬/끔 스위치 줄", "정보 탭 문의 묶음의 \"등록 보류\" 줄(등록 없는 학생만) · 새 학생.", "등록이 없는 학생만 손으로 켜고 끔. 켜면 상태 \"등록 보류\"(주황), 끄면 \"신규문의\". 등록이 있으면 줄 자체가 없음. 설명은 줄에 글로 두지 않고 줄 이름 옆 (?) 도움말(08)에만.",
  well([
    st("끔 — 신규문의", panel(holdRow(false)), 440),
    st("켬 — 등록 보류", panel(holdRow(true)), 440),
    st("(?)를 눌러 안내 열림", panel(tip(HLP.hold, 18) + holdRow(false, { open: true, mode: "hover" })), 440),
    st("등록이 있는 학생 — 줄 없음", panel(irow("문의 일시", "2026.11.20 14:30") + irow("문의 경로", "지인 소개") + irow("희망 시작일", "2026.12.01")), 440),
  ].join("")) + ul([
    "스위치 32 × 18px, 켠 색 주황 " + WARN + "(저장 전이 아니라 \"보류 중\"이라는 뜻), 끈 색 " + BD + ". 스위치만 눌러 바꿈 → 바로 저장 + 되돌리기 토스트. 스위치 옆에 설명 글 없음(예전의 \"켜면 신규문의에서 빼 둡니다\" 두 줄은 (?)로 옮김).",
    "줄 이름 \"등록 보류\" 옆 (?) 안내: \"등록이 없는 학생만 씁니다. 켜면 신규문의에서 빠져 등록 보류로 가고, 끄면 신규문의로 돌아옵니다.\"",
    "등록이 생기면(수강 시작일·수강 종료일) 줄이 사라지고 상태는 자동 계산: 수강 중 = 재원 · 예정 = 수강 예정 · 모두 종료 = 퇴원 · 수강 시작일 없음 = 등록 보류 · 등록 없음 = 신규문의.",
    "근거 커밋: 5c66d72(등록 보류 설명 글 → (?) 도움말).",
  ]));

// 04 드롭다운 — 고르는 칸은 모두 이 모양
const c04 = card("04", "고르는 칸은 모두 드롭다운", "학교 · 학년 · 성별 · 문의 경로 · 우선 연락 · 기타 관계(학생과의 관계).", "칩 줄을 펼치지 않음. 칸을 누르면 단추 오른쪽 아래로 목록이 열림. 항목이 많은 칸(학교 · 문의 경로 · 관계)은 맨 위 찾기 칸, 목록에 없으면 적은 글이 \"새로 추가\"로 맨 아래에 뜸.",
  well([
    st("닫힘 — 비어 있음 / 값 있음", panel(ddRow("학교", ddBtn("", { empty: "학교 고르기" })) + ddRow("학교", ddBtn("서현중", { lv: "중학교" }))), 440),
    st("열림 — 학교(찾기 칸 + 같은 학교급 안내)", panel(ddRow("학교", ddBtn("서현중", { lv: "중학교", open: true }), ddPop(ddSearch("학교 이름") + ddHint("중2 · 중학교만 보기") + opt("서현중", { on: true, sub: "중학교" }) + opt("가람중", { hv: true, sub: "중학교" }) + opt("한솔중", { sub: "중학교" }) + opt("매봉중", { sub: "중학교" })))), 440),
    st("찾아도 없을 때 — 새로 추가(Enter)", panel(ddRow("학교", ddBtn("서현중", { lv: "중학교", open: true }), ddPop(ddSearch("학교 이름", "해든중") + ddNew("해든중")))), 440),
    st("찾기 칸 없는 목록 — 성별 · 학년", panel(ddRow("성별", ddBtn("여학생", { open: true }), ddPop(opt("여학생", { on: true }) + opt("남학생", { hv: true }), 200))), 440),
    st("문의 경로 — 찾기 · 직접 입력", panel(ddRow("문의 경로", ddBtn("지인 소개", { open: true }), ddPop(ddSearch("경로 찾기·직접 입력") + opt("전화") + opt("방문") + opt("신청서") + opt("지인소개", { on: true }) + opt("블로그")))), 440),
  ].join("")) + ul([
    "닫힌 단추 44px · 모서리 8px · 테두리 " + BD + ", 값 14px + 오른쪽에 회색 12px 보조(학교급) + ˅. 비어 있으면 안내 글(회색 ⟦값:회색-4⟧) \"학교 고르기\". 열면 테두리 파랑 + 고리.",
    "목록 팝오버: 단추 오른쪽에 맞춰 아래로 4px, 폭 단추만큼~280, z 100, 줄 36px, 찾기 칸 36px(맨 위, 열면 바로 글자 칠 수 있음), 목록은 240px까지 보이고 넘치면 스크롤. 고른 줄 연한 파랑 " + "#F1F4FB" + " + 파랑 700, 체크 표시 없음. 학교는 학년을 고르면 \"중2 · 중학교만 보기\" 안내, 학년은 학교급이 정해지면 \"중학교 학년만\".",
    "방향키로 줄 옮기고 " + KS("Enter") + " = 고름, " + KS("Esc") + " = 닫고 취소, " + KS("Tab") + " = 닫음. 고르면 바로 저장 — 바깥 누르기·다음 줄 누르기도 닫힘. 같은 이름이 이미 있으면 새로 만들지 않고 그것을 고름(C-P14 04와 같은 규칙).",
    "성별·학년은 찾기 칸 없음. 우선 연락은 번호를 적은 보호자만 목록에 뜨고, 아무도 없으면 단추 안내가 \"보호자 번호를 먼저 적어 주세요\"(06).",
    "근거 커밋: 5c66d72(성별·우선 연락을 드롭다운으로 — 칩 줄 폐지) · a73e817(표 화면 22개 고르기 칸 드롭다운 · 찾기·직접 입력).",
  ]));

// 05 학생 찾기 창 + 관계 칩
const relChip = (t, lv) => `<span style="display:inline-flex;align-items:center;gap:4px;height:28px;box-sizing:border-box;padding:0 2px 0 8px;border-radius:6px;border:1px solid ${LBD};background:⟦값:회색-1⟧;font-size:13px;color:${INK};white-space:nowrap"><span aria-hidden="true" style="width:8px;height:8px;border-radius:⟦값:모서리-둥근⟧px;background:${INFO}"></span>${t}<span style="font-size:12px;color:${G}">${lv}</span><span style="width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;color:${G}">${ic("x", 12, G, 2)}</span></span>`;
const addChip = `<span style="display:inline-flex;align-items:center;gap:4px;height:28px;box-sizing:border-box;padding:0 8px;border-radius:6px;border:1px dashed ${BD};font-size:13px;color:${G};white-space:nowrap">${ic("plus", 12, G, 2)}학생 찾아 넣기</span>`;
const relBox = (chips) => `<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;min-height:44px;box-sizing:border-box;padding:7px 8px;border:1px solid ${BD};border-radius:8px;background:⟦값:회색-1⟧">${chips}${addChip}</div>`;
const finder = `<div style="width:300px;box-sizing:border-box;padding:8px;background:⟦값:회색-1⟧;border-radius:12px;box-shadow:0 8px 28px rgba(31,30,27,.16),0 0 0 1px ${LBD};display:flex;flex-direction:column;gap:4px;position:relative;z-index:100"><div style="height:36px;box-sizing:border-box;border:1px solid ${A};box-shadow:0 0 0 3px ${RING};border-radius:6px;padding:0 10px;display:flex;align-items:center;gap:8px;font-size:14px;margin-bottom:4px">${ic("search", 16, G, 2)}<span style="color:${PH}">이름·학교로 찾기</span></div>${opt("윤민준", { cb: true, sub: "새봄중 · 중2", hv: true })}${opt("고하준", { cb: false, sub: "가온중 · 중1" })}${opt("김서진", { cb: true, sub: "새봄초 · 초5" })}${opt("박도윤", { cb: false, sub: "달빛중 · 중3" })}<div style="display:flex;align-items:center;justify-content:space-between;border-top:1px solid ${LN};padding:6px 2px 0 10px"><span style="font-size:12px;color:${G}">2명 고름</span>${btn("완료", "pri", { h: 30, px: 12 })}</div></div>`;
const c05 = card("05", "학생 찾기 창 + 관계 칩", "형제/자매(학생 사이 관계 칸) · 앞으로 \"같이 오는 학생\"류.", "관계 칸은 칩 줄 + 맨 끝 점선 [+ 학생 찾아 넣기]. 누르면 찾기 창이 열리고 체크로 여러 명을 한 번에 고름 → [완료].",
  well([
    st("칸 — 칩과 추가 버튼", panel(irow("형제/자매", "", "view", { help: true, node: relBox(relChip("윤민준", "중2") + relChip("김서진", "초5")) })), 440),
    st("찾기 창 열림 — 체크로 여러 명", `<div style="width:300px">${finder}</div>`, 300),
    st("짝으로 양쪽 반영", `<div style="display:flex;flex-direction:column;gap:6px;width:440px">${panel(irow("형제/자매", "", "view", { help: true, node: relBox(relChip("윤민준", "중2")) }) + `<span style="font-size:12px;color:${G};padding-top:2px">김서연 쪽 · 윤민준을 넣음</span>`)}${panel(irow("형제/자매", "", "view", { help: true, node: relBox(relChip("김서연", "중2")) }) + `<span style="font-size:12px;color:${G};padding-top:2px">윤민준 쪽 · 저절로 김서연이 들어감</span>`)}</div>`, 440),
  ].join("")) + ul([
    "칩 28px · 모서리 6px · 앞에 파랑 네모 8px(학생 표시), 이름 + 학년(12px 회색) + × 버튼(22px). 빼기는 ×, 넣기는 [+ 학생 찾아 넣기](점선). 이름 칩 자체에는 누를 거리가 없음.",
    "찾기 창은 팝오버(z 100, 폭 300). 줄 36px, 체크 16px, 오른쪽 학교 · 학년 회색. 이미 넣은 학생은 체크가 켜진 채 보임. 맨 아래 \"n명 고름\" + [완료](" + KS("Esc") + " = 닫기만, 고른 것 유지).",
    "짝으로 이어짐: 한쪽에서 넣거나 빼면 상대 학생에도 그대로 반영(C-P10 관계 칸 수정 중과 같은 꼴). 자기 자신은 목록에 안 나옴.",
  ]));

// 06 보호자 번호 줄 · 우선 연락 드롭다운 · 기타 관계
const c06 = card("06", "보호자 번호 줄 · 우선 연락 드롭다운 · 기타 관계", "새 학생 · 정보 탭 연락처 묶음.", "어머니 · 아버지 · 기타 줄마다 번호 칸이 따로(글자 입력). 우선 연락은 칩 버튼이 아니라 \"우선 연락\" 줄의 드롭다운 — 번호를 적은 보호자만 고름. 기타 줄에는 관계 드롭다운이 번호 칸 위에 붙음.",
  well([
    st("정보 탭 보기 줄", panel(irow("학생", "010-0000-0001") + irow("어머니", "010-0000-0002") + irow("아버지", "") + irow("기타", "") + irow("우선 연락", "어머니", "view", { help: true })), 440),
    st("우선 연락 — 번호 적은 보호자만", panel(irow("우선 연락", "", "view", { help: true, node: ddBtn("어머니", { open: true }) + ddPop(opt("어머니", { on: true }) + opt("할머니", { hv: true }), 200) })), 440),
    st("번호가 아직 없을 때 — 안내가 단추 글", panel(irow("우선 연락", "", "view", { help: true, node: ddBtn("", { empty: "보호자 번호를 먼저 적어 주세요" }) })), 440),
    st("기타 — 관계 고르기(찾기 · 직접 입력) + 번호", panel(irow("기타", "", "view", { node: ddBtn("", { empty: "관계 고르기 (예: 할머니)", open: true }) + ddPop(ddSearch("관계 찾기·직접 입력") + opt("할머니", { hv: true }) + opt("할아버지") + opt("이모") + opt("고모") + opt("삼촌"), 240) + `<div style="margin-top:6px">${inp("", { ph: "예: 010-0000-0000" })}</div>`})), 440),
  ].join("")) + ul([
    "고른 관계(예: 할머니)가 그 줄 이름이 되고, 우선 연락 목록에도 그 이름으로 뜸. 목록에 없는 관계는 찾기 칸에 적고 " + KS("Enter") + " → \"새로 추가\"(04와 같은 규칙).",
    "처음 적은 번호가 우선이 됨. 우선 연락 줄 이름 옆 (?): \"알림톡·연락을 이 보호자 번호로 먼저 보냅니다. 번호를 적은 보호자만 고를 수 있습니다.\"(08)",
    "번호 칸은 줄마다 따로(C-P14 05 연락처 규칙). 예전의 보호자 칩 · [✓ 우선] 버튼은 없어짐.",
    "근거 커밋: 5c66d72(우선 연락 드롭다운 · 설명 글 → (?)) · 1ab3b18(줄 이름 옆 (?)).",
  ]));

// 07 새 학생 저장 줄
const nfoot = (o = {}) => `<div style="width:${o.w || 440}px;box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:12px 18px;border-top:1px solid ${LN};background:⟦값:회색-1⟧"><span style="flex:1;font-size:12px;color:${o.warn ? WARN : G}">${o.t || ""}</span><span style="height:36px;padding:0 12px;display:inline-flex;align-items:center;font-size:14px;font-weight:500;color:${GRAY}">취소</span>${o.noTemp ? "" : `<span style="height:36px;box-sizing:border-box;padding:0 14px;display:inline-flex;align-items:center;border:1px solid ${BD};border-radius:8px;background:⟦값:회색-1⟧;font-size:14px;font-weight:500">임시 저장</span>`}<span style="height:36px;padding:0 18px;display:inline-flex;align-items:center;border-radius:8px;background:${A};color:⟦값:회색-1⟧;font-size:14px;font-weight:700">저장</span></div>`;
const newTop = (nm) => `<div style="padding:12px 18px 0"><div style="height:32px;box-sizing:border-box;border-bottom:${nm ? `1px solid ${LBD}` : `2px solid ${A}`};font-size:20px;font-weight:700;line-height:28px;color:${nm ? INK : PH}">${nm || "새 학생"}</div><div style="font-size:13px;color:${G};padding-top:2px">학생 · 새 학생 · 저장 전</div></div>`;
const newBox = (inner, foot) => `<div style="width:440px;box-sizing:border-box;background:⟦값:회색-1⟧;border:1px solid ${LBD};border-radius:12px;overflow:hidden">${inner}${foot}</div>`;
const c07 = card("07", "새 학생 저장 줄 — 취소 · 임시 저장 · 저장", "학생 > 학생 > \"+ 학생 추가\" 보조창(C-P14를 이 규칙으로 바꿈).", "새 학생은 [저장]을 눌러야만 표에 들어감. 입력하는 동안은 표 · 탭 개수에 안 들어가고(\"저장 전\"), 칸 모양은 02와 같음.",
  well([
    st("막 열림", newBox(newTop("") + `<div style="padding:12px 18px">${grp("기본", [irow("학교", ""), irow("학년", ""), irow("성별", ""), irow("상태", "", "view", { node: `<span style="display:inline-flex;align-items:center;gap:5px;color:${INK}"><span style="width:7px;height:7px;border-radius:50%;background:${INFO}"></span>신규문의</span><span style="font-size:12px;color:${G}">· 자동</span>` })], true)}</div>`, nfoot({ t: "이름을 적으면 저장됩니다", noTemp: false })), 440),
    st("저장할 때 — 오류 칸을 열어 줌", newBox(newTop("김하늘") + `<div style="padding:12px 18px">${grp("기본", [irow("학교", "새봄중학교"), irow("생년월일", "2012.13.40", "err", { errT: "없는 날짜입니다. 월은 1~12로 적어 주세요." })], true)}${grp("문의", [irow("문의 일시", "2026.12.08 09:40", "view", { node: `<span style="color:${INK}">2026.12.08 09:40</span><span style="font-size:12px;color:${G}">만든 때로 자동 · 고칠 수 있음</span>` })])}</div>`, nfoot({ t: "고칠 곳이 있습니다", warn: true })), 440),
    st("닫으면 — 임시 저장 토스트", `<div style="width:440px;display:flex;flex-direction:column;gap:8px">${toast("임시 저장했습니다 · + 학생 추가에서 이어 씁니다", "열기")}</div>`, 440),
  ].join("")) + ul([
    "[취소] 글자 단추(" + GRAY + ") · [임시 저장] 흰 바탕 테두리 · [저장] 파랑 채움 700, 모두 36px · 모서리 8px. " + KS("Ctrl", "Enter") + " = 저장. 새 학생에는 [수정] · 입력하면 바로 저장이 없음.",
    "✕ · " + KS("Esc") + " · 바깥을 눌러 닫을 때 적은 것이 있으면 저절로 임시 저장 → \"+ 학생 추가\" 메뉴에서 이어 작성. 적은 것이 없으면 그냥 닫힘.",
    "상태 칸은 읽기 전용(\"신규문의 · 자동\"): 수강 시작일·수강 종료일이 생기면 계산. 등록 없는 새 학생은 03 스위치로 등록 보류. 문의 일시는 만든 때로 채우고 고칠 수 있음(신청서로 들어오면 접수 시각이 이김).",
    "저장을 눌렀는데 필수(이름)나 형식 오류가 있으면 첫 오류 칸을 입력 칸으로 열고 아래에 빨강 한 줄. 이미 저장된 학생을 고칠 때는 이 저장 줄 없이 01처럼 칸마다 바로 저장.",
  ]));

// 08 (?) 도움말
const c08 = card("08", "(?) 도움말 — 설명은 줄 이름 옆에만", "정보 줄 중 설명이 필요한 줄: 등록 보류 · 우선 연락 · 주소 · 형제/자매(앞으로 다른 보조창의 설명 줄도).", "줄 안에 설명 글을 따로 두지 않음. 줄 이름 바로 옆 (?)에 마우스를 올리거나 누르면 어두운 말풍선이 뜸. 누르면 열고 다시 누르면 닫음 · 바깥 누르기 · " + KS("Esc") + " = 닫음.",
  well([
    st("닫힘 — 회색 (?)", panel(irow("주소", "새봄시 가온로 12", "view", { help: true })), 440),
    st("올림 · 펼침 — 주 색 (?) + 말풍선(주소)", panel(tip(HLP.addr, -10) + irow("주소", "새봄시 가온로 12", "hover", { help: "on" })), 440),
    st("형제/자매", panel(tip(HLP.sib, 17) + irow("형제/자매", "", "hover", { help: "on" })), 440),
    st("우선 연락", panel(tip(HLP.pr, 17) + irow("우선 연락", "어머니", "hover", { help: "on" })), 440),
    st("등록 보류", panel(tip(HLP.hold, 17) + irow("등록 보류", "", "hover", { help: "on", node: sw(false) })), 440),
  ].join("")) + ul([
    "(?) 단추: 24px 원 · 안의 아이콘 15px · 회색 ⟦값:회색-4⟧. 마우스 올림·펼침 때 주 색 + 바탕 #EEF2FB. 줄 이름과 4px 간격, 접근 이름 \"<줄 이름> 도움말\".",
    "말풍선: 폭 220px · 모서리 8 · 바탕 ⟦값:회색-9⟧ · 흰 글 12px/1.55 · 안쪽 10 × 12 · 그림자 0 6px 18px, (?) 위 4px에 왼쪽으로 40px 당겨 붙음(z 30). 마우스를 올려도, 키보드로 단추에 가도 보임.",
    "글은 한두 문장으로 \"무엇에 쓰는가\"만. 줄을 누르면 수정이 열리는 것과 별개(단추를 누르는 것은 줄 수정을 열지 않음).",
    "근거 커밋: 5c66d72(등록 보류 · 우선 연락 (?) 도움말) · 1ab3b18(주소 · 형제/자매에도 (?)).",
  ]));

// 09 날짜 달력
const calBox = (y, m, sel, last, yr) => {
  const first = new Date(y, m - 1, 1).getDay(), n = new Date(y, m, 0).getDate(), rows = Math.ceil((first + n) / 7);
  const day = (t) => { const on = t === sel, off = t > last; return `<span style="width:30px;height:30px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:${on ? 700 : 400};background:${on ? A : "transparent"};color:${on ? "⟦값:회색-1|글자⟧" : off ? "#B7B4AD" : INK}">${t}</span>`; };
  const cells = []; for (let i = 0; i < first; i++) cells.push(`<span style="width:30px;height:30px"></span>`); for (let t = 1; t <= n; t++) cells.push(day(t));
  const arrow = (c) => `<span style="width:32px;height:32px;display:flex;align-items:center;justify-content:center;font-size:16px;color:⟦값:회색-8⟧">${c}</span>`;
  const head = `<div style="display:flex;align-items:center;gap:4px"><span style="flex:1;height:32px;display:flex;align-items:center;padding:0 6px;font-size:14px;font-weight:700;color:${INK}">${y}년 ${m}월&nbsp;<span style="color:${G};font-weight:400">▾</span></span>${arrow("‹")}${arrow("›")}</div>`;
  const wk = `<div style="display:grid;grid-template-columns:repeat(7,30px);justify-content:space-between;row-gap:2px;font-size:12px;color:${G};text-align:center">${["일", "월", "화", "수", "목", "금", "토"].map((x) => `<span>${x}</span>`).join("")}</div>`;
  const years = []; for (let t = 2026; t >= 2007; t--) years.push(`<span style="height:32px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:${t === y ? 700 : 400};background:${t === y ? SEL : "transparent"};color:${t === y ? A : INK}">${t}</span>`);
  const body = yr ? `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;max-height:200px;overflow:hidden">${years.join("")}</div>` : `${wk}<div style="display:grid;grid-template-columns:repeat(7,30px);justify-content:space-between;row-gap:2px">${cells.join("")}</div>`;
  const h = 24 + 32 + 8 + (yr ? 200 : 18 + 8 + rows * 30 + (rows - 1) * 2);
  return { h, html: `<div style="position:absolute;right:0;top:48px;z-index:100;width:260px;box-sizing:border-box;padding:12px;background:⟦값:회색-1⟧;border-radius:12px;box-shadow:0 8px 28px rgba(31,30,27,0.16),0 0 0 1px ${LBD};display:flex;flex-direction:column;gap:8px">${head}${body}</div>` };
};
const calRow = (k, v, c, o = {}) => irow(k, "", "view", { node: `<div style="position:relative;height:${48 + c.h + 8}px">${inp(v, { age: o.age, cal: true })}${c.html}</div>` });
const cal1 = calBox(2012, 3, 14, 99), cal2 = calBox(2012, 3, 14, 99, true), cal3 = calBox(2026, 12, 8, 8), cal4 = calBox(2027, 1, 5, 99);
const c09 = card("09", "날짜 칸 달력 — 칸 오른쪽 아래", "정보 탭 · 새 학생의 생년월일 · 문의 일시 · 희망 시작일.", "칸을 누르면(포커스) 달력이 바로 칸의 오른쪽 아래(칸 아래 4px, 오른쪽 맞춤)에 펼쳐짐 — 달력 단추(32px)는 열고 닫기용. 입력칸·달력을 눌러도 안 닫히고, 그 밖 · " + KS("Enter") + " · " + KS("Esc") + "로 닫힘. 아래 공간이 모자라면 칸 위로 열림. 날짜를 고르면 칸에 적히고 닫힘. 글자로 적어도 됨(6자리 넘게 치면 달력이 그 연·월로 감, C-P14 05).",
  well([
    st("생년월일 — 열림(오늘 뒤 날짜는 연한 회색)", panel(calRow("생년월일", "2012.03.14", cal1, { age: "만 14세" })), 440),
    st("연도 고르기 — 머리 \"2012년 3월 ▾\"를 누르면", panel(calRow("생년월일", "2012.03.14", cal2, { age: "만 14세" })), 440),
    st("문의 일시 — 오늘까지 · 시각은 그대로", panel(calRow("문의 일시", "2026.12.08 14:30", cal3)), 440),
    st("희망 시작일 — 앞날도 고름", panel(calRow("희망 시작일", "2027.01.05", cal4)), 440),
  ].join("")) + ul([
    "달력 폭 260 · 안쪽 12 · 모서리 12 · 그림자 0 8px 28px .16 + 1px #E3E1DC 테두리 · z 100. 머리(연도·월 + ‹ ›, 32px) · 요일 줄(12px 회색) · 날짜 30 × 30(13px, 모서리 6), 고른 날 주 색 바탕 + 흰 글 700. 연도 목록은 4열 · 32px · 200px까지.",
    "생년월일은 오늘 뒤 날짜를 못 고름(연한 회색 #B7B4AD, 연도 목록은 올해부터 25년 전까지). 문의 일시도 오늘까지, 고르면 적혀 있던 시각(14:30)을 그대로 둠. 희망 시작일은 앞날도 고름(연도 목록은 앞으로 2년까지).",
    "열면 달력과 입력 칸이 함께 화면에 보이도록 보조창이 스스로 조금 내려감. 바깥을 누르거나 " + KS("Esc") + "로 닫음. 줄 틀은 01, 달력 단추 아이콘 18px 회색.",
    "근거 커밋: 1ab3b18(문의 일시 · 희망 시작일에 달력, 보조창 오른쪽에 맞춰 열면 보이게 내림) · c0af728(달력을 열 때 입력 칸도 같이 보임).",
  ]));

// 10 만 나이
const c10 = card("10", "생년월일 줄의 만 나이", "정보 탭 · 새 학생의 생년월일 줄(다른 날짜 줄에는 없음).", "날짜를 맞게 적으면 닫힌 줄에도 값 옆에 회색 \"만 14세\"가 붙고, 고치는 중에는 칸 안 달력 단추 왼쪽에 뜸. 비어 있거나 오류면 안 보임.",
  well([
    st("닫힌 줄 — 값 옆에 붙음", panel(irow("생년월일", "2012.03.14", "view", { age: "만 14세" })), 440),
    st("고치는 중 — 칸 안 오른쪽, 달력 단추 왼쪽", panel(irow("생년월일", "2012.03.14", "edit", { age: "만 14세", cal: true })), 440),
    st("오류 · 비어 있음 — 나이 없음", panel(irow("생년월일", "2012.13.40", "err", { cal: true, errT: "없는 날짜입니다. 월은 1~12로 적어 주세요." }) + irow("생년월일", "")), 440),
  ].join("")) + ul([
    "닫힌 줄: 값 뒤 8px 띄워 12px 회색 " + G + ". 고치는 중: 칸 안 오른쪽 끝에서 44px(달력 단추 32px 왼쪽), 12px 회색, 클릭은 칸으로 통과.",
    "나이는 오늘 날짜 기준 만 나이(생일 지나야 한 살 더).",
    "근거 커밋: c0af728(닫힌 생년월일 줄에도 만 나이).",
  ]));

// 11 어디서 왔나
const c11 = card("11", "어디서 왔나 · 쓰는 곳", "정리 기록.", "학생 보조창 세션이 앱(학생 화면)에 만든 것을 공용 부품으로 올림(대표 261208). 값은 앱 docs/app/stu.html 그대로.",
  tbl(["부품", "앱 커밋", "이 시트"], [
    ["칸 바로 수정 · 묶음 제목 주 색 · [수정] 없앰", "d517964", "01 · 02"],
    ["묶음 사이 구분선(A안)", "22ab54e · 7c39ba3", "02"],
    ["등록 보류 스위치 · 문의 일시 · 주소", "a0612d0", "03 · 07"],
    ["문의 경로 고르기 · 직접 입력", "bc625ea", "04"],
    ["형제/자매 학생 찾기 · 관계 칩", "108a160", "05"],
    ["보호자 기타 관계 · [✓ 우선] 버튼(→ 5c66d72에서 드롭다운으로 바뀜)", "3fdd07c", "06"],
    ["상태 꼬리표 · 탭", "5fcb157", "02"],
    ["새 학생 [저장]으로만 · 임시 저장 · 상태 자동", "db83e3b", "03 · 07"],
    ["머리 연락처 줄 · 상태 알약 500 · \"우선\" 표 0 6 · 체크 상자 ⟦값:회색-5⟧", "점검 261208 B23 · E17 · E20 · E22", "02 · 06 · 05"],
    ["성별·우선 연락 드롭다운 · 등록 보류 설명 글 → (?) 도움말", "5c66d72", "01 · 03 · 04 · 06 · 08"],
    ["주소·형제/자매 (?) · 문의 일시·희망 시작일 달력 · 달력 오른쪽 맞춤", "1ab3b18", "02 · 08 · 09"],
    ["달력 열 때 입력 칸도 보임 · 닫힌 생년월일 줄 만 나이", "c0af728", "09 · 10"],
    ["44px 줄 · 입력 칸 44px/8px · 드롭다운 찾기·직접 입력 · 달력(표 화면 22개)", "a73e817", "01 · 04 · 09"],
  ], [250, 150, 100]) + tbl(["쓰는 곳", "쓰는 칸", "바뀐 점"], [
    ["학생 > 학생 보조창", "정보 탭 전체", "[수정] 폼 → 칸 바로 수정, 고르기 = 드롭다운"],
    ["새 학생 보조창", "정보 칸 + 저장 줄", "입력하면 바로 저장 → [저장]으로만"],
    ["다른 보조창(수업 · 직원 …) 표 화면 22개", "정보 줄", "같은 규칙으로 맞춤(a73e817)"],
  ], [150, 150, 200]) + ul([
    "C-P14(학생 추가 부품)의 08 저장 표시 · 12 조립 견본은 이 규칙에 맞게 고침. C-P10 관계 칸 수정 중은 05로 이어짐.",
  ]));

const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P27", no: ["12", "13"], title: "보조창 값 줄 — asSecs 묶음 · ieGo 칸 수정",
  sources: ["tools/menus/parts/aside-lib.js — asSecs(G, c, from) 값 줄 묶음 · ieGo(id) · ieCommit() · ieCancel() · asInSave(id, v)", "tools/menus/parts/aside-lib.js — asideMake(v, c)의 머리 · 탭 · 메타 값(명세 aside)"],
  check: [{ file: "tools/menus/parts/aside-lib.js" }],
  note: "보조창은 화면 명세 SPEC().aside 가 값을 줌. 값 줄은 묶음 G로 그리고, 줄을 누르면 go(없으면 ieGo(id))로 그 자리 입력 칸이 열림. 저장 = 줄 규칙을 거쳐 edPut. 드롭다운 칸 열쇠(DDK)와 칸 오류 종류는 아래에 따로 적음.",
  notAvail: ["(?) 도움말 말풍선의 220px 크기 · 오류 줄의 문구는 앱이 값으로 받지 않음 — 도움말 글은 줄의 help, 오류 글은 errOf(종류, 값)가 만듦"],
  vals: [
    ["G", "목록", "[{ title, rows: [...] }]", "asSecs의 첫 인자 — 묶음 목록. 묶음 하나 = 제목(title) + 줄(rows)"],
    ["title", "글", "\"기본 정보\"", "묶음 제목(주 색 13px). 첫 묶음 아래부터 위에 선이 붙음"],
    ["rows", "목록", "[{ id, k, v, sub, help, go, btn }]", "묶음 안 값 줄 목록"],
    ["id", "글", "\"bd\" | \"sp\" | \"gp:기타\"", "줄 열쇠. 눌렀을 때 ieGo(id)에 넘어가고, 표 칸 입력창과 같은 줄이면 파란 테두리"],
    ["k", "글", "\"생년월일\"", "줄 이름(라벨)"],
    ["v", "글", "\"2012.03.05\"", "보이는 값. 비면 '비어 있음'(btn 줄은 빈 칸)"],
    ["sub", "글", "\"보조 글\"", "값에 덧붙는 보조 글. 비면 학생 칸은 학생 요약(stuMeta)이 기본"],
    ["help", "글", "\"학교는 학교 메뉴에서 고릅니다\"", "(?) 도움말 글. 있을 때만 (?) 단추가 보임"],
    ["go", "함수", "() => ...", "줄을 눌렀을 때 동작. 없으면 ieGo(id)로 그 자리 수정"],
    ["btn", "묶음", "{ t, go }", "줄 끝 단추(글자 t · 동작 go)"],
    ["c", "묶음", "{ S, sel0, isNw, accent }", "asideMake · asSecs 의 둘째 인자 — 화면 상태 · 고른 줄 · 새 줄 여부 · 강조색"],
    ["from", "숫자", "1", "앞에 다른 블록이 있으면 1 — 첫 묶음 위에도 선을 그림"],
    ["DDK", "묶음", "{ school, grade, src, \"gp:기타\", gender, pr }", "누르면 입력 칸 대신 드롭다운이 열리는 줄 열쇠(학교 · 학년 · 문의 경로 · 기타 관계 · 성별 · 우선 연락)"],
    ["errOf", "함수", "errOf(\"bd\", 값)", "칸 오류 글을 돌려줌. 종류 = bd(생년월일) · ph(연락처) · dt(문의 일시) · day(희망 시작일). 비면 통과"],
    ["ie", "글", "\"bd\"", "지금 고치는 줄 열쇠(화면 상태). 줄 하나만 고쳐지고, 다른 줄을 누르면 앞 줄 ieCommit이 먼저"],
  ] });
L.fs.writeFileSync(process.argv[2], page("C-P27 · 보조창 칸 바로 수정", "C-P27 · 보조창 칸 바로 수정 — 정보 줄 · 묶음 · 스위치 · 드롭다운 · (?) 도움말 · 달력 · 찾기 · 새 학생 저장", "학생 보조창 정보 탭에서 칸을 누르면 그 자리에서 고치는 규칙(앱 stu 화면 기준, 대표 261208): 44px 줄 · 고르는 칸은 모두 드롭다운 · 설명은 줄 이름 옆 (?) · 날짜 달력은 칸 오른쪽 아래 · 생년월일 옆 만 나이. 입력 기본은 C-P04a · C-P14, 팝오버 z 100 · 덮개 200, 토스트는 C-P13. 예시 데이터만 사용.", [c01, c02, c03, c04, c05, c06, c07, c08, c09, c10, c11, tl].join("\n"), process.argv[3] || 4400));
console.log("ok");