  // ── 진도 덧붙임(6-6 · 대표 261221 초안 31줄 · 83줄) — 줄 = 진도교재 한 권 = 학생(수강) × 교재. 이름 칸 = 학생. 서버 모델 한 벌(progresses + 칸 표기 — 판 120 · 122)에 맞춤 ──
  //   목록: 학생 · 클래스 · 교재 · 커리큘럼 칸 · 상태(다음 · 진행 중 · 완료 · 미사용) · 진도율(퍼센트 막대) · 체크한 칸(체크칸/전체칸) · 지금 위치 · 최근 학습활동. 탭 = 상태. 처음 순서 = 진도율 낮은 순. 모든 칸은 읽기(자동) — 진도는 칸 표기에서 셈.
  //   보조창 = 개별 페이지: 정보(교재 · 학생 · 수강 · 진도) · 칸 현황(prog-cells.js pgCellsEm — 칸을 눌러 체크 · 진행 중 · 풀기 · 범위) · 학습활동(이 교재의 학습기록 줄, 읽기).
  //   서버 길 = 보기 `진도목록`(줄 row = 진도 id) + 라이브러리목록(과목) · 칸목록 · 코스목록 · 단계목록(커리큘럼 칸 이름) · 학습기록목록(최근 92일 — 최근 학습활동). 진행상태는 서버가 스스로(화면이 맞추지 않음).
  //   예시 길(걷을 것 — 최소): 옛 저장(hada-v3-screen-prog · 줄 = 클래스 × 교재 + 개별 학생 줄)을 학생마다 펼쳐 읽기만. 다른 화면이 읽는 저장 꼴은 그대로.
  plPerm() { const why = '진도교재는 클래스 › 커리큘럼 탭(교재 등록)이나 학생 › 진도 탭(교재 주기)에서 생깁니다', ed = '진도는 칸 표기에서 저절로 셉니다 — 보조창 칸 현황에서 표기합니다'; return { make: { v: '불가', why }, edit: { v: '불가', why: ed }, trash: { v: '불가', why: '진도교재는 지우지 않습니다 — 안 쓰는 교재는 미사용으로 둡니다' }, trashKind: 'none' }; }
  plColX(n) { const ro = (why) => ({ readOnly: { why } });
    const X = { '클래스': Object.assign({ prop: '연결(클래스)', calNo: true }, ro('수강의 클래스를 따라옵니다')),   /* 이어진 값(linked-lib): 클래스 · 교재 · 이름 칸 학생 */
      '교재': Object.assign({ prop: '연결(교재)', calNo: true }, ro('진도교재의 교재입니다 — 라이브러리 › 교재에서 고칩니다')),
      '커리큘럼': Object.assign({ calNo: true }, ro('클래스가 과목 지도에서 고른 칸입니다 — 빈 값 = 커리큘럼 밖(학생에게 따로 준 교재)')),
      '상태': Object.assign({ prop: '상태', badge: true, st: '진도 단계', calNo: true }, ro('상태는 칸 표기에서 저절로 정해집니다(다음 → 진행 중 → 완료)')),
      '진도율': { get: (r) => this.progRateT(r), key: 'rate', ro: true, ph: '체크한 칸 ÷ 전체 칸', ratio: true, bar: 'p', calNo: true, readOnly: { why: '진도율 = 체크한 칸 ÷ 전체 칸 — 칸 현황에서 표기하면 바뀝니다' } },   /* ratio = 값 0~1 → 퍼센트 막대 */
      '체크한 칸': Object.assign({ calNo: true }, ro('체크한 칸 수 / 전체 칸 수 — 전체 분량이 없는 교재는 칸이 없습니다')),
      '지금 위치': Object.assign({ calNo: true }, ro('가장 뒤에 표기한 칸입니다')),
      '최근 학습활동': Object.assign({}, ro('이 교재로 적은 가장 최근 학습기록의 수업 날입니다')),
      '과목': Object.assign({ hide: true, calNo: true }, ro('교재의 과목을 따라옵니다')) };
    return X[n] || null; }
  progRateT(r) { if (!r || r.status === '미사용') return ''; if (!(r.tot > 0)) return ''; return Math.round((Number(r.rate) || 0) * 100) + '% · ' + (r.chk || 0) + '/' + r.tot; }
  progOld(r) { const d = String((r && r.c7) || '').slice(0, 10); if (!d) return null; return Math.round((new Date(this.today() + 'T00:00:00') - new Date(d.replace(/\./g, '-') + 'T00:00:00')) / 86400000); }
  PROG_STALE() { return 14; }   /* 오래 표기 없는 진도 = 학습활동이 14일 넘게 없음(초안 83줄 '2주' — 임시로 정함) */
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(), ST = (n, fb) => (this.optColOf('진도 단계', n) || ['', fb])[1];
    const color = { '진행 중': ST('진행 중', this.optClr('초록')[1]), '다음': ST('다음', this.optClr('파랑')[1]), '미사용': ST('미사용', this.optClr('노랑')[1]), '완료': ST('완료', this.optClr('기본')[1]) };
    const go = [{ tab: '진행 중', label: '진행 중 진도 보러 가기' }], how = { '진행 중': '학습기록을 적거나 칸을 표기하면 진도교재가 여기로 옵니다', '다음': '클래스가 커리큘럼 칸을 고르면 수강학생마다 진도교재가 여기에 생깁니다', '미사용': '이 학생이 안 쓰는 교재는 보조창 [미사용으로 표시]로 여기에 둡니다', '완료': '칸을 모두 체크한 진도교재가 여기로 옵니다' };
    s.tabs = s.tabs.map((t) => Object.assign({}, t, { color: color[t.label], empty: { how: how[t.label], go: t.label === '진행 중' ? undefined : go } }));
    s.cardAr = 1; s.addTip = '진도교재는 클래스 › 커리큘럼 탭 · 학생 › 진도 탭에서 줍니다'; s.mvText = '상태는 칸 표기에서 저절로 정해집니다'; s.cardNote = '과목 색 표지';
    s.rows = () => this.progData(); s.cover = (r) => this.subC()[r.subject];
    s.hooks = Object.assign({}, s.hooks, { addRow: () => this.flash(this.plPerm().make.why), bkOpen: () => this.flash(this.plPerm().make.why) });
    const old = (r) => this.progOld(r), live = (r) => !!r && (r.status === '진행 중' || r.status === '다음');
    s.aside = Object.assign({}, s.aside, { label: '진도 상세 서랍', infoAside: true, head: (r) => ({ info: [r.c1, r.c0] }), ntabs: () => ['칸 현황', '학습활동'], ntEm: (r, tab) => (tab === '칸 현황' ? this.progCellsEm(r) : tab === '학습활동' ? this.progRecEm(r) : null),
      blocks: (r) => this.progBlocks(r, true), page: Object.assign({}, s.aside.page || {}, { blocks: (r) => this.progBlocks(r, false) }),
      help: [   /* 할 일 도우미(결정 빈-보조창-도우미 · 초안 83줄) — 줄을 누르면 그 줄 */
        { t: '전체 분량 없는 교재', test: (r) => live(r) && !(r.tot > 0), sub: (r) => r.c1 },
        { t: this.PROG_STALE() + '일 넘게 학습활동 없음', test: (r) => !!r && r.status === '진행 중' && r.tot > 0 && this.progLastOn() && (old(r) == null || old(r) > this.PROG_STALE()), sub: (r) => r.c1 },
        { t: '완료됐는데 다음 교재 없음', test: (r) => !!r && r.status === '완료' && this.progNoNext(r), sub: (r) => r.c0 }] });
    s.print = { sens: /$^/, warn: '', sub: (d) => [d.c0, d.c1, d.status], boxes: [['info', '기본 정보']],
      detail: (d, on) => on.info ? [{ title: '기본 정보', rows: [['학생', d.name], ['클래스', d.c0], ['교재', d.c1], ['커리큘럼', d.c2], ['상태', d.status], ['진도율', this.progRateT(d)], ['체크한 칸', d.c5], ['지금 위치', d.c6], ['최근 학습활동', d.c7]].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [] };
    s.rowAct = () => {}; s.rowMenu = () => [];
    s.chart = { x: '클래스', y: '진도율', kind: 'hbar' };   /* 차트 보기 처음 값: 클래스별 진도율 평균(퍼센트) */
    s.list = { pre: '', val: '진도율', lm: 'p' };   /* 목록: 처음부터 값 막대 = 진도율 · 퍼센트 */
    return (this._spX = s); }
  progLastOn() { return !this.pgSrv() || !!this._pgLast; }   /* 서버 길 = 학습기록목록을 읽은 뒤에만 '학습활동 없음'을 말함 */
  progNoNext(r) { const k = r.enrK || (r.name + '|' + r.c0); return !this.rows().some((x) => (x.enrK || (x.name + '|' + x.c0)) === k && (x.status === '다음' || x.status === '진행 중')); }
  // 줄(두 길 같은 꼴): { k0, name(학생), status, c0 클래스 · c1 교재 · c2 커리큘럼 · c3 상태 · rate(0~1) · c5 체크한 칸 · c6 지금 위치 · c7 최근 학습활동 · c8 과목, chk, tot, unit, subject, enrK, p(서버 줄 — 예시 길은 같은 꼴로 만든 값) }
  progOut(p, k0, sub, last, curr) { return { k0, name: p.stu, status: p.status, c0: p.cls, c1: p.book, c2: curr, c3: p.status, c5: p.status === '미사용' ? '' : p.tot > 0 ? (p.chk || 0) + '/' + p.tot : '전체 분량 없음', rate: p.status === '미사용' ? '' : (Number(p.rate) || 0), c6: this.pgPosT(p), c7: last || '', c8: sub || '', chk: p.chk || 0, tot: p.tot || 0, unit: p.unit, subject: sub || '', enrK: p.enr || '', p }; }
  progSort(D) { const O = ['진행 중', '다음', '완료', '미사용'], s = (v) => String(v || ''); return D.sort((a, b) => O.indexOf(a.status) - O.indexOf(b.status) || (Number(a.rate) || 0) - (Number(b.rate) || 0) || s(a.name).localeCompare(s(b.name), 'ko') || s(a.c1).localeCompare(s(b.c1), 'ko')); }   /* 처음 순서 = 진도율 낮은 순(초안 31줄) */
  // 예시 길: 옛 저장 줄(클래스 × 교재 · 개별 학생 줄)을 그 클래스의 지금 수강학생마다 펼침 + 커리큘럼 화면 저장의 학생 진도(lx.use). 읽기만
  progData() { const BK = {}, out = [], seen = {}, num = (v) => parseInt(String(v == null ? '' : v).replace(/[^0-9].*$/, ''), 10) || 0; this.libDataX(this.calLx('lib')).forEach((b) => { BK[b.name] = b; });
    const stus = (cls) => { const U = []; try { this.enrAll().forEach((e) => { if (e.cls === cls && this.enrOnNow(e.s, e.e, e.pz) && U.indexOf(e.stu) < 0) U.push(e.stu); }); } catch (e) { /* 수강 저장을 못 읽으면 개별 줄만 */ } return U; };
    const put = (stu, cls, book, st, rate, unitT, curr) => { const k = stu + '|' + cls + '|' + book; if (!stu || !book || seen[k]) return; seen[k] = 1; const b = BK[book] || {}, tot = Number(b.units) || 0, r = Math.max(0, Math.min(1, Number(rate) || 0)), chk = st === '완료' ? tot : Math.round(r * tot);
      const p = { id: k, stu, enr: stu + '|' + cls, cls, book, kind: b.bk || '교재', cur: num(unitT) || chk, curName: '', tot, unit: b.unit || '단원', rate: st === '완료' ? 1 : st === '다음' ? 0 : r, status: st || '다음', cell: curr ? '1' : '', chk };
      const q = this.progOut(p, 'pg:' + k, b.subject || '', '', curr ? '커리큘럼' : '커리큘럼 밖'); if (unitT) q.c6 = String(unitT); out.push(q); };
    let CX = {}; try { CX = this.calLx('currstd') || {}; } catch (e) { CX = {}; } const CE = CX.cel || [], inMap = (cls, book) => CE.some((c) => c && c.book === book && (c.cls || []).indexOf(cls) >= 0);
    const R = this.progRowsX(this.state.lx || {}); R.filter((r) => r.stu).forEach((r) => put(r.stu, r.name, r.book, r.status, r.rate, r.unit, inMap(r.name, r.book)));
    (CX.use || []).forEach((u) => { const c = CE.find((q) => q && q.id === u.cel); if (c && u.stu && u.cls) put(u.stu, u.cls, c.book, u.st || '다음', u.r, '', true); });
    R.filter((r) => !r.stu).forEach((r) => stus(r.name).forEach((stu) => put(stu, r.name, r.book, r.status, r.rate, r.unit, inMap(r.name, r.book))));
    return this.progSort(out); }
  // ── 서버 길 ──
  srvSlice() { return '진도목록'; }
  srvWatch() { return /^(progress|learning_records|books|book_units|enrollments|curriculum_|classes|students)/; }
  progSrvLoadX() { const T = (x, k) => this.srvT((x.cells || {})[k]), d = new Date(this.today() + 'T00:00:00'), ymd = (q) => q.getFullYear() + '-' + String(q.getMonth() + 1).padStart(2, '0') + '-' + String(q.getDate()).padStart(2, '0'), to = ymd(d); d.setDate(d.getDate() - 91); const from = ymd(d);
    const N = ['라이브러리목록', '칸목록', '코스목록', '단계목록'];
    return Promise.all(N.map((name) => this.srvCall({ op: 'slice', name })).concat([this.srvCall({ op: 'slice', name: '학습기록목록', range: { from, to } })])).then((A) => { const ok = (i) => A[i] && A[i].ok, rows = (i) => (ok(i) ? A[i].rows || [] : []);
      if (ok(0)) { const M = {}; rows(0).forEach((x) => { M[String(x.row)] = { sub: T(x, '과목') }; }); this._pgLib = M; }
      if (ok(1) && ok(2) && ok(3)) { const C = {}, G = {}, M = {}; rows(2).forEach((x) => { C[String(x.row)] = T(x, '이름'); }); rows(3).forEach((x) => { G[String(x.row)] = T(x, '이름'); }); rows(1).forEach((x) => { M[String(x.row)] = [C[T(x, '코스id')], G[T(x, '단계id')]].filter(Boolean).join(' · '); }); this._pgCel = M; }
      if (ok(4)) { const M = {}, L = {}; rows(4).forEach((x) => { const id = T(x, '진도id'), day = String(T(x, '날짜')).slice(0, 10); if (!id) return; if (!M[id] || day > M[id]) M[id] = day; (L[id] = L[id] || []).push({ k: String(x.row), day, range: T(x, '범위'), unit: T(x, '위치'), topic: T(x, '주제'), by: T(x, '쓴사람') }); }); this._pgLast = M; this._pgRecs = L; }
      this.setState({ srvRows: (this.state.srvRows || []).slice() }); }, () => null); }
  progSrvData() { const LB = this._pgLib || {}, CE = this._pgCel || {}, LS = this._pgLast || {};
    return this.progSort(this.srvRows0().map((x) => { const p = this.pgRow(x); return this.progOut(p, 'srv:' + p.id, (LB[p.bookId] || {}).sub || '', LS[p.id] || '', p.cell ? (CE[p.cell] || '커리큘럼') : '커리큘럼 밖'); })); }
  progKeep(k) { if (!k) return; const i = this.rows().findIndex((x) => this.rowKey(x) === k); if (i >= 0 && this.state.row !== i) this.setState({ row: i }); }   /* 다시 읽어 순서가 바뀌어도(진도율 낮은 순) 열어 둔 줄을 그대로 */
  pgAfter() { if (this.pgSrv()) this.srvLoad(); }   /* 칸 표기 뒤 목록(진도율 · 상태 · 지금 위치)을 서버 값으로 다시 읽음 */
  // 미사용으로 표시 · 다시 쓰기(서버 = 진행상태 칸 edit — 미사용과 손으로 정한 값은 서버가 건드리지 않음, 결정 db/진도-칸-손표기-상태). 되돌리기 = 반대 값을 다시 보냄
  progUse(r, to, quiet) { const p = r.p || {}; if (!p.stSrc) { this.notice('바꾸지 못했습니다 · 상태 칸을 서버에서 받지 못했습니다'); return; } const from = p.status;
    this.srvCall({ op: 'edit', src: p.stSrc, value: to, expect: from }).then((res) => { if (!res || !res.ok) { this.notice('바꾸지 못했습니다 · ' + this.srvSay(res && res.why)); this.srvLoad(); return; }
      this.srvLoad(); this.pgDrop(); if (quiet) { this.notice('되돌렸습니다 · ' + to); return; }
      this.notice([r.name, r.c1].join(' · ') + ' — ' + to + this.josa(to, '으로', '로') + ' 바꿨습니다', null, 8000, false, { t: '되돌리기', go: () => this.progUse(Object.assign({}, r, { p: Object.assign({}, p, { status: to }) }), from, true) }); }); }
  // 정보 탭(보조창 = 좁은 꼴 · 개별 페이지 = 넓은 꼴): 교재 · 학생 · 수강 · 진도. 모든 줄 자동(읽기) — 고치는 곳은 칸 현황
  progBlocks(r, nar) { const p = r.p || {}, ro = (id, label, v) => ({ id, label, v, kind: '자동', why: { k: 'auto' } }), SK = (n) => this.optColOf('진도 단계', n) || this.optGrey(), noTot = !(r.tot > 0), srv = this.pgSrv(), day = (d) => (d ? this.ivText(this.ivDay(d)) : this.ivEmpty());
    const info = { title: '진도 정보', row: this.rowKey(r), menu: ['라이브러리', '진도'], narrow: !!nar, noSeg: true, secs: [
      { t: '교재', rows: [ro('pg-book', '교재', this.ivLx('교재', r.c1)), ro('pg-kind', '종류', this.ivText(p.kind || '')), ro('pg-units', '전체 분량', noTot ? this.ivEmpty() : this.ivText(this.pgUnit(r.tot, r.unit))), ro('pg-sub', '과목', r.subject ? this.ivChip(r.subject, this.subC()[r.subject]) : this.ivEmpty())] },
      { t: '학생 · 수강', rows: [ro('pg-stu', '학생', this.ivLx('학생', r.name)), ro('pg-cls', '클래스', this.ivLx('클래스', r.c0)), ro('pg-curr', '커리큘럼', this.ivText(r.c2))] },
      { t: '진도', rows: [ro('pg-st', '상태', this.ivChip(r.status, SK(r.status))), ro('pg-rate', '진도율', this.ivText(r.status === '미사용' ? '' : noTot ? '' : this.progRateT(r))), ro('pg-pos', '지금 위치', this.ivText(r.c6)), ro('pg-last', '최근 학습활동', day(r.c7))].concat(p.done ? [ro('pg-done', '수료일', day(p.done))] : []) }] };
    const btns = !srv ? [] : [noTot ? { id: 'pg-bookgo', t: '교재로 가기 ↗', tone: 'primary', go: () => this.pgBookGo(p) } : null,
      r.status === '미사용' ? { id: 'pg-reuse', t: '다시 쓰기', tone: 'plain', go: () => this.progUse(r, r.chk > 0 ? '진행 중' : '다음') } : { id: 'pg-unuse', t: '미사용으로 표시', tone: 'plain', go: () => this.progUse(r, '미사용') }].filter(Boolean);
    return Object.assign({ info }, btns.length ? { btns } : {}, noTot ? { pv: { t: '전체 분량이 없는 교재', lines: [{ t: '라이브러리에서 전체 분량을 먼저 입력해 주세요', s: '전체 분량(쪽 · 단원 수)만큼 칸이 생기고, 진도율 = 체크한 칸 ÷ 전체 칸으로 셉니다' }], note: '' } } : {}); }
  // 칸 현황 탭 = 공용 prog-cells.js. 예시 길은 진도율에서 어림한 칸(읽기만)
  progCellsEm(r) { const p = r.p || {}, ex = []; if (!this.pgSrv()) for (let i = 1; i <= (Number(r.tot) || 0); i++) ex.push({ no: i, name: null, state: i <= (r.chk || 0) ? '체크' : null, date: null, record: null, by: null });
    return this.pgCellsEm(p, { pk: this.rowKey(r), ex }); }
  // 학습활동 탭 = 이 진도교재로 적은 학습기록 줄(수업 › 학습기록이 원본 — 읽기만). 서버 = 학습기록목록(최근 92일)의 진도id가 같은 줄
  progRecEm(r) { const pk = this.rowKey(r), p = r.p || {}, srv = this.pgSrv(), g = (a, n) => this.calCol('slogstd', a, n);
    const L = srv ? ((this._pgRecs || {})[p.id] || []).slice().sort((a, b) => String(b.day).localeCompare(String(a.day))) : this.calLxRows('slogstd').filter((a) => g(a, '교재') === r.c1 && g(a, '수업') === r.c0 && (g(a, '학생') === r.name || !g(a, '학생'))).map((a, i) => ({ k: 'pr' + i, day: String(g(a, '날짜') || ''), range: g(a, '나간 단원') || '', unit: '', topic: '', by: '' })).sort((a, b) => String(b.day).localeCompare(String(a.day)));
    const day = (d) => (typeof this.propDateShow === 'function' && this.propDateShow(String(d).slice(0, 10))) || d, pos = (x) => x.range || (x.unit ? this.pgUnit(x.unit, r.unit) : '') || '(범위 없음)';
    return { id: 'progrec', pk, menu: { at: '#/수업/학습기록', f: [['교재', '이다', r.c1]] }, t: '학습활동', unit: '회', kinds: ['list', 'table'], rows: () => L, key: (x) => x.k, perm: { add: false, edit: false },
      none: srv && !this._pgRecs ? '불러오는 중…' : '이 교재로 적은 학습기록이 없습니다' + (srv ? '(최근 석 달)' : ''), note: '학습기록은 수업 › 학습기록에서 적습니다 — 적은 범위만큼 칸이 체크됩니다.' + (srv ? ' 최근 석 달 치만 보입니다.' : ''),
      line: (x) => ({ t: pos(x), s: [day(x.day), x.topic, x.by].filter(Boolean).join(' · ') }),
      cols: [{ h: '범위', v: (x) => pos(x) }, { h: '날짜', v: (x) => day(x.day), w: '112px' }, { h: '쓴 사람', v: (x) => x.by, w: '80px', hide: 1 }],
      detail: (x) => [['범위', pos(x)], ['날짜', day(x.day)], ['주제', x.topic || '—'], ['쓴 사람', x.by || '—']] }; }
  static { this.srvWrap({ progData() { return this.progSrvData(); },
    srvLoad(o) { const S = this.state, k = S.aside && !S.none && S.row != null && S.row >= 0 && S.srvRows ? this.rowKey(this.rows()[S.row] || {}) : '', keep = () => this.progKeep(k); return o.call(this).then((r) => { keep(); return r && r.ok ? this.progSrvLoadX().then(() => { keep(); return r; }) : r; }); },
    renderVals(o) { return this.srvEmpty(o.call(this)); } }); }
