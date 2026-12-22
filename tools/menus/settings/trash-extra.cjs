// 설정 › 휴지통 덧붙임(대표 261213 직접 그린 곳 교체 3 — 설정 표를 공용 표로): 한 줄 = 모든 화면에서 삭제한 줄 하나(30일 보관).
//   서버 모드(입구 로그인) = 서버 trashList · restore · purge(영구 삭제는 원장만), 시제품 = 각 화면 저장(hada-v3-screen-<id>.s.lx.del)을 모아 읽음 · 영구 삭제 표시 hada-v3-trash-gone.
//   관리 칸 = 공용 칸 키 acts(복원 · 영구 삭제), 영구 삭제는 공용 확인 창(openConfirm, 빨강 확인) — 옛 '되돌릴 수 없음 · 삭제' 두 번 누르기 단추 대신.
/* 표 칸 = 그 줄을 지운 화면의 메뉴 이름(대표 261213 교차 검수 ③ — 레일 정의에서, menu-names.cjs) */
const trNames = require('./menu-names.cjs');
module.exports = () => `  // ── 설정 › 휴지통 덧붙임(tools/menus/settings/trash-extra.cjs) ──
  trSrv() { return this.meSrv(); }   // 서버 길 판정 = me-extra meSrv 한 곳
  trCall(op) { return this.srvCall(op); }
  srvLoading() { return this.state.srvTr === undefined; }   // 서버 길 '불러오는 중…' 판정 = 휴지통 줄(srvTr)을 아직 못 읽었을 때만 — 0줄이면 빈 자리 글로
  trSay(w) { return w === 'net' ? '연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요.' : (w || '처리하지 못했습니다.'); }
  trLoad() { this._trQ = 1; return this.trCall({ op: 'trashList' }).then((r) => { this._trQ = 0; this._trAt = Date.now(); this.setState({ srvTr: r.ok ? r.rows || [] : [], srvTrE: r.ok ? '' : this.trSay(r.why) }); }); }
  trGone() { try { return JSON.parse(localStorage.getItem('hada-v3-trash-gone') || '{}') || {}; } catch (e) { return {}; } }
  trNM() { return ${JSON.stringify(trNames())}; }
  /* 줄 = 그때그때 모아 읽음(다른 화면에서 지운 줄도 보이게 — 서버는 열 때마다 · 4초에 한 번까지) */
  srcData0() {
    const out = [], mk = (k0, what, tb, at, left, x) => out.push({ k0, name: what, status: '휴지통', school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0, x: Object.assign({ trLeft: left }, x), f: { '표': tb, '삭제일': at, '남은 날': left + '일' } });
    if (this.trSrv()) {
      const st = this.state || {}; if (!this._trQ && (st.srvTr === undefined || Date.now() - (this._trAt || 0) > 4000)) { this._trQ = 1; setTimeout(() => this.trLoad(), 0); }   /* 읽기를 잡아 둔 동안 다시 잡지 않음(한 번 그릴 때 여러 번 불려 같은 요청이 겹쳐 나가던 것) */
      const SL = st.srvTr || [], under = {}; SL.forEach((r) => { if (r.batch && r.top === false) under[r.batch] = (under[r.batch] || 0) + 1; });   /* 묶음 = 맨 위 줄 하나 + '아래 n줄'(3-06) */
      SL.filter((r) => !(r.batch && r.top === false)).forEach((r) => mk('sv|' + r.t + '|' + r.id, r.title + (r.batch && under[r.batch] ? ' · 아래 ' + under[r.batch] + '줄' : ''), r.label, String(r.at || '').slice(0, 10).split('-').join('.'), r.left, { trK: 'sv', trT: r.t, trId: r.id, trLabel: r.label, trB: r.batch || '' }));
      return out; }
    if (typeof localStorage === 'undefined') return out;
    const LS = localStorage, gone = this.trGone(), NM = this.trNM(), day0 = (x) => { const m = /^(\\d{4})-(\\d{2})-(\\d{2})/.exec(String(x || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
    for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (!/^hada-v3-screen-/.test(k)) continue; const id = k.slice(15); let o = null; try { o = JSON.parse(LS.getItem(k) || 'null'); } catch (e) {} const del = (o && o.s && o.s.lx && o.s.lx.del) || {};
      Object.keys(del).forEach((nm) => { if (!del[nm] || gone[id + '|' + nm]) return; const d0 = day0(del[nm]), left = d0 ? Math.max(0, 30 - Math.floor((Date.now() - d0.getTime()) / 864e5)) : 30, add = (o.s.lx.add || []).find((a) => 'nid:' + a.nid === nm), ed = add ? ((o.s.lx.ed || {})[add.nid] || {}) : {};   /* 지금 이름 = 고친 이름(lx.ed) 먼저 */
        mk('ls|' + id + '|' + nm, add ? (ed.name || add.name || '이름 없음') : String(nm).replace(/^dup:/, ''), NM[id] || '그 밖의 화면', d0 ? String(del[nm]).slice(0, 10).split('-').join('.') : '-', left, { trK: 'ls', trId: id, trNm: nm }); }); }
    return out; }
  plPerm() { const why = '휴지통 줄은 복원 · 영구 삭제만 합니다(30일 뒤 영구 삭제 · 묶음은 맨 위 줄을 복원하면 아래 줄도 같이 돌아옵니다)'; return { make: { v: '불가', why }, edit: { v: '불가', why }, trash: { v: '불가', why }, trashKind: 'none' }; }
  trBack(r) {
    if (r.trK === 'sv') { this.notice(r.name + ' · 복원했습니다(' + r.trLabel + ')'); this.setState({ srvTr: (this.state.srvTr || []).filter((x) => !(x.t === r.trT && x.id === r.trId) && !(r.trB && x.batch === r.trB)) }); this.trCall({ op: 'restore', items: [{ t: r.trT, id: r.trId }] }).then((x) => { if (!x.ok) this.notice(this.trSay(x.why)); this.trLoad(); }); return; }
    try { const k = 'hada-v3-screen-' + r.trId, o = JSON.parse(localStorage.getItem(k) || 'null'); if (o && o.s && o.s.lx && o.s.lx.del) { delete o.s.lx.del[r.trNm]; localStorage.setItem(k, JSON.stringify(o)); } } catch (e) {}
    this.setState({ trV: (this.state.trV || 0) + 1 }); this.notice(r.name + ' · 복원했습니다(' + r['_tb'] + ')'); }
  trKill(r) {
    this.openConfirm({ title: '영구 삭제', whoT: '삭제할 줄', who: [r.name], bodyT: '안내', body: '영구 삭제한 줄은 되살릴 수 없습니다.', okT: '영구 삭제', okTone: 'danger', okClose: true,
      ok: () => { if (r.trK === 'sv') { this.setState({ srvTr: (this.state.srvTr || []).filter((x) => !(x.t === r.trT && x.id === r.trId)) }); this.trCall({ op: 'purge', items: [{ t: r.trT, id: r.trId }] }).then((x) => { this.notice(x.ok ? r.name + ' 영구 삭제했습니다' : this.trSay(x.why)); this.trLoad(); }); return { ok: 1, fail: [] }; }   /* 서버 답을 받은 뒤 알림 */
        else { const g = this.trGone(); g[r.trId + '|' + r.trNm] = 1; try { localStorage.setItem('hada-v3-trash-gone', JSON.stringify(g)); } catch (e) {} this.setState({ trV: (this.state.trV || 0) + 1 }); this.notice(r.name + ' 영구 삭제했습니다'); }
        return { ok: 1, fail: [] }; } }, '영구 삭제'); }
  plPost(r) { const K = {}; this.PS().cols.forEach((c) => { K[c.name] = c.key; }); return Object.assign({}, r, { _tb: r[K['표']] }); }
  plColX(name) {
    if (name === '남은 날') return { chip: (r) => (r.trLeft <= 7 ? this.optClr('빨강') : false) };
    if (name === '관리') return { acts: (r) => [{ t: '복원', go: (x) => this.trBack(x), aria: r.name + ' 복원' }].concat(r.trK !== 'sv' || this.meCan('purge') ? [{ t: '영구 삭제', go: (x) => this.trKill(x), aria: r.name + ' 영구 삭제', tone: 'danger' }] : []) };
    return null; }`;
