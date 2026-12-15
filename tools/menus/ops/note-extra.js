  // ── 기록장 = 탭(전체 · 운영 기록 종류 옵션 순서) + 피드(최신순). 공지는 공지사항 메뉴에서만(대표 261214 "기록장에서 공지를 뺀다") ──
  //   탭은 화면에 고정하지 않고 설정 › 옵션 '운영 기록 종류'에서 만듦(학원이 종류를 더하면 탭도 늚). 전체는 맨 앞. 종류 고르기 목록도 같은 순서(공지 뺌). 공지 줄은 이 화면에서 거름(저장은 공지사항 화면과 같은 한 곳).
  nbKinds() { if (this.nbSrv()) return this._nbLK || ['인수인계', '회의록', '홍보', '기타']; const L = this.optNames('운영 기록 종류').filter((x) => x && x !== '공지'); return L.length ? L : ['인수인계', '회의록', '홍보', '기타']; }
  nbSrv() { return typeof this.srvOn === 'function' && !!this.srvOn(); }   /* 서버 모드(?srv=1): 탭 = 전체 + 서버 옵션 목록 log_kind(판 89, slice '옵션항목' 목록 · 사용 · 순서) */
  plPost(q) { const c = String(q.c0 || ''); if (c === '공지') return null; if (this.nbSrv()) return q; const K = this.nbKinds(); return Object.assign({}, q, { status: K.includes(c) ? c : K.includes(q.status) ? q.status : K[K.length - 1] }); }   /* 줄의 종류 = 탭(상태), 종류가 비었으면 그 탭 · 모르는 종류는 마지막 종류 */
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(), K = this.nbKinds(), B = s.tabs[0] || {}, C = s.tabs.map((t) => t.color);
    s.tabs = [Object.assign({}, B, { label: '전체', status: null })].concat(K.map((k, i) => Object.assign({}, B, { label: k, status: k, color: C[i % C.length] || B.color })));
    s.noAll = true;
    s.cols.forEach((c) => { if (c.name === '종류' && typeof c.opts === 'function') { const o = c.opts; c.opts = (...a) => (o.apply(this, a) || []).filter((x) => (x && x.name != null ? x.name : x) !== '공지'); } else if (c.name === '종류' && Array.isArray(c.opts)) c.opts = c.opts.filter((x) => (x && x.name != null ? x.name : x) !== '공지'); });
    return (this._spX = s); }
  // ── 서버 모드(입구 ?srv=1, 서버 판 91): 줄 = 서버 보기 '기록장목록'(records 중 종류 기록장만 — 구분 · 일시 · 본문 · 학생 · 학생id · 작성자 · 작성자id · 관 · 관id · 댓글수). 읽기만(쓰기 단추는 다음 판 · 대표 확인) ──
  //   서버에 제목 · 첨부 칸이 없어 제목 = 본문 첫 줄, 첨부 · 사진은 안 읽음. 탭 = slice '옵션항목' 목록 log_kind 의 사용 값을 순서대로.
  srvSlice() { return '기록장목록'; }
  srvWatch() { return /^(records|record_students|option_items)/; }   // 실시간: 기록 · 학생 이음 · 옵션 항목이 바뀌면 다시 읽음
  srcData0() { return []; }   // 예시 길: 줄은 저장(lx.add)에서 — 서버 길은 아래 srvWrap
  plPerm() { return undefined; }
  srcDataSrv() {
    return this.srvRows0().map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]), body = T('본문'), day = String(T('일시') || '').replace(/\D/g, '');
      return { k0: 'srv:' + x.row, name: (body.split('\n')[0] || '').slice(0, 60) || '기록', status: T('구분'), f: { '종류': T('구분'), '날짜': day.length >= 8 ? day.slice(0, 4) + '.' + day.slice(4, 6) + '.' + day.slice(6, 8) : '', '작성자': T('작성자'), '관련 학생': T('학생'), '내용': body } }; }); }
  nbSrvLoadK() {   // 탭 = 옵션 목록 log_kind(기록 종류) 사용 값을 순서대로
    return this.srvCall({ op: 'slice', name: '옵션항목' }).then((r) => {
      if (!r || !r.ok) return r;
      const L = (r.rows || []).map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]); return { l: T('목록'), n: T('값'), o: Number(T('순서')) || 0, u: T('사용') !== 'false' }; }).filter((x) => (x.l === 'log_kind' || x.l === '기록 종류') && x.u && x.n).sort((a, b) => a.o - b.o).map((x) => x.n);
      if (L.length && L.join('|') !== (this._nbLK || []).join('|')) { this._nbLK = L; this._spX = null; this.setState({ srvRows: (this.state.srvRows || []).slice() }); }
      return r; }); }
  static { this.srvWrap({ srcData0() { return this.srcDataSrv(); }, plPerm() { return this.srvReadOnly('기록'); }, srvLoad(o) { return o.call(this).then((r) => (r && r.ok ? this.nbSrvLoadK().then(() => r) : r)); }, renderVals(o) { return this.srvEmpty(o.call(this)); } }); }
