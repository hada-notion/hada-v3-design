  // ○학교 — 표준 표 페이지(261210 공통틀표 · 메뉴명세 학교.md, 대표 "다음 메뉴로"): 공용 표 + 학교 명세. 데이터 = 학교 저장(localStorage 'hada-v3-schools', 처음엔 예시 6개)
  //   서버 판 41(화면 계약 5-24): 학교목록 + 교육청 코드 · 학교 코드 · 주소 · 가져오기 상태 · 마지막 동기화, 학사일정 school_events, op importSchoolCalendar(원장 · 실장 · 관리자)
  //   학교 표는 모든 관이 함께 씀 — 원장 보기: 추가(학교 검색 · 등록) · 수정 · 사용 중지 = 관리자만(서버 why 그대로). 원장은 학사일정 가져오기만
  //   나이스 키(설정 › 연동 'hada-v3-integ' neis)가 없으면 가져오기 거절 + 설정 › 연동으로 가는 단추(서버 go 꼴)
  SPEC() { if (!this._spec && typeof window !== 'undefined' && window.HADA_FEATHER && !window.HADA_FEATHER.school) { window.HADA_FEATHER.school = ['M14 22v-4a2 2 0 1 0-4 0v4M18 10l4 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8l4-2M18 5v17M4 6l8-4 8 4M6 5v17M12 7a2 2 0 1 0 0 4a2 2 0 1 0 0-4', '학교 건물 school']; this._icos = null; }   // 메뉴 아이콘과 같은 학교 건물을 아이콘 목록에 더함(대표 261211: 아이콘 둘 다 학교 모양)
  const P = this.PS();   /* 값(이름 · 단위 · 탭 · 칸 이름)은 명세 slstd(tools/menus/school/index.cjs) — 아래는 명세에 없는 것만 */
  return this._spec || (this._spec = {
    noun: P.noun, unit: P.unit, tn: P.tn, add: { ways: '한 개' }, baseTab: '학교 목록', baseOnly: '전체',
    aside: { label: '학교 상세 서랍', tabs: ['정보'], ntabs: ['학생', '학사일정', '교과서'], ntEm: (r, tab, c) => this.slAsEm(r, c, tab), head: (r) => ({ info: [r.level, r.useT, r.syncT], badge: r.inUse ? { t: '사용', ink: this.optClr('초록')[1], bg: this.optClr('초록')[0], tip: '' } : { t: '사용 중지', ink: this.dotPal()['회색-진함'], bg: this.optClr('기본')[0], tip: '' } }), infoAside: true, blocks: (r, c) => ({ info: Object.assign(this.slInfoSpec(r), { narrow: true }) }),
      page: { blocks: (r) => ({ info: this.slInfoSpec(r) }), tabs: ['정보'] } },   /* 6-1 학교(대표 261221 흐름 순서): 숨겼던 탭(261217)을 기획서 1-1 ⑤대로 ntabs로 되살림 — 정보 · 학생 n · 학사일정 · 교과서. 보조창 = 개별 페이지 같은 탭(page는 ntabs를 물려받음) */   /* P-학교 = 정보 · 학생 n · 학사일정 · 교과서(탭설계-13, 5 기획 261215: 개요→정보 · 시험→학사일정 탭 안 시험 줄 · 사용 교재→교과서 · 기록 뺌) */   /* 개별 페이지(대표 261213): 기본 탭 정보 · 개요 · 연결 탭 · 기록 */
    view: 0,
    tabs: P.tabs.map((t) => ({ label: t, status: t, color: this.markLvClr(t)[1], empty: { how: t + '가 없습니다 — ＋ 새로 만들기로 학교를 더합니다', go: [] } })),
    stChips: { vals: P.tabs.slice(), now: P.tabs.slice(), view: '학교', label: '학교 구분' },   /* 초 · 중 · 고는 탭이 아니라 칩(대표 261218 — 하는 일 · 칸이 같고 학교 수가 적어 한 표에, 처음엔 모두 켬) */
    perm: {
      make: { v: '가능', why: '' }, edit: { v: '가능', why: '' },   /* 1차 배포는 권한 설정 없이(대표 261218 "학교 관리자만 제한 풀기") — 서버 권한은 서버 기준 그대로 */
      trash: { v: '불가', why: "사용 중지는 '사용' 칸에서 바꿉니다" }, trashKind: 'disable' },
    manual: { label: '학교 매뉴얼', at: [8, 1] },
    addTip: '새 학교 더하기', mvText: '', cardNote: '구분 색 표지',
    rows: () => this.slRows(),
    mark: { clr: (r) => this.markLvClr(r.level), aff: (r) => [r.level] },   // 머리 얼굴: 색 = 학교 구분 색, 아랫줄 = 학교 구분(기준 아이콘-제목-경로)
    cover: (r) => this.markLvClr(r.level),
    icon: { '성격': '원본', '모양': 'school' },   // 줄 아이콘 = 원본(관리자가 고름 · 로고 그림은 서버에 칸이 없어 뺌, 대표 261214) — 안 고르면 학교 구분 색(slC) 학사모(대표 261211: 노랑·초록·파랑·갈색)
    hooks: {
      addRow: () => this.slAdd(), newRow: () => ({}),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => { this._slEd = r ? r.id : null; return r ? { name: r.name } : null; }, edCommit: () => this.slEdName(),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.level, d.useT, d.syncT], boxes: [['info', '기본 정보'], ['ev', '학사일정']],
      detail: (d, on) => [].concat(on.info ? [{ title: '기본 정보', rows: this.slInfo(d).map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }, { title: '동기화', rows: this.slSyncInfo(d).map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [])
        .concat(on.ev ? [{ title: '학사일정', rows: (d.events.length ? d.events : [{ name: '-', on: '' }]).map((e) => ({ k: e.name, v: [this.slDay(e.on, e.end), e.kind].filter(Boolean).join(' · ') || '-' })) }] : []) },
    rowMenu: () => [],
    rowAct: () => {},
    cols: P.cols.map((c) => Object.assign({ name: c.name, type: c.type, prop: c.prop }, this.slColX(c.name))),   /* 칸 이름 · 종류 = 명세, 값 읽기 · 누르면 · 칩 = 아래 slColX */
    xcols: [],
    list: { pre: '', badge: (r) => (r.inUse ? null : ['사용 중지', this.optClr('기본')[0]]) }
  }); }
  /* 칸마다 명세에 없는 것(값 읽기 get · 칩 · 누르면 act · 저장 열쇠 key). 기준정보 칸 = 글자만(배지 없음, 대표 261211) — 구분 색은 학교 아이콘 색(slC 한 곳) */
  slColX(n) { return ({
    '학교 구분': { get: (r) => r.level, chip: (r) => this.markLvClr(r.level), set: (r, v) => this.slSet(r, { level: v }, '학교 구분을 바꿨습니다') },
    '주소': { get: (r) => r.addr, set: (r, v) => this.slSet(r, { addr: v }, '주소를 바꿨습니다') },
    '학교 URL': { key: 'url', get: (r) => r.url, set: (r, v) => this.slSet(r, { url: v }, '학교 URL을 바꿨습니다'), act: (r) => this.slUrlGo(r) },   // 학교 URL = 서버부터 학교가 가진 칸(한 줄 주소) — 누르면 새 창으로 열림, 시작하기 › 학교 · 학교 메뉴 · 보조창이 같은 칸
    '학교 코드': { get: (r) => r.codeT },
    '동기화': { key: 'sync', kind: 'datetime', pair: 'single', src: 'fixed', note: '서버 schools.calendar_synced_at(마지막 동기화 시각) · 글 칸이라 누르면 가져오기', get: (r) => r.syncCT, act: (r) => this.slSyncGo(r) },   // 연동 '키' 칸과 같은 방식: 안 했으면 '＋ 가져오기', 하면 그 동기화 정보(시각 · 오류) — 누르면 가져오기(대표 261210)
    '학사일정': { get: (r) => r.evT, act: (r) => this.slEvTab(r) },
    '사용': { get: (r) => r.useT, set: (r, v) => this.slSet(r, { inUse: v !== '사용 중지' }, v === '사용 중지' ? '사용 중지했습니다' : '다시 사용합니다'), cfix: '사용 여부', st: '사용' } })[n]; }
  slWhen(at) { const s = String(at || ''); return s.length >= 16 ? s.slice(0, 10).replace(/-/g, '.') + ' ' + s.slice(11, 16) : s.slice(0, 10).replace(/-/g, '.'); }
  slRow(x) { const S = x.sync || null, hasCode = !!x.code, st = !hasCode ? '코드 없음' : S ? S.st : '안 함', ev = x.events || [];
    return { k0: x.id, id: x.id, name: x.name || '', level: x.level || '중학교', status: x.level || '중학교', addr: x.addr || '', url: x.url || '', office: x.office || '', code: x.code || '', codeT: hasCode ? x.office + ' · ' + x.code : '없음',
      icon: x.icon || '', img: x.img || '', inUse: x.inUse !== false, useT: x.inUse !== false ? '사용' : '사용 중지', sync: S, syncSt: st, syncT: S ? this.slWhen(S.at) : '-', syncCT: !(x.inUse !== false) ? (S ? this.slWhen(S.at) : '사용 중지') : !x.code ? '학교 코드 없음' : !S ? '＋ 가져오기' : S.st === '오류' ? '오류 · ' + this.slWhen(S.at) : this.slWhen(S.at), lastT: !S ? '안 함' : S.st === '오류' ? '오류 · ' + this.slWhen(S.at) : this.slWhen(S.at), err: S && S.st === '오류' ? S.err : '', events: ev, evT: ev.length ? ev.length + '개' : '없음' }; }
  // ── 서버 길(입구 서버 로그인): 줄을 서버 보기 '학교목록'에서 읽고(tools/srv-rows.js), 학사일정은 보기 '학사일정목록'을 학교 id로 묶어 붙임. 추가 = create schools(이름 · 학교구분, 관리자만 — 거절 문구는 서버 그대로) · 고치기 = edit(이름 · 학교구분 · URL · 사용) · 가져오기 = importSchoolCalendar. 주소 · 학교 코드는 학교 검색이 채우는 값이라 여기서 안 고침. 서버 길이 꺼져 있으면 아래는 모두 원래 그대로(저장 hada-v3-schools) ──
  srvSlice() { return '학교목록'; }
  srvWatch() { return /^school/; }
  slSrvEvLoad() { this._slEvL = 1; return this.srvCall({ op: 'slice', name: '학사일정목록' }).then((r) => { this._slEvL = 0; this.setState({ slEv: r && r.ok ? r.rows || [] : [] }); return r; }); }
  slSrvEv() { if (this.state.slEv === undefined && !this._slEvL) this.slSrvEvLoad(); const M = {};
    (this.state.slEv || []).forEach((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]), sid = T('학교id'), g = T('학년'); if (!sid) return;
      (M[sid] = M[sid] || []).push({ id: 'srv:' + x.row, name: T('이름'), kind: T('구분') || '학교 행사', on: String(T('날짜')).slice(0, 10), end: String(T('끝날짜')).slice(0, 10), grade: /[{}]|[0-9a-f]{8}-/.test(g) ? '' : g, src: T('동기화키') ? '나이스' : '직접' }); });
    return M; }
  slSrvL() { const EV = this.slSrvEv(); return this.srvRows0().map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]), st = T('가져오기상태');
    return { id: 'srv:' + x.row, name: T('이름'), level: T('학교구분') || '중학교', addr: T('주소'), url: T('URL'), office: T('교육청코드'), code: T('학교코드'), inUse: T('사용') !== 'false', sync: st ? { st, at: T('마지막동기화'), from: T('가져온시작'), to: T('가져온끝'), err: T('오류') } : null, events: EV[String(x.row)] || [] }; }); }
  slSrvSet(r, o, t) { const x = this.srvRows0().find((y) => 'srv:' + y.row === r.id), K = (x && x.cells) || {}, J = [], no = [];
    const put = (col, val) => { const c = K[col]; if (c && c.src && c.src.kind === '원본') J.push({ c, col, val }); else no.push(col); };
    if ('name' in o) put('이름', o.name); if ('level' in o) put('학교구분', o.level); if ('url' in o) put('URL', String(o.url || '').trim() || null); if ('inUse' in o) put('사용', o.inUse ? 'true' : 'false'); if ('addr' in o) no.push('주소');
    this.setState({ pop: null, mm: null });
    if (!J.length) { this.notice(no.length ? no.join(' · ') + '는 학교 검색으로 채워지는 값이라 여기서 고치지 않습니다' : '학교를 찾지 못했습니다'); return; }
    this.srvEdits(J, t); }
  slSrvAdd() { const L = this.slL(), T = this.PS().tabs, tb = this.tabOf ? this.tabOf(this.state.stab || 0) : null, lv = tb && T.includes(tb.status) ? tb.status : '중학교'; let n = 1; while (L.some((x) => x.name === '새 학교 ' + n)) n++;
    this.setState({ pop: null, mm: null }); this.srvSeq([() => this.srvCall({ op: 'create', items: [{ t: 'schools', values: { name: '새 학교 ' + n, level: lv } }] })], "'새 학교 " + n + "'을 더했습니다 — 이름을 눌러 고칩니다"); }
  slSrvImport(r) { this.setState({ pop: null, mm: null });
    if (!r.code) { this.notice("'" + r.name + "'은(는) 학교 코드가 없어 가져올 수 없습니다 — 관리자가 학교 검색으로 연결합니다"); return; }
    this.notice("'" + r.name + "' 학사일정을 가져오는 중입니다");
    this.srvCall({ op: 'importSchoolCalendar', school: String(r.id).replace(/^srv:/, '') }).then((q) => {
      if (q && q.ok) { this.notice("'" + r.name + "' 학사일정을 가져왔습니다 · 새 줄 " + (q.created || 0) + '개 · 바뀐 줄 ' + (q.changed || 0) + '개 · 그대로 ' + (q.same || 0) + '개'); this.srvLoad(); return; }
      if (q && q.go && q.go.menu) { this.slGoDlg(this.srvSay(q.why), q.go.label || '이동 →', q.go.menu); return; }
      this.notice('가져오지 못했습니다 · ' + this.srvSay(q && q.why)); this.srvLoad(); }); }
  static { this.srvWrap({ srvLoad(o) { this.slSrvEvLoad(); return o.call(this); }, slL() { return this.slSrvL(); }, slSet(o, r, v, t) { return this.slSrvSet(r, v, t); }, slAdd() { return this.slSrvAdd(); }, slImport(o, r) { return this.slSrvImport(r); }, renderVals(o) { return this.srvEmpty(o.call(this)); } }); }
  slRows() { this.slUndoIn(); return this.slL().sort((a, b) => (a.inUse === false) - (b.inUse === false) || String(a.name).localeCompare(String(b.name))).map((x) => this.slRow(x)); }
  // 아이콘 · 로고 = 관리자만 고침(대표 261211) — 원장 보기엔 hooks.icoSet · imgSet을 두지 않아 고르는 창이 안 열림. 저장된 icon · img(관리자 값)는 그대로 그려짐. 관리자 보기에서 hooks에 icoSet(r,k)·imgSet(r,u)로 slL 저장 + slPut(되돌리기)을 연결
  // 되돌리기 = 공용 꾸러미(코어 undoPut · undoTake, 열쇠 '__sl')
  /* 학교 더하기 · 고치기(1차 배포 권한 없이, 대표 261218) — 저장은 학교 저장(slSave) 한 곳, 되돌리기 = slPut */
  slSet(r, o, t) { const L = this.slL().map((x) => (x.id === r.id ? Object.assign({}, x, o) : x)); this.slPut(L, t); }
  slEdName() { const ed = this.state.ed || {}, id = this._slEd, nm = String(ed.name == null ? '' : ed.name).trim(); this.setState({ ed: null }); if (!nm || id == null) return; const x = this.slL().find((y) => y.id === id); if (!x || x.name === nm) return; if (this.slL().some((y) => y.id !== id && y.name === nm)) { this.flash('같은 이름의 학교가 이미 있습니다'); return; } this.slSet(x, { name: nm }, '학교 이름을 바꿨습니다'); }
  slAdd() { const L = this.slL(), T = this.PS().tabs, tb = this.tabOf ? this.tabOf(this.state.stab || 0) : null, lv = tb && T.includes(tb.status) ? tb.status : '중학교'; let n = 1; while (L.some((x) => x.name === '새 학교 ' + n)) n++; const x = { id: 'sl-' + Date.now().toString(36), name: '새 학교 ' + n, level: lv, addr: '', url: '', office: '', code: '', inUse: true, sync: null, events: [] }; this.slPut(L.concat([x]), '새 학교를 더했습니다'); }
  slUndoIn() { const L = this.undoTake('__sl'); if (L) this.slSave(L); }
  slPut(L, t) { const U = this.undoPut(JSON.parse(JSON.stringify(this.state.lx || {})), '__sl', this.slL()); this.slSave(L); this.setState({ slRev: (this.state.slRev || 0) + 1, pop: null, mm: null }); this.notice(t, U ? U.undo : null); }
  // 나이스 키 = 설정 › 연동에 넣은 키(시험 실패가 아니면) 또는 서버 키(fallback)
  slKey() { try { const M = JSON.parse(localStorage.getItem('hada-v3-integ') || '{}'), x = M.neis; return !!((x && x.tail && x.ok !== false) || (M.__fb || {}).neis); } catch (e) { return false; } }
  // 학사일정 가져오기 = importSchoolCalendar(이번 학년도 3/1 ~ 다음 해 2월 말) — 시안: 새 줄 몇 개 · 그대로 몇 개를 흉내
  slImport(r) { this.setState({ pop: null, mm: null });
    if (!r.code) { this.notice("'" + r.name + "'은(는) 학교 코드가 없어 가져올 수 없습니다 — 관리자가 학교 검색으로 연결합니다"); return; }
    if (!this.slKey()) { this.slGoDlg('학사일정 키 없음 — 설정 › 연동에서 입력해 주세요', '설정 › 연동에서 키 입력 →', ['설정', '연동']); return; }
    const L = this.slL(), x = L.find((y) => y.id === r.id); if (!x) return; const now = this.recNow(), ev = x.events || [], add = [];
    if (!ev.some((e) => e.kind === '시험')) add.push({ id: 'e' + Date.now().toString(36), name: '2학기 기말고사', kind: '시험', on: '2026-12-16', end: '2026-12-18', grade: '', src: '나이스' });
    if (!ev.some((e) => e.kind === '방학')) add.push({ id: 'e' + Date.now().toString(36) + 'b', name: '겨울방학', kind: '방학', on: '2026-12-31', end: '2027-02-28', grade: '', src: '나이스' });
    x.events = ev.concat(add); x.sync = { st: '완료', at: now, from: '2026-03-01', to: '2027-02-28', err: '' };
    this.slPut(L, "'" + x.name + "' 학사일정을 가져왔습니다 · 새 줄 " + add.length + '개 · 그대로 ' + ev.length + '개(새 줄은 숨김 · 비공개로 들어옴)'); }
  // 거절 + 다른 메뉴로 가는 단추(서버 go 꼴) — 공용 확인 창(openConfirm, 단추 줄 부품): 취소 글 '닫기' · 확인 = 그 메뉴로 이동(결과 화면 없이 닫음)
  slGoDlg(text, label, menu) { this.openConfirm({ title: '학사일정을 가져올 수 없습니다', body: text, bodyT: '이유', cancelT: '닫기', okT: label, okClose: true, ok: () => { const g = this.goMenu({ menu }); if (g) this.menuGo(g); return { ok: 1, fail: [] }; } }, '학사일정 가져오기'); }
  slInfo(d) { return [['학교 구분', d.level], ['주소', d.addr || '-'], ['학교 URL', d.url || '-'], ['학교 코드', d.codeT], ['사용', d.useT]]; }
  slUrlGo(r) { const u = String(r.url || '').trim(); if (!u) { this.notice('학교 URL이 없습니다'); return; } try { window.open(/^https?:\/\//i.test(u) ? u : 'https://' + u, '_blank', 'noopener'); } catch (e) { this.notice('주소를 열지 못했습니다'); } }
  slSyncInfo(d) { return [['동기화', d.syncCT], ['학사일정', d.evT]]; }
  slRecEm(r) { return { t: '기록', id: 'sl-rec', kinds: ['list'], kind: 'list', rows: () => [], key: (x) => x.k, line: (x) => ({ t: x.t }), perm: { add: false, edit: false },
    rec: { rows: () => [], opt: { t: '기록', none: '이 학교에 남긴 기록이 없습니다', addT: '기록 남기기', add: () => this.recFlash('학교 기록 저장은 아직 서버 항목이 없어 열리지 않았습니다') } } }; }   /* 기록 탭 = 공용 기록 부품(rec-list, 대표 261213). 학교에는 아직 기록 원천이 없어 줄은 비어 있음 — 원천이 생기면 rows에 연결 */
  slAsEm(r, c, tab) { return tab === '학생' ? Object.assign(this.stuListEm({ id: 'schstu', pk: this.rowKey(r), school: r.name }), { menu: { at: '#/학생/학생 목록', f: ['학교', '이다', r.name] } }) : tab === '학사일정' ? this.slEm(r) : tab === '교과서' ? this.slTbEm(r) : null; }
  slEvTab(r) { const i = this.rows().findIndex((x) => this.sk(x) === this.sk(r)); this.setState(Object.assign({ aside: true, none: false, dtab: 2 }, i >= 0 ? { row: i } : {})); }   // 학사일정(개수) 누름 = 보조창 학사일정 탭(대표 261210)
  slSyncGo(r) { if (r.inUse && r.code) this.slImport(r); else this.notice(r.inUse ? '학교 코드가 없어 가져올 수 없습니다' : '사용 중지된 학교는 가져오지 않습니다'); }
  /* 학교 정보 탭 = 정보 줄 부품(대표 261220 '학교와 학생 개별페이지 정보탭까지'): 고치면 바로 학교 저장 + 알림(되돌리기, 편집 모드 없음 261221). 색 = 학교 구분 색 */
  slInfoSpec(r) { const me = this, id = r.id, put = (o, t) => { const x = me.slL().find((y) => y.id === id); if (!x) return '학교를 찾지 못했습니다'; me.slSet(x, o, t + me.josa(t, '을', '를') + ' 바꿨습니다'); return ''; };
    const useC = (t) => me.stChip('사용', t) || me.optGrey(), useT = r.inUse ? '사용' : '사용 중지';
    return { title: '학교 정보', row: me.rowKey(r), menu: ['학교', '학교'], secs: [
      { t: '기본', rows: [
        { id: 'level', label: '학교 구분', v: me.ivChip(r.level, me.markLvClr(r.level)), edit: { type: 'sel', value: r.level || '', options: me.PS().tabs.slice(), chip: (o) => me.markLvClr(o), save: (v) => put({ level: v }, '학교 구분') } },
        { id: 'addr', label: '주소', v: me.ivText(r.addr), edit: { type: 'text', value: r.addr || '', ph: '주소', save: (v) => put({ addr: v }, '주소') } },
        { id: 'url', label: '학교 URL', v: me.ivText(r.url), tel: false, act: () => me.slUrlGo(r), edit: { type: 'text', value: r.url || '', ph: 'https://', save: (v) => put({ url: v }, '학교 URL') } },
        { id: 'code', label: '학교 코드', kind: '고정', v: r.code ? me.ivText(r.codeT) : me.ivDim(r.codeT || '코드 없음'), why: { k: 'given', ic: 'lock', t: '학교 검색으로 연결되는 값 — 여기서 안 고쳐요' } },
        { id: 'use', label: '사용', v: me.ivChip(useT, useC(useT)), edit: { type: 'sel', value: useT, options: ['사용', '사용 중지'], chip: (o) => useC(o), save: (v) => put({ inUse: v === '사용' }, '사용') } }] },
      { t: '동기화', rows: [
        { id: 'sync', label: '동기화', kind: '고정', v: me.ivText(r.syncCT), act: () => me.slSyncGo(r), why: { k: 'given', ic: 'lock', t: '가져온 결과 — 눌러 다시 가져와요' } },
        { id: 'ev', label: '학사일정', kind: '고정', v: me.ivText(r.evT), why: { k: 'collect', ic: 'lock', t: '학사일정 탭에서 고쳐요' } }] }] }; }

  // 보조창 '시험' = 학년도마다 4회차 목록(학사일정 탭과 같은 끼움 보기) — 줄을 누르면 보조창 안 상세(‹ 돌아가기가 맨 위) = 시험일 · 응시 학생 + 성적
  // 보조창 '사용 교재' = 라이브러리 교재 중 '사용 학교'에 이 학교가 든 것(유형 상관없이 — 교과서 · 부교재 · 연계 교재, 사용 중) — 처음 보기 = 카드(교재 표지), 목록으로도 봄. 수정은 라이브러리 교재에서(대표 261211)
  libSchNames(v) { const L = this.libSchL(); return (Array.isArray(v) ? v : String(v || '').split(/\s*,\s*/)).filter(Boolean).map((i) => (L.find((s) => s.id === i) || { name: i }).name).join(', '); }   /* 학교 열쇠 → 이름(보조창 표시용) */
  slTbEm(r) { const pk = this.rowKey(r), L = this.libTextbooks(r.name, this.calLx('lib'), r.id), nm = (x) => x.name, C0 = (x) => this.subC()[x.subject] || this.optClr('기본');
    return { id: 'sltb', pk, t: (r.name || '학교') + ' 사용 교재', unit: '권', kinds: ['card', 'list'], rows: () => L, key: (x) => this.rowKey(x), none: '이 학교가 쓰는 교재가 없습니다 — 라이브러리 교재에서 사용 학교를 고르면 여기에 나옵니다', perm: { add: false, edit: false },
      card: (x) => ({ img: x.img || '', bg: C0(x)[0], ink: C0(x)[1] }),
      line: (x) => ({ t: nm(x), s: [x.subject, x.grade, x.pub].filter(Boolean).join(' · '), b: x.subject || '', bBg: C0(x)[0], bInk: C0(x)[1], dot: C0(x)[1], ic: { d: this.markD ? this.markD('교재') : '', bg: C0(x)[0], ink: C0(x)[1] } }),   /* 교재 줄 = 교재 메뉴 아이콘 + 과목 색(이름 첫 글자 네모 아님, 261221) */
      detail: (x) => [['교재', nm(x)], ['과목', x.subject], ['학년', x.grade], ['출판사', x.pub], ['단원', x.units ? this.unitText(x.units, x.unit) : ''], ['교재 유형', x.kind], ['쓰는 학교', this.libSchNames(x.sch)], ['보는 곳', '교재 정보는 라이브러리 › 교재에서 고칩니다']] }; }
  // 보조창 '학사일정' = 그 학교 학사일정(날짜 순) — 수정 · 숨김 · 학부모 공개는 일정 메뉴(학사일정 줄)에서
  slEm(r) { const pk = this.rowKey(r), L = (r.events || []).slice().sort((a, b) => String(a.on).localeCompare(String(b.on)));
    const K = this.optColMap('학사일정 구분'), G = this.optGrey();   /* 색 · 순서 = 옵션 목록 '학사일정 구분' 한 길(D1) */
    return { id: 'slev', pk, menu: { at: '#/학교/학사일정', f: ['학교', '이다', r.name] }, t: (r.name || '학교') + ' 학사일정', unit: '개', kinds: ['cal'], rows: () => L, key: (x) => x.id, date: (x) => String(x.on || ''), end: (x) => String(x.end || ''), dot: (x) => (K[x.kind] || G)[1], leg: this.optNames('학사일정 구분').filter((t) => K[t]).map((t) => ({ t, c: K[t][1] })), note: '여러 날 일정은 막대로 이어집니다. 목록은 날짜 순.',   /* 학사일정 = 달력 먼저(1년 수십~수백 개, 대표 261210 "캘린더로 두는건") */ none: r.code ? (r.inUse ? '가져온 학사일정이 없습니다 — 표의 [가져오기]' : '사용 중지된 학교 — 가져오지 않습니다') : '학교 코드가 없어 가져올 수 없습니다',
      line: (x) => { const C = K[x.kind] || G; return { t: x.name, s: [this.slDay(x.on, x.end), x.grade].filter(Boolean).join(' · '), b: x.kind, bBg: C[0], bInk: C[1], dot: C[1] }; },
      detail: (x) => [['이름', x.name], ['세부 구분', x.kind], ['날짜', this.slDay(x.on, x.end)], ['학년', x.grade || '모든 학년'], ['출처', x.src || '-']], perm: { add: false, edit: false } }; }
  // ●학교
