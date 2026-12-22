# 입력기 ② 긴 글

- 뼈대는 ① 글(`../text/logic.mjs`)과 한 벌. 종류만 '긴글'로 못박는다.
- 받는 것 `init(o)`: `v` · `ph` · `label` · `max` · `req` · `ro` · `roKind` · `frame` · `check` · `h` 기억해 둔 높이 · `lines` 접어 보일 줄 수(기본 3) · `fills` 채움 칸 목록 [이름 | { k 이름, t 단추 글 }]
- 이벤트 `on(s, ev)`: ① 글의 이벤트 + `more` 더 보기 · 접기 + `grip{h}` 손잡이를 끈 높이 + `fill{k, at?, end?}` 채움 칸 `#{이름}` 을 커서 자리에 넣기(고른 채면 입력을 열고 끝에 · 한도를 넘으면 넣지 않고 알림)
- 효과 `fx`: ① 글의 효과 + `height{h}`(높이를 기억할지는 자리 몫)
- 그릴 값 `view(s)`: ① 글의 값 + `multiline` · `clip` · `moreOn` · `moreT` · `gripOn` · `grip`(오른쪽-아래) · `userHeight` · `lineHeight` · `countOn` · `countT`(한도가 있는 칸의 입력 중 '친 수/한도') · `fillOn` · `fills` · `parts [{ t, fill, known, bg, ink, corner }]`(보기 글을 채움 칸 자리로 나눈 조각 — 목록에 없는 이름은 오류 색)
- 다른 점: 고른 채 치면 끝에 이어 씀 / Enter = 줄 바꿈(글자 그대로) / Ctrl+Enter = 저장 뒤 고른 채 / 고른 채 Delete · Backspace = 값 비우기(① 과 같음) / 칸 밖 = 저장 / 저장 값은 끝 빈 줄만 뗀 글
- 리스트: 줄 머리 `* ` = 점(• 로 바뀜) · `1. ` = 숫자 / Enter = 이어짐(중간에 넣으면 아래 숫자가 밀림) · 빈 줄 Enter = 끝 · 표시 뒤 Backspace = 표시만 지움. 저장은 보통 글. 효과 `put{a, b, ins, at}` = 친 것처럼 바꿔 넣기
- 도면: 서버 저장소 `docs/기준/화면/시안/정보탭-시안-5판/Inputs.dc.html` ② · `docs/기준/화면/결정표-입력창-표기-261219.md` B1 · B8 · B9
- 그리기 층 `draw.js`: `longText(host, o, cb)` → `{ send, value, view, el, destroy }`(o = 위 받는 것 + `size` '칸' = 표 칸: 보기 한 줄 말줄임 · 입력칸은 칸 위에 떠서 열림 / 그 밖 = 3줄까지 + 더 보기 · 그 자리에서 열림). 입력칸 높이 = 글 높이와 끌어 둔 높이 중 큰 쪽. 글은 보기 글과 같은 자리 · 같은 줄 나눔으로 열리고 칸은 아래로만 자란다(대표 261223). `focus · select · caret · eat` 는 바로 처리하고 나머지 효과(`height` 포함)는 `cb` 로 자리에 넘긴다. host 는 `position:relative` 인 상자
- 시험판 `demo.html`(유형마다) · `keys/demo.html`(못 고침 · 틀린 값 · 표 칸까지, 브라우저 시험이 엶) · 브라우저 시험 `node v4/inputs/long-text/long.browser.mjs`
- 시험: `node --test "v4/inputs/**/*.test.mjs"`
