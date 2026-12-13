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
  plExtra(r) { const n = this.rmTtCount(String(this.rowKey(r)));   // 공용 plBlocks 훅
    return { pv: { t: '이 강의실을 쓰는 것', lines: [{ t: '시간표 ' + n + '줄이 이 강의실을 씁니다', s: n ? '사용 안 함으로 바꾸면 새 시간표에서 고를 수 없습니다(기존 줄은 그대로)' : '시간표에서 이 강의실을 고르면 여기에 모입니다' }], note: '' } }; }
  // ── 서버 모드(읽기 전용, 입구 ?srv=1 로그인): 줄을 서버 보기 '강의실목록'(이름 · 관 · 정원 · 층 · 순서 · 사용 · 색)에서 읽어 표에 보임(tools/srv-rows.js). 추가 · 수정 · 삭제는 서버 연결 다음 판 — 지금은 막고 이유를 알림. 서버 모드가 꺼져 있으면 아래는 모두 원래 그대로 ──
  srvSlice() { return '강의실목록'; }
  srvWatch() { return /^rooms/; }   // 실시간: 강의실 표가 바뀌면 목록을 다시 읽음
  srcData0() {
    if (!this.srvOn()) return [];
    const P = this.PS(), rows = this.srvRows0().map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]);
      return { o: Number(T('순서')) || 0, r: { k0: 'srv:' + x.row, name: T('이름'), status: T('사용') === 'false' ? P.tabs[1] : P.tabs[0], f: { '정원': T('정원'), '층': T('층'), '색': T('색') } } }; });
    return rows.sort((a, b) => a.o - b.o).map((x) => x.r);
  }
  plPerm() { if (!this.srvOn()) return undefined; const why = '서버에 연결된 화면은 아직 읽기만 합니다(강의실 추가 · 수정은 다음 판)';
    return { make: { v: '불가', why }, edit: { v: '불가', why }, trash: { v: '불가', why }, trashKind: 'none' }; }
  static { this.srvWrap({ renderVals(o) { return this.srvEmpty(o.call(this)); } }); }
