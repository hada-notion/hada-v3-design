  // 숫자 줄(대표 261211 "결제와 비용 위에도 대시보드 숫자"): 표 위 대시보드 숫자 카드 4장 — 이번 달 지출 · 정기 비용 · 그 밖의 지출 · 영수증 없음. 달 = 위 ‹ 달 › 로 고른 달($pm). 원천 cost = 이 화면의 줄(탭 = 지출 · 정기 비용)
  plColX(name) { return name === '금액' ? { posOnly: true, fmt: 'won' } : null; }   /* 금액 열: 음수 막음 · 원 단위(C-P55) */
  plStrip() {
    const K = (n) => (this.PS().cols.find((c) => c.name === n) || {}).key, amt = (r) => Number(String(r[K('금액')] || '').replace(/[^0-9-]/g, '')) || 0;
    const src = { cost: { t: '비용', unit: '건', rows: () => this.plData(), tbl: true, cols: [{ n: '달', k: 'opt', get: (r) => r[K('달')] }, { n: '금액', k: 'num', u: '원', get: amt }, { n: '구분', k: 'opt', get: (r) => r[K('구분')] }, { n: '영수증', k: 'opt', get: (r) => r[K('영수증')] }, { n: '상태', k: 'opt', get: (r) => r.status }], line: 'row' } };
    const W = (o) => Object.assign({ 달: '$pm' }, o || {}), sum = (o) => ({ src: 'cost', where: W(o), agg: 'sum', col: '금액' }), cnt = (o) => ({ src: 'cost', where: W(o), agg: 'count' });
    return { periods: [], grid: { cols: 4, gap: 16, cardH: 'auto', max: 8 }, months: 6, groups: [], tabL: '비용', unit: '원', src, fmt: {}, tok: { pm: () => this.pmVal() },
      kpi: [
        { t: '지출 합계', u: '원', now: sum(), sub: '{n}건', subZero: '지출 없음', vals: { n: cnt() } },
        { t: '정기 비용', u: '원', now: sum({ 상태: '정기 비용' }), sub: '{n}건 · 매달 나가는 고정비', subZero: '정기 비용 없음', vals: { n: cnt({ 상태: '정기 비용' }) } },
        { t: '그 밖의 지출', u: '원', now: sum({ 상태: '지출' }), sub: '{n}건', subZero: '그 밖의 지출 없음', vals: { n: cnt({ 상태: '지출' }) } },
        { t: '영수증 없음', u: '건', ink: '⟦값:주황-7⟧', now: cnt({ 영수증: '없음' }), sub: '챙길 영수증', subZero: '모두 받음' }], cards: [] }; }
