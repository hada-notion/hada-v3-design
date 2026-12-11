  // ── 수강관리 덧붙임: 줄 원본 = 등록 공용 저장(hada-v3-enr · 학생 보조창 등록 탭과 클래스 재원 명단이 같은 것을 읽음). 고치기 · 복제 · 삭제 · 추가는 이 화면 판(lx)에 얹혔다가 알림(notice) 때 공용 저장으로 옮겨짐 ──
  //   줄 = 등록 한 건(학생 × 클래스 × 기간). 이름 칸 = 학생. 칸 키: c0 클래스 · c1 등록일 · c2 종료일 · c3 보류 · c4 보류 시작일 · c5 재개일(보류를 켜면 시작일 = 오늘, 풀면 재개일 = 오늘 — 학생 수강 이력 타임라인이 읽음) · c6 수강 시간(계산, 읽기만). 상태는 날짜로 저절로(보류 켬 → 보류 · 시작일 비움/오늘 뒤 → 예정 · 종료일 지남 → 종료)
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
      .map((r) => ({ k0: r.k0, name: r.f['학생'] || '', status: this.enrSt2(r.f['등록일'], r.f['종료일'], r.f['보류'] === '켬'), x: { slots: Array.isArray(r.f.enrollment_slots) ? r.f.enrollment_slots : [] }, f: { '클래스': r.f['클래스'] ? this.clsNm(r.f['클래스']) : '', '등록일': r.f['등록일'] || '', '종료일': r.f['종료일'] || '', '보류': r.f['보류'] || '', '보류 시작일': r.f['보류 시작일'] || '', '재개일': r.f['재개일'] || '' } }));
  }
  plPost(r) { const q = Object.assign({}, r, { status: this.enrSt2(r.c1, r.c2, r.c3 === '켬') }); q.c6 = this.enrSlotText(q); q.wait = q.status === '예정' && !r.c1; if (q.wait) q.c6 = '대기' + (q.c6 ? ' · ' + q.c6 : ''); return q; }
  // 줄 메뉴: 종료하기(오늘이 마지막 수업 날) · 보류 두기/풀기 · 수강 시간 고르기(클래스 시간표 줄 켜기/끄기, 모두 켜짐이면 '클래스 모든 시간')
  plRowMenu(r, go) {
    const stp = (e) => { if (e && e.stopPropagation) e.stopPropagation(); }, L = [], live = r.status === '수강 중' || r.status === '예정';
    const setR = (patch, msg) => this.enrPatch(r, patch, msg);
    if (r.wait) { const cp = this.enrCap(r.c0), full = cp && cp.cap && cp.n >= cp.cap; L.push({ label: '등록하기', sub: full ? '정원이 찼습니다(' + cp.n + '/' + cp.cap + '명)' : '오늘부터 수강 시작', d: 'M5 12l5 5L20 7', pick: (e) => { stp(e); if (full) { this.flash('정원이 찼습니다 — 자리가 나면 등록하세요'); return; } setR({ c1: this.today() }, r.name + ' · 오늘 등록했습니다(수강 중)'); } }); }
    else if (r.status === '예정' || r.status === '수강 중') L.push({ label: '대기로 두기', sub: '등록일을 비워 자리 날 때까지 기다림', d: 'M12 8v4l3 3M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0', pick: (e) => { stp(e); setR({ c1: '' }, r.name + ' · 대기로 뒀습니다(등록일 비움)'); } });
    if (live) L.push({ label: '종료하기', sub: '오늘이 마지막 수업 날', d: 'M5 12h14M12 5l7 7-7 7', pick: (e) => { stp(e); setR({ c2: this.today() }, r.name + ' · 종료일을 오늘로 정했습니다'); } });
    if (r.status !== '종료') L.push({ label: r.c3 === '켬' ? '보류 풀기' : '보류로 두기', sub: '', d: 'M10 4H6v16h4zM18 4h-4v16h4z', pick: (e) => { stp(e); setR(r.c3 === '켬' ? { c3: '', c5: this.today() } : { c3: '켬', c4: this.today(), c5: '' }, r.name + (r.c3 === '켬' ? ' · 등록 보류를 풀었습니다' : ' · 등록 보류로 두었습니다')); } });
    if (r.status !== '종료') this.enrSlotsOf(r.c0).forEach((x, i, A) => { const sel = (r.slots || []).map((s) => s.timetable_id), cur = sel.length ? sel : A.map((a) => a.k), on = cur.includes(x.k);
      L.push({ label: (on ? '수강 시간 빼기 · ' : '수강 시간 넣기 · ') + x.day + ' ' + x.s + '–' + x.e, sub: (x.room || ''), d: 'M12 8v4l3 3M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0', pick: (e) => { stp(e);
        const nx = on ? cur.filter((k) => k !== x.k) : cur.concat([x.k]); if (!nx.length) { this.flash('수강 시간은 하나 이상 남겨야 합니다'); return; }
        setR({ slots: nx.length === A.length ? [] : nx.map((k) => ({ timetable_id: k, valid_from: '', valid_to: '' })) }, r.name + ' · 수강 시간을 ' + (nx.length === A.length ? '클래스 모든 시간' : nx.length + '개') + '으로 정했습니다'); } }); });
    return L.map((m) => Object.assign({ sep: false, ink: '#1F1E1B' }, m));
  }
  // ── 클래스 정원·수강료(클래스 화면이 공용 저장 hada-v3-clscap에 남김: { 클래스 열쇠: { cap, fee, n(수강 중 수) } }) ──
  enrCap(cls) { let o = {}; try { o = JSON.parse(localStorage.getItem('hada-v3-clscap') || '{}') || {}; } catch (e) { o = {}; } return o[this.clsK0(cls || '')] || null; }
  // ── 등록을 공용 저장 hada-v3-enrrows에 남김(일정 통합 출처, 캘린더용 · 줄이 변할 때만 씀) ──
  //   { v:1, L:[{ id(줄 열쇠), who(학생), cls(클래스 지금 이름), s(등록일 YYYY.MM.DD · 대기면 ''), e(종료일 · 없으면 ''), st(수강 중 · 예정 · 보류 · 종료), wait(대기면 1) }] } · 새로 만드는 중인 줄은 뺌
  plMirror(D) {
    if (typeof localStorage === 'undefined') return; const dd = (v) => String(v || '').replace(/[-\/]/g, '.');
    const L = (D || []).filter((r) => r && !r.draft && r.name && r.c0).map((r) => ({ id: String(this.rowKey(r)), who: String(r.name), cls: String(r.c0), s: dd(r.c1), e: dd(r.c2), st: r.status, wait: r.status === '예정' && !r.c1 ? 1 : 0, hs: dd(r.c4), hr: dd(r.c5) }));
    const j = JSON.stringify({ v: 1, L }); if (j === this._enrMirJ) return; this._enrMirJ = j;
    try { if (localStorage.getItem('hada-v3-enrrows') !== j) localStorage.setItem('hada-v3-enrrows', j); } catch (e) {} }
  // ── 보조창 정보 = 기본 정보 + '이 등록이 일으키는 것'(영향 미리보기: 정원 · 학생 상태 · 출결 명단 · 수강료 첫 달) ──
  //   plBlocks는 plain-block의 것과 같은 기본 정보 + 영향 구역(공용 기능 요구: 보조창 '영향 미리보기' 블록이 생기면 이 구역을 그리로)
  enrImpact(r) {
    const T = this.today(), cp = this.enrCap(r.c0), rows = [], fmt = (x) => String(x || '').replace(/-/g, '.'), hold = r.c3 === '켬';
    if (cp && cp.cap) { const after = cp.n + (r.status === '수강 중' ? 0 : 0); rows.push({ k: '정원', v: after + ' / ' + cp.cap + '명', sub: after > cp.cap ? '정원보다 ' + (after - cp.cap) + '명 많음 — 대기로 두면 자리가 날 때 등록' : (cp.cap - after) + '자리 남음' }); }
    const st = r.wait ? '대기 — 등록일을 정하면 시작합니다' : hold ? '보류 — 보류를 풀 때까지 출결 명단에서 빠집니다' : r.status === '예정' ? '등록일(' + fmt(r.c1) + ')부터 출결 명단에 들어갑니다' : r.status === '종료' ? fmt(r.c2) + ' 이후 출결 명단에서 빠졌습니다' : '지금 출결 명단에 있습니다';
    rows.push({ k: '출결 명단', v: st });
    rows.push({ k: '학생 상태', v: r.wait || r.status === '예정' ? '신규문의(오리엔테이션) 그대로 → 등록일에 재원생' : r.status === '종료' ? '다른 수강 중 등록이 없으면 퇴원 후보로 안내' : '재원생' });
    if (cp && cp.fee && r.c1 && !r.wait) { const d = String(r.c1).replace(/[^0-9-]/g, '').split('-').map(Number); if (d.length === 3) { const dim = new Date(d[0], d[1], 0).getDate(), left = dim - d[2] + 1, amt = Math.round(cp.fee * left / dim / 100) * 100; rows.push({ k: '수강료 첫 달', v: d[2] === 1 ? '월 ' + Number(cp.fee).toLocaleString('ko-KR') + '원' : '약 ' + amt.toLocaleString('ko-KR') + '원', sub: d[2] === 1 ? '' : '월 ' + Number(cp.fee).toLocaleString('ko-KR') + '원을 ' + left + '/' + dim + '일 일할(담당자가 수강료에서 고침)' }); } }
    return rows; }
  // 등록 줄 한 군데 고침(되돌리기 가능) — 줄 메뉴 · 보조창 단추가 같이 씀
  enrPatch(r, patch, msg) { const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), k = this.rowKey(r);
    LX.ed = Object.assign({}, LX.ed || {}, { [k]: Object.assign({}, (LX.ed || {})[k] || {}, { name: r.name }, patch) }); this.setState({ lx: LX, mm: null }); this.notice(msg, before); return { ok: 1, fail: [] }; }
  // 보조창 단추 줄(공용 슬롯 btns): 대기 → 등록하기 · 수강 중/예정 → 종료하기. 단추 → 확인 창 → 저장
  enrBtns(r) {
    const cp = this.enrCap(r.c0), full = !!(cp && cp.cap && cp.n >= cp.cap), T = this.today(), L = [];
    if (r.wait) L.push({ id: 'reg', t: '등록하기', tone: 'primary', off: full ? '정원이 찼습니다(' + cp.n + '/' + cp.cap + '명) — 자리가 나면 등록하세요' : undefined, msg: '오늘 등록',
      confirm: (v) => { const day = v.day === undefined ? T : v.day;
        return { title: '수강 등록 · ' + r.name, okT: '등록', okOff: day ? '' : '등록일을 골라 주세요', fields: [{ id: 'day', label: '등록일', kind: 'date', v: day }],
          lnT: '이 일이 일으키는 것', lines: [{ t: (day || '').replace(/-/g, '.') + (day > T ? '부터 수강(그 전까지 예정)' : '부터 수강 중') }, { t: '출결 명단에 ' + (day > T ? '그 날부터 ' : '') + '들어갑니다' }, { t: '학생 상태: ' + (day > T ? '신규문의 → 등록일에 재원생' : '신규문의 → 재원생') }],
          ok: (w) => this.enrPatch(r, { c1: w.day === undefined ? day : w.day }, r.name + ' · 등록했습니다') }; } });
    if (r.status === '수강 중' || r.status === '예정') L.push({ id: 'end', t: '종료하기', tone: 'plain', msg: '종료일 오늘',
      confirm: { title: '수강 종료', whoT: '종료할 등록', who: [r.name + ' · ' + r.c0], lnT: '이 일이 일으키는 것', lines: [{ t: '오늘(' + T.replace(/-/g, '.') + ')이 마지막 수업 날' }, { t: '내일부터 출결 명단에서 빠집니다' }, { t: '다른 수강 중 등록이 없으면 퇴원 후보로 안내' }], warn: '이미 쌓인 출결·수강료 기록은 그대로 남습니다', okT: '종료', ok: () => this.enrPatch(r, { c2: T }, r.name + ' · 종료일을 오늘로 정했습니다') } });
    return L; }
  plBlocks(r, c) { const P = this.SPEC(), TC = (P.tabs.find((x) => x.status === r.status) || {}).cols || P.cols;
    return { secs: this.asSecs([{ title: '기본 정보', rows: TC.filter((col) => col.name !== P.tn).map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })) }], c, 0),
      pv: { t: '이 등록이 일으키는 것', lines: this.enrImpact(r).map((x) => ({ t: x.k + ' · ' + x.v, s: x.sub })), note: '저장 전에 바뀌는 것을 미리 보여 줍니다' }, btns: this.enrBtns(r) }; }
  enrFlush() {
    const X = this.state.lx || {}; if (!Object.keys(X.ed || {}).length && !(X.dup || []).length && !(X.add || []).length && !Object.keys(X.del || {}).length) return;
    const S = this.enrStore(), SX = S.lx || {}, seen = {}, bx = this.plData().map((r) => { let k = r.k0 || ''; if (!k || seen[k]) k = (r.name || '학생') + ' · ' + (r.c0 || '클래스') + ' · ' + Math.random().toString(36).slice(2, 6); seen[k] = 1;
      return { name: k, f: { '학생': r.name || '', '클래스': r.c0 ? this.clsK0(r.c0) : '', '등록일': r.c1 || '', '종료일': r.c2 || '', '보류': r.c3 || '', '보류 시작일': r.c3 === '켬' && !r.c4 ? this.today() : (r.c4 || ''), '재개일': r.c3 !== '켬' && r.c4 && !r.c5 ? this.today() : (r.c3 === '켬' ? '' : (r.c5 || '')), enrollment_slots: r.slots || [] } }; });
    try { localStorage.setItem('hada-v3-enr', JSON.stringify({ lx: Object.assign({}, SX, { bx, ed: {}, del: {}, end: {}, dup: [] }) })); } catch (e) {}
    this.setState({ lx: Object.assign({}, X, { ed: {}, dup: [], add: [], del: {} }) });
  }
  notice(t, undo, ms) {
    this.enrFlush();
    if (undo) { this._undo = this._undo || []; this._undo.push({ lx: undo }); this._redo = []; }   /* 공용 엔진 notice와 같이 Ctrl+Z 목록에 */
    this.setState({ nt: { t, undo: undo || null } }); if (typeof setTimeout === 'undefined') return; clearTimeout(this._ntT); this._ntT = setTimeout(() => this.setState({ nt: null }), ms || 5000); if (this._ntT && this._ntT.unref) this._ntT.unref();
  }
