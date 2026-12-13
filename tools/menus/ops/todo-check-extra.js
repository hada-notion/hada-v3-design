  // ── 할 일(체크 판 tdck) 덧붙임 — 일반 표 위에 얹는 것만: 분류로 묶음 · 마감 없는 묶음 · 보조창 '같은 분류' 탭(체크 · 목록). 나머지(체크 · 일괄 · 메모 · 마감일 · 보관 탭)는 명세 todo-check 값 ──
  plZT() { return [{ tab: '같은 분류', em: (r) => this.tcEm(r) }]; }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(); s.group = ['분류']; s.noAll = true;
    s.tabs = s.tabs.map((t, i) => Object.assign({}, t, { empty: i ? { how: '끝낸 지 일주일 지난 할 일이 여기로 옵니다', go: [{ tab: '할 일', label: '할 일 보러 가기' }] } : { how: '할 일이 없습니다', go: [] } }));
    return (this._spX = s); }
  tcSet(x, v) { const K = this.rowKey(x), LX = JSON.parse(JSON.stringify(this.state.lx || {})), P = this.PS(), c = P.cols.find((q) => q.name === '상태').key; LX.ed = Object.assign({}, LX.ed || {}); LX.ed[K] = Object.assign({}, LX.ed[K] || {}, { [c]: v }); this.setState({ lx: LX }); }
  tcEm(r) { const P = this.PS(), K = (n) => P.cols.find((c) => c.name === n).key, pk = this.rowKey(r), L = this.plData().filter((x) => x[K('분류')] === r[K('분류')] && x.status === '할 일'), G = this.optClr('초록') || ['#DDF1E3', '#1E6B3A'], dn = (x) => x[K('상태')] === '완료';
    return { id: 'tdcat', pk, t: r[K('분류')] || '분류 없음', unit: '개', kinds: ['check', 'list'], rows: () => L, key: (x) => this.rowKey(x), none: '이 분류 할 일이 없습니다',
      line: (x) => ({ t: x.name, s: [x[K('담당')], x[K('마감일')] ? '마감 ' + x[K('마감일')] : '마감 없음', x[K('메모')]].filter(Boolean).join(' · '), b: dn(x) ? '완료' : '', bBg: G[0], bInk: G[1], dot: dn(x) ? '#1E6B3A' : '#CFCCC5' }),
      check: { t: '상태', opts: [['완료', '#1E6B3A']], get: (x) => x[K('상태')], set: (x, v) => this.tcSet(x, v) },
      detail: (x) => [['할 일', x.name], ['분류', x[K('분류')]], ['맡은 사람', x[K('담당')]], ['마감', x[K('마감일')] || '마감 없음'], ['메모', x[K('메모')]]], perm: { add: false, edit: true } }; }
