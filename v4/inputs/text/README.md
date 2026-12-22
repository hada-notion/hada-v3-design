# 입력기 ① 글 (작동 층)

- 받는 것 `init(o)`: `v` 저장된 값 · `kind` 글 | 숫자 | 금액 | 전화 | 번호 | 이메일 | URL · `ph` · `label` · `unit`(금액 기본 '원' · 글 속의 n = 숫자 자리: P.n · n쪽 · 제n회, n 이 없으면 뒤에 붙음) · `align` · `size` 작게 | 기본 | 크게 | 칸 · `frame` 늘 테두리 · `max` · `req` · `ro`(true | 이유 글) · `roKind` 자동 | 고정(기본) · `check(값)` → 오류 글
- 이벤트 `on(s, ev)`: `press` 누름(고름 → 입력) · `focus` · `open{text?}` · `compose` 한글 조합 시작 · `input{text, caret?, composing?}` · `key{key, ctrl, shift, composing}` · `blur` 칸 밖 · `set{v}` 밖에서 값이 바뀜
- 효과 `fx`: `save{v}` · `cancel` · `enter`(Enter 로 끝남) · `next` · `prev` · `drop`(고름 풀림) · `hold`(틀린 꼴 — 그 누름을 삼킬 것) · `undo{v}` · `notice{text}` · `focus{caret?}` · `select{how}` · `caret{at}` · `eat`(그 키의 기본 동작 막기)
- 그릴 값 `view(s)`: `mode`('' | sel | edit) · `text` · `err` · `unit` · `align` · `inputMode` · `icon`(연필 | 자물쇠 = 고정 | 계산 = 자동) · `roKind` · 값 이름 `height` · `corner` · `border` · `bg` · `ring` · `ink` · `caret`
- 저장 값 꼴: 숫자 · 금액 = 쉼표 없는 수 글자 / 전화 = 하이픈 꼴 / 번호 = 빈칸 없는 글 / URL = https:// 를 붙인 주소(500자까지) / 글 · 이메일 = 앞뒤 빈칸 뗀 글
- 고른 채 Delete · Backspace = 값 비우기(`save{v:''}` — 비울 수 없는 칸이면 오류로 붙잡고, 못 고치는 칸이면 이유 알림). 한글 조합 중(`composing`)의 키는 키로 보지 않는다. 저장 · 다음 칸 · 되돌리기는 자리가 효과를 받아 한다.
- 도면: 서버 저장소 `docs/기준/화면/시안/정보탭-시안-5판/Inputs.dc.html` ① · `States.dc.html` · `docs/기준/화면/결정표-입력창-표기-261219.md` B1 · B2 · B3 · B8 · B9 · B10 · B14
- 그리기 층 `draw.js`: `textInput(host, o, cb)` → `{ send, value, view, el, destroy }`(o = 위 받는 것 + `el` 자리가 이미 가진 입력 요소) · `blank(이름)` → 쉬는 입력 요소. `focus · select · caret · eat` 는 바로 처리하고 나머지 효과는 `cb` 로 자리에 넘긴다. 조합 중에는 입력칸 값을 다시 쓰지 않는다. host 는 `position:relative` 인 상자
- 표 칸의 닫힌 모습: `textCell(o, 값)` = 그릴 값의 `text`(쉼표 · 전화 하이픈 · 금액 '원' · 단위 글) · `textAlign(o)` = 표 칸의 정렬(숫자 · 금액 · 단위만 오른쪽 — 정보 줄은 모두 왼쪽). 표는 이것을 그대로 그린다(시험판에서 꼴을 고치면 표 칸도 같이 바뀜)
- 시험: `node --test "v4/inputs/**/*.test.mjs"`
