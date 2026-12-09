  // ── 수강관리 덧붙임: 줄 원본 = 등록 공용 저장(hada-v3-enr · 학생 보조창 등록 탭과 클래스 재원 명단이 같은 것을 읽음). 고치기 · 복제 · 삭제 · 추가는 이 화면 판(lx)에 얹혔다가 알림(notice) 때 공용 저장으로 옮겨짐 ──
  //   줄 = 등록 한 건(학생 × 클래스 × 기간). 이름 칸 = 학생. 칸 키: c0 클래스 · c1 등록일 · c2 종료일 · c3 보류. 상태는 날짜로 저절로(보류 켬 → 보류 · 시작일 비움/오늘 뒤 → 예정 · 종료일 지남 → 종료)
  enrSt2(s, e, hold) { const T = this.today(); if (hold) return '보류'; if (!s || s > T) return '예정'; if (e && e < T) return '종료'; return '수강 중'; }
  enrStore() { let X = {}; try { X = JSON.parse(localStorage.getItem('hada-v3-enr') || '{}') || {}; } catch (e) { X = {}; } return X; }
  srcData0() {
    const X = (this.enrStore().lx || {}), ED = X.ed || {}, del = X.del || {}, end = X.end || {}, R = (X.bx || []);
    return R.map((a) => { const o = ED[a.name], f = Object.assign({}, a.f || {}, (o && o.f) || {}); if (end[a.name]) f['종료일'] = end[a.name]; return { k0: a.name, f }; }).filter((r) => !del[r.k0])
      .map((r) => ({ k0: r.k0, name: r.f['학생'] || '', status: this.enrSt2(r.f['등록일'], r.f['종료일'], r.f['보류'] === '켬'), f: { '클래스': r.f['클래스'] || '', '등록일': r.f['등록일'] || '', '종료일': r.f['종료일'] || '', '보류': r.f['보류'] || '' } }));
  }
  plPost(r) { return Object.assign({}, r, { status: this.enrSt2(r.c1, r.c2, r.c3 === '켬') }); }
  enrFlush() {
    const X = this.state.lx || {}; if (!Object.keys(X.ed || {}).length && !(X.dup || []).length && !(X.add || []).length && !Object.keys(X.del || {}).length) return;
    const S = this.enrStore(), SX = S.lx || {}, seen = {}, bx = this.plData().map((r) => { let k = r.k0 || ''; if (!k || seen[k]) k = (r.name || '학생') + ' · ' + (r.c0 || '클래스') + ' · ' + Math.random().toString(36).slice(2, 6); seen[k] = 1;
      return { name: k, f: { '학생': r.name || '', '클래스': r.c0 || '', '등록일': r.c1 || '', '종료일': r.c2 || '', '보류': r.c3 || '' } }; });
    try { localStorage.setItem('hada-v3-enr', JSON.stringify({ lx: Object.assign({}, SX, { bx, ed: {}, del: {}, end: {}, dup: [] }) })); } catch (e) {}
    this.setState({ lx: Object.assign({}, X, { ed: {}, dup: [], add: [], del: {} }) });
  }
  notice(t, undo, ms) {
    this.enrFlush();
    this.setState({ nt: { t, undo: undo || null } }); if (typeof setTimeout === 'undefined') return; clearTimeout(this._ntT); this._ntT = setTimeout(() => this.setState({ nt: null }), ms || 5000); if (this._ntT && this._ntT.unref) this._ntT.unref();
  }
