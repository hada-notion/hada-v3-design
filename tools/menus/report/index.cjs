// 보고안내 메뉴 폴더(레일 8) — 학습계획 · 가정통신문 · 학습보고서 · 수료보고서 · 발송기록
// 규칙: 과제 261208-v3공통틀표\결과\메뉴폴더-규칙-261211.md · 합치는 곳: tools/menus/load.cjs
// 전용 파일: report-extra.js(학습보고서 기간 머리) · sends-extra.js(발송기록 덧붙임 — 명세 snrec · 매니페스트 std-sends · 공용 tools/rec-store.js를 붙임)
module.exports = {
  menu: "report",
  // build-app SCREENS 한 줄씩 (앞 화면 id 뒤에 끼움 — 옛 자리 그대로)
  screens: [
    { id: "snstd", file: "SendsStd.dc.html", menus: [[8,4]], after: "cnstd" },   // 학생 › 발송기록 = 표준 표 페이지(고정 기록, 데이터 = 발송기록 저장 hada-v3-sent, tools/std/build-std.cjs · 261209 대표 "다음 메뉴로") — 옛 DB 화면 sends는 메뉴에서 뺌
    { id: "reportstd", file: "ReportStd.dc.html", menus: [[8,2]], after: "legalstd" },   // 보고·안내 = 일반 표 페이지(명세 db-specs 그대로, tools/std/build-std.cjs(일반 표) · 261210 대표 "전부 옮기고")
    { id: "planstd", file: "PlanStd.dc.html", menus: [[8,0]], after: "schexamstd" },   // 보고안내 › 학습계획 = 일반 표 페이지 + 달 기간 머리(명세 db-specs 그대로, tools/std/build-std.cjs(일반 표) · 261211 대표 메뉴 구조)
    { id: "letterstd", file: "LetterStd.dc.html", menus: [[8,1]], after: "planstd" },   // 보고안내 › 가정통신문 = 일반 표 페이지 + 피드 + 달 기간 머리(명세 db-specs 그대로, tools/std/build-std.cjs(일반 표) · 261211 대표 메뉴 구조)
    { id: "certstd", file: "CertStd.dc.html", menus: [[8,3]], after: "letterstd" },   // 보고안내 › 수료보고서(라이브러리에서 이쪽으로) = 일반 표 페이지(명세 db-specs 그대로, tools/std/build-std.cjs(일반 표) · 261211 대표 메뉴 구조)
    { id: "sendcalstd", file: "SendCalStd.dc.html", menus: [[8,5]], after: "snstd" },   // 보고안내 › 발송일정(보기 전용 캘린더 · 보낼 차례 4종 + 보낸 기록, 읽기만 — tools/std/build-std.cjs · tools/menus/report/sendcal-extra.js · 대표 261213)
  ],
  // tools/db-specs.cjs 항목 그대로
  specs: [
  { id: "report", noScreen: true, after: "consult", file: "Reports.dc.html", m: [8, 2], infoCard: "N", title: "보고·안내", tn: "보고·안내", ttl: { t: ['@'], strip: '학생', s: ['학생', '기간'] }, noun: "보고서", unit: "건",
    tabs: ["일일", "주간", "월간"], cols: ["학생", "진행", "기간", "종류", "작성자", "발송일", "내용"], colX: { "학생": { prop: "선택" }, "진행": { prop: "선택" }, "기간": { prop: "글" }, "종류": { prop: "선택" }, "작성자": { prop: "사람" }, "발송일": { prop: "날짜" }, "내용": { prop: "글" } }, date: ["발송일"], sel: ["종류", "진행", "학생", "작성자"],
    dateDecl: { "기간": { kind: "date", pair: "single", src: "input", note: "초안 46·48·49: 입력 = 시작(+단위), 끝은 자동 표시 · 보낸 줄(발송 완료)은 period→period_end 읽기 짝(결정6)" }, "발송일": { kind: "datetime", pair: "single", src: "fixed", note: "초안 50: reports.sent_at, 보내면 채워짐(읽기)" } },
    doc: "내용",   // 기록 탭 편집기(대표 261211)
    rows: [] },
  { id: "sends", noScreen: true, after: "report", file: "Sends.dc.html", m: [8, 4], title: "연락처·발송기록", tn: "발송", noun: "발송기록", unit: "건",
    nav: { fn: "snNav" }, tabs: ["발송 완료", "실패"], cols: ["받는 사람", "학생", "종류", "발송일", "발송자"], date: ["발송일"], sel: ["학생", "종류", "발송자"],
    dateDecl: { "발송일": { kind: "datetime", pair: "single", src: "fixed", note: "초안 42: sent_messages.sent_at(칸 이름 발송일시)" } },
    rows: [] },
  // 보고안내 › 발송기록(snstd) — 옛 손글 블록 sends-block.js를 명세로 옮김(261213): 일반 표 + 읽기 전용(발송이 남김) + 상태 칩 + 현황 탭. 줄 읽기 · 보조창 · 재발송 = 덧붙임 tools/menus/report/sends-extra.js (위 sends = 옛 DB 이름 · 배지 nav만 남김)
  { id: "snrec", noScreen: true, after: "sends", file: "SendsStd.dc.html", m: [8, 4], title: "발송기록", tn: "학생", noun: "발송기록", unit: "건",
    tabs: ["발송 완료", "실패"], tabColor: { "발송 완료": "⟦값:초록-6⟧", "실패": "⟦값:빨강-6⟧" }, cols: ["받는 사람", "구분", "종류", "발송일시", "접수", "발송자"], colX: { "받는 사람": { prop: "글" }, "구분": { prop: "선택" }, "종류": { prop: "선택" }, "발송일시": { prop: "날짜" }, "접수": { prop: "상태" }, "발송자": { prop: "글" } }, date: ["발송일시"], sel: ["구분", "종류", "접수"], calNo: ["발송일시"],
    dateDecl: { "발송일시": { kind: "datetime", pair: "single", src: "fixed", note: "초안 42: sent_messages.sent_at · 초안 41(발송기록 달)은 화면 칸 없음" } },
    view: 0, menuLinks: [{ label: "청구서", menu: [9, 1] }],
    stChips: { vals: ["발송 완료", "실패", "재발송"], now: ["발송 완료", "실패", "재발송"], view: "발송기록", label: "접수" },   // 접수 상태 탭 → 칩(대표 261212 보고안내 계획 3-1, 재무 청구와 같은 방향)
    dash: { first: true, t: "발송현황", tabL: "발송현황", unit: "건", grid: { cols: 3, gap: 16, cardH: 280, max: 12 },
      kpi: [{ t: "전체 발송", u: "건", now: { src: "self", agg: "count" } }, { t: "발송 완료", u: "건", ink: "⟦값:초록-6⟧", now: { src: "self", where: { 접수: "발송 완료" }, agg: "count" }, drill: true }, { t: "실패", u: "건", ink: "⟦값:빨강-7⟧", now: { src: "self", where: { 접수: "실패" }, agg: "count" }, sub: "다시 보낼 것", subZero: "실패 없음", drill: true },
        { t: "실패율", u: "%", now: { op: "pct", a: { src: "self", where: { 접수: "실패" }, agg: "count" }, b: { src: "self", agg: "count" } }, sub: "{n}건 중 {p}건 실패", subZero: "발송기록 없음", vals: { n: { src: "self", agg: "count" }, p: { src: "self", where: { 접수: "실패" }, agg: "count" } } }],
      cards: [{ id: "s1", grp: 0, span: 2, t: "종류별 발송", sub: "건", x: "구분", src: "self", kinds: ["hbar", "pie"], kind: "hbar" }, { id: "s2", grp: 0, span: 2, t: "결과", sub: "건", x: "접수", src: "self", kinds: ["pie", "bar"], kind: "pie" },
        { id: "s3", type: "list", grp: 0, span: 4, t: "실패한 발송", sub: "{n}건 · 줄 메뉴에서 다시 발송", none: "실패한 발송이 없습니다", src: "self", where: { 접수: "실패" }, line: { t: "{받는 사람}", s: "{구분} · {발송일시}", b: "실패", dot: "⟦값:빨강-6⟧" }, cols: [{ h: "받는 사람", col: "받는 사람" }, { h: "구분", col: "구분" }, { h: "발송일시", col: "발송일시" }] }] },
    rows: [] },
  // 보고안내 › 학습계획(대표 261210~211): 한 줄 = 반 × 한 주(주차 = 그 주 목요일이 속한 달 기준) · 주제 한 줄 + 내용(항목 여러 개, 보조창 기록 탭 편집기) · 메모 칸 없음 · 쓰면 학부모 화면 가정통신문 탭에 바로 보임(알림톡 없음)
  //   기간 머리 = 달(‹ 2026년 12월 ›) · 탭 = 작성 중 · 공개 · 서버 report_plan_weeks(class_id · week_start · topic) + 항목 표 report_plan_items
  { id: "plan", after: "bill", std: true, file: "PlanStd.dc.html", m: [8, 0], title: "학습계획", tn: "주제", ttl: { t: ['@'], s: ['클래스', '주차'] }, noun: "주차 계획", unit: "주", period: { col: "달", unit: "month", label: "학습계획 달" },
    dash: { first: true, t: "계획현황", kpi: [{ t: "전체", u: "주", now: { src: "self", agg: "count" } }, { t: "작성 중", u: "주", now: { src: "self", where: { 상태: "작성 중" }, agg: "count" }, sub: "공개 전", subZero: "모두 공개했습니다", drill: true }, { t: "공개", u: "주", ink: "⟦값:초록-6⟧", now: { src: "self", where: { 상태: "공개" }, agg: "count" }, drill: true }],
      cards: [{ id: "c1", type: "chart", grp: 0, span: 1, t: "클래스별 계획 주", sub: "주", x: "클래스", src: "self", kinds: ["hbar", "bar"], kind: "hbar" }, { id: "l1", type: "list", grp: 0, span: 4, t: "작성 중인 주", sub: "{n}주 · 공개 전", none: "작성 중인 주가 없습니다", src: "self", where: { 상태: "작성 중" } }] }, stChips: { vals: ["작성 중", "공개"], view: "계획표", label: "상태" }, tabs: ["작성 중", "공개"], cols: ["클래스", "주차", "기간", "강사", "달", "내용"], colX: { "클래스": { prop: "연결" }, "주차": { prop: "글" }, "기간": { prop: "글" }, "강사": { prop: "사람" }, "달": { prop: "글" }, "내용": { prop: "글" } }, sel: ["클래스", "강사"],
    dateDecl: { "기간": { kind: "date", pair: "single", src: "input", note: "초안 51: report_plan_weeks.week_start(월요일), 끝은 주 단위로 자동 표시" }, "달": { kind: "month", pair: "single", src: "input", note: "초안 번호 없음(주 시작에서 따라옴) — 기간 머리 달과 같은 값, hada-month(선언만)" } }, doc: "내용",
    rows: [] },
  // 보고안내 › 가정통신문(대표 261210~211): 한 줄 = 달 × 대상(전체 또는 반) 통신문 한 장 · 학부모 화면 가정통신문 탭에 쓰면 바로 보임(알림톡 없음 · 학습계획은 학습계획 메뉴에서 같은 달 아래에 붙음)
  //   처음 보기 = 피드(최신 통신문이 위) · 기간 머리 = 달 · 탭 = 작성 중 · 공개(지난 것은 공개일이 정함, 대표 261211)
  { id: "letter", after: "plan", std: true, file: "LetterStd.dc.html", m: [8, 1], infoCard: "N", title: "가정통신문", tn: "제목", ttl: { t: ['@'], s: ['대상', '달'] }, noun: "통신문", unit: "장",
    dash: { first: true, t: "통신문현황", kpi: [{ t: "전체", u: "장", now: { src: "self", agg: "count" } }, { t: "발송 전", u: "장", now: { src: "self", where: { 상태: "발송 전" }, agg: "count" }, sub: "곧 나갈 것", subZero: "모두 발송했습니다", drill: true }, { t: "발송됨", u: "장", ink: "⟦값:초록-6⟧", now: { src: "self", where: { 상태: "발송됨" }, agg: "count" }, drill: true }],
      cards: [{ id: "c2", type: "chart", grp: 0, span: 2, t: "대상별", sub: "장", x: "대상", src: "self", kinds: ["hbar", "bar"], kind: "hbar" }, { id: "l1", type: "list", grp: 0, span: 2, t: "발송 전", sub: "{n}장 · 발송 전", none: "발송 전 통신문이 없습니다", src: "self", where: { 상태: "발송 전" } }] }, stChips: { vals: ["발송 전", "발송됨"], view: "통신문", label: "상태" }, tabs: ["발송 전", "발송됨"], cols: ["대상", "작성자", "공개일", "달", "내용"], colX: { "대상": { prop: "선택" }, "작성자": { prop: "사람" }, "공개일": { prop: "날짜" }, "달": { prop: "글" }, "내용": { prop: "글" } }, date: ["공개일"], sel: ["대상", "작성자"],
    dateDecl: { "달": { kind: "month", pair: "single", src: "input", note: "초안 52·53·54: letters.month, 결정5 hada-month(선언만) · 보낸 줄은 읽기" }, "공개일": { kind: "date", pair: "single", src: "fixed", note: "공개·발송하면 오늘로 채워짐(읽기). 초안 55(letters.sent_at, datetime)와 같은 칸인지 확인 필요" } }, doc: "내용",
    view: 5, feed: { by: "작성자", at: "공개일", body: "내용" },
    rows: [] },
  // 보고안내 › 수료보고서(대표 261211 "수료보고서는 라이브러리에서 이쪽으로"): 한 줄 = 학생 × 클래스 수료 한 건 · 수료일 · 출석률 · 평균 성적 · 내용(편집기) · 진행 = 탭(작성 중 · 확인 대기 · 발송 완료)
  { id: "cert", after: "letter", std: true, file: "CertStd.dc.html", m: [8, 3], infoCard: "N", title: "수료보고서", tn: "학생", ttl: { t: ['클래스'], tSuf: ' 수료', tDef: '수료보고서', s: ['@', '수료일'] }, tnShow: '수료', noun: "수료보고서", unit: "건",
    dash: { first: true, t: "수료현황", kpi: [{ t: "발송 전", u: "건", ink: "⟦값:주황-7⟧", now: { src: "self", where: { 상태: "발송 전" }, agg: "count" }, sub: "보낼 차례", subZero: "보낼 차례 없음", drill: true }, { t: "오류", u: "건", ink: "⟦값:빨강-7⟧", now: { src: "self", where: { 상태: "오류" }, agg: "count" }, drill: true }, { t: "발송됨", u: "건", ink: "⟦값:초록-6⟧", now: { src: "self", where: { 상태: "발송됨" }, agg: "count" }, drill: true }],
      cards: [{ id: "c2", type: "chart", grp: 0, span: 4, t: "클래스별", sub: "건", x: "클래스", src: "self", kinds: ["hbar", "bar"], kind: "hbar" }, { id: "l1", type: "list", grp: 0, span: 4, t: "보낼 차례", sub: "{n}건 · 발송 전", none: "보낼 차례인 수료보고서가 없습니다", src: "self", where: { 상태: "발송 전" } }] }, stChips: { vals: ["발송 전", "오류", "발송됨"], now: ["발송 전", "오류"], view: "수료보고서", label: "단계" }, tabs: ["발송 전", "오류", "발송됨"], cols: ["클래스", "수료일", "출석률", "평균 성적", "수강 기간", "작성자", "내용"], colX: { "클래스": { prop: "연결" }, "수료일": { prop: "날짜" }, "출석률": { prop: "숫자" }, "평균 성적": { prop: "숫자" }, "수강 기간": { prop: "글" }, "작성자": { prop: "사람" }, "내용": { prop: "글" } }, num: ["출석률", "평균 성적"], date: ["수료일"], sel: ["클래스", "작성자"],
    dateDecl: { "수료일": { kind: "date", pair: "single", src: "input", note: "초안 14(progresses.completed_on)로 보임 — 화면 칸 확인 필요" } }, doc: "내용",
    rows: [] },
  ],
  // tools/parts/std-gens.json 항목 그대로 (생성기 이름은 tools/std 기준 경로)
  gens: [
    { out: "SendsStd", gen: "build-std", args: ["std-sends"], after: "SchoolStd" },
    { out: "ReportStd", gen: "build-std", args: ["report"], after: "NoticeStd" },
    { out: "PlanStd", gen: "build-std", args: ["plan"], after: "TimeStd" },
    { out: "LetterStd", gen: "build-std", args: ["letter"], after: "PlanStd" },
    { out: "CertStd", gen: "build-std", args: ["cert"], after: "LetterStd" },
    { out: "SendCalStd", gen: "build-std", args: ["std-sendcal"], after: "SendsStd" },
  ],
  // build-std 덧붙임(경로는 tools/std 기준)
  extra: {
    snrec: { wrap: true, files: ["../rec-store.js", "plain-info.js", "../menus/report/sends-extra.js"] },
    plan: { files: ["plain-info.js"] },   /* 보조창 본문 = 정보 줄(덧붙임이 없으면 머리만 나옴) */
    report: { wrap: true, files: ["../menus/report/send-lib.js", "../menus/report/dash-lib.js", "plain-info.js", "../menus/report/report-extra.js"] },
    cert: { wrap: true, files: ["../menus/report/send-lib.js", "plain-info.js", "../menus/report/cert-extra.js"] },
    letter: { wrap: true, files: ["../menus/report/send-lib.js", "plain-info.js", "../menus/report/letter-extra.js"] },
  },
};
