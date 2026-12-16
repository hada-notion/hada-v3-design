// 설정 메뉴 폴더(레일 12) — 학원정보 · 메뉴 · 옵션 · 연동 · 설정 묶음(권한 · 알림 · DB 관리 · 휴지통). 매뉴얼은 별도(man).
// 규칙: 과제 261208-v3공통틀표\결과\메뉴폴더-규칙-261211.md · 합치는 곳: tools/menus/load.cjs
// 옵션 명세 = opt-spec.cjs(공용 명세 목록 std/base-specs.cjs가 불러옴 — build-std이 다른 화면의 옵션 연결에 읽음). 설정 묶음 생성기 = tools/gen-settings.cjs(공용 위치).
module.exports = {
  menu: "settings",
  screens: [
    { id: "igstd", file: "IntegStd.dc.html", menus: [[12, 6]], after: "flstd" },   // 설정 › 연동 = 표준 표 페이지(바깥 서비스 키 입력 · 시험 · 삭제, 데이터 = hada-v3-integ 끝 4자리만, tools/std/build-std.cjs · 261209 대표 "설정 › 연동부터")
    { id: "menustd", file: "MenuStd.dc.html", menus: [[12, 3]], after: "todaystd" },   // 설정 › 메뉴 = 사이드 메뉴 구성 · 표시 설정 표 페이지(tools/std/menu-extra.cjs · 261211 대표)
    { id: "optstd", file: "OptStd.dc.html", menus: [[12, 4]], after: "makeupstd" },   // 옵션 = 표 한 장(옵션 하나 = 한 줄, 명세 optlist) + 줄을 누르면 값 보조창(이름 · 색 · 순서 · 사용, tools/menus/settings/opt-extra.cjs · 대표 261212). 옛 탭 명세 opt는 값 원본(처음 값)으로만 남음. 이전: (영역 · 과목 · 기타경비 · 청구서 종류 · 휴가 종류 · 연차 기준 탭) = 값 목록을 정하는 한 화면(대표 261211 — 과목 · 청구 항목 · 휴가 종류를 옵션으로)
    { id: "notifstd", file: "NotifStd.dc.html", menus: [[12, 5]] },   // 설정 › 알림톡 = 공용 표(대표 261213 직접 그린 곳 교체 3, tools/menus/settings/notif-extra.cjs) — 보낼 수 있음 칸 = 칸 종류 toggle
    { id: "trashstd", file: "TrashStd.dc.html", menus: [[12, 8]] },   // 설정 › 휴지통 = 공용 표(대표 261213 직접 그린 곳 교체 3, tools/menus/settings/trash-extra.cjs) — 관리 칸 = acts(복원 · 영구 삭제 확인 창)
    { id: "permstd", file: "PermStd.dc.html", menus: [[12, 2]] },   // 설정 › 권한 = 공용 표(대표 261213 직접 그린 곳 교체 3·4, tools/menus/settings/perm-extra.cjs) — 직원 연결(직원 초대 = 확인 창 fields) · 역할 권한(강사 권한 칸 = sel + set)
    { id: "dbmstd", file: "DbmStd.dc.html", menus: [[12, 7]] },   // 설정 › DB 관리 = 공용 표(대표 261213 직접 그린 곳 교체 3, tools/menus/settings/dbm-extra.cjs) — 읽기 전용, 표 한눈에 · 변경 기록(메뉴 편집은 설정 › 메뉴 한 곳)
    { id: "set", file: "Settings.dc.html", menus: [[12, 0], [12, 1]], after: "frame" },   // 설정 > 알림 · 권한 · DB 관리 · 휴지통 (tools/gen-settings.cjs — 관 정보 [7,0]은 아직 화면 없음)
  ],
  specs: [
  // 설정 › 옵션 표(대표 261212 "옵션을 다 표의 항목으로, 누르면 보조창에서 옵션 설정"): 줄 = 옵션 하나(33), 값 개수 · 값 칩 · 사용은 값 목록에서 계산. 화면 id에 위치(설정)를 박지 않음
  (() => { const M = require("./opt-meta.cjs"); return { id: "optlist", std: true, file: "OptStd.dc.html", m: [12, 4], title: "옵션", tn: "옵션 이름", noun: "옵션", unit: "개", tabs: M.CTABS, cols: ["칸", "쓰이는 곳", "누가 고침"], colX: { "칸": { prop: "여러 선택" }, "쓰이는 곳": { prop: "글" }, "누가 고침": { prop: "글" } },
    ro: { "칸": "줄을 누르면 칸을 고릅니다 — 칸을 누르면 값을 고칩니다", "쓰이는 곳": "정해진 연결입니다", "누가 고침": "이 항목의 값을 바꿀 수 있는 직책입니다" },
    rows: M.GROUPS.map((g) => [g.n, g.v, g.f.join(" · "), Array.from(new Set(g.f.map((n) => M.USED[n] || "").join(" · ").split(" · ").filter(Boolean))).join(" · "), g.w]) }; })(),
  // 설정 › 연동(대표 261213 손글 블록 integ-block.js를 명세로 옮김): 줄 = 연동 종류(정해져 있음), 탭 = 미입력 · 시험 실패 · 입력됨. 줄 · 키 입력 · 시험 · 삭제 · 보조창 = integ-extra.cjs(값 = integ-how.json)
  { id: "integ", std: true, file: "IntegStd.dc.html", m: [12, 6], title: "연동", tn: "연동", noun: "연동", unit: "개",
    tabs: ["미입력", "시험 실패", "입력됨"], cols: ["상태", "키", "마지막 시험", "오류", "등록일시", "쓰는 곳"], colX: { "상태": { prop: "상태" }, "키": { prop: "글" }, "마지막 시험": { prop: "글" }, "오류": { prop: "글" }, "등록일시": { prop: "글" }, "쓰는 곳": { prop: "글" } }, sel: ["상태"],
    icon: { "성격": "고정", "모양": "link" }, view: 0,
    dateDecl: { "마지막 시험": { kind: "datetime", pair: "single", src: "fixed", note: "서버 integrations.tested_at — 시험을 돌린 시각(읽기)" }, "등록일시": { kind: "datetime", pair: "single", src: "fixed", note: "서버 integrations.set_at — 키를 등록한 시각(읽기)" } },
    ro: { "상태": "키를 입력하면 바뀝니다", "마지막 시험": "시험을 돌린 시각입니다", "오류": "시험 실패 때 오류 문구입니다", "등록일시": "키를 등록한 시각입니다", "쓰는 곳": "정해진 연결입니다" },
    rows: [] },
  // 설정 › 메뉴(대표 261211 "메뉴 구성 보기 · 표시 설정"): 사이드 메뉴 한 줄씩, 탭 = 표시 중 · 숨김. 줄은 정해진 구성에서 만들어짐(tools/std/menu-extra.cjs)
  { id: "menu", std: true, file: "MenuStd.dc.html", m: [12, 3], title: "메뉴", tn: "메뉴", noun: "메뉴", unit: "개",
    tabs: ["표시 중", "숨김"], cols: ["메인 메뉴", "순서", "메모"], colX: { "메인 메뉴": { prop: "선택" }, "순서": { prop: "숫자" }, "메모": { prop: "글" } }, num: ["순서"], sel: ["메인 메뉴"],
    ro: { '메인 메뉴': '메뉴가 속한 메인 묶음입니다.', '순서': '묶음 안의 순서입니다.' },
    rows: [] },
  // 설정 › 알림톡(대표 261213 설정 표를 공용 표로): 줄 = 서버 알림 구분 하나, 탭 = 보낼 수 있음 · 보내지 않음(줄은 notif-extra.cjs)
  { id: "notif", std: true, file: "NotifStd.dc.html", m: [12, 5], title: "알림톡", tn: "알림톡", noun: "알림톡", unit: "개",
    tabs: ["보낼 수 있음", "보내지 않음"], cols: ["보낼 수 있음", "서버 저장", "받는 사람", "템플릿 ID", "안내멘트"], colX: { "보낼 수 있음": { prop: "체크" }, "서버 저장": { prop: "글" }, "받는 사람": { prop: "글" }, "템플릿 ID": { prop: "글" }, "안내멘트": { prop: "글" } }, sel: [],
    ro: { "서버 저장": "저장됨 = 서버 알림 구분 12종. 시안만 = 서버에 저장하지 않는 줄(표시만, 켤 수 없음).", "받는 사람": "정해진 받는 사람입니다.", "템플릿 ID": "서버 연결 때 솔라피 템플릿에서 채웁니다.", "안내멘트": "정해진 안내멘트입니다." },
    rows: [] },
  // 설정 › 휴지통(대표 261213 설정 표를 공용 표로): 줄 = 모든 화면에서 삭제한 줄(그때그때 모아 읽음, trash-extra.cjs)
  { id: "trash", std: true, file: "TrashStd.dc.html", m: [12, 8], title: "휴지통", tn: "삭제 항목", noun: "삭제 항목", unit: "개",
    tabs: ["휴지통"], cols: ["표", "삭제일", "남은 날", "관리"], colX: { "표": { prop: "글" }, "삭제일": { prop: "글" }, "남은 날": { prop: "글" }, "관리": { prop: "글" } }, sel: [],
    ro: { "표": "삭제한 줄이 있던 화면입니다.", "삭제일": "삭제한 날입니다.", "남은 날": "30일이 지나면 저절로 영구 삭제됩니다.", "관리": "복원 · 영구 삭제(영구 삭제는 원장만)" },
    rows: [] },
  // 설정 › 권한(대표 261213 설정 표를 공용 표로): 탭 직원 연결 · 역할 권한(탭마다 칸이 다름 — tabCols), 줄은 perm-extra.cjs
  { id: "perm", std: true, file: "PermStd.dc.html", m: [12, 2], title: "권한", tn: "이름", noun: "직원", unit: "줄",
    tabs: ["직원 연결", "역할 권한"], cols: ["메일", "역할", "볼 수 있는 관", "상태", "관리", "묶음", "원장 권한", "강사 권한"], colX: { "메일": { prop: "글" }, "역할": { prop: "글" }, "볼 수 있는 관": { prop: "글" }, "상태": { prop: "글" }, "관리": { prop: "글" }, "묶음": { prop: "글" }, "원장 권한": { prop: "글" }, "강사 권한": { prop: "선택" } }, sel: [],
    tabCols: { "직원 연결": ["메일", "역할", "볼 수 있는 관", "상태", "관리"], "역할 권한": ["묶음", "원장 권한", "강사 권한"] },
    ro: { "메일": "로그인하는 구글 계정입니다.", "역할": "초대로는 강사만 들어옵니다.", "볼 수 있는 관": "초대할 때 정합니다.", "상태": "사용 중 · 초대 대기", "관리": "초대 대기 줄만 취소합니다.", "묶음": "메뉴 묶음입니다.", "원장 권한": "원장은 모든 메뉴를 고칩니다." },
    rows: [] },
  // 설정 › DB 관리(대표 261213 설정 표를 공용 표로): 읽기 전용, 탭 표 한눈에 · 변경 기록(탭마다 칸이 다름 — tabCols), 줄은 dbm-extra.cjs
  { id: "dbm", std: true, file: "DbmStd.dc.html", m: [12, 7], title: "DB 관리", tn: "이름", noun: "표", unit: "개",
    tabs: ["표 한눈에", "변경 기록"], cols: ["이름 칸", "칸", "탭", "보이는 메뉴", "언제", "누가", "표", "한 일", "무엇"], colX: { "이름 칸": { prop: "글" }, "칸": { prop: "글" }, "탭": { prop: "글" }, "보이는 메뉴": { prop: "글" }, "언제": { prop: "글" }, "누가": { prop: "글" }, "표": { prop: "글" }, "한 일": { prop: "글" }, "무엇": { prop: "글" } }, sel: [],
    tabCols: { "표 한눈에": ["이름 칸", "칸", "탭", "보이는 메뉴"], "변경 기록": ["언제", "누가", "표", "한 일", "무엇"] },
    ro: { "이름 칸": "줄 이름을 적는 칸입니다.", "칸": "이름 칸을 포함한 칸 수입니다.", "탭": "표의 보기 탭입니다.", "보이는 메뉴": "이 표를 여는 메뉴입니다.", "언제": "바꾼 때입니다.", "누가": "바꾼 사람입니다.", "표": "바뀐 표입니다.", "한 일": "추가 · 수정 · 삭제", "무엇": "바뀐 줄과 칸입니다." },
    rows: [] },
  ],
  gens: [
    { out: "IntegStd", gen: "build-std", args: ["std-integ"], after: "FilesStd" },
    { out: "OptStd", gen: "build-std", args: ["optlist"], after: "GradeStd" },
    { out: "MenuStd", gen: "build-std", args: ["menu"], after: "LegalStd" },
    { out: "NotifStd", gen: "build-std", args: ["notif"] },
    { out: "TrashStd", gen: "build-std", args: ["trash"] },
    { out: "PermStd", gen: "build-std", args: ["perm"] },
    { out: "DbmStd", gen: "build-std", args: ["dbm"] },
  ],
  extra: { integ: { wrap: true, files: ["../rec-store.js", "../menus/settings/integ-extra.cjs"] }, optlist: { wrap: true, files: ["../menus/settings/opt-extra.cjs"] }, menu: { files: ["../menus/settings/menu-extra.cjs"] }, notif: { files: ["../srv-rows.js", "../menus/settings/me-extra.cjs", "../menus/settings/notif-extra.cjs"] }, trash: { files: ["../srv-rows.js", "../menus/settings/me-extra.cjs", "../menus/settings/trash-extra.cjs"] }, perm: { wrap: true, files: ["../srv-rows.js", "../menus/settings/me-extra.cjs", "../menus/settings/perm-extra.cjs"] }, dbm: { wrap: true, files: ["../menus/settings/dbm-extra.cjs"] } },
};
