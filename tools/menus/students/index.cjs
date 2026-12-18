// 학생 메뉴 폴더(레일 3) — 학생 5메뉴(stu 화면이 소유) + 상담(cnstd). 규칙: 과제 261208-v3공통틀표\결과\메뉴폴더-규칙-261211.md · 합치는 곳: tools/menus/load.cjs
// 이 폴더 파일: stu-block.js(학생 5메뉴 블록 = 공용 엔진 Screens.dc.html의 '// ○학생' ~ '// ●학생' 구간 원본, assemble.cjs가 조립) ·
//   consult-extra.js(상담 덧붙임 = 옛 손글 블록) · consult-stu.cjs(상담 예시 줄 부품 · 매니페스트 consult). 공유 파일(rec-store.js · stu-pick.js · srv-rows.js · srv-stu.js · demo-seed.js · calSrc_상담 어댑터)은 그대로 tools/ · Screens.
module.exports = {
  menu: "students",
  // build-app SCREENS 줄: 상담 = cnstd(학생 5메뉴 = stu 화면은 첫 화면이라 중앙 맨 앞 줄에 남김 — 틀이 first를 지원하면 옮김)
  screens: [
    { id: "cnstd", file: "ConsultStd.dc.html", menus: [[3, 5]], after: "feestd" },   // 학생 › 상담 = 표준 표 페이지(공용 표 + 상담 명세, 데이터 = 공용 기록 저장 — 학생 보조창 기록 탭과 같은 줄)
    { id: "stuschedstd", file: "StuSchedStd.dc.html", menus: [[3, 6]], after: "cnstd" },   // 학생 › 학생일정(캘린더 하나, 보기 전용 · 대표 261213) = 상담 · 문의 · 등록 · 종료를 겹쳐 보는 캘린더 — 줄은 원본 메뉴(상담 · 신규문의 · 수강학생)가 만들고 여기는 읽기만
  ],
  specs: [
    // 학생 › 상담(cnstd) — 명세 뼈대(이름 · 탭 · 칸 이름). 칸 · 탭 · 보조창 선언 전부와 기록 저장 계산은 덧붙임 consult-extra.js(옛 손글 블록 consult-block.js 옮김 261213)
    { id: "cnstd", noScreen: true, file: "ConsultStd.dc.html", m: [3, 5], title: "상담", tn: "상담", ttl: { t: ['구분'], tDef: '상담', s: ['학생', '일시'] }, noun: "상담", unit: "건",
      tabs: ["이번주", "캘린더", "피드"], cols: ["학생", "일시", "구분", "대상", "방식", "내용", "담당자", "진행"], date: ["일시"], sel: ["구분", "대상", "방식", "담당자", "진행"],
      rows: [] },
    // 학생 › 학생일정(stusched) — 일반 표 + 캘린더 명세 값만(cal.merge = 기존 캘린더 출처 어댑터 calSrc_상담 · 문의 · 등록). 표 줄은 비어 있고 달력만 보임, 추가 · 고침은 원본 메뉴로 안내
    { id: "stusched", std: true, m: [3, 6], title: "학생일정", tn: "항목", noun: "일정", unit: "건", after: "cnstd",
      tabs: ["일정"], cols: ["날짜", "구분"], date: ["날짜"], sel: ["구분"], view: 3, noAll: true,
      cal: { "날짜": "날짜", view: 2, views: ["월간", "주간"], move: false, ownOff: true,
        merge: [
          { id: "상담", name: "상담", split: "stage", vals: ["문의", "방문", "오리엔테이션"], c: ["⟦값:청록-2|글자⟧", "⟦값:청록-7|글자⟧"], go: "상담", menu: ["학생", "상담"] },
          { id: "문의", name: "신규문의", c: ["⟦값:초록-2|글자⟧", "⟦값:초록-6|글자⟧"], off: true, go: "신규문의", menu: ["학생", "학생 목록", "신규문의"] },
          { id: "등록", name: "등록 · 종료", c: ["⟦값:주황-2|글자⟧", "⟦값:주황-7|글자⟧"], off: true, go: "수강학생", menu: ["클래스", "수강학생"] },
          { id: "휴원", name: "휴원", c: ["⟦값:보라-2|글자⟧", "⟦값:보라-7|글자⟧"], off: true, go: "수강학생", menu: ["클래스", "수강학생"] }] },
      perm: { make: { v: "불가", why: "학생일정은 보기만 합니다 — 상담 · 문의 · 수강은 원래 메뉴에서 추가하고 고칩니다" }, edit: { v: "불가", why: "학생일정은 보기만 합니다 — 원래 메뉴에서 고칩니다" }, trash: { v: "불가", why: "학생일정은 보기만 합니다 — 원래 메뉴에서 지웁니다" }, trashKind: "none" },
      rows: [] },
  ],  // tools/parts/std-gens.json 항목 그대로(생성기 위치가 이 폴더라 tools/std 기준 상대 경로로 적음)
  gens: [
    { out: "ConsultStd", gen: "build-std", args: ["std-consult"], after: "ClassStd" },
    { out: "StuSchedStd", gen: "build-std", args: ["stusched"], after: "ConsultStd" },
  ],
  extra: {
    cnstd: { wrap: true, files: ["../rec-store.js", "../menus/students/consult-extra.js", "../menus/students/consult-stu.cjs"] },
  },
  // Screens 마커 자리 조립 — node tools/menus/assemble.cjs --check | --write
  blocks: [{ marker: "학생", file: "stu-block.js" }],
};
