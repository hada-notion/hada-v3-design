// node gen-p48.cjs <out> [높이] — C-P48 보조창 목록 편집 · 관계 · 문서 선언(aside.embed.edit · aside.rel · aside.doc) 입력 값 규격 (2-1-41, 메뉴 요청 '필요 부품 목록' ⑧ · ⑮, 대표 261213 "부품 작업 쭉 진행")
// 코드 = 보조창 lib `tools/menus/parts/aside-lib.js` embedDecl(edit · has) · docDecl · relDecl · asDeclBlocks. 마크업은 기존 aside-embed.html(반복 행 편집) · 보조창 속성 묶음 · 공용 편집기 그대로(새 마크업 없음).
const L = require("./parts-lib2.cjs");
const { G, card, ul, note, well, tbl, page } = L;
const m = (t) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px">${t}</span>`;

const c01 = card("01", "목록 편집 — aside.embed.<탭>.edit", "줄 자기 칸 안의 목록(예: 일정의 준비물, 교재의 단원)을 보조창 탭에서 더하고 · 고치고 · 끌어 순서를 바꿈. 손글 em 없이 선언 한 칸.",
  "저장 = 그 줄의 칸 <code>field</code>(줄 목록)에 통째로 — 편집 기록 <code>lx.ed[줄][field]</code>(손글 단원 편집과 같은 길). 화면 줄 읽기가 편집 기록을 겹쳐 주는 화면(모든 표준 화면)에서 바로 보임. src 없이 쓰면 이 줄 자기 목록 · 다른 칸(t · unit · none · note · kinds · detail)은 끼워 보기와 같음.",
  tbl(["선언 칸", "뜻 · 값 꼴", "없으면"], [
    [m("edit.field"), "<b>필수</b>. 줄의 칸 이름 — 값은 줄 목록(<code>[{ name, qty }]</code> 또는 글 배열)", "탭 없음"],
    [m("edit.cols"), "[{ h(머리 글), f(줄 안 이름), k: 'text' | 'num' | 'sel' | 'time' | 'ro', opts, w, ph }] — 공용 반복 행(card-lib em.edit) 칸 그대로", "[{ h:'이름', f:'name', k:'text' }]"],
    [m("edit.blank"), "() → 새 줄 기본값(칸이 모두 찬 줄 권장)", "모든 칸 ''"],
    [m("edit.max · addT"), "줄 수 한도 · 아래 추가 줄 글", "50 · 추가"],
    [m("edit.drag"), "false면 끌어 옮기기 끔(손잡이 없음)", "켜짐"],
    [m("t · unit · none"), "머리 글 · 개수 단위 · 빈 글", "'' · 건 · 없습니다"],
  ], [150, 360, 110]) + `<div style="height:8px"></div>` + note("고치는 즉시 저장(칸 벗어남 · 끌어 놓음 · ×). 줄 규칙(rowCheck) · 되돌리기 알림은 거치지 않음 — 그런 규칙이 있는 목록은 손글 em 그대로."));

const c02 = card("02", "관계 · 문서 — aside.rel · aside.doc", "<code>aside.rel</code> = 이 줄과 이어진 다른 저장의 줄을 속성 묶음 한 칸(읽기)으로. <code>aside.doc</code> = 줄의 글 칸을 공용 편집기(읽기 · 편집 · 저장 · 취소)로.",
  "둘 다 <code>{ '<탭 이름>': 선언 }</code> 꼴. 손글 blocks가 있으면 그 결과가 먼저 — rel 묶음은 blocks.secs 뒤에 이어 붙고, doc은 blocks.doc이 비어 있을 때만 채움.",
  tbl(["선언 칸", "뜻 · 값 꼴", "없으면"], [
    [m("rel.src · where · has · sort · max"), "끼워 보기와 같음(<code>screen:</code> · <code>ls:</code>). <b>has: ['칸']</b> = 그 칸 글을 쉼표로 쪼개 한 조각이 같으면 맞음(예: 태그 칸 '행사, 겨울 행사')", "필수 src"],
    [m("rel.title"), "묶음 머리 글", "관련 항목"],
    [m("rel.k · rel.v"), "줄 글('{칸}' 자리 채움 · <code>{칸#}</code> = 그 칸 배열의 개수). k = 왼쪽 이름, v = 오른쪽 값", "k '{이름}' · v 빈 글"],
    [m("rel.none · noneK"), "관계가 없을 때 줄(값 · 이름)", "없음 · 연결된 항목"],
    [m("rel.menu"), "{ at } — 줄을 누르면 그 메뉴로(<code>'#/큰메뉴/메뉴'</code>)", "누름 없음"],
    [m("doc.field"), "<b>필수</b>. 줄의 칸 이름 — 값은 마크다운 글(저장도 마크다운)", "탭 없음"],
    [m("doc.label · ph"), "편집기 이름 · 빈 글", "'<줄 이름> 기록' · 안내 글"],
  ], [190, 330, 100]));

const c03 = card("03", "키 표 — 이미 됨 · 부품에 더함 · 엔진 큰 일", "메뉴 요청 '필요 부품 목록' ⑧ · ⑮를 앱 코드와 대조한 결과.",
  "원문 표에 link · child의 정의가 적혀 있지 않아, 쓰는 곳(라이브러리 단원 · prog · files · sched 손글 em)이 하는 일로 풀었음 — link = 줄에서 다른 메뉴로 이어지는 것, child = 이 줄 밑에 딸린 줄 목록.",
  tbl(["키", "판정", "근거"], [
    [m("em.edit (반복 행 편집)"), "이미 됨", "card-lib `E.edit` — drag · reorder · pill · per · fresh까지(라이브러리 단원 libUnitEm이 씀)"],
    [m("embed.edit.field (선언형 저장)"), "<b>더함</b>", "손글 em마다 `set`을 직접 씀(libUnitSet) → embedDecl이 lx.ed[줄][field] 저장 한 곳"],
    [m("em.child — 읽기 목록(딸린 줄 · 다른 화면 줄)"), "이미 됨", "aside.embed `src` · `where` · `sort` · `detail`(C-P45) — prog 진도 기록 · files 파일은 이 꼴로 옮길 수 있음"],
    [m("em.child — 자기 안 목록"), "<b>더함</b>", "embed.edit.field를 src 없이 씀(files 파일 이력은 읽기라 embed 쪽)"],
    [m("em.child — 딸린 줄 추가 · 삭제(다른 화면 저장에 쓰기)"), "엔진 큰 일", "scrRows는 읽기 전용 — 다른 메뉴 저장에 쓰는 길(그 메뉴 줄 규칙 · 되돌리기)이 없음. 손글 `emAdd` 그대로"],
    [m("em.link — 줄 누르면 그 메뉴로"), "이미 됨", "embed.menu(`E.menu`) · rel.menu · 확인창 goMenu"],
    [m("em.link — 연결 쓰기(상대 줄 태그에 이름 넣기)"), "엔진 큰 일", "자료실 태그 칸을 다른 메뉴가 고치려면 다른 화면 저장 쓰기 길이 먼저 필요(지금은 자료의 태그 칸에서 연결)"],
    [m("aside.rel"), "<b>더함</b>", "relDecl — 손글 libRelRows(`hada-v3-files` 태그 읽기)를 선언 한 칸으로"],
    [m("aside.doc"), "<b>더함</b>", "docDecl — 손글 schDocBlock을 선언 한 칸으로(blocks.doc 꼴은 그대로 이미 됨)"],
    [m("rel.has (쉼표 칸 맞춤)"), "<b>더함</b>", "embedDecl `has` — 끼워 보기 where에도 같이 씀"],
  ], [230, 80, 310]));

const c04 = card("04", "쓰는 곳 · 명세 예", "메뉴가 쓰는 법은 명세 3줄 — 손글 em · blocks를 이 선언으로 바꾸는 일은 각 메뉴 몫(이 장은 부품까지).",
  "<code>aside: { tabs: ['정보','기록','준비물'],<br>&nbsp;&nbsp;embed: { '준비물': { t: '준비물', unit: '개', edit: { field: 'prep', cols: [{ h:'준비물', f:'name', k:'text' }, { h:'수량', f:'qty', k:'num', w:'64px' }], addT: '준비물 추가' } } },<br>&nbsp;&nbsp;doc: { '기록': { field: 'memo', label: '일정 기록' } },<br>&nbsp;&nbsp;rel: { '정보': { title: '관련 자료', src: 'ls:hada-v3-files', where: { tags: '$row.name' }, has: ['tags'], k: '{name}', v: '파일 {files#}개', menu: { at: '#/운영/자료실' } } } }</code>",
  tbl(["메뉴 · 탭", "지금(손글)", "선언으로 옮길 때"], [
    ["라이브러리 › 단원 목록", "libUnitEm(edit · libUnitSet)", "edit.field 'unitNames'(줄 목록 = 번호 · 이름) — 단위 글 · 번호 자동은 손글 유지가 간단"],
    ["라이브러리 › 정보 '관련 자료'", "libRelRows", "rel src ls:hada-v3-files · where tags ∋ $row.name"],
    ["수업 › 진도 · 진도 기록", "progEm(progRecs)", "embed src screen:slogstd · where 클래스 · 교재(C-P45 규격)"],
    ["자료실 › 파일", "mtEm(r.files)", "읽기 이력 — embed own 읽기는 아직 손글(업로드 단추 add)"],
    ["일정 › 기록", "schDocBlock(memo)", "doc.field 'memo'"],
    ["일정 › 같은 달", "schEm(월 거름 · 캘린더)", "손글 유지(월 계산 · 캘린더 보기)"],
  ], [180, 170, 270]));

const c05 = card("05", "정보 탭 요약 숫자 띠 · 주인 보조창 · 머리 동작 → 공용 창 (page-aside 261214)", "보조창 정보 탭 맨 위에 요약 숫자 둘~넷을 선언 한 칸으로 세우고, 개별 페이지(⤢)는 오른쪽에 페이지 주인 대상의 보조창을 그대로 띄움. 머리 ⋯ 동작은 공용 창 키로 창을 엶.",
  "숫자 띠 = 보조창은 2×2 · 테두리 없음 · 아래 구분선, 개별 페이지는 테두리 카드 가로 넷. 첫 탭(<code>kpiTab</code> 기본 '정보')이 아니거나 새 줄이면 띠 없음. 주인 보조창은 ⤢ 전에 숨긴 채 미리 만들어 둠(0.5초 안 목표) — 줄 상세(emDr)가 열려 있는 동안은 가려 둠.",
  tbl(["선언 칸", "뜻 · 값 꼴", "없으면"], [
    [m("aside.kpi"), "숫자 선언 목록(최대 넷) 또는 <code>(줄) =&gt; 목록 | null</code>. 한 칸 = <code>{ t 작은 이름 12, now 큰 숫자 22, u 단위, sub 한 줄 설명, go }</code>. <code>now</code> = 값 · <code>(줄) =&gt; 값</code> · 대시 계산 꼴 <code>{ src, … }</code>", "띠 없음"],
    [m("kpi[].go"), "누르면 — <code>{ tab: '탭 이름' }</code> 같은 보조창 탭으로 · <code>{ at, f, tab }</code> 다른 메뉴로(대시 go 꼴)", "눌러도 안 감(손가락 모양 없음)"],
    [m("aside.kpiSrc"), "<code>(줄) =&gt; 대시 src 묶음</code> — <code>now</code>가 계산 꼴일 때 읽는 줄(where 거르기는 대시 <code>dashSrcRows</code> 그대로)", "계산 꼴 숫자는 '—'"],
    [m("aside.kpiTab"), "띠를 올릴 탭 이름", "'정보'"],
    [m("aside.owner"), "<code>{ key: (줄) =&gt; 주인 줄 id, at?: 메뉴 }</code> — 개별 페이지 오른쪽에 주인 대상의 보조창(끼움 iframe, 줄이 바뀌면 메시지로 주인 줄만 바꿈)", "주인 보조창 없음"],
    [m("head.actions[].winOpen"), "<code>{ label, winOpen: '창 키', ctx(줄) }</code> — <code>go</code> 대신 쓰는 키. 창 키 = 공용 창 넷(consult · enroll · makeup · sendCheck, C-P51)", "go 그대로"],
  ], [190, 450, 180]) + `<div style="height:8px"></div>` + note("보조창 머리의 동작 줄은 끔(대표 261214) — 선언한 동작은 모두 ⋯ 메뉴로 나오고 개별 페이지도 같음. 메뉴가 명세에 <code>aside.kpi</code> · <code>aside.owner</code>를 선언하면 이 규격대로 그려짐(엔진 보조창 lib aside-lib.js kpVals · ownVals)."));

L.fs.writeFileSync(process.argv[2], page("C-P48 · 보조창 목록 편집 · 관계 · 문서", "C-P48 · 보조창 목록 편집 · 관계 · 문서", "보조창 탭에 줄 자기 목록 편집(embed.edit) · 이어진 줄 묶음(rel) · 글 칸(doc)을 선언 한 칸으로 더함.", [c01, c02, c03, c04, c05].join(""), +process.argv[3] || undefined));
console.log("ok");
