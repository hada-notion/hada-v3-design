  // ○라이브러리 — 표준 카드 페이지(261208 공통틀표): 기본 틀 + 공용 표(처음 보기 = 카드) + 라이브러리 명세. 데이터 = 예시 + 브라우저 저장(lx)
  SPEC() { return this._spec || (this._spec = this.dashOn({
    noun: '교재', unit: '권', tn: '교재', aside: { label: '교재 상세 서랍', tabs: ['정보', '같은 과목'], em: (r, c, tab) => (tab === '같은 과목' ? this.libEm(r) : null), head: (r) => ({ info: [r.subject, r.grade, r.pub] }), blocks: (r, c) => this.libBlocks(r, c) },   // 보조창 = 공용 틀 · 배지는 상태 열(badge) 색
    stChips: { vals: ['쓰는 중', '보관'], now: ['쓰는 중'], view: '교재', label: '상태' },   /* 상태는 탭이 아니라 칩(결정 R1) */
    view: 1, cardAr: 2,   // 처음 보기 = 카드 · 표지 = 세로 3:4(책)
    tabs: [
      { label: '쓰는 중', status: '쓰는 중', color: '#1E6B3A', empty: { add: true } },
      { label: '보관', status: '보관', color: '#6B6962', empty: { how: '쓰는 중 교재를 줄 메뉴 [보관으로 이동]로 이동하면 여기로 옵니다', go: [{ tab: '쓰는 중', label: '쓰는 중 교재 보러 가기' }] } }],
    manual: { label: '라이브러리 매뉴얼', at: [8, 1] },
    addTip: '쓰는 중 탭에서 추가합니다', mvText: '쓰는 중 탭으로 이동해 추가합니다', cardNote: '과목 색 표지 · 최소 폭을 지키며 열 수가 맞춰짐',
    rows: () => this.libData(),
    cover: (r) => this.subC()[r.subject],   // 카드 표지 색 = 과목 색
    hooks: {
      addRow: () => this.libAdd(), imgSet: (r, u) => this.libImg(r, u), icoSet: (r, k) => this.libIco(r, k), newRow: () => ({ subject: '', grade: '', pub: '', units: '', cls: '', kind: '', sch: [], status: '쓰는 중' }),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => this.libEdBuild(r), edCommit: () => this.libEdCommit(),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.flash('교재는 여러 권 한 번에 추가를 아직 쓰지 않습니다'), bkVals: () => {}, nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.subject, d.grade, d.status], boxes: [['info', '기본 정보']],
      detail: (d, on) => on.info ? [{ title: '기본 정보', rows: [['과목', d.subject], ['학년', d.grade], ['출판사', d.pub], ['단원 수', d.units], ['쓰는 클래스', d.cls], ['교재 유형', d.kind], ['교과서 학교', d.sch]].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [] },
    rowMenu: (r) => [{ label: r.img ? '표지 그림 변경' : '표지 그림 업로드', sub: '', d: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M8.5 9.5h.01', pick: () => this.imgPick(r) }]
      .concat(r.img ? [{ label: '표지 그림 제거', sub: '', d: 'M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14', pick: () => this.libImg(r, null) }] : [])
      .concat([{ label: r.status === '보관' ? '쓰는 중으로 되돌리기' : '보관으로 이동', sub: '', d: 'M21 8v13H3V8M1 3h22v5H1zM10 12h4', pick: () => this.libMove(r) }]),
    rowAct: () => {},
    cols: [
      { name: '과목', type: 'sel', get: (r) => r.subject, key: 'subject', ph: '과목', chip: (r) => this.subC()[r.subject] },
      { name: '학년', type: 'sel', ref: true, get: (r) => r.grade, key: 'grade', ph: '예: 중1' },
      { name: '쓰는 클래스', type: 'text', get: (r) => r.cls, key: 'cls', ph: '예: 중등 수학 A' },
      { name: '단원 수', type: 'num', get: (r) => (r.units === '' || r.units == null ? '' : r.units + '단원'), key: 'units', ph: '예: 12', cardPre: '' },
      { name: '교재 유형', type: 'sel', get: (r) => r.kind, key: 'kind', opts: () => this.optNames('교재 유형'), chip: (r) => this.optColOf('교재 유형', r.kind) || ['#EFEEEB', '#4A4842'], ph: '교재 유형' },
      { name: '출판사', type: 'sel', ref: true, get: (r) => r.pub, key: 'pub', ph: '출판사 이름' },
      { name: '교과서 학교', type: 'msel', opts: () => this.libSchL().map((x) => ({ id: x.id, name: x.name, inUse: x.inUse !== false })), get: (r) => this.libSchGet(r), key: 'sch', ph: '예: 하다중학교, 새봄중학교' },
      { name: '들인 날', type: 'date', get: (r) => r.got, key: 'got', ph: '예: 2026.03.02' },
      { name: '표지', type: 'img', get: (r) => r.img || '', key: 'img' }],
    cardImg: '표지',   /* 카드 표지 그림 = 표지 칸(없으면 과목 색 표지) */
    icon: { '성격': '원본', '모양': 'book', '그림': '표지' },   /* 아이콘 = 원본(사람이 고름) · 처음 모양 책 · 눌러서 다른 모양이나 표지 그림으로 */
    chart: { x: '과목' },   /* 차트 보기 처음 값: 과목별 교재 수 */
  list: { pre: '', badge: (r) => (r.status === '보관' ? ['보관', (this.optClr('기본') || ['#EFEEEB'])[0]] : null) }   /* 목록: 처음엔 앞 칸 없음(A) · 보관 교재만 배지 */
  }, this.libDash(), this.libDashM())); }
  // 현황(총괄 261211): 쓰는 중·보관 + 유형별 + 최근 들인 것. 교과서 화면도 같은 블록에서 만들어져 같은 모양(줄 = 그 화면 줄)
  libDash() { return { first: true, t: '현황', line: { t: '{교재}', s: '{과목} · {교재 유형}', b: '{상태}' },
    kpi: [
      { t: '쓰는 중', u: '권', ink: '#1E6B3A', now: { src: 'self', where: { 상태: '쓰는 중' }, agg: 'count' }, sub: '지금 수업에 쓰는 것', drill: true },
      { t: '보관', u: '권', now: { src: 'self', where: { 상태: '보관' }, agg: 'count' }, sub: '지금은 안 쓰는 것', subZero: '보관한 것이 없습니다', drill: true },
      { t: '전체', u: '권', span: 6, now: { src: 'self', agg: 'count' } }],
    cards: [
      { id: 'lb-b1', type: 'chart', grp: 0, span: 1, t: '유형별', x: '교재 유형', src: 'self', kinds: ['pie', 'hbar'], kind: 'pie' },
      { id: 'lb-b2', type: 'chart', grp: 0, span: 1, t: '과목별', x: '과목', src: 'self', kinds: ['hbar', 'pie'], kind: 'hbar' },
      { id: 'lb-b3', type: 'list', grp: 0, span: 2, t: '최근에 들인 것', sub: '{n}권', max: 8, none: '들인 것이 없습니다', src: 'self', where: { 상태: '쓰는 중' }, sort: ['-들인 날'] }] }; }
  libDashM() { return { t: '교재', unit: '권', rows: () => this.rows().filter((r) => !r.draft),
    cols: [{ name: '교재', type: 'text', get: (r) => r.name }, { name: '과목', type: 'sel', get: (r) => r.subject }, { name: '교재 유형', type: 'sel', get: (r) => r.kind }, { name: '들인 날', type: 'date', get: (r) => r.got }, { name: '교과서 학교', type: 'sel', get: (r) => this.libSchGet(r) }] }; }
  libData() { return this.libDataX(this.state.lx || {}); }   /* 데이터 = tools/std/lib-seed.js(학교 화면도 같이 씀) */
  // 아이콘 고르기(공용 표 hooks.icoSet — 'book' 같은 모양 이름 · 'img' 표지 그림 · '' 처음 모양) · 되돌리기 가능
  libIco(r, k) { const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), key = this.rowKey(r); LX.ico = Object.assign({}, LX.ico || {});
    if (k) LX.ico[key] = k; else delete LX.ico[key]; this.setState({ lx: LX }); this.notice((r.name || '교재') + ' 아이콘을 변경했습니다', before); }
  // 표지 그림 넣기 · 빼기(공용 표 hooks.imgSet — 그림은 공용 표가 줄여서 넘김) · 되돌리기 가능
  libImg(r, u) { const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), k = this.rowKey(r); LX.img = Object.assign({}, LX.img || {});
    if (u) LX.img[k] = u; else delete LX.img[k]; this.setState({ lx: LX, mm: null }); this.notice((r.name || '교재') + ' 표지 그림을 ' + (u ? (r.img ? '변경했습니다' : '업로드했습니다') : '뺐습니다'), before); }
  // 추가 = 쓰는 중 탭에 '새 교재' 한 줄을 바로 넣고 보조창을 엶(새 줄 기본값 = 명세 newRow)
  libAdd() {
    const S = this.state, at = this.addAt(), LX = JSON.parse(JSON.stringify(S.lx || {})), before = JSON.parse(JSON.stringify(S.lx || {}));
    this._nseq = (this._nseq || 0) + 1; const nid = 'n-' + Date.now().toString(36) + '-' + this._nseq, n = (LX.add || []).length + 1;
    LX.add = (LX.add || []).concat([Object.assign(this.HK().newRow(), { nid, name: '새 교재 ' + n, status: this.scAddStatus() || '쓰는 중' })]);
    this.setState({ lx: LX, stab: at, mm: null, pop: null });
    const D = this.rows(); this.setState({ row: D.findIndex((r) => r.nid === nid), none: false, aside: true, dtab: 0 });
    this.notice('새 교재를 추가했습니다 · 표나 보조창에서 바로 수정합니다', before);
  }
  libMove(r) { const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), to = r.status === '보관' ? '쓰는 중' : '보관';
    LX.mv = Object.assign({}, LX.mv || {}, { [this.rowKey(r)]: to }); this.setState({ lx: LX }); this.notice(r.name + this.josa(r.name, '을', '를') + ' ' + to + (to === '보관' ? '으로' : '으로') + ' 이동했습니다', before); }
  // 칸 값(읽기) = 저장한 id 배열을 지금 학교 이름들로 바꿔 보임 — 이름이 바뀌어도 id로 이어지고, 표 칩 · 보조창 · 차트가 모두 이름으로 읽음(저장은 id 그대로)
  libSchGet(r) { const L = this.libSchL(); return this.libSchIds(r.sch).map((i) => (L.find((s) => s.id === i) || {}).name || i); }
  libEdBuild(r) { const ed = { key: this.rowKey(r), name: r.name || '', subject: r.subject || '', grade: r.grade || '', pub: r.pub || '', units: r.units == null ? '' : String(r.units), cls: r.cls || '', kind: r.kind || '', sch: Array.isArray(r.sch) ? r.sch.slice() : this.libSchIds(r.sch) }; ed.orig = JSON.stringify(ed); return ed; }
  libEdCommit() { const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), u = String(e.units || '').replace(/[^0-9]/g, '');
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: { name: String(e.name).trim(), subject: e.subject, grade: e.grade, pub: e.pub, units: u === '' ? '' : Number(u), cls: e.cls, kind: e.kind || '', sch: this.libSchIds(e.sch) } });
    this.setState({ lx: LX, ed: null }); this.notice(String(e.name).trim() + ' 정보를 저장했습니다', before); }
  // 보조창 블록 = 공용 부품: 그림(표지) + 속성 묶음(기본 정보 — 그림 아닌 열 전부, 누르면 표 칸 고치기)
  libBlocks(r, c) { const P = this.SPEC(), D = this.imgDrop(r);
    return { img: { title: '표지 그림', src: r.img || '', alt: (r.name || '') + ' 표지', pick: () => this.imgPick(r), del: () => this.libImg(r, null), drop: D },
      secs: this.asSecs([{ title: '기본 정보', rows: P.cols.filter((col) => col.type !== 'img' && col.name !== P.tn).map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })) }, { title: '관련 자료', rows: this.libRelRows(r) }], c, 0) }; }
  // 보조창 '같은 과목' = 교재 표를 이 교재 과목으로 거른 끼워 넣는 보기(목록 · 표 · 차트 = 단원 수)
  libEm(r) { const pk = this.rowKey(r), L = this.libData().filter((x) => x.subject === r.subject && this.rowKey(x) !== pk), mx = Math.max(1, ...L.map((x) => +x.units || 0)), C = this.subC()[r.subject] || (this.optClr('기본') || ['#EFEEEB', '#6B6962']);
    return { id: 'libsub', pk, t: (r.subject || '과목 없음') + ' 교재', unit: '권', kinds: ['list', 'table', 'chart'], rows: () => L, key: (x) => this.rowKey(x), none: '같은 과목 교재가 없습니다',
      line: (x) => ({ t: x.name, s: [x.grade, x.cls || '쓰는 반 없음'].filter(Boolean).join(' · '), b: x.status, bBg: (x.status === '보관' ? (this.optClr('기본') || ['#EFEEEB', '#4A4842']) : (this.optClr('초록') || ['#DDF1E3', '#1E6B3A']))[0], bInk: (x.status === '보관' ? (this.optClr('기본') || ['#EFEEEB', '#4A4842']) : (this.optClr('초록') || ['#DDF1E3', '#1E6B3A']))[1], dot: C[1] }),
      cols: [{ h: '교재', v: (x) => x.name }, { h: '학년', v: (x) => x.grade, w: '56px' }, { h: '단원', v: (x) => (x.units ? x.units + '개' : ''), w: '56px', hide: 1 }, { h: '쓰는 반', v: (x) => x.cls, hide: 2 }],
      bar: (x) => ({ t: x.name, s: [x.grade, x.cls || '쓰는 반 없음'].filter(Boolean).join(' · '), v: (+x.units || 0) / mx, lab: (x.units || 0) + '단원' }),
      detail: (x) => [['교재', x.name], ['과목', x.subject, !!x.em], ['학년', x.grade], ['출판사', x.pub], ['단원', x.units], ['쓰는 반', x.cls], ['상태', x.status]],
      add: { t: '교재 추가', go: () => this.emAdd('libsub', pk, { subject: r.subject }) }, perm: { add: true, edit: true } }; }
  // 정보 탭 '관련 자료' 묶음 = 자료(라이브러리 › 자료 · 자료실 저장 hada-v3-files) 중 태그에 이 교재 이름을 적은 것(읽기만 — 연결은 자료의 태그 칸에서)
  libRelRows(r) { let M = []; try { const v = JSON.parse(localStorage.getItem('hada-v3-files') || '[]'); M = Array.isArray(v) ? v : []; } catch (e) { }
    const L = M.filter((m) => String(m.tags || '').split(/\s*,\s*/).indexOf(r.name) >= 0).map((m) => ({ id: 'rel-' + m.id, k: m.name || '자료', v: '파일 ' + (m.files || []).length + '개' }));
    return L.length ? L : [{ id: 'rel-none', k: '연결된 자료', v: '없음 · 자료의 태그에 교재 이름을 적으면 보입니다' }]; }
  // ●라이브러리
