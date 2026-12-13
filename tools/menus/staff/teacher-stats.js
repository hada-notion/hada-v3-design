  // ── 강사 성과 계산 어댑터(대표 261213 · 2-3-6) — 이 파일이 '데이터 길' 한 곳 ──
  //   teacherStats({ from, to, staff_id? }) = 서버 판 teacherStats와 같은 이름 · 같은 식(강사별 학생 수 · 수업 수 · 매출 + 월별). 서버 판이 오면 이 함수 몸통만 서버 호출(srvCall)로 바꿈 — 화면(perf-extra.js)은 안 바뀜.
  //   지금(예시 데이터)은 공용 함수로 계산: 담당 반 = clsOfTch · 수강 줄 = enrAll · 수강 판정 = enrOnAt(서버 식) · 청구 = billAll · 시간표 = ttRows. 저장 없음.
  //   값이 없는 묶음(기록 · 출결 · 학부모 안내 · 상담)은 공용 집계 함수가 아직 없어 null → 화면은 '—'.
  //   매출 나누기: 한 반 여러 강사면 기간 수업 수 비율, 한 명이면 100%(tsShare). 예시 데이터는 반마다 담당 강사 한 명이라 100%.
  tsIso(d) { const f = (n) => (n < 10 ? '0' : '') + n; return d.getFullYear() + '-' + f(d.getMonth() + 1) + '-' + f(d.getDate()); }
  tsAdd(iso, n) { const a = String(iso).split('-').map(Number), d = new Date(a[0], a[1] - 1, a[2] + n); return this.tsIso(d); }
  tsNorm(v) { return String(v || '').replace(/[./]/g, '-').slice(0, 10); }
  tsTeachers() { return (this.calLxRows('staffstd') || []).filter((r) => r && !r.draft && r.name && r.c0 === '강사' && (r.status || '재직') === '재직').map((r) => ({ id: this.rowKey(r), name: r.name, subj: r.c1 || '' })).sort((a, b) => String(a.name).localeCompare(String(b.name), 'ko')); }
  tsLessonN(cls, from, to) { let n = 0; const D = '일월화수목금토'; this.ttRows((y) => y.cls === cls).forEach((y) => { const a = this.tsNorm(y.from) > from ? this.tsNorm(y.from) : from, b = y.to && this.tsNorm(y.to) < to ? this.tsNorm(y.to) : to; for (let d = a; d <= b; d = this.tsAdd(d, 1)) { const p = d.split('-').map(Number); if (D[new Date(p[0], p[1] - 1, p[2]).getDay()] === String(y.day).slice(0, 1)) n++; } }); return n; }
  tsShare(cls, who, from, to) { const T = this.clsTchMap().M[cls]; if (T && T !== who) return 0; return 1; }   /* 담당 강사 한 명 = 100%. 여러 강사 = 기간 수업 수 비율(서버 teacherStats가 같은 식) */
  tsMonths(from, to) { const o = [], a = from.split('-').map(Number), b = to.split('-').map(Number), f = (n) => (n < 10 ? '0' : '') + n; let y = a[0], m = a[1]; while (y < b[0] || (y === b[0] && m <= b[1])) { o.push(y + '.' + f(m)); m++; if (m > 12) { m = 1; y++; } } return o; }
  tsOne(t, from, to, money) {
    const CL = this.clsOfTch(t.name), SM = this.stuStMap(), hold = (x) => SM[String(x.stu == null ? '' : x.stu).split('⁣')[0].trim()] === '등록 보류', E = this.enrAll().filter((x) => CL.indexOf(x.cls) >= 0);
    const on = (d) => { const S = {}; E.forEach((x) => { if (this.enrOnAt(x.s, x.e, x.pz, hold(x), d)) S[x.stu] = 1; }); return S; };
    const s0 = on(this.tsAdd(from, -1)), s1 = on(to), inR = (v) => { const d = this.tsNorm(v); return d && d >= from && d <= to; };
    const nw = {}, gone = {}; E.forEach((x) => { if (inR(x.s)) nw[x.stu] = 1; if (inR(x.e)) gone[x.stu] = 1; });
    Object.keys(gone).forEach((k) => { if (s1[k]) delete gone[k]; });   /* 반 이동 = 같은 강사 다른 반에 남아 있으면 퇴원 아님 */
    const n0 = Object.keys(s0).length, keep = Object.keys(s0).filter((k) => s1[k]).length;
    let billed = 0, paid = 0, unpaid = 0, unN = 0; const M = this.tsMonths(from, to);
    this.billAll().forEach((b) => { if (CL.indexOf(b.cls) < 0 || M.indexOf(String(b.mon || '').replace(/-/g, '.').slice(0, 7)) < 0) return; const v = this.billStView(b.st); if (v === '청구 전' || v === '취소') return; const sh = this.tsShare(b.cls, t.name, from, to), amt = Number(b.amt) || 0; billed += amt * sh; paid += (v === '완납' ? amt : Number(b.got) || 0) * sh; if (v === '미납') { unpaid += this.billLeft(b) * sh; unN++; } });
    const out = { staff_id: t.id, name: t.name, subj: t.subj, classes: CL, students: { start: n0, end: Object.keys(s1).length, added: Object.keys(nw).length, left: Object.keys(gone).length, keepPct: n0 ? Math.round(keep * 100 / n0) : null }, lessons: CL.reduce((a, c) => a + this.tsLessonN(c, from, to), 0), records: null, attend: null, notify: null, consult: null };
    out.sales = money ? { billed: Math.round(billed), paid: Math.round(paid), perStu: out.students.end ? Math.round(billed / out.students.end) : 0, unpaid: Math.round(unpaid), unpaidN: unN } : null;   /* 매출은 원장 이상만 답에 넣음(서버와 같게) */
    return out;
  }
  // 입력 { from, to, staff_id? } (YYYY-MM-DD) · 출력 { rows: 강사별 줄, months: 월별(6 · 12개월 추이용) } — 서버 판이 오면 이 함수만 서버 호출로
  teacherStats(q) {
    const money = this.tsMoney(), T = this.tsTeachers().filter((t) => !q.staff_id || t.id === q.staff_id);
    return { rows: T.map((t) => this.tsOne(t, q.from, q.to, money)) };
  }
  tsMoney() { return this.meName() === '강하다' || !!(this.srvOn && this.srvOn() && this.srvMe().master); }   /* 원장(마스터)만 매출 숫자 — 예시 데이터는 지금 사용자(원장 강하다) */
  tsTrend(t, n) { const T0 = new Date(this.today() + 'T00:00:00'), money = this.tsMoney(), o = [], f2 = (x) => (x < 10 ? '0' : '') + x; for (let i = n - 1; i >= 0; i--) { const a = new Date(T0.getFullYear(), T0.getMonth() - i, 1), b = new Date(a.getFullYear(), a.getMonth() + 1, 0), r = this.teacherStats({ from: this.tsIso(a), to: this.tsIso(b), staff_id: t.id }).rows[0]; o.push({ 월: (a.getMonth() + 1) + '월', 학생: r ? r.students.end : 0, 매출: r && r.sales ? r.sales.billed : 0 }); } return o; }
  tsMonthP(ym) { const a = String(ym).replace(/[./]/g, '-').split('-').map(Number), f = (n) => (n < 10 ? '0' : '') + n, from = a[0] + '-' + f(a[1]) + '-01', last = new Date(a[0], a[1], 0).getDate(), pa = new Date(a[0], a[1] - 2, 1);   /* 달 → 기간(이번 · 지난달) */
    return { from, to: a[0] + '-' + f(a[1]) + '-' + f(last), pFrom: this.tsIso(pa), pTo: this.tsIso(new Date(pa.getFullYear(), pa.getMonth() + 1, 0)) }; }
  tpFmt(n) { return n == null ? '—' : (this.numUnit ? this.numUnit(n, '원') : Number(n).toLocaleString('ko-KR') + '원'); }
  tpCard(name, P, c) {   /* 강사 성과 카드(묶음 7개) 한 곳 — 강사 성과 보조창(tpBlocks)과 직원 보조창 · 개별 페이지 '성과' 탭(stPerfBlocks)이 같이 부름 */
    const me = this.tsTeachers().find((t) => t.name === name); if (!me) return { secs: [] };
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
