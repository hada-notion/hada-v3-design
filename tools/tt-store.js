  // ── 공용 시간표 저장 (tools/tt-store.js) — 수업 > 클래스(gen-class)와 수업 > 시간표(gen-db "tt")가 같이 씀 ──
  // 대표 261208 "수업 > 시간표 표와 클래스 시간표가 같은 저장을 쓰게". 브라우저 저장 두 곳(같은 출처라 두 화면이 함께 읽음):
  //  hada-v3-tt  = { v:1, L:[{ k, cls(클래스 처음 이름), day, s, e, room, from, to }] } — 시간표 줄 원본(한 줄 = 한 요일 수업)
  //  hada-v3-cls = { 클래스 처음 이름: 지금 이름 } — 클래스 화면이 쓰고, 시간표·등록 화면이 이름을 따라 보여 줌
  // 한 화면이 바꾸면 다른 화면은 storage 알림으로 다시 그림. 되돌리기는 바꾸기 전 줄 목록을 되돌리기 판(lx.__tt)에 실어 보냄.
  ttDef() {
    const L = [], add = (cls, from, to, T) => T.forEach(([day, s, e, room]) => L.push({ k: cls + '|' + day + '|' + s, cls, day, s, e, room, from, to }));
    add('중2 수학 A반', '2026-03-02', '', [['월', '17:00', '18:30', '강의실 1'], ['수', '17:00', '18:30', '강의실 1']]);
    add('중3 수학 A반', '2026-03-02', '', [['화', '18:30', '20:00', '강의실 1'], ['목', '18:30', '20:00', '강의실 1']]);
    add('중2 영어 클리닉', '2026-05-04', '', [['금', '17:00', '18:30', '강의실 2']]);
    add('초6 수학 기초반', '2027-03-02', '', [['월', '15:30', '16:40', '강의실 1'], ['수', '15:30', '16:40', '강의실 1']]);
    add('고1 영어 독해반', '2026-03-02', '2026-11-30', [['화', '20:00', '21:30', '강의실 2'], ['목', '20:00', '21:30', '강의실 2']]);
    add('중1 수학 1:1', '2027-01-05', '', [['토', '10:00', '11:00', '강의실 3']]);
    return L;
  }
  ttLS(k) { try { return typeof localStorage !== 'undefined' ? localStorage.getItem(k) : null; } catch (e) { return null; } }
  ttListen() {
    if (this._ttOn || typeof window === 'undefined' || !window.addEventListener) return; this._ttOn = true;
    window.addEventListener('storage', (e) => { if (e.key === 'hada-v3-tt' || e.key === 'hada-v3-cls') this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); });
  }
  ttL() {
    this.ttListen(); const raw = this.ttLS('hada-v3-tt');
    if (raw !== this._ttRaw) { this._ttRaw = raw; let o = null; try { o = JSON.parse(raw || 'null'); } catch (e) {} this._ttC = o && o.v === 1 && Array.isArray(o.L) ? o.L : this.ttDef(); }
    return this._ttC.map((x) => Object.assign({}, x));
  }
  ttSave(L) { const raw = JSON.stringify({ v: 1, L }); try { localStorage.setItem('hada-v3-tt', raw); } catch (e) {} this._ttRaw = null; }
  ttNewK() { this._ttSeq = (this._ttSeq || 0) + 1; return 'n' + Date.now().toString(36) + this._ttSeq; }
  // 클래스 이름 표: 처음 이름 → 지금 이름(없으면 처음 이름 그대로)
  clsNames() { let o = null; try { o = JSON.parse(this.ttLS('hada-v3-cls') || 'null'); } catch (e) {} return o && typeof o === 'object' ? o : {}; }
  clsNm(k0) { const N = this.clsNames(); return N[k0] || k0; }
  clsK0(name) { const N = this.clsNames(), k = Object.keys(N).find((x) => N[x] === name); return k || name; }
  // 되돌리기로 돌아온 판에 실린 시간표(lx.__tt)를 저장에 되돌림 — 그리기 중이라 state를 바로 고침
  ttUndoIn() { const X = this.state.lx; if (!X || !X.__tt) return; const L = X.__tt, lx = Object.assign({}, X); delete lx.__tt; this.state.lx = lx; this.ttSave(L); }
  ttStatus(from, to) { const T = this.today(); if (from && from > T) return '예정'; if (to && to < T) return '끝남'; return '적용 중'; }
