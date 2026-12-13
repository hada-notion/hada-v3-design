// node gen-p50.cjs <out> [높이] — C-P50 찾아 추가하기(findAdd) · 공용 창 5개 현황 입력 값 규격 + 쓰는 곳 (2-1-55, 대표 261213 "부품에 집중")
// 코드 = 단계 정의 `tools/menus/parts/find-add-lib.js`(find*) + 엔진 조각 두 곳(04-js wzVals가 W.id 'fnd'를 그림 + 오른쪽 칸 M.side · 02-markup 오른쪽 칸 자리). 단계 창 틀은 bulk-lib(bkx)와 같은 공용 단계 창.
const L = require("./parts-lib2.cjs");
const { card, note, tbl, page } = L;
const m = (t) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px">${t}</span>`;

const c01 = card("01", "명세 findAdd — 입력 값 규격", "한 줄 선언으로 '찾아 추가하기' 단계 창(찾기 → 확인 → 반 배정)이 생김. 명세 `findAdd = { src, search, pick, assign, impact, add, … }` 한 칸(없는 화면은 그대로).",
  "열기는 <code>this.findOpen()</code> — 메뉴 단추 · 흐름 어디서나 부름(명세 findAdd가 있을 때만 열림). 저장은 메뉴 몫 — 창은 고른 줄 배열과 배정 값만 add에 넘김. 끝나면 창을 닫고 알림 '○권 추가했습니다 · 반' + 되돌리기.",
  tbl(["선언 칸", "뜻 · 값 꼴", "없으면"], [
    [m("src"), "찾을 목록: <code>'screen:&lt;메뉴 id&gt;'</code>(그 메뉴 화면 저장 줄 · 칸 이름으로 읽음) · <code>'ls:&lt;저장 열쇠&gt;'</code> · 줄 배열을 돌려주는 함수", "필수"],
    [m("line · key"), "찾은 줄 모양 <code>{ t:'{이름}', s:'{출판사} · {학년}', b:'{배지}' }</code>({칸} 자리 채움) 또는 함수 · key:(줄)=>고유 글", "t = {이름} · key = nid · id · 이름"],
    [m("search"), "{ label?, ph?, by:['칸',…] | (줄)=>찾는 글, note?, none?, max?(보일 개수 30) } — 글 일부가 들어가면 걸림(대소문자 무시)", "이름 칸 하나"],
    [m("pick"), "true = 여러 개 고르기 · false = 하나(다시 누르면 해제)", "하나"],
    [m("have"), "()=>이미 들어 있는 key 배열 — '이미 있음'으로 보이고 고를 수 없음", "검사 안 함"],
    [m("assign"), "{ to:'반'(칸 이름 · 단계 이름), label?, opts:()=>[{ v, t }] | [글…], req?(기본 참), none?('배정 안 함' 글 — 주면 비움 가능) } — 3단계 선택 칸", "배정 단계 없음(2단계에서 바로 추가)"],
    [m("impact"), "오른쪽 '이 일이 일으키는 것' — 선언 <code>[{ t:'{n}{unit}이 {to}에 올라갑니다', s? }]</code>({n} 고른 개수 · {unit} · {to} 고른 반 이름 · {noun} · {names}) 또는 함수 <code>(고른 줄[], 배정 값, { to, toT, n })=>[{ t, s?, n?, unit? }]</code> — 확인창 impact와 같은 줄 꼴", "'○ n개가 목록에 추가됩니다' 한 줄"],
    [m("add"), "(고른 줄[], { to, toT }, ctx)=>저장 — 메뉴가 자기 저장 방식으로", "필수"],
    [m("id · title · noun · unit"), "창 제목(기본 '<noun> 찾아 추가') · 글에 쓸 이름 · 개수 단위(기본 명세 unit)", "항목 · 개"],
  ], [150, 400, 140]));

const c02 = card("02", "단계 창 모양 — 틀은 그대로, 단계 정의만", "공용 단계 창(wzVals)이 이미 그리는 조각(search · checks · lines · fields · btns)을 그대로 씀. 더한 것 = 오른쪽 칸 하나(M.side).",
  "오른쪽 칸 M.side = { t?('이 일이 일으키는 것'), list:[{ t, s?, dot? }], none? } — 없으면 칸이 안 그려져 다른 단계 창(학생 추가 · 여러 줄 · 교재 찾기)은 모양이 그대로. 점 색 기본 = 옵션 색 '주황'(확인창 impact와 같음).",
  tbl(["단계", "그리는 것", "단추"], [
    ["1 찾기", "찾는 글 칸 + [찾기] · 찾은 줄(체크 · 이름 · 부제) · 몇 개 찾았는지 안내", "다음(고른 게 있어야)"],
    ["2 확인", "추가할 ○ n개 줄 목록 + 오른쪽 '이 일이 일으키는 것'(아직 반이 안 정해졌으면 '(반 고른 뒤)')", "이전 · 다음(배정 단계가 없으면 '○개 추가')"],
    ["3 반 배정", "선택 칸 하나(assign.opts) + 오른쪽 칸이 고른 반 이름으로 바뀜", "이전 · ○개 추가(반을 안 고르면 막힘 — none을 주면 비워도 됨)"],
  ], [110, 420, 160]) + `<div style="height:8px"></div>` + note("추가 눌러야만 저장 — 1 · 2단계에서 닫으면 아무것도 안 바뀜. Esc = 닫기 · Enter = 으뜸 단추(공용 단계 창 규칙)."));

const c03 = card("03", "공용 창 5개 현황 — 어디에 어떻게 있나", "2-1-55 차례 4 공용 창 묶음. 261213 앱 코드 조사(tools/menus). '부품' = 공용 틀 위에 값만 선언 · '손글' = 메뉴가 창 내용을 직접 짬.",
  "같은 꼴 몇 벌 = 같은 바탕(확인창 decl · 단계 창)으로 메뉴마다 따로 짠 수.",
  tbl(["창", "있는 곳", "부품인가 손글인가", "같은 꼴"], [
    ["상담", "표 '+ 추가' = 오른쪽 보조창 새 줄 입력(consult-block cnAdd) · 학생 화면에서 열기(stu-block stuCnOpen → 확인창 decl stuCnDecl)", "틀 = 부품(보조창 새 줄 · 확인창). 안의 칸 = 손글 선언", "확인창 decl 1벌 + 표준 새 줄 1"],
    ["수강등록", "수강학생 표 '+ 추가'(enr-extra enrAddDecl · 명세 addConfirm) · 학생 화면(stu-block stuEnrDecl)", "틀 = 확인창 부품 · 안의 칸 · 일으키는 것 계산 = 손글 decl", "확인창 decl 2벌(같은 규칙 — 정원 · 겹침 · 시작일)"],
    ["보강 잡기", "보강 표 줄 단추(mkup-assign mkAssignDecl → openConfirm)", "틀 = 확인창 부품 · 안의 칸 = 손글 decl", "1벌(수강등록과 같은 꼴: 고르기 + 일으키는 것)"],
    ["발송 확인", "확인창 단추줄 asSendBtn(aside-lib) — 보고서 · 수료증 · 청구 · 문자 한꺼번에(send-lib rpBulk)", "부품(받는 사람 · 문구 · 시험 모드 · 줄별 결과까지 공용)", "쓰는 곳 4(send-lib · cert-extra · bill-extra · report-extra)"],
    ["찾아 추가하기", "<b>이번 새 부품</b> findAdd(find-add-lib). 지금 앱에 같은 일 = 교재 찾아 추가(lib-block libWizard — 이름 · ISBN13 찾기 → 반 쓰기 손글 단계 창)", "부품(선언만) — 교재 손글 창은 그대로(메뉴 몫으로 옮김)", "새 부품 0 → 손글 1벌(교재)"],
  ], [90, 280, 180, 140]));

const c04 = card("04", "쓰는 곳 · 명세 예", "흐름 07 '교재 추가'(교재를 찾아 → 확인 → 반에 배정)가 첫 사용처. 아래 3줄이 명세 예(시험 = drafts/261213-find-add-test.cjs · 캡처 3장).",
  "예시 데이터만. 서버 이름 · 값은 바꾸지 않음 — src · add가 메뉴의 저장을 그대로 부름.",
  `<code>findAdd: { noun: '교재', unit: '권', pick: true, src: 'screen:textbookstd', line: { t: '{교재명}', s: '{출판사} · {학년}' }, search: { by: ['교재명', '출판사'] },</code><br>` +
  `<code>&nbsp;&nbsp;assign: { to: '반', opts: () =&gt; this.clsNames2() }, impact: [{ t: '교재 {n}{unit}이 {to}의 교재 목록에 올라갑니다' }, { t: '{to} 진도 선택에 나타납니다', s: '이미 있는 진도 기록은 그대로' }],</code><br>` +
  `<code>&nbsp;&nbsp;add: (list, { to }) =&gt; list.forEach((x) =&gt; this.bookToClass(x, to)) }</code>` + `<div style="height:8px"></div>` +
  tbl(["곳", "무엇", "지금"], [
    ["lib-block libWizard · libAdd", "교재 찾아 추가: 이름 · ISBN13 찾기 → 반 쓰기(손글 단계 창 W.id 'lib')", "그대로 — findAdd 선언으로 옮기기는 메뉴 몫"],
    ["wzVals(04-js) · 02-markup 창", "단계 창 그리기 · 오른쪽 칸 자리", "W.id 'fnd'를 findWizard로 · M.side가 있을 때만 오른쪽 칸"],
    ["spec-keys.json", "명세 칸 이름 등록", "findAdd · findAdd[] 등록"],
  ], [200, 300, 190]));

L.fs.writeFileSync(process.argv[2], page("C-P50 · 찾아 추가하기 · 공용 창 현황", "C-P50 · 찾아 추가하기 · 공용 창 현황", "찾기 → 확인 → 반 배정 단계 창(findAdd)과 오른쪽 '이 일이 일으키는 것' 칸, 공용 창 5개 현황 표.", [c01, c02, c03, c04].join(""), +process.argv[3] || undefined));
console.log("ok");
