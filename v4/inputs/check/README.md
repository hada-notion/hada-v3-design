# 입력기 ⑤ 체크 (작동 층)

- 두 꼴: 예/아니오 = 체크 상자 하나(`opts` 없음) / 2~4개 상태 = 목록을 열지 않고 칩을 바로 누름(`opts` 2~4개, 더 많으면 고르기 판)
- 받는 것 `init(o)`: `v`(true | false 또는 옵션 값) · `label` · `ro`(true | 이유 글) · `opts [{ v, t, bg, ink }]`(색은 값 이름) · `fold` true = 칩 하나로 접어 누를 때마다 다음 값
- 이벤트 `on(s, ev)`: `press` 상자 · 접힌 칩 누름 · `pick{v}` 펼친 칩 누름 · `key{key, ctrl, shift, composing}` · `set{v}` 밖에서 값이 바뀜
- 효과 `fx`: `save{v}`(누르는 즉시) · `undo{v}`(Ctrl+Z — 되돌리는 일은 자리 몫) · `notice{text}`(못 고치는 칸) · `eat`
- 그릴 값 `view(s)`: 상자 = `shape` '상자' · `on` · `mark` · 값 이름 `bg` · `border` · `ink` · `corner` / 칩 = `shape` '칩-줄' | '칩-하나' · `chips [{ v, t, on, bg, ink, border, corner }]` · `empty`
- 도면: 서버 저장소 `docs/기준/화면/시안/정보탭-시안-5판/Inputs.dc.html` ⑤ · `docs/기준/화면/결정표-입력창-표기-261219.md` B9 · B14 · `docs/기준/화면/특수속성-입력창-전수조사-261222.md` S9
- 시험: `node --test "v4/inputs/**/*.test.mjs"`
