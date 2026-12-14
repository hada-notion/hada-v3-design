// 설정 › DB 관리 덧붙임(대표 261213 직접 그린 곳 교체 3 — 설정 표를 공용 표로). 읽기 전용 화면.
//   탭 표 한눈에: 줄 = 표 하나 — 표 명세 원본(tools/db-specs.cjs)에서 읽음(261213 다른 눈 ① 손으로 옮긴 값 금지): 이름 칸 · 칸 수(이름 칸 포함) · 탭 · 보이는 메뉴(명세 m → 사이드 메뉴 정의 p21-menu.json).
//     설정 묶음(큰 메뉴 설정)의 명세는 표가 아니라 설정 목록이라 뺌.
//   탭 변경 기록: 줄 = 기록 하나(언제 · 누가 · 표 · 한 일 · 무엇) — 시제품은 비어 있음(서버 연결 때 채움).
//   옛 설정 화면의 '메뉴 편집' 탭(숨김 · 순서)은 설정 › 메뉴(menustd) 한 곳으로 모음.
module.exports = () => {
  const M = require('../../parts/p21-menu.json').menu, SET = M.findIndex(([g]) => g === '설정');
  const mn = (m) => { const g = M[m[0]], it = g && g[1][m[1]]; if (!it) throw new Error('dbm-extra: 메뉴에 없는 자리 ' + JSON.stringify(m)); return g[0] + ' › ' + it[0]; };
  const L = require('../../db-specs.cjs').filter((s) => s.m && s.m[0] !== SET).map((s) => ({ k0: 't|' + s.id, name: s.title, status: '표 한눈에', school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0, x: {},
    f: { '이름 칸': s.tn || '이름', '칸': (s.cols || []).length + 1 + '개', '탭': (s.tabs || []).join(' · '), '보이는 메뉴': mn(s.m) } }));
  return `  // ── 설정 › DB 관리 덧붙임(tools/menus/settings/dbm-extra.cjs) ──
  srcData0() { return ${JSON.stringify(L)}; }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(); s.readOnly = { why: 'DB 관리는 보기만 합니다 — 표 구성은 정해져 있습니다'}; return (this._spX = s); }   /* 늘 읽기 전용 화면 = readOnly 선언(C-P54) */
  plColX(name) {
    if (name === '한 일') return { chip: (r) => (r['_act'] === '삭제' ? this.optClr('빨강') : this.optClr('기본')) };
    return null; }
  plPost(r) { const K = {}; this.PS().cols.forEach((c) => { K[c.name] = c.key; }); return Object.assign({}, r, { _act: r[K['한 일']] }); }`;
};
