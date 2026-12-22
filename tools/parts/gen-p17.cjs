// node tools/parts/gen-p17.cjs <out> [height] — C-P17 선 위계
const L = require("./parts-lib.cjs");
const { A, INK, G, LBD, LN, BG, SEL, ERR, WARN, INFO, INFOB, RING, card, ul, st, note, page } = L;
const AREA = "#E3E1DC", GROUP = "#DAD8D2", ROW = "⟦값:회색-2|글자⟧", CTRL = "⟦값:회색-3|글자⟧";
const tblRows = (rows) => `<div style="box-sizing:border-box;border:1px solid ${LBD};border-radius:⟦값:모서리-큰⟧px;background:⟦값:회색-1⟧;padding:4px 16px">${rows.map((r, i) => `<div style="display:flex;gap:12px;align-items:center;font-size:13px;line-height:1.6;padding:9px 0;${i < rows.length - 1 ? `border-bottom:1px solid ${ROW}` : ""}">${r.map((c, j) => `<span style="${j === r.length - 1 ? "flex:1;" : `width:${[96, 150, 0][j] || 120}px;flex:none;`}${j === 0 ? "font-weight:⟦값:굵기-700⟧;" : "color:⟦값:회색-8⟧;"}">${c}</span>`).join("")}</div>`).join("")}</div>`;
const sw = (css) => `<span style="display:inline-block;width:72px;height:0;${css};vertical-align:middle"></span>`;
const wide = (no, title, where, rule, body) => card(no, title, where, rule, body, true);

// 01 위계
const c01 = wide("01", "선 위계 — 4단계", "모든 화면 본문(표·캘린더·출결·보조창·카드 목록).", "선이 진할수록 큰 나눔. 한 화면에 같은 방향으로 나란히 보이는 선은 2단계까지만. 단계는 색 하나씩이고, 묶음 층(1·2·3단계)은 색이 아니라 선이 시작하는 위치로 나눔.",
  tblRows([
    ["단계", "굵기 · 색", "견본", "언제 쓰는지"],
    ["1 영역 경계", `1px 실선 ${AREA}`, sw(`border-top:1px solid ${AREA}`), "틀 구역 사이(사이드·헤드·본문·보조창·채팅), 표 머리 줄 위·아래, 보조창 머리 아래·저장 줄 위. 바탕색 차이와 함께 씀"],
    ["2 묶음 경계", `1px 실선 ${GROUP}`, sw(`border-top:1px solid ${GROUP}`), "묶음(학교·학년·요일 등)이 바뀌는 줄. 1단계 묶음은 줄 전체, 2·3단계는 그 묶은 칸부터 끝까지. 묶음 바탕 번갈이(⟦값:회색-1|글자⟧ / #F7F9FD)와 함께"],
    ["3 행 선", `1px 실선 ${ROW}`, sw(`border-top:1px solid ${ROW}`), "같은 묶음 안 줄 사이, 캘린더 시간 줄·날짜 칸 사이, 보조창 목록 줄 사이"],
    ["4 칸 구분", "선 없음", `<span style="font-size:12px;color:${G}">여백 16px</span>`, "표의 세로 칸 사이, 보조창 안 칸 사이, 카드 안 구역 사이. 여백과 글자 크기로만 나눔"],
  ].map((r, i) => i === 0 ? r.map((c) => `<span style="color:${G};font-weight:⟦값:굵기-500⟧">${c}</span>`) : r)) + ul([
    "<b>진한 순서: 묶음 경계(#DAD8D2) > 영역 경계(#E3E1DC) > 행 선(⟦값:회색-2|글자⟧)</b>. 영역 경계가 묶음보다 옅은 것은, 영역은 바탕색·여백이 함께 나누기 때문입니다(머리 줄 #F7F7F5, 보조창은 따로 떨어진 기둥). 표 안에서 눈에 먼저 들어와야 하는 것은 묶음입니다.",
    "지금 쓰는 #9E9B92 · #BDBAB2(묶음 1·2단계)와 #D5D3CD는 없애고 #DAD8D2 하나로 맞춥니다(대표 261208 결정: 묶음 경계는 #DAD8D2, 단축키 상자 테두리 #D3D1CA는 그대로). 묶음 층은 선이 시작하는 칸 위치로 이미 구분됩니다.",
    "세로선은 쓰지 않습니다(캘린더 날짜 칸·시간 축 경계만 예외로 행 선 색).",
  ]));

// 02 상태 선
const c02 = card("02", "상태 선 — 위계 밖, 항상 위", "선택·포커스·오류·확인 필요·방금 바뀜·현재 시각.", "상태 선은 위계 선 위에 덧그림(안쪽 그림자 또는 outline). 위계 선의 색·굵기를 바꾸지 않음.",
  tblRows([
    ["활성 줄", `2px ${A} 안쪽`, sw(`border-top:2px solid ${A}`), "보조창에 열린 줄 하나"],
    ["포커스", `1px ${A} + 3px ${RING} 링`, sw(`border-top:1px solid ${A};box-shadow:0 0 0 3px ${RING}`), "입력·칩·단추 키보드 포커스"],
    ["오류", `1px ${ERR}`, sw(`border-top:1px solid ${ERR}`), "고쳐야 하는 칸"],
    ["확인 필요", `1px ${WARN}`, sw(`border-top:1px solid ${WARN}`), "먼저 고침 충돌(C-P15)"],
    ["방금 바뀜", "2px #E8B44A 바깥", sw("border-top:2px solid #E8B44A"), "캘린더 블록 등(C-P15 04)"],
    ["현재 시각", "1px ⟦값:캘린더-지금선|글자⟧", sw("border-top:1px solid ⟦값:캘린더-지금선⟧"), "캘린더·출결 시간 축"],
  ]) + ul([
    "탭·입력 제목 밑줄 2px 파랑은 \"고름\" 표시라 상태 선으로 봅니다.",
    "한 칸에 상태 선은 하나만(우선순위: 오류 > 확인 필요 > 포커스 > 활성 > 방금 바뀜).",
  ]));

// 03 부품 테두리 · 점선
const c03 = card("03", "부품 테두리 · 점선", "누를 수 있는 부품과 카드·팝오버의 바깥 테두리.", "부품 테두리는 위계와 별개. 누르는 것은 진하게, 담는 것은 옅게. 점선은 \"아직 없는 자리\"에만.",
  tblRows([
    ["누르는 것", `1px ${CTRL}`, sw(`border-top:1px solid ${CTRL}`), "입력칸·보조 단추·칩·선택칸"],
    ["마우스 올림", "1px ⟦값:회색-5|글자⟧", sw("border-top:1px solid ⟦값:회색-5⟧"), "누르는 것 위에 올렸을 때"],
    ["담는 것", `1px ${AREA}`, sw(`border-top:1px solid ${AREA}`), "카드·팝오버(그림자와 함께)·보조창 기둥"],
    ["빈 자리", `1px 점선 ${CTRL}`, sw(`border-top:1px dashed ${CTRL}`), "추가 자리·아직 안 만든 칸·다른 관 수업"],
  ]) + ul([
    "점선을 시간 줄(30분 선)에 쓰지 않습니다 — 30분 선은 행 선 색의 실선이거나 없음.",
    "화면 본문을 차지하는 보기(표·캘린더·출결)는 열린 사각형: 바깥 옆 선·둥글기 없음(CalParts 13번). 카드·팝오버만 둥글기 8~12px.",
  ]));

// 04 표 전/후
const T = (rows, title) => `<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:12px;font-weight:⟦값:굵기-700⟧;color:⟦값:회색-8⟧">${title}</span><div style="width:520px;background:⟦값:회색-1⟧;border-top:1px solid ${AREA}">${rows}</div></div>`;
const hd = `<div style="display:flex;background:${BG};border-bottom:1px solid ${AREA}">${["학교", "학년", "이름", "상태"].map((h, i) => `<div style="width:${[110, 80, 150, 120][i]}px;padding:8px 12px;box-sizing:border-box;font-size:12px;font-weight:⟦값:굵기-500⟧;color:${G}">${h}</div>`).join("")}</div>`;
const tr = (c, line, from, bg, act) => { const ws = [110, 80, 150, 120]; let x = 0; for (let i = 0; i < from; i++) x += ws[i]; return `<div style="position:relative;display:flex;background:${bg || "⟦값:회색-1|글자⟧"};${act ? `box-shadow:inset 0 0 0 2px ${A};` : ""}"><div style="position:absolute;left:${x}px;right:0;top:0;border-top:1px solid ${line}"></div>${c.map((v, i) => `<div style="width:${ws[i]}px;padding:9px 12px;box-sizing:border-box;font-size:13px;${i < 2 ? "font-weight:⟦값:굵기-600⟧;color:⟦값:회색-8⟧;" : i === 2 ? "font-weight:⟦값:굵기-500⟧;" : `color:${G};`}">${v}</div>`).join("")}</div>`; };
const before = hd + tr(["서현중", "중2", "김서연", "재원"], ROW, 0) + tr(["", "", "고하준", "재원"], ROW, 2) + tr(["", "중3", "윤민준", "재원"], "#BDBAB2", 1, "⟦값:회색-1|글자⟧", true) + tr(["", "", "남궁도윤", "등록 보류"], ROW, 2) + tr(["한빛고", "고1", "권지우", "재원"], "#9E9B92", 0, "#F7F9FD") + tr(["", "", "강하은", "퇴원"], ROW, 2, "#F7F9FD");
const after = hd + tr(["서현중", "중2", "김서연", "재원"], ROW, 0) + tr(["", "", "고하준", "재원"], ROW, 2) + tr(["", "중3", "윤민준", "재원"], GROUP, 1, "⟦값:회색-1|글자⟧", true) + tr(["", "", "남궁도윤", "등록 보류"], ROW, 2) + tr(["한빛고", "고1", "권지우", "재원"], GROUP, 0, "#F7F9FD") + tr(["", "", "강하은", "퇴원"], ROW, 2, "#F7F9FD");
const c04 = wide("04", "전 · 후 — 묶은 표 (학교 › 학년)", "학생 표를 학교·학년으로 묶었을 때(C-S04).", "전: 묶음 층마다 다른 회색 3개 + 머리 선 + 행 선 + 활성 테두리 = 선 5종. 후: 묶음 경계 #DAD8D2 하나(층은 시작 위치), 행 선, 머리 선 — 위계 선 3종 + 상태 선 1종.",
  `<div style="margin-top:4px;background:${BG};border-radius:⟦값:모서리-큰⟧px;padding:20px;display:flex;gap:40px;flex-wrap:wrap">${T(before, "전 · 지금 앱")}${T(after, "후 · 위계 적용")}</div>` + ul([
    "후에서 한빛고 줄(1단계 바뀜)과 중3 줄(2단계 바뀜)은 같은 색이고, 선이 어디서 시작하는지(학교 칸부터 / 학년 칸부터)로 층을 읽습니다.",
    "활성 테두리(2px 파랑)는 위계 선 위에 덧그려서 아래 선 색이 바뀌어 보이지 않게 합니다.",
  ]));

// 05 캘린더 전/후
const cal = (hourC, halfCss, dayC, title) => { const hours = ["15:00", "16:00", "17:00", "18:00"]; let rows = ""; hours.forEach((h, i) => { rows += `<div style="display:flex;height:48px;position:relative;border-top:1px solid ${hourC}"><div style="width:56px;flex:none;font-size:11px;color:${G};padding:2px 8px;box-sizing:border-box">${h}</div>${[0, 1, 2, 3].map((d) => `<div style="flex:1;border-left:1px solid ${dayC};position:relative">${halfCss ? `<div style="position:absolute;left:0;right:0;top:24px;${halfCss}"></div>` : ""}${i === 1 && d === 1 ? `<div style="position:absolute;left:4px;right:4px;top:2px;height:68px;border-radius:6px;background:${INFOB};color:${INFO};font-size:11px;font-weight:⟦값:굵기-500⟧;padding:4px 6px;box-sizing:border-box;z-index:⟦값:층-겹침⟧">16:00 수학 A반</div>` : ""}</div>`).join("")}</div>`; }); return `<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:12px;font-weight:⟦값:굵기-700⟧;color:⟦값:회색-8⟧">${title}</span><div style="width:420px;background:⟦값:회색-1⟧;border-top:1px solid ${AREA}"><div style="display:flex;background:${BG};border-bottom:1px solid ${AREA}"><div style="width:56px"></div>${["월", "화", "수", "목"].map((d) => `<div style="flex:1;padding:6px 8px;font-size:12px;font-weight:⟦값:굵기-500⟧;color:${G}">${d}</div>`).join("")}</div>${rows}<div style="position:relative;height:0"><div style="position:absolute;left:56px;right:0;top:-110px;border-top:1px solid ⟦값:캘린더-지금선⟧"></div></div></div></div>`; };
const c05 = card("05", "전 · 후 — 캘린더 (주)", "Sched·Attendance·CalParts 시간 축.", "시간 줄·날짜 칸 = 행 선. 30분 선은 없음. 머리 아래 = 영역 경계. 현재 시각만 상태 선.",
  `<div style="margin-top:4px;background:${BG};border-radius:⟦값:모서리-큰⟧px;padding:16px;display:flex;flex-direction:column;gap:16px">${cal(ROW, "border-top:1px dashed #8D8A82", "⟦값:회색-2|글자⟧", "전 · 날짜 칸 ⟦값:회색-2|글자⟧, 30분 점선 #8D8A82")}${cal(ROW, "", ROW, "후 · 시간·날짜 모두 ⟦값:회색-2|글자⟧, 30분 선 없음")}</div>`);

// 06 보조창 전/후
const aside = (title, secLine, footLine, divs) => `<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:12px;font-weight:⟦값:굵기-700⟧;color:⟦값:회색-8⟧">${title}</span><div style="width:250px;height:300px;box-sizing:border-box;display:flex;flex-direction:column;background:⟦값:회색-1⟧;border-left:1px solid ${AREA}"><div style="padding:14px 16px;border-bottom:1px solid ${AREA};⟦값:글자꼴-소제목⟧">김서연<div style="⟦값:글자꼴-세부설명⟧;color:${G}">학생 · 중2</div></div><div style="flex:1;padding:12px 16px;display:flex;flex-direction:column;gap:10px;font-size:12px;color:${G}"><div>학교 · 서현중</div>${divs ? `<div style="height:1px;background:${secLine}"></div>` : ""}<div>연락처 · 010-0000-0012</div>${divs ? `<div style="height:1px;background:${divs}"></div>` : ""}<div>수강 2건</div></div><div style="padding:12px 16px;border-top:1px solid ${footLine};font-size:12px;color:${G}">저장됨 · 방금</div></div></div>`;
const c06 = card("06", "전 · 후 — 보조창", "학생·일정·출결 보조창(C-P03b 틀).", "머리 아래·저장 줄 위 = 영역 경계. 안쪽 칸 사이는 선 없이 여백(4 칸 구분). 목록 줄이 이어질 때만 행 선.",
  `<div style="margin-top:4px;background:${BG};border-radius:⟦값:모서리-큰⟧px;padding:16px;display:flex;gap:20px">${aside("전 · 구분선 2종 섞임", AREA, ROW, ROW)}${aside("후 · 영역 경계 2곳만", AREA, AREA, "")}</div>`);

// 07 지금 쓰는 선
const c07 = wide("07", "지금 디자인 파일에 쓰인 선 (주요 7개 파일)", "Screens · Sched · Attendance · TableParts · CalParts · FormParts · C-P14. 다시 세기: node tools/parts/line-audit.cjs <파일들>", "개수는 파일 안 나온 횟수(반복 칸은 템플릿 한 번). 굵게 = 위계와 어긋남.",
  tblRows([
    ["굵기 · 색", "종류", "개수", "쓰는 곳"],
    [`1px ${CTRL}`, "테두리", "153", "입력·단추·칩(부품 테두리) — 맞음"],
    [`1px ${ROW}`, "위·아래·왼쪽", "103", "행 선 — 맞음. 단 Sched·CalParts 날짜 칸 왼쪽 선 일부"],
    [`1px ${AREA}`, "테두리·위·아래·오른쪽·왼쪽", "171", "카드·영역 경계 — 맞음"],
    [`1px dashed ${CTRL}`, "테두리", "25", "빈 자리·추가 자리 — 맞음"],
    ["<b>1px #9E9B92 · #BDBAB2 · #DAD8D2 · #D5D3CD</b>", "위(묶음)", "4종", "<b>묶음 층마다 다른 회색 → #DAD8D2 하나</b>"],
    ["<b>1px ⟦값:회색-2|글자⟧</b>", "왼쪽·점선 위", "3", "<b>캘린더 날짜 칸·30분 → ⟦값:회색-2|글자⟧ / 없음</b>"],
    ["<b>1px dashed #8D8A82</b>", "위", "2", "<b>시간 줄 점선 → 행 선 실선 또는 없음</b>"],
    ["<b>1.5px 파랑</b>", "테두리", "2", "<b>검색칸 열림·체크박스 → 1px 파랑 + 3px 링(포커스)</b>"],
    ["<b>3px 파랑 왼쪽</b>", "제목 띠", "1", "<b>팝오버 묶음 제목 → 띠 없이 글자 굵기만</b>"],
    [`2px ${A}`, "테두리·밑줄·outline", "10", "활성·고름·포커스 — 상태 선, 맞음"],
    ["1px ⟦값:빨강-7⟧ · ⟦값:캘린더-지금선|글자⟧ · ⟦값:초록-6⟧", "테두리·위", "12", "오류·현재 시각·전체 출석 단추 — 상태 선, 맞음"],
  ].map((r, i) => i === 0 ? r.map((c) => `<span style="color:${G};font-weight:⟦값:굵기-500⟧">${c}</span>`) : r)));

// 08 어긋난 곳
const c08 = wide("08", "어긋난 곳 — 고칠 목록 (수정은 앱 화면 세션)", "지금 화면 파일. 줄 번호는 261208 main 기준.", "파일 · 위치 · 지금 값 → 바꿀 값.",
  tblRows([
    ["파일", "위치", "지금 → 바꿀 값"],
    ["Screens", "1459 묶음 경계 lay(...)", "['#9E9B92','#BDBAB2','#DAD8D2'][dk] → 모두 '#DAD8D2' (시작 위치 계산은 그대로)"],
    ["Screens", "1459 lc", "'#D5D3CD' → '#DAD8D2'"],
    ["Screens", "134 검색칸 열림", "border:1.5px solid 파랑 → 1px solid 파랑 + box-shadow 0 0 0 3px #DCE5F8"],
    ["Screens", "177 팝오버 묶음 제목", "border-left:3px solid 파랑 → 없음(글자 12px 700 그대로)"],
    ["Screens", "346 안내 상자", "border 1px #D5DEF3 → 없음(바탕 #EEF2FB만) 또는 1px #E3E1DC"],
    ["Sched", "192 날짜 칸 왼쪽", "1px ⟦값:회색-2|글자⟧ → 1px ⟦값:회색-2|글자⟧"],
    ["CalParts", "100 날짜 칸 왼쪽", "1px ⟦값:회색-2|글자⟧ → 1px ⟦값:회색-2|글자⟧"],
    ["Attendance", "158 시간 줄", "1px dashed #8D8A82 → 1px solid ⟦값:회색-2|글자⟧(또는 없음)"],
    ["Attendance", "161 30분 줄", "1px dashed ⟦값:회색-2|글자⟧ → 없음"],
    ["CalParts", "122 견본 시간 줄", "1px dashed #8D8A82 → 1px solid ⟦값:회색-2|글자⟧"],
    ["TableParts", "07 묶음 규칙 글", "\"1단계 #9E9B92 · 2단계 #BDBAB2 · 3단계 #DAD8D2\" → \"모든 층 #DAD8D2, 층은 시작 위치로\" (이 세션이 고침)"],
    ["보조창들", "Screens·Sched 구분 div", "칸 사이 1px ⟦값:회색-2|글자⟧/#E3E1DC div → 없음(여백 16px), 머리 아래·저장 줄 위만 #E3E1DC"],
  ].map((r, i) => i === 0 ? r.map((c) => `<span style="color:${G};font-weight:⟦값:굵기-500⟧">${c}</span>`) : r)));

const TL = require("./sheet-tail.cjs");
const tl = TL.tail({ id: "C-P17", no: ["09", "10"], title: "선 값 이름 — values.json",
  sources: ["tools/parts/values/values.json — 색(회색-N · 파랑-N · 빨강-N · 주황-N) · 버림(합쳐진 옛 색 → 남은 이름)", "엔진 마크업 tools/menus/parts/core/02-markup.txt · 틀 tpl/*.html — 선 색은 '값:이름' 이름표로 쓰이고 조립 때 값으로 바뀜(inject-hook.cjs)", "tools/parts/line-audit.cjs — 디자인 파일의 선(border · outline · 안쪽 그림자)을 모아 세는 검사 도구"],
  check: [{ file: "tools/parts/values/values.json" }, { file: "tools/parts/line-audit.cjs" }],
  notAvail: ["선 위계는 규칙 장 — 받는 부품 함수 없음. 앱에서는 값 이름(회색-2 · 회색-3 …)으로만 쓰임. 영역 경계 · 묶음 경계 · 현재 시각선을 이 장의 3색 위계로 따로 이름 붙인 값은 values.json에 없음"],
  note: "이 장이 정한 선 색 중 값 파일에 이름이 있는 것만 적음. 값 파일 '버림' 표는 옛 영역 경계 색을 회색-2로, 옛 묶음 경계 색을 회색-3으로 합쳐 둠 — 이 장 01의 3색 위계(영역 · 묶음 · 행)와 값 층의 2색이 다름(대표 확인 필요).",
  vals: [
    ["회색-2", "값 이름", "값:회색-2 이름표", "행 선 — 같은 묶음 안 줄 사이 · 캘린더 시간 줄 · 보조창 목록 줄 사이(1px 실선). 옛 영역 경계 색도 이 이름으로 합쳐짐(버림 표)"],
    ["회색-3", "값 이름", "값:회색-3 이름표", "누르는 것의 테두리(입력칸 · 보조 단추 · 칩) · 빈 자리 점선. 옛 묶음 경계 색도 이 이름으로 합쳐짐(버림 표)"],
    ["회색-5", "값 이름", "값:회색-5 이름표", "마우스 올림 테두리(누르는 것 위에 올렸을 때)"],
    ["파랑-7", "값 이름", "값:파랑-7 이름표", "활성 줄 · 포커스 · 고름 선(상태 선). 학원 스킨을 따르는 강조는 강조 묶음 변수"],
    ["빨강-7", "값 이름", "값:빨강-7 이름표", "오류 선(고쳐야 하는 칸)"],
    ["주황-7", "값 이름", "값:주황-7 이름표", "확인 필요 선(먼저 고침 충돌)"],
    ["버림", "표", "{ 옛 색 → 남은 이름 }", "values.json 버림 칸: 합쳐 없앤 색이 어느 이름으로 갔는지. 선 색을 새로 쓰기 전에 여기서 이름을 찾음"],
    ["line-audit 파일들", "목록", "node tools/parts/line-audit.cjs <파일들>", "세는 대상(.dc.html). 없으면 project/의 모든 .dc.html. 센 종류 = 굵기 · 모양(실선/점선) · 색 · 방향"],
  ] });

L.fs.writeFileSync(process.argv[2], page("C-P17 · 선 위계", "C-P17 · 선 위계 — 영역 · 묶음 · 행 · 칸 + 상태 선", "선은 \"나눔이 클수록 진하게\". 위계 선 3색(#E3E1DC · #DAD8D2 · ⟦값:회색-2|글자⟧) + 칸은 선 없이 여백. 선택·포커스·오류 같은 상태 선은 위계 밖에서 덧그립니다. 부품 테두리(누르는 것 ⟦값:회색-3|글자⟧)와 점선(빈 자리)도 따로. 열린 사각형 규칙은 CalParts 13번.", [c01, c02, c03, c04, c05, c06, c07, c08, tl].join("\n"), process.argv[3] || 3000));
console.log("ok");
