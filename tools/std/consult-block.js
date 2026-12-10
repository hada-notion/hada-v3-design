  // ○상담 — 표준 표 페이지(261209 공통틀표 · 메뉴명세 상담.md, 대표 "추천순서로 진행해"): 공용 표 + 상담 명세. 데이터 = 공용 기록 저장(tools/rec-store.js)의 상담 줄
  //   학생 보조창 기록 탭 · 일정과 같은 줄 — 여기서 고치면 저장에 바로 씀(되돌리기 = 바꾸기 전 줄 목록을 알림에 실음, lx.__rec). 후속 필요는 저장하지 않고 계산(recSt)
  //   칸 이름 = 서버 이름(일시 · 구분 · 상대 · 방식 · 쓴 사람), 쓴 사람은 서버가 넣음(읽기만, 대표 261209 "추천대로")
  SPEC() { return this._spec || (this._spec = {
    noun: '상담', unit: '건', tn: '상담', noBulk: true, nmAuto: true,   // 제목 = '<학생> 상담' · '<학생> 학부모 상담' 자동(cnName) — 사람이 고치지 않음, 같은 제목 줄은 열쇠(k0 = 기록 id)로 구분(대표 261210)
    icon: { '성격': '고정', '경로': 'M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z' },   // 보조창 머리 = 메뉴 상담과 같은 말풍선 고정(icon.경로 = 모양표 밖 경로, 대표 261210)
    // 보조창 탭 = 정보 · 기록 · 이전 상담(이름 고정, 대표 261210). 기록 = 이 상담의 내용 — 기록장과 같은 공용 장치(blocks → doc 편집기 칸, plain-block.js plDocBlock과 같은 방식) · 저장 = cnPut
    aside: { label: '상담 상세 서랍', tabs: () => ['정보'].concat(this.cnFeedOn() ? [] : ['기록'], ['이전 상담']), em: (r, c, tab) => (tab === '이전 상담' ? this.cnEm(r) : null),
      head: (r) => ({ info: [r.sub, this.recFmt(r.at), r.status] }), blocks: (r, c, tab) => (tab === '기록' ? this.cnDocBlock(r) : this.cnBlocks(r, c)) },
    view: 0,
    tabs: [
      { label: '예정', status: '예정', color: '#2F4FA8', empty: { add: true } },
      { label: '후속 필요', status: '후속 필요', color: '#B4231F', empty: { how: '예정 상담의 일시가 지났는데 내용이 비어 있으면 여기로 옵니다', go: [{ tab: '예정', label: '예정 상담 보러 가기' }] } },
      { label: '완료', status: '완료', color: '#1E6B3A', empty: { how: '내용을 남긴 상담이 여기로 옵니다 — 상담 보조창 기록 탭에서 씁니다', go: [{ tab: '예정', label: '예정 상담 보러 가기' }] } },
      { label: '취소', status: '취소', color: '#6B6962', empty: { how: '상태를 취소로 바꾼 상담이 여기로 옵니다', go: [] } }],
    manual: { label: '상담 매뉴얼', at: [8, 1] },
    addTip: '예정 탭에서 추가합니다', mvText: '예정 탭으로 이동해 추가합니다', cardNote: '상태 색 표지',
    rows: () => this.cnRows(),
    cover: (r) => this.cnC()[r.status],
    perm: { make: { v: '가능' }, edit: { v: '가능' }, trash: { v: '가능' }, trashKind: 'trash', cascade: ['record_students'] },   /* 원장 · 실장 보기(서버 records perm, 메뉴명세 상담.md — 강사 · 조교는 상담 줄이 안 옴) */
    hooks: {
      addRow: () => this.cnAdd(), newRow: () => ({}),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => this.cnEdBuild(r), edCommit: () => this.cnEdCommit(),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.flash('상담은 한 건씩 추가합니다'), bkVals: () => {}, nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.sub, this.recFmt(d.at), d.status], boxes: [['info', '기본 정보'], ['md', '상담 내용']],
      detail: (d, on) => [].concat(on.info ? [{ title: '기본 정보', rows: [['학생', d.stuT], ['일시', this.recFmt(d.at)], ['구분', d.sub], ['방식', d.how], ['작성자', d.by], ['상태', d.status]].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [])
        .concat(on.md ? [{ title: '상담 내용', rows: [{ k: '내용', v: this.recPlain(d.md) || '-' }] }] : []) },
    rowMenu: () => [], rowAct: () => {},
    cols: [
      { name: '학생', type: 'text', get: (r) => r.stuT, key: 'stuT', ph: '이름을 치면 학생 목록에서 찾음', opts: () => this.cnStuList() },   // 학생 = 학생 표에서 찾아 한 명 고름(상담은 학생 한 명만, 대표 261210)
      { name: '일시', type: 'date', get: (r) => r.day, key: 'day', calKind: 'dtf', ph: '예: 2026.12.09 15:00' },
      { name: '구분', type: 'sel', get: (r) => r.sub, key: 'sub', opts: ['학생 상담', '학부모 상담'], ph: '학생 상담 · 학부모 상담', chip: (r) => (r.sub === '학생 상담' ? ['#E1EAFB', '#2349A3'] : ['#FDEBD9', '#8A4A0B']) },
      { name: '방식', type: 'sel', get: (r) => r.how, key: 'how', opts: ['방문', '전화', '문자'], ph: '방문 · 전화 · 문자' },
      { name: '내용', type: 'text', get: (r) => r.mdC, act: (r) => this.cnRecOpen(r) },   // 비면 ＋ 내용 쓰기 · 있으면 첫 줄 — 두 번 누르면 이 화면 보조창 '기록' 탭(261210 대표)
      { name: '작성자', type: 'text', get: (r) => r.by },
      { name: '상태', type: 'sel', get: (r) => r.st, key: 'st', opts: ['예정', '완료', '취소'], ph: '예정 · 완료 · 취소', chip: (r) => this.cnC()[r.status] }],
    xcols: [],
    list: { pre: '', badge: (r) => (r.status === '후속 필요' ? ['후속 필요', '#FBE3E1'] : null) }
  }); }
  cnC() { return { '예정': ['#E1EAFB', '#2349A3'], '후속 필요': ['#FBE3E1', '#B4231F'], '완료': ['#DDF1E3', '#1E6B3A'], '취소': ['#EFEEEB', '#6B6962'] }; }
  cnRow(x) { const day = ((x.at || '').slice(0, 10).replace(/-/g, '.') + ' ' + (x.at || '').slice(11, 16)).trim(), stuT = (x.stu || [])[0] || '';
    return { k0: x.id, id: x.id, name: this.cnName(x.stu, x.sub || '학부모 상담'), stuT, stu: x.stu || [], at: x.at, day, sub: x.sub || '학부모 상담', who: x.sub === '학부모 상담' ? (x.who || '') : '', how: x.how || '', by: x.by || '', st: x.st || '완료', md: x.md || '', mdC: this.cnMdC(x.md), status: this.recSt(x) }; }
  cnName(stu, sub) { const s = (stu || []).filter(Boolean)[0] || '학생 없음'; return s + (sub === '학부모 상담' ? ' 학부모 상담' : ' 상담'); }   // 한 명 기준: 강인희 상담 · 강인희 학부모 상담 · 학생 없음 상담
  cnMdC(md) { const t = String(this.recPlain(md || '') || '').trim().split(/\n/)[0].trim(); return t ? (t.length > 40 ? t.slice(0, 40) + '…' : t) : '＋ 내용 쓰기'; }   // 내용 칸 = 첫 줄(요약은 AI 연결 뒤) · 비면 ＋ 내용 쓰기(261210 대표)
  cnRows() {
    this.recUndoIn(); const X = this.state.lx || {}, del = X.del || {};
    const D = this.recL().filter((x) => this.recIsC(x)).sort((a, b) => b.at.localeCompare(a.at)).map((x) => this.cnRow(x));
    this.dupFix(D, X); return D.filter((r) => !this.isDel(r, del));
  }
  recUndoIn() { const X = this.state.lx; if (!X || !X.__rec) return; const L = X.__rec, lx = Object.assign({}, X); delete lx.__rec; this.state.lx = lx; this.recSave(L); }
  // 공용 표가 lx에 얹은 휴지통 · 복제를 저장으로 옮김 → 바꾸기 전 줄 목록(없으면 null)
  cnFlush() { const X = this.state.lx || {}; if (!(X.dup || []).length && !Object.keys(X.del || {}).length) return null;
    const L0 = this.recL(), byId = {}; L0.forEach((x) => { byId[x.id] = x; });
    const out = this.cnRows().map((r) => (String(r.k0).startsWith('dup:') || !byId[r.id] ? Object.assign({}, byId[r.id] || { kind: '상담', md: '' }, { id: this.recNewId(), md: '' }) : byId[r.id]));
    this.recSave(L0.filter((x) => !this.recIsC(x)).concat(out)); this.state.lx = Object.assign({}, X, { dup: [], del: {} }); return L0; }
  notice(t, undo, ms) { const L0 = this.cnFlush(); if (L0 && undo) undo = Object.assign({}, undo, { __rec: L0 });
    if (undo) { this._undo = this._undo || []; this._undo.push({ lx: undo }); this._redo = []; }
    this.setState({ nt: { t, undo: undo || null } }); if (typeof setTimeout === 'undefined') return; clearTimeout(this._ntT); this._ntT = setTimeout(() => this.setState({ nt: null }), ms || 5000); if (this._ntT && this._ntT.unref) this._ntT.unref(); }
  // 저장에 바로 쓰고 되돌리기에 바꾸기 전 목록을 실음
  cnPut(L, t, after) { const L0 = this.recL(), before = Object.assign(JSON.parse(JSON.stringify(this.state.lx || {})), { __rec: L0 }); this.recSave(L); this.setState(Object.assign({ recRev: (this.state.recRev || 0) + 1 }, after || {})); this.notice(t, before); }
  cnAdd() { const L = this.recL(), id = this.recNewId(), at = this.recNow();
    L.push({ id, kind: '상담', sub: '학부모 상담', at, st: '예정', stu: [], who: '', how: '', by: '강하다', md: '' });
    this.cnPut(L, '새 상담을 추가했습니다 · 학생 · 일시를 표나 보조창에서 바로 수정합니다', { stab: 0, mm: null, pop: null });
    const R = this.rows(); this.setState({ row: R.findIndex((r) => r.id === id), none: false, aside: true, dtab: 0 }); }
  cnEdBuild(r) { const ed = { key: this.rowKey(r), stuT: r.stuT || '', day: r.day || '', sub: r.sub || '', who: r.who || '', how: r.how || '', st: r.st || '' }; ed.orig = JSON.stringify(ed); return ed; }
  cnEdCommit() { const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    const L = this.recL(), x = L.find((y) => y.id === e.key); if (!x) { this.setState({ ed: null }); return; }
    const stu = String(e.stuT || '').split(/[,·]\s*/).map((t) => t.trim()).filter(Boolean), d = /^(\d{4})[.-](\d{1,2})[.-](\d{1,2})/.exec(e.day || ''), p = (n) => String(n).padStart(2, '0');
    x.stu = stu; this.recOne(x); const tm = /(\d{1,2}):(\d{2})\s*$/.exec(e.day || ''); if (d) x.at = d[1] + '-' + p(d[2]) + '-' + p(d[3]) + (tm ? 'T' + p(tm[1]) + ':' + tm[2] : (x.at || 'T09:00').slice(10));   // 일시 = 날짜 + 시간(261210 대표 '상담은 시간까지')
    if (['학생 상담', '학부모 상담'].includes(e.sub)) x.sub = e.sub; x.who = x.sub === '학부모 상담' ? e.who : ''; x.how = e.how;
    if (['예정', '완료', '취소'].includes(e.st)) x.st = e.st; else if (e.st === '후속 필요') x.st = '예정';   /* 후속 필요는 계산 — 고르면 예정으로 */
    this.cnPut(L, this.cnName(stu, x.sub) + '을 저장했습니다', { ed: null }); }
  // 보조창 블록 = 기본 정보(누르면 칸 고치기) + 상담 내용(본문은 학생 보조창 기록 탭 편집기에서)
  cnBlocks(r, c) { const P = this.SPEC();
    return { secs: this.asSecs([{ title: '기본 정보', rows: P.cols.map((col) => (col.name === '내용' ? { id: 'md', k: '내용', v: this.recPlain(r.md) || '＋ 내용 쓰기', go: (e) => { if (e && e.detail >= 2) this.cnRecOpen(r); else this.setState({ cs: { rk: r.name, a: '내용', key: this.sk(r) } }); } } :   /* 한 번 = 표 같은 칸 고르기(다른 줄과 같게), 두 번 = 기록 탭 */ { id: col.key, k: col.name, v: this.attrText(r, col.name) })) }], c, 0) }; }
  // 기록 탭 = 그 상담 본문을 공용 편집기(hada-doc)로 — 쓰는 대로 저장(0.8초 쉬면 cnPut). 예정 상담에 본문이 생기면 완료. 편집기 위 칸 줄: 종류 '상담' 고정 · 학생 한 명 바꾸기 · 구분 · 상대 · 방식 · 일시(고르면 바로 저장)
  cnDocBlock(r) { const x = r && r.id && !r.draft ? this.recL().find((y) => y.id === r.id) : null; if (!x) return {};
    const HD = typeof window !== 'undefined' && window.HadaDocMd, id = x.id, md = x.md || '';
    if (this._cdId !== id || (md !== this._cdBase && md !== this._cdOwn)) { this._cdId = id; this._cdBase = this._cdOwn = md; this._cdJson = HD ? JSON.stringify(HD.fromMd(md)) : JSON.stringify([{ t: 'p', h: md }]); }   /* 같은 줄에서 쓰는 동안은 편집기 값을 그대로(커서 유지), 줄이 바뀌거나 되돌리기로 본문이 바뀌면 새로 채움 */
    const TC = { gray: ['#EFEEEB', '#5F5E5A', '#A3A19B'], blue: ['#E3ECFA', '#2A55A8', '#4C7BD9'], green: ['#E2F2E7', '#22693B', '#3E9D5E'], purple: ['#EFE7FB', '#5B2FA0', '#8D63D2'], pink: ['#FBE6EF', '#A1305E', '#D35C8C'], yellow: ['#FBF0D6', '#8A5A0B', '#D9A31F'] },
      COL = { '학생 상담': 'green', '학부모 상담': 'blue', '어머니': 'pink', '아버지': 'blue', '기타': 'gray', '방문': 'purple', '전화': 'blue', '문자': 'yellow' }, tg = (label, dot) => { const q = TC[COL[label] || 'gray']; return { label, bg: q[0], ink: q[1], dot: dot ? q[2] : '' }; };
    const set = (fn) => () => { const L = this.recL(), y = L.find((z) => z.id === id); if (!y) return; fn(y); this.recOne(y); this.cnPut(L, this.cnName(y.stu, y.sub) + ' 기록을 저장했습니다'); this.cnFollow(id); };
    const opt = (list, cur, key, dot, extra) => list.map((k) => Object.assign(tg(k, dot), { on: cur === k, go: set((y) => { y[key] = k; if (extra) extra(y, k); }) }));
    const isP = x.sub === '학부모 상담', s0 = (x.stu || [])[0] || '';
    const top = [[{ key: 'kind', nm: '기록 종류', label: '상담', pill: true }].concat(s0 ? [{ key: 'stuN', nm: '학생', label: s0, chip: true }] : [],
        [{ key: 'stu', nm: '학생 바꾸기', label: s0 ? '학생 바꾸기' : '+ 학생', link: true, opts: this.cnStuList().filter((n) => n !== s0).map((n) => ({ label: n, go: set((y) => { y.stu = [n]; }) })) }]),
      [Object.assign({ key: 'sub', nm: '구분', opts: opt(this.recSubs()['상담'], x.sub, 'sub', 0, (y, k) => { y.who = k === '학부모 상담' ? (y.who || '어머니') : ''; }) }, tg(x.sub))].concat(isP ? [Object.assign({ key: 'who', nm: '상대', opts: opt(['어머니', '아버지', '기타'], x.who || '어머니', 'who', 1) }, tg(x.who || '어머니', 1))] : [],
        [Object.assign({ key: 'how', nm: '방식', opts: opt(['방문', '전화', '문자'], x.how || '전화', 'how', 1) }, tg(x.how || '전화', 1)), { key: 'at', nm: '일시', label: this.recFmt(x.at), bg: '#F1F0ED', ink: '#4A4842', at: { v: String(x.at || '').slice(0, 16), input: (v) => set((y) => { y.at = v; })() } }])];
    return { doc: { v: this._cdJson, ph: '상담 내용을 적어 보세요 — / 블록 · **굵게** · - 목록', label: this.cnName(x.stu, x.sub) + ' 내용', top,
      change: (e) => { const B = e && e.detail && e.detail.value; if (!B || !HD) return; this._cdJson = JSON.stringify(B); const m = HD.toMd(B); this._cdOwn = m; clearTimeout(this._cdT); this._cdT = setTimeout(() => this.cnDocSave(id, m), 800); } } }; }
  cnFeedOn() { return !!(this.SPEC().feed && ((this.cfgOf && this.cfgOf().vw) || {}).mode === 5); }   /* 피드 보기면 기록 탭 뺌(기록장 plFeedOn과 같은 규칙, 대표 261210) — 상담은 지금 피드 보기가 없어 항상 false */
  cnStuList() { const S = this.stuNames(); this.recL().forEach((x) => (x.stu || []).forEach((n) => { if (n && !S.includes(n)) S.push(n); })); return S; }   /* 학생 칸과 같은 목록: 학생 표 학생 + 상담에 이미 적힌 이름 */
  cnDocSave(id, m) { const L = this.recL(), x = L.find((y) => y.id === id), t = String(m || '').trim(); if (!x || t === String(x.md || '').trim()) return;
    x.md = t; if (t && x.st === '예정') x.st = '완료'; if (this._cdId === id) this._cdBase = t;
    this.cnPut(L, this.cnName(x.stu, x.sub) + ' 기록을 저장했습니다'); this.cnFollow(id); }
  // 저장으로 상태가 바뀌면(예정 → 완료 · 후속 필요) 그 줄이 다른 탭으로 가므로, 보고 있던 탭이 그 상태 탭이면 따라가고 보조창은 그 줄에 그대로(쓰는 도중 다른 줄로 바뀌지 않게)
  cnFollow(id) { const x = this.recL().find((y) => y.id === id); if (!x) return;
    const S = this.state, T = this.SPEC().tabs, st = this.recSt(x), ti = T.findIndex((t) => t.status === st), cur = S.stab || 0;
    if (cur < T.length && ti >= 0 && T[cur].status !== st) this.setState({ stab: ti });
    setTimeout(() => { const i = this.rows().findIndex((r) => r.id === id); if (i >= 0 && i !== this.state.row) this.setState({ row: i }); }, 30); }
  // 표 '내용' 칸 · 보조창 '내용' 줄 → 같은 화면 그 줄 보조창 '기록' 탭(대표 261210 — 학생 화면으로 넘어가지 않음)
  cnRecOpen(r) { const i = this.rows().findIndex((x) => x.id === r.id); this.setState(Object.assign({ aside: true, none: false, dtab: this.cnFeedOn() ? 0 : 1, ie: null, ed: null }, i >= 0 ? { row: i } : {}));
    if (typeof document !== 'undefined') [80, 250, 500].forEach((ms) => setTimeout(() => { const h = document.querySelector('[data-asdoc] hada-doc'); if (h && h.$ed && h._caret && !(h.shadowRoot && h.shadowRoot.activeElement)) { try { h._caret(h.$ed, true); } catch (e) {} } }, ms)); }   /* 편집기 끝에 커서 */
  // 학생 보조창 기록 탭 '상담에서 보기 →'로 넘어옴(틀 goto → sync.cnGo = { id }): 그 상담이 든 탭으로 가서 그 줄 보조창 · 기록 탭을 엶
  cnGoTo(o) { if (!o || !o.id) return; const x = this.recL().find((y) => y.id === o.id); if (!x) { this.notice('상담을 찾지 못했습니다'); return; }
    const T = this.SPEC().tabs, st = this.recSt(x), ti = T.findIndex((t) => t.status === st);
    this.setState({ stab: ti >= 0 ? ti : T.length, row: 0, aside: false, ie: null, ed: null, ce: null });
    setTimeout(() => { const R = this.rows(), i = R.findIndex((r) => r.id === x.id); if (i < 0) { this.notice('상담을 찾지 못했습니다'); return; } this.cnRecOpen(R[i]); }, 30); }
  // 보조창 '이전 상담' = 그 학생의 이 상담보다 앞선 상담 목록
  cnEm(r) { const pk = this.rowKey(r), s0 = (r.stu || [])[0], L = s0 ? this.recL().filter((x) => (x.stu || []).includes(s0) && x.id !== r.id && x.kind === '상담' && String(x.at || '') < String(r.at || ''))   /* 이 상담보다 앞선 상담만(261210 대표) */.sort((a, b) => b.at.localeCompare(a.at)) : [];
    return { id: 'cnstu', pk, t: s0 ? s0 + ' 학생의 이전 상담' : '이전 상담', unit: '건', kinds: ['list'], rows: () => L, key: (x) => x.id, none: s0 ? '이 학생의 이전 상담이 없습니다' : '학생을 먼저 고릅니다',
      line: (x) => { const st = this.recSt(x), C = this.cnC()[st] || ['#EFEEEB', '#6B6962']; return { t: x.kind + ' · ' + x.sub, s: [this.recFmt(x.at), this.recPlain(x.md).slice(0, 40)].filter(Boolean).join(' · '), b: st, bBg: C[0], bInk: C[1], dot: C[1] }; },
      detail: (x) => [['종류', x.kind + ' · ' + x.sub], ['일시', this.recFmt(x.at)], ['상태', this.recSt(x) || '-'], ['내용', this.recPlain(x.md) || '-']], perm: { add: false, edit: false } }; }
  // ●상담
