  // ── 수강료(feestd) 덧붙임 — 일반 기간 표 위에 얹는 것만(옛 손글 블록 fee-block.js를 명세 feerec로 옮김, 261213). 탭 이름 · 탭 색 · 상태 칩 · 달 머리 · 처음 보기는 명세 값 ──
  //   한 줄 = 학생 × 클래스 × 달(서버 25판 fee_months 꼴). 달은 위 ‹ 2026년 12월 ›로 고르고, 탭 = 진행 단계(청구 전 · 미납 · 완납 + 학생별 보기). 계산 줄 → 확정 규칙은 다음 단계(작업 순서 2). 수강료 확정 · 청구는 예시 데이터(lx · hada-v3-bill)만
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0();
    s.period = { col: '달', unit: 'month', label: '수강료 달' };
    s.aside = { label: '수강료 상세 서랍', head: (r) => ({ info: [r.cls, r.mon, this.billStView(r.st)] }), blocks: (r, c) => r.stu ? { secs: this.asSecs([{ title: '이 달 수강료 합계', rows: [['달', r.mon], ['수강 반', r.cls], ['청구 합계', this.won(r.total)], ['입금 합계', this.won(r.gotSum)], ['미납 합계', r.dueSum ? this.won(r.dueSum) : '없음'], ['확인 필요', r.ckN ? r.ckN + '건' : '없음']].map(([k, v]) => ({ id: 'st' + k, k, v })) }], c) } : Object.assign({ secs: this.asSecs([{ title: '기본 정보', rows: this.SPEC().cols.map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })).concat(this.feeBid(r) && this.rnCan(this.billNoteDecl(), 'read') ? [{ id: 'memo', k: '청구 메모', v: this.rnCell(this.billNoteDecl(), this.feeBid(r)) }] : []) }].concat((r.bk || []).length ? [{ title: '교재비 (이 달 청구에 들어감)', rows: r.bk.map((b, i) => ({ id: 'bk' + i, k: b.what, v: this.won(b.value) })) }] : []), c, 0) }, this.feeBtns(r)) };   /* 확정한 줄 = 정보에 '청구 메모' 줄(표 칸과 같은 값 · 같은 수정) */
    s.tabs = s.tabs.map((t, i) => Object.assign({}, t, [{ empty: { how: '이 달 수강료가 모두 확정됐습니다', go: [{ tab: '미납', label: '미납 보기' }] } }, { cols: this.feeCols().concat([this.feeMemoCol()]), empty: { how: '확정했지만 아직 안 낸 수강료가 없습니다', go: [{ tab: '완납', label: '완납 보기' }] } }, { empty: { how: '이 달에 낸 수강료가 아직 없습니다', go: [] } }][i])).concat([{ label: '학생별', last: true, color: '⟦값:회색-8⟧', rows: () => this.feeStuRows(), cols: this.feeStuCols(), empty: { how: '이 달 수강료 줄이 없습니다', go: [] } }]);   /* 보기 = 학생 한 줄(여러 반 합) — 표 모양이 달라 탭(판단 5 예외) · 줄별(수강료 보기)이 처음 열리는 탭 */
    s.perm = { make: { v: '불가', why: '수강료는 수강에서 달마다 저절로 생깁니다 — 수강등록하면 그 달부터 줄이 생깁니다', go: { label: '수강학생에서 생성 →', menu: ['학생', '수강학생'] } }, edit: { v: '가능' }, trash: { v: '불가', why: '수강료 줄은 삭제하지 않습니다 — 할인을 넣거나 확정 전으로 되돌립니다' }, trashKind: 'none' };
    s.confirm = { tab: '청구 전', label: '확정', can: (r) => !this.feeChkOpen(r), hint: (n) => '이 달 수강료 ' + n + '건은 수강에서 계산된 줄입니다 — 금액 · 할인을 확인하고 확정하면 청구할 수 있습니다' + (this.feeChkN() ? ' · 확인 필요 ' + this.feeChkN() + '건은 확인한 뒤 확정합니다' : ''),
      run: (list) => this.feeCfm(list), redo: () => this.feeRedo(), edited: (r) => (r.dcEd ? ['할인'] : []).concat(r.fixed ? ['청구액'] : []) };
    s.manual = { label: '수강료 매뉴얼', at: [8, 1] }; s.addTip = '수강료'; s.mvText = '수강료'; s.cardNote = '수강료 상태 색 표지';
    s.rows = () => this.feeData(); s.strip = this.feeStrip(); s.cover = (r) => this.feeC()[r.st] || this.optClr('기본');
    s.hooks = Object.assign({}, s.hooks, { addRow: () => this.flash('수강료는 수강에서 저절로 생깁니다'), nameLock: true, edBuild: (r) => this.feeEdBuild(r), edCommit: () => this.feeEdCommit(), bkOpen: () => this.flash('수강료는 수강에서 저절로 생깁니다') });
    s.print = { sens: /$^/, warn: '', sub: (d) => [d.cls, d.mon, this.billStView(d.st)], boxes: [['info', '기본 정보']],
      detail: (d, on) => on.info ? [{ title: '기본 정보', rows: [['클래스', d.cls], ['달', d.mon], ['수강료', this.won(d.fee)], ['할인', this.won(d.dc)], ['청구액', this.won(d.fee - (Number(d.dc) || 0))], ['상태', this.billStView(d.st)], ['납부일', d.paid]].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [] };
    delete s.list; s.rowMenu = () => []; s.rowAct = () => {}; s.cols = this.feeCols(); s.xcols = [this.feeMemoCol()];   /* 청구 메모 = '확정' 탭에만 열(그 밖 탭은 보조창 · 칸 찾기용으로 여기) */
    return (this._spX = s); }
  feeCols() { return this._fc || (this._fc = [{ name: '클래스', type: 'sel', ref: true, get: (r) => r.cls },
      { name: '달', type: 'sel', ref: true, get: (r) => r.mon, kind: 'month', pair: 'single', src: 'fixed', note: '27 month_adjusts.month · 28 bills.month(결정5: hada-month) — 기간 머리가 고름, 줄에서는 읽기' },
      { name: '청구액', type: 'num', get: (r) => this.won(r.fee - (Number(r.dc) || 0)) },
      { name: '상태', type: 'sel', get: (r) => this.feeStView(r), opts: ['청구 전', '미납', '부분 납부', '완납', '과오납', '취소'], chip: (r) => this.feeC()[r.status === '부분 납부' || r.status === '과오납' ? r.status : r.st] },
      { name: '확인', type: 'sel', get: (r) => this.feeChkT(r), opts: ['확인 필요', '확인함'], chip: (r) => (this.feeChkT(r) === '확인함' ? this.optClr('초록') : this.optClr('노랑')) },
      { name: '납부일', type: 'date', get: (r) => r.paid, key: 'paid', ph: '예: 2026.12.05', kind: 'date', pair: 'single', src: 'input', note: '30 payments.paid_on(결정8: 날짜만)' },
      { name: '수강료', type: 'num', get: (r) => this.won(r.fee) },
      { name: '할인', type: 'num', get: (r) => (Number(r.dc) ? this.won(r.dc) : '') + (r.dcEd && r.st === '확정 전' ? ' · 수정됨' : ''), key: 'dc', ph: '예: 20000', posOnly: true }]); }
  // 청구 메모 칸(bill-lib billNoteDecl · rel-lib rnColX — 261210 대표 "메모는 텍스트 속성"): 확정했지만 안 낸 줄('확정' 탭)에서만 열, 칸에서 바로 쓰고 고침 · 비면 '＋ 메모'. 확정 전 = 청구 없음 · 완납 = 읽기만(명세 edX)
  feeMemoCol() { return this._fm || (this._fm = (() => { const X = this.rnColX(this.billNoteDecl(), (r) => this.feeBid(r), (r) => r.st === '완납'); return { name: '청구 메모', type: 'text', key: 'memo', ph: '예: 12/25에 낸다고 함', get: X.get, edX: X.edX }; })()); }
  // 숫자 줄(대표 261211 "수강료도 대시보드로 — 위에 이번 달 숫자, 아래 표"): 표 위 대시보드 숫자 카드 4장. 원천 fee = 이 화면의 줄(달 · 학생 · 청구액 · 입금액 · 상태), 달 = 위 ‹ 달 › 로 고른 달($pm)
  //   청구 총액 = 이 달 모든 줄(확정 전 포함) · 입금 = 완납 줄 · 미납 = 확정했지만 아직 안 낸 줄(확정 전은 청구 전이라 미납 아님 — 글로 따로 보여줌)
  feeStrip() {
    const bil = (r) => (Number(r.fee) || 0) - (Number(r.dc) || 0), pm = { 달: '$pm' }, W = (st) => Object.assign({}, pm, st ? { 상태: st } : {});
    const src = { fee: { t: '수강료', unit: '건', rows: () => this.feeData(), tbl: true, cols: [{ n: '달', k: 'opt', get: (r) => r.mon }, { n: '학생', k: 'text', get: (r) => r.name }, { n: '청구액', k: 'num', u: '원', get: bil }, { n: '입금액', k: 'num', u: '원', get: (r) => (r.st === '완납' ? bil(r) : 0) }, { n: '잔액', k: 'num', u: '원', get: (r) => (r.st === '확정' ? Math.max(bil(r) - (Number(r.got) || 0), 0) : 0) }, { n: '상태', k: 'opt', get: (r) => r.st }, { n: '화면 상태', k: 'opt', get: (r) => this.feeStView(r) }, { n: '확인', k: 'opt', get: (r) => this.feeChkT(r) }], line: 'row' } };
    const ckN = { src: 'fee', where: Object.assign({}, pm, { 확인: '확인 필요' }), agg: 'count' };
    const sum = (col, st) => ({ src: 'fee', where: W(st), agg: 'sum', col }), cnt = (st) => ({ src: 'fee', where: W(st), agg: 'count' });
    return { steps: true, periods: [], grid: { cols: 4, gap: 16, cardH: 'auto', max: 8 }, months: 6, groups: [], tabL: '수강료', unit: '원', src, fmt: {}, tok: { pm: () => this.pmVal() },
      kpi: [
        { t: '확인', hit: { col: '확인', val: ['확인 필요'] }, u: '건', ink: this.optClr('노랑')[1], now: ckN, sub: '청구 전 {n}건 중 · 확인한 뒤 확정', vals: { n: cnt('확정 전') } },
        { t: '확정', hit: { col: '상태', val: ['청구 전'] }, u: '원', now: sum('청구액', '확정 전'), sub: '청구 전 {n}건', subZero: '청구 전 없음', vals: { n: cnt('확정 전') } },
        { t: '수납', hit: { col: '상태', val: ['미납', '부분 납부'] }, u: '원', ink: '⟦값:빨강-7⟧', now: sum('잔액', '확정'), sub: '미납 {n}건 (부분 납부 {p}건 포함) · 잔액', subZero: '받을 돈 없음', vals: { n: cnt('확정'), p: { src: 'fee', where: Object.assign({}, pm, { '화면 상태': '부분 납부' }), agg: 'count' } } },
        { t: '완납', hit: { col: '상태', val: ['완납', '과오납'] }, u: '원', ink: '⟦값:초록-6⟧', now: sum('입금액'), sub: '완납 {n}건', vals: { n: cnt('완납') } }],
      cards: [] }; }
  feeC() { const o = {}; ['확정 전', '확정', '완납', '취소'].forEach((k) => { o[k] = this.billStChip(k); }); o['부분 납부'] = this.optClr('주황'); o['과오납'] = this.optClr('빨강'); return o; }   /* 청구 상태 색 = bill-lib billStChip 한 규칙(미납 = 상태-경고) */
  // 확인 필요 줄(대표 J1 · 부록 B 1단계): 계산에 사람이 한 번 봐야 할 사유가 있는 청구 전 줄(일할 · 월 조정 · 정정안). 확인하기 전에는 일괄 확정에서 빠짐 — 확인은 줄 보조창 단추(확인 창 · 체크 칸)
  //   사유는 예시 값(줄 chk). 서버 연결 때 = feeMonths 줄의 prorated · month_adj · draft
  feeChkOpen(r) { return !!(r && r.st === '확정 전' && r.chk && !r.ckd); }
  feeChkT(r) { return !r || r.st !== '확정 전' || !r.chk ? '' : (r.ckd ? '확인함' : '확인 필요'); }
  feeChkN() { const m = this.pmVal(); return this.feeData().filter((r) => r.mon === m && this.feeChkOpen(r)).length; }
  feeChkWhy(r) { return ({ '일할': '일할 줄 — 중간에 수강을 시작해 이 달 횟수만큼만 계산됩니다', '월 조정': '이 달만 고친 금액(월 조정)이 들어 있습니다', '정정안': '확정 뒤 횟수가 바뀌어 금액이 달라질 수 있는 줄입니다' })[r.chk] || r.chk; }
  feeBtns(r) {
    if (r && (r.st === '확정' || r.st === '완납')) return { btns: this.feeFixBtns(r) };
    if (!this.feeChkOpen(r)) return {};
    return { btns: [{ id: 'ck', t: '확인했음', tone: 'primary',
      confirm: (v) => ({ title: '확정 전 점검', whoT: '학생', who: [String(r.name || '')], bodyT: '확인할 것', body: this.feeChkWhy(r), okT: '확인함', okOff: v.ok ? '' : '계산을 확인했는지 체크해 주세요',
        fields: [{ id: 'ok', label: '일할 · 월 조정과 청구액 ' + this.won((Number(r.fee) || 0) - (Number(r.dc) || 0)) + '을 확인했습니다', kind: 'check', v: '' }],
        lnT: '이 일이 일으키는 것', lines: [{ t: '이 줄의 확인 필요 표시가 확인함으로 바뀝니다' }, { t: '일괄 확정에 들어갑니다 (확정은 따로 누릅니다)' }],
        resultT: (R) => R.ok + '건 확인함', ok: () => this.feeChkDo(r) }) }] }; }
  // 정정 · 취소(부록 B 6단계 · 서버 답 #28·#35): 확정한 줄에만, 원장만, 이유 글 필수. 정정 = 줄 금액 다시(0 이상 정수, 받은 돈보다 작아지면 과오납으로 보임 — 거절 아님) · 취소 = 받은 돈이 없을 때만(받은 돈은 결제 화면에서 환불 먼저). 서버 연결 때 = correctBill(set, reason) · cancelBill(reason) 뒤 feeMonth를 다시 읽어 서버 state를 그대로 표시
  feeFixBtns(r) {
    const W = (n) => this.wonText(Number(n || 0)), amt = (Number(r.fee) || 0) - (Number(r.dc) || 0), got = Number(r.got) || 0, boss = (() => { const R = this.rnRole(); return R === '원장' || R === '관리자'; })(), no = boss ? '' : '정정 · 취소는 원장만 할 수 있습니다';
    return [{ id: 'fix', t: '청구 정정', tone: 'plain', off: no,
      confirm: (v) => { const a = String((v && v.amt) != null ? v.amt : amt).replace(/[^0-9]/g, ''), n = a === '' ? NaN : Number(a), why = String((v && v.why) || '').trim(), kind = n >= 0 ? (n < got ? '과오납' : n === got ? '완납' : '미납') : '';
        return { title: '청구 정정', whoT: '학생', who: [String(r.name || '')], bodyT: '지금 청구', body: String(r.mon) + ' ' + String(r.cls) + ' · 청구 ' + W(amt) + (got ? ' · 받은 돈 ' + W(got) : ''),
          fields: [{ id: 'amt', label: '정정 청구액', kind: 'money', v: String(amt) }, { id: 'why', label: '이유 (필수)', kind: 'text', v: '' }],
          okOff: !(n >= 0 && n <= 100000000) ? '0원 이상 1억 원 이하로 넣어 주세요' : n === amt ? '지금과 같은 금액입니다' : !why ? '이유를 적어 주세요' : '', lnT: '이 일이 일으키는 것',
          lines: [{ t: n >= 0 ? '정정 뒤 상태: ' + kind + (kind === '과오납' ? ' (받은 돈보다 ' + W(got - n) + ' 작아짐 — 환불은 결제 메뉴에서)' : kind === '미납' && got ? ' (잔액 ' + W(n - got) + ')' : '') : '금액을 넣으면 정정 뒤 상태가 보입니다' }, { t: '고친 줄로 남고 기록에 이유가 적힙니다' }], okT: '정정', resultT: (R) => (R.ok ? '청구 ' + W(n) + '으로 정정함' : '정정하지 못함'),
          ok: () => this.feeFixDo(r, n, why) }; } },
    { id: 'cancel', t: '청구 취소', tone: 'danger', off: no || (got > 0 ? '받은 돈 ' + W(got) + '이 있습니다 — 결제 메뉴에서 먼저 환불하세요' : ''),
      confirm: (v) => { const why = String((v && v.why) || '').trim(); return { title: '청구 취소', whoT: '학생', who: [String(r.name || '')], bodyT: '취소할 청구', body: String(r.mon) + ' ' + String(r.cls) + ' · 청구 ' + W(amt),
        fields: [{ id: 'why', label: '이유 (필수)', kind: 'text', v: '' }], okOff: why ? '' : '이유를 적어 주세요', lnT: '이 일이 일으키는 것',
        lines: [{ t: '이 청구가 취소로 바뀌고 미납 · 입금 합계에서 빠집니다' }, { t: '다시 확정하면 새 청구가 만들어집니다' }], okT: '청구 취소', okTone: 'danger', resultT: (R) => (R.ok ? '청구를 취소함' : '취소하지 못함'), ok: () => this.feeFixDo(r, null, why) }; } }]; }
  feeFixDo(r, n, why) { const LX = JSON.parse(JSON.stringify(this.state.lx || {})), k = this.rowKey(r), dc = Number(r.dc) || 0; LX.ed = Object.assign({}, LX.ed || {});
    LX.ed[k] = Object.assign({}, LX.ed[k] || {}, n == null ? { st: '취소', fixWhy: why } : { fee: n + dc, fixed: true, fixWhy: why }); this.setState({ lx: LX }); return { ok: 1, fail: [] }; }
  feeChkDo(r) { const LX = JSON.parse(JSON.stringify(this.state.lx || {})), k = this.rowKey(r); LX.ed = Object.assign({}, LX.ed || {}); LX.ed[k] = Object.assign({}, LX.ed[k] || {}, { ckd: true }); this.setState({ lx: LX }); return { ok: 1, fail: [] }; }
  feeNow() { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate()); }
  won(n) { const v = Number(n) || 0; return v ? this.wonText(v) : ''; }
  feeMon(o) { const d = new Date(), x = new Date(d.getFullYear(), d.getMonth() + o, 1); return x.getFullYear() + '.' + String(x.getMonth() + 1).padStart(2, '0'); }
  feeData0() {   /* 예시: 지난 두 달 + 이번 달. 지난달 이전 = 완납, 지난달 = 한 명 미납(확정), 이번 달 = 확정 전 */
    let S = []; try { const o = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-fee')) || 'null'); if (o && Array.isArray(o.S)) S = o.S; } catch (e) { S = []; }   /* 수강료를 계산할 등록 줄 [학생, 클래스, 수강료, 할인] — 예시는 체험 데이터 조각(tools/menus/finance/seed.js)이 hada-v3-fee에 둠 */
    const L = [], BM = {}; try { const bo = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-bill')) || 'null'); ((bo && bo.L) || []).forEach((x) => { BM[x.mon + '|' + x.name + '|' + x.cls] = x; }); } catch (e) {}
    let BK = {}; try { const bo = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-fee-bk')) || 'null'); BK = (bo && bo.B) || {}; } catch (e) { BK = {}; }   /* 이음 5→13: 진행 중 교재의 교재비 = 이번 달 줄에 한 번(일할 안 함) */
    const RC = (this.state.lx || {}).rc || {};   /* 다시 계산한 달 = 그 사이 수강등록한 예시 학생 한 명이 더해짐(계산이 원본을 다시 읽는 모습) */
    [-2, -1, 0].forEach((o) => { const mon = this.feeMon(o), SS = RC[mon] ? S.concat([['윤서아', '중1 영어 B반', 280000]]) : S; SS.forEach(([name, cls, fee, dc, chk], i) => {
      const bb = BM[mon + '|' + name + '|' + cls], st = bb ? bb.st : (o === 0 ? '확정 전' : '완납'), paid = bb ? (bb.paid || '') : (st === '완납' ? mon + '.0' + (3 + (i % 5)) : ''), got = bb ? (Number(bb.got) || 0) : 0;   /* 저장한 청구(hada-v3-bill)가 있으면 그 상태 · 결제일, 없으면 이번 달 = 확정 전 · 지난 달 = 완납 */
      const bk = o === 0 ? (BK[cls] || []).map(([what, value]) => ({ what, value: Number(value) || 0 })) : [], bs = bk.reduce((t, x) => t + x.value, 0);
      L.push({ k0: mon + '|' + name + '|' + cls, name, cls, mon, fee: (Number(fee) || 0) + bs, dc: dc || '', st, paid, got, chk: st === '확정 전' ? (chk || '') : '', bk }); }); });
    return L;
  }
  feeData() {
    const X = this.state.lx || {}, ED = X.ed || {}, D = this.feeData0();
    const L = D.map((r) => { const o = ED[this.rowKey(r)], x = o ? Object.assign({}, r, o) : r; return Object.assign({}, x, { status: x.srvState ? x.srvState : this.feeStView(x) }); });   /* 서버 줄 = 서버가 계산한 상태 6값 그대로(srvState) */   /* 저장값 확정 · 완납은 그대로, 화면 상태 이름은 4값(확정 전 · 결제 대기 · 결제됨) */
    if (!this.srvOn || !this.srvOn()) this.feeBillSync(L); return L;   /* 서버 모드에서는 청구서 · 재무일정으로 비추지 않음(판 2b에서 서버 읽기로) */
  }
  // 확정 청구 = 확정 · 완납 줄(서버 bills 머리 줄). 청구 id = 'b:' + 줄 열쇠(달|학생|클래스). 청구·결제 화면이 읽도록 브라우저 hada-v3-bill에 비춤(바뀔 때만 씀) — 서버 연결 때 feeMonths.head
  // 학생별 보기(대표 J1 · 부록 B 3단계): 한 줄 = 학생 한 명의 그 달 수강료(여러 반 합) · 미납 합 · 확인 필요 건수. 읽기 전용 — 수정은 줄별 보기에서. 서버 연결 때 = unpaidList rows(학생 · 합) + feeMonths 줄 묶음
  feeStuRows() {
    const M = {}; this.feeData().forEach((r) => { const k = r.mon + '|' + r.name; (M[k] = M[k] || []).push(r); });
    return Object.keys(M).map((k) => { const L = M[k], amt = (r) => (Number(r.fee) || 0) - (Number(r.dc) || 0), due = L.filter((r) => r.st === '확정'), got = L.filter((r) => r.st === '완납');
      return { k0: 'stu|' + k, name: L[0].name, mon: L[0].mon, stu: true, ro: true, cls: L.length + '개 반', fee: L.reduce((a, r) => a + amt(r), 0), dc: '', paid: '', st: due.length ? '확정' : L.some((r) => r.st === '확정 전') ? '확정 전' : '완납', total: L.reduce((a, r) => a + amt(r), 0), dueSum: due.reduce((a, r) => a + amt(r), 0), gotSum: got.reduce((a, r) => a + amt(r), 0), ckN: L.filter((r) => this.feeChkOpen(r)).length }; }); }
  feeStuCols() { return this._fsc || (this._fsc = [{ name: '달', type: 'text', get: (r) => r.mon, kind: 'month', pair: 'single', src: 'fixed', note: '27 month_adjusts.month · 28 bills.month' },
      { name: '반', type: 'text', get: (r) => r.cls },
      { name: '청구 합계', type: 'num', get: (r) => this.won(r.total) },
      { name: '입금 합계', type: 'num', get: (r) => this.won(r.gotSum) },
      { name: '미납 합계', type: 'num', get: (r) => (r.dueSum ? this.won(r.dueSum) : '') },
      { name: '확인 필요', type: 'num', get: (r) => (r.ckN ? r.ckN + '건' : '') },
      { name: '상태', type: 'sel', get: (r) => this.billStView(r.st), opts: ['청구 전', '미납', '완납'], chip: (r) => this.feeC()[r.st] }]); }
  feeBid(r) { return r && !r.stu && r.st && r.st !== '확정 전' ? 'b:' + this.rowKey(r) : ''; }
  feeBillSync(L) { const B = L.filter((r) => r.st !== '확정 전' && r.st !== '취소').map((r) => ({ id: this.feeBid(r), name: r.name, cls: r.cls, mon: r.mon, amt: (Number(r.fee) || 0) - (Number(r.dc) || 0), st: r.st, paid: r.paid || '', got: r.got || 0, at: r.cfAt || r.mon + '.01' })), t = JSON.stringify({ v: 1, L: B });
    if (t === this._fbs) return; this._fbs = t; try { if (typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-bill') !== t) localStorage.setItem('hada-v3-bill', t); } catch (e) {} }
  feeEdBuild(r) { const ed = { key: this.rowKey(r), name: r.name || '', dc: r.dc || '', paid: r.paid || '', memo: this.rnGet(this.billNoteDecl(), this.feeBid(r)), bid: this.feeBid(r) }; ed.orig = JSON.stringify(ed); return ed; }
  feeEdCommit() { const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), dc = String(e.dc || '').replace(/[^0-9]/g, '');
    const o0 = JSON.parse(e.orig);
    if (String(e.memo || '') !== String(o0.memo || '') && e.dc === o0.dc && e.paid === o0.paid) { const why = e.bid ? this.rnSave(this.billNoteDecl(), e.bid, e.memo, before) : '확정한 뒤에 청구 메모를 적습니다'; if (why) this.flash(why); this.setState({ ed: null }); return; }   /* 청구 메모만 고침 = 공용 저장(rel-lib rnSave) */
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

  // ── 서버 모드 읽기만(대표 261214 · 재무 판 2a): ?srv=1이면 수강료 줄을 서버 op feeMonths{branch, month}로 읽음(수강마다 청구 줄 = 수강 × 달). 체험 모드(?srv=0)는 위 feeData0 그대로.
  //   서버 칸(창구 원본 academy-management-v3 docs/화면-창구-연결.md): enrollment · student · class · month · total(청구액) · paid · balance · state(청구 전 · 취소 · 미납 · 부분 납부 · 완납 · 과오납)
  //   줄 열쇠 = 두 길을 한 곳(feeK0)에서: 서버 = 수강id|달, 체험 = 달|학생|클래스. 확정 · 정정 · 결제 · 안내는 서버 모드에서 막음(srvReadOnly) — 판 2b~
  feeK0(mon, name, cls, enr) { return enr ? enr + '|' + mon : mon + '|' + name + '|' + cls; }
  feeSrvSt(s) { return s === '청구 전' ? '확정 전' : s === '취소' ? '취소' : s === '완납' ? '완납' : '확정'; }
  feeSrvRows() { return (this.state.srvRows || []).map((x) => { const st0 = String(x.state || ''), mon = String(x.month || '').replace('-', '.').slice(0, 7), enr = String(x.enrollment || '');
      return { k0: this.feeK0(mon, '', '', enr), name: String(x.student_name || x.name || x.student || ''), cls: String(x.class_name || x.class || ''), mon, fee: Number(x.total) || 0, dc: '', st: this.feeSrvSt(st0), paid: '', got: Number(x.paid) || 0, chk: '', srvState: st0, bk: (x.lines || []).filter((l) => l && l.src === '교재').map((l) => ({ what: String(l.what || '교재'), value: Number(l.value) || 0 })) }; }); }
  feeSrvLoad() { const mon = String(this.pmVal() || '').replace('.', '-'), br = this.srvBrDef(), key = mon + '|' + (br ? br.id : ''); if (!br || !mon || this._fsk === key) return; this._fsk = key;
    this.srvCall({ op: 'feeMonths', branch: br.id, month: mon }).then((r) => { if (this._fsk !== key) return; this.setState({ srvRows: r.ok ? (r.rows || []) : [], srvE: r.ok ? '' : this.srvSay(r.why) }); }); }
  plPerm() { return this.srvOn() ? this.srvReadOnly('수강료') : {}; }   /* 서버 모드에서만 읽기만(확정 · 정정 · 결제 · 안내는 판 2b~) — 체험 모드는 빈 값 = 기본 권한 그대로 */
  static { this.srvWrap({ feeData0(o) { this.feeSrvLoad(); return this.feeSrvRows(); } }); }
