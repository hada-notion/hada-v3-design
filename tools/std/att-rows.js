  attDay(o) { const d = new Date(), x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (o || 0)), f = (n) => (n < 10 ? '0' : '') + n; return x.getFullYear() + '.' + f(x.getMonth() + 1) + '.' + f(x.getDate()); }
  attStuInfo() {   /* 학생 표(hada-v3-screen-stu)의 학교 · 학년 — 같은 학생은 한 곳 값을 읽음(눈검수 #1). 표에 없는 이름은 체험 데이터 예시 값 */
    const T = Math.floor(Date.now() / 2000); if (this._asiM && this._asiT === T) return this._asiM;
    const M = { '홍지민': ['하다중학교', '중2'], '김서연': ['하다중학교', '중2'], '이도윤': ['새봄중학교', '중2'], '윤서진': ['하다중학교', '중2'], '박서준': ['푸른숲중학교', '중2'], '서시우': ['하다중학교', '중2'], '김하나': ['하다중학교', '중2'], '박하은': ['새봄중학교', '중1'], '정예린': ['하다중학교', '중1'], '최민호': ['푸른숲중학교', '중1'], '최준우': ['하다중학교', '중3'], '강다은': ['새봄중학교', '중3'], '신유나': ['하다중학교', '중3'], '류태오': ['하다중학교', '중3'], '고하준': ['새봄중학교', '중2'], '한소율': ['하다중학교', '중1'], '오지후': ['하다초등학교', '초6'], '문채원': ['하다고등학교', '고1'], '조하람': ['새봄중학교', '중3'] }, O = {};
    Object.keys(M).forEach((k) => { O[k] = { school: M[k][0], grade: M[k][1] }; });
    let X = {}; try { X = ((JSON.parse(localStorage.getItem('hada-v3-screen-stu') || '{}') || {}).s || {}).lx || {}; } catch (e) { X = {}; }
    const ED = X.ed || {}; (X.add || []).forEach((a) => { if (a.draft || !a.name) return; const e = Object.assign({}, a, ED[a.nid] || {}); O[String(e.name).trim()] = { school: e.school || '', grade: e.grade || '' }; });
    this._asiT = T; this._asiM = O; return O; }
  // 출결 줄 = 시간표 × 등록(예시 데이터 규칙 "출결·수업은 시간표×등록으로 그림", 대표 261211): 오늘 · 어제 그 요일에 도는 수업마다 그 날 수강 중인 학생이 한 줄씩.
  //   예시 상태: 오늘 수업이 둘 이상이면 마지막 수업 = 전부 미체크, 나머지 수업 = 출석 · 지각 · 결석이 섞이고 한 명은 미체크. 담당 강사가 '박도현'인 반은 내 반이 아님(수정 막힘 예시).
  attData0() {
    const L = [], TT = this.ttL(), C = this.attCLS(), E = this.attEnr(), DN = ['일', '월', '화', '수', '목', '금', '토'], p2 = (n) => (n < 10 ? '0' : '') + n;
    const hn = (t) => { const q = String(t || '0:0').split(':'); return +q[0] + (+q[1] || 0) / 60; }, PAT = ['출석', '결석', '지각', '출석', '출석', '출석'], MEMO = { '지각': '버스 늦음', '결석': '병결 연락 받음' };
    [0, -1].forEach((off) => {
      const d = new Date(); d.setDate(d.getDate() + off); const iso = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()), date = this.attDay(off), dn = DN[d.getDay()];
      const day = TT.filter((x) => x.cls && x.day === dn && !(x.from && x.from > iso) && !(x.to && x.to < iso) && (x.skip || []).indexOf(date) < 0).sort((x, y) => hn(x.s) - hn(y.s));
      day.forEach((x, li) => {
        const name = this.clsNm(x.cls), s0 = hn(x.s), len = hn(x.e) - s0, tch = (C[x.cls] || [])[1] || '', mine = tch !== '박도현', last = off === 0 && day.length > 1 && li === day.length - 1, who = [];
        E.forEach((r) => { if (r.f['클래스'] === x.cls && this.attOnDay(r.f, iso) && who.indexOf(r.f['학생']) < 0) who.push(r.f['학생']); });
        const lesson = x.s + ' · ' + name, info = this.attStuInfo();
        const push = (nm, att, memo, mk) => L.push({ k0: date + '|' + name + '|' + nm, name: nm, school: (info[nm] || {}).school || '', grade: (info[nm] || {}).grade || this.attGrade(nm) || '', att: att || '', memo: memo || '', mk: !!mk, lesson: date.slice(5) + ' ' + lesson, date, tch, mine, s: s0, e: s0 + len });
        who.forEach((nm, i) => { const a = last || (off === 0 && i === who.length - 1 && who.length > 3) ? '' : PAT[i % PAT.length]; push(nm, a, MEMO[a] || '', false); });
        if (off === 0 && li === 0) { const o = E.find((r) => r.f['클래스'] !== x.cls && this.attOnDay(r.f, iso) && who.indexOf(r.f['학생']) < 0); if (o) push(o.f['학생'], '', '12월 3일 결석분', true); }
      });
    });
    return L;
  }
