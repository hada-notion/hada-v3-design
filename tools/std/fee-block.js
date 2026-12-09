  // ○수강료 — 표준 기간 페이지 첫 예시(261209 공통틀표, 대표 "수강료 작업을 하려면 년도 월로 들어가야"): 공용 표 + 기간 머리(period) + 수강료 명세. 데이터 = 예시 + 브라우저 저장(lx)
  //   한 줄 = 학생 × 클래스 × 달(서버 25판 fee_months 꼴). 달은 위 ‹ 2026년 12월 ›로 고르고, 탭 = 진행 단계(확정 전 · 확정 · 완납). 계산 줄 → 확정 규칙은 다음 단계(작업 순서 2)
  SPEC() { return this._spec || (this._spec = {
    noun: '수강료', unit: '건', tn: '학생',
    period: { col: '달', unit: 'month', label: '수강료 달' },
    aside: { label: '수강료 상세 서랍', head: (r) => ({ info: [r.cls, r.mon, r.st] }), blocks: (r, c) => ({ secs: this.asSecs([{ title: '기본 정보', rows: this.SPEC().cols.map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })) }], c, 1) }) },
    view: 0, noAll: true,
    tabs: [
      { label: '확정 전', status: '확정 전', color: '#6B6962', empty: { how: '이 달 수강료가 모두 확정됐습니다', go: [{ tab: '확정', label: '확정된 수강료 보기' }] } },
      { label: '확정', status: '확정', color: '#2F4FA8', empty: { how: '확정했지만 아직 안 낸 수강료가 없습니다', go: [{ tab: '완납', label: '완납 보기' }] } },
      { label: '완납', status: '완납', color: '#1E6B3A', empty: { how: '이 달에 낸 수강료가 아직 없습니다', go: [] } }],
    perm: {
      make: { v: '불가', why: '수강료는 수강에서 달마다 저절로 생깁니다 — 수강등록하면 그 달부터 줄이 생깁니다', go: { label: '수강관리에서 만들기 →', menu: ['학생', '수강관리'] } },
      edit: { v: '가능' },
      trash: { v: '불가', why: '수강료 줄은 지우지 않습니다 — 할인을 넣거나 확정 전으로 되돌립니다' }, trashKind: 'none' },
    manual: { label: '수강료 매뉴얼', at: [8, 1] },
    addTip: '수강료', mvText: '수강료', cardNote: '수강료 상태 색 표지',
    rows: () => this.feeData(),
    cover: (r) => this.feeC()[r.st] || ['#EFEEEB', '#4A4842'],
    hooks: {
      addRow: () => this.flash('수강료는 수강에서 저절로 생깁니다'), newRow: () => ({}),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => this.feeEdBuild(r), edCommit: () => this.feeEdCommit(),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.flash('수강료는 수강에서 저절로 생깁니다'), bkVals: () => {}, nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.cls, d.mon, d.st], boxes: [['info', '기본 정보']],
      detail: (d, on) => on.info ? [{ title: '기본 정보', rows: [['클래스', d.cls], ['달', d.mon], ['수강료', this.won(d.fee)], ['할인', this.won(d.dc)], ['청구액', this.won(d.fee - (Number(d.dc) || 0))], ['상태', d.st], ['납부일', d.paid]].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [] },
    rowMenu: () => [], rowAct: () => {},
    cols: [
      { name: '클래스', type: 'sel', get: (r) => r.cls },
      { name: '달', type: 'sel', get: (r) => r.mon },
      { name: '수강료', type: 'num', get: (r) => this.won(r.fee) },
      { name: '할인', type: 'num', get: (r) => (Number(r.dc) ? this.won(r.dc) : ''), key: 'dc', ph: '예: 20000' },
      { name: '청구액', type: 'num', get: (r) => this.won(r.fee - (Number(r.dc) || 0)) },
      { name: '상태', type: 'sel', badge: true, get: (r) => r.st, chip: (r) => this.feeC()[r.st] },
      { name: '납부일', type: 'date', get: (r) => r.paid, key: 'paid', ph: '예: 2026.12.05' }],
    xcols: []
  }); }
  feeC() { return { '확정 전': ['#EFEEEB', '#4A4842'], '확정': ['#E1EAFB', '#2349A3'], '완납': ['#DDF1E3', '#1E6B3A'] }; }
  won(n) { const v = Number(n) || 0; return v ? v.toLocaleString('ko-KR') + '원' : ''; }
  feeMon(o) { const d = new Date(), x = new Date(d.getFullYear(), d.getMonth() + o, 1); return x.getFullYear() + '.' + String(x.getMonth() + 1).padStart(2, '0'); }
  feeData0() {   /* 예시: 지난 두 달 + 이번 달. 지난달 이전 = 완납, 지난달 = 한 명 미납(확정), 이번 달 = 확정 전 */
    const S = [['홍지민', '중2 수학 A반', 320000], ['김서연', '중2 수학 A반', 320000], ['이도윤', '중1 영어 B반', 280000], ['박하은', '중1 영어 B반', 280000, 28000], ['최준우', '중3 영어 C반', 300000], ['정예린', '중3 영어 C반', 300000]], L = [];
    [-2, -1, 0].forEach((o) => { const mon = this.feeMon(o); S.forEach(([name, cls, fee, dc], i) => {
      const st = o === 0 ? '확정 전' : (o === -1 && i === 4 ? '확정' : '완납'), paid = st === '완납' ? mon + '.0' + (3 + (i % 5)) : '';
      L.push({ k0: mon + '|' + name + '|' + cls, name, cls, mon, fee, dc: dc || '', st, paid }); }); });
    return L;
  }
  feeData() {
    const X = this.state.lx || {}, ED = X.ed || {}, D = this.feeData0();
    return D.map((r) => { const o = ED[this.rowKey(r)], x = o ? Object.assign({}, r, o) : r; return Object.assign({}, x, { status: x.st }); });
  }
  feeEdBuild(r) { const ed = { key: this.rowKey(r), name: r.name || '', dc: r.dc || '', paid: r.paid || '' }; ed.orig = JSON.stringify(ed); return ed; }
  feeEdCommit() { const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), dc = String(e.dc || '').replace(/[^0-9]/g, '');
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: Object.assign({}, (LX.ed || {})[e.key] || {}, { dc, paid: e.paid }) });
    this.setState({ lx: LX, ed: null }); this.notice(String(e.name).trim() + ' 수강료를 저장했습니다', before); }
  // ●수강료
