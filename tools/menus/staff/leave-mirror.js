  // ── 휴가 줄을 공용 저장 hada-v3-leave에 남김(일정 통합 출처, 대표 261211 · 캘린더 R6) — 캘린더가 승인된 휴가를 기간 막대로 읽음. 줄이 변할 때만 씀 ──
  //   { v:1, L:[{ id(줄 열쇠), who(직원), kind(종류), s(시작일 YYYY.MM.DD), e(끝일 · 없으면 ''), st(탭: 신청 · 승인 · 반려) }] } · 새로 만드는 중인 줄은 뺌
  plMirror(D) {
    if (typeof localStorage === 'undefined') return; const P = this.PS(); if (P.id !== 'leave') return; const C = {}; P.cols.forEach((c) => { C[c.name] = c.key; });
    const dd = (v) => String(v || '').replace(/[-\/]/g, '.');
    const L = (D || []).filter((r) => r && !r.draft && r[C['직원']]).map((r) => ({ id: String(this.rowKey(r)), who: String(r[C['직원']] || ''), kind: String(r[C['종류']] || ''), s: dd(r[C['시작일']]), e: dd(r[C['끝일']]), st: r.status || P.tabs[0] }));
    const j = JSON.stringify({ v: 1, L }); if (j === this._lvMirJ) return; this._lvMirJ = j;
    try { if (localStorage.getItem('hada-v3-leave') !== j) localStorage.setItem('hada-v3-leave', j); } catch (e) {} }
