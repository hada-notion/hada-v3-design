  // ○발송 기록 — 표준 표 페이지(261209 공통틀표 · 메뉴명세 발송기록.md, 대표 "다음 메뉴로"): 공용 표 + 발송 기록 명세. 데이터 = 발송 기록 저장(localStorage 'hada-v3-sent', 처음엔 비어 있음)
  //   고정 기록(서버 sent_messages, D:186) — 만들기 · 고치기 · 지우기 없음. 줄은 보내기(수강료 안내 · 보고서 · 가정통신문)가 남기고, 다시 보내기는 새 줄을 덧쌓음
  //   칸 이름 = 서버 보기 '발송기록'(V:54) 이름(구분 · 보낸때 · 접수) + 받는 사람 · 보낸 사람(서버 to_list · by_user — 보기에 더할 후보). 접수 값 = 보냄 · 실패(대표 261209 "추천대로")
  //   메뉴 배지 = 오늘 · 어제 보낸 줄 중 실패(SB 4-2.4 {tab:'실패', days:2}) → snNav
  SPEC() { return this._spec || (this._spec = {
    noun: '발송 기록', unit: '건', tn: '학생', noBulk: true,
    aside: { label: '발송 상세 서랍', tabs: ['정보', '같은 학생'], em: (r, c, tab) => (tab === '같은 학생' ? this.snEm(r) : null), head: (r) => ({ info: [r.kind, r.when, r.ok] }), blocks: (r, c) => this.snBlocks(r, c) },
    view: 0,
    tabs: [
      { label: '보냄', status: '보냄', color: '#1E6B3A', empty: { how: '수강료 안내 · 보고서 · 가정통신문을 보내면 여기에 남습니다', go: [] } },
      { label: '실패', status: '실패', color: '#B4231F', empty: { how: '접수되지 않은 발송이 여기로 옵니다 — 줄 메뉴에서 다시 보냅니다', go: [{ tab: '보냄', label: '보낸 기록 보기' }] } }],
    perm: {
      make: { v: '불가', why: '발송 기록은 보내기가 남깁니다 — 여기서 만들지 않습니다', go: { label: '청구에서 안내 보내기 →', menu: ['재무', '청구'] } },
      edit: { v: '불가', why: '고정 기록 — 고치지 않습니다(다시 보내면 새 줄이 쌓입니다)' },
      trash: { v: '불가', why: '고정 기록 — 지우지 않습니다' }, trashKind: 'none' },
    manual: { label: '발송 매뉴얼', at: [8, 1] },
    addTip: '보내기에서 남깁니다', mvText: '보내기에서 남깁니다', cardNote: '접수 색 표지',
    rows: () => this.snRows(),
    cover: (r) => this.snC()[r.ok],
    hooks: {
      addRow: () => this.flash('발송 기록은 보내기가 남깁니다'), newRow: () => ({}),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: () => null, edCommit: () => this.setState({ ed: null }),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.flash('발송 기록은 보내기가 남깁니다'), bkVals: () => {}, nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.kind, d.when, d.ok], boxes: [['info', '기본 정보'], ['md', '본문']],
      detail: (d, on) => [].concat(on.info ? [{ title: '기본 정보', rows: this.snInfo(d).map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [])
        .concat(on.md ? [{ title: '본문', rows: [{ k: '본문', v: d.body || '-' }] }] : []) },
    rowMenu: (r) => (r.status === '실패' ? [{ label: '다시 보내기', sub: '새 줄로 남음', d: 'M1 4v6h6M3.5 15a9 9 0 1 0 2.1-9.4L1 10', pick: () => this.snAgain(r) }] : []),
    rowAct: () => {},
    cols: [
      { name: '받는 사람', type: 'text', get: (r) => r.to },
      { name: '구분', type: 'sel', get: (r) => r.kind, chip: (r) => this.snKc(r.kind) },
      { name: '보낸때', type: 'date', get: (r) => r.day },
      { name: '접수', type: 'sel', badge: true, get: (r) => r.ok, chip: (r) => this.snC()[r.ok] },
      { name: '보낸 사람', type: 'text', get: (r) => r.by }],
    xcols: [],
    list: { pre: '', badge: (r) => (r.ok === '실패' ? ['실패', '#FBE3E1'] : null) }
  }); }
  snC() { return { '보냄': ['#DDF1E3', '#1E6B3A'], '실패': ['#FBE3E1', '#B4231F'] }; }
  snKc(k) { return k === '수강료 안내' ? ['#ECE3F8', '#5B3499'] : /보고서|리포트/.test(k || '') ? ['#E1EAFB', '#2349A3'] : ['#EFEEEB', '#2E2D29']; }
  // 저장 = [{ id, at:'YYYY-MM-DDTHH:MM', stu:[이름], to, kind, ok:true|false, by, body, mon, again }] — 보내기 흐름(작업 순서 4)이 여기에 덧쌓음
  snL() { try { const L = JSON.parse(localStorage.getItem('hada-v3-sent') || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
  snSave(L) { try { localStorage.setItem('hada-v3-sent', JSON.stringify(L)); } catch (e) {} }
  snWhen(at) { const s = String(at || ''); return s.length >= 16 ? s.slice(0, 10).replace(/-/g, '.') + ' ' + s.slice(11, 16) : s.slice(0, 10).replace(/-/g, '.'); }
  // 실패 줄 뒤에 같은 학생 · 구분 · 달 · 받는 사람으로 접수된 줄이 있으면 '다시 보냄'(실패 탭 · 배지에서 빠지고 전체에만, 접수 칸은 실패 그대로)
  snFixed(x, L) { const k = (y) => [(y.stu || []).join(','), y.kind, y.mon || '', y.to || ''].join('|'), kx = k(x); return x.ok === false && L.some((y) => y.ok !== false && String(y.at) > String(x.at) && k(y) === kx); }
  snRow(x, L) { const stuT = (x.stu || []).join(', '), ok = x.ok === false ? '실패' : '보냄', fixed = this.snFixed(x, L || []);
    return { k0: x.id, id: x.id, name: stuT || '학생 없음', stuT, stu: x.stu || [], at: x.at, day: String(x.at || '').slice(0, 10).replace(/-/g, '.'), when: this.snWhen(x.at),
      to: x.to || '', kind: x.kind || '', ok, status: fixed ? '다시 보냄' : ok, fixed, by: x.by || '', body: x.body || '', mon: x.mon || '', again: !!x.again }; }
  snRows() { this.snUndoIn(); const L = this.snL(); return L.slice().sort((a, b) => String(b.at).localeCompare(String(a.at))).map((x) => this.snRow(x, L)); }
  // 메뉴 배지: 오늘 · 어제 보낸 줄 중 실패(다시 보낸 것 빼고, build-app navCnt가 nav.fn으로 부름)
  snNav() { const t = this.recNow ? this.recNow().slice(0, 10) : new Date().toISOString().slice(0, 10), d = new Date(t + 'T00:00:00'); d.setDate(d.getDate() - 1);
    const y = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), L = this.snL();
    return L.filter((x) => x.ok === false && String(x.at || '').slice(0, 10) >= y && !this.snFixed(x, L)).length; }
  snUndoIn() { const X = this.state.lx; if (!X || !X.__snd) return; const L = X.__snd, lx = Object.assign({}, X); delete lx.__snd; this.state.lx = lx; this.snSave(L); }
  // 다시 보내기 = 새 줄 덧쌓기(고정 기록). 시안에서는 접수 성공으로 남김 — 실제 보내기는 보내기 흐름(담당자가 누름)
  snAgain(r) { const L0 = this.snL(), x = L0.find((y) => y.id === r.id); if (!x) return;
    const now = this.recNow ? this.recNow() : new Date().toISOString().slice(0, 16), L = L0.concat([Object.assign({}, x, { id: 's' + Date.now().toString(36), at: now, ok: true, by: '강하다', again: true })]);
    const before = Object.assign(JSON.parse(JSON.stringify(this.state.lx || {})), { __snd: L0 });
    this.snSave(L); this.setState({ pop: null, mm: null, sRev: (this.state.sRev || 0) + 1 });
    if (this.state.aside) { const R = this.rows(), i = R.findIndex((y) => y.id === L[L.length - 1].id); this.setState(i >= 0 ? { row: i, none: false } : { aside: false, none: true }); }   /* 보조창이 열려 있으면 새 줄을(지금 탭에 없으면 닫음) */ this.notice(((x.stu || []).join(', ') || '학생 없음') + ' ' + (x.kind || '발송') + this.josa(x.kind || '발송', '을', '를') + ' 다시 보냈습니다 · 보냄 탭에 새 줄', before); }
  snInfo(d) { return [['학생', d.stuT], ['받는 사람', d.to], ['구분', d.kind], ['보낸때', d.when], ['접수', d.ok + (d.fixed ? ' · 다시 보냄' : '')], ['보낸 사람', d.by]].concat(d.mon ? [['달', d.mon]] : []).concat(d.again ? [['다시 보냄', '예']] : []); }
  // 보조창 = 기본 정보(읽기만) + 본문
  snBlocks(r, c) { return { secs: this.asSecs([{ title: '기본 정보', rows: this.snInfo(r).map(([k, v]) => ({ id: '', k, v: v || '-' })) },
    { title: '본문', rows: [{ id: '', k: '본문', v: r.body || '본문 없음' }] }], c, 1) }; }
  // 보조창 '같은 학생' = 그 학생에게 간 다른 발송
  snEm(r) { const pk = this.rowKey(r), s0 = (r.stu || [])[0], L = s0 ? this.snL().filter((x) => (x.stu || []).includes(s0) && x.id !== r.id).sort((a, b) => String(b.at).localeCompare(String(a.at))) : [];
    return { id: 'snstu', pk, t: (s0 || '학생 없음') + ' 발송', unit: '건', kinds: ['list'], rows: () => L, key: (x) => x.id, none: s0 ? '이 학생에게 간 다른 발송이 없습니다' : '학생이 없는 발송입니다',
      line: (x) => { const ok = x.ok === false ? '실패' : '보냄', C = this.snC()[ok]; return { t: x.kind || '발송', s: [this.snWhen(x.at), x.to].filter(Boolean).join(' · '), b: ok, bBg: C[0], bInk: C[1], dot: C[1] }; },
      detail: (x) => [['구분', x.kind || '-'], ['보낸때', this.snWhen(x.at)], ['받는 사람', x.to || '-'], ['접수', x.ok === false ? '실패' : '보냄'], ['본문', x.body || '-']], perm: { add: false, edit: false } }; }
  // ●발송 기록
