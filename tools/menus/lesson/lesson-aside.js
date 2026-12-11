  // ── 수업 보조창 `학생` 탭(대표 261211 · 기획 1-1 — 그 회 수강 학생 목록): 공용 학생 목록 부품 stuListEm(읽기 + 줄을 누르면 학생 보조창)을 끼움 ──
  // 명단 = 그 날 그 클래스에 수강 중인 학생(수업 표가 정원을 세는 규칙과 같음: 등록 × 적용일). 출결 칩은 수업 › 출결 — 여기서는 이름 목록만.
  lsWho(r) { const P = this.PS(), g = (n) => { const c = P.cols.find((y) => y.name === n); return (r.f && r.f[n]) || (c && r[c.key]) || ''; }, cn = g('클래스'), iso = g('날짜'), E = this.attEnr ? this.attEnr() : [], out = [];
    E.forEach((e) => { if (e.f && this.clsNm(e.f['클래스']) === cn && this.attOnDay(e.f, iso) && out.indexOf(e.f['학생']) < 0) out.push(e.f['학생']); }); return out; }
  SPEC() { if (this._spL) return this._spL; const s = this.SPEC0(), a = s.aside, em0 = a.em;
    if (s.dash && s.dash.src) s.dash.src.att = this.attSrc();
    a.tabs = ['정보', '학생']; a.tabT = (r, t) => (t === '학생' ? '수강 학생 ' + this.lsWho(r).length + '명' : '');
    a.em = (r, c, tab) => (tab === '학생' ? this.stuListEm({ id: 'lsstu', pk: this.rowKey(r), names: this.lsWho(r), none: '이 수업에 수강 중인 학생이 없습니다' }) : (em0 ? em0(r, c, tab) : null));
    const b0 = a.blocks; a.blocks = (r, c, tab) => { const o = b0(r, c, tab); if (tab === '정보') o.btns = (o.btns || []).concat([{ id: 'cal', t: '일정에서 보기', tone: 'plain', go: () => this.menuGo([2, 1]) }]); return o; };   /* 일정(운영)의 수업 출처로 가는 바로가기(S1, 대표 261211) */
    return (this._spL = s); }
  // 현황(대시보드) 원천 att = 출결 줄(오늘 출석률 · 미체크) — 출결 화면과 같은 줄 + 고친 값(hada-v3-screen-attck의 ed · del)
  attSrc() { return { t: '출결', unit: '명', rows: () => { const X = this.calLx('attck') || {}, ED = X.ed || {}, del = X.del || {}; return (this.attData0() || []).filter((r) => !this.isDel(r, del)).map((r) => { const o = ED[this.rowKey(r)], x = o ? Object.assign({}, r, o) : r; return { 학생: x.name, 클래스: String(r.k0 || '').split('|')[1] || '', 날짜: String(x.date || '').replace(/\./g, '-'), 출결: x.att || '미체크' }; }); },
    cols: [{ n: '날짜', k: 'text' }, { n: '출결', k: 'opt' }, { n: '학생', k: 'text' }, { n: '클래스', k: 'text' }] }; }
