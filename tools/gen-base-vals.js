  // ── 설정 > 기준 정보 덮어쓰기 (tools/gen-base.cjs) — 아래 메서드가 학생 표의 같은 이름 메서드를 대신한다 ──
  // 탭마다 표 하나. 첫 칸 = 이름(제목 열), at = 나머지 열. 예시 값만.
  // 표 정의(SPB)는 tools/gen-base.cjs가 화면마다 넣는다: { crumb, tabs: [{ label, at, note?, rows }], sel, num }
  BT() { return this.SPB().tabs; }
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
  // 줄 보조창(tools/aside-vals.js): 칸 = 그 줄이 속한 탭의 열, 고르기 값 = 같은 탭 줄들의 값
  axAT(r) { const B = this.BT(), t = (r && B.find((x) => x.label === r.status)) || B[this.state.stab || 0] || B[0]; return t.at; }
  axSame(x, r) { return x.status === r.status; }
  // 열 내용 너비: 이 탭 모든 줄(필터와 상관없이) 중 가장 긴 글 + 머리 이름
  fitW(id) {
    const AT = this.AT(), tab = this.TS()[this.state.stab || 0], K = (t, fs) => Array.from(String(t || '')).reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? fs : fs * 0.58), 0);
    let w = K(id === -1 ? '이름' : AT[id], 13) + 8;
    this.stuData().filter((r) => r.status === tab).forEach((r) => { const c = id === -1 ? K(r.name, 14) * 1.05 : K(this.attrText(r, AT[id]), 14); if (c > w) w = c; });
    return Math.max(80, Math.min(520, Math.ceil(w + 36)));
  }
  attrText(r, a) { if (!r) return ''; if (a === '이름') return r.name; const x = (r.f || {})[a]; return x == null ? '' : String(x); }
  isNum(a) { return (this.SPB().num || []).includes(a); }
  fType(a) { if (this.isNum(a)) return 'num'; return (this.SPB().sel || []).includes(a) ? 'sel' : 'text'; }
  nwPh() { return '새 항목'; }
  amOpen(on) { if (on) this.addNew(); else this.setState({ am: false }); }
  addNew() {
    const S = this.state, tab = this.BT()[S.stab || 0], LX = JSON.parse(JSON.stringify(S.lx || {})), D = this.stuData();
    LX.bx = LX.bx || []; let k = 1, nm = '새 ' + tab.label; while (D.some((r) => r.name === nm)) { k++; nm = '새 ' + tab.label + ' ' + k; }
    LX.bx.push({ name: nm, status: tab.label, f: {} });
    this.setState({ lx: LX, am: false }); { const D2 = this.stuData(); this.setState({ row: D2.findIndex((r) => r.name === nm), aside: true, none: false }); } this.notice("'" + nm + "' 줄을 만들었습니다", S.lx || {});
  }
  // 줄 끝 단추 = 휴지통(대표 261208 "지우기 단추는 안 보이게, 마우스 올렸을 때만 끝단에 휴지통") — 누르면 바로 휴지통으로, 알림에서 되돌리기
  rowExtra(r) { const S = this.state, o = S.dgO === r.name;
    return { mShow: true, mOn: false, mOnS: '0', mTog: (e) => { if (e && e.stopPropagation) e.stopPropagation(); if (S.row != null && (this.stuData()[S.row] || {}).name === r.name) this.setState({ aside: false, none: true }); this.libAct('del', [r.name]); }, mItems: [], dn: this.rowDrag(r.name), dg: S.dg === r.name ? '1' : '', dposT: o ? (S.dgA ? 'b' : 't') : '', dposC: o ? (S.dgA ? 'r' : 'l') : '' }; }
  menuItems(r) { const go = (act) => (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.libAct(act, [r.name]); };
    return [{ label: '복제', sub: '', d: 'M9 9h11v11H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1', pick: go('dup') },
      { label: '삭제', sub: '휴지통으로', sep: true, d: 'M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6', pick: go('del') }].map((m) => Object.assign({ sep: false, ink: '#1F1E1B' }, m)); }
  renderVals() {
    const v = this.renderValsS();
    v.asideDisp = 'none'; v.addTipOn = false;
    if (Array.isArray(v.barActs)) v.barActs = v.barActs.filter((a) => a.label !== '메시지 보내기');
    return v;
  }
