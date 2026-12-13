// node gen-p03c.cjs <out> [높이] — C-P03c 틀 부품 · 학원 칸 · 사이드 · 상단 바 (261213 "부품 장을 실제 코드에서 그리기" 묶음 C)
// 부품 원본 = project/Full.dc.html 틀 구역(▼틀:위 · ▼틀:채팅 — 마크업) + 틀 코드(▼틀:메뉴 · ▼틀:코드 — 값을 만드는 곳). 파일은 고치지 않고 **읽기만** 한다(복사 없음).
// 그리는 법(gen-p07 · gen-p10과 같음): 산출물 안에 마크업 글(틀 구역을 잘라 읽어 그대로 실음)을 넣고 renderVals()가 예시 값을 돌려줌 → tools/live.cjs가 sc-if · sc-for · {{값}}을 펼침.
//  · 값 = Full 틀 코드(Component)를 그대로 불러 만든 값(renderVals) — 메뉴 이름 · 아이콘 · 관 줄 · 검색 줄 · 색이 앱과 같은 코드에서 나옴. 상태(관 전환 열림 · 전체 관 · 접힘 · 알림 …)는 틀 state만 바꿔 다시 부름.
//    앱 밖에서 오는 값(접속자 · 로그인 사용자 · 관 목록)만 예시를 줌(예시 데이터).
//  · 한 장에 같은 마크업을 여러 상태로 쓰므로 값 이름 앞에 상태 접두(v_xxx.)를 붙임(gen-p10 put 꼴). 틀 마크업은 data-root 그리드 안이라 grid-column/row가 있어 같은 모양의 작은 그리드 상자(폭 · 높이 고정)로 감쌈.
//  · 앱에 마크업이 없는 카드(메뉴 편집 화면)는 notYet(옛 손그림 그대로 + '앱에 아직 없음').
const fs = require("fs"), path = require("path");
const L = require("./p03-lib.cjs");
const { C, esc, card, stage, cap, notYet, specCard, usesCard, page, prev, INK, SUB, MID } = L;
const WH = C("회색-1"), EDGE = C("회색-3");

// ── 틀 구역 읽기(파일은 읽기만) ──
const UP = L.frame("위"), CH = L.frame("채팅");
const seg = (t, a, b, incl) => { const i = t.indexOf(a); if (i < 0) throw new Error("표지 없음: " + a); let j; if (b == null) j = t.length; else { j = t.indexOf(b, i + a.length); if (j < 0) throw new Error("표지 없음: " + b); if (incl) j += b.length; } return t.slice(i, j); };
const S = {
  sw: seg(UP, "<!-- 1) 왼쪽 위 칸", "<!-- 2) 상단 바"),
  tb: seg(UP, "<!-- 2) 상단 바", "</header>", true),
  prof: seg(UP, '<sc-if value="{{profOpen}}"', "<!-- /prof-menu -->\n</sc-if>", true),
  side: seg(UP, "<!-- 3) 좌:", "</aside>", true),
  toast: seg(UP, '<sc-if value="{{exOn}}"', "</sc-if>", true),
  back: seg(UP, '<sc-if value="{{anyPop}}"', "</sc-if>", true),
  bell: seg(UP, '<sc-if value="{{bellOn}}"', '<sc-if value="{{searchOn}}"'),
  search: seg(UP, '<sc-if value="{{searchOn}}"', null).replace(/\s+$/, ""),
  pres: seg(CH, '<sc-if value="{{presOpen}}"', '<div data-part="채팅 시험 제어"'),
  menu: seg(CH, '<sc-if value="{{open}}"', '<sc-if value="{{adding}}"'),
  add: seg(CH, '<sc-if value="{{adding}}"', null).replace(/\s+$/, ""),
};
// 마크업 글 속 값 이름 앞에 상태 접두를 붙임(sc-for의 as 이름은 그대로)
const put = (t, K) => { const lv = new Set([...t.matchAll(/\bas="(\w+)"/g)].map((m) => m[1])); return t.replace(/\{\{(\s*)(\w+)/g, (m, sp, n) => (lv.has(n) || n === "true" || n === "false") ? m : "{{" + sp + K + "." + n); };

// ── 값: Full 틀 코드를 그대로 불러 만듦 ──
const FULL = fs.readFileSync(path.join(L.ROOT, "project", "Full.dc.html"), "utf8");
const sa = FULL.indexOf('<script type="text/x-dc" data-dc-script'), s0 = FULL.indexOf("\n", sa) + 1, s1 = FULL.indexOf("</script>", s0);
class DCLogic { constructor(p) { this.props = p || {}; this.state = {}; } setState(o) { Object.assign(this.state, typeof o === "function" ? o(this.state) : o); } }
const Comp = new Function("DCLogic", FULL.slice(s0, s1) + "\nreturn Component;")(DCLogic);
const ONLINE = [   // 앱 밖에서 오는 값(입구의 접속자 통로) — 예시 데이터
  { name: "예시 원장", me: true, role: "원장", where: "학생 현황", key: "ex-o" }, { name: "강사 A", role: "강사", where: "출결", key: "ex-a" },
  { name: "강사 B", role: "강사", where: "일정", key: "ex-b" }, { name: "직원 C", role: "직원", where: "학생 현황", key: "ex-c" }, { name: "실장 D", role: "실장", where: "수강료", key: "ex-d" }];
const mkVals = (state, online) => {
  global.window = { addEventListener() {}, hadaBranch: { list: () => [{ name: "본관" }, { name: "2관" }, { name: "3관", closed: true }], has: () => false, cur: () => 0, set() {} } };
  global.parent = { hadaSrv: {}, hadaMe: { name: "예시 원장", role: "원장", email: "owner@example.com" }, hadaOnline: online || ONLINE, addEventListener() {} };
  const c = new Comp({}); Object.assign(c.state, state); return c.renderVals();
};
const BELLS = [{ text: "예시 알림 1 — 결석 안내 접수", at: "방금" }, { text: "예시 알림 2 — 수강료 청구서 생성", at: "10분 전" }, { text: "예시 알림 3 — 상담 접수", at: "어제" }];
const VARS = {   // 상태 이름 → [틀 state, 값 고치기(예시만)]
  sw: [{}], open: [{ open: true }], all: [{ open: true, cur: -1 }],
  nologo: [{ open: true }, (v) => { const b = v.branches[0]; v.branches[0] = Object.assign({}, b, { logo: false, noLogo: true, initial: "하", cbg: v.accent, cink: WH, ring: "none" }); }],
  add: [{ adding: true }],
  side1: [{ rs: 3, ss: 2 }], side2: [{ rs: 3, ss: 2, wide: false }], side3: [{ rs: 0, ss: 1 }],
  top1: [{ rs: 3, ss: 2 }], top2: [{ rs: 3, ss: 2, wide: false }], top3: [{ rs: 3, ss: 2 }, null, []],
  bell: [{ bell: true }, (v) => { v.bellList = BELLS; v.bellEmpty = false; }], bell0: [{ bell: true }],
  find: [{ search: true }], find2: [{ search: true, fsq: "출결" }], pres: [{ pres: true }], prof: [{ prof: true }], ex: [{ ex: "인쇄" }, (v) => { v.exB = 24; }],   // exB = 표 화면 renderVals(core/06: 선택 막대가 있으면 84, 없으면 24)가 채우는 값 — 틀 단독 renderVals는 안 넘김

};
const RAW = {}, VALS = {};
// 마크업 글이 받는 값 이름 → 값 묶음에서 그 이름의 첫 마디만 남김(sc-for의 as 이름은 목록 이름으로)
const ALLM = Object.values(S).join("\n");
const LOOP = {}; for (const m of ALLM.matchAll(/list="\{\{(\w+)\}\}"\s+as="(\w+)"/g)) LOOP[m[2]] = m[1];
const NAMES = L.names(ALLM).filter((n) => n !== "true" && n !== "false");
const TOP = new Set(NAMES.map((n) => { const f = n.split(".")[0]; return LOOP[f] || f; }));
for (const K of Object.keys(VARS)) { const [st, fix, online] = VARS[K], v = mkVals(st, online); if (fix) fix(v); RAW[K] = v; const o = {}; for (const k of TOP) if (k in v) o[k] = v[k]; VALS["v_" + K] = o; }
const P = (part, K) => put(S[part], "v_" + K);

// ── 그림 상자 ──
const bx = (cols, rows, w, h, inner) => `<div style="width:${w}px;height:${h}px;box-sizing:border-box;display:grid;grid-template-columns:${cols};grid-template-rows:${rows};position:relative;background:${WH};color:${INK};font-family:'Noto Sans KR',system-ui,sans-serif;overflow:hidden;box-shadow:0 0 0 1px ${EDGE};transform:translateZ(0)">${inner}</div>`;
const sideBox = (K, inner, h) => bx(RAW[K].sideW + "px", "56px minmax(134px,auto) minmax(0,1fr)", RAW[K].sideW, h, inner);   // 사이드 칸 폭 = sideW(펼침 281 · 접힘 81)
const popBox = (w, h, hdrK, inner) => `<div style="position:relative;width:${w}px;height:${h}px;box-sizing:border-box;overflow:hidden;background:${WH};color:${INK};font-family:'Noto Sans KR',system-ui,sans-serif;box-shadow:0 0 0 1px ${EDGE};transform:translateZ(0)">${hdrK ? `<div style="position:absolute;right:0;top:0;width:1000px;height:56px;display:grid;grid-template-columns:0 1fr 0;grid-template-rows:56px">${P("tb", hdrK)}</div>` : ""}${inner}</div>`;
const row = (...a) => `<div style="display:flex;gap:32px;align-items:flex-start;flex-wrap:wrap">${a.join("")}</div>`;
const oldDesc = (n) => L.old("C-P03c", n).match(/line-height:1\.6;margin-top:2px;max-width:1100px">([\s\S]*?)<\/div><\/div>/)[1];
const now = (t) => `<div style="margin-top:8px;padding:8px 12px;border-radius:8px;background:${C("회색-1.5")};color:${SUB}"><b style="color:${MID}">앱 지금(틀 원본)</b> — ${t}</div>`;
const about = (n, extra) => `${oldDesc(n)}${extra ? now(extra) : ""}`;

// ── 카드 ──
const s01 = card("01", "학원 칸 · 관 전환", about(1, "관 전환 메뉴 아래 묶음은 '관 추가 · 관 정보(학원명 · 관 · 로고 · 주소) · 관 순서 · 숨김 관리'(▼틀:채팅 구역). 위 글의 '&lt;관&gt; 설정 · 외관 사진 · 학원 정보' 줄은 옛 규격 — 틀 원본에는 '관 정보' 한 줄만 있고, '&lt;관&gt; 외관 사진' 줄은 입구(build-app)가 그 줄 꼴로 아래에 붙인다(원본 주석). 학원 칸의 로고 자리는 지금 고정 로고이고, 로고가 없을 때의 첫 글자는 관 전환 메뉴 줄에만 있다. 관 줄 아래 작은 글은 앱의 관 목록이 정함(예: 휴관)."),
  row(
    cap("1) 학원 칸 — 대표 로고 (폭 281 · 높이 56)", bx("281px", "56px", 281, 56, P("sw", "sw"))),
    cap("2) 관 전환 메뉴 — 열린 모양(폭 340)", bx("281px 1fr", "56px 1fr", 420, 470, P("sw", "open") + P("menu", "open"))),
    cap("3) 전체 관을 고른 모양", bx("281px 1fr", "56px 1fr", 420, 470, P("sw", "all") + P("menu", "all"))),
    cap("4) 로고가 없을 때 — 학원 첫 글자(전체 관 줄, 예시 값만 바꿈)", bx("281px 1fr", "56px 1fr", 420, 470, P("sw", "nologo") + P("menu", "nologo"))),
    cap("5) 관 추가 창", bx("281px 1fr", "56px 1fr", 560, 470, P("sw", "add") + P("add", "add")))));
const s02 = card("02", "사이드 메뉴 · 두 단", about(2, `큰 메뉴(1단)는 지금 ${RAW.side1.rail.length}묶음(${RAW.side1.rail.map((r) => r.label).join(" · ")}) — 위 글의 8묶음 · 아래 끝 로그아웃은 옛 규격이고, 앱 틀에서 로그아웃은 상단 바 프로필 메뉴에 있다. 1단 안 여백은 12 8 8, 2단 아래 끝 줄 '메뉴 편집'은 그대로. 서브 메뉴 칸 위 글 = 큰 메뉴 이름, 접으면(폭 81) 2단 · 학원명 · 관 이름이 숨음. '시작하기' 묶음은 번호 · 진행 막대 · 안내 글이 붙는다(셋째 그림).`),
  row(
    cap("1) 두 단 펼친 모양(폭 281) — 학생 › 재원생", sideBox("side1", P("sw", "side1") + P("side", "side1"), 780)),
    cap("2) 접은 모양(폭 81) — 서브 메뉴 칸을 접음", sideBox("side2", P("sw", "side2") + P("side", "side2"), 780)),
    cap("3) 시작하기 묶음 — 번호 · 진행 막대 · 안내", sideBox("side3", P("sw", "side3") + P("side", "side3"), 780))));
const s03 = card("03", "상단 바", about(3, "이동경로는 지금 2단(큰 메뉴 › 메뉴, 마지막이 700)이고 3단은 표 화면이 채울 때만 보인다. 접기 단추는 서브 메뉴 접기 · 펴기를 같이 쓴다. 알림 단추 아이콘은 Feather inbox. '지금 작업 중' 단추는 접속자가 둘 이상일 때만 보이고 아바타를 접속자 수만큼 겹쳐 그린다(넘치는 +N 없음). 계정 단추 = 원형 32px 첫 글자 + 이름 + 화살표(누르면 프로필 메뉴). 그림 왼쪽은 학원 칸(같은 줄)."),
  `<div style="display:flex;flex-direction:column;gap:20px">${[
    cap("1) 펼친 사이드 + 상단 바 — 접속자 5명", bx(RAW.top1.sideW + "px 1fr 64px", "56px", 1500, 56, P("sw", "top1") + P("tb", "top1"))),
    cap("2) 접은 사이드(학원 칸 로고만) + 상단 바", bx(RAW.top2.sideW + "px 1fr 64px", "56px", 1500, 56, P("sw", "top2") + P("tb", "top2"))),
    cap("3) 혼자 접속 — '작업 중' 단추 숨김", bx(RAW.top3.sideW + "px 1fr 64px", "56px", 1500, 56, P("sw", "top3") + P("tb", "top3")))].join("")}</div>`);
const s04 = card("04", "상단 바 팝오버 · 예시 동작 안내", about(4, "검색 단추는 '검색 안내(폭 360)'가 아니라 검색 창(폭 560, Ctrl+K · 최근 간 곳 · 바로 가기 · 메뉴 · 학생 · 클래스 찾기)을 연다 — 아래 3). 동시 접속 팝오버는 앱에서 이름 · 역할 칸을 채워 그린다(옛 글의 결함은 앱에서 고쳐짐). 안내 줄 글은 지금 '… 눌림'(옛 글의 '(예시 동작)'은 앱에서 뺌). 프로필 메뉴는 옛 카드에 없던 앱 부품(5)."),
  row(
    cap("1) 알림 — 목록 있음(예시 알림)", popBox(560, 380, "bell", P("back", "bell") + P("bell", "bell"))),
    cap("2) 알림 — 새 알림 없음", popBox(560, 330, "bell0", P("back", "bell0") + P("bell", "bell0"))),
    cap("3) 검색 창 — 바로 가기(Ctrl+K)", popBox(760, 560, "find", P("back", "find") + P("search", "find"))),
    cap("3') 검색 창 — '출결'을 쳤을 때", popBox(760, 560, "find2", P("back", "find2") + P("search", "find2"))),
    cap("4) 동시 접속 팝오버(5명)", popBox(560, 490, "pres", P("pres", "pres"))),
    cap("5) 프로필 메뉴", popBox(560, 410, "prof", P("prof", "prof"))),
    cap("6) 예시 동작 안내 줄 — 연결 안 된 단추를 눌렀을 때(아래 가운데)", popBox(560, 130, null, P("toast", "ex")))));
const s05 = notYet("C-P03c", 5, "05", "메뉴 편집 화면 · 설정 › DB 관리 › 메뉴 편집", "이 손그림의 묶음 · 하위 메뉴 · 숨김 스위치 · 위로/아래로 · 학원 기본으로 저장 표는 앱에 없다 — 메뉴 편집 탭은 설정 › DB 관리(tools/menus/settings/dbm-extra.cjs)에서 빠졌고, 설정 › 메뉴(menustd, tools/menus/settings/menu-extra.cjs)가 공용 표 페이지(탭 표시 중 · 숨김, 메뉴 이름 · 묶음 · 순서는 읽기만)로 대신한다. 사이드 메뉴 아래 '메뉴 편집' 줄(02번 그림)은 앱에 있음.");

// ── 입력 값 규격 ──
const MEAN = {
  sideW: "사이드 칸 폭 — 펼침 281(큰 메뉴 80 + 서브 메뉴 200 + 선 1) · 접힘 81. 좁은 폭 규칙(frFit)이 저절로 접기도 함", txt: "학원 칸의 글자 · 화살표 보임 — 펼침 flex · 접힘 none", panel: "서브 메뉴 칸 보임 — 펼침 flex · 접힘 none", panelOn: "서브 메뉴 펼침(접기 단추 aria-pressed)",
  toggleOpen: "학원 칸 누름 — 관 전환 메뉴 열기 · 닫기", open: "관 전환 메뉴 열림", closeAll: "관 전환 메뉴 닫기(바깥 누름)", switcherBg: "학원 칸 바탕(열리면 회색 바탕(회색-2)) — 마크업의 뒤쪽 background:흰색 background가 이겨 지금은 보이지 않음", headPad: "학원 칸 좌우 안 여백(24)", headJustify: "학원 칸 안 가로 정렬(flex-start)",
  "current.name": "지금 관 이름(학원 칸 아래 글) — 전체 관을 고르면 '전체 관'", count: "관 개수(관 전환 메뉴 머리 '하다학원 · 관 n개')", branches: "관 전환 메뉴 줄 목록(맨 위 '전체 관' + 관들)", startAdd: "'관 추가' 줄 누름 — 관 추가 창 열기", goBr: "'관 정보' 줄 누름 — 시작하기 › 관 정보로 감", adding: "관 추가 창 열림", cancelAdd: "관 추가 창 취소", typeName: "관 이름 입력", confirmAdd: "관 추가 창 '추가' 누름", popRight: "동시 접속 팝오버 오른쪽 띄움(20)",
  "b.name": "관 이름", "b.meta": "관 이름 아래 작은 글 — 전체 관 = '본관 + 2관 … 합계', 관 = 휴관일 때 '휴관'(앱 관 목록 hadaBranch가 정함)", "b.initial": "로고가 없을 때 보이는 첫 글자", "b.cbg": "이니셜 상자 바탕색", "b.cink": "이니셜 글자색", "b.logo": "대표 로고 보임(전체 관 줄)", "b.noLogo": "첫 글자 보임(로고가 없는 줄)", "b.ring": "이니셜 상자 테두리(box-shadow)", "b.pl": "줄 왼쪽 들여쓰기 — 전체 0 · 관 36(단차)", "b.sub": "단차 이음선 보임(관 줄)", "b.vh": "세로 이음선 높이 — 마지막 관 24px · 그 밖 100%", "b.on": "고른 관(체크 · 선택 줄)", "b.bg": "줄 바탕 — 고른 관 연한 파랑 바탕(파랑-2)", "b.weight": "이름 굵기 — 고른 관 700", "b.pick": "줄 누름 — 그 관으로 바꿈",
  toggleSide: "사이드 접기 · 펴기 단추 누름", sideLabel: "접기 단추 이름표(aria) — '서브 메뉴 접기' · '서브 메뉴 펴기'",
  crumbTOn: "이동경로 3단(큰 메뉴 › 메뉴 › 제목) 보임 — 틀 기본은 꺼짐, 표 화면이 켬", crumbTOff: "이동경로 2단 보임 — 틀 기본은 켬", crumbPickA: "3단일 때 첫 칸 누름", crumbPickB: "3단일 때 둘째 칸 누름", crumbA: "이동경로 첫 칸 = 큰 메뉴 이름(시작하기 입구로 연 화면은 원래 경로)", crumbB: "이동경로 둘째 칸 = 메뉴 이름(2단이면 마지막 · 700)", crumbT: "이동경로 셋째 칸(3단일 때 마지막)", cbBg: "이동경로 마지막 칸 바탕(깜빡임) — 표 화면 렌더(core/06)가 채움, 틀 단독에서는 비어 있음",
  toggleSearch: "검색 단추 누름 — 검색 창 열기 · 닫기(Ctrl+K도 같음)", searchOn: "검색 창 열림", toggleBell: "알림 단추 누름", bellOn: "알림 팝오버 열림", bellBg: "알림 단추 바탕(열리면 회색 바탕(회색-2))", togglePres: "'작업 중' 단추 누름", presOpen: "동시 접속 팝오버 열림", presD: "'작업 중' 단추 보임 — 접속자 0이면 none, 있으면 flex", presBg: "'작업 중' 단추 바탕(열리면 회색 바탕(회색-2))",
  people: "지금 같은 관에서 일하는 사람(단추 아바타 · 팝오버 줄) — 서버 모드 접속자(frOnline), 나 혼자면 빈 목록", peopleCount: "접속자 수('n명 작업 중')",
  "a.ml": "아바타 겹침 왼쪽 여백 — 첫 사람 0 · 나머지 -8", "a.bg": "아바타 바탕색(이름에서 정한 6쌍 중 하나)", "a.ink": "아바타 글자색", "a.ini": "이름 첫 글자", "p.bg": "아바타 바탕색", "p.ink": "아바타 글자색", "p.ini": "이름 첫 글자", "p.name": "이름('(나)'가 붙음)", "p.role": "역할(없으면 '직원')", "p.where": "보고 있는 화면 — 같은 화면이면 ' · 같은 화면'이 붙음",
  toggleProf: "계정 단추 누름", profOpen: "프로필 메뉴 열림", profBg: "계정 단추 바탕(열리면 회색 바탕(회색-2))", closeProf: "프로필 메뉴 닫기(바깥 누름)", accent: "강조색(틀 props.accent, 기본 파랑-7 계열) — 아바타 · 체크 · 단추 글자", profImg: "프로필 사진 CSS url() — 없으면 none", profInit: "프로필 첫 글자(사진이 있으면 빈 글)", profName: "프로필 이름", profMail: "프로필 메일", profRole: "프로필 역할 칩 글", profRoleBg: "역할 칩 바탕", profRoleInk: "역할 칩 글자색", roleTogOn: "'강사로 보기' 스위치 보임 — 틀 기본 꺼짐, 앱(build-app)이 채움", roleOn: "스위치 켜짐(앱이 채움)", roleSw: "스위치 바탕(앱이 채움)", roleX: "스위치 손잡이 위치(앱이 채움)",
  railLine: "큰 메뉴 칸 오른쪽 선 — 펼침 1px solid 옅은 회색 선 · 접힘 0", rail: "큰 메뉴(1단) 목록 — 역할이 못 보는 묶음은 뺌", "m.pick": "큰 메뉴 누름", "m.cur": "고른 큰 메뉴 aria-current('page' · 'false')", "m.weight": "글자 굵기 — 고른 것 700", "m.ink": "글자색 — 고른 것 강조색", "m.bg": "바탕 — 고른 것 연한 파랑 바탕(파랑-2)", "m.icon": "아이콘 path(Feather)", "m.label": "큰 메뉴 이름", "m.dot": "새 점 보임 — 시작하기가 아직 안 채워졌을 때 block",
  subHead: "서브 메뉴 칸 위 글 = 큰 메뉴 이름", progOn: "시작하기 진행 막대 보임", progMax: "진행 막대 전체 칸 수", progNow: "진행 막대 채운 칸 수", progTxt: "진행 글('n / m' · 다 채우면 '완료')", progW: "진행 막대 채움 폭(%)", subs: "서브 메뉴(2단) 목록", baseOn: "시작하기 묶음 안내 글 보임", baseTip: "시작하기 안내 글('1번부터 순서대로 진행')", editPick: "'메뉴 편집' 줄 누름",
  "s.pick": "서브 메뉴 줄 누름", "s.cur": "고른 줄 aria-current", "s.tip": "마우스 올림 설명(시작하기 줄만)", "s.weight": "글자 굵기 — 고른 줄 700", "s.bg": "줄 바탕 — 고른 줄 옅은 회색 선", "s.icoD": "아이콘 보임(block) · 시작하기는 none(번호가 대신)", "s.icon": "아이콘 path(Feather)", "s.numBg": "번호 동그라미 바탕(고른 줄 강조색 · 채운 줄 초록)", "s.numInk": "번호 글자색", "s.numD": "번호 동그라미 보임(시작하기만 flex)", "s.num": "번호 글(시작하기만)", "s.label": "서브 메뉴 이름", "s.bdA": "할 일 배지 이름표 '처리할 것 n건'", "s.bdD": "할 일 배지 보임(0이면 none)", "s.bd": "할 일 배지 숫자(99 넘으면 '99+')", "s.homeTxD": "시작하기 줄 오른쪽 회색 글 보임", "s.home": "시작하기 줄 오른쪽 글(본질 글자가 없는 줄은 원래 큰 메뉴 이름)", "s.homeT": "본질 글자(정보 · 설정 · 옵션 · 등록, 이름표용)", "s.homeIcD": "본질 아이콘 보임", "s.homeI": "본질 아이콘 path(Feather)",
  exOn: "안내 줄 보임", exB: "안내 줄 아래 띄움(px) — 표 화면(core/06)이 채움: 선택 막대가 있으면 84, 없으면 24(틀 단독 renderVals는 안 넘김)", exText: "안내 줄 글 — '… 눌림'(글이 '다'로 끝나면 그대로)", anyPop: "팝오버 바깥 누름 바탕 보임(알림 · 검색 · 도움말 열림)", closePop: "팝오버 닫기",
  bellRead: "'모두 읽음' 누름", bellEmpty: "새 알림 없음 안내 보임", bellList: "알림 목록 — 틀은 빈 목록, 표 화면(core)이 채움", "n.pick": "알림 줄 누름(읽음 처리)", "n.text": "알림 글", "n.at": "알림 시각 글",
  fsq: "검색 창 입력 글", fsType: "검색 입력 변경", fsKey: "검색 창 키(↑↓ · Enter · Esc · Tab)", fsRes: "검색 줄 목록 — 글이 없으면 최근 간 곳 · 바로 가기, 있으면 메뉴 · 학생 · 클래스 찾기", "fsr.hd": "묶음 머리 보임(묶음 첫 줄)", "fsr.hdText": "묶음 머리 글('바로 가기' · '최근 간 곳' · '메뉴' …)", "fsr.hdN": "묶음 줄 수", "fsr.pick": "줄 누름(Ctrl+누름 = 보조창으로)", "fsr.cur": "고른 줄 aria-current('true' · 'false')", "fsr.bg": "줄 바탕(고른 줄 회색 바탕(회색-2))", "fsr.icon": "아이콘 path(Feather)", "fsr.label": "줄 글(메뉴 · 학생 · 클래스 이름)", "fsr.group": "줄 오른쪽 작은 글 — 큰 메뉴 이름(메뉴) · 종류 · 보조 글(학생 · 클래스)", fsEmpty: "찾는 줄이 없음 안내 보임", fsEmptyTxt: "찾는 줄이 없음 안내 글",
};
const fieldOf = (n, v) => { const [f, ...r] = n.split("."); if (!r.length) return v[f]; let x = LOOP[f] ? (Array.isArray(v[LOOP[f]]) ? v[LOOP[f]][0] : undefined) : v[f]; for (const k of r) x = x == null ? undefined : x[k]; return x; };
const typ = (x) => x === undefined ? "(값 없음)" : typeof x === "function" ? "누름(함수)" : Array.isArray(x) ? "목록" : typeof x === "object" ? (x === null ? "빈 값" : "묶음") : typeof x === "boolean" ? "참/거짓" : typeof x === "number" ? "수" : "글";
const ex = (n) => { const ord = ["side1", "open", "top1", "bell", "find", "pres", "prof", "ex", "sw", "side3"].concat(Object.keys(RAW)); let d; for (const K of ord) { const x = fieldOf(n, RAW[K]); if (x === undefined) continue; if (x !== "") return x; d = x; } return d; };   // 앞 상태부터 첫 비어 있지 않은 값
const show = (x) => { const s = typeof x === "function" ? "함수(누름)" : typeof x === "string" && x === "" ? "(빈 글)" : prev(x); return s.length > 44 ? s.slice(0, 42) + "…" : s; };
const rows = NAMES.map((n) => { const x = ex(n); return [n, typ(x), show(x), MEAN[n] || "뜻 미확인"]; });
const s06 = specCard("06", `이 장이 그린 틀 구역(▼틀:위 · ▼틀:채팅의 관 전환 · 동시 접속 · 관 추가)이 받는 값 전부(마크업의 값 이름) ${NAMES.length}개. 값은 Full 틀 코드(▼틀:메뉴 shellVals · ▼틀:코드 frameVals 등)가 만든 이름 · 형 그대로이고, 예는 이 장 그림에 쓴 값(앞 상태)입니다. 'x.y'는 목록 줄의 칸(첫 줄 값).`, rows);
const s07 = usesCard("07", "C-P03c", "학원 칸 · 사이드 메뉴 · 상단 바는 모든 표준 화면 틀에 들어 있습니다(틀 원본 = project/Full.dc.html, tools/frame-sync.cjs가 각 화면에 복사).");

const H = parseInt(process.argv[3]) || 4000;
fs.writeFileSync(process.argv[2], page({ title: "틀 부품 - 사이드·상단 바", H,
  head: "틀 부품 · 학원 칸 · 사이드 · 상단 바 (실제 틀 원본)",
  sub: `화면 기본 틀(C-S03)을 실제 틀처럼 짜 맞추며 정한 부분. 사이드 메뉴 · 상단 바 · 관 전환 · 알림. 아래 헤드·보조창·채팅은 C-P03b, 도구 팝오버는 C-P04b. 이 장은 생성기(gen-p03c.cjs)가 project/Full.dc.html의 틀 구역 마크업과 틀 코드(값)를 읽어 상태별 예시 값으로 그린 것입니다 — 틀이 바뀌면 생성기를 다시 돌리면 장이 따라옵니다. 손으로 그린 옛 판의 글은 카드 설명에 살렸고, 앱에 없는 카드는 '앱에 아직 없음'으로 표시했습니다.`,
  secs: [s01, s02, s03, s04, s05, s06, s07], vals: VALS }));
console.log("ok", NAMES.length, "names");
