  // ○발송 기록 — 표준 표 페이지(261209 공통틀표 · 메뉴명세 발송기록.md, 대표 "다음 메뉴로"): 공용 표 + 발송 기록 명세. 데이터 = 발송 기록 저장(localStorage 'hada-v3-sent', 처음엔 비어 있음)
  //   고정 기록(서버 sent_messages, D:186) — 추가 · 수정 · 삭제 없음. 줄은 보내기(수강료 안내 · 보고서 · 가정통신문)가 남기고, 재발송은 새 줄을 덧쌓음
  //   칸 이름 = 서버 보기 '발송기록'(V:54) 이름(구분 · 보낸때 · 접수) + 받는 사람 · 보낸 사람(서버 to_list · by_user — 보기에 더할 후보). 접수 값 = 발송 완료 · 실패(대표 261209 "추천대로")
  //   메뉴 배지 = 오늘 · 어제 보낸 줄 중 실패(SB 4-2.4 {tab:'실패', days:2}) → snNav
  SPEC() { return this._spec || (this._spec = {
    noun: '발송 기록', unit: '건', tn: '학생', noBulk: true,
    aside: { label: '발송 상세 서랍', tabs: ['정보', '같은 학생'], em: (r, c, tab) => (tab === '같은 학생' ? this.snEm(r) : null), head: (r) => ({ info: [r.kind, r.when, r.ok] }), blocks: (r, c) => this.snBlocks(r, c) },
    view: 0, menuLinks: [{ label: '청구서', menu: [9, 1] }], chartTab: '발송 현황', chartFirst: true, dash: this.snDash(),
    stChips: { vals: ['발송 완료', '실패', '재발송'], now: ['발송 완료', '실패', '재발송'], view: '발송 기록', label: '접수' },   /* 접수 상태 탭 → 칩(대표 261212 보고안내 계획 3-1, 재무 청구와 같은 방향) */
    tabs: [
      { label: '발송 완료', status: '발송 완료', color: '#1E6B3A', empty: { how: '수강료 안내 · 보고서 · 가정통신문을 발송하면 여기에 남습니다', go: [] } },
      { label: '실패', status: '실패', color: '#B4231F', empty: { how: '접수되지 않은 발송이 여기로 옵니다 — 줄 메뉴에서 다시 보냅니다', go: [{ tab: '발송 완료', label: '발송 기록 보기' }] } }],
    perm: {
      make: { v: '불가', why: '발송 기록은 발송이 남깁니다 — 여기서 생성하지 않습니다', go: { label: '청구에서 안내 발송 →', menu: ['재무', '청구'] } },
      edit: { v: '불가', why: '고정 기록 — 수정하지 않습니다(다시 발송하면 새 줄이 쌓입니다)' },
      trash: { v: '불가', why: '고정 기록 — 삭제하지 않습니다' }, trashKind: 'none' },
    manual: { label: '발송 매뉴얼', at: [8, 1] },
    addTip: '발송에서 남깁니다', mvText: '발송에서 남깁니다', cardNote: '접수 색 표지',
    rows: () => this.snRows(),
    cover: (r) => this.snC()[r.ok],
    hooks: {
      addRow: () => this.flash('발송 기록은 발송이 남깁니다'), newRow: () => ({}),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: () => null, edCommit: () => this.setState({ ed: null }),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.flash('발송 기록은 발송이 남깁니다'), nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.kind, d.when, d.ok], boxes: [['info', '기본 정보'], ['md', '본문']],
      detail: (d, on) => [].concat(on.info ? [{ title: '기본 정보', rows: this.snInfo(d).map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [])
        .concat(on.md ? [{ title: '본문', rows: [{ k: '본문', v: d.body || '-' }] }] : []) },
    rowMenu: (r) => (r.status === '실패' ? [{ label: '재발송', sub: '새 줄로 남음', d: 'M1 4v6h6M3.5 15a9 9 0 1 0 2.1-9.4L1 10', pick: () => this.snAgain(r) }] : []),
    rowAct: () => {},
    cols: [
      { name: '받는 사람', type: 'text', get: (r) => r.to },
      { name: '구분', type: 'sel', get: (r) => r.kind, chip: (r) => this.snKc(r.kind) },
      { name: '종류', type: 'sel', get: (r) => this.snGrp(r.kind), chip: (r) => this.snKc(r.kind) },   /* 서버 알림 구분 12종을 3묶음으로(수강료 안내 · 보고서 계열 · 월간 일정 안내) 거름 — 서버에 거르기 인자가 없어 구분 이름 글자 비교(서버 답 #79) */
      { name: '발송일시', type: 'date', kind: 'datetime', pair: 'single', src: 'fixed', note: '초안 42: sent_messages.sent_at · 초안 41(발송기록 달)은 화면 칸 없음', calNo: true, get: (r) => r.day },
      { name: '접수', type: 'sel', badge: true, get: (r) => r.ok, chip: (r) => this.snC()[r.ok] },
      { name: '발송자', type: 'text', get: (r) => r.by }],
    xcols: [],
    list: { pre: '', badge: (r) => (r.ok === '실패' ? ['실패', (this.optClr('빨강') || ['#FBE3E1'])[0]] : null) }
  }); }
  // 발송 현황 대시보드(대표 261211): 이번에 나간 것 · 실패는 · 종류별 · 실패 목록(재발송은 줄 메뉴). 선언만 — 줄은 표 줄(data) 그대로
  snDash() {
    const src = { sn: { t: '발송', unit: '건', tbl: true, rows: (data) => (data || []).filter((r) => r && !r.draft), cols: [{ n: '구분', k: 'opt', get: (r) => r.kind || '기타' }, { n: '접수', k: 'opt', get: (r) => r.ok }, { n: '받는 사람', k: 'text', get: (r) => r.to }, { n: '발송일시', k: 'text', get: (r) => r.day }, { n: '발송자', k: 'opt', get: (r) => r.by || '—' }] } };
    const cnt = (where) => Object.assign({ src: 'sn', agg: 'count' }, where ? { where } : {});
    return { periods: [], grid: { cols: 3, gap: 16, cardH: 280, max: 12 }, months: 6, groups: [], tabL: '발송 현황', unit: '건', src, fmt: {}, tok: {},
      kpi: [{ t: '전체 발송', u: '건', now: cnt() }, { t: '발송 완료', u: '건', ink: '#1E6B3A', now: cnt({ 접수: '발송 완료' }), drill: true }, { t: '실패', u: '건', ink: '#9B2C20', now: cnt({ 접수: '실패' }), sub: '다시 보낼 것', subZero: '실패 없음', drill: true },
        { t: '실패율', u: '%', now: { op: 'pct', a: cnt({ 접수: '실패' }), b: cnt() }, sub: '{n}건 중 {p}건 실패', subZero: '발송 기록 없음', vals: { n: cnt(), p: cnt({ 접수: '실패' }) } }],
      cards: [
        { id: 's1', grp: 0, span: 2, t: '종류별 발송', sub: '건', x: '구분', src: 'sn', kinds: ['hbar', 'pie'], kind: 'hbar' },
        { id: 's2', grp: 0, span: 2, t: '결과', sub: '건', x: '접수', src: 'sn', kinds: ['pie', 'bar'], kind: 'pie' },
        { id: 's3', type: 'list', grp: 0, span: 4, t: '실패한 발송', sub: '{n}건 · 줄 메뉴에서 다시 발송', none: '실패한 발송이 없습니다', src: 'sn', where: { 접수: '실패' }, line: { t: '{받는 사람}', s: '{구분} · {발송일시}', b: '실패', dot: '#B4231F' }, cols: [{ h: '받는 사람', col: '받는 사람' }, { h: '구분', col: '구분' }, { h: '발송일시', col: '발송일시' }] }] }; }
  snGrp(k) { k = String(k || ''); return /수강료|청구/.test(k) ? '수강료 안내' : /보고서|리포트/.test(k) ? '보고서 계열' : /일정 안내|가정통신문/.test(k) ? '월간 일정 안내' : '기타'; }
  snC() { return { '발송 완료': (this.optClr('초록') || ['#DDF1E3', '#1E6B3A']), '실패': (this.optClr('빨강') || ['#FBE3E1', '#B4231F']) }; }
  snKc(k) { return k === '수강료 안내' ? (this.optClr('보라') || ['#ECE3F8', '#5B3499']) : /보고서|리포트/.test(k || '') ? (this.optClr('파랑') || ['⟦값:옵션-파랑-바탕⟧', '⟦값:옵션-파랑-글자⟧']) : (this.optClr('기본') || ['#EFEEEB', '#2E2D29']); }
  // 저장 = [{ id, at:'YYYY-MM-DDTHH:MM', stu:[이름], to, kind, ok:true|false, by, body, mon, again }] — 보내기 흐름(작업 순서 4)이 여기에 덧쌓음
  snL() { try { const L = JSON.parse(localStorage.getItem('hada-v3-sent') || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
  snSave(L) { try { localStorage.setItem('hada-v3-sent', JSON.stringify(L)); } catch (e) {} }
  snWhen(at) { const s = String(at || ''); return s.length >= 16 ? s.slice(0, 10).replace(/-/g, '.') + ' ' + s.slice(11, 16) : s.slice(0, 10).replace(/-/g, '.'); }
  // 실패 줄 뒤에 같은 학생 · 구분 · 달 · 받는 사람으로 접수된 줄이 있으면 '다시 보냄'(실패 탭 · 배지에서 빠지고 전체에만, 접수 칸은 실패 그대로)
  snFixed(x, L) { const k = (y) => [(y.stu || []).join(','), y.kind, y.mon || '', y.to || ''].join('|'), kx = k(x); return x.ok === false && L.some((y) => y.ok !== false && String(y.at) > String(x.at) && k(y) === kx); }
  snRow(x, L) { const stuT = (x.stu || []).join(', '), ok = x.ok === false ? '실패' : '발송 완료', fixed = this.snFixed(x, L || []);
    return { k0: x.id, id: x.id, name: stuT || '학생 없음', stuT, stu: x.stu || [], at: x.at, day: String(x.at || '').slice(0, 10).replace(/-/g, '.'), when: this.snWhen(x.at),
      to: x.to || '', kind: x.kind || '', ok, status: fixed ? '재발송' : ok, fixed, by: x.by || '', body: x.body || '', mon: x.mon || '', again: !!x.again }; }
  // 발송 확인 단추(보조창 슬롯)가 남긴 줄(hada-v3-sendlog {at, kind, to, source, state, test})도 같은 이력으로 읽음 — 읽기만, 이 화면 저장(hada-v3-sent)에는 안 섞음
  snSl() { let S = []; try { S = JSON.parse(localStorage.getItem('hada-v3-sendlog') || '[]') || []; } catch (e) { S = []; } return S.map((x, i) => ({ id: 'sl-' + i, stu: [String(x.to || '').replace(/ 학부모$/, '')], to: x.to || '', kind: x.kind || '', at: String(x.at || '') + ' 12:00', by: x.by || '', mon: '', ok: x.state !== '실패', body: (x.test ? '(시험 모드) ' : '') + (x.kind || '') })); }
  // 강사·조교는 수강료 안내·월간 일정 안내(가정통신문) 발송 기록을 읽지 못함(서버 sent_messages 읽기 규칙, 서버 답 #79) → 그 줄을 목록에서 뺌
  snHid(kind) { let ro = '원장'; try { ro = window.hadaRole ? window.hadaRole.role() : ((localStorage.getItem('hada-v3-role') || '').trim() || '원장'); } catch (e) { ro = '원장'; } return (ro === '강사' || ro === '조교') && this.snGrp(kind) !== '보고서 계열' && this.snGrp(kind) !== '기타'; }
  snRows() { this.snUndoIn(); const L = this.snL(); return L.concat(this.snSl()).filter((x) => !this.snHid(x.kind)).sort((a, b) => String(b.at).localeCompare(String(a.at))).map((x) => this.snRow(x, L)); }
  // 메뉴 배지: 오늘 · 어제 보낸 줄 중 실패(다시 보낸 것 빼고, build-app navCnt가 nav.fn으로 부름)
  snNav() { const t = this.recNow ? this.recNow().slice(0, 10) : new Date().toISOString().slice(0, 10), d = new Date(t + 'T00:00:00'); d.setDate(d.getDate() - 1);
    const y = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), L = this.snL();
    return L.filter((x) => x.ok === false && String(x.at || '').slice(0, 10) >= y && !this.snFixed(x, L)).length; }
  snUndoIn() { const L = this.undoTake('__snd'); if (L) this.snSave(L); }   /* 공용 되돌리기 꾸러미(코어 06-js undoPut · undoTake) */
  // 재발송 = 새 줄 덧쌓기(고정 기록). 시안에서는 접수 성공으로 남김 — 실제 보내기는 보내기 흐름(담당자가 누름)
  snAgain(r) { const L0 = this.snL(), x = L0.find((y) => y.id === r.id); if (!x) return;
    const now = this.recNow ? this.recNow() : new Date().toISOString().slice(0, 16), L = L0.concat([Object.assign({}, x, { id: 's' + Date.now().toString(36), at: now, ok: true, by: '강하다', again: true })]);
    const before = (this.undoPut(JSON.parse(JSON.stringify(this.state.lx || {})), '__snd', L0) || {}).undo;
    this.snSave(L); this.setState({ pop: null, mm: null, sRev: (this.state.sRev || 0) + 1 });
    if (this.state.aside) { const R = this.rows(), i = R.findIndex((y) => y.id === L[L.length - 1].id); this.setState(i >= 0 ? { row: i, none: false } : { aside: false, none: true }); }   /* 보조창이 열려 있으면 새 줄을(지금 탭에 없으면 닫음) */ this.notice(((x.stu || []).join(', ') || '학생 없음') + ' ' + (x.kind || '발송') + this.josa(x.kind || '발송', '을', '를') + ' 다시 발송했습니다 · 발송 완료 탭에 새 줄', before); }
  snInfo(d) { return [['학생', d.stuT], ['받는 사람', d.to], ['구분', d.kind], ['발송일시', d.when], ['접수', d.ok + (d.fixed ? ' · 재발송' : '')], ['발송자', d.by]].concat(d.mon ? [['달', d.mon]] : []).concat(d.again ? [['재발송', '예']] : []); }
  // 보조창 = 기본 정보(읽기만) + 본문
  snBlocks(r, c) { return { secs: this.asSecs([{ title: '기본 정보', rows: this.snInfo(r).map(([k, v]) => ({ id: '', k, v: v || '-' })) },
    { title: '본문', rows: [{ id: '', k: '본문', v: r.body || '본문 없음' }] }], c, 0) }; }
  // 보조창 '같은 학생' = 그 학생에게 간 다른 발송
  snEm(r) { const pk = this.rowKey(r), s0 = (r.stu || [])[0], L = s0 ? this.snL().filter((x) => (x.stu || []).includes(s0) && x.id !== r.id).sort((a, b) => String(b.at).localeCompare(String(a.at))) : [];
    return { id: 'snstu', pk, t: (s0 || '학생 없음') + ' 발송', unit: '건', kinds: ['list'], rows: () => L, key: (x) => x.id, none: s0 ? '이 학생에게 간 다른 발송이 없습니다' : '학생이 없는 발송입니다',
      line: (x) => { const ok = x.ok === false ? '실패' : '발송 완료', C = this.snC()[ok]; return { t: x.kind || '발송', s: [this.snWhen(x.at), x.to].filter(Boolean).join(' · '), b: ok, bBg: C[0], bInk: C[1], dot: C[1] }; },
      detail: (x) => [['구분', x.kind || '-'], ['발송일시', this.snWhen(x.at)], ['받는 사람', x.to || '-'], ['접수', x.ok === false ? '실패' : '발송 완료'], ['본문', x.body || '-']], perm: { add: false, edit: false } }; }
  // ●발송 기록
