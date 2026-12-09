  flash(t) { this.setState({ nt: t }); clearTimeout(this._ft); this._ft = setTimeout(() => this.setState({ nt: null }), 3000); }

  setData() {
    const T = (text, o) => Object.assign({ t: 'T', text }, o || {});
    const C = (text, bg, ink) => ({ t: 'C', text, bg, ink });
    const MENU = __MENU__;
    const SUBJ = { 파랑: ['#E1EAFB', '#2349A3'], 초록: ['#DDF1E3', '#1E6B3A'], 주황: ['#FDEBD9', '#8A4A0B'], 보라: ['#ECE3F8', '#5B3499'] };
    const subj = (n) => C(n, SUBJ[n][0], SUBJ[n][1]);
    const AL = [
      ['일일 학습 보고서', 1, '학부모', 'KA01-0001', '오늘 수업 내용을 보내드립니다.'],
      ['일일 활동 보고서', 1, '학부모', 'KA01-0002', '오늘 활동 내용을 보내드립니다.'],
      ['주간 학습 보고서', 1, '학부모', 'KA01-0003', '이번 주 학습 내용을 정리했습니다.'],
      ['월간 학습 보고서', 1, '학부모', 'KA01-0004', '이번 달 학습 내용을 정리했습니다.'],
      ['수강료 청구 안내', 1, '학부모', 'KA01-0005', '이번 달 수강료를 안내드립니다.'],
      ['교재비 청구 안내', 1, '학부모', 'KA01-0006', '교재비를 안내드립니다.'],
      ['재료비 청구 안내', 0, '학부모', '', '재료비를 안내드립니다.'],
      ['기타경비 청구 안내', 1, '학부모', 'KA01-0008', '기타경비를 안내드립니다.'],
      ['상담 신청 접수 안내', 1, '학부모', 'KA01-0009', '상담 신청이 접수되었습니다.'],
      ['등하원 알림', 1, '학부모', 'KA01-0010', '학생이 등원했습니다.'],
      ['수업 일정 안내', 1, '학부모 · 학생', 'KA01-0011', '수업 일정이 바뀌었습니다.'],
      ['보강 수업 안내', 1, '학부모 · 학생', 'KA01-0012', '보강 수업을 안내드립니다.'],
      ['휴강 안내', 1, '학부모 · 학생', 'KA01-0013', '휴강을 안내드립니다.'],
      ['상담 일정 안내', 1, '학부모', 'KA01-0014', '상담 일정을 안내드립니다.'],
      ['월간 일정 안내', 1, '학부모', 'KA01-0015', '다음 달 학원 일정을 안내드립니다.'],
      ['시간표 변경 안내', 0, '학부모 · 학생', 'KA01-0016', '시간표가 바뀌었습니다.'],
      ['수강 등록 안내', 1, '학부모', 'KA01-0017', '수강 등록을 안내드립니다.']
    ];
    return {
      0: [
        { label: '학교', cols: [['이름', '1.4fr'], ['구분', '1fr'], ['주소', '2fr'], ['', '200px']], del: 1, rows: [] },
        { label: '학년', cols: [['이름', '1fr'], ['학교 구분', '1fr'], ['순서', '80px'], ['', '200px']], del: 1, rows: [
          [T('초6', { fw: 500 }), T('초등학교'), T('6')], [T('중1', { fw: 500 }), T('중학교'), T('7')], [T('중2', { fw: 500 }), T('중학교'), T('8')],
          [T('중3', { fw: 500 }), T('중학교'), T('9')], [T('고1', { fw: 500 }), T('고등학교'), T('10')]] },
        { label: '과목', cols: [['이름', '1.4fr'], ['색', '1fr'], ['순서', '80px'], ['', '200px']], del: 1, rows: [
          [T('수학', { fw: 500 }), subj('파랑'), T('1')], [T('영어', { fw: 500 }), subj('초록'), T('2')], [T('국어', { fw: 500 }), subj('주황'), T('3')], [T('과학', { fw: 500 }), subj('보라'), T('4')]] },
        { label: '과목 영역', cols: [['과목', '1fr'], ['이름', '1.4fr'], ['순서', '80px'], ['', '200px']], del: 1, rows: [
          [T('수학'), T('연산', { fw: 500 }), T('1')], [T('수학'), T('도형', { fw: 500 }), T('2')], [T('영어'), T('문법', { fw: 500 }), T('1')], [T('영어'), T('독해', { fw: 500 }), T('2')]] },
        { label: '휴가 종류', kv: 1, cols: [['이름', '1.2fr'], ['연차 차감', '1fr'], ['기본 단위', '1fr'], ['유급', '80px'], ['순서', '64px'], ['', '200px']], del: 1, rows: [
          [T('연차', { fw: 500 }), T('차감'), T('일'), T('유급'), T('1')], [T('반차', { fw: 500 }), T('차감'), T('반차'), T('유급'), T('2')],
          [T('병가', { fw: 500 }), T('안 함'), T('일'), T('무급'), T('3')], [T('경조사', { fw: 500 }), T('안 함'), T('일'), T('유급'), T('4')]] }
      ],
      1: [
        { label: '기타경비', cols: [['이름', '1.3fr'], ['받는 방식', '1fr'], ['금액', '1fr'], ['신고 금액', '1fr'], ['클래스', '1.3fr'], ['', '200px']], del: 1,
          note: '받는 방식이 매달이면 그 반 수강료에 붙고, 한 번이면 클래스에서 [기타경비 청구]로 학생마다 청구서를 만듭니다.', rows: [
          [T('모의고사비', { fw: 500 }), C('한 번', '#EFEEEB', '#2E2D29'), T('15,000'), T('15,000'), T('전체')],
          [T('차량비', { fw: 500 }), C('매달', '#E1EAFB', '#2349A3'), T('30,000'), T('30,000'), T('전체')],
          [T('교구비', { fw: 500 }), C('한 번', '#EFEEEB', '#2E2D29'), T('20,000'), T('20,000'), T('전체')]] },
        { label: '청구서 종류', cols: [['이름', '1fr'], ['기본 금액', '1fr'], ['안내멘트', '2.4fr'], ['', '200px']], del: 1,
          note: '실제 청구서와 그 안의 항목은 재무 > 청구·결제에서 봅니다. 여기서는 종류와 기본값만 정합니다.', rows: [
          [T('교재비', { fw: 500 }), T('0'), T('이번 달 교재비를 안내드립니다.')], [T('재료비', { fw: 500 }), T('0'), T('이번 달 재료비를 안내드립니다.')]] }
      ],
      2: AL.map(([n, on, to, id, msg]) => ({ n, on: !!on, to, id, msg })),
      3: {
        staff: [],
        unlinked: []
      },
      4: {
        tables: [
          ['학생', '일반', '18', '등록 · 상담 · 연락처', '학생 > 학생'], ['등록', '일반', '14', '학생 · 클래스 · 수강료', '학생 > 등록'],
          ['클래스', '일반', '12', '등록 · 시간표 · 수업', '수업 > 클래스'], ['수업', '일반', '16', '클래스 · 출결 · 학습기록', '수업 > 수업'],
          ['출결', '부속형', '8', '수업 · 학생', '수업 > 출결'], ['학교', '옵션형', '3', '학생', '설정 > 기준 정보'],
          ['과목', '옵션형', '3', '클래스 · 라이브러리', '설정 > 기준 정보'], ['청구 항목', '부속형', '5', '청구서', '재무 > 청구·결제']],
        menu: MENU.map(([g, it]) => [g, it.map((n) => ({ n, hide: false }))]),
        log: [],
        trash: []
      }
    };
  }

  setVals(accent) {
    const st = this.state, ss = [2, 2, 3, 4, 5][st.ss ?? 0] ?? 2;   /* 메뉴 3판(261209): 새 칸 번호 → 이 화면 칸 번호(옛 기준 정보 0 · 청구 항목 1은 학생 › 학교 · 재무 › 청구 항목으로) */
    const SET = __SET__;
    const sd = st.sd || this.setData();
    const put = (fn) => { const d = JSON.parse(JSON.stringify(sd)); fn(d); this.setState({ sd: d }); };
    const tabI = (st.sTab || {})[ss] || 0;
    const goTab = (i) => this.setState({ sTab: Object.assign({}, st.sTab, { [ss]: i }), ask: null, cfg: false });
    const tab = (label, i, n) => ({ label, n: n == null ? '' : n, on: i === tabI, line: i === tabI ? accent : 'transparent', ink: i === tabI ? '#1F1E1B' : '#6B6962', weight: i === tabI ? 700 : 500, pick: () => goTab(i) });
    const cell = (c) => ({ isT: c.t === 'T', isChip: c.t === 'C', isTog: c.t === 'G', isBtns: c.t === 'B', text: c.text || '', fw: c.fw || 400, ink: c.ink || '#1F1E1B', bg: c.bg || '', on: !!c.on, x: c.on ? 16 : 0, aria: c.aria || '', pick: c.pick || (() => {}), btns: (c.btns || []).map((b) => ({ label: b[0], pick: b[1], aria: b[2] || b[0], line: b[3] ? '#E8B4AC' : '#CFCCC5', bg: b[3] ? '#FFF6F4' : '#FFFFFF', ink: b[3] ? '#9B2C20' : '#2E2D29' })) });
    const tog = (on, aria, pick) => ({ t: 'G', on, aria, pick, bg: on ? accent : '#CFCCC5' });
    const btns = (list) => ({ t: 'B', btns: list });
    const chip = (text, bg, ink) => ({ t: 'C', text, bg, ink });
    const T = (text, o) => Object.assign({ t: 'T', text }, o || {});
    const v = {
      setTitle: SET[ss - 1][0], setIcon: SET[ss - 1][1], crumbB: SET[ss - 1][0],   /* 칸 번호 ss(2~5)는 설정 메뉴 1~4 번째 + 1 */
      stabs: [], hbtns: [], noteOn: false, noteText: '', kvOn: false, kvTitle: '', kvSub: '', kv: [], invOn: false, invMail: '', invBr: [], invLk: [], invErrOn: false, invErr: '',
      cols: [], gcols: '1fr', srows: [], emptyOn: false, emptyText: '', addOn: false, addNew: () => {}, footOn: false, footText: '', headNote: '',
      toastOn: !!st.nt, toastText: st.nt || '', invType: () => {}, invCancel: () => {}, invSend: () => {}
    };
    // 열 폭 규칙(화면검사 묶음 나): 짧은 값 칸(이름·ID·메일·받는 사람)은 가장 긴 값만큼은 줄지 않고, 가장 넓은 비율 칸이 긴 글(안내멘트·주소, 240px 넘음)일 때만 그 칸이 줄어들며 말줄임. 다 짧으면 표가 넓어지고 가로로 밀어 봄
    const tw = (c) => { const x = c == null ? '' : (typeof c === 'string' ? c : (c.t === 'B' ? (c.btns || []).map((b) => b[0]).join('  ') : (c.text || ''))); let w = 0; for (const ch of String(x)) w += ch.charCodeAt(0) > 255 ? 14 : 8; return w + (c && c.t === 'C' ? 16 : 0) + 34; };
    const table = (cols, rows) => { v.cols = cols.map(([label]) => ({ label })); const fr = cols.map(([, w]) => (/fr$/.test(w) ? parseFloat(w) : 0)), big = fr.indexOf(Math.max.apply(null, fr)); v.gcols = cols.map(([label, w], j) => { if (!fr[j]) return w; const m0 = Math.max(tw(label), ...rows.map((r) => tw((r.cells || [])[j]))); if (j === big && m0 > 240) return 'minmax(120px,' + w + ')'; return 'minmax(' + Math.min(240, m0) + 'px,' + w + ')'; }).join(' '); v.srows = rows.map((r, i) => ({ key: r.key || String(i), bg: r.bg || '#FFFFFF', cells: r.cells.map(cell) })); };
    const toTrash = (d, what, kind, from) => { d[4].trash.unshift([kind + ' · ' + what, kind, '나', '방금', 30, from]); d[4].log.unshift(['방금', '나', kind, '지움', what + ' → 휴지통']); };

    if (ss === 0 || ss === 1) {
      const list = sd[ss], tb = list[tabI] || list[0];
      v.stabs = list.map((t, i) => tab(t.label, i, t.rows.length));
      v.headNote = tb.rows.length + '개';
      if (tb.note) { v.noteOn = true; v.noteText = tb.note; }
      if (tb.kv) {
        const k = sd.kv || { base: '입사일', legal: '켜짐 · 5명 이상', week: '40시간' };
        const cyc = (key, opts) => () => put((d) => { const c = Object.assign({ base: '입사일', legal: '켜짐 · 5명 이상', week: '40시간' }, d.kv); const i = opts.indexOf(c[key]); c[key] = opts[(i + 1) % opts.length]; d.kv = c; });
        v.kvOn = true; v.kvTitle = '연차 기준'; v.kvSub = '전체 관리자만 바꿉니다';
        v.kv = [{ label: '기준일', val: k.base, pick: cyc('base', ['입사일', '회계연도 · 1월 1일', '회계연도 · 3월 1일']) },
          { label: '법정 연차', val: k.legal, pick: cyc('legal', ['켜짐 · 5명 이상', '꺼짐']) },
          { label: '통상 근로자 주 시간', val: k.week, pick: cyc('week', ['40시간', '35시간']) }];
      }
      const ask = st.ask;
      table(tb.cols, tb.rows.map((r, i) => {
        const nm = r[0].text, key = ss + '-' + tabI + '-' + i, asking = ask === key;
        const del = () => { if (!asking) { this.setState({ ask: key }); return; } const label = tb.label; put((d) => { const row = d[ss][tabI].rows.splice(i, 1)[0]; toTrash(d, nm, label, { ss, tab: tabI, at: i, row }); }); this.setState({ ask: null }); this.flash('휴지통으로 옮겼습니다 · DB 관리 > 휴지통에서 되살릴 수 있습니다'); };
        return { key, bg: asking ? '#FFF6F4' : '#FFFFFF', cells: r.concat([btns(asking ? [['휴지통으로', del, nm + ' 휴지통으로', 1], ['취소', () => this.setState({ ask: null })]] : [['지우기', del, nm + ' 지우기']])]) };
      }));
      v.addOn = true;
      v.addNew = () => put((d) => { const t = d[ss][tabI]; t.rows.push(t.cols.slice(0, -1).map((c, j) => ({ t: 'T', text: j === 0 ? '새 ' + t.label : '—', fw: j === 0 ? 500 : 400 }))); });
    }

    if (ss === 2) {
      const on = sd[2].filter((a) => a.on), off = sd[2].filter((a) => !a.on);
      v.stabs = [tab('사용 중', 0, on.length), tab('꺼짐', 1, off.length)];
      v.headNote = '알림톡 ' + sd[2].length + '개';
      v.noteOn = true; v.noteText = '켜도 저절로 나가지 않습니다. 담당자가 [보내기]를 눌러야 나갑니다. 등하원 알림과 상담 신청 접수 안내만 바로 나갑니다. 템플릿 ID가 비어 있으면 보내지 않습니다.';
      const rows = (tabI === 0 ? on : off);
      table([['알림톡', '1.4fr'], ['켜짐', '72px'], ['받는 사람', '1fr'], ['템플릿 ID', '1fr'], ['안내멘트', '2.2fr']], rows.map((a) => {
        const flip = () => { put((d) => { const x = d[2].find((y) => y.n === a.n); x.on = !x.on; }); this.flash(a.n + (a.on ? ' 껐습니다 · 꺼짐 탭에 있습니다' : ' 켰습니다')); };
        return { key: a.n, cells: [T(a.n, { fw: 500 }), tog(a.on, a.n + ' 켜짐', flip), T(a.to), a.id ? T(a.id, { ink: '#4A4842' }) : chip('비어 있음 · 안 보냄', '#FDEBD9', '#8A4A0B'), T(a.msg, { ink: '#4A4842' })] };
      }));
      v.emptyOn = rows.length === 0; v.emptyText = tabI === 0 ? '켜 둔 알림톡이 없습니다.' : '꺼 둔 알림톡이 없습니다.';
      v.footOn = true; v.footText = '보낸 기록(보냄 · 대기 · 보내지 못함 · 취소)은 학생 > 연락처·발송 이력에서 봅니다.';
    }

    if (ss === 3) {
      const staff = sd[3].staff;
      v.stabs = [tab('직원', 0, staff.length), tab('역할별로 되는 일', 1)];
      v.headNote = '원장 1 · 강사 ' + staff.filter((s) => s.role === '강사').length;
      // 서버 모드(입구 ?srv=1로 로그인함): 초대 목록 · 초대 · 취소를 서버 창구로(원본 academy-management-v3 docs/화면-창구-연결.md 4장)
      const SV = (() => { try { return parent !== window && parent.hadaSrv && parent.hadaMe ? { srv: parent.hadaSrv, me: parent.hadaMe } : null; } catch (e) { return null; } })();
      if (tabI === 0 && SV) {
        const me = SV.me, brs = me.branches || [], bn = (ids) => (ids || []).map((id) => (brs.find((b) => b.id === id) || {}).name || '다른 관').join(', ');
        const INVERR = { '메일 꼴': '메일 주소를 확인해 주세요.', '이미 직원': '이미 들어와 있는 직원입니다.', '이미 초대 대기 중': '이미 초대해 둔 메일입니다.', '내 관이 아님': '고를 수 있는 관이 아닙니다.', '초대할 수 없는 역할': '원장만 직원을 초대할 수 있습니다.', '초대로 줄 수 없는 역할': '초대로는 강사만 들어옵니다.', '없는 초대': '이미 취소됐거나 받은 초대입니다.', net: '연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요.' };
        const say = (w) => INVERR[w] || (w ? '처리하지 못했습니다(' + w + ').' : '처리하지 못했습니다.');
        // 초대 대기 + 들어온 직원(op staff, 열째 마이그레이션)을 함께 읽음 — 둘 다 원장만
        const load = () => { if (this._invL) return; this._invL = 1; Promise.all([SV.srv.call({ op: 'invites' }), SV.srv.call({ op: 'staff' })]).then(([r, s]) => { this._invL = 0; const bad = [r, s].find((x) => !x || !x.ok); this.setState({ srvInv: r && r.ok ? r.rows : [], srvStaff: s && s.ok ? s.rows : null, srvInvE: bad ? say(bad && bad.why) : '' }); }); };
        const boss = me.role === '원장';   // 초대 목록 · 초대 · 취소는 원장만(서버도 강사는 거절)
        if (boss && st.srvInv === undefined) load();
        const inv = boss ? st.srvInv || [] : [];
        const open = !!st.cfg, brCur = st.invB && brs.some((b) => b.name === st.invB) ? st.invB : (brs[0] || {}).name;
        v.headNote = boss && Array.isArray(st.srvStaff) ? '원장 ' + st.srvStaff.filter((p) => p.role === '원장').length + ' · 강사 ' + st.srvStaff.filter((p) => p.role === '강사').length + ' · 초대 대기 ' + inv.length : me.role;
        v.hbtns = me.role === '원장' ? [{ label: '직원 초대', exp: open, pick: () => this.setState({ cfg: !open, invM: '', invB: brCur, invE: '' }), line: accent, bg: open ? '#E8EDF8' : accent, ink: open ? accent : '#FFFFFF', fw: open ? 500 : 700 /* 대표 261208 부품 결정 5-1 */ }] : [];
        if (open) {
          const sel = (cur, label, key) => ({ label, on: cur === label, line: cur === label ? accent : '#CFCCC5', bg: cur === label ? '#E8EDF8' : '#FFFFFF', ink: cur === label ? accent : '#2E2D29', pick: () => this.setState({ [key]: label }) });
          v.invOn = true; v.invMail = st.invM || '';
          v.invBr = brs.map((b) => sel(brCur, b.name, 'invB'));
          v.invLk = [sel('새 직원 줄', '새 직원 줄', 'invL')];
          v.invErrOn = !!st.invE; v.invErr = st.invE || '';
          v.invType = (e) => { this.state.invM = e && e.target ? e.target.value : ''; };
          v.invCancel = () => this.setState({ cfg: false });
          v.invSend = () => {
            if (this._invS) return;
            const m = (this.state.invM || '').trim().toLowerCase(), b = brs.find((x) => x.name === brCur);
            if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) { this.setState({ invE: '메일 주소를 확인해 주세요.' }); return; }
            this._invS = 1;
            SV.srv.call({ op: 'invite', email: m, role: '강사', branches: b ? [b.id] : [] }).then((r) => {
              this._invS = 0;
              if (!r || !r.ok) { this.setState({ invE: say(r && r.why) }); return; }
              this.setState({ cfg: false, srvInv: undefined }); this.flash(m + ' 초대함 · 메일은 가지 않습니다. 이 구글 계정으로 로그인하라고 알려 주세요');
            });
          };
        }
        const roleChip = (r) => r === '원장' ? chip('원장', '#E1EAFB', '#2349A3') : chip(r, '#EFEEEB', '#2E2D29');
        const people = boss && Array.isArray(st.srvStaff) ? st.srvStaff : [{ id: 'me', name: me.name || '나', email: me.email, role: me.role, branches: brs.map((b) => b.id) }];
        const rows = people.map((p) => ({ key: 'u-' + p.id, cells: [T(p.name || '—', { fw: 500 }), T(p.email || '', { ink: '#4A4842' }), roleChip(p.role), T(p.role === '원장' ? '모든 관' : bn(p.branches)), chip('사용 중', '#DDF1E3', '#1E6B3A'), btns([])] }))
          .concat(inv.map((x) => ({ key: x.id, cells: [T('—', { ink: '#6B6962' }), T(x.email, { ink: '#4A4842' }), chip(x.role, '#EFEEEB', '#2E2D29'), T(bn(x.branches)), chip('초대 대기', '#FDEBD9', '#8A4A0B'),
            btns([['초대 취소', () => { if (this._invS) return; this._invS = 1; SV.srv.call({ op: 'revoke', id: x.id }).then((r) => { this._invS = 0; if (!r || !r.ok) { this.flash(say(r && r.why)); return; } this.setState({ srvInv: undefined }); this.flash(x.email + ' 초대를 취소했습니다'); }); }, x.email + ' 초대 취소', 1]])] })));
        table([['이름', '1fr'], ['메일', '1.6fr'], ['역할', '80px'], ['볼 수 있는 관', '1fr'], ['상태', '1fr'], ['', '200px']], rows);
        v.stabs[0] = tab('직원', 0, rows.length);
        if (st.srvInvE) { v.noteOn = true; v.noteText = '직원 · 초대 목록을 읽지 못했습니다 — ' + st.srvInvE; }
        v.footOn = true; v.footText = boss ? '로그인은 초대받은 구글 계정입니다. 초대 메일은 가지 않으니, 초대한 분께 그 구글 계정으로 로그인하라고 직접 알려 주세요.' : '직원 목록과 초대는 원장이 봅니다.';
      } else if (tabI === 0) {
        const open = !!st.cfg;
        v.hbtns = [{ label: '직원 초대', exp: open, pick: () => this.setState({ cfg: !open, invM: '', invB: '본관', invL: '새 직원 줄', invE: '' }), line: accent, bg: open ? '#E8EDF8' : accent, ink: open ? accent : '#FFFFFF', fw: open ? 500 : 700 /* 대표 261208 부품 결정 5-1 */ }];
        if (open) {
          const sel = (cur, label, key) => ({ label, on: cur === label, line: cur === label ? accent : '#CFCCC5', bg: cur === label ? '#E8EDF8' : '#FFFFFF', ink: cur === label ? accent : '#2E2D29', pick: () => this.setState({ [key]: label }) });
          v.invOn = true; v.invMail = st.invM || '';
          v.invBr = ['본관', '2관'].map((b) => sel(st.invB || '본관', b, 'invB'));
          v.invLk = sd[3].unlinked.map((n) => n + ' (로그인 없음)').concat(['새 직원 줄']).map((b) => sel(st.invL || '새 직원 줄', b, 'invL'));
          v.invErrOn = !!st.invE; v.invErr = st.invE || '';
          v.invType = (e) => { this.state.invM = e && e.target ? e.target.value : ''; };
          v.invCancel = () => this.setState({ cfg: false });
          v.invSend = () => {
            const m = (this.state.invM || '').trim();
            if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) { this.setState({ invE: '메일 주소를 확인해 주세요.' }); return; }
            if (staff.some((s) => s.mail === m)) { this.setState({ invE: '이미 등록된 메일입니다.' }); return; }
            const lk = st.invL || '새 직원 줄', nm = lk === '새 직원 줄' ? m.split('@')[0] : lk.replace(' (로그인 없음)', '');
            put((d) => { d[3].staff.push({ name: nm, mail: m, role: '강사', br: st.invB || '본관', st: '초대 대기' }); d[3].unlinked = d[3].unlinked.filter((x) => x !== nm); });
            this.setState({ cfg: false }); this.flash(m + '로 초대 메일을 보냈습니다');
          };
        }
        table([['이름', '1fr'], ['메일', '1.6fr'], ['역할', '80px'], ['볼 수 있는 관', '1fr'], ['상태', '1fr'], ['', '200px']], staff.map((s, i) => {
          const wait = s.st === '초대 대기';
          const b = wait ? [['다시 보내기', () => this.flash(s.mail + '로 다시 보냈습니다'), s.name + ' 초대 다시 보내기'], ['초대 취소', () => { put((d) => { d[3].staff.splice(i, 1); d[3].unlinked.push(s.name); }); this.flash(s.name + ' 초대를 취소했습니다'); }, s.name + ' 초대 취소', 1]] : [];
          return { key: s.mail, cells: [T(s.name, { fw: 500 }), T(s.mail, { ink: '#4A4842' }), s.role === '원장' ? chip('원장', '#E1EAFB', '#2349A3') : chip('강사', '#EFEEEB', '#2E2D29'), T(s.br), wait ? chip('초대 대기', '#FDEBD9', '#8A4A0B') : chip('사용 중', '#DDF1E3', '#1E6B3A'), btns(b)] };
        }));
        v.footOn = true; v.footText = '로그인은 메일 + 비밀번호입니다. 초대받은 메일만 들어올 수 있고, 아무나 가입할 수는 없습니다.';
      } else {
        const Y = chip('됨', '#DDF1E3', '#1E6B3A'), N = chip('안 됨', '#EFEEEB', '#6B6962');
        table([['할 수 있는 일', '2fr'], ['원장', '1fr'], ['강사', '1fr']], [
          ['볼 수 있는 관', chip('모든 관 · 관 필터', '#DDF1E3', '#1E6B3A'), chip('소속 관만', '#EFEEEB', '#2E2D29')],
          ['출결 · 보강', Y, Y], ['이 수업만 옮기기 · 휴강', Y, Y], ['이후 모든 수업(시간표 나누기) · 시간표 고치기', Y, N],
          ['재무(수강료 · 청구 · 손익)', Y, N], ['설정 · DB 관리', Y, N], ['직원 초대', Y, N]
        ].map((r, i) => ({ key: 'r' + i, cells: [T(r[0], { fw: 500 }), r[1], r[2]] })));
        v.footOn = true; v.footText = '역할은 원장 · 강사 둘입니다. 원장은 한 명입니다. 권한이 없는 화면에서는 안내와 [권한 요청] 단추가 보입니다.';
      }
    }

    if (ss === 4) {
      const D = sd[4];
      v.stabs = [tab('표 한눈에', 0, D.tables.length), tab('메뉴 편집', 1), tab('변경 기록', 2)];
      v.headNote = '원장만';
      if (tabI === 0) {
        const kc = { 일반: ['#EFEEEB', '#2E2D29'], 부속형: ['#ECE3F8', '#5B3499'], 옵션형: ['#D8F0EE', '#14625D'] };
        v.noteOn = true; v.noteText = '표마다 칸 · 연결 · 보이는 곳을 한눈에 봅니다. 여기서 숨기는 것은 화면에서만 숨기는 것이고, 권한으로 칸을 막지는 않습니다.';
        table([['표', '1fr'], ['꼴', '96px'], ['칸', '64px'], ['연결', '2fr'], ['보이는 메뉴', '1.4fr']], D.tables.map((r) => ({ key: r[0], cells: [T(r[0], { fw: 500 }), chip(r[1], kc[r[1]][0], kc[r[1]][1]), T(r[2] + '개'), T(r[3], { ink: '#4A4842' }), T(r[4], { ink: '#4A4842' })] })));
      } else if (tabI === 1) {
        v.hbtns = [{ label: '학원 기본으로 저장', exp: false, pick: () => this.flash('지금 메뉴를 학원 기본으로 저장했습니다'), line: '#CFCCC5', bg: '#FFFFFF', ink: '#2E2D29', fw: 500 }];
        v.noteOn = true; v.noteText = '숨김을 켜면 그 하위 메뉴가 사이드 메뉴에서 빠집니다. [학원 기본으로 저장]은 전체 관리자만 누를 수 있습니다.';
        const rows = [];
        D.menu.forEach(([g, items], gi) => items.forEach((it, j) => {
          const mv = (dj) => () => put((d) => { const a = d[4].menu[gi][1], k = j + dj; if (k < 0 || k >= a.length) return; const x = a[j]; a[j] = a[k]; a[k] = x; });
          rows.push({ key: g + it.n, bg: it.hide ? '#F7F7F5' : '#FFFFFF', cells: [T(j === 0 ? g : '', { fw: 700, ink: '#6B6962' }), T(it.n, { fw: 500, ink: it.hide ? '#6B6962' : '#1F1E1B' }), tog(it.hide, it.n + ' 숨김', () => put((d) => { d[4].menu[gi][1][j].hide = !it.hide; })), btns([['위로', mv(-1), it.n + ' 위로'], ['아래로', mv(1), it.n + ' 아래로']])] });
        }));
        table([['묶음', '96px'], ['하위 메뉴', '1.4fr'], ['숨김', '72px'], ['순서', '160px']], rows);
      } else if (tabI === 2) {
        table([['언제', '112px'], ['누가', '96px'], ['표', '96px'], ['한 일', '72px'], ['무엇', '2.4fr']], D.log.map((r, i) => ({ key: 'l' + i, cells: [T(r[0], { ink: '#4A4842' }), T(r[1]), T(r[2]), chip(r[3], r[3] === '지움' ? '#FBE4E1' : '#EFEEEB', r[3] === '지움' ? '#9B2C20' : '#2E2D29'), T(r[4])] })));
        v.footOn = true; v.footText = '표 · 한 일 · 사람으로 거르고, 100줄씩 더 불러옵니다.';
      }
    }
    // 설정 > 휴지통(대표 261208 "설정에 휴지통 만들어줘"): 설정 표에서 지운 줄 + 모든 표 화면에서 [휴지통]으로 옮긴 줄(브라우저 저장 hada-v3-screen-<화면>의 lx.del)
    //   되살리기 = 그 화면 저장에서 del을 지움(열린 화면은 storage 알림으로 바로 다시 읽음) · 영구 삭제 = 목록에서 빼고 줄은 계속 숨김(hada-v3-trash-gone)
    // 서버 모드(입구 로그인): 서버 휴지통(trashList · restore · purge) — 아래 브라우저 저장 판 대신
    let SV = null; try { SV = parent !== window && parent.hadaSrv && parent.hadaMe ? parent.hadaSrv : null; } catch (e) { SV = null; }
    if (ss === 5 && SV) {
      const ask = st.ask, own = (parent.hadaMe || {}).role === '원장', call = (op) => Promise.resolve(SV.call(op)).catch(() => ({ ok: false, why: 'net' }));
      const load = () => { this._trQ = 1; return call({ op: 'trashList' }).then((r) => { this._trQ = 0; this.setState({ srvTr: r.ok ? r.rows || [] : [], srvTrE: r.ok ? '' : (r.why === 'net' ? '연결에 문제가 있습니다.' : r.why || '읽지 못했습니다.') }); }); };
      if (!this._trQ && (st.srvTr === undefined || Date.now() - (this._trAt || 0) > 4000)) { this._trAt = Date.now(); load(); }   // 다른 화면에서 지운 줄도 보이게(열 때마다 · 4초에 한 번까지)
      const rows = st.srvTr || [], fmt = (s) => String(s || '').slice(0, 10).split('-').join('.');   // 역슬래시 없이(이 파일은 글자 틀에 넣어져 역슬래시가 빠짐)
      v.noteOn = true; v.noteText = '모든 화면에서 지운 줄이 30일 동안 여기에 모입니다. [되살리기]를 누르면 원래 화면에 다시 보입니다. 30일이 지나면 저절로 영구 삭제됩니다. 영구 삭제는 원장만 할 수 있습니다.';
      v.headNote = st.srvTr === undefined ? '읽는 중' : rows.length + '개';
      const act = (op, r, msg) => { this.setState({ ask: null, srvTr: rows.filter((x) => x !== r) }); this.flash(msg); call({ op, items: [{ t: r.t, id: r.id }] }).then((x) => { if (!x.ok) this.flash(x.why === 'net' ? '연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요.' : x.why || '처리하지 못했습니다.'); load(); }); };
      table([['지운 것', '1.8fr'], ['표', '112px'], ['지운 날', '104px'], ['남은 날', '80px'], ['', '240px']], rows.map((r) => {
        const key = 'v' + r.t + r.id, asking = ask === key;
        const back = () => act('restore', r, r.title + ' · 되살렸습니다(' + r.label + ')');
        const kill = () => { if (!asking) { this.setState({ ask: key }); return; } act('purge', r, r.title + ' 영구 삭제했습니다'); };
        return { key, bg: asking ? '#FFF6F4' : '#FFFFFF', cells: [T(r.title, { fw: 500 }), T(r.label), T(fmt(r.at), { ink: '#4A4842' }), T(r.left + '일', { ink: r.left <= 7 ? '#9B2C20' : '#4A4842' }),
          btns(asking ? [['되돌릴 수 없음 · 지우기', kill, r.title + ' 영구 삭제 확인', 1], ['취소', () => this.setState({ ask: null })]] : [['되살리기', back, r.title + ' 되살리기']].concat(own ? [['영구 삭제', kill, r.title + ' 영구 삭제', 1]] : []))] };
      }));
      v.emptyOn = st.srvTr !== undefined && rows.length === 0; v.emptyText = st.srvTrE || '휴지통이 비었습니다.';
    }
    if (ss === 5 && !SV) {
      const D = sd[4], ask = st.ask, LS = typeof localStorage !== 'undefined' ? localStorage : null;
      const NM = { stu: '학생', enr: '등록', cls: '클래스', staff: '직원', todo: '할 일', note: '기록장', files: '자료실', consult: '상담', report: '보고·안내', sends: '발송 이력', lesson: '수업', makeup: '보강', tt: '시간표', lib: '라이브러리', prog: '진도', slog: '학습 기록', routine: '루틴', exam: '시험', fee: '수강료', bill: '청구', bitem: '청구 항목', base: '기준 정보', leave: '휴가' };
      let gone = {}; try { gone = JSON.parse((LS && LS.getItem('hada-v3-trash-gone')) || '{}') || {}; } catch (e) { gone = {}; }
      const day0 = (x) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(x || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
      const rows = [];
      if (LS) for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (!/^hada-v3-screen-/.test(k)) continue; const id = k.slice(15); let o = null; try { o = JSON.parse(LS.getItem(k) || 'null'); } catch (e) {} const del = (o && o.s && o.s.lx && o.s.lx.del) || {};
        Object.keys(del).forEach((nm) => { if (!del[nm] || gone[id + '|' + nm]) return; const d0 = day0(del[nm]), left = d0 ? Math.max(0, 30 - Math.floor((Date.now() - d0.getTime()) / 864e5)) : 30; const add = (o.s.lx.add || []).find((a) => 'nid:' + a.nid === nm); rows.push({ kind: 'scr', id, nm, what: add ? (add.name || '이름 없음') : String(nm).replace(/^dup:/, ''), tb: NM[id] || id, at: d0 ? String(del[nm]).slice(0, 10).replace(/-/g, '.') : '-', left }); }); }
      D.trash.forEach((r, i) => rows.push({ kind: 'set', i, what: r[0], tb: r[1], at: r[3], left: r[4] }));
      v.noteOn = true; v.noteText = '모든 화면에서 지운 줄이 30일 동안 여기에 모입니다. [되살리기]를 누르면 원래 화면에 다시 보입니다. 30일이 지나면 저절로 영구 삭제됩니다.';
      v.headNote = rows.length + '개';
      const scrPut = (r, fn) => { if (!LS) return; const k = 'hada-v3-screen-' + r.id; try { const o = JSON.parse(LS.getItem(k) || 'null'); if (!o || !o.s) return; o.s.lx = o.s.lx || {}; fn(o.s.lx); LS.setItem(k, JSON.stringify(o)); } catch (e) {} };
      table([['지운 것', '1.8fr'], ['표', '112px'], ['지운 날', '104px'], ['남은 날', '80px'], ['', '240px']], rows.map((r) => {
        const key = 't' + (r.kind === 'scr' ? r.id + '|' + r.nm : 's' + r.i), asking = ask === key;
        const back = () => { if (r.kind === 'scr') { scrPut(r, (lx) => { if (lx.del) delete lx.del[r.nm]; }); this.setState({ trV: (st.trV || 0) + 1 }); }
          else put((d) => { const x = d[4].trash.splice(r.i, 1)[0], fr = x[5]; if (fr) d[fr.ss][fr.tab].rows.splice(Math.min(fr.at, d[fr.ss][fr.tab].rows.length), 0, fr.row); d[4].log.unshift(['방금', '나', x[1], '되살림', x[0]]); });
          this.flash(r.what + ' · 되살렸습니다(' + r.tb + ')'); };
        const kill = () => { if (!asking) { this.setState({ ask: key }); return; }
          if (r.kind === 'scr') { gone[r.id + '|' + r.nm] = 1; try { LS.setItem('hada-v3-trash-gone', JSON.stringify(gone)); } catch (e) {} } else put((d) => { d[4].trash.splice(r.i, 1); });
          this.setState({ ask: null, trV: (st.trV || 0) + 1 }); this.flash(r.what + ' 영구 삭제했습니다'); };
        return { key, bg: asking ? '#FFF6F4' : '#FFFFFF', cells: [T(r.what, { fw: 500 }), T(r.tb), T(r.at, { ink: '#4A4842' }), T(r.left + '일', { ink: r.left <= 7 ? '#9B2C20' : '#4A4842' }),
          btns(asking ? [['되돌릴 수 없음 · 지우기', kill, r.what + ' 영구 삭제 확인', 1], ['취소', () => this.setState({ ask: null })]] : [['되살리기', back, r.what + ' 되살리기'], ['영구 삭제', kill, r.what + ' 영구 삭제', 1]])] };
      }));
      v.emptyOn = rows.length === 0; v.emptyText = '휴지통이 비었습니다.';
    }
    // 화면 안 설명 문장은 두지 않고 제목 옆 (?)에(평가셋 261208 '설명은 (?)에' · 화면검사 묶음 다)
    v.tabRowD = (v.stabs.length || v.hbtns.length) ? 'flex' : 'none'; v.headRows = v.tabRowD === 'flex' ? '134px' : '92px';   // 탭·머리 단추가 없는 화면(휴지통)은 빈 띠 없이
    v.hlpText = [v.noteOn ? v.noteText : '', v.footOn ? v.footText : ''].filter(Boolean).join(' '); v.hlpOn = !!v.hlpText;
    return v;
  }

