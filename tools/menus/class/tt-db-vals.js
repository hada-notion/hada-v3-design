  // ── 수업 > 시간표 = 공용 시간표 저장(tools/tt-store.js)을 표로 (db-specs "tt"의 x, gen-db가 붙임) ──
  // 대표 261208 "수업 > 시간표 표와 클래스 시간표가 같은 저장을 쓰게". 클래스 보조창에서 고친 줄이 여기 그대로, 여기서 고친 줄이 클래스에 그대로.
  // 줄 이름 = 클래스 지금 이름 + 요일(같은 요일 두 줄이면 시작 시각까지) — 저절로. 상태 = 적용 시작·적용 끝으로 저절로.
  // 고치기·복제·삭제·추가는 이 화면 판(lx)에 잠깐 얹혔다가 알림(notice) 때 공용 저장으로 옮겨짐(되돌리기에 바꾸기 전 줄 목록을 실음).
  AX() { return { ro: { '상태': '적용 시작·적용 끝으로 저절로 정해집니다. 오늘이 그 사이면 적용 중입니다.' }, help: Object.assign({ '클래스': '클래스 화면의 클래스만 고를 수 있습니다. 클래스 이름을 변경하면 여기도 따라 바뀝니다.' }, this.SP().help || {}),
    stWhy: '상태는 적용 시작·적용 끝으로 저절로 정해집니다', nameRo: '시간표 이름은 클래스·요일로 저절로 정해집니다. 클래스·요일 칸을 수정하세요.',
    opts: { '클래스': this.clsOpts(), '시즌': this.seaNames(), '요일': ['월', '화', '수', '목', '금', '토', '일'] }, newOk: { '클래스': false, '시즌': false, '요일': false } }; }
  clsOpts() { const N = this.clsNames(), L = Object.values(N); this.ttL().forEach((x) => { const n = this.clsNm(x.cls); if (x.cls && !L.includes(n)) L.push(n); }); return L; }
  stuData0() {
    this.ttUndoIn(); const L = this.ttL(), cnt = {};
    const R = L.map((x) => { const cn = x.cls ? this.clsNm(x.cls) : '', base = (cn + ' ' + (x.day || '')).trim(); cnt[base] = (cnt[base] || 0) + 1; return { x, cn, base }; });
    const used = {};
    return R.map(({ x, cn, base }) => { let nm = (cnt[base] > 1 ? base + ' ' + (x.s || '') : base).trim() || '새 시간표'; while (used[nm]) nm += ' ·'; used[nm] = 1;
      return { k0: x.k, name: nm, status: this.ttStatus(x.from, x.to), school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0,
        f: { '클래스': cn, '시즌': x.season || '', '요일': x.day || '', '시작': x.s || '', '끝': x.e || '', '강의실': x.room || '', '적용 시작': x.from || '', '적용 끝': x.to || '' } }; });
  }
  axReSt(r) { r.status = this.ttStatus((r.f || {})['적용 시작'] || '', (r.f || {})['적용 끝'] || ''); }
  // 이 화면 판에 얹힌 고치기·복제·삭제·추가를 공용 저장으로 옮김 → 바꾸기 전 줄 목록을 돌려줌(바뀐 게 없으면 null)
  ttFlush() {
    const X = this.state.lx || {}; if (!Object.keys(X.ed || {}).length && !(X.dup || []).length && !(X.bx || []).length && !Object.keys(X.del || {}).length) return null;
    const L0 = this.ttL(), byK = {}, seen = {}, dupN = {}; L0.forEach((x) => { byK[x.k] = x; }); (X.dup || []).forEach((d) => { dupN[d.name] = 1; });
    // 복제는 표 층(stuDataB)과 보조창 층(aside stuData)이 한 번씩 넣음 → 보조창 층 사본(k0 = 사본 이름)은 뺌
    const L = this.stuData().filter((r) => !(dupN[r.name] && r.k0 === r.name)).map((r) => { let k = r.k0; if (!byK[k] || seen[k] || dupN[r.name]) k = this.ttNewK(); seen[k] = 1; const f = r.f || {};
      return { k, cls: f['클래스'] ? this.clsK0(f['클래스']) : '', day: f['요일'] || '', s: f['시작'] || '', e: f['끝'] || '', room: f['강의실'] || '', season: f['시즌'] || '', from: f['적용 시작'] || '', to: f['적용 끝'] || '' }; });
    this.ttSave(L); this.setState({ lx: Object.assign({}, X, { ed: {}, dup: [], bx: [], del: {} }) }); return L0;
  }
  notice(t, undo, ms) {
    const L0 = this.ttFlush(); if (L0 && undo) undo = Object.assign({}, undo, { __tt: L0 });
    this.setState({ nt: { t, undo: undo || null } }); if (typeof setTimeout === 'undefined') return; clearTimeout(this._ntT); this._ntT = setTimeout(() => this.setState({ nt: null }), ms || 5000); if (this._ntT && this._ntT.unref) this._ntT.unref();
  }
