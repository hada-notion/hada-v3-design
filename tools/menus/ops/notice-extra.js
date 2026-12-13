  // ── 공지사항 덧붙임(대표 261211 "공지사항 = 기록장 데이터를 직관적으로 따로 뺀 것, 탭 2개(공지 중 · 이전 공지)") ──
  //   데이터 = 기록장(notestd) 줄 중 종류 '공지' — 원본은 기록장 저장(hada-v3-screen-notestd) 한 곳(화면 선언 store). 쓰기 · 수정 · 삭제는 같은 저장에 바로 쓰임(대표 261211 "공지 수정 삭제 허용").
  //   공지 중 = 날짜가 오늘 기준 30일 안(앞날 포함), 이전 공지 = 그보다 오래된 공지. 최근이 위.
  ntAge() { return 30; }
  ntDay(v) { const m = /(\d{4})\D+(\d{1,2})\D+(\d{1,2})/.exec(String(v || '')); return m ? m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0') : ''; }
  plPost(q) {   /* 기록장 줄을 이 화면 모양으로 읽음(저장은 바꾸지 않음): 종류 '공지'만 탭(공지 중 · 이전 공지)에 들고, 나머지는 어느 탭에도 안 듦. 방금 쓴 빈 줄도 공지로 봄 */
    const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), now = new Date(), L = iso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - this.ntAge())), d = this.ntDay(q.c1);
    return Object.assign({}, q, { status: String(q.c0 || '') !== '공지' && String(q.c0 || '') !== '' ? '기록장' : d && d < L ? '이전 공지' : '공지 중' }); }
  // 공지 쓰기 · 수정 · 삭제 모두 이 화면에서(대표 261211 확정) — 저장 열쇠가 기록장(notestd)과 같아(화면 선언 store) 줄 · 고침 · 지움이 기록장 저장에 바로 쓰임 = 복사 없음. 칸 번호도 기록장과 같음(c0 종류 · c1 날짜 · c2 작성자 · c3 관련 학생 · c4 내용).
  plPerm() { return { make: { v: '가능' }, edit: { v: '가능' }, trash: { v: '가능' }, trashKind: 'trash' }; }
  plMirror() {   /* 이 화면에서 새로 쓴 줄은 기록장 줄 모양(상태 업무 · 종류 공지)으로 바로잡음 — 같은 저장 안에서 한 줄만 고침 */
    const X = this.state.lx || {}, bad = (a) => a && !a.draft && (a.status === '공지 중' || a.status === '이전 공지' || (a.status || '') === '' || String(a.c0 || '') === '');
    if (this.PS().id !== 'notice' || this._ntBusy || !(X.add || []).some(bad)) return;
    this._ntBusy = true; const add = (X.add || []).map((a) => (bad(a) ? Object.assign({}, a, { status: '업무', c0: '공지' }) : a)); setTimeout(() => { this._ntBusy = false; this.setState({ lx: Object.assign({}, this.state.lx || {}, { add }) }); }, 0); }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(), P = this.PS(); s.noAll = true; s.cols = s.cols.map((c) => (c.key ? c : Object.assign({}, c, { key: (P.cols.find((x) => x.name === c.name) || {}).key })));   /* 새 공지 글이 날짜 · 작성자 · 내용을 줄에 남기도록 열쇠를 돌려줌(수정은 권한 불가) */ return (this._spX = s); }   
