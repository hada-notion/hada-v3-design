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
  // 손익(예시 숫자, 만원) — 달별 매출·비용에서 기간 합계·이익·비용 내역·클래스별을 셈
  pnlVals() {
    const S = this.state, per = S.per || 0;
    const REV = [2120, 2180, 2250, 2210, 2290, 2330, 2190, 2260, 2350, 2380, 2410, 2480], COST = [1580, 1600, 1620, 1610, 1640, 1650, 1620, 1650, 1670, 1680, 1690, 1710], DUE = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 42, 186];
    const sum = (a) => a.reduce((x, y) => x + y, 0), M = per === 0 ? [11] : per === 1 ? [10] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    const rev = sum(M.map((i) => REV[i])), cost = sum(M.map((i) => COST[i])), due = per === 2 ? DUE[11] : DUE[M[0]], prof = rev - cost;
    const v = {};
    v.stats = [
      { label: '매출', val: this.man(rev), unit: '원', sub: '수강료 청구 기준', go: '수강료 보기', pick: this.goTo(4, 0), cur: 'pointer' },
      { label: '비용', val: this.man(cost), unit: '원', sub: '급여 · 임대료 · 교재 · 관리비', go: '', pick: () => {}, cur: 'default' },
      { label: '이익', val: this.man(prof), unit: '원', sub: '이익률 ' + Math.round(prof / rev * 100) + '%', go: '', pick: () => {}, cur: 'default', ink: '#1E6B3A' },
      { label: '미수금', val: this.man(due), unit: '원', sub: due ? '청구했지만 아직 안 들어온 돈' : '없음', go: '청구·결제 보기', pick: this.goTo(4, 1), cur: 'pointer', ink: due ? '#9B2C20' : '#1F1E1B' }
    ].map((c) => Object.assign({ ink: '#1F1E1B' }, c));
    const show = per === 2 ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : [6, 7, 8, 9, 10, 11], mx = Math.max.apply(null, show.map((i) => REV[i]));
    v.chartTitle = per === 2 ? '2026년 달별 매출과 비용' : '최근 6개월 매출과 비용';
    v.bars = show.map((i) => { const on = M.includes(i) && per !== 2; return { label: (i + 1) + '월', h1: Math.round(REV[i] / mx * 160), h2: Math.round(COST[i] / mx * 160), c1: on || per === 2 ? '#2F4FA8' : '#A9B8E0', lk: on ? '#1F1E1B' : '#6B6962', lw: on ? 700 : 500, tip: (i + 1) + '월 매출 ' + this.man(REV[i]) + '원 · 비용 ' + this.man(COST[i]) + '원' }; });
    const CR = [['강사 급여', 0.58], ['임대료', 0.22], ['교재 · 자료', 0.07], ['관리비 · 공과금', 0.06], ['알림톡 · 그 밖', 0.07]];
    v.costs = CR.map(([label, r]) => ({ label, val: this.man(cost * r) + '원', pct: Math.round(r * 100) + '%', w: Math.round(r / 0.58 * 100) }));
    const CL = [['중3 수학 A반', 8, 340], ['중2 수학 A반', 8, 320], ['중2 영어 클리닉', 6, 180]], k = M.length;
    const top = CL.map(([label, n, f]) => ({ label, n: n + '명', amt: n * f / 10 * k }));
    const rest = rev - sum(top.map((c) => c.amt));
    v.byClass = top.map((c) => ({ label: c.label, n: c.n, val: this.man(c.amt) + '원' })).concat([{ label: '그 밖 클래스 14개', n: '48명', val: this.man(rest) + '원' }]);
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
