// 수업 메뉴 폴더(상위 메뉴 7) — 수업 · 출결 · 보강 · 학습기록 · 과제 · 루틴 · 시험의 화면 등록 · 명세 · 생성기 · 전용 파일.
// 규칙: 과제 261208-v3공통틀표\결과\메뉴폴더-규칙-261211.md · 합치는 곳: tools/menus/load.cjs
// 공용 위치 그대로(안 옮김): att-inj.cjs · lesson-vals.js · std/att-rows.js(홈 오늘 수업과 공유) · rec-store.js · tt-store.js · std/school-data.js · std/exam-extra.js(학교 시험 표 것)
const DASH = require("./dash.cjs");
module.exports = {
  menu: "lesson",
  screens: [
    { id: "attck", file: "AttStd.dc.html", menus: [[7,1]], after: "clsstd" },   // 수업 > 출결 = 표준 체크 페이지(대표 261209 "출결만 변경")
    { id: "rtstd", file: "RoutineStd.dc.html", menus: [[7,5]], after: "igstd" },   // 학습 › 루틴(사이드 메뉴에서 숨김 — 대표 261218 "루틴 메뉴 빼기": 루틴 등록은 클래스 옵션 · 달성은 출결 아래로 옮길 예정, 주소 · 수업 보조창 루틴 탭에서는 열림) = 표준 표 페이지(한 줄 = 클래스 아래 루틴, 학생 체크는 보조창, 데이터 = hada-v3-routine 예시 5개, tools/std/build-std.cjs · 261210 대표 "다음 메뉴로") — 옛 DB 화면 routine은 메뉴에서 뺌
    { id: "slogstd", file: "SlogStd.dc.html", menus: [[7,3]], after: "reportstd" },   // 학습기록 = 일반 표 페이지(명세 db-specs 그대로, tools/std/build-std.cjs(일반 표) · 261210 대표 "전부 옮기고")
    { id: "examstd", file: "ExamStd.dc.html", menus: [[7,6]], after: "slogstd" },   // 시험 = 일반 표 페이지(명세 db-specs 그대로, tools/std/build-std.cjs(일반 표) · 261210 대표 "전부 옮기고")
    { id: "taskstd", file: "TaskStd.dc.html", menus: [[7,4]], after: "currstd" },   // 수업 › 과제 = 일반 표 페이지(클래스에 낸 과제, 명세 db-specs task · 261211 대표 "학습활동 중 과제")
    { id: "lessonstd", file: "LessonStd.dc.html", menus: [[7,0]], after: "ttstd" },   // 수업 = 일반 표 페이지(tools/std/build-std.cjs(일반 표) · 261210 대표 "전부 옮기고")
    { id: "makeupstd", file: "MakeupStd.dc.html", menus: [[7,2]], after: "lessonstd" },   // 보강 = 일반 표 페이지(tools/std/build-std.cjs(일반 표) · 261210 대표 "전부 옮기고")
  ],
  specs: [
  { id: "lesson", noScreen: true, dash: DASH.lesson, after: "sends", inj: true, ro: { '출석 수': '출결 줄에서 센 수로 저절로 채워집니다(출석·지각 / 그 날 수강 중인 학생).', '클래스': '수업은 시간표에서 저절로 생깁니다. 시간표·클래스 화면에서 수정하세요.', '날짜': '시간표의 요일·적용 기간으로 저절로 정해집니다.', '시간': '시간표의 시작·끝 시각입니다.' }, help: { '기록': '수업이 끝나면 학습기록을 썼는지 표시합니다.' }, file: "Lessons.dc.html", m: [7, 0], title: "수업", tn: "수업", ttl: { t: ['클래스'], s: ['날짜', '시간'] }, noun: "수업", unit: "회",
    tabs: ["예정", "완료", "휴강"], stChips: { vals: ["예정", "완료", "휴강"], now: ["예정"], view: "전체", label: "상태" }, cols: ["클래스", "날짜", "시간", "강사", "출석 수", "기록"], date: ["날짜"], dateDecl: { "날짜": { kind: "date", pair: "single", src: "input", note: "C11 수업 날짜(lessons.lesson_date) · 이 표에서는 시간표가 정해 읽기(ro)로 보임" } }, sel: ["클래스", "강사", "기록"],
    rows: [] },
  // 수업 › 출결(체크 판, attck) — 옛 손글 블록 att-block.js 를 명세로 옮김(2-3-40 · 261213): 일반 표 + 체크(출석 · 지각 · 결석 · 전원 출석 · 메모 · 날짜) + 수업별 묶음. 덧붙임 tools/menus/lesson/att-extra.js(줄 = 시간표 × 등록 · 담당 반만 수정 · 이 학생 출결 탭 · 날짜 머리). 현황 = dash.cjs attck
  { id: "attck", noScreen: true, dash: DASH.attck, after: "lesson", file: "AttStd.dc.html", m: [7, 1], title: "출결", tn: "학생", noun: "출결", unit: "명",
    tabs: ["출결"], cols: ["수업", "학교", "학년", "출결", "메모", "날짜"], date: ["날짜"], sel: ["출결"], ro: { '수업': '출결 줄은 수업에서 생깁니다.', '학교': '학생 표의 값입니다.', '학년': '학생 표의 값입니다.', '날짜': '수업 날짜입니다.' },
    view: 6, rowHead: "수업", noAll: true,   // 처음 보기 = 체크 · 수업 머리 줄 = 수업마다 머리 한 줄(그룹화 없음, 대표 261214)
    check: { col: "출결", none: "미체크", states: [{ v: "출석", sym: "\u2713", color: "초록" }, { v: "지각", sym: "!", color: "주황" }, { v: "결석", sym: "\u00d7", color: "빨강" }], memo: "메모", day: "날짜", bulk: { label: "전원 출석", to: "출석" } },
    rows: [] },
  { id: "makeup", noScreen: true, dash: DASH.makeup, after: "lesson", inj: true, ro: { '학생': '출결에서 결석으로 체크하면 저절로 생깁니다. 배정 · 보강 안 함은 출결 > 보강에서 합니다.', '보강 날짜': '출결 > 보강에서 배정한 보강 시간입니다.', '시간': '출결 > 보강에서 배정한 보강 시간입니다.' }, help: { '원래 수업': '빠진 수업입니다. 결석·휴강한 그 날 수업을 적습니다.' }, file: "Makeups.dc.html", m: [7, 2], nav: { tab: '배정 전' }, title: "보강", tn: "보강", ttl: { t: ['원래 수업'], tDef: '보강', s: ['학생', '보강 날짜'] }, noun: "보강", unit: "건",
    tabs: ["배정 전", "배정됨", "완료"], stChips: { vals: ["배정 전", "배정됨", "완료"], now: ["배정 전", "배정됨"], view: "전체", label: "상태" }, view: 3, cols: ["학생", "원래 수업", "보강 날짜", "시간", "강사", "강의실", "사유"], cal: { "날짜": "보강 날짜", "일시": "시간", "종류": "상태", view: 1, views: ["주간", "월간"], ov: { who: "강사", room: true } }, date: ["보강 날짜"], dateDecl: { "보강 날짜": { kind: "date", pair: "single", src: "input", note: "C11 보강 수업 날짜(lessons.lesson_date) · 배정 때 `보강 잡기` 창에서 정함, 표에서는 읽기(ro)" } }, sel: ["학생", "강사", "사유"],
    rows: [] },
  { id: "slog", noScreen: true, dash: DASH.slog, after: "prog", file: "StudyLogs.dc.html", m: [7, 3], title: "학습기록", tn: "기록", ttl: { t: ['교재'], tDef: '학습기록', s: ['학생', '날짜'] }, noun: "기록", unit: "건",
    tabs: ["학습기록", "이번 주", "지난 기록"], stChips: { vals: ["이번 주", "지난 기록"], now: ["이번 주"], view: "전체", label: "기간" },
    /* 학습기록 1:3(탭설계-05 1-1): 왼쪽 = 쓰기 전 수업(수업 DB, 끝난 수업 중 기록 안 쓴 것) · 오른쪽 = 학습기록 목록. 단끼리 거르지 않음(link 없음) */
    tabDash: { "학습기록": { cols: "R", left: { src: "screen:lessonstd", t: "쓰기 전 수업", unit: "회", kinds: ["list"], where: { "상태": "완료", "기록": "작성 전" }, line: { t: "{클래스}", s: "{날짜} {시간}", b: "작성 전" }, sort: "날짜", none: "기록 쓸 수업이 없습니다" }, right: { src: "screen:slogstd", t: "학습기록", unit: "건", kinds: ["list"], line: { t: "{학생}", s: "{날짜} · {교재}" }, sort: "-날짜", none: "아직 학습기록이 없습니다" } } },
    cols: ["학생", "수업", "날짜", "교재", "나간 단원", "과제", "평가", "학부모에게 보임", "내용"], date: ["날짜"], sel: ["학생", "과제", "평가", "학부모에게 보임"],
    doc: "내용",   // 기록 탭 편집기(대표 261211)
    rows: [] },
  // 학습 › 루틴(rtstd) — 옛 손글 블록 routine-block.js를 명세로 옮김(261213): 일반 표(진행 중 · 쉬기) + 현황. 덧붙임 tools/menus/lesson/routine-extra.js(루틴 저장 · 삭제 규칙 · 학생 체크 탭 · 교차표)
  { id: "rtstd", noScreen: true, after: "routine", file: "RoutineStd.dc.html", m: [7, 5], title: "루틴", tn: "루틴", noun: "루틴", unit: "개", ro: { '이번 주': '이번 주에 한 횟수 / 해야 할 횟수입니다. 체크는 수업에서 하면 저절로 바뀝니다.' },
    tabs: ["진행 중", "쉬기"], stChips: { vals: ["진행 중", "쉬기"], now: ["진행 중"], view: "전체", label: "상태" }, cols: ["클래스", "순서", "설명", "상태", "이번 주"], sel: ["클래스", "상태"],
    dash: { t: '현황', periods: [], months: 6, groups: [], grid: { cols: 3, gap: 16, cardH: 280, max: 12 }, fmt: {}, tok: {}, unit: '개',
      kpi: [
        { t: '진행 중 루틴', u: '개', inkN: '초록', now: { src: 'self', agg: 'count', where: { 상태: '진행 중' } } },
        { t: '쉬는 루틴', u: '개', now: { src: 'self', agg: 'count', where: { 상태: '쉬기' } }, subZero: '쉬는 루틴 없음' },
        { t: '이번 주 다 한 루틴', u: '개', inkN: '파랑', now: { src: 'self', agg: 'count', where: { '이번 주 다 함': '예' } }, sub: '학생 모두 체크', subZero: '아직 다 한 루틴 없음' },
        { t: '전체 루틴', u: '개', now: { src: 'self', agg: 'count' } }],
      cards: [
        { id: 'c-r1', grp: 0, span: 2, t: '클래스별 루틴', sub: '개', x: '클래스', src: 'self', kinds: ['hbar', 'pie'], kind: 'hbar' },
        { id: 'c-r2', type: 'list', grp: 0, span: 2, t: '쉬는 루틴', sub: '{n}개', none: '쉬는 루틴이 없습니다', src: 'self', where: { 상태: '쉬기' }, line: { t: '{루틴}', s: '{클래스} · {설명}', b: '쉬기', dotN: '기본' }, cols: [{ h: '루틴', col: '루틴' }, { h: '클래스', col: '클래스' }, { h: '설명', col: '설명' }] }] },
    rows: [] },
  { id: "exam", noScreen: true, dash: DASH.exam, after: "routine", file: "Exams.dc.html", m: [7, 6], title: "테스트", tn: "테스트", noun: "테스트", unit: "개",
    tabs: ["예정", "채점 중", "완료"], stChips: { vals: ["예정", "채점 중", "완료"], now: ["예정", "채점 중"], view: "전체", label: "상태" }, cols: ["종류", "과목", "영역", "날짜", "대상 클래스", "응시", "평균"], date: ["날짜"], num: ["평균"], sel: ["종류", "과목", "영역", "대상 클래스"], ro: { "영역": "과목을 따라 저절로 정해집니다(옵션 > 과목의 영역)." },
    rows: [] },
  { id: "task", dash: DASH.task, after: "curr", std: true, file: "Tasks.dc.html", m: [7, 4], title: "과제", tn: "과제", noun: "과제", unit: "개",   // 수업 › 과제 = 학습활동 중 과제(대표 261211) — 줄 하나 = 클래스에 낸 과제, 학생별 제출은 보조창에서(다음 단계)
    tabs: ["진행 중", "채점 대기", "완료"], stChips: { vals: ["진행 중", "채점 대기", "완료"], now: ["진행 중", "채점 대기"], view: "전체", label: "상태" }, cols: ["클래스", "교재", "범위", "출제일", "마감일", "제출"], date: ["출제일", "마감일"], sel: ["클래스", "교재"],
    rows: [] },
  ],
  gens: [
    { "out": "AttStd", "gen": "build-std", "args": ["std-att"] },
    { "out": "RoutineStd", "gen": "build-std", "args": ["std-routine"], after: "Progress" },
    { "out": "ExamStd", "gen": "build-std", "args": ["exam"], after: "EnrStd" },
    { "out": "TaskStd", "gen": "build-std", "args": ["task"], after: "CurriculumStd" },
    { "out": "LessonStd", "gen": "build-std", "args": ["lesson"], after: "OptStd" },
    { "out": "MakeupStd", "gen": "build-std", "args": ["makeup"], after: "LessonStd" },
    { "out": "SlogStd", "gen": "build-std", "args": ["slog"], after: "ReportStd" },
  ],
  extra: {
    task: { inj: true, wrap: true, files: ["../menus/lesson/sub-store.js", "../menus/lesson/task-aside.js"] },
    exam: { inj: true, wrap: true, files: ["../menus/lesson/sub-store.js", "../menus/lesson/exam-aside.js"] },
    slog: { wrap: true, files: ["../menus/lesson/sub-store.js", "../menus/lesson/slog-extra.js"] },
    lesson: { inj: true, wrap: true, files: ["att-rows.js", "../lesson-vals.js", "../lesson-count.js", "../menus/lesson/lesson-open.js", "../menus/lesson/lesson-aside.js", "../menus/lesson/lesson-extra.js"], src: true },
    rtstd: { wrap: true, files: ["../rec-store.js", "../menus/lesson/routine-extra.js"] },
    attck: { inj: true, wrap: true, files: ["att-rows.js", "../menus/lesson/att-extra.js"] },
    makeup: { inj: true, wrap: true, files: ["att-rows.js", "../srv-rows.js", "../menus/lesson/mkup-inj.cjs", "../menus/lesson/mkup-vals.js", "../menus/lesson/mkup-cal.js", "../menus/lesson/mkup-assign.js"], src: true },
  },
};
