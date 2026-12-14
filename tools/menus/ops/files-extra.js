  // ── 자료실(운영 자료 · 라이브러리 학습 자료) 덧붙임 — 옛 손글 블록 files-block.js를 명세로 옮김(261213): 일반 표 + 명세 flstd · materialstd(갈래 학습자료). 아래는 명세로 안 되는 것만 ──
  //   저장 = 자료 저장(localStorage 'hada-v3-files', 처음엔 예시 6개) · 서버 materials + material_files 이름 그대로(구분 · 태그 · 올린 사람 · 파일 종류 · 크기 · 올린 때) · 수정 일부(자기가 올린 자료만) · 삭제(cascade 자료 파일)
  SPEC() { if (this._spF) return this._spF; const s = this.SPEC0(), lib = this.PS().id === 'materialstd';
    const X = {
      '구분': { type: 'sel', get: (r) => r.kind, key: 'kind', opts: this.optNames('자료 구분'), ph: '운영 자료 · 학습 자료', chip: (r) => this.mtC()[r.kind] },
      '태그': { type: 'text', get: (r) => r.tags, key: 'tags', ph: '예: 양식, 중2' },
      '파일': { type: 'text', get: (r) => r.fileC, key: undefined, ph: undefined, act: (r) => this.mtFileGo(r) },
      '업로드자': { type: 'text', get: (r) => r.by, key: undefined, ph: undefined, ro: true },
      '업로드일시': { type: 'date', calNo: true, get: (r) => r.day, key: undefined, ph: undefined, ro: true },
      '파일 종류': { type: 'text', get: (r) => r.typ, key: undefined, ph: undefined, ro: true },
      '크기': { type: 'text', get: (r) => r.size, key: undefined, ph: undefined, ro: true } };
    s.cols = s.cols.map((c) => Object.assign({}, c, X[c.name] || {})); s.xcols = [];
    s.tabs = s.tabs.map((t) => (t.status === '운영 자료' ? Object.assign({}, t, { label: '전체' }) : t));   /* 운영 자료 화면 = 탭 하나 '전체'(구분 운영 자료) */
    Object.assign(s, { noBulk: true, rows: () => this.mtRows(), cover: (r) => this.mtC()[r.kind], rowMenu: () => [], rowAct: () => {},   /* 파일 업로드 = 파일 칸 · 파일 탭 [파일 업로드](규칙 '메뉴 검토 판단 기준' 1, 261210) */
      perm: { make: { v: '가능' }, edit: { v: '일부', why: '자기가 업로드한 자료만 수정합니다' }, trash: { v: '가능' }, trashKind: 'trash', cascade: ['material_files'] },
      addTip: '자료를 생성한 뒤 줄 메뉴에서 파일을 업로드합니다', mvText: '이 탭 구분으로 추가합니다', cardNote: '구분 색 표지',
      list: { pre: '', badge: (r) => (r.files.length ? null : ['파일 없음', (this.optClr('기본') || this.STONE().비활성.slice(2, 4))[0]]) },
      hooks: Object.assign({}, s.hooks, { addRow: () => this.mtAdd(), edBuild: (r) => this.mtEdBuild(r), edCommit: () => this.mtEdCommit(), bkOpen: () => this.flash('자료는 한 개씩 추가합니다') }),
      aside: { label: '자료 상세 서랍', tabs: ['정보', '파일'], em: (r, c, tab) => (tab === '파일' ? this.mtEm(r) : null), head: (r) => ({ info: [r.kind, '파일 ' + r.fileT, r.by] }), blocks: (r, c) => this.mtBlocks(r, c) },
      print: { sens: /$^/, warn: '', sub: (d) => [d.kind, '파일 ' + d.fileT, d.by], boxes: [['info', '기본 정보'], ['fl', '파일']],
        detail: (d, on) => [].concat(on.info ? [{ title: '기본 정보', rows: this.mtInfo(d).map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [])
          .concat(on.fl ? [{ title: '파일', rows: (d.files.length ? d.files : [{ name: '-', type: '', size: 0 }]).map((f) => ({ k: f.name, v: [f.type, this.mtSize(f.size)].filter(Boolean).join(' · ') || '-' })) }] : []) } });
    if (lib) { s.cardAr = 2; s.cardLnOut = true; const D = s.dash; delete s.dash; this.dashOn(s, D, { rows: () => this.mtRows().filter((r) => !r.draft && r.kind === '학습 자료'), t: '자료', unit: '건' }); }   /* 라이브러리 › 학습자료: 카드 모양 = 교재 · 교과서 · 프로그램과 같은 세로 표지 + 현황 탭(명세 variant 학습자료의 dash) */
    return (this._spF = s); }
  mtC() { const S = this.STONE(), c = (p) => [p[2], p[3]], o = { '운영 자료': (this.optClr('파랑') || c(S.완료)), '학습 자료': (this.optClr('초록') || c(S.정상)) }; [['운영', '운영 자료'], ['학습', '학습 자료']].forEach(([n, k]) => { const c = this.optColOf('자료 구분', n); if (c) o[k] = c; }); return o; }   /* 색 = 설정 › 옵션 '자료 구분'(운영 · 학습) */
  mtMe() { return '강하다'; }
  // 저장 = [{ id, name, kind, tags, by, at:'YYYY-MM-DDTHH:MM', files:[{ id, name, type, size, at }] }] — 처음 읽을 때 예시를 한 번 씀
  mtSeed() { const f = (id, name, size, at) => ({ id, name, type: name.split('.').pop(), size, at });
    return [
      { id: 'm1', name: '12월 상담 안내문 양식', kind: '운영 자료', tags: '양식', by: '강하다', at: '2026-12-01T10:20', files: [f('f1', '상담안내문.hwp', 49152, '2026-12-01T10:20')] },
      { id: 'm2', name: '중2 수학 2단원 문제지', kind: '학습 자료', tags: '수학, 중2', by: '양가윤', at: '2026-12-03T16:05', files: [f('f2', '2단원-문제.pdf', 1258291, '2026-12-03T16:05'), f('f3', '2단원-정답.pdf', 348160, '2026-12-03T16:06')] },
      { id: 'm3', name: '겨울방학 특강 안내', kind: '운영 자료', tags: '안내문', by: '강하다', at: '2026-12-05T09:40', files: [f('f4', '특강안내.png', 839680, '2026-12-05T09:40')] },
      { id: 'm4', name: '고1 영어 단어장', kind: '학습 자료', tags: '영어, 고1', by: '박도현', at: '2026-12-06T14:12', files: [f('f5', '단어장.xlsx', 98304, '2026-12-06T14:12')] },
      { id: 'm5', name: '출결 규정', kind: '운영 자료', tags: '규정', by: '강하다', at: '2026-12-08T11:00', files: [] },
      { id: 'm6', name: '초6 국어 독해 지문', kind: '학습 자료', tags: '국어, 초6', by: '김미소', at: '2026-12-08T17:30', files: [f('f6', '독해지문.pdf', 2411725, '2026-12-08T17:30')] }]; }
  mtL() { try { const v = localStorage.getItem('hada-v3-files'); if (v == null) { const L = this.mtSeed(); this.mtSave(L); return L; } const L = JSON.parse(v); return Array.isArray(L) ? L : []; } catch (e) { return this.mtSeed(); } }
  mtSave(L) { try { localStorage.setItem('hada-v3-files', JSON.stringify(L)); } catch (e) {} }
  mtSize(n) { n = +n || 0; return n >= 1048576 ? (n / 1048576).toFixed(1) + 'MB' : n >= 1024 ? Math.round(n / 1024) + 'KB' : n ? n + 'B' : ''; }
  mtWhen(at) { const s = String(at || ''); return s.length >= 16 ? s.slice(0, 10).replace(/-/g, '.') + ' ' + s.slice(11, 16) : s.slice(0, 10).replace(/-/g, '.'); }
  mtRow(x) { const F = x.files || [], last = F.reduce((m, f) => (String(f.at) > m ? String(f.at) : m), String(x.at || ''));
    return { k0: x.id, id: x.id, name: x.name || '', kind: x.kind || '운영 자료', status: x.kind || '운영 자료', tags: x.tags || '', by: x.by || '', at: last, day: last.slice(0, 10).replace(/-/g, '.'),
      files: F, fileT: F.length ? F.length + '개' : '없음', fileC: F.length ? F.length + '개' : '＋ 파일 업로드', typ: Array.from(new Set(F.map((f) => f.type))).join(', '), size: this.mtSize(F.reduce((s, f) => s + (+f.size || 0), 0)), mine: (x.by || '') === this.mtMe() }; }
  mtRows() { if (this.PS().id === 'materialstd' && !this._mtL) { this._mtL = 1; window.addEventListener('storage', (e) => { if (e.key === 'hada-v3-files') this.setState({ mtv: Date.now() }); }); } this.mtUndoIn(); const X = this.state.lx || {}, del = X.del || {};
    const D = this.mtL().slice().sort((a, b) => String(b.at).localeCompare(String(a.at))).map((x) => this.mtRow(x));
    this.dupFix(D, X); return D.filter((r) => !this.isDel(r, del)); }
  mtUndoIn() { const L = this.undoTake('__mt'); if (L) this.mtSave(L); }   // 되돌리기 = 공용 undoTake(06-js)
  // 공용 표가 lx에 얹은 휴지통 · 복제를 저장으로 옮김(복제 = 파일 없이 자료 줄만 — 서버 파일은 자료에서 다시 올림) → 바꾸기 전 목록(없으면 null)
  mtFlush() { const X = this.state.lx || {}; if (!(X.dup || []).length && !Object.keys(X.del || {}).length) return null;
    const L0 = this.mtL(), byId = {}; L0.forEach((x) => { byId[x.id] = x; });
    const out = this.mtRows().map((r) => (String(r.k0).startsWith('dup:') || !byId[r.id] ? Object.assign({}, byId[r.id] || { kind: '운영 자료' }, { id: 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: r.name, by: this.mtMe(), at: this.recNow(), files: [] }) : byId[r.id]));
    this.mtSave(out); this.state.lx = Object.assign({}, X, { dup: [], del: {} }); return L0; }
  noticeHook(t, undo) { return this.undoPut(undo, '__mt', this.mtFlush()); }   // 알림 직전 대기 저장 비우고 되돌리기에 실음(공용 notice 훅 · undoPut)
  mtPut(L, t, after) { const before = this.undoPut(JSON.parse(JSON.stringify(this.state.lx || {})), '__mt', this.mtL()).undo; this.mtSave(L);   /* 바꾸기 전 목록 = 공용 undoPut(mtL은 늘 배열) */ this.setState(Object.assign({ mtRev: (this.state.mtRev || 0) + 1 }, after || {})); this.notice(t, before); }
  // 추가 = 지금 탭 구분으로(전체 탭이면 운영 자료)
  mtAdd() { const L = this.mtL(), id = 'm' + Date.now().toString(36), tab = this.TLabel ? this.TLabel(this.state.stab) : '', kind = ['운영 자료', '학습 자료'].includes(tab) ? tab : '운영 자료';
    L.push({ id, name: '새 자료', kind, tags: '', by: this.mtMe(), at: this.recNow(), files: [] });
    this.mtPut(L, '새 자료를 추가했습니다 · 이름을 수정하고 줄 메뉴에서 파일을 업로드합니다', { mm: null, pop: null });
    const R = this.rows(); this.setState({ row: R.findIndex((r) => r.id === id), none: false, aside: true, dtab: 0 }); }
  mtEdBuild(r) { const ed = { key: this.rowKey(r), name: r.name || '', kind: r.kind || '', tags: r.tags || '' }; ed.orig = JSON.stringify(ed); return ed; }
  // 수정 일부 = 남이 올린 자료는 서버가 거절 → 그 문구를 그대로 보이고 되돌림
  mtEdCommit() { const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    const L = this.mtL(), x = L.find((y) => y.id === e.key); if (!x) { this.setState({ ed: null }); return; }
    if ((x.by || '') !== this.mtMe()) { this.setState({ ed: null, ie: null }); this.notice(this.permOf().edit.why + ' — ' + (x.by || '다른 사람') + ' 자료'); return; }
    x.name = String(e.name || '').trim() || x.name; if (['운영 자료', '학습 자료'].includes(e.kind)) x.kind = e.kind; x.tags = String(e.tags || '').trim();
    this.mtPut(L, "'" + x.name + "' 자료를 저장했습니다", { ed: null }); }
  // 파일 업로드 = 고른 파일의 이름 · 파일 종류 · 크기만 남김(시안 — 실제 바이트는 서버 addMaterialFile → 서명 주소에 PUT)
  mtOkType() { return ['pdf', 'hwp', 'hwpx', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'jpg', 'jpeg', 'png', 'zip', 'txt']; }
  mtUp(r) { this.setState({ pop: null, mm: null });   /* 파일 고르기 = 공용 부품 filePick(field-lib, 대표 261213 직접 그린 곳 교체 8) */
    this.filePick({ accept: this.mtOkType(), multiple: true, maxMB: 20 }, (ok, bad) => { if (!ok.length) { if (bad) this.notice('업로드할 수 없는 파일입니다 — 20MB까지 · pdf · hwp · 오피스 · 그림 · zip'); return; }
      const L = this.mtL(), x = L.find((y) => y.id === r.id); if (!x) return; const now = this.recNow();
      x.files = (x.files || []).concat(ok.map((p, i) => ({ id: 'f' + Date.now().toString(36) + i, name: p.name, type: String(p.name.split('.').pop()).toLowerCase(), size: p.size, at: now })));
      this.mtPut(L, "'" + x.name + "'에 파일 " + ok.length + '개를 업로드했습니다' + (bad ? ' · ' + bad + '개는 업로드하지 못했습니다(20MB · 파일 종류)' : '')); }); }
  mtInfo(d) { return [['이름', d.name], ['구분', d.kind], ['태그', d.tags], ['파일', d.fileT], ['파일 종류', d.typ], ['크기', d.size], ['업로드자', d.by], ['업로드일시', this.mtWhen(d.at)]]; }
  // 보조창 블록 = 기본 정보(누르면 칸 수정 — 계산 칸은 읽기만)
  mtBlocks(r, c) { const P = this.SPEC();
    return { secs: this.asSecs([{ title: '기본 정보', rows: P.cols.map((col) => (col.name === '파일' ? { id: 'file', k: col.name, v: r.fileC, go: () => this.mtFileGo(r) } : { id: col.key || '', k: col.name, v: this.attrText(r, col.name) })) }], c, 0) }; }
  mtFileGo(r) { if ((r.files || []).length) this.asideTab(r, 1); else this.mtUp(r); }   // 파일 칸 = 없으면 ＋ 파일 업로드, 있으면 파일 탭(규칙 '메뉴 검토 판단 기준' 1 · 4, 261210)
  // 보조창 '파일' = 이 자료의 파일(이력 — 고치지 않음, 새로 올리면 쌓임)
  mtEm(r) { const pk = this.rowKey(r), F = (r.files || []).slice().sort((a, b) => String(b.at).localeCompare(String(a.at)));
    return { id: 'mtfile', pk, t: (r.name || '자료') + ' 파일', unit: '개', kinds: ['list'], rows: () => F, key: (x) => x.id, none: '아직 업로드한 파일이 없습니다 — [＋ 파일 업로드]', add: { t: '파일 업로드', go: () => this.mtUp(r) },
      line: (x) => ({ t: x.name, s: [this.mtSize(x.size), this.mtWhen(x.at)].filter(Boolean).join(' · '), b: x.type, bBg: (this.optClr('기본') || this.STONE().비활성.slice(2, 4))[0], bInk: (this.optClr('기본') || this.STONE().비활성.slice(2, 4))[1], dot: '⟦값:회색-6⟧' }),
      detail: (x) => [['파일 이름', x.name], ['파일 종류', x.type || '-'], ['크기', this.mtSize(x.size) || '-'], ['업로드일시', this.mtWhen(x.at)]], perm: { add: true, edit: false } }; }
