  // ── 라이브러리 › 커리큘럼 = 과목 지도(서버 판 118 · 대표 261221 결정 제품/커리큘럼-과목-지도 · 커리큘럼-축-고치기) — 일반 표(명세 curr) 위에 얹는 것만 ──
  //   과목(필터 칩 — 하나만 고름)마다 교차표 한 장: 행 = 코스 · 열 = 단계 · 칸 = 교재 한 권. 표의 줄 = 칸(이름 칸 = 교재)이고 축(코스 · 단계)은 줄(DB)이라 공용 선언 교차표(명세 cross → chartfeed-lib mxCrossView)가 그림.
  //   축 고치기: 머리 이름을 누르면 이름 바꾸기 · 빼기 창, 끌면 순서(ord), 표 끝 '+ 코스' · '+ 단계'. 빈 칸 '+ 교재' = 그 과목 교재 고르기. 칸을 누르면 보조창(교재 요약 + 이 칸을 고른 클래스 · 교재 바꾸기 · 칸 빼기), ⤢ = 교재 개별 페이지(주인 = 교재).
  //   저장(예시 길) = 이 화면 판 lx: crs · stg = [{ id, sub(과목 이름), name, ord }] · cel = [{ id, crs, stg, book(교재 이름), cls[클래스 이름] }] — 알림 [되돌리기]가 lx를 되돌림. 예시 = tools/menus/library/seed-curr.js
  //   서버 길(?srv=1)은 아래 '서버 모드' — 보기 코스목록 · 단계목록 · 칸목록, create · edit · trash(curriculum_courses · curriculum_stages · curriculum_cells)
  //   클래스 커리큘럼 탭(6-3b · 결정 화면/클래스-커리큘럼-탭) = 이 화면을 클래스 보조창 · 개별 페이지 탭에 끼운 것(거르기 '고른 클래스 포함 <클래스>') — 아래 '클래스 커리큘럼 탭' 구간(cxCm*). 칸 고르기 op pickCells · 칸 학생 cellStudents · 교재 등록 giveCellBook
  cxD() { const X = this.state.lx || {}; return { crs: X.crs || [], stg: X.stg || [], cel: X.cel || [] }; }
  cxOnce(k, f) { const c = this._cxC || (this._cxC = {}); if (k in c) return c[k]; c[k] = f(); Promise.resolve().then(() => { this._cxC = null; }); return c[k]; }   /* 한 번 그리는 동안은 한 번만 셈 */
  // 교재 = 라이브러리 › 교재 저장 한 곳(lib-seed libDataX) — 종류(교재 · 프로그램) · 분량(전체 분량 + 진도 단위) · 과목
  cxBooks() { return this.cxOnce('bk', () => this.libDataX(this.calLx('lib')).filter((b) => b && b.name && !b.draft).map((b) => ({ name: String(b.name), sub: String(b.subject || ''), kind: b.bk === '프로그램' ? '프로그램' : '교재', units: b.units, unit: b.unit, pub: String(b.pub || ''), grade: String(b.grade || ''), on: b.status !== '보관' }))); }
  cxBook(n) { return this.cxBooks().find((b) => b.name === n) || null; }
  cxBookS(b) { return b ? [b.kind, this.unitText(b.units, b.unit)].filter(Boolean).join(' · ') : '라이브러리에 없는 교재'; }
  // 과목 = 설정 옵션의 사용 중인 과목(subj-pick) + 지도가 이미 있는 과목(옵션에서 꺼도 지도는 남음)
  cxSubs0() { return this.subjNames(); }
  cxSubs() { return this.cxOnce('sub', () => { const L = this.cxSubs0().slice(), D = this.cxD(); D.crs.concat(D.stg).forEach((x) => { if (x.sub && L.indexOf(x.sub) < 0) L.push(x.sub); }); return L; }); }
  /* 클래스 커리큘럼 탭의 '전체 지도에서 고치기 ↗'가 남긴 과목(sessionStorage hada-v3-curr-sub)을 읽고 지우며 과목 칩을 그 과목으로 맞춤(수업 표 lsOpenReq와 같은 길) */
  cxSubReq() { let q = ''; try { q = sessionStorage.getItem('hada-v3-curr-sub') || ''; } catch (e) { q = ''; } if (!q || this._cxSubRq) return; this._cxSubRq = 1;
    setTimeout(() => { this._cxSubRq = 0; try { sessionStorage.removeItem('hada-v3-curr-sub'); } catch (e) { } if (this.cxSubs().indexOf(q) < 0) return; const S = this.state; this.setState({ scOn: Object.assign({}, S.scOn || {}, { [this.scKeyN()]: [q] }), aside: false, none: true }); }, 60); }
  cxSub() { if (this.cxCm()) return this.cxCmSub(); this.cxSubReq(); const L = this.cxSubs(), on = [...this.scSet()].filter((x) => L.indexOf(x) >= 0); return on[0] || this.cxSub0(); }
  cxSub0() { const L = this.cxSubs(), D = this.cxD(); return L.find((s) => D.crs.some((x) => x.sub === s) || D.stg.some((x) => x.sub === s)) || L[0] || ''; }   /* 처음 과목 = 지도가 있는 첫 과목 */
  cxAxis(kind, sub) { const s = sub == null ? this.cxSub() : sub; return this.cxD()[kind].filter((x) => x.sub === s).slice().sort((a, b) => (Number(a.ord) || 0) - (Number(b.ord) || 0)); }
  cxAxN(kind) { return kind === 'crs' ? '코스' : '단계'; }
  // 표의 줄 = 칸(코스 · 단계가 둘 다 있는 칸만) — 이름 칸 = 교재
  srcData0() { const D = this.cxD(), P = this.PS(), C = {}, S = {}; D.crs.forEach((x) => { C[x.id] = x; }); D.stg.forEach((x) => { S[x.id] = x; });
    return D.cel.filter((c) => C[c.crs] && S[c.stg]).map((c) => { const b = this.cxBook(c.book);
      return { k0: 'cx:' + c.id, name: c.book, status: P.tabs[0], f: { '과목': C[c.crs].sub, '코스': C[c.crs].name, '단계': S[c.stg].name, '종류': b ? b.kind : '', '분량': b ? this.unitText(b.units, b.unit) : '', '고른 클래스': (c.cls || []).join(', ') }, x: { cid: c.id, crs: c.crs, stg: c.stg, sub: C[c.crs].sub, cls: (c.cls || []).slice() } }; }); }
  plPerm() { const why = '칸은 지도에서 고칩니다 — 칸을 눌러 보조창의 교재 바꾸기 · 칸 빼기를 쓰세요'; return { edit: { v: '불가', why }, trash: { v: '불가', why }, trashKind: 'none' }; }
  cxChips() { const L = this.cxSubs(); return { vals: L, now: [this.cxSub0()].filter(Boolean), label: '과목', key: (r) => r.sub }; }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(), me = this; if (this.cxCm()) return (this._spX = this.cxCmSpec(s));
    s.tabs = s.tabs.map((t) => Object.defineProperty(Object.assign({}, t, { empty: { add: true } }), 'stChips', { enumerable: true, get: () => me.cxChips() }));   /* 과목 필터 칩 — 목록이 옵션 · 지도를 따라 바뀌므로 그릴 때마다 읽음 */
    s.addTip = '코스 추가'; s.mvText = '';
    s.hooks = Object.assign({}, s.hooks, { addRow: () => this.cxAxisAdd('crs'), bkOpen: () => this.flash('코스 · 단계 · 교재는 지도에서 하나씩 넣습니다') });
    s.help = { t: '과목마다 코스(행) · 단계(열) · 교재(칸)로 지도를 만듭니다. 칸을 누르면 교재 정보와 이 칸을 고른 클래스가 열립니다. 코스 · 단계 이름을 누르면 이름 바꾸기 · 빼기, 끌면 순서가 바뀝니다.' };   /* 표 아래 안내 문장 → ⓘ 도움말(대표 261221 커리큘럼-지도-배치) */
    s.cross = { rowH: '코스', sum: () => this.cxSum(),
      rows: () => this.cxAxis('crs').map((x) => ({ k: x.id, t: x.name })), cols: () => this.cxAxis('stg').map((x) => ({ k: x.id, h: x.name })),
      at: (r) => [r.crs, r.stg], all: () => { const sub = this.cxSub(); return this.rows().filter((r) => r.sub === sub); },
      cell: (r) => { const M = this.propMark('교재', r.name), c = (typeof this.optColOf === 'function' && this.optColOf('과목', r.sub || (r.x && r.x.sub) || '')) || [M.bg, M.ink]; const n = (r.cls || []).length; return { t: r.name, s: this.cxBookS(this.cxBook(r.name)), d: M.d, ibg: c[0], ink: c[1], n: '클래스 ' + n + '곳', nDim: !n }; },   /* 칸 두 줄 = 교재 이름 / 종류 · 분량, 아이콘 = 교재 메뉴 그림 + 과목 색(줄-아이콘 · 넘겨받은 색) */
      none: () => (this.cxAxis('crs').length || this.cxAxis('stg').length ? '' : (this.cxSub() ? '이 과목에는 아직 지도가 없습니다 · + 코스로 시작하세요' : '과목이 없습니다 · 설정 › 옵션에서 과목을 먼저 추가하세요')),
      add: { t: '+ 교재', go: (ck, sk) => this.cxCellPick(ck, sk, null) },
      axis: { row: { go: (k) => this.cxAxisEdit('crs', k), tip: '누르면 이름 바꾸기 · 빼기 — 끌면 순서 바꾸기', add: { t: '+ 코스', go: () => this.cxAxisAdd('crs') } },
        col: { go: (k) => this.cxAxisEdit('stg', k), tip: '누르면 이름 바꾸기 · 빼기 — 끌면 순서 바꾸기', add: { t: '+ 단계', go: () => this.cxAxisAdd('stg') } },
        move: (kind, k, tk, after) => this.cxAxisMove(kind === 'row' ? 'crs' : 'stg', k, tk, after) } };
    s.aside = Object.assign({}, s.aside, { label: '칸 상세 서랍', infoAside: true, tabs: ['정보'], em: () => null,
      head: (r) => ({ badge: null, info: [[r.sub, this.attrText(r, '코스'), this.attrText(r, '단계')].filter(Boolean).join(' · ')] }),
      blocks: (r) => this.cxBlocks(r), help: this.cxHelp() });
    s.print = Object.assign({}, s.print, { sub: (d) => [this.attrText(d, '코스'), this.attrText(d, '단계')].filter(Boolean) });
    return (this._spX = s); }
  // 빈 보조창 할 일 도우미(결정 화면/빈-보조창-도우미 · 6-3b): 지금 과목 지도에서 빈 코스 · 빈 칸이 있는 코스(줄이 아니라 축 — 아래 static이 도우미 목록에 얹고 누르면 그 코스의 첫 빈 칸 '교재 넣기') · 아무 클래스도 고르지 않은 칸(누르면 그 칸 보조창)
  cxHelp() { const ax = (r) => (r && r.cxAx ? r.cxAx.sub : ''); return [{ t: '빈 코스', test: () => false, sub: ax }, { t: '빈 칸 있는 코스', test: () => false, sub: ax },
    { t: '고른 클래스 없음', test: (r) => r.sub === this.cxSub() && !(r.cls || []).length, sub: (r) => [this.attrText(r, '코스'), this.attrText(r, '단계')].filter(Boolean).join(' · ') }]; }
  cxHelpAx() { const D = this.cxD(), C = this.cxAxis('crs'), S = this.cxAxis('stg'); if (!S.length) return [];
    return C.map((x) => { const on = {}; D.cel.forEach((c) => { if (c.crs === x.id) on[c.stg] = 1; }); const free = S.filter((q) => !on[q.id]); return !free.length ? null : { gi: free.length === S.length ? 0 : 1, id: x.id, name: x.name, stg: free[0].id, sub: free.length === S.length ? '교재 없음' : '빈 칸 ' + free.length + '개 · ' + free.map((q) => q.name).join(' · ') }; }).filter(Boolean); }
  // 보조창 = 교재 요약 + 이 칸을 고른 클래스(읽기) + 단추(교재 바꾸기 · 칸 빼기)
  cxBlocks(r) { const b = this.cxBook(r.name), ro = (id, label, v) => ({ id, label, v, kind: '자동', why: { k: 'auto' } }), cls = r.cls || [];
    const info = { title: '칸 정보', row: this.rowKey(r), menu: ['라이브러리', '커리큘럼'], narrow: true, noSeg: true, secs: [
      { t: '교재', rows: [ro('cx-book', '교재', this.ivLx('교재', r.name)), ro('cx-sub', '과목', b && b.sub ? this.ivChip(b.sub, this.subC()[b.sub]) : this.ivEmpty()), ro('cx-kind', '종류', this.ivText(b ? b.kind : '')), ro('cx-units', '분량', this.ivText(b ? this.unitText(b.units, b.unit) : '')), ro('cx-pub', '출판사', this.ivText(b ? b.pub : ''))] },
      { t: '자리', rows: [ro('cx-crs', '코스', this.ivText(this.attrText(r, '코스'))), ro('cx-stg', '단계', this.ivText(this.attrText(r, '단계')))] },
      { t: '이 칸을 고른 클래스', rows: cls.length ? cls.map((n, i) => ro('cx-cls' + i, '클래스', this.ivLx('클래스', n))) : [ro('cx-cls0', '클래스', this.ivDim('아직 고른 클래스가 없습니다'))] }] };
    return { info, btns: [{ id: 'cx-chg', t: '교재 바꾸기', tone: 'plain', go: () => this.cxCellPick(r.crs, r.stg, r) }, { id: 'cx-out', t: '칸 빼기', tone: 'plain', go: () => this.cxCellOut(r) }],
      pv: { t: '이 칸이 이어지는 것', lines: [{ t: cls.length ? '클래스 ' + cls.length + '곳이 이 칸을 골랐습니다' : '이 칸을 고른 클래스가 없습니다', s: '클래스 › 커리큘럼 탭에서 이 칸을 받으면 그 클래스 수강학생에게 이 교재가 진도교재 \'다음\'으로 생깁니다' }], note: '' } }; }
  // ── 고치기(예시 길 = lx · 서버 길 = 아래 cxSrvOp) — op = { a: axAdd | axName | axMove | axOut | celAdd | celBook | celOut, … } ──
  cxOp(op, msg) { const before = JSON.parse(JSON.stringify(this.state.lx || {})), L = JSON.parse(JSON.stringify(before)), K = op.kind === 'stg' ? 'stg' : 'crs';
    this._cxN = (this._cxN || 0) + 1; const nid = 'x' + Date.now().toString(36) + this._cxN; L.crs = L.crs || []; L.stg = L.stg || []; L.cel = L.cel || [];
    if (op.a === 'axAdd') L[K].push({ id: nid, sub: op.sub, name: op.name, ord: L[K].filter((x) => x.sub === op.sub).reduce((m, x) => Math.max(m, Number(x.ord) || 0), 0) + 1 });
    else if (op.a === 'axName') { const x = L[K].find((q) => q.id === op.id); if (x) x.name = op.name; }
    else if (op.a === 'axMove') op.ids.forEach((q, i) => { const x = L[K].find((y) => y.id === q); if (x) x.ord = i + 1; });
    else if (op.a === 'axOut') { L[K] = L[K].filter((q) => q.id !== op.id); L.cel = L.cel.filter((c) => c[K] !== op.id); }
    else if (op.a === 'celAdd') L.cel.push({ id: nid, crs: op.crs, stg: op.stg, book: op.book, cls: [] });
    else if (op.a === 'celBook') { const c = L.cel.find((q) => q.id === op.id); if (c) c.book = op.book; }
    else if (op.a === 'celOut') L.cel = L.cel.filter((q) => q.id !== op.id);
    this.setState(Object.assign({ lx: L }, op.a === 'celOut' || op.a === 'axOut' ? { aside: false, none: true } : {}));
    if (op.a === 'celAdd') { const i = this.rows().findIndex((r) => r.cid === nid); if (i >= 0 && !this.asideBlock()) this.setState({ row: i, none: false, aside: true, dtab: 0 }); }
    this.notice(msg, before); }
  cxNameWhy(kind, sub, name, id) { const n = String(name || '').trim(); if (!n || n.length > 50) return '이름은 1~50자';
    return this.cxAxis(kind, sub).some((x) => x.id !== id && x.name === n) ? '이 과목 지도에 같은 이름의 ' + this.cxAxN(kind) + this.josa(this.cxAxN(kind), '이', '가') + ' 이미 있음' : ''; }
  cxAxisAdd(kind) { const sub = this.cxSub(), nm = this.cxAxN(kind); if (!sub) { this.flash('과목이 없습니다 — 설정 › 옵션에서 과목을 먼저 추가하세요'); return; }
    this.openConfirm((v) => ({ title: nm + ' 추가 · ' + sub, fields: [{ id: 'name', label: nm + ' 이름', kind: 'text', v: '', ph: kind === 'crs' ? '예: 개념 · 유형 · 심화' : '예: 1단계', req: true }], okT: '추가', okClose: true, okOff: String(v.name || '').trim() ? '' : '이름을 적어 주세요',
      ok: (vals) => { const n = String(vals.name || '').trim(), why = this.cxNameWhy(kind, sub, n, null); if (why) return { ok: 0, fail: [{ who: n, why }] }; this.cxOp({ a: 'axAdd', kind, sub, name: n }, sub + ' 지도에 ' + nm + ' ' + n + this.josa(n, '을', '를') + ' 추가했습니다'); return { ok: 1, fail: [] }; } }), nm + ' 추가'); }
  cxAxisEdit(kind, id) { const x = this.cxD()[kind].find((q) => String(q.id) === String(id)), nm = this.cxAxN(kind); if (!x) return;
    this.openConfirm((v) => ({ title: nm + ' · ' + x.name, fields: [{ id: 'name', label: nm + ' 이름', kind: 'text', v: x.name, req: true }], okT: '저장', okClose: true, okOff: String(v.name || '').trim() ? '' : '이름을 적어 주세요', extra: [{ t: nm + ' 빼기', go: () => this.cxAxisOut(kind, x.id) }],
      ok: (vals) => { const n = String(vals.name || '').trim(); if (n === x.name) return { ok: 1, fail: [] }; const why = this.cxNameWhy(kind, x.sub, n, x.id); if (why) return { ok: 0, fail: [{ who: n, why }] };
        this.cxOp({ a: 'axName', kind, id: x.id, name: n }, nm + ' 이름을 ' + n + this.josa(n, '으로', '로') + ' 바꿨습니다 · 칸과 클래스 연결은 그대로입니다'); return { ok: 1, fail: [] }; } }), nm + ' 고치기'); }
  // 빼기 = 휴지통: 빈 줄은 바로, 교재가 든 칸이 있으면 고른 클래스 수를 보이고 한 번 물음(칸 · 클래스 연결도 같이, 학생 진도는 그대로)
  cxAxisOut(kind, id) { const D = this.cxD(), x = D[kind].find((q) => q.id === id), nm = this.cxAxN(kind); if (!x) return; const cells = D.cel.filter((c) => c[kind] === id), n = this.cxClsN(kind, x, cells);
    const go = () => this.cxOp({ a: 'axOut', kind, id }, nm + ' ' + x.name + this.josa(x.name, '을', '를') + ' 휴지통으로 옮겼습니다' + (cells.length ? ' · 칸 ' + cells.length + '개 포함' : ''));
    if (!cells.length) { go(); return; }
    this.openConfirm({ title: nm + ' 빼기 · ' + x.name, whoT: '빼는 ' + nm, who: [x.name], lnT: '이 ' + nm + this.josa(nm, '을', '를') + ' 빼면', lines: [{ t: '교재가 든 칸 ' + cells.length + '개', s: '같이 휴지통으로 갑니다' }, n ? { t: '클래스 ' + n + '곳이 고름', s: '그 클래스 연결도 같이 휴지통으로 갑니다' } : { t: '고른 클래스 없음', s: '클래스 연결은 바뀌지 않습니다' }, { t: '학생이 이미 받은 진도교재', s: '그대로입니다' }], okT: '빼기', okTone: 'danger', okClose: true, ok: () => { go(); return { ok: 1, fail: [] }; } }, nm + ' 빼기'); }
  cxClsN(kind, x, cells) { const U = {}; cells.forEach((c) => (c.cls || []).forEach((n) => { U[n] = 1; })); return Object.keys(U).length; }
  cxAxisMove(kind, k, tk, after) { const L = this.cxAxis(kind).map((x) => String(x.id)), a = L.indexOf(String(k)); if (a < 0 || String(k) === String(tk)) return; L.splice(a, 1); let b = L.indexOf(String(tk)); if (b < 0) return; if (after) b++; L.splice(b, 0, String(k));
    if (L.join('|') === this.cxAxis(kind).map((x) => String(x.id)).join('|')) return; const x = this.cxD()[kind].find((q) => String(q.id) === String(k));
    this.cxOp({ a: 'axMove', kind, ids: L }, this.cxAxN(kind) + ' ' + (x ? x.name : '') + this.josa(x ? x.name : '', '을', '를') + ' ' + (b + 1) + '번째로 옮겼습니다'); }
  // 빈 칸 '+ 교재' · 보조창 '교재 바꾸기' = 이 과목의 사용 중인 교재 · 프로그램에서 한 권 고르기(한 칸에 한 권)
  cxCellPick(crs, stg, r) { const D = this.cxD(), C = D.crs.find((x) => String(x.id) === String(crs)), S = D.stg.find((x) => String(x.id) === String(stg)); if (!C || !S) return;
    const opts = this.cxBooks().filter((b) => b.on && b.sub === C.sub && (!r || b.name !== r.name)).map((b) => b.name), at = C.name + ' · ' + S.name, tt = r ? '교재 바꾸기' : '교재 넣기';
    if (!opts.length) { this.openConfirm({ title: tt + ' · ' + at, lnT: '고를 교재가 없습니다', lines: [{ t: C.sub + ' 과목의 사용 중인 교재가 ' + (r ? '더 ' : '') + '없습니다', s: '라이브러리 › 교재에서 이 과목 교재를 먼저 추가하세요' }], okT: '교재로 가기', cancelT: '닫기', okClose: true, ok: () => { try { (window.top || window).location.hash = '#/' + encodeURIComponent('라이브러리') + '/' + encodeURIComponent('교재'); } catch (e) { /* 못 옮기면 창만 닫힘 */ } return { ok: 1, fail: [] }; } }, tt); return; }
    this.openConfirm((v) => ({ title: tt + ' · ' + at, fields: [{ id: 'book', label: '교재', kind: 'sel', v: '', opts, req: true, ph: C.sub + ' 교재 고르기' }], lnT: '안내', lines: r ? [{ t: '이미 받은 학생의 진도교재', s: '그대로입니다' }, { t: '그 뒤 새로 들어오는 학생', s: '새 교재를 받습니다' }] : [{ t: '한 칸에 교재 한 권', s: '같은 단계에 여러 권이면 코스를 나눕니다' }], okT: r ? '바꾸기' : '넣기', okClose: true, okOff: v.book ? '' : '교재를 골라 주세요',
      ok: (vals) => { const n = String(vals.book || ''); if (!n) return { ok: 0, fail: [{ who: '', why: '교재를 골라 주세요' }] };
        if (r) this.cxOp({ a: 'celBook', id: r.cid, book: n }, at + ' 칸 교재를 ' + n + this.josa(n, '으로', '로') + ' 바꿨습니다'); else this.cxOp({ a: 'celAdd', crs: C.id, stg: S.id, book: n }, at + ' 칸에 ' + n + this.josa(n, '을', '를') + ' 넣었습니다'); return { ok: 1, fail: [] }; } }), tt); }
  cxCellOut(r) { const at = [this.attrText(r, '코스'), this.attrText(r, '단계')].join(' · '), n = (r.cls || []).length, go = () => this.cxOp({ a: 'celOut', id: r.cid }, at + ' 칸을 휴지통으로 옮겼습니다');
    if (!n) { go(); return; }
    this.openConfirm({ title: '칸 빼기 · ' + at, whoT: '빼는 칸', who: [at + ' · ' + r.name], lnT: '이 칸을 빼면', lines: [{ t: '클래스 ' + n + '곳이 고름', s: '그 클래스 연결도 같이 휴지통으로 갑니다' }, { t: '학생이 이미 받은 진도교재', s: '그대로입니다' }], okT: '빼기', okTone: 'danger', okClose: true, ok: () => { go(); return { ok: 1, fail: [] }; } }, '칸 빼기'); }
  cxPgGo(r) { const g = r ? this.lxGo('교재', r.name) : null; if (g) this.infGo(g, null); else this.flash('교재 페이지를 찾지 못했습니다'); }   /* ⤢ = 교재 개별 페이지(칸은 개별 페이지가 없음 — 주인 = 교재, 결정 개별페이지-주인만) */
  // ── 클래스 커리큘럼 탭(6-3b · 대표 261221 결정 화면/클래스-커리큘럼-탭): 클래스 보조창 · 개별 페이지의 '커리큘럼' 탭이 이 화면을 끼움(class-block clCurrEm — 거르기 '고른 클래스 포함 <클래스 이름>') ──
  //   같은 교차표(mxCrossView)의 일부분: 기본 = 이 클래스가 고른 칸만(칸이 있는 코스 · 단계만), '전체 보기' 칩을 켜면 지도 전체 — 고른 칸 진하게 · 안 고른 칸 흐리게. 축 · 칸 교재는 여기서 안 고침('전체 지도에서 고치기 ↗').
  //   흐린 칸 누름 = 이 칸 받기(pickCells add — 지금 수강학생마다 진도교재 '다음') · 고른 칸 누름 = 보조창: 사용 중(다음 · 진행 중 · 완료, 진도율 막대) / 사용 안 함(없음 · 미사용 → '교재 등록' = giveCellBook) / 칸 정보(칸 빼기 = pickCells remove, 진도는 남음).
  //   예시 길 저장 = lx.cel[].cls(고른 클래스 이름) · lx.use = [{ cel, cls, stu, st(다음 | 진행 중 | 완료 | 미사용), r(진도율 0~1) }] — 줄 없음 = 진도교재 없음. 과목이 여럿(다른 과목 지도의 칸도 받은 반)이면 과목 칩이 같이 나옴
  cxCm() { if (this._cxCmV !== undefined) return this._cxCmV; let on = false; try { const q = String(location.search || ''), m = /[?&]f=([^&]*)/.exec(q); on = /[?&]emb=1(&|$)/.test(q) && !!m && decodeURIComponent(m[1]).indexOf('고른 클래스') >= 0; } catch (e) { on = false; } if (on) this.cxCmFit(); return (this._cxCmV = on); }
  /* 클래스 보조창 안(좁은 끼움 틀)에서는 칸 보조창이 틀 폭을 넘지 않게 — 틀은 고치지 않고 이 화면에서만 폭을 맞춤 */
  cxCmFit() { try { if (document.getElementById('cxcm-fit')) return; const st = document.createElement('style'); st.id = 'cxcm-fit'; st.textContent = 'aside[data-aside]{max-width:100%}aside[data-aside]:not([data-pg="1"])>:not(.awh){min-width:0}'; document.head.appendChild(st); } catch (e) {} }
  cxCls() { let R = []; try { const P = window.hadaPage; R = (P && P.emb && P.rules) || []; if (!R.length) { const m = /[?&]f=([^&]*)/.exec(String(location.search || '')), j = m ? JSON.parse(decodeURIComponent(m[1])) : []; R = Array.isArray(j[0]) ? j : [j]; } } catch (e) { R = []; } const x = R.find((q) => Array.isArray(q) && q[0] === '고른 클래스'); return x ? String(x[2] || '') : ''; }
  cxClsSubj0(nm) { const x = this.scrLxRows('clsstd').find((q) => q.name === nm); return x ? String(x.subj || '') : ''; }   /* 그 클래스의 과목(예시 = 클래스 화면 저장) */
  cxCmStus0(nm) { const U = []; this.enrAll().forEach((e) => { if (e.cls === nm && this.enrOnNow(e.s, e.e, e.pz) && U.indexOf(e.stu) < 0) U.push(e.stu); }); return U; }   /* 그 클래스의 지금 수강학생(공용 수강 저장) */
  cxHas(r) { const nm = this.cxCls(); return !!nm && (r.cls || []).indexOf(nm) >= 0; }
  cxCmSubs() { return this.cxOnce('cms', () => { const D = this.cxD(), nm = this.cxCls(), own = this.cxClsSubj0(nm), C = {}; D.crs.forEach((x) => { C[x.id] = x.sub; });
    const map = this.cxSubs().filter((s) => D.crs.some((x) => x.sub === s) || D.stg.some((x) => x.sub === s)), has = (s) => D.cel.some((c) => C[c.crs] === s && (c.cls || []).indexOf(nm) >= 0);
    const ownX = own && map.indexOf(own) < 0 ? [own] : [];   /* 그 클래스 과목은 지도가 없어도 목록 맨 앞(빈 안내) — 다른 과목 지도가 클래스 과목인 듯 보이지 않게 */
    return { all: ownX.concat(map), mine: ownX.concat(map.filter((s) => s === own || has(s))), own, has }; }); }
  cxCmSub() { const Q = this.cxCmSubs(), L = this.state.cxAll ? Q.all : Q.mine, p = this.state.cxSubP; if (p && L.indexOf(p) >= 0) return p; return (L.indexOf(Q.own) >= 0 ? Q.own : L.find(Q.has)) || L[0] || ''; }   /* 처음 과목 = 그 클래스 과목(지도가 없으면 빈 안내 · 다른 과목 지도에서 받은 칸은 과목 칩으로) — 클래스 과목이 비었을 때만 칸을 받은 과목 */
  cxCmCells() { const sub = this.cxSub(); return this.rows().filter((r) => r.sub === sub); }
  cxCmAx(kind) { const L = this.cxAxis(kind), k = kind === 'crs' ? 'crs' : 'stg'; if (this.state.cxAll) return L; const on = {}; this.cxCmCells().forEach((r) => { if (this.cxHas(r)) on[r[k]] = 1; }); return L.filter((x) => on[x.id]); }
  cxCmNone() { const Q = this.cxCmSubs(), sub = this.cxSub(), D = this.cxD(); if (!Q.all.length) return '커리큘럼 지도가 아직 없습니다 · 라이브러리 › 커리큘럼에서 코스 · 단계 · 교재를 먼저 넣습니다';
    if (sub && !D.crs.some((x) => x.sub === sub) && !D.stg.some((x) => x.sub === sub)) return sub + ' 커리큘럼 지도가 아직 없습니다 · 전체 지도에서 코스 · 단계 · 교재를 먼저 넣습니다';   /* 그 클래스 과목에 지도가 없을 때 */ return this.state.cxAll || this.cxCmCells().some((r) => this.cxHas(r)) ? '' : '고른 칸이 없습니다 · 전체 보기를 켜고 받을 칸을 누르세요'; }
  /* 머리 요약 한 줄(대표 261221): '문법 지도 · 코스 n · 단계 n · 칸 n/n 채움 · 고른 클래스 n곳' — 클래스 탭은 끝이 '이 클래스가 고른 칸 n' */
  cxSum() { const sub = this.cxSub(); if (!sub) return null; const cm = this.cxCm(), A = this.cxAxis('crs').length, B = this.cxAxis('stg').length, L = (cm ? this.cxCmCells() : this.rows()).filter((r) => r.sub === sub), U = {}; L.forEach((r) => (r.cls || []).forEach((n) => { U[n] = 1; }));
    return cm ? { b: sub, t: ' 지도 · 칸 ' + L.length + '/' + A * B + ' 채움 · 이 클래스 ' + L.filter((r) => this.cxHas(r)).length + '칸' } : { b: sub, t: ' 지도 · 코스 ' + A + ' · 단계 ' + B + ' · 칸 ' + L.length + '/' + A * B + ' 채움 · 고른 클래스 ' + Object.keys(U).length + '곳' }; }   /* 클래스 탭은 좁은 보조창에 맞게 짧게 */
  cxCmChips() { const Q = this.cxCmSubs(), all = !!this.state.cxAll, L = all ? Q.all : Q.mine, cur = this.cxSub();
    return [{ t: '전체 보기', on: all, go: () => this.setState({ cxAll: !all, aside: false, none: true }) }].concat(L.length > 1 ? L.map((t) => ({ t, on: t === cur, go: () => this.setState({ cxSubP: t, aside: false, none: true }) })) : []); }   /* 전체 보기가 맨 앞(좁은 보조창에서도 스크롤 없이 닿게) */
  cxMapGo() { try { const sub = this.cxCm() ? this.cxSub() : ''; if (sub) sessionStorage.setItem('hada-v3-curr-sub', sub); } catch (e) { /* 과목을 못 넘기면 처음 과목으로 열림 */ }   /* 전체 지도를 이 클래스 탭이 보던 과목으로 엶 — 받는 쪽 cxSubReq */
    try { (window.top || window).location.hash = '#/' + encodeURIComponent('라이브러리') + '/' + encodeURIComponent('커리큘럼'); } catch (e) { /* 못 옮기면 그대로 */ } }
  cxCmSpec(s) {
    s.tabs = s.tabs.map((t) => Object.assign({}, t, { empty: { how: '클래스가 고른 칸이 여기에 보입니다' } }));
    s.addTip = '전체 보기에서 칸을 눌러 받습니다'; s.mvText = '';
    s.hooks = Object.assign({}, s.hooks, { addRow: () => { this.setState({ cxAll: true }); this.flash('전체 보기에서 흐린 칸을 누르면 이 클래스가 받습니다'); }, bkOpen: () => this.flash('칸은 전체 보기에서 하나씩 받습니다') });
    s.cross = { rowH: '코스', sum: () => this.cxSum(), none: () => this.cxCmNone(),
      rows: () => this.cxCmAx('crs').map((x) => ({ k: x.id, t: x.name })), cols: () => { const A = this.cxAxis('stg').map((x) => x.id); return this.cxCmAx('stg').map((x) => ({ k: x.id, h: x.name, n: A.indexOf(x.id) + 1 })); },   /* 머리 번호 = 지도 전체에서의 단계 순서(고른 칸만 볼 때도 같은 번호) */
      at: (r) => [r.crs, r.stg], all: () => this.cxCmCells().filter((r) => this.state.cxAll || this.cxHas(r)), on: (r) => this.cxHas(r), dim: (r) => this.cxPickAsk(r),
      cell: (r) => { const M = this.propMark('교재', r.name), c = (typeof this.optColOf === 'function' && this.optColOf('과목', r.sub || '')) || [M.bg, M.ink]; const n = (r.cls || []).length; return { t: r.name, s: this.cxBookS(this.cxBook(r.name)), d: M.d, ibg: c[0], ink: c[1], n: '클래스 ' + n + '곳', nDim: !n }; },
      chips: () => this.cxCmChips(), link: { t: '전체 지도에서 고치기 ↗', go: () => this.cxMapGo() } };
    s.aside = Object.assign({}, s.aside, { label: '칸 학생 서랍', infoAside: true, tabs: ['사용 중'], ntabs: ['사용 안 함', '칸 정보'],
      em: (r, c, tab) => (tab === '사용 중' ? this.cxUseEm(r) : null), ntEm: (r, tab) => (tab === '사용 안 함' ? this.cxNoEm(r) : null),
      head: (r) => ({ badge: null, info: [[this.attrText(r, '코스'), this.attrText(r, '단계'), this.cxCls()].filter(Boolean).join(' · ')] }),
      blocks: (r) => this.cxCmBlocks(r) });
    return s; }
  // 칸의 학생 = { using: [{ stu, st, r, enr }], unused: [{ stu, st, enr }], load } — 예시 = lx.use에서, 서버 = op cellStudents(아래 srvWrap)
  cxCmStu(r) { const nm = this.cxCls(), U = (this.state.lx || {}).use || [], using = [], unused = [];
    this.cxCmStus0(nm).forEach((stu) => { const u = U.find((q) => q.cel === r.cid && q.cls === nm && q.stu === stu); if (u && u.st !== '미사용') using.push({ stu, st: u.st || '다음', r: Number(u.r) || 0 }); else unused.push({ stu, st: u ? '미사용' : '' }); });
    return { using, unused, load: false }; }
  cxStuT(v) { const L = typeof this.lxOf === 'function' ? this.lxOf('학생', v) : null; return L ? L.t : String(v || '').split('\u2063')[0]; }   /* 이름(학교학년) 한 꼴 — 이어진 값 부품과 같은 글 */
  cxStuIc(v) { return this.propMark('학생', String(v || '').split('\u2063')[0].trim()); }   /* 학생 줄 = 사람 아이콘 + 학생 색(결정 줄-아이콘) */
  cxUseEm(r) { const Q = this.cxCmStu(r), C = { '다음': '⟦값:회색-5⟧', '진행 중': '⟦값:강조-중간⟧', '완료': '⟦값:초록-6⟧' }, O = ['진행 중', '다음', '완료'];
    const L = Q.using.slice().sort((a, b) => O.indexOf(a.st) - O.indexOf(b.st) || b.r - a.r);
    return { id: 'cxuse', pk: this.rowKey(r), t: '사용 중', unit: '명', kinds: ['chart'], kind: 'chart', rows: () => L, key: (x) => x.enr || x.stu, perm: { add: false, edit: false },
      none: Q.load ? '불러오는 중…' : '이 교재를 쓰는 학생이 없습니다 — 사용 안 함 탭에서 교재를 등록합니다', note: '막대 = 진도율(체크한 칸 ÷ 전체 칸)',
      line: (x) => ({ t: this.cxStuT(x.stu) }), bar: (x) => ({ t: this.cxStuT(x.stu), s: x.st, v: x.r, lab: Math.round(x.r * 100) + '%', c: C[x.st] || C['다음'], ic: this.cxStuIc(x.stu) }),
      go: (x) => this.cxStuGo(x) }; }
  cxNoEm(r) { const Q = this.cxCmStu(r), L = Q.unused;
    return { id: 'cxno', pk: this.rowKey(r), t: '사용 안 함', unit: '명', kinds: ['list'], kind: 'list', rows: () => L, key: (x) => x.enr || x.stu, perm: { add: L.length > 0, edit: false },
      none: Q.load ? '불러오는 중…' : '이 클래스 수강학생이 모두 이 교재를 쓰고 있습니다', note: '교재 등록 = 고른 학생에게 이 교재의 진도교재를 다음으로 만듭니다',
      line: (x) => ({ t: this.cxStuT(x.stu), meta: x.st === '미사용' ? '미사용' : '진도교재 없음', ic: this.cxStuIc(x.stu) }),
      add: { t: '교재 등록', go: () => this.cxGiveAsk(r, L) }, go: (x) => this.cxGiveAsk(r, L, x) }; }
  cxStuGo(x) { const p = this.stuSplit ? this.stuSplit(x.stu) : { name: x.stu, k: '' }; if (typeof this.stuOpenGo === 'function') this.stuOpenGo(p.k, p.name); }
  cxCmBlocks(r) { const b = this.cxBook(r.name), ro = (id, label, v) => ({ id, label, v, kind: '자동', why: { k: 'auto' } }), Q = this.cxCmStu(r), nm = this.cxCls(), at = [this.attrText(r, '코스'), this.attrText(r, '단계')].join(' · ');
    const info = { title: '칸 정보', row: this.rowKey(r), menu: ['라이브러리', '커리큘럼'], narrow: true, noSeg: true, secs: [
      { t: '교재', rows: [ro('cx-book', '교재', this.ivLx('교재', r.name)), ro('cx-kind', '종류', this.ivText(b ? b.kind : '')), ro('cx-units', '분량', this.ivText(b ? this.unitText(b.units, b.unit) : ''))] },
      { t: '자리', rows: [ro('cx-sub', '과목', r.sub ? this.ivChip(r.sub, this.subC()[r.sub]) : this.ivEmpty()), ro('cx-crs', '코스', this.ivText(this.attrText(r, '코스'))), ro('cx-stg', '단계', this.ivText(this.attrText(r, '단계')))] },
      { t: '이 클래스', rows: [ro('cx-cls', '클래스', this.ivLx('클래스', nm)), ro('cx-use', '사용 중', this.ivText(Q.using.length + '명')), ro('cx-no', '사용 안 함', this.ivText(Q.unused.length + '명'))] }] };
    return { info, btns: [{ id: 'cx-unpick', t: '칸 빼기', tone: 'plain', go: () => this.cxUnpickAsk(r) }, { id: 'cx-map', t: '전체 지도에서 고치기 ↗', tone: 'plain', go: () => this.cxMapGo() }],
      pv: { t: '칸을 빼면', lines: [{ t: at + ' 칸이 이 클래스 커리큘럼에서 빠집니다', s: '학생이 이미 받은 진도교재와 진도는 그대로 남습니다' }], note: '' } }; }
  cxPickAsk(r) { const nm = this.cxCls(), at = [this.attrText(r, '코스'), this.attrText(r, '단계')].join(' · '); if (!nm) return;
    this.openConfirm({ title: '이 칸 받기 · ' + at, whoT: '받는 칸', who: [at + ' · ' + r.name], lnT: nm + this.josa(nm, '이', '가') + ' 이 칸을 받으면', lines: [{ t: r.name, s: this.cxBookS(this.cxBook(r.name)) }, { t: '지금 수강학생에게 진도교재가 생깁니다', s: '이 교재를 아직 안 받은 학생마다 다음으로 — 이미 쓰는 학생은 그대로' }, { t: '뒤에 들어오는 학생', s: '반에 들어올 때 이 교재를 다음으로 받습니다' }], okT: '받기', okClose: true,
      ok: () => { this.cxCmOp({ a: 'pick', r, cls: nm }, nm + this.josa(nm, '이', '가') + ' ' + at + ' 칸(' + r.name + ')을 받았습니다'); return { ok: 1, fail: [] }; } }, '이 칸 받기'); }
  cxUnpickAsk(r) { const nm = this.cxCls(), at = [this.attrText(r, '코스'), this.attrText(r, '단계')].join(' · '); if (!nm) return;
    this.openConfirm({ title: '칸 빼기 · ' + at, whoT: '빼는 칸', who: [at + ' · ' + r.name], lnT: nm + '에서 이 칸을 빼면', lines: [{ t: '이 클래스 커리큘럼에서 빠집니다', s: '지도의 칸과 교재는 그대로입니다' }, { t: '학생이 이미 받은 진도교재', s: '진도와 함께 그대로 남습니다' }, { t: '뒤에 들어오는 학생', s: '이 교재를 받지 않습니다' }], okT: '빼기', okTone: 'danger', okClose: true,
      ok: () => { this.cxCmOp({ a: 'unpick', r, cls: nm }, nm + '에서 ' + at + ' 칸을 뺐습니다 · 진도는 남아 있습니다'); return { ok: 1, fail: [] }; } }, '칸 빼기'); }
  cxGiveAsk(r, L, one) { const nm = this.cxCls(), opts = L.map((x, i) => ({ v: String(i), t: this.cxStuT(x.stu) + (x.st === '미사용' ? ' · 미사용' : '') })); if (!L.length) return;
    this.openConfirm((v) => { const on = String(v.stu == null ? '' : v.stu).split(',').filter((t) => t !== '');
      return { title: '교재 등록 · ' + r.name, fields: [{ id: 'stu', label: '학생', kind: 'multi', v: one ? String(L.indexOf(one)) : opts.map((o) => o.v).join(','), opts }], lnT: '등록하면', lines: [{ t: '고른 학생에게 이 교재가 진도교재 \'다음\'으로 생깁니다', s: '미사용이던 학생은 \'다음\'으로 돌아옵니다' }, { t: '시작은 저절로 되지 않습니다', s: '학습활동이 처음 적히면 진행 중이 됩니다' }], okT: '교재 등록', okClose: true, okOff: on.length ? '' : '학생을 골라 주세요',
        ok: (w) => { const P = String(w.stu == null ? '' : w.stu).split(',').filter((t) => t !== '').map((i) => L[+i]).filter(Boolean); if (!P.length) return { ok: 0, fail: [{ who: '', why: '학생을 골라 주세요' }] };
          this.cxCmOp({ a: 'give', r, cls: nm, L: P }, r.name + this.josa(r.name, '을', '를') + ' ' + P.length + '명에게 등록했습니다 · 진도교재 다음'); return { ok: 1, fail: [] }; } }; }, '교재 등록'); }
  // 고치기(예시 길 = lx · 서버 길 = 아래 cxCmSrvOp) — op = { a: pick | unpick | give, r(칸 줄), cls(클래스 이름), L(학생 줄 — give) }
  cxCmOp(op, msg) { const before = JSON.parse(JSON.stringify(this.state.lx || {})), X = JSON.parse(JSON.stringify(before)), c = (X.cel || []).find((q) => q.id === op.r.cid); if (!c) return; X.use = X.use || [];
    const next = (stu) => { const u = X.use.find((q) => q.cel === c.id && q.cls === op.cls && q.stu === stu); if (!u) X.use.push({ cel: c.id, cls: op.cls, stu, st: '다음', r: 0 }); else if (u.st === '미사용') u.st = '다음'; };
    if (op.a === 'pick') { if ((c.cls || []).indexOf(op.cls) < 0) c.cls = (c.cls || []).concat([op.cls]); this.cxCmStus0(op.cls).forEach((stu) => { if (!X.use.some((q) => q.cel === c.id && q.cls === op.cls && q.stu === stu)) next(stu); }); }   /* 받으면 진도교재가 없는 수강학생마다 '다음'(미사용은 그대로 — 교재 등록에서 되살림) */
    else if (op.a === 'unpick') c.cls = (c.cls || []).filter((n) => n !== op.cls);   /* 빼도 lx.use(진도)는 그대로 */
    else if (op.a === 'give') op.L.forEach((x) => next(x.stu));
    this.setState(Object.assign({ lx: X }, op.a === 'unpick' ? { aside: false, none: true } : {})); this.notice(msg, before); }
  // ── 서버 모드(입구 ?srv=1 로그인) — 서버 문서 docs/화면-창구-연결.md 판 118 · 약속표 10장. 꺼져 있으면 위 예시 길 그대로 ──
  //   읽기 = 보기 코스목록 · 단계목록(이름 · 순서 · 과목 · 과목id · 관id · 칸수 · 클래스수) · 칸목록(코스id · 단계id · 라이브러리 · 라이브러리id · 종류 · 전체단원 · 단위 · 클래스수 · 클래스ids) + 과목목록 · 라이브러리목록 · 클래스목록(이름 · id).
  //   쓰기 = create(curriculum_courses · curriculum_stages { branch_id, subject_id, name } · curriculum_cells { course_id, stage_id, book_id }) · edit(이름 · 순서 칸의 src, 칸 교재 = book_id) · trash. 거절 문구는 서버 why 그대로 알림
  cxSrvLoad() { const q = this._cxQ = (this._cxQ || 0) + 1; this._cxL = 1; const N = ['코스목록', '단계목록', '칸목록', '과목목록', '라이브러리목록', '클래스목록'];
    return Promise.all(N.map((name) => this.srvCall({ op: 'slice', name }))).then((A) => { if (q !== this._cxQ) return; this._cxL = 0; const bad = A.find((r) => !r || !r.ok);
      if (bad) { this.setState({ cxS: this.state.cxS || {}, srvRows: this.state.srvRows || [], srvE: this.srvSay(bad.why) }); return; }
      const o = {}; N.forEach((n, i) => { o[n] = A[i].rows || []; }); this.setState({ cxS: o, srvRows: o['칸목록'], srvE: '', cxCS: null }); }); }
  cxSrvD() { const S = this.state.cxS; if (S === undefined) { if (!this._cxL) this.cxSrvLoad(); this.srvWatchOn(); return null; } return this.cxOnce('srv', () => { const T = (x, k) => this.srvT((x.cells || {})[k]), br = this.srvBrDef(), mine = (x) => !br || !T(x, '관id') || T(x, '관id') === br.id;
      const ax = (n) => (S[n] || []).filter(mine).map((x) => ({ id: String(x.row), sub: T(x, '과목'), subId: T(x, '과목id'), name: T(x, '이름'), ord: Number(T(x, '순서')) || 0, clsN: Number(T(x, '클래스수')) || 0, x }));
      const CN = {}; (S['클래스목록'] || []).forEach((x) => { CN[String(x.row)] = T(x, '이름'); });
      const ids = (c) => (!c ? [] : c.many ? (c.items || []).map((q) => String(q.v)) : String(c.v == null ? '' : c.v).replace(/[{}\[\]"]/g, '').split(',').map((q) => q.trim()).filter(Boolean));
      const cel = (S['칸목록'] || []).filter(mine).map((x) => ({ id: String(x.row), crs: T(x, '코스id'), stg: T(x, '단계id'), book: T(x, '라이브러리'), bookId: T(x, '라이브러리id'), kind: T(x, '종류'), units: T(x, '전체단원'), unit: T(x, '단위'), clsN: Number(T(x, '클래스수')) || 0, cls: ids((x.cells || {})['클래스ids']).map((q) => CN[q] || '').filter(Boolean), x }));
      return { crs: ax('코스목록'), stg: ax('단계목록'), cel, clsL: (S['클래스목록'] || []).map((x) => ({ id: String(x.row), name: T(x, '이름'), sub: T(x, '교습과목') })), subs: (S['과목목록'] || []).filter((x) => T(x, '사용') !== 'false').map((x) => ({ id: String(x.row), name: T(x, '이름') })),
        books: (S['라이브러리목록'] || []).map((x) => ({ id: String(x.row), name: T(x, '이름'), sub: T(x, '과목'), kind: T(x, '종류') || '교재', units: T(x, '전체단원'), unit: T(x, '단위'), pub: T(x, '출판사'), grade: '', on: T(x, '사용') !== 'false' })) }; }); }
  cxSrvSay(r, msg) { if (r && r.ok) { this.notice(msg); } else this.notice('저장하지 못했습니다 · ' + this.srvSay(r && r.why)); return this.cxSrvLoad(); }
  cxSrvOp(op, msg) { const D = this.cxSrvD(); if (!D) return; const K = op.kind === 'stg' ? 'stg' : 'crs', t = K === 'stg' ? 'curriculum_stages' : 'curriculum_courses', src = (x, col) => ((x.x.cells || {})[col] || {}).src, cellV = (x, col) => { const c = (x.x.cells || {})[col] || {}; return c.v === undefined ? null : c.v; };
    const seq = (steps) => steps.reduce((p, f) => p.then((r) => (r && r.ok ? f() : r)), Promise.resolve({ ok: true })).then((r) => this.cxSrvSay(r, msg));
    if (op.a === 'axAdd') { const br = this.srvBrDef(), sb = D.subs.find((s) => s.name === op.sub); if (!br || !sb) { this.notice('저장하지 못했습니다 · ' + (!br ? '볼 수 있는 관이 없음' : '과목을 찾지 못함')); return; }
      seq([() => this.srvCall({ op: 'create', items: [{ t, values: { branch_id: br.id, subject_id: sb.id, name: op.name } }] })]); }
    else if (op.a === 'axName') { const x = D[K].find((q) => q.id === String(op.id)), s = x && src(x, '이름'); if (!s) { this.notice("저장하지 못했습니다 · '이름' 칸은 여기서 수정할 수 없습니다"); return; } seq([() => this.srvCall({ op: 'edit', src: s, value: op.name, expect: cellV(x, '이름') })]); }
    else if (op.a === 'axMove') seq(op.ids.map((id, i) => { const x = D[K].find((q) => q.id === String(id)); return x && x.ord !== i + 1 && src(x, '순서') ? () => this.srvCall({ op: 'edit', src: src(x, '순서'), value: String(i + 1), expect: cellV(x, '순서') }) : null; }).filter(Boolean));   /* 끌어 옮기기 = 바뀐 줄의 ord만 */
    else if (op.a === 'axOut' || op.a === 'celOut') { const items = [{ t: op.a === 'celOut' ? 'curriculum_cells' : t, id: String(op.id) }]; this.setState({ aside: false, none: true });
      seq([() => this.srvCall({ op: 'trash', items }).then((r) => (r && r.need_confirm ? this.srvCall({ op: 'trash', items, confirm: true }) : r))]); }   /* 화면이 클래스 수를 보이고 이미 물었음 → 서버가 확인을 요구하면 확인으로 다시 */
    else if (op.a === 'celAdd' || op.a === 'celBook') { const b = D.books.find((q) => q.name === op.book); if (!b) { this.notice('저장하지 못했습니다 · 라이브러리에서 그 교재를 찾지 못함'); return; }
      if (op.a === 'celAdd') seq([() => this.srvCall({ op: 'create', items: [{ t: 'curriculum_cells', values: { course_id: String(op.crs), stage_id: String(op.stg), book_id: b.id } }] })]);
      else { const c = D.cel.find((q) => q.id === String(op.id)); if (!c) return; seq([() => this.srvCall({ op: 'edit', src: src(c, '라이브러리id') || src(c, '라이브러리') || { t: 'curriculum_cells', id: c.id, c: 'book_id' }, value: b.id, expect: c.bookId || null })]); } } }
  // 클래스 커리큘럼 탭 서버 길(판 118): 칸 학생 = op cellStudents { class, cell } → using · unused(줄 = enrollment · name · status · ratio) · 칸 받기 · 빼기 = op pickCells { class, add | remove } · 교재 등록 = op giveCellBook { class, cell, enrollments } → made · reopened · skipped. 클래스 id = 클래스목록 줄(이름으로 찾음)
  cxCmSrvCls() { const D = this.cxSrvD(), nm = this.cxCls(); return (D && D.clsL.find((x) => x.name === nm)) || null; }
  cxCmSrvStu(r) { const c = this.cxCmSrvCls(), k = c ? c.id + '|' + r.cid : '', S = this.state.cxCS; if (!c) return { using: [], unused: [], load: false }; if (S && S.k === k) return S;
    if (this._cxCSk !== k) { this._cxCSk = k; this.srvCall({ op: 'cellStudents', class: c.id, cell: String(r.cid) }).then((a) => { if (this._cxCSk !== k) return; this._cxCSk = '';
      const ln = (x) => ({ stu: String(x.name || ''), enr: String(x.enrollment || ''), st: String(x.status || ''), r: Number(x.ratio) || 0 }), ok = !!(a && a.ok);
      if (!ok) this.notice('학생 목록을 읽지 못했습니다 · ' + this.srvSay(a && a.why));
      this.setState({ cxCS: { k, using: ok ? (a.using || []).map(ln) : [], unused: ok ? (a.unused || []).map(ln) : [], load: false } }); }); }
    return { using: [], unused: [], load: true }; }
  cxCmSrvOp(op, msg) { const c = this.cxCmSrvCls(); if (!c) { this.notice('저장하지 못했습니다 · 클래스를 찾지 못함'); return; } const cell = String(op.r.cid), n = (v) => (Array.isArray(v) ? v.length : Number(v) || 0), done = (r, m) => { this.setState({ cxCS: null }); return this.cxSrvSay(r, m); };
    if (op.a === 'pick') this.srvCall({ op: 'pickCells', class: c.id, add: [cell] }).then((r) => done(r, msg));
    else if (op.a === 'unpick') { this.setState({ aside: false, none: true }); this.srvCall({ op: 'pickCells', class: c.id, remove: [cell] }).then((r) => done(r, msg)); }
    else if (op.a === 'give') this.srvCall({ op: 'giveCellBook', class: c.id, cell, enrollments: op.L.map((x) => x.enr).filter(Boolean) }).then((r) => done(r, r && r.ok ? op.r.name + ' 교재 등록 · 새로 ' + n(r.made) + '명' + (n(r.reopened) ? ' · 미사용에서 ' + n(r.reopened) + '명' : '') + (n(r.skipped) ? ' · 이미 쓰는 ' + n(r.skipped) + '명은 그대로' : '') : msg)); }
  srvWatch() { return /^(curriculum_|class_books|books|subjects|progresses|enrollments)/; }
  static {
    const P = this.prototype, tog = P.scTog, am = P.asideMake, hl = P.asHelpL, hv = P.asHelpVals;
    P.scTog = function (v) { const SC = this.scSc(); if (!SC || SC.label !== '과목') return tog.call(this, v); const M = Object.assign({}, this.state.scOn || {}); M[this.scKeyN()] = [v]; this.setState({ scOn: M, scMenu: false, row: 0, none: true, sel: {}, anc: null }); };   /* 과목 칩 = 하나만 고름(지도는 과목마다 한 장) */
    P.asHelpL = function () { const L = hl.call(this); if (!L || this.cxCm()) return L; const H = this.SPEC().aside.help; return this.cxHelpAx().map((x) => ({ g: H[x.gi], gi: x.gi, r: { k0: 'cxax:' + x.id, name: x.name, cxAx: x } })).concat(L); };   /* 도우미 줄 = 축(빈 코스 · 빈 칸 있는 코스) 먼저 + 칸 줄 */
    P.asHelpVals = function (v, asideOn) { hv.call(this, v, asideOn); if (asideOn || !v.chgOn || v.chgT !== '할 일 도우미' || !Array.isArray(v.chgRows)) return; const L = this.asHelpL() || []; v.chgRows.forEach((q, i) => { const x = L[i] && L[i].r && L[i].r.cxAx; if (x) q.pick = () => this.cxCellPick(x.id, x.stg, null); }); };   /* 축 줄을 누르면 그 코스의 첫 빈 칸 '교재 넣기' 창(줄이 아니라 보조창은 없음) */
    P.asideMake = function (v, c) { am.call(this, v, c); const r = c && c.sel0; if (v.ah && r && !c.isNw) v.ah.pgGo = () => this.cxPgGo(r); };
    this.srvWrap({
      cxD(o) { const D = this.cxSrvD(); return D ? { crs: D.crs, stg: D.stg, cel: D.cel } : { crs: [], stg: [], cel: [] }; },
      cxBooks(o) { const D = this.cxSrvD(); return D ? D.books : []; },
      cxSubs0(o) { const D = this.cxSrvD(); return D ? D.subs.map((s) => s.name) : []; },
      cxClsN(o, kind, x, cells) { return x.clsN != null ? x.clsN : cells.reduce((n, c) => n + (c.clsN || 0), 0); },   /* 빼기 전에 물어볼 수 = 그 줄의 클래스수(서버 계산 칸) */
      cxOp(o, op, msg) { return this.cxSrvOp(op, msg); },
      cxClsSubj0(o, nm) { const D = this.cxSrvD(), c = D && D.clsL.find((x) => x.name === nm); return c ? c.sub : ''; },
      cxCmStu(o, r) { return this.cxCmSrvStu(r); },
      cxCmOp(o, op, msg) { return this.cxCmSrvOp(op, msg); },
      srvLoad(o) { return this.cxSrvLoad(); },   /* 실시간 다시 읽기(srv-rows srvWatchOn) · 못 읽음 [다시 읽기]도 지도 여섯 보기를 같이 읽음 */
      renderVals(o) { return this.srvEmpty(o.call(this)); } });
  }
