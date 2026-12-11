  // ── 근무일정 = 직원 근무 시간표(요일 반복 줄) — 수업을 만드는 시간표와 같은 관계. 줄 원본 = 저장 hada-v3-shift(근무시각 원본 하나, 총괄 승인 261211). 직원 표 · 보조창 근무 탭 · 캘린더가 같은 저장을 읽음 ──
  //   { v:1, L:[{ k, who, day('월'~'일' 한 글자), s, e, from, to }] } · 고치기 · 복제 · 삭제 · 추가는 이 화면 판(lx)에 잠깐 얹혔다가 알림(notice) 때 저장으로 옮겨짐(되돌리기에 바꾸기 전 줄 목록을 실음). 칸 키: c0 직원 · c1 요일 · c2 출근 · c3 퇴근 · c4 적용 시작 · c5 적용 끝
  shDow() { return ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일']; }
  shNames() { try { const o = JSON.parse(localStorage.getItem('hada-v3-staff') || 'null'); return o && Array.isArray(o.L) ? o.L.filter((x) => x && x.name && x.status !== '퇴사').map((x) => x.name) : []; } catch (e) { return []; } }
  shSt(a, b) { const T = this.today().replace(/-/g, '.'), n = (v) => String(v || '').replace(/-/g, '.'); if (a && n(a) > T) return '예정'; if (b && n(b) < T) return '끝남'; return '적용 중'; }
  shLS(k) { try { return typeof localStorage !== 'undefined' ? localStorage.getItem(k) : null; } catch (e) { return null; } }
  shL() { let o = null; try { o = JSON.parse(this.shLS('hada-v3-shift') || 'null'); } catch (e) {} return o && o.v === 1 && Array.isArray(o.L) ? o.L.map((x) => Object.assign({}, x)) : []; }
  shSave(L) { try { localStorage.setItem('hada-v3-shift', JSON.stringify({ v: 1, L })); } catch (e) {} if (typeof window !== 'undefined' && window.dispatchEvent) { try { window.dispatchEvent(new Event('hada-shift')); } catch (e) {} } }
  shNewK() { this._shSeq = (this._shSeq || 0) + 1; return 'sh' + Date.now().toString(36) + this._shSeq; }
  shUndoIn() { const X = this.state.lx; if (!X || !X.__sh) return; const L = X.__sh, lx = Object.assign({}, X); delete lx.__sh; this.state.lx = lx; this.shSave(L); }
  srcData0() {
    this.shUndoIn(); const L = this.shL(), cnt = {}, used = {};
    const R = L.map((x) => { const base = ((x.who || '') + ' ' + (x.day ? x.day + '요일' : '')).trim(); cnt[base] = (cnt[base] || 0) + 1; return { x, base }; });
    return R.map(({ x, base }) => { let nm = (cnt[base] > 1 ? base + ' ' + (x.s || '') : base).trim() || '새 근무'; while (used[nm]) nm += ' ·'; used[nm] = 1;
      return { k0: x.k, name: nm, status: this.shSt(x.from, x.to), f: { '직원': x.who || '', '요일': x.day ? x.day + '요일' : '', '출근': x.s || '', '퇴근': x.e || '', '적용 시작': x.from || '', '적용 끝': x.to || '' } }; });
  }
  plPost(r) { return Object.assign({}, r, { status: this.shSt(r.c4, r.c5) }); }
  plOptX(n) { const P = this.PS(), col = P.cols.find((y) => y.name === n);
    if (n === '요일') return { opts: () => this.shDow(), chip: () => false, optChip: () => null };
    if (n === '직원') return { opts: () => this.shNames(), chip: () => false, optChip: () => null };
    return this.plColC(n, col); }
  // 이 화면 판에 얹힌 변경을 저장으로 옮김 → 바꾸기 전 줄 목록(바뀐 게 없으면 null)
  shFlush() {
    const X = this.state.lx || {}; if (!Object.keys(X.ed || {}).length && !(X.dup || []).length && !(X.add || []).length && !Object.keys(X.del || {}).length) return null;
    const L0 = this.shL(), byK = {}, seen = {}, dupN = {}; L0.forEach((x) => { byK[x.k] = x; }); (X.dup || []).forEach((d) => { dupN[d.name] = 1; });
    const L = this.plData().map((r) => { let k = r.k0; if (!k || !byK[k] || seen[k] || dupN[r.name]) k = this.shNewK(); seen[k] = 1;
      return { k, who: r.c0 || '', day: String(r.c1 || '').slice(0, 1), s: r.c2 || '', e: r.c3 || '', from: r.c4 || '', to: r.c5 || '' }; });
    this.shSave(L); this.setState({ lx: Object.assign({}, X, { ed: {}, dup: [], add: [], del: {} }) }); return L0;
  }
  notice(t, undo, ms) {
    const L0 = this.shFlush(); if (L0 && undo) undo = Object.assign({}, undo, { __sh: L0 });
    if (undo) { this._undo = this._undo || []; this._undo.push({ lx: undo }); this._redo = []; }
    this.setState({ nt: { t, undo: undo || null } }); if (typeof setTimeout === 'undefined') return; clearTimeout(this._ntT); this._ntT = setTimeout(() => this.setState({ nt: null }), ms || 5000); if (this._ntT && this._ntT.unref) this._ntT.unref();
  }
