  // ○일정 — 표준 캘린더 페이지(261209 공통틀표): 기본 틀 + 공용 표(처음 보기 = 캘린더 · 월간) + 일정 명세. 데이터 = 예시 + 브라우저 저장(lx)
  SPEC() { return this._spec || (this._spec = {
    noun: '일정', unit: '개', tn: '일정', aside: { label: '일정 상세 서랍', head: (r) => ({ info: [r.kind, r.date + (r.end ? ' – ' + r.end : ''), r.st ? r.st + '–' + r.et : ''] }), blocks: (r, c) => ({ secs: this.asSecs([{ title: '기본 정보', rows: this.SPEC().cols.map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })) }], c, 1) }) },   // 보조창 = 공용 틀(그림 없음)
    view: 3,   // 처음 보기 = 캘린더
    cal: { '날짜': '날짜', '끝날': '끝 날', '시작': '시작', '끝': '끝', '종류': '종류', view: 2 },   /* 캘린더: 날짜 칸(필수) · 끝 날(여러 날 = 막대) · 시작 · 끝(시간 칸) · 종류(범례) · 처음 모양 = 월간 */
    noAll: true,   /* 처음 탭 = 전체(캘린더는 지난 일정도 같이 봄) */
    tabs: [
      { label: '전체', color: '#2F4FA8', empty: { add: true } },
      { label: '다가오는', status: '다가오는', color: '#2349A3', empty: { add: true } },
      { label: '지난', status: '지난', color: '#6B6962', empty: { how: '날짜가 지난 일정이 여기로 옵니다', go: [{ tab: '다가오는', label: '다가오는 일정 보러 가기' }] } }],
    manual: { label: '일정 매뉴얼', at: [7, 1] },
    addTip: '전체 · 다가오는 탭에서 추가합니다', mvText: '전체 탭으로 옮겨 추가합니다', cardNote: '종류 색 표지 · 최소 폭을 지키며 열 수가 맞춰짐',
    rows: () => this.schData(),
    cover: (r) => this.kindC()[r.kind],   // 색 = 종류 색(캘린더 칩 · 카드 표지 · 범례)
    hooks: {
      addRow: () => this.schAdd(), newRow: () => ({ kind: '학원', date: this.schToday(), end: '', st: '', et: '', place: '', who: '', status: '다가오는' }),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => this.schEdBuild(r), edCommit: () => this.schEdCommit(),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.flash('일정은 여러 개 한 번에 추가를 아직 쓰지 않습니다'), bkVals: () => {}, nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.kind, d.date, d.status], boxes: [['info', '기본 정보']],
      detail: (d, on) => on.info ? [{ title: '기본 정보', rows: [['종류', d.kind], ['날짜', d.date], ['끝 날', d.end], ['시간', d.st ? d.st + '–' + d.et : ''], ['장소', d.place], ['대상', d.who]].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [] },
    rowMenu: () => [],
    rowAct: () => {},
    cols: [
      { name: '종류', type: 'sel', get: (r) => r.kind, key: 'kind', ph: '종류', chip: (r) => this.kindC()[r.kind] },
      { name: '날짜', type: 'date', get: (r) => r.date, key: 'date', ph: '예: 2026.12.12' },
      { name: '끝 날', type: 'date', get: (r) => r.end, key: 'end', ph: '여러 날이면' },
      { name: '시작', type: 'time', get: (r) => r.st, key: 'st', ph: '예: 14:00' },
      { name: '끝', type: 'time', get: (r) => r.et, key: 'et', ph: '예: 15:30' },
      { name: '장소', type: 'text', get: (r) => r.place, key: 'place', ph: '예: 본관 3층' },
      { name: '대상', type: 'text', get: (r) => r.who, key: 'who', ph: '예: 중등 전체' }],
    icon: { '성격': '자동', '근거': '종류', '값표': { '학원': { '모양': 'flag' }, '학사': { '모양': 'cap' }, '할 일': { '모양': 'pen' }, '수업': { '모양': 'book' } } },   /* 아이콘 = 자동(종류 → 모양) */
    list: { pre: '날짜' }   /* 목록: 앞 칸 = 날짜 */
  }); }
  kindC() { return { '학원': ['#E1EAFB', '#2349A3'], '학사': ['#ECE3F8', '#5B3499'], '할 일': ['#FDEBD9', '#8A4A0B'], '수업': ['#DDF1E3', '#1E6B3A'] }; }
  schToday() { const d = new Date(), f = (n) => (n < 10 ? '0' : '') + n; return d.getFullYear() + '.' + f(d.getMonth() + 1) + '.' + f(d.getDate()); }
  schData0() {
    return [
      ['강사 회의', '학원', '2026.12.09', '', '10:00', '11:00', '본관 교무실', '강사 전체'], ['중2 수학 A반 보강', '수업', '2026.12.10', '', '16:00', '17:30', '본관 2강의실', '중2 수학 A반'],
      ['겨울방학 특강 설명회', '학원', '2026.12.12', '', '14:00', '15:30', '본관 3층', '중등 학부모'], ['기말고사 기간', '학사', '2026.12.07', '2026.12.11', '', '', '', '중 · 고등'],
      ['상담 주간', '학원', '2026.12.14', '2026.12.18', '', '', '상담실', '재원생 학부모'], ['2학기 성적 입력 마감', '할 일', '2026.12.16', '', '', '', '', '강사 전체'],
      ['신입생 레벨 테스트', '수업', '2026.12.19', '', '10:00', '12:00', '본관 1강의실', '신규 문의'], ['크리스마스 휴원', '학원', '2026.12.25', '', '', '', '', '전체'],
      ['송년 발표회', '학원', '2026.12.26', '', '15:00', '17:00', '본관 3층', '초 · 중등'], ['12월 리포트 보내기', '할 일', '2026.12.28', '', '', '', '', '재원생'],
      ['겨울방학', '학사', '2026.12.31', '2027.02.26', '', '', '', '중 · 고등'], ['12월 수강료 청구', '할 일', '2026.12.01', '', '', '', '', '재원생'],
      ['중1 영어 B반 보강', '수업', '2026.12.03', '', '17:00', '18:30', '본관 2강의실', '중1 영어 B반'],
      ['1학기 기말고사 기간', '학사', '2026.07.06', '2026.07.10', '', '', '', '중 · 고등'], ['여름방학 특강', '학원', '2026.07.27', '2026.08.14', '', '', '본관', '중등'],
      ['추석 연휴 휴원', '학원', '2026.09.24', '2026.09.27', '', '', '', '전체'], ['2학기 중간고사 기간', '학사', '2026.10.19', '2026.10.23', '', '', '', '중 · 고등']
    ].map(([name, kind, date, end, st, et, place, who]) => ({ k0: name, name, kind, date, end, st, et, place, who }));
  }
  schData() {
    const X = this.state.lx || {}, del = X.del || {}, ED = X.ed || {}, D = this.schData0(), T = this.schToday();
    (X.add || []).forEach((a) => D.push(Object.assign({}, a)));
    return D.filter((r) => (r.nid ? !del['nid:' + r.nid] : !del[r.name])).map((r) => { const o = ED[this.rowKey(r)], x = o ? Object.assign({}, r, o) : r; return Object.assign({}, x, { status: (x.end || x.date || T) < T ? '지난' : '다가오는' }); });
  }
  // 추가 = 다가오는 탭에 '새 일정' 한 줄(오늘)을 바로 넣고 보조창을 엶
  schAdd() {
    const S = this.state, at = this.addAt(), LX = JSON.parse(JSON.stringify(S.lx || {})), before = JSON.parse(JSON.stringify(S.lx || {}));
    this._nseq = (this._nseq || 0) + 1; const nid = 'n-' + Date.now().toString(36) + '-' + this._nseq, n = (LX.add || []).length + 1;
    LX.add = (LX.add || []).concat([Object.assign(this.HK().newRow(), { nid, name: '새 일정 ' + n })]);
    this.setState({ lx: LX, stab: at, mm: null, pop: null });
    const D = this.rows(); this.setState({ row: D.findIndex((r) => r.nid === nid), none: false, aside: true, dtab: 0 });
    this.notice('새 일정을 넣었습니다 · 표나 보조창에서 바로 고칩니다', before);
  }
  schEdBuild(r) { const ed = { key: this.rowKey(r), name: r.name || '', kind: r.kind || '', date: r.date || '', end: r.end || '', st: r.st || '', et: r.et || '', place: r.place || '', who: r.who || '' }; ed.orig = JSON.stringify(ed); return ed; }
  schEdCommit() { const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {}));
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: { name: String(e.name).trim(), kind: e.kind, date: e.date, end: e.end, st: e.st, et: e.et, place: e.place, who: e.who } });
    this.setState({ lx: LX, ed: null }); this.notice(String(e.name).trim() + ' 일정을 저장했습니다', before); }
  // ●일정
