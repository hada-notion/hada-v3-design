  // ○표편집
  // ── 표 편집 모드(대표 261220 '표에도 편집 모드 · 단추는 저장 자리 · 편집 단위는 개별 페이지와 같게'): 명부 성격 표(명세 editMode: true)는 보기가 기본이고,
  //   하단바 오른쪽 끝 [편집]을 켠 동안만 칸을 고침. 고친 칸은 화면 자료에만 얹었다가 [저장]에서 한 번에 알림(되돌리기 = 편집 전) · [취소] = 편집 전으로.
  //   '바로 / 편집' 구분을 읽는 곳은 edKindOf(칸) 하나: 명세 editMode(표 종류 = 명부) + 열 now: true(그 칸만 바로 고침). 결정이 바뀌면 이 두 값만 고침(기준: 편집-구분.md).
  //   보기 모드에서 잠긴 칸: 옵션 칸은 같은 고르기 창이 열리되 고르기는 막힘(색 · 순서만), 그 밖의 칸은 안내 한 줄.
  tbmHas() { try { const P = this.SPEC(); return !!(P && P.editMode) && !(this.pcInfo && this.pcInfo()); } catch (e) { return false; } }
  edKindOf(a) { if (!this.tbmHas()) return 'now'; const c = (this.COLS() || []).find((x) => x && x.name === a); return c && c.now ? 'now' : 'mode'; }
  tbmLock(a) { return !this.state.tbm && this.edKindOf(a) === 'mode'; }
  tbmWhy() { return '아래 [편집]을 켜면 고칠 수 있습니다'; }
  tbmCells() { const o = {}; let D = []; try { D = this.rows().filter((r) => r && !r.draft); } catch (e) { D = []; } let tn = ''; try { tn = this.SPEC().tn || ''; } catch (e) { tn = ''; } const A = (this.AT() || []).filter((a) => a !== tn && this.edKindOf(a) === 'mode'); D.forEach((r) => { const k = this.sk(r), m = {}; if (tn) m[tn] = String(r.name == null ? '' : r.name); A.forEach((a) => { m[a] = String(this.attrText(r, a) || ''); }); o[k] = m; }); return o; }   /* 제목 칸(이름)도 함께 */
  tbmDiff() { const T = this.state.tbm; if (!T) return { n: 0, k: {} }; const C0 = this._tbmD; if (C0 && C0.lx === this.state.lx && C0.t === T) return C0.d; const now = this.tbmCells(), k = {}; let n = 0; Object.keys(T.base).forEach((rk) => { const b = T.base[rk], c = now[rk]; if (!c) return; Object.keys(b).forEach((a) => { if (b[a] !== c[a]) { k[rk + '\u0001' + a] = 1; n++; } }); }); const d = { n, k }; this._tbmD = { lx: this.state.lx, t: T, d }; return d; }
  tbmDirty(r, a) { return !!(this.state.tbm && this.tbmDiff().k[this.sk(r) + '\u0001' + a]); }
  tbmIn() { if (this.state.tbm || !this.tbmHas()) return; if (this.state.ed && this.edDirty && this.edDirty()) { this.notice('보조창에서 수정하던 것을 먼저 저장하거나 취소하세요'); return; } if (this.state.ce && this.ceCancel) this.ceCancel(); this.setState({ tbm: { snap: JSON.parse(JSON.stringify(this.state.lx || {})), base: this.tbmCells() } }); this.tbmGuard(); }
  tbmOut(save) { const T = this.state.tbm; if (!T) return true; if (this.state.ce && !this.state.ce.ghost && !this.state.ce.ro) { if (save) { if (this.ceCommit() === false) return false; } else if (this.ceCancel) this.ceCancel(); }
    const n = this.tbmDiff().n; this._tbmD = null;
    if (!save) { this.setState(Object.assign({ tbm: null }, n ? { lx: T.snap } : {})); return true; }
    this.setState({ tbm: null }); if (n) { this._tbmOutQ = 1; try { this.notice(n + '칸을 저장했습니다', T.snap); } finally { this._tbmOutQ = 0; } } return true; }
  tbmQuiet(undo) { return !!(this.state.tbm && undo && !this._tbmOutQ); }   /* 편집 중 = 칸마다 알림 · 되돌리기 목록 없음(저장에서 한 번) */
  tbmGuard() { if (this._tbmG || typeof window === 'undefined') return; let T = null; try { T = window.top.hadaLeave || null; } catch (e) { T = null; } if (!T) return;
    this._tbmG = { dirty: () => !window.closed && !!document.defaultView && !!this.state.tbm && this.tbmDiff().n > 0, count: () => this.tbmDiff().n, label: () => { try { return this.SPEC().tn || '표'; } catch (e) { return '표'; } }, save: () => this.tbmOut(true), drop: () => { this.tbmOut(false); } }; T.add(this._tbmG); }
  tbmVals() { const has = this.tbmHas(), on = has && !!this.state.tbm, n = on ? this.tbmDiff().n : 0; return { tbmOn: has, tbmView: has && !on, tbmEdit: on, tbmChT: on ? (n ? '편집 중입니다 · 고친 칸 ' + n + '개' : '편집 중입니다') : '', tbmPen: () => this.tbmIn(), tbmCancel: () => { this.tbmOut(false); }, tbmSave: () => { this.tbmOut(true); } }; }
  // ●표편집
