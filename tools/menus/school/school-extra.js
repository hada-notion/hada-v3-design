  // ○학교 — 표준 표 페이지(261210 공통틀표 · 메뉴명세 학교.md, 대표 "다음 메뉴로"): 공용 표 + 학교 명세. 데이터 = 학교 저장(localStorage 'hada-v3-schools', 처음엔 예시 6개)
  //   서버 판 41(화면 계약 5-24): 학교목록 + 교육청 코드 · 학교 코드 · 주소 · 가져오기 상태 · 마지막 동기화, 학사일정 school_events, op importSchoolCalendar(원장 · 실장 · 관리자)
  //   학교 표는 모든 관이 함께 씀 — 원장 보기: 추가(학교 검색 · 등록) · 수정 · 사용 중지 = 관리자만(서버 why 그대로). 원장은 학사일정 가져오기만
  //   나이스 키(설정 › 연동 'hada-v3-integ' neis)가 없으면 가져오기 거절 + 설정 › 연동으로 가는 단추(서버 go 꼴)
  SPEC() { if (!this._spec && typeof window !== 'undefined' && window.HADA_FEATHER && !window.HADA_FEATHER.school) { window.HADA_FEATHER.school = ['M14 22v-4a2 2 0 1 0-4 0v4M18 10l4 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8l4-2M18 5v17M4 6l8-4 8 4M6 5v17M12 7a2 2 0 1 0 0 4a2 2 0 1 0 0-4', '학교 건물 school']; this._icos = null; }   // 메뉴 아이콘과 같은 학교 건물을 아이콘 목록에 더함(대표 261211: 아이콘 둘 다 학교 모양)
  const P = this.PS();   /* 값(이름 · 단위 · 탭 · 칸 이름)은 명세 slstd(tools/menus/school/index.cjs) — 아래는 명세에 없는 것만 */
  return this._spec || (this._spec = {
    noun: P.noun, unit: P.unit, tn: P.tn, add: { ways: '한 개' }, baseTab: '학교 목록', baseOnly: '전체',
    aside: { label: '학교 상세 서랍', tabs: ['정보', '학생', '학사일정', '교과서'], em: (r, c, tab) => this.slAsEm(r, c, tab), head: (r) => ({ info: [r.level, r.useT, r.syncT], badge: r.inUse ? { t: '사용', ink: this.optClr('초록')[1], bg: this.optClr('초록')[0], tip: '' } : { t: '사용 중지', ink: this.dotPal()['회색-진함'], bg: this.optClr('기본')[0], tip: '' } }), infoAside: true, blocks: (r, c) => ({ info: Object.assign(this.slInfoSpec(r), { narrow: true }) }),
      page: { blocks: (r) => ({ info: this.slInfoSpec(r) }), tabs: ['정보', '학생', '학사일정', '교과서'], em: (r, c, tab) => this.slAsEm(r, c, tab) } },   /* P-학교 = 정보 · 학생 n · 학사일정 · 교과서(탭설계-13, 5 기획 261215: 개요→정보 · 시험→학사일정 탭 안 시험 줄 · 사용 교재→교과서 · 기록 뺌) */   /* 개별 페이지(대표 261213): 기본 탭 정보 · 개요 · 연결 탭 · 기록 */
    view: 0,
    tabs: P.tabs.map((t) => ({ label: t, status: t, color: this.markLvClr(t)[1], empty: { how: t + '가 없습니다 — ＋ 새로 만들기로 학교를 더합니다', go: [] } })),
    stChips: { vals: P.tabs.slice(), now: P.tabs.slice(), view: '학교', label: '학교 구분' },   /* 초 · 중 · 고는 탭이 아니라 칩(대표 261218 — 하는 일 · 칸이 같고 학교 수가 적어 한 표에, 처음엔 모두 켬) */
    perm: {
      make: { v: '가능', why: '' }, edit: { v: '가능', why: '' },   /* 1차 배포는 권한 설정 없이(대표 261218 "학교 관리자만 제한 풀기") — 서버 권한은 서버 기준 그대로 */
      trash: { v: '불가', why: "사용 중지는 '사용' 칸에서 바꿉니다" }, trashKind: 'disable' },
    chartTab: '현황', chartNote: '학교 현황', chart: { x: '학교 구분' }, dash: this.slDash(), overview: this.slOverview(),   /* 차트 탭 = 학교 현황(대표 261211 "하나의 보기보다 대시보드") — 원천 school = 학교 + 학교별 학생 수 */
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
    '사용': { get: (r) => r.useT, set: (r, v) => this.slSet(r, { inUse: v !== '사용 중지' }, v === '사용 중지' ? '사용 중지했습니다' : '다시 사용합니다'), cfix: '사용 여부', chip: (r) => (r.inUse ? this.optClr('초록') : this.optClr('기본')) } })[n]; }
  slWhen(at) { const s = String(at || ''); return s.length >= 16 ? s.slice(0, 10).replace(/-/g, '.') + ' ' + s.slice(11, 16) : s.slice(0, 10).replace(/-/g, '.'); }
  slRow(x) { const S = x.sync || null, hasCode = !!x.code, st = !hasCode ? '코드 없음' : S ? S.st : '안 함', ev = x.events || [];
    return { k0: x.id, id: x.id, name: x.name || '', level: x.level || '중학교', status: x.level || '중학교', addr: x.addr || '', url: x.url || '', office: x.office || '', code: x.code || '', codeT: hasCode ? x.office + ' · ' + x.code : '없음',
      icon: x.icon || '', img: x.img || '', inUse: x.inUse !== false, useT: x.inUse !== false ? '사용' : '사용 중지', sync: S, syncSt: st, syncT: S ? this.slWhen(S.at) : '-', syncCT: !(x.inUse !== false) ? (S ? this.slWhen(S.at) : '사용 중지') : !x.code ? '학교 코드 없음' : !S ? '＋ 가져오기' : S.st === '오류' ? '오류 · ' + this.slWhen(S.at) : this.slWhen(S.at), lastT: !S ? '안 함' : S.st === '오류' ? '오류 · ' + this.slWhen(S.at) : this.slWhen(S.at), err: S && S.st === '오류' ? S.err : '', events: ev, evT: ev.length ? ev.length + '개' : '없음' }; }
  // 학교 현황 명세 = 선언만(함수는 원천 school의 rows · fmt · tok에만). 질문: 학교별 학생은 몇 명? 학교급 비중? 학사일정을 못 가져온 학교는? — 기획 4-학교-기획서 1-1
  slDash() {
    const rows = () => this.slRows().map((r) => ({ '학교': r.name, '학교급': r.level, '학생 수': this.slExStu(r).length, '사용': r.inUse ? '사용' : '사용 중지', '동기화': !r.inUse ? '사용 중지' : !r.code ? '코드 없음' : !r.sync ? '안 함' : r.syncSt === '오류' ? '오류' : '가져옴' }));
    const src = { school: { t: '학교', unit: '곳', rows, cols: [{ n: '학교', k: 'text' }, { n: '학교급', k: 'opt' }, { n: '학생 수', k: 'num', u: '명' }, { n: '사용', k: 'opt' }, { n: '동기화', k: 'opt' }], line: 'row' } };
    const cnt = (where) => ({ src: 'school', where, agg: 'count' });
    return { months: 6, periods: [], grid: { cols: 4, gap: 16, kpi: '1fr 1fr 1fr 1fr', cardH: 300 }, unit: '명', tabL: '학교 현황', groups: ['구성', '점검'], src, fmt: {}, tok: {},
      kpi: [
        { t: '사용 중 학교', u: '곳', now: cnt({ 사용: '사용' }) },
        { t: '학교에 다니는 학생', u: '명', now: { src: 'school', where: { 사용: '사용' }, agg: 'sum', col: '학생 수' } },
        { t: '학사일정 가져옴', u: '곳', now: cnt({ 동기화: '가져옴' }) },
        { t: '가져오기 오류', u: '곳', ink: this.dotPal()['빨강-진함'], now: cnt({ 동기화: '오류' }) }],
      cards: [
        { id: 's1', grp: 1, span: 2, t: '학교별 학생 수', sub: '명', x: '학교', src: 'school', where: { 사용: '사용' }, kinds: ['hbar', 'bar'], kind: 'hbar', pts: { x: '학교', w: '학생 수' } },
        { id: 's2', grp: 1, span: 2, t: '학교급별 학생 수', sub: '명', x: '학교급', src: 'school', where: { 사용: '사용' }, kinds: ['pie', 'bar'], kind: 'pie', pts: { x: '학교급', w: '학생 수' } },
        { id: 'l1', type: 'list', grp: 2, span: 2, t: '학사일정 확인이 필요한 학교', src: 'school', where: { 동기화: '오류' }, sort: ['학교'], sub: '{n}곳', none: '모든 학교의 학사일정이 정상입니다',
          line: { t: '{학교}', s: '{학교급}', b: '오류', dot: this.dotPal()['빨강-진함'] }, cols: [{ h: '학교', col: '학교' }, { h: '학교급', col: '학교급', w: 72 + 'px' }] },
        { id: 'l2', type: 'list', grp: 2, span: 2, t: '아직 가져오지 않은 학교', src: 'school', where: { 동기화: '안 함' }, sort: ['학교'], sub: '{n}곳', none: '가져오지 않은 학교가 없습니다',
          line: { t: '{학교}', s: '{학교급}', b: '＋ 가져오기', dot: this.dotPal()['파랑'] }, cols: [{ h: '학교', col: '학교' }, { h: '학교급', col: '학교급', w: 72 + 'px' }] }] };
  }
  // ── 서버 모드(읽기 전용, 입구 ?srv=1 로그인): 줄을 서버 보기 '학교목록'(이름 · 학교구분 · 사용 · 교육청코드 · 학교코드 · 주소 · URL · 가져오기 상태 · 마지막 동기화 …)에서 읽음(tools/srv-rows.js). 학사일정은 별도 보기라 아직 비어 있음 · 만들기 · 고치기는 다음 판. 서버 모드가 꺼져 있으면 slL은 원래 그대로(저장 hada-v3-schools) ──
  srvSlice() { return '학교목록'; }
  srvWatch() { return /^schools/; }
  slSrvL() { return this.srvRows0().map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]), st = T('가져오기상태');
    return { id: 'srv:' + x.row, name: T('이름'), level: T('학교구분') || '중학교', addr: T('주소'), url: T('URL'), office: T('교육청코드'), code: T('학교코드'), inUse: T('사용') !== 'false', sync: st ? { st, at: T('마지막동기화'), from: T('가져온시작'), to: T('가져온끝'), err: T('오류') } : null, events: [] }; }); }
  static { this.srvWrap({ slL() { return this.slSrvL(); }, renderVals(o) { return this.srvEmpty(o.call(this)); } }); }
  slRows() { this.slUndoIn(); const D = this.state.slD || {}; return this.slL().map((x) => (D[x.id] ? Object.assign({}, x, D[x.id]) : x)).sort((a, b) => (a.inUse === false) - (b.inUse === false) || String(a.name).localeCompare(String(b.name))).map((x) => this.slRow(x)); }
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
  /* 학교 개요(대표 261213 · 개요-탭-설계 3장): 상태 = 사용 · 사용 중지(학교 줄 '사용' 칸 그대로). 원천 = 학교 학생(slExStu) · 학교 학사일정 · 학교 시험 회차 · 사용 교재 — 이 학교 것만 */
  slOverview() { const T = this.today(), dd = (s) => { const a = String(s || '').replace(/[./]/g, '-').split('-').map(Number); return a.length === 3 && a[0] ? Math.round((new Date(a[0], a[1] - 1, a[2]) - new Date(T + 'T00:00:00')) / 864e5) : null; };
    const go = (at, nm) => ({ at, f: [['학교', '이다', nm]] }), U = { oStu: '명', oEv: '개', oExm: '회', oTb: '권' };
    const evs = (r) => (r.events || []).filter((e) => String(e.on || '') >= T || String(e.end || '') >= T).sort((a, b) => String(a.on).localeCompare(String(b.on)));
    const nextEx = (r) => (r.events || []).filter((e) => e.kind === '시험' && String(e.on || '') >= T).sort((a, b) => String(a.on).localeCompare(String(b.on)))[0] || null;
    const src = (r) => ({
      oStu: { t: '다니는 학생', unit: '명', cols: [{ n: '학생', k: 'text', get: (x) => x.name }, { n: '학년', k: 'opt', get: (x) => x.grade }], rows: () => this.slExStu(r), line: { t: '{학생}', s: '{학년}' }, go: go('#/학생/재원생', r.name) },
      oEv: { t: '다가오는 학사일정', unit: '개', cols: [{ n: '이름', k: 'text', get: (x) => x.name }, { n: '구분', k: 'opt', get: (x) => x.kind }, { n: '날짜', k: 'text', get: (x) => this.slDay(x.on, x.end) }], rows: () => evs(r), line: { t: '{이름}', s: '{날짜}', b: '{구분}' }, go: go('#/학교/학사일정', r.name) },
      oExm: { t: '시험 회차', unit: '회', cols: [{ n: '회차', k: 'text', get: (x) => x.name }, { n: '시험일', k: 'text', get: (x) => x.day }, { n: '응시', k: 'num', get: (x) => x.n }, { n: '평균', k: 'text', get: (x) => x.avg }], rows: () => { const RS = this.slRounds(), L = []; this.slYears().forEach((y) => RS.forEach((rd, i) => { const e = this.slExEv(r, y, rd), q = this.slExList(r, y, i); L.push({ name: y + '학년도 ' + rd, day: e ? this.slDay(e.on, e.end) : '일정 없음', n: q.rows.length, avg: q.avg != null ? q.avg : '–' }); })); return L; }, line: { t: '{회차}', s: '{시험일} · 응시 {응시}명', b: '평균 {평균}' }, go: go('#/학교/시험성적', r.name) },
      oTb: { t: '사용 교재', unit: '권', cols: [{ n: '교재', k: 'text', get: (x) => x.name }, { n: '과목', k: 'opt', get: (x) => x.subject }], rows: () => this.libTextbooks(r.name, this.calLx('lib'), r.id), line: { t: '{교재}', s: '{과목}' } } });
    const cnt = (s, w) => ({ src: s, where: w, agg: 'count' }), L = (id, t, s, sp, none) => ({ type: 'list', span: sp || 1, h: 'auto', t, sub: '{n}' + U[s], max: 8, none, src: s, go: null, id });
    const head = (r, extra) => Object.assign({ date: r.level + (r.addr ? ' · ' + r.addr : ''), next: '학생 ' + this.slExStu(r).length + '명 · 학사일정 ' + (r.events || []).length + '개 · 동기화 ' + r.syncCT, acts: [{ t: '학생', go: go('#/학생/재원생', r.name) }, { t: '학사일정', go: go('#/학교/학사일정', r.name) }] }, extra || {});
    return { state: (r) => (r.inUse ? '사용' : '사용 중지'), src,
      color: { '사용': this.optClr('초록'), '사용 중지': [this.optClr('기본')[0], this.dotPal()['회색-진함']] },
      byState: {
        '사용': { head: (r) => head(r, { warn: r.syncSt === '오류' ? '학사일정 가져오기 오류' : !r.code ? '학교 코드 없음 — 학사일정을 가져올 수 없습니다' : '' }),
          kpi: (r) => [{ t: '다니는 학생', u: '명', ink: this.optClr('초록')[1], now: cnt('oStu') }, { t: '다가오는 학사일정', u: '개', now: cnt('oEv') }, { t: '다음 시험까지', u: '일', now: () => { const e = nextEx(r), d = e ? dd(e.on) : null; return d == null ? '–' : Math.max(0, d); }, sub: (() => { const e = nextEx(r); return e ? e.name : '시험 일정 없음'; })() }, { t: '사용 교재', u: '권', now: cnt('oTb') }],
          cards: [L('o-ev', '다가오는 학사일정', 'oEv', 2, '다가오는 학사일정이 없습니다'), L('o-stu', '다니는 학생', 'oStu', 2, '다니는 학생이 없습니다'), L('o-exm', '시험 회차', 'oExm', 4, '시험 회차가 없습니다')] },
        '사용 중지': { head: (r) => head(r, { next: '사용 중지 학교 · 학생 ' + this.slExStu(r).length + '명' }),
          kpi: (r) => [{ t: '다니는 학생', u: '명', now: cnt('oStu') }, { t: '학사일정', u: '개', now: () => (r.events || []).length }, { t: '사용 교재', u: '권', now: cnt('oTb') }],
          cards: [L('o-stu', '다니는 학생', 'oStu', 2, '다니는 학생이 없습니다'), L('o-ev', '다가오는 학사일정', 'oEv', 2, '다가오는 학사일정이 없습니다')] } } }; }
  slOvEm(r) { return { t: '개요', id: 'sl-ov', kinds: ['list'], kind: 'list', rows: () => [{ k: 's', t: '상태', s: r.useT || '' }, { k: 'n', t: '다니는 학생', s: this.slExStu(r).length + '명' }, { k: 'e', t: '학사일정', s: (r.events || []).length + '개' }], key: (x) => x.k, line: (x) => ({ t: x.t, s: x.s }), none: '', perm: { add: false, edit: false }, menu: { at: '#/학교/학교', f: [['학교', '이다', r.name || '']], tab: '현황', pd: '개요' } }; }
  slRecEm(r) { return { t: '기록', id: 'sl-rec', kinds: ['list'], kind: 'list', rows: () => [], key: (x) => x.k, line: (x) => ({ t: x.t }), perm: { add: false, edit: false },
    rec: { rows: () => [], opt: { t: '기록', none: '이 학교에 남긴 기록이 없습니다', addT: '기록 남기기', add: () => this.recFlash('학교 기록 저장은 아직 서버 항목이 없어 열리지 않았습니다') } } }; }   /* 기록 탭 = 공용 기록 부품(rec-list, 대표 261213). 학교에는 아직 기록 원천이 없어 줄은 비어 있음 — 원천이 생기면 rows에 연결 */
  slAsEm(r, c, tab) { return tab === '개요' ? this.slOvEm(r) : tab === '학생' ? Object.assign(this.stuListEm({ id: 'schstu', pk: this.rowKey(r), school: r.name }), { menu: { at: '#/학생/재원생', f: ['학교', '이다', r.name] } }) : tab === '학사일정' ? this.slEm(r) : tab === '교과서' ? this.slTbEm(r) : null; }
  slEvTab(r) { const i = this.rows().findIndex((x) => this.sk(x) === this.sk(r)); this.setState(Object.assign({ aside: true, none: false, dtab: 2 }, i >= 0 ? { row: i } : {})); }   // 학사일정(개수) 누름 = 보조창 학사일정 탭(대표 261210)
  slSyncGo(r) { if (r.inUse && r.code) this.slImport(r); else this.notice(r.inUse ? '학교 코드가 없어 가져올 수 없습니다' : '사용 중지된 학교는 가져오지 않습니다'); }
  /* 학교 정보 탭 = 정보 줄 부품(대표 261220 '학교와 학생 개별페이지 정보탭까지'): 보기 ↔ [편집] · 고친 값은 화면 자료(slD)에만 얹었다가 [저장]에서 한 번에 학교 저장 + 알림(되돌리기). 색 = 학교 구분 색 */
  slInfoSpec(r) { const me = this, id = r.id, put = (o) => { const D = Object.assign({}, me.state.slD || {}); D[id] = Object.assign({}, D[id] || {}, o); me.setState({ slD: D }); return ''; };
    const useC = (t) => (t === '사용' ? me.optClr('초록') : [me.optClr('기본')[0], me.dotPal()['회색-진함']]), useT = r.inUse ? '사용' : '사용 중지';
    const done = () => { const D = (me.state.slD || {})[id]; me.setState({ slD: null }); if (!D) return; const x = me.slL().find((y) => y.id === id); if (!x) return; me.slSet(x, D, r.name + ' 정보를 저장했습니다'); me.setState({ lx: Object.assign({}, me.state.lx || {}) }); };
    return { title: '학교 정보', row: me.rowKey(r), menu: ['학교', '학교'], mode: { label: r.name + ' 정보', snap: () => null, restore: () => me.setState({ slD: null }), done }, secs: [
      { t: '기본', rows: [
        { id: 'level', label: '학교 구분', v: me.ivChip(r.level, me.markLvClr(r.level)), edit: { type: 'sel', value: r.level || '', options: me.PS().tabs.slice(), chip: (o) => me.markLvClr(o), save: (v) => put({ level: v }) } },
        { id: 'addr', label: '주소', v: me.ivText(r.addr), edit: { type: 'text', value: r.addr || '', ph: '주소', save: (v) => put({ addr: v }) } },
        { id: 'url', label: '학교 URL', v: me.ivText(r.url), tel: false, act: () => me.slUrlGo(r), edit: { type: 'text', value: r.url || '', ph: 'https://', save: (v) => put({ url: v }) } },
        { id: 'code', label: '학교 코드', kind: '고정', v: r.code ? me.ivText(r.codeT) : me.ivDim(r.codeT || '코드 없음'), why: { k: 'given', ic: 'lock', t: '학교 검색으로 연결되는 값 — 여기서 안 고쳐요' } },
        { id: 'use', label: '사용', v: me.ivChip(useT, useC(useT)), edit: { type: 'sel', value: useT, options: ['사용', '사용 중지'], chip: (o) => useC(o), save: (v) => put({ inUse: v === '사용' }) } }] },
      { t: '동기화', rows: [
        { id: 'sync', label: '동기화', kind: '고정', v: me.ivText(r.syncCT), act: () => me.slSyncGo(r), why: { k: 'given', ic: 'lock', t: '가져온 결과 — 보기 모드에서 눌러 다시 가져와요' } },
        { id: 'ev', label: '학사일정', kind: '고정', v: me.ivText(r.evT), why: { k: 'collect', ic: 'lock', t: '학사일정 탭에서 고쳐요' } }] }] }; }
  slBlocks(r, c) { return { secs: this.asSecs([{ title: '기본 정보', rows: this.slInfo(r).map(([k, v]) => ((k === '학교 URL' && r.url ? { id: 'url', k, v, go: () => this.slUrlGo(r) } : { id: '', k, v: v || '-' }))) }, { title: '동기화', rows: this.slSyncInfo(r).map(([k, v]) => (k === '동기화' ? { id: 'sync', k, v, go: () => this.slSyncGo(r) } : k === '학사일정' ? { id: 'ev', k, v: v || '-', go: () => this.slEvTab(r) } : { id: '', k, v: v || '-' })) }], c, 0) }; }   // 동기화 줄 = 표 동기화 칸과 같은 글 · 눌러서 가져오기(연동 키 줄과 같은 방식)

  // 보조창 '시험' = 학년도마다 4회차 목록(학사일정 탭과 같은 끼움 보기) — 줄을 누르면 보조창 안 상세(‹ 돌아가기가 맨 위) = 시험일 · 응시 학생 + 성적
  // 보조창 '사용 교재' = 라이브러리 교재 중 '사용 학교'에 이 학교가 든 것(유형 상관없이 — 교과서 · 부교재 · 연계 교재, 사용 중) — 처음 보기 = 카드(교재 표지), 목록으로도 봄. 수정은 라이브러리 교재에서(대표 261211)
  libSchNames(v) { const L = this.libSchL(); return (Array.isArray(v) ? v : String(v || '').split(/\s*,\s*/)).filter(Boolean).map((i) => (L.find((s) => s.id === i) || { name: i }).name).join(', '); }   /* 학교 열쇠 → 이름(보조창 표시용) */
  slTbEm(r) { const pk = this.rowKey(r), L = this.libTextbooks(r.name, this.calLx('lib'), r.id), nm = (x) => x.name, C0 = (x) => this.subC()[x.subject] || this.optClr('기본');
    return { id: 'sltb', pk, t: (r.name || '학교') + ' 사용 교재', unit: '권', kinds: ['card', 'list'], rows: () => L, key: (x) => this.rowKey(x), none: '이 학교가 쓰는 교재가 없습니다 — 라이브러리 교재에서 사용 학교를 고르면 여기에 나옵니다', perm: { add: false, edit: false },
      card: (x) => ({ img: x.img || '', bg: C0(x)[0], ink: C0(x)[1] }),
      line: (x) => ({ t: nm(x), s: [x.subject, x.grade, x.pub].filter(Boolean).join(' · '), b: x.subject || '', bBg: C0(x)[0], bInk: C0(x)[1], dot: C0(x)[1] }),
      detail: (x) => [['교재', nm(x)], ['과목', x.subject], ['학년', x.grade], ['출판사', x.pub], ['단원', x.units ? this.unitText(x.units, x.unit) : ''], ['교재 유형', x.kind], ['쓰는 학교', this.libSchNames(x.sch)], ['보는 곳', '교재 정보는 라이브러리 › 교재에서 고칩니다']] }; }
  // 보조창 '학사일정' = 그 학교 학사일정(날짜 순) — 수정 · 숨김 · 학부모 공개는 일정 메뉴(학사일정 줄)에서
  slEm(r) { const pk = this.rowKey(r), L = (r.events || []).slice().sort((a, b) => String(a.on).localeCompare(String(b.on)));
    const K = { '시험': this.optClr('빨강'), '방학': this.optClr('초록'), '학교 행사': this.optClr('파랑'), '학교 휴업': this.optClr('기본') };
    return { id: 'slev', pk, menu: { at: '#/학교/학사일정', f: ['학교', '이다', r.name] }, t: (r.name || '학교') + ' 학사일정', unit: '개', kinds: ['cal', 'list'], rows: () => L, key: (x) => x.id, date: (x) => String(x.on || ''), end: (x) => String(x.end || ''), dot: (x) => (K[x.kind] || K['학교 휴업'])[1], leg: Object.keys(K).map((t) => ({ t, c: K[t][1] })), note: '여러 날 일정은 막대로 이어집니다. 목록은 날짜 순.',   /* 학사일정 = 달력 먼저(1년 수십~수백 개, 대표 261210 "캘린더로 두는건") */ none: r.code ? (r.inUse ? '가져온 학사일정이 없습니다 — 표의 [가져오기]' : '사용 중지된 학교 — 가져오지 않습니다') : '학교 코드가 없어 가져올 수 없습니다',
      line: (x) => { const C = K[x.kind] || K['학교 휴업']; return { t: x.name, s: [this.slDay(x.on, x.end), x.grade].filter(Boolean).join(' · '), b: x.kind, bBg: C[0], bInk: C[1], dot: C[1] }; },
      detail: (x) => [['이름', x.name], ['세부 구분', x.kind], ['날짜', this.slDay(x.on, x.end)], ['학년', x.grade || '모든 학년'], ['출처', x.src || '-']], perm: { add: false, edit: false } }; }
  // ●학교
