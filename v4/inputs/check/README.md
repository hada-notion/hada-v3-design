# 입력기 ⑤ 체크

- 두 꼴: 예/아니오 = 체크 상자 하나(`opts` 없음) / 2~4개 상태 = 목록을 열지 않고 칩을 바로 누름(`opts` 2~4개, 더 많으면 고르기 판)
- 받는 것 `init(o)`: `v`(true | false 또는 옵션 값) · `label` · `ro`(true | 이유 글) · `roKind` 자동 | 고정(기본) · `opts [{ v, t, bg, ink }]`(색은 값 이름) · `fold` true = 칩 하나로 접어 누를 때마다 다음 값
- 이벤트 `on(s, ev)`: `open{text?}` 표 칸에서 엶(누름과 같이 바뀌고 `enter` 로 끝남 · 글자를 친 것은 `cancel`) · `press` 상자 · 접힌 칩 누름 · `pick{v}` 펼친 칩 누름 · `key{key, ctrl, shift, composing}` · `set{v}` 밖에서 값이 바뀜
- 효과 `fx`: `save{v}`(누르는 즉시) · `undo{v}`(Ctrl+Z — 되돌리는 일은 자리 몫) · `notice{text}`(못 고치는 칸) · `eat`
- 그릴 값 `view(s)`: 상자 = `shape` '상자' · `on` · `mark` · 값 이름 `bg` · `border` · `ink` · `corner` / 칩 = `shape` '칩-줄' | '칩-하나' · `chips [{ v, t, on, bg, ink, border, corner }]` · `empty` / 둘 다 `readOnly` · `roKind` · `icon`(자물쇠 = 고정 | 계산 = 자동) · `iconTitle`
- 켜진 칩을 다시 눌러도 아무 일 없다. 값에 따라 뜨는 창(예: 출결 사유)은 자리가 `save` 를 받아 띄운다 — 입력기는 모른다.
- 도면: 서버 저장소 `docs/기준/화면/시안/정보탭-시안-5판/Inputs.dc.html` ⑤ · `docs/기준/화면/결정표-입력창-표기-261219.md` B9 · B14 · `docs/기준/화면/특수속성-입력창-전수조사-261222.md` S9
- 표 칸: 닫힌 모습은 `checkCell(o, 값)`(같은 얼굴 글 · 눌리지 않게 inert · 못 고침 표지 없음)이 그리고, 누름 · 키는 표가 받는다 — 한 번 = 고름 · 한 번 더 · Enter · F2 = 바뀜(다른 칸과 같은 규칙). 붙여넣기 검사 `check(o, 글)`(작동 층)
- 그리기 층 `draw.js`: `checkInput(host, o, cb)` → `{ send, value, view, el, destroy }`(o = 위 받는 것 + `size` '칸' = 표 칸을 꽉 채움). 단추라 누름 · Space · Enter 로 바뀐다. 자기 누름은 자리로 번지지 않게 막는다(자리의 누름과 겹쳐 두 번 바뀌지 않게). `view()` 는 포커스가 안에 있으면 `mode` 'sel'. 못 고치는 칸은 표지(자물쇠 · 계산)를 옆에 두고 누르면 `notice` 만
- 시험판 `demo.html`(꼴마다 · 빈 값 · 틀린 값 · 못 고침 · 표 칸) · 브라우저 시험 `node v4/inputs/check/check.browser.mjs`
- 시험: `node --test "v4/inputs/**/*.test.mjs"`
