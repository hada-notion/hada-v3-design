  // ── 홈 › 캘린더 덧붙임(대표 261212 "전체 공용 캘린더, 보기 전용 — 사실상 이전 운영 일정 캘린더를 그대로 넘겨받음") ──
  //   바탕 = 운영 › 운영일정(SchedStd = ops/sched-block.js)과 같은 캘린더 · 합치기(cal.merge) 한 벌. 이 화면은 보기만: 추가 · 수정 · 삭제 · 끌기 · 빈 곳 추가 없음(perm 불가 · noAdd · cal.move false).
  //   일정 줄은 운영일정의 저장(hada-v3-screen-cal)을 읽기만 함. 다른 출처(수업 · 상담 · 시험 · 학사일정 · 근무 · 할 일 · 휴가 · 문의)는 어댑터 calSrc_*(공용 cal-lib)가 줌. 누르면 안내창 → 원래 메뉴로 가는 단추.
  schData() {   /* 운영일정 저장을 읽기만 함(이 화면에서는 줄을 만들 · 고치지 않으므로 이 화면 자기 저장은 쓰지 않음) */
    const X = this.calLx('cal') || {}, del = X.del || {}, ED = X.ed || {}, D = this.schData0(), T = this.schToday();
    (X.add || []).forEach((a) => D.push(Object.assign({}, a))); this.dupFix(D, X);
    return D.filter((r) => !this.isDel(r, del) && this.kindNew((ED[this.rowKey(r)] || {}).kind || r.kind, r.name) !== '테스트').map((r) => { const o = ED[this.rowKey(r)], x = o ? Object.assign({}, r, o) : r; return Object.assign({}, x, { kind: this.kindNew(x.kind, x.name), status: (x.end || x.date || T) < T ? '지난' : '다가오는' }); });
  }
  // ── 통합 캘린더(대표 261219): 날짜 속성 표 = 공용 캘린더 부품(cal-lib calPool) 한 장 — 이 화면은 처음 켜진 칩(학원 · 업무 · 학사)만 정함. 자기 줄 = 운영일정 줄(ownGo로 원본에)
  SPEC() { if (this._spH) return this._spH; const s = this.SPEC0(), why = '홈 캘린더는 보기만 합니다 — 일정은 운영 › 운영일정에서 추가하고 수정합니다', go = { label: '운영일정으로 가기', menu: ['운영', '운영일정'] };
    s.perm = { make: { v: '불가', why, go }, edit: { v: '불가', why, go }, trash: { v: '불가', why, go }, trashKind: 'none' };
    s.add = Object.assign({}, s.add, { no: why }); s.addTip = ''; s.mvText = '';
    s.cal = Object.assign({}, s.cal, { move: false, view: 2, views: ['월간', '주간'], ...this.schCat(), ownGo: ['운영', '운영일정'], pool: { id: 'homecal', on: ['학원', '업무', '학사'] } });   /* 통합 캘린더 = 보기만 · 날짜 통(대표 261219) */
    s.manual = null; s.rowMenu = () => []; s.rowAct = () => {};
    return (this._spH = s); }
