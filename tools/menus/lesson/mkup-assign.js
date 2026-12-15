  // ── `보강 잡기` 공용 창(대표 261212 · 구현계획 9단계 · 절 ④): 보강 표 배정 전 줄에서 한 창으로 — 기존 보강 수업 고르기 또는 새 보강 수업 추가(날짜 · 시작 · 끝 · 강의실) → 명단 n → n+1 미리보기 → 과거 날짜 경고(막지 않음, 바로 `완료`으로 감) → 배정.
  //   서버 근거: 보강 수업은 시간표 없는 수업(`create lessons`, 원장·실장)이고 배정은 `assignMakeup {absence, lesson}` 1 결석 → 1 수업(추가 + 배정 = 두 호출, 실패하면 다시). 보강 취소 창구는 출석 줄 `trash`. 조교는 단추 꺼짐.
  //   저장 = hada-v3-screen-att 의 mk[결석키] = { s:'plan', date, s0, e0, who, room, n, g, note, when, what } — 보강 캘린더 끌어 놓기(mkup-cal.js)와 같은 모양. 같은 반의 다른 학생이 같은 날짜 · 시간으로 이미 잡혀 있으면 그 수업이 `기존 보강 수업`으로 나옴.
  //   출결 결석 줄 시작 지점은 출결 화면(AttStd)이 같은 winOpen('makeup', mkAssignCtx)를 쓰도록 옮길 때 연결(지금은 보강 표 단추만).
  mkCanAssign() { try { const R = (window.hadaRole && window.hadaRole.role()) || localStorage.getItem('hada-v3-role') || '원장'; return /원장|실장|관리자/.test(R); } catch (e) { return true; } }
  mkSlotsOf(cls) {   /* 같은 반 결석분에 이미 잡힌 보강 수업(날짜 · 시작 · 끝이 같은 것끼리 한 수업) → [{ k, date, s0, e0, who, room, n }] */
    const MK = this.mkAtt().mk || {}, M = {}; Object.keys(MK).forEach((k) => { const e = MK[k]; if (!e || e.s !== 'plan' || !e.date || !String(e.note || '').startsWith(cls + ' ')) return; const sk = e.date + '|' + e.s0 + '|' + e.e0; (M[sk] = M[sk] || { k: sk, date: e.date, s0: e.s0, e0: e.e0, who: e.who || '', room: e.room || '', n: 0 }).n++; });
    return Object.keys(M).map((k) => M[k]).sort((a, b) => (a.k < b.k ? -1 : 1)); }
  mkAssignCtx(r) {   /* 공용 창 makeupWin(C-P51 winMakeup)에 넘길 그때 값 — 화면 읽기 · 저장은 여기서(부품은 콜백만 부름) */
    const N = this.mkNeeds().find((x) => x.k === r.k0), p2 = (x) => String(x).padStart(2, '0'), ymd = (d) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
    const T = this.lsT0 ? this.lsT0() : ymd(new Date()), tom = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return ymd(d); })();
    let rooms = []; try { rooms = (JSON.parse(localStorage.getItem('hada-v3-room') || '[]') || []).filter((x) => x.on !== false).map((x) => x.name); } catch (e) { rooms = []; }
    return { need: N ? { n: N.n, cls: N.cls, when: N.when } : null, today: T, tomorrow: tom, can: this.mkCanAssign(), slots: N ? this.mkSlotsOf(N.cls) : [], rooms,
      save: ({ ex, date, s0, e0, room }) => {
        let st = {}; try { st = JSON.parse(localStorage.getItem('hada-v3-screen-att') || '{}') || {}; } catch (e) { st = {}; }
        const S = st.s || {}, mk = Object.assign({}, S.mk || {}), a = String(date).split('-').map(Number);
        mk[N.k] = { s: 'plan', date, s0, e0, who: ex ? ex.who : '', room, n: N.n, g: N.g, note: N.cls + ' ' + N.when + ' 결석분', when: a[1] + '월 ' + a[2] + '일 ' + s0, what: '보강 시간 ' + s0 + '–' + e0 };
        try { localStorage.setItem('hada-v3-screen-att', JSON.stringify(Object.assign({ v: 2 }, st, { s: Object.assign({}, S, { mk }) }))); } catch (e) { return { ok: 0, fail: ['저장하지 못했습니다 — 다시 시도해 주세요'] }; }
        this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); return { ok: 1, fail: [] }; } }; }
  // W-보강안함(조립-04 4장 · 대표 261214 '보강 안 함 사유 = 자유 한 줄'): 배정 전 줄에서 보강을 안 하기로 함 — 단계 '보강 안 함'(완료 쪽으로 빠짐) · 보강 필요 목록에서 빠짐. 저장 = hada-v3-screen-att mk[결석키] = { s: 'skip', why }(보강 표가 읽는 모양 그대로). 서버 칸(보강 안 함 · 사유 저장)은 요청 전 — 서버 모드는 읽기만.
  mkSkipDecl(r) { const key = r.k0, g = (n) => { const c = this.PS().cols.find((y) => y.name === n); return (r.f && r.f[n]) || (c && r[c.key]) || ''; }, who = g('학생') || r.name;   /* 칸 값은 줄 f · 칸 키 둘 다에서 읽음(원래 수업이 빠지던 것 고침) */
    return (v) => ({ title: '보강 안 함 · ' + who, okT: '보강 안 함', okOff: '', whoT: '보강 안 할 결석', who: [who + ' · ' + (g('원래 수업') || '원래 수업 확인 필요')], fields: [{ id: 'why', label: '사유(한 줄, 선택)', kind: 'text', v: v.why === undefined ? '' : v.why }],
      lnT: '이 일이 일으키는 것', lines: [{ t: "단계가 '보강 안 함'으로 바뀝니다" }, { t: '보강 필요 목록에서 빠집니다' }, { t: '출결 기록은 그대로 남습니다' }], resultT: '보강 안 함으로 정했습니다',
      ok: (w) => { let st = {}; try { st = JSON.parse(localStorage.getItem('hada-v3-screen-att') || '{}') || {}; } catch (e) { st = {}; }
        const S = st.s || {}, mk = Object.assign({}, S.mk || {}); mk[key] = { s: 'skip', why: String((w && w.why) || '').trim() };
        try { localStorage.setItem('hada-v3-screen-att', JSON.stringify(Object.assign({ v: 2 }, st, { s: Object.assign({}, S, { mk }) }))); } catch (e) { return { ok: 0, fail: ['저장하지 못했습니다 — 다시 시도해 주세요'] }; }
        this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); return { ok: 1, fail: [] }; } }); }
  plBtns(r) {
    if (!r || r.status !== '배정 전') return [];
    const can = this.mkCanAssign(), off = can ? undefined : '보강을 잡는 일은 원장·실장만 합니다';
    return [{ id: 'assign', t: '보강 잡기', tone: 'primary', off, go: () => this.winOpen('makeup', this.mkAssignCtx(r)) }, { id: 'skip', t: '보강 안 함', tone: 'plain', off, go: () => this.openConfirm(this.mkSkipDecl(r), '보강 안 함') }]; }
  static { this.srvWrap({ plBtns() { return []; } }); }   // 서버 모드(?srv=1)는 읽기만 — 보강 잡기 단추 없음(서버 판 92 · 쓰기 단추는 대표 확인 뒤 다음 판)
