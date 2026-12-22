// node gen-p16.cjs <out> [height] — C-P16 여러 관 부품
const L = require("./parts-lib.cjs");
const { A, INK, G, LBD, LN, BG, OK, INFO, INFOB, ic, card, ul, well, st, note, band, page } = L;
const TEAL = "⟦값:청록-7|글자⟧", GRAY = "⟦값:회색-7|글자⟧";
// 학생 상태 = val-lib stuState(서버 7상태 — 261213 대표 작업: 견본도 옛 판단 말고 같은 판정으로). 보는 관 = 본관. 색 = val-lib STUC
const J = require("../menus/parts/stu-judge.cjs")("2026.12.08"), SU = (E, o) => J.stuState(false, E, Object.assign({ br: "본관" }, o || {})), CC = (s) => J.STUC()[J.stuStKind(s)] || ["⟦값:회색-2|글자⟧", GRAY];
const on = (br) => ({ s: "2026.03.02", br }), MG = { mgr: true };
const sst = (s) => stat(s, CC(s)[1]), spill = (s) => pill(s, CC(s)[1], CC(s)[0]);
const stat = (t, c) => `<span style="display:inline-flex;align-items:center;gap:5px;font-size:13px;font-weight:⟦값:굵기-500⟧;color:${c};white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis"><span style="width:7px;height:7px;border-radius:50%;background:${c};flex:none"></span><span style="overflow:hidden;text-overflow:ellipsis">${t}</span></span>`;
const pill = (t, c, bg) => `<span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:⟦값:굵기-500⟧;padding:3px 10px;border-radius:999px;background:${bg};color:${c};white-space:nowrap"><span style="width:7px;height:7px;border-radius:50%;background:${c}"></span>${t}</span>`;
const branch = (t) => `<span style="display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:⟦값:모서리-작은⟧px;border:1px solid ${LBD};background:${BG};font-size:11px;font-weight:⟦값:굵기-500⟧;color:${GRAY};white-space:nowrap">${t}</span>`;
const other = `<span style="display:inline-flex;align-items:center;gap:4px;font-size:13px;color:⟦값:회색-4⟧;white-space:nowrap">${ic("info", 13)}다른 관 수업</span>`;
const cl = (t) => `<span style="padding:3px 8px;border-radius:6px;font-size:12px;font-weight:⟦값:굵기-500⟧;background:${INFOB};color:${INFO};white-space:nowrap">${t}</span>`;
const row = (cells, ws) => `<div style="display:flex;align-items:center;border-top:1px solid ${LN};background:⟦값:회색-1⟧">${cells.map((c, i) => `<div style="width:${ws[i]}px;flex:none;box-sizing:border-box;padding:10px 12px;font-size:13px;display:flex;align-items:center;gap:6px;overflow:hidden;${i === 0 ? "font-weight:⟦값:굵기-500⟧;" : `color:${G};`}">${c}</div>`).join("")}</div>`;
const tbl = (hd, rows, ws) => `<div style="background:⟦값:회색-1⟧;border-top:1px solid ${LBD};display:inline-flex;flex-direction:column"><div style="display:flex;background:${BG}">${hd.map((h, i) => `<div style="width:${ws[i]}px;box-sizing:border-box;padding:8px 12px;font-size:12px;font-weight:⟦값:굵기-500⟧;color:${G}">${h}</div>`).join("")}</div>${rows.map((r) => row(r, ws)).join("")}</div>`;

const c01 = card("01", "수강 상태 — 관 기준", "학생 목록 상태 열 · 학생 보조창 머리 · 학생 카드.", "보는 관(본관) 기준 학생 상태 = val-lib stuState(서버 7상태). 이 관에 수강 중이면 재원(초록), 이 관에 수강이 없고 다른 관에만 다니면 원장 · 실장에게 \"‹관› 재원\"(청록), 강사 · 조교에게는 이 관 기준 상태(신규문의 · 퇴원).",
  well([
    st("표 칸 · 점 + 글자", `<div style="display:flex;flex-direction:column;gap:10px">${[SU([on("본관")]), SU([on("2관")], MG), SU([on("2관"), on("3관")], MG), SU([on("2관")]), SU([{ s: "2025.03.02", e: "2025.11.30", br: "본관" }])].map(sst).join("")}</div>`),
    st("보조창 머리 · 알약", `<div style="display:flex;flex-direction:column;gap:8px;align-items:flex-start">${[SU([on("본관")]), SU([on("2관")], MG), SU([on("2관")])].map(spill).join("")}</div>`),
    st("좁은 칸 · 말줄임", `<div style="width:96px">${sst(SU([on("2관"), on("3관"), on("별관")], MG))}</div>${note("마우스 올림: 2관 · 3관 · 별관에서 수강 중")}`),
  ].join("")) + ul([
    "위 다섯 줄 = 본관에서 수강 중 · 2관만(원장) · 2관과 3관(원장) · 2관만(강사) · 본관 수강이 끝남. 이 관과 다른 관 모두 다니면 그냥 \"재원\"(이 관 판정이 먼저).",
    "판정 순서(서버 academy.student_status): 등록 보류 → 재원 → 휴원 → 수강 예정 → ‹관› 재원(원장 · 실장만) → 신규문의(이 관 수강 0) → 퇴원. 수강 상태는 계산 값이라 칩으로 고를 수 없습니다(등록 보류만 학생 정보 탭에서 손으로).",
    "청록(⟦값:청록-7⟧)은 \"‹관› 재원\" 전용(val-lib STUC). 관 이름이 여럿이면 이름 순으로 \"·\"로 잇고, 좁은 칸은 말줄임 + 마우스 올림.",
  ]));

const c02 = card("02", "다른 관 학생 표시", "학생 목록 · 출석부 · 전화번호부에서 우리 관 수업에 다니는 다른 관 소속 학생.", "이름 뒤에 소속 관 작은 표(11px, 회색 테두리). 우리 관 학생은 아무 표시 없음. 두 관 모두에서 보고 고칠 수 있음.",
  well([
    st("학생 목록", tbl(["이름", "학교 · 학년", "수강 상태"], [
      ["김서연", "서현중 · 중2", sst(SU([on("본관")], MG))],
      [`윤민준 ${branch("2관")}`, "서현중 · 중3", sst(SU([on("본관"), on("2관")], MG))],
      [`고하준 ${branch("2관")}`, "한빛고 · 고1", sst(SU([on("2관")], MG))],
    ], [150, 130, 120])),
    st("출석부 이름 칸", `<div style="display:flex;flex-direction:column;gap:8px">${["김서연", `윤민준 ${branch("2관")}`].map((n) => `<div style="width:200px;height:40px;box-sizing:border-box;border-top:1px solid ${LN};background:⟦값:회색-1⟧;padding:0 12px;display:flex;align-items:center;gap:6px;font-size:13px;font-weight:⟦값:굵기-500⟧">${n}</div>`).join("")}</div>`),
    st("전화번호부 줄", `<div style="width:300px;box-sizing:border-box;border:1px solid ${LBD};border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;display:flex;align-items:center;gap:10px;padding:10px 14px"><span style="width:32px;height:32px;border-radius:50%;background:${INFOB};color:${INFO};font-size:12px;font-weight:⟦값:굵기-700⟧;display:flex;align-items:center;justify-content:center">윤</span><div style="flex:1;line-height:1.4"><div style="font-size:14px;font-weight:⟦값:굵기-500⟧;display:flex;gap:6px;align-items:center">윤민준 ${branch("2관")}</div><div style="font-size:12px;color:${G}">010-0000-0031 · 어머니</div></div></div>`),
  ].join("")) + ul([
    "관 표는 \"소속\"만 알립니다. 누를 수 없고, 마우스를 올리면 \"2관 소속 · 우리 관 수학 A반 수강\".",
    "고친 값은 두 관 화면에 바로 반영됩니다(C-P15 04 방금 바뀜).",
  ]));

const c03 = card("03", "다른 관 클래스 — 빈칸 대신", "다른 관 학생의 등록·시간표·출석에서 다른 관 클래스 이름이 서버에서 빈칸으로 올 때.", "빈칸으로 두지 않고 회색 \"다른 관 수업\" + 정보 아이콘. 누를 수 없음.",
  well([
    st("등록 칸", `<div style="display:flex;gap:6px;align-items:center">${cl("수학 A반")}${other}</div>`),
    st("시간표 블록", `<div style="display:flex;gap:8px">${`<div style="width:130px;box-sizing:border-box;border-radius:6px;background:${INFOB};color:${INFO};padding:6px 8px;font-size:12px;font-weight:⟦값:굵기-500⟧">월 16:00<div>수학 A반</div></div>`}${`<div style="width:130px;box-sizing:border-box;border-radius:6px;border:⟦값:선-점선⟧;background:${BG};color:⟦값:회색-4⟧;padding:6px 8px;font-size:12px;font-weight:⟦값:굵기-500⟧">수 18:00<div>다른 관 수업</div></div>`}</div>`),
    st("마우스 올림", `<span style="padding:4px 8px;border-radius:6px;background:⟦값:회색-8⟧;color:⟦값:회색-1⟧;font-size:12px;position:relative;z-index:⟦값:층-팝오버⟧">2관 수업이라 이름은 2관에서만 보입니다</span>`),
  ].join("")) + ul([
    "다른 관 수업 블록은 점선 테두리 + 회색 바탕으로 \"자리만 차지함\"을 알립니다(시간이 겹치는지 보는 데 필요).",
    "출석 칸에는 다른 관 수업의 출석을 보이지 않습니다. 개수는 \"다른 관 1\"처럼 회색 글자로만.",
  ]));

const c04 = card("04", "관 전환 · 범위 안내", "상단 학원 칸(C-P03c 관 전환)과 표 위 범위 띠.", "관 전환 자체는 C-P03c. 여기서는 \"지금 어느 관 기준인지\"를 본문에 알리는 띠만.",
  well([
    st("범위 띠 · 한 관", `<div style="width:360px">${band(BG, "⟦값:회색-8|글자⟧", "info", "본관 기준으로 봅니다 · 다른 관 학생 2명 포함")}</div>`),
    st("범위 띠 · 모든 관(관리자)", `<div style="width:360px">${band(INFOB, INFO, "info", "모든 관을 함께 봅니다 · 수강 상태는 관 이름으로 나뉩니다")}</div>`),
  ].join("")) + ul([
    "띠는 관을 둘 이상 가진 사람에게만. 한 관만 쓰는 학원에는 관 표·띠를 모두 숨깁니다(관 칸이 하나면 표시 없음).",
    "관 전환 화면 부품(학원 칸 안 관 목록)은 서버 설계가 정해지면 C-P03c에 더합니다 — 지금은 정한 것 없음.",
  ]));

const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P16", no: ["05", "06"], title: "J.stuState(보류, 수강들, 옵션) — 수강 상태 판정",
  sources: ["tools/menus/parts/val-lib.js [학생상태] 묶음 — stuState · enrState · stuStKind · STUC(서버 7상태 판정 · 색)", "tools/menus/parts/stu-judge.cjs — 위 묶음을 노드 쪽에서 읽는 통로(이 장 01이 부름)"],
  check: [{ file: "tools/menus/parts/val-lib.js" }],
  notAvail: ["02 이름 뒤 소속 관 작은 표 · 03 '다른 관 수업' 점선 블록 · 04 관 범위 띠 — 앱에 이 모양을 그리는 부품 없음(앱에는 상태 이름 '‹관› 재원'과 청록 색만 있음). 입력 값은 이 장 규칙(관 이름 글 · 본문 띠 글)이고 코드 근거 없음"],
  note: "01만 앱 판정 함수를 그대로 부름. 표시용 값(점 · 알약 색)은 STUC()[stuStKind(상태)] = [바탕, 글자].",
  vals: [
    ["hold", "참거짓", "false", "학생 등록 보류(students.on_hold). 참이면 다른 조건 없이 '등록 보류'"],
    ["E", "목록", "[{ s:'2026.03.02', e:'', pz:[], br:'본관' }]", "학생의 수강 줄들. s 수강 시작일 · e 수강 종료일 · pz 휴원 [{ from, to }] · br 관 이름(비면 이 관)"],
    ["o.br", "글", "'본관'", "지금 보는 관. E 중 br이 같거나 비어 있는 줄만 '이 관 수강'"],
    ["o.mgr", "참거짓", "true", "원장 · 실장 여부. 참일 때만 다른 관 수강 중이면 '‹관› 재원'(관 이름은 이름 순으로 · 로 이음)"],
    ["o.day", "글", "'2026.12.08'", "기준일(비면 오늘). 날짜는 . / - 어느 꼴이든"],
    ["stuState 결과", "글", "'재원' | '휴원' | '수강 예정' | '2관 재원' | '신규문의' | '퇴원' | '등록 보류'", "순서: 등록 보류 → 재원 → 휴원 → 수강 예정 → ‹관› 재원 → 신규문의(이 관 수강 0) → 퇴원"],
    ["enrState(s, e, pz, day)", "함수", "enrState('2026.03.02', '', [], day)", "수강 줄 하나의 상태: 예정 · 수강 종료 · 휴원 · 수강 중"],
    ["STUC", "함수", "STUC()[stuStKind('2관 재원')]", "상태 종류 → [바탕, 글자] 색 쌍. ‹관› 재원 = 청록"],
  ] });

// ── 앱 실제 모습(대표 261214): 설계(아래 01~)와 앱 실제(학생 재원생 표 — '‹관› 재원' · '다른 관 재원' 탭)를 나란히
const RC = require("./real-card.cjs");
const cReal = card("앱", "앱 실제 모습 — 학생 › 재원생 표", "메뉴 › 학생 › 재원생(?srv=0 예시 데이터)을 열었을 때 그대로. 머리 탭은 '‹관› 재원'(내 관 재원생)과 '다른 관 재원'뿐.",
  "아래 01~04는 설계 그림(이름 옆 관 표 · '다른 관 수업' 블록 · 범위 띠 포함). 앱에는 그 셋이 아직 없음 — 보기 모듈이 따라갈 것(장 설계가 앞섬).",
  well(RC.frame("p16-real"), true), true);
L.fs.writeFileSync(process.argv[2], page("C-P16 · 여러 관 부품", "C-P16 · 여러 관 부품 — 수강 상태 · 다른 관 학생 · 다른 관 수업", "한 서버에 여러 관이 있을 때 쓰는 부품. 수강 상태와 표시는 보는 사람의 관 기준으로 계산합니다(서버 설계: 과제 261208-v3잘라보기층). 관을 넘는 학생은 두 관 모두에서 보고 고칩니다. 관 전환은 C-P03c, 동시 편집은 C-P15.", [cReal, c01, c02, c03, c04, tl].join("\n"), process.argv[3] || 1500));
console.log("ok");
