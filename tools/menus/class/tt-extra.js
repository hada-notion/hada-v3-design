  // ── 시간표 덧붙임: 줄 원본 = 공용 시간표 저장(tt-store). 고치기 · 복제 · 삭제 · 추가는 이 화면 판(lx)에 잠깐 얹혔다가 알림(notice) 때 공용 저장으로 옮겨짐(되돌리기에 바꾸기 전 줄 목록을 실음) ──
  //   줄 이름 = 클래스 지금 이름 + 요일(같은 요일 두 줄이면 시작 시각까지) — 저절로. 상태 = 적용 시작 · 적용 끝으로 저절로. 칸 키: c0 클래스 · c1 요일 · c2 시작 · c3 끝 · c4 강의실 · c5 적용 시작 · c6 적용 끝
  srcData0() {
    this.ttUndoIn(); const L = this.ttL(), cnt = {};
    const R = L.map((x) => { const cn = x.cls ? this.clsNm(x.cls) : '', base = (cn + ' ' + (x.day || '')).trim(); cnt[base] = (cnt[base] || 0) + 1; return { x, cn, base }; }), used = {};
    return R.map(({ x, cn, base }) => { let nm = (cnt[base] > 1 ? base + ' ' + (x.s || '') : base).trim() || '새 시간표'; while (used[nm]) nm += ' ·'; used[nm] = 1;
      return { k0: x.k, name: nm, status: this.ttStatus(x.from, x.to), f: { '클래스': cn, '시즌': this.seaNm(x.season), '요일': x.day || '', '시작': x.s || '', '끝': x.e || '', '강의실': this.roomNm(x.rid, x.room), '적용 시작': x.from || '', '적용 끝': x.to || '' } }; });
  }
  plPost(r) { return Object.assign({}, r, { status: this.ttStatus(r.c6 || '', r.c7 || '') }); }
  // 시즌 = 시간표 줄이 고르는 운영 기간 라벨(줄 `season` = 시즌 id · 비움 가능). 값 목록 = 시즌 화면 저장 hada-v3-season(시즌 화면을 한 번 열어야 채워짐)
  seaList() { try { const L = JSON.parse(localStorage.getItem('hada-v3-season') || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
  seaNm(id) { const m = this.seaList().find((x) => x.id === id); return m ? m.name : (id || ''); }
  seaId(nm) { if (!nm) return ''; const m = this.seaList().find((x) => x.name === nm); return m ? m.id : nm; }
  seaNames() { return this.seaList().map((x) => x.name); }
  // 공용 plOptX 사본 + '시즌' 칸 = 시즌 화면의 시즌 이름(위 seaNames) — 공용이 바뀌면 같이 맞출 것
  plOptX(n) { const P = this.PS(), col = P.cols.find((y) => y.name === n);
    if (n === '강의실') return { opts: () => this.roomNames().slice(), chip: () => false, optChip: () => null };
    if (n === '시즌') return { opts: () => this.seaNames().slice(), chip: () => false, optChip: () => null };
    if (n === '색') { const L = this.OPTPAL().map((x) => x[4]); return { opts: () => L.slice(), chip: (r) => this.optClr(r[col.key]) || false, optChip: (x) => this.optClr(x) }; }
    const L = (P.links || {})[n]; if (!L) return this.plColC(n, col); const find = (v) => this.plLinkRows(L).find((x) => x.n === String(v || ''));
    return { opts: () => this.plLinkRows(L).filter((x) => x.on).map((x) => x.n), chip: (r) => { const m = find(r[col.key]); return (m && m.c && this.optClr(m.c)) || false; }, optChip: (x) => { const m = find(x); return (m && m.c && this.optClr(m.c)) || null; } }; }
  // 이 화면 판에 얹힌 변경을 공용 저장으로 옮김 → 바꾸기 전 줄 목록(바뀐 게 없으면 null)
  ttFlush() {
    const X = this.state.lx || {}; if (!Object.keys(X.ed || {}).length && !(X.dup || []).length && !(X.add || []).length && !Object.keys(X.del || {}).length) return null;
    const L0 = this.ttL(), byK = {}, seen = {}, dupN = {}; L0.forEach((x) => { byK[x.k] = x; }); (X.dup || []).forEach((d) => { dupN[d.name] = 1; });
    const L = this.plData().map((r) => { let k = r.k0; if (!k || !byK[k] || seen[k] || dupN[r.name]) k = this.ttNewK(); seen[k] = 1;
      return { k, cls: r.c0 ? this.clsK0(r.c0) : '', season: this.seaId(r.c1), day: r.c2 || '', s: r.c3 || '', e: r.c4 || '', room: r.c5 || '', rid: this.roomId(r.c5), from: r.c6 || '', to: r.c7 || '', skip: (byK[k] || {}).skip }; });   /* skip(휴강 날짜 목록)는 이 표에 칸이 없어 원래 줄에서 이어 감 */
    this.ttSave(L); this.setState({ lx: Object.assign({}, X, { ed: {}, dup: [], add: [], del: {} }) }); return L0;
  }
  notice(t, undo, ms) {
    const L0 = this.ttFlush(); if (L0 && undo) undo = Object.assign({}, undo, { __tt: L0 });
    if (undo) { this._undo = this._undo || []; this._undo.push({ lx: undo }); this._redo = []; }   /* 공용 엔진 notice와 같이 Ctrl+Z 목록에 */
    this.setState({ nt: { t, undo: undo || null } }); if (typeof setTimeout === 'undefined') return; clearTimeout(this._ntT); this._ntT = setTimeout(() => this.setState({ nt: null }), ms || 5000); if (this._ntT && this._ntT.unref) this._ntT.unref();
  }
  // ── 휴강(대표 261211 · 캘린더 줄무늬 · 수업 표는 읽기 + 휴강만) ──
  //   저장 = 시간표 줄(hada-v3-tt) 안 `skip: ['YYYY.MM.DD', …]` — 그 줄(요일 반복)의 그 날짜 한 번만 쉼. 줄이 없으면 휴강 없음. 줄을 다시 쓰는 곳(ttFlush)은 skip을 이어 간다.
  ttDow() { return '일월화수목금토'; }
  ttNextDay(x, skip) {   /* 이 줄의 다음 수업일(오늘 포함, 적용 기간 안, skip에 없는 첫 날) → 'YYYY.MM.DD' 또는 '' */
    const T = this.today().replace(/-/g, '.'), w = this.ttDow().indexOf(x.day || ''); if (w < 0) return '';
    const p = (n) => String(n).padStart(2, '0'), a = T.split('.').map(Number), d0 = new Date(a[0], a[1] - 1, a[2]), from = String(x.from || '').replace(/-/g, '.'), to = String(x.to || '').replace(/-/g, '.'), S = skip || x.skip || [];
    for (let i = 0; i < 120; i++) { const d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i); if (d.getDay() !== w) continue; const s = d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate()); if (from && s < from) continue; if (to && s > to) return ''; if (!S.includes(s)) return s; }
    return ''; }
  ttSkipSet(k, date, on) {
    const L = this.ttL(), x = L.find((y) => y.k === k); if (!x) return { ok: 0, fail: ['시간표 줄을 찾지 못했습니다'] };
    const S = (x.skip || []).filter((d) => d !== date); if (on) S.push(date); S.sort(); if (S.length) x.skip = S; else delete x.skip;
    this.ttSave(L); this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); return { ok: 1, fail: [] }; }
  plBlocks(r, c) {
    const P = this.SPEC(), TC = (P.tabs.find((x) => x.status === r.status) || {}).cols || P.cols, T = this.today().replace(/-/g, '.'), line = this.ttL().find((y) => y.k === r.k0) || {}, sk = (line.skip || []).slice().sort(), fut = sk.filter((d) => d >= T);
    const nx = this.ttNextDay(line), md = (d) => d.slice(5), btns = [];
    if (r.k0 && line.k && r.status !== '끝남') {
      btns.push({ id: 'skip', t: nx ? '다음 수업일 휴강 · ' + md(nx) + ' ' + line.day : '다음 수업일 휴강', tone: 'plain', off: nx ? undefined : '앞으로 수업일이 없습니다',
        confirm: { title: '이 날 휴강', whoT: '휴강할 수업', who: [r.name + ' · ' + nx], lnT: '이 일이 일으키는 것', lines: [{ t: '캘린더에 휴강 줄무늬로 표시' }, { t: '수업 목록에 휴강으로 표시(그 날 출결 없음)' }, { t: '시간표 줄은 그대로(그 날 한 번만 쉼)' }], okT: '휴강', ok: () => this.ttSkipSet(line.k, nx, true) } });
      if (fut.length) btns.push({ id: 'unskip', t: '휴강 취소 · ' + md(fut[fut.length - 1]), tone: 'plain', confirm: { title: '휴강 취소', whoT: '수업', who: [r.name + ' · ' + fut[fut.length - 1]], lnT: '이 일이 일으키는 것', lines: [{ t: '그 날 정상 수업으로 돌아갑니다' }], okT: '휴강 취소', ok: () => this.ttSkipSet(line.k, fut[fut.length - 1], false) } });
    }
    return { secs: this.asSecs([{ title: '기본 정보', rows: TC.filter((col) => col.name !== P.tn).map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })) },
      { title: '휴강', rows: [{ id: undefined, k: '휴강일', v: sk.length ? sk.map(md).join(' · ') : '없음', sub: '이 줄의 그 날 한 번만 쉽니다' }] }], c, 0), btns, pv: this.roomClash(line) }; }
  // 강의실 = 강의실 표(hada-v3-room [{id,name,cap,on,color,floor}]) — 줄은 이름(room, 다른 화면이 읽음)과 id(rid, 이름이 바뀌어도 이어짐)를 같이 가짐. 강의실 화면이 이름을 바꾸면 줄의 room도 따라 바뀜
  roomList() { try { const L = JSON.parse(localStorage.getItem('hada-v3-room') || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
  roomNm(id, fb) { const m = id && this.roomList().find((x) => x.id === id); return m ? m.name : (fb || ''); }
  roomId(nm) { if (!nm) return ''; const m = this.roomList().find((x) => x.name === nm); return m ? m.id : ''; }
  roomNames() { const N = this.roomList().filter((x) => x.on !== false).map((x) => x.name); this.ttL().forEach((x) => { if (x.room && !N.includes(x.room)) N.push(x.room); }); return N; }
  // 같은 시간 같은 강의실이 겹치면 경고(막지 않음 — 서버도 막지 않음): 같은 요일 · 시간이 겹치고 적용 기간이 겹치는 다른 줄
  roomClash(line) {
    if (!line || !line.k || !line.room) return undefined; const tm = (v) => { const a = String(v || '').split(':'); return (parseInt(a[0], 10) || 0) * 60 + (parseInt(a[1], 10) || 0); }, dt = (v) => String(v || '').replace(/\./g, '-');
    const same = this.ttL().filter((y) => y.k !== line.k && y.day === line.day && (y.rid && line.rid ? y.rid === line.rid : y.room === line.room) && tm(y.s) < tm(line.e) && tm(line.s) < tm(y.e) && (!y.to || !line.from || dt(y.to) >= dt(line.from)) && (!line.to || !y.from || dt(line.to) >= dt(y.from)));
    if (!same.length) return undefined;
    return { t: '강의실이 겹칩니다', lines: same.map((y) => ({ t: this.clsNm(y.cls) + ' · ' + y.day + ' ' + y.s + '–' + y.e, s: '같은 시간 같은 강의실(' + line.room + ')', dot: '#9B2C20' })), note: '막지는 않습니다 — 한 쪽의 강의실이나 시간을 바꾸세요' }; }
  clsOpts() { const N = this.clsNames(), L = Object.values(N); this.ttL().forEach((x) => { const n = this.clsNm(x.cls); if (x.cls && !L.includes(n)) L.push(n); }); return L; }
