  // ○진도 — 표준 페이지(261209 공통틀표): 기본 틀 + 공용 표(처음 보기 = 목록, 값 막대 = 진도율 퍼센트) + 진도 명세. 데이터 = 예시 + 브라우저 저장(lx)
  SPEC() { return this._spec || (this._spec = {
    noun: '진도', unit: '건', tn: '학생', aside: { label: '진도 상세 서랍', tabs: ['정보', '이 학생 진도'], em: (r, c, tab) => (tab === '이 학생 진도' ? this.progEm(r) : null), head: (r) => ({ info: [r.cls, r.book] }), blocks: (r, c) => this.progBlocks(r, c) },   // 제목 열 = 학생(같은 학생이 교재마다 한 줄)
    view: 2, cardAr: 1,   // 처음 보기 = 목록
    tabs: [
      { label: '진행 중', status: '진행 중', color: '#1E6B3A', empty: { add: true } },
      { label: '다음', status: '다음', color: '#2349A3', empty: { add: true } },
      { label: '끝남', status: '끝남', color: '#6B6962', empty: { how: '진행 중 진도를 줄 메뉴 [끝남으로 이동]로 이동하면 여기로 옵니다', go: [{ tab: '진행 중', label: '진행 중 진도 보러 가기' }] } }],
    manual: { label: '진도 매뉴얼', at: [8, 1] },
    addTip: '진행 중 탭에서 추가합니다', mvText: '진행 중 탭으로 이동해 추가합니다', cardNote: '과목 색 표지',
    rows: () => this.progData(),
    cover: (r) => this.subC()[r.subject],
    hooks: {
      addRow: () => this.progAdd(), newRow: () => ({ stu: '', cls: '', book: '', subject: '', unit: '', rate: 0, how: '단원 순서', status: '진행 중' }),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => this.progEdBuild(r), edCommit: () => this.progEdCommit(),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.flash('진도는 여러 건 한 번에 추가를 아직 쓰지 않습니다'), bkVals: () => {}, nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.stu, d.book, d.status], boxes: [['info', '기본 정보']],
      detail: (d, on) => on.info ? [{ title: '기본 정보', rows: [['학생', d.stu], ['클래스', d.cls], ['교재', d.book], ['현재 단원', d.unit], ['진도율', Math.round((d.rate || 0) * 100) + '%'], ['진도 방식', d.how]].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [] },
    rowMenu: (r) => [{ label: r.status === '끝남' ? '진행 중으로 되돌리기' : '끝남으로 이동', sub: '', d: 'M21 8v13H3V8M1 3h22v5H1zM10 12h4', pick: () => this.progMove(r) }],
    rowAct: () => {},
    cols: [
      { name: '클래스', type: 'sel', get: (r) => r.cls, key: 'cls', ph: '클래스' },
      { name: '교재', type: 'sel', get: (r) => r.book, key: 'book', ph: '교재', chip: (r) => this.subC()[r.subject] },
      { name: '현재 단원', type: 'text', get: (r) => r.unit, key: 'unit', ph: '예: 3단원 일차방정식' },
      { name: '진도율', type: 'num', ratio: true, get: (r) => (r.rate == null || r.rate === '' ? '' : Math.round(r.rate * 100) + '%'), key: 'rate', ph: '예: 40%', bar: 'p' },   /* ratio = 값 0~1(1 = 100%) → 목록 값 막대에서 퍼센트를 고를 수 있음 */
      { name: '진도 방식', type: 'sel', get: (r) => r.how, key: 'how', ph: '단원 순서' }],
    chart: { x: '클래스', y: '진도율', kind: 'hbar' },   /* 차트 보기 처음 값: 클래스별 진도율 평균(퍼센트) */
  list: { pre: '', val: '진도율', lm: 'p' }   /* 목록: 처음부터 값 막대 = 진도율 · 퍼센트 */
  }); }
  subC() { return { '수학': ['#E1EAFB', '#2349A3'], '영어': ['#FDEBD9', '#8A4A0B'], '국어': ['#DDF1E3', '#1E6B3A'], '과학': ['#D8F0EE', '#14625D'] }; }
  progData0() {
    return [
      ['한하린', '중등 수학 A', '개념서 중등 수학 1-2', '수학', '5단원 일차방정식', 0.42, '단원 순서', '진행 중'],
      ['오도윤', '중등 수학 B', '문제집 중등 수학 2-1', '수학', '7단원 연립방정식', 0.7, '단원 순서', '진행 중'],
      ['윤서아', '중등 수학 A', '유형서 중등 수학 1-1', '수학', '3단원 정수와 유리수', 0.21, '선택 단원', '진행 중'],
      ['강지호', '중등 영어 A', '영어 교과서 중2', '영어', 'Lesson 4', 0.5, '단원 순서', '진행 중'],
      ['문유나', '중등 영어 B', '영어 문법 3', '영어', '2단원 시제', 0.13, '단원 순서', '진행 중'],
      ['서시우', '중등 영어 A', '영어 어휘 기본', '영어', 'Day 17', 0.85, '단원 순서', '진행 중'],
      ['한하린', '중등 국어', '국어 독해 기본', '국어', '6단원 설명문', 0.6, '선택 단원', '진행 중'],
      ['오도윤', '중등 과학', '과학 중2 개념', '과학', '2단원 전기', 0.25, '단원 순서', '진행 중'],
      ['윤서아', '중등 수학 A', '문제집 중등 수학 1-2', '수학', '1단원', 0, '단원 순서', '다음'],
      ['강지호', '중등 영어 A', '영어 어휘 기본', '영어', 'Day 1', 0, '단원 순서', '다음'],
      ['문유나', '중등 수학 B', '유형서 중등 수학 2-2', '수학', '12단원', 1, '단원 순서', '끝남'],
      ['서시우', '중등 국어', '국어 독해 기본', '국어', '10단원', 1, '선택 단원', '끝남']
    ].map(([stu, cls, book, subject, unit, rate, how, status]) => { const name = stu; return { k0: name + ' · ' + book, name, stu, cls, book, subject, unit, rate, how, status }; });
  }
  progData() {
    const X = this.state.lx || {}, del = X.del || {}, ED = X.ed || {}, MV = X.mv || {}, D = this.progData0();
    (X.add || []).forEach((a) => D.push(Object.assign({ status: '진행 중' }, a))); this.dupFix(D, X);
    return D.filter((r) => !this.isDel(r, del)).map((r) => { const k = this.rowKey(r), o = ED[k], st = MV[k]; return (o || st) ? Object.assign({}, r, o || {}, st ? { status: st } : {}) : r; });
  }
  // 추가 = 지금 탭(끝남이면 진행 중)에 '새 진도' 한 줄을 바로 넣고 보조창을 엶
  progAdd() {
    const S = this.state, at = this.addAt(), LX = JSON.parse(JSON.stringify(S.lx || {})), before = JSON.parse(JSON.stringify(S.lx || {}));
    this._nseq = (this._nseq || 0) + 1; const nid = 'n-' + Date.now().toString(36) + '-' + this._nseq, n = (LX.add || []).length + 1;
    LX.add = (LX.add || []).concat([Object.assign(this.HK().newRow(), { nid, name: '새 학생 ' + n })]);
    this.setState({ lx: LX, stab: at, mm: null, pop: null });
    const D = this.rows(); this.setState({ row: D.findIndex((r) => r.nid === nid), none: false, aside: true, dtab: 0 });
    this.notice('새 진도를 추가했습니다 · 표나 보조창에서 바로 수정합니다', before);
  }
  progMove(r) { const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), to = r.status === '끝남' ? '진행 중' : '끝남';
    LX.mv = Object.assign({}, LX.mv || {}, { [this.rowKey(r)]: to }); this.setState({ lx: LX }); this.notice(r.name + this.josa(r.name, '을', '를') + ' ' + to + '으로 이동했습니다', before); }
  progEdBuild(r) { const ed = { key: this.rowKey(r), name: r.name || '', stu: r.stu || '', cls: r.cls || '', book: r.book || '', unit: r.unit || '', rate: r.rate == null ? '' : String(Math.round(r.rate * 100)), how: r.how || '' }; ed.orig = JSON.stringify(ed); return ed; }
  progEdCommit() { const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), p = String(e.rate || '').replace(/[^0-9.]/g, '');
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: { name: String(e.name).trim(), stu: e.stu, cls: e.cls, book: e.book, unit: e.unit, rate: p === '' ? '' : Math.max(0, Math.min(1, Number(p) / 100)), how: e.how } });
    this.setState({ lx: LX, ed: null }); this.notice(String(e.name).trim() + ' 진도를 저장했습니다', before); }
  // 보조창 블록 = 공용 부품: 속성 묶음(기본 정보 — 열 전부, 누르면 표 칸 고치기)
  progBlocks(r, c) { const P = this.SPEC();
    return { secs: this.asSecs([{ title: '기본 정보', rows: P.cols.filter((col) => col.name !== P.tn).map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })) }], c, 0) }; }
  // 보조창 '이 학생 진도' = 진도 표를 이 학생으로 거른 끼워 넣는 보기(차트 = 진도율 · 목록)
  progEm(r) { const pk = this.rowKey(r), L = this.progData().filter((x) => x.stu === r.stu), pc = (x) => Math.round((x.rate || 0) * 100) + '%', SC = { '진행 중': '#1E6B3A', '다음': '#2349A3', '끝남': '#6B6962' };
    return { id: 'progstu', pk, t: (r.stu || '학생') + ' 진도', unit: '권', kinds: ['chart', 'list', 'table'], rows: () => L, key: (x) => this.rowKey(x), none: '진도가 없습니다',
      line: (x) => ({ t: x.book || '교재 없음', s: [x.cls, x.unit].filter(Boolean).join(' · '), b: x.status, bBg: (SC[x.status] || '#6B6962') + '1F', bInk: SC[x.status] || '#6B6962', dot: SC[x.status] }),
      bar: (x) => ({ t: x.book || '교재 없음', s: [x.cls, x.unit, x.status].filter(Boolean).join(' · '), v: x.rate || 0, lab: pc(x) }),
      cols: [{ h: '교재', v: (x) => x.book }, { h: '진도율', v: pc, w: '64px' }, { h: '상태', v: (x) => x.status, w: '64px', hide: 1 }, { h: '클래스', v: (x) => x.cls, hide: 2 }],
      detail: (x) => [['학생', x.stu, !!x.em], ['클래스', x.cls, !!x.em], ['교재', x.book], ['현재 단원', x.unit], ['진도율', pc(x)], ['진도 방식', x.how], ['상태', x.status]],
      add: { t: '진도 추가', go: () => this.emAdd('progstu', pk, { stu: r.stu, name: r.stu, cls: r.cls }) }, perm: { add: true, edit: true } }; }
  // ●진도
