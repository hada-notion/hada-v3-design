  // ── 할 일 줄을 공용 저장 hada-v3-todo에 남김(일정 통합 출처, 대표 261211 · 공통틀표 총괄) — 캘린더가 마감일로 읽음. 줄이 변할 때만 씀 ──
  //   { v:1, L:[{ id(줄 열쇠), name(할 일), who(담당), due(YYYY.MM.DD · 없으면 ''), st(탭: 할 일 · 진행 중 · 완료), student(관련 학생), pri(우선순위), memo(내용) }] } · 새로 만드는 중인 줄은 뺌
  plMirror(D) {
    if (typeof localStorage === 'undefined') return; const P = this.PS(); if (P.id !== 'todo') return; const C = {}; P.cols.forEach((c) => { C[c.name] = c.key; });
    const L = (D || []).filter((r) => r && !r.draft && r.name).map((r) => ({ id: String(this.rowKey(r)), name: String(r.name), who: String(r[C['담당']] || ''), due: String(r[C['마감일']] || '').replace(/[-\/]/g, '.'), st: r.status || P.tabs[0], student: String(r[C['관련 학생']] || ''), pri: String(r[C['우선순위']] || ''), memo: String(r[C['내용']] || '') }));
    const j = JSON.stringify({ v: 1, L }); if (j === this._tdMirJ) return; this._tdMirJ = j;
    try { if (localStorage.getItem('hada-v3-todo') !== j) localStorage.setItem('hada-v3-todo', j); } catch (e) {} }
  // ── 할 일 = 단계 묶음 카드 + 탭 `내 것 · 전체`(대표 261211 확정 · 운영 기획서 1-3) ──
  //   단계(할 일 → 진행 중 → 완료)는 탭이 아니라 카드 묶음 열 — 카드를 끌어 옮기면 단계가 바뀜(공용 카드 묶음 끌기). 값 = 줄 상태(status) 그대로라 서버 연결 · 사이드 배지(tab '할 일')는 변함없음.
  plMe() { return this.meName(); }   /* 내 이름 = 공용 meName() */
  plAddInit(P) { const t = (this.SPEC().tabs || [])[this.state.stab || 0], c = P.cols.find((x) => x.name === '담당'); return t && t.label === '내 것' && c ? { [c.key]: this.plMe() } : {}; }   /* 공용 plAdd 훅 — '내 것' 탭에서 만든 새 줄은 담당 = 나(안 그러면 내 것 필터에서 바로 사라지고 보조창도 안 열림) */
  // 카드 끌어 단계 옮기기(대표 261211 R1): 공용 끌기는 편집 버퍼에 그 칸 열쇠가 있어야 허용 → 버퍼에 단계(status)를 넣고, 저장할 때 단계는 줄 상태 이동(lx.mv)으로 남김
  plEdSpec(r) { return { cols: this.PS().cols, extra: { status: r.status || '' } }; }   // 공용 plEdBuild 훅 — 고치는 칸 = 전체 열 + 상태
  plEdX(e, before) { const r0 = this.plData().find((x) => this.rowKey(x) === e.key); if (!r0 || !e.status || e.status === r0.status) return false;
    const P = this.PS(), LX = JSON.parse(JSON.stringify(this.state.lx || {})), o = { name: String(e.name).trim() }; P.cols.forEach((c) => { o[c.key] = e[c.key]; });
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: o }); LX.mv = Object.assign({}, LX.mv || {}, { [e.key]: e.status }); this.setState({ lx: LX, ed: null }); this.notice(o.name + ' 단계를 ' + e.status + '(으)로 옮겼습니다', before); return true; }
  plPost(q) {   /* 보류(할 일만, 판 67): 켜면 마감일 · 완료(달성)를 비움 — 줄은 보드 · 목록에 남고 달력에서는 빠짐(달력은 마감일 있는 줄만 읽음). 값은 저장하지 않고 읽을 때만 비움 */
    const P = this.PS(), K = (n) => (P.cols.find((c) => c.name === n) || {}).key; if (P.id !== 'todo' || !K('보류') || String(q[K('보류')] || '') !== '보류') return q;
    const o = Object.assign({}, q); o[K('마감일')] = ''; if (o.status === '완료') o.status = P.tabs[0]; return o; }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(), P = this.PS(), K = (n) => (P.cols.find((c) => c.name === n) || {}).key, who = K('담당');
    const stC = (v) => (v === '완료' ? (this.optClr('초록') || ['⟦값:초록-2⟧', '⟦값:초록-6⟧']) : v === '진행 중' ? this.optClr('노랑') : (this.optClr('파랑') || ['⟦값:파랑-1|글자⟧', '⟦값:파랑-7.2|글자⟧']));
    s.cols = [{ name: '단계', type: 'sel', key: 'status', get: (r) => r.status, opts: P.tabs.slice(), ph: '단계', chip: (r) => stC(r.status), optChip: (x) => stC(x) }].concat(s.cols);
    { const ORD = ['담당', '마감일', '우선순위', '관련 학생', '내용', '단계'], ix = (c) => { const i = ORD.indexOf(c.name); return i < 0 ? 99 : i; }; s.cols = s.cols.slice().sort((a, b) => ix(a) - ix(b)); }   /* 카드 속성 상한 4(대표 261211): 단계는 카드 묶음 열이라 맨 뒤 → 먼저 보일 것 = 담당 · 마감일 · 우선순위 · 관련 학생 */
    s.cols = s.cols.map((c) => (c.name === '우선순위' ? Object.assign({}, c, { opts: () => { const n = this.optNames('우선순위').filter((v) => v === '높음' || v === '낮음'); return n.length ? n : ['높음', '낮음']; }, chip: (r) => this.optColOf('우선순위', r[c.key]) || ['⟦값:회색-2⟧', '⟦값:회색-7⟧'] }) : c));   /* 우선순위 = 설정 › 옵션 '우선순위'(값 원본 한 곳) */
    s.cols = s.cols.map((c) => (c.name === '보류' ? Object.assign({}, c, { opts: () => ['보류'], chip: () => (this.optClr('회색') || ['⟦값:회색-2⟧', '⟦값:회색-6⟧']) }) : c));   /* 보류 = 켜기 · 끄기 한 칸(서버 on_hold, 할 일만) */
    s.group = ['단계']; s.view = 1; s.noAll = true;
    s.tabs = [{ label: '할 일', view: 1, color: '⟦값:파랑-7|글자⟧', rows: () => this.plData(), empty: { add: true } },
      { label: '표', view: 0, color: '⟦값:파랑-7|글자⟧', rows: () => this.plData(), empty: { add: true } }];   /* 탭 = 현황(카드형) · 할 일(단계 묶음 카드) · 표 — 내 것 탭은 뺌(현황 '내 할 일' 숫자로, 대표 261214 탭 설계 15) */
    return (this._spX = this.dashOn(s, this.plDashD(), { t: '할 일', rows: () => this.plData() })); }

  // 숫자 줄(대표 261211 · 운영 기획서 1-3): 내 할 일 · 지연 · 진행 중 · 이번 주 완료. 원천 td의 주인 칸 own = 담당 → 강사 화면은 내 줄만(scope auto), 내 할 일은 늘 내 것(scope mine)
  // 현황 탭(대표 261214 탭 설계 15 1-1 · 원칙 E): 카드형은 '현황' 탭 하나 — 숫자 셋(내 할 일 · 지연 · 이번 주 완료) + 담당별 막대 + 지연 할 일 목록. 숫자 줄을 일 탭(할 일 · 표) 위에 얹지 않음(옛 plStrip = 위 숫자 줄은 뺌)
  plDashD() { const P = this.PS(), K = (n) => (P.cols.find((c) => c.name === n) || {}).key, d = new Date(), f2 = (n) => (n < 10 ? '0' : '') + n, ymd = (x) => x.getFullYear() + '.' + f2(x.getMonth() + 1) + '.' + f2(x.getDate()), today = ymd(d);
    const w0 = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)), w1 = new Date(w0.getFullYear(), w0.getMonth(), w0.getDate() + 6), wk0 = ymd(w0), wk1 = ymd(w1);
    const due = (r) => String(r[K('마감일')] || '').replace(/[-\/]/g, '.'), late = (r) => (r.status !== '완료' && due(r) && due(r) < today ? '지연' : ''), wdone = (r) => (r.status === '완료' && due(r) >= wk0 && due(r) <= wk1 ? '예' : '');
    const src = { td: { t: '할 일', unit: '개', tbl: true, own: '담당', rows: () => this.plData(), cols: [{ n: '할 일', k: 'text', get: (r) => r.name }, { n: '단계', k: 'opt', get: (r) => r.status }, { n: '담당', k: 'text', get: (r) => r[K('담당')] }, { n: '마감일', k: 'text', get: due }, { n: '지연', k: 'opt', get: late }, { n: '이번 주 완료', k: 'opt', get: wdone }], line: 'row' } };
    const cnt = (where, scope, not) => Object.assign({ src: 'td', agg: 'count', scope: scope || 'auto' }, where ? { where } : {}, not ? { not } : {});
    return { t: '현황', first: true, periods: [], grid: { cols: 4, gap: 16, cardH: 280, max: 8 }, months: 6, groups: [], unit: '개', src, fmt: {}, tok: {},
      kpi: [
        { t: '내 할 일', u: '개', ink: '⟦값:파랑-7.2|글자⟧', now: cnt(null, 'mine', { 단계: '완료' }), sub: '끝내지 않은 것', subZero: '맡은 할 일 없음', go: { at: '#/' + encodeURIComponent('운영') + '/' + encodeURIComponent('할 일'), f: [['담당', '이다', this.plMe()]], tab: '표' } }   /* 누르면 표 탭이 '담당 = 나'로 걸러짐(칩을 끄면 전체) — 내 것 탭을 대신(대표 261214) */,
        { t: '지연', u: '개', ink: '⟦값:빨강-7⟧', now: cnt({ 지연: '지연' }), sub: '마감이 지났고 끝내지 않음', subZero: '지연 없음' },
        { t: '이번 주 완료', u: '개', ink: '⟦값:초록-6⟧', now: cnt({ '이번 주 완료': '예' }), sub: '마감이 이번 주인 완료', subZero: '아직 없음' }],
      cards: [
        { id: 'c-t1', grp: 0, span: 2, t: '담당별 할 일', sub: '개', x: '담당', src: 'td', kinds: ['hbar', 'pie'], kind: 'hbar' },
        { id: 'c-t2', type: 'list', grp: 0, span: 2, t: '지연 할 일', sub: '{n}개', none: '지연된 할 일이 없습니다', src: 'td', where: { 지연: '지연' }, line: { t: '{할 일}', s: '{담당} · {마감일}', b: '지연', dotN: '기본' }, cols: [{ h: '할 일', col: '할 일' }, { h: '담당', col: '담당' }, { h: '마감일', col: '마감일' }] }] }; }
