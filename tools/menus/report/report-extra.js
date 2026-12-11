  // ── 보고·안내 덧붙임(대표 261211 "주간·월간 보고서가 한 메뉴 — 탭으로, 주간 단위 추가, 일일 학습보고서도"): 탭 = 주간 · 월간(일일은 수업 기록이 원본, 대표 261211 폐지), 기간 머리 단위가 탭마다 다름(‹ 2026년 12월 2주 (12.7~12.13) ›)
  //   진행(작성 중 · 확인 대기 · 발송됨)은 탭이 아니라 열 — 칩 색은 이름으로(optClr). 기간 열 값 = 일 '2026.12.11' · 주 '2026.12.07~12.13' · 월 '2026.12'
  rpSt() { return { '작성 중': '회색', '확인 대기': '주황', '발송됨': '초록' }; }
  plOpts(a) { return a === '진행' ? Object.keys(this.rpSt()) : null; }
  plColX(n) { if (n !== '진행') return null; const k = (this.PS().cols.find((y) => y.name === n) || {}).key; return { chip: (r) => this.optClr(this.rpSt()[r[k]] || '회색') || false, optChip: (x) => this.optClr(this.rpSt()[x] || '회색') }; }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0();
    s.period = { col: '기간', unit: 'month', units: { '일간': 'day', '주간': 'week', '월간': 'month' }, label: '보고 기간' };
    s.chartTab = '보고 현황'; s.chartFirst = true; s.dash = this.rpRepDash();
    return (this._spX = this.rpSendWrap(s, (r) => this.rpRepSend(r))); }
  // 보고 현황 대시보드: 진행 단계 · 작성자별 · 보낼 차례(확인 대기) · 아직 쓰는 중(작성 중). 질문 = 안 쓴 것은 · 보낼 차례는 · 단계별로 얼마나
  rpRepDash() { const K = {}; this.PS().cols.forEach((c) => { K[c.name] = c.key; }); const g = (n) => (r) => r[K[n]] || '';
    const ln = (dot, st) => ({ type: 'list', grp: 0, src: 'rp', where: { 진행: st }, line: { t: '{학생}', s: '{종류} · {기간}', b: '{작성자}', dot }, cols: [{ h: '학생', col: '학생' }, { h: '기간', col: '기간' }, { h: '작성자', col: '작성자' }] });
    return this.rpDash({ t: '보고서', unit: '건', tab: '보고 현황',
      cols: [{ n: '학생', k: 'opt', get: g('학생') }, { n: '종류', k: 'opt', get: (r) => r.status }, { n: '진행', k: 'opt', get: g('진행') }, { n: '작성자', k: 'opt', get: g('작성자') }, { n: '기간', k: 'text', get: g('기간') }],
      kpi: (cnt) => [{ t: '전체', u: '건', now: cnt() }, { t: '작성 중', u: '건', now: cnt({ 진행: '작성 중' }), sub: '아직 쓰는 중', subZero: '모두 썼어요', drill: true }, { t: '확인 대기', u: '건', ink: '#9B5A00', now: cnt({ 진행: '확인 대기' }), sub: '보낼 차례', subZero: '보낼 차례 없음', drill: true }, { t: '발송됨', u: '건', ink: '#1E6B3A', now: cnt({ 진행: '발송됨' }), drill: true }],
      cards: [
        { id: 'r1', grp: 0, span: 2, t: '진행 단계별', sub: '건', x: '진행', src: 'rp', kinds: ['hbar', 'pie'], kind: 'hbar' },
        { id: 'r2', grp: 0, span: 2, t: '작성자별', sub: '건', x: '작성자', src: 'rp', kinds: ['bar', 'hbar'], kind: 'bar' },
        Object.assign(ln('#C9831A', '확인 대기'), { id: 'r3', span: 2, t: '보낼 차례', sub: '{n}건 · 확인 대기', none: '보낼 차례인 보고서가 없습니다' }),
        Object.assign(ln('#B9B6AC', '작성 중'), { id: 'r4', span: 2, t: '쓰는 중', sub: '{n}건', none: '쓰는 중인 보고서가 없습니다' })] }); }
  // 보고서 발송: 확인 대기에서 보냄(작성 중은 비활성 이유), 보내면 진행 = 발송됨 · 발송일 = 오늘
  rpRepSend(r) { const stu = r[this.rpK('학생')], st = r[this.rpK('진행')]; if (!stu) return null;
    const body = stu + ' 학부모님께\n' + (r[this.rpK('기간')] || '') + ' ' + r.status + ' 보고서입니다.\n\n' + (r[this.rpK('내용')] || '');
    return { kind: '보고서 안내', source: '보고서:' + this.rowKey(r), to: [{ name: stu + ' 학부모', tel: this.rpTel(stu) }], body, enabled: this.rpNotifOn('보고서 안내'),
      off: st === '작성 중' ? '확인 대기로 바꾼 뒤 보낼 수 있어요' : '',
      onSent: () => this.rpSet(r, { [this.rpK('진행')]: '발송됨', [this.rpK('발송일')]: this.rpToday() }) }; }
