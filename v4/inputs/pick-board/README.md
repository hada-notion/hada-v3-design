# 입력기 ③ 고르기 판 (pick-board) — 작동 층

- 받는 것 `init(o)`: `v`(여럿이면 목록) · `opts [{ v, t, kind, c, dot, mark, meta, sub, rt, off, tip, group, more }]`(글만 줘도 됨) · `multi` · `kind`(이어진 값 종류) · `find`('auto' = 후보 8개 넘으면 찾기 칸) · `recent [값…]` · `add`(옵션 칸: 없는 글을 새 값으로) · `make`(이어진 값 칸: '○○ 새로 만들기' 줄) · `all`(필터 '전체' 줄) · `lead [고정 첫 값…]` · `sort`(손잡이) · `label` · `ph` · `empty`
- 이벤트 `on(s, ev)`: `key`(닫힘: Enter · ↑↓ · 글자 = 열기 / 열림: ↑↓ 옮김 · Enter 고름 · Esc 목록만 닫음 · Tab 닫고 다음 칸 · 글자) · `input`(찾기 칸 글 전체 — 찾기 칸 안에서 친 글자는 이것으로만 보냄) · `open` · `toggle` · `pick { v | key }` · `move { v, to }` · `more { v }` · `blur`
- 효과 `fx`: `save { v }`(하나 = 고르고 닫힘 · 여럿 = 넣고 뺄 때마다 목록) · `close` · `focus { to: 'find' | 'trigger' }` · `next` · `prev` · `notice { text }` · `add { text }` · `make { kind, text }` · `recent { list }` · `reorder { v, to, order }` · `more { v }` · `see { key }`(그 줄이 보이게)
- `view(s)`: `open` · `picked [{ v, t, kind, c, dot, mark }]` · `text` · `find { on, text, ph }` · `rows [{ key, type(all · opt · add · make), v, t, head, kind, c, dot, mark, meta, sub, rt, on, act, off, tip, ink, bg, drag, more }]` · `none { on, text }` · `count`
- 색은 값 이름(`회색-4` · `파랑-2` · `투명`)으로만 낸다. 선택지에 실린 `c` · `dot` · `mark` · `kind`는 받은 그대로 넘긴다(표지 · 이름 그리기는 그리기 층).
- 순서 = 선택지 순서 그대로, `lead`만 맨 앞. 최근 값을 기억하는 일 · 옵션에 새 값을 더하는 일 · 순서 저장은 효과를 받은 자리가 한다.
- 도면: 서버 저장소 `docs/기준/화면/시안/정보탭-시안-5판/Inputs.dc.html` ③ · `결정표-입력창-표기-261219.md` B1 · B9 · `특수속성-입력창-전수조사-261222.md` S2–S5. 계산 원본: `tools/menus/parts/pick-lib.js` · `field-lib.js`(fieldPick) · `linked-lib.js`
- 시험: `node --test "v4/inputs/**/*.test.mjs"`
