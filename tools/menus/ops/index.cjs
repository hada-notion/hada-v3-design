// 운영 메뉴 폴더 — 운영(레일 2) 아래 6칸: 공지사항 2,0 · 일정 2,1 · 할 일 2,2 · 기록장 2,3 · 자료 2,4 · 법정서류 2,5 (+ 메뉴 없는 체크 예시 tdck)
// 규칙: 과제 261208-v3공통틀표\결과\메뉴폴더-규칙-261211.md · 합치는 곳: tools/menus/load.cjs · 화면은 tools/std/build-std.cjs + 매니페스트로 조립(옛 mksched·mktodo·mkfiles 생성기는 261213 지움)
module.exports = {
  menu: "ops",
  screens: [
    { id: "flstd", file: "FilesStd.dc.html", menus: [[2,4]], after: "snstd" },   // 운영 › 자료실 = 표준 표 페이지(데이터 = 자료 저장 hada-v3-files · 예시 6개, tools/std/build-std.cjs · 261209 대표 "다음 메뉴로") — 옛 DB 화면 files는 메뉴에서 뺌
    { id: "notestd", file: "NoteStd.dc.html", menus: [[2,3]], after: "rtstd" },   // 기록장 = 일반 표 페이지(명세 db-specs 그대로, tools/std/build-std.cjs(일반 표) · 261210 대표 "전부 옮기고")
    { id: "noticestd", file: "NoticeStd.dc.html", menus: [[2,0]], after: "notestd", store: "notestd" },   // 운영 › 공지사항 = 기록장의 공지 줄만 따로 뺀 읽기 표 페이지(공지 중 · 이전 공지, tools/std/notice-extra.js · 261211 대표)
    { id: "legalstd", file: "LegalStd.dc.html", menus: [[2,5]], after: "menustd" },   // 운영 › 법정서류 = 4개 서류 탭 + 기간 머리 미리보기 표(tools/std/legal-extra.cjs · 261211 대표)
    { id: "todostd", file: "TodoPlainStd.dc.html", menus: [[2,2]], after: "billstd" },   // 할 일 = 일반 표 페이지(명세 db-specs 그대로, tools/std/build-std.cjs(일반 표) · 261210 대표 "전부 옮기고")
    { id: "tdck", file: "TodoStd.dc.html", menus: [], after: "slstd" },   // 할 일 표준 체크 페이지(둘째 예시 — 같은 공용 표, 명세만 다름: 완료 하나 · 마감일 · 일괄 자동, tools/std/build-std.cjs)   // 수업 > 출결 표준 체크 페이지(공용 표 체크 보기 + 출결 명세, tools/std/build-std.cjs, 과제 261208-v3공통틀표) — 대표 확인 뒤 출결 메뉴로
    { id: "cal", file: "SchedStd.dc.html", menus: [[2,1]], after: "tdck" },   // 운영 > 일정 = 표준 캘린더 페이지(공용 표 + 일정 명세, 과제 261208-v3공통틀표 · 대표 사용성 시험 261209 "막힘부터 고쳐"로 일정 메뉴가 됨)
  ],
  specs: [
  { id: "todo", noScreen: true, file: "Todo.dc.html", m: [2, 2], nav: { tab: '할 일' }, title: "할 일", tn: "할 일", noun: "할 일", unit: "개",
    tabs: ["할 일", "진행 중", "완료"], cols: ["담당", "마감일", "관련 학생", "우선순위", "내용", "보류"], date: ["마감일"], sel: ["담당", "관련 학생", "우선순위", "보류"],
    doc: "내용",   // 보조창 기록 탭 = 읽기 · 편집 · 저장 · 취소 편집기(대표 261211)
    rows: [] },
  // 운영 › 할 일(체크 판, tdck) — 옛 손글 블록 todo-block.js를 명세로 옮김(261213): 일반 표 + 체크(완료 하나 · 마감일 · 일괄 자동) + 분류로 묶음. 덧붙임 tools/menus/ops/todo-check-extra.js(묶음 · 같은 분류 보조창 탭 · 메모)
  { id: "tdck", noScreen: true, after: "todo", file: "TodoStd.dc.html", m: [2, 2], title: "할 일", tn: "할 일", noun: "할 일", unit: "개",
    tabs: ["할 일", "보관"], cols: ["분류", "담당", "마감일", "상태", "메모"], date: ["마감일"], sel: ["분류", "담당", "상태"],
    view: 6, check: { col: "상태", none: "할 일", states: [{ v: "완료", sym: "\u2713", color: "초록" }], memo: "메모", day: "마감일", bulk: { label: "모두 완료", to: "완료" } },
    noAll: true, list: { noIni: true },   // 전체 탭 없음 · 줄 앞 이니셜 칩 없음(체크 동그라미와 겹침)
    rows: [] },   // 예시 줄은 tools/menus/ops/seed.js(체험 데이터)
  { id: "note", noScreen: true, after: "todo", file: "Notebook.dc.html", m: [2, 3], title: "기록장", tn: "제목", ttl: { t: ['@'], s: ['작성자', '날짜'] }, noun: "기록", unit: "건",
    // 탭 = 노션 "v3 메뉴 정리 메모"의 기록장 쓰임(공지·인수인계·회의록·수업계획·홍보 …) 중 대표 261210 "공지사항이 필요해 · 인수인계" 먼저. 공지는 피드 맨 위 고정
    // 대표 261211: 기록장 → 운영 기록 · 구분(탭) = 업무 · 시설 · 업무 아래 종류 = 공지 · 인수인계 · 회의록 · '학생' 구분은 빠짐(학생 글은 학생 기록 메모로)
    tabs: ["업무", "시설"], cols: ["종류", "날짜", "작성자", "관련 학생", "내용"], date: ["날짜"], sel: ["종류", "작성자", "관련 학생"],
    view: 5, feed: { by: "작성자", at: "날짜", body: "내용" }, rel: { by: "관련 학생" },   // 보조창 관련 기록 = 같은 학생의 다른 기록 + 상담(대표 261210) icon: { "성격": "원본", "모양": "pen" },   // 줄 아이콘 = 페이지 아이콘(사람이 고름, 처음 = 연필 · 대표 261210)   // 처음 보기 = 피드(261210 대표 "운영의 기록장을 예시로 공용 피드 보기") · 내용 = 글 본문
    rows: [] },
  // 운영 › 공지사항(대표 261211): 기록장(운영 기록)에서 종류가 '공지'인 줄만 직관적으로 따로 뺀 읽기 화면 — 쓰기 · 수정은 기록장. 탭 = 공지 중(날짜가 지난 30일 안) · 이전 공지(그보다 오래), 화면 덧붙임 tools/std/notice-extra.js
  { id: "notice", after: "note", std: true, file: "NoticeStd.dc.html", m: [2, 0], title: "공지사항", tn: "제목", noun: "공지", unit: "건",
    tabs: ["공지 중", "이전 공지"], cols: ["종류", "날짜", "작성자", "관련 학생", "내용"], date: ["날짜"], sel: ["종류", "작성자", "관련 학생"],
    view: 5, feed: { by: "작성자", at: "날짜", body: "내용" },
    rows: [] },
  // 운영 › 법정서류(대표 261211): 원본(project1 legal_documents) 4개 서류를 탭으로 — 출석부 · 수강생 대장 · 영수증 원부 · 금전출납부. 기간 머리로 조회, 미리보기 표는 읽기만. 화면 덧붙임 tools/std/legal-extra.cjs
  { id: "legal", after: "menu", std: true, menuLinks: [{ label: "결제 · 영수증", menu: [9, 2] }, { label: "비용 · 출납", menu: [9, 3] }], file: "LegalStd.dc.html", m: [2, 5], title: "법정서류", tn: "서류", ttl: { t: ['@'], s: ['학생', '기간'] }, noun: "서류", unit: "건",
    tabs: ["출석부", "수강생 대장", "영수증 원부", "금전출납부"], cols: ["학생", "클래스", "기간", "출석", "지각", "결석", "입원일", "퇴원일", "교습비", "결제일", "금액", "결제 방법", "적요", "입금", "출금"], num: ["출석", "지각", "결석", "교습비", "금액", "입금", "출금"], date: ["입원일", "퇴원일", "결제일"], dateDecl: { "기간": { kind: "month", pair: "single", src: "fixed", note: "35 receipts.month(결정5: hada-month) · 조회 기간 머리" }, "결제일": { kind: "date", pair: "single", src: "fixed", note: "33 receipts.paid_on · 39 cash_entries.paid_on — 영수증 원부·금전출납부 두 탭이 같은 칸을 씀, 미리보기는 읽기" } }, sel: ["학생", "클래스", "결제 방법"],
    tabCols: { "출석부": ["학생", "클래스", "기간", "출석", "지각", "결석"], "수강생 대장": ["학생", "클래스", "기간", "입원일", "퇴원일", "교습비"], "영수증 원부": ["학생", "기간", "결제일", "금액", "결제 방법"], "금전출납부": ["기간", "결제일", "적요", "입금", "출금"] },
    rows: [] },
  // 운영 › 자료실(flstd) — 옛 손글 블록 files-block.js를 명세로 옮김(261213): 일반 표 + 덧붙임 files-extra.js(자료 저장 hada-v3-files · 파일 칸 · 파일 이력 보조창 · 남의 자료 수정 거절). 라이브러리 › 자료(materialstd)가 같은 명세에 갈래 '학습자료'를 얹어 씀
  { id: "flstd", noScreen: true, after: "files", file: "FilesStd.dc.html", m: [2, 4], title: "자료실", tn: "이름", noun: "자료", unit: "개",
    tabs: ["운영 자료"], tabColor: { "운영 자료": "⟦값:강조|글자⟧" }, cols: ["구분", "태그", "파일", "업로드자", "업로드일시", "파일 종류", "크기"], date: ["업로드일시"], calNo: ["업로드일시"], sel: ["구분"], view: 1,
    ro: { "업로드자": "올린 사람이 저절로 들어갑니다", "업로드일시": "마지막으로 올린 때입니다", "파일 종류": "올린 파일에서 모읍니다", "크기": "올린 파일 크기의 합입니다" },
    rows: [] },
  { id: "files", noScreen: true, after: "legal", file: "Files.dc.html", m: [2, 4], title: "자료", tn: "파일", noun: "자료", unit: "개",
    tabs: ["운영 자료", "학습 자료"], cols: ["영역", "종류", "크기", "업로드자", "올린 날"], date: ["올린 날"], sel: ["영역", "종류", "업로드자"],
    rows: [] },
  ],
  gens: [
    { out: "FilesStd", gen: "build-std", args: ["std-files"], after: "FeeStd" },
    { out: "SchedStd", gen: "build-std", args: ["std-sched"], after: "RoutineStd" },
    { out: "TodoStd", gen: "build-std", args: ["std-todo"], after: "SendsStd" },
    { out: "NoteStd", gen: "build-std", args: ["note"], after: "MakeupStd" },
    { out: "NoticeStd", gen: "build-std", args: ["notice"], after: "NoteStd" },
    { out: "LegalStd", gen: "build-std", args: ["legal"], after: "TodayStd" },
    { out: "TodoPlainStd", gen: "build-std", args: ["todo"], after: "MenuStd" },
  ],
  extra: {
    note: { wrap: true, files: ["../srv-rows.js", "plain-info.js", "../menus/ops/note-extra.js"] },
    todo: { wrap: true, files: ["plain-info.js", "../menus/ops/todo-mirror.js"] },
    tdck: { wrap: true, files: ["../menus/ops/todo-check-extra.js"] },
    flstd: { wrap: true, files: ["../rec-store.js", "plain-info.js", "../menus/ops/files-extra.js"] },
    notice: { wrap: true, files: ["plain-info.js", "../menus/ops/notice-extra.js"] },
    legal: { wrap: true, files: ["../menus/ops/legal-extra.cjs"] },
  },
};
