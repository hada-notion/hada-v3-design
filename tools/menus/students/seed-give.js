// @order 92
// 학생 › 진도 탭 예시(6-4) — 커리큘럼 밖 교재를 학생에게 직접 준 진도교재 줄. 라이브러리 › 진도 저장(90 seed-prog.js가 만든 것)에 덧붙임 — 줄 꼴은 진도 화면과 같음(클래스 × 교재 + 개별 학생).
//   학생(40) · 교재(50) · 클래스(60) 이름을 고르고 새 이름은 짓지 않음. 커리큘럼 지도(95)에서 그 클래스가 고른 칸에 없는 교재라 학생 진도 탭에 '커리큘럼 밖'으로 보임.
// [학생, 수강 클래스, 교재, 단계, 저장 진도율, 저장 단원]
var gv = [
  ['홍지민', '중2 수학 A반', '유형서 중등 수학 1-1', '다음', 0, ''],
  ['최준우', '중3 영어 C반', '영어 듣기 모의고사', '진행 중', 0.3, '3회'],
  ['김서연', '중2 수학 A반', '개념서 중등 수학 1-2', '완료', 1, '8단원']
];
var raw = {}; try { raw = JSON.parse(LS.getItem('hada-v3-screen-prog') || '{}') || {}; } catch (e) { raw = {}; }
raw.v = raw.v || 2; raw.s = raw.s || {}; raw.s.lx = raw.s.lx || {};
raw.s.lx.add = (raw.s.lx.add || []).concat(gv.map(function (g, i) { return { nid: 'demo-pg-g' + (i + 1), name: NM('클래스', g[1]), book: NM('교재', g[2]), stu: NM('학생', g[0]), status: g[3], how: '단원 순서', rate: g[4], unit: g[5] }; }));
LS.setItem('hada-v3-screen-prog', JSON.stringify(raw));
