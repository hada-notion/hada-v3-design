// @order 150
// 직원 › 근무일정 예시 — 근무시각 원본(저장 hada-v3-shift). 직원(30)의 요일 · 출근 · 퇴근과 같은 값. [직원, 요일들, 출근, 퇴근]
var SH = [
  ['강하다', '월화수목금', '13:00', '22:00'],
  ['양가윤', '월화수목금', '10:00', '21:00'],
  ['박도현', '화수목금토', '13:00', '21:00'],
  ['김미소', '월화수목금', '12:00', '21:00']
];
var shL = [], shi = 0;
SH.forEach(function (a) { a[1].split('').forEach(function (d) { shi++; shL.push({ k: 'demo-shift-' + shi, who: NM('직원', a[0]), day: d, s: a[2], e: a[3], from: D(-90), to: '' }); }); });
// 한 요일에 구간 여러 줄(서버 판 68) 예시: 김미소 토요일 오전 · 오후 따로
[['10:00', '13:00'], ['14:00', '18:00']].forEach(function (g) { shi++; shL.push({ k: 'demo-shift-' + shi, who: NM('직원', '김미소'), day: '토', s: g[0], e: g[1], from: D(-90), to: '' }); });
LS.setItem('hada-v3-shift', JSON.stringify({ v: 1, L: shL }));
scr('shiftstd', {});   // 이전 시드가 남긴 줄(add)을 비움 — 줄 원본은 저장 hada-v3-shift
