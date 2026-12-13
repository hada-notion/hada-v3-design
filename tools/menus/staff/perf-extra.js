  // ── 직원 › 강사 성과(대표 261213, 기획서 10-직원-강사성과) — 읽기만 · 숫자는 계산(저장 없음). 계산 = teacher-stats.js(teacherStats 한 길) ──
  //   왼쪽 = 강사 목록(이름순, 숫자 없음) · 오른쪽 = 줄을 누르면 보조창에 그 강사 카드(묶음 7개) · 위 기간 머리(‹ 달 ›)가 기간 · 추이 탭은 학생 수 · 매출 월별 선(6개월)
  //   순위 · 정렬 · 좋음/나쁨 색 없음 — 상태 색은 '챙길 것'(미납)만. 각 숫자 옆 회색 글 = 그 사람 지난 기간 값(보조 글).
  tpPeriod() { const ym = this.pmCur(), a = ym.split('-').map(Number), f = (n) => (n < 10 ? '0' : '') + n, from = a[0] + '-' + f(a[1]) + '-01', last = new Date(a[0], a[1], 0).getDate(), pa = new Date(a[0], a[1] - 2, 1);
    return { from, to: a[0] + '-' + f(a[1]) + '-' + f(last), pFrom: this.tsIso(pa), pTo: this.tsIso(new Date(pa.getFullYear(), pa.getMonth() + 1, 0)) }; }
  tpScope() { return this.meScope('teacher_stats.view'); }   /* 판단 한 곳 = me-extra.cjs meScope(모두 · 자기 것만 · 없음) */
  tpTeachers() { const sc = this.tpScope(), me = this.meName(); return sc === '모두' ? this.tsTeachers() : sc === '자기 것만' ? this.tsTeachers().filter((t) => t.name === me) : []; }
  srcData0() { const P = this.pmCur(); return this.tpTeachers().map((t) => ({ k0: t.id, name: t.name, status: '강사', f: { '과목': t.subj || '', '담당 반': this.clsOfTch(t.name).join(' · ') || '—', '달': P } })); }
  tpFmt(n) { return n == null ? '—' : (this.numUnit ? this.numUnit(n, '원') : Number(n).toLocaleString('ko-KR') + '원'); }
  tpBlocks(r, c) {
    const P = this.tpPeriod(), me = this.tsTeachers().find((t) => t.name === r.name); if (!me) return { secs: [] };
    const A = this.teacherStats({ from: P.from, to: P.to, staff_id: me.id }).rows[0], B = this.teacherStats({ from: P.pFrom, to: P.pTo, staff_id: me.id }).rows[0];
    const n = (v, u) => (v == null ? '—' : v + (u || '')), pv = (a, b, u) => ({ sub: b == null || b === undefined ? '' : '지난달 ' + n(b, u) });
    const row = (k, a, b, u, extra) => Object.assign({ k, v: n(a, u) }, pv(a, b, u), extra || {});
    const money = !!A.sales, mr = (k, key, u) => (money ? { k, v: this.tpFmt(A.sales[key]), sub: '지난달 ' + this.tpFmt(B.sales[key]) } : { k, v: '원장만 볼 수 있습니다' });
    const S = A.students, Sb = B.students;
    return { secs: this.asSecs([
      { title: '학생 수', rows: [row('기간 초', S.start, Sb.start, '명'), row('기간 말', S.end, Sb.end, '명'), row('신규 등록', S.added, Sb.added, '명'), row('퇴원', S.left, Sb.left, '명'), row('남은 비율', S.keepPct, Sb.keepPct, '%')] },
      { title: '매출', rows: [mr('청구 합', 'billed'), mr('수납 합', 'paid'), mr('1인당 청구', 'perStu'), mr('미납', 'unpaid')] },
      { title: '맡은 일', rows: [row('맡은 반', A.classes.length, B.classes.length, '개'), row('기간 수업 수', A.lessons, B.lessons, '회')] },
      { title: '기록', rows: [{ k: '수업 기록 입력률', v: '—' }, { k: '과제 피드백 입력률', v: '—' }] },
      { title: '출결 · 보강', rows: [{ k: '출결 입력률', v: '—' }, { k: '결석 중 보강 처리율', v: '—' }] },
      { title: '학부모 안내', rows: [{ k: '보고서 발송', v: '—' }, { k: '알림톡 발송', v: '—' }] },
      { title: '상담 · 등록', rows: [{ k: '맡은 상담', v: '—' }, { k: '신규문의 → 등록', v: '—' }] }], c) };
  }
  tpDash() {
    const T = this.tpTeachers(), M = 6, mons = (() => { const t = this.tsTrend(T[0] || { id: '', name: '' }, M); return t.map((x) => x.월); })();
    const rows = () => { const o = []; T.forEach((t) => this.tsTrend(t, M).forEach((x) => o.push({ 강사: t.name, 월: x.월, 학생: x.학생, 매출: x.매출 }))); return o; };
    const money = this.tsMoney();
    const src = { tr: { t: '강사 추이', unit: '명', cols: [{ n: '강사', k: 'text', get: (x) => x.강사 }, { n: '월', k: 'text', get: (x) => x.월 }, { n: '학생 수', k: 'num', get: (x) => x.학생 }, { n: '청구 합', k: 'num', get: (x) => x.매출 }], rows } };
    return { periods: [], grid: { gap: 16, cardH: 300 }, months: 6, groups: [], tabL: '추이', unit: '명', src, kpi: [],
      cards: [{ id: 'p1', type: 'chart', span: 2, t: '학생 수(기간 말)', sub: '재직 강사 전체 합 · 월별 · 최근 6개월', src: 'tr', x: '월', ord: mons, val: '학생 수', kinds: ['line', 'bar'], kind: 'line' }]
        .concat(money ? [{ id: 'p2', type: 'chart', span: 2, t: '매출(청구 합)', sub: '재직 강사 전체 합 · 월별 · 최근 6개월', src: 'tr', x: '월', ord: mons, val: '청구 합', kinds: ['line', 'bar'], kind: 'line' }] : []) }; }
  plPerm() { const why = this.tpScope() === '없음' ? '강사 성과를 볼 권한이 없습니다' : '강사 성과는 보기만 합니다 — 숫자는 다른 화면의 기록에서 계산됩니다'; return { make: { v: '불가', why }, edit: { v: '불가', why }, trash: { v: '불가', why }, trashKind: 'none' }; }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(); s.period = { col: '달', unit: 'month', label: '성과 달' }; s.chartTab = '추이'; s.noAll = true; s.dash = this.tpDash(); s.aside = Object.assign({}, s.aside, { blocks: (r, c) => this.tpBlocks(r, c) }); return (this._spX = s); }
