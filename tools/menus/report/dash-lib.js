  // ── 보고안내 대시보드 선언(공용 대시보드 틀, 대표 261211 "첫 화면 = 대시보드"): 함수 없이 원천(src) · 숫자(kpi) · 카드(cards) 선언만. 줄은 표 줄(data) 그대로 읽음
  //   rpDash(원천 이름 · 단위 · 표 열 읽기, 숫자 · 카드 선언) — 보고서 · 발송 이력이 같은 모양으로 씀
  rpDash(o) {
    const src = { rp: { t: o.t, unit: o.unit, tbl: true, rows: (data) => (o.rows ? o.rows(data) : (data || []).filter((r) => r && !r.draft)), cols: o.cols } };
    const cnt = (where) => Object.assign({ src: 'rp', agg: 'count' }, where ? { where } : {});
    return { periods: [], grid: { cols: 3, gap: 16, cardH: 280, max: 12 }, months: 6, groups: [], tabL: o.tab, unit: o.unit, src, fmt: {}, tok: {}, kpi: o.kpi(cnt), cards: o.cards };
  }
