// 직원 메뉴 폴더 — 직원(staffstd) · 휴가(leavestd).
// 규칙: 과제 261208-v3공통틀표\결과\메뉴폴더-규칙-261211.md · 합치는 곳: tools/menus/load.cjs
module.exports = {
  menu: "staff",
  // build-app SCREENS 한 줄 (앞 화면 id 뒤에 끼움 — 옛 자리 그대로)
  screens: [
    { id: "staffstd", file: "StaffStd.dc.html", menus: [[10,0]], after: "enrstd" },   // 직원 = 표 페이지(서버 모드는 읽기만 · staff-extra.js, 261210 대표 "전부 옮기고")
    { id: "shiftstd", file: "ShiftStd.dc.html", menus: [[10, 2]], after: "leavestd" },   // 근무일정 = 직원 근무 시간표(요일 반복 줄 · 저장 hada-v3-shift, 261211 대표)
    { id: "leavestd", file: "LeaveStd.dc.html", menus: [[10, 1]], after: "billstd" },   // 휴가 = 일반 표 페이지(명세 이 폴더, tools/std/build-std.cjs(일반 표) · 261210 대표 "전부 옮기고")
    { id: "tperfstd", file: "TeacherPerfStd.dc.html", menus: [[10, 3]], after: "shiftstd" },   // 직원 › 강사 성과(읽기만 · 계산 teacher-stats.js · 화면 perf-extra.js, 대표 261213)
  ],
  // tools/db-specs.cjs 항목 그대로
  specs: [
    { id: "staff", noScreen: true, ro: { '근무 요일': '근무일정에서 정해집니다. 보조창 근무 탭이나 직원 › 근무일정에서 고치세요.', '출근': '근무일정에서 정해집니다(가장 이른 출근).', '퇴근': '근무일정에서 정해집니다(가장 늦은 퇴근).', '근무 시간': '근무 시각은 보조창 근무 탭에서만 고칩니다(여기는 읽기 요약).' }, cal: { views: ["근무표"] }, infoCard: "E", cardOn: ["역할", "담당 영역", "근무 시간", "근무 형태"], listOn: ["역할", "담당 영역", "근무 시간"], file: "Staff.dc.html", m: [10, 0], title: "직원", tn: "이름", noun: "직원", unit: "명",
      tabs: ["재직", "입사 예정", "휴직", "퇴사"], cols: ["역할", "담당 영역", "근무 형태", "입사일", "근무 요일", "출근", "퇴근", "근무 시간"], date: ["입사일"],   /* 근무 요일 · 출근 · 퇴근 = 상담 캘린더 잡을 수 있는 시간(대표 261211, 서버 staff.work_days 판 확인 전) */ sel: ["역할", "담당 영역", "근무 형태"],
      dateDecl: { '입사일': { kind: 'date', pair: 'single', src: 'input', note: '단일(결정7) — 퇴사일 칸은 화면에 없음(상태 퇴사로만 보임)' } },   /* 날짜 칸 선언(규칙 5-10, 대표 261213): kind · pair · src · note — 기존 type · date 목록은 그대로 */
      rows: [] },
    { id: "leave", noScreen: true, file: "Leaves.dc.html", m: [10, 1], nav: { tab: '신청' }, cal: { "날짜": "시작일", "끝날": "끝일", "종류": "종류", view: 2, views: ["월간", "주간"] }, title: "휴가", tn: "항목", noun: "신청", unit: "건",
      tabs: ["신청", "승인", "반려"], tabColor: { '신청': '⟦값:주황-7⟧', '승인': '⟦값:초록-6⟧', '반려': '⟦값:빨강-7⟧' }, cols: ["직원", "종류", "시작일", "끝일", "일수", "결재자", "사유", "결재한 때", "반려 사유"], num: ["일수"], date: ["시작일", "끝일", "결재한 때"], sel: ["직원", "종류", "결재자"],
      ro: { '일수': '서버가 셉니다 — 반차 0.5일, 그 밖은 시작일~끝일 중 그 직원 근무 요일인 날 수(근무일정, 근무 줄이 없으면 월~금).', '결재한 때': '승인 · 반려를 누른 날이 남습니다.', '반려 사유': '반려할 때 적은 사유입니다.' },
      dateDecl: { '시작일': { kind: 'date', pair: 'pair-start → 끝일', src: 'input' }, '끝일': { kind: 'date', pair: 'pair-end', src: 'input' }, '결재한 때': { kind: 'date', pair: 'single', src: 'calc', note: '승인 · 반려 단추가 채움(서버 decided_at)' } },
      rows: [] },
    { id: "shift", std: true, view: 3, m: [10, 2], title: "근무일정", tn: "항목", noun: "근무", unit: "줄", help: { '적용 끝': '이 날까지 이 근무 시간표로 일합니다. 비워 두면 계속 적용합니다.' },
      cal: { '날짜': '적용 시작', '끝날': '적용 끝', view: 4, views: ['근무표', '월간'], merge: [{ id: '근무', name: '근무', c: ['⟦값:파랑-1|글자⟧', '⟦값:파랑-7.2|글자⟧'], go: '근무일정', menu: ['직원', '근무일정'] }, { id: '휴가', name: '직원 휴가', go: '휴가', menu: ['직원', '휴가'] }, { id: '휴직', name: '직원 휴직', off: true, go: '직원', menu: ['직원', '직원'] }], roster: { status: ['재직', '휴직'], go: 'staffShiftGo' } },
      tabs: ["적용 중", "예정", "완료"], stChips: { vals: ["적용 중", "예정", "완료"], now: ["적용 중", "예정"], view: "근무", label: "상태" }, cols: ["직원", "요일", "출근", "퇴근", "적용 시작", "적용 끝"], date: ["적용 시작", "적용 끝"], sel: ["직원", "요일"],
      dateDecl: { '출근': { kind: 'time', pair: 'pair-start → 퇴근', src: 'input' }, '퇴근': { kind: 'time', pair: 'pair-end', src: 'input' }, '적용 시작': { kind: 'date', pair: 'pair-start → 적용 끝', src: 'input', note: '결정3: 서버 칸 2개 추가(적용 시작 · 끝)' }, '적용 끝': { kind: 'date', pair: 'pair-end', src: 'input', note: '비우면 계속 적용' } },
      rows: [] },
    { id: "tperf", std: true, view: 0, m: [10, 3], title: "강사 성과", tn: "강사", noun: "강사", unit: "명",
      ro: { '과목': '직원의 담당 영역입니다.', '담당 반': '클래스의 담당 강사 칸에서 옵니다.', '달': '위 달 머리가 고른 달입니다.' },
      tabs: ["강사"], cols: ["과목", "담당 반", "달"], sel: ["과목"], rows: [] },
  ],
  // tools/parts/std-gens.json 항목 그대로
  gens: [
    { out: "StaffStd", gen: "build-std", args: ["staff"], after: "SlogStd" },
    { out: "ShiftStd", gen: "build-std", args: ["shift"], after: "LeaveStd" },
    { out: "LeaveStd", gen: "build-std", args: ["leave"], after: "TaskStd" },
    { out: "TeacherPerfStd", gen: "build-std", args: ["tperf"], after: "ShiftStd" },
  ],
  // build-std 덧붙임(휴가는 없음). 있으면: extra: { leave: { files: ["../menus/staff/leave-extra.js"] } }
  extra: { staff: { wrap: true, files: ["../srv-rows.js", "../bill-lib.js", "../menus/settings/me-extra.cjs", "../menus/staff/shift-rule.js", "../menus/staff/teacher-stats.js", "../menus/staff/staff-extra.js"], src: false }, leave: { wrap: true, files: ["../leave-lib.js", "../menus/staff/shift-rule.js", "../menus/staff/leave-extra.js"] }, shift: { files: ["../menus/staff/shift-rule.js", "../menus/staff/shift-extra.js"] }, tperf: { wrap: true, files: ["../srv-rows.js", "../bill-lib.js", "../menus/settings/me-extra.cjs", "../menus/staff/teacher-stats.js", "../menus/staff/perf-extra.js"], src: true } },   // 직원 덧붙임(서버 모드 읽기)
};
