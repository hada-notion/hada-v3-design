// 설정 › 권한 덧붙임(대표 261213 직접 그린 곳 교체 3·4 — 설정 표를 공용 표로, 직원 초대 창 = 공용 확인 창 fields).
//   탭 직원 연결: 줄 = 들어온 직원 + 초대 대기(서버 모드 = op staff · invites · invite · revoke · resend · slice 직원목록, 관리자 · 원장 = me-extra.cjs meBoss / 시제품 = 브라우저 저장 hada-v3-set-staff). 머리 '직원 초대' = 명세 addConfirm(확인 창: 메일 · 볼 수 있는 관 · 역할 · 연결할 직원 줄 → 서버 staff 인자). 관 · 역할 고르기 = me-extra.cjs meGrant(서버 myAccess.grant 판 69)에 있는 것만, 빈 객체면 초대 메뉴 숨김(make 불가). 초대 · 재발송 알림 = 서버 답 mailed · mail_why.
//   탭 역할 권한: 줄 = 메뉴 묶음 · 하위 메뉴, 강사 권한 칸 = 칸 종류 sel + set(안 보임 · 보기 · 수정, 표 부품 29b8cbc08 — 칸 입력창 · 붙여넣기 · 채우기 · 일괄 편집 모두 set), 묶음 줄에서 고르면 하위가 같이. 값 = tools/role.js 'hada-v3-perm'(사이드 메뉴가 읽음). 원장은 모두 수정(잠김).
module.exports = () => {
  const MENU = require('../../parts/p21-menu.json').menu.map(([g, it]) => [g, it.map(([n]) => n)]);
  return `  // ── 설정 › 권한 덧붙임(tools/menus/settings/perm-extra.cjs) ──
  pmMENU() { return ${JSON.stringify(MENU)}; }
  pmSV() { return this.meSrv(); }   // 서버 길 판정 = me-extra meSrv 한 곳
  pmSay(w) { const E = { '메일 꼴': '메일 주소를 확인해 주세요.', '이미 직원': '이미 들어와 있는 직원입니다.', '이미 초대 대기 중': '이미 초대해 둔 메일입니다.', '내 관이 아님': '고를 수 있는 관이 아닙니다.', '초대할 수 없는 역할': '이 역할을 초대할 권한이 없습니다.', '초대로 줄 수 없는 역할': '그 역할은 초대로 줄 수 없습니다.', '없는 역할': '없는 역할입니다.', '그 관의 직원 줄이 아님': '고른 관의 직원 줄이 아닙니다.', '없는 초대': '이미 취소됐거나 받은 초대입니다.', net: '연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요.' }; return E[w] || (w ? '처리하지 못했습니다(' + w + ').' : '처리하지 못했습니다.'); }
  pmCall(op) { return this.srvCall(op); }
  pmBoss() { return this.meBoss(); }   /* 직원 목록 읽기 기준 한 곳 = me-extra.cjs(서버 canAct: 관리자 · 원장) */
  pmGrant() { return this.meGrant(this.pmBrs().map((b) => b.id)); }   /* 초대 = 서버 myAccess.grant { 관 id: [역할…] } 한 원본 */
  pmInv() { return Object.keys(this.pmGrant()).length > 0; }
  pmT(c) { if (!c) return ''; return c.text != null ? String(c.text) : (c.v == null ? '' : String(c.v)); }
  pmLoad() { if (this._pmL) return; this._pmL = 1; const W = window;   /* 읽기는 창 하나에 한 번(W.__pmP) — 같은 창에 화면 층이 여럿이어도 겹쳐 부르지 않음. 다시 읽기 = pmReload */
    if (!W.__pmP) W.__pmP = Promise.all([this.pmCall({ op: 'invites' }), this.pmCall({ op: 'staff' }), this.pmCall({ op: 'slice', name: '직원목록' })]).then(([r, s, l]) => { const bad = [r, s].find((x) => !x || !x.ok);
      const used = new Set(((s && s.ok && s.rows) || []).map((p) => p.staff).filter(Boolean).concat(((r && r.ok && r.rows) || []).map((x) => x.staff).filter(Boolean)));
      const free = ((l && l.ok && l.rows) || []).filter((x) => x && x.row && !used.has(x.row)).map((x) => ({ id: x.row, name: this.pmT((x.cells || {})['이름']) || '이름 없음' }));
      return { srvInv: r && r.ok ? r.rows : [], srvStaff: s && s.ok ? s.rows : null, srvFree: free, srvInvE: bad ? this.pmSay(bad && bad.why) : '' }; });
    W.__pmP.then((o) => { this._pmL = 0; this.setState(o); }); }
  pmReload() { window.__pmP = null; this.setState({ srvInv: undefined }); }
  pmLS() { try { return JSON.parse(localStorage.getItem('hada-v3-set-staff') || 'null') || { staff: [], unlinked: [] }; } catch (e) { return { staff: [], unlinked: [] }; } }
  pmLSput(fn) { const d = this.pmLS(); fn(d); try { localStorage.setItem('hada-v3-set-staff', JSON.stringify(d)); } catch (e) {} this.setState({ pmV: (this.state.pmV || 0) + 1 }); }
  pmBrs() { const S = this.pmSV(); return S ? (S.me.branches || []).map((b) => ({ id: b.id, name: b.name })) : [{ id: '본관', name: '본관' }, { id: '2관', name: '2관' }]; }
  pmPerm() { let o = {}; try { o = JSON.parse(localStorage.getItem('hada-v3-perm') || '{}') || {}; } catch (e) { o = {}; } return o; }
  pmPut(o) { try { if (window.hadaRole) window.hadaRole.setPerm(o); else localStorage.setItem('hada-v3-perm', JSON.stringify(o)); } catch (e) {} }
  /* 되돌리기 = 공용 꾸러미(undoPut · undoTake, 열쇠 __pm): 바꾸기 전 강사 권한 표를 알림 꾸러미에 싣고, 되돌리면(알림 단추 · Ctrl+Z) 읽을 때 꺼내 저장에 되돌림(261213 교차 검수 ②) */
  pmUndoIn() { const L = this.undoTake('__pm'); if (L) this.pmPut(L); }
  pmLv() { this.pmUndoIn(); const P0 = (g, n) => (g === '설정' && n === '매뉴얼' ? 1 : g === '재무' || g === '설정' ? 0 : g === '직원' ? 1 : 2); let o = {}; try { o = JSON.parse(localStorage.getItem('hada-v3-perm') || '{}') || {}; } catch (e) { o = {}; } return (g, n) => { const v = o[g + '|' + n]; return v != null ? Number(v) : P0(g, n); }; }
  pmSet(keys, to) { const o0 = this.pmPerm(), o = Object.assign({}, o0); keys.forEach((k) => { o[k] = to; }); this.pmPut(o); this._pmU = this.undoPut(JSON.parse(JSON.stringify(this.state.lx || {})), '__pm', o0); this.setState({ pmV: (this.state.pmV || 0) + 1 }); }
  srcData0() {
    const out = [], mk = (k0, name, status, f, x) => out.push({ k0, name, status, school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0, x: x || {}, f });
    const S = this.pmSV(), brs = this.pmBrs(), bn = (ids) => (ids || []).map((id) => (brs.find((b) => b.id === id) || {}).name || id || '다른 관').join(', ');
    if (S) { const st = this.state || {}, boss = this.pmBoss(); if (boss && st.srvInv === undefined) setTimeout(() => this.pmLoad(), 0);
      const people = boss && Array.isArray(st.srvStaff) ? st.srvStaff : [{ id: 'me', name: S.me.name || '나', email: S.me.email, role: S.me.role, branches: brs.map((b) => b.id) }];
      people.forEach((p) => mk('u|' + p.id, p.name || '—', '직원 연결', { '메일': p.email || '', '역할': p.role, '볼 수 있는 관': p.role === '원장' ? '모든 관' : bn(p.branches), '상태': '사용 중' }));
      (boss ? st.srvInv || [] : []).forEach((x) => mk('i|' + x.id, '—', '직원 연결', { '메일': x.email, '역할': x.role, '볼 수 있는 관': bn(x.branches), '상태': '초대 대기' }, { pmInv: x.id }));
    } else this.pmLS().staff.forEach((s, i) => mk('s|' + s.mail, s.name, '직원 연결', { '메일': s.mail, '역할': s.role, '볼 수 있는 관': s.br, '상태': s.st }, { pmI: i }));
    const lv = this.pmLv(), LV = ['안 보임', '보기', '수정'];
    this.pmMENU().forEach(([g, items]) => { const vals = items.map((n) => lv(g, n)), same = vals.every((x) => x === vals[0]);
      mk('g|' + g, g + ' 전체', '역할 권한', { '묶음': g, '원장 권한': '수정', '강사 권한': same ? LV[vals[0]] : '섞여 있음' }, { pmG: g, pmKeys: items.map((n) => g + '|' + n), pmLv: same ? vals[0] : -1 });
      items.forEach((n) => mk('m|' + g + '|' + n, n, '역할 권한', { '묶음': g, '원장 권한': '수정', '강사 권한': LV[lv(g, n)] }, { pmKeys: [g + '|' + n], pmLv: lv(g, n) }));
      if (g === '직원') mk('p|teacher_stats_view', '강사 성과 보기', '역할 권한', { '묶음': '직원', '원장 권한': '모두', '강사 권한': this.pmPv() }, { pmP: 'teacher_stats_view', pmKeys: ['teacher_stats_view|강사'], pmLv: 0 });   /* 세 값 칸(모두 · 자기 것만 · 없음, 강사 성과 보기 — 서버 키 teacher_stats_view · teacher_stats_own), 원장 = 모두 · 그 밖 기본 없음 */ });
    return out; }
  /* 권한 현황 탭(대표 261214 탭 설계 총괄 2장 ⑨ · 원칙 E): 연결된 직원 · 로그인 없음(초대 대기) · 원장 숫자 + 연결 안 된 직원(초대 대기) 목록. 숫자 줄은 직원 연결 · 역할 권한 탭 위에 없음 */
  plDashD() { const K = (n) => (this.PS().cols.find((c) => c.name === n) || {}).key, rows = () => this.plData().filter((r) => r.status === '직원 연결');
    const src = { pm: { t: '직원', unit: '명', rows, tbl: true, cols: [{ n: '이름', k: 'text', get: (r) => r.name }, { n: '역할', k: 'opt', get: (r) => r[K('역할')] }, { n: '상태', k: 'opt', get: (r) => r[K('상태')] }, { n: '메일', k: 'text', get: (r) => r[K('메일')] }], line: 'row' } };
    const cnt = (where) => ({ src: 'pm', where, agg: 'count' });
    return { t: '현황', periods: [], grid: { cols: 4, gap: 16, cardH: 280, max: 8 }, months: 6, groups: [], unit: '명', src, fmt: {}, tok: {},   /* 첫 탭이 아님(first 없음): 현황이 첫 탭이면 직원 초대(+)가 표 도구줄에서 빠져 regress 줄 넣기 시험이 못 함 — 설계는 현황 첫 탭, 초대 단추를 타이틀로 올리면 맞출 수 있음(다음 판 후보) */
      kpi: [
        { t: '연결된 직원', u: '명', ink: '⟦값:파랑-7.2|글자⟧', now: cnt({ 상태: '사용 중' }), sub: '로그인할 수 있음', subZero: '연결된 직원 없음' },
        { t: '로그인 없음', u: '명', ink: '⟦값:주황-7⟧', now: cnt({ 상태: '초대 대기' }), sub: '초대만 보낸 직원', subZero: '초대 대기 없음' },
        { t: '원장', u: '명', now: cnt({ 역할: '원장' }), sub: '모든 메뉴를 고침', subZero: '원장 없음' }],
      cards: [
        { id: 'c-pm1', type: 'list', grp: 0, span: 4, t: '로그인 없는 직원', sub: '{n}명', none: '초대 대기 중인 직원이 없습니다', src: 'pm', where: { 상태: '초대 대기' }, line: { t: '{이름}', s: '{메일} · {역할}', b: '초대 대기', dotN: '기본' }, cols: [{ h: '메일', col: '메일' }, { h: '역할', col: '역할' }] }] }; }
  pmPv() { const P = this.pmPerm(), v = P['teacher_stats_view|강사'] !== undefined ? P['teacher_stats_view|강사'] : P['teacher_stats.view|강사'];   /* 옛 키도 읽음 */ return ['모두', '자기 것만', '없음'].includes(v) ? v : '없음'; }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(), self = this;
    Object.defineProperty(s, 'perm', { configurable: true, enumerable: true, get() { const tab0 = (self.tabK ? self.tabK(self.state.stab || 0) : 0) <= 0,   /* 0 = 직원 연결 · -1 = 현황 탭(첫 탭) — 직원 초대는 현황에서도 열림 */ why = tab0 ? '관리자 · 원장만 직원을 초대합니다' : '역할 권한 줄은 메뉴에서 정해집니다 — 강사 권한 칸에서 고릅니다';
      return { make: tab0 && self.pmInv() ? { v: '가능' } : { v: '불가', why }, edit: tab0 ? { v: '불가', why: '직원 줄은 초대 · 취소로만 바꿉니다' } : { v: '가능' }, trash: { v: '불가', why: '여기서는 삭제하지 않습니다 — 초대는 [초대 취소]' }, trashKind: 'none' }; } });
    return (this._spX = this.dashOn(s, this.plDashD(), { t: '현황', rows: () => this.plData() })); }
  plAddConfirm() { return { t: '직원 초대', decl: (v) => this.pmInvDecl(v) }; }
  plAdd() { if (!this.pmInv()) { this.notice('관리자 · 원장만 직원을 초대합니다'); return; } this.openConfirm((v) => this.pmInvDecl(v), '직원 초대'); }   /* 표 아래 + 추가도 같은 초대 창 */
  pmMailSay(m, r) { return r && r.mailed ? m + '로 초대 메일을 보냈습니다' : m + ' 초대함 · ' + ((r && r.mail_why) || '메일은 가지 않았습니다 — 이 구글 계정으로 로그인하라고 알려 주세요'); }   /* 서버 답(mailed · mail_why) 그대로 */
  pmInvDecl(v) { const S = this.pmSV(), brs = this.pmBrs(), m = String(v.mail || '').trim().toLowerCase(), ls = S ? null : this.pmLS(), G = this.pmGrant(), gb = Object.keys(G).map((id) => ({ id, name: (brs.find((b) => b.id === id) || {}).name || id })), b0 = gb.find((b) => b.name === v.br) || gb[0] || null, RL = b0 ? G[b0.id] : [], r0 = RL.includes(v.role) ? v.role : RL[0] || '';
    const free = S ? (this.state.srvFree || []) : ls.unlinked.map((n) => ({ id: n, name: n }));
    const bad = !/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(m) ? '메일 주소를 확인해 주세요.' : ls && ls.staff.some((x) => x.mail === m) ? '이미 등록된 메일입니다.' : !gb.length ? '초대할 수 있는 관이 없습니다.' : !RL.length ? '이 관에 초대할 수 있는 역할이 없습니다.' : '';
    const F = [{ id: 'mail', label: '메일', kind: 'text', ph: 'teacher@example.com', v: '' }, { id: 'br', label: '볼 수 있는 관', kind: 'sel', v: b0 ? b0.name : '', opts: gb.map((b) => b.name) }, { id: 'role', label: '역할', kind: 'sel', v: r0, opts: RL },
      { id: 'lk', label: '연결할 직원 줄', kind: 'sel', v: '새 직원 줄', opts: free.map((x) => x.name + ' (로그인 없음)').concat(['새 직원 줄']) }];
    return { title: '직원 초대', bodyT: '안내', body: '미리 만들어 둔 직원 줄을 고르면 이 메일로 처음 들어올 때 그 줄과 이어집니다', okT: '초대 발송', okOff: bad, okClose: true, fields: F,
      ok: (vals) => { const b = gb.find((x) => x.name === vals.br) || b0, role = RL.includes(vals.role) ? vals.role : r0, lk = vals.lk || '새 직원 줄', st = free.find((x) => x.name + ' (로그인 없음)' === lk);
        if (S) { this.pmCall(Object.assign({ op: 'invite', email: m, role, branches: b ? [b.id] : [] }, st ? { staff: st.id } : {})).then((r) => { if (!r || !r.ok) { this.notice(this.pmSay(r && r.why)); return; } this.pmReload(); this.notice(this.pmMailSay(m, r)); }); return { ok: 1, fail: [] }; }
        const nm = st ? st.name : m.split('@')[0];
        this.pmLSput((d) => { d.staff.push({ name: nm, mail: m, role, br: vals.br || '본관', st: '초대 대기' }); d.unlinked = d.unlinked.filter((x) => x !== nm); });
        this.notice(m + '로 초대 메일을 발송했습니다'); return { ok: 1, fail: [] }; } }; }
  pmResend(r) { if (!r.pmInv) { this.notice(r._mail + '로 다시 발송했습니다'); return; }
    this.pmCall({ op: 'resend', id: r.pmInv }).then((x) => { this.notice(!x || !x.ok ? this.pmSay(x && x.why) : this.pmMailSay(x.email || r._mail, x)); }); }
  pmCancel(r) { if (r.pmInv) { this.pmCall({ op: 'revoke', id: r.pmInv }).then((x) => { if (!x || !x.ok) { this.notice(this.pmSay(x && x.why)); return; } this.pmReload(); this.notice(r['_mail'] + ' 초대를 취소했습니다'); }); return; }
    this.pmLSput((d) => { d.staff = d.staff.filter((x) => x.mail !== r['_mail']); d.unlinked.push(r.name); }); this.notice(r.name + ' 초대를 취소했습니다'); }
  plPost(r) { const K = {}; this.PS().cols.forEach((c) => { K[c.name] = c.key; }); return Object.assign({}, r, { _mail: r[K['메일']], _st: r[K['상태']], _role: r[K['역할']] }); }
  plColX(name) {
    if (name === '역할' || name === '원장 권한') return { chip: (r) => ((name === '원장 권한' || r._role === '원장') ? this.optClr('파랑') : this.optClr('기본')) };
    if (name === '상태') return { chip: (r) => (r._st === '초대 대기' ? this.optClr('주황') : this.optClr('초록')) };
    if (name === '관리') return { acts: (r) => (r._st !== '초대 대기' ? [] : [{ t: '재발송', go: (x) => this.pmResend(x), aria: r.name + ' 초대 재발송' }, { t: '초대 취소', go: (x) => this.pmCancel(x), aria: r.name + ' 초대 취소', tone: 'danger' }]) };
    if (name === '강사 권한') return { type: 'sel', opts: (r) => (r && r.pmP ? ['모두', '자기 것만', '없음'] : ['안 보임', '보기', '수정']), get: (r) => (r.pmP ? this.pmPv() : r.pmLv < 0 ? '섞여 있음' : ['안 보임', '보기', '수정'][r.pmLv]), set: (r, v) => { if (r.pmP) { if (!['모두', '자기 것만', '없음'].includes(v)) return; this.pmSet(r.pmKeys, v); this.notice(r.name + ' 강사 권한 → ' + v, (this._pmU || {}).undo); return; } const i = ['안 보임', '보기', '수정'].indexOf(v); if (i < 0 || !r.pmKeys) return; this.pmSet(r.pmKeys, i); this.notice(r.name + ' 강사 권한 → ' + v + (r.pmKeys.length > 1 ? ' (하위 ' + r.pmKeys.length + '개 같이)' : ''), (this._pmU || {}).undo); } };   /* 칸 종류 sel + set(표 부품 f55f46b34) — 묶음 줄은 하위 전체 */
    return null; }`;
};
