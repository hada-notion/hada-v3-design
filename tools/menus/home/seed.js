// @order 125
// 홈 › 관 현황(관 전체 화면) 예시 — 관 이름 · 상태 · 약칭만. 숫자 6개는 저장하지 않고 공용 판정 함수로 셈(menus/home/branch-extra.js BR_FN, 대표 작업 261213 "고정 숫자 지움"). 관 이름 · 약칭은 설정 › 학원정보 예시와 같음.
scr('brhomestd', { add: [
  ['하다학원 본관', '운영 중', '본관'],
  ['하다학원 2관', '운영 중', '2관'],
  ['하다학원 3관', '휴관', '3관']
].map(function (a, i) { var o = { nid: 'demo-bh-' + (i + 1), name: a[0], status: a[1] }; for (var j = 2; j < a.length; j++) o['c' + (j - 2)] = a[j]; return o; }) });
