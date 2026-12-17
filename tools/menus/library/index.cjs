// 라이브러리 메뉴 폴더(5): 교재 lib · 프로그램 pgm · 커리큘럼 curr(옮기기만, 기능은 클래스와 함께 나중) · 진도 prog. 규칙: 261208-v3공통틀표\결과\메뉴폴더-규칙-261211.md
// 화면은 tools/std/build-std.cjs가 매니페스트(tools/std/manifest)와 이 폴더의 *-extra.js 덧붙임으로 조립함(옛 mklib · mkprog 생성기는 261213 지움). lib-seed.js는 학교 화면도 쓰므로 tools/std 공용.
// 교재 표의 열(이름 · 순서) — 모양(칩 · 선택 목록 · 읽기 칸)은 lib-extra.js libCols0. '관' 칸은 관이 둘 이상일 때만 덧붙임이 끝에 붙임
const LIB_COLS = ["과목", "학년", "종류", "쓰는 클래스", "전체 분량", "교재 유형", "출판사", "사용 학교", "교재비", "정가", "진도 단위", "영역", "구분", "ISBN13", "표지"];
module.exports = {
  menu: "library",
  screens: [
    { id: "pgmstd", file: "ProgramStd.dc.html", menus: [[5, 1]], after: "schcalstd" },   // 라이브러리 › 프로그램 = 교재 저장에서 종류='프로그램'만(서버 판 69)
    { id: "currstd", file: "CurriculumStd.dc.html", menus: [[5, 2]], after: "pgmstd" },   // 라이브러리 › 커리큘럼 = 일반 표 페이지(교재 순서 경로, 명세 db-specs curr · 261211 대표 — 쉬운 표는 나중)
    { id: "materialstd", file: "MaterialStd.dc.html", menus: [[5,5]], after: "currstd" },   // 라이브러리 › 자료 = 자료실 저장(hada-v3-files)의 구분 '학습 자료'만 보는 표 페이지(tools/std/build-std.cjs · 261211 대표)
  ],
  // lib · prog는 std: 1 — SCREENS 줄 없이 build-app이 화면을 자동 추가
  specs: [
  // 라이브러리 › 자료(materialstd) — 옛 손글 블록 files-block.js(+ 변형 학습자료)를 명세로 옮김(261213): 운영 자료 명세 flstd와 같은 자료 저장 · 같은 덧붙임(tools/menus/ops/files-extra.js), 갈래 '학습자료'만 덮음(탭 하나 · 구분 칸 자리 · 현황 탭). 명세 별칭 = 운영 flstd를 읽어 씀
  Object.assign({}, require("../ops/index.cjs").specs.find((x) => x.id === "flstd"), { id: "materialstd", after: "curr", file: "MaterialStd.dc.html", m: [5, 5], title: "자료",
    variant: { "학습자료": {
      tabs: [{ label: "학습 자료", status: "학습 자료", color: "⟦값:초록-6⟧", empty: { add: true } }],
      cols: { move: [["구분", "업로드일시"]] },
      dash: { first: true, t: "현황", line: { t: "{name}", s: "{태그} · {업로드자}", b: "{파일}" },
        kpi: [{ t: "자료", u: "건", ink: "⟦값:초록-6⟧", now: { src: "self", agg: "count" }, sub: "올려 둔 학습 자료" },
          { t: "파일 없음", u: "건", ink: "⟦값:주황-7⟧", now: { src: "self", agg: "count", where: { "파일": "" } }, sub: "파일을 올려야 합니다", subZero: "모두 파일이 있습니다" }],
        cards: [{ id: "lb-m1", type: "list", grp: 0, span: 2, t: "최근 올린 자료", sub: "{n}건", max: 8, none: "올린 자료가 없습니다", src: "self", sort: ["-업로드일시"] },
          { id: "lb-m2", type: "chart", grp: 0, span: 2, t: "올린 사람별", x: "업로드자", src: "self", kinds: ["hbar", "pie"], kind: "hbar" }] } } } }),
  // 교재 · 교과서 · 프로그램(옛 손글 블록 lib-block.js를 명세로 옮김 261213): 일반 표 + 명세 값(낱말 · 단위 · 열 이름 · 갈래) · 동작은 덧붙임 lib-extra.js(+ 교과서 · 프로그램 몫 textbook-extra.js · pgm-extra.js). 갈래 = 매니페스트 "variant"
  { id: "lib", after: "tt", std: 1, file: "Library.dc.html",   // 표준 카드 페이지(261208 공통틀표) — gen-db가 생성하지 않음
    m: [5, 0], infoCard: "A", title: "교재", tn: "교재", noun: "교재", unit: "권",
    tabs: ["사용 중", "보관"], cols: LIB_COLS, num: ["전체 분량"], sel: ["과목", "학년", "출판사"],
    rows: [] },
  { id: "textbook", after: "lib", std: 1, file: "TextbookStd.dc.html",   // 교과서 = 교재 줄 중 유형=교과서만 보는 카드 페이지(원본은 교재 저장 한 곳 · 261211 대표)
    m: [5, 4], infoCard: "A", title: "교과서", tn: "교재", noun: "교과서", unit: "권",
    tabs: ["사용 중", "보관"], cols: LIB_COLS, num: ["전체 분량"], sel: ["과목", "학년", "출판사"],
    variant: { "교과서": { noun: "교과서", unit: "권", newRow: { kind: "교과서" }, cols: { move: [["사용 학교", "쓰는 클래스"]] } } },
    rows: [] },
  { id: "prog", after: "textbook", std: 1, file: "Progress.dc.html",   // 표준 페이지(261209 공통틀표, tools/std/build-std.cjs) — gen-db가 생성하지 않음
    m: [5, 3], title: "진도", tn: "클래스", ttl: { t: ['교재'], tDef: '진도', s: ['@'] }, tnShow: '진도', noun: "진도", unit: "건",
    // 옛 손글 블록 prog-block.js를 명세로 옮김(261213): 단계 칩(stChips) + 현황(dash) + 목록 처음 보기(view 2). 덧붙임 tools/menus/library/prog-extra.js(단계 색 · 빈 화면 안내 · 진도 기록 탭 · 줄 메뉴 · 값 막대 · 진도 계산 연결)
    tabs: ["진행 중", "다음", "사용 안 함", "완료"], stChips: { vals: ["다음", "진행 중", "완료", "사용 안 함"], now: ["다음", "진행 중"], view: "진도", label: "단계" }, view: 2,
    cols: ["교재", "현재 단원", "진도율", "개별 학생"], num: ["진도율"], sel: ["교재"],
    dash: { first: true, t: "현황", line: { t: "{클래스}", s: "{교재} · {현재 단원}", b: "{진도율}", rules: [{ when: { "현재 단원": "" }, set: { s: "{교재} · 단원 전" } }] },
      kpi: [
        { t: "진행 중", u: "건", now: { src: "self", where: { 상태: "진행 중" }, agg: "count" }, sub: "학습기록으로 올라가는 중", drill: true },
        { t: "다음", u: "건", now: { src: "self", where: { 상태: "다음" }, agg: "count" }, sub: "곧 시작할 교재", subZero: "대기 중인 진도가 없습니다", drill: true },
        { t: "진도 목록", u: "건", span: 6, now: { src: "self", where: { 상태: ["다음", "진행 중"] }, agg: "count" }, sub: "다음 · 진행 중 · 완료 {n}건은 단계 칩에서 켭니다", vals: { n: { src: "self", where: { 상태: "완료" }, agg: "count" } }, drill: true }],
      cards: [
        { id: "lb-p1", type: "list", grp: 0, span: 2, t: "클래스별 진도율", sub: "{n}건 · 진행 중", max: 12, none: "진행 중인 진도가 없습니다", src: "self", where: { 상태: "진행 중" } },
        { id: "lb-p2", type: "chart", grp: 0, span: 1, t: "영역별 진도", x: "영역", src: "self", where: { 상태: ["다음", "진행 중"] }, kinds: ["hbar", "pie"], kind: "hbar" },
        { id: "lb-p3", type: "list", grp: 0, span: 1, t: "진도가 더딘 반", sub: "{n}건 · 진도율 30% 미만", max: 8, none: "더딘 진도가 없습니다", src: "slow" }] },
    rows: [] },
  { id: "pgm", after: "textbook", std: 1, file: "ProgramStd.dc.html",   // 프로그램(옛 과정) = 교재 저장(lib)에서 종류='프로그램'만 보는 카드 페이지(대표 261213 안 A — 서버 값 books.kind '프로그램'(판 69))
    m: [5, 1], title: "프로그램", tn: "교재", noun: "프로그램", unit: "개",
    tabs: ["사용 중", "보관"], cols: LIB_COLS, num: ["전체 분량"], sel: ["과목", "학년"],
    variant: { "과정": { noun: "프로그램", unit: "개", newRow: { bk: "프로그램", unit: "n단계" }, cols: { drop: ["교재 유형", "출판사", "사용 학교", "영역", "구분", "ISBN13"] } } },
    rows: [] },
  { id: "curr", after: "pgm", std: true, file: "Curricula.dc.html", m: [5, 2], title: "커리큘럼", tn: "커리큘럼", noun: "커리큘럼", unit: "개",   // 라이브러리 › 커리큘럼 = 원장이 교재 줄을 순서대로 이어 만드는 표(대표 261211 "나중 기능 — 쉬운 표", 지금은 자리 설계: 줄 하나 = 교재를 이은 학습 경로)
    tabs: ["사용중", "보관"], cols: ["과목", "대상", "교재 순서", "교재 수", "쓰는 클래스"], num: ["교재 수"], sel: ["과목", "대상"],
    rows: [["중등 수학 기본 경로", "사용중", "수학", "중1 · 중2", 3, "기초 수학 1 → 기초 수학 2 → 실전 수학 1", "중3 수학 심화반 · 중2 수학 A반"], ["초등 영어 읽기 경로", "사용중", "영어", "초등 고학년", 3, "읽기 입문 → 읽기 1 → 읽기 2", "초6 영어 회화반"],
      ["중등 국어 독해 경로", "보관", "국어", "중2 · 중3", 2, "독해 기초 → 독해 심화", ""]] },
  ],
  gens: [
    { out: "Library", gen: "build-std", args: ["std-lib"], after: "IntegStd" },
    { out: "TextbookStd", gen: "build-std", args: ["std-textbook"], after: "Library" },
    { out: "Progress", gen: "build-std", args: ["std-prog"], after: "TextbookStd" },
    { out: "MaterialStd", gen: "build-std", args: ["std-material"], after: "SchCalStd" },
    { out: "ProgramStd", gen: "build-std", args: ["std-pgm"], after: "MaterialStd" },
    { out: "CurriculumStd", gen: "build-std", args: ["curr"], after: "ProgramStd" },
  ],
  extra: {
    prog: { wrap: true, files: ["lib-seed.js", "../menus/library/subj-pick.cjs", "../menus/library/prog-extra.js"] },
    materialstd: { wrap: true, files: ["../rec-store.js", "../menus/ops/files-extra.js"] },
    lib: { wrap: true, files: ["lib-seed.js", "../menus/library/lib-extra.js", "../menus/library/subj-pick.cjs"] },
    textbook: { wrap: true, files: ["lib-seed.js", "../menus/library/lib-extra.js", "../menus/library/textbook-extra.js", "../menus/library/subj-pick.cjs"] },
    pgm: { wrap: true, files: ["lib-seed.js", "../menus/library/lib-extra.js", "../menus/library/pgm-extra.js", "../menus/library/subj-pick.cjs"] },
  },
};
