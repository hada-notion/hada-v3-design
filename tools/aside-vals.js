  // ── 줄 보조창 (tools/aside-gen.cjs가 학생 외 표 화면마다 넣음) ──
  // 학생 보조창(Screens.dc.html)의 틀과 규칙을 그대로 켠다(대표 261208 "학생 외 화면 보조창을 학생 보조창 규칙으로"):
  // 44px 줄 · 줄을 눌러 그 자리에서 고치기(바깥·Enter 저장, Esc 취소) · 고르기 칸은 드롭다운(찾기·직접 입력) · 설명은 줄 이름 옆 (?)에만 ·
  // 날짜 칸은 날짜 고르기 창 · 폭 끌기 · 탭 = 정보·기록. 자동으로 정해지는 칸은 "자동" 묶음에 읽기만.
  // 화면별 차이는 AX() { ro: {열: 왜 자동인지}, help: {열: 도움말}, opts: {열: [고를 값]}, newOk: {열: false}, stWhy, g1 } 와 axAT(r)·axReSt(r)로만.
  AX() { return {}; }
  axAT(r) { return this.AT(); }
  axReSt(r) {}
  axKind(a) { if (a === '상태') return 'sel'; const t = this.fType(a); return t === 'date' ? 'day' : t === 'num' ? 'num' : t === 'sel' ? 'sel' : 'txt'; }
  axRo(a) { return Object.prototype.hasOwnProperty.call(this.AX().ro || {}, a); }
  axOpts(a, r) {
    const X = this.AX(); if ((X.opts || {})[a]) return X.opts[a].slice(); if (a === '상태') return this.TS().slice(); if (this.schOptsOf && (a === '학교' || a === '학년')) { const z = this.schOptsOf(a, r); if (z) return z; }   /* ⑦ 학교 = 학교 메뉴 · 학년 = 그 학교급(대표 261211) */ 
    return this.stuData().filter((x) => !r || !this.axSame || this.axSame(x, r)).map((x) => this.attrText(x, a)).filter((t, i, L) => t && L.indexOf(t) === i).sort((x, y) => x.localeCompare(y, 'ko'));
  }
  memoEx() { return []; }
  // 고친 값(lx.ed[처음 이름] = { name, f })을 화면 데이터 위에 얹음 — 화면 원래 stuData는 stuDataB
  stuData() {
    const X = this.state.lx || {}, ED = X.ed || {}, del = X.del || {}, D = this.stuDataB();
    D.forEach((r) => { r.k0 = r.k0 || r.name; const e = ED[r.k0]; if (e) { r.f = Object.assign({}, r.f, e.f || {}); if (e.name) r.name = e.name; if (e.f && e.f['상태'] != null && !this.axRo('상태')) r.status = e.f['상태']; } this.axReSt(r); });
    // 이름을 고친 줄의 사본: 원래 이름으로 못 찾은 사본은 지금 이름으로 찾아 붙임
    (X.dup || []).forEach((d) => { if (D.some((r) => r.k0 === d.name)) return; const i = D.findIndex((r) => r.name === d.src); if (i >= 0) D.splice(i + 1, 0, Object.assign({}, D[i], { name: d.name, k0: d.name, f: Object.assign({}, D[i].f) })); });
    return D.filter((r) => !del[r.name]);
  }
  awEl() { return typeof document !== 'undefined' && document.querySelector ? document.querySelector('aside[aria-label="상세 보조창"]') : null; }
  edBuild(r) {
    const ed = { key: this.rowKey(r), name: r.name || '' };
    this.axAT(r).forEach((a, i) => { const x = this.attrText(r, a); ed['c' + i] = this.axKind(a) === 'day' ? String(x || '').replace(/-/g, '.') : (x || ''); });
    ed.orig = JSON.stringify(ed); return ed;
  }
  // 정보 탭 줄: 고칠 수 있는 칸 묶음 + 자동 칸 묶음, 빈 칸은 '비어 있음' 회색
  ieSecs(sel0, isNw0, edOn, ie, accent, all) {
    const S = this.state, X = this.AX(), ro = X.ro || {}, H = Object.assign({}, X.help || {}, ro), fr = edOn ? S.ed : this.edView(sel0);
    const FL = edOn ? (this.nwFields(fr, accent, sel0), this._ieF || {}) : {};
    const rows = this.axAT(sel0).map((a, i) => {
      const id = 'c' + i, isRo = this.axRo(a), act = !isRo && ie === id, x0 = isRo ? this.attrText(sel0, a) : fr[id], x = this.axKind(a) === 'day' ? String(x0 || '').replace(/\./g, '-') : x0;
      return { id, k: a, v: x || '비어 있음', sub: isRo ? '자동' : '', ink: x ? '#1F1E1B' : '#A3A099', view: !act, act, actS: act || isRo ? '1' : '0', fl: act ? (FL[id] || []) : [], cur: isRo || act ? 'default' : 'pointer', lpt: act ? '10px' : '0', tip: isRo || act ? '' : '눌러서 수정',
        hlpOn: !!H[a], hlpT: H[a] || '', hlpO: S.hlp === id && this._hlpOn === id ? '1' : '0', hlpX: S.hlp === id && this._hlpOn === id ? 'true' : 'false',
        hlpTog: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); this.hlpTog(id); },
        errOn: false, errT: '', hdOn: false, hdP: 'false', hdBg: '', hdX: '0', hdSub: '', hdTog: () => {}, isRo,
        go: (ev) => { if (isRo || act) return; if (ev && ev.target && ev.target.closest && ev.target.closest('button,input') && ev.target.closest('[data-ierow] [data-ddpop]')) return; this.ieGo(id); } };
    });
    const ed = rows.filter((r) => !r.isRo), au = rows.filter((r) => r.isRo), G = [];
    if (ed.length) G.push([X.g1 || '정보', ed]); if (au.length) G.push(['자동으로 채워짐', au]);
    return G.map(([title, rs], gi) => ({ title, tc: accent, bt: gi ? '1px solid #DAD8D2' : '0', pt: gi ? '16px' : '0', rows: rs }));
  }
  // 그 자리 입력 칸(학생 보조창과 같은 부품): 글·숫자 = 입력 칸, 날짜 = 입력 + 날짜 고르기 창, 고르기 = 드롭다운(찾기·직접 입력)
  nwFields(r, accent, cur) {
    if (!r) return [];
    const S = this.state, err = (S.nwu || {}).err || {}, X = this.AX(), base = /*AX_BASE*/null;
    const tx = (label, key, kind) => { const v = r[key] || '', e = err[key] || '';
      return Object.assign({}, base, { label, labD: 'none', isIn: true, v, ph: kind === 'day' ? '예: 2026.12.08' : kind === 'num' ? '숫자' : label, lc: e ? '#9B2C20' : '#6B6962',
        in: (ev) => { const raw = (ev && ev.target && ev.target.value) || ''; this.nwSet(key, kind === 'day' ? this.fmtBd(raw) : raw); }, im: kind === 'num' || kind === 'day' ? 'numeric' : 'text',
        blur: () => this.nwBlur(key, kind), errOn: !!e, errT: e, errA: e ? '1' : '0', bd: e ? '#9B2C20' : '#CFCCC5', ageOn: false, age: '', ageR: kind === 'day' ? 44 : 12 },
        kind === 'day' ? this.nwCal(v, accent, key, 'day', label) : { calOn: false, calOpen: false }); };
    const one = (d) => Object.assign({}, base, { label: '', labD: 'none', isPair: true, pair: [Object.assign({}, d, { ldD: 'none', pos: 'right:0' })], pgc: 'minmax(0,1fr)' });
    const F = {};
    this.axAT(cur || r).forEach((a, i) => { const key = 'c' + i, k = this.axKind(a); if (this.axRo(a)) return;
      if (k === 'sel') { const L = this.axOpts(a, cur), newOk = a !== '상태' && (X.newOk || {})[a] !== false;
        F[key] = [one(this.nwDd(key, a, L.map((x) => ({ x, lv: '' })), r[key] || '', { search: newOk || L.length > 6, ph: newOk ? a + ' 찾기·직접 입력' : a + ' 찾기', empty: a + ' 고르기', lv: '', allowNew: newOk }, accent))]; }
      else F[key] = [tx(a, key, k)]; });
    this._ieF = F; return [];
  }
  ieGo(id) {
    let S = this.state; if (S.ie === id) return;
    // 다른 칸을 고치던 중이면 먼저 저장 — 저장이 ed를 비우므로 상태를 다시 읽음(옛 S를 쓰면 ed 없이 칸이 열려 입력이 안 됨)
    if (S.ie && S.ie !== id) { if (!this.ieCommit()) return; S = this.state; }
    const r = this.stuData()[S.row] || this._sel0; if (!r || !r.name) return;
    const st = { ie: id }; if (!S.ed || S.ed.key !== this.rowKey(r)) { st.ed = this.edBuild(r); st.nwu = null; }
    this.setState(st);
    const a = id === 'name' ? '' : this.axAT(r)[+id.slice(1)], dd = !!a && this.axKind(a) === 'sel';
    if (dd) this.nwDdPop(id);
    if (typeof window === 'undefined' || !window.addEventListener) return;
    this.ieAwayOff();
    this._ieAway = (ev) => { const x = ev && ev.target, cur = this.state.ie; if (!cur) { this.ieAwayOff(); return; } if (x && x.closest && x.closest('[data-ierow="' + cur + '"],[data-ddpop],[data-cal],[role="dialog"]')) return; this.ieCommit(); };
    // 입력칸 포커스: 그리기가 늦으면 입력칸이 아직 없을 수 있어 몇 번 다시 찾음(못 찾으면 타이핑·Enter가 안 먹음 — 등록 수강료 칸, 261208)
    const fo = (n) => { if (this.state.ie !== id || typeof document === 'undefined') return; const box = document.querySelector('[data-ierow="' + id + '"]'), el = box && (box.matches && box.matches('input') ? box : box.querySelector('input.nwi:not([data-ddq]),[data-dd]')); if (el && el.focus) { if (document.activeElement !== el) el.focus(); return; } if (n > 0) setTimeout(() => fo(n - 1), 40); };
    setTimeout(() => { window.addEventListener('pointerdown', this._ieAway, true); if (!dd) fo(8); }, 40);
  }
  ieCommit() {
    const S = this.state, id = S.ie; if (!id) return true; const a = S.ed; if (!a) { this.setState({ ie: null }); return true; }
    if (id === 'name') { const nm = String(a.name || '').trim(); if (!nm) { this.ieCancel(); return true; }
      if (this.stuData().some((x) => x.name === nm && this.rowKey(x) !== a.key)) { this.flash("'" + nm + "' — 같은 이름이 이미 있습니다. 다른 이름으로 적어 주세요"); return false; } }
    else { const r = this.stuData().find((x) => this.rowKey(x) === a.key), col = r ? this.axAT(r)[+id.slice(1)] : '';
      if (col && this.axKind(col) === 'day') { const m = this.errOf('day', a[id]); if (m) { this.nwUp({ err: { [id]: m } }); return false; } }
      // 숫자 칸에 글자가 섞이면 몰래 지우지 않고 거부(칸 그대로 + 안내) — 숫자·쉼표·빈칸만
      if (col && this.axKind(col) === 'num' && /[^0-9,\s.\-]/.test(String(a[id] || ''))) { this.nwUp({ err: { [id]: '숫자만 적어 주세요(예: 200,000). 비우면 기본값' } }); return false; } }
    this.ieAwayOff(); if ((S.nwu || {}).sp) this.nwDdPop(false);
    if (this.edDirty()) { this.edCommit(); this.setState({ ie: null }); } else this.setState({ ed: null, nwu: null, ie: null });
    return true;
  }
  edCommit() {
    const S = this.state, e = S.ed; if (!e || !this.edDirty()) { this.setState({ ed: null, nwu: null }); return; }
    const o = JSON.parse(e.orig || '{}'), r = this.stuData().find((x) => this.rowKey(x) === e.key); if (!r) { this.setState({ ed: null, nwu: null }); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), f = {};
    this.axAT(r).forEach((a, i) => { const k = 'c' + i; if (this.axRo(a) || e[k] === o[k]) return; const v = String(e[k] || '').trim(); f[a] = this.axKind(a) === 'day' ? v.replace(/\./g, '-') : v; });
    LX.ed = LX.ed || {}; const c = LX.ed[e.key] || {}, nm = String(e.name || '').trim();
    LX.ed[e.key] = { name: nm && nm !== o.name ? nm : (c.name || ''), f: Object.assign({}, c.f || {}, f) };
    this.setState({ lx: LX, ed: null, nwu: null });
    const r2 = this.stuData().find((x) => this.rowKey(x) === e.key) || r;
    this.notice(r2.name + ' · 저장했습니다', before);
  }
  renderVals() {
    const v = this.renderValsX(), S = this.state, all = this.stuData(), on = S.aside !== false && !S.none && !!all[S.row];
    v.asideDisp = on ? 'flex' : 'none';
    if (!on) return v;
    const r = all[S.row], X = this.AX(), dtab = (S.dtab || 0) > 1 ? 0 : (S.dtab || 0), c = (this.stC() || {})[r.status] || '#6B6962';
    const TINT = { '#1E6B3A': '#DDF1E3', '#2349A3': '#E1EAFB', '#8A4A0B': '#FDEBD9', '#6B6962': '#EFEEEB', '#5B3499': '#ECE4F7' };
    const subs = this.axAT(r).filter((a) => a !== '상태').map((a) => this.attrText(r, a)).filter(Boolean).slice(0, 2);
    v.sel = Object.assign({}, v.sel, { sink: c, sbg: TINT[c] || '#EFEEEB', sub: subs.join(' · ') || '-' });
    v.stWhy = X.stWhy || '';
    if (X.nameRo) v.nmGo = () => this.flash(X.nameRo);
    v.drawerTabs = ['정보', '기록'].map((label, i) => ({ label, on: dtab === i, line: dtab === i ? v.accent : 'transparent', ink: dtab === i ? '#1F1E1B' : '#6B6962', weight: dtab === i ? 700 : 500, pick: () => this.setState({ dtab: i }) }));
    v.showInfo = dtab === 0; v.showMemo = dtab === 1; v.showReg = false; v.showAlim = false; v.showOther = false;
    return v;
  }
