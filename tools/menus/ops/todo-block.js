  // ○할 일 — 표준 체크 페이지 둘째 예시(261209 공통틀표, 대표 "공용 체크가 메뉴가 보내 준 명세대로"): 공용 표 체크 보기 + 할 일 명세. 데이터 = 예시 + 브라우저 저장(lx)
  //   출결과 다른 점만 명세로: 상태 '완료' 하나(동그라미) · 일괄 단추는 명세에 안 적음(공용 표가 첫 상태로 [모두 완료]) · 시간 = 마감일(시각 없음) · 상담 준비처럼 마감 없는 묶음 = 보통 묶음
  SPEC() { return this._spec || (this._spec = {
    noun: '할 일', unit: '개', tn: '할 일',
    aside: { label: '할 일 상세 서랍', tabs: ['정보', '같은 분류'], em: (r, c, tab) => (tab === '같은 분류' ? this.tdEm(r) : null), head: (r) => ({ info: [r.cat, r.due || '마감 없음', r.st || '할 일'] }), blocks: (r, c) => ({ secs: this.asSecs([{ title: '기본 정보', rows: this.SPEC().cols.map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })) }], c, 0) }) },
    view: 6, group: ['분류'], noAll: true,
    tabs: [
      { label: '할 일', status: '할 일', color: '#2F4FA8', empty: { how: '할 일이 없습니다', go: [] } },
      { label: '보관', status: '보관', color: '#6B6962', empty: { how: '끝낸 지 일주일 지난 할 일이 여기로 옵니다', go: [{ tab: '할 일', label: '할 일 보러 가기' }] } }],
    manual: { label: '할 일 매뉴얼', at: [8, 1] },
    addTip: '할 일 추가', mvText: '할 일', cardNote: '할 일 상태 색 표지',
    rows: () => this.tdData(),
    cover: (r) => (r.st ? (this.optClr('초록') || ['#DDF1E3', '#1E6B3A']) : (this.optClr('기본') || ['#EFEEEB', '#4A4842'])),
    check: { col: '상태', none: '할 일', states: [{ v: '완료', sym: '✓', c: (() => { const x = this.optBy ? this.optBy('초록') : null; return x ? [x.bg, x.ink, x.dot] : ['#DDF1E3', '#1E6B3A', '#2E9E57']; })() }], memo: '메모',
      when: { day: (r) => r.due } },   /* bulk 없음 = 공용 표가 [모두 완료] · when.s 없음 = 마감일 하루 단위 */
    hooks: {
      addRow: () => this.flash('예시 페이지 — 할 일 추가는 할 일 메뉴에서 합니다'), newRow: () => ({}),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => this.tdEdBuild(r), edCommit: () => this.tdEdCommit(),
      ckSet: (list, P) => this.tdCkSet(list, P),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.flash('예시 페이지 — 여러 줄 추가는 할 일 메뉴에서 합니다'), bkVals: () => {}, nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.cat, d.due || '마감 없음', d.st || '할 일'], boxes: [['info', '기본 정보']],
      detail: (d, on) => on.info ? [{ title: '기본 정보', rows: [['분류', d.cat], ['담당', d.who], ['마감일', d.due], ['상태', d.st || '할 일'], ['메모', d.memo]].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [] },
    rowMenu: () => [], rowAct: () => {},
    cols: [
      { name: '분류', type: 'sel', get: (r) => r.cat },
      { name: '담당', type: 'sel', get: (r) => r.who },
      { name: '마감일', type: 'date', get: (r) => r.due },
      { name: '상태', type: 'sel', get: (r) => r.st, key: 'st', ph: '상태', cfix: '상태', chip: (r) => (r.st ? (this.optClr('초록') || ['#DDF1E3', '#1E6B3A']) : (this.optClr('기본') || ['#EFEEEB', '#4A4842'])) },
      { name: '메모', type: 'text', get: (r) => r.memo, key: 'memo', ph: '예: 인쇄실 토너 확인' }],
    xcols: []
  }); }
  tdDay(o) { const d = new Date(), x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (o || 0)), f = (n) => (n < 10 ? '0' : '') + n; return x.getFullYear() + '.' + f(x.getMonth() + 1) + '.' + f(x.getDate()); }
  tdData0() {
    const T = this.tdDay(0), Y = this.tdDay(-1), N = this.tdDay(1), L = [];
    const add = (cat, list) => list.forEach(([name, who, due, st, memo]) => L.push({ k0: cat + '|' + name, name, cat, who, due: due || '', st: st || '', memo: memo || '' }));
    add('수업 준비', [['중2 수학 A반 학습지 인쇄', '양선생', T, '완료'], ['중1 영어 B반 단어 시험지', '양선생', T], ['중3 영어 C반 교재 배부 확인', '박선생', T]]);
    add('상담 준비', [['홍지민 학부모 상담 자료', '김실장'], ['신규 상담 신청서 정리', '김실장', '', '', '이번 주 3건'], ['김서연 성적 추이 정리', '양선생']]);
    add('행정', [['12월 교재비 안내문 초안', '김실장', Y, '완료'], ['출결 주간 점검', '김실장', Y], ['강의실 냉난방 점검', '김실장', N]]);
    return L;
  }
  tdData() {
    const X = this.state.lx || {}, del = X.del || {}, ED = X.ed || {}, D = this.tdData0();
    this.dupFix(D, X);
    return D.filter((r) => !this.isDel(r, del)).map((r) => { const o = ED[this.rowKey(r)], x = o ? Object.assign({}, r, o) : r; return Object.assign({}, x, { status: '할 일' }); });
  }
  tdCkSet(list, P) {   /* {칸 이름: 값} → LX.ed[열쇠] 한 번에(상태 · 메모) */
    const K = { '상태': 'st', '메모': 'memo' }, LX = JSON.parse(JSON.stringify(this.state.lx || {})); LX.ed = Object.assign({}, LX.ed || {});
    list.forEach((r) => { const k = this.rowKey(r), o = Object.assign({}, LX.ed[k] || {}); Object.keys(P).forEach((n) => { if (K[n]) o[K[n]] = P[n]; }); LX.ed[k] = o; });
    this.setState({ lx: LX }); }
  tdEdBuild(r) { const ed = { key: this.rowKey(r), name: r.name || '', st: r.st || '', memo: r.memo || '' }; ed.orig = JSON.stringify(ed); return ed; }
  tdEdCommit() { const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), ok = ['', '완료'].includes(e.st) ? e.st : '';
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: Object.assign({}, (LX.ed || {})[e.key] || {}, { st: ok, memo: e.memo }) });
    this.setState({ lx: LX, ed: null }); this.notice(String(e.name).trim() + ' 할 일을 저장했습니다', before); }
  // 보조창 '같은 분류' = 할 일 표를 이 분류로 거른 끼워 넣는 보기(체크 · 목록), 값 넣기 = 표와 같은 hooks.ckSet
  tdEm(r) { const pk = this.rowKey(r), L = this.tdData().filter((x) => x.cat === r.cat);
    return { id: 'tdcat', pk, t: r.cat || '분류 없음', unit: '개', kinds: ['check', 'list'], rows: () => L, key: (x) => this.rowKey(x), none: '이 분류 할 일이 없습니다',
      line: (x) => ({ t: x.name, s: [x.who, x.due ? '마감 ' + x.due : '마감 없음', x.memo].filter(Boolean).join(' · '), b: x.st === '완료' ? '완료' : '', bBg: (this.optClr('초록') || ['#DDF1E3', '#1E6B3A'])[0], bInk: (this.optClr('초록') || ['#DDF1E3', '#1E6B3A'])[1], dot: x.st === '완료' ? '#1E6B3A' : '#CFCCC5' }),
      check: { t: '상태', opts: [['완료', '#1E6B3A']], get: (x) => x.st, set: (x, v) => this.HK().ckSet([x], { '상태': v }) },
      detail: (x) => [['할 일', x.name], ['분류', x.cat], ['맡은 사람', x.who], ['마감', x.due || '마감 없음'], ['메모', x.memo]], perm: { add: false, edit: true } }; }
  // ●할 일
