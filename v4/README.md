# v4 — 다시 조립하는 화면

같은 부품을 한 번만 만들어 조립한다. 지금 들어 있는 것: 입구(로그인 → 관 선택)와 공용 틀(상단바 · 사이드 메뉴 · 채팅창 · 하단바 · 빈 본문).

- 조립: `node v4/build.cjs` → `docs/v4/`(생성물 — 커밋하지 않음) · 맞는지 확인: `node v4/build.cjs --check`
- 규칙 검사: `node v4/check.cjs` (브라우저 없이 몇 초)
- 규칙: 부품 하나 = 파일 하나(사본 없음) · 부품은 자리를 모름(값은 부르는 쪽이 건넴) · 색 · 크기 · 선은 값 이름만(날 hex · px 금지) · 데이터 길은 서버 하나 · 바깥 묶음 도구 없음(순수 ES 모듈) · 예시 값만 · 임시 안내 없음(일이 없는 단추는 단추만)
- 값: `values/values.css · values.js · menu.js` 는 `build.cjs` 가 만든다. `values/extra.json` = 값 표에 아직 이름이 없는 값(이름 → 값 · 쓰는 곳). 값 표에 이름이 생기면 여기서 지운다.

| V4 파일 | 가져온 부품 원본 |
|---|---|
| `values/` | `tools/parts/values/values.json`(값) · `tools/parts/p21-menu.json`(메뉴 · 아이콘) |
| `server/server.js · role.js · branch.js` | `tools/server.js` · `tools/role.js` · `tools/branch.js` |
| `entry/gate.js · gate-parts.js` | `tools/build-app.cjs` 입구 글 · 입구 모양 · `tools/app/gate-parts.js` · `gate-branch.js` |
| `frame/layout · topbar · sidebar · bottombar · chat · academy · profile · popover` | 틀 원본 `project/Full.dc.html`(▼틀:위 · 본문 · 채팅 · css · 코드) |
| `frame/toast.js` | `tools/menus/parts/core/02-markup.txt` 알림 띠 · `tools/build-app.cjs` 띠 자리 |
| `route.js` · `app.js` | `tools/build-app.cjs` 주소 ↔ 메뉴 · 틀 원본 ▼틀:코드(접힘 규칙 · 메뉴 누름 · 단축키) |
| `icons/` · `assets/` | 틀 · 입구 원본의 아이콘 길 · `tools/app/gate-logo.svg · gate-google.svg` · 틀 원본의 학원 로고 |
| `core/dom.js` · `build.cjs` · `check.cjs` | 새로 만듦(그리기 도구 · 조립 · 규칙 검사) |
