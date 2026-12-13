// 표 화면 목록(tools/std/build-std.cjs(일반 표) · build-app이 읽음, 옛 생성기 gen-db는 261212 은퇴) — 메뉴 하나 = DB 하나 = 표 한 개(한 종류의 기록)
// nav: 사이드 메뉴 할 일 배지(R14) — { tab: 탭 이름(여럿이면 먼저 있는 것) } = 그 탭 줄 수, { miss: true } = 체크 놓침 수. 그 메뉴를 맡은 화면이 그릴 때 센다
// id: 앱 화면 id · file: 만들 디자인 파일 · m: [메뉴 묶음, 칸] (tools/parts/p21-menu.json 순서)
// tn: 제목 열 이름 · noun: 추가 단추 말 · unit: 세는 말 · tabs: 상태 탭(줄의 상태 = 탭 하나, 끝에 "전체"가 붙음)
// cols: 열(끝에 "상태"가 저절로 붙음) · num/date/sel: 열 종류 · rows: [제목, 상태, ...열 값] — 시제품은 비어 있음(서버에 연결하며 채움)
// 학생·클래스·강사 이름은 학생 표·클래스 표와 같은 예시를 쓴다. 홈·손익은 표가 아니라 대시보드라 뺌.
module.exports = require("./menus/load.cjs").specs([   // 중앙 목록 + 메뉴 폴더(tools/menus/<메뉴>/index.cjs)의 명세를 합침 — 합치기만
  // 운영 › 법정 서류(대표 261211): 원본(project1 legal_documents) 4개 서류를 탭으로 — 출석부 · 수강생 대장 · 영수증 원부 · 금전출납부. 기간 머리로 조회, 미리보기 표는 읽기만. 화면 덧붙임 tools/std/legal-extra.cjs
  { id: "consult", noScreen: true, x: ["rec-store.js"], file: "Consult.dc.html", m: [3, 5], nav: { tab: '후속 필요' }, title: "상담", tn: "상담", noun: "상담", unit: "건",
    tabs: ["예정", "완료", "후속 필요", "취소"], cols: ["학생", "날짜", "방식", "작성자", "대상", "종류"], date: ["날짜"], sel: ["학생", "방식", "대상", "종류"],
    rows: [] },
  { id: "routine", noScreen: true, ro: { '이번 주': '이번 주에 한 횟수 / 해야 할 횟수입니다. 학생이 체크하면 저절로 바뀝니다.' }, file: "Routines.dc.html", m: [7, 5], title: "루틴", tn: "루틴", noun: "루틴", unit: "개",
    tabs: ["진행 중", "멈춤"], cols: ["학생", "내용", "주기", "시작일", "이번 주"], date: ["시작일"], sel: ["학생", "주기"],
    rows: [] },
]);
