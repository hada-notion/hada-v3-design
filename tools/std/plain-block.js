  // ○__TITLE__ — 표준 표 페이지(261210 대표 "전부 옮기고"): 기본 틀 + 공용 표 + 메뉴 명세(tools/db-specs.cjs "__ID__"의 탭 · 열을 그대로). 데이터 = 예시 + 브라우저 저장(lx)
  //   tools/std/build-std.cjs(일반 표)가 명세를 읽어 이 자리를 채움 — 명세를 고치면 다시 돌린다. 시제품은 줄이 비어 있고(서버에 연결하며 채움) 줄 추가 · 수정 · 탭 옮기기 · 삭제 · 복제는 공용 표가 한다.
  PS() { return __PS__; }
  SPEC() { return this.slotSpec(this._spec || (this._spec = (() => { const P = this.PS(), CS = (c) => { const o = Object.assign({ name: c.name, type: c.type, get: (r) => r[c.key], ph: c.name }, (c.ro && !(this.plInputCols && (this.plInputCols() || {})[c.name])) ? {} : { key: c.key }); if (c.calNo) o.calNo = true; if (c.numUnit !== undefined) o.numUnit = c.numUnit; if (c.color) o.color = true;   /* 색 칸(명세 colX color:true) — 값 이름 → 값 표 색 한 길 */   /* 숫자 열 표시(명세 numUnit → attrShow) */   ['kind', 'pair', 'src', 'note', 'chip', 'act', 'roll', 'upload', 'readOnly', 'prop'].forEach((k) => { if (c[k] != null) o[k] = c[k]; });   /* 날짜 칸 선언(규칙 5-10, 대표 261213): 명세 dateDecl → 칸에 kind · pair · src · note */   /* 캘린더 날짜 후보에서 뺌(명세 calNo:[열 이름]) */ const OX = this.plOptX(c.name, c); if (OX) Object.assign(o, OX); if ((!OX || !OX.opts) && this.plOpts) Object.defineProperty(o, 'opts', { enumerable: true, get: () => this.plOpts(c.name) || undefined }); if (this.plColX) Object.assign(o, this.plColX(c.name) || {}); return o; }   /* plColX = 화면 덧붙임이 칸 하나를 바꿈(예: 청구 메모 칸 get · act) */, C = ['⟦값:초록-6|글자⟧', '⟦값:옵션-파랑-글자⟧', '⟦값:주황-7|글자⟧', '⟦값:회색-6|글자⟧', '⟦값:보라-7|글자⟧'];
    return {
    noun: P.noun, unit: P.unit, tn: P.tn, slots: P.slots || undefined,   /* 공유 화면 + 칸별 차이(2-2-17): 명세 slots = { 메뉴 칸 이름: { tabs | tab | cols | filter | title … } } — 엔진 slotSpec이 얹음 */
    inputCols: this.plInputCols ? this.plInputCols() : undefined,   /* 입력 칸(P3): 화면 덧붙임 plInputCols() = { '열 이름': { set: (줄, 값) => 저장 } } */
    cal: P.cal ? (this.plCal ? Object.assign({}, P.cal, this.plCal()) : P.cal) : undefined,   /* 캘린더 보기 선언(공용 · 날짜 열이 없어도 출처만으로 캘린더를 켬 — 예: 시간표 = cal { view, views, ov, merge: [수업] }) */
    /* 보조창 탭(대표 261210 "정보 · 기록 · 관련 기록 — 상담도 비슷, 피드 보기면 기록 탭만 제외"): 명세 feed.body가 있으면 기록(본문 편집기) · rel이 있으면 관련 기록. 피드 보기에서는 본문이 피드에 보이므로 기록 탭을 뺌 */
    aside: { label: P.noun + ' 상세 서랍',
      tabs: (P.feed && P.feed.body) || P.doc ? (r) => ['정보'].concat(this.plFeedOn() ? [] : ['기록'], P.rel ? ['관련 기록'] : [], this.plZT ? this.plZT(r).map((z) => z.tab) : []) : (this.plZT ? (r) => ['정보'].concat(this.plZT(r).map((z) => z.tab)) : ['정보']),
      ntabs: (r) => this.plUT().map((u) => u.t), ntEm: (r, tab) => { const u = this.plUT().find((q) => q.t === tab); if (!u) return null; const s0 = u.slots[0]; return u.lay === '1' && s0 ? this.plUEm(s0, r) : { utBoard: u }; },   /* 1단 + DB = 그 메뉴 끼움(설정 단추로 보기 모양) · 그 밖(빈 칸 · 2단 · 격자) = 칸 판(utBoard) */   /* 사용자 탭(개별 페이지 [+], 대표 261218) = 틀의 '새로 만든 탭' 자리(aside.ntabs · ntEm) */   /* 명세 doc = 피드 없이 기록 탭만(할 일 · 보고서 · 학습기록, 대표 261211) · 화면 extra의 plZT() = 아래 기록 탭 [{ tab, em(r) }](칩 + 끼움, 타고다니기 지도 261213) */
      em: (r, c, tab) => { const z = this.plZT ? this.plZT(r).find((q) => q.tab === tab) : null; return z ? z.em(r) : (tab === '관련 기록' ? this.plRelEm(r) : null); }, tabT: (r, t) => (t === '관련 기록' && P.rel && r[(P.cols.find((x) => x.name === P.rel.by) || {}).key] ? r[(P.cols.find((x) => x.name === P.rel.by) || {}).key] + ' 관련 기록' : ''),
      head: (r) => ({ info: [r.status].concat(P.cols.slice(0, 2).map((c) => r[c.key]).filter(Boolean)) }), blocks: (r, c, tab) => (tab === '기록' ? this.plDocBlock(r) : this.plBlocks(r, c)), page: this.plPage ? this.plPage() : undefined, ...(P.aside || {}) },   /* 명세 aside(JSON 값만 — label · tabs · page 등)를 칸 단위로 덮음(함수 꼴 em · blocks · head · vals는 화면 덧붙임) */   /* 개별 페이지 선언(aside.page) — 화면 extra의 plPage(예: 수강학생 = 탭 구분) */
    addConfirm: this.plAddConfirm ? this.plAddConfirm() : undefined,   /* 머리 '+ 추가' = 확인 창(명세 addConfirm {t, decl} — 화면 extra의 plAddConfirm, 예: 수강학생 = 수강등록 중형 창) */
    bulk: this.plBulk ? this.plBulk() : undefined,   /* 일괄 막대 선언(공용 bulk — 화면 extra의 plBulk, 예: 시간표 = 시간표 복사) */
    perm: this.plPerm ? Object.assign({}, P.perm || {}, this.plPerm()) : (P.perm || undefined),   /* 명세 perm(JSON 값) 위에 화면 덧붙임 권한(예: 청구 = 고정 기록, 추가는 수강료에서 확정) */
    menuLinks: P.menuLinks || undefined,   /* 다른 메뉴 바로가기(명세 menuLinks) */
    noBulk: P.noBulk || undefined, baseOnly: P.baseOnly || undefined, overview: P.overview || undefined, store: P.store || undefined,   /* 명세 값 그대로(JSON 값만 — 메뉴 4차): 여러 건 추가 없음 · 시작하기 전용 탭 · 개요 선언 */
    infoCard: P.infoCard || undefined,   /* 목록>카드 앞 아이콘 꼴(P 학생 · E 직원 · L 클래스) — 빠져서 직원 카드에 아이콘이 안 나오던 것 */
    cardOn: P.cardOn || undefined, listOn: P.listOn || undefined, feedOn: P.feedOn || undefined, checkOn: P.checkOn || undefined,   /* 처음 켤 속성(보기별, 상한 안에서 앞에서부터) */
    baseTab: P.baseTab || undefined, baseAlt: P.baseAlt || undefined, baseView: P.baseView != null ? P.baseView : undefined,   /* 시작하기(rs 0) 전용: 첫 탭 이름 · 다른 화면 탭 · 처음 보기 */
    group: P.group || undefined, rowHead: P.rowHead || undefined, noAll: P.noAll || undefined,   /* 처음 묶음 칸 · '전체' 탭 없음(명세 group · noAll — 메뉴 덧붙임 없이 값만) */
    stChips: P.stChips || undefined,   /* 상태 칩(R1): 명세 stChips = {vals, now, view, label} */
    check: P.check ? this.plCheck(P) : undefined,   /* 체크 보기(명세 check = {col, none, states, memo, day, bulk}) — 아래 plCheck가 공용 체크 명세로 바꿈 */
    chartTab: P.dash && !P.dash.mixed ? (P.dash.t || '현황') : undefined, chartFirst: P.dash && !P.dash.mixed ? !!P.dash.first : undefined, dash: P.dash && !P.dash.mixed ? this.dashTable(P.dash, { t: P.title, unit: P.unit, cols: P.cols.map((c) => ({ name: c.name, type: c.type, get: (r) => r[c.key] })), rows: () => this.plData() }) : undefined, strip: P.dash && P.dash.mixed ? Object.assign(this.dashTable(P.dash, { t: P.title, unit: P.unit, cols: P.cols.map((c) => ({ name: c.name, type: c.type, get: (r) => r[c.key] })), rows: () => this.plData() }), { mixed: true }) : (this.plStrip ? this.plStrip() : undefined),   /* mixed: true = 혼합 첫 탭 안 B(카드 격자 위 + 표 아래, 탭 하나) */   /* 명세 dash = 현황 탭(대시보드 구역, first = 맨 앞 첫 화면) — 같은 줄이 원천 self */
    view: P.view || 0, feed: this.plFeed(),   /* 피드 보기(명세 feed = 쓴 사람 · 날짜 · 본문 칸) */
    icon: P.icon || undefined,   /* 줄 아이콘(명세 icon — 원본이면 사람이 고름, 저장 = lx.ico) */
    tabs: P.tabs.map((t, i) => Object.assign({ label: t, status: t, color: (P.tabColor || {})[t] || C[i % C.length], empty: { add: true } }, (P.tabStore || {})[t] ? { store: P.tabStore[t] } : {}, (P.tabDash || {})[t] ? { dash: P.tabDash[t] } : {}, P.tabCols ? { cols: (P.tabKeys && P.tabKeys[t] ? this.plTC(t) : P.tabCols[t].map((n) => P.cols.find((c) => c.name === n))).map(CS) } : {})),
    manual: { label: P.title + ' 매뉴얼', at: [8, 1] },
    addTip: P.noun + ' 추가', mvText: '이 탭 상태로 추가합니다', cardNote: '상태 색 표지',
    rows: P.store ? () => this.stoRows() : () => this.plData(),   /* 명세 store(JSON 값만)가 있으면 화면 몫 저장 한 길(grid-lib sto*) */
    cover: (r) => { const i = Math.max(0, P.tabs.indexOf(r.status)); return i % 2 ? (this.optClr('파랑') || ['⟦값:옵션-파랑-바탕⟧', '⟦값:옵션-파랑-글자⟧']) : (this.optClr('초록') || ['⟦값:초록-2|글자⟧', '⟦값:초록-6|글자⟧']); },
    hooks: {
      addRow: () => this.plAdd(), newRow: () => ({}), icoSet: P.icon && P.icon['성격'] === '원본' ? (r, k) => this.plIco(r, k) : undefined,
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => this.plEdBuild(r), edCommit: () => this.plEdCommit(),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.flash(P.noun + '은(는) 한 개씩 추가합니다'), nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.status].concat(P.cols.slice(0, 2).map((c) => d[c.key]).filter(Boolean)), boxes: [['info', '기본 정보']],
      detail: (d, on) => on.info ? [{ title: '기본 정보', rows: [['상태', d.status]].concat(P.cols.map((c) => [c.name, d[c.key]])).map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [] },
    rowMenu: (r, go) => this.plRowMenu ? this.plRowMenu(r, go) : P.tabs.filter((t) => t !== r.status).map((t) => ({ label: t + this.josa(t, '으로', '로') + ' 이동', sub: '', d: 'M5 12h14M12 5l7 7-7 7', pick: () => this.plMove(r, t) })),
    rowAct: (act, names, LX, D, who, R) => this.plRowAct ? this.plRowAct(act, names, LX, D, who, R) : null,
    cols: P.cols.map(CS),
    xcols: [],
    list: Object.assign({ pre: '', badge: () => null }, P.list || {})   /* 명세 list 값(val · lm · noIni …)을 그대로 얹음 */
  }; })())); }
  /* 탭별 열 키(총괄 261212 대표 지시): 명세 tabKeys = { 탭: { 열 이름: 칸 키 } } — 그 탭 줄은 원본 화면의 칸 키(c0…)로 읽고 씀(탭마다 같은 키가 다른 열이어도 충돌 없음). 없으면 열 순서 키 그대로 */
  plTC(t) { const P = this.PS(), K = (P.tabKeys || {})[t]; if (!K || !P.tabCols || !P.tabCols[t]) return P.cols; return P.tabCols[t].map((n) => { const c = P.cols.find((x) => x.name === n) || { name: n, key: n, type: 'text' }; return K[n] ? Object.assign({}, c, { key: K[n] }) : c; }); }
  plData0() { const P = this.PS(), TK = P.tabKeys || null, colsOf = (st) => (TK && TK[st] ? this.plTC(st) : P.cols);
    if (this.srcData0) return this.srcData0().map((x) => Object.assign({ k0: x.k0, name: x.name, status: x.status }, x.x || {}, Object.fromEntries(colsOf(x.status).map((c) => [c.key, (x.f || {})[c.name] == null ? "" : (x.f || {})[c.name]]))));
    return (P.rows || []).map((a, i) => Object.assign({ k0: 'r' + i, name: a[0], status: a[1] }, Object.fromEntries(P.cols.map((c, j) => [c.key, a[j + 2] == null ? '' : a[j + 2]])), TK && TK[a[1]] ? Object.fromEntries(this.plTC(a[1]).map((c) => [c.key, (a[P.cols.findIndex((x) => x.name === c.name) + 2]) == null ? '' : a[P.cols.findIndex((x) => x.name === c.name) + 2]])) : {})); }
  /* 옵션 색 · 연동(대표 261211): '색' 칸 = 색 목록(칩) · 연동 칸(명세 links — 같은 화면 탭 이름 칸 = 그 탭 줄, 예: 과목의 영역 ← 영역 탭) = 그 줄 이름이 옵션, 칩 색 = 그 줄 색. 사용 중지 줄은 새로 못 고름 */
  /* 공용 칸 색(대표 261211 "사용은 모든 옵션에 관통 — 다 같은 색값, 학교 구분도 학교와 같게"): 이름이 '사용'인 칸 = 사용 초록 · 그 밖(사용 중지 · 사용 안 함) 기본 회색, '학교 구분' 칸 = 학교 화면과 같은 구분 색 */
  plUseC(v) { return String(v) === '사용' ? (this.optClr('초록') || ['⟦값:초록-2|글자⟧', '⟦값:초록-6|글자⟧']) : (this.optClr('기본') || ['#EFEEEB', '⟦값:회색-6|글자⟧']); }
  plLvC(v) { const n = this.lvClrName(v); return n ? (this.optClr(n) || false) : false; }   /* 학교 구분 칸 = 옵션 '학교 구분' 줄 색(대표 261212 — 색 원본은 옵션 한 곳) */
  plColC(n, col) { if (n === '사용') return { chip: (r) => this.plUseC(r[col.key]), optChip: (x) => this.plUseC(x) }; if (n === '학교 구분') return { chip: (r) => this.plLvC(r[col.key]), optChip: (x) => this.plLvC(x) }; return null; }
  plOptX(n, cc) { const P = this.PS(), col = cc || P.cols.find((y) => y.name === n);
    const H = this.plOptHook ? this.plOptHook(n, col) : null; if (H) return H;   /* 화면 훅 plOptHook(n, col) => 그 칸만의 { opts, chip, optChip } (없으면 undefined) — plOptX를 덮어쓰지 않고 이것만 줌(261212) */
    if (n === '색') { return { opts: () => this.OPTPAL().map((x) => x[4]), chip: (r) => this.optClr(r[col.key]) || false, optChip: (x) => this.optClr(x) }; }
    const L = (P.links || {})[n]; if (!L) return this.plColC(n, col); const find = (v) => this.plLinkRows(L).find((x) => x.n === String(v || ''));
    return { opts: () => this.plLinkRows(L).filter((x) => x.on).map((x) => x.n), chip: (r) => { const m = find(r[col.key]); return (m && m.c && this.optClr(m.c)) || false; }, optChip: (x) => { const m = find(x); return (m && m.c && this.optClr(m.c)) || null; } }; }
  plOptRows(D, tab) { const P = this.PS(), ci = P.cols.find((c) => c.name === '색'), cu = P.cols.find((c) => c.name === '사용'); return D.filter((r) => r.status === tab).map((r) => ({ n: String(r.name || ''), c: ci ? String(r[ci.key] || '') : '', on: !cu || r[cu.key] !== '사용 중지' })).filter((x) => x.n); }
  /* 연동 줄: 같은 화면이면 지금 줄, 다른 화면이면 그 화면이 남긴 공용 저장(hada-v3-opt) · 없으면 명세 처음 값(optDef) */
  plLinkRows(L) { const P = this.PS(); if (L[0] === P.id) return this.plOptRows(this.plData(), L[1]);
    let st = null; try { st = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-opt')) || 'null'); } catch (e) { st = null; }
    const R = (st && st[L[0]] && st[L[0]][L[1]]) || (((P.optDef || {})[L[0]] || {})[L[1]]) || [];
    return L[0] === 'grade' ? R.map((x) => (x.lv === undefined ? x : Object.assign({}, x, { c: this.lvClrName(x.lv) }))) : R; }   /* 학년 줄은 색을 그때그때 학교 구분 색에서(저장된 색이 낡아도 따라감) */
  /* 학교 구분 → 색 이름(대표 261212 "학년 색은 학교 구분 색을 자동으로 따라감"): 옵션 '학교 구분' 줄의 색(공용 저장 hada-v3-opt.opt) · 저장이 아직 없으면 옵션 처음 값 */
  lvClrName(lv) { let st = null; try { st = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-opt')) || 'null'); } catch (e) { st = null; } const m = ((st && st.opt && st.opt['학교 구분']) || []).find((x) => x.n === lv); if (m) return m.c || ''; return ({ '유치원/어린이집': '분홍', '초등학교': '초록', '중학교': '파랑', '고등학교': '보라' })[lv] || ''; }
  plPub(D) { const P = this.PS(), H = this.plPubMap ? this.plPubMap(D) : null; if ((!H && !P.master) || typeof localStorage === 'undefined') return; const o = H ? H.rows : {}; if (!H) P.tabs.forEach((t) => { o[t] = this.plOptRows(D, t); });   /* 화면 훅 plPubMap() => { key, rows } = 공용 저장 hada-v3-opt[key]에 남길 줄(없으면 탭별 옵션 줄 · key = 화면 id) — 261212 */
    const j = JSON.stringify(o); if (j === this._pubJ) return; this._pubJ = j;
    try { const st = JSON.parse(localStorage.getItem('hada-v3-opt') || '{}') || {}; st[H ? H.key : P.id] = o; localStorage.setItem('hada-v3-opt', JSON.stringify(st)); } catch (e) {} }
  plData() {
    const X = this.state.lx || {}, del = X.del || {}, ED = X.ed || {}, MV = X.mv || {}, D = this.plData0(), P = this.PS();
    (X.add || []).forEach((a) => D.push(Object.assign({ status: P.tabs[0] }, a))); this.dupFix(D, X);
    const ICO = X.ico || {};
    const OUT = D.filter((r) => !this.isDel(r, del)).map((r) => { const k = this.rowKey(r), o = ED[k], st = MV[k], ic = ICO[k], q = (o || st || ic) ? Object.assign({}, r, o || {}, st ? { status: st } : {}, ic ? { icon: ic } : {}) : r; return this.plPost ? this.plPost(q) : q; }).filter((q) => q != null);   /* plPost가 null을 돌려주면 이 화면에서 뺌(기록장의 공지 — 공지사항 메뉴에서만 봄) */
    this.plPub(OUT); if (this.plMirror) this.plMirror(OUT); return OUT;   /* plMirror = 화면이 줄을 공용 저장에 남길 때(할 일 → hada-v3-todo, 일정 통합 출처) */
  }
  // 아이콘 고르기(공용 표 hooks.icoSet — 모양 이름 · '' 처음 모양) · 되돌리기 가능
  plIco(r, k) { const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), key = this.rowKey(r); LX.ico = Object.assign({}, LX.ico || {});
    if (k) LX.ico[key] = k; else LX.ico[key] = '-'; this.setState({ lx: LX }); this.notice((r.name || this.PS().noun) + ' 아이콘을 변경했습니다', before); }
  // 추가 = 지금 탭(없으면 첫 탭)에 '새 …' 한 줄을 바로 넣고 보조창을 엶
  plAdd() {
    const OFF = this.plAddOff ? this.plAddOff() : null; if (OFF) { this.notice(OFF); return; }   /* 화면 훅 plAddOff() => 문구면 줄 추가 대신 그 안내만(자동으로 만들어지는 표: 시험·학사일정) */
    const S = this.state, at = this.addAt(), P = this.PS(), LX = JSON.parse(JSON.stringify(S.lx || {})), before = JSON.parse(JSON.stringify(S.lx || {}));
    this._nseq = (this._nseq || 0) + 1; const nid = 'n-' + Date.now().toString(36) + '-' + this._nseq, n = (LX.add || []).length + 1;
    const k0 = this.tabK(S.stab || 0), onTab = k0 >= 0 && k0 < P.tabs.length, tab = onTab ? P.tabs[k0] : (this.scAddStatus() || P.tabs[0]);
    LX.add = (LX.add || []).concat([Object.assign({ nid, name: '새 ' + P.noun + ' ' + n, status: tab }, this.plAddInit ? this.plAddInit(P) : {}, this.pmSpec() ? this.preOf() : {})]);   /* 기간 머리가 있는 화면 = 보고 있는 기간을 새 줄 기간 칸에 */
    this.setState({ lx: LX, stab: onTab || P.stChips ? S.stab : at, mm: null, pop: null });
    const D = this.rows(); this.setState({ row: D.findIndex((r) => r.nid === nid), none: false, aside: true, dtab: 0 });
    this.notice('새 ' + P.noun + this.josa(P.noun, '을', '를') + ' 추가했습니다 · 표나 보조창에서 바로 수정합니다', before);
  }
  plMove(r, to) { const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {}));
    LX.mv = Object.assign({}, LX.mv || {}, { [this.rowKey(r)]: to }); this.setState({ lx: LX }); this.notice((r.name || this.PS().noun) + this.josa(r.name || this.PS().noun, '을', '를') + ' ' + to + this.josa(to, '으로', '로') + ' 이동했습니다', before); }
  plEdBuild(r) { const X = (this.plEdSpec ? this.plEdSpec(r) : null) || {}, ed = Object.assign({ key: this.rowKey(r), name: r.name || '' }, Object.fromEntries((X.cols || this.plTC(r.status)).map((c) => [c.key, r[c.key] == null ? '' : String(r[c.key])])), X.extra || {});   /* 화면 훅 plEdSpec(r) => { cols?: 고치는 칸(없으면 그 줄 탭의 열), extra?: 더 얹을 값 } — 261212 */
    ed.orig = JSON.stringify(ed); return ed; }
  /* 순서 칸 끌기(총괄 261212 직렬 5): 명세 orderCol = 번호 칸 이름. 줄을 끌어 놓으면 보이는 순서대로 그 칸을 1부터 다시 매김(저장 = lx.ed, 되돌리기 알림). 번호가 같거나 비어도 끌면 정리됨 */
  ordMove(name, target, after) { const P = this.PS(), oc = this.SPEC().orderCol, col = P.cols.find((c) => c.name === oc); if (!col) return false; const nv = (r) => { const q = parseFloat(r[col.key]); return isNaN(q) ? 1e9 : q; }, R = this.rows().slice().sort((a, b) => nv(a) - nv(b)), L = R.map((r) => r.name), a = L.indexOf(name); if (a < 0 || name === target) return false; L.splice(a, 1); let b = L.indexOf(target); if (b < 0) return false; if (after) b++; L.splice(b, 0, name);
    const before = JSON.parse(JSON.stringify(this.state.lx || {})), LX = JSON.parse(JSON.stringify(this.state.lx || {})); LX.ed = Object.assign({}, LX.ed || {}); let n = 0;
    L.forEach((nm, i) => { const r = R.find((x) => x.name === nm); if (!r || Number(r[col.key]) === i + 1) return; const o = { name: r.name }; P.cols.forEach((c) => { o[c.key] = r[c.key]; }); o[col.key] = i + 1; LX.ed[this.rowKey(r)] = o; n++; });
    if (!n) return false; this.setState({ lx: LX }); this.notice(name + '을(를) ' + (b + 1) + '번째로 옮겼습니다 · ' + oc + ' 다시 매김', before); return true; }
  /* 입력 격자(P3, 총괄 261212): 명세 inputCols = { '열 이름': { set: (줄, 값) => 저장(없으면 줄을 만듦, 글을 돌려주면 그 글로 알림) } }. 계산 줄(srcData0)의 그 칸만 고쳐짐 — 줄 추가 · 삭제는 plPerm 그대로. 바뀐 입력 칸이 하나라도 있으면 true(이 길이 저장을 맡음) */
  plIn(e) { const IN = this.plInputCols && this.plInputCols(); if (!IN) return false; const P = this.PS(), o0 = JSON.parse(e.orig || '{}'), r0 = this.plData().find((x) => this.rowKey(x) === e.key); if (!r0) return false; let n = 0, msg = '';
    Object.keys(IN).forEach((nm) => { const c = P.cols.find((x) => x.name === nm); if (!c || String(e[c.key] == null ? '' : e[c.key]) === String(o0[c.key] == null ? '' : o0[c.key])) return; let t; try { t = IN[nm].set(r0, String(e[c.key] == null ? '' : e[c.key]).trim()); } catch (x) { this.flash(String((x && x.message) || x || '저장하지 못했습니다')); return; } n++; if (typeof t === 'string') msg = t; else if (t && typeof t.then === 'function') t.catch((x) => this.flash(String((x && x.message) || x || '저장하지 못했습니다')));   /* 거절 · 예외 = 칸 아래 안내(성공은 그대로) */ });
    if (!n) return false; this.notice(msg || (r0.name || '') + ' 저장했습니다'); return true; }
  plEdCommit() { const S = this.state, e = S.ed, P = this.PS(); if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    if (typeof this.cellRule === 'function') { const o0 = JSON.parse(e.orig || '{}'), r0 = this.plData().find((x) => this.rowKey(x) === e.key) || { draft: true }, s = (x) => String(x == null ? '' : x).trim();   /* 보조창 저장도 표 칸 입력과 같은 판정(cellRule = 화면 ceRule → 줄 rowCheck) — 같은 정체성 · 모든 입구(대표 261212). 걸리면 알리고 보조창을 그대로 둠 */
      for (const [k, a] of [['name', P.tn]].concat(P.cols.filter((c) => c.key !== 'name' && c.key in e).map((c) => [c.key, c.name]))) { if (s(e[k]) === s(o0[k])) continue; const m = this.cellRule(r0, k, a, s(e[k]), e); if (m) { this.flash(m); return; } } }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), o = { name: String(e.name).trim() };
    if (this.plIn(e)) { this.setState({ ed: null }); return; }   /* 입력 칸(명세 inputCols) = 계산 줄의 칸을 고치면 그 화면 저장 길로(대표 261212 입력 격자) */
    if (this.plEdX && this.plEdX(e, before)) { this.setState({ ed: null }); return; }   /* 화면 덧붙임이 저장을 맡음(예: 청구 메모 = 공용 저장 hada-v3-bn) */
    const e0 = (this.plData().find((x) => this.rowKey(x) === e.key) || {}).status; this.plTC(e0).forEach((c) => { o[c.key] = c.type === 'num' ? (String(e[c.key] || '').replace(/[^0-9]/g, '') === '' ? '' : Number(String(e[c.key]).replace(/[^0-9]/g, ''))) : e[c.key]; });
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: o });
    { const D0 = this.plData(), r0 = D0.find((x) => this.rowKey(x) === e.key), old = r0 ? String(r0.name || '') : '';   /* 연동 옵션 이름을 바꾸면 같은 화면에서 그 이름을 고른 줄도 따라감(예: 영역 '수학' → 과목 줄들) */
      if (r0 && old && o.name && old !== o.name) P.cols.forEach((c) => { const L = (P.links || {})[c.name]; if (!L || L[0] !== P.id || L[1] !== r0.status) return; D0.forEach((x) => { if (String(x[c.key] || '') === old) { const k = this.rowKey(x); LX.ed[k] = Object.assign({}, LX.ed[k] || {}, { [c.key]: o.name }); } }); }); }
    this.setState({ lx: LX, ed: null }); this.notice(o.name + ' 정보를 저장했습니다', before); }
  // 보조창 블록 = 공용 부품: 속성 묶음(기본 정보 — 열 전부, 누르면 표 칸 수정)
  /* 피드 값: 명세 feed 우선, 없으면 긴 글 칸(doc) + 날짜 칸으로 유도(by = 작성자 · 담당 · 쓴 사람 칸이 있을 때만, 없으면 줄 생략) — 대표 261211 기록 있는 모든 DB */
  plFeed() { const P = this.PS(); if (P.feed) return P.feed; const dc = P.doc && P.cols.find((c) => c.type === 'date'); if (!dc) return undefined; const by = ['작성자', '담당', '쓴 사람'].find((n) => P.cols.some((c) => c.name === n)); return { by, at: dc.name, body: P.doc, open: 'both' }; }
  /* 체크 명세 한 줄(공용 체크 · 대표 261211 재무 정기 비용): 명세 check = { col: 체크 칸 이름, none: 미체크 말, states: [{v, color, sym}] 또는 ['냈음'], memo: 메모 칸 이름, day: 날짜 칸 이름(지난 빈 줄 '지남' · 놓침), bulk: false | {label, to} }.
     값은 그 칸(col)에 저장 — 표 칸 수정과 같은 길(lx), 되돌리기 공용. 색 = 옵션 이름(초록 · 주황 · 빨강 · 파랑 · 회색)으로 찾음 */
  plCheck(P) {
    const C = P.check, K = (n) => { const c = P.cols.find((x) => x.name === n); return c ? c.key : null; }, OP = this.OPTPAL0(), DP = this.dotPal(), FB = { '초록': [OP[5][2], OP[5][3], OP[5][5]], '주황': [DP['주황-연함'], OP[3][3], OP[3][5]], '빨강': [OP[9][2], DP['빨강-진함'], OP[9][5]], '파랑': [OP[6][2], OP[6][3], DP['파랑-진함']], '회색': [OP[0][2], OP[0][3], DP['회색-진함']] },
      col = (n) => { const x = this.optBy ? this.optBy(n) : null; return x ? [x.bg, x.ink, x.dot] : (FB[n] || FB['초록']); }, SY = ['\u2713', '!', '\u00d7'];
    const st = (C.states || []).map((x, i) => { const o = typeof x === 'string' ? { v: x } : x; return { v: o.v, sym: o.sym || SY[i] || '\u2713', c: col(o.color || ['초록', '주황', '빨강'][i] || '초록') }; });
    const dk = C.day ? K(C.day) : null, d10 = (r) => String(r[dk] || '').replace(/[-/]/g, '.').slice(0, 10);
    return Object.assign({ col: C.col, none: C.none || '미체크', states: st, bulk: C.bulk === undefined ? false : C.bulk, memo: C.memo || false }, dk ? { when: { day: d10 } } : {});
  }
  plFeedOn() { return this.feedOn(); }
  /* 기록 탭 = 본문 칸(명세 feed.body)을 공용 편집기(hada-doc)로 — 쓰는 대로 lx.ed에 저장(0.6초 쉬면), 되돌리기는 보조창을 닫을 때 한 번 알림 */
  plDocBlock(r) { const P = this.PS(), col = P.cols.find((c) => c.name === (P.doc || (P.feed || {}).body)); if (!col) return {}; const HD = typeof window !== 'undefined' && window.HadaDocMd, key = this.rowKey(r), md = String(r[col.key] || '');
    if (this._pdKey !== key) { this._pdKey = key; this._pdJson = HD ? JSON.stringify(HD.fromMd(md)) : JSON.stringify([{ t: 'p', h: md }]); }
    const save = (m) => { const S = this.state, LX = JSON.parse(JSON.stringify(S.lx || {})); LX.ed = Object.assign({}, LX.ed || {}); LX.ed[key] = Object.assign({}, LX.ed[key] || {}, { [col.key]: m }); this.setState({ lx: LX }); };
    return { doc: { v: this._pdJson, ph: col.name + '을 적어 보세요 — / 블록 · **굵게** · - 목록', label: (r.name || P.noun) + ' ' + col.name,
      change: (e) => { const B = e && e.detail && e.detail.value; if (!B || !HD) return; this._pdJson = JSON.stringify(B); const m = HD.toMd(B); clearTimeout(this._pdT); this._pdT = setTimeout(() => { if (m !== String(r[col.key] || '')) save(m); }, 600); } } }; }
  /* 관련 기록 탭(명세 rel = { by: 칸 이름 }): 같은 값(예: 관련 학생)의 다른 줄 + 그 학생의 상담(공용 기록 저장 hada-v3-rec, 읽기만) — 최근이 위 */
  plRelEm(r) { const P = this.PS(), R = P.rel || {}, col = P.cols.find((c) => c.name === R.by), v = col ? String(r[col.key] || '').trim() : '', at = P.cols.find((c) => c.name === (P.feed || {}).at), body = P.cols.find((c) => c.name === (P.feed || {}).body), pk = this.rowKey(r);
    const plain = (s) => String(s || '').replace(/[#*_`>\-\[\]]/g, '').replace(/\s+/g, ' ').trim();
    let L = []; if (v) { L = this.rows().filter((x) => this.rowKey(x) !== pk && String(x[col.key] || '').split(/[,·]\s*/).map((s) => s.trim()).includes(v)).map((x) => ({ id: 'n:' + this.rowKey(x), kind: P.noun, sub: x.status, t: x.name, at: at ? String(x[at.key] || '') : '', md: body ? x[body.key] : '' }));
      let rec = []; try { const o = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-rec')) || 'null'); rec = o && Array.isArray(o.L) ? o.L : []; } catch (e) { rec = []; }
      rec.filter((x) => (x.stu || []).includes(v) && /상담/.test(String(x.kind || '') + String(x.sub || ''))).forEach((x) => L.push({ id: 'r:' + x.id, kind: '상담', sub: /학부모/.test(String(x.kind) + String(x.sub || '')) ? '학부모 상담' : '학생 상담', t: v + ' ' + (/학부모/.test(String(x.kind) + String(x.sub || '')) ? '학부모 상담' : '상담'), at: String(x.at || '').slice(0, 10), md: x.md }));
      L.sort((a, b) => String(b.at).localeCompare(String(a.at))); }
    const KC = { 상담: (this.optClr('주황') || ['⟦값:주황-2|글자⟧', '⟦값:주황-7|글자⟧']) };
    return { id: 'plrel', pk, t: (v || R.by) + ' 관련 기록', unit: '건', kinds: ['list'], rows: () => L, key: (x) => x.id, none: v ? '이 ' + R.by + '의 다른 기록이 없습니다' : R.by + '을(를) 먼저 정하면 같은 ' + R.by + '의 기록과 상담이 모입니다',
      line: (x) => { const C = KC[x.kind] || (this.optClr('파랑') || ['⟦값:옵션-파랑-바탕⟧', '⟦값:옵션-파랑-글자⟧']); return { t: x.t, s: [x.at, plain(x.md).slice(0, 40)].filter(Boolean).join(' · '), b: x.kind === '상담' ? x.sub : x.kind + ' · ' + x.sub, bBg: C[0], bInk: C[1], dot: C[1] }; },
      detail: (x) => [['종류', x.kind + ' · ' + x.sub], ['날짜', x.at || '-'], ['내용', plain(x.md) || '-']], perm: { add: false, edit: false } }; }
  /* 정보 탭 구간 · 사용자 탭(대표 261218 '정보 탭 편집: 구간 나누기 · 구간 이름 · 끌어 옮기기' · '마지막 탭 옆 [+] — 연결된 DB 중에서'):
     한 DB에 한 벌(열쇠 hada-v3-lay-<명세 id>) — 보조창 · 개별 페이지가 같은 값을 읽음(같은 명세). { secs: [{ t: 구간 이름, cols: [열 이름] }], tabs: [{ id, t, at, by }] }
     다른 창(개별 페이지 탭 액자)에서 바꾸면 storage 알림으로 다시 그림. 구간에 없는 열은 마지막 구간 끝에(새 열이 생겨도 안 빠짐) */
  plLayK() { return 'hada-v3-lay-' + this.PS().id; }
  plLay() { if (!this._layL && typeof window !== 'undefined' && window.addEventListener) { this._layL = 1; window.addEventListener('storage', (e) => { if (e && e.key === this.plLayK()) { this._lay = undefined; this.setState({ layV: Date.now() }); } }); }
    if (this._lay === undefined) { try { this._lay = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem(this.plLayK())) || 'null') || {}; } catch (e) { this._lay = {}; } } return this._lay; }
  plLaySave(o) { this._lay = o; try { localStorage.setItem(this.plLayK(), JSON.stringify(o)); } catch (e) { /* 저장 못 하면 이 창 안에서만 */ } this.setState({ layV: Date.now() }); }
  plLaySecs(ROWS) { const LY = this.plLay().secs || [], ed = !!this.state.secEd; let G;
    if (LY.length) { const used = new Set(), take = (n) => { const x = ROWS.find((q) => q.k === n); if (!x || used.has(n)) return null; used.add(n); return x; };
      G = LY.map((s, i) => ({ title: s.t || '이름 없는 구간', li: i, rows: (s.cols || []).map(take).filter(Boolean) })); const rest = ROWS.filter((x) => !used.has(x.k)); if (rest.length) G[G.length - 1].rows = G[G.length - 1].rows.concat(rest); }
    else G = [{ title: '기본 정보', li: 0, rows: ROWS }];
    this._layNow = G.map((g) => ({ t: g.title, cols: g.rows.map((x) => x.k) }));
    return ed ? G : G.filter((g, i) => g.rows.length || (i === 0 && G.length === 1)); }
  plLayOps() { const cur = () => JSON.parse(JSON.stringify(this._layNow || [])), put = (S) => this.plLaySave(Object.assign({}, this.plLay(), { secs: S }));
    return { rename: (i, t) => { const S = cur(); if (!S[i]) return; S[i].t = t; put(S); },
      merge: (i) => { const S = cur(); if (i <= 0 || !S[i]) return; S[i - 1].cols = S[i - 1].cols.concat(S[i].cols); S.splice(i, 1); put(S); },
      add: () => { const S = cur(); S.push({ t: '새 구간', cols: [] }); put(S); },
      move: (col, i, ref, after) => { const S = cur(); S.forEach((s) => { s.cols = s.cols.filter((n) => n !== col); }); const s = S[i]; if (!s) return; let at = ref == null ? 0 : s.cols.indexOf(ref); if (at < 0) at = s.cols.length; else if (after) at += 1; s.cols.splice(at, 0, col); put(S); } }; }
  /* 사용자 탭 꼴(대표 261218 '[+] → 1단 · 2단 · 격자 먼저 → 칸마다 DB → 보기 모양은 설정 단추'): { t: 탭 이름, lay: '1' | '2' | 'g', slots: [{ id, t, at, by } | null], auto: 이름을 칸 DB로 지을지 }
     옛 꼴({ id, t, at, by } — DB 하나)은 1단 한 칸으로 읽음. 보조창은 칸들을 세그먼트로 한 칸씩(정보 구간과 같은 규칙) */
  plUT() { return (this.plLay().tabs || []).map((u) => (u.lay ? u : { t: u.t, lay: '1', slots: [{ id: u.id, t: u.t, at: u.at, by: u.by }], auto: false })); }
  plUEm(s, r) { return { id: 'ut-' + s.id, t: s.t, menu: { at: s.at, f: [s.by, '이다', String((r && r.name) || '').split('\u2063')[0].trim()], aside: true } }; }   /* 칸 DB = 그 DB 메뉴를 끼워 가리키는 열 = 이 줄 이름으로 거름(학교 → 학생 탭과 같은 길) · 보조창도 같은 끼움(aside) */
  plUTSet(name, fn) { const L = this.plUT().map((u) => (u.t === name ? fn(JSON.parse(JSON.stringify(u))) : u)); this.plLaySave(Object.assign({}, this.plLay(), { tabs: L })); }
  plUTName(u) { if (!u.auto) return u; const N = u.slots.filter(Boolean).map((s) => s.t), base = N.length ? N.slice(0, 2).join(' · ') + (N.length > 2 ? ' 외' : '') : '새 탭', used = this.plUT().filter((x) => x.t !== u.t).map((x) => x.t).concat(['정보']); let n = base, k = 2; while (used.includes(n)) n = base + ' ' + k++; u.t = n; return u; }   /* 자동 이름 = 칸 DB 이름(겹치면 번호) */
  plUTNew(lay) { const used = this.plUT().map((x) => x.t).concat(['정보']); let n = '새 탭', k = 2; while (used.includes(n)) n = '새 탭 ' + k++; const u = { t: n, lay, slots: Array(lay === '1' ? 1 : lay === '2' ? 2 : 4).fill(null), auto: true }; this.plLaySave(Object.assign({}, this.plLay(), { tabs: (this.plLay().tabs || []).concat([u]) })); return n; }
  /* 칸 판 값(개별 페이지 = 고른 꼴 그대로 · 보조창 = 세그먼트로 한 칸) — 마크업 aside-props ah.ut* */
  plUTBoard(u, r, seg) { const name = String((r && r.name) || '').split('\u2063')[0].trim(), HP = typeof window !== 'undefined' ? window.hadaPage : null, LK = this.PS().linked || [];
    const set = (i, s) => this.plUTSet(u.t, (x) => { x.slots[i] = s; return this.plUTName(x); });
    const all = u.slots.map((s, i) => { const lab = s ? s.t : (u.lay === 'g' ? '카드 ' : '단 ') + (i + 1);
      if (!s) return { i, t: lab, pickOn: true, frOn: false, src: '', dbs: LK.map((d) => ({ t: d.t, pick: (e) => { if (e && e.stopPropagation) e.stopPropagation(); set(i, { id: d.id, t: d.t, at: d.at, by: d.by }); } })), clear: () => {} };
      const src = HP && HP.embSrc ? HP.embSrc(s.at, [s.by, '이다', name], '', '', undefined, seg ? 0 : undefined) || '' : '';
      return { i, t: lab, pickOn: false, frOn: !!src, src, dbs: [], clear: (e) => { if (e && e.stopPropagation) e.stopPropagation(); set(i, null); } }; });
    const cur = Math.min(this.state.utSeg || 0, all.length - 1), H = seg ? '480px' : u.lay === 'g' ? '440px' : 'calc(100vh - var(--pgt,130px) - 76px)';
    return { utOn: true, utCols: seg || u.lay === '1' ? '1fr' : 'repeat(2, minmax(0, 1fr))', utSlots: (seg ? [all[cur]] : all).map((x) => Object.assign(x, { h: H, bd: seg ? '' : (x.i % 2 ? 'border-left:⟦값:선-구분⟧;' : '') + (x.i > 1 ? 'border-top:⟦값:선-구분⟧;' : '') })),   /* 단 = 상자 없이 사이 구분선만(대표 261218 '보조창과 거의 같은 느낌') */
      segOn: seg && all.length > 1, segSg: seg && all.length > 1 ? this.segMake(all.map((x, j) => ({ t: x.t, on: j === cur, go: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ utSeg: j }); } })), { aria: '탭 칸', full: true, st: 'max-width:⟦값:보조창-폭-최소⟧px;margin-bottom:⟦값:간격-기본⟧px' }) : [] }; }
  plBlocks(r, c) { const P = this.SPEC(), TC = (P.tabs.find((x) => x.status === r.status) || {}).cols || P.cols, BD = (this.PS().feed || {}).body;   /* 본문 칸은 기록 탭(또는 피드)에 — 정보에서 뺌 */
    const XT = TC === P.cols ? [] : P.cols.filter((col) => col.asShow && col.asShow(r) && !TC.some((x) => x.name === col.name));   /* 그 탭 열에 없어도 줄마다 보이는 칸(명세 asShow — 예: 완납 청구의 청구 메모, 읽기만) */
    const X = (this.plExtra ? this.plExtra(r, c) : null) || {};   /* 화면 훅 plExtra(r, c) => { secs?: 기본 정보 뒤에 붙는 구역들, pv?: 영향 미리보기, btns?: 단추 줄 } — plBlocks를 덮어쓰지 않고 이것만 줌(261212 부품 업로드) */
    const BT = X.btns || (this.plBtns ? this.plBtns(r) : null);   /* 화면 덧붙임 단추(명세 아님 — 화면 extra의 plBtns · plExtra.btns: 예 청구서 `결제 받기`) */
    const ROWS = TC.filter((col) => col.name !== P.tn && col.name !== BD).map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })).concat(XT.map((col) => ({ id: col.key, k: col.name, v: String(col.get(r) || '') })));
    return Object.assign({ secs: this.asSecs(this.plLaySecs(ROWS).concat(X.secs || []), c, 0) }, BT && BT.length ? { btns: BT } : {}, X.pv ? { pv: X.pv } : {}); }
  // ●__TITLE__
