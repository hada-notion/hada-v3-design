// 보고안내 메뉴 폴더(레일 8) — 월별 학습계획 · 가정통신문 · 학습보고서(보고·안내) · 수료보고서 · 발송 기록
// 규칙: 과제 261208-v3공통틀표\결과\메뉴폴더-규칙-261211.md · 합치는 곳: tools/menus/load.cjs
// 전용 파일: report-extra.js(학습보고서 기간 머리) · mksends.cjs + sends-block.js(발송 기록 생성기 · 공용 tools/rec-store.js를 붙임)
module.exports = {
  menu: "report",
  // build-app SCREENS 한 줄씩 (앞 화면 id 뒤에 끼움 — 옛 자리 그대로)
  screens: [
    { id: "snstd", file: "SendsStd.dc.html", menus: [[8,4]], after: "cnstd" },   // 학생 › 발송 기록 = 표준 표 페이지(고정 기록, 데이터 = 발송 기록 저장 hada-v3-sent, tools/std/mksends.cjs · 261209 대표 "다음 메뉴로") — 옛 DB 화면 sends는 메뉴에서 뺌
    { id: "reportstd", file: "ReportStd.dc.html", menus: [[8,2]], after: "legalstd" },   // 보고·안내 = 일반 표 페이지(명세 db-specs 그대로, tools/std/mkplain.cjs · 261210 대표 "전부 옮기고")
    { id: "planstd", file: "PlanStd.dc.html", menus: [[8,0]], after: "schexamstd" },   // 보고안내 › 월별 학습계획 = 일반 표 페이지 + 달 기간 머리(명세 db-specs 그대로, tools/std/mkplain.cjs · 261211 대표 메뉴 구조)
    { id: "letterstd", file: "LetterStd.dc.html", menus: [[8,1]], after: "planstd" },   // 보고안내 › 가정통신문 = 일반 표 페이지 + 피드 + 달 기간 머리(명세 db-specs 그대로, tools/std/mkplain.cjs · 261211 대표 메뉴 구조)
    { id: "certstd", file: "CertStd.dc.html", menus: [[8,3]], after: "letterstd" },   // 보고안내 › 수료보고서(라이브러리에서 이쪽으로) = 일반 표 페이지(명세 db-specs 그대로, tools/std/mkplain.cjs · 261211 대표 메뉴 구조)
  ],
  // tools/db-specs.cjs 항목 그대로
  specs: [
  { id: "report", after: "consult", file: "Reports.dc.html", m: [8, 2], title: "보고·안내", tn: "보고·안내", noun: "보고서", unit: "건",
    tabs: ["일간", "주간", "월간"], cols: ["학생", "진행", "기간", "종류", "작성자", "발송일", "내용"], date: ["발송일"], sel: ["종류", "진행", "학생", "작성자"],
    doc: "내용",   // 기록 탭 편집기(대표 261211)
    rows: [] },
  { id: "sends", after: "report", file: "Sends.dc.html", m: [8, 4], title: "연락처·발송 이력", tn: "발송", noun: "발송 기록", unit: "건",
    nav: { fn: "snNav" }, tabs: ["발송됨", "실패"], cols: ["받는 사람", "학생", "종류", "발송일", "발송자"], date: ["발송일"], sel: ["학생", "종류", "발송자"],
    rows: [] },
  // 보고안내 › 월별 학습계획(대표 261210~211): 한 줄 = 반 × 한 주(주차 = 그 주 목요일이 속한 달 기준) · 주제 한 줄 + 내용(항목 여러 개, 보조창 기록 탭 편집기) · 메모 칸 없음 · 쓰면 학부모 화면 가정통신문 탭에 바로 보임(알림톡 없음)
  //   기간 머리 = 달(‹ 2026년 12월 ›) · 탭 = 작성 중 · 공개 · 서버 report_plan_weeks(class_id · week_start · topic) + 항목 표 report_plan_items
  { id: "plan", after: "bill", std: true, file: "PlanStd.dc.html", m: [8, 0], title: "월별 학습계획", tn: "주제", noun: "주차 계획", unit: "주", period: { col: "달", unit: "month", label: "학습계획 달" },
    dash: { first: true, t: "계획 현황", kpi: [{ t: "전체", u: "주", now: { src: "self", agg: "count" } }, { t: "작성 중", u: "주", now: { src: "self", where: { 상태: "작성 중" }, agg: "count" }, sub: "공개 전", subZero: "모두 공개했어요", drill: true }, { t: "공개", u: "주", ink: "#1E6B3A", now: { src: "self", where: { 상태: "공개" }, agg: "count" }, drill: true }],
      cards: [{ id: "c1", type: "chart", grp: 0, span: 1, t: "클래스별 계획 주", sub: "주", x: "클래스", src: "self", kinds: ["hbar", "bar"], kind: "hbar" }, { id: "l1", type: "list", grp: 0, span: 4, t: "작성 중인 주", sub: "{n}주 · 공개 전", none: "작성 중인 주가 없습니다", src: "self", where: { 상태: "작성 중" } }] }, stChips: { vals: ["작성 중", "공개"], view: "계획표", label: "상태" }, tabs: ["작성 중", "공개"], cols: ["클래스", "주차", "기간", "강사", "달", "내용"], sel: ["클래스", "강사"], doc: "내용",
    rows: [] },
  // 보고안내 › 가정통신문(대표 261210~211): 한 줄 = 달 × 대상(전체 또는 반) 통신문 한 장 · 종류 = 안내 · 일정 · 행사 · 학부모 화면 가정통신문 탭에 쓰면 바로 보임(알림톡 없음 · 학습계획은 월별 학습계획 메뉴에서 같은 달 아래에 붙음)
  //   처음 보기 = 피드(최신 통신문이 위) · 기간 머리 = 달 · 탭 = 작성 중 · 공개(지난 것은 공개일이 정함, 대표 261211)
  { id: "letter", after: "plan", std: true, file: "LetterStd.dc.html", m: [8, 1], title: "가정통신문", tn: "제목", noun: "통신문", unit: "장",
    dash: { first: true, t: "통신문 현황", kpi: [{ t: "전체", u: "장", now: { src: "self", agg: "count" } }, { t: "작성 중", u: "장", now: { src: "self", where: { 상태: "작성 중" }, agg: "count" }, sub: "곧 나갈 것", subZero: "모두 공개했어요", drill: true }, { t: "공개", u: "장", ink: "#1E6B3A", now: { src: "self", where: { 상태: "공개" }, agg: "count" }, drill: true }],
      cards: [{ id: "c1", type: "chart", grp: 0, span: 1, t: "종류별", sub: "장", x: "종류", src: "self", kinds: ["hbar", "pie"], kind: "hbar" }, { id: "c2", type: "chart", grp: 0, span: 2, t: "대상별", sub: "장", x: "대상", src: "self", kinds: ["hbar", "bar"], kind: "hbar" }, { id: "l1", type: "list", grp: 0, span: 2, t: "작성 중", sub: "{n}장 · 공개 전", none: "작성 중인 통신문이 없습니다", src: "self", where: { 상태: "작성 중" } }] }, stChips: { vals: ["작성 중", "공개"], view: "통신문", label: "상태" }, tabs: ["작성 중", "공개"], cols: ["대상", "종류", "작성자", "공개일", "달", "내용"], date: ["공개일"], sel: ["대상", "종류", "작성자"], doc: "내용",
    view: 5, feed: { by: "작성자", at: "공개일", body: "내용" },
    rows: [] },
  // 보고안내 › 수료보고서(대표 261211 "수료보고서는 라이브러리에서 이쪽으로"): 한 줄 = 학생 × 클래스 수료 한 건 · 수료일 · 출석률 · 평균 성적 · 내용(편집기) · 진행 = 탭(작성 중 · 확인 대기 · 발송됨)
  { id: "cert", after: "letter", std: true, file: "CertStd.dc.html", m: [8, 3], title: "수료보고서", tn: "학생", noun: "수료보고서", unit: "건",
    dash: { first: true, t: "수료 현황", kpi: [{ t: "수료 대상", u: "건", now: { src: "self", where: { 상태: "수료 대상" }, agg: "count" }, drill: true }, { t: "작성 중", u: "건", now: { src: "self", where: { 상태: "작성 중" }, agg: "count" }, drill: true }, { t: "확인 대기", u: "건", ink: "#9B5A00", now: { src: "self", where: { 상태: "확인 대기" }, agg: "count" }, sub: "보낼 차례", subZero: "보낼 차례 없음", drill: true }, { t: "발송됨", u: "건", ink: "#1E6B3A", now: { src: "self", where: { 상태: "발송됨" }, agg: "count" }, drill: true }],
      cards: [{ id: "c2", type: "chart", grp: 0, span: 4, t: "클래스별", sub: "건", x: "클래스", src: "self", kinds: ["hbar", "bar"], kind: "hbar" }, { id: "l1", type: "list", grp: 0, span: 2, t: "보낼 차례", sub: "{n}건 · 확인 대기", none: "보낼 차례인 수료보고서가 없습니다", src: "self", where: { 상태: "확인 대기" } }, { id: "l2", type: "list", grp: 0, span: 2, t: "수료 대상", sub: "{n}건 · 아직 안 쓴 것", none: "수료 대상이 없습니다", src: "self", where: { 상태: "수료 대상" } }] }, stChips: { vals: ["수료 대상", "작성 중", "확인 대기", "발송됨"], now: ["수료 대상", "작성 중", "확인 대기"], view: "수료보고서", label: "단계" }, tabs: ["수료 대상", "작성 중", "확인 대기", "발송됨"], cols: ["클래스", "수료일", "출석률", "평균 성적", "수강 기간", "작성자", "내용"], num: ["출석률", "평균 성적"], date: ["수료일"], sel: ["클래스", "작성자"], doc: "내용",
    rows: [] },
  ],
  // tools/parts/std-gens.json 항목 그대로 (생성기 이름은 tools/std 기준 경로)
  gens: [
    { out: "SendsStd", gen: "../menus/report/mksends", args: [], after: "SchoolStd" },
    { out: "ReportStd", gen: "mkplain", args: ["report"], after: "NoticeStd" },
    { out: "PlanStd", gen: "mkplain", args: ["plan"], after: "TimeStd" },
    { out: "LetterStd", gen: "mkplain", args: ["letter"], after: "PlanStd" },
    { out: "CertStd", gen: "mkplain", args: ["cert"], after: "LetterStd" },
  ],
  // mkplain 덧붙임(경로는 tools/std 기준)
  extra: {
    report: { wrap: true, files: ["../menus/report/send-lib.js", "../menus/report/dash-lib.js", "../menus/report/report-extra.js"] },
    cert: { wrap: true, files: ["../menus/report/send-lib.js", "../menus/report/cert-extra.js"] },
    letter: { wrap: true, files: ["../menus/report/send-lib.js", "../menus/report/letter-extra.js"] },
  },
};
