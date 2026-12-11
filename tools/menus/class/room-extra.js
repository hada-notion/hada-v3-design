  // ── 클래스 › 강의실 = 수업이 열리는 방 목록(대표 261211 · 총괄: 이름 · 정원(선택) · 사용 여부 · 색 · 층(선택)) ──
  //   시간표 줄이 이 방을 고름(줄 `room` = 이름 · `rid` = 방 id). 이름을 바꾸면 시간표 줄의 `room`도 따라 바뀜(다른 화면은 이름을 읽음). 같은 시간 같은 방이 겹치면 시간표 화면이 경고(막지 않음).
  //   저장 hada-v3-room = [{ id, name, cap(숫자 · 없으면 0), on(사용 여부), color, floor }] — 서버가 올리는 rooms와 맞추는 중(열 이름은 바뀔 수 있음)
  rmCols() { const C = {}; this.PS().cols.forEach((c) => { C[c.name] = c.key; }); return C; }
  rmTtCount(id) { try { return ((JSON.parse(localStorage.getItem('hada-v3-tt') || '{}') || {}).L || []).filter((x) => x.rid === id).length; } catch (e) { return 0; } }
  plMirror(D) {
    if (typeof localStorage === 'undefined') return; const P = this.PS(); if (P.id !== 'room') return; const C = this.rmCols();
    const L = (D || []).filter((r) => r && !r.draft && r.name).map((r) => ({ id: String(this.rowKey(r)), name: String(r.name), cap: Number(r[C['정원']]) || 0, on: r.status !== P.tabs[1], color: String(r[C['색']] || ''), floor: String(r[C['층']] || '') }));
    const j = JSON.stringify(L); if (j === this._rmMirJ) return; this._rmMirJ = j;
    try { if (localStorage.getItem('hada-v3-room') !== j) localStorage.setItem('hada-v3-room', j);
      // 이름이 바뀐 방 = 그 방을 고른 시간표 줄의 room 이름도 같이
      const T = JSON.parse(localStorage.getItem('hada-v3-tt') || '{}') || {}; let ch = 0; (T.L || []).forEach((x) => { const m = x.rid && L.find((y) => y.id === x.rid); if (m && m.name !== x.room) { x.room = m.name; ch = 1; } }); if (ch) localStorage.setItem('hada-v3-tt', JSON.stringify(T));
    } catch (e) {} }
  plBlocks(r, c) {
    const P = this.SPEC(), TC = (P.tabs.find((x) => x.status === r.status) || {}).cols || P.cols, n = this.rmTtCount(String(this.rowKey(r)));
    return { secs: this.asSecs([{ title: '기본 정보', rows: TC.filter((col) => col.name !== P.tn).map((col) => ({ id: col.key, k: col.name, v: this.attrText(r, col.name) })) }], c, 0),
      pv: { t: '이 강의실을 쓰는 것', lines: [{ t: '시간표 ' + n + '줄이 이 강의실을 씁니다', s: n ? '사용 안 함으로 바꾸면 새 시간표에서 고를 수 없습니다(기존 줄은 그대로)' : '시간표에서 이 강의실을 고르면 여기에 모입니다' }], note: '' } }; }
