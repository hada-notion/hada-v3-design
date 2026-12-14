// node gen-p60.cjs <out> [높이] — C-P60 보기 · 체크 (2-2-25 · 대표 261214 "화면은 딱 보기까지만")
// 그림 = tools/parts/p58/p58-check-*.html(엔진이 그린 DOM · tools/parts/p58-capture.cjs로 뜸) — 공용 틀 p58-view-lib.cjs
const { sheet } = require("./p58-view-lib.cjs");
const def = {"key": "check", "no": "C-P60", "name": "보기 · 체크", "head": "체크 — 타이틀 줄 + 기간 머리 · 보조창 열림/닫힘 · 빈 상태 · 끝남 접힘", "sub": "보기 9종 중 5(체크 · check.states, 기간 = 오늘). 목록 보기에 오른쪽 끝 체크 단추가 붙은 모습을 엔진이 그린 그대로 — 예시 데이터.", "where": "보기 방식 [목록] + 명세 check { col, states } — 엔진 core 목록 구역 · grid-lib.js(체크 단추 · 위쪽 상태 집계 · 키 1 · 2 · 0).", "rule": "기간 머리가 '일' 단위 — <code>period: { col, unit:'day', units:{ 탭: 'day' } }</code>(units 칸을 같이 줘야 ‹ 2026년 12월 14일 › 머리가 됨). 줄마다 상태 단추(확인 · 보류) · 위에 상태별 집계 칩.", "base": ["위 칩 = 상태별 줄 수(확인 2 · 보류 1 · 미체크 3) · 오른쪽 위 키 안내(1 확인 · 2 보류 · 0 미체크).", "상태 이름 · 기호 · 색은 명세 check.states [{ v, sym, c }] — 예시 값."], "emptyRule": "그 날 줄이 0개면 가운데 빈 상태 카드. 집계 칩도 같이 비움.", "keys": [["끝남 접힘 — 끝난 줄 n개를 한 줄로 접어 둠", 1, "period.done:'fold'", "04"]], "height": 4600};
const { out, css } = sheet(def);
require("fs").writeFileSync(process.argv[2], out.replace(/("\$preview":\{"width":1440,"height":)\d+/, "$1" + (+process.argv[3] || def.height)));
console.log("ok", css, "classes", Math.round(out.length / 1024) + "KB");
