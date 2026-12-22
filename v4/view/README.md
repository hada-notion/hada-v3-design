# 보기 묶음 (메뉴 페이지 ↔ 보조창 ↔ 개별 페이지 한 벌)

- `viewSet(자리, 명세, { go, notice, prefs })` → `{ show(자리 값), asideToggle, menu, destroy }`. 메뉴 파일(`menus/*.js`)은 명세만 넘긴다. 학생 목록(서버)과 시험판(`demo.html`)은 같은 묶음, 명세만 다르다.
- 명세: `{ group, title, icon, tone, add, noun, tabs [{ label, icon }], load() → Promise{ ok, why, rows, cols }, text(줄, 열), value(줄, 열), save(줄, 열, 값), rowTitle(줄), rowSub(줄), item { tabs [{ label, icon, list?(줄) }] } }`
- 열 선언: `{ key, label, input 입력기 이름, kind · ro … 입력기에 넘길 값, w · pinned · lead · align 표 열 값 }`. 입력기는 `inputs.js` 의 이름표 한 곳에서 고른다 — 표 칸 · 보조창 줄 · 개별 페이지 줄이 같이 바뀐다.
- 조립: `page.js` 한 장이 메뉴 페이지도 개별 페이지도 된다(페이지 틀 `page/frame.js` + 탭 `tabs.js` + 도구 `tools.js` + 표 `table/` + 보조창 `page/aside.js` + 정보 줄 `info/`). 다른 것은 넘겨받는 값뿐.
- 이동: 칸 한 번 = 보조창 · 보조창 ⤢ = 개별 페이지 · X · Esc · 경로 앞 마디 = 메뉴 페이지 · Alt+] = 보조창 · PageUp · PageDown = 앞 · 뒤 항목. 묶음은 `go` 로 주소만 바꾸고 부르는 쪽이 `show` 를 부른다(뒤로 · 앞으로가 그대로 돎).
- 값은 한 곳: 표 · 보조창 · 개별 페이지가 `value` 로 읽고 `save` 로 고친다.
- 입력기 이름: `글`(kind 글 · 숫자 · 금액 · 단위 · 전화 · 번호 · 이메일) · `체크`(예/아니오 또는 opts 2~4개) · `고르기`(opts · multi · kind 이어진 값 종류 · add · find) · `날짜`(kind 날짜 · 날짜시각 · 기간 · 달 · 시각). 표 칸의 닫힌 모습은 이름표의 `cell` 이 그린다 = 그 입력기가 보이는 꼴(글 = 쉼표 · 원 · 단위 글 · 오른쪽 정렬 / 고르기 = 칩 · 밑줄 글 / 체크 = 체크 상자 · 칩). 표가 따로 꾸미지 않는다 — 조립은 `cell.js`
- 줄 아이콘: 명세 `rowIcon(줄) → { icon, tone [바탕, 글자] }` 를 이름 열 앞에(`icons/rowicon.js`). 모양 · 색은 명세가 건넨다(학생 = 상태 색)
- 칸 테두리(`core/ring.js` — 표 칸 · 정보 줄 같은 규칙, 서버 저장소 `docs/기준/화면/상태.md` 2 · 3장): 저장됨 = 초록이 `시간-저장됨` 동안(켜는 곳은 `saved.js` 의 `saved()` 하나 — 지금은 화면 값이 바뀔 때, 서버 저장이 붙으면 서버 ok 로 옮김) · 추정 값 = 명세 `est(줄, 열) → 글` 이 있으면 흐린 글 '…(추정)' + 주황 점선 · 여기 있음 = 다른 곳에서 보던 줄로 오면 파랑 + 연한 바탕 깜빡임 · 입력 중 파랑 · 오류 빨강 · 이어진 값 판 열림 진한 회색은 입력기가 그림
- 정렬 · 그룹화 · 숨기기: 설정 단추로 여는 보기 설정 줄의 정렬 · 그룹화 · 숨기기 단추가 판(`page/viewpop.js`)을 띄우고, 켜진 것은 같은 줄 초기화 · 저장과 도구 단추 사이 칩으로 보인다(× = 끔 · 그룹화 칩은 기준마다 하나 · 초기화 = 모두 끔). 열 머리 메뉴(표)와 같은 상태(표 작동 층의 보기 상태)를 쓴다. 줄 차례는 `page.js` 가 `arrange` 로 세운다 — 선택 칸(`input 고르기` · 값 하나 · 이어진 값 아님)은 옵션 순서, 묶을 수 있는 열도 선택 칸만.
- 보기 설정 [저장] · [초기화]: 정렬 · 그룹화 · 숨김 · 열 차례 · 고정 · 너비 한 덩이(값 꼴 = 표 작동 층 `viewValue`)를 화면 자리(`큰 메뉴/메뉴/탭`)에 저장 · 지움. 부품은 건네받은 `prefs { get, set, clear }` 만 안다 — 앱은 `server/view-prefs.mjs`(창구 `viewPrefs` · `setViewPref` · `clearViewPref`), 시험판은 같은 것에 가짜 답을 건넨다. 됐다고 답한 뒤에만 알림 띠 · 초기화 꼴, 못 하면 보기 상태 그대로. 못 읽으면 기본 꼴
- 시험: `node v4/view/demo.browser.mjs`(표 37 + 묶음 14 + 고르기 판 · 날짜 판 3 + 정렬 · 그룹화 · 숨기기 8 + 보기 설정 저장 6 · 캡처는 `SHOTS=<폴더>`) · `node v4/view/look.browser.mjs`(표 칸의 보이는 꼴 · 체크 칸 · 줄 아이콘 · 칸 테두리 6)
