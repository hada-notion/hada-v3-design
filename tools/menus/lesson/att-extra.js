  // ── 출결(attck) 덧붙임 — 일반 표 + 체크 명세 위에 얹는 것만(옛 손글 블록 att-block.js 를 명세로 옮김, 2-3-40 · 261213) ──
  //   명세(index.cjs attck)가 하는 것: 체크 보기 · 수업별 묶음 · 상태 3개 · 전원 출석 · 메모 · 날짜 칸. 여기는 값 계산 · 줄 규칙만:
  //   줄 = 시간표 × 등록(std/att-rows.js attData0) · 그 반 담당 강사 · 조교만 수정(mine) · 학부모 알림은 담당자가 [보내기]를 눌러야만 나감 — 여기서는 자동으로 보내지 않음(예시 저장만) · 출결 줄은 여기서 만들지 않음
  attSt() { const o = (n) => this.optBy(n), L = ((this.PS() || {}).check || {}).states || [];   /* 날것 명세(PS) — SPEC()이 check.states를 c 꼴로 덮으므로 SPEC0을 읽지 않음 */ return L.map((x) => ({ v: x.v, sym: x.sym, c: [o(x.color).bg, o(x.color).ink, o(x.color).dot] })); }   /* ⑥ 출결 표시(대표 261214): 상태 · 기호 · 색 원본 = 명세 check.states 한 곳(lesson/index.cjs attck) — 여기서 따로 적지 않음. 색 = 옵션 이름 조회 optBy([바탕, 글자, 점]) */
  /* ⑥-03 출결 점 한 조각(대표 261214): 표 칸 · 학생 › 출결 탭 · 수업 블록이 같은 기호 · 색을 이 함수 하나에서 받음. 기호 · 색 = attSt(명세 check.states). 값이 비면 빈 칸(점선 테두리) — 수업이 끝난 뒤에만 상태-경고 점(놓친 체크).
     부르는 쪽: attDot(출결 값, 수업 끝남 여부) → { v, sym, c: [바탕, 글자, 점], empty, warn, dash } */
  attDot(v, ended) { const s = this.attSt().find((q) => q.v === v); if (s) return { v: s.v, sym: s.sym, c: s.c, empty: false, warn: false, dash: false };
    const W = this.STONE().경고[5], NO = this.dotPal().기본; return { v: '', sym: '', c: [NO, NO, ended ? W : NO], empty: true, warn: !!ended, dash: true }; }
  attEnded(day, e) { const T = this.attDay(0), d = String(day || '').replace(/-/g, '.'); if (!d) return false; if (d < T) return true; if (d > T) return false; const n = new Date(); return e != null && e <= n.getHours() + n.getMinutes() / 60; }
  attK(n) { return this.PS().cols.find((c) => c.name === n).key; }
  srcData0() { return this.attData0().map((r) => ({ k0: r.k0, name: r.name, status: '출결', x: { mk: r.mk, mine: r.mine, tch: r.tch, s: r.s, e: r.e }, f: { '수업': r.lesson, '학교': r.school, '학년': r.grade, '출결': r.att, '메모': r.memo, '날짜': r.date } })); }
  attData() { const K = (n) => this.attK(n); return this.plData().map((r) => ({ k0: r.k0, name: r.name, school: r[K('학교')], grade: r[K('학년')], att: r[K('출결')], memo: r[K('메모')], mk: r.mk, lesson: r[K('수업')], date: r[K('날짜')], tch: r.tch, mine: r.mine, s: r.s, e: r.e, status: r[K('날짜')] < this.attDay(0) ? '지난' : '오늘' })); }   /* 모바일 · 규칙 검사가 읽는 옛 줄 모양 */
  attCkSet(list, P) {   /* {칸 이름: 값} → LX.ed[열쇠] 한 번에(출결 · 메모) — 저장 모양 { att, memo } 는 수업 · 학생 화면이 같이 읽음(hada-v3-screen-attck) */
    const K = { '출결': 'att', '메모': 'memo', '사유': 'reason' }, LX = JSON.parse(JSON.stringify(this.state.lx || {})); LX.ed = Object.assign({}, LX.ed || {});
    list.forEach((r) => { const k = this.rowKey(r), o = Object.assign({}, LX.ed[k] || {}); Object.keys(P).forEach((n) => { if (K[n]) o[K[n]] = P[n]; }); LX.ed[k] = o; });
    this.setState({ lx: LX }); }
  // 출결 사유 시트(조립-04 · 대표 261214 · 서버 attendances.reason · 옵션 목록 makeup_reason = 옵션 메뉴 '보강 사유'): 지각 · 결석이 되는 순간 사유(옵션에서 고름, 선택) + 메모 한 줄(내부용)을 받는 창. 저장 = attCkSet { 사유 → reason, 메모 → memo }(서버 연결 때 열 '사유' · '메모'). 체험 처음 값 = 서버 처음 값(결석 · 병결 · 가족 행사 · 학교 행사 · 기타).
  attReasonOpts() { const L = this.optNames ? (this.optNames('보강 사유') || []) : []; return [{ v: '', t: '사유 안 고름' }].concat((L.length ? L : ['결석', '병결', '가족 행사', '학교 행사', '기타']).map((x) => ({ v: x, t: x }))); }
  attReasonDecl(r) { const A = this.attK('출결'), who = String(r.name || '').trim();
    return (v) => ({ title: '출결 사유 · ' + who, okT: '저장', okOff: '', whoT: r[A] + ' 처리한 학생', who: [who + ' · ' + (r[this.attK('수업')] || '')], fields: [{ id: 'why', label: '사유', kind: 'sel', v: v.why === undefined ? (r.reason || '') : v.why, opts: this.attReasonOpts() }, { id: 'memo', label: '메모(한 줄, 내부용)', kind: 'text', v: v.memo === undefined ? (r[this.attK('메모')] || '') : v.memo }].concat(r[A] === '결석' ? [{ id: 'go', label: '저장 뒤 보강 메뉴로 가서 배정하기', kind: 'check', v: v.go === undefined ? '' : v.go }] : []),
      lnT: '이 일이 일으키는 것', lines: [{ t: '출결은 이미 저장됐습니다' }, { t: '사유와 메모만 더합니다' }], resultT: '사유를 저장했습니다',
      ok: (w) => { this.attCkSet([r], { '사유': (w && w.why) || '', '메모': (w && w.memo) || '' }); if (w && w.go === '1') setTimeout(() => this.menuGo([7, 2]), 0); return { ok: 1, fail: [] }; } }); }   /* 결석 직후 보강 배정(#26 · #27): 보강 배정 창은 보강 화면 연결이라 여기서는 보강 메뉴로 이동만(그 학생 줄은 배정 전에 있음) */
  attAfterSet(list, P) { const A = P && P['출결']; if (list && list.length === 1 && (A === '지각' || A === '결석')) { const r = list[0]; setTimeout(() => this.openConfirm(this.attReasonDecl(Object.assign({}, r, { [this.attK('출결')]: A })), '출결 사유'), 0); } }
  plPost(q) { const o = Object.assign({}, q); if (q.reason !== undefined) o.reason = q.reason; if (q.att !== undefined) o[this.attK('출결')] = q.att; if (q.memo !== undefined) o[this.attK('메모')] = q.memo; return o; }   /* 저장된 고친 값 { att, memo } 를 표 칸으로 */
  plRowMenu() { return []; }
  plRowAct() {}
  plPerm() { return { make: { v: '불가', why: '출결은 수업에서 생깁니다 — 수업에 학생이 들어오면 줄이 생깁니다', go: { label: '수업에서 생성 →', menu: ['수업', '수업'] } }, edit: { v: '일부', why: '맡은 가지가 아님 — 읽기만' }, trash: { v: '일부', why: '삭제할 수 없는 줄입니다(이미 삭제했거나 권한 없음).' }, trashKind: 'trash', cascade: ['learning_records', 'test_scores', 'homework_checks', 'routine_checks'] }; }
  plEdX(e) {   /* 보조창 저장 = 출결 · 메모만(배정 반 강사 · 조교만) */
    const r = this.plData().find((x) => this.rowKey(x) === e.key), A = this.attK('출결'), M = this.attK('메모'); if (r && r.mine === false) { this.flash('배정 반 강사 · 조교만 수정합니다(' + r.tch + ' 반)'); return true; }
    const before = JSON.parse(JSON.stringify(this.state.lx || {})), LX = JSON.parse(JSON.stringify(this.state.lx || {})), ok = ['', '출석', '지각', '결석'].includes(e[A]) ? e[A] : (r ? r[A] : '');
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: Object.assign({}, (LX.ed || {})[e.key] || {}, { att: ok, memo: e[M] }) });
    this.setState({ lx: LX }); this.notice(String(e.name).trim() + ' 출결을 저장했습니다', before); return true; }
  plZT() { return [{ tab: '이 학생 출결', em: (r) => this.attEm(r) }]; }
  // 보조창 '이 학생 출결' = 출결 표를 이 학생으로 거른 끼워 넣는 보기(체크 · 캘린더), 값 넣기 = 표와 같은 attCkSet, 권한 = 줄의 mine(배정 반만)
  attEm(r) { const pk = this.rowKey(r), K = (n) => this.attK(n), dd = (x) => String(x[K('날짜')] || '').replace(/\./g, '-'), ST = this.attSt(), DT = (x) => this.attDot(x[K('출결')], this.attEnded(x[K('날짜')], x.e))     /* 점 하나 = attDot */, NO = this.dotPal().기본;
    const L = this.plData().filter((x) => x.name === r.name).sort((a, b) => (dd(a) < dd(b) ? 1 : dd(a) > dd(b) ? -1 : (a.s || 0) - (b.s || 0)));
    return { id: 'attstu', pk, base: dd(r) || undefined, t: (r.name || '학생') + ' 출결', unit: '회', kinds: ['check', 'cal'], rows: () => L, key: (x) => this.rowKey(x), none: '출결이 없습니다',
      line: (x) => { const ls = String(x[K('수업')] || '').replace(/^\S+\s/, '').split(' · '); return { t: (+dd(x).slice(5, 7)) + '/' + (+dd(x).slice(8, 10)) + ' ' + (ls[0] || ''), s: [ls.slice(1).join(' · '), x.mk ? '보강' : '', x[K('메모')]].filter(Boolean).join(' · '), dot: DT(x).c[2] }; },
      check: { t: '출결', opts: ST.map((s) => [s.v, s.c[1]]), get: (x) => x[K('출결')], set: (x, v) => this.attCkSet([x], { '출결': v }), can: (x) => x.mine !== false },
      date: (x) => dd(x), dot: (x) => DT(x).c[2], leg: ST.map((s) => ({ t: s.v, c: s.c[1] })).concat([{ t: '미체크(수업 끝난 뒤 = 경고 점)', c: NO }]),
      detail: (x) => [['학생', x.name], ['수업', x[K('수업')]], ['날짜', x[K('날짜')]], ['메모', x[K('메모')]]], perm: { add: false, edit: true }, note: '다른 강사 반 줄은 흐리게 — 배정 반 강사 · 조교만 수정합니다.' }; }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(), K = (n) => this.attK(n), ST = this.attSt(), P = this.PS(), NO = this.optClr('기본'), cc = (r) => { const d = this.attDot(r[K('출결')], false); return d.empty ? NO : d.c.slice(0, 2); };
    s.period = { col: '날짜', units: { '출결': 'day' }, label: '출결 날짜' };   /* 탭은 하나 + 날짜 선택(대표 261211 · 오늘 기본, ‹ 어제 · 내일 › · 오늘로) */
    s.tabs = s.tabs.map((t) => Object.assign({}, t, { status: undefined, color: this.dotPal()['파랑-진함'], empty: { how: '이 날 수업에 학생이 들어오면 출결 줄이 생깁니다', go: [{ menu: [7, 0], label: '수업 보러 가기' }] } }));
    s.cols.forEach((c) => { if (c.name === '출결') Object.assign(c, { cfix: '출결', ph: '출결', chip: cc, type: 'cyc', states: ST.map((x) => ({ v: x.v, t: x.v, c: x.c.slice(0, 2) })).concat([{ v: '', t: '미체크', c: NO }]), get: (r) => r[K('출결')] || '', set: (r, v) => { const before = JSON.parse(JSON.stringify(this.state.lx || {})); this.attCkSet([r], { '출결': v }); this.notice(String(r.name || '').trim() + ' 출결 ' + (v || '미체크'), before); this.attAfterSet([r], { '출결': v }); },   /* 칩 한 번 = 토스트 + 되돌리기(#18 · 휴대폰에는 Ctrl+Z가 없음 — 공용 notice의 되돌리기) */ ro: (r) => r.mine === false, empty: '미체크' });   /* 출결 칩(탭설계-04 · 대표 261214 칩 칸): 표 보기에서 칩 한 번 = 다음 상태(출석→지각→결석→미체크), 읽기만(다른 선생님 반)은 안 눌림 — 저장은 체크 보기와 같은 attCkSet */ if (c.name === '메모') c.ph = '예: 병결 연락 받음'; });
    s.xcols = s.cols.filter((c) => c.name === '날짜'); s.cols = s.cols.filter((c) => c.name !== '날짜');   /* 날짜 = 기간 머리가 거는 칸(표 열 아님) */
    s.cover = cc; s.addTip = '출결은 수업에서 생깁니다'; s.mvText = '출결은 수업에서 생깁니다'; s.cardNote = '출결 상태 색 표지';
    s.aside.head = (r) => ({ info: [r[K('수업')], r[K('날짜')], r[K('출결')] || '미체크', r.reason].filter(Boolean) });
    s.aside.blocks = (r, c) => ({ secs: this.asSecs([{ title: '기본 정보', rows: s.cols.map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })) }], c, 0) });
    Object.assign(s.hooks, { ckSet: (list, P) => { this.attCkSet(list, P); this.attAfterSet(list, P); }, addRow: () => this.flash('출결은 여기서 생성하지 않습니다 · 수업 일정에서 학생을 추가하면 생깁니다'), bkOpen: () => this.flash('출결은 여러 줄 한 번에 추가를 쓰지 않습니다') });
    Object.assign(s.check, { tag: (r) => (r.mk ? '보강' : ''), can: (r) => (r.mine === false ? '배정 반 강사 · 조교만 수정합니다(' + r.tch + ' 반)' : true),
      when: { day: (r) => r[K('날짜')], s: (r) => r.s, e: (r) => r.e, today: () => this.attDay(0) } });   /* 시간 기준(지금 수업 줄 · 놓침 · 완료 · 예정, day = YYYY.MM.DD 글자, s · e = 소수 시간) */
    s.print = { sens: /$^/, warn: '', sub: (d) => [d[K('수업')], d[K('날짜')], d[K('출결')] || '미체크'], boxes: [['info', '기본 정보']],
      detail: (d, on) => on.info ? [{ title: '기본 정보', rows: [['수업', d[K('수업')]], ['날짜', d[K('날짜')]], ['학교', d[K('학교')]], ['학년', d[K('학년')]], ['출결', d[K('출결')] || '미체크'], ['메모', d[K('메모')]]].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [] };
    const row = (r) => ({ name: r.name, 수업: String(r[K('수업')] || '').replace(/^\S+\s/, ''), 날짜: String(r[K('날짜')] || '').replace(/\./g, '-'), 출결: r[K('출결')] || '미체크' });
    s.dash = this.dashTable(P.dash, { t: P.title, unit: P.unit, cols: [{ name: '학생', type: 'text', get: (r) => row(r).name }, { name: '수업', type: 'text', get: (r) => row(r).수업 }, { name: '날짜', type: 'text', get: (r) => row(r).날짜 }, { name: '출결', type: 'opt', get: (r) => row(r).출결 }], rows: () => this.plData() });
    return (this._spX = s); }
