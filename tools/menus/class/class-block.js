  // ○클래스 — 표준 표 페이지(261210 대표 "클래스부터 하나씩"): 기본 틀 + 공용 표 + 클래스 명세. 한 줄 = 클래스 하나. 데이터 = 브라우저 저장(lx) + 공용 시간표 저장(tt-store) + 공용 등록 저장(hada-v3-enr)
  //   원본 칸: 이름 · 교과 · 학년 · 담당 강사 · 정원 · 수강료(월) · 개강일 · 종강일. 계산 칸(읽기만): 시간표(공용 시간표 줄을 묶음) · 재원(수강 중 등록 수) · 상태(탭 = 개강일 · 종강일 · 오늘).
  //   정규 수업은 모두 클래스 기반(1:1도 클래스) — 보강만 클래스 없이라 이 표에 없음. 시간표 줄은 수업 › 시간표에서 고침(보조창은 보여 주기만).
  //   보조창 = 정보 · 재원 명단(끼워 넣는 보기, 학생 > 수강관리 등록 줄). 종강하기 = 줄 메뉴(오늘로 종강일 + 공용 시간표 줄도 오늘로 끝냄, 되돌리기 가능)
  SPEC() { return this._spec || (this._spec = {
    noun: '클래스', unit: '개', tn: '클래스', noBulk: true,
    aside: { label: '클래스 상세 서랍', tabs: ['정보', '시간표', '수강 학생'], em: (r, c, tab) => (tab === '수강 학생' ? this.clStuEm(r) : tab === '시간표' ? this.clTtEm(r) : null), head: (r) => ({ info: [r.subj, r.grade, r.tch].filter(Boolean) }), blocks: (r, c) => this.clBlocks(r, c) },
    view: 0,
    stChips: { vals: ['운영 중', '개강 예정', '종강'], now: ['운영 중', '개강 예정'], view: '클래스', label: '상태' },   /* R1: 상태 탭 → 칩(기본 = 지금 할 것) */
    tabs: [
      { label: '운영 중', status: '운영 중', color: '#1E6B3A', empty: { add: true } },
      { label: '개강 예정', status: '개강 예정', color: '#2349A3', empty: { how: '개강일이 오늘보다 뒤인 클래스가 여기로 옵니다', go: [{ tab: '운영 중', label: '운영 중 클래스 보러 가기' }] } },
      { label: '종강', status: '종강', color: '#6B6962', empty: { how: '종강일이 지난 클래스가 여기로 옵니다', go: [{ tab: '운영 중', label: '운영 중 클래스 보러 가기' }] } }],
    manual: { label: '클래스 매뉴얼', at: [8, 1] },
    // 현황(대시보드, 기획서 3장): 이 화면 줄이 원천 self · 정원 대비 재원 = 반마다 막대 2개(정원 · 재원) · 강사별 반 수. 기획 문서 = 결과\메뉴기획\6-클래스-대시선언-261211.md
    chartTab: '현황', chartFirst: true,
    dash: this.dashTable({
      line: { t: '{name}', s: '재원 {재원} / 정원 {정원}명', b: '{상태}' },
      kpi: [
        { t: '운영 중', u: '개', drill: true, ink: '#1E6B3A', now: { src: 'self', where: { 상태: '운영 중' }, agg: 'count' }, sub: '재원 {n}명', vals: { n: { src: 'self', where: { 상태: '운영 중' }, agg: 'sum', col: '재원' } } },
        { t: '개강 예정', u: '개', drill: true, ink: '#2349A3', now: { src: 'self', where: { 상태: '개강 예정' }, agg: 'count' }, sub: '곧 열 반' },
        { t: '종강', u: '개', span: 6, drill: true, now: { src: 'self', where: { 상태: '종강' }, agg: 'count' }, sub: '다시 열 때 복사' }],
      cards: [
        { id: 'c1', type: 'chart', grp: 0, span: 2, t: '정원 대비 재원', x: '클래스', vals: ['재원', '정원'], src: 'self', kinds: ['bar', 'hbar'], kind: 'bar' },
        { id: 'c2', type: 'chart', grp: 0, span: 1, t: '담당 강사별 반 수', x: '담당 강사', src: 'self', kinds: ['hbar', 'bar'], kind: 'hbar' },
        { id: 'c3', type: 'list', grp: 0, span: 1, t: '곧 개강 · 곧 종강', sub: '{n}개', max: 8, none: '2주 안에 바뀌는 반이 없습니다', src: 'soon' },
        { id: 'c4', type: 'list', grp: 0, span: 2, t: '빈자리 있는 반', sub: '{n}개', max: 8, none: '모든 반이 정원입니다', src: 'open' },
        { id: 'w1', type: 'cal', grp: 0, span: 2, view: '주간', src: ['수업'], t: '이번 주 시간표', go: [6, 2] }] },
    { t: '클래스', unit: '개', cols: [
      { name: '클래스', type: 'sel', get: (r) => r.name }, { name: '교과', type: 'sel', get: (r) => r.subj }, { name: '학년', type: 'sel', get: (r) => r.grade },
      { name: '담당 강사', type: 'sel', get: (r) => r.tch }, { name: '재원', type: 'num', get: (r) => Number(r.n) || 0 }, { name: '정원', type: 'num', get: (r) => Number(r.cap) || 0 },
      { name: '개강일', type: 'date', get: (r) => r.sd }, { name: '종강일', type: 'date', get: (r) => r.edd }], rows: () => this.clData(),
      extra: (() => {
        const T = this.today(), dd = (s) => { const a = String(s || '').replace(/\./g, '-').split('-').map(Number); return a.length === 3 && a[0] ? Math.round((new Date(a[0], a[1] - 1, a[2]) - new Date(T + 'T00:00:00')) / 864e5) : null; };
        const base = [{ n: '클래스', k: 'text', get: (r) => r.name }, { n: '상태', k: 'opt', get: (r) => r.status }];
        const lines = (f) => () => this.clData().filter(f);
        return {
          soon: { t: '곧 개강 · 곧 종강', unit: '개', rows: lines((r) => (r.status === '개강 예정' && dd(r.sd) != null && dd(r.sd) <= 14) || (r.status === '운영 중' && dd(r.edd) != null && dd(r.edd) >= 0 && dd(r.edd) <= 14)), cols: base,
            line: (r) => ({ t: r.name, s: r.status === '개강 예정' ? '개강 ' + String(r.sd || '').replace(/-/g, '.') : '종강 ' + String(r.edd || '').replace(/-/g, '.'), b: r.status, dot: '#8DABE8' }) },
          open: { t: '빈자리 있는 반', unit: '개', rows: lines((r) => r.status !== '종강' && r.cap && r.n < r.cap), cols: base,
            line: (r) => ({ t: r.name, s: (r.cap - r.n) + '자리 남음 · ' + r.n + '/' + r.cap + '명', b: r.status, dot: '#8DABE8' }) },
          wk: { t: '이번 주 시간표', unit: '회', cols: base.concat([{ n: '요일', k: 'opt', get: (r) => r.day }]),
            rows: () => { const W = '일월화수목금토', cn = (k) => this.clsNm(k); return this.ttL().filter((x) => (!x.from || String(x.from).replace(/\./g, '-') <= T) && (!x.to || String(x.to).replace(/\./g, '-') >= T)).map((x) => ({ name: cn(x.cls) + ' ' + x.day, status: x.s + '–' + x.e, day: x.day, room: x.room, o: W.indexOf(x.day) * 1440 + (parseInt(String(x.s).slice(0, 2), 10) || 0) * 60 + (parseInt(String(x.s).slice(3, 5), 10) || 0) })).sort((a, b) => ((a.o + 6 * 1440) % (7 * 1440)) - ((b.o + 6 * 1440) % (7 * 1440))); },
            line: (r) => ({ t: r.name, s: r.room || '', b: r.status, dot: '#8DABE8' }) } }; })() }),
    addTip: '운영 중 탭에서 추가합니다(개강일은 오늘)', mvText: '운영 중 탭으로 추가합니다', cardNote: '상태 색 표지',
    rows: () => this.clData(),
    cover: (r) => ({ '운영 중': (this.optClr('초록') || ['#DDF1E3', '#1E6B3A']), '개강 예정': (this.optClr('파랑') || ['#E1EAFB', '#2349A3']), '종강': (this.optClr('기본') || ['#EFEEEB', '#6B6962']) }[r.status] || (this.optClr('기본') || ['#EFEEEB', '#6B6962'])),
    hooks: {
      addRow: () => this.clAdd(), newRow: () => ({}),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => this.clEdBuild(r), edCommit: () => this.clEdCommit(),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.flash('클래스는 한 개씩 추가합니다'), bkVals: () => {}, nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.subj, d.grade, d.status], boxes: [['info', '기본 정보'], ['tt', '시간표']],
      detail: (d, on) => [].concat(on.info ? [{ title: '기본 정보', rows: [['교과', d.subj], ['학년', d.grade], ['담당 강사', d.tch], ['정원', d.cap], ['수강료(월)', d.fee], ['개강일', d.sd], ['종강일', d.edd], ['재원', d.n]].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [])
        .concat(on.tt ? [{ title: '시간표', rows: (d.ttl.length ? d.ttl : [['-', '', '', '']]).map((t) => ({ k: t[0] === '-' ? '-' : t[0] + '요일', v: t[0] === '-' ? '-' : [t[1] + '–' + t[2], t[3]].filter(Boolean).join(' · ') })) }] : []) },
    rowMenu: (r) => [].concat(r.status !== '종강' ? [{ label: '종강하기', sub: '오늘까지 · 내일부터 종강', d: 'M5 12h14M12 5l7 7-7 7', pick: () => this.clEnd(r) }] : []),
    rowAct: () => {},
    cols: [
      { name: '교과', type: 'sel', get: (r) => r.subj, key: 'subj', ph: '예: 수학', chip: (r) => this.clSubC()[r.subj] },
      { name: '학년', type: 'sel', ref: true, get: (r) => r.grade, key: 'grade', ph: '예: 중1' },
      { name: '담당 강사', type: 'sel', get: (r) => r.tch, key: 'tch', ph: '강사 이름', opts: () => this.clStaffNames() },
      { name: '색', type: 'sel', get: (r) => r.colorN || '', key: 'colorN', ph: '비우면 자동', opts: () => Object.keys(this.clColors()), chip: (r) => (r.colorN && this.clColors()[r.colorN] ? [this.clColors()[r.colorN] + '26', this.clColors()[r.colorN]] : false) },
      { name: '시간표', type: 'text', get: (r) => r.ttT },
      { name: '시즌', type: 'text', get: (r) => r.sea || '' },   /* 읽기 전용 — 시간표 줄이 고른 시즌이 따라옴(시즌은 수업 > 시간표에서만 고름) */
      { name: '재원', type: 'num', get: (r) => (r.n == null ? '' : r.n + '명') },
      { name: '정원', type: 'num', get: (r) => (r.cap === '' || r.cap == null ? '' : r.cap + '명'), key: 'cap', ph: '예: 8' },
      { name: '수강료(월)', type: 'num', get: (r) => (r.fee === '' || r.fee == null ? '' : Number(r.fee).toLocaleString('ko-KR') + '원'), key: 'fee', ph: '예: 320000' },
      { name: '개강일', type: 'date', get: (r) => r.sd, key: 'sd', ph: '예: 2027.03.02' },
      { name: '종강일', type: 'date', get: (r) => r.edd, key: 'edd', ph: '비우면 계속 운영' }],
    xcols: [],
    list: { pre: '', badge: (r) => (r.cap && r.n > r.cap ? ['정원 초과', (this.optClr('빨강') || ['#FBE3E1'])[0]] : null) }
  }); }
  // 클래스 색 = 이름 → 진한 색(저장 hada-v3-clscap[클래스].color = 진한 색 값, 비우면 공용 clsColor가 순서대로 자동)
  clColors() { return { '파랑': '#2F4FA8', '초록': '#1E6B3A', '주황': '#C2570C', '보라': '#8E3B9B', '청록': '#0F7B8A', '빨강': '#B3282D', '올리브': '#6B7A1E', '갈색': '#A8742A' }; }
  clSubC() { return { '수학': this.optClr('파랑'), '영어': this.optClr('주황'), '국어': this.optClr('초록'), '과학': this.optClr('청록') }; }
  clDot(x) { return String(x || '').replace(/-/g, '.'); }
  clUnd(x) { return String(x || '').replace(/\./g, '-'); }
  clSt(s, e) { const T = this.today(); if (s && s > T) return '개강 예정'; if (e && e < T) return '종강'; return '운영 중'; }
  // ── 시간표 묶음 글 ──
  DAYS() { return ['월', '화', '수', '목', '금', '토', '일']; }
  ttSort(L) { const D = this.DAYS(); return (L || []).slice().sort((a, b) => D.indexOf(a[0]) - D.indexOf(b[0]) || String(a[1]).localeCompare(String(b[1]))); }
  ttText(L) { const G = []; this.ttSort(L).filter((t) => t[0]).forEach((t) => { const k = t[1] + '–' + t[2], g = G.find((x) => x.k === k); if (g) g.d.push(t[0]); else G.push({ k, d: [t[0]] }); }); return G.map((g) => g.d.join('·') + ' ' + g.k).join(', '); }
  // 이 클래스의 시간표 줄(공용 저장) — 끝난 줄은 빼되, 종강한 클래스는 마지막 시간표. 줄 = [요일, 시작, 끝, 강의실, 줄 열쇠]
  clSea(k0, L) { let S = []; try { S = JSON.parse(localStorage.getItem('hada-v3-season') || '[]') || []; } catch (e) { S = []; } const out = []; (L || []).filter((x) => x.cls === k0 && x.season).forEach((x) => { const m = S.find((y) => y.id === x.season), n = m ? m.name : x.season; if (!out.includes(n)) out.push(n); }); return out.join(' · '); }
  ttOf(k0, edd, L) { const T = this.today(), thr = edd && edd < T ? edd : T;
    return this.ttSort((L || this.ttL()).filter((x) => x.cls === k0 && (!x.to || x.to >= thr)).map((x) => [x.day, x.s, x.e, x.room, x.k])); }
  // ── 등록(공용 등록 저장 hada-v3-enr) — 클래스별 수강 중 수 · 명단 ──
  clEnSt(e) { const T = this.today(), s = e[1], en = e[2]; if (!s || s > T) return '예정'; if (en && en < T) return '종료'; return '수강 중'; }
  clEnr() { let X = {}; try { X = (JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-enr')) || '{}') || {}).lx || {}; } catch (e) { X = {}; }
    const ED = X.ed || {}, del = X.del || {}, end = X.end || {}, R = [];
    (X.bx || []).forEach((a) => R.push({ k0: a.name, f: Object.assign({}, a.f || {}) }));
    return R.map((r) => { const o = ED[r.k0], f = Object.assign({}, r.f, (o && o.f) || {}); if (end[r.k0]) f['종료일'] = end[r.k0]; return { k0: r.k0, f }; }).filter((r) => !del[r.k0] && r.f['학생'] && r.f['클래스'])
      .map((r) => ({ stu: r.f['학생'], cls: r.f['클래스'], s: r.f['등록일'] || '', e: r.f['종료일'] || '', hold: r.f['보류'] === '켬' })); }
  // ── 데이터 ──
  clData0() { return []; }
  clData() {
    this.ttUndoIn();
    const X = this.state.lx || {}, del = X.del || {}, end = X.end || {}, ED = X.ed || {}, TL = this.ttL(), EN = this.clEnr(), N = {};
    EN.forEach((e) => { if (this.clEnSt([e.cls, e.s, e.e]) === '수강 중') N[e.cls] = (N[e.cls] || 0) + 1; });
    const D = this.clData0(); (X.add || []).forEach((a) => D.push(Object.assign({ k0: a.nid }, a))); this.dupFix(D, X);
    const R = D.filter((r) => !this.isDel(r, del)).map((r) => { const k = this.rowKey(r), o = ED[k] || {}, f = Object.assign({}, r, o);
      const edd = end[k] ? this.clDot(end[k]) : (f.edd || ''), tt = this.ttOf(k, this.clUnd(edd), TL), sd = f.sd || '';
      return Object.assign({}, f, { k0: r.k0, nid: r.nid, edd, sd, ttl: tt, ttT: this.ttText(tt), sea: this.clSea(k, TL), n: N[k] || 0, status: this.clSt(this.clUnd(sd), this.clUnd(edd)) }); });
    { const M = {}; R.forEach((r) => { M[r.k0 || r.nid] = r.name; }); const raw = JSON.stringify(M); if (raw !== this.ttLS('hada-v3-cls')) { try { localStorage.setItem('hada-v3-cls', raw); } catch (e) {} } }   /* 클래스 이름 표를 공용 저장에 — 시간표 · 등록 화면이 따라 보여 줌 */
    { const M = {}; R.forEach((r) => { M[r.k0 || r.nid] = { tch: r.tch || '', cap: r.cap === '' || r.cap == null ? 0 : Number(r.cap), fee: r.fee === '' || r.fee == null ? 0 : Number(r.fee), n: r.n || 0, color: this.clColors()[r.colorN] || '' }; }); const raw = JSON.stringify(M); if (raw !== this.ttLS('hada-v3-clscap')) { try { localStorage.setItem('hada-v3-clscap', raw); } catch (e) {} } }   /* 정원 · 수강료 · 수강 중 수 — 수강관리가 정원 · 영향 미리보기에 씀 */
    return R;
  }
  // 추가 = 개강일 오늘 · 운영 중 탭에 '새 클래스' 한 줄을 바로 넣고 보조창을 엶
  clAdd() {
    const S = this.state, LX = JSON.parse(JSON.stringify(S.lx || {})), before = JSON.parse(JSON.stringify(S.lx || {}));
    this._nseq = (this._nseq || 0) + 1; const nid = 'n-' + Date.now().toString(36) + '-' + this._nseq, D = this.clData(); let k = 1, nm = '새 클래스'; while (D.some((r) => r.name === nm)) { k++; nm = '새 클래스 ' + k; }
    LX.add = (LX.add || []).concat([{ nid, name: nm, sd: this.clDot(this.today()), edd: '' }]);
    this.setState({ lx: LX, stab: 0, mm: null, pop: null });
    const R = this.rows(); this.setState({ row: R.findIndex((r) => r.nid === nid), none: false, aside: true, dtab: 0 });
    this.notice("'" + nm + "' 줄을 생성했습니다 · 표나 보조창에서 이름 · 교과 · 정원을 채우세요 (시간표는 수업 > 시간표)", before);
  }
  // 종강하기: 종강일을 오늘로, 공용 시간표 줄도 오늘로 끝냄(되돌리기에 함께 실음)
  clEnd(r) {
    const S = this.state, LX = JSON.parse(JSON.stringify(S.lx || {})), T = this.today(), k = this.rowKey(r), before = JSON.parse(JSON.stringify(S.lx || {}));
    LX.end = Object.assign({}, LX.end || {}, { [k]: T });
    const L0 = this.ttL(), L = L0.map((x) => (x.cls === k && (!x.to || x.to > T) ? Object.assign({}, x, { to: T }) : x));
    if (JSON.stringify(L) !== JSON.stringify(L0)) { this.ttSave(L); before.__tt = L0; }
    this.setState({ lx: LX }); this.notice((r.name || '클래스') + '의 종강일을 오늘(' + T + ')로 입력했습니다', before);
  }
  clEdBuild(r) { const ed = { key: this.rowKey(r), name: r.name || '', subj: r.subj || '', grade: r.grade || '', tch: r.tch || '', cap: r.cap == null ? '' : String(r.cap), fee: r.fee == null ? '' : String(r.fee), sd: r.sd || '', edd: r.edd || '' }; ed.orig = JSON.stringify(ed); return ed; }
  clEdCommit() { const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), nu = (x) => { const d = String(x || '').replace(/[^0-9]/g, ''); return d === '' ? '' : Number(d); };
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: { name: String(e.name).trim(), subj: e.subj, grade: e.grade, tch: e.tch, cap: nu(e.cap), fee: nu(e.fee), sd: e.sd, edd: e.edd } });
    if (LX.end && LX.end[e.key] && this.clUnd(e.edd) !== LX.end[e.key]) { LX.end = Object.assign({}, LX.end); delete LX.end[e.key]; }
    this.setState({ lx: LX, ed: null }); this.notice(String(e.name).trim() + ' 정보를 저장했습니다', before); }
  // 보조창 '정보' = 기본 정보(고칠 수 있는 칸) + 시간표(읽기만) + 재원
  clBlocks(r, c) { const P = this.SPEC(), tt = (r.ttl || []).map((t) => ({ id: undefined, k: t[0] + '요일', v: [t[1] + '–' + t[2], t[3]].filter(Boolean).join(' · ') }));
    return { secs: this.asSecs([
      { title: '기본 정보', rows: P.cols.filter((col) => col.key && ['subj', 'grade', 'tch'].includes(col.key)).map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })) },
      { title: '시간표', rows: tt.length ? tt : [{ id: undefined, k: '시간표', v: '', help: '시간표 줄은 수업 > 시간표에서 넣고 수정합니다' }] },
      { title: '운영', rows: [{ id: 'cap', k: '정원', v: r.cap ? r.cap + '명' : '', sub: r.cap ? (r.n > r.cap ? '정원보다 ' + (r.n - r.cap) + '명 많음' : '재원 ' + r.n + '명') : '' }, { id: 'fee', k: '수강료(월)', v: r.fee === '' || r.fee == null ? '' : Number(r.fee).toLocaleString('ko-KR') + '원' }, { id: 'sd', k: '개강일', v: r.sd }, { id: 'edd', k: '종강일', v: r.edd }] }], c, 0), btns: this.clBtns(r) }; }
  // 담당 강사 값 목록 = 직원 저장 hada-v3-staff의 names(재직 강사, 직원 화면을 한 번 열어야 채워짐). 비면 지금 클래스에 적힌 이름으로 대신
  clStaffNames() {
    let N = []; try { N = (JSON.parse(localStorage.getItem('hada-v3-staff') || '{}') || {}).names || []; } catch (e) { N = []; }
    if (N.length) return N.slice();
    const have = []; (this.plData ? this.plData() : []).forEach((r) => { const t = r.tch || r.c3; if (t && !have.includes(t)) have.push(t); });
    return have; }
  // 보조창 단추 '학생 넣기'(바로 등록) — 학생 · 등록일을 고르는 폼 → 정원이 차면 대기(등록일 비움)로 저장. 저장 = 수강 등록 저장소 hada-v3-enr에 한 줄
  clBtns(r) {
    if (r.status === '종강') return [];
    const pk = this.rowKey(r), T = this.today(), cur = this.clEnr().filter((e) => e.cls === pk && this.clEnSt([e.cls, e.s, e.e]) !== '종료').map((e) => e.stu);
    const opts = this.stuIdx().filter((x) => !cur.includes(x.v)).map((x) => ({ v: x.v, t: x.v }));
    return [{ id: 'addstu', t: '학생 넣기', tone: 'plain', off: opts.length ? undefined : '넣을 수 있는 학생이 없습니다',
      confirm: (v) => { const full = !!(r.cap && r.n >= r.cap), stu = v.stu === undefined ? (opts[0] || {}).v : v.stu, day = v.day === undefined ? T : v.day;
        return { title: '학생 넣기 · ' + r.name, okT: full ? '대기로 저장' : '등록', okOff: !stu ? '학생을 골라 주세요' : (!full && !day ? '등록일을 골라 주세요' : ''),
          fields: [{ id: 'stu', label: '학생', kind: 'sel', v: stu, opts }, { id: 'day', label: '등록일', kind: 'date', v: day }],
          lnT: '이 일이 일으키는 것', lines: [{ t: full ? '정원이 찼습니다(' + r.n + '/' + r.cap + '명) — 대기로 저장, 자리가 나면 등록하기' : (day || T).replace(/-/g, '.') + '부터 수강 중' }, { t: '수강관리에 등록 한 줄이 생깁니다' }, { t: '학생 상태: ' + (full ? '신규문의 그대로' : '재원생') }],
          ok: (w) => this.clAddEnr(r, w.stu === undefined ? stu : w.stu, full ? '' : (w.day === undefined ? day : w.day)) }; } }]; }
  clAddEnr(r, stu, day) {
    let S = {}; try { S = JSON.parse(localStorage.getItem('hada-v3-enr') || '{}') || {}; } catch (e) { S = {}; }
    const LX = S.lx || {}, bx = (LX.bx || []).slice(); bx.push({ name: stu + ' · ' + r.name + ' · ' + Math.random().toString(36).slice(2, 6), f: { '학생': stu, '클래스': this.rowKey(r), '등록일': day || '', '종료일': '', '보류': '', enrollment_slots: [] } });
    try { localStorage.setItem('hada-v3-enr', JSON.stringify({ lx: Object.assign({}, LX, { bx }) })); } catch (e) { return { ok: 0, fail: ['저장하지 못했습니다'] }; }
    this.setState({ enrRev: (this.state.enrRev || 0) + 1 }); this.flash(stu + ' · ' + (day ? '등록했습니다' : '대기로 저장했습니다')); return { ok: 1, fail: [] }; }
  // 보조창 '수강 학생' = 이 클래스를 지금 다니는 학생(수강 중 · 보류 아님) — 공용 학생 목록 부품(stuListEm)에 이름만 넘김. 등록 줄 자체는 클래스 › 수강관리
  // 보조창 '시간표' 탭 = 이 클래스의 시간표 줄(요일 · 시작 · 끝 · 강의실)을 바로 더하고 지우고 고침(공용 반복 행 편집 em.edit) — 저장은 공용 시간표 hada-v3-tt(수업 > 시간표와 같은 줄). 끝난 줄은 그대로 둠
  clRooms() { try { const L = JSON.parse(localStorage.getItem('hada-v3-room') || '[]'); return (Array.isArray(L) ? L : []).filter((x) => x.on !== false).map((x) => x.name); } catch (e) { return []; } }
  clTtLines(k0) { const T = this.today(); return this.ttL().filter((x) => x.cls === k0 && (!x.to || String(x.to).replace(/\./g, '-') >= T)); }
  clTtEm(r) {
    const k0 = this.rowKey(r), DAYS = ['월', '화', '수', '목', '금', '토', '일'], T = this.today();
    return { id: 'clstt', pk: k0, t: '시간표', unit: '줄', none: '아직 시간표가 없습니다 — 행을 추가하세요', key: (x) => x.k, line: (x) => ({ t: x.d + ' ' + x.s + '–' + x.e }),
      rows: () => this.clTtLines(k0).map((x) => ({ k: x.k, d: x.day || '', s: x.s || '', e: x.e || '', room: x.room || '' })),
      edit: { cols: [{ h: '요일', f: 'd', k: 'sel', opts: DAYS, w: '72px' }, { h: '시작', f: 's', k: 'time', w: '112px' }, { h: '끝', f: 'e', k: 'time', w: '112px' }, { h: '강의실', f: 'room', k: 'sel', opts: [''].concat(this.clRooms()), w: '104px' }],
        blank: (L) => ({ k: '', d: DAYS.find((d) => !L.some((x) => x.d === d)) || '월', s: '16:00', e: '17:00', room: '' }), max: 14, addT: '시간표 줄 추가',
        set: (rows) => { const all = this.ttL(), mine = new Set(this.clTtLines(k0).map((x) => x.k)), keep = all.filter((x) => !mine.has(x.k)), byK = {}; all.forEach((x) => { byK[x.k] = x; });
          const rooms = (() => { try { return JSON.parse(localStorage.getItem('hada-v3-room') || '[]') || []; } catch (e) { return []; } })();
          const mk = (w) => { const o = w.k && byK[w.k] ? Object.assign({}, byK[w.k]) : { k: this.ttNewK(), cls: k0, season: '', from: T, to: '' }; const rm = rooms.find((y) => y.name === w.room); return Object.assign(o, { day: w.d, s: w.s, e: w.e, room: w.room || '', rid: rm ? rm.id : '' }); };
          this.ttSave(keep.concat(rows.map(mk))); this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); } } }; }
  clStuEm(r) { const pk = this.rowKey(r), names = this.clEnr().filter((e) => e.cls === pk && !e.hold && this.clEnSt([e.cls, e.s, e.e]) === '수강 중').map((e) => e.stu);
    return this.stuListEm({ id: 'clstu', pk, names, t: '수강 학생', none: '지금 이 클래스를 다니는 학생이 없습니다 (등록은 클래스 › 수강관리에서)' }); }
  // ●클래스
