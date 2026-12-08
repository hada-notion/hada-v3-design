  // ── 학생 화면 서버 모드(tools/srv-stu.js, build-app INJ stu) — 보기 '학생목록' ──
  // 맡는 칸: 이름 · 학교 · 학년(생년월일 계산 + 보정, 생년월일 없으면 고른 학년 기준 해) · 생년월일 · 문의 일시 · 학생번호(학생 연락처) · 보류 · 보호자 번호(어머니 · 아버지 · 기타) · 우선 연락, 상태는 서버 계산 그대로.
  // 관은 새 학생일 때만 고름(옮기기는 서버가 따로). 기록 · 등록 탭은 여기서 다루지 않음.
  // 서버에 없는 칸(성별 · 주소 · 형제/자매 · 문의 경로 · 희망 시작일)은 서버 모드 보조창에서 숨김.
  srvSlice() { return '학생목록'; }
  // 서버 줄 → 학생 표 줄. ex = [성별, 생년월일, 학생 연락처, 보호자 연락처, 우선 연락, 문의일, 문의 경로, 희망 시작일, 주소, 형제/자매]
  srvStu(x) {
    const C = x.cells || {}, T = (k) => this.srvT(C[k]), ds = (k) => { const y = this.srvYmd(T(k)); return y ? y.replace(/-/g, '/') : ''; }, h = C['보류'] ? C['보류'].v : false;
    // 보호자 연락처(보호자관계 · 번호 · 우선이 같은 차례): 어머니 · 아버지는 그대로, 그 밖의 관계는 첫 하나를 '기타'로
    const it = (k) => (C[k] && C[k].many ? C[k].items || [] : []), P = it('보호자번호'), Q = it('보호자우선'), G = {}, gp = {}; let rel = '', pr = '', pp = '';
    it('보호자관계').forEach((y, i) => { const rv = String(y.v || ''), K = rv === '어머니' || rv === '아버지' ? rv : '기타'; if (G[K]) return;
      const p = P[i] || {}, q = Q[i] || {}; G[K] = { rel: rv, relS: y.src, ph: p.v == null ? null : String(p.v), phS: p.src, pri: String(q.v) === 'true', priS: q.src };
      gp[K] = G[K].ph || ''; if (K === '기타') rel = rv; if (G[K].pri) { pr = K; pp = gp[K]; } });
    const gid = C['보호자'] ? C['보호자'].v || null : null;
    return { k0: 'srv:' + x.row, sid: x.row, srv: C, st0: T('상태'), name: T('이름'), school: T('학교'), grade: T('학년'), reg: '', att: '', enr: [], regCount: 0, hold: h === true || h === 'true',
      gid, gc: G, gp, rel, pr, f: { '관': T('관') }, ex: ['', ds('생년월일'), T('학생번호'), pp, pr === '기타' ? rel : pr, this.srvDt(T('문의일')), '', '', '', ''] };
  }
  // 보호자 번호 · 우선 연락 고치기 → 서버 일(차례대로). 보호자가 없으면 보호자를 만들고 학생에 이음(창구 문서 5-4)
  srvGpSteps(r, e, O0) {
    const GK = this.GK(), G = r.gc || {}, gp = e.gp || {}, gp0 = O0.gp || {}, S = [], ctx = { gid: r.gid }, br = this.srvBrId((r.f || {})['관']);
    const call = (op) => this.srvCall(op), tx = (v) => String(v || '').trim();
    const relOf = (K) => (K === '기타' ? tx(e.rel) || '기타' : K);
    const old = GK.map((K) => G[K]).find((c) => c && c.pri), prK0 = GK.includes(O0.pr) ? O0.pr : (O0.pr ? '기타' : '');
    // 우선을 고르지 않았고 우선이 아무도 없으면 화면처럼 번호가 있는 첫 보호자가 우선
    const prK = GK.includes(e.pr) ? e.pr : (e.pr ? '기타' : (old ? '' : GK.find((K) => tx(gp[K])) || ''));
    // 우선 연락을 옮기면 옛 우선부터 끔(보호자마다 우선은 하나)
    if (prK !== prK0 && old && old !== G[prK]) S.push(() => call({ op: 'edit', src: old.priS, value: 'false', expect: 'true' }));
    GK.forEach((K) => {
      const nv = tx(gp[K]), ov = tx(gp0[K]), c = G[K];
      if (c) {
        if (nv !== ov) S.push(() => call({ op: 'edit', src: c.phS, value: nv || null, expect: c.ph }));
        if (K === '기타' && tx(e.rel) !== tx(O0.rel) && tx(e.rel) && c.relS) S.push(() => call({ op: 'edit', src: c.relS, value: tx(e.rel), expect: c.rel }));
        if (prK === K && prK !== prK0 && !c.pri) S.push(() => call({ op: 'edit', src: c.priS, value: 'true', expect: 'false' }));
        return;
      }
      if (!nv) return;
      S.push(() => (ctx.gid ? Promise.resolve({ ok: true }) : !br ? Promise.resolve({ ok: false, why: '학생의 관을 알 수 없어 보호자를 만들지 못했습니다' })
        : call({ op: 'create', items: [{ t: 'guardians', values: { branch_id: br } }] }).then((x) => { if (!x.ok) return x; ctx.gid = ((x.made || [])[0] || {}).id;
          return call({ op: 'edit', src: { t: 'students', id: r.sid, c: 'guardian_id' }, value: ctx.gid, expect: null }); })));
      S.push(() => { const V = { guardian_id: ctx.gid, relation: relOf(K), phone: nv }; if (prK === K && (!old || prK !== prK0)) V.is_primary = 'true';
        return call({ op: 'create', items: [{ t: 'guardian_contacts', values: V }] }); });
    });
    return S;
  }
  // 문의 일시(서버 timestamptz, 예 '2026-12-08 05:30:00+00') → 화면 'YYYY/MM/DD HH:MM'(이 PC 시각). 날짜만 온 옛 값은 날짜만
  srvDt(v) { const s = String(v || '').trim(); if (!s) return ''; if (/^\d{4}-\d\d-\d\d$/.test(s)) return s.replace(/-/g, '/');
    const d = new Date(s.replace(' ', 'T').replace(/([+-]\d\d)$/, '$1:00')); if (isNaN(d)) return ''; const p = (x) => String(x).padStart(2, '0');
    return d.getFullYear() + '/' + p(d.getMonth() + 1) + '/' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }
  // 화면 'YYYY.MM.DD HH:MM'(시각 없으면 0시) → 서버로 보낼 시각(ISO, 이 PC 시각 기준)
  srvTs(v) { const m = /^(\d{4})\D(\d{1,2})\D(\d{1,2})(?:\D+(\d{1,2}):(\d{2}))?/.exec(String(v || '').trim()); if (!m) return null;
    const d = new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)); return isNaN(d) ? null : d.toISOString(); }
  // 학년 고르기 → 저장할 칸(열여섯째 판): 생년월일이 있으면 학년보정, 없으면 학년기준(= 학년도 − 학년 번호, 해마다 3월에 올라감)
  srvGradeJob(bd, label) {
    const m = /^(초|중|고)([1-6])$/.exec(String(label || '')); if (!m) return null;
    const n = { 초: 0, 중: 6, 고: 9 }[m[1]] + +m[2], d = new Date(), sy = d.getFullYear() - (d.getMonth() < 2 ? 1 : 0);
    if (this.srvYmd(bd)) return { col: '학년보정', c: 'grade_adjust', val: this.srvGradeAdj(bd, label) };
    return { col: '학년기준', c: 'grade_from', val: sy - n };
  }
  // 학년 고르기 → 학년 보정 값. 서버 학년 = 학년도(3월에 넘어감) − 태어난 해 − 6 + 보정(초1 = 1 … 고3 = 12)
  srvGradeAdj(bd, label) {
    const y = this.srvYmd(bd), m = /^(초|중|고)([1-6])$/.exec(String(label || '')); if (!y || !m) return undefined;
    const want = { 초: 0, 중: 6, 고: 9 }[m[1]] + +m[2], d = new Date(), sy = d.getFullYear() - (d.getMonth() < 2 ? 1 : 0), base = sy - +y.slice(0, 4) - 6;
    return want - base || null;
  }
  static {
    const HIDE = ['gender', 'addr', 'sib', 'src', 'want'];
    this.srvWrap(Object.assign(this.srvCommon(), {
      stuData0() {
        // 저장 중에 창을 닫아 남은 덧칠(서버 줄 'srv:')은 처음 그릴 때 지움 — 서버 값이 원본
        if (!this._srvClean) { this._srvClean = 1; const L = this.state.lx || {}, ks = Object.keys(L.ed || {}).filter((k) => k.indexOf('srv:') === 0);
          if (ks.length) { const L2 = JSON.parse(JSON.stringify(L)); ks.forEach((k) => { delete L2.ed[k]; if (L2.hold) delete L2.hold[k]; }); setTimeout(() => this.setState({ lx: L2 }), 0); } }
        return this.srvRows0().map((x) => this.srvStu(x));
      },
      // 브라우저에만 있던 학생(시제품 때 추가 · 복제)은 서버 모드에서 빼고, 상태는 서버가 계산한 값
      // 서버 상태 → 탭: 재원 · (다른 관) 재원 · 휴원 = 재원, 재원 아님(다니는 등록 없음) = 신규문의, 등록 보류 그대로
      stuData(o) { const tab = (s) => (s === '등록 보류' ? s : s === '휴원' || /재원$/.test(s) && s !== '재원 아님' ? '재원' : '신규문의');
        return o.call(this).filter((r) => r.sid || r.draft).map((r) => (r.sid && r.st0 ? Object.assign({}, r, { status: tab(r.st0) }) : r)); },
      edBuild(o, r) { const ed = o.call(this, r); if (!r || !r.sid) return ed; delete ed.orig; ed.br = (r.f || {})['관'] || ''; ed.orig = JSON.stringify(ed); return ed; },
      // 고친 칸만 edit으로(값은 글자 또는 null, 참/거짓은 'true' · 'false')
      edCommit(o) {
        const e = this.state.ed; if (!e) return o.call(this);
        const r = this.stuData().find((x) => this.rowKey(x) === e.key); if (!r || !r.sid) return o.call(this);
        if (!this.edDirty()) { this.setState({ ed: null, nwu: null }); this.flash('바뀐 것이 없습니다'); return; }
        const O0 = JSON.parse(e.orig || '{}'), C = r.srv || {}, J = [], put = (col, val) => J.push({ c: C[col], col, val }), nm = String(e.name || '').trim();
        if (nm && nm !== O0.name) put('이름', nm);
        // 관 옮기기는 서버가 칸 고치기로 하지 않음(관 관리자 동작으로 따로) — 화면에서 미리 알림, 다른 칸은 저장
        const brMv = e.br !== O0.br;
        if (e.bd !== O0.bd) put('생년월일', this.srvYmd(e.bd));
        if (String(e.school || '').trim() !== String(O0.school || '').trim()) put('학교', String(e.school || '').trim() || null);
        // 학년은 계산 칸 — 고른 학년이 되도록 보정만 고침(생년월일이 없으면 못 맞춤)
        let gSay = '';
        if (e.grade && e.grade !== O0.grade) { const g = this.srvGradeJob(e.bd, e.grade); if (g && String(g.val ?? '') !== String((C[g.col] || {}).v ?? '')) put(g.col, g.val); }
        if (e.iq !== O0.iq) put('문의일', this.srvTs(e.iq));
        if (e.sp !== O0.sp) put('학생번호', String(e.sp || '').trim() || null);
        if (e.noEnr && !!e.hold !== !!O0.hold) put('보류', e.hold ? 'true' : 'false');
        const GS = this.srvGpSteps(r, e, O0);
        // 화면 먼저: 고친 값을 원래 덧칠(lx.ed)로 바로 그리고, 서버 저장 · 다시 읽기가 끝나면 덧칠을 지움(서버 값이 원본)
        const key = e.key, clr = () => { const L = JSON.parse(JSON.stringify(this.state.lx || {})); if (L.ed) delete L.ed[key]; if (L.hold) delete L.hold[key]; this.setState({ lx: L }); };
        if (J.length || GS.length) o.call(this); else this.setState({ ed: null, nwu: null });
        const say = brMv ? ' · 관 옮기기는 아직 여기서 하지 않습니다' : '';
        if (!J.length && !GS.length) { this.notice(gSay ? gSay.slice(3) : brMv ? '관 옮기기는 아직 여기서 하지 않습니다' : '이 칸은 아직 서버에 저장하지 않습니다'); return; }
        this.srvEdits(J, (nm || r.name) + ' 정보를 저장했습니다' + say + gSay, GS, clr);
      },
      // [저장]: 원래 확인(이름 · 번호 · 날짜 꼴)을 그대로 거친 뒤, 브라우저 줄 대신 create로 보냄. 거절되면 적은 것을 다시 열어 둠
      nwCommit(o) {
        const nid = this.state.nwId; if (!nid) return o.call(this);
        if (this._srvBusy) { this.notice('저장하는 중입니다 · 잠시만 기다려 주세요'); return; }
        o.call(this);
        const LX = this.state.lx || {}, b = (LX.add || []).find((x) => x.nid === nid && !x.draft); if (!b) return;
        const hold = !!(LX.hold || {})[nid], L2 = JSON.parse(JSON.stringify(LX));
        L2.add = L2.add.filter((x) => x.nid !== nid); if (L2.hold) delete L2.hold[nid]; if (L2.sibP) L2.sibP = L2.sibP.filter((p) => !p.split('|').includes(nid));
        this.setState({ lx: L2, flashNid: null, none: true, aside: false });
        const reopen = (msg) => { const L3 = JSON.parse(JSON.stringify(this.state.lx || {})); L3.add = (L3.add || []).filter((x) => !x.draft); L3.add.push(Object.assign({}, b, { draft: true, hold }));
          this.setState({ lx: L3, nwId: nid }); const i = this.stuData().findIndex((x) => x.nid === nid); this.setState({ row: i, none: i < 0, aside: i >= 0, dtab: 0 }); this.notice(msg); };
        const br = this.srvBrs().find((x) => x.name === b.br) || this.srvBrDef();
        if (!br) { reopen('볼 수 있는 관이 없어 추가하지 못했습니다'); return; }
        const V = { name: b.name, branch_id: br.id }, bd = this.srvYmd(b.bd), iq = this.srvTs(b.iq), sp = String(b.sp || '').trim();
        if (bd) V.birth = bd; if (iq) V.inquired_at = iq; if (sp) V.phone = sp; if (hold) V.on_hold = 'true';
        if (String(b.school || '').trim()) V.school = String(b.school).trim();
        { const g = this.srvGradeJob(b.bd, b.grade); if (g && g.val != null) V[g.c] = String(g.val); }
        // 보호자 번호를 적었으면 보호자 + 연락처를 같은 묶음으로(하나라도 틀리면 모두 되돌림). 우선 연락 = 고른 관계
        const GK = this.GK(), gp = b.gp || {}, IT = [];
        const gs = GK.filter((K) => String(gp[K] || '').trim()), pk = GK.includes(b.pr) ? b.pr : (b.pr ? '기타' : gs[0] || '');
        if (gs.length) { IT.push({ t: 'guardians', as: 'g', values: { branch_id: br.id } }); V.guardian_id = '$g';
          gs.forEach((K) => { const cv = { guardian_id: '$g', relation: K === '기타' ? String(b.rel || '').trim() || '기타' : K, phone: String(gp[K]).trim() }; if (K === pk) cv.is_primary = 'true'; IT.push({ t: 'guardian_contacts', values: cv }); }); }
        IT.push({ t: 'students', as: 's', values: V });
        this._srvBusy = 1; this.notice('저장하는 중…');
        this.srvCall({ op: 'create', items: IT }).then((r) => {
          if (!r.ok) { this._srvBusy = 0; reopen(this.srvSay(r.why)); return; }
          const id = ((r.made || []).find((m) => m.t === 'students') || {}).id;
          this.srvLoad().then(() => { this._srvBusy = 0; const i = this.stuData().findIndex((x) => x.sid === id); if (i >= 0) this.setState({ row: i, none: false, aside: true, dtab: 0 }); this.notice(b.name + this.josa(b.name, '을', '를') + ' 추가했습니다'); });
        });
      },
      holdSet(o, r, on) { if (!r || !r.sid) return o.call(this, r, on); this.setState({ mm: null }); this.srvEdits([{ c: (r.srv || {})['보류'], col: '보류', val: on ? 'true' : 'false' }], "'" + r.name + "' · " + (on ? '등록 보류로 옮겼습니다' : '신규문의로 되돌렸습니다')); },
      libAct(o, act, names) {
        if (act === 'hold' || act === 'unhold') { const D = this.stuData(), J = [];
          names.forEach((nm) => { const r = D.find((x) => x.name === nm && x.sid && !(x.enr || []).length); if (r) J.push({ c: (r.srv || {})['보류'], col: '보류', val: act === 'hold' ? 'true' : 'false' }); });
          this.setState({ mm: null }); if (J.length) this.srvEdits(J, (names.length === 1 ? "'" + names[0] + "'" : names.length + '명') + (act === 'hold' ? ' · 등록 보류로 옮겼습니다' : ' · 신규문의로 되돌렸습니다')); return; }
        if (act === 'dup' || act === 'del') { this.setState({ mm: null }); this.notice('서버에 연결된 화면에서는 아직 복제 · 삭제를 하지 않습니다'); return; }
        return o.call(this, act, names);
      },
      bkOpen() { this.setState({ am: false }); this.notice('서버에 연결된 화면에서는 아직 한 명씩 추가합니다'); },
      // 보조창 정보: 서버에 없는 칸은 숨기고 '기본' 맨 앞에 관 줄(고르기)
      ieSecs(o, sel0, isNw0, edOn, ie, accent, all) {
        const G = o.call(this, sel0, isNw0, edOn, ie, accent, all); if (!sel0 || !(sel0.sid || isNw0)) return G;
        const S = this.state, fr = isNw0 ? sel0 : (edOn && S.ed ? S.ed : this.edBuild(sel0)), def = this.srvBrDef(), x = (fr && fr.br) || (isNw0 && def ? def.name : '');
        // 읽기만 하는 줄(누르지 않음) + 줄 이름 옆 (?) 설명 — 대표 261208 "관은 고정"
        // 학년은 고르기 그대로(상담 중 학년을 먼저 묻는 일이 많음, 대표 261208), 문의 일시도 시각까지(몇 시쯤 전화 왔는지가 학생 기억에 좋음)
        const roRow = (rw, hlpT, v) => { const on = this.state.hlp === rw.id && this._hlpOn === rw.id;
          return Object.assign({}, rw, { v: v != null ? v : rw.v, view: true, act: false, actS: '0', fl: [], cur: 'default', lpt: '0', tip: '', hlpOn: true, hlpT, hlpO: on ? '1' : '0', hlpX: on ? 'true' : 'false',
            hlpTog: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); this.hlpTog(rw.id); }, go: () => {} }); };
        const out = G.map((g) => Object.assign({}, g, { rows: g.rows.filter((rw) => !HIDE.includes(rw.id)) }));
        const g0 = out[0], t = g0 && g0.rows.find((rw) => rw.id === 'bd');
        if (t && !isNw0) g0.rows.unshift(roRow(Object.assign({}, t, { id: 'br', k: '관', sub: '', ink: x ? '#1F1E1B' : '#A3A099' }), '관은 새 학생을 추가할 때만 고릅니다. 다른 관으로 옮기기는 아직 여기서 하지 않습니다.', x || '비어 있음'));
        else if (t) { const act = ie === 'br';
          g0.rows.unshift(Object.assign({}, t, { id: 'br', k: '관', v: x || '비어 있음', sub: '', ink: x ? '#1F1E1B' : '#A3A099', view: !act, act, actS: act ? '1' : '0', fl: act ? ((this._ieF || {}).br || []) : [], cur: act ? 'default' : 'pointer', lpt: act ? '10px' : '0', tip: act ? '' : '눌러서 고치기',
            hlpOn: false, hlpT: '', errT: '', go: (ev) => { if (act) return; if (ev && ev.target && ev.target.closest && ev.target.closest('[data-ierow] [data-ddpop]')) return; this.ieGo('br'); } })); }
        return out.filter((g) => g.rows.length).map((g, gi) => Object.assign(g, { bt: gi ? '1px solid #DAD8D2' : '0', pt: gi ? '16px' : '0' }));
      },
      nwFields(o, r, accent, cur) {
        const out = o.call(this, r, accent, cur), F = this._ieF, g = F && F.gender && F.gender[0]; if (!r || !g) return out;
        const def = this.srvBrDef(), v = r.br || (def ? def.name : '');
        F.br = [Object.assign({}, g, { pair: [Object.assign({}, this.nwDd('br', '관', this.srvBrs().map((b) => ({ x: b.name, lv: '' })), v, { search: false, empty: '관 고르기', lv: '', allowNew: false }, accent), { ldD: 'none', pos: 'right:0' })] })];
        return out;
      },
      ieGo(o, id, g) { const r = o.call(this, id, g); if (id === 'br' && this.state.ie === 'br') this.nwDdPop('br'); return r; },
    }));
  }
