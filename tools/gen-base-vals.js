  // ── 설정 > 기준 정보 덮어쓰기 (tools/gen-base.cjs) — 아래 메서드가 학생 표의 같은 이름 메서드를 대신한다 ──
  // 탭마다 표 하나. 첫 칸 = 이름(제목 열), at = 나머지 열. 예시 값만.
  BT() {
    return [
      { label: '학교', at: ['구분', '주소'], rows: [['서현중학교', '중학교', '예시시 하다구 1'], ['한빛고등학교', '고등학교', '예시시 하다구 2'], ['새솔초등학교', '초등학교', '예시시 하다구 3'], ['하다유치원', '유치원', '예시시 하다구 4'], ['하다중학교', '중학교', '예시시 하다구 5']] },
      { label: '학년', at: ['학교 구분', '순서'], rows: [['초6', '초등학교', '6'], ['중1', '중학교', '7'], ['중2', '중학교', '8'], ['중3', '중학교', '9'], ['고1', '고등학교', '10']] },
      { label: '과목', at: ['색', '순서'], rows: [['수학', '파랑', '1'], ['영어', '초록', '2'], ['국어', '주황', '3'], ['과학', '보라', '4']] },
      { label: '과목 영역', at: ['과목', '순서'], rows: [['연산', '수학', '1'], ['도형', '수학', '2'], ['문법', '영어', '1'], ['독해', '영어', '2']] },
      { label: '휴가 종류', at: ['연차 차감', '기본 단위', '유급', '순서'], rows: [['연차', '차감', '일', '유급', '1'], ['반차', '차감', '반차', '유급', '2'], ['병가', '안 함', '일', '무급', '3'], ['경조사', '안 함', '일', '유급', '4']] },
      { label: '연차 기준', at: ['값', '누가 바꾸나'], rows: [['기준일', '입사일', '전체 관리자'], ['법정 연차', '켜짐 · 5명 이상', '전체 관리자'], ['통상 근로자 주 시간', '40시간', '전체 관리자']] }
    ];
  }
  TS() { return this.BT().map((t) => t.label); }
  TL() { return this.BT().map((t, i) => [t.label, i]); }
  AT() { const B = this.BT(); return (B[this.state.stab || 0] || B[0]).at; }
  // 열 기본 설정: 학생 표는 열 13개로 박혀 있음 → 이 탭 열 수만큼
  cfg0(tb) { const B = this.BT(), n = (B[tb] || B[0]).at.length; return { fl: { m: 0, rules: [] }, so: [], ordE: [-1].concat(Array.from({ length: n }, (x, i) => i)), onE: Array.from({ length: n }, () => true), colW: {}, vw: { mode: 0, rh: 1, wr: 0, cs: 1, ct: 0, cb: Math.min(1, n - 1) }, gr: [], ord: [] }; }
  svOf() { const T = this.state.cfgT || {}; return Object.assign(this.cfg0(this.state.stab || 0), (T[this.keyOf()] || {}).sv || {}); }
  cfgOf(j) { const S = this.state, T = S.cfgT || {}, tb = j === undefined ? (S.stab || 0) : j; const key = (S.rs ?? 1) + '-' + (S.ss ?? 0) + '-' + tb; return Object.assign(this.cfg0(tb), T[key] || {}); }
  gradeC() { return {}; }
  stC() { return {}; }
  stuEx() { return []; }
  stuData0() {
    const E = { school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0 };
    return this.BT().flatMap((t) => t.rows.map((r) => Object.assign({}, E, { name: r[0], status: t.label, f: Object.fromEntries(t.at.map((a, j) => [a, r[j + 1]])) })));
  }
  stuData() {
    const X = this.state.lx || {}, del = X.del || {}, D = this.stuData0();
    (X.dup || []).forEach((d) => { const i = D.findIndex((r) => r.name === d.src); if (i >= 0) D.splice(i + 1, 0, Object.assign({}, D[i], { name: d.name, f: Object.assign({}, D[i].f) })); });
    (X.bx || []).forEach((a) => D.push(Object.assign({ school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0, f: {} }, a)));
    return D.filter((r) => !del[r.name]);
  }
  attrText(r, a) { if (!r) return ''; if (a === '이름') return r.name; const x = (r.f || {})[a]; return x == null ? '' : String(x); }
  isNum(a) { return a === '순서'; }
  fType(a) { if (this.isNum(a)) return 'num'; return ['구분', '학교 구분', '색', '과목', '연차 차감', '기본 단위', '유급', '누가 바꾸나'].includes(a) ? 'sel' : 'text'; }
  nwPh() { return '새 항목'; }
  amOpen(on) { if (on) this.addNew(); else this.setState({ am: false }); }
  addNew() {
    const S = this.state, tab = this.BT()[S.stab || 0], LX = JSON.parse(JSON.stringify(S.lx || {})), D = this.stuData();
    LX.bx = LX.bx || []; let k = 1, nm = '새 ' + tab.label; while (D.some((r) => r.name === nm)) { k++; nm = '새 ' + tab.label + ' ' + k; }
    LX.bx.push({ name: nm, status: tab.label, f: {} });
    this.setState({ lx: LX, am: false }); this.notice("'" + nm + "' 줄을 만들었습니다", S.lx || {});
  }
  menuItems(r) { const go = (act) => (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.libAct(act, [r.name]); };
    return [{ label: '복제', sub: '', d: 'M9 9h11v11H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1', pick: go('dup') },
      { label: '삭제', sub: '휴지통으로', sep: true, d: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6', pick: go('del') }].map((m) => Object.assign({ sep: false, ink: '#1F1E1B' }, m)); }
  renderVals() {
    const v = this.renderValsS();
    v.asideDisp = 'none'; v.addTipOn = false;
    if (Array.isArray(v.barActs)) v.barActs = v.barActs.filter((a) => a.label !== '메시지 보내기');
    return v;
  }
