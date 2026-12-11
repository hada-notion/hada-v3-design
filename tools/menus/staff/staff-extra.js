  // ── 직원 덧붙임(서버 모드 읽기): 입구가 서버 모드로 로그인했으면 줄을 서버 보기('직원목록')에서 읽어 표에 보임(tools/srv-rows.js · 읽기 전용 — 고치기 · 추가는 서버 연결 판에서 따로). 서버 모드가 꺼져 있으면 표시 줄만(원래 시제품과 같음) ──
  srvSlice() { return '직원목록'; }
  srcData0() {
    if (!this.srvOn()) return [];
    return this.srvRows0().map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]);
      return { k0: 'srv:' + x.row, name: T('이름'), status: T('재직상태') || '재직', f: { '역할': T('역할'), '담당 교과': T('담당 교과'), '관': T('관'), '근무 형태': T('근무 형태'), '입사일': this.srvYmd(T('입사일')), ...this.hrsCells(x.hrs) } }; });
  }
  // 근무 시각(서버 판 61 · 읽기): 요일 = 시각이 있는 요일, 출근 · 퇴근 = 요일마다 같으면 그 시각, 다르면 '요일별'(관별 줄이 겹치면 가장 이른 시작 · 가장 늦은 끝)
  hrsCells(h) {
    if (!h || !h.length) return {};
    const D = '일월화수목금토', days = [...new Set(h.map((x) => x.d))].sort((a, b) => a - b), per = days.map((d) => { const L = h.filter((x) => x.d === d); return [L.map((x) => x.s).sort()[0], L.map((x) => x.e).sort().pop()].join('~'); });
    const same = per.every((p) => p === per[0]), c = (s) => String(s || '').slice(0, 5);
    return { '근무 요일': days.map((d) => D[d]).join(' '), '출근': same ? c(per[0].split('~')[0]) : '요일별', '퇴근': same ? c(per[0].split('~')[1]) : '요일별' };
  }

  // ── 직원 대시보드(기획서 10-직원 1-1 · 대표 261211): 탭 = 대시보드 · 직원(표, 상태는 칩). 원천 staff = 표 줄 + 오늘 근무 · 휴가 판정, leaveNow = 승인 휴가(저장 hada-v3-leave, 휴가 화면이 남김) ──
  //   주간 근무표 카드는 공용 캘린더 '직원 × 요일 근무표'가 생기기 전까지 임시 목록(근무 요일 · 시각 글). 범위 scope는 쓰지 않음(직원 대시보드는 원장 · 실장 몫, 강사는 권한 쪽에서 메뉴 자체가 막힘)
  stDays() { return '일월화수목금토'; }
  stLv() { try { const R = this.calLxRows('leavestd'); if (R.length) return R.map((a) => ({ who: a.c0, kind: a.c1, s: a.c2, e: a.c3, st: a.status })); } catch (e) {} try { return (JSON.parse(localStorage.getItem('hada-v3-leave') || '{}').L || []); } catch (e) { return []; } }   /* 휴가 화면 저장(leavestd 줄)을 먼저, 없으면 휴가 화면이 남긴 거울 */
  stOnLeave(who, d) { const dd = (x) => { const m = String(x || '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]).getTime() : null; }, t = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    return this.stLv().find((x) => x.st === '승인' && x.who === who && dd(x.s) != null && dd(x.s) <= t && t <= (dd(x.e) != null ? dd(x.e) : dd(x.s))) || null; }
  stRows(data) { const K = {}; this.PS().cols.forEach((c) => { K[c.name] = c.key; }); const now = new Date(), W = this.stDays()[now.getDay()];
    return (data || []).filter((r) => r && !r.draft && r.name).map((r) => { const g = (c) => String(r[K[c]] == null ? '' : r[K[c]]), days = g('근무 요일') || '월화수목금', lv = this.stOnLeave(r.name, now);
      const today = r.status !== '재직' ? '-' : lv ? '휴가' : days.indexOf(W) >= 0 ? '근무' : '쉼';
      return { name: r.name, 상태: r.status || '재직', 역할: g('역할') || '-', 관: g('관') || '-', 교과: g('담당 교과') || '-', 요일: days, 출근: g('출근') || '-', 퇴근: g('퇴근') || '-', 오늘: today, 입사: g('입사일') || '-' }; }); }
  stDash() {
    const t = (n, k) => ({ n, k: k || 'text' });
    const src = {
      staff: { t: '직원', unit: '명', rows: (data) => this.stRows(data), cols: [{ n: '직원', k: 'text', get: (o) => o.name }, { n: '상태', k: 'opt', get: (o) => o.상태 }, { n: '역할', k: 'opt', get: (o) => o.역할 }, { n: '관', k: 'opt', get: (o) => o.관 }, { n: '오늘', k: 'opt', get: (o) => o.오늘 }, { n: '근무 요일', k: 'text', get: (o) => o.요일 }, { n: '출근', k: 'text', get: (o) => o.출근 }, { n: '퇴근', k: 'text', get: (o) => o.퇴근 }, { n: '입사일', k: 'text', get: (o) => o.입사 }],
        line: { t: '{직원}', s: '{역할} · {근무 요일} {출근}–{퇴근}', b: '{오늘}', dot: '#8DABE8', bBg: '#EFEEEB', bInk: '#2E2D29',
          rules: [{ when: { 오늘: '근무' }, set: { dot: '#1E6B3A', bBg: '#DDF1E3', bInk: '#1E6B3A' } }, { when: { 오늘: '휴가' }, set: { dot: '#C9831A', bBg: '#FBEFD7', bInk: '#8A4A0B' } }] } },
      leaveNow: { t: '오늘 휴가', unit: '명', rows: () => { const now = new Date(); return this.stRows(this.rows()).map((o) => ({ o, lv: this.stOnLeave(o.name, now) })).filter((x) => x.lv).map((x) => ({ name: x.o.name, 종류: x.lv.kind, 기간: String(x.lv.s || '').slice(5) + (x.lv.e && x.lv.e !== x.lv.s ? ' ~ ' + String(x.lv.e).slice(5) : '') })); },
        cols: [{ n: '직원', k: 'text', get: (o) => o.name }, { n: '종류', k: 'opt', get: (o) => o.종류 }, { n: '기간', k: 'text', get: (o) => o.기간 }], line: { t: '{직원}', s: '{기간}', b: '{종류}', dot: '#C9831A', bBg: '#FBEFD7', bInk: '#8A4A0B' } } };
    const cnt = (where) => Object.assign({ src: 'staff', agg: 'count' }, where ? { where } : {});
    return { periods: [], grid: { gap: 16, cardH: 300 }, months: 6, groups: [], tabL: '대시보드', unit: '명', src,
      kpi: [{ t: '재직', span: 6, u: '명', drill: true, now: cnt({ 상태: '재직' }), sub: '입사 예정 {a} · 휴직 {b}', vals: { a: cnt({ 상태: '입사 예정' }), b: cnt({ 상태: '휴직' }) } },
        { t: '오늘 근무', u: '명', drill: true, now: cnt({ 오늘: '근무' }), sub: '재직 중 근무 요일인 사람' },
        { t: '오늘 휴가', u: '명', drill: true, now: { src: 'leaveNow', agg: 'count' }, ink: '#8A4A0B', sub: '승인된 휴가' }],
      cards: [
        { id: 'w1', type: 'cal', grp: 0, span: 3, t: '이번 주 근무', sub: '재직 직원 · 이번 주', view: '근무표', go: [10, 0] },
        { id: 'w2', type: 'list', grp: 0, span: 1, t: '오늘 휴가', sub: '{n}명', max: 6, src: 'leaveNow', none: '오늘 휴가인 직원이 없습니다', go: [10, 1] },
        { id: 'c1', grp: 0, span: 2, t: '역할별 인원', sub: '명 · 재직', x: '역할', src: 'staff', where: { 상태: '재직' }, kinds: ['hbar', 'pie'], kind: 'hbar', pts: { x: '역할' } },
        { id: 'w3', type: 'list', grp: 0, span: 2, t: '곧 입사', sub: '{n}명', max: 6, src: 'staff', where: { 상태: '입사 예정' }, sort: ['직원'], none: '입사 예정인 직원이 없습니다',
          line: { t: '{직원}', s: '{역할} · {입사일}', b: '입사 예정', dot: '#8DABE8', bBg: '#E1EAFB', bInk: '#2349A3' } }] }; }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(); s.stChips = { vals: ['재직', '입사 예정', '휴직', '퇴사'], now: ['재직', '휴직'], view: '직원', label: '상태' }; s.chartTab = '대시보드'; s.noAll = true; s.dash = this.stDash(); const A0 = s.aside || {}; s.aside = Object.assign({}, A0, { tabs: ['정보', '근무'], em: (r, c, tab) => (tab === '근무' ? this.stEm(r) : (A0.em ? A0.em(r, c, tab) : null)) }); s.matrix = this.stMatrix(); return (this._spX = s); }
  // 매트릭스 보기: 줄 = 직원, 열 = 월요일~일요일, 칸 = 출근~퇴근(시간 구간). 읽기 · 쓰기 = 근무일정 줄(hada-v3-shift) 창구 — 같은 요일에 구간이 여러 개면 첫 구간만 보임
  stMatrix() { const O = '월화수목금토일'; return { row: '이름', cols: O.split('').map((d, i) => ({ k: i, h: d + '요일' })), val: 'range', min: '06:00', max: '23:00',
    get: (r, k) => { const x = this.stShOf(r.name).find((y) => y.day === O[k]); return x && x.s && x.e ? x.s + '~' + x.e : ''; },
    set: (r, k, v) => { const L = this.stShOf(r.name).filter((x) => x.day !== O[k]).map((x) => ({ d: x.day, s: x.s, e: x.e })), a = String(v || '').split('~'); if (a.length === 2 && a[0] && a[1]) L.push({ d: O[k], s: a[0], e: a[1] }); this.stHrsSet(r, L); } }; }

  // ── 보조창 '근무' 탭(기획서 10-직원 1-1 5번): 요일별 근무 시각 읽기 목록. 요일별 시각 고치기(반복 행 편집)는 공용 보조창 요구가 풀린 뒤 — 그때까지 값은 표의 근무 요일 · 출근 · 퇴근 칸에서 고침. 서버 모드는 보기 '직원근무시각'(요일 · 시작 · 끝 · 관) 줄 ──
  // 담당 클래스의 시간표(hada-v3-tt) → 요일별 근무 기본 시각: 출근 = 그날 첫 수업 30분 전, 퇴근 = 마지막 수업 30분 뒤(대표 261211). 담당 강사 = hada-v3-clscap, 없으면 클래스 화면 줄의 tch
  stClsHrs(name) { const M = (t) => { const a = String(t || '').split(':'); return a.length > 1 ? Number(a[0]) * 60 + Number(a[1]) : null; }, F = (m) => { m = Math.max(0, Math.min(1439, m)); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
    let T = [], C = {}; try { T = (JSON.parse(localStorage.getItem('hada-v3-tt') || 'null') || {}).L || []; C = JSON.parse(localStorage.getItem('hada-v3-clscap') || '{}') || {}; } catch (e) {}
    const R = (this.calLxRows && this.calLxRows('clsstd')) || [], mine = (k) => { const nm = (this.clsNm ? this.clsNm(k) : k), h = R.find((x) => x && x.name === nm && x.tch); return ((h && h.tch) || (C[k] || {}).tch || '') === name; }, O = {};
    T.forEach((x) => { if (!x || !x.day || !mine(x.cls)) return; const a = M(x.s), b = M(x.e); if (a == null || b == null) return; const o = O[x.day] = O[x.day] || { a, b }; o.a = Math.min(o.a, a); o.b = Math.max(o.b, b); });
    return Object.keys(O).map((d) => ({ d, s: F(O[d].a - 30), e: F(O[d].b + 30), br: '수업 기준' })); }
  // 담당 클래스 수업 줄(요일 · 시각 · 클래스 이름) — 보조창 주간 틀의 배경(읽기 전용)
  stClsBg(name) { let T = [], C = {}; try { T = (JSON.parse(localStorage.getItem('hada-v3-tt') || 'null') || {}).L || []; C = JSON.parse(localStorage.getItem('hada-v3-clscap') || '{}') || {}; } catch (e) {}
    const R = (this.calLxRows && this.calLxRows('clsstd')) || [], mine = (k) => { const nm = (this.clsNm ? this.clsNm(k) : k), h = R.find((x) => x && x.name === nm && x.tch); return ((h && h.tch) || (C[k] || {}).tch || '') === name; };
    return T.filter((x) => x && x.day && x.s && x.e && mine(x.cls)).map((x) => ({ d: x.day, s: String(x.s).slice(0, 5), e: String(x.e).slice(0, 5), t: this.clsNm ? this.clsNm(x.cls) : x.cls })); }
  // ── 근무시각 원본 = 저장 hada-v3-shift(근무일정 줄, 총괄 승인 261211). 이 직원의 줄 읽기 · 쓰기 창구 ──
  // 되돌리기: 저장 바꾸기 전 줄 목록을 되돌리기 판(lx.__sh)에 실어 두었다가 되돌릴 때 이 저장에 되돌림(시간표 lx.__tt 와 같은 방식)
  stShUndoIn() { const X = this.state.lx; if (!X || !X.__sh) return; const L = X.__sh, lx = Object.assign({}, X); delete lx.__sh; this.state.lx = lx; try { localStorage.setItem('hada-v3-shift', JSON.stringify({ v: 1, L })); } catch (e) {} }
  stShAll() { this.stShUndoIn(); let o = null; try { o = JSON.parse(localStorage.getItem('hada-v3-shift') || 'null'); } catch (e) {} return o && o.v === 1 && Array.isArray(o.L) ? o.L.map((x) => Object.assign({}, x)) : []; }
  stShOf(name) { const O = '월화수목금토일'; return this.stShAll().filter((x) => x && x.who === name && x.day).sort((a, b) => O.indexOf(a.day) - O.indexOf(b.day) || String(a.s).localeCompare(String(b.s))); }
  stEm(r) { const em = this.stEm0(r); if (em && em.edit) { em.wk = { days: '월화수목금토일', from: 9, to: 22, snap: 15, rows: () => em.rows(), set: (lines) => this.stHrsSet(r, lines), bg: () => this.stClsBg(r.name) }; } return em; }
  stEm0(r) { const K = {}; this.PS().cols.forEach((c) => { K[c.name] = c.key; }); const D = this.stDays(); let L = [];
    const sx = this.srvOn && this.srvOn() ? (this.state.srvRows || []).find((x) => 'srv:' + x.row === r.k0) : null;
    const SH = sx ? [] : this.stShOf(r.name);
    if (SH.length) L = SH.map((x) => ({ d: x.day, s: x.s, e: x.e, br: '' }));
    else if (sx && sx.hrs && sx.hrs.length) L = sx.hrs.map((h) => ({ d: D[h.d] || '', s: String(h.s || '').slice(0, 5), e: String(h.e || '').slice(0, 5), br: h.br || '' }));
    else if (Array.isArray(r.hrs)) L = r.hrs.map((h) => ({ d: h.d, s: h.s, e: h.e, br: h.br || '' }));
    else { const days = String(r[K['근무 요일']] || '').replace(/[^일월화수목금토]/g, ''), s = r[K['출근']] || '', e = r[K['퇴근']] || ''; if (s && e) L = days.split('').map((d) => ({ d, s, e, br: '' })); }
    if (!L.length) L = this.stClsHrs(r.name);
    L.sort((a, b) => D.indexOf(a.d) - D.indexOf(b.d));
    return { id: 'sthours', pk: this.rowKey(r), t: '근무 시각', unit: '개', kinds: ['list', 'table'], rows: () => L, key: (x) => x.d, none: '아직 정한 근무 시각이 없습니다 — 표의 근무 요일 · 출근 · 퇴근을 채우면 보입니다',
      line: (x) => ({ t: x.d + '요일', s: x.br, b: x.s + '–' + x.e, bBg: '#E1EAFB', bInk: '#2349A3', dot: '#8DABE8' }),
      cols: [{ h: '요일', v: (x) => x.d + '요일', w: '72px' }, { h: '시작', v: (x) => x.s, w: '72px' }, { h: '끝', v: (x) => x.e, w: '72px' }],
      detail: (x) => [['요일', x.d + '요일'], ['시작', x.s], ['끝', x.e]], perm: { add: false, edit: false },
      edit: sx ? undefined : { cols: [{ h: '요일', f: 'd', k: 'sel', opts: D.split('').map((d) => [d, d + '요일']), w: '96px' }, { h: '시작', f: 's', k: 'time', w: '112px' }, { h: '끝', f: 'e', k: 'time', w: '112px' }], set: (lines) => this.stHrsSet(r, lines),
        blank: (lines) => { const CL = this.stClsHrs(r.name), O = '월화수목금토일', used = lines.map((x) => x.d), d = O.split('').find((x) => !used.includes(x)) || '월', last = lines[lines.length - 1] || {}; const c = CL.find((x) => x.d === d); return { d, s: c ? c.s : (last.s || '09:00'), e: c ? c.e : (last.e || '18:00') }; }, max: 7, addT: '요일 추가' } }; }
  // 요일별 시각 저장 → 이 직원의 근무일정 줄(shift)로. 적용 기간(from · to)이 있는 줄은 요일이 겹치지 않으면 보존, 이 창구로 만든 줄은 기간 비움
  stHrsSet(r, lines) { const O = '월화수목금토일', L = (lines || []).filter((x) => x && x.d).map((x) => ({ d: x.d, s: x.s || '', e: x.e || '' })).sort((a, b) => O.indexOf(a.d) - O.indexOf(b.d)), days = L.map((x) => x.d), all = this.stShAll(), before = Object.assign({}, JSON.parse(JSON.stringify(this.state.lx || {})), { __sh: all.map((x) => Object.assign({}, x)) });
    const rest = all.filter((x) => x.who !== r.name), keep = all.filter((x) => x.who === r.name && (x.from || x.to) && !days.includes(x.day));
    const mk = () => 'sh' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), N = L.map((x) => ({ k: mk(), who: r.name, day: x.d, s: x.s, e: x.e, from: '', to: '' }));
    try { localStorage.setItem('hada-v3-shift', JSON.stringify({ v: 1, L: rest.concat(keep, N) })); } catch (e) {} this.setState({ stRev: (this.state.stRev || 0) + 1 }); this.notice((r.name || '직원') + ' 근무 시각을 저장했습니다', before); }

  // 표의 근무 요일 · 출근 · 퇴근 칸 = shift 줄에서 계산한 읽기 전용 요약(줄이 없으면 처음 값 그대로). 출근 = 가장 이른 시작, 퇴근 = 가장 늦은 끝
  plPost(r) { const K = {}; this.PS().cols.forEach((c) => { K[c.name] = c.key; }); if (!r || !r.name) return r; const L = this.stShOf(r.name); if (!L.length) return r; const days = [], q = Object.assign({}, r);
    L.forEach((x) => { if (!days.includes(x.day)) days.push(x.day); }); q[K['근무 요일']] = days.join(''); q[K['출근']] = L.map((x) => x.s).filter(Boolean).sort()[0] || ''; q[K['퇴근']] = L.map((x) => x.e).filter(Boolean).sort().pop() || ''; q.hrs = L.map((x) => ({ d: x.day, s: x.s, e: x.e })); return q; }
  // ── 직원 줄을 공용 저장 hada-v3-staff에 남김(공용 캘린더 직원 주간 근무표가 읽음, 캘린더 세션 요청 261211) — 줄이 변할 때만 씀 ──
  //   { v:1, L:[{ id(줄 열쇠), name, status(재직 · 입사 예정 · 휴직 · 퇴사), role }], 근무시각은 여기 없음 — 원본 = hada-v3-shift(근무일정 줄), names: [재직 강사 이름, 가나다순 — 클래스 담당 강사 칸이 읽음] } · 새로 만드는 중인 줄은 뺌
  plMirror(D) {
    if (typeof localStorage === 'undefined') return; const P = this.PS(); if (P.id !== 'staff') return; const C = {}; P.cols.forEach((c) => { C[c.name] = c.key; });
    const L = (D || []).filter((r) => r && !r.draft && r.name).map((r) => ({ id: String(this.rowKey(r)), name: String(r.name), status: r.status || '재직', role: String(r[C['역할']] || '') }));
    const names = L.filter((x) => x.status === '재직' && x.role === '강사').map((x) => x.name).sort(), j = JSON.stringify({ v: 1, L, names }); if (j === this._stMirJ) return; this._stMirJ = j;
    try { if (localStorage.getItem('hada-v3-staff') !== j) localStorage.setItem('hada-v3-staff', j); } catch (e) {} }
