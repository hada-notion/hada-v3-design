// 학교 메뉴 폴더(레일 4) — 학교 · 학년 · 학사일정 · 시험·성적. 틀 규칙: 과제 261208-v3공통틀표\결과\메뉴폴더-규칙-261211.md · 합치는 곳 tools/menus/load.cjs
// 같이 있는 전용 코드: school-extra.js(학교 덧붙임) · school-data.js · schcal-extra.js · exam-extra.js (학교 화면 = 명세 slstd + 덧붙임, build-std 매니페스트 std-school 로 조립)
// 학년(grade) 명세는 tools/std/base-specs.cjs 에 남김 — build-std 의 '기준정보 줄(master)' 판정이 그 파일 기준이라서(옮기면 화면이 달라짐)
module.exports = {
  menu: "school",
  // build-app SCREENS 줄(앞 화면 id 뒤에 끼움 — 옛 자리 그대로)
  screens: [
    { id: "schcalstd", file: "SchCalStd.dc.html", menus: [[4, 2]], after: "examstd" },   // 학교 › 학사일정 = 일반 표 페이지(캘린더 + 표, 줄 = 학교 저장 학사일정, tools/std/schcal-extra.js · 261211 대표)
    { id: "schexamstd", file: "SchExamStd.dc.html", menus: [[4, 3]], after: "taskstd" },   // 시험·성적(학교 시험 = 학년도 × 회차 × 학교 × 학년) = 일반 표 페이지 + 학교 시험 계산(tools/std/exam-extra.js · 261211 대표 "학원 테스트는 학원 시험, 학교는 시험")
    { id: "gradestd", file: "GradeStd.dc.html", menus: [[4, 1]], after: "optstd" },   // 학년 = 학교 > 학년(옵션이 아니라 정보, 대표 261211)
    { id: "slstd", file: "SchoolStd.dc.html", menus: [[4, 0]], after: "staffstd" },   // 학생 › 학교(기준정보 › 학교 링크도) = 표준 표 페이지(학교 목록 · 보조창 학사일정 · 학사일정 가져오기 — 나이스 키 없으면 설정 › 연동으로, 데이터 = hada-v3-schools 예시 6곳, tools/std/build-std.cjs · 261210 대표 "다음 메뉴로")
  ],
  // tools/db-specs.cjs 항목 그대로
  specs: [
  { id: "schexam", after: "exam", std: true, file: "SchExams.dc.html", m: [4, 3], infoCard: "A", title: "시험·성적", tn: "시험", ttl: { t: ['@'], s: ['학교', '학년'] }, noun: "시험", unit: "개",
    tabs: ["지필고사", "모의고사"], cols: ["회차", "학교", "학년", "시험일", "진행", "학년도", "응시", "입력", "평균"], colX: { }, colX: { "회차": { prop: "선택" }, "학교": { prop: "연결" }, "학년": { prop: "선택" }, "시험일": { prop: "날짜" }, "진행": { prop: "선택" }, "학년도": { prop: "선택" }, "응시": { prop: "숫자" }, "입력": { prop: "숫자" }, "평균": { prop: "숫자" } }, date: ["시험일"], num: ["응시", "입력", "평균"], sel: ["회차", "학교", "학년", "진행", "학년도"], ro: { '학년도': '시험은 학사일정(시험 줄)과 학생의 학교 · 학년으로 저절로 만들어집니다.', '진행': '학교 시험은 학사일정(시험 줄)과 학생의 학교 · 학년으로 저절로 만들어집니다.', '회차': '학교 시험은 학사일정(시험 줄)과 학생의 학교 · 학년으로 저절로 만들어집니다.', '학교': '학교 시험은 학사일정(시험 줄)과 학생의 학교 · 학년으로 저절로 만들어집니다.', '학년': '학교 시험은 학사일정(시험 줄)과 학생의 학교 · 학년으로 저절로 만들어집니다.', '시험일': '학교 시험은 학사일정(시험 줄)과 학생의 학교 · 학년으로 저절로 만들어집니다.', '응시': '학교 시험은 학사일정(시험 줄)과 학생의 학교 · 학년으로 저절로 만들어집니다.', '입력': '성적이 입력된 학생 수입니다 — 학생 성적 입력으로 저절로 셉니다.', '평균': '학교 시험은 학사일정(시험 줄)과 학생의 학교 · 학년으로 저절로 만들어집니다.' },
    rows: [] },
  { id: "schcal", after: "schexam", std: true, file: "SchCals.dc.html", m: [4, 2], title: "학사일정", tn: "일정", ttl: { t: ['@'], strip: '학교', s: ['학교', '학년'] }, noun: "일정", unit: "개", view: 3,   // 학교 › 학사일정 = 캘린더 + 표(대표 261211) — 줄은 학교 저장의 학사일정(tools/std/schcal-extra.js), 읽기 전용
    tabs: ["시험", "방학", "학교 행사", "학교 휴업"], stChips: { vals: ["시험", "방학", "학교 행사", "학교 휴업"], now: ["시험", "방학", "학교 행사", "학교 휴업"], opt: "학사일정 구분", view: "학사일정", label: "구분" },   /* 탭설계-13: 구분 4(시험 · 방학 · 학교 행사 · 학교 휴업)는 탭이 아니라 범례 칩, 탭 하나(학사일정)에 캘린더 · 표 보기 전환 */ cols: ["구분", "학교", "학년", "시작일", "종료일", "출처"], colX: { "구분": { prop: "선택" }, "학교": { prop: "연결" }, "학년": { prop: "글" }, "시작일": { prop: "날짜" }, "종료일": { prop: "날짜" }, "출처": { prop: "글" } }, date: ["시작일", "종료일"], sel: ["구분", "학교"],
    ro: { '구분': '학사일정은 학교 메뉴의 학교 보조창(학사일정 탭)에서 가져오거나 고칩니다.', '학교': '학사일정은 학교 메뉴의 학교 보조창(학사일정 탭)에서 가져오거나 고칩니다.', '학년': '학사일정은 학교 메뉴의 학교 보조창(학사일정 탭)에서 가져오거나 고칩니다.', '시작일': '학사일정은 학교 메뉴의 학교 보조창(학사일정 탭)에서 가져오거나 고칩니다.', '종료일': '학사일정은 학교 메뉴의 학교 보조창(학사일정 탭)에서 가져오거나 고칩니다.', '출처': '학사일정은 학교 메뉴의 학교 보조창(학사일정 탭)에서 가져오거나 고칩니다.' },
    rows: [] },
  // 학교(slstd) — 옛 손글 블록 school-block.js를 명세로 옮김(261213): 일반 표 + 학교 명세(이름 · 단위 · 탭 · 칸). 칸 읽기 · 보조창 · 현황 · 개요 = 덧붙임 tools/menus/school/school-extra.js
  { id: "slstd", noScreen: true, after: "schcal", file: "SchoolStd.dc.html", m: [4, 0], title: "학교", tn: "학교", noun: "학교", unit: "곳",
    tabs: ["초등학교", "중학교", "고등학교"], cols: ["학교 구분", "주소", "학교 URL", "학교 코드", "동기화", "학사일정", "사용"], colX: { "학교 구분": { prop: "선택" }, "주소": { prop: "글" }, "학교 URL": { prop: "글" }, "학교 코드": { prop: "글" }, "동기화": { prop: "글" }, "학사일정": { prop: "글" }, "사용": { prop: "선택" } }, sel: ["학교 구분", "사용"],
    rows: [] },
  ],
  // tools/parts/std-gens.json 항목 그대로
  gens: [
    { "out": "SchoolStd", "gen": "build-std", "args": ["std-school"], after: "SchedStd" },
    { "out": "SchExamStd", "gen": "build-std", "args": ["schexam"], after: "ExamStd" },
    { "out": "SchCalStd", "gen": "build-std", "args": ["schcal"], after: "SchExamStd" },
    { "out": "GradeStd", "gen": "build-std", "args": ["grade"], after: "TaskStd" },
  ],
  // build-std 덧붙임(tools/std 기준 경로)
  extra: {
    schexam: { inj: true, wrap: true, files: ["../menus/school/school-data.js", "../menus/school/exam-extra.js"] },
    grade: { wrap: true, files: ["../menus/school/grade-extra.js"] },
    slstd: { wrap: true, files: ["../srv-rows.js", "../rec-store.js", "../std/lib-seed.js", "../menus/school/school-data.js", "../menus/school/school-extra.js"] },
    schcal: { wrap: true, files: ["../srv-rows.js", "../menus/school/school-data.js", "../menus/school/schcal-extra.js"] },
  },
};
