  // ── 직원 덧붙임(서버 모드 읽기): 입구가 서버 모드로 로그인했으면 줄을 서버 보기('직원목록')에서 읽어 표에 보임(tools/srv-rows.js · 읽기 전용 — 수정 · 추가는 서버 연결 판에서 따로). 서버 모드가 꺼져 있으면 표시 줄만(원래 시제품과 같음) ──
  srvSlice() { return '직원목록'; }
  srvWatch() { return /^staff/; }   // 실시간: 직원 표가 바뀌면 목록을 다시 읽음(staff_hours 포함)
  // 서버 판 61 · 68 근무 시각(읽기, 옛 tools/srv-staff.js에서 옮김 261213): 목록을 읽은 뒤 보기 '직원근무시각'(직원id · 요일 0~6 · 시작 · 끝 · 관 · 적용시작 · 적용끝)을 직원 줄마다 x.hrs로 붙임 — 오늘 적용되는 구간만(한 요일 여러 구간 가능). 서버에 그 보기가 없으면(옛 판) 조용히 건너뜀. 서버 모드가 꺼져 있으면 원래 srvLoad 그대로(srvWrap)
  static { this.srvWrap({ srcData0() { return this.srcDataSrv(); }, srvLoad(o) {
    return o.call(this).then((r) => { if (!r || !r.ok) return r;
      return this.srvCall({ op: 'slice', name: '직원근무시각' }).then((h) => { if (!h || !h.ok) return r;
        const now = new Date(), td = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0'), M = {};
        (h.rows || []).forEach((x) => { const C = x.cells || {}, id = this.srvT(C['직원id']), a0 = this.srvT(C['적용시작']), a1 = this.srvT(C['적용끝']); if (id && !(a0 && a0 > td) && !(a1 && a1 < td)) (M[id] = M[id] || []).push({ d: Number(this.srvT(C['요일'])), s: this.srvT(C['시작']), e: this.srvT(C['끝']), br: this.srvT(C['관']) }); });
        this.setState({ srvRows: (this.state.srvRows || []).map((x) => Object.assign({}, x, { hrs: (M[x.row] || []).sort((a, b) => a.d - b.d || String(a.s).localeCompare(String(b.s))) })) });
        return r; }, () => r); }); } }); }
  srcData0() { return []; }   // 예시 길: 계산 줄 없음 — 서버 길은 위 srvWrap
  srcDataSrv() {
    return this.srvRows0().map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]);
      return { k0: 'srv:' + x.row, name: T('이름'), status: T('재직상태') || '재직', f: { '역할': T('역할'), '담당 영역': T('담당 영역') || T('담당 영역'), '관': T('관'), '근무 형태': T('근무 형태'), '입사일': this.srvYmd(T('입사일')), ...this.hrsCells(x.hrs) } }; });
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
  staffGoTo(o) { o = o || {}; const T = this.TL ? this.TL() : [], ti = (T.find((x) => x[0] === '직원') || [])[1]; const find = () => this.rows().findIndex((x) => (o.key && this.sk(x) === o.key) || (o.name && x.name === o.name));   /* staffOpenGo(core 04) 받는 쪽: 직원 표 → 그 줄 → 보조창 → 탭 이름(없으면 첫 탭) */
    if (ti != null && this.state.stab !== ti) this.setState({ stab: ti }); let i = find(); if (i < 0) { const SC = this.SPEC().stChips; if (SC) { const S = Object.assign({}, this.state.scOn || {}); S[this.keyOf()] = (SC.vals || []).slice(); this.setState({ scOn: S }); i = find(); } } if (i < 0) { this.notice((o.name || '직원') + ' 줄을 찾지 못했습니다'); return; }
    this.setState({ row: i, aside: true, none: false, dtab: 0, ie: null, ed: null, dtabL: o.tab || undefined }); }
  stDays() { return '일월화수목금토'; }
  stLv() { return this.calLeaveL ? this.calLeaveL().map((x) => Object.assign({ st: '승인' }, x)) : []; }   /* 승인된 휴가 = 캘린더 calLeaveL 하나(휴가 화면 저장, mv → ed → 원래) — 미러 hada-v3-leave 안 씀 */
  stOnLeave(who, d) { const dd = (x) => { const m = String(x || '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]).getTime() : null; }, t = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    return this.stLv().find((x) => x.st === '승인' && x.who === who && dd(x.s) != null && dd(x.s) <= t && t <= (dd(x.e) != null ? dd(x.e) : dd(x.s))) || null; }
  stRows(data) { const K = {}; this.PS().cols.forEach((c) => { K[c.name] = c.key; }); const now = new Date(), W = this.stDays()[now.getDay()];
    return (data || []).filter((r) => r && !r.draft && r.name).map((r) => { const g = (c) => String(r[K[c]] == null ? '' : r[K[c]]), days = g('근무 요일') || '월화수목금', lv = this.stOnLeave(r.name, now);
      const today = r.status !== '재직' ? '-' : lv ? '휴가' : days.indexOf(W) >= 0 ? '근무' : '쉼';
      return { name: r.name, 상태: r.status || '재직', 역할: g('역할') || '-', 관: g('관') || '-', 영역: g('담당 영역') || '-', 요일: days, 출근: g('출근') || '-', 퇴근: g('퇴근') || '-', 오늘: today, 입사: g('입사일') || '-' }; }); }
  stDash() {
    const t = (n, k) => ({ n, k: k || 'text' });
    const src = {
      staff: { t: '직원', unit: '명', rows: (data) => this.stRows(data), cols: [{ n: '직원', k: 'text', get: (o) => o.name }, { n: '상태', k: 'opt', get: (o) => o.상태 }, { n: '역할', k: 'opt', get: (o) => o.역할 }, { n: '관', k: 'opt', get: (o) => o.관 }, { n: '오늘', k: 'opt', get: (o) => o.오늘 }, { n: '근무 요일', k: 'text', get: (o) => o.요일 }, { n: '출근', k: 'text', get: (o) => o.출근 }, { n: '퇴근', k: 'text', get: (o) => o.퇴근 }, { n: '입사일', k: 'text', get: (o) => o.입사 }],
        line: { t: '{직원}', s: '{역할} · {근무 요일} {출근}–{퇴근}', b: '{오늘}', dot: '⟦값:파랑-4|글자⟧', bBg: '⟦값:회색-2⟧', bInk: '⟦값:회색-8⟧',
          rules: [{ when: { 오늘: '근무' }, set: { dot: '⟦값:초록-6⟧', bBg: '⟦값:초록-2⟧', bInk: '⟦값:초록-6⟧' } }, { when: { 오늘: '휴가' }, set: { dot: this.dotPal()['주황-진함'], bBg: '⟦값:주황-2⟧', bInk: '⟦값:주황-7⟧' } }] } },
      leaveNow: { t: '오늘 휴가', unit: '명', rows: () => { const now = new Date(); return this.stRows(this.rows()).map((o) => ({ o, lv: this.stOnLeave(o.name, now) })).filter((x) => x.lv).map((x) => ({ name: x.o.name, 종류: x.lv.kind, 기간: String(x.lv.s || '').slice(5) + (x.lv.e && x.lv.e !== x.lv.s ? ' ~ ' + String(x.lv.e).slice(5) : '') })); },
        cols: [{ n: '직원', k: 'text', get: (o) => o.name }, { n: '종류', k: 'opt', get: (o) => o.종류 }, { n: '기간', k: 'text', get: (o) => o.기간 }], line: { t: '{직원}', s: '{기간}', b: '{종류}', dot: this.dotPal()['주황-진함'], bBg: '⟦값:주황-2⟧', bInk: '⟦값:주황-7⟧' } } };
    const cnt = (where) => Object.assign({ src: 'staff', agg: 'count' }, where ? { where } : {});
    return { periods: [], grid: { gap: 16, cardH: 300 }, months: 6, groups: [], tabL: '현황', unit: '명', src,
      kpi: [{ t: '재직', u: '명', drill: true, now: cnt({ 상태: '재직' }), sub: '입사 예정 {a}', vals: { a: cnt({ 상태: '입사 예정' }) } },
        { t: '휴직', u: '명', drill: true, now: cnt({ 상태: '휴직' }), sub: '쉬는 중인 직원', subZero: '휴직 중인 직원이 없습니다' },
        { t: '오늘 근무', u: '명', drill: true, now: cnt({ 오늘: '근무' }), sub: '재직 중 근무 요일인 사람' },
        { t: '오늘 휴가', u: '명', drill: true, now: { src: 'leaveNow', agg: 'count' }, ink: '⟦값:주황-7⟧', sub: '승인된 휴가' }],
      cards: [
        { id: 'w1', type: 'cal', grp: 0, span: 3, t: '이번 주 근무', sub: '재직 직원 · 이번 주', view: '근무표', go: ['직원', '직원'] },
        { id: 'w2', type: 'list', grp: 0, span: 1, t: '오늘 휴가', sub: '{n}명', max: 6, src: 'leaveNow', none: '오늘 휴가인 직원이 없습니다', go: ['직원', '휴가'] },
        { id: 'c1', grp: 0, span: 2, t: '역할별 인원', sub: '명 · 재직', x: '역할', src: 'staff', where: { 상태: '재직' }, kinds: ['hbar', 'pie'], kind: 'hbar', pts: { x: '역할' } },
        { id: 'w3', type: 'list', grp: 0, span: 2, t: '곧 입사', sub: '{n}명', max: 6, src: 'staff', where: { 상태: '입사 예정' }, sort: ['직원'], none: '입사 예정인 직원이 없습니다',
          line: { t: '{직원}', s: '{역할} · {입사일}', b: '입사 예정', dot: '⟦값:파랑-4|글자⟧', bBg: '⟦값:파랑-1|글자⟧', bInk: '⟦값:파랑-7.2|글자⟧' } }] }; }
  /* 직원 개요(대표 261213 · 개요-탭-설계 3장 + 대표 "직원이 담당하는 학생 증감 추세 → 강사 퍼포먼스"): 상태 = 직원 재직 상태(서버 재직상태 칸). 담당 = 클래스 담당 강사(stMineCls) · 수강 중 = 공용 enrOnAt(서버 재원 등록 조건) */
  stOverview() { const T = this.today(), dt = (s) => String(s || '').replace(/-/g, '.'), dd = (s) => { const a = String(s || '').replace(/[./]/g, '-').split('-').map(Number); return a.length === 3 && a[0] ? Math.round((new Date(a[0], a[1] - 1, a[2]) - new Date(T + 'T00:00:00')) / 864e5) : null; };
    const CLx = (r) => this.stMineCls(r.name || ''), f2 = (n) => (n < 10 ? '0' : '') + n, SM = this.stuStMap(), hold = (x) => SM[String(x.stu == null ? '' : x.stu).split('⁣')[0].trim()] === '등록 보류';   /* 등록 보류 = 공용 학생 상태(stuStMap → stuState) — 서버 재원 등록 조건과 같은 수 */
    const stu = (CL, day) => { const M = {}; this.enrAll().filter((x) => CL.indexOf(x.cls) >= 0 && this.enrOnAt(x.s, x.e, x.pz, hold(x), day)).forEach((x) => { (M[x.stu] = M[x.stu] || { name: x.stu, cls: [] }).cls.push(x.cls); }); return Object.keys(M).map((k) => ({ name: k, 반: M[k].cls.join(' · ') })); };
    const months = (n) => { const t = new Date(T + 'T00:00:00'), o = []; for (let i = n - 1; i >= 0; i--) { const a = new Date(t.getFullYear(), t.getMonth() - i + 1, 0), end = i === 0 ? T : a.getFullYear() + '-' + f2(a.getMonth() + 1) + '-' + f2(a.getDate()); o.push({ 월: (a.getMonth() + 1) + '월', end, ym: a.getFullYear() + '-' + f2(a.getMonth() + 1) }); } return o; };
    const flow = (CL, ym) => { const E = this.enrAll().filter((x) => CL.indexOf(x.cls) >= 0), sm = (v) => String(v || '').replace(/[./]/g, '-').slice(0, 7) === ym; return { in: E.filter((x) => sm(x.s)).length, out: E.filter((x) => sm(x.e)).length }; };
    const go = (at, f) => ({ at, f }), cnt = (s, w) => ({ src: s, where: w, agg: 'count' }), L = (id, t, s, sp, none, u) => ({ id, type: 'list', span: sp || 1, h: 'auto', t, sub: '{n}' + (u || ''), max: 8, none, src: s });
    const src = (r) => { const CL = CLx(r), CLF = CL.length ? CL : ['—'];
      return {
        oStu: { t: '담당 반 수강 중 학생', unit: '명', cols: [{ n: '학생', k: 'text', get: (x) => x.name }, { n: '반', k: 'text', get: (x) => x.반 }], rows: () => stu(CL, T), line: { t: '{학생}', s: '{반}' }, go: go('#/클래스/수강학생', [['클래스', '이다', CLF]]) },
        oTr: { t: '담당 학생 추이', unit: '명', cols: [{ n: '월', k: 'text', get: (x) => x.월 }, { n: '수강 중', k: 'num', get: (x) => x.n }, { n: '시작', k: 'num', get: (x) => x.in }, { n: '종료', k: 'num', get: (x) => x.out }], rows: () => months(6).map((m) => Object.assign({ 월: m.월, ym: m.ym, n: stu(CL, m.end).length }, flow(CL, m.ym))) },
        oCls: { t: '담당 반', unit: '개', cols: [{ n: '클래스', k: 'text', get: (x) => x.name }, { n: '수강 중', k: 'num', get: (x) => x.n }, { n: '정원', k: 'num', get: (x) => x.cap }], rows: () => CL.map((c) => ({ name: c, n: this.enrAll().filter((x) => x.cls === c && this.enrOnAt(x.s, x.e, x.pz, hold(x), T)).length, cap: Number((this.scrAdd('clsstd').find((y) => y.name === c) || {}).cap) || 0 })), line: { t: '{클래스}', s: '수강 중 {수강 중} / 정원 {정원}' }, go: go('#/클래스/클래스', [['담당 강사', '이다', r.name]]) },
        oLs: { t: '이번 주 수업', unit: '회', cols: [{ n: '날짜', k: 'date', get: (x) => x.d }, { n: '시간', k: 'text', get: (x) => x.tm }, { n: '반', k: 'text', get: (x) => x.name }], rows: () => this.lsRows((x) => CL.indexOf(x.sb) >= 0, 0, 6), line: { t: '{날짜} {시간}', s: '{반}' }, go: go('#/수업/수업일정', [['클래스', '이다', CLF]]) } }; };
    const head = (r, extra) => { const R = (this.stRows([r]) || [])[0] || {}, CL = CLx(r); return Object.assign({ date: (R.입사 && R.입사 !== '-' ? '입사 ' + dt(R.입사) : ''), next: [R.역할, '담당 반 ' + CL.length + '개', R.오늘 && R.오늘 !== '-' ? '오늘 ' + R.오늘 : ''].filter(Boolean).join(' · '), acts: [{ t: '담당 반', go: go('#/클래스/클래스', [['담당 강사', '이다', r.name]]) }, { t: '수업', go: go('#/수업/수업일정', [['클래스', '이다', CL.length ? CL : ['—']]]) }] }, extra ? extra(R, CL) : {}); };
    const ym = T.slice(0, 7);
    return { state: (r) => r.status || '재직', src,
      color: { '재직': ['⟦값:초록-2⟧', '⟦값:초록-6⟧'], '입사 예정': ['⟦값:파랑-1|글자⟧', '⟦값:파랑-7.2|글자⟧'], '휴직': ['⟦값:주황-2⟧', '⟦값:주황-7⟧'], '퇴사': ['⟦값:회색-2⟧', '⟦값:회색-6⟧'] },
      byState: {
        '재직': { head: (r) => head(r, (R, CL) => (CL.length ? {} : { warn: '담당 반 없음' })),
          kpi: (r) => { const CL = CLx(r), F = flow(CL, ym), net = F.in - F.out; return [{ t: '담당 반 수강 중', u: '명', ink: '⟦값:초록-6⟧', now: cnt('oStu'), sub: '담당 반 ' + CL.length + '개' }, { t: '이번 달 순증', u: '명', now: () => net, sub: '시작 ' + F.in + ' · 종료 ' + F.out }, { t: '이번 주 수업', u: '회', now: cnt('oLs') }, { t: '빈자리', u: '명', now: () => src(r).oCls.rows().reduce((a, x) => a + Math.max(0, x.cap - x.n), 0), sub: '담당 반마다 정원 − 수강 중' }]; },
          cards: [{ id: 'o-tr', type: 'chart', span: 2, t: '담당 학생 추이', sub: '월말 수강 중 · 최근 6개월', src: 'oTr', x: '월', ord: months(6).map((m) => m.월), val: '수강 중', kinds: ['line', 'bar'], kind: 'line' }, { id: 'o-io', type: 'chart', span: 2, t: '달별 시작 · 종료', sub: '담당 반 수강', src: 'oTr', x: '월', ord: months(6).map((m) => m.월), vals: ['시작', '종료'], kinds: ['bar'], kind: 'bar' }, L('o-cls', '담당 반', 'oCls', 2, '담당 반이 없습니다', '개'), L('o-ls', '이번 주 수업', 'oLs', 1, '이번 주 수업이 없습니다', '회'), L('o-stu', '수강 중 학생', 'oStu', 1, '담당 반에 수강 중인 학생이 없습니다', '명')] },
        '입사 예정': { head: (r) => head(r, (R) => { const d = dd(R.입사); return { date: '입사 ' + (d == null ? '' : 'D-' + d + ' · ') + dt(R.입사) }; }),
          kpi: (r) => [{ t: '입사까지', u: '일', ink: '⟦값:파랑-7.2|글자⟧', now: () => Math.max(0, dd(((this.stRows([r]) || [])[0] || {}).입사) || 0) }, { t: '배정 반', u: '개', now: cnt('oCls') }, { t: '이번 주 수업', u: '회', now: cnt('oLs') }, { t: '배정 반 학생', u: '명', now: cnt('oStu') }],
          cards: [L('o-cls', '배정 반', 'oCls', 2, '배정된 반이 없습니다', '개'), L('o-ls', '이번 주 수업', 'oLs', 2, '이번 주 수업이 없습니다', '회')] },
        '휴직': { head: (r) => head(r, (R, CL) => ({ next: '휴직 중 · 담당 반 ' + CL.length + '개 — 이번 주 수업은 대신 맡을 강사가 필요합니다' })),
          kpi: () => [{ t: '대신 맡을 수업', u: '회', ink: '⟦값:주황-7⟧', now: cnt('oLs'), sub: '이번 주' }, { t: '담당 반', u: '개', now: cnt('oCls') }, { t: '담당 반 학생', u: '명', now: cnt('oStu') }],
          cards: [L('o-ls', '대신 맡을 수업', 'oLs', 2, '이번 주 수업이 없습니다', '회'), L('o-cls', '담당 반', 'oCls', 2, '담당 반이 없습니다', '개')] },
        '퇴사': { head: (r) => head(r, (R, CL) => ({ next: '퇴사 · 넘겨야 할 반 ' + CL.length + '개', warn: CL.length ? '담당 강사를 바꿀 반이 있습니다' : '' })),
          kpi: () => [{ t: '넘길 반', u: '개', ink: '⟦값:빨강-7⟧', now: cnt('oCls') }, { t: '담당 반 학생', u: '명', now: cnt('oStu') }, { t: '이번 주 수업', u: '회', now: cnt('oLs') }],
          cards: [L('o-cls', '넘겨야 할 반', 'oCls', 2, '넘길 반이 없습니다', '개'), L('o-stu', '담당 반 학생', 'oStu', 2, '학생이 없습니다', '명')] } } }; }
  stOvEm(r) { const CL = this.stMineCls(r.name || ''); return { t: '개요', id: 'st-ov', kinds: ['list'], kind: 'list', rows: () => [{ k: 's', t: '상태', s: r.status || '재직' }, { k: 'c', t: '담당 반', s: CL.length + '개' }], key: (x) => x.k, line: (x) => ({ t: x.t, s: x.s }), none: '', perm: { add: false, edit: false }, menu: { at: '#/직원/직원', f: [['이름', '이다', r.name || '']], tab: '현황', pd: '개요' } }; }
  /* '성과' 탭(대표 261213 강사 성과 기획) — 강사 줄에만 · 권한 '강사 성과 보기'(meScope): 모두 = 모든 강사 줄 · 자기 것만 = 내 줄 · 없음 = 탭 숨김. 카드 = 강사 성과 화면과 같은 함수(tpCard · teacher-stats.js), 기간 = 이번 달 */
  stPerfOn(r) { if (!r || r.draft || r.c0 !== '강사') return false; const sc = this.meScope('teacher_stats_view', 'teacher_stats_own'); return sc === '모두' || (sc === '자기 것만' && r.name === this.meName()); }
  /* 휴가 탭(대표 261214 탭 설계 14 2장): 재직 · 휴직만 — 입사 예정 · 퇴사는 휴가 기록이 없어 탭을 뺌 */
  stLvTabs(T, r) { const st = r && r.status; return st === '입사 예정' || st === '퇴사' ? T.filter((x) => x !== '휴가') : T; }
  stPerfTabs(T, r) { if (!this.stPerfOn(r)) return T; const o = T.slice(), i = o.indexOf('기록'); o.splice(i < 0 ? o.length : i, 0, '성과'); return o; }
  stPerfBlocks(r, c) { return this.stPerfOn(r) ? this.tpCard(r.name, this.tsMonthP(this.today().slice(0, 7)), c) : { secs: [] }; }
  stRecEm(r) { return { t: '기록', id: 'st-rec', kinds: ['list'], kind: 'list', rows: () => [], key: (x) => x.k, line: (x) => ({ t: x.t }), none: '기록 화면은 준비 중입니다', perm: { add: false, edit: false } }; }   /* 기록 탭 자리(공용 기록 부품이 생기면 연결) */
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(); s.stChips = { vals: ['재직', '입사 예정', '휴직', '퇴사'], now: ['재직', '휴직'], view: '직원', label: '상태' }; s.chartTab = '현황'; s.noAll = true; { const X = ['근무 요일', '출근', '퇴근']; s.xcols = (s.xcols || []).concat((s.cols || []).filter((c) => X.includes(c.name))); s.cols = (s.cols || []).filter((c) => !X.includes(c.name)); (s.cols || []).forEach((c) => { if (c.name === '근무 시간') c.act = (r) => { const kk = (this.PS().cols.find((y) => y.name === '근무 시간') || {}).key, v = String((this.plPost(r) || {})[kk] || ''); this.asideTab(r, Math.max(0, (this.SPEC().aside.tabs(r) || []).indexOf(/^\+/.test(v) ? '근무' : '정보'))); }; }); }   /* 근무 시간 칸 누르기(대표 261213): 비어 있으면('+ 근무 시간 입력') 보조창 근무 탭으로, 값이 있으면 정보 탭 — 기존 act · asideTab 장치만 씀 */   /* 표 칸은 '근무 시간' 읽기 요약 한 칸(대표 261212) — 요일 · 출근 · 퇴근 원값은 표에 안 보이는 칸(캘린더 · 매트릭스가 읽음) */ s.baseTab = '직원 목록'; s.dash = this.stDash(); s.overview = this.stOverview(); const A0 = s.aside || {}; s.aside = Object.assign({}, A0, { embed: Object.assign({}, A0.embed || {}, { '휴가': { id: 'st-lv', src: 'screen:leavestd', where: { '직원': '$row.name' }, t: '휴가', unit: '건', sort: '-시작일', none: '휴가 신청이 없습니다', line: { t: '{종류} · {시작일}', s: '{일수}일 · {사유}', b: '{상태}' } } }), tabs: (r) => this.stPerfTabs(this.stLvTabs(['정보', '개요', '근무', '휴가', '담당'], r), r), tabT: (r, label) => { if (label !== '근무') return ''; const n = r && r.name ? this.stOutN(r.name) : 0; return n ? '근무 · 근무 밖 ' + n : ''; }, em: (r, c, tab) => (tab === '개요' ? this.stOvEm(r) : tab === '근무' ? this.stEm(r) : tab === '담당' ? this.stMineEm(r) : (A0.em ? A0.em(r, c, tab) : null)),
    blocks: (r, c, tab) => (tab === '성과' ? this.stPerfBlocks(r, c) : (A0.blocks ? A0.blocks(r, c, tab) : {})),
    page: { tabs: (r) => this.stPerfTabs(this.stLvTabs(['정보', '개요', '근무', '휴가', '담당', '기록'], r), r), em: (r, c, tab) => (tab === '기록' ? this.stRecEm(r) : this.SPEC().aside.em(r, c, tab)) } });   /* 개별 페이지(대표 261213): 정보 · 개요 · 연결 탭(근무 · 담당) · 기록 */   /* 담당 = 뒤에 붙임(근무 시간 칸 act가 탭 번호 1 = 근무를 씀) */ s.matrix = this.stMatrix(); return (this._spX = s); }
  /* 보조창 '담당' 탭(타고다니기 지도 261213 — 강사 → 반 → 수업 · 학생 길): 칩 클래스 · 수업 · 학생 = 각 메뉴를 이 강사로 거른 것(페이지 = 끼움, 보조창 = 요약). 담당 = 클래스 담당 강사 칸 */
  stMineCls(name) { return this.clsOfTch(name); }   /* 담당 반 = 공용 clsOfTch 하나(수업 287ebc95d — 원천 calLxRows('clsstd') tch → hada-v3-clscap, 열쇠 이름 · k0 · nid) */
  stMineEm(r) { const nm = r.name || '', CL = this.stMineCls(nm), CLF = CL.length ? CL : ['—'], T = this.today ? this.today() : '';   /* 담당 = 클래스 담당 강사 하나(다른 눈 ②) — 칩 페이지 거르기 · 보조창 요약 모두 '클래스 ∈ 담당 반' */
    const enr = () => { const M = {}; this.enrAll().filter((x) => CL.indexOf(x.cls) >= 0 && this.enrOnNow(x.s, x.e, x.pz)).forEach((x) => { (M[x.stu] = M[x.stu] || { k: x.stu, name: x.stu, cls: [] }).cls.push(x.cls); }); return Object.keys(M).map((k) => M[k]); };   /* 담당 반 수강 중 = 학생 하나에 한 줄 · 공용 enrOnNow(서버 재원 등록 조건) — '한눈에' 첫 숫자 '담당 반 수강 중'과 같은 판정 · 같은 수 */
    return this.zoneEm(r, 'emStM', [
      { t: '클래스', at: '#/클래스/클래스', f: ['담당 강사', '이다', nm], unit: '개', rows: () => CL.map((n) => ({ k: n, name: n })), line: (x) => ({ t: x.name, s: this.ttRows((y) => y.cls === x.name && (!y.to || y.to >= T)).map((y) => y.day + ' ' + y.s).join(' · ') }), none: '담당 클래스가 없습니다' },
      { t: '수업', at: '#/수업/수업일정', f: ['클래스', '이다', CLF], rows: () => this.lsRows((x) => CL.indexOf(x.sb) >= 0, 0, 6), line: (x) => ({ t: x.d.slice(5).replace('-', '/') + '(' + x.dw + ') ' + x.tm, s: x.name + (x.room ? ' · ' + x.room : ''), b: x.skip ? '휴강' : '' }), none: '이번 주 담당 수업이 없습니다', note: '오늘부터 7일입니다. 지난 수업 · 출석은 [확대]에서 봅니다.' },
      { t: '학생', at: '#/클래스/수강학생', f: ['클래스', '이다', CLF], unit: '명', rows: enr, line: (x) => ({ t: x.name, s: x.cls.join(' · ') }), none: '담당 반에 수강 중인 학생이 없습니다', note: '담당 반 수강 중(오늘 다니는 등록 — 보류 · 예정 · 종료 빼고)입니다.' }]); }
  // 매트릭스 보기: 줄 = 직원, 열 = 월요일~일요일, 칸 = 출근~퇴근(시간 구간). 읽기 · 쓰기 = 근무일정 줄(hada-v3-shift) 창구 — 같은 요일에 구간이 여러 개면 칸에는 첫 구간만(나머지 구간은 그대로 두고 보조창 근무 탭에서 봄)
  stMatrix() { const O = '월화수목금토일'; return { row: '이름', cols: O.split('').map((d, i) => ({ k: i, h: d + '요일' })), val: 'range', min: '06:00', max: '23:00',
    get: (r, k) => { const x = this.stShPick(r.name, O[k]); return x && x.s && x.e ? x.s + '~' + x.e : ''; },
    set: (r, k, v) => { const all = this.stShAll(), before = this.stShBefore(all), f = this.stShPick(r.name, O[k]), a = String(v || '').split('~'), ok = a.length === 2 && a[0] && a[1];   /* 구간 여러 줄(판 68): 이 칸은 그 요일 오늘 적용 중인 첫 구간 한 줄만 바꿈 · 나머지 구간 · 적용 기간은 그대로 */
      let L = all; if (f) L = ok ? all.map((y) => (y.k === f.k ? Object.assign({}, y, { s: a[0], e: a[1] }) : y)) : all.filter((y) => y.k !== f.k); else if (ok) L = all.concat([{ k: 'sh' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), who: r.name, day: O[k], s: a[0], e: a[1], from: '', to: '' }]); else return;
      { const bad = this.shRuleAll(L, all); if (bad) { this.flash(bad.t); return; } }   /* 공용 근무 줄 검사 — 걸리면 저장하지 않음 */
      this.shSave(L); this.setState({ stRev: (this.state.stRev || 0) + 1 }); this.notice((r.name || '직원') + ' 근무 시각을 저장했습니다', before); } }; }

  // ── 보조창 '근무' 탭(기획서 10-직원 1-1 5번): 요일별 근무 시각 읽기 목록. 요일별 시각 수정(반복 행 편집)는 공용 보조창 요구가 풀린 뒤 — (대표 261212: 이 탭의 주간 격자가 근무 시각을 고치는 한 곳 — 표의 '근무 시간' 칸은 읽기 요약). 서버 모드는 보기 '직원근무시각'(요일 · 시작 · 끝 · 관) 줄 ──
  // 담당 클래스의 시간표(hada-v3-tt) → 요일별 근무 기본 시각: 출근 = 그날 첫 수업 30분 전, 퇴근 = 마지막 수업 30분 뒤(대표 261211). 담당 강사 = 공용 clsTch 하나(클래스 화면 줄 tch → hada-v3-clscap)
  stClsHrs(name) { const M = (t) => { const a = String(t || '').split(':'); return a.length > 1 ? Number(a[0]) * 60 + Number(a[1]) : null; }, F = (m) => { m = Math.max(0, Math.min(1439, m)); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
    let T = []; try { T = (JSON.parse(localStorage.getItem('hada-v3-tt') || 'null') || {}).L || []; } catch (e) {}
    const mine = (k) => this.clsTch(k) === name, O = {};
    T.forEach((x) => { if (!x || !x.day || !mine(x.cls)) return; const a = M(x.s), b = M(x.e); if (a == null || b == null) return; const o = O[x.day] = O[x.day] || { a, b }; o.a = Math.min(o.a, a); o.b = Math.max(o.b, b); });
    return Object.keys(O).map((d) => ({ d, s: F(O[d].a - 30), e: F(O[d].b + 30), br: '수업 기준' })); }
  // 담당 클래스 수업 줄(요일 · 시각 · 클래스 이름) — 보조창 주간 틀의 배경(읽기 전용)
  stClsBg(name) { let T = []; try { T = (JSON.parse(localStorage.getItem('hada-v3-tt') || 'null') || {}).L || []; } catch (e) {}
    const mine = (k) => this.clsTch(k) === name;
    const SN = this.stShNow(name), tm = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? +m[1] * 60 + +m[2] : null; };
    return T.filter((x) => x && x.day && x.s && x.e && mine(x.cls)).map((x) => { const a = tm(x.s), b = tm(x.e), inside = (SN[x.day] || []).some((g) => g[0] <= a && b <= g[1]);   /* 구간 여러 줄(판 68): 그날 오늘 적용 중인 구간을 합친 범위 안이면 근무 안 */ return { d: x.day, s: String(x.s).slice(0, 5), e: String(x.e).slice(0, 5), t: this.clsNm ? this.clsNm(x.cls) : x.cls, out: !inside }; }); }
  // 근무 시간 밖에 걸린 수업 건수(대표 261212 — 막지 않고 알림만. 일정 · 할일은 세지 않음). 근무 줄이 하나도 없으면 0(근무 시간 확인 전)
  stOutN(name) { if (!this.stShOf(name).length) return 0; return this.stClsBg(name).filter((x) => x.out).length; }
  // ── 근무시각 원본 = 저장 hada-v3-shift(근무일정 줄, 총괄 승인 261211). 이 직원의 줄 읽기 · 쓰기 창구 ──
  // 되돌리기 = 공용 꾸러미(undoPut · undoTake, 열쇠 __sh — 근무일정 화면과 같은 열쇠): 저장 바꾸기 전 줄 목록을 꾸러미에 싣고, 되돌릴 때 꺼내 저장에 되돌림
  stShBefore(all) { return (this.undoPut(JSON.parse(JSON.stringify(this.state.lx || {})), '__sh', (all || []).map((x) => Object.assign({}, x))) || {}).undo; }
  stShUndoIn() { const L = this.undoTake('__sh'); if (L) this.shSave(L); }   /* 근무 저장 = 공용 shSave(shift-rule.js) 하나 */
  stShAll() { this.stShUndoIn(); return this.shL(); }
  stShOf(name) { const O = '월화수목금토일'; return this.stShAll().filter((x) => x && x.who === name && x.day).sort((a, b) => O.indexOf(a.day) - O.indexOf(b.day) || String(a.s).localeCompare(String(b.s))); }
  stEm(r) { const em = this.stEm0(r); if (em && em.edit) { em.cw = { who: r.name, timeOnly: true, act: {}, ovName: '수업', overlay: () => this.stOvLines(r.name), note: this.stOutN(r.name) ? '근무 시간 밖 수업 ' + this.stOutN(r.name) + '건 — 근무 시간을 조정할 수 있습니다(막지는 않습니다).' : '', addOn: true, addT: '근무 추가', add: () => this.openConfirm(this.stShDecl(r, null), '근무 추가'), pick: (x) => this.openConfirm(this.stShDecl(r, x && x.key), '근무 수정') }; } return em; }   /* 근무 탭 = 캘린더 주간 부품 + 이 직원 필터(대표 261213 — 근무일정과 같은 모습). 블록 누르기 = 근무 줄 편집 창, + 근무 추가 = 새 줄 창. 끌어 추가 격자(wk)는 쓰지 않음 */
  // 이 직원의 수업(담당 클래스 × 시간표)을 날짜 줄로 펼친 읽기 전용 겹침(오늘 -60 ~ +120일) — 근무 밖은 주황(부품 기본색), 근무 안은 파랑. 직원 필터는 부품이 안 거니 여기서 이 직원 것만
  stOvLines(name) { const B = this.stClsBg(name); if (!B.length) return []; const DW = '일월화수목금토', n0 = new Date(), T = new Date(n0.getFullYear(), n0.getMonth(), n0.getDate()), hm = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? +m[1] + (+m[2]) / 60 : null; }, out = [];
    for (let o = -60; o <= 120; o++) { const d = new Date(T.getFullYear(), T.getMonth(), T.getDate() + o); B.forEach((x) => { if (x.d !== DW[d.getDay()]) return; const s = hm(x.s), e = hm(x.e); if (s == null || e == null || e <= s) return; out.push(x.out ? { t: '근무 밖 · ' + x.t, d0: d, s, e } : { t: x.t, d0: d, s, e, c: ['⟦값:파랑-2|글자⟧', '⟦값:파랑-7.2|글자⟧'] }); }); }
    return out; }
  // 근무 줄 검사 = 공용 shRule(shift-rule.js — 근무일정 화면과 같은 함수 · 서버 판 68과 같은 문구)
  // 오늘 적용 중인 이 직원의 그 요일 첫 구간(시작 순) — 매트릭스 칸이 보이고 고치는 줄. 지난 · 앞으로 올 구간은 칸에 안 나옴(보조창 근무 탭에서)
  stShPick(name, day) { const T = this.today(), d = (v) => this.shRuleD(v); return this.stShOf(name).find((y) => y.day === day && (!d(y.from) || d(y.from) <= T) && (!d(y.to) || T <= d(y.to))) || null; }
  // 오늘 적용 중인 이 직원 근무 구간을 요일별로 합친 것(맞닿거나 겹치면 하나로) — 근무 밖 수업 판정용 { 월: [[시작분, 끝분], ...] }
  stShNow(name) { const tm = (t) => { const a = String(t || '').split(':'); return a.length > 1 && a[0] !== '' ? Number(a[0]) * 60 + Number(String(a[1]).slice(0, 2)) : null; }, T = this.today(), d = (v) => String(v || '').split('.').join('-'), O = {};
    this.stShOf(name).filter((h) => (!d(h.from) || d(h.from) <= T) && (!d(h.to) || T <= d(h.to))).forEach((h) => { const a = tm(h.s), b = tm(h.e); if (a == null || b == null || b <= a) return; (O[h.day] = O[h.day] || []).push([a, b]); });
    Object.keys(O).forEach((k) => { const A = O[k].sort((p, q) => p[0] - q[0]), M = []; A.forEach((g) => { const t = M[M.length - 1]; if (t && g[0] <= t[1]) t[1] = Math.max(t[1], g[1]); else M.push(g.slice()); }); O[k] = M; }); return O; }
  // 근무 줄 한 줄 편집 · 추가 창(근무일정 화면과 같은 줄 단위: 요일 · 출근 · 퇴근 · 적용 시작 · 적용 끝). key 없으면 새 줄. 저장 = hada-v3-shift, 되돌리기 = lx.__sh
  stShDecl(r, key) { const O = '월화수목금토일', all0 = this.stShAll(), cur = key ? all0.find((x) => x.k === key) : null;
    return (v) => { const f = Object.assign({ d: cur ? cur.day : '월', s: cur ? cur.s : '13:00', e: cur ? cur.e : '22:00', from: cur ? cur.from || '' : '', to: cur ? cur.to || '' : '', del: '유지' }, v || {}), del = f.del === '삭제', bad = del ? '' : this.shRule({ k: key, who: r.name, day: f.d, s: f.s, e: f.e, from: f.from, to: f.to }, all0);   /* 공용 근무 줄 검사(서버 판 68 문구 그대로) */
      return { title: (cur ? '근무 수정 · ' : '근무 추가 · ') + (r.name || ''), okT: del ? '삭제' : cur ? '수정' : '추가', okOff: bad || '',
        fields: [{ id: 'd', label: '요일', kind: 'sel', v: f.d, opts: O.split('').map((d) => ({ v: d, t: d + '요일' })) }, { id: 's', label: '출근', kind: 'time', v: f.s }, { id: 'e', label: '퇴근', kind: 'time', v: f.e }, { id: 'from', label: '적용 시작(비우면 처음부터)', kind: 'date', v: f.from }, { id: 'to', label: '적용 끝(비우면 계속)', kind: 'date', v: f.to }].concat(cur ? [{ id: 'del', label: '이 근무 줄', kind: 'sel', v: f.del, opts: [{ v: '유지', t: '유지' }, { v: '삭제', t: '삭제' }] }] : []),
        lnT: '이 일이 일으키는 것', lines: [{ t: del ? (r.name || '') + ' ' + f.d + '요일 근무 줄이 사라집니다' : (r.name || '') + ' · 매주 ' + f.d + '요일 ' + f.s + '–' + f.e }],
        ok: () => { const before = this.stShBefore(all0); let L = all0.map((x) => Object.assign({}, x));
          if (cur && del) L = L.filter((x) => x.k !== key); else if (cur) L = L.map((x) => (x.k === key ? Object.assign({}, x, { day: f.d, s: f.s, e: f.e, from: f.from || '', to: f.to || '' }) : x)); else L.push({ k: 'sh' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), who: r.name, day: f.d, s: f.s, e: f.e, from: f.from || '', to: f.to || '' });
          this.shSave(L); this.setState({ stRev: (this.state.stRev || 0) + 1 }); this.notice((r.name || '직원') + ' 근무 줄을 ' + (cur && del ? '삭제했습니다' : cur ? '수정했습니다' : '추가했습니다'), before); return { ok: 1, fail: [] }; } }; }; }
  stEm0(r) { const K = {}; this.PS().cols.forEach((c) => { K[c.name] = c.key; }); const D = this.stDays(); let L = [];
    const sx = (this.state.srvRows || []).find((x) => 'srv:' + x.row === r.k0) || null;   /* 서버 줄(srv:) 은 서버 길에서만 생김 */
    const SH = sx ? [] : this.stShOf(r.name);
    if (SH.length) L = SH.map((x) => ({ d: x.day, s: x.s, e: x.e, br: '' }));
    else if (sx && sx.hrs && sx.hrs.length) L = sx.hrs.map((h) => ({ d: D[h.d] || '', s: String(h.s || '').slice(0, 5), e: String(h.e || '').slice(0, 5), br: h.br || '' }));
    else if (Array.isArray(r.hrs)) L = r.hrs.map((h) => ({ d: h.d, s: h.s, e: h.e, br: h.br || '' }));
    else { const days = String(r[K['근무 요일']] || '').replace(/[^일월화수목금토]/g, ''), s = r[K['출근']] || '', e = r[K['퇴근']] || ''; if (s && e) L = days.split('').map((d) => ({ d, s, e, br: '' })); }
    if (!L.length) L = this.stClsHrs(r.name);
    L.sort((a, b) => D.indexOf(a.d) - D.indexOf(b.d));
    return { id: 'sthours', pk: this.rowKey(r), t: '근무 시각', unit: '개', kinds: ['list', 'table'], rows: () => L, key: (x) => x.d, none: '아직 정한 근무 시각이 없습니다 — 표의 근무 요일 · 출근 · 퇴근을 채우면 보입니다',
      line: (x) => ({ t: x.d + '요일', s: x.br, b: x.s + '–' + x.e, bBg: '⟦값:파랑-1|글자⟧', bInk: '⟦값:파랑-7.2|글자⟧', dot: '⟦값:파랑-4|글자⟧' }),
      cols: [{ h: '요일', v: (x) => x.d + '요일', w: '72px' }, { h: '시작', v: (x) => x.s, w: '72px' }, { h: '끝', v: (x) => x.e, w: '72px' }],
      detail: (x) => [['요일', x.d + '요일'], ['시작', x.s], ['끝', x.e]], perm: { add: false, edit: false },
      edit: sx ? undefined : { cols: [{ h: '요일', f: 'd', k: 'sel', opts: D.split('').map((d) => [d, d + '요일']), w: '96px' }, { h: '시작', f: 's', k: 'time', w: '112px' }, { h: '끝', f: 'e', k: 'time', w: '112px' }], set: (lines) => this.stHrsSet(r, lines),
        blank: (lines) => { const CL = this.stClsHrs(r.name), O = '월화수목금토일', used = lines.map((x) => x.d), d = O.split('').find((x) => !used.includes(x)) || '월', last = lines[lines.length - 1] || {}; const c = CL.find((x) => x.d === d); return { d, s: c ? c.s : (last.s || '09:00'), e: c ? c.e : (last.e || '18:00') }; }, max: 7, addT: '요일 추가' } }; }
  // 요일별 시각 저장 → 이 직원의 근무일정 줄(shift)로. 적용 기간(from · to)이 있는 줄은 요일이 겹치지 않으면 보존, 이 창구로 만든 줄은 기간 비움
  stHrsSet(r, lines) { const O = '월화수목금토일', L = (lines || []).filter((x) => x && x.d).map((x) => ({ d: x.d, s: x.s || '', e: x.e || '' })).sort((a, b) => O.indexOf(a.d) - O.indexOf(b.d)), days = L.map((x) => x.d), all = this.stShAll(), before = this.stShBefore(all);
    const rest = all.filter((x) => x.who !== r.name), keep = all.filter((x) => x.who === r.name && (x.from || x.to));   /* 구간 여러 줄(판 68): 적용 기간이 있는 줄은 요일과 상관없이 모두 보존(요일 열쇠로 버리지 않음) — 이 편집기는 지금 근무 탭이 캘린더 부품(cw)이라 화면에서 닿지 않음 */
    const mk = () => 'sh' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), N = L.map((x) => ({ k: mk(), who: r.name, day: x.d, s: x.s, e: x.e, from: '', to: '' })), L2 = rest.concat(keep, N);
    { const bad = this.shRuleAll(L2, all); if (bad) { this.flash(bad.t); return; } void days; }
    this.shSave(L2); this.setState({ stRev: (this.state.stRev || 0) + 1 }); this.notice((r.name || '직원') + ' 근무 시각을 저장했습니다', before); }

  // 표의 근무 요일 · 출근 · 퇴근 칸 = shift 줄에서 계산한 읽기 전용 요약(줄이 없으면 처음 값 그대로). 출근 = 가장 이른 시작, 퇴근 = 가장 늦은 끝
  // 근무 시간 한 칸(읽기 요약, 대표 261213): 요일만 — 이어진 요일은 '월~금', 아니면 '월·수·금'. 시각 · 구간은 보조창 근무 탭 격자에서 봄. 비면 '+ 근무 시간 입력'
  stHrsSum(lines) { const O = '월화수목금토일', L = (lines || []).filter((x) => x && x.d && x.s && x.e); const ix = [...new Set(L.map((x) => O.indexOf(x.d)).filter((i) => i >= 0))].sort((a, b) => a - b); if (!ix.length) return '+ 근무 시간 입력'; const runs = []; ix.forEach((i) => { const t = runs[runs.length - 1]; if (t && t[1] === i - 1) t[1] = i; else runs.push([i, i]); }); return runs.map(([a, b]) => (b - a >= 2 ? O[a] + '~' + O[b] : O.slice(a, b + 1).split('').join('·'))).join('·'); }
  plPost(r) { const K = {}; this.PS().cols.forEach((c) => { K[c.name] = c.key; }); if (!r || !r.name) return r; const L = this.stShOf(r.name); if (!L.length) { const d0 = String(r[K['근무 요일']] || '').replace(/[^월화수목금토일]/g, ''); return K['근무 시간'] ? Object.assign({}, r, { [K['근무 시간']]: d0 && r[K['출근']] && r[K['퇴근']] ? this.stHrsSum(d0.split('').map((d) => ({ d, s: r[K['출근']], e: r[K['퇴근']] }))) : '+ 근무 시간 입력' }) : r; } const days = [], q = Object.assign({}, r); { const n = this.stOutN(r.name); q[K['근무 시간']] = this.stHrsSum(L.map((x) => ({ d: x.day, s: x.s, e: x.e }))) + (n ? ' · 근무 밖 수업 ' + n : ''); }
    L.forEach((x) => { if (!days.includes(x.day)) days.push(x.day); }); q[K['근무 요일']] = days.join(''); q[K['출근']] = L.map((x) => x.s).filter(Boolean).sort()[0] || ''; q[K['퇴근']] = L.map((x) => x.e).filter(Boolean).sort().pop() || ''; q.hrs = L.map((x) => ({ d: x.day, s: x.s, e: x.e })); return q; }
  // ── 직원 줄을 공용 저장 hada-v3-staff에 남김(공용 캘린더 직원 주간 근무표가 읽음, 캘린더 세션 요청 261211) — 줄이 변할 때만 씀 ──
  //   { v:1, L:[{ id(줄 열쇠), name, status(재직 · 입사 예정 · 휴직 · 퇴사), role }], 근무시각은 여기 없음 — 원본 = hada-v3-shift(근무일정 줄), names: [재직 강사 이름, 가나다순 — 클래스 담당 강사 칸이 읽음] } · 새로 만드는 중인 줄은 뺌
  plMirror(D) {
    if (typeof localStorage === 'undefined') return; const P = this.PS(); if (P.id !== 'staff') return; const C = {}; P.cols.forEach((c) => { C[c.name] = c.key; });
    const L = (D || []).filter((r) => r && !r.draft && r.name).map((r) => ({ id: String(this.rowKey(r)), name: String(r.name), status: r.status || '재직', role: String(r[C['역할']] || '') }));
    const names = L.filter((x) => x.status === '재직' && x.role === '강사').map((x) => x.name).sort(), j = JSON.stringify({ v: 1, L, names }); if (j === this._stMirJ) return; this._stMirJ = j;
    try { if (localStorage.getItem('hada-v3-staff') !== j) localStorage.setItem('hada-v3-staff', j); } catch (e) {} }
