  // 숫자 줄(대표 261211 "결제와 비용 위에도 대시보드 숫자"): 표 위 대시보드 숫자 카드 4장 — 이번 달 지출 · 정기 비용 · 그 밖의 지출 · 영수증 없음. 달 = 위 ‹ 달 › 로 고른 달($pm). 원천 cost = 이 화면의 줄(탭 = 지출 · 정기 비용)
  plColX(name) { return name === '금액' ? { posOnly: true, fmt: 'won' } : null; }   /* 금액 열: 음수 막음 · 원 단위(C-P55) */
  plDashD() {
    const K = (n) => (this.PS().cols.find((c) => c.name === n) || {}).key, amt = (r) => Number(String(r[K('금액')] || '').replace(/[^0-9-]/g, '')) || 0;
    const src = { cost: { t: '비용', unit: '건', rows: () => this.plData(), tbl: true, cols: [{ n: '달', k: 'opt', get: (r) => r[K('달')] }, { n: '금액', k: 'num', u: '원', get: amt }, { n: '구분', k: 'opt', get: (r) => r[K('구분')] }, { n: '영수증', k: 'opt', get: (r) => r[K('영수증')] }, { n: '상태', k: 'opt', get: (r) => r.status }], line: 'row' } };
    const W = (o) => Object.assign({ 달: '$pm' }, o || {}), sum = (o) => ({ src: 'cost', where: W(o), agg: 'sum', col: '금액' }), cnt = (o) => ({ src: 'cost', where: W(o), agg: 'count' });
    return { t: '현황', first: true, periods: [], grid: { cols: 4, gap: 16, cardH: 280, max: 8 }, months: 6, groups: [], unit: '원', src, fmt: {}, tok: { pm: () => this.pmVal() },
      kpi: [
        { t: '지출 합계', u: '원', now: sum(), sub: '{n}건', subZero: '지출 없음', vals: { n: cnt() } },
        { t: '정기 비용', u: '원', now: sum({ 상태: '정기 비용' }), sub: '{n}건 · 매달 나가는 고정비', subZero: '정기 비용 없음', vals: { n: cnt({ 상태: '정기 비용' }) } },
        { t: '그 밖의 지출', u: '원', now: sum({ 상태: '지출' }), sub: '{n}건', subZero: '그 밖의 지출 없음', vals: { n: cnt({ 상태: '지출' }) } }], cards: [
        { id: 'c-cost1', type: 'list', grp: 0, span: 4, t: '정기 비용 체크', sub: '{n}건', none: '이 달 정기 비용이 없습니다', src: 'cost', where: Object.assign({ 달: '$pm' }, { 상태: '정기 비용' }), line: { t: '{구분}', s: '{달}', b: '정기', dotN: '기본' }, cols: [{ h: '구분', col: '구분' }, { h: '달', col: '달' }, { h: '금액', col: '금액' }] }] }; }
  /* 현황 탭(대표 261214 탭 설계 09 1-1 · 원칙 E): kpi 셋 + 정기 비용 체크. 영수증 kpi · 구분 도넛은 서버 칸(영수증 · 구분)이 생길 때까지 숨김(대표 확정). 숫자 줄은 지출 · 정기 비용 탭 위에서 뺌 */
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(); s.period = { col: '달', unit: 'month', label: '비용 달' }; return (this._spX = this.dashOn(s, this.plDashD(), { t: '현황', rows: () => this.plData() })); }
