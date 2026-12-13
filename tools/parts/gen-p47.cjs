// node gen-p47.cjs <out> [높이] — C-P47 추가 · 고침 선언(add · edit) · 옵션 목록 읽기(opts.group · refSrc) · 기간 칸(type:'range') 입력 값 규격 (2-1-37, 대표 261213 "부품에 집중")
// 코드 = 표 칸 lib `tools/menus/parts/grid-lib.js` '명세 선언 부품' 구역(dec* · rng* · optGrpDecl) + 코어 훅 몇 줄(06-js addNew · edXOf, 04-js addTip, 05-js optGroup) + 칸 입력창 마크업 한 줄(title-row.html ceRg2On). 새 모양 없음 — 값 · 규칙만.
const L = require("./parts-lib2.cjs");
const { card, note, tbl, page } = L;
const m = (t) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px">${t}</span>`;

const c01 = card("01", "add · edit 선언 — 입력 값 규격", "명세 맨 위 두 칸. 새 줄 처음 값 · 추가를 맡는 곳 · 고칠 수 있는 칸 · 저장 전 검사를 손글 hooks 없이 값으로.",
  "없으면 동작 그대로. 화면 손글(<code>hooks.newRow</code> · <code>hooks.addRow</code> · <code>rowCheck</code>)이 있으면 그쪽이 먼저(합침 · 앞서 걸림) — 옮기는 것은 각 메뉴 몫.",
  tbl(["선언 칸", "뜻 · 값 꼴", "없으면"], [
    [m("add.defaults"), "새 줄 처음 값 — 객체 | <code>() =&gt; 객체</code>(칸 키 → 값). <code>hooks.newRow()</code> 값 위에 덮어 합침. 누른 자리 값(preOf)은 그 위", "빈 줄 + newRow"],
    [m("add.open"), "<code>(처음 값) =&gt; …</code> = 추가를 화면이 맡음(보조창 새 줄 대신 자기 창을 엶 · <code>hooks.addRow</code>와 같은 자리, 둘 다 있으면 hooks가 먼저) · <code>'aside'</code> = 보조창 새 줄(기본)", "보조창 새 줄"],
    [m("add.msg"), "글 = [+ 추가] 단추 설명(<code>addTip</code>와 같은 자리. 둘 다 있으면 addTip가 먼저)", "설명 없음"],
    [m("edit.cols"), "표에서 고칠 수 있는 칸 이름 목록. 목록 밖 칸은 읽기 전용(칸 입력창 · 붙여넣기 · 채우기 모두, 보조창은 그대로 — 아래 쓰는 곳)", "모든 칸 고침"],
    [m("edit.validate"), "<code>(줄, 바뀐 값, { k, a, v, by }) =&gt; 막는 글 | ''</code> — 저장 전 줄 규칙. 화면 <code>rowCheck</code> 뒤에 걸림, 글이면 막고 그 글을 보임(입력창 · 붙여넣기 · 복제 · 끌기 모두 rowRule 한 길)", "검사 없음"],
    [m("edit.msg"), "글 = 목록 밖 칸을 고치려 할 때 이유(기본 '이 칸은 여기서 고치지 않습니다')", "기본 글"],
  ], [110, 420, 90]) + `<div style="height:8px"></div>` + note("부름 길: <code>addNew</code> → <code>decOpen()</code> · <code>decDefs()</code> · <code>edXOf</code> → <code>decEditNo(칸)</code> · <code>rowRule</code> → <code>decValidate</code>. 메뉴가 같은 이름을 못 가로채게 접두 dec."));

const c02 = card("02", "옵션 목록 읽기 — cols[].opts { list, refSrc, group, other }", "고르기 목록을 다른 화면 목록에서 읽고 묶음 머리를 붙인다 — 손글 subj-pick(optGroup · subjNames)이 하던 일의 값 꼴.",
  "<code>opts</code>가 배열 · 함수면 지금 그대로. <b>객체</b>이면 부품이 함수로 바꿈(<code>decCols</code>)하고 묶음은 core <code>optGroup(열, 값)</code>이 읽음 — 칸 입력창 · 붙여넣기 · 거르기 목록이 같은 목록 · 같은 머리를 봄.",
  tbl(["선언 칸", "뜻 · 값 꼴", "없으면"], [
    [m("opts.list"), "고정 값 — 배열 | <code>() =&gt; 배열</code>. refSrc 값은 그 뒤에 붙고 겹친 값은 한 번", "없음"],
    [m("opts.refSrc"), "<code>{ scr: '메뉴 id', col: '칸 이름', group?: '칸 이름', on?: (줄) =&gt; 참거짓 }</code> = 다른 메뉴 줄(<code>scrRows</code> — card-lib 한 길, <code>SCRC</code>에 그 메뉴 칸 이름표가 있어야 함)의 한 칸을 값으로. <code>group</code> = 묶음 머리가 될 같은 줄의 칸. <code>on</code> = 쓸 줄만(예: 사용 중). 또는 <code>{ rows: () =&gt; [[값, 묶음]…] }</code> = 화면이 목록을 줌(설정 › 옵션 저장은 이쪽 — <code>rows: () =&gt; this.subjRows()</code>)", "목록 없음"],
    [m("opts.group"), "묶음 머리 — 칸 이름(refSrc 줄의 칸) | <code>(값) =&gt; 머리 글</code>. 같은 머리가 이어지면 머리 한 줄. refSrc에 group이 있으면 그것", "묶지 않음"],
    [m("opts.other"), "목록에 없는 값의 머리(기본 '그 밖')", "그 밖"],
  ], [110, 440, 70]) + `<div style="height:8px"></div>` + note("읽기 값은 0.4초 안 같은 호출을 묶어 둠(한 번 열 때 줄마다 읽지 않게). 서버 이름 · 값은 서버 문서 그대로 — 새로 짓지 않음. 쓰는 열: <code>type:'sel'</code> + <code>set</code> 열(칸 입력창이 목록을 열어 줌)."));

const c03 = card("03", "기간 칸 — cols[].type:'range' { from, to, st, et }", "시작 ~ 끝(+시각)을 칸 하나 · 날짜 입력창 <code>&lt;hada-range&gt;</code> 두 줄로 같이 고친다 — 칸 네 개가 따로 있던 것을 보이는 칸 하나로.",
  "<code>hada-range</code>는 이미 있음(C-P19). 이 장은 그 입력창을 표 칸 하나에 꽂는 선언. 값 글 = <code>2026.12.20 09:00 ~ 2026.12.22 18:30</code>(같은 날이면 <code>2026.12.20 09:00 ~ 10:00</code>, 끝이 없으면 앞 하나).",
  tbl(["선언 칸", "뜻 · 값 꼴", "없으면"], [
    [m("type: 'range'"), "칸 종류. 칸 입력창이 <code>&lt;hada-range&gt;</code>(single 아님 · 시각 칸이 있으면 시각 켬)를 엶. 표 · 보조창 값 = <code>get</code>(없으면 아래 네 칸으로 만든 글)", "—"],
    [m("from · to"), "시작 · 끝 날짜가 든 칸 <b>이름</b>(<code>cols</code> 또는 <code>xcols</code>). to 없으면 하루", "from 필수"],
    [m("st · et"), "시작 · 끝 시각이 든 칸 이름(선택). 없으면 날짜만 · 시각 칸 숨김", "날짜만"],
    [m("저장"), "각 칸에 <code>set(줄, 글)</code>이 있으면 그것, 없으면 편집 기록(<code>ed[칸 key]</code>) → <code>edCommit</code> 한 번. 끝이 시작보다 앞이면 입력창 아래 경고 '끝이 시작보다 앞입니다'(저장 안 함)", "—"],
  ], [110, 440, 70]) + `<div style="height:8px"></div>` + note("붙여넣기 · 채우기 · 일괄 편집은 같은 <code>ceCheck</code> → <code>set</code> 길이라 글 하나('2026.12.20 ~ 12.22')로 같이 됨. 부품이 없는 환경(customElements 없음)은 글 입력."));

const c04 = card("04", "키 표 — 이미 됨 · 부품에 더함 · 엔진 큰 일", "요청 원문 키(메뉴 2-3-22 필요 부품 5 · 6 · 7순위)를 앱 코드와 대조한 결과.",
  "엔진 큰 일 = 이번에 안 함(메뉴마다 저장 길이 다른 곳 · 값 · 서버 이름).",
  tbl(["키", "판정", "근거"], [
    [m("add.defaults"), "더함", "화면마다 <code>hooks.newRow</code>(cal · 학생 · 자료 …) — 명세 한 칸으로 합침(hooks.newRow는 그대로 받음)"],
    [m("add.open"), "더함", "<code>hooks.addRow</code>가 하는 일(cal schAdd · homecal-extra …) 같은 자리. 함수 = 화면 창 · 'aside' = 공용 새 줄"],
    [m("add.msg"), "더함 (단추 설명)", "<code>addTip</code> 자리. 추가 저장 알림 글('추가했습니다')은 <b>엔진 큰 일</b> — 저장(nwCommit)이 메뉴 블록마다(stu-block …) 따로라 한 곳이 없음"],
    [m("edit.cols"), "더함", "손글: 칸마다 <code>edX</code>·<code>inputCols</code>(예외 한 칸씩) — 허용 목록 한 줄로"],
    [m("edit.validate"), "더함", "화면 <code>rowCheck</code>(시즌 기간 · 근무 겹침 …) 같은 자리 — 선언 한 칸으로도 걸림"],
    [m("edit.msg"), "더함 (막힘 이유)", "고침 저장 알림은 이미 됨(core notice · edCommit) — 새 글은 목록 밖 칸 이유만"],
    [m("opts.group"), "더함", "subj-pick optGroup(과목 → 영역) · 학교 optGroup — core <code>optGroup</code>이 선언을 읽음(메뉴가 optGroup을 덮으면 그쪽이 먼저)"],
    [m("opts.refSrc"), "더함", "subj-pick subjNames · schOptsOf · 시험 과목 목록 — 다른 메뉴 줄 읽기(scrRows). 설정 › 옵션 저장은 <code>refSrc.rows</code>로 연결 · subj-pick 지우기는 메뉴 몫"],
    [m("type:'range'"), "더함", "일정 '일시' · 시즌 기간 · 근무 적용 기간 같은 날짜 · 시각 네 칸 — <code>hada-range</code>는 이미 있음"],
    [m("range 서버 쓰기"), "엔진 큰 일", "칸 ↔ 서버 열 이름표가 화면마다 다름(srv-rows.js) — 이 부품은 칸 저장 길까지"],
  ], [150, 110, 360]));

const c05 = card("05", "쓰는 곳", "손글이 같은 일을 하는 곳(옮기기는 각 메뉴 몫 — 이 장은 부품까지).",
  "명세 예: <code>add: { defaults: () =&gt; ({ place: '본관 3층' }), msg: '일정을 하나 추가합니다' }, edit: { cols: ['종류', '기간', '장소'], validate: (r, next) =&gt; next.place === '금지' ? '쓸 수 없는 장소입니다' : '' }, cols: [ { name: '기간', type: 'range', from: '날짜', to: '끝 날', st: '시작', et: '끝' }, { name: '과목', type: 'sel', set: …, opts: { refSrc: { scr: 'examstd', col: '과목', group: '영역' } } } ]</code>",
  tbl(["메뉴", "지금", "옮길 때"], [
    ["운영 › 일정", "hooks.newRow · addRow · 일시 칸(calOwn) + 날짜 · 끝 날 · 시작 · 끝 xcols", "add.defaults · type:'range' 한 칸(시험 캡처 drafts)"],
    ["라이브러리 › 교재 · 프로그램", "subj-pick optGroup · subjNames(과목 → 영역)", "opts { refSrc: { rows: () =&gt; this.subjRows() }, group } — 메뉴 블록은 메뉴 몫"],
    ["클래스 › 시즌 · 직원 › 근무", "기간 칸 둘 + rowCheck", "type:'range' + edit.validate"],
    ["학생 · 클래스 등 일부 열만 고치는 표", "inputCols · edX 예외", "edit.cols 한 줄(보조창 입력은 지금 그대로 — 별도)"],
  ], [180, 220, 220]));

L.fs.writeFileSync(process.argv[2], page("C-P47 · 추가 · 고침 · 옵션 · 기간 선언", "C-P47 · 추가 · 고침 · 옵션 · 기간 선언", "명세 한 칸으로 추가 · 고침 규칙(add · edit)과 옵션 목록 읽기(opts.refSrc · group) · 기간 칸(type:'range')을 선언한다.", [c01, c02, c03, c04, c05].join(""), +process.argv[3] || undefined));
console.log("ok");
