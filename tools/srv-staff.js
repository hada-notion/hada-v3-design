  // ── 직원 화면 서버 모드(tools/srv-staff.js, db-specs staff x) — 보기 '직원목록'(이름 · 관 · 번호) ──
  // 서버 모드: 표 끝에 '번호' 열, 보조창은 번호 · 관만 고침, 상태 = 서버 계산 칸 재직상태(재직 · 입사 예정 · 휴직 · 퇴사, 서버 판 39 — 없으면 재직, 대표 261209 "추천대로" 직원 탭 되살림). 직원 추가는 원장만(강사는 추가 단추를 숨김).
  srvSlice() { return '직원목록'; }
  srvBoss() { return this.srvMe().role === '원장'; }
  srvCssX() { return this.srvBoss() ? '' : '.addw,.lbadd{display:none!important}'; }
  static {
    this.srvWrap(Object.assign(this.srvCommon(), {
      // 판 61: 근무 시각(읽기) — 보기 '직원근무시각'(직원id · 요일 0~6 · 시작 · 끝 · 관)을 직원 줄마다 x.hrs로 붙임. 서버에 아직 없으면(옛 판) 조용히 건너뜀
      srvLoad(o) {
        return o.call(this).then((r) => { if (!r || !r.ok) return r;
          return this.srvCall({ op: 'slice', name: '직원근무시각' }).then((h) => { if (!h || !h.ok) return r;
            const M = {}; (h.rows || []).forEach((x) => { const C = x.cells || {}, id = this.srvT(C['직원id']); if (id) (M[id] = M[id] || []).push({ d: Number(this.srvT(C['요일'])), s: this.srvT(C['시작']), e: this.srvT(C['끝']), br: this.srvT(C['관']) }); });
            this.setState({ srvRows: (this.state.srvRows || []).map((x) => Object.assign({}, x, { hrs: (M[x.row] || []).sort((a, b) => a.d - b.d) })) });
            return r; }, () => r); });
      },
      stuData0() { return this.srvRows0().map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]);
        return { k0: 'srv:' + x.row, sid: x.row, srv: C, name: T('이름'), status: T('재직상태') || '재직', school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0, f: { '관': T('관'), '번호': T('번호') } }; }); },
      stuData(o) { return o.call(this).filter((r) => r.sid); },
      AT(o) { return o.call(this).concat(['번호']); },
      axAT() { return ['번호', '관']; },
      AX(o) { const X = o.call(this); return Object.assign({}, X, { opts: Object.assign({}, X.opts || {}, { '관': this.srvBrs().map((b) => b.name) }), newOk: Object.assign({}, X.newOk || {}, { '관': false }) }); },
      edCommit(o) {
        const e = this.state.ed; if (!e) return o.call(this);
        const r = this.stuData().find((x) => this.rowKey(x) === e.key); if (!r || !r.sid) return o.call(this);
        if (!this.edDirty()) { this.setState({ ed: null, nwu: null }); return; }
        const O0 = JSON.parse(e.orig || '{}'), C = r.srv || {}, J = [], nm = String(e.name || '').trim();
        if (nm && nm !== O0.name) J.push({ c: C['이름'], col: '이름', val: nm });
        // 관 옮기기는 서버가 칸 고치기로 하지 않음(관 관리자 동작으로 따로) — 알리고 다른 칸만 저장
        let brMv = false;
        this.axAT(r).forEach((a, i) => { const k = 'c' + i; if (e[k] === O0[k]) return; const v = String(e[k] || '').trim();
          if (a === '관') brMv = true; else J.push({ c: C[a], col: a, val: v || null }); });
        this.setState({ ed: null, nwu: null });
        const say = brMv ? '관 이동는 아직 여기서 하지 않습니다' : '';
        if (J.length) this.srvEdits(J, (nm || r.name) + ' · 저장했습니다' + (say ? ' · ' + say : '')); else if (say) this.notice(say);
      },
      // + 직원 추가: 원장만. '새 직원' 줄을 서버에 만들고 그 줄을 엶(이름 · 번호는 보조창에서 고침)
      addNew() {
        this.setState({ am: false });
        if (!this.srvBoss()) { this.notice('직원 추가는 원장만 할 수 있습니다'); return; }
        const br = this.srvBrDef(); if (!br) { this.notice('볼 수 있는 관이 없어 추가하지 못했습니다'); return; }
        const D = this.stuData(); let k = 1, nm = '새 직원'; while (D.some((r) => r.name === nm)) { k++; nm = '새 직원 ' + k; }
        this.notice('저장하는 중…');
        this.srvCall({ op: 'create', items: [{ t: 'staff', values: { name: nm, branch_id: br.id } }] }).then((r) => {
          if (!r.ok) { this.notice(this.srvSay(r.why)); return; }
          const id = ((r.made || [])[0] || {}).id;
          this.srvLoad().then(() => { const i = this.stuData().findIndex((x) => x.sid === id); if (i >= 0) this.setState({ stab: 0, row: i, none: false, aside: true, dtab: 0 }); this.notice("'" + nm + "' 줄을 생성했습니다 · 이름 · 번호를 눌러 수정하세요"); });
        });
      },
      renderVals(o) { const v = this.srvEmpty(o.call(this)); if (!this.srvBoss() && String(v.emTitle || '').indexOf('아직') === 0) Object.assign(v, { emSub: '직원 추가는 원장이 합니다.', emBtn: '' }); return v; },
    }));
  }
