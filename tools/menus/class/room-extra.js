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
  // ── 6-2 클래스 › 강의실(대표 261221 메뉴-탭 초안): 보조창만(개별 페이지 없음) · 탭 = 정보 · 시간표(빈 시간 보기) · 칸 = 정원 · 시간표(이번 주 블록 수) · 순서 끌기(명세 orderCol '순서', 칸은 처음엔 숨김). 도우미 없음(초안) ──
  rmTtNow(id) { const T = this.today(); try { return ((JSON.parse(localStorage.getItem('hada-v3-tt') || '{}') || {}).L || []).filter((x) => x.rid === id && (!x.to || String(x.to).replace(/\./g, '-') >= T)).length; } catch (e) { return 0; } }
  plPost(r) { const n = this.rmTtNow(String(this.rowKey(r))); return Object.assign({}, r, { [this.rmCols()['시간표']]: n ? n + '줄' : '' }); }
  plColX(a) { return a === '순서' ? { hide: true } : null; }
  plAsideX() { return { ntabs: () => (this.srvOn() ? [] : ['시간표']),   /* 서버 길은 시간표 줄을 이 화면이 아직 못 읽어 탭을 두지 않음 */
    ntEm: (r, tab) => (tab === '시간표' ? this.ttRoEm({ id: 'rmtt', pk: this.rowKey(r), on: (x) => x.rid === String(this.rowKey(r)), label: (x) => this.clsNm(x.cls), note: '회색 = 수업이 있는 시간 · 빈 곳 = 빈 시간입니다(읽기 전용) — 시간표는 클래스 › 시간표에서 넣고 고칩니다.' }) : null) }; }
  plExtra(r) { const n = this.rmTtCount(String(this.rowKey(r)));   // 공용 plBlocks 훅
    return { pv: { t: '이 강의실을 쓰는 것', lines: [{ t: '시간표 ' + n + '줄이 이 강의실을 씁니다', s: n ? '사용 안 함으로 바꾸면 새 시간표에서 고를 수 없습니다(기존 줄은 그대로)' : '시간표에서 이 강의실을 고르면 여기에 모입니다' }], note: '' } }; }
  // ── 서버 모드(입구 ?srv=1 로그인, 대표 261214): 줄을 서버 보기 '강의실목록'(이름 · 관 · 정원 · 층 · 순서 · 사용 · 색)에서 읽고(tools/srv-rows.js), 추가 · 수정 · 복제 · 삭제는 예시 길과 같은 창 · 같은 줄에서 알림 때 서버로 보냄(srvPlFlush). 서버 모드가 꺼져 있으면 아래는 모두 원래 그대로 ──
  //   서버 문서 docs/화면-창구-연결.md 판 63: 표 rooms · 만들기 = op create(칸 name · branch_id · capacity · floor · ord · in_use · color) · 칸 고치기 = op edit(보기 칸의 src) · 삭제 = op trash(휴지통, 영구 삭제 아님). 막히면 서버 why를 그대로 알림(예: 원장만 · 이름 겹침 · 층 1~20자)
  srvSlice() { return '강의실목록'; }
  srvWatch() { return /^rooms/; }   // 실시간: 강의실 표가 바뀌면 목록을 다시 읽음
  srcData0() { return []; }   // 예시 길: 계산 줄 없음 — 서버 길은 아래 srvWrap
  srcDataSrv() {
    const P = this.PS(), rows = this.srvRows0().map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]);
      return { o: Number(T('순서')) || 0, r: { k0: 'srv:' + x.row, name: T('이름'), status: T('사용') === 'false' ? P.tabs[1] : P.tabs[0], f: { '정원': T('정원'), '층': T('층'), '색': T('색'), '순서': T('순서') } } }; });
    return rows.sort((a, b) => a.o - b.o).map((x) => x.r);
  }
  plPerm() { return undefined; }
  noticeHook(t, undo) { return this.stoNotice ? this.stoNotice(t, undo) : null; }   // 예시 길: 원래 알림 그대로 — 서버 길은 아래 srvWrap
  srvPlCfg() {
    const P = this.PS(), C = this.rmCols(), dg = (v) => String(v == null ? '' : v).replace(/[^0-9]/g, ''), tx = (v) => String(v == null ? '' : v).trim();
    const vals = (r) => ({ name: tx(r.name), capacity: dg(r[C['정원']]), floor: tx(r[C['층']]), color: tx(r[C['색']]), ord: dg(r[C['순서']]), in_use: r.status === P.tabs[1] ? 'false' : 'true' });
    return { t: 'rooms',
      make: (r) => { const br = this.srvBrDef(), v = vals(r); if (!br) return { why: '볼 수 있는 관이 없어 추가하지 못했습니다' };
        const o = { name: v.name, branch_id: br.id, in_use: v.in_use }; if (v.capacity) o.capacity = v.capacity; if (v.floor) o.floor = v.floor; if (v.color) o.color = v.color; if (v.ord) o.ord = v.ord; return { values: o }; },
      jobs: (r, x) => { const K = x.cells || {}, T = (k) => this.srvT(K[k]), v = vals(r), J = [], put = (col, val) => { if (K[col]) J.push({ c: K[col], col, val }); };
        if (v.name && v.name !== tx(T('이름'))) put('이름', v.name);
        if (v.capacity !== dg(T('정원'))) put('정원', v.capacity || null);
        if (v.floor !== tx(T('층'))) put('층', v.floor || null);
        if (v.color !== tx(T('색'))) put('색', v.color || null);
        if (v.ord && v.ord !== dg(T('순서'))) put('순서', v.ord);   /* 순서 끌기(6-2) = 서버 순서 칸 */
        if ((v.in_use === 'true') !== (T('사용') !== 'false')) put('사용', v.in_use);
        return J; } };
  }
  static { this.srvWrap({ srcData0() { return this.srcDataSrv(); }, noticeHook(o, t, undo) { return this.srvPlFlush(t, this.srvPlCfg()); }, renderVals(o) { return this.srvEmpty(o.call(this)); } }); }
