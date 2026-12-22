  // ── 시간표 덧붙임: 줄 원본 = 공용 시간표 저장(tt-store). 수정 · 복제 · 삭제 · 추가는 이 화면 판(lx)에 잠깐 얹혔다가 알림(notice) 때 공용 저장으로 옮겨짐(되돌리기에 바꾸기 전 줄 목록을 실음) ──
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(), D = { '시작': { kind: 'time', pair: 'pair-start → 끝', src: 'input' }, '끝': { kind: 'time', pair: 'pair-end', src: 'input' }, '적용 시작': { kind: 'date', pair: 'pair-start → 적용 끝', src: 'input' }, '적용 끝': { kind: 'date', pair: 'pair-end', src: 'input' } }; (s.cols || []).forEach((c) => { if (D[c.name]) Object.assign(c, D[c.name]); }); return (this._spX = s); }   /* 날짜 칸 선언(규칙 5-10, 대표 261213): kind · pair · src — 선언만, 입력 동작은 그대로 */
  //   줄 이름 = 클래스 지금 이름 + 요일(같은 요일 두 줄이면 시작 시각까지) — 저절로. 상태 = 적용 시작 · 적용 끝으로 저절로. 칸 키: c0 클래스 · c1 요일 · c2 시작 · c3 끝 · c4 강의실 · c5 강사 · c6 적용 시작 · c7 적용 끝
  srcData0() {
    this.ttUndoIn(); const L = this.ttL(), cnt = {};
    const R = L.map((x) => { const cn = x.cls ? this.clsNm(x.cls) : '', base = (cn + ' ' + (x.day || '')).trim(); cnt[base] = (cnt[base] || 0) + 1; return { x, cn, base }; }), used = {};
    return R.map(({ x, cn, base }) => { let nm = (cnt[base] > 1 ? base + ' ' + (x.s || '') : base).trim() || '새 시간표'; while (used[nm]) nm += ' ·'; used[nm] = 1;
      return { k0: x.k, name: nm, status: this.ttStatus(x.from, x.to), f: { '클래스': cn, '시즌': this.seaNm(x.season), '요일': x.day || '', '시작': x.s || '', '끝': x.e || '', '강의실': this.roomNm(x.rid, x.room), '강사': x.tch || '', '적용 시작': x.from || '', '적용 끝': x.to || '' } }; });
  }
  plPost(r) { return Object.assign({}, r, { status: this.ttStatus(r.c7 || '', r.c8 || '') }); }
  // 시즌 = 시간표 줄이 고르는 운영 기간 라벨(줄 `season` = 시즌 id · 비움 가능). 값 목록 = 시즌 화면 저장 hada-v3-season(시즌 화면을 한 번 열어야 채워짐)
  seaList() { try { const L = JSON.parse(localStorage.getItem('hada-v3-season') || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
  seaNm(id) { const m = this.seaList().find((x) => x.id === id); return m ? m.name : (id || ''); }
  seaId(nm) { if (!nm) return ''; const m = this.seaList().find((x) => x.name === nm); return m ? m.id : nm; }
  seaNames() { return this.seaList().map((x) => x.name); }
  // 공용 plOptX 사본 + '시즌' 칸 = 시즌 화면의 시즌 이름(위 seaNames) — 공용이 바뀌면 같이 맞출 것
  plOptHook(n) {   // 공용 plOptX 훅 — 강의실·시즌 칸만(나머지는 공용이 만듦)
    if (n === '강의실') return { opts: () => this.roomNames().slice(), chip: () => false, optChip: () => null };
    if (n === '시즌') return { opts: () => this.seaNames().slice(), chip: (r) => { const v = (r && ((r.f || {})['시즌'] || r['시즌'])) || ''; return v ? this.seaChip(v) : false; }, optChip: (x) => this.seaChip(x) };   /* 시즌 색 = 시즌 줄 색(클래스 표와 같은 seaChip, D1) */
    if (n === '강사') return { opts: () => this.ttTchNames().slice(), chip: () => false, optChip: () => null };
  }
  ttTchNames() { let o = null; try { o = JSON.parse(localStorage.getItem('hada-v3-staff') || 'null'); } catch (e) {} const N = o && Array.isArray(o.L) ? o.L.filter((x) => x && x.name && (!x.status || x.status === '재직')).map((x) => x.name) : []; this.ttL().forEach((x) => { if (x.tch && !N.includes(x.tch)) N.push(x.tch); }); return N; }   /* 강사 후보 = 재직 직원(서버: 그 클래스의 관에 이어진 직원만 — 서버 연결 때 걸림) */
  // 같은 강사가 같은 요일 · 시간 · 적용 기간에 겹치는 다른 줄이 있으면 경고(막지 않음 — 서버도 막지 않음, 판 67 강사겹침)
  tchClash(line) {
    if (!line || !line.k || !line.tch) return undefined; const tm = (v) => { const a = String(v || '').split(':'); return (parseInt(a[0], 10) || 0) * 60 + (parseInt(a[1], 10) || 0); }, dt = (v) => String(v || '').replace(/\./g, '-');
    const same = this.ttL().filter((y) => y.k !== line.k && y.day === line.day && y.tch === line.tch && tm(y.s) < tm(line.e) && tm(line.s) < tm(y.e) && (!y.to || !line.from || dt(y.to) >= dt(line.from)) && (!line.to || !y.from || dt(line.to) >= dt(y.from)));
    if (!same.length) return undefined;
    return { t: '강사가 겹칩니다', lines: same.map((y) => ({ t: this.clsNm(y.cls) + ' · ' + y.day + ' ' + y.s + '–' + y.e, s: '같은 시간 같은 강사(' + line.tch + ')', dot: this.optBy('빨강').dot })), note: '막지는 않습니다 — 한 쪽의 강사나 시간을 바꾸세요' }; }
  // 적용 기간이 거꾸로면 저장 전에 막음 — 서버 거절(판 68 timetables 끝 < 시작)과 같은 규칙 · 같은 문구
  ttBackward(from, to) { const d = (v) => { const x = String(v || '').replace(/[^0-9]/g, ''); return x.length === 8 ? x : ''; };   /* 2026-03-01 · 2026.03.01 · 20260301 모두 같은 꼴로 */ return !!(d(from) && d(to) && d(to) < d(from)); }
  ceRule(r, k, a, v) { if (a !== '적용 시작' && a !== '적용 끝') return ''; const C = {}; this.PS().cols.forEach((c) => { C[c.name] = c.key; }); const fr = a === '적용 시작' ? v : (r && r[C['적용 시작']]), to = a === '적용 끝' ? v : (r && r[C['적용 끝']]); return this.ttBackward(fr, to) ? '적용 기간이 거꾸로' : ''; }
  plEdX(e) { const C = {}; this.PS().cols.forEach((c) => { C[c.name] = c.key; }); if (!this.ttBackward(e[C['적용 시작']], e[C['적용 끝']])) return false; this.notice('적용 기간이 거꾸로 — 저장하지 않았습니다(적용 끝은 적용 시작과 같거나 뒤)'); return true; }   /* 보조창 값 줄 저장 길도 같은 규칙 */
  ttClash(line) { const a = this.roomClash(line), b = this.tchClash(line); if (a && b) return { t: a.t + ' · ' + b.t, lines: a.lines.concat(b.lines), note: a.note }; return a || b; }
  // 이 화면 판에 얹힌 변경을 공용 저장으로 옮김 → 바꾸기 전 줄 목록(바뀐 게 없으면 null)
  ttFlush() {
    const X = this.state.lx || {}; if (!Object.keys(X.ed || {}).length && !(X.dup || []).length && !(X.add || []).length && !Object.keys(X.del || {}).length) return null;
    const L0 = this.ttL(), byK = {}, seen = {}, dupN = {}; L0.forEach((x) => { byK[x.k] = x; }); (X.dup || []).forEach((d) => { dupN[d.name] = 1; });
    const L = this.plData().map((r) => { let k = r.k0; if (!k || !byK[k] || seen[k] || dupN[r.name]) k = this.ttNewK(); seen[k] = 1;
      return { k, cls: r.c0 ? this.clsK0(r.c0) : '', season: this.seaId(r.c1), day: r.c2 || '', s: r.c3 || '', e: r.c4 || '', room: r.c5 || '', rid: this.roomId(r.c5), tch: r.c6 || '', from: r.c7 || '', to: r.c8 || '', skip: (byK[k] || {}).skip }; });   /* skip(휴강 날짜 목록)는 이 표에 칸이 없어 원래 줄에서 이어 감 */
    this.ttSave(L); this.setState({ lx: Object.assign({}, X, { ed: {}, dup: [], add: [], del: {} }) }); return L0;
  }
  noticeHook(t, undo) { return this.undoPut(undo, '__tt', this.ttFlush()); }   // 알림 직전 대기 저장 비우고 되돌리기에 실음(공용 notice 훅)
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
  plExtra(r) {   // 공용 plBlocks 훅(기본 정보 구역은 공용이 만듦) — 휴강 구역 + 휴강 단추 + 강의실 겹침 미리보기
    const T = this.today().replace(/-/g, '.'), line = this.ttL().find((y) => y.k === r.k0) || {}, sk = (line.skip || []).slice().sort(), fut = sk.filter((d) => d >= T);
    const nx = this.ttNextDay(line), md = (d) => d.slice(5), btns = [];
    if (r.k0 && line.k && r.status !== '종료') {
      btns.push({ id: 'skip', t: nx ? '다음 수업일 휴강 · ' + md(nx) + ' ' + line.day : '다음 수업일 휴강', tone: 'plain', off: nx ? undefined : '앞으로 수업일이 없습니다',
        confirm: { title: '이 날 휴강', whoT: '휴강할 수업', who: [r.name + ' · ' + nx], lnT: '이 일이 일으키는 것', lines: [{ t: '캘린더에 휴강 줄무늬로 표시' }, { t: '수업 목록에 휴강으로 표시(그 날 출결 없음)' }, { t: '시간표 줄은 그대로(그 날 한 번만 쉼)' }], okT: '휴강', ok: () => this.ttSkipSet(line.k, nx, true) } });
      if (fut.length) btns.push({ id: 'unskip', t: '휴강 취소 · ' + md(fut[fut.length - 1]), tone: 'plain', confirm: { title: '휴강 취소', whoT: '수업', who: [r.name + ' · ' + fut[fut.length - 1]], lnT: '이 일이 일으키는 것', lines: [{ t: '그 날 정상 수업으로 돌아갑니다' }], okT: '휴강 취소', ok: () => this.ttSkipSet(line.k, fut[fut.length - 1], false) } });
    }
    return { secs: [
      { title: '휴강', rows: [{ id: undefined, k: '휴강일', v: sk.length ? sk.map(md).join(' · ') : '없음', sub: '이 줄의 그 날 한 번만 쉽니다' }] }], btns, pv: this.ttClash(line) }; }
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
    return { t: '강의실이 겹칩니다', lines: same.map((y) => ({ t: this.clsNm(y.cls) + ' · ' + y.day + ' ' + y.s + '–' + y.e, s: '같은 시간 같은 강의실(' + line.room + ')', dot: this.optBy('빨강').dot })), note: '막지는 않습니다 — 한 쪽의 강의실이나 시간을 바꾸세요' }; }
  // ── 시간표 복사(대표 261212 · 구현계획 6단계): 지금 보이는 시간표 줄(확인 창 대상 줄 목록에서 빼고 더함)을 새 시즌 · 새 시작일로 복사. 도구 줄 여러 줄 일 단추 → 확인 창(대상 줄 · 대상 시즌 · 새 적용 시작). 날짜는 맨 앞 줄의 적용 시작을 새 시작일로 옮긴 만큼 모든 줄이 같이 이동.
  //   서버 `create`가 한 번에 1~10줄(한 거래)이라 10줄씩 한 묶음 = 확인 창 한 항목. 같은 반 · 요일 · 시간 · 시즌 · 시작일이 이미 있으면 건너뜀(서버에 중복 막이 없어 화면이 먼저 비교). 묶음 하나가 실패하면 '실패만 다시'가 그 묶음부터 다시.
  ttCpDate(s, d) { const a = String(s || '').split(/[.-]/).map(Number); if (a.length < 3 || !a[0]) return ''; const t = new Date(a[0], a[1] - 1, a[2] + d), p = (n) => String(n).padStart(2, '0'), sep = String(s).includes('.') ? '.' : '-'; return t.getFullYear() + sep + p(t.getMonth() + 1) + sep + p(t.getDate()); }
  ttCpDiff(a, b) { const f = (s) => { const x = String(s || '').split(/[.-]/).map(Number); return Date.UTC(x[0], x[1] - 1, x[2]); }; return Math.round((f(b) - f(a)) / 86400000); }
  ttCpPlan(src, sea, start) {   /* src = 대상 시간표 줄 → { rows: 새 줄들, skip: 이미 있어 뺀 줄 수 } */
    const L = this.ttL(), t0 = src.map((x) => x.from).filter(Boolean).sort()[0] || start, sh = this.ttCpDiff(t0, start), rows = [], key = (x) => [x.cls, x.day, x.s, x.e, x.season || '', String(x.from || '').replace(/-/g, '.')].join('|'), have = {}; let skip = 0;
    L.forEach((x) => { have[key(x)] = 1; });
    src.forEach((x) => { const n = { k: '', cls: x.cls, season: sea, day: x.day, s: x.s, e: x.e, room: x.room || '', rid: x.rid || '', from: this.ttCpDate(x.from || t0, sh), to: x.to ? this.ttCpDate(x.to, sh) : '' }; if (have[key(n)]) { skip++; return; } have[key(n)] = 1; rows.push(n); });
    return { rows, skip, sh }; }
  plBulk() { return [{ id: 'ttcp', label: '시간표 복사', unit: '줄', d: 'M8 8h11v11H8zM5 16V5h11',
    can: (r) => !!r.k0,
    confirm: (rows) => (v) => { const L = this.ttL(), src = rows.map((r) => L.find((x) => x.k === r.k0)).filter(Boolean), T = this.today(), sea = (v && v.sea) || '', st = (v && v.st) || T, id = this.seaId(sea), P = this.ttCpPlan(src, id, st), B = [];
      for (let i = 0; i < P.rows.length; i += 10) B.push(P.rows.slice(i, i + 10));
      const nm = (x) => this.clsNm(x.cls) + ' ' + x.day + ' ' + x.s + '–' + x.e;
      return { title: '시간표 복사', okT: P.rows.length ? P.rows.length + '줄 복사' : '복사', okOff: P.rows.length ? undefined : '복사할 줄이 없습니다 — 이미 같은 시간표가 있습니다',
        fields: [{ id: 'sea', label: '복사해 넣을 시즌', kind: 'sel', v: sea, opts: [{ v: '', t: '시즌 없음' }].concat(this.seaNames().map((n) => ({ v: n, t: n }))) }, { id: 'st', label: '새 적용 시작일', kind: 'date', v: st }],
        lnT: '이 일이 일으키는 것', lines: [{ t: src.length + '줄을 ' + (sea || '시즌 없음') + '에 복사 · 적용 시작 ' + st.replace(/-/g, '.') + (P.sh ? ' (' + (P.sh > 0 ? '+' : '') + P.sh + '일 이동)' : '') }, { t: P.rows.length ? '새로 ' + P.rows.length + '줄 · 서버에는 10줄씩 ' + B.length + '묶음으로 저장' : '새로 만들 줄 없음' }].concat(P.skip ? [{ t: '이미 있는 ' + P.skip + '줄은 건너뜀', s: '같은 반 · 요일 · 시간 · 시즌 · 시작일', dot: this.optBy('주황').dot }] : []).concat(P.rows.slice(0, 4).map((x) => ({ t: nm(x), s: '적용 ' + x.from.replace(/-/g, '.') + (x.to ? ' ~ ' + x.to.replace(/-/g, '.') : ' 부터') }))),
        warn: P.rows.length > 4 ? '위는 앞 4줄만 보입니다' : '',
        items: B.map((b, i) => ({ key: 'b' + i, name: (i * 10 + 1) + '–' + (i * 10 + b.length) + '번째 줄', b })),
        each: (it) => { const L0 = this.ttL(), have = {}; if (it.key === 'b0') this._ttCp0 = L0;   /* 복사 전 줄 목록 — 끝 알림 [되돌리기]가 이 목록으로 돌림 */ const k2 = (x) => [x.cls, x.day, x.s, x.e, x.season || '', String(x.from || '').replace(/-/g, '.')].join('|'); L0.forEach((x) => { have[k2(x)] = 1; });
          const add = it.b.filter((x) => !have[k2(x)]).map((x) => Object.assign({}, x, { k: this.ttNewK() })); if (add.length) this.ttSave(L0.concat(add)); return { ok: true, res: add.length + '줄 저장' }; },
        done: (R) => { const L0 = this._ttCp0; this._ttCp0 = null; this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); const n = L0 ? this.ttL().length - L0.length : 0; if (n > 0) this.notice('시간표 ' + n + '줄을 복사했습니다', this.srvOn && this.srvOn() ? null : Object.assign(JSON.parse(JSON.stringify(this.state.lx || {})), { __tt: L0 }), undefined, true); } }; } }]; }   /* 끝 알림 + [되돌리기](예시 데이터 길 — 서버 길은 저장이 끝난 줄이라 되돌리기 없음). bare = 이 화면 noticeHook(대기 저장 비움)이 복사 뒤 목록을 꾸러미에 덮지 않게 */
  // ── 주간 격자에서 끌어 추가(대표 261212 · 구현계획 8단계): 캘린더 부품의 cal.drop · cal.can · cal.clash 콜백을 이 화면이 채움(plain-block이 명세 cal에 덧붙임)
  //   끌어 정한 요일 · 시간 → 확인 창(클래스 · 강의실 · 시즌 · 적용 시작 · 시간) → 시간표 줄 저장. 겹침 빗금 = 그 날 모든 강의실이 쓰이는 시간(막지 않음). 추가는 원장 · 실장만
  ttGridCan() { try { const R = (window.hadaRole && window.hadaRole.role()) || localStorage.getItem('hada-v3-role') || '원장'; return /원장|실장|관리자/.test(R); } catch (e) { return true; } }
  ttHm(h) { const m = Math.round(h * 60), p = (n) => String(n).padStart(2, '0'); return p(Math.floor(m / 60)) + ':' + p(m % 60); }
  ttMin(v) { const a = String(v || '').split(':'); return (parseInt(a[0], 10) || 0) * 60 + (parseInt(a[1], 10) || 0); }
  ttOnDate(x, date) { const dt = (v) => String(v || '').replace(/\./g, '-'); return (!x.from || dt(x.from) <= date) && (!x.to || dt(x.to) >= date) && !(x.skip || []).some((z) => dt(z) === date); }
  ttFullRooms(date, day) {   /* 그 날 · 그 요일에 모든 강의실이 쓰이는 시간 구간 [{s,e}](시 단위 소수) */
    const R = this.roomList().filter((x) => x.on !== false), n = R.length; if (!n) return [];
    const L = this.ttL().filter((x) => x.day === day && (x.rid || x.room) && this.ttOnDate(x, date)), pts = {}; L.forEach((x) => { pts[this.ttMin(x.s)] = 1; pts[this.ttMin(x.e)] = 1; });
    const P = Object.keys(pts).map(Number).sort((a, b) => a - b), out = [];
    for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], used = {}; L.forEach((x) => { if (this.ttMin(x.s) < b && a < this.ttMin(x.e)) used[x.rid || x.room] = 1; }); if (Object.keys(used).length >= n) { const l = out[out.length - 1]; if (l && l.e === a) l.e = b; else out.push({ s: a, e: b }); } }
    return out.map((z) => ({ s: z.s / 60, e: z.e / 60 })); }
  ttGridDecl(o) {
    const s0 = this.ttHm(o.s), e0 = this.ttHm(o.e), T = o.date;
    return (v) => { const f = Object.assign({ cls: '', room: '', tch: '', sea: '', from: T, s: s0, e: e0 }, v || {}), bad = this.ttMin(f.e) <= this.ttMin(f.s), id = this.seaId(f.sea), room = f.room;
      const line = { k: '__new', cls: f.cls ? this.clsK0(f.cls) : '', season: id, day: o.day, s: f.s, e: f.e, room, rid: this.roomId(room), tch: f.tch, from: String(f.from || T), to: '' }, rc = (room || f.tch) ? this.ttClash(line) : undefined;
      return { title: '시간표 줄 추가', okT: '추가', okOff: !this.ttGridCan() ? '시간표 줄은 원장 · 실장만 만듭니다' : !f.cls ? '클래스를 고르세요' : bad ? '끝나는 시간이 시작보다 늦어야 합니다' : undefined,
        fields: [{ id: 'cls', label: '클래스', kind: 'sel', v: f.cls, opts: [{ v: '', t: '고르세요' }].concat(this.clsOpts().map((n) => ({ v: n, t: n }))) },
          { id: 'room', label: '강의실', kind: 'sel', v: room, opts: [{ v: '', t: '강의실 없음' }].concat(this.roomNames().map((n) => ({ v: n, t: n }))) },
          { id: 'tch', label: '강사', kind: 'sel', v: f.tch, opts: [{ v: '', t: '강사 없음' }].concat(this.ttTchNames().map((n) => ({ v: n, t: n }))) },
          { id: 'sea', label: '시즌', kind: 'sel', v: f.sea, opts: [{ v: '', t: '시즌 없음' }].concat(this.seaNames().map((n) => ({ v: n, t: n }))) },
          { id: 'from', label: '적용 시작', kind: 'date', v: f.from }, { id: 's', label: '시작', kind: 'time', v: f.s }, { id: 'e', label: '끝', kind: 'time', v: f.e }],
        lnT: '이 일이 일으키는 것', lines: [{ t: (f.cls || '클래스') + ' · 매주 ' + o.day + ' ' + f.s + '–' + f.e + (room ? ' · ' + room : '') + (f.tch ? ' · ' + f.tch : '') }, { t: '적용 시작 ' + String(f.from || T).replace(/-/g, '.') + ' · 시간표 한 줄이 늘어납니다' }].concat(rc ? [{ t: rc.t }].concat((rc.lines || []).map((z) => ({ t: z.t, s: z.s, dot: z.dot }))) : []),
        warn: rc ? '겹쳐도 만들 수 있습니다 — 서버도 막지 않습니다' : '',
        ok: () => { const L0 = this.ttL(); this.ttSave(L0.concat([Object.assign({}, line, { k: this.ttNewK() })])); this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); return { ok: 1, fail: [] }; } }; }; }
  plCal() { return {
    can: () => this.ttGridCan(),
    drop: (o) => { this.openConfirm(this.ttGridDecl(o), '시간표 줄 추가'); },
    clash: (o) => this.ttFullRooms(o.date, o.day).map((z) => ({ s: z.s, e: z.e, t: '모든 강의실이 쓰이는 시간' })) }; }
  clsOpts() { const N = this.clsNames(), L = Object.values(N); this.ttL().forEach((x) => { const n = this.clsNm(x.cls); if (x.cls && !L.includes(n)) L.push(n); }); return L; }
  // ── 서버 모드(입구 ?srv=1 로그인, 대표 261214): 줄을 서버 보기 '시간표목록'(클래스 · 요일 1월~7일 · 시작 · 끝 · 적용시작 · 적용끝 · 강의실 · 시즌 · 겹침)에서 읽고(tools/srv-rows.js), 추가 · 수정 · 복제 · 삭제는 예시 길과 같은 창 · 같은 줄에서 알림 때 서버로 보냄(srvPlFlush). 꺼져 있으면 모두 원래 그대로 ──
  //   서버 문서 docs/화면-창구-연결.md 5-19 · 5-8 · 5-9 · 판 63 · 67: 표 timetables · 만들기 = op create(칸 class_id · weekday 1~7 · start_time · end_time · starts_on · ends_on) 뒤에 강의실 · 시즌 · 강사 = op edit(room_id · season_id · staff_id) · 칸 고치기 = op edit · 삭제 = op trash(휴지통, 영구 삭제 아님)
  //   '시간표 수정 = 앞으로만'(5-8 · 5-9)은 서버가 함 — 오늘 전 예정 수업은 옛 값으로 저장된 수업이 되고, 오늘 · 앞으로만 새 값을 따라감. 화면은 따로 하는 것 없음(보내기만). 막히면 서버 why를 그대로 알림
  srvSlice() { return '시간표목록'; }
  srvWatch() { return /^(timetables|rooms|seasons|classes)/; }   // 실시간: 시간표 · 강의실 · 시즌 · 클래스가 바뀌면 다시 읽음
  ttSrvBr(C) { if ((C || {})['관']) return this.srvT(C['관']);   /* 시간표 줄의 관 = 보기 시간표목록 '관' 열(서버 판 123) — 틀 관 거르기(brOk)와 주간 격자가 읽음. 열이 없는 옛 서버면 그 클래스의 관 */
    const id = String(((C || {})['클래스id'] || {}).v || ''), c = id && this.ttSrvLk('cls').find((y) => y.id === id); return (c && c.br) || ''; }
  ttSrvDay(c) { const D = '월화수목금토일', n = Number(c && c.v), t = String((c && (c.text != null ? c.text : c.v)) || ''); return n >= 1 && n <= 7 ? D[n - 1] : (t.length === 1 && D.indexOf(t) >= 0 ? t : ''); }   /* 요일 칸 = { v: '1'~'7', text: '월'~'일' } — 글자(text)를 숫자로 읽으면 요일이 비어 주간 격자에 블록이 안 그려짐 */
  ttSrv() {
    const D = '월화수목금토일', cnt = {}, R = this.srvRows0().map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]), hm = (v) => String(v || '').slice(0, 5), cn = T('클래스'), day = this.ttSrvDay(C['요일']), base = (cn + ' ' + day).trim(); cnt[base] = (cnt[base] || 0) + 1; return { x, T, hm, cn, day, base }; }), used = {};
    return R.map(({ x, T, hm, cn, day, base }) => { let nm = (cnt[base] > 1 ? base + ' ' + hm(T('시작')) : base).trim() || '시간표'; while (used[nm]) nm += ' ·'; used[nm] = 1;
      const from = this.srvYmd(T('적용시작')) || '', to = this.srvYmd(T('적용끝')) || '';
      return { k0: 'srv:' + x.row, name: nm, status: this.ttStatus(from, to), f: { '관': this.ttSrvBr(x.cells), '클래스': cn, '시즌': T('시즌'), '요일': day, '시작': hm(T('시작')), '끝': hm(T('끝')), '강의실': T('강의실'), '강사': T('강사'), '적용 시작': from, '적용 끝': to } }; });
  }
  // 서버 이름 고르기 목록(클래스 · 강의실 · 시즌 · 직원): 목록을 읽은 뒤 이 화면 안에 받아 둠(저장 칸 아님) — 고르기 목록 · 만들기 · 칸 edit이 같이 씀. 줄 id = 보기 줄 row
  ttSrvLkLoad() {
    const G = (n) => this.srvCall({ op: 'slice', name: n }).then((h) => (h && h.ok ? h.rows || [] : null), () => null);
    return Promise.all([G('클래스목록'), G('강의실목록'), G('시즌목록'), G('직원목록')]).then((A) => {
      const M = (rows, f) => (rows || []).map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]); return Object.assign({ id: String(x.row), name: T('이름'), br: T('관') }, f ? f(T) : {}); }).filter((x) => x.name);
      this._srvLk = { cls: M(A[0], (T) => ({ bid: T('관id') })),   /* 관id = 보기 클래스목록 끝 열(서버 판 123) */ room: M(A[1], (T) => ({ on: T('사용') !== 'false', o: Number(T('순서')) || 0 })).sort((a, b) => a.o - b.o), sea: M(A[2]), stf: M(A[3]) };
      this.setState({ srvRows: (this.state.srvRows || []).slice() }); });
  }
  ttSrvLk(k) { return (this._srvLk || {})[k] || []; }
  // 이름 → 서버 줄 id(같은 이름이 여럿이면 보고 있는 관 것 먼저)
  ttSrvId(k, name) { const L = this.ttSrvLk(k).filter((x) => x.name === name), b = this.srvBrDef(); return ((b && L.find((x) => x.br === b.name)) || L[0] || {}).id || ''; }
  ttSrvCf() {
    const C = {}; this.PS().cols.forEach((c) => { C[c.name] = c.key; }); const D = '월화수목금토일', hm = (v) => String(v || '').slice(0, 5), tx = (v) => String(v == null ? '' : v).trim();
    const vals = (r) => ({ cls: tx(r[C['클래스']]), sea: tx(r[C['시즌']]), day: tx(r[C['요일']]), s: hm(r[C['시작']]), e: hm(r[C['끝']]), room: tx(r[C['강의실']]), tch: tx(r[C['강사']]), from: this.srvYmd(r[C['적용 시작']]) || '', to: this.srvYmd(r[C['적용 끝']]) || '' });
    return { t: 'timetables', vals,
      make: (r) => this.ttSrvMake(vals(r)),
      after: (r, id) => this.ttSrvAfter(vals(r), id),
      jobs: (r, x) => { const K = x.cells || {}, T = (k) => this.srvT(K[k]), v = vals(r), J = [];
        // 칸 하나 = 보기 칸의 src가 있으면 그것, 없으면 표 · 줄 id · 칸 이름으로 만든 src(서버 문서 5-19 · 판 63 · 67)
        const put = (col, sc, val, exp) => { const c = K[col] && K[col].src ? K[col] : { src: { t: 'timetables', id: x.row, c: sc }, v: exp === undefined ? (K[col] ? K[col].v : null) : exp }; J.push({ c, col, val }); };
        const idv = (col) => { const c = K[col]; return c && c.v != null && c.v !== '' ? String(c.v) : null; };
        if (v.cls && v.cls !== tx(T('클래스'))) { const id = this.ttSrvId('cls', v.cls); if (id) put('클래스id', 'class_id', id, idv('클래스id')); }
        const wd = D.indexOf(v.day) + 1; if (wd && wd !== (Number((K['요일'] || {}).v) || 0)) put('요일', 'weekday', String(wd));
        if (v.s && v.s !== hm(T('시작'))) put('시작', 'start_time', v.s);
        if (v.e && v.e !== hm(T('끝'))) put('끝', 'end_time', v.e);
        if (v.from && v.from !== (this.srvYmd(T('적용시작')) || '')) put('적용시작', 'starts_on', v.from);
        if (v.to !== (this.srvYmd(T('적용끝')) || '')) put('적용끝', 'ends_on', v.to || null);
        if (v.room !== tx(T('강의실'))) { const id = v.room ? this.ttSrvId('room', v.room) : ''; if (!v.room || id) put('강의실id', 'room_id', id || null, idv('강의실id')); }
        if (v.sea !== tx(T('시즌'))) { const id = v.sea ? this.ttSrvId('sea', v.sea) : ''; if (!v.sea || id) put('시즌id', 'season_id', id || null, idv('시즌id')); }
        // 강사: 보기 '시간표목록'에 강사 칸이 있어야 비교됨(없으면 고른 때만 보냄 · 지금 값은 null로 가정) — 인자 확인 필요(보기 칸 이름 · 지금 값)
        if (v.tch !== tx(T('강사'))) { const id = v.tch ? this.ttSrvId('stf', v.tch) : ''; if (!v.tch || id) put('강사id', 'staff_id', id || null, idv('강사id')); }
        return J; } };
  }
  // 새 줄 → op create 값(칸 이름은 서버 문서 5-19). 클래스 · 요일 · 시작 · 끝 · 적용 시작은 꼭
  ttSrvMake(v) {
    const wd = '월화수목금토일'.indexOf(v.day) + 1, cid = this.ttSrvId('cls', v.cls), need = [cid ? '' : '클래스', wd ? '' : '요일', v.s ? '' : '시작', v.e ? '' : '끝', v.from ? '' : '적용 시작'].filter(Boolean);
    if (need.length) return { why: '꼭 입력할 칸: ' + need.join(' · ') };
    const o = { class_id: cid, weekday: String(wd), start_time: v.s, end_time: v.e, starts_on: v.from }; if (v.to) o.ends_on = v.to; return { values: o };
  }
  // 만든 뒤 강의실 · 시즌 · 강사 = 칸 edit(서버 문서 판 63 · 67 — 새 줄에는 지금 값이 없어 expect null)
  ttSrvAfter(v, id) {
    const L = [], one = (c, val) => () => this.srvCall({ op: 'edit', src: { t: 'timetables', id, c }, value: val, expect: null });
    if (v.room && this.ttSrvId('room', v.room)) L.push(one('room_id', this.ttSrvId('room', v.room)));
    if (v.sea && this.ttSrvId('sea', v.sea)) L.push(one('season_id', this.ttSrvId('sea', v.sea)));
    if (v.tch && this.ttSrvId('stf', v.tch)) L.push(one('staff_id', this.ttSrvId('stf', v.tch)));
    return L;
  }
  // 캘린더 빠른 추가 · 시즌 복사 같은 다른 입구가 부르는 저장(ttSave): 새 줄(서버 줄 아닌 것)은 같은 만들기로, 휴강 같은 서버에 없는 변경은 막고 알림 — 인자 확인 필요(휴강은 수업 줄 cancelled 칸 — 이 판은 시간표 줄만)
  ttSaveSrv(L) {
    const have = new Set(this.srvRows0().map((x) => 'srv:' + x.row)), N = (L || []).filter((x) => x && !have.has(String(x.k)) && String(x.k).indexOf('srv:') !== 0), sk = (L || []).some((x) => x && String(x.k).indexOf('srv:') === 0 && x.skip && x.skip.length);
    if (sk) { this.notice('휴강은 아직 서버에 저장하지 않습니다'); return; }
    if (!N.length) return;
    const steps = N.map((x) => () => { const v = { cls: this.clsNm(x.cls), sea: this.seaNm(x.season), day: x.day || '', s: String(x.s || '').slice(0, 5), e: String(x.e || '').slice(0, 5), room: x.room || '', tch: x.tch || '', from: this.srvYmd(x.from) || '', to: this.srvYmd(x.to) || '' }, m = this.ttSrvMake(v);
      if (m.why) return Promise.resolve({ ok: false, why: m.why });
      return this.srvCall({ op: 'create', items: [{ t: 'timetables', values: m.values }] }).then((r) => { if (!r.ok) return r; const id = ((r.made || []).find((q) => q.t === 'timetables') || (r.made || [])[0] || {}).id; return this.ttSrvAfter(v, id).reduce((p, f) => p.then((q) => (q && q.ok ? f() : q)), Promise.resolve(r)); }); });
    this.srvSeq(steps, N.length + '줄을 서버에 저장했습니다');
  }
  plPerm() { return undefined; }
  // 시간표 줄 원본(ttL)도 서버 줄로 — 주간 캘린더 · 겹침 계산이 이 줄을 읽음. 클래스 칸 = 클래스 이름(이름 표에 없으면 이름 그대로 나옴)
  ttSrvL() {
    const D = '월화수목금토일', hm = (v) => String(v || '').slice(0, 5);
    return this.srvRows0().map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]);
      return { k: 'srv:' + x.row, br: this.ttSrvBr(C), cls: T('클래스'), season: T('시즌'), day: this.ttSrvDay(C['요일']), s: hm(T('시작')), e: hm(T('끝')), room: T('강의실'), rid: T('강의실') ? 'srv-room:' + T('강의실') : '', tch: T('강사'), from: this.srvYmd(T('적용시작')) || '', to: this.srvYmd(T('적용끝')) || '' }; });
  }
  static { this.srvWrap({ srcData0(o) { return this.ttSrv(); }, ttL(o) { return this.ttSrvL(); },
    srvLoad(o) { return o.call(this).then((r) => (r && r.ok ? this.ttSrvLkLoad().then(() => r) : r)); },
    noticeHook(o, t, undo) { return this.srvPlFlush(t, this.ttSrvCf()); },
    ttSave(o, L) { return this.ttSaveSrv(L); },
    roomList(o) { return this.ttSrvLk('room').map((x) => ({ id: x.id, name: x.name, on: x.on })); }, seaList(o) { return this.ttSrvLk('sea').map((x) => ({ id: x.id, name: x.name })); },
    clsOpts(o) { const B = this.srvBrs(), c = this.state ? this.state.cur : -1, b = c != null && c >= 0 ? B[c] : null; return this.ttSrvLk('cls').filter((x) => !b || (x.bid ? x.bid === b.id : x.br === b.name)).map((x) => x.name); },   /* 줄 추가 창의 클래스 고르기 = 지금 보는 관의 클래스만(클래스목록 '관id' — 서버 판 123: 시간표의 관 = 고른 클래스의 관). 전체 관이면 모두 */ ttTchNames(o) { return this.ttSrvLk('stf').map((x) => x.name); },
    renderVals(o) { return this.srvEmpty(o.call(this)); } }); }
