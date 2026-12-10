  // ○__TITLE__ — 표준 표 페이지(261210 대표 "전부 옮기고"): 기본 틀 + 공용 표 + 메뉴 명세(tools/db-specs.cjs "__ID__"의 탭 · 열을 그대로). 데이터 = 예시 + 브라우저 저장(lx)
  //   tools/std/mkplain.cjs가 명세를 읽어 이 자리를 채움 — 명세를 고치면 다시 돌린다. 시제품은 줄이 비어 있고(서버에 연결하며 채움) 줄 추가 · 고치기 · 탭 옮기기 · 삭제 · 복제는 공용 표가 한다.
  PS() { return __PS__; }
  SPEC() { return this._spec || (this._spec = (() => { const P = this.PS(), CS = (c) => { const o = Object.assign({ name: c.name, type: c.type, get: (r) => r[c.key], ph: c.name }, c.ro ? {} : { key: c.key }); if (this.plOpts) Object.defineProperty(o, 'opts', { enumerable: true, get: () => this.plOpts(c.name) || undefined }); if (this.plColX) Object.assign(o, this.plColX(c.name) || {}); return o; }   /* plColX = 화면 덧붙임이 칸 하나를 바꿈(예: 청구 메모 칸 get · act) */, C = ['#1E6B3A', '#2349A3', '#8A4A0B', '#6B6962', '#5B3499'];
    return {
    noun: P.noun, unit: P.unit, tn: P.tn,
    /* 보조창 탭(대표 261210 "정보 · 기록 · 관련 기록 — 상담도 비슷, 피드 보기면 기록 탭만 제외"): 명세 feed.body가 있으면 기록(본문 편집기) · rel이 있으면 관련 기록. 피드 보기에서는 본문이 피드에 보이므로 기록 탭을 뺌 */
    aside: { label: P.noun + ' 상세 서랍',
      tabs: P.feed && P.feed.body ? () => ['정보'].concat(this.plFeedOn() ? [] : ['기록'], P.rel ? ['관련 기록'] : []) : ['정보'],
      em: (r, c, tab) => (tab === '관련 기록' ? this.plRelEm(r) : null), tabT: (r, t) => (t === '관련 기록' && P.rel && r[(P.cols.find((x) => x.name === P.rel.by) || {}).key] ? r[(P.cols.find((x) => x.name === P.rel.by) || {}).key] + ' 관련 기록' : ''),
      head: (r) => ({ info: [r.status].concat(P.cols.slice(0, 2).map((c) => r[c.key]).filter(Boolean)) }), blocks: (r, c, tab) => (tab === '기록' ? this.plDocBlock(r) : this.plBlocks(r, c)) },
    perm: this.plPerm ? this.plPerm() : undefined,   /* 화면 덧붙임 권한(예: 청구 = 고정 기록, 만들기는 수강료에서 확정) */
    view: P.view || 0, feed: P.feed || undefined,   /* 피드 보기(명세 feed = 쓴 사람 · 날짜 · 본문 칸) */
    icon: P.icon || undefined,   /* 줄 아이콘(명세 icon — 원본이면 사람이 고름, 저장 = lx.ico) */
    tabs: P.tabs.map((t, i) => Object.assign({ label: t, status: t, color: C[i % C.length], empty: { add: true } }, P.tabCols ? { cols: P.tabCols[t].map((n) => CS(P.cols.find((c) => c.name === n))) } : {})),
    manual: { label: P.title + ' 매뉴얼', at: [8, 1] },
    addTip: P.noun + ' 추가', mvText: '이 탭 상태로 추가합니다', cardNote: '상태 색 표지',
    rows: () => this.plData(),
    cover: (r) => { const i = Math.max(0, P.tabs.indexOf(r.status)); return i % 2 ? ['#E1EAFB', '#2349A3'] : ['#DDF1E3', '#1E6B3A']; },
    hooks: {
      addRow: () => this.plAdd(), newRow: () => ({}), icoSet: P.icon && P.icon['성격'] === '원본' ? (r, k) => this.plIco(r, k) : undefined,
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => this.plEdBuild(r), edCommit: () => this.plEdCommit(),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.flash(P.noun + '은(는) 한 개씩 추가합니다'), bkVals: () => {}, nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.status].concat(P.cols.slice(0, 2).map((c) => d[c.key]).filter(Boolean)), boxes: [['info', '기본 정보']],
      detail: (d, on) => on.info ? [{ title: '기본 정보', rows: [['상태', d.status]].concat(P.cols.map((c) => [c.name, d[c.key]])).map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [] },
    rowMenu: (r, go) => this.plRowMenu ? this.plRowMenu(r, go) : P.tabs.filter((t) => t !== r.status).map((t) => ({ label: t + '(으)로 이동', sub: '', d: 'M5 12h14M12 5l7 7-7 7', pick: () => this.plMove(r, t) })),
    rowAct: (act, names, LX, D, who, R) => this.plRowAct ? this.plRowAct(act, names, LX, D, who, R) : null,
    cols: P.cols.map(CS),
    xcols: [],
    list: { pre: '', badge: () => null }
  }; })()); }
  plData0() { const P = this.PS(); if (this.srcData0) return this.srcData0().map((x) => Object.assign({ k0: x.k0, name: x.name, status: x.status }, x.x || {}, Object.fromEntries(P.cols.map((c) => [c.key, (x.f || {})[c.name] == null ? "" : (x.f || {})[c.name]])))); return (P.rows || []).map((a, i) => Object.assign({ k0: 'r' + i, name: a[0], status: a[1] }, Object.fromEntries(P.cols.map((c, j) => [c.key, a[j + 2] == null ? '' : a[j + 2]])))); }
  plData() {
    const X = this.state.lx || {}, del = X.del || {}, ED = X.ed || {}, MV = X.mv || {}, D = this.plData0(), P = this.PS();
    (X.add || []).forEach((a) => D.push(Object.assign({ status: P.tabs[0] }, a))); this.dupFix(D, X);
    const ICO = X.ico || {};
    return D.filter((r) => !this.isDel(r, del)).map((r) => { const k = this.rowKey(r), o = ED[k], st = MV[k], ic = ICO[k], q = (o || st || ic) ? Object.assign({}, r, o || {}, st ? { status: st } : {}, ic ? { icon: ic } : {}) : r; return this.plPost ? this.plPost(q) : q; });
  }
  // 아이콘 고르기(공용 표 hooks.icoSet — 모양 이름 · '' 처음 모양) · 되돌리기 가능
  plIco(r, k) { const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), key = this.rowKey(r); LX.ico = Object.assign({}, LX.ico || {});
    if (k) LX.ico[key] = k; else LX.ico[key] = '-'; this.setState({ lx: LX }); this.notice((r.name || this.PS().noun) + ' 아이콘을 변경했습니다', before); }
  // 추가 = 지금 탭(없으면 첫 탭)에 '새 …' 한 줄을 바로 넣고 보조창을 엶
  plAdd() {
    const S = this.state, at = this.addAt(), P = this.PS(), LX = JSON.parse(JSON.stringify(S.lx || {})), before = JSON.parse(JSON.stringify(S.lx || {}));
    this._nseq = (this._nseq || 0) + 1; const nid = 'n-' + Date.now().toString(36) + '-' + this._nseq, n = (LX.add || []).length + 1;
    const tab = (S.stab || 0) < P.tabs.length ? P.tabs[S.stab || 0] : P.tabs[0];
    LX.add = (LX.add || []).concat([{ nid, name: '새 ' + P.noun + ' ' + n, status: tab }]);
    this.setState({ lx: LX, stab: S.stab < P.tabs.length ? S.stab : at, mm: null, pop: null });
    const D = this.rows(); this.setState({ row: D.findIndex((r) => r.nid === nid), none: false, aside: true, dtab: 0 });
    this.notice('새 ' + P.noun + this.josa(P.noun, '을', '를') + ' 추가했습니다 · 표나 보조창에서 바로 수정합니다', before);
  }
  plMove(r, to) { const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {}));
    LX.mv = Object.assign({}, LX.mv || {}, { [this.rowKey(r)]: to }); this.setState({ lx: LX }); this.notice((r.name || this.PS().noun) + this.josa(r.name || this.PS().noun, '을', '를') + ' ' + to + '(으)로 이동했습니다', before); }
  plEdBuild(r) { const P = this.PS(), ed = Object.assign({ key: this.rowKey(r), name: r.name || '' }, Object.fromEntries(P.cols.map((c) => [c.key, r[c.key] == null ? '' : String(r[c.key])]))); ed.orig = JSON.stringify(ed); return ed; }
  plEdCommit() { const S = this.state, e = S.ed, P = this.PS(); if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), o = { name: String(e.name).trim() };
    if (this.plEdX && this.plEdX(e, before)) { this.setState({ ed: null }); return; }   /* 화면 덧붙임이 저장을 맡음(예: 청구 메모 = 공용 저장 hada-v3-bn) */
    P.cols.forEach((c) => { o[c.key] = c.type === 'num' ? (String(e[c.key] || '').replace(/[^0-9]/g, '') === '' ? '' : Number(String(e[c.key]).replace(/[^0-9]/g, ''))) : e[c.key]; });
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: o });
    this.setState({ lx: LX, ed: null }); this.notice(o.name + ' 정보를 저장했습니다', before); }
  // 보조창 블록 = 공용 부품: 속성 묶음(기본 정보 — 열 전부, 누르면 표 칸 고치기)
  plFeedOn() { return !!(this.SPEC().feed && ((this.cfgOf && this.cfgOf().vw) || {}).mode === 5); }
  /* 기록 탭 = 본문 칸(명세 feed.body)을 공용 편집기(hada-doc)로 — 쓰는 대로 lx.ed에 저장(0.6초 쉬면), 되돌리기는 보조창을 닫을 때 한 번 알림 */
  plDocBlock(r) { const P = this.PS(), col = P.cols.find((c) => c.name === (P.feed || {}).body); if (!col) return {}; const HD = typeof window !== 'undefined' && window.HadaDocMd, key = this.rowKey(r), md = String(r[col.key] || '');
    if (this._pdKey !== key) { this._pdKey = key; this._pdJson = HD ? JSON.stringify(HD.fromMd(md)) : JSON.stringify([{ t: 'p', h: md }]); }
    const save = (m) => { const S = this.state, LX = JSON.parse(JSON.stringify(S.lx || {})); LX.ed = Object.assign({}, LX.ed || {}); LX.ed[key] = Object.assign({}, LX.ed[key] || {}, { [col.key]: m }); this.setState({ lx: LX }); };
    return { doc: { v: this._pdJson, ph: col.name + '을 적어 보세요 — / 블록 · **굵게** · - 목록', label: (r.name || P.noun) + ' ' + col.name,
      change: (e) => { const B = e && e.detail && e.detail.value; if (!B || !HD) return; this._pdJson = JSON.stringify(B); const m = HD.toMd(B); clearTimeout(this._pdT); this._pdT = setTimeout(() => { if (m !== String(r[col.key] || '')) save(m); }, 600); } } }; }
  /* 관련 기록 탭(명세 rel = { by: 칸 이름 }): 같은 값(예: 관련 학생)의 다른 줄 + 그 학생의 상담(공용 기록 저장 hada-v3-rec, 읽기만) — 최근이 위 */
  plRelEm(r) { const P = this.PS(), R = P.rel || {}, col = P.cols.find((c) => c.name === R.by), v = col ? String(r[col.key] || '').trim() : '', at = P.cols.find((c) => c.name === (P.feed || {}).at), body = P.cols.find((c) => c.name === (P.feed || {}).body), pk = this.rowKey(r);
    const plain = (s) => String(s || '').replace(/[#*_`>\-\[\]]/g, '').replace(/\s+/g, ' ').trim();
    let L = []; if (v) { L = this.rows().filter((x) => this.rowKey(x) !== pk && String(x[col.key] || '').split(/[,·]\s*/).map((s) => s.trim()).includes(v)).map((x) => ({ id: 'n:' + this.rowKey(x), kind: P.noun, sub: x.status, t: x.name, at: at ? String(x[at.key] || '') : '', md: body ? x[body.key] : '' }));
      let rec = []; try { const o = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-rec')) || 'null'); rec = o && Array.isArray(o.L) ? o.L : []; } catch (e) { rec = []; }
      rec.filter((x) => (x.stu || []).includes(v) && /상담/.test(String(x.kind || '') + String(x.sub || ''))).forEach((x) => L.push({ id: 'r:' + x.id, kind: '상담', sub: /학부모/.test(String(x.kind) + String(x.sub || '')) ? '학부모 상담' : '학생 상담', t: v + ' ' + (/학부모/.test(String(x.kind) + String(x.sub || '')) ? '학부모 상담' : '상담'), at: String(x.at || '').slice(0, 10), md: x.md }));
      L.sort((a, b) => String(b.at).localeCompare(String(a.at))); }
    const KC = { 상담: ['#FDEBD9', '#8A4A0B'] };
    return { id: 'plrel', pk, t: (v || R.by) + ' 관련 기록', unit: '건', kinds: ['list'], rows: () => L, key: (x) => x.id, none: v ? '이 ' + R.by + '의 다른 기록이 없습니다' : R.by + '을(를) 먼저 정하면 같은 ' + R.by + '의 기록과 상담이 모입니다',
      line: (x) => { const C = KC[x.kind] || ['#E1EAFB', '#2349A3']; return { t: x.t, s: [x.at, plain(x.md).slice(0, 40)].filter(Boolean).join(' · '), b: x.kind === '상담' ? x.sub : x.kind + ' · ' + x.sub, bBg: C[0], bInk: C[1], dot: C[1] }; },
      detail: (x) => [['종류', x.kind + ' · ' + x.sub], ['날짜', x.at || '-'], ['내용', plain(x.md) || '-']], perm: { add: false, edit: false } }; }
  plBlocks(r, c) { const P = this.SPEC(), TC = (P.tabs.find((x) => x.status === r.status) || {}).cols || P.cols, BD = (this.PS().feed || {}).body;   /* 본문 칸은 기록 탭(또는 피드)에 — 정보에서 뺌 */
    const XT = TC === P.cols ? [] : P.cols.filter((col) => col.asShow && col.asShow(r) && !TC.some((x) => x.name === col.name));   /* 그 탭 열에 없어도 줄마다 보이는 칸(명세 asShow — 예: 완납 청구의 청구 메모, 읽기만) */
    return { secs: this.asSecs([{ title: '기본 정보', rows: TC.filter((col) => col.name !== P.tn && col.name !== BD).map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })).concat(XT.map((col) => ({ id: col.key, k: col.name, v: String(col.get(r) || '') }))) }], c, 0) }; }
  // ●__TITLE__
