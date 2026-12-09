  // ── 수강관리 덧붙임: 줄 원본 = 등록 공용 저장(hada-v3-enr · 학생 보조창 등록 탭과 클래스 재원 명단이 같은 것을 읽음). 고치기 · 복제 · 삭제 · 추가는 이 화면 판(lx)에 얹혔다가 알림(notice) 때 공용 저장으로 옮겨짐 ──
  //   줄 = 등록 한 건(학생 × 클래스 × 기간). 이름 칸 = 학생. 칸 키: c0 클래스 · c1 등록일 · c2 종료일 · c3 보류 · c4 수강 시간(계산, 읽기만). 상태는 날짜로 저절로(보류 켬 → 보류 · 시작일 비움/오늘 뒤 → 예정 · 종료일 지남 → 종료)
  //   줄 열쇠 x.slots = 이 등록이 다니는 시간표 줄(저장 이름 enrollment_slots) — 비면 클래스 모든 시간. 클래스는 저장에 열쇠(clsK0)로, 화면에는 지금 이름(clsNm)으로
  enrSt2(s, e, hold) { const T = this.today(); if (hold) return '보류'; if (!s || s > T) return '예정'; if (e && e < T) return '종료'; return '수강 중'; }
  enrStore() { let X = {}; try { X = JSON.parse(localStorage.getItem('hada-v3-enr') || '{}') || {}; } catch (e) { X = {}; } return X; }
  enrSlotsOf(cls) { const k0 = this.clsK0(cls || ''); return this.ttL().filter((x) => x.cls === k0 && !(x.to && x.to < this.today())); }
  enrSlotText(r) { const L = this.enrSlotsOf(r.c0), sel = (r.slots || []).map((x) => x.timetable_id), got = L.filter((x) => sel.includes(x.k)), lab = (x) => x.day + ' ' + x.s;
    if (!L.length) return ''; return got.length ? got.map(lab).join(' · ') : '클래스 모든 시간(' + L.map(lab).join(' · ') + ')'; }
  plOpts(a) {
    if (a === '클래스') return Object.values(this.clsNames());
    if (a === '보류') return ['켬'];
    if (a !== '학생') return null;
    let add = []; try { const o = JSON.parse(localStorage.getItem('hada-v3-screen-stu') || 'null'); add = (((o || {}).s || {}).lx || {}).add || []; } catch (e) { add = []; }
    return add.map((x) => String(x.name || '').trim()).concat(((this.enrStore().lx || {}).bx || []).map((a) => (a.f || {})['학생'])).filter(Boolean).filter((x, i, L) => L.indexOf(x) === i);
  }
  srcData0() {
    const X = (this.enrStore().lx || {}), ED = X.ed || {}, del = X.del || {}, end = X.end || {}, R = (X.bx || []);
    return R.map((a) => { const o = ED[a.name], f = Object.assign({}, a.f || {}, (o && o.f) || {}); if (end[a.name]) f['종료일'] = end[a.name]; return { k0: a.name, f }; }).filter((r) => !del[r.k0])
      .map((r) => ({ k0: r.k0, name: r.f['학생'] || '', status: this.enrSt2(r.f['등록일'], r.f['종료일'], r.f['보류'] === '켬'), x: { slots: Array.isArray(r.f.enrollment_slots) ? r.f.enrollment_slots : [] }, f: { '클래스': r.f['클래스'] ? this.clsNm(r.f['클래스']) : '', '등록일': r.f['등록일'] || '', '종료일': r.f['종료일'] || '', '보류': r.f['보류'] || '' } }));
  }
  plPost(r) { const q = Object.assign({}, r, { status: this.enrSt2(r.c1, r.c2, r.c3 === '켬') }); q.c4 = this.enrSlotText(q); return q; }
  // 줄 메뉴: 종료하기(오늘이 마지막 수업 날) · 보류 두기/풀기 · 수강 시간 고르기(클래스 시간표 줄 켜기/끄기, 모두 켜짐이면 '클래스 모든 시간')
  plRowMenu(r, go) {
    const stp = (e) => { if (e && e.stopPropagation) e.stopPropagation(); }, L = [], live = r.status === '수강 중' || r.status === '예정';
    const setR = (patch, msg) => { const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), k = this.rowKey(r);
      LX.ed = Object.assign({}, LX.ed || {}, { [k]: Object.assign({}, (LX.ed || {})[k] || {}, { name: r.name }, patch) }); this.setState({ lx: LX, mm: null }); this.notice(msg, before); };
    if (live) L.push({ label: '종료하기', sub: '오늘이 마지막 수업 날', d: 'M5 12h14M12 5l7 7-7 7', pick: (e) => { stp(e); setR({ c2: this.today() }, r.name + ' · 종료일을 오늘로 정했습니다'); } });
    if (r.status !== '종료') L.push({ label: r.c3 === '켬' ? '보류 풀기' : '보류로 두기', sub: '', d: 'M10 4H6v16h4zM18 4h-4v16h4z', pick: (e) => { stp(e); setR({ c3: r.c3 === '켬' ? '' : '켬' }, r.name + (r.c3 === '켬' ? ' · 등록 보류를 풀었습니다' : ' · 등록 보류로 두었습니다')); } });
    if (r.status !== '종료') this.enrSlotsOf(r.c0).forEach((x, i, A) => { const sel = (r.slots || []).map((s) => s.timetable_id), cur = sel.length ? sel : A.map((a) => a.k), on = cur.includes(x.k);
      L.push({ label: (on ? '수강 시간 빼기 · ' : '수강 시간 넣기 · ') + x.day + ' ' + x.s + '–' + x.e, sub: (x.room || ''), d: 'M12 8v4l3 3M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0', pick: (e) => { stp(e);
        const nx = on ? cur.filter((k) => k !== x.k) : cur.concat([x.k]); if (!nx.length) { this.flash('수강 시간은 하나 이상 남겨야 합니다'); return; }
        setR({ slots: nx.length === A.length ? [] : nx.map((k) => ({ timetable_id: k, valid_from: '', valid_to: '' })) }, r.name + ' · 수강 시간을 ' + (nx.length === A.length ? '클래스 모든 시간' : nx.length + '개') + '으로 정했습니다'); } }); });
    return L.map((m) => Object.assign({ sep: false, ink: '#1F1E1B' }, m));
  }
  enrFlush() {
    const X = this.state.lx || {}; if (!Object.keys(X.ed || {}).length && !(X.dup || []).length && !(X.add || []).length && !Object.keys(X.del || {}).length) return;
    const S = this.enrStore(), SX = S.lx || {}, seen = {}, bx = this.plData().map((r) => { let k = r.k0 || ''; if (!k || seen[k]) k = (r.name || '학생') + ' · ' + (r.c0 || '클래스') + ' · ' + Math.random().toString(36).slice(2, 6); seen[k] = 1;
      return { name: k, f: { '학생': r.name || '', '클래스': r.c0 ? this.clsK0(r.c0) : '', '등록일': r.c1 || '', '종료일': r.c2 || '', '보류': r.c3 || '', enrollment_slots: r.slots || [] } }; });
    try { localStorage.setItem('hada-v3-enr', JSON.stringify({ lx: Object.assign({}, SX, { bx, ed: {}, del: {}, end: {}, dup: [] }) })); } catch (e) {}
    this.setState({ lx: Object.assign({}, X, { ed: {}, dup: [], add: [], del: {} }) });
  }
  notice(t, undo, ms) {
    this.enrFlush();
    if (undo) { this._undo = this._undo || []; this._undo.push({ lx: undo }); this._redo = []; }   /* 공용 엔진 notice와 같이 Ctrl+Z 목록에 */
    this.setState({ nt: { t, undo: undo || null } }); if (typeof setTimeout === 'undefined') return; clearTimeout(this._ntT); this._ntT = setTimeout(() => this.setState({ nt: null }), ms || 5000); if (this._ntT && this._ntT.unref) this._ntT.unref();
  }
