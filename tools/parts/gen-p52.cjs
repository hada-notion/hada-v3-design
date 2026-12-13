// node gen-p52.cjs <out> [높이] — C-P52 행 합치기 rowsFrom 입력 값 규격 (2-1-58, 대표 261213 "부품에 집중")
// 코드 = 엔진 lib `tools/menus/parts/rows-lib.js`(rw* — 마커 '행 합치기'). 코어 · 메뉴 파일 안 건드림 — 새 마크업 없음, 값 · 규칙만.
const L = require("./parts-lib2.cjs");
const { card, note, tbl, page } = L;
const m = (t) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px">${t}</span>`;

const c01 = card("01", "손글 합친 줄 — 위치 · 벌 수 · 하는 일", "여러 저장(시간표 · 등록 · 출결 …)을 합쳐 줄을 만드는 손글을 코드에서 찾은 표(261213).",
  "한 코드가 여러 화면 파일에 복사로 들어가 있다(매니페스트 <code>extras</code>) — 아래 '벌'은 <code>docs/app/*.html</code>에 들어간 수. 같은 일을 하는 큰 덩이는 둘뿐이고, 나머지는 그 결과를 거르는 읽기다.",
  tbl(["위치", "벌", "하는 일", "판정"], [
    [m("std/att-rows.js attData0"), "6 (attck · stu · lessonstd · makeupstd · brhomestd · todaystd)", "시간표(ttL) × 등록(attEnr) × 오늘 · 어제 펼치기 → 출결 줄. 요일 · 기간 · 건너뜀으로 그 날 도는 수업을 정하고, 그 날 수강 중인 학생(<code>attOnDay</code>)을 한 번씩 붙임. 예시 상태(PAT)와 보강 꼬리표 줄 하나", "<b>이 장의 시험 대상</b> — 선언과 같은 줄 n/n"],
    [m("lesson-vals.js stuData0"), "2 (lessonstd · todaystd 홈 오늘 수업)", "시간표 × 날짜 펼치기(lsDays) → 수업 줄. 건너뜀은 거르지 않고 '휴강' 표시, 수강 인원은 그 날 수강생 수", "같은 부품으로 쓸 수 있는 모양(<code>days.skip:false</code>) — <b>시험은 아직 안 함</b>"],
    [m("att-enr.js attLS"), "9", "시간표 줄마다 수강 학생 명단(who) 한 번 만듦 — 날짜 안 펼침", "<code>days</code> 없이 from × join만 — 시험 안 함"],
    [m("mkup-vals.js mkNeeds · stuData0"), "makeupstd", "출결 줄(attData0)에서 결석만 거르고 보강 시간 저장(mk)과 합침", "거르기 + 저장 합치기 — 1차는 attData0를 선언으로 바꾼 뒤 그대로 읽음(이 부품 밖)"],
    [m("home/today-extra.js tdAtt · stu-block.js stuAttOf · lesson-count.js"), "각 1", "attData0 결과를 날짜 · 수업으로 거르기만 함", "합치기 아님 — 읽는 쪽, 손 안 댐"],
  ], [190, 130, 330, 190]));

const c02 = card("02", "입력 값 규격 — rowsFrom", "명세 맨 위 칸 <code>rowsFrom = { … }</code> + <code>rows: () =&gt; this.rwRows()</code> 한 줄.",
  "rowsFrom이 없는 화면은 동작 그대로(엔진이 아무것도 안 함). 코드 = 엔진 lib <code>rows-lib.js</code>(메서드 이름 <code>rw*</code>), 코어 · 메뉴 파일 안 건드림.",
  tbl(["선언 칸", "뜻 · 값 꼴", "없으면"], [
    [m("from"), "<code>[{ as, src, where?, map? }, …]</code> — 첫째 = <b>틀</b>(수업 한 줄 같은 것) · 나머지 = 틀마다 붙일 줄(붙임). <code>src</code> = <code>'ls:열쇠[#감싼 칸]'</code>(브라우저 저장 줄 배열) | <code>'screen:메뉴id'</code>(다른 메뉴 줄 = card-lib scrRows 한 길) | <code>'this:메서드'</code>(엔진 메서드) | 함수. <code>where(줄)</code> = 참인 줄만 · <code>map(줄)</code> = 이름 붙이기 · 계산 칸 더하기", "필수 — 없으면 빈 목록"],
    [m("days"), "<code>{ offs: [0, -1] | () =&gt; […], weekday?: 'day', start?: 'from', end?: 'to', skip?: 'skip' | false, names?: '일월화수목금토' }</code> — 날짜 펼치기. offs 숫자 = 오늘 기준 날 수 · 글 <code>'2026-12-09'</code> = 그 날. 날마다 틀 중 그 날 요일 · 기간(start ~ end) · 건너뜀(skip 칸의 날짜 글)에 맞는 줄만 펼침. <code>skip:false</code> = 건너뜀을 거르지 않음(휴강 줄로 남길 때)", "펼치지 않음 — 틀 한 번(맥락 날짜 없음)"],
    [m("sort"), "날마다 틀 순서 — 칸 이름 | <code>(a, b) =&gt; 수</code>", "원천 순서"],
    [m("join"), "<code>{ on?, when?, uniq? }</code> — <code>on</code> = <code>{ 'tt.cls': 'en.f.클래스' }</code> 같은 값끼리 붙임(경로 = 칸.칸, 앞 as 이름은 떼어도 됨) | <code>when(a, b, C)</code> = 날짜마다 거름(예: 그 날 수강 중) | <code>uniq</code> = 경로 | <code>(b) =&gt; 값</code> — 틀 하나에서 같은 값은 한 번만(같은 학생이 등록이 둘이어도 한 줄)", "붙임 거르지 않음"],
    [m("row"), "<code>(틀 a, 붙임 b, C) =&gt; 줄 | null</code> — 줄 모양 · 예시 상태는 여기서 정함(null = 줄 안 냄). 붙임이 없으면(from 하나) b = null", "필수"],
    [m("key"), "줄 열쇠 <code>k0</code> — 글 틀 <code>'{date}|{tt.nm}|{name}'</code>(맥락 · as 이름 · 줄 칸 순으로 채움) | <code>(줄, C, a, b) =&gt; 글</code>. 줄에 k0가 이미 있으면 안 덮음", "열쇠 안 붙임"],
    [m("extra"), "<code>(a, 붙임들, C, 내기) =&gt; …</code> — 틀 하나의 붙임을 다 낸 뒤 줄을 더 냄(<code>내기(줄)</code>). 예: 보강으로 온 학생 꼬리표 줄", "없음"],
  ], [110, 460, 120]) + `<div style="height:8px"></div>` + note("맥락 <code>C</code> = <code>{ off, date('2026.12.13'), iso('2026-12-13'), dow, dn('금'), li(그 날 틀 번호), n(그 날 틀 수), i(붙임 번호), m(붙임 수), src: { as이름: 줄들 } }</code>. 줄 순서 = 날(offs 순) → 틀(sort) → 붙임(원천 순) → extra."));

const c03 = card("03", "메서드", "엔진 lib 한 구역(마커 <code>행 합치기</code>). 이름은 모두 <code>rw</code>로 시작 — 다른 메서드와 안 겹침(dup-methods 검사).",
  "화면은 <code>rwRows()</code> 하나만 부른다. 나머지는 부품 안쪽(시험 · 다른 부품이 부를 수는 있음).",
  tbl(["메서드", "하는 일"], [
    [m("rwRows(R?)"), "명세 <code>rowsFrom</code>(또는 넘긴 R)대로 줄 배열을 만듦 — 읽기만, 저장하지 않음. 오류 · 없는 원천은 빈 목록"],
    [m("rwSrc(src)"), "원천 한 곳 읽기(ls · screen · this · 함수)"],
    [m("rwDot(off)"), "날짜 하나 → <code>{ iso, date(점), dow }</code> (숫자 = 오늘 기준 · 글 = 그 날)"],
    [m("rwDayOn(틀, C, days)"), "틀 한 줄이 그 날 도는가(요일 · 기간 · 건너뜀)"],
    [m("rwGet · rwFill · rwKey"), "경로 읽기 · 열쇠 글 채우기 · k0 붙이기"],
  ], [150, 470]));

const c04 = card("04", "쓰는 곳 · 명세 예", "손글이 같은 일을 하는 곳 — 옮기기는 각 메뉴 몫(이 장은 부품까지). 비교 시험 = 출결 복사본에서 손글 <code>attData0()</code> 대 선언 <code>rwRows()</code> (tools/parts/drafts/261213-rows-from-test.cjs).",
  "시험 결과: 출결 ?srv=0 — 같은 줄 n/n (예시 그대로 1/1 · 두 반 × 오늘 · 어제 · 건너뜀 · 기간 끝남을 시간표에 더한 경우 20/20, 보강 꼬리표 줄 · 마지막 수업 미체크 포함). 줄을 JSON 전체(칸 이름 · 값 · 순서)로 비교.",
  tbl(["명세 예", "뜻"], [
    [m("rows: () =&gt; this.rwRows()"), "줄은 선언한 합침에서"],
    [m("rowsFrom: { from: [{ as: 'tt', src: 'this:ttL', where: (x) =&gt; !!x.cls }, { as: 'en', src: 'this:attEnr' }], days: { offs: [0, -1] }, sort: (x, y) =&gt; …, join: { on: { 'tt.cls': 'en.f.클래스' }, when: (a, b, C) =&gt; this.attOnDay(b.f, C.iso, b.pz), uniq: 'en.f.학생' }, key: '{date}|{tt.nm}|{name}', row: (a, b, C) =&gt; ({ … }) }"), "출결 = 시간표 × 등록 × 오늘 · 어제"],
    [m("rowsFrom: { from: [{ as: 'tt', src: 'ls:hada-v3-tt#L' }], days: { offs: [0, 1, 2], skip: false }, row: (a, b, C) =&gt; ({ … }) }"), "수업 줄(홈 오늘 수업) = 시간표 × 날짜, 건너뜀은 줄로 남김"],
  ], [420, 200]) + `<div style="height:8px"></div>` + note("<b>부품에 안 넣은 것</b> — 예시 상태(PAT)처럼 예시 데이터 규칙은 <code>row</code> 함수 안에 둠(선언 칸이 아니라 화면 몫). 한 틀에 붙임 둘 이상(셋 합치기)은 아직 없음 — 첫 붙임만 씀. 저장 쓰기 · 고친 값(lx.ed) 합치기는 store(C-P46)와 이 부품 밖."));

L.fs.writeFileSync(process.argv[2], page("C-P52 · 행 합치기", "C-P52 · 행 합치기", "여러 저장(시간표 × 등록 …)을 합쳐 줄을 만드는 손글을 명세 한 칸(rowsFrom)으로 선언한다 — 날짜 펼치기 · 붙이기 · 열쇠.", [c01, c02, c03, c04].join(""), +process.argv[3] || undefined));
console.log("ok");
