  // ○일정 — 표준 캘린더 페이지(261209 공통틀표): 기본 틀 + 공용 표(처음 보기 = 캘린더 · 월간) + 일정 명세. 데이터 = 예시 + 브라우저 저장(lx)
  /* 일정 기록 탭 = 공용 편집기(읽기 · 편집 · 저장 · 취소, 대표 261211) — 본문은 ed[열쇠].memo(서버 판 = 일정 기록 줄) */
  schDocBlock(r) { const HD = typeof window !== 'undefined' && window.HadaDocMd, key = this.rowKey(r), md = String(r.memo || '');
    if (this._sdKey !== key) { this._sdKey = key; this._sdJson = HD ? JSON.stringify(HD.fromMd(md)) : JSON.stringify([{ t: 'p', h: md }]); }
    const save = (m) => { const S = this.state, LX = JSON.parse(JSON.stringify(S.lx || {})); LX.ed = Object.assign({}, LX.ed || {}); LX.ed[key] = Object.assign({}, LX.ed[key] || {}, { memo: m }); this.setState({ lx: LX }); };
    return { doc: { v: this._sdJson, ph: '일정 기록을 적어 보세요 — / 블록 · **굵게** · - 목록', label: (r.name || '일정') + ' 기록',
      change: (e) => { const B = e && e.detail && e.detail.value; if (!B || !HD) return; this._sdJson = JSON.stringify(B); const m = HD.toMd(B); clearTimeout(this._sdT); this._sdT = setTimeout(() => { if (m !== String(r.memo || '')) save(m); }, 600); } } }; }
  SPEC() { return this._spec || (this._spec = {
    noun: '일정', unit: '개', tn: '일정', aside: { label: '일정 상세 서랍', tabs: ['정보', '기록', '같은 달'], em: (r, c, tab) => (tab === '같은 달' ? this.schEm(r) : null), head: (r) => ({ info: [r.kind, r.date + (r.end ? ' – ' + r.end : ''), r.st ? r.st + '–' + r.et : ''] }), blocks: (r, c, tab) => tab === '기록' ? this.schDocBlock(r) : ({ secs: this.asSecs([{ title: '기본 정보', rows: this.SPEC().cols.map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })) }], c, 0) }) },   // 보조창 = 공용 틀(그림 없음)
    view: 3,   // 처음 보기 = 캘린더
    cal: { '날짜': '날짜', '끝날': '끝 날', '시작': '시작', '끝': '끝', '일시': '일시', '종류': '종류', view: 2, views: ['월간', '주간'], ov: { who: '담당자', room: true }, top: { name: '학원 일정', c: ['#E4E8F7', '#2F3F8F', this.dotPal()['파랑-분류']] }, merge: [{ id: '상담', name: '상담', c: ['#D8F0EE', '#0F6B66'], go: '상담', menu: ['학생', '상담'] }, { id: '테스트', name: '테스트', c: (this.optClr('보라') || ['#EEE6F7', this.dotPal()['보라-진함']]), go: '테스트', menu: ['수업', '테스트'] }, { id: '학사', name: '학교 학사', c: (this.optClr('보라') || ['#ECE3F8', '#5B3499']), go: '학교', menu: ['시작하기', '학교'] }, { id: '수업', name: '수업', c: (this.optClr('주황') || [this.OPTPAL0()[3][2], this.dotPal()['주황-짙음']]), off: true, go: '시간표', menu: ['클래스', '시간표'] }, { id: '할일', name: '할 일', c: (this.optClr('분홍') || [this.OPTPAL0()[8][2], this.dotPal()['분홍-진함']]), off: true, go: '할 일', menu: ['운영', '할 일'] }, { id: '휴가', name: '직원 휴가', c: (this.optClr('갈색') || this.OPTPAL0()[2].slice(2, 4)), off: true, go: '근무/휴가', menu: ['직원', '근무/휴가'] }, { id: '근무', name: '직원 근무', c: this.optClr('파랑'), off: true, go: '근무일정', menu: ['직원', '근무일정'] }, { id: '수강학생', name: '수강등록·종료', c: (this.optClr('초록') || ['#DDF1E3', '#1E6B3A']), off: true, go: '수강학생', menu: ['클래스','수강학생'] }, { id: '문의', name: '신규 문의', c: (this.optClr('초록') || ['#DDF0DD', '#2F6B2F']), off: true, go: '문의', menu: ['학생', '신규문의'] }] },   /* 캘린더: 날짜 칸(필수) · 끝 날(여러 날 = 막대) · 시작 · 끝(시간 칸) · 종류(범례) · 처음 모양 = 월간 */
    noAll: false, tabs: [],   /* 탭 없음(대표 261211 · 운영 기획서) — 전체 한 칸, 지난 일정은 달 넘기기 · 필터로(캘린더는 지난 일정도 같이 봄) */
    manual: { label: '일정 매뉴얼', at: [8, 1] },
    addTip: '일정 추가', mvText: '일정을 추가합니다', cardNote: '종류 색 표지 · 최소 폭을 지키며 열 수가 맞춰짐',
    rows: () => this.schData(),
    cover: (r) => this.kindC()[r.kind],   // 색 = 종류 색(캘린더 칩 · 카드 표지 · 범례)
    hooks: {
      addRow: (init) => this.schAdd(init), newRow: () => ({ kind: '학원 행사', date: this.schToday(), end: '', st: '', et: '', place: '', who: '', status: '다가오는' }),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => this.schEdBuild(r), edCommit: () => this.schEdCommit(),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.flash('일정은 여러 개 한 번에 추가를 아직 쓰지 않습니다'), nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.kind, d.date, d.status], boxes: [['info', '기본 정보']],
      detail: (d, on) => on.info ? [{ title: '기본 정보', rows: [['종류', d.kind], ['날짜', d.date], ['끝 날', d.end], ['시간', d.st ? d.st + '–' + d.et : ''], ['장소', d.place], ['대상', d.who]].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [] },
    rowMenu: () => [],
    rowAct: () => {},
    cols: [
      { name: '종류', type: 'sel', get: (r) => r.kind, key: 'kind', ph: '종류', opts: () => { const n = this.optNames('일정 종류'); return (n.length ? n : ['학원 행사', '학원 휴원', '직원 회의', '할일']).filter((v) => v !== '상담' && v !== '테스트'); }, chip: (r) => this.kindC()[r.kind] },
      { name: '일시', type: 'date', get: (r) => this.schWhen(r), key: 'when', calOwn: true, ph: '예: 2026.12.12 14:00–15:30 · 여러 날 2026.12.07 – 12.11' },   /* 노션 날짜 속성 하나 = 시작 날 · 끝 날 · 시각(대표 261209) */
      { name: '장소', type: 'text', get: (r) => r.place, key: 'place', ph: '예: 본관 3층' },
      { name: '대상', type: 'text', get: (r) => r.who, key: 'who', ph: '예: 중등 전체' }],
    icon: { '성격': '자동', '근거': '종류', '값표': { '학원 행사': { '모양': 'flag' }, '학원 휴원': { '모양': 'book' }, '직원 회의': { '모양': 'pen' }, '할일': { '모양': 'cap' }, '상담': { '모양': 'pen' }, '테스트': { '모양': 'book' } } },   /* 아이콘 = 자동(종류 → 모양) */
    chart: { x: '일시', split: '종류', unit: 2 },   /* 차트 보기 처음 값: 달별 일정 수 · 종류로 나눔 */
  list: { pre: '일시' },   /* 목록: 앞 칸 = 일시 */
    xcols: [   /* 표에 안 보이는 칸 — 캘린더가 읽고 씀(cal 명세 이름) */
      { name: '날짜', type: 'date', get: (r) => r.date, key: 'date' }, { name: '끝 날', type: 'date', get: (r) => r.end, key: 'end' },
      { name: '시작', type: 'time', get: (r) => r.st, key: 'st' }, { name: '끝', type: 'time', get: (r) => r.et, key: 'et' }]
  }); }
  schWhen(r) {   /* 일시 글: 2026.12.09 · 2026.12.09 10:00–11:00 · 2026.12.07 – 12.11 · 2026.12.07 09:00 – 12.08 18:00 (해가 바뀌면 끝 날에 해 붙임) */
    if (!r || !r.date) return ''; const d0 = r.date, d1 = r.end && r.end !== r.date ? r.end : '', sh = (d) => (d.slice(0, 4) === d0.slice(0, 4) ? d.slice(5) : d);
    if (!d1) return d0 + (r.st ? ' ' + r.st + (r.et ? '–' + r.et : '') : ''); return d0 + (r.st ? ' ' + r.st : '') + ' – ' + sh(d1) + (r.et ? ' ' + r.et : ''); }
  schParse(t, base) {   /* 일시 글 → {date, end, st, et}. 날짜가 없으면 null(수정하지 않음) */
    const s = String(t || ''), f2 = (n) => (+n < 10 ? '0' : '') + (+n), D = [], re = /(?:([0-9]{4})[./-])?([0-9]{1,2})[./-]([0-9]{1,2})(?![:0-9])/g; let m;
    while ((m = re.exec(s))) { const y = m[1] || (D[0] ? D[0].slice(0, 4) : String(base && base.date ? base.date.slice(0, 4) : new Date().getFullYear())); let d = y + '.' + f2(m[2]) + '.' + f2(m[3]); if (!m[1] && D[0] && d < D[0]) d = (+y + 1) + d.slice(4); D.push(d); }
    if (!D.length) return null; const T = (s.match(/[0-9]{1,2}:[0-9]{2}/g) || []).map((x) => { const [h, mi] = x.split(':'); return f2(h) + ':' + mi; });
    return { date: D[0], end: D[1] && D[1] !== D[0] ? D[1] : '', st: T[0] || '', et: T[1] || '' }; }
  kindC() { const o = { '학원 행사': (this.optClr('파랑') || ['#E1EAFB', '#2349A3']), '학원 휴원': (this.optClr('빨강') || ['#FBE4E1', '#B3382B']), '직원 회의': (this.optClr('노랑') || ['#FBF0CC', this.dotPal()['노랑-진함']]), '할일': (this.optClr('기본') || ['#F4F3F0', '#4A4842']), '상담': (this.optClr('초록') || ['#E2F1E7', '#1E6B3A']), '테스트': (this.optClr('보라') || ['#EEE6F7', this.dotPal()['보라-진함']]) }; this.optRows('일정 종류').forEach((x) => { const c = x.c && this.optClr(x.c); if (c) o[String(x.n)] = c; }); return o; }   /* 색 = 설정 › 옵션 '일정 종류'(값 원본 한 곳, 대표 261211) — 옵션이 비어 있으면 처음 값. 값 = 서버 학원 일정 글자(대표 261212: 학원 행사 · 학원 휴원 · 직원 회의 · 할일 · 상담 · 테스트, '기타' 없음) */
  kindNew(k, name) { const m = { '행사': '학원 행사', '학원': '학원 행사', '휴원': '학원 휴원', '회의': '직원 회의', '할 일': '할일', '기타': '할일', '학사': '학원 행사', '수업': '학원 행사' }, n = String(name || ''), A = ['학원 행사', '학원 휴원', '직원 회의', '할일', '상담', '테스트']; if (A.includes(k)) return k; if (/휴원|휴무/.test(n)) return '학원 휴원'; if (/회의/.test(n)) return '직원 회의'; return m[k] || (k ? '할일' : k); }   /* 옛 값(행사 · 휴원 · 회의 · 기타 · 학원 · 학사 · 할 일 · 수업) → 서버 6값. 학사 · 수업은 종류가 아니라 출처 표시(범례)로만 보임 */
  schToday() { const d = new Date(), f = (n) => (n < 10 ? '0' : '') + n; return d.getFullYear() + '.' + f(d.getMonth() + 1) + '.' + f(d.getDate()); }
  schData0() {
    return [
      ['강사 회의', '학원', '2026.12.09', '', '10:00', '11:00', '본관 교무실', '강사 전체'], ['중2 수학 A반 보강', '수업', '2026.12.10', '', '16:00', '17:30', '본관 2강의실', '중2 수학 A반'],
      ['겨울방학 특강 설명회', '학원', '2026.12.12', '', '14:00', '15:30', '본관 3층', '중등 학부모'],
      ['상담 주간', '학원', '2026.12.14', '2026.12.18', '', '', '상담실', '재원생 학부모'], ['2학기 성적 입력 마감', '할 일', '2026.12.16', '', '', '', '', '강사 전체'],
      ['신입생 레벨 테스트', '수업', '2026.12.19', '', '10:00', '12:00', '본관 1강의실', '신규 문의'], ['크리스마스 휴원', '학원', '2026.12.25', '', '', '', '', '전체'],
      ['송년 발표회', '학원', '2026.12.26', '', '15:00', '17:00', '본관 3층', '초 · 중등'], ['12월 리포트 발송', '할 일', '2026.12.28', '', '', '', '', '재원생'],
      ['12월 수강료 청구', '할 일', '2026.12.01', '', '', '', '', '재원생'],
      ['중1 영어 B반 보강', '수업', '2026.12.03', '', '17:00', '18:30', '본관 2강의실', '중1 영어 B반'],
      ['여름방학 특강', '학원', '2026.07.27', '2026.08.14', '', '', '본관', '중등'],
      ['추석 연휴 휴원', '학원', '2026.09.24', '2026.09.27', '', '', '', '전체']
    ].map(([name, kind, date, end, st, et, place, who]) => ({ k0: name, name, kind, date, end, st, et, place, who }));
  }
  schData() {
    const X = this.state.lx || {}, del = X.del || {}, ED = X.ed || {}, D = this.schData0(), T = this.schToday();
    (X.add || []).forEach((a) => D.push(Object.assign({}, a))); this.dupFix(D, X);   /* 사본(줄 메뉴) */
    return D.filter((r) => !this.isDel(r, del)).map((r) => { const o = ED[this.rowKey(r)], x = o ? Object.assign({}, r, o) : r; return Object.assign({}, x, { kind: this.kindNew(x.kind, x.name), status: (x.end || x.date || T) < T ? '지난' : '다가오는' }); });
  }
  // 추가 = 다가오는 탭에 '새 일정' 한 줄(오늘)을 바로 넣고 보조창을 엶
  schAdd(init) {   /* init = 캘린더 빈 곳에서 만들 때 날짜 · 시간(대표 261209) */
    const S = this.state, at = this.addAt(), LX = JSON.parse(JSON.stringify(S.lx || {})), before = JSON.parse(JSON.stringify(S.lx || {}));
    this._nseq = (this._nseq || 0) + 1; const nid = 'n-' + Date.now().toString(36) + '-' + this._nseq, n = (LX.add || []).length + 1;
    LX.add = (LX.add || []).concat([Object.assign(this.HK().newRow(), init || {}, { nid, name: '새 일정 ' + n })]);
    this.setState({ lx: LX, stab: at, mm: null, pop: null });
    const D = this.rows(); this.setState({ row: D.findIndex((r) => r.nid === nid), none: false, aside: true, dtab: 0 });
    this.notice('새 일정을 추가했습니다 · 표나 보조창에서 바로 수정합니다', before);
  }
  schEdBuild(r) { const ed = { key: this.rowKey(r), name: r.name || '', kind: r.kind || '', when: this.schWhen(r), date: r.date || '', end: r.end || '', st: r.st || '', et: r.et || '', place: r.place || '', who: r.who || '' }; ed.orig = JSON.stringify(ed); return ed; }
  schEdCommit() { const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), o = JSON.parse(e.orig || '{}'), W = e.when !== o.when ? this.schParse(e.when, e) : null, dt = W || { date: e.date, end: e.end, st: e.st, et: e.et };   /* 일시를 고쳤으면 글을 풀어 날짜 · 시간으로 */
    if (e.when !== o.when && !W) { this.setState({ ed: null }); this.flash('일시에 날짜가 없습니다 · 예: 2026.12.12 14:00–15:30'); return; }
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: { memo: ((LX.ed || {})[e.key] || {}).memo, name: String(e.name).trim(), kind: e.kind, date: dt.date, end: dt.end, st: dt.st, et: dt.et, place: e.place, who: e.who } });
    this.setState({ lx: LX, ed: null }); this.notice(String(e.name).trim() + ' 일정을 저장했습니다', before); }
  // 보조창 '같은 달' = 일정 표를 이 일정의 달로 거른 끼워 넣는 보기(작은 캘린더 · 목록), 캘린더는 이 일정 날에서 엶
  schEm(r) { const pk = this.rowKey(r), d0 = String(r.date || '').replace(/\./g, '-'), ym = d0.slice(0, 7), dd = (x) => String(x.date || '').replace(/\./g, '-'), KC = { '행사': '#2349A3', '휴원': '#B3382B', '회의': this.dotPal()['노랑-진함'], '기타': '#6B6962' };
    const L = this.schData().filter((x) => dd(x).slice(0, 7) === ym || (x.end && String(x.end || '').replace(/\./g, '-').slice(0, 7) >= ym && dd(x).slice(0, 7) <= ym)).sort((a, b) => (dd(a) < dd(b) ? -1 : 1));
    return { id: 'schmon', pk, base: d0 || undefined, t: (+ym.slice(5, 7) || '') + '월 일정', unit: '개', kinds: ['cal', 'list'], rows: () => L, key: (x) => this.rowKey(x), none: '이달 일정이 없습니다',
      line: (x) => ({ t: x.name, s: [x.kind, (+dd(x).slice(5, 7)) + '/' + (+dd(x).slice(8, 10)) + (x.end ? ' – ' + (+String(x.end || '').replace(/\./g, '-').slice(5, 7)) + '/' + (+String(x.end || '').replace(/\./g, '-').slice(8, 10)) : ''), x.st ? x.st + '–' + x.et : ''].filter(Boolean).join(' · '), dot: KC[x.kind] || '#6B6962' }),
      date: (x) => dd(x), end: (x) => (x.end ? dd({ date: x.end }) : ''), dot: (x) => KC[x.kind] || '#6B6962', leg: Object.keys(KC).map((t) => ({ t, c: KC[t] })),
      detail: (x) => [['일정', x.name], ['종류', x.kind], ['날짜', x.date + (x.end ? ' – ' + x.end : ''), !!x.em], ['시간', x.st ? x.st + '–' + x.et : ''], ['장소', x.place], ['대상', x.who]],
      add: { t: '일정 추가', go: () => this.emAdd('schmon', pk, { date: r.date, kind: r.kind }) }, perm: { add: true, edit: true }, note: '여러 날 일정은 막대로 이어집니다.' }; }
  // ●일정
