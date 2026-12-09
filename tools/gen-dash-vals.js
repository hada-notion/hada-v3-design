  // ── 대시보드 값 (tools/gen-dash.cjs) — 운영 > 홈(0,0) · 재무 > 손익(4,2) ──
  // 홈은 표 예시(db-specs.cjs, 생성 때 넣음)에서 그대로 셈 — 표를 고치면 다시 생성하면 따라감
  DB() { return __DB__; }
  dbRows(id) { const d = this.DB()[id]; return d.rows.map((r) => Object.assign({ name: r[0], status: r[1] }, Object.fromEntries(d.cols.map((c, j) => [c, r[j + 2]])))); }
  today() { return '2026-12-09'; }   // 시제품 '오늘' = 2026-12-09(수) 고정 — 일정·출결·학생 현황과 같은 날(대표 261208 화면검사 6번)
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
      { label: '재원생', val: '0', unit: '명', sub: '신규문의 0 · 수강 예정 0', go: '학생 보기', pick: this.goTo(2, 0) },
      { label: '예정 수업', val: String(lessons.length), unit: '회', sub: '휴강 ' + this.dbRows('lesson').filter((r) => r.status === '휴강').length + '회', go: '수업 보기', pick: this.goTo(3, 2) },
      { label: '보강 배정 전', val: String(mk.filter((r) => r.status === '배정 전').length), unit: '건', sub: '배정됨 ' + mk.filter((r) => r.status === '배정됨').length + '건', go: '보강 보기', pick: this.goTo(3, 4), ink: '#8A4A0B' },
      { label: '미납 수강료', val: (unpaidSum / 10000).toLocaleString(), unit: '만원', sub: unpaid.length + '건 · ' + unpaid.map((r) => r['학생']).join(', '), go: '수강료 보기', pick: this.goTo(5, 0), ink: '#9B2C20' }
    ].map((c, i) => Object.assign({ ink: '#1F1E1B', cur: 'pointer', fs: i ? 32 : 48, us: i ? 14 : 18, dInk: '#6B6962' }, c));
    v.lessonsToday = lessons.map((r) => this.row({ date: r['날짜'], short: String(r['시간'] || '').split('–')[0] + ' ' + r['클래스'], cells: [r['클래스'], r['시간'], r['강사'], '출석 미체크', this.dayTag(r['날짜'])], title: r['클래스'], sub: r['시간'] + ' · ' + r['강사'] + ' · 출석 미체크', tag: this.dayTag(r['날짜']), tagBg: r['날짜'] === T ? '#E1EAFB' : '#EFEEEB', tagInk: r['날짜'] === T ? '#2349A3' : '#2E2D29', pick: this.goTo(3, 3) }));
    v.todos = todo.map((r) => { const done = !!hd[r.name]; return this.row({ date: r['마감일'], short: r.name, cells: [r.name, r['담당'], r['관련 학생'] || '', r.status, r['우선순위'] || '', this.dayTag(r['마감일'])], cbOn: true, done, title: r.name, sub: r['담당'] + (r['관련 학생'] ? ' · ' + r['관련 학생'] : '') + ' · ' + r.status, tag: '마감 ' + this.dayTag(r['마감일']), tagBg: r['우선순위'] === '높음' ? '#FDEBD9' : '#EFEEEB', tagInk: r['우선순위'] === '높음' ? '#8A4A0B' : '#2E2D29', dot: done ? '#C9C6BF' : (r['우선순위'] === '높음' ? '#C9721A' : '#2F4FA8'), strike: done ? 'line-through' : 'none', ink: done ? '#8A877F' : '#1F1E1B', cbLine: done ? '#2F4FA8' : '#8A877F', cbBg: done ? '#2F4FA8' : '#FFFFFF', cbTick: done ? 1 : 0,
      toggle: (e) => { if (e && e.stopPropagation) e.stopPropagation(); const h = Object.assign({}, this.state.hd || {}); h[r.name] = !h[r.name]; this.setState({ hd: h }); }, pick: this.goTo(0, 2) }); });
    v.consults = this.dbRows('consult').filter((r) => r.status !== '완료').sort((a, b) => a['날짜'].localeCompare(b['날짜'])).map((r) => this.row({ date: r['날짜'], short: r['학생'] + ' ' + r['방식'], cells: [r.name, r['학생'] + ' ' + r['대상'], r['방식'], r['쓴 사람'], r.status, this.dayTag(r['날짜'])], title: r.name, sub: r['학생'] + ' ' + r['대상'] + ' · ' + r['방식'] + ' · ' + r['쓴 사람'], tag: r.status === '후속 필요' ? '후속 필요' : this.dayTag(r['날짜']), tagBg: r.status === '후속 필요' ? '#FDEBD9' : '#EFEEEB', tagInk: r.status === '후속 필요' ? '#8A4A0B' : '#2E2D29', pick: this.goTo(2, 2) }));
    const C = [];
    this.dbRows('sends').filter((r) => r.status === '실패').forEach((r) => C.push(this.row({ cells: ['발송 실패', r.name, r['받는 사람'] + ' · ' + r['종류'], this.md(r['보낸 날']), '다시 보내기'], title: '발송 실패 · ' + r.name, sub: r['받는 사람'] + ' · ' + r['종류'] + ' · ' + this.md(r['보낸 날']), tag: '다시 보내기', tagBg: '#FBE4E1', tagInk: '#9B2C20', dot: '#9B2C20', pick: this.goTo(2, 5) })));
    this.dbRows('report').filter((r) => r.status === '확인 대기').forEach((r) => C.push(this.row({ cells: ['보고서 확인 대기', r.name, r['작성자'] + ' 작성', '', '확인'], title: '보고서 확인 대기 · ' + r.name, sub: r['작성자'] + ' 작성', tag: '확인', pick: this.goTo(2, 3) })));
    this.dbRows('leave').filter((r) => r.status === '신청').forEach((r) => C.push(this.row({ cells: ['휴가 신청', r.name, r['종류'] + ' ' + r['일수'] + '일 · 결재 ' + r['결재자'], '', '결재'], title: '휴가 신청 · ' + r.name, sub: r['종류'] + ' ' + r['일수'] + '일 · 결재 ' + r['결재자'], tag: '결재', pick: this.goTo(6, 2) })));
    this.dbRows('exam').filter((r) => r.status === '채점 중').forEach((r) => C.push(this.row({ cells: ['채점 중', r.name, r['대상 클래스'] + ' · 응시 ' + r['응시'], '', '성적 넣기'], title: '채점 중 · ' + r.name, sub: r['대상 클래스'] + ' · 응시 ' + r['응시'], tag: '성적 넣기', pick: this.goTo(4, 4) })));
    v.checks = C;
    ['lessonsToday', 'todos', 'consults', 'checks'].forEach((k) => { v[k + 'Empty'] = !v[k].length; });
    // 목록 카드 보기 전환(대표 261208 "표는 다 빼고 그자리에 목록으로, 목록만 있는 거는 목록 단독으로 두던가 일정 캘린더 같은 걸로"):
    // 날짜가 있는 카드(수업·할 일 마감·상담) = 목록 · 일정(이번 주 7일 달력), 확인할 것 = 목록 단독
    const CALK = ['lessonsToday', 'todos', 'consults'], hv = S.hv || {}, WD = ['일', '월', '화', '수', '목', '금', '토'], p2 = (x) => String(x).padStart(2, '0');
    const t0 = new Date(T + 'T00:00:00'), days = [0, 1, 2, 3, 4, 5, 6].map((k) => { const d = new Date(t0.getTime() + k * 864e5); return { iso: d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()), w: WD[d.getDay()], n: d.getDate(), wk: d.getDay() }; });
    ['lessonsToday', 'todos', 'consults', 'checks'].forEach((k) => {
      const hasCal = CALK.includes(k), cur = hasCal && hv[k] === 'cal' ? 'cal' : 'list';
      v[k + 'bOn'] = hasCal;
      v[k + 'b'] = hasCal ? [['list', '목록'], ['cal', '일정']].map(([m, label]) => { const on = cur === m; return { label, on, bg: on ? '#EFEEEB' : '#FFFFFF', ink: on ? '#1F1E1B' : '#2E2D29', pick: () => this.setState({ hv: Object.assign({}, this.state.hv || {}, { [k]: m }) }) }; }) : [];
      v[k + 'List'] = cur === 'list'; v[k + 'Cal'] = cur === 'cal';
      const rows = v[k], inWk = (r) => r.date && r.date >= days[0].iso && r.date <= days[6].iso;
      const hs = (S.hday || {})[k] || 0, cls = (r) => r.done ? ['#C9C6BF', '#9A978F'] : r.tagBg === '#EFEEEB' ? ['#2F4FA8', '#2349A3'] : [r.tagInk, r.tagInk];
      v[k + 'Days'] = days.map((d, i) => { const it = rows.filter((r) => r.date === d.iso), on = i === hs; return { w: d.w, n: d.n, on, bg: on ? '#E8EDF8' : 'transparent', line: on ? '#2F4FA8' : 'transparent', lk: d.wk === 0 ? '#9B2C20' : d.wk === 6 ? '#2349A3' : '#6B6962', fw: i === 0 || on ? 700 : 500, ink: i === 0 ? '#2349A3' : '#1F1E1B', dots: it.slice(0, 3).map((r) => ({ c: cls(r)[0] })), label: d.n + '일 ' + d.w + '요일 ' + it.length + '건', pick: () => this.setState({ hday: Object.assign({}, this.state.hday || {}, { [k]: i }) }) }; });
      const sel = rows.filter((r) => r.date === days[hs].iso);
      v[k + 'DayT'] = (days[hs].n) + '일 (' + days[hs].w + ')' + (hs === 0 ? ' 오늘' : hs === 1 ? ' 내일' : '') + ' · ' + sel.length + '건';
      v[k + 'DayItems'] = sel.map((r) => ({ t: r.title, s: r.sub, dot: cls(r)[0], ink: r.ink, strike: r.strike, pick: r.pick }));
      v[k + 'DayNone'] = !sel.length;
      const out = rows.filter((r) => !inWk(r)).length; v[k + 'MoreOn'] = cur === 'cal' && out > 0; v[k + 'More'] = '이번 주 밖 ' + out + '건 — 목록에서 보기';
    });
    v.lessonsTodaySub = '예정 ' + v.lessonsToday.length + '회 · 가까운 순'; v.todosSub = '남은 ' + v.todos.filter((r) => !r.done).length + '건'; v.consultsSub = '잡힌 상담 ' + v.consults.length + '건'; v.checksSub = '발송 실패 · 확인 · 결재 ' + v.checks.length + '건';
    v.goLesson = this.goTo(3, 2); v.goTodo = this.goTo(0, 2); v.goConsult = this.goTo(2, 2); v.goChecks = this.goTo(2, 5);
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
      mk('매출', K.rev, P ? dl(K.rev, P.rev, true) : { t: avg(K.rev), ink: '#6B6962' }, { fs: 48, us: 18, sp0: per === 0, sp1: per === 1, sp2: per === 2, go: '수강료 보기', pick: this.goTo(5, 0), cur: 'pointer' }),
      mk('비용', K.cost, P ? dl(K.cost, P.cost, false) : { t: avg(K.cost), ink: '#6B6962' }),
      mk('이익', K.prof, P ? dl(K.prof, P.prof, true) : { t: '이익률 ' + (K.rev ? Math.round(K.prof / K.rev * 100) : 0) + '%', ink: '#6B6962' }, { ink: '#1E6B3A' }),
      mk('미수금', K.due, { t: K.due ? '청구했지만 아직 안 들어온 돈' : '없음', ink: '#6B6962' }, { ink: K.due ? '#9B2C20' : '#1F1E1B', go: '청구·결제 보기', pick: this.goTo(5, 1), cur: 'pointer' })
    ];
    // 차트 설정(C-S09 · C-P09와 같음): 색 방식 한 색 · 무작위 · 크기별(순위 끌기 · 순위 삭제 · 순위 추가) · 이익/손해, 값 표시
    const pv = S.pv || {}, pc = S.pc || {}, pl = S.pl || {}, pm = S.pm || {}, ps = S.ps || {};
    const rng = (seed) => { let a = (seed * 2654435761 + 12345) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    const shuf = (n, seed) => { const r = rng(seed), o = []; for (let i = 0; i < n; i++) o.push(i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = o[i]; o[i] = o[j]; o[j] = t; } return o; };
    const PITCH = 42, GRAY = PAL[9][1];
    R.cards.forEach((c) => {
      const id = c.id, cur = c.views.some((x) => x[0] === pv[id]) ? pv[id] : c.views[0][0], col = (pc[id] && pc[id].length >= 2) ? pc[id] : R.defc[id], lb = pl[id] || 0, MD = R.modes[id], mode = MD ? (pm[id] || R.defm[id]) : null, seed = ps[id] || 0;
      c.views.forEach(([k]) => [0, 1, 2].forEach((p) => { v['k_' + id + '_' + k + '_' + p] = cur === k && p === per; }));
      v[id + 'bOn'] = c.views.length > 1; v[id + 'b'] = c.views.map(([k, label]) => { const on = cur === k; return { label, on, bg: on ? '#EFEEEB' : '#FFFFFF', ink: on ? '#1F1E1B' : '#2E2D29', pick: () => this.setState({ pv: Object.assign({}, pv, { [id]: k }) }) }; });
      const putC = (nc) => this.setState({ pc: Object.assign({}, pc, { [id]: nc }) });
      const vars = col.map((p, i) => '--' + id + '-' + i + ':' + PAL[p][1]);
      if (MD) {
        const vals = R.vals[id][per], uq = Array.from(new Set(vals)).sort((x, y) => y - x), order = shuf(9, seed * 7 + 3);
        vals.forEach((x, i) => { let hx; const rest = id === 'p4' && i === vals.length - 1 && (mode === 'one' || mode === 'rand');
          if (rest) hx = GRAY; else if (mode === 'rand') hx = PAL[order[i % 9]][1]; else if (mode === 'size') { const rk = uq.indexOf(x); hx = PAL[rk < col.length - 1 ? col[rk] : col[col.length - 1]][1]; } else if (mode === 'pn') hx = PAL[x >= 0 ? col[0] : col[1]][1]; else hx = PAL[col[0]][1];
          vars.push('--' + id + '-k' + i + ':' + hx); });
      }
      vars.push('--la:' + (lb === 1 ? 'none' : 'inline'), '--lx:' + (lb === 2 ? 'inline' : 'none'));
      v[id + 'vars'] = vars.join(';') + ';';
      v['p_' + id] = S.cpop === id; v[id + 'gearBg'] = S.cpop === id ? '#EFEEEB' : '#FFFFFF';
      v[id + 'gear'] = () => this.setState({ cpop: S.cpop === id ? null : id, psel: null });
      v[id + 'hasModes'] = !!MD;
      v[id + 'modes'] = (MD || []).map(([k, label]) => ({ label, on: mode === k, bg: mode === k ? '#EFEEEB' : '#FFFFFF', ink: mode === k ? '#1F1E1B' : '#2E2D29', pick: () => this.setState({ pm: Object.assign({}, pm, { [id]: k }), psel: null }) }));
      const labs = !MD ? R.slots[id] : mode === 'one' ? ['색'] : mode === 'rand' ? [] : mode === 'pn' ? ['이익', '손해'] : col.map((_, i) => (i < col.length - 1 ? (i + 1) + '위' : '나머지'));
      const dg = S.pdrag && S.pdrag.id === id ? S.pdrag : null, nR = col.length - 1, canTrash = mode === 'size' && col.length > 2;
      v[id + 'slots'] = labs.map((label, si) => {
        const p = col[si], isRank = mode === 'size' && si < nR, skey = id + ':' + si, open = S.psel === skey && !dg;
        let tf = 'none', op = 1, zi = 0, tr = 'translate .2s cubic-bezier(.2,.8,.2,1),transform .2s cubic-bezier(.2,.8,.2,1),opacity .15s ease';
        if (dg && isRank) {
          const bb = S.pover === 'trash' ? -1 : dg.b;
          if (si === dg.si) { zi = 3; if (dg.gone) { tf = 'translateY(' + dg.dy + 'px) scale(0.2)'; op = 0; tr = 'translate .24s cubic-bezier(.5,0,.75,0),transform .24s cubic-bezier(.5,0,.75,0),opacity .24s ease-in'; } else { const tz = S.pover === 'trash'; tf = 'translateY(' + dg.dy + 'px)' + (tz ? ' scale(0.86)' : ''); op = tz ? 0.6 : 1; tr = dg.settle ? tr : 'transform .15s ease,opacity .15s ease'; } }
          else if (bb < 0) { if (si > dg.si) tf = 'translateY(-' + PITCH + 'px)'; }
          else if (dg.si < bb && si > dg.si && si <= bb) tf = 'translateY(-' + PITCH + 'px)';
          else if (dg.si > bb && si < dg.si && si >= bb) tf = 'translateY(' + PITCH + 'px)';
        }
        // 끌기 = 숨기기 줄·열 끌기와 같은 방식(위아래로만, 끄는 줄이 따라오고 나머지가 비켜남), 휴지통에 놓으면 작아지며 빨려 들어감
        const down = (e) => {
          if (!isRank || (e && e.button) || typeof window === 'undefined') return;
          const el = e.currentTarget, r0 = el.getBoundingClientRect(), sc = (r0.height / (el.offsetHeight || 1)) || 1, y0 = e.clientY, delOk = col.length > 2;
          let moved = false, dy = 0, b = si, over = null;
          const mv = (ev) => { const d = (ev.clientY - y0) / sc; if (!moved && Math.abs(d) < 4) return; moved = true; dy = Math.max(-si * PITCH, Math.min((nR - 1 - si) * PITCH, d)); b = Math.max(0, Math.min(nR - 1, Math.round(si + dy / PITCH))); const pz = el.closest('[data-pop]'), tz = pz && pz.querySelector('[data-trash]'), q = tz && tz.getBoundingClientRect(); over = delOk && q && ev.clientY >= q.top && ev.clientY <= q.bottom && ev.clientX >= q.left - 40 && ev.clientX <= q.right + 40 ? 'trash' : null; if (over) dy = d; this.setState({ pdrag: { id, si, dy, b, settle: false }, pover: over, psel: null }); };
          const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); if (!moved) return; this._prkUp = Date.now();
            if (over === 'trash') { let ty = dy; try { const tz = el.closest('[data-pop]').querySelector('[data-trash]'), t0 = tz.getBoundingClientRect(), rr = el.getBoundingClientRect(); ty = dy + ((t0.top + t0.height / 2) - (rr.top + rr.height / 2)) / sc; } catch (_) {} this.setState({ pdrag: { id, si, dy: ty, b, settle: true, gone: true }, pover: 'trash' }); setTimeout(() => { this.setState({ pdrag: null, pover: null, psnap: true }); putC(col.filter((_, k) => k !== si)); setTimeout(() => this.setState({ psnap: false }), 80); }, 250); return; }
            this.setState({ pdrag: { id, si, dy: (b - si) * PITCH, b, settle: true }, pover: null });
            setTimeout(() => { const arr = col.slice(0, -1), m = arr.splice(si, 1)[0]; arr.splice(b, 0, m); this.setState({ pdrag: null, pover: null, psnap: true }); if (b !== si) putC(arr.concat([col[col.length - 1]])); setTimeout(() => this.setState({ psnap: false }), 80); }, 210); };
          window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
        };
        if (S.psnap) tr = 'none'; let ty = 'none'; if (tf.indexOf('translateY(') === 0) { const e2 = tf.indexOf(')'); ty = '0 ' + tf.slice(11, e2); tf = tf.slice(e2 + 1).trim() || 'none'; }
        return { label, hex: PAL[p][1], name: PAL[p][0], open, tf, ty, op, zi, tr, pe: dg ? 'none' : 'auto', cur: isRank ? 'grab' : 'pointer', down,
          toggle: () => { if (this._prkUp && Date.now() - this._prkUp < 300) return; this.setState({ psel: open ? null : skey }); },
          dots: PAL.map(([nm, hex], k) => ({ label: nm + (k === p ? ' (고름)' : ''), hex, on: k === p, ring: k === p ? '#1F1E1B' : '#FFFFFF', pick: () => putC(col.map((x, j) => (j === si ? k : x))) })) };
      });
      const dragging = !!dg;
      v[id + 'trashOn'] = dragging && canTrash;
      v[id + 'trashLine'] = S.pover === 'trash' ? '#9B2C20' : '#E58C82'; v[id + 'trashBg'] = S.pover === 'trash' ? '#FBE3DF' : '#FFFFFF'; v[id + 'trashTf'] = S.pover === 'trash' ? 'scale(1.05)' : 'none';
      v[id + 'addOn'] = mode === 'size' && col.length < 6 && !(dragging && canTrash);
      v[id + 'addRank'] = () => { const used = col.slice(0, -1); let k = 0; while (k < 9 && used.indexOf(k) >= 0) k++; this.setState({ psel: null }); putC(col.slice(0, -1).concat([k, col[col.length - 1]])); };
      v[id + 'randOn'] = mode === 'rand';
      v[id + 'shuffle'] = () => this.setState({ ps: Object.assign({}, ps, { [id]: seed + 1 }) });
      v[id + 'labs'] = ['기본', '없음', '모두'].map((label, i) => ({ label, on: lb === i, bg: lb === i ? '#EFEEEB' : '#FFFFFF', ink: lb === i ? '#1F1E1B' : '#2E2D29', pick: () => this.setState({ pl: Object.assign({}, pl, { [id]: i }) }) }));
      v[id + 'reset'] = () => { const o = {}; [['pc', pc], ['pl', pl], ['pm', pm], ['ps', ps]].forEach(([k, m]) => { o[k] = Object.assign({}, m); delete o[k][id]; }); o.psel = null; this.setState(o); };
    });
    v.chartClick = (e) => { const t = e && e.target; if (S.cpop && t && t.closest && !t.closest('[data-pop]') && !t.closest('[data-gear]')) this.setState({ cpop: null }); };
    v.goFee = this.goTo(5, 0);
    v.pnlFoot = '학원 전체 규모로 그린 숫자입니다(학생 표의 줄 수와는 따로). 서버가 붙으면 수강료 · 청구 · 급여 표에서 셉니다.';
    return v;
  }
  dashVals(accent) {
    const S = this.state, home = !(S.rs === 5 && S.ss === 3);
    const v = home ? this.homeVals() : this.pnlVals();
    v.isHome = home; v.isPnl = !home;
    v.dTitle = home ? '홈' : '손익';
    // 설명 문장은 화면에 두지 않고 제목 옆 (?)에(화면검사 묶음 다)
    // 탭 없는 화면(홈)은 탭 줄 자리를 비워 두지 않음(화면검사 묶음 라)
    v.dTabsOn = !home; v.dHeadPb = home ? '20px' : '0';
    v.dHlp = home ? '' : v.pnlFoot; v.dHlpOn = !!v.dHlp;
    v.dIcon = home ? 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10' : 'M3 3v18h18M7 14l4-4 4 4 5-6';
    const T = this.today().split('-');
    v.dNote = home ? (+T[1]) + '월 ' + (+T[2]) + '일' : ['2026년 12월', '2026년 11월', '2026년'][S.per || 0];
    v.dTabs = home ? [] : ['이번 달', '지난달', '올해'].map((label, i) => { const on = (S.per || 0) === i; return { label, on, line: on ? accent : 'transparent', ink: on ? '#1F1E1B' : '#6B6962', weight: on ? 700 : 500, pick: () => this.setState({ per: i }) }; });
    return v;
  }
