  // ── 수업 보조창 `학생` 탭(대표 261211 · 기획 1-1 — 그 회 수강 학생 목록): 공용 학생 목록 부품 stuListEm(읽기 + 줄을 누르면 학생 보조창)을 끼움 ──
  // 명단 = 그 날 그 클래스에 수강 중인 학생(수업 표가 정원을 세는 규칙과 같음: 등록 × 적용일). 출결 칩은 수업 › 출결 — 여기서는 이름 목록만.
  lsWho(r) { const P = this.PS(), g = (n) => { const c = P.cols.find((y) => y.name === n); return (r.f && r.f[n]) || (c && r[c.key]) || ''; }, cn = g('클래스'), iso = g('날짜'), E = this.attEnr ? this.attEnr() : [], out = [];
    E.forEach((e) => { if (e.f && this.clsNm(e.f['클래스']) === cn && this.attOnDay(e.f, iso, e.pz) && out.indexOf(e.f['학생']) < 0) out.push(e.f['학생']); }); return out; }
  /* 보조창 '출결' 탭(타고다니기 지도 261213 — 수업 → 출결): 출결 메뉴를 이 수업의 클래스로 거른 것. 요약 = 같은 출결 줄(이 회 표시) */
  lsAttEm(r) { const P = this.PS(), g = (n) => { const c = P.cols.find((y) => y.name === n); return (r.f && r.f[n]) || (c && r[c.key]) || ''; }, cn = g('클래스'), dt = g('날짜');
    return this.zoneEm(r, 'emLsA', [{ t: '출결', at: '#/수업/출결', f: [['수업', '포함', cn || '—']], unit: '명', rows: () => this.attSrc().rows().filter((x) => x['클래스'] === cn || String(x['클래스']).indexOf(cn) >= 0).sort((p, q) => String(q['날짜']).localeCompare(String(p['날짜'])) || String(p['학생']).localeCompare(String(q['학생']), 'ko')).map((x) => Object.assign({ k: x['날짜'] + '|' + x['학생'] }, x)), line: (x) => ({ t: x['학생'], s: x['날짜'] + (x['날짜'] === dt ? ' · 이 회' : ''), b: x['출결'] }), none: '이 수업 출결 기록이 없습니다', note: '출결 화면과 같은 줄(이 클래스)입니다. 체크는 [확대]에서 합니다.' }]); }   /* 다른 눈 ② — 페이지 끼움(수업 ⊃ 클래스)과 같은 원천 attSrc · 같은 조건 */
  SPEC() { if (this._spL) return this._spL; const s = this.SPEC0(), a = s.aside, em0 = a.em;
    if (s.dash && s.dash.src) s.dash.src.att = this.attSrc();
    { const K = s.dash && (s.dash.kpi || []).find((k) => k.t === '오늘 수업'); if (K) K.now = () => this.todayLessonCount(); }   /* 오늘 수업 = 공용 셈(lesson-count.js, 홈 › 관 현황과 같은 함수) */
    s.clsOf = (r) => { const c = this.PS().cols.find((y) => y.name === '클래스'); return (r.f && r.f['클래스']) || (c && r[c.key]) || r.name; };   /* 줄 앞 점 = 그 수업의 클래스 색(클래스 칩과 같은 clsColor, 261213 교차 검수 ④) */
    a.tabs = ['정보', '학생', '출결']; a.tabT = (r, t) => (t === '학생' ? '수강 학생 ' + this.lsWho(r).length + '명' : '');
    a.em = (r, c, tab) => (tab === '학생' ? this.stuListEm({ id: 'lsstu', pk: this.rowKey(r), names: this.lsWho(r), none: '이 수업에 수강 중인 학생이 없습니다' }) : tab === '출결' ? this.lsAttEm(r) : (em0 ? em0(r, c, tab) : null));
    const b0 = a.blocks; a.blocks = (r, c, tab) => { const o = b0(r, c, tab); if (tab === '정보') o.btns = (o.btns || []).concat([{ id: 'cal', t: '운영일정에서 보기', tone: 'plain', go: () => this.menuGo([2, 1]) }]); return o; };   /* 일정(운영)의 수업 출처로 가는 바로가기(S1, 대표 261211) */
    return (this._spL = s); }
  // 현황(대시보드) 원천 att = 출결 줄(오늘 출석률 · 미체크) — 출결 화면과 같은 줄 + 고친 값(hada-v3-screen-attck의 ed · del)
  attSrc() { return { t: '출결', unit: '명', rows: () => this.attRowsNow().map((x) => { const r = x; return { 학생: x.name, 클래스: String(r.k0 || '').split('|')[1] || '', 날짜: String(x.date || '').replace(/\./g, '-'), 출결: x.att || '미체크' }; }),
    cols: [{ n: '날짜', k: 'text' }, { n: '출결', k: 'opt' }, { n: '학생', k: 'text' }, { n: '클래스', k: 'text' }] }; }
