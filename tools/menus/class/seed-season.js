// @order 55
// 클래스 › 시즌 예시 — 학기 · 방학 특강처럼 시간표를 묶는 운영 기간 라벨(상태는 날짜로 계산: 준비 중 · 운영 중 · 종료). 3개: 이번 학기(운영 중) · 여름 특강(종료) · 겨울 특강(준비 중).
// 시간표 줄이 이 id를 고름(클래스 seed.js의 SEA). 저장 hada-v3-season = [{id,name,s,e,color}] 도 같이 씀(시즌 화면을 열기 전에도 시간표가 이름을 읽게).
// [이름, 시작(오늘부터 n일), 끝(n일), 색]
var SE = [
  ['이번 학기', -150, 60, '파랑'],   /* 시작 5개월 전 — 이번 학기 클래스(개강일이 이 안) */
  ['여름 특강', -200, -160, '주황'],
  ['겨울 특강', 7, 90, '초록']   /* 겨울방학 특강 개강일(2주 뒤 월요일)이 이 안 */
];
scr('seasonstd', { add: SE.map(function (a, i) { return { nid: 'demo-season-' + (i + 1), name: a[0], c0: D(a[1]), c1: D(a[2]), c3: a[3] }; }) });
LS.setItem('hada-v3-season', JSON.stringify(SE.map(function (a, i) { return { id: 'demo-season-' + (i + 1), name: a[0], s: D(a[1]).replace(/-/g, '.'), e: D(a[2]).replace(/-/g, '.'), color: a[3] }; })));
