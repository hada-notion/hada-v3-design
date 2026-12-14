  // ── 홈 › 캘린더 덧붙임(대표 261212 "전체 공용 캘린더, 보기 전용 — 사실상 이전 운영 일정 캘린더를 그대로 넘겨받음") ──
  //   바탕 = 운영 › 운영일정(SchedStd = ops/sched-block.js)과 같은 캘린더 · 합치기(cal.merge) 한 벌. 이 화면은 보기만: 추가 · 수정 · 삭제 · 끌기 · 빈 곳 추가 없음(perm 불가 · noAdd · cal.move false).
  //   일정 줄은 운영일정의 저장(hada-v3-screen-cal)을 읽기만 함. 다른 출처(수업 · 상담 · 시험 · 학사일정 · 근무 · 할 일 · 휴가 · 문의)는 어댑터 calSrc_*(공용 cal-lib)가 줌. 누르면 안내창 → 원래 메뉴로 가는 단추.
  schData() {   /* 운영일정 저장을 읽기만 함(이 화면에서는 줄을 만들 · 고치지 않으므로 이 화면 자기 저장은 쓰지 않음) */
    const X = this.calLx('cal') || {}, del = X.del || {}, ED = X.ed || {}, D = this.schData0(), T = this.schToday();
    (X.add || []).forEach((a) => D.push(Object.assign({}, a))); this.dupFix(D, X);
    return D.filter((r) => !this.isDel(r, del)).map((r) => { const o = ED[this.rowKey(r)], x = o ? Object.assign({}, r, o) : r; return Object.assign({}, x, { kind: this.kindNew(x.kind, x.name), status: (x.end || x.date || T) < T ? '지난' : '다가오는' }); });
  }
  hcMerge() {
    const C = (n, f) => this.optClr(n) || f, why = '홈 캘린더는 보기만 합니다';
    return [
      { id: '수업', name: '수업', c: C('주황', [this.OPTPAL0()[3][2], this.dotPal()['주황-짙음']]), go: '수업', menu: ['수업', '수업일정'] },
      { id: '상담', name: '상담', c: ['⟦값:청록-2|글자⟧', '⟦값:청록-7|글자⟧'], go: '상담', menu: ['학생', '상담'] },
      { id: '테스트', name: '테스트', c: this.optClr('보라'), go: '테스트', menu: ['수업', '테스트'] },
      { id: '시험', name: '시험', c: this.optClr('빨강'), go: '시험성적', menu: ['학교', '시험성적'] },
      { id: '학사일정', name: '학사일정', c: this.optClr('보라'), go: '학사일정', menu: ['학교', '학사일정'] },
      { id: '할일', name: '할 일', c: C('분홍', [this.OPTPAL0()[8][2], this.dotPal()['분홍-진함']]), off: true, go: '할 일', menu: ['운영', '할 일'] },
      { id: '근무', name: '직원 근무', c: this.optClr('파랑'), off: true, go: '근무일정', menu: ['직원', '근무일정'] },
      { id: '휴가', name: '직원 휴가', c: '휴가', off: true, go: '휴가', menu: ['직원', '휴가'] },
      { id: '문의', name: '신규 문의', c: this.optClr('초록'), off: true, go: '신규문의', menu: ['학생', '신규문의'] }];
  }
  SPEC() { if (this._spH) return this._spH; const s = this.SPEC0(), why = '홈 캘린더는 보기만 합니다 — 일정은 운영 › 운영일정에서 추가하고 수정합니다', go = { label: '운영일정으로 가기', menu: ['운영', '운영일정'] };
    s.perm = { make: { v: '불가', why, go }, edit: { v: '불가', why, go }, trash: { v: '불가', why, go }, trashKind: 'none' };
    s.add = Object.assign({}, s.add, { no: why }); s.addTip = ''; s.mvText = '';
    s.cal = Object.assign({}, s.cal, { move: false, view: 2, views: ['월간', '주간'], top: { name: '운영일정', c: this.optClr('파랑').concat(this.dotPal()['파랑-분류']) }, merge: this.hcMerge() });
    s.cols = (s.cols || []).concat([   /* 학생 칸 2(서버 판 84 통합캘린더 줄 `student` = 학생 id · 학생에 매인 줄만 — 표에서는 숨김 · 개별 페이지 일정 탭이 이 학생 id로 거름, 이 화면은 칸과 원천 calStuLines까지) */
      { name: '학생', hide: true, type: 'msel', key: 'stuNames', ph: '학생 이름 목록', opts: () => this.calStuOpts(), get: (r) => (r && r.stuNames) || [] },   /* 표시용 이름 목록 — 거르기 '이다' = 목록 안에 그 이름이 있으면 맞음 */
      { name: '학생id', hide: true, type: 'sel', person: true, link: '학생', many: true, key: 'student', ph: '학생(여럿 가능)', get: (r) => [].concat((r && r.student) || []).join(', ') }]);
    s.manual = null; s.rowMenu = () => []; s.rowAct = () => {};
    return (this._spH = s); }
