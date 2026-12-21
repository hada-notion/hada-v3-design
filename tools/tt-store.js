  // ── 공용 시간표 저장 (tools/tt-store.js) — 시간표 · 출결 화면이 같이 씀 ──
  // 대표 261208 "수업 > 시간표 표와 클래스 시간표가 같은 저장을 쓰게". 브라우저 저장 두 곳(같은 출처라 두 화면이 함께 읽음):
  //  hada-v3-tt  = { v:1, L:[{ k, cls(클래스 처음 이름), day, s, e, room, from, to }] } — 시간표 줄 원본(한 줄 = 한 요일 수업)
  //  hada-v3-cls = { 클래스 처음 이름: 지금 이름 } — 클래스 화면이 쓰고, 시간표·등록 화면이 이름을 따라 보여 줌
  // 한 화면이 바꾸면 다른 화면은 storage 알림으로 다시 그림. 되돌리기는 바꾸기 전 줄 목록을 되돌리기 판(lx.__tt)에 실어 보냄.
  ttDef() {
    const L = [];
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
  clsNames() { const raw = this.ttLS('hada-v3-cls'); if (raw !== this._clsR || !this._clsN) { this._clsR = raw; let o = null; try { o = JSON.parse(raw || 'null'); } catch (e) {} this._clsN = o && typeof o === 'object' ? o : {}; } return this._clsN; }   /* 같은 글이면 다시 풀지 않음(읽기만 — 속도 261217) */
  clsNm(k0) { const N = this.clsNames(); return N[k0] || k0; }
  clsK0(name) { const N = this.clsNames(), k = Object.keys(N).find((x) => N[x] === name); return k || name; }
  // 되돌리기로 돌아온 판에 실린 시간표(lx.__tt)를 저장에 되돌림 — 그리기 중이라 state를 바로 고침
  ttUndoIn() { const L = this.undoTake('__tt'); if (L) this.ttSave(L); }
  ttStatus(from, to) { const T = this.today(); if (from && from > T) return '예정'; if (to && to < T) return '완료'; return '적용 중'; }
  // ○진도 줄(가벼운 읽기 — 클래스 · 수강 화면용. 진도 화면의 계산 progRowsX와 같은 규칙): 진도 화면 저장(hada-v3-screen-prog) + 반 교재(hada-v3-cb)에서 저절로 생기는 '다음' 줄. 위치 · 진도율 = 학습기록(slogstd)의 가장 최근 나간 단원 ÷ 교재 단원 수, 손으로 고친 위치(pos)가 있으면 그것
  cbProgRows() {
    const X = this.calLx('prog'), del = X.del || {}, ED = X.ed || {}, MV = X.mv || {}, BK = {}; this.calLxRows('lib').forEach((b) => { BK[b.name] = b; });
    const D = (X.add || []).filter((a) => a && !a.draft && !del[a.nid] && !del[a.name]).map((a) => Object.assign({ status: '다음' }, a));
    this.cbRead().forEach((c) => { if (c && c.cls && c.book && BK[c.book] && !D.some((r) => r.name === c.cls && r.book === c.book && !r.stu)) { const nid = 'cb-' + c.cls + '|' + c.book; if (!del[nid]) D.push({ nid, name: c.cls, book: c.book, stu: '', status: '다음' }); } });
    return D.map((r) => { const k = r.nid || r.name, o = ED[k] || {}, q = Object.assign({}, r, o, MV[k] ? { status: MV[k] } : {}), b = BK[q.book], rc = this.cbRecs(q.name, q.book, q.stu)[0]; q.derived = String(r.nid || '').indexOf('cb-') === 0; q.unit = q.unit || ''; q.rate = Number(q.rate) || 0;
      const at = (u) => { const n = parseInt(String(u).replace(/[^0-9].*$/, ''), 10), t = b && +b.units; return n > 0 && t > 0 ? Math.min(1, n / t) : 0; };
      const rcU = rc ? this.calCol('slogstd', rc, '나간 단원') : ''; if (rcU) { q.unit = rcU; q.rate = at(rcU) || q.rate; } if (o.pos != null) { q.unit = o.pos; q.rate = at(o.pos); } return q; });
  }
  cbRecs(cls, book, stu) { const g = (a, n) => this.calCol('slogstd', a, n); return this.calLxRows('slogstd').filter((a) => g(a, '수업') === cls && g(a, '교재') === book && (!stu || g(a, '학생') === stu)).sort((a, b) => String(g(b, '날짜')).localeCompare(String(g(a, '날짜')))); }   /* 학습기록 줄을 칸 이름으로(card-lib SCRC slogstd) */

  // 읽기 전용 주간 시간표(6-2 — 클래스 · 시즌 · 강의실 보조창 '시간표' 탭): 요일 × 시각 격자(공용 wk)에 줄을 배경 블록으로만 그림. o = { id, pk, on(줄) => bool, label?(줄) => 블록 글, note, all?(끝난 줄도) } — 넣기 · 고치기는 클래스 › 시간표
  ttRoEm(o) { const tn = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? +m[1] + (+m[2]) / 60 : null; }, D = '월화수목금토일', T = this.today(), dd = (v) => String(v || '').replace(/\./g, '-');
    const LN = () => this.ttL().filter((x) => (o.all || !x.to || dd(x.to) >= T) && o.on(x)).sort((a, b) => D.indexOf(a.day) - D.indexOf(b.day) || String(a.s).localeCompare(String(b.s))), L0 = LN();
    const lo = Math.min(9, Math.floor(Math.min.apply(null, [9].concat(L0.map((x) => tn(x.s)).filter((v) => v != null))))), hi = Math.max(22, Math.ceil(Math.max.apply(null, [22].concat(L0.map((x) => tn(x.e)).filter((v) => v != null)))));
    return { id: o.id, pk: o.pk, t: '시간표', unit: '줄', none: '', key: (x) => x.k, line: (x) => ({ t: x.day + ' ' + x.s + '–' + x.e }), rows: LN, perm: { add: false, edit: false },
      wk: { days: D, from: lo, to: Math.min(24, hi), snap: 15, merge: false, rows: () => [], set: () => {}, bg: () => LN().map((x) => ({ d: x.day, s: x.s, e: x.e, t: o.label ? o.label(x) : (x.room || '') })), note: o.note || '읽기 전용입니다 — 시간표는 클래스 › 시간표에서 넣고 고칩니다.' } }; }
