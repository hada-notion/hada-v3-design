  // ── 테스트 보조창 `학생별` 탭: 그 클래스 수강 학생마다 점수 입력(통과 · 재시험 · 결시, 저장 hada-v3-exam-score, sub-store.js). 점수 칸 = 단추를 누르면 묻는 창(공용 숫자 입력 줄이 생기면 바꿈) ──
  // ── 과목 · 영역(대표 261213, 클래스 cls-sub와 같은 모양): 사용자는 과목만 고르고(옵션 › 과목 쓰는 값) 영역은 과목을 따라 읽기로 ──
  exCat(sub) { if (!sub) return ''; const cats = this.optNames('영역'), x = this.optRows('과목').find((y) => String(y.n) === String(sub)); if (!x) return ''; const v = [x.p, x['x:영역'], x['x:분류'], x['x:교과'], x.c].find((z) => z && cats.includes(String(z))); return v ? String(v) : ''; }
  exChip(cat) { const c = cat && (this.optRows('영역').find((y) => String(y.n) === cat) || {}).c; return (c && this.optClr(c)) || false; }
  plOptHook(n, col) {
    const P = this.PS(), sk = (P.cols.find((y) => y.name === '과목') || {}).key;
    if (n === '과목') return { opts: () => this.optNames('과목'), chip: (r) => this.exChip(this.exCat(r[col.key])), optChip: (x) => this.exChip(this.exCat(x)) };
    if (n === '영역') return { opts: () => this.optNames('영역'), chip: (r) => this.exChip(this.exCat(r[sk])), optChip: (x) => this.exChip(x) };
  }
  SPEC() { if (this._spE) return this._spE; const s = this.SPEC0(), a = s.aside, em0 = a.em; s.period = { col: '날짜', unit: 'month', label: '테스트 달' };   /* 수업 하위 = 탭 없이 날짜 전환(대표 261218) */
    const O = { id: 'examscore', t: '학생별 점수', clsCol: '대상 클래스', store: 'hada-v3-exam-score', idF: 'eid', ct: '결과', val: (x) => x.res, opts: [['통과', this.optClr('초록')[1]], ['재시험', this.optClr('주황')[1]], ['결시', this.optClr('회색')[1]]],
      sub: (x) => (x ? (x.res === '결시' ? '결시' : x.score + '점') : '입력 전'), dot: (x) => (!x ? this.optBy('회색').dot : x.res === '통과' ? this.optBy('초록').dot : x.res === '재시험' ? this.optBy('주황').dot : this.optBy('기본').dot),
      set: (key, n, v) => { if (!v) return this.sbPut('hada-v3-exam-score', 'eid', key, n, null); if (v === '결시') return this.sbPut('hada-v3-exam-score', 'eid', key, n, { score: null, res: '결시' });
        const old = this.sbGet('hada-v3-exam-score', 'eid', key, n), t = typeof window !== 'undefined' && window.prompt ? window.prompt(n + ' 점수 (0~100)', old && old.score != null ? String(old.score) : '') : null, sc = t == null ? NaN : parseFloat(t);
        if (isNaN(sc) || sc < 0 || sc > 100) return this.flash ? this.flash('0~100 사이 숫자를 입력해 주세요') : undefined; this.sbPut('hada-v3-exam-score', 'eid', key, n, { score: sc, res: sc >= 70 ? '통과' : '재시험' }); } };
    a.tabs = ['정보', '학생별']; a.tabT = (r, t) => (t === '학생별' ? '학생별 점수 ' + this.sbRead(O.store).filter((x) => String(x.eid) === String(this.rowKey(r))).length + '/' + this.sbWho(this.sbCol(r, '대상 클래스')).length : '');
    a.em = (r, c, tab) => { if (tab !== '학생별') return em0 ? em0(r, c, tab) : null; const key = String(this.rowKey(r)), E = this.sbEm(r, O);
      return Object.assign(E, { grid: { rowH: '학생', cols: [{ k: 's', h: '점수' }], val: 'num', get: (x) => (x.s && x.s.score != null ? x.s.score : ''), set: (x, k, v) => this.sbPut(O.store, O.idF, key, x.n, v === '' ? null : { score: v, res: v >= 70 ? '통과' : '재시험' }), calc: [{ h: '결과', fn: (vs, x) => (vs[0] === '' ? (x && x.s && x.s.res === '결시' ? '결시' : '') : vs[0] >= 70 ? '통과' : '재시험') }] } }); };
    const tot = (r) => this.sbWho(this.sbCol(r, '대상 클래스')).length;
    s.cols.forEach((c) => { if (c.name === '영역') { const sk = (this.PS().cols.find((y) => y.name === '과목') || {}).key; c.get = (r) => this.exCat(r[sk]); } if (c.name === '응시') c.get = (r) => this.sbRead(O.store).filter((x) => String(x.eid) === String(this.rowKey(r)) && x.score != null).length + '/' + tot(r); if (c.name === '평균') c.get = this.calcOf({ from: O.store, by: 'eid', agg: 'avg', field: 'score' }); });
    { const sk = (this.PS().cols.find((y) => y.name === '과목') || {}).key, sc = s.dash && s.dash.src && s.dash.src.self;  if (sc) sc.cols.forEach((c) => { if (c.n === '영역') c.get = (r) => this.exCat(r[sk]); }); }   /* 현황 카드도 영역를 과목에서 읽음(저장값 아님) */
    return (this._spE = s); }
