# ④ 날짜 판 (date-board)
- 꼴 다섯: `date` 날짜 · `datetime` 날짜+시각 · `range` 기간 · `month` 달 · `time` 시각. 판은 웹 부품 `<hada-range>`(`hada-range.js`)가 그리고, `logic.mjs`는 그 앞뒤(속성 · 효과 · 글 풀이)만 맡는다.
- 받는 것 `init(o)`: `kind` · `v`(글 '2027.01.04' 또는 묶음 `{s,ts,e,te}`) · `time`(기간에 시각 칸) · `min` · `max` · `step`(분 단위, 기본 5) · `lock`(못 고치는 까닭).
- 이벤트 `on(s, ev)`: `open` · `key` · `input` · `blur`(글로 넣기) · `change`(부품 range-change) · `done`(부품 range-done: enter | blur | pick | cancel + part) · `clear`(✕, row 1|2).
- 효과: `save {v 글, value 묶음}` · `cancel` · `close` · `next` · `prev` · `focus` · `clear {row}` · `live {v, value}` · `notice {text}`. `close`를 받으면 자리가 부품을 걷는다.
- `view(s)`: `open` · `typing` · `text` · `wd`(요일) · `input` · `ph` · `err` · `ring` · `ink`(값 이름) · `clearOn` · `attrs`(부품 속성 한 벌: kind · notime · step · min · max · value).
- 순수 계산: `dayNorm` · `dayErr` · `monthNorm` · `monthTyping` · `timeNorm` · `rngParse` · `rngJoin` · `rngCheck` · `toValue` · `toText` · `attrs`.
- 부품 원본 = `tools/range/hada-range.js`. 바꾼 것: `kind` 속성 하나로 꼴을 정함 · 달 꼴(연도 머리 + 달 12개, 숫자 점 자동, PgUp · PgDn 한 해, T 이번 달 — `tools/range/hada-month.js`의 작동) · 시각만 꼴 · `step` · `min` · `max` · `size` · 사건 kind `pick` · 판(날 · 달)을 눌러도 입력 칸 포커스 유지 · 날짜 하나 꼴은 날을 누르면 고름 + 닫힘 · 틀린 글에서 Enter = 붙잡음 · 판에서 시 · 분을 눌러도 값 바뀜을 알림 · 판을 다 그린 뒤 위 · 아래 자리를 잡음.
- 시험: `node --test v4/inputs/date-board/logic.test.mjs`(풀이 · 효과) · `node v4/inputs/date-board/board.browser.mjs`(`demo.html`을 브라우저로 열어 꼴 다섯을 눌러 봄).
- 도면: 시안 `정보탭-시안-5판/Inputs.dc.html` ④ · `Dates.dc.html` · 결정표 B1 · B4 · B5 · B8 · B9 · B10 · B14.
