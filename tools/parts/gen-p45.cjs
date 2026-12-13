// node gen-p45.cjs <out> [높이] — C-P45 끼워 보기(aside.embed) · 확인창 확장(impact · goMenu) 입력 값 규격 (2-1-31, 대표 261213 "부품에 집중")
// 코드 = 보조창 lib `tools/menus/parts/aside-lib.js` embedDecl(선언 → 공용 embedVals가 읽는 꼴) · 확인창 lib `tools/menus/parts/confirm-lib.js` asBtns(impact · goMenu). 마크업은 기존 aside-embed.html · confirm-box.html 그대로(새 마크업 없음).
const L = require("./parts-lib2.cjs");
const { G, card, ul, note, well, tbl, page } = L;
const m = (t) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px">${t}</span>`;

const c01 = card("01", "끼워 보기 — 입력 값 규격", "보조창 탭 안에 '다른 화면 저장을 이 사람(반)으로 거른 읽기 목록'을 끼움. 명세 `aside.embed = { '<탭 이름>': 선언 }` 한 칸(없는 탭은 그대로).",
  "손글 `em(r, c, tab)`이 있으면 그것이 먼저, 그 탭이 null이면 embed 선언으로. 선언은 읽기 전용(줄 추가 · 고침 없음 — 그런 탭은 손글 em 그대로). 줄을 누르면 보조창 안 상세 + ‹ 돌아가기(공용 embedVals 그대로).",
  tbl(["선언 칸", "뜻 · 값 꼴", "없으면"], [
    [m("src"), "읽을 곳. <code>'screen:<메뉴 id>'</code> = 그 메뉴 화면 저장(scrRows 한 길 — SCRC에 칸 이름표가 있는 메뉴만), <code>'ls:<저장 열쇠>'</code> = localStorage 열쇠의 줄 배열", "필수(없으면 탭 없음)"],
    [m("where"), "{ 칸 이름: '$row.칸' | 글 } — 모두 같아야 보임. <code>$row.칸</code> = 지금 연 줄의 칸. 줄 칸이 배열(예: 학생 여럿)이면 그 안에 있으면 맞음. <b>값이 비면 줄 없음</b>(전부 보이지 않음)", "거르지 않음"],
    [m("t · unit · none · id"), "목록 이름 · 개수 단위 · 빈 글 · 모양 고름 상태 열쇠", "'' · 건 · 없습니다 · emb:<src>"],
    [m("kinds"), "['list' | 'card' | 'table' | 'check' | 'cal' | 'chart'] — 공용 embedVals 그대로", "['list']"],
    [m("sort"), "'날짜'(오름) · '-날짜'(내림) — 칸 글자 기준", "원래 순서"],
    [m("max"), "보이는 줄 수 한도", "60"],
    [m("line"), "{ t, s, b, tone } — 글 속 <code>{칸}</code> 자리를 줄 값으로 채움. b = 배지 글, tone = { 배지 글: 옵션 색 이름 } (예 { 상: '초록' })", "t = '{이름}'"],
    [m("detail"), "['칸', …] — 줄 누르면 상세에 보일 칸 목록(이름 · 값 쌍)", "표 칸 목록"],
    [m("menu"), "{ at, f, tab } — 개별 페이지에서 그 메뉴 화면을 그대로 끼움. f 안 <code>$row.칸</code> 채움", "보조창만"],
  ], [150, 350, 120]) + `<div style="height:8px"></div>` + note("전체 모양 = 공용 embedVals(`card-lib.js`) 그대로 — 새 마크업 없음. 줄 앞 네모 글자 = line.t 첫 글자(날짜 같은 숫자로 시작하면 보기 안 좋으니 t에 이름 · 수업)."));

const c02 = card("02", "확인창 확장 — 입력 값 규격", "단추줄 `confirm` · 줄 없이 여는 `openConfirm`이 같이 쓰는 선언(confirm-lib `asBtns`). 새 키는 impact · goMenu 둘 — 나머지는 이미 있음.",
  "새 키가 없으면 확인창은 전과 같음. impact는 '이 일이 일으키는 것' 목록 아래에 같은 줄 모양(점 + 글 + 작은 숫자)으로 붙고, goMenu는 취소 왼쪽 보조 단추(누르면 창을 닫고 그 메뉴로).",
  tbl(["선언 칸", "뜻 · 값 꼴", "상태"], [
    [m("lines"), "[{ t, s?, dot? }] 이 일이 일으키는 것", "이미 됨"],
    [m("okOff"), "글이면 확인 단추를 막고 그 글을 사유로 보임", "이미 됨"],
    [m("warn · warnList"), "경고 글 한 줄 · [{ who, why }] 확인할 건", "이미 됨"],
    [m("fields"), "입력 칸 [{ id, label, kind, v, opts, ph, req, … }] → 공용 fieldMake (요청 이름 forms)", "이미 됨"],
    [m("pv (단추줄 K.pv)"), "{ t, lines, note } 단추 줄 위 미리보기 (요청 이름 preview)", "이미 됨"],
    [m("test"), "참이면 '시험 모드 — 실제로는 발송하지 않고 발송 이력에만 남깁니다' 안내", "이미 됨"],
    [m("impact"), "[{ t, n, unit? } | { t, s }] — lines 뒤에 붙는 영향 줄. 점 색 = 옵션 '주황' 글자색(이름으로)", "<b>더함</b>"],
    [m("goMenu"), "{ t, at } — 보조 단추(t 글, at = '#/큰메뉴/메뉴'). extra와 같이 쓰면 extra 뒤", "<b>더함</b>"],
  ], [150, 360, 110]));

const c03 = card("03", "키 표 — 이미 됨 · 부품에 더함 · 엔진 일", "요청 원문 키(메뉴 2-3-22)를 앱 코드와 대조한 결과.",
  "엔진 일 = 값 · 부품 밖(칸 이름표 · 저장 열쇠 · 줄 편집)이라 이 부품이 맡지 않음.",
  tbl(["키", "판정", "근거"], [
    [m("embed.src screen:/ls:"), "더함", "손글 em이 scrRows · recL 등을 직접 부르던 것 → embedDecl 한 곳"],
    [m("embed.where"), "더함", "손글 em마다 `.filter(x => x.stu.includes(...))`를 다시 씀"],
    [m("embed.sort · detail"), "더함", "손글 em 안 sort · detail 함수 — 선언 칸 이름으로"],
    [m("embed.kinds · menu"), "이미 됨", "embedVals E.kinds · E.menu 통과"],
    [m("embed.src = 새 메뉴 id"), "엔진 일", "card-lib `SCRC()` 칸 이름표 한 줄 + regress ID 표(대조) 필요 — 지금 8곳(examstd · taskstd · slogstd · paystd · staffstd · leavestd · todostd · planstd)"],
    [m("embed 줄 추가 · 고침"), "엔진 일", "E.add · E.edit · E.grid는 손글 em 그대로(읽기 전용 선언만)"],
    [m("confirm.lines · okOff · warn · test"), "이미 됨", "asBtns 값 cfLn · cfOkDis · cfWarn · cfTestOn"],
    [m("confirm.forms · preview"), "이미 됨", "fields(fieldMake) · 단추줄 K.pv"],
    [m("confirm.impact · goMenu"), "더함", "confirm-lib 안 두 칸 — 마크업 그대로(cfLn · cfX 값으로)"],
  ], [190, 80, 330]));

const c04 = card("04", "쓰는 곳", "손글 em이 같은 일을 하는 곳(옮기기는 각 메뉴 몫 — 이 장은 부품까지).",
  "명세 예: <code>aside: { tabs: ['정보','기록'], embed: { '기록': { src: 'screen:slogstd', where: { 학생: '$row.name' }, t: '학습 기록', sort: '-날짜', line: { t: '{수업}', s: '{날짜} · {나간 단원}', b: '{평가}', tone: { 상: '초록', 중: '파랑', 하: '주황' } }, detail: ['교재','나간 단원','과제','평가','내용'] } } }</code>",
  tbl(["메뉴 · 탭", "지금", "embed로 옮길 때"], [
    ["학생 › 기록(학습)", "stuEm(stuSlogOf)", "src screen:slogstd · where 학생 = $row.name"],
    ["수업 › 출결 · 이 학생", "attEm(attData)", "kinds check · cal은 손글 유지(체크 편집)"],
    ["보고안내 › 발송 · 같은 학생", "snEm(snL)", "src ls:… · where stu ∋ 학생"],
    ["학생 › 상담 · 이전 상담", "cnEm(recL)", "where 학생 · sort -날짜"],
    ["루틴 · 학생 체크", "rtEm(rtStu)", "엔진 계산 줄 — 손글 유지"],
    ["설정 › 연동 · 키 받는 곳", "igEm(r.how)", "줄 자기 안 목록 — 손글 유지"],
  ], [180, 150, 270]));

L.fs.writeFileSync(process.argv[2], page("C-P45 · 끼워 보기 · 확인창 확장", "C-P45 · 끼워 보기 · 확인창 확장", "보조창 탭에 다른 화면 읽기 목록을 선언으로 끼우고(aside.embed), 확인창에 영향 줄 · 메뉴 이동 단추를 더함(impact · goMenu).", [c01, c02, c03, c04].join(""), +process.argv[3] || undefined));
console.log("ok");
