# 빈 표 (작동 층)

- 표는 칸을 고르고 옮기는 일만 한다. 값을 넣는 일은 입력기 몫 — 입력창을 열 때는 효과 `open` 만 내고, 값을 바꾸는 일(지우기 · 붙여넣기 · 채우기 · 되돌리기)도 효과로만 알린다. 어느 메뉴의 표인지 모른다.
- 받는 것 `init(o)`: `rows`(줄 열쇠 목록) · `cols [{ key, kind, ro(못 고침 이유 글), pinned, w, minW, maxW, link(이어진 값), bulk(false = 한꺼번에 넣기에서 뺌), pair(짝 열) }]` · `sel{row,col}` · `multiCol`(범위가 여러 열에 걸침, 기본 끔) · `linkGo`(이어진 값 칸 '한 번 더' = 이동, 기본 끔) · `rowH`
- 이벤트 `on(s, ev)`: `key{key, ctrl, meta, shift, alt, composing}` · `press{row, col, detail, shift, ctrl, alt, touch, t}` · `pressOut` · `drag{from, to}` · `fillDrag{row}` · `fillDrop` · `pasted{rows, cols}` · `closed{how: enter | tab | shift-tab | esc}` · `rowsChanged{rows}` · `colResize{col, w, fit}` · `colAutoFit{col, fit}` · `colMove{col, to}` · `colPin{col | null}` · `viewport{top, left, h, w, hh}`
- 효과 `fx`: `open{row, col, how: enter | f2 | type | again, text?, rows?(같은 열 범위 = 한꺼번에)}` · `aside{row, col}` · `go{row, col}` · `scrollTo{row, col}` · `copy · clear{rows, cols}` · `paste{row, col, rows, cols}` · `fill{dir, from, to}` · `undo` · `redo` · `notice{text, row, col}` · `deselect{row}` · `rowDelete{row}` · `addRow{after}` · `colWidth{col, w}` · `colOrder{order}` · `colPin{cols}` · `eat`(표가 키를 씀)
- 그릴 값 `view(s)`: `cols [{ key, kind, w, ro, pinned, left, lastPinned, movable }]` · `sel` · `range{r0, r1, c0, c1, single}` · `anchor` · `handle` · `filling` · `pair` · `why` · `win{rows, cols}`(보이는 줄 · 열) · 값 이름 `selBg` · `rangeLine` · `pinnedLine` · `pinnedLayer`. 칸 하나 = `cellAt(v, ri, ci)`. 순수 계산 `rowWindow` · `colWindow` · `cellFit` · `rowScroll`
- 규칙 출처: 서버 저장소 `docs/기준/화면/단축키.md` 1 · 2장 · `docs/결정/화면/칸-한번-보조창-두번-입력.md` · `표-체크-없음.md` · `docs/기준/화면/결정표-입력창-표기-261219.md` B6 · B7 · B10 · B14. 작동 원리 = `tools/menus/parts/grid-lib.js` · `core/05-js.txt` · `core/06-js.txt` · `tools/parts/win-rows-lib.js`
- 시험: `node --test "v4/table/**/*.test.mjs"` — 시험 이름 앞 `[장-줄]` = 단축키 문서 그 장 표의 몇째 줄

| 단축키 문서 줄 | 시험 이름 앞머리 |
|---|---|
| 1장 한 번 누름 · 한 번 더 · Enter · F2 · 글자(터치) | `[1-1]` · `[1-2]` |
| 1장 Enter 뒤 그 칸에 머묾 · Tab 오른쪽 · 칸 밖 · Esc 한 번 · 한 번 더 · 못 고치는 칸 · Ctrl+Z · Y | `[1-3]` · `[1-4]` · `[1-5]` · `[1-6]` · `[1-7]` · `[1-9]` · `[1-11]` |
| 2장 방향키 · Shift+방향키 · 범위에서 Enter · 글자 · Ctrl+C · V · Delete · Backspace · F2 · Ctrl+F · Space · Enter · F2 편집 · 옮겨도 보조창 그대로 | `[2-1]` … `[2-11]` 차례로 |
