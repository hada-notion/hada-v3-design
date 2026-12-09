  // ── 시간표 덧붙임: 줄 원본 = 공용 시간표 저장(tt-store). 고치기 · 복제 · 삭제 · 추가는 이 화면 판(lx)에 잠깐 얹혔다가 알림(notice) 때 공용 저장으로 옮겨짐(되돌리기에 바꾸기 전 줄 목록을 실음) ──
  //   줄 이름 = 클래스 지금 이름 + 요일(같은 요일 두 줄이면 시작 시각까지) — 저절로. 상태 = 적용 시작 · 적용 끝으로 저절로. 칸 키: c0 클래스 · c1 요일 · c2 시작 · c3 끝 · c4 강의실 · c5 적용 시작 · c6 적용 끝
  srcData0() {
    this.ttUndoIn(); const L = this.ttL(), cnt = {};
    const R = L.map((x) => { const cn = x.cls ? this.clsNm(x.cls) : '', base = (cn + ' ' + (x.day || '')).trim(); cnt[base] = (cnt[base] || 0) + 1; return { x, cn, base }; }), used = {};
    return R.map(({ x, cn, base }) => { let nm = (cnt[base] > 1 ? base + ' ' + (x.s || '') : base).trim() || '새 시간표'; while (used[nm]) nm += ' ·'; used[nm] = 1;
      return { k0: x.k, name: nm, status: this.ttStatus(x.from, x.to), f: { '클래스': cn, '요일': x.day || '', '시작': x.s || '', '끝': x.e || '', '강의실': x.room || '', '적용 시작': x.from || '', '적용 끝': x.to || '' } }; });
  }
  plPost(r) { return Object.assign({}, r, { status: this.ttStatus(r.c5 || '', r.c6 || '') }); }
  // 이 화면 판에 얹힌 변경을 공용 저장으로 옮김 → 바꾸기 전 줄 목록(바뀐 게 없으면 null)
  ttFlush() {
    const X = this.state.lx || {}; if (!Object.keys(X.ed || {}).length && !(X.dup || []).length && !(X.add || []).length && !Object.keys(X.del || {}).length) return null;
    const L0 = this.ttL(), byK = {}, seen = {}, dupN = {}; L0.forEach((x) => { byK[x.k] = x; }); (X.dup || []).forEach((d) => { dupN[d.name] = 1; });
    const L = this.plData().map((r) => { let k = r.k0; if (!k || !byK[k] || seen[k] || dupN[r.name]) k = this.ttNewK(); seen[k] = 1;
      return { k, cls: r.c0 ? this.clsK0(r.c0) : '', day: r.c1 || '', s: r.c2 || '', e: r.c3 || '', room: r.c4 || '', from: r.c5 || '', to: r.c6 || '' }; });
    this.ttSave(L); this.setState({ lx: Object.assign({}, X, { ed: {}, dup: [], add: [], del: {} }) }); return L0;
  }
  notice(t, undo, ms) {
    const L0 = this.ttFlush(); if (L0 && undo) undo = Object.assign({}, undo, { __tt: L0 });
    if (undo) { this._undo = this._undo || []; this._undo.push({ lx: undo }); this._redo = []; }   /* 공용 엔진 notice와 같이 Ctrl+Z 목록에 */
    this.setState({ nt: { t, undo: undo || null } }); if (typeof setTimeout === 'undefined') return; clearTimeout(this._ntT); this._ntT = setTimeout(() => this.setState({ nt: null }), ms || 5000); if (this._ntT && this._ntT.unref) this._ntT.unref();
  }
  clsOpts() { const N = this.clsNames(), L = Object.values(N); this.ttL().forEach((x) => { const n = this.clsNm(x.cls); if (x.cls && !L.includes(n)) L.push(n); }); return L; }
