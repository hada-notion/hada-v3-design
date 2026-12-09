  // ○출결 — 표준 체크 페이지(261209 공통틀표): 기본 틀 + 공용 표(처음 보기 = 체크 · 수업별 묶음) + 출결 명세. 데이터 = 예시 + 브라우저 저장(lx)
  //   규칙 = C-P18: 상태 미체크 · 출석 · 지각 · 결석 4가지, 보강은 상태가 아니라 꼬리표, 누를 때마다 그 학생 한 칸만 저장, 학부모 알림은 보내지 않음(알림톡은 담당자가 따로 누름)
  //   고치기 = 그 반 담당 강사 · 조교(실장 읽기) — 예시는 다른 선생님 반 한 줄을 읽기 전용으로 보여 줌. 출결 줄은 여기서 만들지 않음(수업에 학생이 들어오면 생김)
  SPEC() { return this._spec || (this._spec = {
    noun: '출결', unit: '명', tn: '학생',
    aside: { label: '출결 상세 서랍', tabs: ['정보', '이 학생 출결'], em: (r, c, tab) => (tab === '이 학생 출결' ? this.attEm(r) : null), head: (r) => ({ info: [r.lesson, r.date, r.att || '미체크'] }), blocks: (r, c) => ({ secs: this.asSecs([{ title: '기본 정보', rows: this.SPEC().cols.map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })) }], c, 1) }) },
    view: 6,   // 처음 보기 = 체크
    group: ['수업'],   // 처음 묶음 = 수업별(묶음 제목 오른쪽에 그 수업 합계)
    noAll: true,
    tabs: [
      { label: '오늘', status: '오늘', color: '#2F4FA8', empty: { how: '오늘 수업에 학생이 들어오면 출결 줄이 생깁니다', go: [{ menu: [3, 2], label: '수업 일정에서 학생 추가' }] } },
      { label: '지난', status: '지난', color: '#6B6962', empty: { how: '지난 수업 출결이 여기로 옵니다', go: [{ tab: '오늘', label: '오늘 출결 보러 가기' }] } }],
    manual: { label: '출결 매뉴얼', at: [8, 1] },
    // 서버 tables 답 그대로(서버 124b73c · 대표 확정 261209 — 예시 = 강사 · attendances, 원장 · 실장은 make · trash 가능) — 실제는 로그인한 사람마다 서버가 줌. make go는 모든 역할이 받음(goAlways)
    perm: { make: { v: '일부', why: '생성할 수 없는 줄 — 맡은 가지가 아님 — 읽기만', go: { label: '수업에서 생성 →', menu: ['수업', '수업 일정'] } },
      edit: { v: '일부', why: '맡은 가지가 아님 — 읽기만' }, trash: { v: '일부', why: '삭제할 수 없는 줄이에요(이미 삭제했거나 권한 없음).' }, trashKind: 'trash', cascade: ['learning_records', 'test_scores', 'homework_checks', 'routine_checks'] },
    addTip: '출결은 수업에서 생깁니다', mvText: '출결은 수업에서 생깁니다', cardNote: '출결 상태 색 표지',
    rows: () => this.attData(),
    cover: (r) => (this.attSt().find((s) => s.v === r.att) || { c: ['#EFEEEB', '#4A4842'] }).c.slice(0, 2),
    check: { col: '출결', none: '미체크', states: this.attSt(), bulk: { label: '전원 출석', to: '출석' }, tag: (r) => (r.mk ? '보강' : ''), memo: '메모',
      can: (r) => (r.mine === false ? '배정 반 강사 · 조교만 수정합니다(' + r.tch + ' 반)' : true),
      when: { day: (r) => r.date, s: (r) => r.s, e: (r) => r.e, today: () => this.attDay(0) } },   /* 시간 기준(대표 261209 "지금 체크할 학생 · 놓친 것을 시간으로 빠르게") — 지금 수업 줄 = 옅은 파랑, 묶음 꼬리표 놓침 · 끝남 · 예정, 섞이면 줄마다 지남(day = YYYY.MM.DD 글자, s · e = 소수 시간 예: 13.5) */
    hooks: {
      addRow: () => this.flash('출결은 여기서 생성하지 않습니다 · 수업 일정에서 학생을 추가하면 생깁니다'), newRow: () => ({}),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => this.attEdBuild(r), edCommit: () => this.attEdCommit(),
      ckSet: (list, P) => this.attCkSet(list, P),   /* 체크 보기 값 넣기 — 알림 없이 한 번에 저장(저장됨 표시는 공용 표) */
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.flash('출결은 여러 줄 한 번에 추가를 쓰지 않습니다'), bkVals: () => {}, nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.lesson, d.date, d.att || '미체크'], boxes: [['info', '기본 정보']],
      detail: (d, on) => on.info ? [{ title: '기본 정보', rows: [['수업', d.lesson], ['날짜', d.date], ['학교', d.school], ['학년', d.grade], ['출결', d.att || '미체크'], ['메모', d.memo]].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [] },
    rowMenu: () => [],
    rowAct: () => {},
    cols: [
      { name: '수업', type: 'text', get: (r) => r.lesson },   /* 주 부모(수업)는 변경 불가 — 저장 열쇠 없음 */
      { name: '학교', type: 'text', get: (r) => r.school },
      { name: '학년', type: 'text', get: (r) => r.grade },
      { name: '출결', type: 'sel', get: (r) => r.att, key: 'att', ph: '출결', chip: (r) => (this.attSt().find((s) => s.v === r.att) || { c: ['#EFEEEB', '#4A4842'] }).c.slice(0, 2) },
      { name: '메모', type: 'text', get: (r) => r.memo, key: 'memo', ph: '예: 병결 연락 받음' }],
    xcols: [{ name: '날짜', type: 'date', get: (r) => r.date }]
  }); }
  attSt() { return [{ v: '출석', sym: '✓', c: ['#DDF1E3', '#1E6B3A', '#2E9E57'] }, { v: '지각', sym: '!', c: ['#FDEBD9', '#8A4A0B', '#C9721A'] }, { v: '결석', sym: '×', c: ['#FBE4E1', '#9B2C20', '#D8483A'] }]; }   /* C-P18 01 색 [바탕, 글자, 동그라미] */
  attDay(o) { const d = new Date(), x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (o || 0)), f = (n) => (n < 10 ? '0' : '') + n; return x.getFullYear() + '.' + f(x.getMonth() + 1) + '.' + f(x.getDate()); }
  attData0() {
    const T = this.attDay(0), Y = this.attDay(-1), L = [];
    const n0 = new Date(), h = Math.min(20, Math.max(12, n0.getHours())), hm = (x) => { const H = Math.floor(x), M = Math.round((x - H) * 60); return (H < 10 ? '0' : '') + H + ':' + (M < 10 ? '0' : '') + M; };   /* 예시 시각 = 지금 기준(끝난 수업 · 진행 중 · 예정이 늘 보이게) */
    const add = (s0, len, name, date, tch, mine, list) => { const lesson = hm(s0) + ' · ' + name; list.forEach(([nm, grade, att, memo, mk]) => L.push({ k0: date + '|' + name + '|' + nm, name: nm, school: ['한빛중', '새솔중', '가람중'][(nm.charCodeAt(1) || 0) % 3], grade, att: att || '', memo: memo || '', mk: !!mk, lesson: date.slice(5) + ' ' + lesson, date, tch, mine, s: s0, e: s0 + len })); };
    add(h - 2.5, 1.5, '중2 수학 A반', T, '양선생', true, [['윤서진', '중2', '출석'], ['김하나', '중2', '출석'], ['박서준', '중2', '지각', '버스 늦음'], ['이도윤', '중2', '결석', '병결 연락 받음'], ['홍지민', '중3', '', '12월 3일 결석분', 1], ['고하준', '중2'], ['서시우', '중2', '출석'], ['김서연', '중2', '출석']]);
    add(h - 0.5, 1.5, '중1 영어 B반', T, '양선생', true, [['정예린', '중1', '출석'], ['최민호', '중1'], ['한소율', '중1'], ['오지후', '중1'], ['문채원', '중1']]);
    add(h + 2, 1, '중3 영어 C반', T, '양선생', true, [['강다은', '중3'], ['류태오', '중3'], ['신유나', '중3'], ['조하람', '중3']]);
    add(16, 1.5, '중2 수학 A반', Y, '양선생', true, [['윤서진', '중2', '출석'], ['김하나', '중2', '출석'], ['박서준', '중2', '지각', '버스 늦음'], ['이도윤', '중2', '결석', '병결 연락 받음'], ['고하준', '중2'], ['서시우', '중2', '출석'], ['김서연', '중2', '출석']]);
    add(19, 1, '중3 영어 C반', Y, '박선생', false, [['강다은', '중3', '출석'], ['류태오', '중3', '출석'], ['신유나', '중3', '결석', '가족 여행'], ['조하람', '중3', '출석']]);
    return L;
  }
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
