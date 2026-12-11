// 라이브러리 메뉴 폴더(5): 교재 lib · 프로그램 pgm · 커리큘럼 curr(옮기기만, 기능은 클래스와 함께 나중) · 진도 prog. 규칙: 261208-v3공통틀표\결과\메뉴폴더-규칙-261211.md
// 생성기(mklib · mkprog · mkplain)는 tools/std에 두고 이 폴더의 lib-block.js · prog-block.js를 읽음. lib-seed.js는 학교 화면도 쓰므로 tools/std 공용.
module.exports = {
  menu: "library",
  screens: [
    { id: "pgmstd", file: "ProgramStd.dc.html", menus: [[5, 1]], after: "schcalstd" },   // 라이브러리 › 프로그램 = 일반 표 페이지(사용중 · 미사용 탭, 명세 db-specs pgm · 261211 대표)
    { id: "currstd", file: "CurriculumStd.dc.html", menus: [[5, 2]], after: "pgmstd" },   // 라이브러리 › 커리큘럼 = 일반 표 페이지(교재 순서 경로, 명세 db-specs curr · 261211 대표 — 쉬운 표는 나중)
    { id: "materialstd", file: "MaterialStd.dc.html", menus: [[5,5]], after: "currstd" },   // 라이브러리 › 자료 = 자료실 저장(hada-v3-files)의 구분 '학습 자료'만 보는 표 페이지(tools/std/mkmaterials.cjs · 261211 대표)
  ],
  // lib · prog는 std: 1 — SCREENS 줄 없이 build-app이 화면을 자동 추가
  specs: [
  { id: "lib", after: "tt", std: 1, x: ["menus/library/subj-pick.cjs"], file: "Library.dc.html",   // 표준 카드 페이지(261208 공통틀표) — gen-db가 생성하지 않음
    m: [5, 0], title: "라이브러리", tn: "교재", noun: "교재", unit: "권",
    tabs: ["쓰는 중", "보관"], cols: ["과목", "학년", "출판사", "단원 수", "쓰는 클래스"], num: ["단원 수"], sel: ["과목", "학년", "출판사"],
    rows: [] },
  { id: "textbook", after: "lib", std: 1, x: ["menus/library/subj-pick.cjs"], file: "TextbookStd.dc.html",   // 교과서 = 교재 줄 중 유형=교과서만 보는 카드 페이지(원본은 교재 저장 한 곳, tools/std/mktextbook.cjs · 261211 대표)
    m: [5, 4], title: "교과서", tn: "교재", noun: "교과서", unit: "권",
    tabs: ["쓰는 중", "보관"], cols: ["과목", "학년", "출판사", "단원 수", "쓰는 클래스"], num: ["단원 수"], sel: ["과목", "학년", "출판사"],
    rows: [] },
  { id: "prog", after: "textbook", std: 1, file: "Progress.dc.html",   // 표준 페이지(261209 공통틀표, tools/std/mkprog.cjs) — gen-db가 생성하지 않음
    m: [5, 3], title: "진도", tn: "클래스", noun: "진도", unit: "건",
    tabs: ["진행 중", "다음", "끝남"], cols: ["교재", "현재 단원", "진도율", "진도 방식", "개별 학생"], num: ["진도율"], sel: ["교재", "진도 방식"],
    rows: [] },
  { id: "pgm", after: "schcal", std: true, file: "Programs.dc.html", m: [5, 1], title: "프로그램", stChips: { vals: ["사용중", "미사용"], now: ["사용중"], view: "프로그램", label: "상태" }, tn: "프로그램", noun: "프로그램", unit: "개",   // 라이브러리 › 프로그램 = 예체능 수업이 교재 자리에 쓰는 것(대표 261211 — 교재에서 분리, 사용중 · 미사용 탭). 교재비 계산에서는 빠짐
    tabs: ["사용중", "미사용"], cols: ["과목", "대상", "단계 수", "강사", "쓰는 클래스"], num: ["단계 수"], sel: ["과목", "대상", "강사"],
    rows: [["발레 기초 프로그램", "사용중", "무용", "초등 저학년", 8, "강하다", ""], ["수채화 입문 프로그램", "사용중", "미술", "초등 전체", 6, "양가윤", ""],
      ["피아노 단계 프로그램", "사용중", "음악", "초등 전체", 12, "박도현", ""], ["태권도 품띠 프로그램", "사용중", "체육", "유치 · 초등", 10, "김미소", ""],
      ["창의 코딩 프로그램", "사용중", "코딩", "초등 고학년 · 중등", 8, "강하다", ""], ["방학 요리 체험 프로그램", "미사용", "체험", "초등 고학년", 4, "양가윤", ""],
      ["축구 기초 프로그램", "미사용", "체육", "초등 저학년", 6, "김미소", ""]] },
  { id: "curr", after: "pgm", std: true, file: "Curricula.dc.html", m: [5, 2], title: "커리큘럼", tn: "커리큘럼", noun: "커리큘럼", unit: "개",   // 라이브러리 › 커리큘럼 = 원장이 교재 줄을 순서대로 이어 만드는 표(대표 261211 "나중 기능 — 쉬운 표", 지금은 자리 설계: 줄 하나 = 교재를 이은 학습 경로)
    tabs: ["사용중", "보관"], cols: ["과목", "대상", "교재 순서", "교재 수", "쓰는 클래스"], num: ["교재 수"], sel: ["과목", "대상"],
    rows: [["중등 수학 기본 경로", "사용중", "수학", "중1 · 중2", 3, "기초 수학 1 → 기초 수학 2 → 실전 수학 1", "중1 수학 A반 · 중2 수학 A반"], ["초등 영어 읽기 경로", "사용중", "영어", "초등 고학년", 3, "읽기 입문 → 읽기 1 → 읽기 2", "초5 영어 B반"],
      ["중등 국어 독해 경로", "보관", "국어", "중2 · 중3", 2, "독해 기초 → 독해 심화", ""]] },
  ],
  gens: [
    { out: "Library", gen: "mklib", args: [], after: "IntegStd" },
    { out: "TextbookStd", gen: "mktextbook", args: [], after: "Library" },
    { out: "Progress", gen: "mkprog", args: [], after: "TextbookStd" },
    { out: "MaterialStd", gen: "mkmaterials", args: [], after: "SchCalStd" },
    { out: "ProgramStd", gen: "mkplain", args: ["pgm"], after: "MaterialStd" },
    { out: "CurriculumStd", gen: "mkplain", args: ["curr"], after: "ProgramStd" },
  ],
  extra: {},
};
