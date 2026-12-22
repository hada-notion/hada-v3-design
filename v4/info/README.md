# 정보 줄 묶음 ("이름 | 값")

- 줄마다 입력기 하나를 값 자리에 놓는다. 어떤 입력기인지 모른다 — `input(값 자리, 넘길 값, 효과 받는 함수)` 로 받은 것에 이벤트만 넣고 효과만 받는다.
- 작동 층 `logic.mjs`: `init({ rows, cur })` · `on(s, ev)` — `mark{row}`(밖에서 고름) · `in{row}`(입력기가 고름 · 입력 상태) · `fx{row, f}`(입력기 효과) · `key{row, key}`(고른 채 ↑↓) · `rows{rows}`
- 효과: `save{row, v}` · `focus{row, soft?}` · `unmark{row}` · `show{row}`(보이게 굴림) · `eat`. 그릴 값 `view(s)`: 줄마다 `cur` · `why`(못 고치는 이유 한 줄), 색은 값 이름
- 그리기 층 `rows.js`: `infoRows(box, { title, nar, rows [{ key, label, …입력기에 넘길 값 }], value(key), input, save(key, v) })` → `{ mark, refresh, editing, destroy }`
- 값 칸 테두리는 입력 중 파랑 · 오류 빨강 둘뿐, 모든 입력기가 1px · 4px 모서리 · 번짐 없음(입력기가 그림 — 대표 261223) · `est(줄)` 추정 값 = 흐린 글 '…(추정)'(고르면 제 값)
- 줄 단추(대표 261223): `acts { 줄 열쇠: { icon, tip } }` · `act(줄 열쇠)`. 차례 = 값 → × → 단추, 단추는 줄마다 하나. 흐리게 늘 보이고 값이 비면 못 누름. 하나라도 있으면 그 묶음의 모든 줄이 자리를 비움. 고른 줄에서 Tab = 단추로 · 입력 중에 누르면 저장된 뒤에 눌림. 시험 = `node v4/view/student.browser.mjs`
- ↗ 열기(대표 261223): 전화 · 이메일 · URL 줄에 `acts` 가 없으면 그 자리에 ↗(`open.mjs`) — 전화 = 손끝 기기는 걸기 · PC는 복사, 이메일 = 메일 쓰기, URL = 새 탭. 열 것이 있을 때만 보이고 못 고치는 줄에서도 됨
- 규칙: Enter = 저장하고 그 줄에 머묾 · Tab = 저장하고 다음 줄 · Esc 한 번 = 버리고 고른 채, 한 번 더 = 고름 풀기 · 틀린 꼴은 입력기가 붙잡음 · 못 고치는 줄 = 이유 한 줄
- 규칙 출처: 서버 저장소 `docs/기준/화면/단축키.md` 1장 · `결정표-입력창-표기-261219.md` B1 · B8 · B9 · B10 · B14. 모양 원본 `tools/parts/tpl/info-rows.html`
- 시험: `node --test "v4/info/**/*.test.mjs"`
