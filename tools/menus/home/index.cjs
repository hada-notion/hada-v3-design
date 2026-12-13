// 홈 메뉴 폴더 — 홈 › 오늘 수업. 대시보드 엔진(gen-dash · Dash.dc.html)은 홈·재무 공용이라 공용 자리에 둠(홈 대시보드 선언은 대시보드 틀이 정해지면 여기로).
// 규칙: 과제 261208-v3공통틀표\결과\메뉴폴더-규칙-261211.md · 합치는 곳: tools/menus/load.cjs
module.exports = {
  menu: "home",
  screens: [
    { id: "todaystd", file: "TodayStd.dc.html", menus: [[1, 0]], after: "noticestd" },   // 홈 › 오늘 수업(= 오늘 학습관리) = 수업 표의 오늘 줄만(tools/menus/home/today-extra.js · 261211 대표)
    { id: "homecalstd", file: "HomeCalStd.dc.html", menus: [[1, 2]], after: "todaystd" },   // 홈 › 캘린더(보기 전용 · 운영일정 캘린더와 같은 합치기, tools/std/build-std.cjs · tools/menus/home/homecal-extra.js · 대표 261212)
    { id: "brhomestd", file: "BranchHomeStd.dc.html", menus: [[1, 3]], after: "homecalstd" },   // 홈 › 관 현황(관 전체를 골랐을 때만 — 메뉴 줄은 기본틀이 숨김 · 보임, tools/menus/home/branch-extra.js)
  ],
  specs: [
  // 홈 › 오늘 수업(= 오늘 학습관리, 대표 261211): 수업 표의 오늘 줄만 — 시간 · 강사 · 출석 수 · 학습기록 여부를 한눈에. 홈에서 가장 먼저 보임. 화면 덧붙임 tools/menus/home/today-extra.js
  { id: "today", after: "notice", std: true, inj: true, file: "TodayStd.dc.html", m: [1, 0], title: "오늘 수업", tn: "수업", noun: "수업", unit: "회",
    ro: { '출석 수': '출결 줄에서 센 수로 저절로 채워집니다(출석·지각 / 그 날 수강 중인 학생).', '클래스': '수업은 시간표에서 저절로 생깁니다.', '시간': '시간표의 시작·끝 시각입니다.', '강사': '클래스 담당 강사입니다.', '기록': '수업이 끝나면 학습기록을 썼는지 표시합니다.' }, help: { '기록': '수업이 끝나면 학습기록을 썼는지 표시합니다.' },
    tabs: ["예정", "완료"], cols: ["클래스", "시간", "강사", "출석 수", "기록"], sel: ["클래스", "강사", "기록"],
    rows: [] },
  { id: "brhome", after: "today", std: true, inj: true, file: "BranchHomeStd.dc.html", m: [1, 3], title: "전체 관", tn: "관 이름", noun: "관", unit: "곳",
    tabs: ["운영 중", "휴관"], stChips: { vals: ["운영 중", "휴관"], now: ["운영 중"], view: "관 관리", label: "상태" },   /* 전체 관(대표 261213, 기획서 0-전체관): 탭 둘 = 한눈에(대시보드) · 관 관리(운영 중 · 휴관 고르기 + 관 추가) */ cols: ["약칭", "오늘 수업", "재원생", "출결 이상", "이번 달 미납", "결재 대기", "이번 달 신규문의", "상담 대기", "이번 달 퇴원"], sel: ["약칭"], viewAt: { n: 5, mode: 0 }, sumTop: true, num: ["오늘 수업", "재원생", "출결 이상", "이번 달 미납", "결재 대기", "이번 달 신규문의", "상담 대기", "이번 달 퇴원"], tabCols: { "관 관리": ["약칭"] },
    ro: { '오늘 수업': '수업 메뉴의 오늘 수업 수입니다(관별로 센 값).', '재원생': '학생 메뉴의 재원 인원입니다(관별로 센 값).', '출결 이상': '출결 메뉴의 지각 · 결석 · 미체크 수입니다.', '이번 달 미납': '재무 청구서 중 이번 달 청구의 미납 건수입니다.', '결재 대기': '휴가 신청의 결재 대기 건수입니다. 관별은 준비 중이라 —로 보이고, 한눈에 탭 요약 숫자에만 모든 관 합이 나옵니다.', '이번 달 신규문의': '학생 신규문의 중 문의일이 이번 달인 인원입니다.', '상담 대기': '상담 기록 중 아직 끝나지 않은 것(예정 · 후속 필요) 건수입니다.', '이번 달 퇴원': '퇴원일이 이번 달인 학생 수입니다(반 이동은 퇴원이 아닙니다).' }, help: { '약칭': '사이드 위 관 선택에 보이는 짧은 이름입니다.' }, rows: [] },
  ],
  gens: [
    { out: "TodayStd", gen: "build-std", args: ["today"], after: "CostStd" },
    { out: "HomeCalStd", gen: "build-std", args: ["std-homecal"], after: "TodayStd" },
    { out: "BranchHomeStd", gen: "build-std", args: ["brhome"], after: "HomeCalStd" },
  ],
  extra: { brhome: { wrap: true, inj: true, files: ["att-rows.js", "../lesson-count.js", "../menus/home/stu-on.js", "../bill-lib.js", "../leave-lib.js", "../menus/students/stu-count.js", "../menus/home/branch-extra.js"], src: true }, today: { wrap: true, inj: true, files: ["att-rows.js", "../lesson-vals.js", "../menus/home/today-extra.js"], src: true } },
};
