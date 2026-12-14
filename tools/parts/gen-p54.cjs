// node gen-p54.cjs <out> [높이] — C-P54 읽기 전용 선언(readOnly) · 탭 줄 묶음(groupBy) 입력 값 규격 (2-1-60, 대표 261213 "부품에 집중")
// 코드 = `tools/menus/parts/ro-group-lib.js`(roSpec · roColNo · rgGroup) + 코어 훅 셋(06-js permOf · edXOf, grid-lib tabRows). 새 마크업 없음 — 선언 값만(기존 [+ 추가] 자리 · 막힘 알림 · 묶음 줄을 씀).
const L = require("./parts-lib2.cjs");
const { card, note, tbl, page } = L;
const m = (t) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px">${t}</span>`;

const c01 = card("01", "읽기 전용 선언 readOnly — 입력 값 규격", "화면(또는 칸)이 읽기 전용일 때 이유 글과 '어디서 고치나' 길을 한 칸으로. 명세 맨 위 <code>readOnly = { why, go? }</code> · 칸 <code>cols[].readOnly = { why }</code>.",
  "손글은 <code>noAdd: '글'</code> · <code>addGo: { menu, label }</code> · <code>noEdit: '글'</code>을 따로 적었다(없으면 [+ 추가] 자리가 회색 '읽기 전용', 이유는 마우스를 올리면). readOnly 하나가 셋을 같이 켠다. 이미 <code>perm</code> · <code>noAdd</code> · <code>noEdit</code>를 쓴 화면은 그것이 이기므로 동작 그대로.",
  tbl(["선언 칸", "뜻 · 값 꼴", "없으면"], [
    [m("readOnly.why"), "이유 글(글). [+ 추가] 자리 마우스 올림 · 칸 막힘 알림 · 삭제 막힘 글에 그대로 나옴. 글 하나만 줘도 됨(<code>readOnly: '글'</code>)", "'읽기 전용'"],
    [m("readOnly.go"), "<code>{ menu: [묶음 이름, 메뉴 이름], label }</code> — 있으면 [+ 추가] 자리가 가는 곳 단추(label →)가 되어 그 메뉴로 감. 서버 go.menu와 같은 꼴", "회색 '읽기 전용' 글"],
    [m("cols[].readOnly"), "<code>{ why }</code> | 글 — 그 칸만 못 고침. 칸 입력창 · 붙여넣기 · 채우기 · 일괄 편집 · 보조창 칸이 이 글을 알림으로 보임. 옛 <code>ro: true</code>는 이유 글이 없는 값 목록 열기용이라 그대로 둠", "고칠 수 있음(또는 edX)"],
  ], [140, 400, 90]) + `<div style="height:8px"></div>` + note("화면 전체 readOnly면 수정 · 삭제 · 복제 · 끌기 · 캘린더 이동도 같이 막힘(editNo). 서버 모드 읽기 전용(<code>store.srv.ro</code> · <code>stoPerm()</code>, C-P46)과는 따로: 그쪽은 서버 값일 때만, 이쪽은 화면이 늘 읽기 전용일 때."));

const c02 = card("02", "탭 줄 묶음 tabs[].groupBy — 입력 값 규격", "탭마다 줄을 한 열쇠로 묶어 한 줄로 보이는 읽기 보기. 명세 탭 <code>groupBy: '줄 키' | (줄) =&gt; 열쇠 | { by, make?, t?, line?, count? }</code>.",
  "손글은 탭 <code>rows: () =&gt; this.groupRows(…)</code>를 화면이 직접 불렀다(P10 최소안). groupBy는 같은 일을 선언 한 칸으로 — 상태(status) 탭이면 상태로 거른 뒤 묶음, 탭 숫자 · 거르기 · 정렬 · 보조창은 묶음 줄을 그대로 읽음.",
  tbl(["선언 칸", "뜻 · 값 꼴", "없으면"], [
    [m("groupBy.by"), "묶음 열쇠: 줄 키 이름(글) | <code>(줄) =&gt; 열쇠</code>. 같은 열쇠의 줄이 한 줄로 합쳐짐(처음 나온 순서)", "필수"],
    [m("groupBy.make"), "<code>(묶인 줄들, 열쇠) =&gt; 표 줄 값</code> — 묶음 줄의 칸 값을 직접 만듦", "묶음 첫 줄을 그대로"],
    [m("groupBy.count"), "줄 키 이름 — 그 칸에 묶인 줄 수를 넣음(예 <code>'n'</code>)", "넣지 않음"],
    [m("groupBy.t"), "보조창 미리보기 제목 앞글(예 '묶인 수강')", "'묶인 줄'"],
    [m("groupBy.line"), "<code>(줄) =&gt; { t, s, dot }</code> — 보조창 미리보기 줄 모양", "줄 이름"],
  ], [140, 400, 90]) + `<div style="height:8px"></div>` + note("묶음 줄은 읽기 전용(ro) · 열쇠 <code>grp|열쇠</code> · 보조창에 묶인 원래 줄이 접혀 나옴 — 코어 <code>groupRows</code> 규격(261212) 그대로. 묶음 줄은 저장하지 않는 계산 줄이라 [+ 추가] · 삭제는 그 탭에서 의미가 없음 → 묶음 탭에는 readOnly를 같이 쓰면 이유가 보임."));

const c03 = card("03", "키 표 — 이미 됨 · 부품에 더함 · 엔진 큰 일", "요청(메뉴 요청 '필요 부품 목록' ⑩ · ⑰)을 앱 코드와 대조한 결과.",
  "엔진 큰 일은 이번에 안 함.",
  tbl(["키", "판정", "근거"], [
    [m("readOnly.why"), "더함", "core 06-js permOf가 noAdd · noEdit 글을 이미 읽음 — 이유 글 한 칸으로 합침(roSpec)"],
    [m("readOnly.go"), "더함", "[+ 추가] 자리 가는 곳 단추 = <code>addGo</code>(core 06-js makeOf)가 이미 있음 — 같은 길로 연결"],
    [m("perm.make · edit · trash"), "이미 됨", "서버 32판 꼴 perm은 그대로(readOnly보다 우선)"],
    [m("cols[].readOnly"), "더함", "edXOf(예외 칸 판정)가 글을 막음 이유로 알림 — 같은 길에 칸 선언 한 칸"],
    [m("tabs[].groupBy"), "더함", "core 04-js <code>groupRows</code>(P10 최소안)를 탭 선언으로 — tabRows 한 줄"],
    [m("groupBy 접고 펼치기(묶음 머리 줄)"), "엔진 큰 일", "표 그리기(grid-lib mkCell · table-* · core 02 표 구역)는 보기 ①(교차표) 몫 — 이 부품은 묶음 줄 한 줄로 보이는 읽기까지"],
    [m("읽기 전용 칸 아이콘 표시"), "엔진 큰 일", "칸 머리 · 칸 안 자물쇠 그림은 표 그리기 안 — 보기 ①이 끝난 뒤"],
  ], [190, 90, 340]));

const c04 = card("04", "쓰는 곳", "손글이 같은 일을 하는 곳(옮기기는 각 메뉴 몫 — 이 장은 부품까지).",
  "명세 예: <code>readOnly: { why: '시즌은 시간표에서 고릅니다', go: { menu: ['클래스', '시간표'], label: '시간표에서 고치기' } }</code> · 추가만 막기 <code>readOnly: { why, only: 'add' }</code>(없거나 '전부'면 추가 · 수정 · 삭제 다 막음) · 탭 <code>{ label: '수강 묶음', groupBy: { by: '학생', count: 'n', t: '묶인 수강' } }</code> · 칸 <code>{ name: '시즌', readOnly: { why: '시간표에서 따라옴' } }</code>",
  tbl(["메뉴", "지금", "옮길 때"], [
    ["클래스 › 시즌 · 강의실 · 클래스 · 시간표", "서버 모드 읽기 전용(season-extra · room-extra · class-block · tt-extra) — 서버일 때만 perm", "화면이 늘 읽기 전용이 아니므로 <code>store.srv.ro</code>(C-P46)로 — readOnly는 늘 읽기 전용인 화면(설정 › DB 관리)"],
    ["설정 › DB 관리", "perm 읽기 전용 + 안내", "readOnly { why, go: 변경 기록 메뉴 }"],
    ["학생 › 재원생 · 퇴원생 · 학생현황", "noAdd '학생 추가는 학생 › 신규문의의…' · '퇴원 처리는 재원생에서…'", "readOnly { why, only: 'add' } — 추가만 막음(줄 고치기 · 삭제는 그대로, 261214 옮김)"],
    ["클래스 › 시즌 칸 '시간표에서 따라옴'", "칸 ro + 안내 글", "cols[].readOnly { why }"],
    ["묶어 보기 탭(수강 · 출결 묶음)", "tabs[].rows → this.groupRows(…)", "tabs[].groupBy"],
  ], [190, 230, 200]));

L.fs.writeFileSync(process.argv[2], page("C-P54 · 읽기 전용 · 탭 줄 묶음", "C-P54 · 읽기 전용 · 탭 줄 묶음", "명세 한 칸으로 화면 · 칸의 읽기 전용(이유 · 가는 곳)과 탭의 줄 묶음을 선언한다.", [c01, c02, c03, c04].join(""), +process.argv[3] || undefined));
console.log("ok");
