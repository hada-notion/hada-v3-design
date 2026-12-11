  // 학년 보조창 = 정보 · 학생(그 학년 학생 목록 — 공용 부품 stuListEm, 줄을 누르면 학생 메뉴로) — 학교 기획서 1-2
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(), a = s.aside || {}; s.orderCol = '순서';   /* 학년 순서 끌기(총괄 261212): 끌어 놓으면 순서 칸을 1부터 다시 매김 */
    s.aside = Object.assign({}, a, { tabs: ['정보', '학생'], em: (r, c, tab) => (tab === '학생' ? this.stuListEm({ id: 'grstu', pk: this.rowKey(r), grade: r.name }) : (a.em ? a.em(r, c, tab) : null)) });
    return (this._spX = s); }
