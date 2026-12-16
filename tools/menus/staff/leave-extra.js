  // ── 휴가 대시보드(기획서 10-직원 1-2 · 대표 261211): 탭 = 대시보드 · 신청(표, 신청 · 승인 · 반려는 상태 칩). 캘린더 탭은 공용 캘린더 '기간 막대 + 반일' 뒤 ──
  //   원천 leave = 표 줄 그대로 + 오늘 · 이번 주 · 이번 달 판정. 연차 사용/잔여 막대는 연차 기준(설정 › 옵션)과 서버 계산 칸이 붙은 뒤(여기서는 승인 휴가 일수 합).
  lvDay(x) { const m = String(x || '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]).getTime() : null; }
  lvRows(data) { const K = {}; this.PS().cols.forEach((c) => { K[c.name] = c.key; }); const n = new Date(), t0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()).getTime(), t7 = t0 + 7 * 86400000, mo = n.getFullYear() * 12 + n.getMonth();
    return (data || []).filter((r) => r && !r.draft && r[K['직원']]).map((r) => { const g = (c) => String(r[K[c]] == null ? '' : r[K[c]]), s = this.lvDay(g('시작일')), e0 = this.lvDay(g('끝일')), e = e0 != null ? e0 : s, ok = r.status === '승인';
      const sd = s != null ? new Date(s) : null;
      return { 직원: g('직원'), 종류: g('종류') || '-', 상태: r.status || '신청', 결재: this.leavePending(r.status || '신청') ? '결재 대기' : '-', 일수: Number(g('일수')) || 0, 결재자: g('결재자') || '-', 시작: g('시작일'), 기간: g('시작일').slice(5) + (g('끝일') && g('끝일') !== g('시작일') ? ' ~ ' + g('끝일').slice(5) : ''),
        오늘: ok && s != null && s <= t0 && t0 <= e ? '오늘 휴가' : '-', 이번주: ok && s != null && e >= t0 && s < t7 ? '이번 주' : '-', 이번달: ok && sd && sd.getFullYear() * 12 + sd.getMonth() === mo ? '이번 달' : '-' }; }); }
  lvDash() {
    const src = { leave: { t: '휴가 신청', unit: '건', rows: (data) => this.lvRows(data), cols: [{ n: '직원', k: 'text', get: (o) => o.직원 }, { n: '종류', k: 'opt', get: (o) => o.종류 }, { n: '상태', k: 'opt', get: (o) => o.상태 }, { n: '결재', k: 'opt', get: (o) => o.결재 }, { n: '일수', k: 'num', u: '일', get: (o) => o.일수 }, { n: '시작', k: 'text', get: (o) => o.시작 }, { n: '기간', k: 'text', get: (o) => o.기간 }, { n: '결재자', k: 'text', get: (o) => o.결재자 }, { n: '오늘', k: 'opt', get: (o) => o.오늘 }, { n: '이번주', k: 'opt', get: (o) => o.이번주 }, { n: '이번달', k: 'opt', get: (o) => o.이번달 }],
      line: { t: '{직원}', s: '{기간} · {일수}일', b: '{종류}', dot: this.dotPal()['주황-진함'], bBg: this.optClr('노랑')[0], bInk: this.optClr('주황')[1] } } };
    const cnt = (where) => Object.assign({ src: 'leave', agg: 'count' }, where ? { where } : {});
    return { periods: [], grid: { gap: 16, cardH: 300 }, months: 6, groups: [], tabL: '현황', unit: '건', src,
      kpi: [{ t: '오늘 휴가', u: '명', drill: true, now: cnt({ 오늘: '오늘 휴가' }), sub: '승인된 휴가' },
        { t: '결재 대기', u: '건', ink: this.optClr('주황')[1], drill: true, now: cnt({ 결재: '결재 대기' }), sub: '승인 · 반려를 기다림', subZero: '대기 중인 신청이 없습니다' },
        { t: '이번 주 휴가', u: '건', drill: true, now: cnt({ 이번주: '이번 주' }), sub: '승인된 휴가' },
        { t: '이번 달 휴가', u: '일', drill: true, now: { src: 'leave', where: { 이번달: '이번 달' }, agg: 'sum', col: '일수' }, sub: '승인된 휴가 일수' }],
      cards: [
        { id: 'l1', type: 'list', grp: 0, span: 4, t: '결재 대기', sub: '{n}건 · 오래된 순', max: 8, src: 'leave', where: { 결재: '결재 대기' }, sort: ['시작'], none: '결재를 기다리는 신청이 없습니다' },
        { id: 'wk2', type: 'cal', grp: 0, span: 4, t: '이번 주 휴가', sub: '승인된 휴가 · 이번 주', view: '주간', src: ['휴가'], max: 4, go: ['직원', '휴가'], none: '이번 주 휴가가 없습니다' },
        { id: 'c1', grp: 0, span: 2, u: '일', t: '직원별 휴가 일수', sub: '일 · 승인', x: '직원', src: 'leave', where: { 상태: '승인' }, kinds: ['hbar', 'bar'], kind: 'hbar', pts: { x: '직원', w: '일수' } },
        { id: 'c2', grp: 0, span: 2, u: '일', t: '종류별 휴가 일수', sub: '일 · 승인', x: '종류', src: 'leave', where: { 상태: '승인' }, kinds: ['pie', 'hbar'], kind: 'pie', pts: { x: '종류', w: '일수' } }] }; }
  // ── 일수 = 서버 계산 칸(읽기 전용, 판 39) — 시제품은 줄마다 lvDays(shift-rule.js) 하나로 셈, 서버 모드면 서버가 준 값 그대로(덮지 않음) ──
  lvK() { const K = {}; this.PS().cols.forEach((c) => { K[c.name] = c.key; }); return K; }
  plPost(r) { const K = this.lvK(); if (!K['일수'] || r.draft) return r; return Object.assign({}, r, { [K['일수']]: String(this.lvDays(r[K['직원']], r[K['종류']], r[K['시작일']], r[K['끝일']])) }); }
  // ── 결재(서버 칸: 상태 · 결재자 · 결재한 때 · 반려 사유) — 상태를 바꾸는 모든 입구(보조창 단추 · 줄 메뉴)가 이 결재 창 하나(lvDecl)로 감: 반려는 사유 필수, 결재자 = 지금 사용자, 결재한 때 = 오늘. 새 줄은 어느 탭에서 추가해도 신청(plAddInit). 되돌리기 = 알림의 되돌리기 ──
  lvNow() { const d = new Date(), f = (n) => String(n).padStart(2, '0'); return d.getFullYear() + '-' + f(d.getMonth() + 1) + '-' + f(d.getDate()); }
  lvDecide(r, to, why) { const K = this.lvK(), key = this.rowKey(r), before = JSON.parse(JSON.stringify(this.state.lx || {})), LX = JSON.parse(JSON.stringify(this.state.lx || {}));
    LX.mv = Object.assign({}, LX.mv || {}, { [key]: to }); LX.ed = Object.assign({}, LX.ed || {}); LX.ed[key] = Object.assign({ name: r.name }, LX.ed[key] || {}, { status: to, [K['결재자']]: this.meName(), [K['결재한 때']]: this.lvNow(), [K['반려 사유']]: to === '반려' ? why : '' });
    this.setState({ lx: LX }); this.notice(String(r[K['직원']] || r.name || '') + ' ' + String(r[K['종류']] || '휴가') + ' 신청을 ' + (to === '승인' ? '승인했습니다' : '반려했습니다'), before); return { ok: 1, fail: [] }; }
  lvDecl(r, to) { const K = this.lvK(), who = String(r[K['직원']] || ''), body = String(r[K['종류']] || '') + ' · ' + String(r[K['시작일']] || '') + (r[K['끝일']] && r[K['끝일']] !== r[K['시작일']] ? ' ~ ' + r[K['끝일']] : '') + ' · ' + String(r[K['일수']] || 0) + '일' + (r[K['사유']] ? ' · 사유 ' + r[K['사유']] : ''), from = r.status && r.status !== '신청' ? ' (지금 ' + r.status + ')' : '';
    if (to === '승인') return () => ({ title: '휴가 승인', whoT: '직원', who: [who], bodyT: '신청' + from, body, lnT: '이 일이 일으키는 것', lines: [{ t: '상태가 승인으로 바뀌고 결재자 ' + this.meName() + ' · 결재한 때 오늘이 남습니다' }, { t: '그 기간이 직원 근무 탭 · 캘린더에서 휴가(비활성)로 보입니다' }], okT: '승인', resultT: (X) => (X.ok ? '승인함' : '승인하지 못함'), ok: () => this.lvDecide(r, '승인', '') });
    return (v) => { const why = String((v && v.why) || '').trim(); return { title: '휴가 반려', whoT: '직원', who: [who], bodyT: '신청' + from, body, fields: [{ id: 'why', label: '반려 사유 (필수)', kind: 'text', v: '' }], okOff: !why ? '반려 사유를 적어 주세요' : '', lnT: '이 일이 일으키는 것', lines: [{ t: '상태가 반려로 바뀌고 결재자 ' + this.meName() + ' · 반려 사유 · 결재한 때가 남습니다' }], okT: '반려', resultT: (X) => (X.ok ? '반려함' : '반려하지 못함'), ok: () => this.lvDecide(r, '반려', why) }; }; }
  lvAct(x, to) { const R0 = (this.rows() || []).find((y) => this.sk(y) === this.sk(x)) || x; this.openConfirm(this.lvDecl(R0, to), '휴가 ' + to); }   /* 단 안 결재 줄 단추(승인 · 반려) = 줄 메뉴와 같은 결재 창 lvDecl */
  lvActOk(x) { this.lvAct(x, '승인'); }
  lvActNo(x) { this.lvAct(x, '반려'); }
  plBtns(r) { if (r.status !== '신청') return []; return [{ id: 'lvOk', t: '승인', confirm: this.lvDecl(r, '승인') }, { id: 'lvNo', t: '반려', confirm: this.lvDecl(r, '반려') }]; }
  plRowMenu(r) { return ['승인', '반려'].filter((t) => t !== r.status).map((t) => ({ label: t + '…', sub: '결재 창', d: 'M5 12h14M12 5l7 7-7 7', pick: () => this.openConfirm(this.lvDecl(r, t), '휴가 ' + t) })); }   /* 줄 메뉴 '○(으)로 이동'(plMove)을 덮음 — 사유 · 결재자 · 결재한 때를 건너뛰는 입구 없음 */
  plAddInit() { return { status: '신청' }; }   /* 반려 · 승인 탭의 + 추가도 신청으로 시작(결재는 결재 창에서만) */
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(); s.stChips = { vals: ['신청', '승인', '반려'], now: ['신청', '승인'], view: '신청', label: '상태' }; s.chartTab = '현황'; s.chartFirst = true; s.noAll = true; s.dash = this.lvDash();
    s.tabs = [{ label: '결재', dash: { cols: 'R', link: { l: '직원', r: '직원' },
      left: { id: 'lv-ask', src: 'screen:leavestd', t: '결재 기다림', unit: '건', kinds: ['list'], sort: '시작일', where: { '상태': '신청' }, acts: [{ t: '승인', go: 'lvActOk' }, { t: '반려', go: 'lvActNo' }], none: '결재 기다리는 신청이 없습니다', line: { t: '{직원}', s: '{종류} · {시작일}' } },
      right: { id: 'lv-cal', src: 'screen:leavestd', t: '휴가 달', unit: '건', kinds: ['cal'], none: '휴가가 없습니다', line: { t: '{직원}', s: '{종류}' },
        cal: { date: '시작일', end: '끝일', dot: { by: '상태', map: { '승인': '파랑', '신청': '회색' }, none: '회색' }, leg: [{ t: '승인', c: '파랑' }, { t: '신청 중', c: '회색' }] } } } }].concat(s.tabs || []);   /* 결재 탭 = 단 1:3(대표 261214 탭 설계 14 1-2): 왼쪽 결재 기다리는 신청 목록 · 오른쪽 휴가 달 캘린더(승인 파랑 · 신청 중 옅게), 서로 안 거름 */
    return (this._spX = s); }
