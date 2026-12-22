# 입력기 ⑥ 색 (color) — 작동 층

- 받는 것 `init(o)`: `v`(색 이름) · `fixed [정해진 색 이름…]`(없으면 고정 10색) · `fixedHex [색코드…]`(겹침 판정용) · `more [{ n, hex, off }]`(학원이 더한 색) · `presets [{ n, hex }]`(추천 색) · `addable`(+ 보임) · `hex0` · `kind: '직접'`(값 = 색코드 — 열면 바로 색 영역, [선택]으로 저장. 이름이 있는 색이면 닫힌 칸에 이름으로 보임. 색 이름 칸에 아는 이름을 적으면 그 색이 되고, 새 이름을 적으면 `addColor`로 학원 추가 색이 되며 값은 그대로 색코드 — 대표 261223)
- 이벤트 `on(s, ev)`: `pick { v }` · `key`(←→↑↓ 옮김 · Enter/Space 고름 · Esc) · `close`(판이 닫힘 — 옮겨 둔 자리 · 색 추가를 걷음) · `open`(+ = 색 추가) · `input { field: 'n' | 'hex', text }` · `preset { n }` · `add` · `cancel`
- 효과 `fx`: `save { v }`(누르는 즉시) · `addColor { n, hex }`(색 추가 — 저장은 자리) · `focus { to: 'name' }` · `close` · `done`(직접 고르기가 끝남)
- `view(s)`: `text` · `swatches [{ v, t, fixed, tone, hex, on, act, line }]` · `addOn` · `form { on, n, hex, hexOk, err, errInk, presets }`
- 정해진 색은 `tone`(값 이름)으로만 내고 그리기 층이 값 원본에서 색을 찾는다. `hex`는 학원이 더한 색 · 추천 색처럼 자리가 넘긴 자료에만 있다.
- 색 추가 판정: 이름 20자까지 · 고정 색 이름/색코드와 겹침 · 이미 있는 이름/색코드와 겹침(사용 중지 포함). 틀리면 닫지 않고 `form.err`에 이유.
- 못 고치는 칸(결정표 B14): `ro`(true | 이유 글) + `roKind`('자동' | '고정', 기본 '고정') — 색을 누르거나 더하려 하면 `notice` 이유 한 줄, 값은 그대로. `view`: `readOnly` · `icon`('계산' | '자물쇠') · `iconTitle`(아이콘은 칸을 골랐을 때만 그림). 대표 261222 확정: 키보드 = 방향키 옮김 · Enter/Space 고름 · Esc 닫기만, 같은 색이면 저장 없음.
- 도면: 서버 저장소 `docs/기준/화면/시안/정보탭-시안-5판/Inputs.dc.html` ⑥ · `결정표-입력창-표기-261219.md` B9 · B11. 계산 원본: `tools/parts/color-pick-lib.js` · `tools/menus/parts/core/04-js.txt`(colorDup · colorAdd) 시험: `node --test "v4/inputs/**/*.test.mjs"`
- 그리기 층 `draw.js`: `colorInput(host, o, cb)` → `{ send, value, view, el, open, close, destroy }`(o = 위 받는 것 + `label`). 닫힌 칸(색 점 + 이름) + 색 판(다섯 칸 격자 · 고른 색 테 · 점선 + · 색 추가 폼). 판 여닫기는 그리기 층: 칸 누름 · Enter · Space = 열기, 고르면 저장하고 닫힘, Esc · 칸 밖 = 닫기만. `cb` 로 넘기는 효과: `save` · `addColor` · `notice` · `close`. 정해진 10색의 색 = 값 이름(`TONE`). host 는 `position:relative` 인 상자
- 색 영역 `area.js`: `colorArea(box, 끌 때 부르는 함수)` → `{ set }` — 색 영역 · 색상 막대 · R G B. 색 추가와 직접 고르기가 같이 쓴다. 학원이 더한 색의 바탕 · 글자 = `soft(색코드)`(연한 바탕 · 진한 글자, 원본 clDerive와 같은 값)
- 유형 보기 `demo.html` · 키 시험 쪽 `keys/demo.html` · 브라우저 시험 `node v4/inputs/color/color.browser.mjs`
