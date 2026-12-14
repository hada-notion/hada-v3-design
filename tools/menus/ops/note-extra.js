  // ── 기록장 = 탭(전체 · 운영 기록 종류 옵션 순서) + 피드(최신순). 공지는 공지사항 메뉴에서만(대표 261214 "기록장에서 공지를 뺀다") ──
  //   탭은 화면에 고정하지 않고 설정 › 옵션 '운영 기록 종류'에서 만듦(학원이 종류를 더하면 탭도 늚). 전체는 맨 앞. 종류 고르기 목록도 같은 순서(공지 뺌). 공지 줄은 이 화면에서 거름(저장은 공지사항 화면과 같은 한 곳).
  nbKinds() { const L = this.optNames('운영 기록 종류').filter((x) => x && x !== '공지'); return L.length ? L : ['인수인계', '회의록', '홍보', '기타']; }
  nbSrv() { return typeof this.srvOn === 'function' && !!this.srvOn(); }   /* 서버 모드(?srv=1)는 서버의 기록장 구분(업무 · 학생 · 시설)을 그대로 읽음 — 탭 5개는 서버가 옵션 목록으로 돌린 판 뒤에(체험에서만 옵션으로 만듦) */
  plPost(q) { const c = String(q.c0 || ''); if (c === '공지') return null; if (this.nbSrv()) return q; const K = this.nbKinds(); return Object.assign({}, q, { status: K.includes(c) ? c : K.includes(q.status) ? q.status : K[K.length - 1] }); }   /* 줄의 종류 = 탭(상태), 종류가 비었으면 그 탭 · 모르는 종류는 마지막 종류 */
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(), K = this.nbKinds(), B = s.tabs[0] || {}, C = s.tabs.map((t) => t.color);
    if (this.nbSrv()) { s.tabs = []; s.noAll = false; } else {
      s.tabs = [Object.assign({}, B, { label: '전체', status: null })].concat(K.map((k, i) => Object.assign({}, B, { label: k, status: k, color: C[i % C.length] || B.color })));
      s.noAll = true; }
    s.cols.forEach((c) => { if (c.name === '종류' && typeof c.opts === 'function') { const o = c.opts; c.opts = (...a) => (o.apply(this, a) || []).filter((x) => (x && x.name != null ? x.name : x) !== '공지'); } else if (c.name === '종류' && Array.isArray(c.opts)) c.opts = c.opts.filter((x) => (x && x.name != null ? x.name : x) !== '공지'); });
    return (this._spX = s); }
