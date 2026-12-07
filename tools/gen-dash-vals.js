  // ── 대시보드 값 (tools/gen-dash.cjs) — 운영 > 홈(0,0) · 재무 > 손익(4,2) ──
  // 홈은 표 예시(db-specs.cjs, 생성 때 넣음)에서 그대로 셈 — 표를 고치면 다시 생성하면 따라감
  DB() { return __DB__; }
  dbRows(id) { const d = this.DB()[id]; return d.rows.map((r) => Object.assign({ name: r[0], status: r[1] }, Object.fromEntries(d.cols.map((c, j) => [c, r[j + 2]])))); }
  today() { const t = new Date(), p = (x) => String(x).padStart(2, '0'); return t.getFullYear() + '-' + p(t.getMonth() + 1) + '-' + p(t.getDate()); }
  goTo(rs, ss) { return (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ rs, ss }); }; }
  md(d) { if (!d) return ''; const p = d.split('-'); return (+p[1]) + '/' + (+p[2]); }
  dayTag(d) { const T = this.today(); if (!d) return ''; if (d === T) return '오늘'; const t = new Date(T), x = new Date(d), n = Math.round((x - t) / 864e5); if (n === 1) return '내일'; if (n === -1) return '어제'; return this.md(d); }
  man(n) { n = Math.round(n); if (n >= 10000) { const e = Math.floor(n / 10000), r = n % 10000; return e + '억' + (r ? ' ' + r.toLocaleString() + '만' : ''); } return n.toLocaleString() + '만'; }
  row(o) { return Object.assign({ cbOn: false, done: false, toggle: () => {}, cbLine: '#8A877F', cbBg: '#FFFFFF', cbTick: 0, dot: '#2F4FA8', strike: 'none', ink: '#1F1E1B', tag: '', tagBg: '#EFEEEB', tagInk: '#2E2D29' }, o); }
  homeVals() {
    const S = this.state, T = this.today(), hd = S.hd || {};
    const fee = this.dbRows('fee'), unpaid = fee.filter((r) => r.status === '미납'), won = (x) => Number(String(x || '0').replace(/[^0-9]/g, ''));
    const unpaidSum = unpaid.reduce((a, r) => a + won(r['청구액']), 0);
    const lessons = this.dbRows('lesson').filter((r) => r.status === '예정').sort((a, b) => (a['날짜'] + a['시간']).localeCompare(b['날짜'] + b['시간']));
    const mk = this.dbRows('makeup'), todo = this.dbRows('todo').filter((r) => r.status !== '완료');
    const v = {};
    v.stats = [
      { label: '재원생', val: '4', unit: '명', sub: '신규문의 1 · 수강 예정 1', go: '학생 보기', pick: this.goTo(1, 0) },
      { label: '예정 수업', val: String(lessons.length), unit: '회', sub: '휴강 ' + this.dbRows('lesson').filter((r) => r.status === '휴강').length + '회', go: '수업 보기', pick: this.goTo(2, 0) },
      { label: '보강 배정 전', val: String(mk.filter((r) => r.status === '배정 전').length), unit: '건', sub: '배정됨 ' + mk.filter((r) => r.status === '배정됨').length + '건', go: '보강 보기', pick: this.goTo(2, 2), ink: '#8A4A0B' },
      { label: '미납 수강료', val: (unpaidSum / 10000).toLocaleString(), unit: '만원', sub: unpaid.length + '건 · ' + unpaid.map((r) => r['학생']).join(', '), go: '수강료 보기', pick: this.goTo(4, 0), ink: '#9B2C20' }
    ].map((c) => Object.assign({ ink: '#1F1E1B', cur: 'pointer' }, c));
    v.lessonsToday = lessons.map((r) => this.row({ title: r['클래스'], sub: r['시간'] + ' · ' + r['강사'] + ' · 출석 미체크', tag: this.dayTag(r['날짜']), tagBg: r['날짜'] === T ? '#E1EAFB' : '#EFEEEB', tagInk: r['날짜'] === T ? '#2349A3' : '#2E2D29', pick: this.goTo(2, 1) }));
    v.todos = todo.map((r) => { const done = !!hd[r.name]; return this.row({ cbOn: true, done, title: r.name, sub: r['담당'] + (r['관련 학생'] ? ' · ' + r['관련 학생'] : '') + ' · ' + r.status, tag: '마감 ' + this.dayTag(r['마감일']), tagBg: r['우선순위'] === '높음' ? '#FDEBD9' : '#EFEEEB', tagInk: r['우선순위'] === '높음' ? '#8A4A0B' : '#2E2D29', dot: done ? '#C9C6BF' : (r['우선순위'] === '높음' ? '#C9721A' : '#2F4FA8'), strike: done ? 'line-through' : 'none', ink: done ? '#8A877F' : '#1F1E1B', cbLine: done ? '#2F4FA8' : '#8A877F', cbBg: done ? '#2F4FA8' : '#FFFFFF', cbTick: done ? 1 : 0,
      toggle: (e) => { if (e && e.stopPropagation) e.stopPropagation(); const h = Object.assign({}, this.state.hd || {}); h[r.name] = !h[r.name]; this.setState({ hd: h }); }, pick: this.goTo(0, 2) }); });
    v.consults = this.dbRows('consult').filter((r) => r.status !== '완료').sort((a, b) => a['날짜'].localeCompare(b['날짜'])).map((r) => this.row({ title: r.name, sub: r['학생'] + ' ' + r['대상'] + ' · ' + r['방식'] + ' · ' + r['상담자'], tag: r.status === '후속 필요' ? '후속 필요' : this.dayTag(r['날짜']), tagBg: r.status === '후속 필요' ? '#FDEBD9' : '#EFEEEB', tagInk: r.status === '후속 필요' ? '#8A4A0B' : '#2E2D29', pick: this.goTo(1, 2) }));
    const C = [];
    this.dbRows('sends').filter((r) => r.status === '실패').forEach((r) => C.push(this.row({ title: '발송 실패 · ' + r.name, sub: r['받는 사람'] + ' · ' + r['종류'] + ' · ' + this.md(r['보낸 날']), tag: '다시 보내기', tagBg: '#FBE4E1', tagInk: '#9B2C20', dot: '#9B2C20', pick: this.goTo(1, 4) })));
    this.dbRows('report').filter((r) => r.status === '확인 대기').forEach((r) => C.push(this.row({ title: '보고서 확인 대기 · ' + r.name, sub: r['작성자'] + ' 작성', tag: '확인', pick: this.goTo(1, 3) })));
    this.dbRows('leave').filter((r) => r.status === '신청').forEach((r) => C.push(this.row({ title: '휴가 신청 · ' + r.name, sub: r['종류'] + ' ' + r['일수'] + '일 · 결재 ' + r['결재자'], tag: '결재', pick: this.goTo(5, 1) })));
    this.dbRows('exam').filter((r) => r.status === '채점 중').forEach((r) => C.push(this.row({ title: '채점 중 · ' + r.name, sub: r['대상 클래스'] + ' · 응시 ' + r['응시'], tag: '성적 넣기', pick: this.goTo(3, 4) })));
    v.checks = C;
    ['lessonsToday', 'todos', 'consults', 'checks'].forEach((k) => { v[k + 'Empty'] = !v[k].length; });
    v.goLesson = this.goTo(2, 0); v.goTodo = this.goTo(0, 2); v.goConsult = this.goTo(1, 2); v.goChecks = this.goTo(1, 4);
    return v;
  }
  // 손익(예시 숫자, 만원) — 공용 차트 카드(C-S09 · C-P09 꼴). 그림은 tools/pnl-charts.cjs가 미리 그려 둠
  pnlVals() {
    const S = this.state, per = S.per || 0, R = __PNL__, K = R.kpi[per], v = {}, n0 = (x) => Math.round(x).toLocaleString('ko-KR');
    const PAL = [['파랑', '#8DABE8'], ['주황', '#E9A663'], ['초록', '#7BC495'], ['보라', '#B79BE2'], ['청록', '#6FC2BB'], ['분홍', '#E58AB0'], ['노랑', '#E3C65C'], ['빨강', '#E58C82'], ['갈색', '#B79A7C'], ['회색', '#B7B5AE']];
    const dl = (now, prev, good) => { if (!prev && prev !== 0) return null; const d = now - prev; return { t: (d > 0 ? '▲ ' : d < 0 ? '▼ ' : '– ') + '지난달보다 ' + (d > 0 ? '+' : '') + n0(d) + '만원', ink: d === 0 ? '#6B6962' : (d > 0) === good ? '#1E6B3A' : '#9B2C20' }; };
    const P = K.prev, avg = (x) => '월평균 ' + n0(x / 12) + '만원';
    const mk = (label, val, d, extra) => Object.assign({ label, val: n0(val), fs: 32, us: 14, ink: '#1F1E1B', delta: d ? d.t : '', dInk: d ? d.ink : '#6B6962', go: '', pick: () => {}, cur: 'default', sp0: false, sp1: false, sp2: false }, extra);
    v.kpis = [
      mk('매출', K.rev, P ? dl(K.rev, P.rev, true) : { t: avg(K.rev), ink: '#6B6962' }, { fs: 48, us: 18, sp0: per === 0, sp1: per === 1, sp2: per === 2, go: '수강료 보기', pick: this.goTo(4, 0), cur: 'pointer' }),
      mk('비용', K.cost, P ? dl(K.cost, P.cost, false) : { t: avg(K.cost), ink: '#6B6962' }),
      mk('이익', K.prof, P ? dl(K.prof, P.prof, true) : { t: '이익률 ' + Math.round(K.prof / K.rev * 100) + '%', ink: '#6B6962' }, { ink: '#1E6B3A' }),
      mk('미수금', K.due, { t: K.due ? '청구했지만 아직 안 들어온 돈' : '없음', ink: '#6B6962' }, { ink: K.due ? '#9B2C20' : '#1F1E1B', go: '청구·결제 보기', pick: this.goTo(4, 1), cur: 'pointer' })
    ];
    const pv = S.pv || {}, pc = S.pc || {}, pl = S.pl || {};
    R.cards.forEach((c) => {
      const id = c.id, cur = pv[id] || c.views[0][0], col = pc[id] || R.defc[id], lb = pl[id] || 0;
      c.views.forEach(([k]) => [0, 1, 2].forEach((p) => { v['k_' + id + '_' + k + '_' + p] = cur === k && p === per; }));
      v[id + 'b'] = c.views.map(([k, label]) => { const on = cur === k; return { label, on, bg: on ? '#EFEEEB' : '#FFFFFF', ink: on ? '#1F1E1B' : '#2E2D29', pick: () => this.setState({ pv: Object.assign({}, pv, { [id]: k }) }) }; });
      const vars = col.map((p, i) => '--' + id + '-' + i + ':' + PAL[p][1]);
      if (id === 'p2') for (let i = 0; i < 5; i++) vars.push('--p2-k' + i + ':' + PAL[(col[0] + i) % 9][1]);
      vars.push('--la:' + (lb === 1 ? 'none' : 'inline'), '--lx:' + (lb === 2 ? 'inline' : 'none'));
      v[id + 'vars'] = vars.join(';') + ';';
      v['p_' + id] = S.cpop === id; v[id + 'gearBg'] = S.cpop === id ? '#EFEEEB' : '#FFFFFF';
      v[id + 'gear'] = () => this.setState({ cpop: S.cpop === id ? null : id });
      R.slots[id].forEach((_, si) => { v[id + 'sw' + si] = PAL.map(([label, hex], p) => { const on = col[si] === p; return { label: label + (on ? ' (고름)' : ''), hex, on, ring: on ? '#1F1E1B' : '#FFFFFF', pick: () => this.setState({ pc: Object.assign({}, pc, { [id]: col.map((x, k) => (k === si ? p : x)) }) }) }; }); });
      v[id + 'labs'] = ['기본', '없음', '모두'].map((label, i) => ({ label, on: lb === i, bg: lb === i ? '#EFEEEB' : '#FFFFFF', ink: lb === i ? '#1F1E1B' : '#2E2D29', pick: () => this.setState({ pl: Object.assign({}, pl, { [id]: i }) }) }));
      v[id + 'reset'] = () => { const a = Object.assign({}, pc), b = Object.assign({}, pl); delete a[id]; delete b[id]; this.setState({ pc: a, pl: b }); };
    });
    v.chartClick = (e) => { const t = e && e.target; if (S.cpop && t && t.closest && !t.closest('[data-pop]') && !t.closest('[data-gear]')) this.setState({ cpop: null }); };
    v.goFee = this.goTo(4, 0);
    v.pnlFoot = '예시 숫자입니다(학원 전체 규모로 그림 — 표의 예시 학생 수와는 따로). 서버가 붙으면 수강료 · 청구 · 급여 표에서 셉니다.';
    return v;
  }
  dashVals(accent) {
    const S = this.state, home = !(S.rs === 4 && S.ss === 2);
    const v = home ? this.homeVals() : this.pnlVals();
    v.isHome = home; v.isPnl = !home;
    v.dTitle = home ? '홈' : '손익';
    v.dIcon = home ? 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10' : 'M3 3v18h18M7 14l4-4 4 4 5-6';
    const T = this.today().split('-');
    v.dNote = home ? (+T[1]) + '월 ' + (+T[2]) + '일' : ['2026년 12월', '2026년 11월', '2026년'][S.per || 0];
    v.dTabs = home ? [] : ['이번 달', '지난달', '올해'].map((label, i) => { const on = (S.per || 0) === i; return { label, on, line: on ? accent : 'transparent', ink: on ? '#1F1E1B' : '#6B6962', weight: on ? 700 : 500, pick: () => this.setState({ per: i }) }; });
    return v;
  }
