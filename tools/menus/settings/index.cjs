// 설정 메뉴 폴더(레일 12) — 학원정보 · 메뉴 · 옵션 · 연동 · 설정 묶음(권한 · 알림 · DB 관리 · 휴지통). 매뉴얼은 별도(man).
// 규칙: 과제 261208-v3공통틀표\결과\메뉴폴더-규칙-261211.md · 합치는 곳: tools/menus/load.cjs
// 옵션 명세 = opt-spec.cjs(공용 명세 목록 std/base-specs.cjs가 불러옴 — mkplain이 다른 화면의 옵션 연결에 읽음). 설정 묶음 생성기 = tools/gen-settings.cjs(공용 위치).
module.exports = {
  menu: "settings",
  screens: [
    { id: "igstd", file: "IntegStd.dc.html", menus: [[12,5]], after: "flstd" },   // 설정 › 연동 = 표준 표 페이지(바깥 서비스 키 입력 · 시험 · 삭제, 데이터 = hada-v3-integ 끝 4자리만, tools/std/mkinteg.cjs · 261209 대표 "설정 › 연동부터")
    { id: "menustd", file: "MenuStd.dc.html", menus: [[12,2]], after: "todaystd" },   // 설정 › 메뉴 = 사이드 메뉴 구성 · 표시 설정 표 페이지(tools/std/menu-extra.cjs · 261211 대표)
    { id: "optstd", file: "OptStd.dc.html", menus: [[12,3]], after: "makeupstd" },   // 옵션(교과 · 과목 · 기타경비 · 청구서 종류 · 휴가 종류 · 연차 기준 탭) = 값 목록을 정하는 한 화면(대표 261211 — 과목 · 청구 항목 · 휴가 종류를 옵션으로)
    { id: "set", file: "Settings.dc.html", menus: [[12,0], [12,4], [12,1], [12,6], [12,7]], after: "bitem" },   // 설정 > 알림 · 권한 · DB 관리 · 휴지통 (tools/gen-settings.cjs — 관 정보 [7,0]은 아직 화면 없음)
  ],
  specs: [
  // 설정 › 메뉴(대표 261211 "메뉴 구성 보기 · 표시 설정"): 사이드 메뉴 한 줄씩, 탭 = 표시 중 · 숨김. 줄은 정해진 구성에서 만들어짐(tools/std/menu-extra.cjs)
  { id: "menu", std: true, file: "MenuStd.dc.html", m: [12, 2], title: "메뉴", tn: "메뉴", noun: "메뉴", unit: "개",
    tabs: ["표시 중", "숨김"], cols: ["메인 메뉴", "순서", "메모"], num: ["순서"], sel: ["메인 메뉴"],
    ro: { '메인 메뉴': '메뉴가 속한 메인 묶음입니다.', '순서': '묶음 안의 순서입니다.' },
    rows: [] },
  ],
  gens: [
    { out: "IntegStd", gen: "mkinteg", args: [], after: "FilesStd" },
    { out: "OptStd", gen: "mkplain", args: ["opt"], after: "GradeStd" },
    { out: "MenuStd", gen: "mkplain", args: ["menu"], after: "LegalStd" },
  ],
  extra: { menu: { files: ["../menus/settings/menu-extra.cjs"] } },
};
