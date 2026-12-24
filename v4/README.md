# v4 — 다시 조립하는 화면

같은 부품을 한 번만 만들어 조립한다. 지금 들어 있는 것: 입구(로그인 → 관 선택)와 공용 틀(상단바 · 사이드 메뉴 · 채팅창 · 하단바 · 빈 본문).

- 조립: `node v4/build.cjs` → `docs/v4/`(생성물 — 커밋하지 않음) · 맞는지 확인: `node v4/build.cjs --check`
- 묶기: `build.cjs` 가 배포본의 `app.js` · `report/main.js` 만 한 파일로 묶는다(esbuild — 처음 한 번 저장소 폴더에서 `npm ci`). 묶은 것으로 같은 시험 = `WEB=docs/v4 node v4/app.browser.mjs`. 오류 자리는 옆의 `.map` 이 원본 파일 · 줄을 가리킴
- 규칙 검사: `node v4/check.cjs` (브라우저 없이 몇 초)
- 규칙: 부품 하나 = 파일 하나(사본 없음) · 부품은 자리를 모름(값은 부르는 쪽이 건넴) · 색 · 크기 · 선은 값 이름만(날 hex · px 금지) · 데이터 길은 서버 하나 · 원본은 도구 없이 그대로 도는 순수 ES 모듈(묶는 것은 배포본만) · 예시 값만 · 임시 안내 없음(일이 없는 단추는 단추만)
- 값: `values/values.css · values.js` 는 `build.cjs` 가 만든다. `values/extra.json` = 값 표에 아직 이름이 없는 값(이름 → 값 · 쓰는 곳). 값 표에 이름이 생기면 여기서 지운다.

| V4 파일 | 가져온 부품 원본 |
|---|---|
| `values/` | `tools/parts/values/values.json`(값) |
| `report/` 학부모 보고서(로그인 없음 · `index.html?t=` · 시험판 `demo.html`) | `docs/report`(수강료 · 영수증은 그쪽에 그대로) |
| `server/server.js · role.js · branch.js` | `tools/server.js` · `tools/role.js` · `tools/branch.js` |
| `server/view-prefs.mjs` | 새로 만듦(보기 설정 저장 자리 — 서버 저장소 `docs/화면-창구-연결.md` 판 128) |
| `server/rows.mjs` | `tools/srv-rows.js`(칸 → 글 · 문구) · `tools/srv-stu.js` — 보내기는 새로 만듦(서버 저장소 `docs/화면-창구-연결.md` edits · create · trash · restore) |
| `server/hada-preview.js` | 서버 저장소 `test/screen/hada-preview.js`(생성 파일 — 손으로 고치지 않고 새 판을 그대로 가져옴) |
| `server/row-tone.mjs` | 새로 만듦 — 줄 아이콘 색 규칙 읽기(서버 저장소 `docs/화면-창구-연결.md` 판 130) |
| `entry/gate.js · gate-parts.js` | `tools/build-app.cjs` 입구 글 · 입구 모양 · `tools/app/gate-parts.js` · `gate-branch.js` |
| `frame/layout · topbar · sidebar · bottombar · chat · academy · profile · popover` | 틀 원본 `project/Full.dc.html`(▼틀:위 · 본문 · 채팅 · css · 코드) |
| `frame/toast.js` | `tools/menus/parts/core/02-markup.txt` 알림 띠 · `tools/build-app.cjs` 띠 자리 |
| `route.js` · `app.js` | `tools/build-app.cjs` 주소 ↔ 메뉴 · 틀 원본 ▼틀:코드(접힘 규칙 · 메뉴 누름 · 단축키) |
| `icons/` · `assets/` | 틀 · 입구 원본의 아이콘 길 · `tools/app/gate-logo.svg · gate-google.svg` · 틀 원본의 학원 로고 |
| `page/frame.js · tabs.js · tools.js · aside.js` | `tools/menus/parts/title-row.html`(화면 머리 · 이동경로 · 탭 · 도구 단추) · `tools/parts/tpl/tool-sbrow.html`(보기 설정 줄) · `tools/menus/parts/core/02-markup.txt`(켜진 것 칩) · `tools/parts/tpl/aside-head.html` · `tools/menus/parts/aside-lib.js`(보조창) |
| `page/viewpop.js` | `tools/parts/tpl/tool-sort.html · tool-group.html · tool-eye.html`(정렬 · 그룹화 · 숨기기 판) · `tools/menus/parts/core/06-js.txt`(판 값) |
| `table/logic.mjs · draw.js` 의 정렬 · 묶음 · 열 숨기기 | `tools/menus/parts/core/05-js.txt`(hmItems · onChips · cmpA) · `tools/menus/parts/grid-lib.js`(줄 세우기) · `tools/parts/tpl/table-grid.html`(열 머리 메뉴) |
| `table/filter.mjs · view/filter-pop.js` | `tools/menus/parts/core/06-js.txt`(조건 맞추기) · `05-js.txt`(칩 글) — 필터 판의 조건 줄 |
| `inputs/find/draw.js` | 새로 만듦(찾기 글칸 — Esc 한 번 = 지움 · 한 번 더 = 닫힘) |
| `cal/source.mjs · logic.mjs · draw.js` · `view/cal.js` | 새로 만듦(캘린더 하나로 메뉴 여덟: 서버 줄 → 일정 · 날짜 셈 · 월간 · 주간 그리기 · 표와의 전환 · 공통 보조창) |
| `info/logic.mjs · rows.js` | `tools/parts/tpl/info-rows.html` · `tools/menus/parts/info-lib.js`(정보 줄) |
| `view/set.js · page.js · inputs.js` | 새로 만듦(보기 묶음 = 페이지 틀 · 탭 · 도구 · 표 · 보조창 · 정보 줄의 조립 규칙). 값 묶음 바꾸기 = `tools/menus/parts/grid-lib.js` 와 같은 일 · 빈 자리 문구 = `core/06-js.txt` slotSay · `tools/srv-rows.js` srvEmpty |
| `server/menu-spec.mjs` · `menus/fields.mjs · server-list.js · index.js` | 새로 만듦 — 메뉴 구성(메뉴 · 탭 · 묶음 · 항목)을 서버에서 받아 목록 화면을 세움(서버 저장소 `docs/화면-창구-연결.md` 판 145 · `docs/결정/화면/메뉴-구성은-서버-메뉴-DB.md`). `menus/menu-spec.sample.json` = 시험에 쓰는 서버 답(배포 안 함) |
| `menus/student-list.js` | `tools/srv-stu.js` · `tools/srv-rows.js` — 학생 목록만 가진 부품과 계산(작은 창 · 맞추기 · 추정 생년월일) |
| `core/iconbtn.js` | 틀 원본 ▼틀:css(.tbn 아이콘 단추 — 상단바 · 채팅창 · 페이지 도구 단추 공용) |
| `paste/` · `server/students.mjs` · `view/cell-fx.js` · `view/unsaved.mjs` | `tools/menus/students/stu-block.js`(칸 짝 짓기 · 앞 0) · `tools/menus/parts/grid-lib.js`(복사 · 붙여넣기 · 채우기) — 받는 칸 · 날짜 읽기 · 보내기 · 끊김 가르기는 새로 만듦 |
| `core/move.js` | 새로 만듦(밀려 나오고 들어가는 움직임 — 보조창 · 서브 메뉴 · 채팅 공용, 대표 261223) |
| `core/ask.js` | `tools/parts/tpl/confirm-box.html`(확인 창) |
| `inputs/pick-board/draw.js` | `tools/parts/tpl/pick-rows.html`(고르기 줄) · `tools/menus/parts/pick-lib.js` · `opt-lib.js`(칩) · `core/04-js.txt` OPTPAL0(고정 10색) · `title-row.html` 칸 목록 상자 |
| `inputs/date-board/draw.js` · `core/pop.js` | 새로 만듦(날짜 판을 입력기 꼴로 잇기 · 띄우는 판의 보이는 테두리 재기) |
| `view/cell.js` | 새로 만듦(표 칸 조립) |
| `icons/rowicon.js` | `tools/parts/tpl/table-grid.html`(이름 칸 앞 아이콘 상자) · `tools/parts/values/values.json` 표지-줄 · `tools/menus/parts/core/04-js.txt`(iconOf · iconColor) |
| `icons/avatar.js` | `tools/menus/parts/chartfeed-lib.js`(사람 동그라미 색 셈) |
| `server/thread.mjs` · `talk/draw.js` | `tools/menus/parts/chartfeed-lib.js`(글 밑 댓글) — 주고받기는 새로 만듦(서버 저장소 `docs/화면-창구-연결.md` thread) |
| `core/dom.js` · `build.cjs` · `check.cjs` | 새로 만듦(그리기 도구 · 조립 · 규칙 검사) |
