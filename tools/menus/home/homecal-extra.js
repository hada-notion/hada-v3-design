  // ── 홈 › 캘린더 덧붙임(대표 261212 "전체 공용 캘린더, 보기 전용 — 사실상 이전 운영 일정 캘린더를 그대로 넘겨받음") ──
  //   바탕 = 운영 › 운영일정(SchedStd = ops/sched-block.js)과 같은 캘린더 · 합치기(cal.merge) 한 벌. 이 화면은 보기만: 추가 · 수정 · 삭제 · 끌기 · 빈 곳 추가 없음(perm 불가 · noAdd · cal.move false).
  //   일정 줄은 운영일정의 저장(hada-v3-screen-cal)을 읽기만 함. 다른 출처(수업 · 상담 · 시험 · 학사일정 · 근무 · 할 일 · 휴가 · 문의)는 어댑터 calSrc_*(공용 cal-lib)가 줌. 누르면 안내창 → 원래 메뉴로 가는 단추.
  schData() {   /* 운영일정 저장을 읽기만 함(이 화면에서는 줄을 만들 · 고치지 않으므로 이 화면 자기 저장은 쓰지 않음) */
    const X = this.calLx('cal') || {}, del = X.del || {}, ED = X.ed || {}, D = this.schData0(), T = this.schToday();
    (X.add || []).forEach((a) => D.push(Object.assign({}, a))); this.dupFix(D, X);
    return D.filter((r) => !this.isDel(r, del) && this.kindNew((ED[this.rowKey(r)] || {}).kind || r.kind, r.name) !== '테스트').map((r) => { const o = ED[this.rowKey(r)], x = o ? Object.assign({}, r, o) : r; return Object.assign({}, x, { kind: this.kindNew(x.kind, x.name), status: (x.end || x.date || T) < T ? '지난' : '다가오는' }); });
  }
  // ── 통합 캘린더 = 날짜 통 하나(대표 261219 '캘린더는 정보의 단면'): 날짜 속성 표(HCPOOL) 한 장 = 1차 분류 · 2차 분류 · 날짜 칸 · 종류(일정 · 기간 · 기록) ──
  //   캘린더는 받은 줄을 그리기만 함. 처음 켜진 칩 = 학원 · 업무 · 학사(나머지는 칩 · 검색으로). 칩 순서 = 우선순위(끌어서 바꿈, 넘치면 +n 더보기), 순서 · 켜고 끈 상태 = 이 캘린더 · 이 사용자(hcPref)
  //   기록(rec) = 편집 불가 · 누르면 공통 일정 보조창 → 원본 줄 · 칸으로(go = { menu, row, col }). 같은 날짜를 비추는 화면(수강료 납부일 · 연락처·발송기록 · 자료실 · 할 일 체크 · 법정서류)은 원본 하나만 둠
  //   빼 둔 것(대표 261219): 학원 일정 종류 '테스트'(서버 잠금 풀기 뒤 지움) · 가정통신문 공개일(공개 · 비공개 상태로 바꿀 서버 일 뒤) · 공용 저장이 아직 없는 날짜(보강 · 학생일정 · 자료 업로드 · 출결 · 시험성적 시험일 · 퇴사일)
  HCTOP() { return ['학원', '업무', '근무', '학생', '학사', '수업', '재무', '발송']; }
  HCON() { return ['학원', '업무', '학사']; }
  HCC() { const P = { '학원': '파랑', '업무': '갈색', '근무': '빨강', '학생': '초록', '학사': '보라', '수업': '주황', '재무': '노랑', '발송': '분홍' }, o = {}; Object.keys(P).forEach((k) => { o[k] = this.optClr(P[k]) || this.optClr('기본'); }); return o; }
  hcPd(t) { const m = /^(\d{4})[.\/-](\d{1,2})[.\/-](\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/.exec(String(t || '').trim()); return m ? { d: new Date(+m[1], +m[2] - 1, +m[3]), s: m[4] != null ? +m[4] + (+m[5]) / 60 : null } : null; }
  hcSum(t) { const L = String(t || '').split('\n').map((x) => x.trim()).filter(Boolean); return L[0] ? (L[0].length > 60 ? L[0].slice(0, 60) + '…' : L[0]) : ''; }
  hcScr(scr, o) {   /* 화면 저장(hada-v3-screen-<scr>)의 줄을 칸 이름으로 읽는 한 길 — o = { date, end?, rec?, title?(a, v), sb?(a, v), who?, stu?, sum?, ok?(a, v) } */
    let R = []; try { R = this.calLxRows(scr) || []; } catch (e) { R = []; } const out = [];
    R.forEach((a) => { if (!a || !a.name) return; const v = (n) => { try { return this.calCol(scr, a, n); } catch (e) { return undefined; } }; if (o.ok && !o.ok(a, v)) return; const p = this.hcPd(v(o.date)); if (!p) return; const q = o.end ? this.hcPd(v(o.end)) : null;
      out.push({ t: o.title ? o.title(a, v) : a.name, d0: p.d, d1: q && q.d > p.d ? q.d : null, s: o.end ? null : p.s, e: null, key: a.nid || a.name, who: o.who ? v(o.who) || '' : '', scope: o.stu && v(o.stu) ? { 학생: [v(o.stu)] } : {}, imp: false, sb: o.sb ? o.sb(a, v) : '', rec: !!o.rec, col: o.date, sum: o.sum ? this.hcSum(typeof o.sum === 'function' ? o.sum(a, v) : v(o.sum)) : '' }); }); return out; }
  hcLs(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  HCPOOL() {   /* 날짜 속성 표 — id: 어댑터 calSrc_<id>(공용 cal-lib에 있으면 그대로, 없으면 rd) · top 1차 · name 2차(sbN = 2차 이름이 출처 이름, 없으면 줄 값) · menu 원본 */
    const S = (scr, o) => () => this.hcScr(scr, o);
    return [
      { id: 'hc공지', top: '학원', name: '공지', sbN: true, menu: ['운영', '공지사항'], rd: S('notestd', { date: '날짜', rec: true, ok: (a, v) => v('종류') === '공지', who: '작성자', sum: '내용' }) },
      { id: 'hc시즌', top: '학원', name: '시즌', sbN: true, menu: ['클래스', '시즌'], rd: S('seasonstd', { date: '시작일', end: '끝일', title: (a) => a.name + ' 시즌' }) },
      { id: 'hc할일', top: '업무', name: '할 일', sbN: true, menu: ['운영', '할 일'], rd: S('todostd', { date: '마감일', who: '담당', stu: '관련 학생', title: (a) => a.name + (a.status === '완료' ? ' (완료)' : ''), sum: '내용' }) },
      { id: 'hc기록장', top: '업무', name: '기록장', menu: ['운영', '기록장'], rd: S('notestd', { date: '날짜', rec: true, ok: (a, v) => v('종류') !== '공지', who: '작성자', stu: '관련 학생', sb: (a, v) => v('종류') || '기타', sum: '내용' }) },
      { id: '근무', top: '근무', name: '근무', sbN: true, menu: ['직원', '근무일정'] },
      { id: '휴가', top: '근무', name: '휴가', sbN: true, menu: ['직원', '휴가'] },
      { id: 'hc휴가결재', top: '근무', name: '휴가 결재', sbN: true, menu: ['직원', '휴가'], rd: S('leavestd', { date: '결재한 때', rec: true, who: '결재자', title: (a, v) => (v('직원') || a.name) + ' ' + (v('종류') || '휴가') + ' ' + (a.status || '결재') }) },
      { id: 'hc입사', top: '근무', name: '입사', sbN: true, menu: ['직원', '직원'], rd: S('staffstd', { date: '입사일', rec: true, title: (a, v) => a.name + ' 입사', who: '' }) },
      { id: '상담', top: '학생', name: '상담', sbN: true, menu: ['학생', '상담'] },
      { id: 'hc수강', top: '학생', name: '수강 시작 · 종료', sbN: true, menu: ['클래스', '수강학생'], rd: () => this.hcEnr() },
      { id: '학사', top: '학사', name: '학사일정', menu: ['학교', '학사일정'] },
      { id: '수업', top: '수업', name: '수업', sbN: true, rowC: true, menu: ['수업', '수업일정'] },
      { id: '테스트', top: '수업', name: '테스트', sbN: true, menu: ['수업', '테스트'] },
      { id: 'hc과제', top: '수업', name: '과제', sbN: true, menu: ['수업', '과제'], rd: () => [].concat(this.hcScr('taskstd', { date: '출제일', title: (a) => a.name + ' 출제', sum: (a, v) => [v('클래스'), v('범위')].filter(Boolean).join(' · ') }), this.hcScr('taskstd', { date: '마감일', title: (a) => a.name + ' 마감', sum: (a, v) => [v('클래스'), v('범위')].filter(Boolean).join(' · ') })) },
      { id: 'hc학습기록', top: '수업', name: '학습기록', sbN: true, menu: ['수업', '학습기록'], rd: S('slogstd', { date: '날짜', rec: true, stu: '학생', title: (a, v) => (v('학생') || '') + ' 학습기록', sum: '내용' }) },
      { id: 'hc청구', top: '재무', name: '청구', sbN: true, menu: ['재무', '청구서'], rd: () => this.hcBill() },
      { id: 'hc결제', top: '재무', name: '결제', sbN: true, menu: ['재무', '결제'], rd: S('paystd', { date: '결제일', rec: true, who: '처리자', stu: '', title: (a, v) => a.name + ' 결제', sum: (a, v) => [v('청구서'), v('금액') ? Number(v('금액')).toLocaleString() + '원' : '', v('결제 방법')].filter(Boolean).join(' · ') }) },
      { id: 'hc비용', top: '재무', name: '비용', sbN: true, menu: ['재무', '비용'], rd: S('coststd', { date: '지출일', rec: true, who: '담당', sum: (a, v) => [v('구분'), v('금액') ? Number(v('금액')).toLocaleString() + '원' : ''].filter(Boolean).join(' · ') }) },
      { id: 'hc보고서', top: '발송', name: '보고서', sbN: true, menu: ['보고안내', '학습보고서'], rd: S('reportstd', { date: '발송일', rec: true, stu: '학생', who: '작성자', sum: '내용' }) },
      { id: 'hc수료', top: '발송', name: '수료보고서', sbN: true, menu: ['보고안내', '수료보고서'], rd: S('certstd', { date: '수료일', rec: true, who: '작성자', title: (a, v) => a.name + ' 수료' + (v('클래스') ? ' · ' + v('클래스') : '') }) },
      { id: 'hc발송', top: '발송', name: '발송기록', sbN: true, menu: ['보고안내', '발송기록'], rd: () => this.hcSent() }]; }
  hcEnr() {   /* 수강 시작일 · 퇴원일(저장 hada-v3-enr lx.bx — 수강학생 원본, 법정서류 입원일 · 퇴원일과 같은 값) = 기록 */
    const o = this.hcLs('hada-v3-enr'), L = (o && o.lx && o.lx.bx) || [], out = [];
    L.forEach((x) => { const f = (x && x.f) || {}; if (!f['학생']) return; const nm = f['학생'] + (f['클래스'] ? ' · ' + f['클래스'] : ''), st = { 학생: [f['학생']] }, a = this.hcPd(f['수강 시작일']), b = this.hcPd(f['퇴원일']);
      if (a) out.push({ t: nm + ' 수강 시작', d0: a.d, d1: null, s: null, e: null, key: x.id, who: '', scope: st, imp: false, rec: true, col: '수강 시작일', sum: '' });
      if (b) out.push({ t: nm + ' 수강 종료', d0: b.d, d1: null, s: null, e: null, key: x.id, who: '', scope: st, imp: false, rec: true, col: '수강 종료일', sum: f['퇴원 사유'] || '' }); }); return out; }
  hcBill() {   /* 청구일(저장 hada-v3-bill L의 at) = 기록 — 결제일은 결제 화면 한 곳 */
    const o = this.hcLs('hada-v3-bill'), L = (o && o.L) || [], out = [];
    L.forEach((x) => { const p = x && this.hcPd(x.at); if (!p) return; out.push({ t: (x.name || '') + ' 청구' + (x.mon ? ' · ' + x.mon : ''), d0: p.d, d1: null, s: null, e: null, key: x.id, who: '', scope: x.name ? { 학생: [x.name] } : {}, imp: false, rec: true, col: '청구일', sum: [x.cls, x.amt ? Number(x.amt).toLocaleString() + '원' : '', x.st].filter(Boolean).join(' · ') }); }); return out; }
  hcSent() {   /* 발송일시(저장 hada-v3-sent) = 기록 */
    const L = this.hcLs('hada-v3-sent') || [], out = [];
    (Array.isArray(L) ? L : []).forEach((x) => { const p = x && this.hcPd(x.at); if (!p) return; out.push({ t: (x.to || '') + ' ' + (x.kind || '발송'), d0: p.d, d1: null, s: p.s, e: null, key: x.id, who: x.by || '', scope: { 학생: x.stu || [] }, imp: false, rec: true, col: '발송일시', sum: this.hcSum(x.body) }); }); return out; }
  hcMerge() {   /* 날짜 속성 표 → 합치기 출처(색 = 1차 분류 색) — 처음 켜진 칩(HCON)은 cal.pref가 줌: '전체' = 정말 전체 */
    const C = this.HCC();
    return this.HCPOOL().filter((d) => d.rd || typeof this['calSrc_' + d.id] === 'function').map((d) => { if (d.rd && typeof this['calSrc_' + d.id] !== 'function') this['calSrc_' + d.id] = d.rd;
      return Object.assign({ id: d.id, name: d.name, top: d.top, c: C[d.top], off: false, go: d.menu[1], menu: d.menu }, d.sbN ? { sbN: true } : {}, d.rowC ? { rowC: true } : {}); }); }
  hcUser() { const o = this.hcLs('hada-v3-app') || {}; return String(o.user || o.name || '나'); }
  hcPrefK() { return 'hada-v3-calpref:' + this.hcUser() + ':homecal'; }
  hcPref() { const o = this.hcLs(this.hcPrefK()); return o && typeof o === 'object' ? o : {}; }
  hcPrefPut(o) { try { localStorage.setItem(this.hcPrefK(), JSON.stringify(Object.assign({}, this.hcPref(), o))); } catch (e) { } }
  hcOrd() { const T = this.HCTOP(), P = (this.hcPref().ord || []).filter((n) => T.includes(n)); return P.concat(T.filter((n) => !P.includes(n))); }
  SPEC() { if (this._spH) return this._spH; const s = this.SPEC0(), why = '홈 캘린더는 보기만 합니다 — 일정은 운영 › 운영일정에서 추가하고 수정합니다', go = { label: '운영일정으로 가기', menu: ['운영', '운영일정'] };
    s.perm = { make: { v: '불가', why, go }, edit: { v: '불가', why, go }, trash: { v: '불가', why, go }, trashKind: 'none' };
    s.add = Object.assign({}, s.add, { no: why }); s.addTip = ''; s.mvText = '';
    { const self = this, CT = this.schCat(); s.cal = Object.assign({}, s.cal, { move: false, view: 2, views: ['월간', '주간'], ...CT, topC: this.HCC(), merge: this.hcMerge(), prio: true, info: true, ownGo: ['운영', '운영일정'],   /* 통합 캘린더(대표 261219) — 1단계 8분류(근무를 업무에서 뗌) · 2단계 = 날짜 속성 표 */
        pref: { get: () => { const P = self.hcPref(); return P.on ? { ctps: P.on.length >= self.HCTOP().length ? [] : P.on } : { ctps: self.HCON() }; }, put: (o) => { if ('ctps' in o) self.hcPrefPut({ on: o.ctps.length ? o.ctps : self.HCTOP() }); }, move: (L) => self.hcPrefPut({ ord: L }) } });
      Object.defineProperty(s.cal, 'topOrder', { get: () => self.hcOrd(), enumerable: true }); }   /* 칩 순서 = 이 사용자 저장 순서(끌어서 바꿈) */
    s.manual = null; s.rowMenu = () => []; s.rowAct = () => {};
    return (this._spH = s); }
