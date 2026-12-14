// node gen-p46.cjs <out> [높이] — C-P46 저장 선언(store) · 상태 규칙(derive · status) 입력 값 규격 (2-1-35, 대표 261213 "부품에 집중")
// 코드 = 표 칸 lib `tools/menus/parts/grid-lib.js` 끝 구역(sto* · drvCols · stApply) + 코어 훅 셋(03-js rows · COLS, 06-js notice). 새 마크업 없음 — 값 · 규칙만.
const L = require("./parts-lib2.cjs");
const { card, note, tbl, page } = L;
const m = (t) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px">${t}</span>`;

const c01 = card("01", "저장 선언 store — 입력 값 규격", "화면 몫 저장(브라우저 저장 줄 배열) 한 길. 명세 맨 위 칸 <code>store = { … }</code> + <code>rows: () => this.stoRows()</code> 한 줄.",
  "손글이 화면마다 따로 쓰던 읽기 · 저장 · 처음 예시 채우기 · 되돌리기 꾸러미를 한 곳에서. store가 없는 화면은 동작 그대로(core 훅이 아무것도 안 함). 서버 전환: 같은 명세에서 <code>?srv=0</code> = 예시 · 브라우저 저장, <code>?srv=1</code> = 서버 보기 읽기(데이터만 다르고 코드는 같음).",
  tbl(["선언 칸", "뜻 · 값 꼴", "없으면"], [
    [m("key"), "저장 열쇠(글). 값 = 줄 배열 (예 <code>hada-v3-files</code>)", "필수"],
    [m("wrap"), "저장이 <code>{ L: […] }</code> 꼴이면 <code>'L'</code> — 같은 열쇠의 다른 칸은 그대로 둠", "배열 그대로"],
    [m("seed"), "열쇠가 비었을 때 처음 한 번 채울 예시 줄 — 배열 | 함수. 서버 모드에서는 안 씀", "빈 목록"],
    [m("undoKey"), "되돌리기 꾸러미 열쇠 <code>'__' + 화면 두 글자</code> (코어 undoPut · undoTake 규격)", "되돌리기 없음"],
    [m("readAlso"), "열쇠가 비었을 때 <b>한 번</b> 이어받을 옛 열쇠 — 글 배열 | 줄 배열을 돌려주는 함수(그 뒤엔 새 열쇠만 읽음)", "이어받지 않음"],
    [m("mask"), "읽을 때 가림(저장은 원본 그대로). <code>{ fields:['연락처'], roles:['강사'], keep:4 }</code> = 그 역할이면 칸 글 끝 keep자만 남기고 *. 또는 <code>(줄, 맥락) =&gt; 줄</code>. 역할 = 입구 역할(없으면 <code>hada-v3-role</code>, 기본 원장)", "가리지 않음"],
    [m("srv"), "<code>{ row: (서버 줄, 맥락, i) =&gt; 줄, slice?, watch?, ro?: '글' }</code> — 서버 모드(srvOn)면 서버 보기에서 읽은 줄을 줄 모양으로 바꿔 씀(저장 · 예시 안 읽음). <code>ro</code> = 읽기 전용 이유, 명세 <code>perm: this.stoPerm()</code>가 서버 모드에서만 make · edit · trash를 '불가'로", "예시 · 저장만"],
  ], [110, 420, 90]) + `<div style="height:8px"></div>` + note("저장 줄 = 표 줄 모양 그대로(칸 이름은 줄 칸). 줄 열쇠 = <code>nid | k0 | id</code>. 줄 · 칸 계산 값은 저장하지 않고 derive · status가 맡음. 서버 보기 이름 <code>slice</code>는 서버 저장소 문서 그대로 — 새로 짓지 않음."));

const c02 = card("02", "저절로 되는 것 — 대기분 옮기기 · 되돌리기", "공용 표가 줄 지움 · 복제 · 고침 · 추가를 화면 대기 저장(lx)에 얹으면, 알림이 뜨기 직전 store가 저장으로 옮긴다.",
  "화면은 notice · noticeHook을 따로 쓰지 않는다(noticeHook이 있는 화면은 그대로). 저장을 직접 바꿀 때는 <code>this.stoPut(새 줄 배열, '알림 글')</code> — 바뀌기 전 목록이 꾸러미에 실려 알림 [되돌리기] · Ctrl+Z가 저장까지 되돌린다.",
  tbl(["메서드", "하는 일"], [
    [m("stoRows()"), "명세 rows — 되돌린 꾸러미 먼저 저장에 되쓰고 → 저장 줄 + 대기분(추가 · 복제 · 고침) − 지움 → mask. 서버 모드면 srv.row 값"],
    [m("stoNotice(t, undo)"), "core notice가 noticeHook 없는 화면에서 부름 — 대기분을 저장에 옮기고 <code>undoPut(undo, undoKey, 바뀌기 전 목록)</code>. 작성 중(draft) 줄은 대기에 남김"],
    [m("stoPut(L, 글, 뒤)"), "저장 줄 배열을 바로 바꿈 + 알림(되돌리기 포함)"],
    [m("stoL() · stoSave(L)"), "읽기(비었으면 readAlso → seed) · 쓰기(wrap 지킴)"],
    [m("stoPerm()"), "서버 모드에서만 읽기 전용 perm(서버 32판 꼴 그대로)"],
  ], [150, 470]));

const c03 = card("03", "상태 규칙 — cols[].derive · status.byDate · status.map", "값이 아니라 규칙으로: 줄 칸 · 줄 상태를 계산해 읽는다(저장하지 않음).",
  "손글은 줄을 읽을 때마다 <code>Object.assign({}, x, { status: … })</code>(일정 schData · 시간표 ttStatus · 근무 shSt · 공지 notice-extra)나 <code>s.cols.map(c =&gt; …get)</code>(관 홈 branch-extra)로 따로 계산했다.",
  tbl(["선언", "뜻 · 값 꼴", "없으면"], [
    [m("cols[].derive"), "<code>(줄, 맥락) =&gt; 값</code> — 칸에 get이 없으면 이것으로 get을 만들고 읽기 전용(ro)으로. 정렬 · 거르기 · 카드 · 보조창이 같은 get을 읽음. 오류 = 빈 글. <b>맥락</b> = <code>{ today, role, date(글), days(a, b), ls(열쇠), scr(메뉴 id), rows() }</code>", "get 그대로"],
    [m("status.byDate"), "<code>{ from, to?, single?, before, during, after, none? }</code> — from · to = 줄 칸 이름 | 함수. 시작이 오늘보다 뒤 = before · 끝이 오늘보다 앞 = after · 그 밖 during. 끝 = to, to가 없고 <code>single</code>이면 from. 날짜 글은 2026.12.9 · 2026-12-09 모두 읽음. 둘 다 비면 <code>none ?? during</code>", "줄 status 그대로"],
    [m("status.map"), "<code>{ from?, to: { 원래값: 화면값 }, other? }</code> — 값 이름 바꾸기(서버 값 → 화면 값). byDate 뒤에 적용. from 없으면 줄 status", "그대로"],
    [m("condChips · stChips"), "이미 있음(core 04-js ccApply · stChips) — 거르기 칩은 줄 status · test를 읽으므로 위 규칙 결과를 그대로 거름", "—"],
  ], [150, 380, 90]) + `<div style="height:8px"></div>` + note("규칙은 <code>rows(j)</code> 한 곳(core 03-js)에서 줄 status를 정하고 <code>COLS(j)</code>에서 derive를 get으로 만든다 — 탭 · 칩 · 표 · 카드 · 캘린더가 같은 값을 봄."));

const c04 = card("04", "키 표 — 이미 됨 · 부품에 더함 · 엔진 큰 일", "요청 원문 키(메뉴 요청 필요 부품 2 · 3순위)를 앱 코드와 대조한 결과.",
  "엔진 큰 일 = 이번에 안 함(서버 쓰기 · 휴지통 · 칸 이름 바뀜 등 값 · 부품 밖).",
  tbl(["키", "판정", "근거"], [
    [m("store.key · seed · undoKey"), "더함", "files-extra mtL · mtSave · mtUndoIn · mtPut, sub-store sbRead · sbSave · sbPut가 화면마다 같은 일을 따로(seed를 처음 저장 · __xx 꾸러미)"],
    [m("store.readAlso"), "더함", "core 05-js cbRead — 새 열쇠가 없을 때만 옛 저장(lx.cb)을 한 번 이어받음"],
    [m("store.mask"), "더함", "손글 가림은 인쇄 <code>print.sens</code>만 · 읽기 가림은 아직 없음 — 역할 열쇠(hada-v3-role)는 val-lib stuStMap과 같은 것"],
    [m("store.perm"), "이미 됨", "명세 맨 위 <code>perm</code>(make · edit · trash · trashKind · cascade, core permOf)이 서버 32판 꼴 — store 안에 또 두지 않음. 서버 모드 읽기 전용은 <code>stoPerm()</code>"],
    [m("store.srv"), "더함 (읽기)", "tt-extra · class-block의 srvSlice · srvRows0 · srvWrap 읽기 길을 명세 한 칸으로. 서버 보기 이름 · 값은 서버 문서 그대로"],
    [m("서버 쓰기(edit · create)"), "엔진 큰 일", "srv-rows.js srvEdits · srvTrash — 칸 ↔ 서버 열 이름표가 화면마다 다름. 이 부품은 읽기까지"],
    [m("휴지통 되살리기 연결"), "엔진 큰 일", "대기 지움(lx.del)을 저장으로 옮기므로 설정 › 휴지통 되살리기와는 잇지 않음(자료실 mtFlush와 같음)"],
    [m("cols[].derive"), "더함", "branch-extra의 <code>s.cols.map → get</code> 손글(칸마다 계산 get을 덮어씀)"],
    [m("status.byDate"), "더함", "sched-block schData · tt-store ttStatus · shift-extra shSt · notice-extra — 날짜 비교로 줄 status 정함"],
    [m("status.map (stMap)"), "더함", "서버 값 → 화면 값(class-block 서버 run_state 덮음)을 표 한 장으로"],
    [m("condChips"), "이미 됨", "core 04-js ccApply · ccSet · ccTog + 06-js 거르기 줄(id · label · test)"],
  ], [190, 90, 340]));

const c05 = card("05", "쓰는 곳", "손글이 같은 일을 하는 곳(옮기기는 각 메뉴 몫 — 이 장은 부품까지).",
  "명세 예: <code>rows: () =&gt; this.stoRows(), store: { key: 'hada-v3-files', undoKey: '__mt', seed: () =&gt; this.mtSeed() }, status: { byDate: { from: 'date', to: 'end', single: true, before: '다가오는', during: '다가오는', after: '지난' } }, cols: [ { name: 'D-day', derive: (r, T) =&gt; T.days(T.today, T.date(r.date)) } ]</code>",
  tbl(["메뉴", "지금", "옮길 때"], [
    ["운영 › 자료", "files-extra mtL · mtSave · mtUndoIn · mtFlush · noticeHook", "store.key hada-v3-files · undoKey __mt · seed mtSeed — 줄 모양 손글 mtRow는 저장 줄 모양을 맞춘 뒤"],
    ["수업 › 과제 · 테스트", "sub-store sbRead · sbSave · sbPut", "옮김(261214): 엔진 보조 저장 stoSubRead · stoSubSave · stoSubPut(꾸러미 __sb) — (과제 × 학생) 줄이라 화면 줄 저장과 따로, 알림은 bare라 코어 훅이 화면 줄로 덮지 않음 · 같은 열쇠에 stoSave 막음"],
    ["운영 › 일정", "schData(status = 날짜 비교)", "status.byDate { from: 'date', to: 'end', single: true } — 시험 결과 같음(drafts 캡처)"],
    ["클래스 › 시간표 · 직원 › 근무", "ttStatus · shSt", "status.byDate { from: '적용 시작', to: '적용 끝', before: '예정', during: '적용 중', after: '완료' }"],
    ["홈 › 관 홈", "s.cols.map(get)", "cols[].derive (같은 맥락 함수)"],
  ], [150, 230, 240]));

L.fs.writeFileSync(process.argv[2], page("C-P46 · 저장 선언 · 상태 규칙", "C-P46 · 저장 선언 · 상태 규칙", "명세 한 칸으로 화면 저장(store)과 상태 계산(derive · status)을 선언한다 — 읽기 · 예시 · 되돌리기 · 서버 전환까지.", [c01, c02, c03, c04, c05].join(""), +process.argv[3] || undefined));
console.log("ok");
