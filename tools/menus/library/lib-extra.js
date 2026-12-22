  // ○라이브러리 — 표준 카드 페이지(261208 공통틀표): 기본 틀 + 공용 표(처음 보기 = 카드) + 라이브러리 명세. 데이터 = 예시 + 브라우저 저장(lx)
  // 이 파일 = 라이브러리(교재 · 교과서 · 프로그램) 덧붙임 — 낱말 · 단위 · 열 · 새 줄 기본값은 명세(tools/menus/library/index.cjs specs lib · textbook · pgm + 갈래)에서 오고, 여기는 명세로 못 하는 동작(훅 · 단계 창 · 보조창 · 표지 · 되돌리기)만
  SPEC() { if (this._spX) return this._spX; const S = this.libOne(this.libSpec(this.SPEC0())), isP = (r) => (this.libWhich() === 'lib' ? (r.bk || '교재') === '프로그램' : this.libWhich() === 'pgm');
    this.lbAside(S.aside, { menu: ['라이브러리', ({ lib: '교재', textbook: '교과서', pgm: '프로그램' })[this.libWhich()] || '교재'], mk: { '사용 클래스': '클래스', '사용 학교': '학교' },   /* 정보 탭 = 학생 · 학교와 같은 정보 줄 부품(5-5, 대표 261221 Q46) — 프로그램 줄은 책 몫 칸(출판사 · ISBN …) 없음. 표지 그림은 정보 줄 위 그림 블록 */
      skip: (r) => (isP(r) ? ['교재 유형', '출판사', '사용 학교', '영역', '구분', 'ISBN13'] : []), more: (r) => ({ img: { title: '표지 그림', src: r.img || '', alt: (r.name || '') + ' 표지', pick: () => this.imgPick(r), del: () => this.libImg(r, null), drop: this.imgDrop(r) } }) });
    return (this._spX = S); }
  // 교재 메뉴 하나(대표 261218 '같은 DB = 메뉴 하나'): 교재 저장 한 곳을 탭 셋(교재 · 교과서 · 프로그램)으로 — 한 줄은 한 탭에만(교재 탭은 교과서를 뺌) · 탭마다 칩 사용 중 / 보관(처음엔 사용 중만). 옛 교과서 · 프로그램 메뉴는 사이드에서 숨김(주소는 열림)
  libOne(S) { if (this.libWhich() !== 'lib') return S;
    const SC = { vals: ['사용 중', '보관'], now: ['사용 중'], label: '상태' }, all = () => { this.libCbUndo(); return this.libDataX(this.state.lx || {}); }, isP = (r) => (r.bk || '교재') === '프로그램';
    const cT = S.cols.filter((c) => c.name !== '사용 학교'), iT = cT.findIndex((c) => c.name === '사용 클래스'), sch = S.cols.find((c) => c.name === '사용 학교');
    if (sch) cT.splice(iT < 0 ? cT.length : iT, 0, sch);   /* 교과서 탭 = 사용 학교를 사용 클래스 앞으로(옛 교과서 갈래) */
    const PD = ['교재 유형', '출판사', '사용 학교', '영역', '구분', 'ISBN13'], cP = S.cols.filter((c) => !PD.includes(c.name));   /* 프로그램 탭 = 책 몫 칸 뺌(옛 과정 갈래) */
    const tab = () => { try { return (this.tabOf((this.state && this.state.stab) || 0) || {}).label; } catch (e) { return ''; } }, nr = S.hooks.newRow;
    return Object.assign({}, S, { stChips: undefined, baseAlt: undefined, noAll: true, rows: all, stTabs: S.tabs,   /* 상태 색 = 옛 상태 탭 색(엔진 stC) */
      tabs: [
        { label: '교재', rows: () => all().filter((r) => !isP(r) && r.kind !== '교과서'), stChips: SC, empty: { add: true } },
        { label: '교과서', rows: () => all().filter((r) => !isP(r) && r.kind === '교과서'), cols: cT, stChips: SC, empty: { add: true } },
        { label: '프로그램', rows: () => all().filter(isP), cols: cP, stChips: SC, empty: { add: true } }],
      hooks: Object.assign({}, S.hooks, { newRow: () => Object.assign(nr(), ({ '교과서': { kind: '교과서' }, '프로그램': { bk: '프로그램', unit: 'n강' } })[tab()] || {}) }),
      aside: Object.assign({}, S.aside, { tabs: (r) => ['정보', this.libUnitTab(r), '사용 클래스'].concat(r && isP(r) ? [] : ['관련 자료']) }) }); }
  libSpec(P) { return ({
    noun: P.noun, unit: P.unit, tn: P.tn, infoCard: P.infoCard || undefined, aside: { label: P.noun + ' 상세 서랍', tabs: ['정보', this.libUnitTab(), '사용 클래스'].concat(this.libWhich() === 'pgm' ? [] : ['관련 자료']), em: (r, c, tab) => (tab === this.libUnitTab(r) ? this.libUnitEm(r) : tab === '관련 자료' ? this.libRelMatEm(r) : tab === '사용 클래스' ? this.zoneEm(r, 'emLbC', [{ t: '사용 클래스', at: '#/라이브러리/진도', f: ['교재', '이다', r.name], rows: () => this.scrAdd('prog').filter((x) => x.book === r.name), line: (x) => ({ t: x.name, s: [x.unit, x.status].filter(Boolean).join(' · ') }), none: '이 교재로 진도를 나가는 클래스가 없습니다' }]) : null),   /* 사용 클래스 탭 = 진도 메뉴를 이 교재로 거른 것(타고다니기 지도 261213) — 정보 탭 '사용 클래스' 칸과 같은 원천(libClsUse) */ head: (r) => ({ info: [r.subject, r.grade, r.pub] }) },   // 보조창 = 공용 틀 · 배지는 상태 열(badge) 색
    stChips: { vals: ['사용 중', '보관'], now: ['사용 중'], view: P.noun, label: '상태' },   /* 상태는 탭이 아니라 칩(결정 R1) */
    view: 0, baseView: 0, baseTab: this.libBase().baseTab, baseAlt: this.libBase().baseAlt, cardAr: 2, cardLnOut: true,   // 처음 보기 = 표(대표 261221 Q36 — 카드는 보기 전환, 교과서 · 프로그램 단독 화면도 같음 5-5) · 표지 = 세로 3:4(책)
    tabs: [
      { label: '사용 중', status: '사용 중', color: this.optBy('초록').ink, empty: { add: true } },
      { label: '보관', status: '보관', color: this.optBy('회색').ink, empty: { how: '사용 중 교재를 줄 메뉴 [보관으로 이동]로 이동하면 여기로 옵니다', go: [{ tab: '사용 중', label: '사용 중 교재 보러 가기' }] } }],
    manual: { label: '라이브러리 매뉴얼', at: [8, 1] },
    addTip: '사용 중 탭에서 추가합니다', mvText: '사용 중 탭으로 이동해 추가합니다', cardNote: '과목 색 표지 · 최소 폭을 지키며 열 수가 맞춰짐',
    rows: () => { this.libCbUndo(); return this.libData(); },
    cover: (r) => this.subC()[r.subject],   // 카드 표지 색 = 과목 색
    hooks: {
      addRow: () => this.libAdd(), addSub: '이름 · ISBN13으로 찾아 추가(없으면 이름만으로)', wizard: (W, ctl) => this.libWizard(W, ctl), imgSet: (r, u) => this.libImg(r, u), icoSet: (r, k) => this.libIco(r, k), newRow: () => Object.assign({ subject: '', grade: '', pub: '', units: '', unit: 'n단원', cls: '', kind: '', sch: [], isbn: '', br: '', bk: '교재', status: '사용 중' }, ((P.hooks || {}).newRow || (() => ({})))()),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => this.libEdBuild(r), edCommit: () => this.libEdCommit(),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.flash('교재는 여러 권 한 번에 추가를 아직 쓰지 않습니다'), nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.subject, d.grade, d.status], boxes: [['info', '기본 정보']],
      detail: (d, on) => on.info ? [{ title: '기본 정보', rows: [['과목', d.subject], ['학년', d.grade], ['출판사', d.pub], ['전체 분량', d.units], ['사용 클래스', d.cls], ['교재 유형', d.kind], ['사용 학교', d.sch]].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [] },
    rowMenu: (r) => [{ label: r.img ? '표지 그림 변경' : '표지 그림 업로드', sub: '', d: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M8.5 9.5h.01', pick: () => this.imgPick(r) }]
      .concat(r.img ? [{ label: '표지 그림 제거', sub: '', d: 'M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14', pick: () => this.libImg(r, null) }] : [])
      .concat([{ label: r.status === '보관' ? '사용 중으로 되돌리기' : '보관으로 이동', sub: '', d: 'M21 8v13H3V8M1 3h22v5H1zM10 12h4', pick: () => this.libMove(r) }]),
    rowAct: () => {},
    cols: this.libCols(P),
    cardImg: '표지',   /* 카드 표지 그림 = 표지 칸(없으면 과목 색 표지) */
    icon: { '성격': '원본', '모양': this.libShape(), '그림': '표지' },   /* 아이콘 = 원본(사람이 고름) · 처음 모양 책 · 눌러서 다른 모양이나 표지 그림으로 */
    chart: { x: '과목' },   /* 차트 보기 처음 값: 과목별 교재 수 */
  list: { pre: '', badge: (r) => (r.status === '보관' ? ['보관', (this.optClr('기본') || [''])[0]] : null) }   /* 목록: 처음엔 앞 칸 없음(A) · 보관 교재만 배지 */
  }); }
  libCols0() { return [
      { name: '과목', type: 'sel', get: (r) => r.subject, key: 'subject', ph: '과목', opt: '과목' },
      { name: '학년', type: 'sel', get: (r) => r.grade, key: 'grade', ph: '예: 중1' },
      { name: '종류', type: 'sel', get: (r) => r.bk || '교재', key: 'bk', opt: '교재 종류', opts: () => this.optNames('교재 종류'), ph: '교재 · 프로그램' },   /* 서버 books.kind — 값은 서버 그대로(이름 바꾸지 않음). 바꾸면 줄이 교재 목록 ↔ 프로그램 목록으로 옮겨 감 */
      { name: '사용 클래스', type: 'msel', opts: () => this.libClsOpts(), get: (r) => this.libClsUse(r), key: 'cls', clsChip: true, ph: '클래스를 고르세요(여러 개 가능)' },   /* 클래스 칩(클래스 색) 다중 선택 — 값은 클래스 이름 목록(저장은 쉼표 글자) */
      { name: '전체 분량', type: 'num', get: (r) => (r.units === '' || r.units == null ? '' : this.unitText(r.units, r.unit)), key: 'units', ph: '예: 12', cardPre: '' },   /* 숫자 + 진도 단위(서버 books.units · unit) — 단위가 '단원'이면 보조창 '목차' 줄 수 = 이 숫자 */
      { name: '교재 유형', type: 'sel', get: (r) => r.kind, key: 'kind', opt: '교재 유형', opts: () => this.optNames('교재 유형'), ph: '교재 유형' },
      { name: '출판사', type: 'sel', ref: true, get: (r) => r.pub, key: 'pub', opts: () => this.libPubOpts(), ph: '출판사 이름' },
      { name: '사용 학교', type: 'msel', opts: () => this.libSchL().map((x) => ({ id: x.id, name: x.name, inUse: x.inUse !== false })), get: (r) => this.libSchGet(r), key: 'sch', ph: '예: 하다중학교, 새봄중학교' },
      { name: '교재비', type: 'text', ro: true, get: (r) => this.libFee(r), key: 'charge', ph: '교재비 항목의 금액을 읽어 보입니다 · 금액을 바꾸면 확정 전 달부터 바뀝니다(확정한 달은 그대로)' },   /* 읽기 칸 — 서버 교재비 항목(charge_items) price */
      { name: '정가', type: 'text', hide: true, get: (r) => (Number(r.price) > 0 ? Number(r.price).toLocaleString('ko-KR') + '원' : ''), key: 'price', ph: '예: 15000' },   /* 서버 books.price — 교재 추가에서 들어온 값, 표 · 보조창에서 고침 */
      { name: '진도 단위', type: 'sel', get: (r) => r.unit || 'n단원', key: 'unit', opt: '단위 목록', opts: (r) => this.libUnitOpts(r), ph: 'n쪽 · P.n · n단원 …' },   /* 값 = 설정 › 옵션 '단위 목록'(진도량) 읽기 — 서버 unit_lists progress */
      { name: '영역', type: 'text', ro: true, hide: true, get: (r) => this.libSubjCat(r, 'cat'), ph: '과목의 영역' },   /* 사용자는 '과목'만 고름(대표 261213) — 영역 · 구분은 옵션에서 과목을 따라 자동으로 읽는 읽기 칸. 옵션 시드(구분→영역→과목)가 들어오면 채워짐 */
      { name: '구분', type: 'text', ro: true, hide: true, get: (r) => this.libSubjCat(r, 'div'), ph: '교과 · 비교과' },
      { name: 'ISBN13', type: 'text', hide: true, get: (r) => r.isbn || '', key: 'isbn', ph: '978 · 979로 시작하는 13자리' },
      { name: '표지', type: 'img', get: (r) => r.img || '', key: 'img' }]; }
  libBrCol() { return { name: '관', type: 'msel', hide: true, opts: () => this.frBrNames().map((b) => ({ id: b.name, name: b.name })), get: (r) => (Array.isArray(r.br) ? r.br : String(r.br || '').split(/\s*,\s*/).filter(Boolean)), key: 'br', ph: '비우면 모든 관' }; }   /* 관 연결 — 관이 하나면 칸 없음 */
  libCols(P) { const H = {}; this.libCols0().forEach((c) => { H[c.name] = c; }); return P.cols.map((c) => H[c.name]).filter(Boolean).concat(this.frBrNames().length > 1 ? [this.libBrCol()] : []); }   /* 열 = 명세 cols 이름 · 순서(갈래가 빼고 옮긴 뒤)대로 아래 칸 모양을 고름 */
  libWhich() { return this.PS().id; }   /* 어느 화면인지 = 명세 id(lib · textbook · pgm) — 교과서 · 프로그램은 교재 저장 한 곳을 읽고 씀(textbook-extra · pgm-extra의 tb*) */
  libBase() { return this.libWhich() === 'pgm' ? { baseTab: '프로그램', baseAlt: { label: '교재', to: 'lib', first: true } } : { baseTab: '교재', baseAlt: { label: '프로그램', to: 'pgmstd' } }; }
  libShape() { return this.libWhich() === 'pgm' ? 'star' : 'book'; }
  libLx() { return this.libWhich() === 'lib' ? (this.state.lx || {}) : this.tbLx(); }   /* 교과서 · 프로그램 화면은 교재 저장(lib)을 읽고 씀 — 각 덧붙임이 이 줄을 바꿈 */
  libData() { return this.libWhich() === 'lib' ? this.libDataX(this.state.lx || {}).filter((r) => (r.bk || '교재') !== '프로그램') : this.tbRows(); }   /* 데이터 = tools/std/lib-seed.js(학교 화면도 같이 씀) */
  // ── 서버 길(입구 서버 로그인): 줄을 서버 보기 '라이브러리목록'(이름 · 종류 · 전체단원 · 단위 · 과목 · 사용 · ISBN13 · 출판사 · 유형)에서 읽고(tools/srv-rows.js), 추가 · 고치기 · 보관 · 삭제는 예시 길과 같은 창 · 같은 줄에서 알림 때 서버로 보냄(libSrvFlush).
  //   추가 = create books(+ 단원 이름 book_units — 값은 모두 글자) · 교재비 항목은 아직 안 만듦(registerBook custom이 개발 서버에서 거절됨 — 인계 문서 '서버에 필요한 것') · 고치기 = edit(이름 · 종류 · 전체단원 · 단위 · 출판사 · ISBN13 · 유형 · 과목 · 사용) · 삭제 = trash(휴지통). 학년 · 사용 클래스 · 사용 학교 · 정가 · 표지 · 아이콘 · 목차 고치기는 서버 칸 · 길이 아직 없어 보내지 않고 알림에 적음. 서버 길이 꺼져 있으면 아래는 모두 원래 그대로 ──
  srvSlice() { return '라이브러리목록'; }
  srvWatch() { return /^books/; }
  libSrvSubj() { if (this.state.libSj === undefined && !this._sjL) { this._sjL = 1; this.srvCall({ op: 'slice', name: '과목목록' }).then((r) => { this._sjL = 0; const M = {}; ((r && r.rows) || []).forEach((x) => { const n = this.srvT((x.cells || {})['이름']); if (n) M[n] = x.row; }); this.setState({ libSj: M }); }); } return this.state.libSj || {}; }
  libSrvKind(v) { return v === '프로그램' || v === '진도 프로그램' || v === '과정' ? '프로그램' : '교재'; }
  libSrvRows() { this.libSrvSubj(); return this.srvRows0().map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]), u = T('전체단원');
    return { k0: 'srv:' + x.row, name: T('이름'), subject: T('과목'), grade: '', pub: T('출판사'), units: u === '' ? '' : Number(u), unit: T('단위') || 'n단원', cls: '', kind: T('유형'), sch: [], isbn: T('ISBN13'), br: '', bk: this.libSrvKind(T('종류')), status: T('사용') === 'false' ? '보관' : '사용 중' }; }); }
  libSrvFlush(msg) {
    if (!this.srvOn() || this._libFl) return null;
    const X = this.libLx() || {}, ED = X.ed || {}, MV = X.mv || {}, DEL = X.del || {}, ADD = (X.add || []).filter((a) => a && a.nid && !DEL['nid:' + a.nid] && !DEL[a.nid]), DUP = X.dup || [], isS = (k) => String(k).indexOf('srv:') === 0;
    if (!Object.keys(ED).length && !Object.keys(MV).length && !Object.keys(DEL).length && !ADD.length && !DUP.length) return null;   /* 표지 · 아이콘만 바뀐 때 = 원래 알림(브라우저에만) */
    const base = {}; (this.state.srvRows || []).forEach((x) => { base['srv:' + x.row] = x; });
    const SJ = this.libSrvSubj(), jobs = [], steps = [], skip = [], no = (t) => { if (skip.indexOf(t) < 0) skip.push(t); }, tx = (v) => String(v == null ? '' : v).trim();
    const subj = (id, name, old) => { const sid = name ? SJ[name] : null; if (name && !sid) { no('과목(서버 과목 목록에 없는 이름)'); return; } steps.push(() => this.srvCall({ op: 'edit', src: { t: 'books', id, c: 'subject_id' }, value: sid, expect: old || null })); };
    const extra = (e) => { if (tx(e.grade)) no('학년'); if (this.libClsIds(e.cls).length) no('사용 클래스'); if ((Array.isArray(e.sch) ? e.sch : this.libSchIds(e.sch)).length) no('사용 학교'); if (this.libBrIds(e.br).length) no('관'); if ('unitNames' in e && !e.nid) no('목차'); };
    Object.keys(ED).concat(Object.keys(MV).filter((k) => !ED[k])).filter(isS).forEach((k) => { const x = base[k]; if (!x) return; const K = x.cells || {}, T = (c) => this.srvT(K[c]), e = ED[k] || {};
      const put = (col, val) => { if (K[col] && K[col].src) jobs.push({ c: K[col], col, val }); else no(col); };
      if ('name' in e && tx(e.name) && tx(e.name) !== T('이름')) put('이름', tx(e.name));
      if ('bk' in e && this.libSrvKind(e.bk) !== this.libSrvKind(T('종류'))) put('종류', this.libSrvKind(e.bk));
      if ('units' in e && tx(e.units) !== T('전체단원')) put('전체단원', tx(e.units) === '' ? null : tx(e.units));
      if ('unit' in e && tx(e.unit) && tx(e.unit) !== (T('단위') || 'n단원') && tx(e.unit).replace(/^n(?=.)/, '') !== T('단위')) put('단위', tx(e.unit).replace(/^n(?=.)/, ''));
      if ('pub' in e && tx(e.pub) !== T('출판사')) put('출판사', tx(e.pub) || null);
      if ('isbn' in e && tx(e.isbn) !== T('ISBN13')) put('ISBN13', tx(e.isbn) || null);
      if ('kind' in e && tx(e.kind) !== T('유형')) put('유형', tx(e.kind) || null);
      if ('subject' in e && tx(e.subject) !== T('과목')) subj(x.row, tx(e.subject), T('과목id'));
      if (Number(e.price) > 0) no('정가'); extra(e);
      if (MV[k]) { const on = MV[k] !== '보관'; if (on !== (T('사용') !== 'false')) put('사용', on ? 'true' : 'false'); } });
    const ids = Object.keys(DEL).filter(isS).map((k) => k.slice(4)); if (DUP.length) no('복제');
    if (ids.length) { this.setState({ srvRows: (this.state.srvRows || []).filter((x) => ids.indexOf(String(x.row)) < 0) }); steps.push(() => this.srvCall({ op: 'trash', items: ids.map((id) => ({ t: 'books', id })) })); }
    const done = {}, U = (u) => { u = tx(u); return u.indexOf('n') === 0 && u.length > 1 ? u.slice(1) : u; };   /* 단위: 화면 'n단원' · 'n쪽' → 서버 '단원' · '쪽' */
    ADD.forEach((a0) => { const a = Object.assign({}, a0, ED[a0.nid] || {}, MV[a0.nid] ? { status: MV[a0.nid] } : {}), nm = tx(a.name); if (!nm) return; extra(a);
      const names = (a.unitNames || []).map(tx).filter(Boolean), v = { title: nm, kind: this.libSrvKind(a.bk) }, u = U(a.unit), sj = tx(a.subject);
      if (tx(a.isbn)) v.isbn13 = tx(a.isbn); if (tx(a.pub)) v.publisher = tx(a.pub); if (u) v.unit = u; if (!names.length && tx(a.units) !== '') v.units = tx(a.units); if (tx(a.kind)) v.book_type = tx(a.kind); if (a.status === '보관') v.in_use = 'false';
      if (sj) { if (SJ[sj]) v.subject_id = SJ[sj]; else no('과목(서버 과목 목록에 없는 이름)'); }
      if (Number(a.charge) > 0) no('교재비 항목'); if (Number(a.price) > 0) no('정가');
      const items = [{ t: 'books', as: 'b', values: v }].concat((!u || u === '단원') ? names.map((n, i) => ({ t: 'book_units', values: { book_id: '$b', ord: String(i + 1), name: n.slice(0, 100) } })) : []);
      steps.push(() => this.srvCall({ op: 'create', items }).then((r) => { if (r && r.ok) done[a0.nid] = 1; return r; })); });
    const after = (r) => { if (r && r.ok) return; const lost = ADD.filter((x) => !done[x.nid]); if (!lost.length) return; const L = JSON.parse(JSON.stringify(this.libLx() || {})); L.add = (L.add || []).concat(lost); this.setState({ lx: L }); };   /* 만들기가 거절되면 적은 줄을 새 줄로 되돌려 둠(다음 저장 때 다시 보냄) */
    const L2 = Object.assign({}, X, { ed: {}, mv: {}, del: {}, dup: [], add: [] }), tail = skip.length ? ' · ' + skip.join(' · ') + ' 값은 아직 서버에 저장하지 않습니다' : '';
    if (!jobs.length && !steps.length) { this.setState({ lx: L2 }); return { t: skip.length ? skip.join(' · ') + ' 값은 아직 서버에 저장하지 않습니다' : msg, undo: null }; }
    this._libFl = 1;
    try { this.setState({ lx: L2 }); this.srvEdits(jobs, (msg || '서버에 저장했습니다') + tail, steps, after); } finally { this._libFl = 0; }
    return { undo: null };
  }
  static { this.srvWrap({ libData0() { return this.libSrvRows(); }, libCat() { return []; }, libClsL() { return []; }, noticeHook(o, t, undo) { return (String(t || '').indexOf('저장하지 못했습니다') === 0 ? null : this.libSrvFlush(t)) || o.call(this, t, undo); }, renderVals(o) { return this.srvEmpty(o.call(this)); } }); }
  // 아이콘 고르기(공용 표 hooks.icoSet — 'book' 같은 모양 이름 · 'img' 표지 그림 · '' 처음 모양) · 되돌리기 가능
  libIco(r, k) { const S = this.state, before = JSON.parse(JSON.stringify(this.libLx())), LX = JSON.parse(JSON.stringify(this.libLx())), key = this.rowKey(r); LX.ico = Object.assign({}, LX.ico || {});
    if (k) LX.ico[key] = k; else delete LX.ico[key]; this.setState({ lx: LX }); this.notice((r.name || '교재') + ' 아이콘을 변경했습니다', before); }
  // 표지 그림 넣기 · 빼기(공용 표 hooks.imgSet — 그림은 공용 표가 줄여서 넘김) · 되돌리기 가능
  libImg(r, u) { const S = this.state, before = JSON.parse(JSON.stringify(this.libLx())), LX = JSON.parse(JSON.stringify(this.libLx())), k = this.rowKey(r); LX.img = Object.assign({}, LX.img || {});
    if (u) LX.img[k] = u; else delete LX.img[k]; this.setState({ lx: LX, mm: null }); this.notice((r.name || '교재') + ' 표지 그림을 ' + (u ? (r.img ? '변경했습니다' : '업로드했습니다') : '뺐습니다'), before); }
  // 이름만으로 추가 = 검색이 안 될 때(결과 0 · 도서관 키 없음 · 연결 끊김) 적은 이름 그대로 사용 중 탭에 한 줄 넣고 창을 닫음 — 과목 · 단원 · 반 배정은 표 · 보조창에서(새 줄 기본값 = 명세 newRow)
  // 알림 글의 이름 = 화면 이름(교재 · 교과서 · 프로그램) + 을/를
  libNounO() { const n = this.SPEC().noun || '교재'; return n + this.josa(n, '을', '를'); }
  // 반 배정(공용 저장 hada-v3-cb)도 되돌리기에 — 알림 꾸러미에 배정 전 목록을 싣고(undoPut), 되돌리면 rows() 첫 줄에서 꺼내 되씀(undoTake)
  noticeHook(t, undo) { const L = this._cbPend; this._cbPend = null; return this.undoPut(undo, '__cb', L); }
  libCbUndo() { const L = this.undoTake('__cb'); if (L) { try { localStorage.setItem('hada-v3-cb', JSON.stringify(L)); } catch (e) { } } }
  libAddName(nm) { nm = String(nm || '').trim() || '새 ' + this.SPEC().noun + ' ' + (((this.libLx()).add || []).length + 1);
    const nid = this.libPut({ name: nm, status: this.scAddStatus() || '사용 중' }, { stab: this.addAt(), wz: null }, nm + ' ' + this.libNounO() + ' 추가했습니다 · 과목 · 단원 · 반 배정은 표나 보조창에서 정합니다');
    const D = this.rows(); this.setState({ row: D.findIndex((r) => r.nid === nid), none: false, aside: true, dtab: 0 });
  }
  // 새 교재 한 줄 저장(이름만 추가 · 단계 창 등록이 같이 씀) = 새 줄 기본값(명세 newRow) 위에 값을 얹어 LX.add에 넣고, 되돌리기 알림 — 새 줄 열쇠(nid)를 돌려줌
  libPut(o, st, msg) { const S = this.state, before = JSON.parse(JSON.stringify(this.libLx())), LX = JSON.parse(JSON.stringify(this.libLx()));
    this._nseq = (this._nseq || 0) + 1; const nid = 'n-' + Date.now().toString(36) + '-' + this._nseq;
    LX.add = (LX.add || []).concat([Object.assign(this.HK().newRow(), o, { nid })]);
    this.setState(Object.assign({ lx: LX, mm: null, pop: null }, typeof st === 'function' ? st(nid) : st)); this.notice(msg, before); return nid; }
  // ○교재 추가(대표 261213 '나' 안 — 261212 "안 B" 3단 창을 바꿈) — 단추 하나 → 창 하나(공용 단계 창 wzVals). 이름 칸 하나로 검색: 라이브러리 → 바깥 검색 순. 바깥 결과를 고르면 '확인' 한 단계(채운 값 · 교재비 · 반 배정)에서 등록, 검색이 안 되면 맨 아래 '이름으로 추가'로 바로 등록. 예시 화면이라 바깥 검색은 아래 예시 목록(서버 연결 때 searchBooks · registerBook로 바뀜 — 도서관 키 없음 · 연결 끊김도 결과 0과 같은 길)
  libCat() { return [
    { isbn: '9780000000011', title: '예시 중등수학 2-2', pub: '예시출판', price: 15000, subject: '공통수학', grade: '중2', toc: ['1. 유리수와 순환소수', '2. 식의 계산', '3. 부등식', '4. 연립방정식', '5. 일차함수', '6. 일차함수와 연립방정식'] },
    { isbn: '9780000000028', title: '예시 중등영어 독해 2', pub: '예시출판', price: 12000, subject: '독해', grade: '중2', toc: ['Unit 1. 사람과 직업', 'Unit 2. 환경', 'Unit 3. 문화', 'Unit 4. 과학과 기술', 'Unit 5. 여행'] },
    { isbn: '9780000000035', title: '예시 과학 중3 교과서', pub: '예시교육', price: 0, subject: '화학', grade: '중3', toc: ['1. 화학 반응', '2. 힘과 운동', '3. 생식과 유전', '4. 별과 우주'] }]; }
  libClsL() { const s = []; const add = (n) => { n = String(n || '').trim(); if (n && s.indexOf(n) < 0) s.push(n); };
    try { if (typeof this.clsNames === 'function') Object.values(this.clsNames()).forEach(add); } catch (e) { }   /* 클래스 화면이 공용 저장에 적어 둔 이름 표가 먼저 */
    try { this.progRowsX(this.calLx('prog')).forEach((r) => add(r.name)); } catch (e) { }
    try { this.calLxRows('clsstd').forEach((r) => add(r.name)); } catch (e) { }
    return s; }
  // 사용 클래스 = 클래스 연결 칸: 값은 클래스 이름 목록, 칩 색 = 그 클래스 색(clsColor · 클래스 화면과 같은 한 길), 순서 = 클래스 순서(옵션 순번 아님)
  libClsIds(v) { return (Array.isArray(v) ? v : String(v == null ? '' : v).split(/\s*,\s*/)).map((x) => String(x).trim()).filter(Boolean); }
  libClsOpts() { return this.libClsL().map((n) => { const ink = this.clsColor(n), m = /^#([0-9a-f]{6})$/i.exec(ink), f = (c) => Math.round(c + (255 - c) * 0.88).toString(16).padStart(2, '0'), v = m ? parseInt(m[1], 16) : 0; return { id: n, name: n, ink, bg: m ? '#' + f(v >> 16) + f((v >> 8) & 255) + f(v & 255) : this.optBy('파랑').bg }; }); }
  libAdd() { this.setState({ wz: { id: 'lib', step: 0, q: '', ran: false, src: '', vals: {}, cls: [] }, mm: null, pop: null }); }
  libWzAt() { const c = this.state.stab || 0; return c > 0 ? c : (this.SPEC().chartFirst ? 1 : 0); }   /* 현황 탭이 맨 앞(0)이라 줄 탭은 1부터 — 지금 줄 탭에 있으면 그대로 */
  libWzOpen(nid) { const at = this.libWzAt(); this.setState({ wz: null, stab: at, mm: null, pop: null }); const i = this.rows().findIndex((r) => r.nid === nid); if (i >= 0) this.setState({ row: i, none: false, aside: true, dtab: 0 }); }
  libWzVals(W) { const v = Object.assign({}, W.vals || {}); const price = v.price === '' || v.price == null ? 0 : Number(v.price) || 0;
    if (v.kind == null) v.kind = (this.HK().newRow() || {}).kind || '';   /* 교과서 화면은 유형 '교과서'가 처음 값 */
    if (v.charge == null || v.charge === '') v.charge = price > 0 ? '받음' : '안 받음'; if ((v.amount == null || v.amount === '') && price > 0 && v.charge === '받음') v.amount = String(price); return v; }
  libWzErr(v, D) { const isbn = String(v.isbn || '').replace(/-/g, '').trim(), nm = String(v.name || '').trim();
    if (!nm) return { off: '교재 이름을 적어 주세요' };
    if (isbn && !/^97[89][0-9]{10}$/.test(isbn)) return { off: 'ISBN13은 978 또는 979로 시작하는 13자리 숫자입니다', isbn: '978 · 979로 시작하는 13자리 숫자' };
    if (isbn && D.some((b) => b.isbn === isbn)) return { off: '이미 라이브러리에 있는 교재입니다(같은 ISBN13)', isbn: '이미 라이브러리에 있습니다' };
    if (v.charge === '받음' && !(Number(v.amount) > 0)) return { off: '교재비 금액을 적으세요', amount: '교재비를 받으려면 금액이 필요합니다' };
    return {}; }
  libWizard(W, ctl) {
    const D = this.libData(), set = ctl.set, steps = ['찾기', '확인'], won = (n) => Number(n).toLocaleString('ko-KR') + '원';
    if (W.step === 'done') { const R = W.res || {}, ln = [{ t: R.name + ' — 라이브러리 › ' + (this.SPEC().noun || '교재') + ' 사용 중에 들어갔습니다', dot: this.optBy('초록').dot }];
      if (R.units) ln.push({ t: '단원 이름 ' + R.units + '줄 · 전체 분량 ' + this.unitText(R.units, R.unit), dot: this.optBy('파랑').dot });
      ln.push({ t: R.charge ? '교재비 항목 ' + won(R.charge) + ' 하나를 생성했습니다' : '교재비는 받지 않습니다(청구 항목 없음)', dot: this.optBy('파랑').dot });
      ln.push({ t: R.cls.length ? R.cls.length + '개 반에 배정 — 그 반 수강생마다 진도가 \'다음\'으로 생성됩니다' : '반 배정은 건너뛰었습니다 — 나중에 클래스의 교재 칸에서 정합니다', dot: R.cls.length ? this.optBy('초록').dot : this.OPTPAL0()[4][5] });
      return { title: '등록했습니다', lines: { t: '이 등록이 일으킨 것', list: ln }, warn: R.cls.length ? '수업 첫날 진도를 \'진행 중\'으로 바꿔야 교재비가 청구에 붙습니다(진도 › 다음 줄 → 진행 중으로 시작)' : '', btns: [
        { t: '닫기', tone: 'plain', go: () => ctl.close() },
        { t: '교재 보기', tone: R.cls.length ? 'plain' : 'primary', go: () => this.libWzOpen(R.nid) }].concat(R.cls.length ? [{ t: '진도 보기', go: () => { ctl.close(); if (typeof window !== 'undefined' && window.hadaGo) window.hadaGo('prog', 5, 3); else ctl.flash('라이브러리 › 진도에서 봅니다'); } }] : []) }; }
    if (!W.step) { const q = String(W.q || '').trim(), k = q.toLowerCase().replace(/-/g, ''), hits = [];
      if (W.ran && q) { D.filter((b) => String(b.name).toLowerCase().indexOf(k) >= 0 || String(b.subject || '').toLowerCase().indexOf(k) >= 0 || (b.isbn && b.isbn === k)).slice(0, 30).forEach((b) => hits.push({ t: b.name, s: [b.subject, b.grade, b.pub].filter(Boolean).join(' · '), b: b.status === '보관' ? '보관 중' : '이미 있습니다', tone: 'gray', pick: () => { if (b.nid && b.status !== '보관') this.libWzOpen(b.nid); else ctl.flash(b.status === '보관' ? '보관 탭에 있습니다 — 줄 메뉴에서 사용 중으로 되돌리세요' : '라이브러리에서 이 교재를 찾으세요'); } }));
        this.libCat().filter((c) => c.title.toLowerCase().indexOf(k) >= 0 || c.isbn === k).forEach((c) => { if (D.some((b) => b.isbn === c.isbn)) return;
          hits.push({ t: c.title, s: [c.pub, c.price ? '정가 ' + won(c.price) : '정가 없음', '목차 ' + this.unitText(c.toc.length, 'n단원')].join(' · '), b: '바깥 검색', tone: 'blue', pick: () => set({ step: 1, src: 'found', vals: { name: c.title, pub: c.pub, subject: c.subject, grade: c.grade, isbn: c.isbn, price: c.price ? String(c.price) : '', unitsT: c.toc.map((x) => this.libUnitClean(x)).join('\n') } }) }); }); }
      const isb = /^97[89][0-9]{10}$/.test(k), nmOn = W.ran && q && !isb;   /* 맨 아래 줄 = 적은 이름 그대로 추가(ISBN13만 적었으면 이름이 아니라 안 보임) */
      return { title: '교재 추가', steps, step: 0, search: { label: '교재 검색', ph: '교재명 또는 ISBN13', q: W.q || '', note: W.ran ? '' : '라이브러리에 있는 교재를 먼저, 다음에 바깥 도서 검색(국립중앙도서관 · 교보문고 · 예스24) 결과를 보여 드립니다. 찾는 책이 없으면 적은 이름만으로 추가할 수 있습니다.', hits,
        none: W.ran && q && !hits.length ? (isb ? '그 ISBN13으로 찾은 책이 없습니다 — 교재명으로 검색하면 이름만으로 추가할 수 있습니다' : '찾는 책이 없습니다 — 아래 줄을 누르면 이 이름만으로 추가합니다') : '',
        run: (x) => set({ q: String(x || ''), ran: true }), dir: nmOn ? [{ t: '\'' + q + '\'' + this.josa(q, '이라는', '라는') + ' 이름으로 추가', go: () => this.libAddName(q) }] : [] },
        btns: [{ t: '취소', tone: 'plain', go: () => ctl.close() }] }; }
    const v = this.libWzVals(W), E = this.libWzErr(v, D), units = String(v.unitsT || '').split(/\r?\n/).map((x) => x.trim()).filter(Boolean), Q = (id, label, kind, o) => Object.assign({ id, label, kind, v: v[id] }, o || {});
    const L = this.libClsL(), on = String((W.vals || {}).clsP || '').split(',').map((x) => x.trim()).filter((x) => x && L.indexOf(x) >= 0);   /* 반 고르기 = 공용 칸 종류 multi(값 = 이름을 쉼표로 이은 글, vals.clsP) */
    return { title: '교재 추가', steps, step: 1, vals: v, fields: [Q('name', '교재 이름', 'text', { req: true }), Q('pub', '출판사', 'text'), Q('subject', '과목', 'sel', { opts: [{ v: '', t: '고르세요' }].concat(this.subjNames().concat(v.subject && !this.subjNames().includes(v.subject) ? [v.subject] : []).map((x) => ({ v: x, t: x }))) }), Q('grade', '학년', 'chip', { one: true, add: true, col: '학년', ph: '예: 중2', suggest: D.map((b) => String(b.grade || '').trim()).filter((g, i, A) => g && A.indexOf(g) === i).sort((x, y) => x.localeCompare(y, 'ko')).slice(0, 8) }), Q('isbn', 'ISBN13', 'text', { ph: '978 · 979로 시작하는 13자리', err: E.isbn }), Q('price', '정가', 'num', { unit: '원' }), Q('charge', '교재비 받기', 'sel', { opts: ['받음', '안 받음'] }), Q('amount', '교재비 금액', 'num', { unit: '원', ph: '정가가 기본', err: E.amount }), Q('unitsT', '목차(한 줄에 한 단원)', 'long', { ph: '줄 수가 전체 분량이 됩니다' })].concat(L.length ? [{ id: 'clsP', label: '반 배정(여러 개 고를 수 있습니다 · 체크하면 그 반 수강생마다 진도가 \'다음\'으로 생성됩니다)', kind: 'multi', v: on.join(','), opts: L.map((n) => ({ v: n, t: n })) }] : []),
      warn: L.length ? '' : '아직 클래스가 없습니다 — 교재만 등록하고 나중에 클래스의 교재 칸에서 정합니다', off: E.off || '',
      lines: { t: '등록하면', list: [{ t: String(v.name || '').trim() + this.josa(String(v.name || '').trim(), '이', '가') + ' 라이브러리 › ' + (this.SPEC().noun || '교재') + ' 사용 중에 들어갑니다' + (units.length ? ' · 전체 분량 ' + this.unitText(units.length, 'n단원') : ''), dot: this.optBy('초록').dot }, { t: v.charge === '받음' && Number(v.amount) > 0 ? '교재비 항목 ' + won(v.amount) + ' 하나를 생성합니다' : '교재비 항목은 생성하지 않습니다', dot: this.optBy('파랑').dot }, { t: on.length ? on.length + '개 반에 반 교재로 배정됩니다' : '반 배정 없이 교재만 등록합니다', dot: on.length ? this.optBy('초록').dot : this.OPTPAL0()[4][5] }] },
      btns: [{ t: '취소', tone: 'plain', go: () => ctl.close() }, { t: '뒤로', tone: 'plain', go: () => set({ step: 0 }) }, { t: on.length ? '등록하고 ' + on.length + '개 반에 배정' : '등록', off: E.off || '', go: () => { if (!E.off) this.libWzRegister(W, v, units, on); } }] };
  }
  libWzRegister(W, v, units, cls) { const nm = String(v.name).trim(), u = units.length ? units.length : (Number(v.units) || ''), amt = v.charge === '받음' ? Number(v.amount) || 0 : 0, wz0 = this.state.wz;
    this._cbPend = cls.length ? this.cbRead() : null;   /* 반 배정 전 목록 = 되돌리기 꾸러미(noticeHook → undoPut '__cb') */
    cls.forEach((c) => this.cbSet(c, this.cbBooks(c).concat([nm])));   /* 반 교재 = 공용 저장(클래스 '교재' 칸과 같은 곳) */
    this.libPut({ name: nm, subject: v.subject || '', grade: v.grade || '', pub: v.pub || '', units: u, cls: cls.join(', '), kind: v.kind || '', sch: [], status: '사용 중', isbn: String(v.isbn || '').replace(/-/g, '').trim(), price: Number(v.price) || 0, charge: amt, unitNames: units },
      (nid) => ({ stab: this.libWzAt(), wz: Object.assign({}, wz0, { step: 'done', res: { nid, name: nm, units: units.length, charge: amt, cls } }) }), nm + ' ' + this.libNounO() + ' 추가했습니다' + (cls.length ? ' · ' + cls.length + '개 반에 배정' : '')); }
  // ●교재 추가
  libMove(r) { const S = this.state, before = JSON.parse(JSON.stringify(this.libLx())), LX = JSON.parse(JSON.stringify(this.libLx())), to = r.status === '보관' ? '사용 중' : '보관';
    LX.mv = Object.assign({}, LX.mv || {}, { [this.rowKey(r)]: to }); this.setState({ lx: LX }); this.notice(r.name + this.josa(r.name, '을', '를') + ' ' + to + (to === '보관' ? '으로' : '으로') + ' 이동했습니다', before); }
  // 칸 값(읽기) = 저장한 id 배열을 지금 학교 이름들로 바꿔 보임 — 이름이 바뀌어도 id로 이어지고, 표 칩 · 보조창 · 차트가 모두 이름으로 읽음(저장은 id 그대로)
  libSchGet(r) { const L = this.libSchL(); return this.libSchIds(r.sch).map((i) => (L.find((s) => s.id === i) || {}).name || i); }
  libEdBuild(r) { const ed = { key: this.rowKey(r), name: r.name || '', subject: r.subject || '', grade: r.grade || '', pub: r.pub || '', units: r.units == null ? '' : String(r.units), unit: r.unit || 'n단원', bk: r.bk || '교재', isbn: r.isbn || '', price: r.price ? String(r.price) : '', br: this.libBrIds(r.br), cls: this.libClsIds(r.cls), kind: r.kind || '', sch: Array.isArray(r.sch) ? r.sch.slice() : this.libSchIds(r.sch) }; ed.orig = JSON.stringify(ed); return ed; }
  libEdCommit() { const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    const before = JSON.parse(JSON.stringify(this.libLx())), LX = JSON.parse(JSON.stringify(this.libLx())), u = String(e.units || '').replace(/[^0-9]/g, '');
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: Object.assign({}, (LX.ed || {})[e.key] || {}, { name: String(e.name).trim(), subject: e.subject, grade: e.grade, pub: e.pub, units: u === '' ? '' : Number(u), unit: e.unit || 'n단원', bk: e.bk || '교재', isbn: String(e.isbn || '').replace(/[^0-9]/g, ''), br: this.libBrIds(e.br).join(', '), cls: this.libClsIds(e.cls).join(', '), kind: e.kind || '', sch: this.libSchIds(e.sch), price: Number(String(e.price || '').replace(/[^0-9]/g, '')) || 0 }) });   /* 앞서 둔 값(단원 이름 등)은 남김 */
    this.setState({ lx: LX, ed: null }); this.notice(String(e.name).trim() + ' 정보를 저장했습니다', before); }
  // 보조창 '목차' = 이 교재의 단원 이름(서버 book_units: 번호 1부터 · 이름 1~100자 · 단위가 '단원'일 때만). 줄 수 = '전체 분량' 숫자(칸을 고치면 줄이 따라 늘고 줄고, 줄을 더하거나 빼면 칸 숫자가 따라감). 이름은 교재 줄의 unitNames 에 둠
  // 보조창 단원 탭 이름 = '목차' 하나(옛 교재 '단원 목록' · 프로그램 '단계 목록' — 프로그램 변형이 이 줄을 바꿈)
  // 보조창 '관련 자료' 탭(탭설계-07, 원칙 B 탭 하나 = 관계 DB 하나): 자료(라이브러리 › 자료)를 이 교재로 거른 보기 — 자료 ↔ 교재 연결은 서버 칸이 없어 지금은 자료의 태그에 교재 이름이 든 것(임시 거름 · 이름이 바뀌면 끊김, 서버 칸이 생기면 교체).
  libRelMatEm(r) { const nm = r.name; return this.zoneEm(r, 'emLbM', [{ t: '관련 자료', at: '#/라이브러리/자료', f: ['태그', '포함', nm], unit: '건', rows: () => this.scrRows('materialstd').filter((x) => String(x['태그'] || '').split(/\s*,\s*/).indexOf(nm) >= 0), line: (x) => ({ t: x.name, s: [x['업로드자'], x['태그']].filter(Boolean).join(' · ') }), none: '이 교재 이름이 태그로 붙은 자료가 없습니다 — 자료의 태그에 교재 이름을 적으세요' }]); }
  libUnitTab() { return '목차'; }   /* 교재 · 프로그램 모두 '목차'(단원 · 차시 · 강 · 단계를 아우름, 대표 261221) */
  // 단원 이름 = 앞 번호를 뗀 이름(번호는 목록의 번호 칸이 가짐): '1. 유리수와 순환소수' · 'Unit 2. 환경' · '3단원 식' → 이름만
  libUnitClean(x) { return String(x || '').replace(/^\s*(unit|lesson|chapter)?\s*\d+\s*(단원|과|장|강)?\s*[.)·:-]?\s*/i, '').trim() || String(x || '').trim(); }
  // 사용 클래스(한 원천 — 표 칸 · 보조창 정보 · 사용 클래스 탭이 같이 읽음) = 교재에 적은 클래스 + 반 교재(클래스 '교재' 칸 · hada-v3-cb) + 진도 줄의 클래스(개별 학생 줄 포함). 서버: class_books → progresses
  libClsUse(r) { const S = this.state; if (this._cuS !== S) { this._cuS = S; const M = {}, add = (b, c) => { if (!b || !c) return; (M[b] = M[b] || []); if (M[b].indexOf(c) < 0) M[b].push(c); };
      try { this.cbRead().forEach((x) => add(x.book, x.cls)); } catch (e) { } try { this.progRowsX(this.calLx('prog')).forEach((x) => add(x.book, x.name)); } catch (e) { } this._cuM = M; }
    const own = this.libClsIds(r.cls); (this._cuM[r.name] || []).forEach((c) => { if (own.indexOf(c) < 0) own.push(c); }); return own; }
  libSubjCat(r, k) { try { const f = this.optSubjInfo; const o = f ? f.call(this, r.subject) : null; return (o && o[k]) || ''; } catch (e) { return ''; } }   /* 과목 → 영역 · 구분 자동 읽기(옵션 쪽 조회가 생기면 optSubjInfo 에 연결) */
  libBrIds(v) { return (Array.isArray(v) ? v : String(v == null ? '' : v).split(/\s*,\s*/)).map((x) => String(x).trim()).filter(Boolean); }
  libFee(r) { const c = Number(r.charge); return c > 0 ? c.toLocaleString('ko-KR') + '원' : (r.charge === 0 || r.charge === '0' ? '받지 않음' : ''); }
  /* 출판사 = 옵션 '출판사'(서버 option_items publisher 열린 목록) + 교재에 이미 적힌 출판사(저장 때 목록에 자동 추가되는 서버 동작의 화면판) */
  libPubOpts() { const o = this.optNames('출판사'), A = o.slice(); (this.libData() || []).forEach((r) => { const p = String(r.pub || '').trim(); if (p && !A.includes(p)) A.push(p); }); return A; }
  libUnitOpts(r) { const k = r ? String(r.bk || '교재') : '', L = this.optRows('단위 목록').filter((x) => (x.p === '진도량' || x.c === '진도량') && (!k || ['', '공통', k].includes(String((x.x || {})['교재 종류'] || '')))).map((x) => String(x.n)); return L.length ? L : ['n쪽', 'P.n', 'n단원', 'n문항', 'n강']; }   /* 설정 › 옵션 '단위 목록' 진도량 기본(서버 unit_lists progress 기본 쪽 · P. · 단원 · 문항 · 강) */
  libUnitRows(r) { const A = Array.isArray(r.unitNames) ? r.unitNames : [], Pg = Array.isArray(r.unitPages) ? r.unitPages : [], n = Math.max(Number(r.units) || 0, A.length); return Array.from({ length: n }, (x, i) => ({ no: i + 1, name: A[i] || '', from: (Pg[i] && Pg[i].from) || '', to: (Pg[i] && Pg[i].to) || '' })); }   /* 단원마다 이름 + 쪽 범위(서버 판 96: book_units.page_from · page_to, 보기 '단원목록' 열 시작쪽 · 끝쪽 — 정수 1 이상 · 비워도 됨 · 끝 ≥ 시작) */
  libUnitSet(pk, L) { const S = this.state, LX = JSON.parse(JSON.stringify(this.libLx())), names = L.map((x) => String(x.name || '').trim()), pages = L.map((x) => ({ from: x.from || '', to: x.to || '' })); LX.ed = Object.assign({}, LX.ed || {}, { [pk]: Object.assign({}, (LX.ed || {})[pk] || {}, { units: names.length, unitNames: names, unitPages: pages }) }); this.setState({ lx: LX }); }
  libPageText(x) { const f = x.from, t = x.to; return f && t ? f + '–' + t + '쪽' : f ? f + '쪽~' : t ? '~' + t + '쪽' : '—'; }   /* 보기 글 = '12–25쪽' · 빈 값 '—' */
  libUnitDecl(r, x, cur, uw) {   /* 단원 고치기 · 추가 창(공용 확인 창) — 이름 · 시작 쪽 · 끝 쪽 · 순서 · 지우기. 긴 글처럼 읽기 글로 보이다가 누르면 창이 열림(대표 261215) */
    const pk = this.rowKey(r), me = this, n = cur().length, isNew = !x, pn = (q) => { const t = String(q == null ? '' : q).trim(); return t === '' ? '' : /^\d+$/.test(t) ? Number(t) : NaN; };
    return (v) => { const nm = v.nm === undefined ? (x ? x.name : '') : v.nm, fr = v.fr === undefined ? (x ? x.from : '') : v.fr, to = v.to === undefined ? (x ? x.to : '') : v.to, pos = v.pos === undefined ? String(x ? x.no : n + 1) : v.pos, del = v.del === '1', F = pn(fr), T = pn(to);
      const bad = !del && (F !== '' && (isNaN(F) || F < 1) ? '시작 쪽은 1 이상 숫자로' : T !== '' && (isNaN(T) || T < 1) ? '끝 쪽은 1 이상 숫자로' : F !== '' && T !== '' && T < F ? '쪽 범위가 거꾸로 — 끝 쪽이 시작 쪽보다 작아요' : '');
      return { title: uw + (isNew ? ' 추가' : ' 고치기') + (x ? ' · ' + x.no + '번' : ''), okT: del ? '지우기' : '저장', okOff: bad, fields: [{ id: 'nm', label: uw + ' 이름', kind: 'text', v: nm }, { id: 'fr', label: '시작 쪽(비워도 됨)', kind: 'text', v: String(fr == null ? '' : fr) }, { id: 'to', label: '끝 쪽(비워도 됨)', kind: 'text', v: String(to == null ? '' : to) }, { id: 'pos', label: '순서(번호)', kind: 'text', v: pos }].concat(isNew ? [] : [{ id: 'del', label: '이 ' + uw + ' 지우기', kind: 'check', v: v.del === undefined ? '' : v.del }]),
        lnT: '이 일이 일으키는 것', lines: [{ t: del ? uw + '을(를) 지우고 아래 번호가 당겨집니다' : '저장하면 목록에 바로 보입니다' }, { t: '쪽 범위는 숫자만(예: 12 ~ 25), 비워도 됩니다' }], resultT: del ? uw + '을(를) 지웠습니다' : uw + '을(를) 저장했습니다',
        ok: (w) => { const L = cur().map((q) => Object.assign({}, q)); if (x) { const i = L.findIndex((q) => q.no === x.no); if (i < 0) return { ok: 0, fail: ['단원을 찾지 못했습니다'] }; if (del) L.splice(i, 1); else { const o = L.splice(i, 1)[0]; o.name = String((w && w.nm) || '').trim(); o.from = pn(w && w.fr); o.to = pn(w && w.to); const p = Math.min(Math.max(parseInt((w && w.pos) || '', 10) || o.no, 1), L.length + 1); L.splice(p - 1, 0, o); } } else { L.push({ no: n + 1, name: String((w && w.nm) || '').trim(), from: pn(w && w.fr), to: pn(w && w.to) }); }
          me.libUnitSet(pk, L.map((q, i) => ({ name: q.name, from: q.from, to: q.to, no: i + 1 }))); return { ok: 1, fail: [] }; } }; }; }
  libUnitEm(r) { const pk = this.rowKey(r), me = this, one = ['단원', '단계'].includes(String(r.unit || 'n단원').replace(/n/g, '')), uw = String(r.unit || 'n단원').replace(/n/g, '') === '단계' ? '단계' : '단원', cur = () => { const x = me.libData().find((y) => me.rowKey(y) === pk); return x ? me.libUnitRows(x) : []; };
    return { id: 'libunits', pk, t: uw + ' 목록', unit: uw, kinds: ['list'], rows: () => (one ? cur() : []), key: (x) => x.no, none: one ? uw + '이 없습니다 — [' + uw + ' 추가]로 넣습니다' : '진도 단위가 \'' + (r.unit || '') + '\'라 ' + uw + ' 이름을 두지 않습니다',
      line: (x) => ({ t: x.no + '  ' + (x.name || x.no + uw), s: this.libPageText(x) }),   /* 읽기 글: '1  다항식의 연산   12–25쪽' — 입력칸 없음, 줄을 누르면 창 */
      go: one ? (x) => this.openConfirm(this.libUnitDecl(r, x, cur, uw), uw + ' 고치기') : undefined,
      add: one ? { t: uw + ' 추가', go: () => this.openConfirm(this.libUnitDecl(r, null, cur, uw), uw + ' 추가') } : undefined,
      perm: { add: one, edit: false }, note: one ? '줄 수 = 전체 분량(' + this.unitText(Number(r.units) || 0, r.unit || 'n단원') + ') · 줄을 누르면 이름 · 쪽 · 순서를 고치는 창이 열립니다' : '' }; }
  // ●라이브러리
