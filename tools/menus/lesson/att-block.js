  // ○출결 — 표준 체크 페이지(261209 공통틀표): 기본 틀 + 공용 표(처음 보기 = 체크 · 수업별 묶음) + 출결 명세. 데이터 = 예시 + 브라우저 저장(lx)
  //   규칙 = C-P18: 상태 미체크 · 출석 · 지각 · 결석 4가지, 보강은 상태가 아니라 꼬리표, 누를 때마다 그 학생 한 칸만 저장, 학부모 알림은 보내지 않음(알림톡은 담당자가 따로 누름)
  //   수정 = 그 반 담당 강사 · 조교(실장 읽기) — 예시는 다른 선생님 반 한 줄을 읽기 전용으로 보여 줌. 출결 줄은 여기서 만들지 않음(수업에 학생이 들어오면 생김)
  SPEC() { return this._spec || (this._spec = this.dashOn({
    noun: '출결', unit: '명', tn: '학생',
    aside: { label: '출결 상세 서랍', tabs: ['정보', '이 학생 출결'], em: (r, c, tab) => (tab === '이 학생 출결' ? this.attEm(r) : null), head: (r) => ({ info: [r.lesson, r.date, r.att || '미체크'] }), blocks: (r, c) => ({ secs: this.asSecs([{ title: '기본 정보', rows: this.SPEC().cols.map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })) }], c, 0) }) },
    view: 6,   // 처음 보기 = 체크
    group: ['수업'],   // 처음 묶음 = 수업별(묶음 제목 오른쪽에 그 수업 합계)
    noAll: true,
    period: { col: '날짜', units: { '출결': 'day' }, label: '출결 날짜' },   /* 탭은 하나 + 날짜 선택(대표 261211 · 오늘 기본, ‹ 어제 · 내일 › · 오늘로) — 지난 날은 날짜를 옮겨 봄 · 미체크만 = 위 합계 칩 '미체크' */
    tabs: [
      { label: '출결', color: '⟦값:강조|글자⟧', empty: { how: '이 날 수업에 학생이 들어오면 출결 줄이 생깁니다', go: [{ menu: [7, 0], label: '수업 보러 가기' }] } }],
    manual: { label: '출결 매뉴얼', at: [8, 1] },
    // 서버 tables 답 그대로(서버 124b73c · 대표 확정 261209 — 예시 = 강사 · attendances, 원장 · 실장은 make · trash 가능) — 실제는 로그인한 사람마다 서버가 줌. make go는 모든 역할이 받음(goAlways)
    perm: { make: { v: '불가', why: '출결은 수업에서 생깁니다 — 수업에 학생이 들어오면 줄이 생깁니다', go: { label: '수업에서 생성 →', menu: ['수업', '수업'] } },   /* R3 출석(수업에서): 직접 생성 없음 — [+ 출결 추가] 대신 가는 곳 단추(261213 교차 검수 ⑦) */
      edit: { v: '일부', why: '맡은 가지가 아님 — 읽기만' }, trash: { v: '일부', why: '삭제할 수 없는 줄입니다(이미 삭제했거나 권한 없음).' }, trashKind: 'trash', cascade: ['learning_records', 'test_scores', 'homework_checks', 'routine_checks'] },
    addTip: '출결은 수업에서 생깁니다', mvText: '출결은 수업에서 생깁니다', cardNote: '출결 상태 색 표지',
    rows: () => this.attData(),
    cover: (r) => (this.attSt().find((s) => s.v === r.att) || { c: (this.optClr('기본') || ['#EFEEEB', '#4A4842']) }).c.slice(0, 2),
    check: { col: '출결', none: '미체크', states: this.attSt(), bulk: { label: '전원 출석', to: '출석' }, tag: (r) => (r.mk ? '보강' : ''), memo: '메모',
      can: (r) => (r.mine === false ? '배정 반 강사 · 조교만 수정합니다(' + r.tch + ' 반)' : true),
      when: { day: (r) => r.date, s: (r) => r.s, e: (r) => r.e, today: () => this.attDay(0) } },   /* 시간 기준(대표 261209 "지금 체크할 학생 · 놓친 것을 시간으로 빠르게") — 지금 수업 줄 = 옅은 파랑, 묶음 꼬리표 놓침 · 완료 · 예정, 섞이면 줄마다 지남(day = YYYY.MM.DD 글자, s · e = 소수 시간 예: 13.5) */
    hooks: {
      addRow: () => this.flash('출결은 여기서 생성하지 않습니다 · 수업 일정에서 학생을 추가하면 생깁니다'), newRow: () => ({}),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => this.attEdBuild(r), edCommit: () => this.attEdCommit(),
      ckSet: (list, P) => this.attCkSet(list, P),   /* 체크 보기 값 넣기 — 알림 없이 한 번에 저장(저장됨 표시는 공용 표) */
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.flash('출결은 여러 줄 한 번에 추가를 쓰지 않습니다'), nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.lesson, d.date, d.att || '미체크'], boxes: [['info', '기본 정보']],
      detail: (d, on) => on.info ? [{ title: '기본 정보', rows: [['수업', d.lesson], ['날짜', d.date], ['학교', d.school], ['학년', d.grade], ['출결', d.att || '미체크'], ['메모', d.memo]].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [] },
    rowMenu: () => [],
    rowAct: () => {},
    cols: [
      { name: '수업', type: 'text', get: (r) => r.lesson },   /* 주 부모(수업)는 변경 불가 — 저장 열쇠 없음 */
      { name: '학교', type: 'text', get: (r) => r.school },
      { name: '학년', type: 'text', get: (r) => r.grade },
      { name: '출결', type: 'sel', get: (r) => r.att, key: 'att', ph: '출결', cfix: '출결', chip: (r) => (this.attSt().find((s) => s.v === r.att) || { c: (this.optClr('기본') || ['#EFEEEB', '#4A4842']) }).c.slice(0, 2) },
      { name: '메모', type: 'text', get: (r) => r.memo, key: 'memo', ph: '예: 병결 연락 받음' }],
    xcols: [{ name: '날짜', type: 'date', get: (r) => r.date }]
  }, { t: '현황', periods: [], months: 6, groups: [], grid: { cols: 3, gap: 16, cardH: 280, max: 12 }, fmt: {}, tok: {}, unit: '명',
    kpi: [
      { t: '오늘 출석', u: '명', ink: '#1E6B3A', now: { src: 'self', agg: 'count', where: { 날짜: '$today', 출결: ['출석', '지각'] } }, sub: '지각 {n}명 포함', vals: { n: { src: 'self', agg: 'count', where: { 날짜: '$today', 출결: '지각' } } } },
      { t: '오늘 결석', u: '명', ink: '#9B2C20', now: { src: 'self', agg: 'count', where: { 날짜: '$today', 출결: '결석' } }, sub: '보강 표에 보강 필요로 생깁니다', subZero: '결석 없음' },
      { t: '오늘 미체크', u: '명', ink: '#8A4A0B', now: { src: 'self', agg: 'count', where: { 날짜: '$today', 출결: '미체크' } }, subZero: '모두 체크했습니다' },
      { t: '오늘 출석률', u: '%', now: { op: 'pct', a: { src: 'self', agg: 'count', where: { 날짜: '$today', 출결: ['출석', '지각'] } }, b: { src: 'self', agg: 'count', where: { 날짜: '$today', 출결: ['출석', '지각', '결석'] } } }, sub: '체크한 {n}명 중 {p}명 출석', subZero: '아직 체크한 출결이 없습니다', vals: { n: { src: 'self', agg: 'count', where: { 날짜: '$today', 출결: ['출석', '지각', '결석'] } }, p: { src: 'self', agg: 'count', where: { 날짜: '$today', 출결: ['출석', '지각'] } } } }],
    cards: [
      { id: 'c-a1', grp: 0, span: 2, t: '수업별 출결', sub: '명', x: '수업', src: 'self', where: { 날짜: '$today' }, kinds: ['hbar', 'pie'], kind: 'hbar' },
      { id: 'c-a2', type: 'list', grp: 0, span: 2, t: '결석 · 미체크', sub: '{n}명 · 오늘', none: '결석이나 미체크가 없습니다', src: 'self', where: { 날짜: '$today', 출결: ['결석', '미체크'] }, line: { t: '{학생}', s: '{수업}', b: '{출결}', dot: '#B4231F' }, cols: [{ h: '학생', col: '학생' }, { h: '수업', col: '수업' }, { h: '출결', col: '출결' }] }] },
    { cols: [{ name: '학생', type: 'text', get: (r) => r.name }, { name: '수업', type: 'text', get: (r) => String(r.lesson || '').replace(/^\S+\s/, '') }, { name: '날짜', type: 'text', get: (r) => String(r.date || '').replace(/\./g, '-') }, { name: '출결', type: 'opt', get: (r) => r.att || '미체크' }] })); }
  attSt() { const o = (n, f) => { const x = this.optBy ? this.optBy(n) : null; return x ? [x.bg, x.ink, x.dot] : f; }; return [{ v: '출석', sym: '✓', c: o('초록', ['#DDF1E3', '#1E6B3A', '#2E9E57']) }, { v: '지각', sym: '!', c: o('주황', ['#FDEBD9', '#8A4A0B', this.OPTPAL0()[3][5]]) }, { v: '결석', sym: '×', c: o('빨강', ['#FBE4E1', '#9B2C20', '#D8483A']) }]; }   /* 색 = 옵션 팔레트 이름 조회 optBy([바탕, 글자, 점]) — 없으면 옛 값 · 대표 261211 */
  attData() {
    const X = this.state.lx || {}, del = X.del || {}, ED = X.ed || {}, D = this.attData0(), T = this.attDay(0);
    this.dupFix(D, X);   /* 사본(줄 메뉴) */
    return D.filter((r) => !this.isDel(r, del)).map((r) => { const o = ED[this.rowKey(r)], x = o ? Object.assign({}, r, o) : r; return Object.assign({}, x, { status: x.date < T ? '지난' : '오늘' }); });
  }
  attCkSet(list, P) {   /* {칸 이름: 값} → LX.ed[열쇠] 한 번에(출결 · 메모) */
    const K = { '출결': 'att', '메모': 'memo' }, LX = JSON.parse(JSON.stringify(this.state.lx || {})); LX.ed = Object.assign({}, LX.ed || {});
    list.forEach((r) => { const k = this.rowKey(r), o = Object.assign({}, LX.ed[k] || {}); Object.keys(P).forEach((n) => { if (K[n]) o[K[n]] = P[n]; }); LX.ed[k] = o; });
    this.setState({ lx: LX }); }
  attEdBuild(r) { const ed = { key: this.rowKey(r), name: r.name || '', att: r.att || '', memo: r.memo || '' }; ed.orig = JSON.stringify(ed); return ed; }
  attEdCommit() { const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    const r = this.rows().find((x) => this.rowKey(x) === e.key); if (r && r.mine === false) { this.setState({ ed: null }); this.flash('배정 반 강사 · 조교만 수정합니다(' + r.tch + ' 반)'); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), ok = ['', '출석', '지각', '결석'].includes(e.att) ? e.att : (r ? r.att : '');
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: Object.assign({}, (LX.ed || {})[e.key] || {}, { att: ok, memo: e.memo }) });
    this.setState({ lx: LX, ed: null }); this.notice(String(e.name).trim() + ' 출결을 저장했습니다', before); }
  // 보조창 '이 학생 출결' = 출결 표를 이 학생으로 거른 끼워 넣는 보기(체크 · 캘린더), 값 넣기 = 표와 같은 hooks.ckSet, 권한 = 줄의 mine(배정 반만)
  attEm(r) { const pk = this.rowKey(r), dd = (x) => String(x.date || '').replace(/\./g, '-'), ST = this.attSt(), AC = {}; ST.forEach((s) => { AC[s.v] = s.c[1]; });
    const L = this.attData().filter((x) => x.name === r.name).sort((a, b) => (dd(a) < dd(b) ? 1 : dd(a) > dd(b) ? -1 : (a.s || 0) - (b.s || 0)));
    return { id: 'attstu', pk, base: dd(r) || undefined, t: (r.name || '학생') + ' 출결', unit: '회', kinds: ['check', 'cal'], rows: () => L, key: (x) => this.rowKey(x), none: '출결이 없습니다',
      line: (x) => { const ls = String(x.lesson || '').replace(/^\S+\s/, '').split(' · '); return { t: (+dd(x).slice(5, 7)) + '/' + (+dd(x).slice(8, 10)) + ' ' + (ls[0] || ''), s: [ls.slice(1).join(' · '), x.mk ? '보강' : '', x.memo].filter(Boolean).join(' · '), dot: AC[x.att] || '#CFCCC5' }; },
      check: { t: '출결', opts: ST.map((s) => [s.v, s.c[1]]), get: (x) => x.att, set: (x, v) => this.HK().ckSet([x], { '출결': v }), can: (x) => x.mine !== false },
      date: (x) => dd(x), dot: (x) => AC[x.att] || '#CFCCC5', leg: ST.map((s) => ({ t: s.v, c: s.c[1] })).concat([{ t: '미체크', c: '#CFCCC5' }]),
      detail: (x) => [['학생', x.name], ['수업', x.lesson], ['날짜', x.date], ['메모', x.memo]], perm: { add: false, edit: true }, note: '다른 강사 반 줄은 흐리게 — 배정 반 강사 · 조교만 수정합니다.' }; }
  // ●출결
