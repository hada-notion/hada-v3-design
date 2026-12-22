  // ── 서버 모드 표 줄(tools/srv-rows.js) — 학생(srv-stu.js) · 직원(menus/staff/staff-extra.js) 화면이 같이 씀 ──
  // 입구가 서버 모드로 로그인했으면(parent.hadaSrv · parent.hadaMe) 줄을 서버 보기(slice)에서 읽고, 수정 · 추가를 edit · create로 보낸다.
  // 읽은 줄은 state.srvRows · srvE(브라우저에 남기지 않음 — build-app TRANS). 서버 모드가 꺼져 있으면 원래 함수 그대로(srvWrap).
  // 창구 원본: academy-management-v3 docs/화면-창구-연결.md 0 · 5-4 · 5-5
  // 입구 창 찾기: 화면은 입구의 iframe, 개별 페이지 · 끼운 화면은 그 화면 안의 iframe(한 겹 더) — 위로 올라가며 hadaSrv 가 있는 창을 찾음(바로 위 parent 만 보면 끼운 화면은 서버를 못 찾아 빈 화면)
  srvW() { let w = window.__hadaSrvW; if (w === undefined) { w = null; try { let p = window; for (let i = 0; i < 6 && p.parent && p.parent !== p; i++) { p = p.parent; if (p.hadaSrv) { w = p; break; } } } catch (e) { w = null; } window.__hadaSrvW = w; } return w; }
  srvOn() { try { const w = this.srvW(); return !!(w && w.hadaMe); } catch (e) { return false; } }
  // ── 데이터 길이 할 수 있는 것: 화면은 출처(예시 · 서버)를 묻지 않고 이것만 묻는다(대표 261213 데이터 길 한 곳) ──
  //   undo = 표에서 바꾼 것을 브라우저에서 바로 되돌림(서버는 저장이 뒤에서 가므로 안 됨) · avEdit = 직원 사진 칸 고치기(서버 칸 없음)
  //   이 파일이 없는 화면은 늘 예시 길 → 부르는 쪽은 `!this.dataCan || this.dataCan(k)`
  dataCan(k) { return !this.srvOn() || !({ undo: 1, avEdit: 1 })[k]; }
  // 서버에서 아직 읽기만 하는 화면의 권한(plPerm) — 메뉴는 srvWrap({ plPerm() { return this.srvReadOnly('클래스'); } })로만 씀
  srvReadOnly(what) { const why = '서버에 연결된 화면은 아직 읽기만 합니다(' + what + ' 추가 · 수정은 다음 판)';
    return { make: { v: '불가', why }, edit: { v: '불가', why }, trash: { v: '불가', why }, trashKind: 'none' }; }
  srvMe() { try { return this.srvW().hadaMe || {}; } catch (e) { return {}; } }
  srvBrs() { return (this.srvMe().branches || []).filter((b) => b && b.id); }
  // 새 줄의 관 = 위 관 칸에서 고른 관, 전체 관이면 첫 관
  srvBrDef() { const B = this.srvBrs(), c = this.state ? this.state.cur : -1; return (c != null && c >= 0 && B[c]) || B[0] || null; }
  srvBrId(name) { const b = this.srvBrs().find((x) => x.name === name); return b ? b.id : null; }
  srvSay(w) { return w === 'net' ? '연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요.' : (w || '처리하지 못했습니다. 다시 시도해 주세요.'); }
  srvCall(op) { let p = null; try { p = this.srvW().hadaSrv.call(op); } catch (e) { p = null; } return Promise.resolve(p).then((r) => r || { ok: false, why: '확인하지 못함' }, () => ({ ok: false, why: 'net' })); }
  // 칸 글자: {v, text} 또는 여럿 {many, items}
  srvT(c) { if (!c) return ''; if (c.many) return (c.items || []).map((x) => (x.text != null ? x.text : x.v)).filter((x) => x != null && x !== '').join(', '); return c.text != null ? String(c.text) : (c.v == null ? '' : String(c.v)); }
  // 목록 칸 값 → 글자 목록: 여럿 {many, items} 또는 서버 배열 글자 '{a,b}'(빈 목록 '{}' — 그대로 찍으면 화면에 {} 가 보임)
  srvArr(c) { if (c && typeof c === 'object' && c.many) return (c.items || []).map((x) => String(x.v == null ? '' : x.v)).filter(Boolean);
    const s = String(c && typeof c === 'object' ? (c.v == null ? '' : c.v) : (c == null ? '' : c)).trim(); if (!s || s === '{}') return [];
    const t = s[0] === '{' && s.slice(-1) === '}' ? s.slice(1, -1) : s, out = []; let cur = '', q = false;
    for (let i = 0; i < t.length; i++) { const ch = t[i]; if (q) { if (ch === '\\') { i++; cur += t[i] || ''; } else if (ch === '"') q = false; else cur += ch; } else if (ch === '"') q = true; else if (ch === ',') { out.push(cur.trim()); cur = ''; } else cur += ch; }
    out.push(cur.trim()); return out.filter((x) => x && x !== 'NULL'); }
  srvYmd(s) { const d = String(s || '').replace(/\D/g, ''); return d.length >= 8 ? d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6, 8) : null; }
  // 목록 읽기 — 마지막에 부른 것만 반영
  srvLoad() {
    const q = this._srvQ = (this._srvQ || 0) + 1; this._srvL = 1;
    return this.srvCall({ op: 'slice', name: this.srvSlice() }).then((r) => {
      if (q !== this._srvQ) return r; this._srvL = 0;
      if (r.ok) this.setState({ srvRows: r.rows || [], srvE: '' }); else this.setState({ srvRows: this.state.srvRows || [], srvE: this.srvSay(r.why) });
      return r;
    });
  }
  // 휴지통으로(261208 대표): t = 서버 표, ids = 줄 id. 화면에서 먼저 빼고 서버는 뒤에서 — 거절되면 다시 읽어 되돌리고 그 문구. 되살리기 · 영구 삭제는 설정 > 휴지통
  // 서버 문서 5-8 · 5-18: 부모를 휴지통에 넣으면 아래 줄도 같은 묶음으로 같이 들어감(서버가 함) · 학습 줄이 같이 들어가면 확인 없이는 안 바뀌고 { ok:false, need_confirm:true, why, rows:[{t,label,n}] } → 개수를 보여 주는 확인 창 뒤 confirm:true로 다시.
  // 학생 · 보호자 · 교재(공유 뿌리)의 학원 전체 휴지통은 관리자만 — 서버 why(학원 전체 삭제는 관리자만 …)를 그대로 알림. 영구 삭제(purge)는 여기서 안 함(대표 몫)
  srvTrash(t, ids, okMsg) {
    const S = new Set(ids), items = ids.map((id) => ({ t, id })); this.setState({ srvRows: (this.state.srvRows || []).filter((x) => !S.has(x.row)) });
    return this.srvSeq([() => this.srvCall({ op: 'trash', items }).then((r) => {
      if (r && r.need_confirm && this.openConfirm) { this.srvTrashAsk(items, r, okMsg); return { ok: false, why: r.why || '확인이 필요합니다' }; }
      return r; })], okMsg);
  }
  srvTrashAsk(items, r, okMsg) {
    const R = r.rows || [], tot = R.reduce((a, x) => a + (Number(x.n) || 0), 0);
    this.openConfirm(() => ({ title: '같이 휴지통으로 가는 학습 줄이 있습니다', lnT: '이 일이 일으키는 것', lines: R.map((x) => ({ t: (x.label || x.t) + ' ' + (x.n != null ? x.n + '개' : '') })).concat([{ t: r.why || '학습 줄이 같은 묶음으로 휴지통에 들어갑니다(복원하면 같이 돌아옴)' }]), okT: '휴지통으로', resultT: '휴지통으로 옮겼습니다' + (tot ? ' · 학습 줄 ' + tot + '개 포함' : ''),
      ok: () => { this.srvSeq([() => this.srvCall({ op: 'trash', items, confirm: true })], okMsg); return { ok: 1, fail: [] }; } }));
  }
  srvRows0() { if (this.state.srvRows === undefined && !this._srvL) this.srvLoad(); this.srvWatchOn(); return this.state.srvRows || []; }
  // 실시간(읽기): 입구가 받은 바뀜 알림(parent 'hada-srv-change' · 값 없음)이 이 화면 표(srvWatch 정규식)면 목록을 다시 읽음. 내 저장이 진행 중이면 건너뜀(저장 끝에 읽음). 한 번만 달고, 바쁘면 0.4초 모아서
  srvWatchOn() {
    const top = this.srvW(); if (this._srvW || !top || !this.srvWatch) return; this._srvW = 1;
    const re = this.srvWatch(); top.addEventListener('hada-srv-change', (e) => { const t = String(((e && e.detail) || {}).t || '');
      if (!re.test(t) || this._srvN) return; clearTimeout(this._srvWt); this._srvWt = setTimeout(() => { if (!this._srvN && this.srvOn()) this.srvLoad(); }, 400); });
  }
  // 칸 수정 여럿을 차례로: job = { c: 칸, col, val }. 화면은 먼저 바꾸고(칸 값을 바로 고쳐 그림) 서버는 뒤에서 — 거절되면 목록을 다시 읽어 되돌리고 그 문구
  srvEdits(jobs, okMsg, more, after) {
    jobs.forEach((j) => { if (j.c && j.c.src) { j.old = j.c.v === undefined ? null : j.c.v; j.c.v = j.val == null ? null : String(j.val); delete j.c.text; } });
    if (jobs.length) this.setState({ srvRows: (this.state.srvRows || []).slice() });
    const steps = jobs.map((j) => () => { if (!j.c || !j.c.src) return Promise.resolve({ ok: false, why: "'" + j.col + "' 칸은 여기서 수정할 수 없습니다" });
      return this.srvCall({ op: 'edit', src: j.c.src, value: j.c.v, expect: j.old }); });
    return this.srvSeq(steps.concat(more || []), okMsg, after);
  }
  // 서버 일 여럿을 차례로(steps = 약속을 돌려주는 함수들). 화면은 기다리지 않음: 바로 "저장했습니다", 뒤에서 차례로 보내고
  // 앞 저장이 끝나기 전에 또 저장하면 줄을 세움(막지 않음). 거절 · 연결 문제면 목록을 다시 읽어(되돌림) 그 문구. after = 끝나면 부름(덧칠 삭제)
  srvSeq(steps, okMsg, after) {
    this.notice(okMsg);
    const go = (i) => (i >= steps.length ? Promise.resolve({ ok: true }) : Promise.resolve(steps[i]()).then((r) => (r && r.ok ? go(i + 1) : r || { ok: false })));
    const run = () => go(0).then((r) => r, () => ({ ok: false, why: 'net' })).then((r) => {
      this._srvN = (this._srvN || 1) - 1;
      // 줄 선 저장이 다 끝났을 때만 다시 읽음(계산 칸 · 새 id 받기) — 거절이면 바로
      const load = !r.ok || !this._srvN ? this.srvLoad() : Promise.resolve();
      return load.then(() => { if (after) after(r); if (!r.ok) this.notice('저장하지 못했습니다 · ' + this.srvSay(r.why)); return r; });
    });
    this._srvN = (this._srvN || 0) + 1;
    this._srvChain = (this._srvChain || Promise.resolve()).then(run, run);
    return this._srvChain;
  }
  // ── 서버 쓰기(표 화면 공용 · 대표 261214 "다 정리하고 한번에"): 예시 길은 추가 · 수정 · 복제 · 삭제를 이 화면 판(lx)에 얹고 알림(notice)을 부름 — 서버 길은 그 알림 때 얹힌 것을 서버로 보냄(같은 창 · 같은 줄, 데이터만 다름). 호출 = 화면 noticeHook(srvWrap)
  //   cf = { t: 서버 표, make(r) → 약속 또는 { values } | { why }, after(r, id) → [약속 함수…](만든 뒤 칸 edit), jobs(r, x) → [{ c, col, val }](x = 서버 줄 {row, cells}) }
  //   삭제 = 휴지통(op trash — 영구 삭제 purge는 쓰지 않음, 대표 몫). 손대지 않은 새 줄(보조창에서 채우는 중)은 보내지 않고 둠. 만들기가 거절되면 적은 줄을 새 줄로 되돌려 다시 열어 줌
  srvPlFlush(msg, cf) {
    if (!this.srvOn() || this._srvFl || !cf) return null;
    const X = this.state.lx || {}, ED = X.ed || {}, DEL = X.del || {}, MV = X.mv || {}, ADD = X.add || [], DUP = X.dup || [], isS = (k) => String(k).indexOf('srv:') === 0;
    if (!Object.keys(ED).length && !Object.keys(DEL).length && !Object.keys(MV).length && !ADD.length && !DUP.length) return null;
    const base = {}; (this.state.srvRows || []).forEach((x) => { base['srv:' + x.row] = x; });
    const ids = Object.keys(DEL).filter(isS).map((k) => k.slice(4)), jobs = [], mk = [];
    this.plData().forEach((r) => { const k = this.rowKey(r);
      if (isS(k)) { if ((ED[k] || MV[k]) && base[k]) cf.jobs.call(this, r, base[k]).forEach((j) => jobs.push(j)); return; }
      if (String(k).indexOf('dup:') === 0 || (r.nid && ED[r.nid])) mk.push(r); });
    const keepAdd = ADD.filter((a) => a && !ED[a.nid] && !DEL['nid:' + a.nid]), todo = jobs.length + mk.length + ids.length;
    const lost = Object.keys(ED).some(isS) || Object.keys(MV).some(isS);
    if (!todo && !lost && !Object.keys(DEL).length) return null;   // 새 줄만 얹힌 때(알림만) — 그대로 둠
    const L2 = Object.assign({}, X, { ed: {}, del: {}, mv: {}, dup: [], add: keepAdd });
    if (!todo) { this.setState({ lx: L2 }); return lost ? { t: '변경한 값은 아직 서버에 저장하지 않습니다', undo: null } : { undo: null }; }
    const back = (r) => { const nid = r.nid || 'n-' + Date.now().toString(36) + (this._nseq = (this._nseq || 0) + 1), a = Object.assign({}, r, { nid }); delete a.k0; const L = JSON.parse(JSON.stringify(this.state.lx || {})); L.add = (L.add || []).concat([a]); this.setState({ lx: L }); };
    const steps = [];
    if (ids.length) { this.setState({ srvRows: (this.state.srvRows || []).filter((x) => ids.indexOf(String(x.row)) < 0) }); steps.push(() => this.srvCall({ op: 'trash', items: ids.map((id) => ({ t: cf.t, id })) })); }
    mk.forEach((r) => steps.push(() => Promise.resolve(cf.make.call(this, r)).then((v) => {
      if (!v || v.why) { back(r); return { ok: false, why: v && v.why }; }
      return this.srvCall({ op: 'create', items: [{ t: cf.t, values: v.values }] }).then((res) => {
        if (!res.ok) { back(r); return res; }
        const id = ((res.made || []).find((m) => m.t === cf.t) || (res.made || [])[0] || {}).id, more = cf.after ? cf.after.call(this, r, id) : [];
        return more.reduce((p, f) => p.then((q) => (q && q.ok ? f() : q)), Promise.resolve(res)); }); })));
    this._srvFl = 1;
    try { this.setState(Object.assign({ lx: L2 }, mk.length ? { row: -1, none: true, aside: false } : {})); this.srvEdits(jobs, msg || '서버에 저장했습니다', steps); } finally { this._srvFl = 0; }
    return { undo: null };
  }
  srvCss(extra) { if (typeof document === 'undefined' || !document.head) return; let el = document.getElementById('srv-css'); if (!el) { el = document.createElement('style'); el.id = 'srv-css'; document.head.appendChild(el); }
    const t = '[role="status"] button:empty{display:none!important}' + (extra || ''); if (el.textContent !== t) el.textContent = t; }
  // 빈 목록 자리: 못 읽음(다시 읽기). '불러오는 중…'은 공용 상태(엔진 dataLoading → 04-js 빈 자리) — 여기는 판정만 줌
  static { this.srvWrap({ dataLoading(o) { return this.srvLoading ? this.srvLoading() : this.state.srvRows === undefined; } }); }   /* 줄을 srvRows 가 아닌 곳에서 읽는 화면(설정 › 휴지통 trashList)은 srvLoading() 으로 자기 판정을 줌 — 안 주면 0줄일 때 '불러오는 중…'에서 안 바뀜 */
  srvEmpty(v) {
    const S = this.state; this.srvCss(this.srvCssX ? this.srvCssX() : '');
    if (!v || String(v.emTitle || '').indexOf('아직') !== 0) return v;
    if (S.srvE && S.srvRows !== undefined) Object.assign(v, { emTitle: '목록을 읽지 못했습니다', emSub: S.srvE, emBtn: '다시 읽기', emAct: () => this.srvLoad() });
    return v;
  }
  // 줄 동작(libAct)이 받는 목록 = 줄들(또는 줄 열쇠 · 옛 이름, 엔진 libAct 와 같은 풀이) → 줄 목록. 서버 길은 여기서 푼 줄로 id 를 찾음(이름으로 찾으면 줄을 받았을 때 아무 일도 안 일어남)
  srvActRows(list) { const D = this.rows(); return (list || []).map((x) => (typeof x === 'string' ? (D.find((r) => this.sk(r) === x) || D.find((r) => r.name === x)) : x)).filter(Boolean); }
  // 서버 모드일 때만 바꿔 끼움: map[이름] = function(원래 함수, ...인자). 꺼져 있으면 원래 함수 그대로 부름
  static srvWrap(map) {
    const P = this.prototype;
    Object.keys(map).forEach((k) => { const o = P[k], f = map[k]; if (typeof o !== 'function') throw new Error('srvWrap: ' + k + ' 없음');
      P[k] = function (...a) { return this.srvOn() ? f.apply(this, [o].concat(a)) : o.apply(this, a); }; });
  }
  // 두 화면 공용: 관 칸 이름 = 서버 관, 복제 · 삭제는 아직 안 함, 빈 목록 자리
  static srvCommon() {
    return {
      brName(o, i) { const b = this.srvBrs()[i]; return b ? b.name : undefined; },
      // 삭제 = 서버 trash(화면이 srvTrashRows(names) → { t, ids }를 주면) · 복제 = 화면이 srvDupRows(names)로 기존 create · edit만으로 할 수 있을 때만. 서버에 없는 줄(막 만든 임시 줄)이면 예시 길 그대로
      libAct(o, act, list, opt) {
        const R = this.srvActRows(list), names = R.map((r) => r.name);
        if (act === 'del') { if (!(opt && opt.cf) && this.actAsk && this.actAsk(act, list, R)) return; const sp = this.srvTrashRows ? this.srvTrashRows(names, R) : null;
          if (!sp) { this.setState({ mm: null }); this.notice('이 화면은 아직 서버에서 휴지통으로 옮기지 않습니다 · 인자 확인 필요'); return; }
          if (!sp.ids.length) return o.call(this, act, list, opt);
          const sel = Object.assign({}, this.state.sel || {}); names.forEach((nm) => { delete sel[nm]; }); R.forEach((r) => { delete sel[this.rowKey(r)]; });
          this.setState({ mm: null, sel, row: -1, none: true, aside: false }); this.srvTrash(sp.t, sp.ids, (names.length === 1 ? "'" + names[0] + "'" : names.length + '개') + ' · 휴지통으로 이동했습니다'); return; }
        if (act === 'dup') { this.setState({ mm: null }); if (this.srvDupRows && this.srvDupRows(names, R)) return; this.notice('이 화면은 아직 서버에서 복제하지 않습니다 · 인자 확인 필요'); return; }
        return o.call(this, act, list, opt); },
      renderVals(o) { return this.srvEmpty(o.call(this)); },
    };
  }
