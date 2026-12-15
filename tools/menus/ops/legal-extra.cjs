// 운영 › 법정 서류 덧붙임(대표 261211 "법정 서류도 해"): 원본 4개 서류(출석부 · 수강생 대장 · 영수증 원부 · 금전출납부)를 탭으로, 기간 머리(‹ 월 ›)로 조회, 미리보기 표(읽기만)로 보여 줌. 인쇄 · 엑셀은 서버 연결 때(원본 get-legal-document-data).
//   줄은 서버가 학생 · 등록 · 출결 · 수강료 · 결제에서 계산해 주는 값 — 시제품은 예시 줄(이름은 다른 화면 예시와 같음).
module.exports = () => {
  const S = [['한소율', '중2 수학 A반'], ['박서준', '중2 수학 A반'], ['이도윤', '중3 영어 C반']], L = [];
  ['2026.12', '2026.11'].forEach((m, mi) => {
    S.forEach(([s, c], i) => L.push({ t: '출석부', n: s + ' ' + m, f: { '학생': s, '클래스': c, '기간': m, '출석': 7 - mi - (i === 1 ? 1 : 0), '지각': i === 1 ? 1 : 0, '결석': i === 2 ? 1 : 0 } }));
    S.forEach(([s, c], i) => L.push({ t: '수강생 대장', n: s + ' ' + m, f: { '학생': s, '클래스': c, '기간': m, '입원일': ['2026-03-02', '2026-03-09', '2026-09-01'][i], '퇴원일': '', '교습비': [280000, 280000, 300000][i] } }));
    S.forEach(([s, c], i) => L.push({ t: '영수증 원부', n: '영수 ' + m.replace('.', '') + '-' + (i + 1), f: { '학생': s, '기간': m, '결제일': m.replace('.', '-') + '-0' + (i + 2), '금액': [280000, 280000, 300000][i], '결제 방법': ['카드', '계좌 이체', '카드'][i] } }));
    [['수강료 수납', 860000, 0], ['강사 급여', 0, 520000], ['교재 구입', 0, 96000]].forEach(([a, inn, out], i) => L.push({ t: '금전출납부', n: m.replace('.', '-') + '-0' + (i + 3) + ' ' + a, f: { '기간': m, '결제일': m.replace('.', '-') + '-0' + (i + 3), '적요': a, '입금': inn, '출금': out } }));
  });
  const rows = L.map((x, i) => ({ k0: 'lg|' + i, name: x.n, status: x.t, school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0, f: x.f }));
  return `  // ── 법정 서류 덧붙임(tools/std/legal-extra.cjs) ──
  srcData0() { return ${JSON.stringify(rows)}; }
  plPerm() { const why = '법정 서류는 출결 · 등록 · 수강료 · 결제에서 계산해 보여 줍니다 — 고치지 않고 인쇄 · 엑셀로 내보냅니다'; return { make: { v: '불가', why }, edit: { v: '불가', why }, trash: { v: '불가', why }, trashKind: 'none' }; }
  // 서류 준비 현황 카드(대표 261211 확정 · 운영 기획서 1-6): 조회 기간(‹ 월 ›) 기준 서류 4종의 줄 수 — 비어 있으면 아직 준비 안 됨
  plDashD() { const K = (n) => (this.PS().cols.find((c) => c.name === n) || {}).key, src = { lg: { t: '서류', unit: '건', rows: () => this.plData(), tbl: true, cols: [{ n: '기간', k: 'opt', get: (r) => r[K('기간')] }, { n: '서류', k: 'opt', get: (r) => r.status }], line: 'row' } };
    const cnt = (t) => ({ src: 'lg', where: { 기간: '$pm', 서류: t }, agg: 'count' });
    return { t: '법정 서류', first: true, periods: [], grid: { cols: 4, gap: 16, cardH: 'auto', max: 8 }, months: 6, groups: [], unit: '건', src, fmt: {}, tok: { pm: () => this.pmVal() },
      kpi: ['출석부', '수강생 대장', '영수증 원부', '금전출납부'].map((t) => ({ t, u: '건', ink: '⟦값:초록-6⟧', now: cnt(t), sub: '이 기간 준비됨 · 누르면 미리 보기', subZero: '이 기간 줄 없음', go: t })), cards: [] }; }   /* 카드형 첫 탭(대표 261214 탭 설계 15 1-6 · 질문 묶음 E 예외 = 탭 이름 '법정 서류'): 서류 넷의 이 기간 준비 현황 — 카드를 누르면 그 서류 미리 보기 탭으로. 인쇄 창 · 원천 보조창은 다음 판 */
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(); s.period = { col: '기간', unit: 'month', units: { '출석부': 'month', '수강생 대장': 'month', '영수증 원부': 'month', '금전출납부': 'month' }, label: '조회 기간' }; return (this._spX = this.dashOn(s, this.plDashD(), { t: '법정 서류', rows: () => this.plData() })); }`;
};
