  // ○학교 — 표준 표 페이지(261210 공통틀표 · 메뉴명세 학교.md, 대표 "다음 메뉴로"): 공용 표 + 학교 명세. 데이터 = 학교 저장(localStorage 'hada-v3-schools', 처음엔 예시 6개)
  //   서버 판 41(화면 계약 5-24): 학교목록 + 교육청 코드 · 학교 코드 · 주소 · 가져오기 상태 · 마지막 동기화, 학사일정 school_events, op importSchoolCalendar(원장 · 실장 · 관리자)
  //   학교 표는 모든 관이 함께 씀 — 원장 보기: 만들기(학교 검색 · 등록) · 고치기 · 사용 중지 = 관리자만(서버 why 그대로). 원장은 학사일정 가져오기만
  //   나이스 키(설정 › 연동 'hada-v3-integ' neis)가 없으면 가져오기 거절 + 설정 › 연동으로 가는 단추(서버 go 꼴)
  SPEC() { return this._spec || (this._spec = {
    noun: '학교', unit: '곳', tn: '학교', noBulk: true,
    aside: { label: '학교 상세 서랍', tabs: ['정보', '학사일정'], em: (r, c, tab) => (tab === '학사일정' ? this.slEm(r) : null), head: (r) => ({ info: [r.level, r.useT, r.syncT] }), blocks: (r, c) => this.slBlocks(r, c) },
    view: 0,
    tabs: [
      { label: '초등학교', status: '초등학교', color: '#8A4A0B', empty: { how: '초등학교가 없습니다 — 학교 등록은 관리자가 합니다', go: [] } },
      { label: '중학교', status: '중학교', color: '#2F4FA8', empty: { how: '중학교가 없습니다 — 학교 등록은 관리자가 합니다', go: [] } },
      { label: '고등학교', status: '고등학교', color: '#1E6B3A', empty: { how: '고등학교가 없습니다 — 학교 등록은 관리자가 합니다', go: [] } }],
    perm: {
      make: { v: '불가', why: '학교 등록 · 학교 검색 연결은 관리자가 합니다(모든 관이 함께 쓰는 표)' },
      edit: { v: '불가', why: "'학교'는 모든 관이 함께 쓰는 표 — 관리자만 수정됨" },
      trash: { v: '불가', why: '사용 중지는 관리자만' }, trashKind: 'disable' },
    manual: { label: '학교 매뉴얼', at: [8, 1] },
    addTip: '학교 등록은 관리자가 합니다', mvText: '학교 등록은 관리자가 합니다', cardNote: '구분 색 표지',
    rows: () => this.slRows(),
    cover: (r) => this.slC()[r.level],
    hooks: {
      addRow: () => this.notice('학교 등록 · 학교 검색 연결은 관리자가 합니다'), newRow: () => ({}),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: () => null, edCommit: () => this.setState({ ed: null }),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.notice('학교 등록은 관리자가 합니다'), bkVals: () => {}, nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.level, d.useT, d.syncT], boxes: [['info', '기본 정보'], ['ev', '학사일정']],
      detail: (d, on) => [].concat(on.info ? [{ title: '기본 정보', rows: this.slInfo(d).map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }, { title: '동기화', rows: this.slSyncInfo(d).map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [])
        .concat(on.ev ? [{ title: '학사일정', rows: (d.events.length ? d.events : [{ name: '-', on: '' }]).map((e) => ({ k: e.name, v: [this.slDay(e.on, e.end), e.kind].filter(Boolean).join(' · ') || '-' })) }] : []) },
    rowMenu: () => [],
    rowAct: () => {},
    cols: [
      { name: '학교 구분', type: 'sel', get: (r) => r.level, chip: (r) => this.slC()[r.level] },
      { name: '주소', type: 'text', get: (r) => r.addr },
      { name: '학교 코드', type: 'text', get: (r) => r.codeT },
      { name: '동기화', type: 'text', key: 'sync', get: (r) => r.syncCT, act: (r) => this.slSyncGo(r) },   // 연동 '키' 칸과 같은 방식: 안 했으면 '＋ 가져오기', 하면 그 동기화 정보(시각 · 오류) — 누르면 가져오기(대표 261210)
      { name: '학사일정', type: 'text', get: (r) => r.evT, act: (r) => this.slEvTab(r) },
      { name: '사용', type: 'sel', get: (r) => r.useT, chip: (r) => (r.inUse ? ['#DDF1E3', '#1E6B3A'] : ['#EFEEEB', '#6B6962']) }],
    xcols: [],
    list: { pre: '', badge: (r) => (r.inUse ? null : ['사용 중지', '#EFEEEB']) }
  }); }
  slC() { return { '초등학교': ['#FDEBD9', '#8A4A0B'], '중학교': ['#E1EAFB', '#2349A3'], '고등학교': ['#DDF1E3', '#1E6B3A'] }; }
  slSc() { return { '완료': ['#DDF1E3', '#1E6B3A'], '오류': ['#FBE3E1', '#B4231F'], '작업중': ['#E1EAFB', '#2349A3'], '안 함': ['#EFEEEB', '#6B6962'], '코드 없음': ['#EFEEEB', '#6B6962'] }; }
  // 저장 = [{ id, name, level, addr, office, code, inUse, sync:{ st, at, from, to, err }, events:[{ id, name, kind, on, end, grade, src }] }] — 예시 학교 · 학사일정(실제 학교 아님)
  slSeed() { const e = (id, name, kind, on, end, grade) => ({ id, name, kind, on, end: end || '', grade: grade || '', src: '나이스' });
    return [
      { id: 's1', name: '하다초등학교', level: '초등학교', addr: '예시시 하다로 12', office: 'X10', code: '7000101', inUse: true, sync: null, events: [] },
      { id: 's2', name: '하다중학교', level: '중학교', addr: '예시시 하다로 40', office: 'X10', code: '7000201', inUse: true,
        sync: { st: '완료', at: '2026-12-01T09:10', from: '2026-03-01', to: '2027-02-28', err: '' },
        events: [e('e1', '2학기 기말고사', '시험', '2026-12-14', '2026-12-16', '1~3학년'), e('e2', '겨울방학', '방학', '2026-12-31', '2027-02-28'), e('e3', '학교 축제', '학교 행사', '2026-12-23')] },
      { id: 's3', name: '새봄중학교', level: '중학교', addr: '예시시 새봄길 7', office: 'X10', code: '7000202', inUse: true,
        sync: { st: '오류', at: '2026-12-08T18:30', from: '2026-03-01', to: '2027-02-28', err: '나이스에 닿지 못함 — 잠시 뒤 다시' },
        events: [e('e4', '2학기 기말고사', '시험', '2026-12-10', '2026-12-12', '1~3학년')] },
      { id: 's4', name: '하다고등학교', level: '고등학교', addr: '예시시 하다로 88', office: 'X10', code: '7000301', inUse: true,
        sync: { st: '완료', at: '2026-12-02T10:00', from: '2026-03-01', to: '2027-02-28', err: '' },
        events: [e('e5', '2학기 기말고사', '시험', '2026-12-15', '2026-12-18', '1~2학년'), e('e6', '12월 모의고사', '시험', '2026-12-03', '', '1~2학년'), e('e7', '겨울방학', '방학', '2027-01-02', '2027-02-28')] },
      { id: 's5', name: '새봄고등학교', level: '고등학교', addr: '', office: '', code: '', inUse: true, sync: null, events: [] },
      { id: 's6', name: '푸른숲중학교', level: '중학교', addr: '예시시 숲길 3', office: 'X10', code: '7000203', inUse: false, sync: null, events: [] }]; }
  slL() { try { const v = localStorage.getItem('hada-v3-schools'); if (v == null) { const L = this.slSeed(); this.slSave(L); return L; } const L = JSON.parse(v); return Array.isArray(L) ? L : []; } catch (e) { return this.slSeed(); } }
  slSave(L) { try { localStorage.setItem('hada-v3-schools', JSON.stringify(L)); } catch (e) {} }
  slWhen(at) { const s = String(at || ''); return s.length >= 16 ? s.slice(0, 10).replace(/-/g, '.') + ' ' + s.slice(11, 16) : s.slice(0, 10).replace(/-/g, '.'); }
  slDay(on, end) { const f = (d) => String(d || '').slice(5).replace('-', '.'); return on ? f(on) + (end && end !== on ? '~' + f(end) : '') : ''; }
  slRow(x) { const S = x.sync || null, hasCode = !!x.code, st = !hasCode ? '코드 없음' : S ? S.st : '안 함', ev = x.events || [];
    return { k0: x.id, id: x.id, name: x.name || '', level: x.level || '중학교', status: x.level || '중학교', addr: x.addr || '', office: x.office || '', code: x.code || '', codeT: hasCode ? x.office + ' · ' + x.code : '없음',
      inUse: x.inUse !== false, useT: x.inUse !== false ? '사용' : '사용 중지', sync: S, syncSt: st, syncT: S ? this.slWhen(S.at) : '-', syncCT: !(x.inUse !== false) ? (S ? this.slWhen(S.at) : '사용 중지') : !x.code ? '학교 코드 없음' : !S ? '＋ 가져오기' : S.st === '오류' ? '오류 · ' + this.slWhen(S.at) : this.slWhen(S.at), lastT: !S ? '안 함' : S.st === '오류' ? '오류 · ' + this.slWhen(S.at) : this.slWhen(S.at), err: S && S.st === '오류' ? S.err : '', events: ev, evT: ev.length ? ev.length + '개' : '없음' }; }
  slRows() { this.slUndoIn(); return this.slL().slice().sort((a, b) => (a.inUse === false) - (b.inUse === false) || String(a.name).localeCompare(String(b.name))).map((x) => this.slRow(x)); }
  slUndoIn() { const X = this.state.lx; if (!X || !X.__sl) return; const L = X.__sl, lx = Object.assign({}, X); delete lx.__sl; this.state.lx = lx; this.slSave(L); }
  slPut(L, t) { const L0 = this.slL(), before = Object.assign(JSON.parse(JSON.stringify(this.state.lx || {})), { __sl: L0 }); this.slSave(L); this.setState({ slRev: (this.state.slRev || 0) + 1, pop: null, mm: null }); this.notice(t, before); }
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
  // 거절 + 다른 메뉴로 가는 단추(서버 go 꼴) — 시안 전용 작은 창
  slGoDlg(text, label, menu) { if (typeof document === 'undefined') return; const old = document.getElementById('sldlg'); if (old) old.remove();
    const d = document.createElement('div'); d.id = 'sldlg'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', '학사일정 가져오기');
    d.style.cssText = 'position:fixed;inset:0;z-index:300;background:rgba(31,30,27,0.32);display:flex;align-items:center;justify-content:center;font-family:inherit';
    const btn = (t, pri) => '<button type="button" data-b="' + t + '" style="height:32px;padding:0 14px;border-radius:8px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;border:' + (pri ? '0' : '1px solid #E3E1DC') + ';background:' + (pri ? '#2F4FA8' : '#FFFFFF') + ';color:' + (pri ? '#FFFFFF' : '#2E2D29') + '">' + t + '</button>';
    d.innerHTML = '<div style="width:380px;max-width:calc(100vw - 32px);background:#FFFFFF;border-radius:12px;box-shadow:0 8px 28px rgba(31,30,27,0.16);padding:20px;box-sizing:border-box">'
      + '<div style="font-size:15px;font-weight:700;color:#1F1E1B;margin-bottom:6px">학사일정을 가져올 수 없습니다</div><div style="font-size:13px;color:#6B6962;line-height:1.5;margin-bottom:14px">' + text + '</div>'
      + '<div style="display:flex;justify-content:flex-end;gap:8px">' + btn('닫기') + btn(label, true) + '</div></div>';
    document.body.appendChild(d); const close = () => { d.remove(); document.removeEventListener('keydown', key, true); }, key = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); e.stopPropagation(); const f = d.contains(document.activeElement) && document.activeElement.getAttribute('data-b'); close(); if (f !== '닫기') { const g = this.goMenu({ menu }); if (g) this.menuGo(g); } } };
    document.addEventListener('keydown', key, true);
    d.addEventListener('click', (e) => { if (e.target === d) { close(); return; } const b = e.target.closest && e.target.closest('[data-b]'); if (!b) return; close(); if (b.getAttribute('data-b') !== '닫기') { const g = this.goMenu({ menu }); if (g) this.menuGo(g); } });
    setTimeout(() => { const b = d.querySelector('[data-b="' + label + '"]'); if (b) b.focus(); }, 0); }
  slInfo(d) { return [['학교 구분', d.level], ['주소', d.addr || '-'], ['학교 코드', d.codeT], ['사용', d.useT]]; }
  slSyncInfo(d) { return [['동기화', d.syncCT], ['학사일정', d.evT]]; }
  slEvTab(r) { const i = this.rows().findIndex((x) => this.sk(x) === this.sk(r)); this.setState(Object.assign({ aside: true, none: false, dtab: 1 }, i >= 0 ? { row: i } : {})); }   // 학사일정(개수) 누름 = 보조창 학사일정 탭(대표 261210)
  slSyncGo(r) { if (r.inUse && r.code) this.slImport(r); else this.notice(r.inUse ? '학교 코드가 없어 가져올 수 없습니다' : '사용 중지된 학교는 가져오지 않습니다'); }
  slBlocks(r, c) { return { secs: this.asSecs([{ title: '기본 정보', rows: this.slInfo(r).map(([k, v]) => ({ id: '', k, v: v || '-' })) }, { title: '동기화', rows: this.slSyncInfo(r).map(([k, v]) => (k === '동기화' ? { id: 'sync', k, v, go: () => this.slSyncGo(r) } : k === '학사일정' ? { id: 'ev', k, v: v || '-', go: () => this.slEvTab(r) } : { id: '', k, v: v || '-' })) }], c, 0) }; }   // 동기화 줄 = 표 동기화 칸과 같은 글 · 눌러서 가져오기(연동 키 줄과 같은 방식)
  // 보조창 '학사일정' = 그 학교 학사일정(날짜 순) — 고치기 · 숨김 · 학부모 공개는 일정 메뉴(학사일정 줄)에서
  slEm(r) { const pk = this.rowKey(r), L = (r.events || []).slice().sort((a, b) => String(a.on).localeCompare(String(b.on)));
    const K = { '시험': ['#FBE3E1', '#B4231F'], '방학': ['#DDF1E3', '#1E6B3A'], '학교 행사': ['#E1EAFB', '#2349A3'], '학교 휴업': ['#EFEEEB', '#6B6962'] };
    return { id: 'slev', pk, t: (r.name || '학교') + ' 학사일정', unit: '개', kinds: ['cal', 'list'], rows: () => L, key: (x) => x.id, date: (x) => String(x.on || ''), end: (x) => String(x.end || ''), dot: (x) => (K[x.kind] || K['학교 휴업'])[1], leg: Object.keys(K).map((t) => ({ t, c: K[t][1] })), note: '여러 날 일정은 막대로 이어집니다. 목록은 날짜 순.',   /* 학사일정 = 달력 먼저(1년 수십~수백 개, 대표 261210 "캘린더로 두는건") */ none: r.code ? (r.inUse ? '가져온 학사일정이 없습니다 — 표의 [가져오기]' : '사용 중지된 학교 — 가져오지 않습니다') : '학교 코드가 없어 가져올 수 없습니다',
      line: (x) => { const C = K[x.kind] || K['학교 휴업']; return { t: x.name, s: [this.slDay(x.on, x.end), x.grade].filter(Boolean).join(' · '), b: x.kind, bBg: C[0], bInk: C[1], dot: C[1] }; },
      detail: (x) => [['이름', x.name], ['세부 구분', x.kind], ['날짜', this.slDay(x.on, x.end)], ['학년', x.grade || '모든 학년'], ['출처', x.src || '-']], perm: { add: false, edit: false } }; }
  // ●학교
