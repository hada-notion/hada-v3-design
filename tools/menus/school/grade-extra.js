  // 학년 보조창 = 정보 · 학생(그 학년 학생 목록 — 공용 부품 stuListEm, 줄을 누르면 학생 메뉴로) — 학교 기획서 1-2
  /* 학년 값 원본(대표 261212 "옵션에서 학년은 빼고 학교로"): 이 화면이 학년 목록 원본 — 공용 저장 hada-v3-opt.grade['학년'] = [{ n 이름, c 색 이름(학교 구분 색을 자동으로 따라감 · 직접 고르지 않음), on 사용, lv 학교 구분 }] 순서 칸 순서대로. 읽는 곳 = gradesOf(Screens) · 옵션 화면 보기 · plLinkRows */
  plPubMap(D) { const P = this.PS(), K = {}; P.cols.forEach((c) => { K[c.name] = c.key; }); const q = (r) => (r[K['순서']] === '' || r[K['순서']] == null || isNaN(+r[K['순서']]) ? 1e9 : +r[K['순서']]);
    return { key: 'grade', rows: { '학년': (D || []).filter((r) => r.name).map((r, i) => [r, i]).sort((a, b) => q(a[0]) - q(b[0]) || a[1] - b[1]).map(([r]) => { const lv = String(r[K['학교 구분']] || ''); return { n: String(r.name), c: this.lvClrName(lv), on: r[K['사용']] !== '사용 중지', lv }; }) } }; }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(), a = s.aside || {}; s.orderCol = '순서';   /* 학년 순서 끌기(총괄 261212): 끌어 놓으면 순서 칸을 1부터 다시 매김 */
    s.aside = Object.assign({}, a, { tabs: ['정보'], ntabs: ['학생'], ntEm: (r, tab) => (tab === '학생' ? Object.assign(this.stuListEm({ id: 'grstu', pk: this.rowKey(r), grade: r.name }), { menu: { at: '#/학생/재원생', f: ['학년', '이다', r.name] } }) : null), tabN: (r, t) => (t === '학생' ? this.stuListEm({ grade: r.name }).rows().length : '') });   /* 6-1(대표 261221): 숨겼던 학생 탭을 ntabs로 되살림(학교 기획서 1-2 ⑤) */
    return (this._spX = s); }
