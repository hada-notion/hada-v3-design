  // ○자료실 — 표준 표 페이지(261209 공통틀표 · 메뉴명세 자료실.md, 대표 "다음 메뉴로"): 공용 표 + 자료실 명세. 데이터 = 자료 저장(localStorage 'hada-v3-files', 처음엔 예시 6개)
  //   서버 materials(자료 한 줄) + material_files(파일 여러 개, 이력). 탭 = 서버 구분 '운영 자료 · 학습 자료'(대표 261209 "추천대로")
  //   칸 이름 = 서버 이름(구분 · 태그 · 올린 사람 · 꼴 · 크기 · 올린 때). 파일 · 꼴 · 크기 · 올린 때 = 파일 줄을 자료 한 줄에 모은 계산(읽기만)
  //   권한 = 원장 보기: 만들기 가능 · 고치기 일부(자기가 올린 자료만 — 서버 거절 문구를 그대로) · 지우기 가능(cascade 자료 파일)
  SPEC() { return this._spec || (this._spec = {
    noun: '자료', unit: '개', tn: '이름', noBulk: true,
    aside: { label: '자료 상세 서랍', tabs: ['정보', '파일'], em: (r, c, tab) => (tab === '파일' ? this.mtEm(r) : null), head: (r) => ({ info: [r.kind, '파일 ' + r.fileT, r.by] }), blocks: (r, c) => this.mtBlocks(r, c) },
    view: 1,   /* 처음 보기 = 카드(구분 색 표지, 대표 261211 · 운영 기획서 1-5) · 표는 전체 찾기 */
    /* 탭 1(운영 자료만) — '학습 자료'는 라이브러리 › 자료로 이사(대표 261211), 같은 저장 hada-v3-files · 라이브러리 생성기(mkmaterials)가 탭을 학습 자료로 바꿔 씀 */
    tabs: [
      { label: '전체', status: '운영 자료', color: '#2F4FA8', empty: { add: true } }],
    perm: {
      make: { v: '가능' },
      edit: { v: '일부', why: '자기가 업로드한 자료만 수정합니다' },
      trash: { v: '가능' }, trashKind: 'trash', cascade: ['material_files'] },
    manual: { label: '자료실 매뉴얼', at: [8, 1] },
    addTip: '자료를 생성한 뒤 줄 메뉴에서 파일을 업로드합니다', mvText: '이 탭 구분으로 추가합니다', cardNote: '구분 색 표지',
    rows: () => this.mtRows(),
    cover: (r) => this.mtC()[r.kind],
    hooks: {
      addRow: () => this.mtAdd(), newRow: () => ({}),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => this.mtEdBuild(r), edCommit: () => this.mtEdCommit(),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.flash('자료는 한 개씩 추가합니다'), bkVals: () => {}, nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.kind, '파일 ' + d.fileT, d.by], boxes: [['info', '기본 정보'], ['fl', '파일']],
      detail: (d, on) => [].concat(on.info ? [{ title: '기본 정보', rows: this.mtInfo(d).map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [])
        .concat(on.fl ? [{ title: '파일', rows: (d.files.length ? d.files : [{ name: '-', type: '', size: 0 }]).map((f) => ({ k: f.name, v: [f.type, this.mtSize(f.size)].filter(Boolean).join(' · ') || '-' })) }] : []) },
    rowMenu: () => [],   // 파일 업로드 = 파일 칸 · 파일 탭 [파일 업로드](규칙 '메뉴 검토 판단 기준' 1, 261210)
    rowAct: () => {},
    cols: [
      { name: '구분', type: 'sel', get: (r) => r.kind, key: 'kind', opts: ['운영 자료', '학습 자료'], ph: '운영 자료 · 학습 자료', chip: (r) => this.mtC()[r.kind] },
      { name: '태그', type: 'text', get: (r) => r.tags, key: 'tags', ph: '예: 양식, 중2' },
      { name: '파일', type: 'text', get: (r) => r.fileC, act: (r) => this.mtFileGo(r) },
      { name: '업로드자', type: 'text', get: (r) => r.by, ro: true },   /* 카드 속성 상한 4(대표 261211): 먼저 보일 것 = 태그 · 파일 · 업로드자 · 업로드일시 → 꼴 · 크기는 뒤 */
      { name: '업로드일시', type: 'date', calNo: true, get: (r) => r.day, ro: true },
      { name: '꼴', type: 'text', get: (r) => r.typ, ro: true },   /* 계산 칸(파일 줄에서 모음) = 읽기 전용 표시 */
      { name: '크기', type: 'text', get: (r) => r.size, ro: true }],
    xcols: [],
    list: { pre: '', badge: (r) => (r.files.length ? null : ['파일 없음', (this.optClr('기본') || ['#EFEEEB'])[0]]) }
  }); }
  mtC() { const o = { '운영 자료': (this.optClr('파랑') || ['#E1EAFB', '#2349A3']), '학습 자료': (this.optClr('초록') || ['#DDF1E3', '#1E6B3A']) }; [['운영', '운영 자료'], ['학습', '학습 자료']].forEach(([n, k]) => { const c = this.optColOf('자료 구분', n); if (c) o[k] = c; }); return o; }   /* 색 = 설정 › 옵션 '자료 구분'(운영 · 학습) */
  mtMe() { return '강하다'; }
  // 저장 = [{ id, name, kind, tags, by, at:'YYYY-MM-DDTHH:MM', files:[{ id, name, type, size, at }] }] — 처음 읽을 때 예시를 한 번 씀
  mtSeed() { const f = (id, name, size, at) => ({ id, name, type: name.split('.').pop(), size, at });
    return [
      { id: 'm1', name: '12월 상담 안내문 양식', kind: '운영 자료', tags: '양식', by: '강하다', at: '2026-12-01T10:20', files: [f('f1', '상담안내문.hwp', 49152, '2026-12-01T10:20')] },
      { id: 'm2', name: '중2 수학 2단원 문제지', kind: '학습 자료', tags: '수학, 중2', by: '김민지', at: '2026-12-03T16:05', files: [f('f2', '2단원-문제.pdf', 1258291, '2026-12-03T16:05'), f('f3', '2단원-정답.pdf', 348160, '2026-12-03T16:06')] },
      { id: 'm3', name: '겨울방학 특강 안내', kind: '운영 자료', tags: '안내문', by: '강하다', at: '2026-12-05T09:40', files: [f('f4', '특강안내.png', 839680, '2026-12-05T09:40')] },
      { id: 'm4', name: '고1 영어 단어장', kind: '학습 자료', tags: '영어, 고1', by: '박준호', at: '2026-12-06T14:12', files: [f('f5', '단어장.xlsx', 98304, '2026-12-06T14:12')] },
      { id: 'm5', name: '출결 규정', kind: '운영 자료', tags: '규정', by: '강하다', at: '2026-12-08T11:00', files: [] },
      { id: 'm6', name: '초6 국어 독해 지문', kind: '학습 자료', tags: '국어, 초6', by: '김민지', at: '2026-12-08T17:30', files: [f('f6', '독해지문.pdf', 2411725, '2026-12-08T17:30')] }]; }
  mtL() { try { const v = localStorage.getItem('hada-v3-files'); if (v == null) { const L = this.mtSeed(); this.mtSave(L); return L; } const L = JSON.parse(v); return Array.isArray(L) ? L : []; } catch (e) { return this.mtSeed(); } }
  mtSave(L) { try { localStorage.setItem('hada-v3-files', JSON.stringify(L)); } catch (e) {} }
  mtSize(n) { n = +n || 0; return n >= 1048576 ? (n / 1048576).toFixed(1) + 'MB' : n >= 1024 ? Math.round(n / 1024) + 'KB' : n ? n + 'B' : ''; }
  mtWhen(at) { const s = String(at || ''); return s.length >= 16 ? s.slice(0, 10).replace(/-/g, '.') + ' ' + s.slice(11, 16) : s.slice(0, 10).replace(/-/g, '.'); }
  mtRow(x) { const F = x.files || [], last = F.reduce((m, f) => (String(f.at) > m ? String(f.at) : m), String(x.at || ''));
    return { k0: x.id, id: x.id, name: x.name || '', kind: x.kind || '운영 자료', status: x.kind || '운영 자료', tags: x.tags || '', by: x.by || '', at: last, day: last.slice(0, 10).replace(/-/g, '.'),
      files: F, fileT: F.length ? F.length + '개' : '없음', fileC: F.length ? F.length + '개' : '＋ 파일 업로드', typ: Array.from(new Set(F.map((f) => f.type))).join(', '), size: this.mtSize(F.reduce((s, f) => s + (+f.size || 0), 0)), mine: (x.by || '') === this.mtMe() }; }
  mtRows() { this.mtUndoIn(); const X = this.state.lx || {}, del = X.del || {};
    const D = this.mtL().slice().sort((a, b) => String(b.at).localeCompare(String(a.at))).map((x) => this.mtRow(x));
    this.dupFix(D, X); return D.filter((r) => !this.isDel(r, del)); }
  mtUndoIn() { const X = this.state.lx; if (!X || !X.__mt) return; const L = X.__mt, lx = Object.assign({}, X); delete lx.__mt; this.state.lx = lx; this.mtSave(L); }
  // 공용 표가 lx에 얹은 휴지통 · 복제를 저장으로 옮김(복제 = 파일 없이 자료 줄만 — 서버 파일은 자료에서 다시 올림) → 바꾸기 전 목록(없으면 null)
  mtFlush() { const X = this.state.lx || {}; if (!(X.dup || []).length && !Object.keys(X.del || {}).length) return null;
    const L0 = this.mtL(), byId = {}; L0.forEach((x) => { byId[x.id] = x; });
    const out = this.mtRows().map((r) => (String(r.k0).startsWith('dup:') || !byId[r.id] ? Object.assign({}, byId[r.id] || { kind: '운영 자료' }, { id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: r.name, by: this.mtMe(), at: this.recNow(), files: [] }) : byId[r.id]));
    this.mtSave(out); this.state.lx = Object.assign({}, X, { dup: [], del: {} }); return L0; }
  notice(t, undo, ms) { const L0 = this.mtFlush(); if (L0 && undo) undo = Object.assign({}, undo, { __mt: L0 });
    if (undo) { this._undo = this._undo || []; this._undo.push({ lx: undo }); this._redo = []; }
    this.setState({ nt: { t, undo: undo || null } }); if (typeof setTimeout === 'undefined') return; clearTimeout(this._ntT); this._ntT = setTimeout(() => this.setState({ nt: null }), ms || 5000); if (this._ntT && this._ntT.unref) this._ntT.unref(); }
  mtPut(L, t, after) { const L0 = this.mtL(), before = Object.assign(JSON.parse(JSON.stringify(this.state.lx || {})), { __mt: L0 }); this.mtSave(L); this.setState(Object.assign({ mtRev: (this.state.mtRev || 0) + 1 }, after || {})); this.notice(t, before); }
  // 추가 = 지금 탭 구분으로(전체 탭이면 운영 자료)
  mtAdd() { const L = this.mtL(), id = 'm' + Date.now().toString(36), tab = this.TLabel ? this.TLabel(this.state.stab) : '', kind = ['운영 자료', '학습 자료'].includes(tab) ? tab : '운영 자료';
    L.push({ id, name: '새 자료', kind, tags: '', by: this.mtMe(), at: this.recNow(), files: [] });
    this.mtPut(L, '새 자료를 추가했습니다 · 이름을 수정하고 줄 메뉴에서 파일을 업로드합니다', { mm: null, pop: null });
    const R = this.rows(); this.setState({ row: R.findIndex((r) => r.id === id), none: false, aside: true, dtab: 0 }); }
  mtEdBuild(r) { const ed = { key: this.rowKey(r), name: r.name || '', kind: r.kind || '', tags: r.tags || '' }; ed.orig = JSON.stringify(ed); return ed; }
  // 고치기 일부 = 남이 올린 자료는 서버가 거절 → 그 문구를 그대로 보이고 되돌림
  mtEdCommit() { const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    const L = this.mtL(), x = L.find((y) => y.id === e.key); if (!x) { this.setState({ ed: null }); return; }
    if ((x.by || '') !== this.mtMe()) { this.setState({ ed: null, ie: null }); this.notice(this.permOf().edit.why + ' — ' + (x.by || '다른 사람') + ' 자료'); return; }
    x.name = String(e.name || '').trim() || x.name; if (['운영 자료', '학습 자료'].includes(e.kind)) x.kind = e.kind; x.tags = String(e.tags || '').trim();
    this.mtPut(L, "'" + x.name + "' 자료를 저장했습니다", { ed: null }); }
  // 파일 올리기 = 고른 파일의 이름 · 꼴 · 크기만 남김(시안 — 실제 바이트는 서버 addMaterialFile → 서명 주소에 PUT)
  mtOkType() { return ['pdf', 'hwp', 'hwpx', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'jpg', 'jpeg', 'png', 'zip', 'txt']; }
  mtUp(r) { this.setState({ pop: null, mm: null }); if (typeof document === 'undefined') return;
    const inp = document.createElement('input'); inp.type = 'file'; inp.multiple = true; inp.accept = this.mtOkType().map((t) => '.' + t).join(',');
    inp.onchange = () => { const P = Array.from(inp.files || []), ok = P.filter((p) => p.size <= 20971520 && this.mtOkType().includes(String(p.name.split('.').pop()).toLowerCase())), bad = P.length - ok.length; if (!ok.length) { if (bad) this.notice('올릴 수 없는 파일입니다 — 20MB까지 · pdf · hwp · 오피스 · 그림 · zip'); return; }
      const L = this.mtL(), x = L.find((y) => y.id === r.id); if (!x) return; const now = this.recNow();
      x.files = (x.files || []).concat(ok.map((p, i) => ({ id: 'f' + Date.now().toString(36) + i, name: p.name, type: String(p.name.split('.').pop()).toLowerCase(), size: p.size, at: now })));
      this.mtPut(L, "'" + x.name + "'에 파일 " + ok.length + '개를 업로드했습니다' + (bad ? ' · ' + bad + '개는 못 업로드(20MB · 꼴)' : '')); };
    inp.click(); }
  mtInfo(d) { return [['이름', d.name], ['구분', d.kind], ['태그', d.tags], ['파일', d.fileT], ['꼴', d.typ], ['크기', d.size], ['업로드자', d.by], ['업로드일시', this.mtWhen(d.at)]]; }
  // 보조창 블록 = 기본 정보(누르면 칸 고치기 — 계산 칸은 읽기만)
  mtBlocks(r, c) { const P = this.SPEC();
    return { secs: this.asSecs([{ title: '기본 정보', rows: P.cols.map((col) => (col.name === '파일' ? { id: 'file', k: col.name, v: r.fileC, go: () => this.mtFileGo(r) } : { id: col.key || '', k: col.name, v: this.attrText(r, col.name) })) }], c, 0) }; }
  mtFileGo(r) { if ((r.files || []).length) this.asideTab(r, 1); else this.mtUp(r); }   // 파일 칸 = 없으면 ＋ 파일 업로드, 있으면 파일 탭(규칙 '메뉴 검토 판단 기준' 1 · 4, 261210)
  // 보조창 '파일' = 이 자료의 파일(이력 — 고치지 않음, 새로 올리면 쌓임)
  mtEm(r) { const pk = this.rowKey(r), F = (r.files || []).slice().sort((a, b) => String(b.at).localeCompare(String(a.at)));
    return { id: 'mtfile', pk, t: (r.name || '자료') + ' 파일', unit: '개', kinds: ['list'], rows: () => F, key: (x) => x.id, none: '아직 업로드한 파일이 없습니다 — [＋ 파일 업로드]', add: { t: '파일 업로드', go: () => this.mtUp(r) },
      line: (x) => ({ t: x.name, s: [this.mtSize(x.size), this.mtWhen(x.at)].filter(Boolean).join(' · '), b: x.type, bBg: (this.optClr('기본') || ['#EFEEEB', '#4A4842'])[0], bInk: (this.optClr('기본') || ['#EFEEEB', '#4A4842'])[1], dot: '#6B6962' }),
      detail: (x) => [['파일 이름', x.name], ['꼴', x.type || '-'], ['크기', this.mtSize(x.size) || '-'], ['업로드일시', this.mtWhen(x.at)]], perm: { add: true, edit: false } }; }
  // ●자료실
