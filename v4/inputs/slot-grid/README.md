# ⑧ 시간 격자 (slot-grid)
- 상담 잡기: 줄 = 직원, 칸 = 시각. 바쁜 칸 · 근무 밖 칸이 배경으로 보이고, 한 번 눌러 일시 · 길이 · 담당을 함께 정한다. 바쁜 칸도 막지 않고 경고 줄만 낸다.
- 받는 것 `init(o)`: `at`('YYYY-MM-DDTHH:MM') · `len`(분) · `who` · `whoList` · `day0` · `today` · `from`(9) · `to`(21) · `snap`(30) · `lens`([30,40,60,90]) · `deflen`(40) · `busy(day, who)` · `work(who, day)`.
- 이벤트 `on(s, ev)`: `pick {wi, mi}`(칸 누름) · `len {n}`(길이 단추) · `day {d:-1|1}`(‹ ›) · `key`(← → ↑ ↓ 칸 옮기기 · Enter 고름).
- 효과: `save {v:{at, len, who}}` 하나.
- `view(s)`: `dayT` · `hd`(시 머리) · `rows[].cells[]`(t · sel · busy · off · bg · hatch · hover · ring · tip) · `lens` · `sumOn` · `sumT` · `warnOn` · `warnT`. 색은 값 이름(강조 · 주황-2 · 회색-1~3 · 강조-연한바탕 · 강조-진함).
- 원본: `tools/menus/parts/field-lib.js` `fieldSlot`.
- 시험: `node --test v4/inputs/slot-grid/logic.test.mjs`.
