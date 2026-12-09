// node gen-p37.cjs <out> [height] — C-P37 공용 표 보기 · 캘린더 (앱에서 그대로 뜬 DOM, 대표 261209)
// 원본 조각 = tools/parts/p37/*.html : 앱(docs/app/lib.html · cal.html, 1440×900)에서 렌더된 DOM을 계산된 CSS 그대로 인라인해 뜬 것.
// 같은 style 묶음은 클래스(.q37-N)로 한 번만 적어 용량을 줄임. 글 · 숫자 · 색은 앱 그대로(예시 데이터).
const L = require("./parts-lib2.cjs");
const { A, G, BG, card, ul, well, st, note, tbl, page } = L;
const fs = require("fs"), path = require("path");
const DIR = path.join(__dirname, "p37");
const css = new Map();
const S = (n) => {
  const h = fs.readFileSync(path.join(DIR, n + ".html"), "utf8");
  return `<div class="p37" style="display:contents">` + h.replace(/ style="([^"]*)"/g, (m, s) => {
    if (!css.has(s)) css.set(s, "q37-" + css.size.toString(36));
    return ` class="${css.get(s)}"`;
  }) + `</div>`;
};
const row = (...xs) => `<div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap">${xs.join("")}</div>`;

// ---------- 01 레이아웃 단추 · 탭 아이콘 ----------
const c01 = card("01", "레이아웃 단추 · 탭 아이콘", "표 화면 도구 줄(보기 설정을 켜면 나오는 줄) 맨 끝 [레이아웃] 단추와 보기 탭 앞 아이콘. 학생 · 라이브러리 · 일정 등 공용 표를 쓰는 모든 화면.",
  "아이콘 = 지금 보기 방식 모양(표 · 카드 · 목록 · 캘린더). 보기 방식을 바꾸면 단추와 지금 탭 아이콘이 함께 바뀜. 그룹화가 켜지면 [그룹화 n] 옅은 주황 바탕.",
  well([
    st("표", row(S("btn-layout-table"), S("tab-table"))),
    st("카드", row(S("btn-layout-card"), S("tab-card"))),
    st("목록", row(S("btn-layout-list"), S("tab-list"))),
    st("캘린더", row(S("btn-layout-cal"), S("tab-cal"))),
    st("그룹화 켬", S("btn-group-on")),
  ].join(""), true) + ul([
    "단추 높이 30 · 아이콘 14 + 글 13px. 표 = 격자 · 카드 = 네 칸 · 목록 = 줄 셋 · 캘린더 = 달력.",
    "근거: project/Library.dc.html 1445(레이아웃 단추 아이콘 = 보기 방식 mode 0~3).",
  ]));

const c01b = card("02", "도구 줄 — 일정(캘린더)", "보기 설정 단추를 켰을 때 탭 줄 아래에 나오는 줄. 일정 표준 페이지(app/cal.html).",
  "필터 · 정렬 · 그룹화 · 숨기기 · 레이아웃. 오른쪽 끝 정렬, 바뀐 것이 있으면 왼쪽에 초기화 · 저장.",
  well(st("일정 · 캘린더 보기", `<div style="width:530px;overflow:hidden"><div style="margin-left:-289px">${S("toolrow-cal")}</div></div>`), true) + note("폭 819(채팅 열린 1440 화면 본문 폭) 중 오른쪽 530만 보임 — 줄은 오른쪽 정렬."));

// ---------- 02 카드 표지 세 모양 ----------
const c02 = card("03", "카드 표지 세 모양", "공용 표의 카드 보기(라이브러리 기본 = 세로 3:4, 학생 = 정사각). 보기 설정 '표지 모양'에서 고름.",
  "정사각 1:1 = 흰 상자 하나에 표지(첫 글자 동그라미) + 글. 가로 16:9 · 세로 3:4(그림 없음) = 책 표지 꼴 — 제목은 위, 속성은 표지 안 아래쪽부터(제목이 표지 안이면 속성도 표지 안). 테두리 없이 그림자, 표지 색 = 명세 cover(과목 · 학년 색).",
  well([
    st("정사각 1:1", row(S("card-11-a"), S("card-11-b"))),
    st("가로 16:9", row(S("card-169-a"), S("card-169-b"))),
    st("세로 3:4", row(S("card-34-a"), S("card-34-b"))),
  ].join(""), false) + ul([
    "카드 폭 = 크기 설정에 고정(작게 150 · 보통 190 · 크게 250), 남는 폭은 줄 끝에 비움. 제목 자리 = 표지에 · 아래에 · 둘 다(보기 설정).",
    "속성은 표시 순서대로 3개까지('외 n칸' 줄 없음). 숫자 칸 = 값 막대(글 옆 6px 막대, 보이는 줄 중 가장 큰 값 = 100%).",
    "낮은 표지(가로 16:9)에서 넘치면 제목 · 위 · 아래 글은 지키고 속성 줄은 들어가는 만큼 통째로(줄 중간이 잘리지 않게).",
    "정보 줄 = 제목 · 그림 열을 뺀 열(표지에 쓴 위 · 아래 글자 칸도 뺌). 날짜 칸은 이름을 앞에(\"들인 날 2026.03.02\").",
    "근거: project/Library.dc.html cardImgOf · nvw(ar) · 명세 cardAr. 앱 화면 = app/lib.html 쓰는 중 탭.",
  ]), true);

// ---------- 03 카드 그림 ----------
const c03 = card("04", "카드 그림 넣기", "카드 · 목록 줄에 그림 파일을 끌어다 놓을 때, 보기 설정 '표지 그림'을 켠 화면(명세 cardImg).",
  "그림이 없으면 색 표지(빈 표지), 파일을 끌어 오면 카드 둘레 점선(주 색), 놓으면 긴 변 800px JPEG로 줄여 표지 = 그림. 제목 · 속성은 보기 설정 자리 그대로 — 표지 안이면 그림 위에 흰 글자 + 위 · 아래를 어둡게 한 글자 막 한 장(그림 색과 상관없이 읽힘, 대표 261209). 정사각 1:1은 그림만. 채우기 = 꽉 채움(가장자리 잘림) · 맞추기 = 그림 전체.",
  well([
    st("빈 표지(그림 없음)", S("card-34-a")),
    st("끌어 놓는 중 — 점선", S("card-34-drag")),
    st("그림 · 채우기", S("card-34-img")),
    st("그림 · 맞추기", S("card-34-img-fit")),
    st("그림 · 정사각 1:1", S("card-11-img")),
    st("그림 · 가로 16:9", S("card-169-img")),
    st("연 줄 + 마우스 올림(유리 고르기 · 메뉴 단추)", S("card-34-open-hover")),
  ].join(""), false) + ul([
    "고르기 · 메뉴 단추 = 흐린 유리(흰 55% + blur 8 · 흰 1px 테두리) 28px · 체크 16 · 점 18. 나타날 때 표지 글자는 밀리지 않고 위에 겹쳐 뜸. 목록 보기에서는 유리 바탕 없음.",
    "그림과 아이콘은 따로 — 그림을 넣어도 줄 아이콘은 그대로, 아이콘 고르기에서 '표지 그림으로'를 골라야 아이콘도 그림.",
    "보조창의 표지 그림 블록(넣기 점선 · 바꾸기 · 빼기)은 공용 보조창 부품(보조창 공용 기준 과제) 몫이라 여기 없음.",
    "그림 = 예시로 만든 파란 그림(\"예시 표지\"). 근거: Library.dc.html imgDrop · cardImgOf, 규칙 문서 '그림' 줄.",
  ]), true);

// ---------- 04 보기 설정(표 · 카드 · 목록) ----------
const c04 = card("05", "보기 설정 — 표 · 카드 · 목록", "도구 줄 [레이아웃]을 누르면 열리는 팝오버. 보기 방식에 따라 아래 칸이 바뀜.",
  "보기 방식 셋(일정은 캘린더까지 넷) 아래에 그 방식의 칸. 바꾸면 바로 보이고, 바닥에 '보기 방식이 바뀌었습니다' + 초기화 · 저장.",
  well([
    st("표", S("pop-layout-table")),
    st("카드", S("pop-layout-card")),
    st("목록 — 앞 칸 들인 날", S("pop-layout-list-C")),
    st("목록 — 값 막대 단원 수", S("pop-layout-list-E")),
  ].join(""), false) + ul([
    "폭 360 · 겹침 100. 표 = 행 높이 · 긴 글. 카드 = 카드 크기 · 표지 그림 · 그림 맞춤 · 표지 모양 · 제목 자리 · 표지에 쓸 칸. 목록 = 앞 칸 · 값 막대.",
  ]), true);

// ---------- 05 목록 다섯 모양 ----------
const c05 = card("06", "목록 다섯 모양", "공용 표 목록 보기(보기 방식 3번째). 카드 자료를 한 줄로.",
  "자료가 모양을 정함(lstCfg): A 기본(아이콘 칩) · B 날짜 아닌 값으로 묶음(위 제목줄 + 개수) · C 앞 칸 날짜(색 막대) · D 날짜 칸 하나로 묶음 → 왼쪽 날짜 칸(캘린더 목록 꼴) · E 값 막대(막대 + 값 + 비율, 속성 숨김).",
  well([
    st("A 기본", S("list-A")),
    st("C 앞 칸 = 들인 날", S("list-C")),
    st("E 값 막대 = 단원 수", S("list-E")),
    st("B 과목으로 묶음", S("list-B")),
    st("B + C 묶음 + 앞 칸 날짜", S("list-BC")),
    st("D 들인 날로 묶음 → 왼쪽 날짜 칸", S("list-D")),
  ].join(""), false) + ul([
    "줄 = [왼쪽 칸][앞 칸][표시][제목][속성][오른쪽]. 표시 = 앞 칸이 있으면 색 막대(bar), 없으면 아이콘 칩(chip). D의 날짜는 올해가 아니면 연도까지.",
    "묶음은 그룹화(1~3단계) — B는 그룹화 팝오버, D는 날짜 열 머리 메뉴 '그룹화'(날짜 칸은 그룹화 팝오버 목록에 없음).",
    "근거: Library.dc.html lstCfg · lstRow, 규칙 문서 '목록 다섯 모양'(시안 261209-v3공통틀표\\결과\\목록-시안.html).",
  ]), true);

// ---------- 06 줄 아이콘 고르기 · 보조창 머리 아이콘 ----------
const c06 = card("07", "줄 아이콘 고르기 · 보조창 머리 아이콘", "보조창 머리 왼쪽 아이콘(48)을 누를 때 — 명세 icon 성격 '원본'(사람이 고름)인 화면(라이브러리).",
  "12모양(책 · 연필 · 별 · 사람 · 학사모 · 시계 · 깃발 · 실험 · 음표 · 계산 · 지구 · 하트) + 그림으로(그림이 없으면 '표지 그림 넣고 쓰기') + 처음 모양으로. 고른 모양은 옅은 파랑 바탕 + 주 색.",
  well([
    st("고르기 창 — 처음 모양", S("pop-icon")),
    st("별을 고른 뒤", S("pop-icon-star")),
    st("표지 그림이 있는 줄", S("pop-icon-hasimg")),
    st("머리 — 처음 모양(과목 색 + 책)", S("aside-head-ini")),
    st("머리 — 별", S("aside-head-star")),
    st("머리 — 그림", S("aside-head-img")),
  ].join(""), false) + ul([
    "창 폭 284 · 4px 띄워 아이콘 아래 · 겹침 301(보조창 위). 모양 칸 = 표 ICOS() 12개(앱 path 그대로).",
    "바꾸면 알림 \"○○ 아이콘을 바꿨습니다 · 되돌리기\". 줄 값 icon = 모양 이름 | 'img' | 비움(hooks.icoSet).",
    "근거: Library.dc.html ICOS · icoOf(1229-1246). 보조창 머리 나머지(제목 · 정보 줄 · 닫기)는 공용 보조창 부품 몫.",
  ]), true);

// ---------- 07 캘린더 위 줄 ----------
const c07 = card("08", "캘린더 위 줄", "캘린더 보기 맨 위. 일정 표준 페이지(app/cal.html).",
  "‹ 기간 › · 오늘 | 범례(학원 · 수업 · 학사 · 할 일 색 칩) · 모양 단추(목록 · 주간 · 월간 · 연간). 기간 글은 모양마다 다름(월간 2026년 12월 · 주간 2026.12.06 – 12.12).",
  well([
    st("월간", S("cal-bar-month")),
    st("주간", S("cal-bar-week")),
    st("목록", S("cal-bar-list")),
    st("연간", S("cal-bar-year")),
    st("범례", S("cal-legend")),
    st("모양 단추", S("cal-views-month")),
  ].join(""), false) + ul([
    "모양 단추를 눌러도, 보기 설정 '캘린더 모양'에서 골라도 같음(보기 값 cv).",
    "근거: project/SchedStd.dc.html(일정 명세) · Library.dc.html nvw(cv · cd · cr · cmd · cw · cy · cws).",
  ]), true);

// ---------- 08 캘린더 네 모양 ----------
const c08 = card("09", "캘린더 네 모양", "공용 표 보기 방식 4 = 캘린더. 일정 화면 기본 = 월간.",
  "같은 줄 자료를 날짜에 놓음. 목록 = 날짜별 줄 · 주간 = 시간 칸(시간 없음 줄 + 시간대) · 월간 = 달 격자(앞뒤 달 흐림 · 오늘 동그라미 · 공휴일 빨강) · 연간 = 12달 작은 달력.",
  well([
    st("월간", S("cal-month")),
    st("주간", S("cal-week")),
    st("목록", S("cal-list")),
    st("연간", S("cal-year")),
  ].join(""), false) + ul([
    "1440 · 채팅 열림 본문 폭(763)에서 뜬 모양. 일정 색 = 범례 색(학원 · 수업 · 학사 · 할 일).",
    "근거: 커밋 3511452 캘린더 표준 + 19d944e 일정 표시 = 부품표 규칙(종일 바탕만 · 기간 띠 · 시각 점) + 7e2f140 여러 날 막대(app/cal.html, 일정 명세 SchedStd).",
  ]), true);

// ---------- 여러 날 막대 · 끌어 옮기기(cal-std 7e2f140) ----------
const c08b = card("10", "캘린더 — 여러 날 막대 · 끌어 옮기기 · 늘리기", "여러 날 일정이 있는 주(월간 주 줄 · 주간 '시간 없음' 줄), 일정을 끌어 다른 날 · 시간에 놓을 때.",
  "여러 날 일정 = 이어진 막대 하나(월간은 주 줄마다 끊어 그림, 주간은 '시간 없음' 줄). 끌기 = 5px 넘게 움직이면 끌기, 그 아래면 누름(보조창 열림). 놓는 곳에 따라 날짜만 · 날짜와 시간 · 하루 종일로 바뀜.",
  well([
    st("월간 — 하루 일정 끄는 중(18일 칸 점선)", S("cal-drag-month")),
    st("월간 — 여러 날 막대 끄는 중(놓일 칸들 점선)", S("cal-drag-month-bar")),
    st("주간 — 시간 칸에 끄는 중(점선 미리 보기 + 시각)", S("cal-drag-week")),
    st("월간 — 막대 끝을 잡아 늘리는 중(늘어날 칸들 점선)", S("cal-resize-month")),
    st("주간 — 시간 블록 아래를 잡아 늘리는 중(10:00–12:00)", S("cal-resize-week")),
    st("고른 일정 — 테두리가 띠 위", S("cal-selected-bar")),
  ].join(""), false) + ul([
    "막대: 높이 20 · 줄 간격 23(겹치면 아래 줄로) · 띠 3px와 둥근 모서리는 시작 칸에만, 이어지는 쪽은 칸 끝까지 붙임 · 하루 일정 칩은 막대 아래.",
    "끄는 동안 원래 일정은 흐리게(45%). 월간 · 연간 날짜 칸에 놓으면 날짜만 바뀌고 놓일 칸들에 주 색 점선 테두리.",
    "주간 시간 칸에 놓으면 날짜 · 시간이 바뀜(시간 단위로 맞춤) · 점선 미리 보기에 시각. 주간 '시간 없음' 줄에 놓으면 하루 종일 일정.",
    "여러 날 일정의 길이 · 걸린 시간은 그대로. 저장은 표 칸 고치기와 같은 길 → 아래 알림 [되돌리기]로 되돌림.",
    "잡아 늘리기: 막대 머리 · 끝(7px, 좌우 커서) · 하루 종일 칩 끝(끌면 여러 날로) · 주간 시간 블록 위 · 아래(6px, 위아래 커서, 시간 단위로 맞춤). 늘리는 동안 미리 보기는 끌기와 같음(점선).",
    "고른 일정의 파랑 2px 테두리는 띠 · 점보다 위 층(띠에 가려지지 않음).",
    "끌기 · 늘리기 중 Esc, 창 밖으로 나감, 버튼이 떨어진 채 끝남이면 옮기지 않고 끝(일정 그대로).",
    "근거: cal-std 7e2f140 · 96a6061 · 1e641fb(Screens.dc.html 캘린더 · 일정 명세 SchedStd), 앱 app/cal.html에서 끄는 · 늘리는 중에 뜸.",
  ]), true);

// ---------- 09 보기 설정 — 캘린더 칸 ----------
const c09 = card("11", "보기 설정 — 캘린더 칸", "[레이아웃] 팝오버에서 보기 방식 '캘린더'를 고른 때.",
  "캘린더 모양(위 단추로도 바꿈) 아래에 모양별 칸: 주간 = 보이는 요일(1일 · 5일 평일 · 7일) · 시간 단위(60~5분) · 주 시작 / 월간 = 보이는 요일 · 보이는 주(한 달 · 4 · 3 · 2주) · 주 시작 / 연간 = 보이는 달(12개월 · 반기 · 분기) / 목록 = 칸 없음.",
  well([
    st("목록", S("pop-cal-list")),
    st("주간", S("pop-cal-week")),
    st("월간", S("pop-cal-month")),
    st("연간", S("pop-cal-year")),
  ].join(""), false), true);

// ---------- 빈 보기 ----------
const clip = (n, h) => `<div style="height:${h}px;overflow:hidden;border-radius:8px;background:#FFFFFF">${S(n)}</div>`;
const c09b = card("12", "빈 보기 — 표", "공용 표 탭에 줄이 하나도 없을 때(학생 재원생 · 신규문의 탭, 예시 데이터를 비운 상태).",
  "명세 tabs[].empty 하나로: 추가 되는 탭 = 빈 줄 안내 + [+ 새로 만들기], 추가 안 되는 탭 = 안내(이 탭에 오는 법 how) + 하러 갈 일 단추(go) + 화면 매뉴얼. 옆으로 넘겨도 왼쪽에 남음(sticky).",
  well([
    st("추가 안 되는 탭 — 재원생", clip("empty-table-stu", 140)),
    st("추가 되는 탭 — 신규문의", clip("empty-table-stu-add", 140)),
  ].join(""), false) + ul([
    "카드 보기도 같은 emptyOf()를 읽음. 근거: Screens.dc.html emptyOf · 규칙 문서 '빈 보기 약속'.",
  ]), true);

// ---------- 차트 보기 · 현황 ----------
const c11 = card("13", "차트 보기 — 카드 · 범례 · 색 순위", "공용 표 보기 방식 5번째 = 차트(부품 C-P29 차트 카드 한 장). 진도 · 라이브러리 · 일정 · 학생 등 공용 표 어디서나 [레이아웃] → 차트.",
  "머리 = 제목(\"X별 noun 수\") · 부제(탭 · 단위) · 범례 · 모양 단추 · 설정. 막대 · 가로 막대 · 선 · 원. 범례를 누르면 그 값이 숨고 흐림 + 줄 긋기(캘린더 범례와 같은 몸짓), 다시 누르면 보임 — 숨겨도 다른 값 색은 그대로. 색 방식 크기별 = 순위 칸을 위아래로 끌어 순서 바꿈, 칸을 열어 [이 순위 지우기] 또는 끄는 동안 나머지 아래에 나오는 [순위 삭제] 자리에 놓아 지움(순위 1개 + 나머지는 남음).",
  well([
    st("레이아웃 단추 · 탭 아이콘 · 보기 설정", row(S("btn-layout-chart"), S("tab-chart"), S("pop-layout-chart"))),
    st("계열 범례 — 켬", S("chart-series")),
    st("계열 범례 — '등록' 끔", S("chart-legend-off")),
    st("크기별 색 순위 · 순위 칸 열림", row(S("chart-pop-size"), S("chart-pop-slot"))),
  ].join(""), false) + ul([
    "막대 · 점 · 조각을 누르면 보조창에 그 묶음 줄 목록 → 줄을 누르면 그 줄 보조창, 머리 ‹ 로 목록에 돌아감(13 · 14 공통).",
    "보기 설정 값 = vw.gx · gy · gs · gk · gm · gc(순위 색) · gv · gh(숨긴 범례 값). 근거: Screens.dc.html chartCard · chRanks · 규칙 문서 '차트 보기'.",
  ]), true);
const c12 = card("14", "현황 — 차트 탭(학생 현황)", "명세 dash가 있는 표의 차트 탭(학생 = 학생 현황). 같은 차트 카드 여러 장 + 지표 줄.",
  "위 줄 = 종류(전체 · 인원 추이 · 구성) · 기준일 · 기간(최근 6 · 12개월). 지표 4(현 재원생 · 이번 달 신규문의 · 등록 · 종료, 지난달 대비). 카드는 3칸 격자(span 1 · 2), 칸이 정해져 설정 팝오버엔 모양 · 색 · 값 표시만(vw.dc[카드]). 순증은 0선 아래 음수 막대 · 양수 · 음수 색.",
  well([
    st("위 줄 · 지표", S("chart-dash-head") + S("chart-dash-kpi")),
    st("월별 재원생 수(선) · 학교별(원)", row(S("chart-line"), S("chart-pie"))),
    st("클래스별(가로 막대) · 학년별(막대)", row(S("chart-hbar"), S("chart-bar"))),
    st("월별 순증(양수 · 음수) · 학년별 중2 누름 → 보조창 묶음 목록", row(S("chart-pn"), S("chart-aside-group"))),
  ].join(""), false) + ul([
    "예시 학생 14명을 넣은 사본(docs/app/stu-ex.html)에서 뜸 — 원본 학생 예시 데이터는 비어 있어 원본 화면은 빈 안내.",
    "근거: Screens.dc.html dashView · stuDash · 규칙 문서 '차트 보기' 11항.",
  ]), true);

// ---------- 10 어디서 왔나 ----------
const c10 = card("15", "어디서 왔나", "공용 표 단계(ab85ff9까지 30커밋) + 캘린더 표준(3511452)에서 새로 생긴 모양.",
  "앱(docs/app/lib.html · cal.html, 1440×900, 채팅 열림)에서 렌더된 DOM을 계산된 CSS 그대로 떠 옴(tools/parts/p37/*.html). 앱을 고치면 같은 장면을 다시 떠서 node tools/parts/gen-p37.cjs로 다시 만듦.",
  tbl(["카드", "앱 화면 · 장면", "조각 파일"], [
    ["01", "lib · 보기 방식 표/카드/목록, cal · 캘린더", "btn-layout-* · tab-* · btn-group-on"],
    ["02", "cal · 보기 설정 단추 켬", "toolrow-cal"],
    ["03 · 04", "lib · 보기 설정 표지 모양 · 표지 그림 · 끌어 놓기", "card-*"],
    ["05", "lib · [레이아웃] 팝오버", "pop-layout-*"],
    ["06", "lib · 목록 + 앞 칸 · 값 막대 · 그룹화", "list-*"],
    ["07", "lib · 보조창 머리 아이콘 누름", "pop-icon* · aside-head-* · aside-icon-*"],
    ["08 · 09 · 10 · 11", "cal · 모양 단추 · 일정 끄는 중 · [레이아웃] 팝오버", "cal-* · cal-drag-* · pop-cal-*"],
    ["12", "stu · 재원생 · 신규문의 탭(빈 데이터)", "empty-table-*"],
    ["13", "prog · 보기 방식 차트, stu-ex(예시 학생) · 범례 끔 · 크기별 순위", "btn-layout-chart · tab-chart · pop-layout-chart · chart-series · chart-legend-off · chart-pop-*"],
    ["14", "stu-ex · 학생 현황 탭 · 학년별 중2 누름", "chart-dash-* · chart-line · chart-pie · chart-hbar · chart-bar · chart-pn · chart-aside-group"],
  ], [110, 520, 520]) + note("같은 값은 project/Library.dc.html(공용 표 복사본) · Screens.dc.html(공용 표 원본)에 있음. 예시 데이터만."), true);

const cards = [c01, c01b, c02, c03, c04, c05, c06, c07, c08, c08b, c09, c09b, c11, c12, c10].join("\n");
// 뜬 조각은 브라우저 기본값과 같은 값을 적지 않음 → 단추 · 입력의 브라우저 기본(테두리 · 글꼴)을 앱처럼 지움(우선순위 0이라 조각 값이 이김)
const RESET = ":where(.p37) :where(button,input,select,textarea){border:0;font:inherit;color:inherit;text-align:inherit;letter-spacing:inherit;text-transform:inherit;text-indent:inherit;word-spacing:inherit;text-shadow:inherit;white-space:nowrap}";
const style = RESET + "\n" + [...css].map(([s, c]) => `.${c}{${s.replace(/&quot;/g, '"').replace(/&amp;/g, "&")}}`).join("\n");
let out = page("C-P37 · 공용 표 보기 · 캘린더", "C-P37 · 공용 표 보기 · 캘린더 — 카드 표지 · 그림 · 목록 다섯 모양 · 아이콘 고르기 · 레이아웃 단추 · 캘린더 네 모양", "공용 표 단계(카드 · 목록 · 그림 · 줄 아이콘)와 캘린더 표준에서 생긴 모양을 앱에서 그대로 떠 옴(렌더된 DOM · 같은 CSS). 예시 데이터만 사용.", cards, process.argv[3] || 9000);
out = out.replace("</style>\n</helmet>", style + "\n</style>\n</helmet>");
fs.writeFileSync(process.argv[2], out);
console.log("ok", css.size, "classes", Math.round(out.length / 1024) + "KB");
