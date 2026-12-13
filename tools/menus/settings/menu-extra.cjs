// 설정 › 메뉴 덧붙임(대표 261211 "메뉴 구성 보기 · 표시 설정"): 한 줄 = 사이드 메뉴 하나(tools/parts/p21-menu.json 순서 그대로). 탭 = 표시 중 · 숨김(줄을 탭으로 옮기면 그 메뉴를 숨김).
//   메뉴 이름 · 묶음 · 순서는 정해진 구성이라 읽기만, 표시 여부와 메모만 고침. 숨긴 메뉴는 서버 연결 때 사이드 메뉴에 반영(시제품은 보기만).
module.exports = (P0) => {
  const M = require('../../parts/p21-menu.json').menu, L = [];
  /* 순서 = 왼쪽 메뉴와 같은 규칙(틀 frSubOrder: 메뉴 정의의 ord가 있으면 그 값, 없으면 정의 순서 — 대표 261213 교차 검수 ⑥ '메뉴 순서 원본 하나로') */
  const ordOf = (its) => its.map((it, j) => ({ it, j })).sort((x, y) => ((x.it[2] && x.it[2].ord != null ? x.it[2].ord : x.j) - (y.it[2] && y.it[2].ord != null ? y.it[2].ord : y.j)) || x.j - y.j);
  M.forEach(([g, its0]) => ordOf(its0).map((x) => x.it).forEach(([nm, , o], j) => L.push({ k0: 'mn|' + g + '|' + nm, name: nm, status: o && o.hide ? '숨김' : '표시 중', school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0, f: { '메인 메뉴': g, '순서': j + 1, '메모': g === '시작하기' ? '다른 메뉴의 링크 모음 — 원본은 각 메뉴' : '' } })));
  return `  // ── 설정 › 메뉴 덧붙임(tools/std/menu-extra.cjs) ──
  srcData0() { return ${JSON.stringify(L)}; }
  plPerm() { const why = '메뉴 구성은 정해져 있습니다 — 표시 중 · 숨김만 바꿉니다'; return { make: { v: '불가', why }, trash: { v: '불가', why }, trashKind: 'none' }; }`;
};
