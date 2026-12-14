// node gen-p55.cjs <out> [높이] — C-P55 칸 보조 키(norm · alias · posOnly · rule · fmt · upload) 입력 값 규격 (2-1-61, 대표 261213 "부품에 집중")
// 코드 = tools/menus/parts/col-aux-lib.js(블록 '칸 보조') + 코어 훅 두 줄(04-js colsWrap → auxCols · grid-lib ceCheck → auxCheck). 새 모양 없음 — 값 · 규칙만.
const L = require("./parts-lib2.cjs");
const { card, note, tbl, page } = L;
const m = (t) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px">${t}</span>`;

const c01 = card("01", "입력 값 규격 — cols[] 보조 키", "칸 명세에 적으면 입력창 · 붙여넣기 · 채우기가 같은 규칙으로 값을 정리하고 검사한다. 손글 <code>ceCheck</code> 분기(생년월일 · 연락처 …)를 칸마다 늘리지 않고 값으로.",
  "키가 없는 칸은 동작 그대로. 정리 순서 = <code>norm</code> → <code>alias</code> → (비면 끝) → <code>posOnly</code> → <code>rule</code> → 그 뒤 기존 분기(생년월일 · 연락처 · 목록 안 값). 막는 글이 있으면 저장하지 않고 입력창 아래에 보임.",
  tbl(["선언 칸", "뜻 · 값 꼴", "없으면"], [
    [m("norm"), "저장 전 값 정리 — <code>'digits'</code>(숫자만) · <code>'phone'</code>(010-0000-0000) · <code>'bd'</code>(생년월일 점 꼴) · <code>'day'</code>(날짜 - · / → 점) · <code>'int'</code> · <code>'num'</code>(쉼표 · 공백 뺌) · <code>'trim'</code> · <code>'nospace'</code> · <code>'upper'</code> · <code>'lower'</code> · <code>(값) =&gt; 값</code> · 위 것들의 배열(차례로)", "정리 없음"],
    [m("alias"), "같은 뜻 다른 글을 한 값으로 — <code>{ '입력 글': '값' }</code> | <code>{ '값': ['입력 글', …] }</code>. 대소문자 · 앞뒤 공백 무시. norm 뒤에 적용", "그대로"],
    [m("posOnly"), "<code>true</code> = 숫자 0 이상만(음수 막음) · <code>'strict'</code> = 0보다 커야 함. 숫자가 아니면 막음", "숫자 검사 없음"],
    [m("rule"), "칸 규칙(맨 뒤) — <code>(값, { k, a }) =&gt; 막는 글 | ''</code> | <code>{ re, msg }</code> | <code>{ len | min | max | oneOf: […], msg }</code>", "규칙 없음"],
    [m("fmt"), "보이는 꼴(저장 값은 그대로) — <code>type:'num'</code> 칸의 <code>'won'</code> · <code>'cnt'</code> · <code>'person'</code> · <code>'num'</code> · <code>{ unit }</code>은 표 그리기가 이미 읽는 <code>numUnit</code>으로 이어 줌(<code>colsWrap</code> → <code>auxCols</code>) · 그 밖 <code>'phone'</code> · <code>'bd'</code> · <code>'day'</code> · <code>'pct'</code> · <code>(값, 칸) =&gt; 글</code>은 <code>auxFmt(칸 이름, 값)</code>이 만든 글 — 그리는 쪽(보기)이 불러 쓰기", "원래 글"],
    [m("upload"), "<code>{ accept: ['pdf', …] | 'image/*', maxMB, multiple? }</code> — 파일 칸. <code>auxUpload(칸 이름, (파일들, 못 쓴 개수) =&gt; …)</code>가 파일 고르기(<code>filePick</code> — 입력칸 부품)를 같은 선언으로 부름. 안내 글 <code>auxUploadTip(칸 이름)</code> = 'pdf · hwp · 20MB까지'", "파일 칸 아님"],
  ], [90, 460, 70]) + `<div style="height:8px"></div>` + note("부름 길: 코어는 두 이름만 앎 — <code>colsWrap</code> → <code>auxCols</code>(fmt → numUnit) · 표 칸 <code>ceCheck</code> 맨 앞 → <code>auxCheck</code>(붙여넣기 · 채우기도 같은 ceCheck 한 길). 메뉴가 같은 이름을 못 가로채게 접두 aux."));

const c02 = card("02", "키 표 — 이미 됨 · 더함 · 엔진 큰 일", "요청 키(메뉴 요청 필요 부품 ⑭)를 앱 코드와 대조한 결과.",
  "엔진 큰 일 = 이번에 안 함. 뜻이 적히지 않은 키(roll · via)는 값을 읽지 않고 spec-keys에도 등록하지 않음.",
  tbl(["키", "판정", "근거"], [
    [m("norm"), "더함", "손글: <code>ceCheck</code>의 <code>k === 'bd' | 'sp' | 'iq' | 'want'</code> 분기 · 날짜 점 꼴(<code>c*</code> 열) — 칸 이름이 아니라 key로 박혀 있어 새 칸마다 분기를 더해야 했음. <code>fmtPh</code> · <code>fmtBd</code>는 그대로 불러 씀"],
    [m("alias"), "더함", "같은 일을 하는 곳 없음(옵션 값은 목록 안 값만 받음 — 같은 뜻 다른 글은 거절)"],
    [m("posOnly"), "더함", "숫자 열(<code>type:'num'</code>)은 값 검사 없음 — 금액 · 정원 음수가 들어갈 수 있었음"],
    [m("rule"), "더함", "화면 훅 <code>ceRule</code> · <code>rowCheck</code>는 줄 전체 규칙. 칸 한 개 규칙을 명세에 선언하는 길은 없었음(<code>edit.validate</code>는 줄 단위 — C-P47)"],
    [m("fmt"), "이미 됨 + 더함", "숫자 열 단위·쉼표 = <code>numUnit</code>이 이미 그림(core 05). fmt는 이름 한 칸으로 그 단위를 정함. 문자 칸 서식 · 보이는 글 함수는 <code>auxFmt</code>만 — 그리는 쪽에 연결은 <b>보기 ① 몫</b>(표 그리기 파일을 겹쳐 만지지 않는 약속)"],
    [m("upload"), "이미 됨 + 더함", "파일 고르기 = 입력칸 부품 <code>filePick</code>(꼴 · 크기 · 개수) 이미 있음. 더함 = 칸 선언 하나로 같은 인자를 읽음. <b>서버로 올리기 · 저장 · 미리보기는 엔진 큰 일</b>(파일 저장 경로 · 서버 이름이 메뉴마다 다름)"],
    [m("roll"), "보류", "뜻이 적히지 않음. 역할(role)이라면 엔진에 현재 역할 상태가 아직 없음(<b>엔진 큰 일</b>) · 합계 굴림(rollup)이라면 값 합치기라 별 부품"],
    [m("via"), "보류", "뜻이 적히지 않음(입력 길 제한 · 다른 칸 경유 읽기 중 어느 쪽인지)"],
  ], [90, 120, 410]));

const c03 = card("03", "명세 예 · 쓰는 곳", "손글이 같은 일을 하는 곳(옮기기는 각 메뉴 몫 — 이 장은 부품까지).",
  "명세 예 3줄(시험 캡처 = tools/parts/drafts/261213-col-aux-test.cjs): <br><code>{ name: '호실', type: 'text', key: 'place', norm: ['nospace', 'upper'], alias: { '본관': ['main', '본관3층'] }, rule: { re: /^[^!]+$/, msg: '! 는 쓸 수 없습니다' } }</code><br><code>{ name: '금액', type: 'num', get: …, set: …, norm: 'num', posOnly: true, fmt: 'won' }</code><br><code>{ name: '첨부', type: 'text', get: …, set: …, upload: { accept: ['pdf', 'hwp'], maxMB: 20 } }</code>",
  tbl(["메뉴", "지금", "옮길 때"], [
    ["학생 · 보호자 연락처 · 생년월일", "ceCheck 분기 <code>'sp'</code> · <code>'bd'</code> (key로 박힘)", "<code>norm: 'phone'</code> · <code>'bd'</code> 선언(분기는 학생 메뉴가 옮기기 전까지 그대로)"],
    ["재무 · 수납 금액 · 정원 같은 숫자 열", "선언 없이도 숫자가 아니면 막음(ceCheck 한 곳 · 입력 · 붙여넣기 · 채우기, 261214) · 단위 글자(numUnit)와 쉼표는 떼고 검사 — 숫자만 아니면 '숫자로 적어 주세요'", "<code>posOnly: true, fmt: 'won'</code> 두 칸"],
    ["운영 › 자료 · 법정 서류 첨부", "<code>files-extra</code> 손글 <code>filePick({ accept, maxMB: 20 })</code>", "<code>upload: { accept, maxMB }</code> 선언 + <code>auxUpload</code> — 서버 올리기는 메뉴 몫"],
    ["성별 · 학년 같은 짧은 값 입력", "목록 안 값만 받음", "<code>alias: { '남자': ['남', 'M'] }</code>"],
  ], [190, 210, 220]));

L.fs.writeFileSync(process.argv[2], page("C-P55 · 칸 보조 키 · 입력 값 규격", "C-P55 · 칸 보조 키 - 값 정리(norm · alias) · 값 막기(posOnly · rule) · 보이는 꼴(fmt) · 파일 칸(upload)", "칸 명세에 선언하면 입력창 · 붙여넣기가 같은 규칙으로 값을 정리하고 검사하는 키 여섯 개.", [c01, c02, c03].join(""), +process.argv[3] || undefined));
console.log("ok");
