  // ── 근무일정 = 직원 근무 시간표(요일 반복 줄) — 수업을 만드는 시간표와 같은 관계. 줄 원본 = 저장 hada-v3-shift(근무시각 원본 하나, 총괄 승인 261211). 직원 표 · 보조창 근무 탭 · 캘린더가 같은 저장을 읽음 ──
  //   { v:1, L:[{ k, who, day('월'~'일' 한 글자), s, e, from, to }] } · 수정 · 복제 · 삭제 · 추가는 이 화면 판(lx)에 잠깐 얹혔다가 알림(notice) 때 저장으로 옮겨짐(되돌리기에 바꾸기 전 줄 목록을 실음). 칸 키: c0 직원 · c1 요일 · c2 출근 · c3 퇴근 · c4 적용 시작 · c5 적용 끝
  shDow() { return ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일']; }
  shNames() { try { const o = JSON.parse(localStorage.getItem('hada-v3-staff') || 'null'); return o && Array.isArray(o.L) ? o.L.filter((x) => x && x.name && x.status !== '퇴사').map((x) => x.name) : []; } catch (e) { return []; } }
  shSt(a, b) { const T = this.today().replace(/-/g, '.'), n = (v) => String(v || '').replace(/-/g, '.'); if (a && n(a) > T) return '예정'; if (b && n(b) < T) return '완료'; return '적용 중'; }
  // 근무 저장 읽기 · 쓰기(shL · shSave)는 공용 shift-rule.js — 직원 화면과 같은 길 하나
  shNewK() { this._shSeq = (this._shSeq || 0) + 1; return 'sh' + Date.now().toString(36) + this._shSeq; }
  shUndoIn() { const L = this.undoTake('__sh'); if (L) this.shSave(L); }   /* 공용 되돌리기 꾸러미(undoTake · 열쇠 __sh) */
  // 저장 전 줄 검사(공용 cellRule → rowCheck 훅: 칸 입력 · 붙여넣기 · 채우기 · 일괄 편집이 줄마다 부름 — 걸린 줄만 막힘) = 공용 shRule(shift-rule.js). 한 번도 다 차지 않은 새 줄은 '작성 중'이라 통과
  rowCheck(r, next) { const g = (c) => (next && next[c] !== undefined ? next[c] : r ? r[c] : '') || '', k = (r && r.k0) || '__new', x = { k, who: g('c0'), day: String(g('c1')).slice(0, 1), s: g('c2'), e: g('c3'), from: g('c4'), to: g('c5') };
    const L0 = this.shL(), o = L0.find((y) => y.k === k); if (!this.shReady(x) && !(o && this.shReady(o))) return '';
    const all = this.plData().filter((y) => y && y.k0 !== k).map((y) => ({ k: y.k0 || '', who: y.c0 || '', day: String(y.c1 || '').slice(0, 1), s: y.c2 || '', e: y.c3 || '', from: y.c4 || '', to: y.c5 || '' }));
    return this.shRule(x, all); }
  // 묶음 검사(공용 rowsCheck 훅 — 붙여넣기 · 채우기 · 일괄 편집처럼 여러 줄이 한 번에 바뀔 때): 바뀐 줄을 모두 얹은 줄 목록을 공용 shRuleAll로 — 새 줄끼리 겹침도 잡음. 걸리면 그 동작 전체를 저장하지 않음(엔진). 다 차지 않은 새 줄은 '작성 중'이라 뺌
  rowsCheck(L) { const M = (y) => ({ k: y.k0 || '', who: y.c0 || '', day: String(y.c1 || '').slice(0, 1), s: y.c2 || '', e: y.c3 || '', from: y.c4 || '', to: y.c5 || '' }), L0 = this.plData().filter(Boolean).map(M), A = L0.map((y) => Object.assign({}, y));
    (L || []).forEach((p, i) => { const r = p && p.r, nx = (p && p.next) || {}, k = (r && r.k0) || '__new' + i, x = M(Object.assign({}, r || {}, nx)); x.k = k; const j = A.findIndex((y) => y.k && y.k === k); if (j >= 0) A[j] = x; else A.push(x); });
    const bad = this.shRuleAll(A.filter((y) => this.shReady(y) || L0.some((z) => z.k === y.k)), L0); return bad ? bad.t : ''; }
  srcData0() {
    this.shUndoIn(); const L = this.shL(), cnt = {}, used = {};
    const R = L.map((x) => { const base = ((x.who || '') + ' ' + (x.day ? x.day + '요일' : '')).trim(); cnt[base] = (cnt[base] || 0) + 1; return { x, base }; });
    return R.map(({ x, base }) => { let nm = (cnt[base] > 1 ? base + ' ' + (x.s || '') : base).trim() || '새 근무'; while (used[nm]) nm += ' ·'; used[nm] = 1;
      return { k0: x.k, name: nm, status: this.shSt(x.from, x.to), f: { '직원': x.who || '', '요일': x.day ? x.day + '요일' : '', '출근': x.s || '', '퇴근': x.e || '', '적용 시작': x.from || '', '적용 끝': x.to || '' } }; });
  }
  plPost(r) { return Object.assign({}, r, { status: this.shSt(r.c4, r.c5) }); }
  plOptHook(n) {   // 공용 plOptX 훅 — 요일·직원 칸만(나머지는 공용이 만듦)
    if (n === '요일') return { opts: () => this.shDow(), chip: () => false, optChip: () => null };
    if (n === '직원') return { opts: () => this.shNames(), chip: () => false, optChip: () => null };
  }
  // 이 화면 판에 얹힌 변경을 저장으로 옮김 → 바꾸기 전 줄 목록(바뀐 게 없으면 null)
  shFlush() {
    const X = this.state.lx || {}; if (!Object.keys(X.ed || {}).length && !(X.dup || []).length && !(X.add || []).length && !Object.keys(X.del || {}).length) return null;
    const L0 = this.shL(), byK = {}, seen = {}, dupN = {}; L0.forEach((x) => { byK[x.k] = x; }); (X.dup || []).forEach((d) => { dupN[d.name] = 1; });
    const L = this.plData().map((r) => { let k = r.k0; if (!k || !byK[k] || seen[k] || dupN[r.name]) k = this.shNewK(); seen[k] = 1;
      return { k, who: r.c0 || '', day: String(r.c1 || '').slice(0, 1), s: r.c2 || '', e: r.c3 || '', from: r.c4 || '', to: r.c5 || '' }; });
    { const was = (x) => byK[x.k] && this.shReady(byK[x.k]), bad = this.shRuleAll(L.filter((x) => this.shReady(x) || was(x)), L0); if (bad) return { bad: bad.t }; }   /* 공용 근무 줄 검사(shift-rule.js · 서버 판 68 문구) — 바뀐 줄만. 다 찬 줄은 검사, 다 찼던 줄을 반쯤 비우는 것도 검사(막음). 한 번도 다 차지 않은 새 줄 = '작성 중'(shReady 거짓 — 서버로 보내지 않음, 다 차는 순간 검사) */
    this.shSave(L); this.setState({ lx: Object.assign({}, X, { ed: {}, dup: [], add: [], del: {} }) }); return L0;
  }
  noticeHook(t, undo) { const L0 = this.shFlush(); if (L0 && L0.bad) { const X = this.state.lx || {}; this.setState({ lx: undo ? Object.assign({}, undo) : Object.assign({}, X, { ed: {}, dup: [], add: [], del: {} }) }); return { t: '저장하지 않았습니다 — ' + L0.bad, undo: null }; }   /* 마지막 그물: 칸 길은 rowCheck가 저장 전에 막음 — 여기 걸리는 건 rowCheck를 안 거치는 길(복제 · 캘린더 끌어 옮기기 등)뿐, 그 변경만 바꾸기 전으로 */
    return this.undoPut(undo, '__sh', L0); }   // 알림 직전 대기 저장 비우고 되돌리기에 실음(공용 notice 훅 · 공용 꾸러미 undoPut)
