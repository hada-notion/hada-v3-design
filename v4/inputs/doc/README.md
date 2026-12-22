# 공용 편집기 (doc) — 피드 · 보조창 · 개별 페이지 본문에 쓰는 글 편집기
- 무엇: 웹 부품 `<hada-doc>`(`hada-doc.js`)가 블록 글(본문 · 제목 1 · 2 · 글머리 · 번호 · 체크 · 인용 · 알림 상자 · 구분선)을 그리고 고친다. DOM 없이 되는 계산(줄임 · 메뉴 거르기 · 단축키 → 명령 · 블록 자리 계산 · 채움 칸 칩 · 마크다운 ↔ 블록)은 `logic.mjs`. 모양은 값 이름(`v4/values/values.css`)만 · 아이콘은 `v4/icons/icon.js`(`doc…` 길).
- 받는 속성: `value`(블록 JSON — `el.value` 로도) · `placeholder` · 겉 `bare`(위 줄 없이 글만) · `grip`(좌우 여백 + 줄 왼쪽 손잡이) · `readonly` · 채움 칸 `fields`(칸 이름 목록 — 서버 변수 이름 그대로) · `preview`(미리 보기 값 한 벌 또는 여러 벌 — 서버가 준 것) · 알림 상자 `icons`(고를 아이콘 글자 목록 — 없으면 색만).
- 자리별 겉(속성으로만 고름): 피드 = `bare` · 보조창 = `bare grip` · 개별 페이지 = `grip`(위 줄에 미리 보기 · 저장 표시) · 모바일 = `bare` · 보낸 글 = `bare readonly`. 폭 · 글자 크기 · 제목 · 속성 칩 · 단추는 자리가 그린다.
- 내는 사건: `doc-change`(멈춘 뒤 0.6초, `e.detail.value` = 블록) · `doc-submit`(Ctrl+Enter). 저장 · 게시 · 채움 칸 값 넣기 · 칸 목록 · 미리 보기 값은 자리(서버) 몫 — 부품은 칩 `{이름}`만 그리고 값을 채워 저장하지 않는다.
- 부를 수 있는 것: `el.flush()`(기다리는 바뀜을 지금 알림) · `el.clear()` · `el.focusEnd()` · `logic.mjs` 의 `toMd(블록)` · `fromMd(글, 칸 이름들)` · `chips(블록)`(글 안의 칸 이름).
- 키: `/` 블록 메뉴 · `{` 채움 칸 · Ctrl+B · I · U · Ctrl+Shift+S · Ctrl+K(주소 칸) · Ctrl+Shift+0~8 블록 종류 · Esc 블록 고름(↑↓ · Shift+↑↓ · Enter · Del · Ctrl+C · X · A) · Ctrl+Shift+↑↓ 옮기기 · Ctrl+D 복제 · Ctrl+Enter · Ctrl+/ 안내 창 · 줄임 `# ` `## ` `- ` `1. ` `[] ` `> ` `---` · 마크다운 붙여넣기 = 블록으로.
- 부품 원본 = `tools/editor/hada-doc.js`. 바꾼 것: ES 모듈 · 날 색 · 치수 → 값 이름 · 아이콘 → 아이콘 부품 · 전역 `HadaDocMd` → `logic.mjs` · `sample` → `preview` · `fill()` 뺌(서버 몫) · 알림 상자 아이콘 목록은 자리가 건넴 · 링크 = 주소 칸(창 대신) · Ctrl+/ 안내 창 · 마크다운 붙여넣기 · `{이름}` 다시 읽기 · Enter 뒤 줄 종류를 입력 사건에서 맞춤 · 빈 줄 커서를 줄 앞에(한글 조합 낱자 남던 것).
- 시험: `node --test v4/inputs/doc/logic.test.mjs` · `node v4/inputs/doc/doc.browser.mjs`(`demo.html` 을 v4 폴더 뿌리로 열어 눌러 봄).
- 도면: 서버 저장소 `docs/기준/화면/편집기-261219.md` · `docs/기준/화면/단축키.md` 5장 · `docs/결정/화면/채움-칸은-서버가.md`.
