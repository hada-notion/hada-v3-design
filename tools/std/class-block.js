  // ○클래스 — 표준 표 페이지(261210 대표 "클래스부터 하나씩"): 기본 틀 + 공용 표 + 클래스 명세. 한 줄 = 클래스 하나. 데이터 = 브라우저 저장(lx) + 공용 시간표 저장(tt-store) + 공용 등록 저장(hada-v3-enr)
  //   원본 칸: 이름 · 교과 · 학년 · 담당 강사 · 정원 · 수강료(월) · 개강일 · 종강일. 계산 칸(읽기만): 시간표(공용 시간표 줄을 묶음) · 재원(수강 중 등록 수) · 상태(탭 = 개강일 · 종강일 · 오늘).
  //   정규 수업은 모두 클래스 기반(1:1도 클래스) — 보강만 클래스 없이라 이 표에 없음. 시간표 줄은 수업 › 시간표에서 고침(보조창은 보여 주기만).
  //   보조창 = 정보 · 재원 명단(끼워 넣는 보기, 학생 > 수강관리 등록 줄). 종강하기 = 줄 메뉴(오늘로 종강일 + 공용 시간표 줄도 오늘로 끝냄, 되돌리기 가능)
  SPEC() { return this._spec || (this._spec = {
    noun: '클래스', unit: '개', tn: '클래스', noBulk: true,
    aside: { label: '클래스 상세 서랍', tabs: ['정보', '재원 명단'], em: (r, c, tab) => (tab === '재원 명단' ? this.clEm(r) : null), head: (r) => ({ info: [r.subj, r.grade, r.tch].filter(Boolean) }), blocks: (r, c) => this.clBlocks(r, c) },
    view: 0,
    tabs: [
      { label: '운영 중', status: '운영 중', color: '#1E6B3A', empty: { add: true } },
      { label: '개강 예정', status: '개강 예정', color: '#2349A3', empty: { how: '개강일이 오늘보다 뒤인 클래스가 여기로 옵니다', go: [{ tab: '운영 중', label: '운영 중 클래스 보러 가기' }] } },
      { label: '종강', status: '종강', color: '#6B6962', empty: { how: '종강일이 지난 클래스가 여기로 옵니다', go: [{ tab: '운영 중', label: '운영 중 클래스 보러 가기' }] } }],
    manual: { label: '클래스 매뉴얼', at: [8, 1] },
    addTip: '운영 중 탭에서 추가합니다(개강일은 오늘)', mvText: '운영 중 탭으로 추가합니다', cardNote: '상태 색 표지',
    rows: () => this.clData(),
    cover: (r) => ({ '운영 중': ['#DDF1E3', '#1E6B3A'], '개강 예정': ['#E1EAFB', '#2349A3'], '종강': ['#EFEEEB', '#6B6962'] }[r.status] || ['#EFEEEB', '#6B6962']),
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
      { name: '학년', type: 'sel', get: (r) => r.grade, key: 'grade', ph: '예: 중1' },
      { name: '담당 강사', type: 'sel', get: (r) => r.tch, key: 'tch', ph: '강사 이름' },
      { name: '시간표', type: 'text', get: (r) => r.ttT },
      { name: '재원', type: 'num', get: (r) => (r.n == null ? '' : r.n + '명') },
      { name: '정원', type: 'num', get: (r) => (r.cap === '' || r.cap == null ? '' : r.cap + '명'), key: 'cap', ph: '예: 8' },
      { name: '수강료(월)', type: 'num', get: (r) => (r.fee === '' || r.fee == null ? '' : Number(r.fee).toLocaleString('ko-KR') + '원'), key: 'fee', ph: '예: 320000' },
      { name: '개강일', type: 'date', get: (r) => r.sd, key: 'sd', ph: '예: 2027.03.02' },
      { name: '종강일', type: 'date', get: (r) => r.edd, key: 'edd', ph: '비우면 계속 운영' }],
    xcols: [],
    list: { pre: '', badge: (r) => (r.cap && r.n > r.cap ? ['정원 초과', '#FBE4E1'] : null) }
  }); }
  clSubC() { return { '수학': ['#E1EAFB', '#2349A3'], '영어': ['#FDEBD9', '#8A4A0B'], '국어': ['#DDF1E3', '#1E6B3A'], '과학': ['#D8F0EE', '#14625D'] }; }
  clDot(x) { return String(x || '').replace(/-/g, '.'); }
  clUnd(x) { return String(x || '').replace(/\./g, '-'); }
  clSt(s, e) { const T = this.today(); if (s && s > T) return '개강 예정'; if (e && e < T) return '종강'; return '운영 중'; }
  // ── 시간표 묶음 글 ──
  DAYS() { return ['월', '화', '수', '목', '금', '토', '일']; }
  ttSort(L) { const D = this.DAYS(); return (L || []).slice().sort((a, b) => D.indexOf(a[0]) - D.indexOf(b[0]) || String(a[1]).localeCompare(String(b[1]))); }
  ttText(L) { const G = []; this.ttSort(L).filter((t) => t[0]).forEach((t) => { const k = t[1] + '–' + t[2], g = G.find((x) => x.k === k); if (g) g.d.push(t[0]); else G.push({ k, d: [t[0]] }); }); return G.map((g) => g.d.join('·') + ' ' + g.k).join(', '); }
  // 이 클래스의 시간표 줄(공용 저장) — 끝난 줄은 빼되, 종강한 클래스는 마지막 시간표. 줄 = [요일, 시작, 끝, 강의실, 줄 열쇠]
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
      return Object.assign({}, f, { k0: r.k0, nid: r.nid, edd, sd, ttl: tt, ttT: this.ttText(tt), n: N[k] || 0, status: this.clSt(this.clUnd(sd), this.clUnd(edd)) }); });
    { const M = {}; R.forEach((r) => { M[r.k0 || r.nid] = r.name; }); const raw = JSON.stringify(M); if (raw !== this.ttLS('hada-v3-cls')) { try { localStorage.setItem('hada-v3-cls', raw); } catch (e) {} } }   /* 클래스 이름 표를 공용 저장에 — 시간표 · 등록 화면이 따라 보여 줌 */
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
      { title: '운영', rows: [{ id: 'cap', k: '정원', v: r.cap ? r.cap + '명' : '', sub: r.cap ? (r.n > r.cap ? '정원보다 ' + (r.n - r.cap) + '명 많음' : '재원 ' + r.n + '명') : '' }, { id: 'fee', k: '수강료(월)', v: r.fee === '' || r.fee == null ? '' : Number(r.fee).toLocaleString('ko-KR') + '원' }, { id: 'sd', k: '개강일', v: r.sd }, { id: 'edd', k: '종강일', v: r.edd }] }], c, 0) }; }
  // 보조창 '재원 명단' = 이 클래스 등록(학생 > 수강관리)을 끼워 넣는 보기(목록 · 표)
  clEm(r) { const pk = this.rowKey(r), T = this.today(), L = this.clEnr().filter((e) => e.cls === pk).map((e) => ({ name: e.stu, st: this.clEnSt([e.cls, e.s, e.e]), hold: e.hold, s: e.s, e: e.e }));
    const C = { '수강 중': ['#DDF1E3', '#1E6B3A'], '예정': ['#E1EAFB', '#2349A3'], '종료': ['#EFEEEB', '#6B6962'] };
    return { id: 'clroster', pk, t: '재원 명단', unit: '명', kinds: ['list', 'table'], rows: () => L, key: (x) => x.name, none: '아직 이 클래스에 등록된 학생이 없습니다 (등록은 학생 > 수강관리에서)',
      line: (x) => ({ t: x.name, s: [x.s && x.s.replace(/-/g, '.'), x.e ? '~ ' + x.e.replace(/-/g, '.') : ''].filter(Boolean).join(' '), b: x.hold ? '보류' : x.st, bBg: (C[x.st] || C.종료)[0], bInk: (C[x.st] || C.종료)[1], dot: (C[x.st] || C.종료)[1] }),
      cols: [{ h: '학생', v: (x) => x.name }, { h: '상태', v: (x) => (x.hold ? '보류' : x.st), w: '72px' }, { h: '등록일', v: (x) => (x.s || '').replace(/-/g, '.'), w: '96px', hide: 1 }],
      detail: (x) => [['학생', x.name], ['상태', x.hold ? '보류' : x.st], ['등록일', (x.s || '').replace(/-/g, '.')], ['종료일', (x.e || '').replace(/-/g, '.')]], perm: { add: false, edit: false } }; }
  // ●클래스
