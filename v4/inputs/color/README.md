# 입력기 ⑥ 색 (color) — 작동 층

- 받는 것 `init(o)`: `v`(색 이름) · `fixed [정해진 색 이름…]`(없으면 고정 10색) · `fixedHex [색코드…]`(겹침 판정용) · `more [{ n, hex, off }]`(학원이 더한 색) · `presets [{ n, hex }]`(추천 색) · `addable`(+ 보임) · `hex0`
- 이벤트 `on(s, ev)`: `pick { v }` · `key`(←→↑↓ 옮김 · Enter/Space 고름 · Esc) · `open`(+ = 색 더하기) · `input { field: 'n' | 'hex', text }` · `preset { n }` · `add` · `cancel`
- 효과 `fx`: `save { v }`(누르는 즉시) · `addColor { n, hex }`(색 더하기 — 저장은 자리) · `focus { to: 'name' }` · `close`
- `view(s)`: `text` · `swatches [{ v, t, fixed, tone, hex, on, act, line }]` · `addOn` · `form { on, n, hex, hexOk, err, errInk, presets }`
- 정해진 색은 `tone`(값 이름)으로만 내고 그리기 층이 값 원본에서 색을 찾는다. `hex`는 학원이 더한 색 · 추천 색처럼 자리가 넘긴 자료에만 있다.
- 색 더하기 판정: 이름 20자까지 · 고정 색 이름/색코드와 겹침 · 이미 있는 이름/색코드와 겹침(사용 중지 포함). 틀리면 닫지 않고 `form.err`에 이유.
- 도면: 서버 저장소 `docs/기준/화면/시안/정보탭-시안-5판/Inputs.dc.html` ⑥ · `결정표-입력창-표기-261219.md` B9 · B11. 계산 원본: `tools/parts/color-pick-lib.js` · `tools/menus/parts/core/04-js.txt`(colorDup · colorAdd)
- 시험: `node --test "v4/inputs/**/*.test.mjs"`
