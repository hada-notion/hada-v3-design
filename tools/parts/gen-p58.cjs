// node gen-p58.cjs <out> [높이] — C-P58 보기 · 표 (2-2-25 · 대표 261214 "화면은 딱 보기까지만")
// 그림 = tools/parts/p58/p58-table-*.html(엔진이 그린 DOM · tools/parts/p58-capture.cjs로 뜸) — 공용 틀 p58-view-lib.cjs
const { sheet } = require("./p58-view-lib.cjs");
const def = {"key": "table", "no": "C-P58", "name": "보기 · 표", "head": "표 — 타이틀 줄 + 기간 머리 · 보조창 열림/닫힘 · 빈 상태 · 끝남 접힘", "sub": "보기 9종 중 1(표 · table-grid · 줄 → 보조창, 기간 = 선언). 엔진이 예시 데이터(항목 1 · 이름 A …)로 그린 DOM 그대로 — 손으로 다시 그리지 않음.", "where": "보기 방식 [표] — 엔진 표 구역(core 02-markup · 04-js) · tools/menus/parts/grid-lib.js. 표 보기가 있는 모든 화면.", "rule": "타이틀 줄(134) = 아이콘 + 제목 + 탭 줄 + 오른쪽 도구(‹ 기간 › · 검색 · 보기 설정 · 인쇄 · [+ 추가]). 기간 머리는 명세 period{col, unit}로 켜고 그 기간 줄만 보임.", "base": ["기간 머리 = 명세 <code>period: { col: '날짜', unit: 'month' }</code> — 탭 줄 오른쪽 ‹ 2026년 12월 › (탭 숫자도 그 달 기준).", "제목 · 열 이름 · 줄 글은 모두 예시 값(화면 제목 · 항목 · 이름 A …). 메뉴 이름은 안 들어감."], "emptyRule": "줄이 0개면 표 머리는 남고 한 줄 안내 + [+ 추가]. 탭 숫자 0. 안내 글은 명세 tabs[].empty { how, add, go }.", "keys": [["끝남 접힘 — 끝난 줄 n개를 한 줄로 접어 둠", 1, "period.done:'fold'", "04"]], "height": 4600};
const { out, css } = sheet(def);
require("fs").writeFileSync(process.argv[2], out.replace(/("\$preview":\{"width":1440,"height":)\d+/, "$1" + (+process.argv[3] || def.height)));
console.log("ok", css, "classes", Math.round(out.length / 1024) + "KB");
