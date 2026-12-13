  // ── 루틴(rtstd) 덧붙임 — 명세 rtstd(일반 표 + 현황) 위에 얹는 것만: 루틴 저장(hada-v3-routine · 체크는 수업이 남김) · 줄 읽기 · 삭제 규칙(체크 있는 루틴은 쉬기로) · 보조창 '학생 체크' 탭 · 교차표(루틴 × 학생 체크).
  //   옛 손글 블록 routine-block.js를 옮김(261213). 칸 · 탭 · 값은 명세, 색은 값 층 이름(optClr · optBy)만 쓴다. 체크는 수업에서(saveRoutineChecks) — 이 화면은 읽기 + 교차표에서만 켜고 끔
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0();
    s.noBulk = true; s.addTip = '진행 중 탭에서 추가합니다'; s.mvText = '진행 중 탭으로 이동해 추가합니다';
    s.tabs = s.tabs.map((t, i) => Object.assign({}, t, { color: (this.optBy(i ? '기본' : '초록') || {}).ink, empty: i ? { how: '쉬게 한 루틴이 여기로 옵니다 — 줄 메뉴 [쉬기]', go: [{ tab: '진행 중', label: '진행 중 루틴 보기' }] } : { add: true } }));
    s.cover = (r) => this.rtC()[r.status];
    s.aside = Object.assign({}, s.aside, { head: (r) => ({ info: [r.cls, r.status, '이번 주 ' + r.week] }), blocks: (r, c) => this.rtBlocks(r, c) });
    s.hooks = Object.assign({}, s.hooks, { addRow: () => this.rtAdd(), bkOpen: () => this.notice('루틴은 한 개씩 추가합니다') });
    s.print = { sens: /$^/, warn: '', sub: (d) => [d.cls, d.status, '이번 주 ' + d.week], boxes: [['info', '기본 정보'], ['ck', '학생 체크']],
      detail: (d, on) => [].concat(on.info ? [{ title: '기본 정보', rows: this.rtInfo(d).map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [])
        .concat(on.ck ? [{ title: '이번 주 학생 체크', rows: this.rtStu(d).map((q) => ({ k: q.stu, v: q.n + ' / ' + q.need })) }] : []) };
    s.list = Object.assign({}, s.list, { badge: (r) => (r.paused ? ['쉬기', this.rtC()['쉬기'][0]] : null) });
    const D = s.dash; if (D) { D.kpi.forEach((k) => { if (k.inkN) k.ink = (this.optBy(k.inkN) || {}).ink; }); D.cards.forEach((c) => { if (c.line && c.line.dotN) c.line.dot = (this.optBy(c.line.dotN) || {}).dot; });
      const sc = D.src.self.cols; sc.unshift({ n: '루틴', k: 'text', get: (r) => r.name }); sc.push({ n: '이번 주 다 함', k: 'opt', get: (r) => { const m = String(r.week || '').match(/^(\d+) \/ (\d+)$/); return m && Number(m[2]) > 0 && m[1] === m[2] ? '예' : '아니오'; } }); }
    s.matrix = this.rtMatrix();
    return (this._spX = s); }
  plZT() { return [{ tab: '학생 체크', em: (r) => this.rtEm(r) }]; }
  plPerm() { return { make: { v: '가능' }, edit: { v: '가능' }, trash: { v: '가능' }, trashKind: 'trash', cascade: [] }; }   /* 원장 보기(서버 routines perm — 강사는 맡은 클래스만, 조교는 읽기만) */
  plRowMenu() { return []; }   // 쉬기 · 다시 시작 = 상태 칸(진행 중 · 쉬기)에서 고름 — 줄 메뉴에 같은 일을 두지 않음(규칙 '메뉴 검토 판단 기준' 1, 261210)
  plColX(n) { return ({
    '클래스': { ref: true, opts: Object.keys(this.rtCls()) },
    '순서': { ph: '예: 1' },
    '설명': { ph: '예: 수업 전 10분' },
    '상태': { opts: ['진행 중', '쉬기'], cfix: '상태', chip: (r) => this.rtC()[r.status || r.st] },
    '이번 주': { act: (r) => this.asideTab(r, 1) } })[n]; }
  // 삭제 = 체크가 있는 루틴은 빼고(서버 거절) 알림을 바꿈 — 공용 표 libAct가 R(지울 줄)을 그대로 씀
  plRowAct(act, names, LX, D, who, R) { if (act !== 'del') return null; const no = R.filter((r) => r.ckN > 0); this._rtNo = no.map((r) => r.name); for (let i = R.length - 1; i >= 0; i--) if (R[i].ckN > 0) R.splice(i, 1); this._rtGo = R.map((r) => r.name); return null; }
  plEdX(e) { const L = this.rtL(), x = L.find((y) => y.id === e.key); if (!x) return false;   // 보조창 · 칸 수정 저장 = 루틴 저장에 바로(칸 키 c0 클래스 · c1 순서 · c2 설명 · c3 상태)
    x.name = String(e.name || '').trim() || x.name; if (this.rtCls()[e.c0]) x.cls = e.c0; const o = parseInt(e.c1, 10); if (!isNaN(o) && o > 0) x.ord = o; x.note = String(e.c2 || '').trim();
    if (e.c3 === '쉬기' || e.c3 === '진행 중') x.paused = e.c3 === '쉬기';
    this.rtPut(L, "'" + x.name + "' 루틴을 저장했습니다", { ed: null }); return true; }
  rtC() { return { '진행 중': this.optClr('초록'), '쉬기': this.optClr('기본') }; }
  // 예시 클래스 = 학생 · 이번 주 수업 수(다른 표준 페이지와 같은 반)
  rtCls() { return { '중2 수학 A반': { stu: ['홍지민', '김서연'], les: 2 }, '중1 영어 B반': { stu: ['이도윤', '박하은'], les: 2 }, '중3 영어 C반': { stu: ['최준우', '정예린'], les: 3 } }; }
  rtToday() { return this.recToday ? this.recToday() : '2026-12-09'; }
  rtIso(t) { return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); }
  rtWeek0() { const t = new Date(this.rtToday() + 'T00:00:00'), k = (t.getDay() - this.weekStart(t).getDay() + 7) % 7; t.setDate(t.getDate() - k); return this.rtIso(t); }
  // 저장 = [{ id, cls, name, ord, note, paused, checks:[{ stu, day }] }] — 체크는 수업(saveRoutineChecks)이 남김. 예시 줄은 tools/menus/lesson/seed.js(체험 데이터) · 저장이 비면 아래 처음 5개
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
  // 표 줄 = 루틴 저장 → 일반 표 줄(srcData0 · 칸 이름 → 값). 줄 나머지(id · 체크 …)는 x로 실음
  srcData0() { this.rtUndoIn();
    return this.rtL().slice().sort((a, b) => String(a.cls).localeCompare(String(b.cls)) || (+a.ord || 0) - (+b.ord || 0)).map((x) => {
      const r0 = { cls: x.cls || '', checks: x.checks || [] }, S = this.rtStu(r0), done = S.reduce((a, s) => a + Math.min(s.n, s.need), 0), need = S.reduce((a, s) => a + s.need, 0), st = x.paused ? '쉬기' : '진행 중', week = x.paused ? '-' : need ? done + ' / ' + need : '학생 없음';
      return { k0: x.id, name: x.name || '', status: st, x: { id: x.id, cls: x.cls || '', ord: x.ord == null ? '' : x.ord, note: x.note || '', paused: !!x.paused, st, week, checks: x.checks || [], ckN: (x.checks || []).length },
        f: { '클래스': x.cls || '', '순서': x.ord == null ? '' : String(x.ord), '설명': x.note || '', '상태': st, '이번 주': week } }; }); }
  rtUndoIn() { const L = this.undoTake('__rt'); if (L) this.rtSave(L); }   /* 공용 되돌리기 꾸러미(코어 06-js undoTake) */
  // 공용 표가 lx에 얹은 휴지통 · 복제를 저장으로 옮김(복제 = 체크 없이 루틴만) → 바꾸기 전 목록(없으면 null)
  rtFlush() { const X = this.state.lx || {}; if (!(X.dup || []).length && !Object.keys(X.del || {}).length) return null;
    const L0 = this.rtL(), byId = {}; L0.forEach((x) => { byId[x.id] = x; });
    const out = this.plData().map((r) => (String(r.k0).startsWith('dup:') || !byId[r.id] ? Object.assign({}, byId[r.id] || { cls: '', paused: false }, { id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: r.name, checks: [] }) : byId[r.id]));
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
  rtInfo(d) { return [['클래스', d.cls], ['순서', d.ord], ['설명', d.note], ['상태', d.status], ['이번 주', d.week], ['체크 수', d.ckN + '번']]; }
  rtBlocks(r, c) { const P = this.SPEC();
    return { secs: this.asSecs([{ title: '기본 정보', rows: P.cols.map((col) => (col.name === '이번 주' ? { id: 'wk', k: col.name, v: this.attrText(r, col.name), go: () => this.asideTab(r, 1) } : { id: col.key || '', k: col.name, v: this.attrText(r, col.name) })) }], c, 0) }; }   // 이번 주 = 학생 체크 탭 입구
  // 보조창 '학생 체크' = 클래스 학생별 이번 주 한 횟수 / 해야 할 횟수(체크는 수업에서)
  rtEm(r) { const pk = this.rowKey(r), L = this.rtStu(r).map((s) => Object.assign({ id: s.stu }, s));
    return { id: 'rtstu', pk, t: r.cls + ' 이번 주', unit: '명', kinds: ['list'], rows: () => L, key: (x) => x.id, none: '이 클래스에 학생이 없습니다',
      line: (x) => { const ok = x.n >= x.need, C = ok ? this.optClr('초록') : x.n ? this.optClr('주황') : this.optClr('기본'); return { t: x.stu, s: '이번 주 ' + x.n + ' / ' + x.need + '번', b: ok ? '다 함' : x.n ? '하는 중' : '아직', bBg: C[0], bInk: C[1], dot: C[1] }; },
      detail: (x) => [['학생', x.stu], ['이번 주', x.n + ' / ' + x.need + '번'], ['체크하는 곳', '수업 › 수업 일정 · 출결']], perm: { add: false, edit: false } }; }
  // 교차표(표 › 교차표, 보기 2-2): 줄 = 루틴 × 학생, 칸 = 이번 주 날짜별 체크. 기본 보기는 표 그대로. 켜고 끄면 루틴 저장에 바로(되돌리기 공용)
  rtMatrix() { const w0 = this.rtWeek0(), T = this.rtToday(), DK = '일월화수목금토', days = [0, 1, 2, 3, 4, 5, 6].map((i) => { const t = new Date(w0 + 'T00:00:00'); t.setDate(t.getDate() + i); const k = this.rtIso(t); return { k, h: DK[t.getDay()] + ' ' + (t.getMonth() + 1) + '/' + t.getDate() }; });
    return { val: 'check', cols: days, states: [{ v: '1', sym: '✓', c: this.optClr('초록') }], today: (k) => k === T, past: (k) => k < T, bulk: false, hint: '칸을 눌러 체크를 켜고 끕니다 · 오늘 칸은 파랗게 표시됩니다',
      rows: (R) => { this._rtMx = {}; this.rtL().forEach((y) => { this._rtMx[y.id] = y.checks || []; });
        return R.filter((r) => !r.paused).reduce((a, r) => a.concat(this.rtStu(r).map((q) => ({ rid: r.id, name: r.name, stu: q.stu, cls: r.cls }))), []); },
      label: (x) => x.stu + ' · ' + x.name,
      get: (x, k) => ((this._rtMx && this._rtMx[x.rid]) || []).some((c) => c.stu === x.stu && c.day === k) ? '1' : '',
      set: (x, k, v) => { const L = this.rtL(), y = L.find((z) => z.id === x.rid); if (!y) return; y.checks = (y.checks || []).filter((c) => !(c.stu === x.stu && c.day === k)); if (v) y.checks.push({ stu: x.stu, day: k });
        this.rtPut(L, x.stu + ' · ' + x.name + ' ' + k.slice(5).replace('-', '/') + (v ? ' 체크했습니다' : ' 체크를 지웠습니다')); } }; }
