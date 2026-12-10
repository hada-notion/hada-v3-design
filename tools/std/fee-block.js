  // ○수강료 — 표준 기간 페이지 첫 예시(261209 공통틀표, 대표 "수강료 작업을 하려면 년도 월로 들어가야"): 공용 표 + 기간 머리(period) + 수강료 명세. 데이터 = 예시 + 브라우저 저장(lx)
  //   한 줄 = 학생 × 클래스 × 달(서버 25판 fee_months 꼴). 달은 위 ‹ 2026년 12월 ›로 고르고, 탭 = 진행 단계(확정 전 · 확정 · 완납). 계산 줄 → 확정 규칙은 다음 단계(작업 순서 2)
  SPEC() { return this._spec || (this._spec = {
    noun: '수강료', unit: '건', tn: '학생',
    period: { col: '달', unit: 'month', label: '수강료 달' },
    aside: { label: '수강료 상세 서랍', head: (r) => ({ info: [r.cls, r.mon, r.st] }), blocks: (r, c) => ({ secs: this.asSecs([{ title: '기본 정보', rows: this.SPEC().cols.map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })).concat(this.feeBid(r) && this.bnCan('read') ? [{ id: 'memo', k: '청구 메모', v: this.bnCell(this.feeBid(r)) }] : []) }], c, 0) }) },   /* 확정한 줄 = 정보에 '청구 메모' 줄(표 칸과 같은 값 · 같은 고치기) */
    view: 0, noAll: true,
    tabs: [
      { label: '확정 전', status: '확정 전', color: '#6B6962', empty: { how: '이 달 수강료가 모두 확정됐습니다', go: [{ tab: '확정', label: '확정된 수강료 보기' }] } },
      { label: '확정', status: '확정', color: '#2F4FA8', cols: this.feeCols().concat([this.feeMemoCol()]), empty: { how: '확정했지만 아직 안 낸 수강료가 없습니다', go: [{ tab: '완납', label: '완납 보기' }] } },
      { label: '완납', status: '완납', color: '#1E6B3A', empty: { how: '이 달에 낸 수강료가 아직 없습니다', go: [] } }],
    perm: {
      make: { v: '불가', why: '수강료는 수강에서 달마다 저절로 생깁니다 — 수강등록하면 그 달부터 줄이 생깁니다', go: { label: '수강관리에서 생성 →', menu: ['학생', '수강관리'] } },
      edit: { v: '가능' },
      trash: { v: '불가', why: '수강료 줄은 삭제하지 않습니다 — 할인을 넣거나 확정 전으로 되돌립니다' }, trashKind: 'none' },
    confirm: { tab: '확정 전', label: '확정', hint: (n) => '이 달 수강료 ' + n + '건은 수강에서 계산된 줄입니다 — 금액 · 할인을 확인하고 확정하면 청구할 수 있습니다',
      run: (list) => this.feeCfm(list), redo: () => this.feeRedo(), edited: (r) => (r.dcEd ? ['할인'] : []) },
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
    cols: this.feeCols(),
    xcols: [this.feeMemoCol()]   /* 청구 메모 = '확정' 탭에만 열(그 밖 탭은 보조창 · 칸 찾기용으로 여기) */
  }); }
  feeCols() { return this._fc || (this._fc = [{ name: '클래스', type: 'sel', get: (r) => r.cls },
      { name: '달', type: 'sel', get: (r) => r.mon },
      { name: '수강료', type: 'num', get: (r) => this.won(r.fee) },
      { name: '할인', type: 'num', get: (r) => (Number(r.dc) ? this.won(r.dc) : '') + (r.dcEd && r.st === '확정 전' ? ' · 수정됨' : ''), key: 'dc', ph: '예: 20000' },
      { name: '청구액', type: 'num', get: (r) => this.won(r.fee - (Number(r.dc) || 0)) },
      { name: '상태', type: 'sel', badge: true, get: (r) => r.st, chip: (r) => this.feeC()[r.st] },
      { name: '납부일', type: 'date', get: (r) => r.paid, key: 'paid', ph: '예: 2026.12.05' }]); }
  // 청구 메모 칸(tools/std/bill-note.js — 261210 대표 "메모는 텍스트 속성"): 확정했지만 안 낸 줄('확정' 탭)에서만 열, 칸에서 바로 쓰고 고침 · 비면 '＋ 메모'. 확정 전 = 청구 없음 · 완납 = 읽기만(명세 edX)
  feeMemoCol() { return this._fm || (this._fm = { name: '청구 메모', type: 'text', key: 'memo', ph: '예: 12/25에 낸다고 함', get: (r) => this.bnCell(this.feeBid(r), r.st === '완납'), edX: (r) => this.bnEdX(this.feeBid(r), r.st === '완납') }); }
  feeC() { return { '확정 전': ['#EFEEEB', '#4A4842'], '확정': ['#E1EAFB', '#2349A3'], '완납': ['#DDF1E3', '#1E6B3A'] }; }
  feeNow() { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate()); }
  won(n) { const v = Number(n) || 0; return v ? v.toLocaleString('ko-KR') + '원' : ''; }
  feeMon(o) { const d = new Date(), x = new Date(d.getFullYear(), d.getMonth() + o, 1); return x.getFullYear() + '.' + String(x.getMonth() + 1).padStart(2, '0'); }
  feeData0() {   /* 예시: 지난 두 달 + 이번 달. 지난달 이전 = 완납, 지난달 = 한 명 미납(확정), 이번 달 = 확정 전 */
    const S = [['홍지민', '중2 수학 A반', 320000], ['김서연', '중2 수학 A반', 320000], ['이도윤', '중1 영어 B반', 280000], ['박하은', '중1 영어 B반', 280000, 28000], ['최준우', '중3 영어 C반', 300000], ['정예린', '중3 영어 C반', 300000]], L = [];
    const RC = (this.state.lx || {}).rc || {};   /* 다시 계산한 달 = 그 사이 수강등록한 예시 학생 한 명이 더해짐(계산이 원본을 다시 읽는 모습) */
    [-2, -1, 0].forEach((o) => { const mon = this.feeMon(o), SS = RC[mon] ? S.concat([['윤서아', '중1 영어 B반', 280000]]) : S; SS.forEach(([name, cls, fee, dc], i) => {
      const st = o === 0 ? '확정 전' : (o === -1 && i === 4 ? '확정' : '완납'), paid = st === '완납' ? mon + '.0' + (3 + (i % 5)) : '';
      L.push({ k0: mon + '|' + name + '|' + cls, name, cls, mon, fee, dc: dc || '', st, paid }); }); });
    return L;
  }
  feeData() {
    const X = this.state.lx || {}, ED = X.ed || {}, D = this.feeData0();
    const L = D.map((r) => { const o = ED[this.rowKey(r)], x = o ? Object.assign({}, r, o) : r; return Object.assign({}, x, { status: x.st }); });
    this.feeBillSync(L); return L;
  }
  // 확정 청구 = 확정 · 완납 줄(서버 bills 머리 줄). 청구 id = 'b:' + 줄 열쇠(달|학생|클래스). 청구·결제 화면이 읽도록 브라우저 hada-v3-bill에 비춤(바뀔 때만 씀) — 서버 연결 때 feeMonths.head
  feeBid(r) { return r && r.st && r.st !== '확정 전' ? 'b:' + this.rowKey(r) : ''; }
  feeBillSync(L) { const B = L.filter((r) => r.st !== '확정 전').map((r) => ({ id: this.feeBid(r), name: r.name, cls: r.cls, mon: r.mon, amt: (Number(r.fee) || 0) - (Number(r.dc) || 0), st: r.st, paid: r.paid || '', at: r.cfAt || r.mon + '.01' })), t = JSON.stringify({ v: 1, L: B });
    if (t === this._fbs) return; this._fbs = t; try { if (typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-bill') !== t) localStorage.setItem('hada-v3-bill', t); } catch (e) {} }
  feeEdBuild(r) { const ed = { key: this.rowKey(r), name: r.name || '', dc: r.dc || '', paid: r.paid || '', memo: this.bnGet(this.feeBid(r)), bid: this.feeBid(r) }; ed.orig = JSON.stringify(ed); return ed; }
  feeEdCommit() { const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), dc = String(e.dc || '').replace(/[^0-9]/g, '');
    const o0 = JSON.parse(e.orig);
    if (String(e.memo || '') !== String(o0.memo || '') && e.dc === o0.dc && e.paid === o0.paid) { const why = e.bid ? this.bnSave(e.bid, e.memo, before) : '확정한 뒤에 청구 메모를 적습니다'; if (why) this.flash(why); this.setState({ ed: null }); return; }   /* 청구 메모만 고침 = 공용 저장(bill-note.js) */
    const dcEd = dc !== String(o0.dc || '').replace(/[^0-9]/g, '') ? { dcEd: true } : {};
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: Object.assign({}, (LX.ed || {})[e.key] || {}, { dc, paid: e.paid }, dcEd) });
    this.setState({ lx: LX, ed: null }); this.notice(String(e.name).trim() + ' 수강료를 저장했습니다', before); }
  feeCfm(list) {   /* 확정 = 계산 줄을 저장 줄로(예시: 상태만 '확정') */
    const LX = JSON.parse(JSON.stringify(this.state.lx || {})); LX.ed = Object.assign({}, LX.ed || {});
    list.forEach((r) => { const k = this.rowKey(r); LX.ed[k] = Object.assign({}, LX.ed[k] || {}, { st: '확정', cfAt: this.feeNow() }); });   /* 확정 시각 = 청구일 */
    this.setState({ lx: LX }); }
  feeRedo() {   /* 다시 계산 = 고른 달의 확정 전 줄을 원본에서 다시 — 직접 수정한 값(ed)은 그대로 둠 */
    const LX = JSON.parse(JSON.stringify(this.state.lx || {})), mon = this.pmVal(), had = !!(LX.rc || {})[mon];
    LX.rc = Object.assign({}, LX.rc || {}, { [mon]: true }); this.setState({ lx: LX });
    return had ? '다시 계산했습니다 — 변경된 줄 없음' : '다시 계산했습니다 — 새 수강 1건(윤서아)이 더해졌습니다 · 수정한 값은 남김'; }
  // ●수강료
