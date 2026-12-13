  // ── 직원 › 강사 성과(대표 261213, 기획서 10-직원-강사성과) — 읽기만 · 숫자는 계산(저장 없음). 계산 = teacher-stats.js(teacherStats 한 길) ──
  //   왼쪽 = 강사 목록(이름순, 숫자 없음) · 오른쪽 = 줄을 누르면 보조창에 그 강사 카드(묶음 7개) · 위 기간 머리(‹ 달 ›)가 기간 · 추이 탭은 학생 수 · 매출 월별 선(6개월)
  //   순위 · 정렬 · 좋음/나쁨 색 없음 — 상태 색은 '챙길 것'(미납)만. 각 숫자 옆 회색 글 = 그 사람 지난 기간 값(보조 글).
  tpPeriod() { return this.tsMonthP(this.pmCur()); }
  tpScope() { return this.meScope('teacher_stats_view', 'teacher_stats_own'); }   /* 판단 한 곳 = me-extra.cjs meScope(모두 · 자기 것만 · 없음) */
  tpTeachers() { const sc = this.tpScope(), me = this.meName(); return sc === '모두' ? this.tsTeachers() : sc === '자기 것만' ? this.tsTeachers().filter((t) => t.name === me) : []; }
  srcData0() { const P = this.pmCur(); return this.tpTeachers().map((t) => ({ k0: t.id, name: t.name, status: '강사', f: { '과목': t.subj || '', '담당 반': this.clsOfTch(t.name).join(' · ') || '—', '달': P } })); }
  tpBlocks(r, c) { return this.tpCard(r.name, this.tpPeriod(), c); }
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
