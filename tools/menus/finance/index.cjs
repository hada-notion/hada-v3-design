// 재무 메뉴 폴더(레일 9) — 수강료 · 청구서 · 결제 · 비용. 손익 대시보드(dash [9,4])는 대시보드 엔진이 공용이라 여기 없음(별도 정리).
// 규칙: 과제 261208-v3공통틀표\결과\메뉴폴더-규칙-261211.md · 합치는 곳: tools/menus/load.cjs
module.exports = {
  menu: "finance",
  screens: [
    { id: "feestd", file: "FeeStd.dc.html", menus: [[9,0]], after: "attck" },   // 재무 › 수강료 = 표준 기간 페이지(기간 머리 ‹ 달 › · 261209 대표 "년도 월로 들어가야", tools/std/build-std.cjs) — 옛 DB 화면 fee는 메뉴에서 뺌
    { id: "paystd", file: "PayStd.dc.html", menus: [[9,2]], after: "certstd" },   // 재무 › 결제 = 일반 표 페이지 + 달 기간 머리(명세 db-specs 그대로, tools/std/build-std.cjs(일반 표) · 261211 대표 메뉴 구조)
    { id: "coststd", file: "CostStd.dc.html", menus: [[9,3]], after: "paystd" },   // 재무 › 비용(학원이 쓴 비용) = 일반 표 페이지 + 달 기간 머리(명세 db-specs 그대로, tools/std/build-std.cjs(일반 표) · 261211 대표 메뉴 구조)
    { id: "billstd", file: "BillStd.dc.html", menus: [[9,1]], after: "coststd" },   // 청구 = 일반 표 페이지(명세 db-specs 그대로, tools/std/build-std.cjs(일반 표) · 261210 대표 "전부 옮기고")
    { id: "finschedstd", file: "FinSchedStd.dc.html", menus: [[9,5]], after: "billstd" },   // 재무 › 재무일정 = 보기 전용 캘린더(청구서 결제일 · 결제 수입 · 비용 지출을 합치기로 겹쳐 봄, tools/menus/finance/finsched-extra.js · 대표 261213)
  ],
  specs: [
  { id: "fee", noScreen: true, after: "task", help: { '금액': '클래스 > 수강학생에서 이 학생만 수강료를 적었으면 그 값을 먼저 씁니다(청구 전·미납 줄). 비어 있으면 클래스 수강료입니다.', '청구액': '금액에서 할인을 뺀 값입니다.', '달': '어느 달 수강료인지 적습니다. 예: 2026-12' }, file: "Tuition.dc.html", m: [9, 0], nav: { tab: ['확정 전', '청구 전'] }, title: "수강료", period: { col: "달", fmt: "dash", label: "수강료 달" }, tn: "수강료", ttl: { t: ['달'], tSuf: ' 수강료', tDef: '수강료', s: ['학생', '클래스'] }, noun: "수강료", unit: "건",
    tabs: ["청구 전", "미납", "완납"], cols: ["학생", "클래스", "달", "청구액", "납부일", "금액", "할인"], num: ["금액", "할인", "청구액"], numUnit: { "금액": "원", "할인": "원", "청구액": "원" }, date: ["납부일"], sel: ["학생", "클래스", "달"],
    rows: [] },
  // 재무 › 수강료(feestd) — 옛 손글 블록 fee-block.js를 명세로 옮김(261213): 일반 기간 표 + 상태 칩 + 달 머리. 줄 계산 · 보조창 · 확정 · 정정 · 숫자 줄 = 덧붙임 tools/menus/finance/fee-extra.js (위 fee = 옛 DB 이름 · 배지 nav만 남김)
  { id: "feerec", noScreen: true, after: "fee", file: "FeeStd.dc.html", m: [9, 0], title: "수강료", tn: "학생", ttl: { t: ['달'], tSuf: ' 수강료', tDef: '수강료', s: ['@', '클래스'] }, tnShow: '수강료', noun: "수강료", unit: "건",
    tabs: ["청구 전", "미납", "완납"], tabColor: { "청구 전": "⟦값:회색-6⟧", "미납": "⟦값:파랑-7⟧", "완납": "⟦값:초록-6⟧" }, cols: ["클래스", "달", "청구액", "상태", "확인", "납부일", "수강료", "할인"], colX: { "클래스": { prop: "연결" }, "달": { prop: "연결" }, "청구액": { prop: "숫자" }, "상태": { prop: "선택" }, "확인": { prop: "선택" }, "납부일": { prop: "날짜" }, "수강료": { prop: "숫자" }, "할인": { prop: "숫자" } },
    view: 0, noAll: true, stChips: { vals: ["청구 전", "미납", "부분 납부", "완납", "과오납", "취소"], now: ["청구 전", "미납"], view: "수강료", label: "상태" },   // 상태는 탭이 아니라 칩(대표 261211 R1) — 처음에는 지금 할 것(확정 전 · 결제 대기)만 켬
    rows: [] },
  // 청구 메모(261210 대표 "메모는 텍스트 속성" — 결석 사유와 같은 지위: 미납 사유 · 약속): 확정 청구의 텍스트 칸 하나. 청구는 고정 기록이라 다른 칸은 못 고치지만 이 칸만 고치는 예외 칸(edX)
  //   미납(미납) 탭 · 전체에만 열, 완납 = 읽기만. 권한: 관리자 · 원장 = 고침 · 비움 / 실장 = 고침(비우기 불가) / 강사 · 조교 = 안 보임. 결제 때 남기는 memo(payments.memo)와 다른 칸
  //   서버: bill_notes 한 줄로 받을지 bills 칸으로 받을지는 서버 세션과 정할 일(여기서 정하지 않음). 화면 = bill-lib billNoteDecl · rel-lib rn* · bill-extra.js
  { id: "bill", noScreen: true, after: "fee", ro: { '항목 수': '이 청구서에 들어간 수강료·기타경비 줄 수입니다.' }, file: "Billing.dc.html", m: [9, 1], menuLinks: [{ label: "수강료", menu: [9, 0] }], infoCard: "F", title: "청구·결제", stChips: { vals: ["미납", "완납", "취소"], now: ["미납"], view: "청구", label: "상태" }, tn: "청구", noun: "청구", unit: "건", icon: { "성격": "고정", "모양": "calc" },
    tabs: ["미납", "완납", "취소"], cols: ["학생", "청구일", "금액", "청구 메모", "항목 수", "결제 방법", "결제일"], colX: { "학생": { prop: "선택" }, "청구일": { prop: "날짜" }, "금액": { prop: "금액" }, "청구 메모": { prop: "글" }, "항목 수": { prop: "숫자" }, "결제 방법": { prop: "선택" }, "결제일": { prop: "날짜" } }, numUnit: { "금액": "원" },
    tabCols: { "미납": ["학생", "청구일", "금액", "청구 메모", "항목 수", "결제 방법", "결제일"], "완납": ["학생", "청구일", "금액", "결제일", "결제 방법", "항목 수"], "취소": ["학생", "청구일", "금액", "항목 수", "결제 방법", "결제일"] }, num: ["항목 수", "금액"], date: ["청구일", "결제일"], dateDecl: { "결제일": { kind: "date", pair: "single", src: "input", note: "30 payments.paid_on(결정8: 날짜만) · 결제 받기 창에서 입력, 이 표에서는 읽기(결제로 채워짐)" } }, sel: ["학생", "결제 방법"],
    rows: [] },
  // 재무 › 결제(대표 261211 메뉴 구조): 한 줄 = 청구서 하나에 대한 결제 한 번(청구서 화면에서 결제하면 한 줄이 생김) · 고정 기록 · 기간 머리 = 결제한 달 · 탭 = 결제 완료 · 환불 · 취소
  //   결제 때 남기는 메모(payments.memo)가 메모 칸 · 금액은 청구서 금액과 같고 청구서와 이어 보는 칸 = 청구서(청구일 글)
  { id: "pay", after: "cert", std: true, file: "PayStd.dc.html", m: [9, 2], menuLinks: [{ label: "영수증 원부", menu: [2, 5], tab: "영수증 원부" }], title: "결제", tn: "학생", ttl: { t: ['달', '종류'], tDef: '결제', s: ['@', '결제일'] }, tnShow: '결제', noun: "결제", unit: "건", icon: { "성격": "고정", "모양": "calc" }, period: { col: "달", unit: "month", label: "결제 달" },
    tabs: ["결제"], cols: ["달", "종류", "청구서", "금액", "결제 방법", "결제일", "처리자", "메모"], colX: { "달": { prop: "글" }, "종류": { prop: "선택" }, "청구서": { prop: "글" }, "금액": { prop: "금액" }, "결제 방법": { prop: "선택" }, "결제일": { prop: "날짜" }, "처리자": { prop: "선택" }, "메모": { prop: "글" } }, num: ["금액"], numUnit: { "금액": "원" }, date: ["결제일"], dateDecl: { "달": { kind: "month", pair: "single", src: "fixed", note: "기간 머리 = 결제한 달(hada-month) · 초안 번호 없음(payments.paid_on의 달)" }, "결제일": { kind: "date", pair: "single", src: "input", note: "30 payments.paid_on(결정8: 날짜만) · 결제 받기 창에서 입력, 이 표(고정 기록)에서는 읽기" } }, sel: ["종류", "결제 방법", "처리자"],
    rows: [] },   // 예시 줄은 tools/menus/finance/seed.js(체험 데이터)로 옮김
  // 재무 › 비용(대표 261211 "비용 = 학원이 쓴 비용"): 한 줄 = 지출 한 건 · 기간 머리 = 지출한 달 · 탭 = 지출 · 정기 비용(매달 나가는 고정비) · 구분은 기타경비 옵션과 따로 이 표의 칩 · 손익 화면이 이 줄의 금액을 달 단위로 더함
  { id: "cost", after: "pay", std: true, file: "CostStd.dc.html", m: [9, 3], menuLinks: [{ label: "금전출납부", menu: [2, 5], tab: "금전출납부" }], title: "비용", tn: "항목", noun: "비용", unit: "건", period: { col: "달", unit: "month", label: "비용 달" },
    tabs: ["지출", "정기 비용"], stChips: { vals: ["지출", "정기 비용"], now: ["지출", "정기 비용"], view: "비용", label: "종류" }, cols: ["달", "구분", "금액", "지출일", "결제 수단", "담당", "영수증", "메모", "납부"], colX: { "달": { prop: "글" }, "구분": { prop: "선택" }, "금액": { prop: "금액" }, "지출일": { prop: "날짜" }, "결제 수단": { prop: "선택" }, "담당": { prop: "사람" }, "영수증": { prop: "선택" }, "메모": { prop: "글" }, "납부": { prop: "선택" } }, num: ["금액"], numUnit: { "금액": "원" }, date: ["지출일"], dateDecl: { "달": { kind: "month", pair: "single", src: "input", note: "22 class_charges.month(결정5: 월 선택기 hada-month, 비우면 매달) — 이 표 달은 기간 머리가 고름" }, "지출일": { kind: "date", pair: "single", src: "input", note: "39 cash_entries.paid_on(금전출납부 결제일)과 같은 값으로 추정 — 초안에 이 칸 이름 없음, 확인 필요" } }, sel: ["구분", "결제 수단", "담당", "영수증", "납부"], check: { col: "납부", none: "안 냄", states: ["냈음"], memo: "메모", day: "지출일" },   /* 정기 비용 월별 체크(공용 체크 · 261211) */
    rows: [] },   // 예시 줄은 tools/menus/finance/seed.js(체험 데이터)로 옮김
  ],
  gens: [
    { out: "FeeStd", gen: "build-std", args: ["std-fee"], after: "ConsultStd" },
    { out: "BillStd", gen: "build-std", args: ["bill"], after: "TodoStd" },
    { out: "FinSchedStd", gen: "build-std", args: ["std-finsched"], after: "BillStd" },
    { out: "PayStd", gen: "build-std", args: ["pay"], after: "CertStd" },
    { out: "CostStd", gen: "build-std", args: ["cost"], after: "PayStd" },
  ],
  extra: {
    feerec: { wrap: true, files: ["../menus/finance/bill-st.js", "../bill-lib.js", "../menus/finance/fee-extra.js"] },
    bill: { wrap: true, files: ["../bill-lib.js", "../menus/finance/bill-extra.js"] },
    pay: { files: ["../menus/finance/pay-extra.js"] },
    cost: { files: ["../menus/finance/cost-extra.js"] },
  },
};
