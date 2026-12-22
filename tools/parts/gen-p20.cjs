// node gen-p20.cjs <out> [height] — C-P20 학생 추가 고르기 · 여러 명 추가(엑셀 업로드)
const L = require("./parts-lib.cjs");
const { KS } = require("./kbd.cjs");
const { A, INK, G, BD, LBD, LN, BG, SEL, PH, RING, ERR, ERRB, OK, OKB, WARN, WARNB, INFO, INFOB, ic, card, ul, well, st, note, errLine, toast, smallBtn, textBtn, chip, page } = L;

const plusBtn = (on) => `<span style="height:36px;box-sizing:border-box;padding:0 14px;border-radius:⟦값:모서리-기본⟧px;background:${A};${on ? `box-shadow:0 0 0 3px ${RING};` : ""}color:⟦값:회색-1|글자⟧;font-size:13px;font-weight:⟦값:굵기-700⟧;display:inline-flex;align-items:center;gap:6px;white-space:nowrap">+ 학생 추가</span>`;
const pop = (inner, w = 300) => `<div role="menu" style="width:${w}px;box-sizing:border-box;background:⟦값:회색-1⟧;border-radius:10px;box-shadow:0 8px 28px ⟦값:그림자-회색9-16⟧,0 0 0 1px ${LBD};padding:6px;display:flex;flex-direction:column;gap:2px;position:relative;z-index:⟦값:층-팝오버⟧">${inner}</div>`;
// 엑셀 초록(대표 261208): 여러 명 추가 아이콘은 늘 초록 칸 + 표 모양 파일
L.P.xls = "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 12h8v6H8zM12 12v6M8 15h8";
const XG = "#1D6F42", XB = "#E3F1E8", XBH = "#D2E9DB";
const mItem = (iconName, t, sub, hv, key, xl) => `<div role="menuitem" style="display:flex;align-items:flex-start;gap:10px;padding:10px 10px;border-radius:⟦값:모서리-기본⟧px;${hv ? "background:#F1F4FB;" : ""}"><span style="width:32px;height:32px;flex:none;border-radius:⟦값:모서리-기본⟧px;background:${xl ? (hv ? XBH : XB) : hv ? SEL : BG};color:${xl ? XG : hv ? A : G};display:flex;align-items:center;justify-content:center">${ic(iconName, 16)}</span><div style="flex:1;line-height:1.45"><div style="font-size:14px;font-weight:⟦값:굵기-700⟧;color:${INK}">${t}</div><div style="font-size:12px;color:${G}">${sub}</div></div>${key ? `<span style="align-self:center">${KS(key)}</span>` : ""}</div>`;
const menu = (hv) => pop(mItem("user", "한 명 추가", "오른쪽 보조창에서 바로 입력", hv === 1, "N") + mItem("xls", "여러 명 추가", "엑셀(.xlsx)·CSV 파일로 한 번에", hv === 2, "", true));
const anchored = (hv, tabNote) => `<div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;width:300px">${plusBtn(true)}${menu(hv)}${tabNote ? note(tabNote) : ""}</div>`;

// 큰 창(가운데, 덮개 200) — 여러 명 추가
const steps = (n) => `<div style="display:flex;align-items:center;gap:6px;font-size:12px">${["파일 업로드", "칸 맞추기", "확인", "추가"].map((t, i) => { const k = i + 1, on = k === n, done = k < n; return `<span style="display:inline-flex;align-items:center;gap:6px;color:${on ? A : done ? INK : PH};font-weight:${on ? 700 : 500}"><span style="width:20px;height:20px;border-radius:50%;box-sizing:border-box;${on ? `background:${A};color:⟦값:회색-1⟧;` : done ? `background:${SEL};color:${A};` : `border:1px solid ${BD};color:${PH};`}display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:⟦값:굵기-700⟧">${done ? "✓" : k}</span>${t}</span>`; }).join(`<span style="width:18px;height:1px;background:${BD}"></span>`)}</div>`;
const modal = (n, body, foot, w = 820) => `<div role="dialog" aria-label="학생 여러 명 추가" style="width:${w}px;box-sizing:border-box;background:⟦값:회색-1⟧;border-radius:14px;box-shadow:0 18px 48px rgba(31,30,27,.22),0 0 0 1px ${LBD};display:flex;flex-direction:column;position:relative;z-index:200"><div style="display:flex;align-items:center;gap:12px;padding:16px 20px;border-bottom:1px solid ${LBD}"><span style="font-size:17px;font-weight:⟦값:굵기-700⟧;flex:1;white-space:nowrap">학생 여러 명 추가</span>${steps(n)}<span style="color:${G};display:flex;margin-left:8px">${ic("x", 18)}</span></div><div style="padding:18px 20px;display:flex;flex-direction:column;gap:12px">${body}</div><div style="display:flex;align-items:center;gap:8px;padding:12px 20px;border-top:1px solid ${LN}">${foot}</div></div>`;
const footBtns = (left, back, next, nextOff) => `<span style="flex:1;font-size:12px;color:${G}">${left || ""}</span>${back ? textBtn(back, G) : ""}<span style="height:32px;box-sizing:border-box;padding:0 14px;border-radius:6px;background:${nextOff ? LN : A};color:${nextOff ? G : "⟦값:회색-1|글자⟧"};font-size:13px;font-weight:⟦값:굵기-700⟧;display:inline-flex;align-items:center;white-space:nowrap">${next}</span>`;
const tbl = (hd, rows, ws, o = {}) => `<div style="background:⟦값:회색-1⟧;border:1px solid ${LBD};border-radius:10px;overflow:hidden;display:flex;flex-direction:column"><div style="display:flex;background:${BG}">${hd.map((h, i) => `<div style="width:${ws[i]}px;flex:none;box-sizing:border-box;padding:8px 10px;font-size:12px;font-weight:⟦값:굵기-500⟧;color:${G};white-space:nowrap">${h}</div>`).join("")}</div>${rows.map((r) => { const bg = r._bg || "⟦값:회색-1|글자⟧"; const cells = r.c || r; return `<div style="display:flex;align-items:center;border-top:1px solid ${LN};background:${bg}">${cells.map((c, i) => `<div style="width:${ws[i]}px;flex:none;box-sizing:border-box;padding:8px 10px;font-size:13px;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${c}</div>`).join("")}</div>`; }).join("")}</div>`;
const dot = (c, t) => `<span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:⟦값:굵기-500⟧;color:${c}"><span style="width:7px;height:7px;border-radius:50%;background:${c}"></span>${t}</span>`;
const pill = (bg, c, t) => `<span style="display:inline-flex;align-items:center;font-size:12px;font-weight:⟦값:굵기-500⟧;padding:3px 10px;border-radius:999px;background:${bg};color:${c};white-space:nowrap">${t}</span>`;
const sel = (t, o = {}) => `<span style="height:32px;width:${o.w || 170}px;box-sizing:border-box;padding:0 10px;border:1px solid ${o.err ? ERR : BD};border-radius:6px;display:inline-flex;align-items:center;justify-content:space-between;font-size:13px;color:${o.ph ? PH : INK};background:⟦값:회색-1⟧">${t}<span style="font-size:10px;color:${G}">▾</span></span>`;
const errCell = (v, why) => `<span style="display:inline-flex;align-items:center;gap:4px;color:${ERR}">${ic("alert", 13, ERR, 2)}${v}</span><span style="display:block;font-size:11px;color:${ERR}">${why}</span>`;

// 01
const c01 = card("01", "학생 추가 — 한 명 / 여러 명 고르기", "학생 화면 도구 줄 맨 오른쪽 \"+ 학생 추가\"(모든 탭 같은 자리 — C-P04c 09).",
  "누르면 바로 보조창이 아니라 <b>버튼 아래 메뉴</b>(폭 300, z-index 100)에서 고름. 한 명 추가 = 신규문의 탭으로 옮겨 보조창(C-P14). 여러 명 추가 = 가운데 큰 창에서 엑셀·CSV 업로드(02~05).",
  well([
    st("메뉴 열림 — 한 명 추가에 마우스", anchored(1)),
    st("여러 명 추가에 마우스", anchored(2)),
    st("재원생 탭에서 누름 — 메뉴가 먼저, 고른 뒤 옮겨 감", anchored(0, "한 명 추가를 고르면 그때 신규문의 탭으로 옮겨 가고 토스트(C-P04c 09). 메뉴만 열고 닫으면 탭은 그대로.")),
  ].join("")) + ul([
    "여러 명 추가 아이콘은 엑셀 느낌으로 늘 초록(칸 #E3F1E8 · 아이콘 #1D6F42 표 모양 파일, 마우스 올림 칸 #D2E9DB) — 한 명 추가는 그대로 회색→파랑(대표 261208).", "메뉴 줄: 아이콘 32px 칸 + 제목 14px·700 + 설명 12px 회색, 줄 높이 52px, 마우스 올림 #F1F4FB. 바깥 누름·Esc로 닫힘.",
    "키보드: 버튼에서 Enter/Space = 메뉴 열고 첫 줄에 포커스, ↑↓로 옮기고 Enter. 단축키 [N] = 한 명 추가 바로(메뉴 건너뜀) — 메뉴 줄 오른쪽에 키 상자로 표시(단축키 표기 C-P0B).",
    "권한이 없으면 버튼 자체가 비활성(C-P04c 09) — 메뉴는 열리지 않음.",
  ]), true);

// 02 파일 업로드
const drop = (state) => {
  const m = {
    rest: [BD, "⟦값:회색-1|글자⟧", G, "엑셀(.xlsx)·CSV 파일을 여기에 끌어 놓거나", "파일 고르기"],
    over: [A, "#F4F6FC", A, "놓으면 올립니다", ""],
    read: [BD, "⟦값:회색-1|글자⟧", G, "학생-명단.xlsx 읽는 중…", ""],
  }[state];
  return `<div style="height:150px;box-sizing:border-box;border:1.5px dashed ${m[0]};border-radius:⟦값:모서리-큰⟧px;background:${m[1]};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:${m[2]};font-size:14px">${ic(state === "read" ? "spin" : "plus", 22, m[2], 2)}<span>${m[3]}</span>${m[4] ? smallBtn(m[4]) : ""}</div>`;
};
const tplLine = `<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:⟦값:모서리-기본⟧px;background:${BG};font-size:13px"><span style="flex:1;color:⟦값:회색-8⟧">처음이면 <b>학생 양식</b>을 받아 채워 주세요 — 열: 이름 · 학교 · 학년 · 성별 · 생년월일 · 상태 · 학생 연락처 · 보호자 연락처 · 우선 연락 대상</span>${textBtn("양식 내려받기 (.xlsx)")}</div>`;
const c02 = card("02", "1 파일 업로드", "여러 명 추가 창 첫 단계.", "가운데 큰 창(폭 820, 덮개 200). 끌어 놓기 또는 파일 고르기. 받는 파일 .xlsx · .csv, 한 번에 500명까지. 첫 줄은 열 이름.",
  well([
    st("기본", modal(1, drop("rest") + tplLine, footBtns("받는 파일 .xlsx · .csv · 500명까지", "", "다음", true), 820)),
  ].join("")) + well([
    st("끌어 놓는 중", `<div style="width:380px">${drop("over")}</div>`),
    st("읽는 중", `<div style="width:380px">${drop("read")}</div>`),
    st("못 읽음", `<div style="width:380px;display:flex;flex-direction:column;gap:6px">${drop("rest")}${errLine("이 파일은 읽을 수 없습니다. .xlsx 또는 .csv로 저장해 다시 올려 주세요.")}</div>`),
    st("너무 많음 · 빈 파일", `<div style="width:380px;display:flex;flex-direction:column;gap:6px">${errLine("612명이 있습니다. 한 번에 500명까지 — 파일을 나눠 올려 주세요.")}${errLine("학생 줄이 없습니다. 첫 줄은 열 이름, 둘째 줄부터 학생입니다.")}</div>`),
  ].join("")) + ul([
    "시트가 여러 개면 첫 시트를 쓰고, 위에 \"시트 고르기\" 칩을 보여 줌. 빈 줄은 건너뜀.",
    "파일은 학원 밖으로 나가지 않고 브라우저에서 읽어 미리보기만 만듦 — \"추가\"를 누르기 전에는 아무것도 저장되지 않음.",
  ]), true);

// 03 칸 맞추기
const mapRow = (src, sample, to, o = {}) => [`<b style="font-weight:⟦값:굵기-500⟧">${src}</b>`, `<span style="color:${G}">${sample}</span>`, `<span style="color:${G}">→</span>`, sel(to, o), o.tag || ""];
const c03 = card("03", "2 칸 맞추기", "파일을 읽은 뒤.", "파일의 열 이름을 학생 칸에 맞춤. 같은 이름·비슷한 이름(연락처 = 학생 연락처, 엄마 번호 = 보호자 연락처)은 자동으로 맞춰 두고, 못 맞춘 열은 \"가져오지 않음\". 이름 칸은 꼭 있어야 다음으로.",
  well(modal(2, tbl(["파일의 열", "첫 줄 값", "", "학생 칸", ""], [
    mapRow("이름", "예시 학생 A", "이름", { tag: pill(OKB, OK, "자동") }),
    mapRow("학교", "서현중", "학교", { tag: pill(OKB, OK, "자동") }),
    mapRow("학년", "중2", "학년", { tag: pill(OKB, OK, "자동") }),
    mapRow("연락처", "010-0000-0021", "학생 연락처", { tag: pill(OKB, OK, "자동") }),
    mapRow("엄마 번호", "010-0000-0121", "보호자 연락처", { tag: pill(INFOB, INFO, "비슷한 이름") }),
    mapRow("상태", "재원", "상태", { tag: pill(OKB, OK, "자동") }),
    mapRow("비고", "형제 있음", "가져오지 않음", { ph: true, tag: `<span style="font-size:12px;color:${G}">메모 칸 없음</span>` }),
  ], [150, 160, 44, 200, 160]), footBtns("20명 · 열 7개 중 6개 맞춤", "이전", "다음"), 820)) + ul([
    "한 학생 칸에 두 열을 맞출 수 없음 — 이미 쓴 칸은 목록에서 회색. 이름 칸을 비우면 \"다음\" 비활성 + \"이름 열을 골라 주세요\".",
    "맞춘 결과는 학원별로 기억 — 다음에 같은 열 이름이면 그대로.",
  ]), true);

// 04 확인
const okR = (c) => ({ c: [dot(OK, "추가"), ...c] });
const fixR = (c) => ({ c: [dot(ERR, "고칠 것"), ...c], _bg: "#FFF8F7" });
const dupR = (c) => ({ c: [dot(WARN, "같은 이름"), ...c], _bg: "#FFFBF5" });
const summary = `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">${pill(OKB, OK, "추가 17")}${pill(ERRB, ERR, "고칠 것 2")}${pill(WARNB, WARN, "같은 이름 1")}<span style="flex:1"></span>${chip("고칠 것만 보기", "rest")}</div>`;
const c04 = card("04", "3 확인 — 줄마다 추가 · 고칠 것 · 같은 이름", "칸 맞추기 다음.", "미리보기 표에서 줄마다 판정. 고칠 것은 칸을 눌러 바로 고침(C-P14 입력 규칙 그대로). 같은 이름은 \"건너뛰기 / 그래도 추가\". 상태 열이 비면 신규문의.",
  well(modal(3, summary + tbl(["판정", "이름", "학교 · 학년", "생년월일", "학생 연락처", "상태", ""], [
    okR(["예시 학생 A", "서현중 · 중2", "2012.03.14", "010-0000-0021", dot(OK, "재원"), ""]),
    okR(["예시 학생 B", "한빛고 · 고1", "2010.05.02", "010-0000-0022", dot(INFO, "신규문의"), `<span style="font-size:11px;color:${G}">상태 비어 기본값</span>`]),
    fixR(["예시 학생 C", "서현중 · 중1", errCell("2013.02.30", "없는 날짜"), "010-0000-0023", dot(INFO, "신규문의"), ""]),
    fixR(["예시 학생 D", "새솔초 · 초6", "2014.07.21", errCell("010-0000", "번호가 짧음"), dot(OK, "재원"), ""]),
    dupR(["예시 학생 E", "서현중 · 중2", "2012.03.14", "010-0000-0001", dot(OK, "재원"), `<span style="font-size:12px;color:${A};font-weight:⟦값:굵기-500⟧">건너뛰기 ▾</span>`]),
  ], [96, 120, 120, 120, 140, 96, 110]), footBtns("고칠 것 2줄은 고치거나 빼야 추가됩니다", "이전", "17명 추가", false), 840)) + ul([
    "고칠 것이 남아 있으면 그 줄은 빼고 나머지만 추가할 수 있음(단추 글자에 인원). 빼기 = 줄 끝 ✕.",
    "같은 이름: 이름 + 생년월일(또는 연락처)까지 같으면 \"같은 학생일 수 있음\"으로 기본 건너뛰기, 이름만 같으면 기본 추가.",
    "상태 값은 재원 · 신규문의 · 수강 예정 · 등록 보류 · 퇴원만 받음 — 다른 글자면 고칠 것. 처음 도입 때 기존 재원생은 상태 열에 \"재원\".",
  ]), true);

// 05 추가 중 · 결과
const bar = (p) => `<div style="height:8px;border-radius:⟦값:모서리-작은⟧px;background:${LN};overflow:hidden"><div style="width:${p}%;height:100%;background:${A}"></div></div>`;
const c05 = card("05", "4 추가 중 · 결과", "\"17명 추가\"를 누른 뒤.", "창 안에 진행 막대(몇 명째). 끝나면 결과 한 줄 + 창을 닫고 <b>전체 탭</b>으로 옮겨 새 줄을 1.5초 칠함. 토스트에 \"되돌리기\"(이번에 추가한 학생 모두 취소, 10초).",
  well([
    st("추가 중", modal(4, `<div style="display:flex;flex-direction:column;gap:8px;padding:12px 0"><span style="font-size:14px;font-weight:⟦값:굵기-500⟧">추가하는 중 · 9 / 17명</span>${bar(53)}${note("창을 닫아도 계속 추가됩니다(오른쪽 아래 작은 진행 표시).")}</div>`, footBtns("", "", "닫기"), 640)),
    st("결과 — 창이 닫힌 뒤", `<div style="display:flex;flex-direction:column;gap:10px">${toast("17명을 추가했습니다 · 2명은 빼고 1명은 건너뜀", "되돌리기").replace("width:340px", "width:460px")}${note("옮겨 가는 탭: 전체(상태가 섞일 수 있어서). 경로 줄 \"학생 › 전체\" 1초 옅은 파랑. 토스트는 창 가운데 아래(C-P0B).")}</div>`),
    st("일부만 저장됨 — 연결 끊김", `<div style="display:flex;flex-direction:column;gap:10px">${toast("12명 추가 · 5명은 연결이 끊겨 저장 못 함", "남은 5명 다시", "⟦값:빨강-7|글자⟧", "⟦값:회색-1|글자⟧").replace("width:340px", "width:460px")}${note("저장된 12명은 그대로. 다시 누르면 남은 5명만 이어서.")}</div>`),
  ].join("")) + ul([
    "추가는 한 명씩 서버에 저장(동시 편집 C-P15 규칙 그대로) — 다른 사람 화면에도 줄이 하나씩 생김.",
    "되돌리기는 이번 업로드에서 생긴 학생만 지움(휴지통으로). 10초가 지나면 각 학생 페이지에서 따로 지움.",
  ]), true);

const T = require("./sheet-tail.cjs");
const tl = T.tail({ id: "C-P20", no: ["06", "07"], title: "추가 메뉴 · 여러 명 추가(엑셀) — 앱 값",
  sources: ["tools/menus/parts/core/06-js.txt — 추가 메뉴 amItems(한 ○ 추가 · 여러 ○ 추가) · csvText · csvRows(CSV 읽기)", "tools/menus/students/stu-block.js — 여러 명 추가 단계 창: bkOpen · bkFile · bkLoad · bkAutoMap · bkNorm · bkJudge · bkRun · BF(학생 칸 아홉) · bkTpl(양식 내려받기)"],
  check: [{ file: "tools/menus/parts/core/06-js.txt" }, { file: "tools/menus/students/stu-block.js" }],
  note: "메뉴 값은 화면 명세(SPEC · hooks), 큰 창 값은 stu-block.js 단계 창 상태 bk(state.wz = { id:'bk', step }).",
  vals: [
    ["unit", "글", "\"명\"", "화면 명세 SPEC().unit — 메뉴 줄 '한 명 추가' · '여러 명 추가'의 단위(없으면 '개')"],
    ["noBulk", "참거짓", "false", "화면 명세 SPEC().noBulk 참이면 '여러 ○ 추가' 줄을 뺌(상담처럼 한 건씩인 화면)"],
    ["addSub · bulkSub", "글", "\"엑셀(.xlsx)·CSV 파일로 한 번에\"", "화면 hooks. 메뉴 줄 아래 설명. bulkSub 기본값 = 엑셀(.xlsx)·CSV 파일로 한 번에, addSub 기본 = 오른쪽 보조창에서 바로 입력"],
    ["bkOpen", "함수", "HK().bkOpen()", "'여러 명 추가'를 고르면 부르는 화면 hooks 함수 → 큰 창 열림(step 1)"],
    ["bkFile(f)", "함수", "bkFile(파일)", "파일 하나 읽기. 받는 종류 xlsx · csv · txt(그 밖은 읽기 못 함 err 'read'). 읽는 중 st 'reading'"],
    ["bkLoad(sheets, si, nm)", "함수", "bkLoad([{ name, rows }], 0, '파일.xlsx')", "시트 목록 · 고른 시트 번호 · 파일 이름. 빈 줄 건너뜀, 첫 줄 = 열 이름. 학생 줄 0 → err 'empty', 500 넘음 → err 'many'(n 명)"],
    ["BF()", "목록", "[['name','이름'], ['school','학교'], …]", "학생 칸 아홉: name 이름 · school 학교 · grade 학년 · gender 성별 · bd 생년월일 · status 상태 · sp 학생 연락처 · pp 보호자 연락처 · pr 우선 연락 대상"],
    ["map · how", "목록", "map ['name', 'school', ''] · how ['자동', '비슷한 이름', '']", "파일 열마다 맞춘 학생 칸 key(비면 가져오지 않음) · 맞춘 방법(자동 · 비슷한 이름 · 지난번대로). 한 칸에 두 열은 못 맞춤. 맞춘 결과는 localStorage 'hada-v3-bulkmap'에 기억"],
    ["edits · rm · dupAdd", "묶음", "{ 줄번호: { 칸key: 값 } } · { 줄번호: true }", "확인 단계에서 고친 값 · 뺀 줄 · '그래도 추가'를 고른 같은 이름 줄"],
    ["kind · dup", "글", "'add' | 'fix' | 'dup' | 'rm' · 'strong' | 'weak'", "bkJudge가 줄마다 매긴 판정: 추가 · 고칠 것 · 같은 이름(건너뜀) · 뺌. dup strong = 이름 + 생년월일 또는 연락처까지 같음(기본 건너뜀), weak = 이름만 같음(기본 추가)"],
    ["gender · grade · status · pr", "글", "'여학생' · '중2' · '재원' · '어머니'", "bkNorm 규칙: 성별 여 · 남 · 여자 · f … → 여학생 · 남학생 / 학년 초1~6 · 중1~3 · 고1~3 / 상태 재원 · 신규문의 · 수강 예정 · 휴원 · 등록 보류 · 퇴원(비면 신규문의) / 우선 연락 어머니 · 아버지 · 기타(엄마 · 아빠 같은 말도 받음). 맞지 않으면 고칠 것"],
    ["bd · sp · pp", "글", "'2012.03.14' · '010-0000-0021'", "생년월일(엑셀 날짜 숫자도 받음 → 2012.03.14) · 학생 연락처 · 보호자 연락처(숫자만, 010-0000-0000 모양으로 맞춤). 이유 글: 없는 날짜 · 오늘 뒤 날짜 · 날짜가 짧음 · 번호가 짧음 · 번호 꼴이 다름"],
    ["step · done · total", "숫자", "step: 1~4", "큰 창 단계(1 파일 · 2 칸 맞추기 · 3 확인 · 4 추가 중) · 추가한 수 · 추가할 수"],
  ] });

L.fs.writeFileSync(process.argv[2], page("C-P20 · 학생 추가 고르기 · 여러 명 추가", "C-P20 · 학생 추가 — 한 명 / 여러 명(엑셀 업로드)", "\"+ 학생 추가\"를 누르면 한 명 / 여러 명을 먼저 고름. 한 명은 보조창(C-P14), 여러 명은 엑셀·CSV 업로드 창. 버튼 자리·탭 옮기기는 C-P04c 09, 토스트는 C-P0B, 입력 규칙은 C-P14. 메뉴 z-index 100, 큰 창 덮개 200. 예시 데이터만 사용.", [c01, c02, c03, c04, c05, tl].join("\n"), process.argv[3] || 3600));
console.log("ok");
