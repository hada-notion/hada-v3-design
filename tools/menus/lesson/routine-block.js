  // ○루틴 — 표준 표 페이지(261210 공통틀표 · 메뉴명세 루틴.md, 대표 "다음 메뉴로"): 공용 표 + 루틴 명세. 데이터 = 루틴 저장(localStorage 'hada-v3-routine', 처음엔 예시 5개)
  //   한 줄 = 클래스 아래 루틴(서버 routines: 클래스 · 이름 · 순서 · 쉬기 · 설명), 학생 체크는 그 아래(보조창 '학생 체크' 탭) — 대표 261209 "추천대로"
  //   탭 진행 중 · 쉬기(서버 paused, 탭 '멈춤' → '쉬기'). 체크는 수업에서(saveRoutineChecks) — 여기서는 읽기만
  //   삭제: 체크가 있는 루틴은 서버가 거절 → '쉬기'로 바꾸라는 안내(D:490)
  SPEC() { return this._spec || (this._spec = this.dashOn({
    noun: '루틴', unit: '개', tn: '루틴', noBulk: true,
    aside: { label: '루틴 상세 서랍', tabs: ['정보', '학생 체크'], em: (r, c, tab) => (tab === '학생 체크' ? this.rtEm(r) : null), head: (r) => ({ info: [r.cls, r.status, '이번 주 ' + r.week] }), blocks: (r, c) => this.rtBlocks(r, c) },
    view: 0,
    stChips: { vals: ['진행 중', '쉬기'], now: ['진행 중'], view: '전체', label: '상태' },   /* 상태 탭 → 칩(R1, 대표 261211) */
    tabs: [
      { label: '진행 중', status: '진행 중', color: '#1E6B3A', empty: { add: true } },
      { label: '쉬기', status: '쉬기', color: '#6B6962', empty: { how: '쉬게 한 루틴이 여기로 옵니다 — 줄 메뉴 [쉬기]', go: [{ tab: '진행 중', label: '진행 중 루틴 보기' }] } }],
    perm: { make: { v: '가능' }, edit: { v: '가능' }, trash: { v: '가능' }, trashKind: 'trash', cascade: [] },   /* 원장 보기(서버 routines perm — 강사는 맡은 클래스만, 조교는 읽기만) */
    manual: { label: '루틴 매뉴얼', at: [8, 1] },
    addTip: '진행 중 탭에서 추가합니다', mvText: '진행 중 탭으로 이동해 추가합니다', cardNote: '상태 색 표지',
    rows: () => this.rtRows(),
    cover: (r) => this.rtC()[r.status],
    hooks: {
      addRow: () => this.rtAdd(), newRow: () => ({}),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => this.rtEdBuild(r), edCommit: () => this.rtEdCommit(),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.notice('루틴은 한 개씩 추가합니다'), nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.cls, d.status, '이번 주 ' + d.week], boxes: [['info', '기본 정보'], ['ck', '학생 체크']],
      detail: (d, on) => [].concat(on.info ? [{ title: '기본 정보', rows: this.rtInfo(d).map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [])
        .concat(on.ck ? [{ title: '이번 주 학생 체크', rows: this.rtStu(d).map((s) => ({ k: s.stu, v: s.n + ' / ' + s.need })) }] : []) },
    rowMenu: () => [],   // 쉬기 · 다시 시작 = 상태 칸(진행 중 · 쉬기)에서 고름 — 줄 메뉴에 같은 일을 두지 않음(규칙 '메뉴 검토 판단 기준' 1, 261210)
    // 삭제 = 체크가 있는 루틴은 빼고(서버 거절) 알림을 바꿈 — 공용 표 libAct가 R(지울 줄)을 그대로 씀
    rowAct: (act, names, LX, D, who, R) => { if (act !== 'del') return null; const no = R.filter((r) => r.ckN > 0); this._rtNo = no.map((r) => r.name); for (let i = R.length - 1; i >= 0; i--) if (R[i].ckN > 0) R.splice(i, 1); this._rtGo = R.map((r) => r.name); return null; },
    cols: [
      { name: '클래스', type: 'sel', ref: true, get: (r) => r.cls, key: 'cls', opts: Object.keys(this.rtCls()), ph: '클래스' },
      { name: '순서', type: 'text', get: (r) => String(r.ord), key: 'ord', ph: '예: 1' },
      { name: '설명', type: 'text', get: (r) => r.note, key: 'note', ph: '예: 수업 전 10분' },
      { name: '상태', type: 'sel', get: (r) => r.status, key: 'st', opts: ['진행 중', '쉬기'], cfix: '상태', chip: (r) => this.rtC()[r.status || r.st] },
      { name: '이번 주', type: 'text', get: (r) => r.week, act: (r) => this.asideTab(r, 1) }],
    xcols: [],
    list: { pre: '', badge: (r) => (r.paused ? ['쉬기', (this.optClr('기본') || ['#EFEEEB'])[0]] : null) }
  }, { t: '현황', periods: [], months: 6, groups: [], grid: { cols: 3, gap: 16, cardH: 280, max: 12 }, fmt: {}, tok: {}, unit: '개',
    kpi: [
      { t: '진행 중 루틴', u: '개', ink: '#1E6B3A', now: { src: 'self', agg: 'count', where: { 상태: '진행 중' } } },
      { t: '쉬는 루틴', u: '개', now: { src: 'self', agg: 'count', where: { 상태: '쉬기' } }, subZero: '쉬는 루틴 없음' },
      { t: '이번 주 다 한 루틴', u: '개', ink: '⟦값:파랑-7|글자⟧', now: { src: 'self', agg: 'count', where: { '이번 주 다 함': '예' } }, sub: '학생 모두 체크', subZero: '아직 다 한 루틴 없음' },
      { t: '전체 루틴', u: '개', now: { src: 'self', agg: 'count' } }],   /* 숫자 카드 4칸(261213 교차 검수 ⑧) */
    cards: [
      { id: 'c-r1', grp: 0, span: 2, t: '클래스별 루틴', sub: '개', x: '클래스', src: 'self', kinds: ['hbar', 'pie'], kind: 'hbar' },
      { id: 'c-r2', type: 'list', grp: 0, span: 2, t: '쉬는 루틴', sub: '{n}개', none: '쉬는 루틴이 없습니다', src: 'self', where: { 상태: '쉬기' }, line: { t: '{루틴}', s: '{클래스} · {설명}', b: '쉬기', dot: '#9A978F' }, cols: [{ h: '루틴', col: '루틴' }, { h: '클래스', col: '클래스' }, { h: '설명', col: '설명' }] }] },
    { cols: [{ name: '루틴', type: 'text', get: (r) => r.name }, { name: '클래스', type: 'opt', get: (r) => r.cls }, { name: '설명', type: 'text', get: (r) => r.note || '' }, { name: '상태', type: 'opt', get: (r) => r.status }, { name: '이번 주', type: 'text', get: (r) => r.week }, { name: '이번 주 다 함', type: 'opt', get: (r) => { const m = String(r.week || '').match(/^(\d+) \/ (\d+)$/); return m && Number(m[2]) > 0 && m[1] === m[2] ? '예' : '아니오'; } }] })); }
  rtC() { return { '진행 중': (this.optClr('초록') || ['#DDF1E3', '#1E6B3A']), '쉬기': (this.optClr('기본') || ['#EFEEEB', '#6B6962']) }; }
  // 예시 클래스 = 학생 · 이번 주 수업 수(다른 표준 페이지와 같은 반)
  rtCls() { return { '중2 수학 A반': { stu: ['홍지민', '김서연'], les: 2 }, '중1 영어 B반': { stu: ['이도윤', '박하은'], les: 2 }, '중3 영어 C반': { stu: ['최준우', '정예린'], les: 3 } }; }
  rtWeek0() { const t = new Date((this.recToday ? this.recToday() : '2026-12-09') + 'T00:00:00'), k = (t.getDay() - this.weekStart(t).getDay() + 7) % 7; t.setDate(t.getDate() - k); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); }
  // 저장 = [{ id, cls, name, ord, note, paused, checks:[{ stu, day }] }] — 체크는 수업(saveRoutineChecks)이 남김
  rtSeed() { const c = (stu, day) => ({ stu, day });
    return [
      { id: 'r1', cls: '중2 수학 A반', name: '오답 노트 3문제', ord: 1, note: '수업 시작 전', paused: false, checks: [c('홍지민', '2026-12-08'), c('김서연', '2026-12-08'), c('홍지민', '2026-12-04')] },
      { id: 'r2', cls: '중2 수학 A반', name: '개념 정리 한 쪽', ord: 2, note: '', paused: false, checks: [c('홍지민', '2026-12-08')] },
      { id: 'r3', cls: '중1 영어 B반', name: '단어 20개 외우기', ord: 1, note: '단어 시험 전', paused: false, checks: [c('이도윤', '2026-12-07'), c('박하은', '2026-12-07'), c('이도윤', '2026-12-09')] },
      { id: 'r4', cls: '중1 영어 B반', name: '본문 소리 내어 읽기', ord: 2, note: '방학 동안 쉼', paused: true, checks: [] },
      { id: 'r5', cls: '중3 영어 C반', name: '듣기 한 회', ord: 1, note: '', paused: false, checks: [c('최준우', '2026-12-08')] }]; }
  rtL() { try { const v = localStorage.getItem('hada-v3-routine'); if (v == null) { const L = this.rtSeed(); this.rtSave(L); return L; } const L = JSON.parse(v); return Array.isArray(L) ? L : []; } catch (e) { return this.rtSeed(); } }
  rtSave(L) { try { localStorage.setItem('hada-v3-routine', JSON.stringify(L)); } catch (e) {} }
  // 학생별 이번 주 = 한 횟수 / 해야 할 횟수(이번 주 수업 수) — 서버 계산 없음(체크 줄을 세는 보기 후보)
  rtStu(r) { const C = this.rtCls()[r.cls] || { stu: [], les: 0 }, w0 = this.rtWeek0(); return C.stu.map((s) => ({ stu: s, n: (r.checks || []).filter((x) => x.stu === s && x.day >= w0).length, need: C.les })); }
  rtRow(x) { const r0 = { cls: x.cls || '', checks: x.checks || [] }, S = this.rtStu(r0), done = S.reduce((a, s) => a + Math.min(s.n, s.need), 0), need = S.reduce((a, s) => a + s.need, 0);
    return { k0: x.id, id: x.id, name: x.name || '', cls: x.cls || '', ord: x.ord == null ? '' : x.ord, note: x.note || '', paused: !!x.paused, status: x.paused ? '쉬기' : '진행 중', st: x.paused ? '쉬기' : '진행 중',
      checks: x.checks || [], ckN: (x.checks || []).length, week: x.paused ? '-' : need ? done + ' / ' + need : '학생 없음' }; }
  rtRows() { this.rtUndoIn(); const X = this.state.lx || {}, del = X.del || {};
    const D = this.rtL().slice().sort((a, b) => String(a.cls).localeCompare(String(b.cls)) || (+a.ord || 0) - (+b.ord || 0)).map((x) => this.rtRow(x));
    this.dupFix(D, X); return D.filter((r) => !this.isDel(r, del)); }
  rtUndoIn() { const L = this.undoTake('__rt'); if (L) this.rtSave(L); }   /* 공용 되돌리기 꾸러미(코어 06-js undoTake) */
  // 공용 표가 lx에 얹은 휴지통 · 복제를 저장으로 옮김(복제 = 체크 없이 루틴만) → 바꾸기 전 목록(없으면 null)
  rtFlush() { const X = this.state.lx || {}; if (!(X.dup || []).length && !Object.keys(X.del || {}).length) return null;
    const L0 = this.rtL(), byId = {}; L0.forEach((x) => { byId[x.id] = x; });
    const out = this.rtRows().map((r) => (String(r.k0).startsWith('dup:') || !byId[r.id] ? Object.assign({}, byId[r.id] || { cls: '', paused: false }, { id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: r.name, checks: [] }) : byId[r.id]));
    this.rtSave(out); this.state.lx = Object.assign({}, X, { dup: [], del: {} }); return L0; }
  noticeHook(t, undo) { const no = this._rtNo || []; this._rtNo = null; let r = null;   // 공용 notice 훅: 체크 있는 루틴은 삭제 안 한다는 글로 바꾸고(옮긴 게 없으면 되돌리기 없음), 대기 저장을 되돌리기에 실음
    if (no.length) { const nm = no.length === 1 ? "'" + no[0] + "'" : no.length + '개'; const go = this._rtGo || [], left = go.length; this._rtGo = null;
      r = { t: (left ? (left === 1 ? "'" + go[0] + "'" : left + '개') + ' · 휴지통으로 이동했습니다 — ' : '') + nm + this.josa(no.length === 1 ? no[0] : '개', '은', '는') + ' 체크가 있어 삭제하지 않습니다 · 줄 메뉴 [쉬기]로 멈춥니다' }; if (!left) { r.undo = null; undo = null; } }
    const P = this.undoPut(undo, '__rt', this.rtFlush()); if (P) r = Object.assign(r || {}, P);   /* 공용 undoPut으로 실음 */
    return r; }
  rtPut(L, t, after) { const L0 = this.rtL(), before = this.undoPut(JSON.parse(JSON.stringify(this.state.lx || {})), '__rt', L0).undo; this.rtSave(L); this.setState(Object.assign({ rtRev: (this.state.rtRev || 0) + 1, pop: null, mm: null }, after || {})); this.notice(t, before); }
  rtAdd() { const L = this.rtL(), id = 'r' + Date.now().toString(36), cls = Object.keys(this.rtCls())[0], ord = L.filter((x) => x.cls === cls).reduce((m, x) => Math.max(m, +x.ord || 0), 0) + 1;
    L.push({ id, cls, name: '새 루틴', ord, note: '', paused: false, checks: [] });
    this.rtPut(L, '새 루틴을 추가했습니다 · 이름 · 클래스를 표나 보조창에서 수정합니다', { stab: 0 });
    const R = this.rows(); this.setState({ row: R.findIndex((r) => r.id === id), none: false, aside: true, dtab: 0 }); }
  rtPause(r, on) { const L = this.rtL(), x = L.find((y) => y.id === r.id); if (!x) return; x.paused = on;
    this.rtPut(L, "'" + x.name + "' " + (on ? '루틴을 쉬게 했습니다 · 수업 체크 목록에서 빠집니다' : '루틴을 다시 시작했습니다')); }
  rtEdBuild(r) { const ed = { key: this.rowKey(r), name: r.name || '', cls: r.cls || '', ord: String(r.ord), note: r.note || '', st: r.st }; ed.orig = JSON.stringify(ed); return ed; }
  rtEdCommit() { const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    const L = this.rtL(), x = L.find((y) => y.id === e.key); if (!x) { this.setState({ ed: null }); return; }
    x.name = String(e.name || '').trim() || x.name; if (this.rtCls()[e.cls]) x.cls = e.cls; const o = parseInt(e.ord, 10); if (!isNaN(o) && o > 0) x.ord = o; x.note = String(e.note || '').trim();
    if (e.st === '쉬기' || e.st === '진행 중') x.paused = e.st === '쉬기';
    this.rtPut(L, "'" + x.name + "' 루틴을 저장했습니다", { ed: null }); }
  rtInfo(d) { return [['클래스', d.cls], ['순서', d.ord], ['설명', d.note], ['상태', d.status], ['이번 주', d.week], ['체크 수', d.ckN + '번']]; }
  rtBlocks(r, c) { const P = this.SPEC();
    return { secs: this.asSecs([{ title: '기본 정보', rows: P.cols.map((col) => (col.name === '이번 주' ? { id: 'wk', k: col.name, v: this.attrText(r, col.name), go: () => this.asideTab(r, 1) } : { id: col.key || '', k: col.name, v: this.attrText(r, col.name) })) }], c, 0) }; }   // 이번 주 = 학생 체크 탭 입구
  // 보조창 '학생 체크' = 클래스 학생별 이번 주 한 횟수 / 해야 할 횟수(체크는 수업에서)
  rtEm(r) { const pk = this.rowKey(r), L = this.rtStu(r).map((s) => Object.assign({ id: s.stu }, s));
    return { id: 'rtstu', pk, t: r.cls + ' 이번 주', unit: '명', kinds: ['list'], rows: () => L, key: (x) => x.id, none: '이 클래스에 학생이 없습니다',
      line: (x) => { const ok = x.n >= x.need, C = ok ? (this.optClr('초록') || ['#DDF1E3', '#1E6B3A']) : x.n ? (this.optClr('주황') || ['#FDEBD9', '#8A4A0B']) : (this.optClr('기본') || ['#EFEEEB', '#6B6962']); return { t: x.stu, s: '이번 주 ' + x.n + ' / ' + x.need + '번', b: ok ? '다 함' : x.n ? '하는 중' : '아직', bBg: C[0], bInk: C[1], dot: C[1] }; },
      detail: (x) => [['학생', x.stu], ['이번 주', x.n + ' / ' + x.need + '번'], ['체크하는 곳', '수업 › 수업 일정 · 출결']], perm: { add: false, edit: false } }; }
  // ●루틴
