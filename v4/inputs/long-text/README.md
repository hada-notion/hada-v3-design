# 입력기 ② 긴 글 (작동 층)

- 뼈대는 ① 글(`../text/logic.mjs`)과 한 벌. 종류만 '긴글'로 못박는다.
- 받는 것 `init(o)`: `v` · `ph` · `label` · `max` · `req` · `ro` · `roKind` · `frame` · `check` · `h` 기억해 둔 높이 · `lines` 접어 보일 줄 수(기본 3)
- 이벤트 `on(s, ev)`: ① 글의 이벤트 + `more` 더 보기 · 접기 + `grip{h}` 손잡이를 끈 높이
- 효과 `fx`: ① 글의 효과 + `height{h}`(높이를 기억할지는 자리 몫)
- 그릴 값 `view(s)`: ① 글의 값 + `multiline` · `clip` · `moreOn` · `moreT` · `gripOn` · `grip`(오른쪽-아래) · `userHeight` · `lineHeight`
- 다른 점: 고른 채 치면 끝에 이어 씀 / Enter = 줄 바꿈(글자 그대로) / Ctrl+Enter = 저장 뒤 고른 채 / 고른 채 Delete · Backspace = 값 비우기(① 과 같음) / 칸 밖 = 저장 / 저장 값은 끝 빈 줄만 뗀 글
- 도면: 서버 저장소 `docs/기준/화면/시안/정보탭-시안-5판/Inputs.dc.html` ② · `docs/기준/화면/결정표-입력창-표기-261219.md` B1 · B8 · B9
- 시험: `node --test "v4/inputs/**/*.test.mjs"`
