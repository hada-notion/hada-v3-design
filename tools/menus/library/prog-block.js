  // ○진도 — 표준 페이지(261209 공통틀표): 기본 틀 + 공용 표(처음 보기 = 목록, 값 막대 = 진도율 퍼센트) + 진도 명세. 데이터 = 예시 + 브라우저 저장(lx)
  SPEC() { return this._spec || (this._spec = this.dashOn({
    noun: '진도', unit: '건', tn: '클래스', aside: { label: '진도 상세 서랍', tabs: ['정보', '진도 기록'], em: (r, c, tab) => (tab === '진도 기록' ? this.progEm(r) : null), head: (r) => ({ info: [r.book, r.unit] }), blocks: (r, c) => this.progBlocks(r, c) },   // 제목 열 = 클래스(한 줄 = 클래스 × 교재, 학생 개별은 예외 줄) · 현재 단원 · 진도율은 학습기록에서 읽음(대표 261211)
    stChips: { vals: ['다음', '진행 중', '완료', '사용 안 함'], now: this.progNow(), view: '진도', label: '단계' },   /* 상태는 탭이 아니라 칩(결정 R1) · 켜 둔 단계 = progNow 한 곳(현황 숫자와 같은 줄) */
    view: 2, cardAr: 1,   // 처음 보기 = 목록
    tabs: [
      { label: '진행 중', status: '진행 중', color: (this.optColOf('진도 단계', '진행 중') || ['', '#1E6B3A'])[1], empty: { add: true } },
      { label: '다음', status: '다음', color: (this.optColOf('진도 단계', '다음') || ['', '#2349A3'])[1], empty: { add: true } },
      { label: '사용 안 함', status: '사용 안 함', color: (this.optColOf('진도 단계', '사용 안 함') || ['', '#8A6D00'])[1], empty: { how: '이 학생이 안 쓰는 교재는 줄 메뉴 [사용 안 함으로 표시]로 여기에 둡니다(교재비에서 빠집니다)', go: [{ tab: '진행 중', label: '진행 중 진도 보러 가기' }] } },
      { label: '완료', status: '완료', color: (this.optColOf('진도 단계', '완료') || ['', '#6B6962'])[1], empty: { how: '진행 중 진도를 줄 메뉴 [완료로 이동]로 이동하면 여기로 옵니다', go: [{ tab: '진행 중', label: '진행 중 진도 보러 가기' }] } }],
    manual: { label: '진도 매뉴얼', at: [8, 1] },
    addTip: '진도는 학습기록에 나간 단원을 적으면 저절로 올라갑니다 · 여기서는 교재 줄과 단계만 생성합니다', mvText: '단계 칩에서 이동합니다', cardNote: '과목 색 표지',
    rows: () => this.progData(),
    cover: (r) => this.subC()[r.subject],
    hooks: {
      addRow: () => this.progAdd(), newRow: () => ({ stu: '', book: '', subject: '', unit: '', rate: 0, status: '다음' }),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => this.progEdBuild(r), edCommit: () => this.progEdCommit(),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.flash('진도는 여러 건 한 번에 추가를 아직 쓰지 않습니다'), nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.name, d.book, d.status], boxes: [['info', '기본 정보']],
      detail: (d, on) => on.info ? [{ title: '기본 정보', rows: [['클래스', d.name], ['개별 학생', d.stu], ['교재', d.book], ['현재 단원', d.unit], ['진도율', Math.round((d.rate || 0) * 100) + '%']].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [] },
    rowMenu: (r) => [{ label: r.status === '다음' ? '진행 중으로 시작' : r.status === '진행 중' ? '완료로 이동' : '진행 중으로 되돌리기', sub: '', d: 'M21 8v13H3V8M1 3h22v5H1zM10 12h4', pick: () => this.progMove(r) }].concat(r.status !== '사용 안 함' ? [{ label: '사용 안 함으로 표시', sub: '이 학생은 안 씀 — 교재비에서 빠집니다', d: 'M18 6L6 18M6 6l12 12', pick: () => this.progMove(r, '사용 안 함') }] : []),
    rowAct: () => {},
    cols: [
      { name: '교재', type: 'sel', ref: true, get: (r) => r.book, key: 'book', ph: '교재', cfix: '과목' },
      { name: '현재 단원', type: 'text', get: (r) => r.unit, key: 'unit', ph: '학습기록에서 올라갑니다 · 잘못 올랐으면 여기서 고치세요' },
      { name: '진도율', type: 'num', ratio: true, get: (r) => (r.rate == null || r.rate === '' ? '' : Math.round(r.rate * 100) + '%'), key: 'rate', ro: true, ph: '학습기록에서', bar: 'p' },   /* ratio = 값 0~1(1 = 100%) → 목록 값 막대에서 퍼센트를 고를 수 있음 */
      { name: '개별 학생', type: 'text', get: (r) => r.stu, key: 'stu', ph: '비우면 클래스 전체' }],
    chart: { x: '클래스', y: '진도율', kind: 'hbar' },   /* 차트 보기 처음 값: 클래스별 진도율 평균(퍼센트) */
  list: { pre: '', val: '진도율', lm: 'p' }   /* 목록: 처음부터 값 막대 = 진도율 · 퍼센트 */
  }, this.progDash(), this.progDashM())); }
  // 현황(총괄 261211): 진행 중·다음·완료 + 진도가 더딘 반. 클래스별 진도율 막대는 공용 값 막대 차트가 나오면 바꿈(그동안 목록)
  progDash() { return { first: true, t: '현황', line: { t: '{클래스}', s: '{교재} · {현재 단원}', b: '{진도율}', rules: [{ when: { '현재 단원': '' }, set: { s: '{교재} · 단원 전' } }] },   /* 단원이 비면 '단원 전'(더딘 반 카드 · 드릴과 같은 글) */
    kpi: [
      { t: '진행 중', u: '건', ink: '#1E6B3A', now: { src: 'self', where: { 상태: '진행 중' }, agg: 'count' }, sub: '학습기록으로 올라가는 중', drill: true },
      { t: '다음', u: '건', ink: '#2349A3', now: { src: 'self', where: { 상태: '다음' }, agg: 'count' }, sub: '곧 시작할 교재', subZero: '대기 중인 진도가 없습니다', drill: true },
      { t: '진도 목록', u: '건', span: 6, now: { src: 'self', where: { 상태: this.progNow() }, agg: 'count' }, sub: '다음 · 진행 중 · 완료 {n}건은 단계 칩에서 켭니다', vals: { n: { src: 'self', where: { 상태: '완료' }, agg: 'count' } }, drill: true }],   /* 진도 탭 수와 같은 줄(단계 칩 처음 값 progNow) */
    cards: [
      { id: 'lb-p1', type: 'list', grp: 0, span: 2, t: '클래스별 진도율', sub: '{n}건 · 진행 중', max: 12, none: '진행 중인 진도가 없습니다', src: 'self', where: { 상태: '진행 중' } },
      { id: 'lb-p2', type: 'chart', grp: 0, span: 1, t: '영역별 진도', x: '영역', src: 'self', where: { 상태: this.progNow() }, kinds: ['hbar', 'pie'], kind: 'hbar' },   /* 과목은 잘게 나뉘어 영역(설정 › 옵션 과목의 소속)으로 묶음 */
      { id: 'lb-p3', type: 'list', grp: 0, span: 1, t: '진도가 더딘 반', sub: '{n}건 · 진도율 30% 미만', max: 8, none: '더딘 진도가 없습니다', src: 'slow' }] }; }
  progDashM() { const slow = () => this.progData().filter((r) => r.status === '진행 중' && (Number(r.rate) || 0) < 0.3);
    return { t: '진도', unit: '건', cols: [{ name: '클래스', type: 'sel', get: (r) => r.name }, { name: '교재', type: 'sel', get: (r) => r.book }, { name: '과목', type: 'sel', get: (r) => r.subject }, { name: '영역', type: 'sel', get: (r) => this.progArea(r.subject) }, { name: '현재 단원', type: 'text', get: (r) => r.unit }, { name: '진도율', type: 'text', get: (r) => Math.round((r.rate || 0) * 100) + '%' }, { name: '개별 학생', type: 'text', get: (r) => r.stu }], rows: () => this.progData(),
      extra: { slow: { t: '진도가 더딘 반', unit: '건', rows: slow, cols: [{ n: '클래스', k: 'text', get: (r) => r.name }, { n: '상태', k: 'opt', get: (r) => r.status }], line: (r) => ({ t: r.name, s: r.book + ' · ' + (r.unit || '단원 전'), b: Math.round((r.rate || 0) * 100) + '%', dot: '#B4231F' }) } } }; }
  progNow() { return ['다음', '진행 중']; }   /* 처음 켜 둔 단계(단계 칩 now · 현황 '진도 목록' 숫자가 함께 읽음) */
  // 과목 → 영역: 옵션 읽기 optSubjInfo(subj-pick)가 조립돼 있으면 그것, 없으면 옵션 과목 줄의 소속(p) · 옵션 처음 값
  progArea(s) { if (!s) return ''; if (this.optSubjInfo) { const i = this.optSubjInfo(s); return (i && i.cat) || ''; } const m = this.optRows('과목').find((x) => String(x.n) === String(s)), d = (this.OPTD()['과목'] || []).find((x) => x[0] === s); return String((m && m.p) || (d && d[1]) || ''); }
  progData0() { return []; }   /* 예시는 tools/menus/library/seed-prog.js(체험 데이터) */
  // 줄 계산 = 공용 lib-seed.js progRowsX(홈 같은 다른 화면도 progRows()로 같은 값을 읽음 — 계산 한 벌)
  progData() { return this.progRowsX(this.state.lx || {}); }
  // 추가 = 단계 칩에서 '새 진도' 한 줄(제목 = 클래스 이름 — 이름 칸에서 고름)
  progAdd() {
    const S = this.state, at = this.addAt(), LX = JSON.parse(JSON.stringify(S.lx || {})), before = JSON.parse(JSON.stringify(S.lx || {}));
    this._nseq = (this._nseq || 0) + 1; const nid = 'n-' + Date.now().toString(36) + '-' + this._nseq, n = (LX.add || []).length + 1;
    LX.add = (LX.add || []).concat([Object.assign(this.HK().newRow(), { nid, name: '새 클래스 ' + n, status: this.scAddStatus() || '다음' })]);
    this.setState({ lx: LX, stab: at, mm: null, pop: null });
    const D = this.rows(); this.setState({ row: D.findIndex((r) => r.nid === nid), none: false, aside: true, dtab: 0 });
    this.notice('새 진도를 추가했습니다 · 클래스 이름과 교재를 고르세요', before);
  }
  progMove(r, force) { const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), to = force || (r.status === '다음' ? '진행 중' : r.status === '진행 중' ? '완료' : '진행 중');
    LX.mv = Object.assign({}, LX.mv || {}, { [this.rowKey(r)]: to }); this.setState({ lx: LX }); this.notice(r.name + this.josa(r.name, '을', '를') + ' ' + to + '으로 이동했습니다', before); }
  progEdBuild(r) { const ed = { key: this.rowKey(r), name: r.name || '', stu: r.stu || '', book: r.book || '', unit: r.unit || '' }; ed.orig = JSON.stringify(ed); return ed; }
  progEdCommit() { const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {}));
    const o0 = JSON.parse(e.orig || '{}'), pos = String(e.unit == null ? '' : e.unit).trim(), moved = pos !== String(o0.unit || '').trim() && pos !== '', ent = { name: String(e.name).trim(), stu: e.stu, book: e.book };
    if (moved) ent.pos = pos; else if (((LX.ed || {})[e.key] || {}).pos != null) ent.pos = LX.ed[e.key].pos;
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: ent });
    this.setState({ lx: LX, ed: null }); this.notice(moved ? String(e.name).trim() + ' 진도 위치를 ' + pos + '(으)로 고쳤습니다 · 학습기록은 그대로입니다' : String(e.name).trim() + ' 진도를 저장했습니다', before); }
  // 보조창 블록 = 공용 부품: 속성 묶음(기본 정보 — 열 전부, 누르면 표 칸 수정)
  progBlocks(r, c) { const P = this.SPEC();
    return { secs: this.asSecs([{ title: '기본 정보', rows: P.cols.filter((col) => col.name !== P.tn).map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })) }], c, 0) }; }
  // 보조창 '진도 기록' = 이 클래스 · 교재의 학습기록 줄(수업 메뉴가 원본 — 읽기만)
  progEm(r) { const pk = this.rowKey(r), L = this.progRecs(r).map((a, i) => ({ k0: 'pr' + i, name: a.c4 || '(단원 없음)', day: a.c2, stu: a.c0, body: a.c4 })), mx = 1;
    return { id: 'progrec', pk, menu: { at: '#/수업/학습기록', f: [['수업', '이다', r.name], ['교재', '이다', r.book]].concat(r.stu ? [['학생', '이다', r.stu]] : []) },   /* progRecs와 같은 조건(클래스 × 교재 · 예외 학생) */ t: (r.name || '클래스') + ' 진도 기록', unit: '회', kinds: ['list', 'table'], rows: () => L, key: (x) => x.k0, none: '학습기록에 나간 단원이 없습니다',
      line: (x) => ({ t: x.name, s: [x.day, x.stu].filter(Boolean).join(' · ') }),
      cols: [{ h: '나간 단원', v: (x) => x.name }, { h: '날짜', v: (x) => x.day, w: '96px' }, { h: '학생', v: (x) => x.stu, w: '80px', hide: 1 }],
      detail: (x) => [['나간 단원', x.name], ['날짜', x.day], ['학생', x.stu]], perm: { add: false, edit: false } }; }
  // ●진도
