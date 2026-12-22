  // ── 학생 화면 서버 모드(tools/srv-stu.js, build-app INJ stu) — 보기 '학생목록' ──
  // 맡는 칸: 이름 · 학교 · 학년(생년월일 계산 + 보정, 생년월일 없으면 고른 학년 기준 해) · 생년월일 · 문의 일시 · 학생번호(학생 연락처) · 보류 · 보호자 번호(어머니 · 아버지 · 기타) · 우선 연락, 상태는 서버 계산 그대로.
  // 관은 새 학생일 때만 고름(옮기기는 서버가 따로). 기록 · 수강 탭은 여기서 다루지 않음.
  // 서버에 없는 칸(성별 · 주소 · 형제/자매 · 문의 경로 · 희망 시작일)은 서버 모드 보조창에서 숨김.
  srvSlice() { return '학생목록'; }
  srvWatch() { return /^(students|guardians|guardian_contacts|student_|enrollments)/; }   // 실시간: 이 표들이 바뀌면 목록을 다시 읽음
  // 서버 줄 → 학생 표 줄. ex = [성별, 생년월일, 학생 연락처, 보호자 연락처, 우선 연락, 문의일, 문의 경로, 희망 시작일, 주소, 형제/자매]
  srvStu(x) {
    const C = x.cells || {}, T = (k) => this.srvT(C[k]), ds = (k) => { const y = this.srvYmd(T(k)); return y ? y.replace(/-/g, '/') : ''; }, h = C['보류'] ? C['보류'].v : false;
    // 보호자 연락처(보호자관계 · 번호 · 우선이 같은 차례): 어머니 · 아버지는 그대로, 그 밖의 관계는 첫 하나를 '기타'로
    const it = (k) => (C[k] && C[k].many ? C[k].items || [] : []), P = it('보호자번호'), Q = it('보호자우선'), G = {}, gp = {}; let rel = '', pr = '', pp = '';
    it('보호자관계').forEach((y, i) => { const rv = String(y.v || ''), K = rv === '어머니' || rv === '아버지' ? rv : '기타'; if (G[K]) return;
      const p = P[i] || {}, q = Q[i] || {}; G[K] = { rel: rv, relS: y.src, ph: p.v == null ? null : String(p.v), phS: p.src, pri: String(q.v) === 'true', priS: q.src };
      gp[K] = G[K].ph || ''; if (K === '기타') rel = rv; if (G[K].pri) { pr = K; pp = gp[K]; } });
    const gid = C['보호자'] ? C['보호자'].v || null : null;
    return { k0: 'srv:' + x.row, sid: x.row, srv: C, st0: T('상태'), name: T('이름'), school: T('학교선택'), grade: T('학년'), reg: '', att: '', enr: [], regCount: 0, hold: h === true || h === 'true',
      gid, gc: G, gp, rel, pr, f: { '관': T('관') }, ex: [({ 남: '남학생', 여: '여학생' })[T('성별')] || T('성별'), ds('생년월일'), T('학생번호'), pp, pr === '기타' ? rel : pr, this.srvDt(T('문의일')), T('문의경로'), ds('희망시작일'), T('주소'), ''], memo: T('메모'), remarks: T('메모'), cl: { on: this.srvYmd(T('문의종료일')) || '', why: T('문의종료사유') } };   /* 특이사항 = 보기 '학생목록' 열 '메모'(students.memo, 판 94 — 강사는 숨김) */
  }
  // 보호자 번호 · 우선 연락 수정 → 서버 일(차례대로). 보호자가 없으면 보호자를 만들고 학생에 이음(창구 문서 5-4)
  srvGpSteps(r, e, O0, ctx0) {
    const GK = this.GK(), G = r.gc || {}, gp = e.gp || {}, gp0 = O0.gp || {}, S = [], ctx = ctx0 || { gid: r.gid }, br = this.srvBrId((r.f || {})['관']);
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
      S.push(() => (ctx.gid ? Promise.resolve({ ok: true }) : !br ? Promise.resolve({ ok: false, why: '학생의 관을 알 수 없어 보호자를 생성하지 못했습니다' })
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
  // 학년 이름 → 번호(서버 계산과 같음): 4세 = -3 … 7세 = 0, 초1 = 1 … 고3 = 12, N수 = 13
  srvGradeN(label) { const t = String(label || ''), a = /^([4-7])세$/.exec(t), m = /^(초|중|고)([1-6])$/.exec(t);
    return a ? +a[1] - 7 : m ? { 초: 0, 중: 6, 고: 9 }[m[1]] + +m[2] : t === 'N수' ? 13 : null; }
  // 성별: 화면은 남학생 · 여학생(노션과 같음), 서버는 남 · 여
  srvGender(g) { return ({ 남학생: '남', 여학생: '여', 남: '남', 여: '여' })[g] || null; }
  srvSY() { const d = new Date(); return d.getFullYear() - (d.getMonth() < 2 ? 1 : 0); }
  // 학년 고르기 → 저장할 칸: 생년월일이 있으면 학년보정, 없으면 학년기준(= 학년도 − 학년 번호, 해마다 3월에 올라감)
  srvGradeJob(bd, label) {
    const n = this.srvGradeN(label); if (n == null) return null;
    if (this.srvYmd(bd)) return { col: '학년보정', c: 'grade_adjust', val: this.srvGradeAdj(bd, label) };
    return { col: '학년기준', c: 'grade_from', val: this.srvSY() - n };
  }
  // 학년 고르기 → 학년 보정 값. 서버 학년 = 학년도 − 태어난 해 − 6 + 보정
  srvGradeAdj(bd, label) { const y = this.srvYmd(bd), n = this.srvGradeN(label); if (!y || n == null) return undefined; return n - (this.srvSY() - +y.slice(0, 4) - 6) || null; }
  // 학년 고르기 목록 = 서버 학년목록(노션 학년 DB와 같은 4세 … 고3 · N수) 중 사용인 것, 순서대로. 처음 한 번 읽음
  srvGrades() {
    if (this._srvGr === undefined) { this._srvGr = null; this.srvCall({ op: 'slice', name: '학년목록' }).then((r) => { if (!r.ok) { this._srvGr = undefined; return; }
      this._srvGr = (r.rows || []).map((x) => x.cells || {}).map((c) => ({ name: String((c.이름 || {}).v || ''), ord: +((c.순서 || {}).v || 0), level: String((c.학교구분 || {}).v || ''), use: String((c.사용 || {}).v) !== 'false' }))
        .sort((x, y) => x.ord - y.ord); this.setState({ srvGrT: Date.now() }); }); }
    return this._srvGr || null;
  }
  // 형제 = 같은 보호자 줄(서버). 고른 형제를 잇는 일: 둘 중 보호자가 있는 쪽에 맞춤, 둘 다 없으면 보호자를 만들어 둘 다 이음. 보호자가 서로 다르면 거절(합치기는 따로)
  srvSibSteps(r, e, O0, ctx) {
    const add = (e.sib || []).filter((k) => !(O0.sib || []).includes(k)), D = this.stuData(), S = [], br = this.srvBrId((r.f || {})['관']), call = (op) => this.srvCall(op);
    const link = (sid, gid) => call({ op: 'edit', src: { t: 'students', id: sid, c: 'guardian_id' }, value: gid, expect: null });
    add.forEach((k) => S.push(() => {
      const B = D.find((x) => this.rowKey(x) === k); if (!B || !B.sid) return Promise.resolve({ ok: true });
      const gA = ctx.gid, gB = B.gid;
      if (gA && gB) return Promise.resolve(gA === gB ? { ok: true } : { ok: false, why: "'" + B.name + "'" + this.josa(B.name, '과', '와') + ' 보호자가 달라 형제로 잇지 못했습니다' });
      if (gB) return link(r.sid, gB).then((x) => { if (x.ok) ctx.gid = gB; return x; });
      if (gA) return link(B.sid, gA);
      if (!br) return Promise.resolve({ ok: false, why: '학생의 관을 알 수 없어 형제를 잇지 못했습니다' });
      return call({ op: 'create', items: [{ t: 'guardians', values: { branch_id: br } }] }).then((x) => { if (!x.ok) return x; const g = ((x.made || [])[0] || {}).id;
        return link(r.sid, g).then((y) => { if (!y.ok) return y; ctx.gid = g; return link(B.sid, g); }); });
    }));
    return S;
  }
  // 고친 칸(e ↔ O0) → 서버 일감: J = 칸 edit(srvEdits 꼴) · GS = 보호자 · 형제 차례 일 — 보조창 저장(edCommit)과 정보 줄 바로 저장(stuSaveField)이 같이 씀
  srvStuJobs(r, e, O0) {
    const C = r.srv || {}, J = [], put = (col, val) => J.push({ c: C[col], col, val }), nm = String(e.name || '').trim();
    if (nm && nm !== O0.name) put('이름', nm);
    // 관 옮기기는 서버가 칸 수정으로 하지 않음(관 관리자 동작으로 따로) — 화면에서 미리 알림, 다른 칸은 저장
    const brMv = e.br !== O0.br;
    if (e.bd !== O0.bd) put('생년월일', this.srvYmd(e.bd));
    if (String(e.school || '').trim() !== String(O0.school || '').trim()) this.srvSchoolPut(e.school, e.grade).forEach((x) => put(x.col, x.val));   // 학교 고치기 = id 칸 edit(학교id · 중학교id · 고등학교id, 서버 판 70)
    // 학년은 계산 칸 — 고른 학년이 되도록 보정만 고침(생년월일이 없으면 못 맞춤)
    let gSay = '';
    if (String(e.remarks || '').trim() !== String(O0.remarks || '').trim()) put('메모', String(e.remarks || '').trim() || null);   /* 정보 탭 특이사항 = 서버 '메모'(students.memo) */
    if (e.grade && e.grade !== O0.grade) { const g = this.srvGradeJob(e.bd, e.grade); if (g && String(g.val ?? '') !== String((C[g.col] || {}).v ?? '')) put(g.col, g.val); }
    if (e.iq !== O0.iq) put('문의일', this.srvTs(e.iq));
    if (e.sp !== O0.sp) put('학생번호', String(e.sp || '').trim() || null);
    if ((e.gender || '') !== (O0.gender || '')) put('성별', this.srvGender(e.gender));
    if (String(e.addr || '').trim() !== String(O0.addr || '').trim()) put('주소', String(e.addr || '').trim() || null);
    if (String(e.memo || '').trim() !== String(O0.memo || '').trim()) put('메모', String(e.memo || '').trim() || null);
    if ((e.src || '') !== (O0.src || '')) put('문의경로', String(e.src || '').trim() || null);
    if ((e.want || '') !== (O0.want || '')) put('희망시작일', this.srvYmd(e.want));
    if (e.noEnr && !!e.hold !== !!O0.hold) put('보류', e.hold ? 'true' : 'false');
    const ctx = { gid: r.gid }, GS = this.srvGpSteps(r, e, O0, ctx).concat(this.srvSibSteps(r, e, O0, ctx));
    if ((O0.sib || []).some((k) => !(e.sib || []).includes(k))) gSay = ' · 형제 풀기는 아직 여기서 하지 않습니다';
    return { J, GS, gSay, brMv, nm };
  }
  static {
    const HIDE = [];
    this.srvWrap(Object.assign(this.srvCommon(), {
      stuData0() {
        // 저장 중에 창을 닫아 남은 덧칠(서버 줄 'srv:')은 처음 그릴 때 지움 — 서버 값이 원본
        if (!this._srvClean) { this._srvClean = 1; const L = this.state.lx || {}, ks = Object.keys(L.ed || {}).filter((k) => k.indexOf('srv:') === 0);
          if (ks.length) { const L2 = JSON.parse(JSON.stringify(L)); ks.forEach((k) => { delete L2.ed[k]; if (L2.hold) delete L2.hold[k]; }); setTimeout(() => this.setState({ lx: L2 }), 0); } }
        return this.srvRows0().map((x) => this.srvStu(x));
      },
      // 브라우저에만 있던 학생(시제품 때 추가 · 복제)은 서버 모드에서 빼고, 상태는 서버가 계산한 값
      // 상태 = 서버 student_status 글자 그대로(다섯 + ‹관› 등록 — 등록 · 등록예정 · 신규문의 · 등록보류 · 퇴원, 서버 판 117 · 대표 261221). 화면 판정(val-lib stuState)과 같은 규칙이라 탭 · 칩 · 보조창 탭이 그대로 맞음
      stuData(o) { return o.call(this).filter((r) => r.sid || r.draft).map((r) => (r.sid && r.st0 ? Object.assign({}, r, { status: r.st0 }) : r)); },
      edBuild(o, r) { const ed = o.call(this, r); if (!r || !r.sid) return ed; delete ed.orig; ed.br = (r.f || {})['관'] || ''; ed.orig = JSON.stringify(ed); return ed; },
      // 고친 칸만 edit으로(값은 글자 또는 null, 참/거짓은 'true' · 'false')
      edCommit(o) {
        const e = this.state.ed; if (!e) return o.call(this);
        const r = this.stuData().find((x) => this.rowKey(x) === e.key); if (!r || !r.sid) return o.call(this);
        if (!this.edDirty()) { this.setState({ ed: null, nwu: null }); this.flash('변경된 것이 없습니다'); return; }
        const O0 = JSON.parse(e.orig || '{}'), X = this.srvStuJobs(r, e, O0), J = X.J, GS = X.GS, gSay = X.gSay, brMv = X.brMv, nm = X.nm;
        // 화면 먼저: 고친 값을 원래 덧칠(lx.ed)로 바로 그리고, 서버 저장 · 다시 읽기가 끝나면 덧칠을 지움(서버 값이 원본)
        const key = e.key, clr = () => { const L = JSON.parse(JSON.stringify(this.state.lx || {})); if (L.ed) delete L.ed[key]; if (L.hold) delete L.hold[key]; if (L.sibP) L.sibP = L.sibP.filter((p) => !p.split('|').includes(key)); this.setState({ lx: L }); };
        if (J.length || GS.length) o.call(this); else this.setState({ ed: null, nwu: null });
        const say = brMv ? ' · 관 이동는 아직 여기서 하지 않습니다' : '';
        if (!J.length && !GS.length) { this.notice(gSay ? gSay.slice(3) : brMv ? '관 이동는 아직 여기서 하지 않습니다' : '이 칸은 아직 서버에 저장하지 않습니다'); return; }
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
        this.srvSchoolPut(b.school, b.grade).forEach((x) => { if (x.val != null) V[x.c] = x.val; });   // 새 학생 학교 = school_id · middle_school_id · high_school_id
        { const g = this.srvGradeJob(b.bd, b.grade); if (g && g.val != null) V[g.c] = String(g.val); }
        if (this.srvGender(b.gender)) V.gender = this.srvGender(b.gender); if (String(b.addr || '').trim()) V.address = String(b.addr).trim(); if (String(b.src || '').trim()) V.inquiry_source = String(b.src).trim();
        { const w = this.srvYmd(b.want); if (w) V.wish_start = w; }
        // 형제: 고른 형제 중 보호자가 있는 학생이 있으면 그 보호자에 함께(적은 번호는 그 보호자에 없는 관계만 더함), 없으면 새 보호자를 만들고 저장 뒤 형제들도 이음
        const SB = (b.sib || []).map((k) => this.stuData().find((x) => this.rowKey(x) === k)).filter((x) => x && x.sid), sg = SB.find((x) => x.gid);
        // 보호자 번호를 적었으면 보호자 + 연락처를 같은 묶음으로(하나라도 틀리면 모두 되돌림). 우선 연락 = 고른 관계
        const GK = this.GK(), gp = b.gp || {}, IT = [];
        const gs = GK.filter((K) => String(gp[K] || '').trim()), pk = GK.includes(b.pr) ? b.pr : (b.pr ? '기타' : gs[0] || '');
        if (sg) { const G0 = sg.gc || {}, hasPri = GK.some((K) => G0[K] && G0[K].pri); V.guardian_id = sg.gid;
          gs.filter((K) => !G0[K]).forEach((K) => { const cv = { guardian_id: sg.gid, relation: K === '기타' ? String(b.rel || '').trim() || '기타' : K, phone: String(gp[K]).trim() }; if (K === pk && !hasPri) cv.is_primary = 'true'; IT.push({ t: 'guardian_contacts', values: cv }); }); }
        else if (gs.length || SB.length) { IT.push({ t: 'guardians', as: 'g', values: { branch_id: br.id } }); V.guardian_id = '$g';
          gs.forEach((K) => { const cv = { guardian_id: '$g', relation: K === '기타' ? String(b.rel || '').trim() || '기타' : K, phone: String(gp[K]).trim() }; if (K === pk) cv.is_primary = 'true'; IT.push({ t: 'guardian_contacts', values: cv }); }); }
        IT.push({ t: 'students', as: 's', values: V });
        this._srvBusy = 1; this.notice('저장하는 중…');
        this.srvCall({ op: 'create', items: IT }).then((r) => {
          if (!r.ok) { this._srvBusy = 0; reopen(this.srvSay(r.why)); return; }
          const id = ((r.made || []).find((m) => m.t === 'students') || {}).id, ng = ((r.made || []).find((m) => m.t === 'guardians') || {}).id;
          const lk = !sg && ng ? SB.map((x) => this.srvCall({ op: 'edit', src: { t: 'students', id: x.sid, c: 'guardian_id' }, value: ng, expect: null })) : [];
          let bad = 0; Promise.all(lk).then((xs) => { bad = xs.some((x) => !x.ok); return this.srvLoad(); }).then(() => ((this.state.srvRows || []).some((q) => q.row === id) ? null : new Promise((res) => setTimeout(res, 1200)).then(() => this.srvLoad()))).then(() => {   /* 만든 줄이 막 읽은 목록에 아직 없으면 잠깐 뒤 한 번 더 읽음(추가 뒤 새로고침해야 보이던 것) */ this._srvBusy = 0; const i = this.stuData().findIndex((x) => x.sid === id); if (i >= 0) this.setState({ row: i, none: false, aside: true, dtab: 0 }); this.notice(b.name + this.josa(b.name, '을', '를') + ' 추가했습니다' + (bad ? ' · 형제 일부는 다른 보호자가 있어 잇지 못했습니다' : '')); });
        });
      },
      // 정보 줄 바로 저장(보조창 · 개별 페이지 정보 탭): 화면은 먼저 덧칠(lx.ed)로 그리고 서버 edit 은 뒤에서 — 거절되면 서버 글을 알림으로 보이고 덧칠을 지워 값을 되돌림(srvSeq). 새 학생(draft)은 [저장] 때 create 로 감
      stuSaveField(o, r, patch, label, quiet) {
        if (!r || !r.sid || r.draft) return o.call(this, r, patch, label, quiet);
        const e = this.stuFieldEd(r, patch), O0 = JSON.parse(e.orig || '{}'), X = this.srvStuJobs(r, e, O0), key = e.key;
        if (quiet || (!X.J.length && !X.GS.length)) { o.call(this, r, patch, label, true);   /* 빈 줄 더하기 · 빼기(학교를 아직 안 고른 줄 · 번호가 빈 보호자 줄)는 화면 덧칠만 */
          if (!quiet && !this.stuFieldBlank(e, O0)) { const L = JSON.parse(JSON.stringify(this.state.lx || {})); if (L.ed) delete L.ed[key]; this.setState({ lx: L }); this.notice(X.gSay ? X.gSay.slice(3) : X.brMv ? '관 이동은 아직 여기서 하지 않습니다' : "'" + (label || '이') + "' 칸은 아직 서버에 저장하지 않습니다"); }
          return; }
        o.call(this, r, patch, label, true);
        const clr = () => { const L = JSON.parse(JSON.stringify(this.state.lx || {})); if (L.ed) delete L.ed[key]; if (L.sibP) L.sibP = L.sibP.filter((p) => !p.split('|').includes(key)); this.setState({ lx: L }); };
        this.srvEdits(X.J, (X.nm || r.name) + ' ' + (label || '정보') + this.josa(label || '정보', '을', '를') + ' 저장했습니다' + X.gSay, X.GS, clr);
      },
      stuEnrOpen(o, nm) { this.enrGo({ nw: nm, add: 1 }); },   /* 수강 추가 = 수강학생 화면의 같은 창(enrAddDecl)으로 건너가 서버에 저장 — 수강 탭 '+ 추가' · 단추 모두 이 길 */
      holdSet(o, r, on) { if (!r || !r.sid) return o.call(this, r, on); this.setState({ mm: null }); this.srvEdits([{ c: (r.srv || {})['보류'], col: '보류', val: on ? 'true' : 'false' }], "'" + r.name + "' · " + (on ? '등록보류로 이동했습니다' : '신규문의로 되돌렸습니다')); },
      libAct(o, act, list, opt) {   /* list = 줄들(또는 줄 열쇠 · 옛 이름) — 줄로 풀어 서버 id(sid)로 보냄 */
        const R = this.srvActRows(list), names = R.map((r) => r.name), who = (u) => (R.length === 1 ? "'" + names[0] + "'" : R.length + u);
        if (act === 'hold' || act === 'unhold') { const J = [];
          R.forEach((r) => { if (r.sid && !(r.enr || []).length) J.push({ c: (r.srv || {})['보류'], col: '보류', val: act === 'hold' ? 'true' : 'false' }); });
          this.setState({ mm: null }); if (J.length) this.srvEdits(J, who('명') + (act === 'hold' ? ' · 등록보류로 이동했습니다' : ' · 신규문의로 되돌렸습니다')); return; }
        if (act === 'del') { const ids = R.map((r) => r.sid).filter(Boolean); if (!ids.length) return o.call(this, act, list, opt);
          const sel = Object.assign({}, this.state.sel || {}); R.forEach((r) => { delete sel[r.name]; delete sel[this.rowKey(r)]; });
          this.setState({ mm: null, sel, row: -1, none: true, aside: false }); this.srvTrash('students', ids, who('명') + ' · 휴지통으로 이동했습니다'); return; }
        if (act === 'dup') { this.setState({ mm: null }); this.notice('학생 복제는 아직 서버에서 하지 않습니다 · 인자 확인 필요(서버 문서에 학생 복제 길 없음 — 학생 만들기는 보호자와 함께 한 번에)'); return; }
        return o.call(this, act, list, opt);
      },
      bkOpen() { this.setState({ am: false }); this.notice('서버에 연결된 화면에서는 아직 한 명씩 추가합니다'); },
      // 등록 창(C2): '기본' 맨 앞에 관 줄(고르기) — 관은 새 학생을 추가할 때만 고름(대표 261208 "관은 고정")
      stuInfo(o, r, nar) {
        const R = o.call(this, r, nar); if (!r || !r.draft) return R;
        const def = this.srvBrDef(), v = r.br || (def ? def.name : ''), g = (R.secs || []).find((s) => s.t === '기본');
        if (g) g.rows.unshift({ id: 'br', label: '관', noX: true, v: v ? this.ivText(v) : this.ivDim('관 고르기'), edit: { type: 'sel', value: v, options: this.srvBrs().map((b) => b.name), save: (x) => { this.stuSaveField(r, { br: x }, '관'); return ''; } } });
        return R;
      },
      // 형제 짝 = 서버(같은 보호자 줄인 학생끼리) + 저장 중인 덧칠(lx.sibP)
      sibPairs(o, LX) {
        const by = {}, P = []; this.srvRows0().forEach((x) => { const g = ((x.cells || {})['보호자'] || {}).v; if (g) (by[g] = by[g] || []).push('srv:' + x.row); });
        Object.values(by).forEach((L) => L.forEach((a, i) => L.slice(i + 1).forEach((b) => P.push(a + '|' + b))));
        return P.concat(o.call(this, LX));
      },
      // 학년 고르기 목록 = 서버 학년목록에서 사용인 것(학교 이름 끝 초 · 중 · 고면 그 학교구분만 — N수는 학교구분이 없어 고 · 학교 없음일 때 보임), 아직 못 읽었으면 원래 목록
      gradesOf(o, sc) {
        const G = this.srvGrades(); if (!G) return o.call(this, sc);
        const c = String(sc || '').slice(-1), lv = { 초: '초등학교', 중: '중학교', 고: '고등학교', 원: '유치원/어린이집', 집: '유치원/어린이집' }[c], U = G.filter((g) => g.use);
        const L = (lv ? U.filter((g) => g.level === lv || (lv === '고등학교' && !g.level)) : U).map((g) => g.name); return L.length ? L : U.map((g) => g.name);
      },
    }));
  }
  // ── 학생별 첫 등록일시 regAt(서버 판 79 enrollments.created_at · 판 82 보기 수강목록 '학생id', 대표 261214 총괄 결정) ──
  // 수강목록을 학생id로 묶어 등록일시(created_at) 중 가장 이른 날 — 판 79 전 빈 줄은 시작(starts_on)으로 셈. 문의현황 '이번 달 등록학생' · 월별 등록이 r.regAt을 읽음(stuRegDay).
  stuRegAtLoad() {
    return this.srvCall({ op: 'slice', name: '수강목록' }).then((r) => {
      if (!r || !r.ok) return r; const M = {}, E = {}, N = this.ENR();
      (r.rows || []).forEach((x) => { const C = x.cells || {}, sid = C['학생id'] && C['학생id'].v != null ? String(C['학생id'].v) : ''; if (!sid) return;
        /* 학생 줄 enr(수강 탭 · 표 클래스 칸 · 개요) = [클래스, 수강 시작일, 수강 종료일, false, 줄 이름, 휴원, 수강 시간 줄 수, 수강 id]. 수강 종료일 = 보기 수강목록 '끝' 열(서버 판 123 — 비면 수강 중), 끝난 수강도 종료일과 함께 줄로 둠(예시 길과 같음). '끝' 열이 없는 옛 서버면 상태가 종료인 줄을 뺌 */
        { const st = this.srvT(C['상태']), cn = this.srvT(C['클래스']), nt = ['true', 't'].indexOf(String((C['시간없음'] || {}).v)) >= 0, tm = C['시간'] && C['시간'].many ? (C['시간'].items || []).length : (this.srvT(C['시간']) ? 1 : 0), hasE = !!C['끝'];
          if (cn && (hasE || ((N.old && N.old[st]) || st) !== N.end)) (E[sid] = E[sid] || []).push([cn, this.srvYmd(this.srvT(C['시작'])) || '', hasE ? this.srvYmd(this.srvT(C['끝'])) || '' : '', false, this.srvT(C['학생']) + ' · ' + cn, [], nt ? 0 : tm, String(x.row)]); }
        const d = this.srvYmd(this.srvT(C['등록일시'])) || this.srvYmd(this.srvT(C['시작'])); if (d && (!M[sid] || d < M[sid])) M[sid] = d; });
      this.setState({ srvRegAt: M, srvEnr: E }); return r; });
  }
  // ── 학적(학교 이력, 서버 판 83): 보기 '학적목록'(학생 · 학생id · 학교 · 학교id · 학교구분 · 시작달 · 끝달 — 끝달이 비면 지금 줄) → 학생id별 줄 목록 r.sch ──
  // 줄 = { id(학적 줄 id), school, schoolId, lv(학교구분), from('YYYY-MM' · 비면 모름), to('YYYY-MM' · 비면 지금) } — 지금 줄 먼저, 그다음 시작달 늦은 순(서버 문서 판 83 화면 정렬). 학교급 어긋남 = 학생목록 열 '학교급어긋남'(true → r.schMis).
  stuSchoolHistLoad() {
    return this.srvCall({ op: 'slice', name: '학적목록' }).then((r) => {
      if (!r || !r.ok) return r; const M = {}, ym = (v) => { const d = this.srvYmd(this.srvT(v)); return d ? d.slice(0, 7) : ''; };
      (r.rows || []).forEach((x) => { const C = x.cells || {}, sid = C['학생id'] && C['학생id'].v != null ? String(C['학생id'].v) : ''; if (!sid) return;
        (M[sid] = M[sid] || []).push({ id: String(x.row), school: this.srvT(C['학교']), schoolId: C['학교id'] && C['학교id'].v != null ? String(C['학교id'].v) : '', lv: this.srvT(C['학교구분']), from: ym(C['시작달']), to: ym(C['끝달']), src: C }); });
      Object.keys(M).forEach((k) => M[k].sort((a, b) => (a.to ? 1 : 0) - (b.to ? 1 : 0) || String(b.from).localeCompare(String(a.from))));
      this.setState({ srvSch: M }); return r; });
  }
  static {
    this.srvWrap({
      stuSameFind(o, q) { const t = String(q || '').trim(), dq = t.replace(/\D/g, '');   /* 서버 판 85 findSame(q = 이름 일부 또는 번호 4자리 이상, 학원 전체) — 줄 = id · 이름 · 학교 · 학년 · 이어진 관 · 상태(다른 관 학생은 null) · 번호 끝 4자리 · 마지막 문의 일시 */
        return this.srvCall({ op: 'findSame', q: t }).then((r) => (r && r.ok ? (r.rows || []).map((x) => { const tl = [x.guardian_tail, x.phone_tail].filter(Boolean).map(String); return { name: x.name, school: x.school || '', grade: x.grade || '', status: x.status || '다른 관', tail: tl[0] || '', last: String(x.inquired_at || '').slice(0, 10).replace(/-/g, '.'), same: dq.length >= 4 && tl.some((v) => v.slice(-dq.length) === dq.slice(-4)), sid: x.id, other: x.status == null }; }).sort((a, b) => (b.same ? 1 : 0) - (a.same ? 1 : 0)) : [])); },
      stuReInquire(o, r) { const id = r && (r.sid != null ? r.sid : r.id); if (id == null) return o.call(this, r);   /* 서버 reInquire(보류 · 문의 종료 · 퇴원 → 신규문의, 문의 일시 = 지금, 옛 기록 그대로 · 원장 · 실장 · 관리자) */
        return this.srvCall({ op: 'reInquire', student: String(id) }).then((x) => { if (x && x.ok) { this.flash("'" + (r.name || '') + "' · 다시 문의로 돌렸습니다 (문의학생)"); return this.srvLoad(); } this.flash((x && x.why) || '다시 문의로 돌리지 못함'); }); },
      srvLoad(o) { return o.call(this).then((r) => (r && r.ok ? Promise.all([this.stuRegAtLoad(), this.stuSchoolHistLoad()]).then(() => r) : r)); },
      enrMix(o, D) { const E = this.state.srvEnr || {}; (D || []).forEach((r) => { if (r && r.sid != null) { r.enr = E[String(r.sid)] || []; r.regCount = r.enr.length; } }); return D; },   /* 수강 줄 = 서버 수강목록(브라우저 수강 저장 hada-v3-enr 은 읽지 않음) */
      stuData0(o) { const M = this.state.srvRegAt || {}, H = this.state.srvSch || {}; return o.call(this).map((r) => (r && r.sid != null ? Object.assign(r, { regAt: M[String(r.sid)] || '', sch: H[String(r.sid)] || [], schMis: !!(r.srv && r.srv['학교급어긋남'] && String(r.srv['학교급어긋남'].v) === 'true') }) : r)); },
    });
  }
