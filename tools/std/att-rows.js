  attAll() { try { const R = window.hadaRole ? window.hadaRole.role() : ((localStorage.getItem('hada-v3-role') || '').trim() || '원장'); return R === '원장' || R === '실장' || R === '관리자'; } catch (e) { return true; } }   /* 출결 고치기: 원장 · 실장은 관 전체, 강사 · 조교는 배정 반만(서버 판 83 · 규칙 les-att-edit) */
  attDay(o) { const d = new Date(), x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (o || 0)), f = (n) => (n < 10 ? '0' : '') + n; return x.getFullYear() + '.' + f(x.getMonth() + 1) + '.' + f(x.getDate()); }
  attStuIds() {   /* 이름 → 학생 id(체험 demo-stu-N · 서버 모드는 줄의 id) — 학생 표 저장의 nid. 출결 · 수업 줄의 학생id(판 88 · 90)가 읽음 */
    const T = Math.floor(Date.now() / 2000); if (this._asidM && this._asidT === T) return this._asidM; const O = {}; let X = {}; try { X = ((JSON.parse(localStorage.getItem('hada-v3-screen-stu') || '{}') || {}).s || {}).lx || {}; } catch (e) { X = {}; }
    (X.add || []).forEach((a) => { if (a && !a.draft && a.name && a.nid) O[String(a.name).trim()] = a.nid; }); this._asidT = T; this._asidM = O; return O; }
  attEnrIds() {   /* (학생|클래스 열쇠) → 수강 id — 등록 줄(attEnr)의 id */
    const T = Math.floor(Date.now() / 2000); if (this._aeidM && this._aeidT === T) return this._aeidM; const O = {}; this.attEnr().forEach((r) => { if (r.id) O[r.f['학생'] + '|' + r.f['클래스']] = r.id; }); this._aeidT = T; this._aeidM = O; return O; }
  attStuInfo() {   /* 학생 표(hada-v3-screen-stu)의 학교 · 학년 — 같은 학생은 한 곳 값을 읽음(눈검수 #1). 표에 없는 이름은 체험 데이터 예시 값 */
    const T = Math.floor(Date.now() / 2000); if (this._asiM && this._asiT === T) return this._asiM;
    const M = { '홍지민': ['하다중학교', '중2'], '김서연': ['하다중학교', '중2'], '이도윤': ['새봄중학교', '중2'], '윤서진': ['하다중학교', '중2'], '박서준': ['푸른숲중학교', '중2'], '서시우': ['하다중학교', '중2'], '하시현': ['하다중학교', '중2'], '박하은': ['새봄중학교', '중1'], '정예린': ['하다중학교', '중1'], '최민호': ['푸른숲중학교', '중1'], '최준우': ['하다중학교', '중3'], '강다은': ['새봄중학교', '중3'], '신유나': ['하다중학교', '중3'], '류태오': ['하다중학교', '중3'], '고하준': ['새봄중학교', '중2'], '한소율': ['하다중학교', '중1'], '오지후': ['하다초등학교', '초6'], '문채원': ['하다고등학교', '고1'], '조하람': ['새봄중학교', '중3'] }, O = {};
    Object.keys(M).forEach((k) => { O[k] = { school: M[k][0], grade: M[k][1] }; });
    let X = {}; try { X = ((JSON.parse(localStorage.getItem('hada-v3-screen-stu') || '{}') || {}).s || {}).lx || {}; } catch (e) { X = {}; }
    const ED = X.ed || {}; (X.add || []).forEach((a) => { if (a.draft || !a.name) return; const e = Object.assign({}, a, ED[a.nid] || {}); O[String(e.name).trim()] = { school: e.school || '', grade: e.grade || '' }; });
    this._asiT = T; this._asiM = O; return O; }
  // 출결 줄 = 이번 달 1일~오늘 × 시간표 × 등록(예시 데이터 규칙 "출결·수업은 시간표×등록으로 그림", 대표 261211): 이번 달 1일~오늘 그 요일에 도는 수업마다 그 날 수강 중인 학생이 한 줄씩.
  //   예시 상태: 어제 이전(2일 전부터)은 날짜·수업·학생 이름 해시로 고정(출석 90 · 지각 5 · 결석 5 %, 난수 없음). 오늘 수업이 둘 이상이면 마지막 수업 = 전부 미체크, 나머지 수업 = 출석 · 지각 · 결석이 섞이고 한 명은 미체크. 담당 강사가 '박도현'인 반은 내 반이 아님(수정 막힘 예시).
  attRowsFrom() {   /* 출결 줄 합치기 선언(C-P52 rowsFrom): 시간표(ttL) × 등록(attEnr) × 오늘 · 어제 — 예시 상태(PAT) · 보강 꼬리표 줄은 row · extra 함수가 맡음 */
    const hn = (t) => { const q = String(t || '0:0').split(':'); return +q[0] + (+q[1] || 0) / 60; }, PAT = ['출석', '결석', '지각', '출석', '출석', '출석'], hz = (t) => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; }, MEMO = { '지각': '버스 늦음', '결석': '병결 연락 받음' };
    const mk = (a, nm, att, memo, mkf, C) => { const info = this.attStuInfo(), s0 = hn(a.s); return { name: nm, stuId: this.attStuIds()[nm] || '', enrId: this.attEnrIds()[nm + '|' + a.cls] || '', school: (info[nm] || {}).school || '', grade: (info[nm] || {}).grade || this.attGrade(nm) || '', att: att || '', memo: memo || '', mk: !!mkf, lesson: C.date.slice(5) + ' ' + a.s + ' · ' + a.nm, date: C.date, tch: a.tch, mine: this.attAll() || a.tch !== '박도현', s: s0, e: s0 + (hn(a.e) - s0) }; };
    return {
      from: [{ as: 'tt', src: 'this:ttL', where: (x) => !!x.cls, map: (x) => Object.assign({}, x, { nm: this.clsNm(x.cls), tch: this.clsTch(x.cls) }) }, { as: 'en', src: 'this:attEnr' }],
      days: { offs: () => { const n = new Date().getDate(), L = []; for (let i = 0; i < n; i++) L.push(-i); return L; }, weekday: 'day', start: 'from', end: 'to', skip: 'skip' },
      sort: (x, y) => hn(x.s) - hn(y.s),
      join: { on: { 'tt.cls': 'en.f.클래스' }, when: (a, b, C) => this.attInSlot(b, a) && this.attOnDay(b.f, C.iso, b.pz), uniq: 'en.f.학생' },   /* 그 시간표 줄에 다니는 수강만(시간 줄 없는 수강 = 출석 줄 없음, 서버 판 121) */
      key: '{date}|{tt.nm}|{name}',
      row: (a, b, C) => { if (C.off < -1) { const q = hz(C.date + '|' + a.nm + '|' + b.f['학생']) % 100, at2 = q < 90 ? '출석' : q < 95 ? '지각' : '결석'; return mk(a, b.f['학생'], at2, MEMO[at2] || '', false, C); } const last = C.off === 0 && C.n > 1 && C.li === C.n - 1, at = last || (C.off === 0 && C.i === C.m - 1 && C.m > 3) ? '' : PAT[C.i % PAT.length]; return mk(a, b.f['학생'], at, MEMO[at] || '', false, C); },
      extra: (a, bs, C, emit) => { if (C.off !== 0 || C.li !== 0) return; const who = bs.map((b) => b.f['학생']), o = C.src.en.find((r) => r.f['클래스'] !== a.cls && this.attOnDay(r.f, C.iso, r.pz) && who.indexOf(r.f['학생']) < 0); if (o) emit(mk(a, o.f['학생'], '', '12월 3일 결석분', true, C)); } }; }
  attData0() { return this.rwRows(this.attRowsFrom()); }   /* 손글 합침(시간표 × 등록 × 날짜 펼치기)을 선언 rowsFrom으로 — 같은 줄(JSON 전체 같음) */
