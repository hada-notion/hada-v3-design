  // 숫자 줄(대표 261211 "결제와 비용 위에도 대시보드 숫자"): 표 위 대시보드 숫자 카드 4장 — 결제 완료 · 환불 · 취소 · 순 입금. 달 = 위 ‹ 달 › 로 고른 달($pm). 원천 pay = 이 화면의 줄(종류 칸 = 결제 완료 · 환불 · 취소, 탭 아님)
  plStrip() {
    const K = (n) => (this.PS().cols.find((c) => c.name === n) || {}).key, amt = (r) => Number(String(r[K('금액')] || '').replace(/[^0-9-]/g, '')) || 0;
    const src = { pay: { t: '결제', unit: '건', rows: () => this.plData(), tbl: true, cols: [{ n: '달', k: 'opt', get: (r) => r[K('달')] }, { n: '금액', k: 'num', u: '원', get: amt }, { n: '종류', k: 'opt', get: (r) => r[K('종류')] }], line: 'row' } };
    const W = (st) => Object.assign({ 달: '$pm' }, st ? { 종류: st } : {}), sum = (st) => ({ src: 'pay', where: W(st), agg: 'sum', col: '금액' }), cnt = (st) => ({ src: 'pay', where: W(st), agg: 'count' });
    return { periods: [], grid: { cols: 4, gap: 16, cardH: 'auto', max: 8 }, months: 6, groups: [], tabL: '결제', unit: '원', src, fmt: {}, tok: { pm: () => this.pmVal() },
      kpi: [
        { t: '결제 완료', u: '원', ink: '#1E6B3A', now: sum('결제 완료'), sub: '{n}건', vals: { n: cnt('결제 완료') } },
        { t: '환불', u: '원', ink: '#9B2C20', now: sum('환불'), sub: '{n}건', subZero: '환불 없음', vals: { n: cnt('환불') } },
        { t: '취소', u: '건', now: cnt('취소'), sub: '금액 {a}원', subZero: '취소 없음', vals: { a: sum('취소') } },
        { t: '순 입금', u: '원', now: { op: 'add', a: sum('결제 완료'), b: sum('환불') }, sub: '결제 완료 − 환불' }], cards: [] }; }
