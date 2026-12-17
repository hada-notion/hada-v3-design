  // ── 진도 덧붙임 — 일반 표 + 단계 칩 + 현황(명세 prog) 위에 얹는 것만: 단계 색 · 빈 화면 안내 · 칸 선언(교재 · 값 막대) · 줄 메뉴 · 보조창 '진도 기록' 탭 · 진도 계산 연결(lib-seed.js progRowsX). 옛 손글 블록 prog-block.js(261213 지움) ──
  progNow() { return ['다음', '진행 중']; }   /* 처음 켜 둔 단계(명세 stChips.now · 현황 '진도 목록' 숫자와 같은 줄) */
  plZT() { return [{ tab: '진도 기록', em: (r) => this.progEm(r) }]; }
  plRowMenu(r) { return this.progRowMenu(r); }
  plColX(n) {
    const X = { '교재': { get: (r) => r.book, key: 'book', ph: '교재', ref: true, cfix: '과목' },
      '현재 단원': { get: (r) => r.unit, key: 'unit', ph: '학습기록에서 올라갑니다 · 잘못 올랐으면 여기서 고치세요' },
      '진도율': { get: (r) => (r.rate == null || r.rate === '' ? '' : Math.round(r.rate * 100) + '%'), key: 'rate', ro: true, ph: '학습기록에서', ratio: true, bar: 'p' },   /* ratio = 값 0~1(1 = 100%) → 목록 값 막대에서 퍼센트를 고를 수 있음 */
      '개별 학생': { get: (r) => r.stu, key: 'stu', ph: '비우면 클래스 전체' } };
    return X[n] || null; }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(), P = this.PS(), ST = (n, fb) => (this.optColOf('진도 단계', n) || ['', fb])[1];
    const color = { '진행 중': ST('진행 중', this.optClr('초록')[1]), '다음': ST('다음', this.optClr('파랑')[1]), '사용 안 함': ST('사용 안 함', this.optClr('노랑')[1]), '완료': ST('완료', this.optClr('기본')[1]) };
    const go = [{ tab: '진행 중', label: '진행 중 진도 보러 가기' }], how = { '사용 안 함': '이 학생이 안 쓰는 교재는 줄 메뉴 [사용 안 함으로 표시]로 여기에 둡니다(교재비에서 빠집니다)', '완료': '진행 중 진도를 줄 메뉴 [완료로 이동]로 이동하면 여기로 옵니다' };
    s.tabs = s.tabs.map((t) => Object.assign({}, t, { color: color[t.label], empty: how[t.label] ? { how: how[t.label], go } : { add: true } }));
    s.cardAr = 1; s.addTip = '진도는 학습기록에 나간 단원을 적으면 저절로 올라갑니다 · 여기서는 교재 줄과 단계만 생성합니다'; s.mvText = '단계 칩에서 이동합니다'; s.cardNote = '과목 색 표지';
    s.rows = () => this.progData(); s.cover = (r) => this.subC()[r.subject];
    s.aside.head = (r) => ({ info: [r.book, r.unit] });   /* 제목 열 = 클래스(한 줄 = 클래스 × 교재, 학생 개별은 예외 줄) · 현재 단원 · 진도율은 학습기록에서 읽음(대표 261211) */
    s.hooks = Object.assign({}, s.hooks, { addRow: () => this.progAdd(), newRow: () => ({ stu: '', book: '', subject: '', unit: '', rate: 0, status: '다음' }), edBuild: (r) => this.progEdBuild(r), edCommit: () => this.progEdCommit(), bkOpen: () => this.flash('진도는 여러 건 한 번에 추가를 아직 쓰지 않습니다') });
    s.print = { sens: /$^/, warn: '', sub: (d) => [d.name, d.book, d.status], boxes: [['info', '기본 정보']],
      detail: (d, on) => on.info ? [{ title: '기본 정보', rows: [['클래스', d.name], ['개별 학생', d.stu], ['교재', d.book], ['현재 단원', d.unit], ['진도율', Math.round((d.rate || 0) * 100) + '%']].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [] };
    s.rowAct = () => {};
    s.chart = { x: '클래스', y: '진도율', kind: 'hbar' };   /* 차트 보기 처음 값: 클래스별 진도율 평균(퍼센트) */
    s.list = { pre: '', val: '진도율', lm: 'p' };   /* 목록: 처음부터 값 막대 = 진도율 · 퍼센트 */
    const pct = (r) => Math.round((r.rate || 0) * 100) + '%', slow = () => this.progData().filter((r) => r.status === '진행 중' && (Number(r.rate) || 0) < 0.3);
    const K = [this.optClr('초록')[1], this.optClr('파랑')[1]];
    s.dash = this.dashTable(Object.assign({}, P.dash, { kpi: P.dash.kpi.map((k, i) => (K[i] ? Object.assign({}, k, { ink: K[i] }) : k)) }), { t: P.title, unit: P.unit, rows: () => this.progData(),
      cols: [{ name: '클래스', type: 'sel', get: (r) => r.name }, { name: '교재', type: 'sel', get: (r) => r.book }, { name: '과목', type: 'sel', get: (r) => r.subject }, { name: '영역', type: 'sel', get: (r) => this.progArea(r.subject) }, { name: '현재 단원', type: 'text', get: (r) => r.unit }, { name: '진도율', type: 'text', get: pct }, { name: '개별 학생', type: 'text', get: (r) => r.stu }],
      extra: { slow: { t: '진도가 더딘 반', unit: '건', rows: slow, cols: [{ n: '클래스', k: 'text', get: (r) => r.name }, { n: '상태', k: 'opt', get: (r) => r.status }], line: (r) => ({ t: r.name, s: r.book + ' · ' + (r.unit || '단원 전'), b: pct(r), dot: this.optClr('빨강')[1] }) } } });   /* 현황: 클래스별 진도율 막대는 공용 값 막대 차트가 나오면 바꿈(그동안 목록) */
    return (this._spX = s); }
  // 과목 → 영역: 옵션 읽기 optSubjInfo(subj-pick)가 조립돼 있으면 그것, 없으면 옵션 과목 줄의 소속(p) · 옵션 처음 값
  progArea(s) { if (!s) return ''; if (this.optSubjInfo) { const i = this.optSubjInfo(s); return (i && i.cat) || ''; } const m = this.optRows('과목').find((x) => String(x.n) === String(s)), d = ((this.optD0 ? this.optD0() : this.OPTD())['과목'] || []).find((x) => x.n === s); return String((m && m.p) || (d && d.p) || ''); }
  // 줄 계산 = 공용 lib-seed.js progRowsX(홈 같은 다른 화면도 progRows()로 같은 값을 읽음 — 계산 한 벌). 예시는 tools/menus/library/seed-prog.js(체험 데이터)
  progData() { return this.progRowsX(this.state.lx || {}); }
  progRowMenu(r) { return [{ label: r.status === '다음' ? '진행 중으로 시작' : r.status === '진행 중' ? '완료로 이동' : '진행 중으로 되돌리기', sub: '', d: 'M21 8v13H3V8M1 3h22v5H1zM10 12h4', pick: () => this.progMove(r) }].concat(r.status !== '사용 안 함' ? [{ label: '사용 안 함으로 표시', sub: '이 학생은 안 씀 — 교재비에서 빠집니다', d: 'M18 6L6 18M6 6l12 12', pick: () => this.progMove(r, '사용 안 함') }] : []); }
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
  // 보조창 '진도 기록' = 이 클래스 · 교재의 학습기록 줄(수업 메뉴가 원본 — 읽기만)
  progEm(r) { const pk = this.rowKey(r), L = this.progRecs(r).map((a, i) => ({ k0: 'pr' + i, name: a.c4 || '(단원 없음)', day: a.c2, stu: a.c0, body: a.c4 }));
    return { id: 'progrec', pk, menu: { at: '#/수업/학습기록', f: [['수업', '이다', r.name], ['교재', '이다', r.book]].concat(r.stu ? [['학생', '이다', r.stu]] : []) },   /* progRecs와 같은 조건(클래스 × 교재 · 예외 학생) */ t: (r.name || '클래스') + ' 진도 기록', unit: '회', kinds: ['list', 'table'], rows: () => L, key: (x) => x.k0, none: '학습기록에 나간 단원이 없습니다',
      line: (x) => ({ t: x.name, s: [x.day, x.stu].filter(Boolean).join(' · ') }),
      cols: [{ h: '나간 단원', v: (x) => x.name }, { h: '날짜', v: (x) => x.day, w: '96px' }, { h: '학생', v: (x) => x.stu, w: '80px', hide: 1 }],
      detail: (x) => [['나간 단원', x.name], ['날짜', x.day], ['학생', x.stu]], perm: { add: false, edit: false } }; }
