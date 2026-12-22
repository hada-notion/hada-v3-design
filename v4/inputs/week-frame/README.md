# ⑨ 주간 시각 틀 (week-frame)
- 요일 × 시간 그림에서 끌어 구간을 만들고 · 옮기고 · 늘인다(시간표 · 근무). 구간을 누르면 고름, × 로 지움. 같은 요일에 겹치거나 맞닿으면 하나로 합쳐 저장(`merge:false`면 그대로).
- 받는 것 `init(o)`: `days`('월화수목금토일') · `from`(9) · `to`(22) · `snap`(15분 — 맞춤 단위이자 최소 길이) · `rows [{d, s, e, …딸린 값}]` · `bg [{d, s, e, t, out}]`(읽기 전용 배경) · `merge`.
- 이벤트 `on(s, ev)`: `down {part:'g'|'b'|'t'|'u'|'x', i, c, h}` · `move {c, h}` · `up` · `patch {patch}`(고른 구간의 딸린 값). c = 요일 칸 번호, h = 시(소수) — 좌표를 칸 번호로 바꾸는 것은 그리기 층.
- 효과: `save {v: rows}` 하나(시각은 'HH:MM').
- `view(s)`: `hours` · `days[]`(t · c · ink) · `lines[]` · `bg[]` · `blocks[]`(c · top · h · sT · eT · sel · drag · xOn · tip) · `dragging` · `sel`. top · h 는 시 단위 — 한 시간 높이는 그리기 층이 곱한다.
- 순수 계산: `mergeRows`(합치기) · `overlaps`(겹침 짝).
- 원본: `tools/menus/parts/cal-lib.js` `wkVals`.
- 시험: `node --test v4/inputs/week-frame/logic.test.mjs`.
