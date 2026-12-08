  // ── 학생 화면 서버 모드(tools/srv-stu.js, build-app INJ stu) — 보기 '학생목록' ──
  // 맡는 칸: 이름 · 관 · 생년월일 · 문의일 · 학생번호(학생 연락처) · 보류, 상태는 서버 계산 그대로. 보호자 · 기록 · 등록 탭은 여기서 다루지 않음.
  // 서버에 없는 칸(학교 · 학년 · 성별 · 주소 · 형제/자매 · 문의 경로 · 희망 시작일)은 서버 모드 보조창에서 숨김.
  srvSlice() { return '학생목록'; }
  // 서버 줄 → 학생 표 줄. ex = [성별, 생년월일, 학생 연락처, 보호자 연락처, 우선 연락, 문의일, 문의 경로, 희망 시작일, 주소, 형제/자매]
  srvStu(x) {
    const C = x.cells || {}, T = (k) => this.srvT(C[k]), ds = (k) => { const y = this.srvYmd(T(k)); return y ? y.replace(/-/g, '/') : ''; }, h = C['보류'] ? C['보류'].v : false;
    return { k0: 'srv:' + x.row, sid: x.row, srv: C, st0: T('상태'), name: T('이름'), school: '', grade: '', reg: '', att: '', enr: [], regCount: 0, hold: h === true || h === 'true',
      f: { '관': T('관') }, ex: ['', ds('생년월일'), T('학생번호'), '', '', ds('문의일'), '', '', '', ''] };
  }
  static {
    const HIDE = ['school', 'grade', 'gender', 'addr', 'sib', 'src', 'want'];
    this.srvWrap(Object.assign(this.srvCommon(), {
      stuData0() { return this.srvRows0().map((x) => this.srvStu(x)); },
      // 브라우저에만 있던 학생(시제품 때 추가 · 복제)은 서버 모드에서 빼고, 상태는 서버가 계산한 값
      stuData(o) { return o.call(this).filter((r) => r.sid || r.draft).map((r) => (r.sid && r.st0 ? Object.assign({}, r, { status: r.st0 }) : r)); },
      edBuild(o, r) { const ed = o.call(this, r); if (!r || !r.sid) return ed; delete ed.orig; ed.br = (r.f || {})['관'] || ''; ed.orig = JSON.stringify(ed); return ed; },
      // 고친 칸만 edit으로(값은 글자 또는 null, 참/거짓은 'true' · 'false')
      edCommit(o) {
        const e = this.state.ed; if (!e) return o.call(this);
        const r = this.stuData().find((x) => this.rowKey(x) === e.key); if (!r || !r.sid) return o.call(this);
        if (!this.edDirty()) { this.setState({ ed: null, nwu: null }); this.flash('바뀐 것이 없습니다'); return; }
        const O0 = JSON.parse(e.orig || '{}'), C = r.srv || {}, J = [], put = (col, val) => J.push({ c: C[col], col, val }), nm = String(e.name || '').trim();
        if (nm && nm !== O0.name) put('이름', nm);
        if (e.br !== O0.br) { const id = this.srvBrId(e.br); if (id) put('관', id); }
        if (e.bd !== O0.bd) put('생년월일', this.srvYmd(e.bd));
        if (e.iq !== O0.iq) put('문의일', this.srvYmd(e.iq));
        if (e.sp !== O0.sp) put('학생번호', String(e.sp || '').trim() || null);
        if (e.noEnr && !!e.hold !== !!O0.hold) put('보류', e.hold ? 'true' : 'false');
        this.setState({ ed: null, nwu: null });
        if (!J.length) { this.notice('이 칸은 아직 서버에 저장하지 않습니다'); return; }
        this.srvEdits(J, (nm || r.name) + ' 정보를 저장했습니다');
      },
      // [저장]: 원래 확인(이름 · 번호 · 날짜 꼴)을 그대로 거친 뒤, 브라우저 줄 대신 create로 보냄. 거절되면 적은 것을 다시 열어 둠
      nwCommit(o) {
        const nid = this.state.nwId; if (!nid) return o.call(this);
        o.call(this);
        const LX = this.state.lx || {}, b = (LX.add || []).find((x) => x.nid === nid && !x.draft); if (!b) return;
        const hold = !!(LX.hold || {})[nid], L2 = JSON.parse(JSON.stringify(LX));
        L2.add = L2.add.filter((x) => x.nid !== nid); if (L2.hold) delete L2.hold[nid]; if (L2.sibP) L2.sibP = L2.sibP.filter((p) => !p.split('|').includes(nid));
        this.setState({ lx: L2, flashNid: null, none: true, aside: false });
        const reopen = (msg) => { const L3 = JSON.parse(JSON.stringify(this.state.lx || {})); L3.add = (L3.add || []).filter((x) => !x.draft); L3.add.push(Object.assign({}, b, { draft: true, hold }));
          this.setState({ lx: L3, nwId: nid }); const i = this.stuData().findIndex((x) => x.nid === nid); this.setState({ row: i, none: i < 0, aside: i >= 0, dtab: 0 }); this.notice(msg); };
        const br = this.srvBrs().find((x) => x.name === b.br) || this.srvBrDef();
        if (!br) { reopen('볼 수 있는 관이 없어 추가하지 못했습니다'); return; }
        const V = { name: b.name, branch_id: br.id }, bd = this.srvYmd(b.bd), iq = this.srvYmd(b.iq), sp = String(b.sp || '').trim();
        if (bd) V.birth = bd; if (iq) V.inquired_on = iq; if (sp) V.phone = sp; if (hold) V.on_hold = 'true';
        this.notice('저장하는 중…');
        this.srvCall({ op: 'create', items: [{ t: 'students', values: V }] }).then((r) => {
          if (!r.ok) { reopen(this.srvSay(r.why)); return; }
          const id = ((r.made || [])[0] || {}).id;
          this.srvLoad().then(() => { const i = this.stuData().findIndex((x) => x.sid === id); if (i >= 0) this.setState({ row: i, none: false, aside: true, dtab: 0 }); this.notice(b.name + this.josa(b.name, '을', '를') + ' 추가했습니다'); });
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
        const out = G.map((g) => Object.assign({}, g, { rows: g.rows.filter((rw) => !HIDE.includes(rw.id)) }));
        const g0 = out[0], t = g0 && g0.rows.find((rw) => rw.id === 'bd');
        if (t) { const act = ie === 'br';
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
