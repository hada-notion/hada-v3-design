// 라이브러리 메뉴 폴더(5): 교재 lib · 프로그램 pgm · 커리큘럼 curr(옮기기만, 기능은 클래스와 함께 나중) · 진도 prog. 규칙: 261208-v3공통틀표\결과\메뉴폴더-규칙-261211.md
// 화면은 tools/std/build-std.cjs가 매니페스트(tools/std/manifest)와 이 폴더의 *-extra.js 덧붙임으로 조립함(옛 mklib · mkprog 생성기는 261213 지움). lib-seed.js는 학교 화면도 쓰므로 tools/std 공용.
// 교재 표의 열(이름 · 순서) — 모양(칩 · 선택 목록 · 읽기 칸)은 lib-extra.js libCols0. '관' 칸은 관이 둘 이상일 때만 덧붙임이 끝에 붙임
const LIB_COLS = ["과목", "학년", "종류", "사용 클래스", "전체 분량", "교재 유형", "출판사", "사용 학교", "교재비", "정가", "진도 단위", "영역", "구분", "ISBN13", "표지"];
module.exports = {
  menu: "library",
  screens: [
    { id: "pgmstd", file: "ProgramStd.dc.html", menus: [[5, 1]], after: "schcalstd" },   // 라이브러리 › 프로그램 = 교재 저장에서 종류='프로그램'만(서버 판 69)
    { id: "currstd", file: "CurriculumStd.dc.html", menus: [[5, 2], [5, 6]], after: "pgmstd" },   // 라이브러리 › 커리큘럼 = 과목 지도(교차표, 판 118 · 대표 261221) — 사이드 이름 · 제목 · 주소 모두 '커리큘럼'(지금 '과목' 자리 · 순서 · 아이콘 그대로), 옛 '과목' 칸(5,6)은 숨김 — 옛 저장 자리 · 옛 주소 #/라이브러리/과목은 커리큘럼으로 이어 줌(build-app AL · 틀 movedMenus). 근거: 서버 저장소 docs/결정/화면/커리큘럼-메뉴-이름.md(261221 대표)
    { id: "materialstd", file: "MaterialStd.dc.html", menus: [[5,5]], after: "currstd" },   // 라이브러리 › 자료 = 자료실 저장(hada-v3-files)의 구분 '학습 자료'만 보는 표 페이지(tools/std/build-std.cjs · 261211 대표)
  ],
  // lib · prog는 std: 1 — SCREENS 줄 없이 build-app이 화면을 자동 추가
  specs: [
  // 라이브러리 › 자료(materialstd) — 옛 손글 블록 files-block.js(+ 변형 학습자료)를 명세로 옮김(261213): 운영 자료 명세 flstd와 같은 자료 저장 · 같은 덧붙임(tools/menus/ops/files-extra.js), 갈래 '학습자료'만 덮음(탭 하나 · 구분 칸 자리) · 처음 보기 = 표(5-5, 현황 탭 걷어 냄). 명세 별칭 = 운영 flstd를 읽어 씀
  Object.assign({}, require("../ops/index.cjs").specs.find((x) => x.id === "flstd"), { id: "materialstd", after: "curr", file: "MaterialStd.dc.html", m: [5, 5], title: "자료", view: 0,
    variant: { "학습자료": {
      tabs: [{ label: "학습 자료", status: "학습 자료", color: "⟦값:초록-6⟧", empty: { add: true } }],
      cols: { move: [["구분", "업로드일시"]] } } } }),
  // 교재 · 교과서 · 프로그램(옛 손글 블록 lib-block.js를 명세로 옮김 261213): 일반 표 + 명세 값(낱말 · 단위 · 열 이름 · 갈래) · 동작은 덧붙임 lib-extra.js(+ 교과서 · 프로그램 몫 textbook-extra.js · pgm-extra.js). 갈래 = 매니페스트 "variant"
  { id: "lib", after: "tt", std: 1, file: "Library.dc.html",   // 표준 카드 페이지(261208 공통틀표) — gen-db가 생성하지 않음
    m: [5, 0], infoCard: "A", title: "교재", tn: "교재", noun: "교재", unit: "권",
    tabs: ["사용 중", "보관"], cols: LIB_COLS, num: ["전체 분량"], sel: ["과목", "학년", "출판사"],
    rows: [] },
  { id: "textbook", after: "lib", std: 1, file: "TextbookStd.dc.html",   // 교과서 = 교재 줄 중 유형=교과서만 보는 카드 페이지(원본은 교재 저장 한 곳 · 261211 대표)
    m: [5, 4], infoCard: "A", title: "교과서", tn: "교재", noun: "교과서", unit: "권",
    tabs: ["사용 중", "보관"], cols: LIB_COLS, num: ["전체 분량"], sel: ["과목", "학년", "출판사"],
    variant: { "교과서": { noun: "교과서", unit: "권", newRow: { kind: "교과서" }, cols: { move: [["사용 학교", "사용 클래스"]] } } },
    rows: [] },
  { id: "prog", after: "textbook", std: 1, file: "Progress.dc.html",   // 표준 페이지(261209 공통틀표, tools/std/build-std.cjs) — gen-db가 생성하지 않음
    m: [5, 3], title: "진도", tn: "학생", ttl: { t: ['교재'], tDef: '진도', s: ['@'] }, tnShow: '진도', noun: "진도교재", unit: "권",
    // 6-6(대표 261221 초안 31줄): 줄 = 진도교재 한 권 = 학생(수강) × 교재 — 서버 모델(progresses + 칸 표기, 판 120 · 122) 한 벌. 탭 = 상태 칩(stChips) + 처음 보기 = 표. 칸은 모두 읽기(진도는 칸 표기에서 셈). 덧붙임 tools/menus/library/prog-extra.js(칸 선언 · 보조창 정보 · 칸 현황 · 학습활동 · 할 일 도우미 · 서버 길) + 공용 prog-cells.js(칸 읽기 · 손 표기)
    tabs: ["진행 중", "다음", "미사용", "완료"], stChips: { vals: ["다음", "진행 중", "완료", "미사용"], now: ["다음", "진행 중"], view: "진도", label: "상태" }, view: 0,
    cols: ["클래스", "교재", "커리큘럼", "상태", "진도율", "체크한 칸", "지금 위치", "최근 학습활동", "과목"], num: ["진도율"], sel: ["클래스", "교재", "커리큘럼", "상태", "과목"], date: ["최근 학습활동"], ro: { "클래스": 1, "교재": 1, "커리큘럼": 1, "상태": 1, "진도율": 1, "체크한 칸": 1, "지금 위치": 1, "최근 학습활동": 1, "과목": 1 },
    help: { '커리큘럼': '클래스가 과목 지도에서 고른 칸(코스 · 단계) — 커리큘럼 밖 = 학생에게 따로 준 교재', '진도율': '체크한 칸 ÷ 전체 칸 — 마지막 위치가 아닙니다', '지금 위치': '가장 뒤에 표기한 칸', '최근 학습활동': '이 교재로 적은 가장 최근 학습기록의 수업 날' },
    rows: [] },
  { id: "pgm", after: "textbook", std: 1, file: "ProgramStd.dc.html",   // 프로그램(옛 과정) = 교재 저장(lib)에서 종류='프로그램'만 보는 카드 페이지(대표 261213 안 A — 서버 값 books.kind '프로그램'(판 69))
    m: [5, 1], title: "프로그램", tn: "교재", noun: "프로그램", unit: "개",
    tabs: ["사용 중", "보관"], cols: LIB_COLS, num: ["전체 분량"], sel: ["과목", "학년"],
    variant: { "과정": { noun: "프로그램", unit: "개", newRow: { bk: "프로그램", unit: "n강" }, cols: { drop: ["교재 유형", "출판사", "사용 학교", "영역", "구분", "ISBN13"] } } },
    rows: [] },
  { id: "curr", after: "pgm", std: true, file: "Curricula.dc.html", m: [5, 2], title: "커리큘럼", tn: "교재", noun: "칸", unit: "칸", view: 7, noAll: true,   // 라이브러리 › 커리큘럼 = 과목 지도(서버 판 118 · 대표 261221 결정 제품/커리큘럼-과목-지도): 과목(필터 칩)마다 교차표 한 장 — 행 코스 × 열 단계 × 칸 교재 한 권. 표의 줄 = 칸(이름 칸 = 교재), 축 · 칸 고치기 · 보조창 = 덧붙임 curr-extra.js(명세 cross), 예시 = seed-curr.js
    tabs: ["과목 지도"], cols: ["과목", "코스", "단계", "종류", "분량", "고른 클래스"], num: [], sel: ["과목", "코스", "단계"],
    help: { '코스': '지도의 행 — 같은 단계에 교재가 여러 권이면 코스를 나눕니다', '단계': '지도의 열 — 왼쪽에서 오른쪽으로 배우는 순서', '고른 클래스': '클래스 › 커리큘럼 탭에서 이 칸을 고른 클래스' },
    rows: [] },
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
    prog: { wrap: true, files: ["../srv-rows.js", "lib-seed.js", "../menus/library/subj-pick.cjs", "../menus/library/prog-cells.js", "../menus/library/prog-extra.js"] },
    materialstd: { wrap: true, files: ["../rec-store.js", "../menus/library/lib-info.js", "../menus/ops/files-extra.js"] },
    lib: { wrap: true, files: ["../srv-rows.js", "lib-seed.js", "../menus/library/lib-info.js", "../menus/library/lib-extra.js", "../menus/library/subj-pick.cjs"] },
    textbook: { wrap: true, files: ["../srv-rows.js", "lib-seed.js", "../menus/library/lib-info.js", "../menus/library/lib-extra.js", "../menus/library/textbook-extra.js", "../menus/library/subj-pick.cjs"] },
    pgm: { wrap: true, files: ["../srv-rows.js", "lib-seed.js", "../menus/library/lib-info.js", "../menus/library/lib-extra.js", "../menus/library/pgm-extra.js", "../menus/library/subj-pick.cjs"] },
    curr: { wrap: true, files: ["../srv-rows.js", "lib-seed.js", "../menus/library/subj-pick.cjs", "../menus/library/curr-extra.js"] },
  },
};
