# 보기 묶음 (메뉴 페이지 ↔ 보조창 ↔ 개별 페이지 한 벌)

- `viewSet(자리, 명세, { go, notice })` → `{ show(자리 값), asideToggle, menu, destroy }`. 메뉴 파일(`menus/*.js`)은 명세만 넘긴다. 학생 목록(서버)과 시험판(`demo.html`)은 같은 묶음, 명세만 다르다.
- 명세: `{ group, title, icon, tone, add, noun, tabs [{ label, icon }], load() → Promise{ ok, why, rows, cols }, text(줄, 열), value(줄, 열), save(줄, 열, 값), rowTitle(줄), rowSub(줄), item { tabs [{ label, icon, list?(줄) }] } }`
- 열 선언: `{ key, label, input 입력기 이름, kind · ro … 입력기에 넘길 값, w · pinned · lead · align 표 열 값 }`. 입력기는 `inputs.js` 의 이름표 한 곳에서 고른다 — 표 칸 · 보조창 줄 · 개별 페이지 줄이 같이 바뀐다.
- 조립: `page.js` 한 장이 메뉴 페이지도 개별 페이지도 된다(페이지 틀 `page/frame.js` + 탭 `tabs.js` + 도구 `tools.js` + 표 `table/` + 보조창 `page/aside.js` + 정보 줄 `info/`). 다른 것은 넘겨받는 값뿐.
- 이동: 칸 한 번 = 보조창 · 보조창 ⤢ = 개별 페이지 · X · Esc · 경로 앞 마디 = 메뉴 페이지 · Alt+] = 보조창 · PageUp · PageDown = 앞 · 뒤 항목. 묶음은 `go` 로 주소만 바꾸고 부르는 쪽이 `show` 를 부른다(뒤로 · 앞으로가 그대로 돎).
- 값은 한 곳: 표 · 보조창 · 개별 페이지가 `value` 로 읽고 `save` 로 고친다.
- 입력기 이름: `글`(kind 글 · 숫자 · 금액 · 전화 · 번호 · 이메일) · `고르기`(opts · multi · kind 이어진 값 종류 · add · find) · `날짜`(kind 날짜 · 날짜시각 · 기간 · 달 · 시각). 표 칸의 닫힌 모습은 이름표의 `cell` 이 그린다(고르기 = 칩 · 밑줄 글).
- 정렬 · 그룹화 · 숨기기: 설정 단추로 여는 보기 설정 줄의 정렬 · 그룹화 · 숨기기 단추가 판(`page/viewpop.js`)을 띄우고, 켜진 것은 같은 줄 초기화 · 저장과 도구 단추 사이 칩으로 보인다(× = 끔 · 그룹화 칩은 기준마다 하나 · 초기화 = 모두 끔). 열 머리 메뉴(표)와 같은 상태(표 작동 층의 보기 상태)를 쓴다. 줄 차례는 `page.js` 가 `arrange` 로 세운다 — 선택 칸(`input 고르기` · 값 하나 · 이어진 값 아님)은 옵션 순서, 묶을 수 있는 열도 선택 칸만. 화면 상태로만 둔다(저장 없음)
- 시험: `node v4/view/demo.browser.mjs`(표 37 + 묶음 14 + 고르기 판 · 날짜 판 3 + 정렬 · 그룹화 · 숨기기 8 · 캡처는 `SHOTS=<폴더>`)
