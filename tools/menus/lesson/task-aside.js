  // ── 과제 보조창 `학생별` 탭: 그 클래스 수강 학생마다 제출 · 지각 · 미제출 체크(저장 hada-v3-task-sub, sub-store.js) ──
  SPEC() { if (this._spT) return this._spT; const s = this.SPEC0(), a = s.aside, em0 = a.em;
    const O = { id: 'tasksub', t: '학생별 제출', clsCol: '클래스', store: 'hada-v3-task-sub', idF: 'tid', ct: '제출', val: (x) => x.st, opts: [['제출', this.optClr('초록')[1]], ['지각', this.optClr('주황')[1]], ['미제출', this.optClr('빨강')[1]]],
      sub: (x) => (x ? (x.st === '미제출' ? '미제출' : (x.day || '') + ' ' + x.st) : '입력 전'), dot: (x) => (!x ? this.optBy('회색').dot : x.st === '미제출' ? this.optBy('빨강').dot : x.st === '지각' ? this.optBy('주황').dot : this.optBy('초록').dot),
      set: (key, n, v) => this.sbPut('hada-v3-task-sub', 'tid', key, n, v ? { day: v === '미제출' ? '' : this.today(), st: v } : null) };
    a.tabs = ['정보', '학생별']; a.tabT = (r, t) => (t === '학생별' ? '학생별 제출 ' + this.sbRead(O.store).filter((x) => String(x.tid) === String(this.rowKey(r)) && x.st !== '미제출').length + '/' + this.sbWho(this.sbCol(r, '클래스')).length : '');
    a.em = (r, c, tab) => (tab === '학생별' ? this.sbEm(r, O) : (em0 ? em0(r, c, tab) : null));
    s.cols.forEach((c) => { if (c.name === '제출') c.get = this.calcOf({ from: O.store, by: 'tid', agg: 'count', where: { st: ['제출', '지각'] }, total: (r) => this.sbWho(this.sbCol(r, '클래스')).length }); });
    return (this._spT = s); }
