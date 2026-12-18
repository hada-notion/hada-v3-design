  // ── 보고·안내 덧붙임(대표 261211 "주간·월간 보고서가 한 메뉴 — 탭으로, 주간 단위 추가, 일일 학습보고서도"): 탭 = 주간 · 월간(일일은 학습기록이 원본, 대표 261211 폐지), 기간 머리 단위가 탭마다 다름(‹ 2026년 12월 2주 (12.7~12.13) ›)
  //   진행(작성 중 · 확인 대기 · 발송 완료)은 탭이 아니라 열 — 칩 색은 이름으로(optClr). 기간 열 값 = 일 '2026.12.11' · 주 '2026.12.07~12.13' · 월 '2026.12'
  rpSt() { return { '작성 중': '회색', '확인 대기': '주황', '발송 완료': '초록' }; }
  plOpts(a) { return a === '진행' ? Object.keys(this.rpSt()) : null; }
  plColX(n) { if (n !== '진행') return null; const k = (this.PS().cols.find((y) => y.name === n) || {}).key; return { chip: (r) => this.optClr(this.rpSt()[r[k]] || '회색') || false, optChip: (x) => this.optClr(this.rpSt()[x] || '회색') }; }
  // 입력 격자(공용 표 P3, 261212): 내용(한마디)을 표 칸에서 바로 고침 — 저장은 그 줄 고친 값(rpSet), 비우면 「한마디 없음」 경고가 확인 창에 다시 뜸. 보낸 줄(발송 완료)은 고치지 않음
  plInputCols() { return { '내용': { set: (r, v) => { if (r[this.rpK('진행')] === '발송 완료') throw new Error('보낸 보고서는 고칠 수 없습니다'); this.rpSet(r, { [this.rpK('내용')]: v }); return (r[this.rpK('학생')] || r.name || '') + ' 한마디 저장했습니다'; } } }; }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0();
    s.period = { col: '기간', unit: 'month', units: { '일간': 'day', '주간': 'week', '월간': 'month' }, label: '보고 기간', now: (u) => { const d = new Date(); if (u === 'week') d.setDate(d.getDate() - 7); else if (u === 'month') d.setMonth(d.getMonth() - 1, 1); return d; } };   /* 탭별 기본 기간: 일간 오늘 · 주간 지난 주 · 월간 지난 달(주가 끝난 뒤 보내므로, 표 세션 b330c74ff) */
    s.dash = this.rpRepDash();   /* 보고안내 하위 = 탭 없이 날짜 전환(대표 261218): 현황 탭 · 일간 · 주간 · 월간 탭을 한 보기 '보고서'로 — 종류는 칩, 기간 머리 = 달 */
    s.period = { col: '기간', unit: 'month', label: '보고 달' }; s.stChips = { vals: ['일간', '주간', '월간'], now: ['일간', '주간', '월간'], view: '보고서', label: '종류' };
    s.condChips = [{ id: 'nonote', label: '한마디 없음', test: (r) => !r[this.rpK('내용')] }, { id: 'tosend', label: '보낼 것', test: (r) => r[this.rpK('진행')] === '확인 대기' }];
    s.bulk = [this.rpBulk('알림톡 발송', (r) => r[this.rpK('진행')] === '확인 대기', (r) => this.rpRepSend(r), (L) => this.rpSetEdMany(L, { [this.rpK('진행')]: '발송 완료', [this.rpK('발송일')]: this.rpToday() }), (rows) => (rows || []).map((r) => this.rpRepKind(r)))];
    return (this._spX = this.rpSendWrap(s, (r) => this.rpRepSend(r))); }
  // 보고 현황 대시보드: 진행 단계 · 작성자별 · 보낼 차례(확인 대기) · 아직 쓰는 중(작성 중). 질문 = 안 쓴 것은 · 보낼 차례는 · 단계별로 얼마나
  rpRepDash() { const K = {}; this.PS().cols.forEach((c) => { K[c.name] = c.key; }); const g = (n) => (r) => r[K[n]] || '';
    const ln = (dot, st) => ({ type: 'list', grp: 0, src: 'rp', where: { 진행: st }, line: { t: '{학생}', s: '{종류} · {기간}', b: '{작성자}', dot }, cols: [{ h: '학생', col: '학생' }, { h: '기간', col: '기간' }, { h: '작성자', col: '작성자' }] });
    return this.rpDash({ t: '보고서', unit: '건', tab: '보고 현황',
      cols: [{ n: '학생', k: 'opt', get: g('학생') }, { n: '종류', k: 'opt', get: (r) => r.status }, { n: '진행', k: 'opt', get: g('진행') }, { n: '작성자', k: 'opt', get: g('작성자') }, { n: '기간', k: 'text', get: g('기간') }],
      kpi: (cnt) => [{ t: '전체', u: '건', now: cnt() }, { t: '작성 중', u: '건', now: cnt({ 진행: '작성 중' }), sub: '아직 작성 중', subZero: '모두 작성했습니다', drill: true }, { t: '확인 대기', u: '건', ink: this.STONE().경고[3], now: cnt({ 진행: '확인 대기' }), sub: '보낼 차례', subZero: '보낼 차례 없음', drill: true }, { t: '발송 완료', u: '건', ink: '⟦값:초록-6⟧', now: cnt({ 진행: '발송 완료' }), drill: true }],
      cards: [
        { id: 'r1', grp: 0, span: 2, t: '진행 단계별', sub: '건', x: '진행', src: 'rp', kinds: ['hbar', 'pie'], kind: 'hbar' },
        { id: 'r2', grp: 0, span: 2, t: '작성자별', sub: '건', x: '작성자', src: 'rp', kinds: ['bar', 'hbar'], kind: 'bar' },
        Object.assign(ln(this.STONE().경고[5], '확인 대기'), { id: 'r3', span: 2, t: '보낼 차례', sub: '{n}건 · 확인 대기', none: '보낼 차례인 보고서가 없습니다' }),
        Object.assign(ln(this.STONE().비활성[5], '작성 중'), { id: 'r4', span: 2, t: '작성 중', sub: '{n}건', none: '작성 중인 보고서가 없습니다' })] }); }
  // 서버 알림 구분(일간 → 일일 보고서 · 주간 → 주간 보고서 · 월간 → 월간 보고서)
  rpRepKind(r) { const u = { '일간': '일일', '주간': '주간', '월간': '월간' }[r.status]; return u ? u + ' 보고서' : '보고서'; }
  // 보고서 발송: 확인 대기에서 보냄(작성 중은 비활성 이유), 보내면 진행 = 발송 완료 · 발송일 = 오늘
  rpRepSend(r) { const stu = r[this.rpK('학생')], st = r[this.rpK('진행')]; if (!stu) return null;
    const body = stu + ' 학부모님께\n' + (r[this.rpK('기간')] || '') + ' ' + r.status + ' 보고서입니다.\n\n' + (r[this.rpK('내용')] || '');
    return { kind: '보고서 안내', source: '보고서:' + this.rowKey(r), to: [{ name: stu + ' 학부모', tel: this.rpTel(stu), warn: r[this.rpK('내용')] ? '' : '한마디 없음' }], body, enabled: this.rpNotifOn(this.rpRepKind(r)), max: 100,
      off: st === '작성 중' ? '확인 대기로 바꾼 뒤 발송할 수 있습니다' : '',
      onSent: () => this.rpSet(r, { [this.rpK('진행')]: '발송 완료', [this.rpK('발송일')]: this.rpToday() }) }; }
