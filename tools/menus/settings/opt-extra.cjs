// 설정 › 옵션 덧붙임 — 요약표 꼴(대표 261221 · 기획서 12-설정-옵션 3장 · 판 D2a · D2b · F1): 표 한 줄 = 옵션 목록 하나, 값 칸에 색 칩이 정한 순서대로 보이고,
//   줄을 누르거나 Space → 보조창 값 판(공용 부품 opt-vals — 값 줄 = 고르기 줄 부품 pick-rows)에서 순서 · 색 · 이름 · 새 값 · 사용 중지 · 다시 쓰기를 바로 저장.
//   값 원본 = 화면 상태 lx.ov[목록 이름](줄 목록), 없으면 명세 opt 의 처음 값(rowsBy). 다른 화면이 읽는 저장 hada-v3-opt['opt'][목록] = [{ n, c, on, p, x(목록 전용 칸 값) }] — 이 화면이 내보냄(plPubMap).
//   다른 화면의 고르기 창이 고친 것(optPut)은 opPutHere로 이 화면 상태에 들어옴 → 표 칸 · 필터칩 · 고르기 창 · 옵션 화면이 한 목록.
//   정해진 상태 목록(상태 장부 STK · 학생 상태, 물음과 답 Q12)도 자물쇠 줄로 같은 표에 나옴 — 열어 보기만.
module.exports = () => {
  const M = require('./opt-meta.cjs'), seed = {}, cols = {}, AT = M.usedAt();
  M.NAMES.forEach((n) => { cols[n] = M.OPT.tabCols[n]; seed[n] = M.seedOf(n); });
  const order = [].concat(...M.GROUPS.map((g) => g.f)), grp = Object.fromEntries(order.map((n) => [n, M.GROUP_OF[n].replace(/ 설정$/, '')]));
  const OPS = { items: Object.fromEntries(Object.keys(M.ITEMS).map((n) => [n, M.ITEMS[n][1] ? 'closed' : 'open'])), names: M.NAMES, order, grp, grpV: Object.fromEntries(M.GROUPS.map((g) => [g.n.replace(/ 설정$/, ''), g.v])), seed, cols, used: AT.used, stUsed: AT.st, spAt: AT.sp, fixv: M.FIXV, lock: M.LOCK, prep: M.PREP, seedNames: Object.fromEntries(Object.keys(seed).map((k) => [k, seed[k].map((x) => x.n)])) };
  return `  // ── 설정 › 옵션 덧붙임(tools/menus/settings/opt-extra.cjs) ──
  OPS() { return ${JSON.stringify(OPS)}; }
  /* ── 요약표(D2a): 줄 = 옵션 목록 하나(묶음 순서) + 상태 목록(F1 · 자물쇠) ── */
  opStLists() { if (this._opSt) return this._opSt; const K = this.STK(), o = { '학생 상태': Object.keys(this.STUK()).filter((k) => !/^‹/.test(k)) }; Object.keys(K).forEach((k) => { o[k] = Object.keys(K[k]); }); return (this._opSt = o); }   /* 상태 장부(val-lib STK · 학생 상태 STUK) — 값 · 순서 · 색 모두 장부 그대로 */
  opLabel(n) { return n === '기타경비' ? '청구 항목' : n === '단위 목록' ? '단위' : n; }   /* 화면에 보이는 항목 이름(기획서 2장) — 저장 · 서버 이름은 그대로 */
  srcData0() { const O = this.OPS(), row = (n, g, st) => ({ k0: 'op|' + n, name: st ? n : this.opLabel(n), status: st ? '상태' : O.grpV[g], school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0, x: { list: n, st: !!st }, f: { '묶음': g, '값': '', '고칠 수 있는 정도': this.opLvT(st ? 'lock' : this.opLv(n)), '쓰이는 곳': this.opUsed(n, st).length + '곳' } });
    return O.order.map((n) => row(n, O.grp[n], false)).concat(Object.keys(this.opStLists()).map((n) => row(n, '상태', true))); }
  plPerm() { const why = '옵션 목록은 정해져 있습니다 — 줄을 열어 값을 고칩니다'; return { make: { v: '불가', why }, trash: { v: '불가', why }, trashKind: 'none' }; }
  plPost(r) { return r; }
  /* 고칠 수 있는 정도(기획서 3장): plus 더하기 = 값까지 · pen 펜 = 색 · 순서 · lock 자물쇠 = 보기만 · prep = 준비 중(서버 자리 없음) */
  opLv(n) { const O = this.OPS(); return !O.names.includes(n) ? 'lock' : O.prep[n] ? 'prep' : ['진도 단계', '우선순위', '연차 기준'].includes(n) ? 'lock' : O.fixv.includes(n) ? 'pen' : 'plus'; }   /* 진도 단계 · 우선순위 = 상태 색(기획서 5장) · 연차 기준 = 한 줄 설정(1장 B3) */
  opLvT(lv) { return { plus: '값까지', pen: '색 · 순서', lock: '보기만', prep: '준비 중' }[lv] || ''; }
  opLvOf(r) { return r.st ? 'lock' : this.opLv(r.list); }
  opLvKey(t) { return ['plus', 'pen', 'lock', 'prep'].find((k) => this.opLvT(k) === t) || ''; }
  opUsed(n, st) { const O = this.OPS(); return (st ? O.stUsed[n] : O.used[n]) || []; }   /* 쓰이는 곳 [{ t, m [큰 메뉴, 하위 메뉴] | null }] — opt-meta usedAt 한 길 */
  /* 값 목록 한 길(표 칸 칩 · 값 판 줄): [{ n, c [바탕, 글자], on, x(원본 줄) }] — 옵션 = 화면 원본(opL) 순서 · 색, 상태 = 상태 장부 */
  opVals(n, st) { const G = this.optGrey(); if (st) return (this.opStLists()[n] || []).map((v) => ({ n: v, c: this.stChip(n, v) || G, on: true, x: null }));
    const offUp = n === '과목' ? new Set(this.opL('영역').filter((a) => !this.opOn(a)).map((a) => a.n)) : null;   /* 영역을 끄면 그 아래 과목도 새로 고르는 목록에서 빠짐(plPubMap과 같은 판정) — up = 윗칸 때문에 꺼진 값 */
    return this.opL(n).filter((x) => String(x.n || '').trim()).map((x) => { const up = !!offUp && offUp.has(x['x:영역']); return { n: String(x.n), c: (x.c && this.optClr(x.c)) || G, on: this.opOn(x) && !up, up: up && this.opOn(x), x }; }); }
  plColX(name) { if (name === '값') return { type: 'msel', max: 7, none: '값 없음 — 열어서 더하기', opts: (r) => this.opVals(r.list, r.st).map((v) => ({ id: v.n, name: v.n, bg: v.c[0], ink: v.c[1] })), get: (r) => this.opVals(r.list, r.st).filter((v) => v.on).map((v) => v.n) };
    if (name === '고칠 수 있는 정도') return { look: (r, t) => ({ mark: { d: this.ovLvD(this.opLvKey(t)), ink: '⟦값:회색-6|글자⟧' } }) };
    return null; }
  /* 필터칩 3개(묶음 · 고칠 수 있는 정도 · 쓰이는 곳) — 고른 값은 화면 상태 opFl(저장 안 함). 쓰이는 곳 = 그 목록을 쓰는 큰 메뉴 */
  opAtOf(r) { const L = Array.from(new Set(this.opUsed(r.list, r.st).map((u) => (u.m ? u.m[0] : '그 밖')))); return L.length ? L : ['없음']; }
  opHeadChips() { const F = this.state.opFl || {}, O = this.OPS(), set = (k) => (next) => this.setState({ opFl: Object.assign({}, this.state.opFl || {}, { [k]: next }) }), R = this.srcData0();
    const G = Array.from(new Set(R.map((r) => r.f['묶음']))), A = Array.from(new Set([].concat(...R.map((r) => this.opAtOf(r.x))))), it = (L) => L.map((t) => ({ t }));
    return [{ id: 'grp', label: '묶음', sel: F.grp || [], items: it(G), set: set('grp') }, { id: 'lv', label: '고칠 수 있는 정도', sel: F.lv || [], items: it(['plus', 'pen', 'lock', 'prep'].map((k) => this.opLvT(k))), set: set('lv') }, { id: 'at', label: '쓰이는 곳', sel: F.at || [], items: it(A), set: set('at') }]; }
  opFlHit(r) { const F = this.state.opFl || {}, g = F.grp || [], l = F.lv || [], a = F.at || []; if (!g.length && !l.length && !a.length) return true; const O = this.OPS();
    return (!g.length || g.includes(r.st ? '상태' : O.grp[r.list])) && (!l.length || l.includes(this.opLvT(this.opLvOf(r)))) && (!a.length || this.opAtOf(r).some((x) => a.includes(x))); }
  opIcMenu() { return { '학습': ['라이브러리', '교재'], '학생·학교': ['학생', '학생 목록'], '재무': ['재무', '수강료'], '직원·운영': ['직원', '직원'] }; }   /* 줄 아이콘 = 그 묶음이 쓰이는 메뉴의 사이드 아이콘 */
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(), O = this.OPS();
    s.icon = Object.assign({}, s.icon, { d: (r) => { const P = r && !r.st ? this.opIcMenu()[O.grpV[O.grp[r.list]]] : null; return P ? this.markDOf(P[0], P[1]) : ''; } });
    s.headChips = () => this.opHeadChips(); s.headFilter = (r) => this.opFlHit(r);
    const H0 = s.aside && s.aside.head;
    s.aside = Object.assign({}, s.aside, { head: (r) => Object.assign({}, (H0 ? H0.call(this, r) : {}) || {}, { info: [] }), label: '옵션 값 판', infoAside: true, tabs: ['옵션 수정'], ntabs: ['쓰이는 곳'], em: () => null, blocks: (r, c, tab) => (!r ? {} : { ov: this.opPanel(r, tab === '쓰이는 곳') }), noPage: true });   /* 보조창 탭 둘(대표 261221): 옵션 수정 = 값 판 · 쓰이는 곳 = 이 목록을 고르는 화면 목록 */   /* 개별 페이지 없음(대표 261214 원칙 H) — 보조창 값 판 하나 */
    return (this._spX = s); }
  /* ── 보조창 값 판(D2b): 공용 부품 opt-vals에 넘기는 값 ── */
  opUpOf(n) { const gu = (v) => new Set(this.opL('영역').filter((a) => String(a['x:구분'] || '') === v).map((a) => String(a.n)));   /* 윗칸 단계(영역 구분 → 영역 → 과목 · 교재 종류 → 단위) — 과목은 2단계 */
    return n === '영역' ? [{ list: '영역 구분', hit: (x, v) => String(x['x:구분'] || '') === v }]
      : n === '과목' ? [{ list: '영역 구분', hit: (x, v) => gu(v).has(String(x['x:영역'] || '')) }, { list: '영역', hit: (x, v) => String(x['x:영역'] || '') === v, narrow: (y, v0) => String(y['x:구분'] || '') === v0 }]
      : n === '단위 목록' ? [{ list: '교재 종류', hit: (x, v) => String(x['x:구분'] || '') === '진도량' && ['', '공통', v].includes(String(x['x:교재 종류'] || '')) }] : null; }
  opCfix(n) { return n === '영역' ? '영역 구분' : n === '과목' ? '영역' : ''; }   /* 색을 윗칸에서 넘겨받는 목록 */
  opDotOf(x, c) { const P = x && x.c ? this.OPTPAL().find((q) => q[4] === x.c || q[1] === x.c) : null; return (P && P[5]) || (c && c[1]) || '⟦값:회색-5|글자⟧'; }
  opAt(e) { const el = e && e.currentTarget, R = el && el.getBoundingClientRect ? el.getBoundingClientRect() : { right: 300, top: 200 }; return this.popPlace(R.right + 6, R.top - 8); }
  opPanel(r, usedTab) { const O = this.OPS(), n = r.list, st = !!r.st, lv = this.opLvOf(r), V = this.opVals(n, st), S = this.state, G = this.optGrey(), stop = (e) => { if (e) { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); } };
    const UP = st ? null : this.opUpOf(n), C = (UP && (this._opUp || {})[n]) || [], cur = C.filter(Boolean).slice(-1)[0] || '', vis = (v) => !UP || UP.every((u, i) => !C[i] || u.hit(v.x, C[i])), on = V.filter((v) => v.on && vis(v)), off = V.filter((v) => !v.on && vis(v));
    const can = lv === 'plus' || lv === 'pen', plus = lv === 'plus', lockV = O.lock[n] || [], fol = this.opCfix(n), ED = S.opEd && S.opEd.a === n ? S.opEd : null, AD = S.opAdd && S.opAdd.a === n ? S.opAdd : null;
    const put = (nm, fn, re) => this.opSet(n, this.opL(n).map((y) => (String(y.n) === String(nm) ? fn(Object.assign({}, y)) : y)), re);
    const clr = (v, e) => { this.optMArm(); this.setState({ optM: Object.assign({ ol: 1, a: n, x: v.n, ttl: v.n + ' 색', cc: [v.c[0]], cur: ((this.OPTPAL().find((q) => q[4] === v.x.c || q[1] === v.x.c) || [])[0]) || '', fix: fol, set: (k, t) => { const q = this.OPTPAL().find((z) => z[0] === k); put(v.n, (y) => { y.c = (q && (q[4] || q[1])) || t || k; return y; }, true); } }, this.opAt(e)) }); };
    const edEnd = (save) => { const E = this.state.opEd; if (!E) return; this.setState({ opEd: null }); const t = String(E.v || '').trim(); if (!save || !t || t === E.x) return; if (this.opL(n).some((y) => String(y.n) === t)) { this.flash('이미 있는 값입니다 — ' + t); return; } put(E.x, (y) => { y.n = t; return y; }); };
    const ren = (v) => { if (lockV.includes(v.n)) { this.flash('기본 값이라 이름을 바꾸거나 끌 수 없어요. 색과 순서만 고칩니다.'); return; } this.setState({ opEd: { a: n, x: v.n, v: v.n }, opAdd: null }); if (typeof document !== 'undefined') setTimeout(() => { const i = document.querySelector('[data-pked]'); if (i && i.focus) { i.focus(); if (i.select) i.select(); } }, 60); };
    const more = (v) => (e) => { stop(e); const canDel = !O.items[n] && !v.x.d && !(O.seedNames[n] || []).includes(v.n);   /* 지우기 = 이 화면에서 더한 값만(기본값 · 서버 목록 값은 사용 중지) */
      this.optMArm(); this.setState({ optM: Object.assign({ ol: 1, a: n, x: v.n, ttl: v.n, noClr: true, acts: [{ k: 'use', t: '사용 중지', act: () => this.opOffAsk(n, v.n) }, canDel ? { k: 'del', t: '지우기', danger: true, act: () => this.opDelAsk(n, v.x) } : null].filter(Boolean) }, this.opAt(e)) }); };
    const rows = on.map((v) => { const lk = lockV.includes(v.n), ed = ED && ED.x === v.n;
      return { t: v.n, n: v.n, c: v.c, dot: can ? { c: this.opDotOf(v.x, v.c), w: 14 } : null, meta: st ? '' : n === '연차 기준' ? String(v.x['x:값'] || '') : lk ? '기본 값' : '', aria: v.n + (lk ? ' · 기본 값' : ''), tab: can,
        dg: can && !cur && on.length > 1 ? (e) => this.pkDrag(e, n) : null,
        pick: !can ? null : (e) => { const t = e && e.target; if (t && t.closest && t.closest('[data-cedot]')) { stop(e); clr(v, e); return; } if (plus) ren(v); else this.flash('값은 정해져 있어요 — 색 점을 눌러 색을, 손잡이를 끌어 순서를 바꿉니다'); },
        more: plus && !lk ? more(v) : null,
        ed: ed ? { v: ED.v, input: (t) => this.setState({ opEd: Object.assign({}, this.state.opEd, { v: t }) }), key: (e) => { if (e.key === 'Enter') { stop(e); edEnd(true); } else if (e.key === 'Escape') { stop(e); edEnd(false); } }, blur: () => edEnd(true) } : null }; });
    const offs = off.map((v) => ({ t: v.n, n: v.n, c: v.c, off: true, dot: { c: this.opDotOf(v.x, v.c), w: 14 }, meta: v.up ? '영역 사용 중지' : plus ? '다시 쓰기' : '', aria: v.n + (v.up ? ' · 영역 사용 중지' : plus ? ' 다시 쓰기' : ' · 사용 중지'), tab: plus && !v.up, pick: v.up ? () => this.flash('영역을 다시 쓰면 이 과목도 같이 돌아옵니다') : plus ? () => put(v.n, (y) => { y.u = '사용'; return y; }, true) : null }));
    const addEnd = (save) => { const A = this.state.opAdd; if (!A) return; this.setState({ opAdd: null }); const t = String(A.v || '').trim(); if (!save || !t) return; if (this.opL(n).some((y) => String(y.n) === t)) { this.flash('이미 있는 값입니다 — ' + t); return; }
      const y = { n: t, c: '', u: '사용' }; if (n === '영역') y['x:구분'] = C[0] || String((this.opL('영역 구분')[0] || {}).n || ''); if (n === '과목') y['x:영역'] = C[1] || String((this.opL('영역').find((a) => !C[0] || String(a['x:구분'] || '') === C[0]) || this.opL('영역')[0] || {}).n || ''); if (n === '단위 목록') { y['x:구분'] = cur ? '진도량' : String((this.opL(n)[0] || {})['x:구분'] || ''); y['x:교재 종류'] = cur || (y['x:구분'] === '진도량' ? '공통' : ''); }   /* 새 값은 고른 윗칸 아래로 */
      this.opSet(n, this.opL(n).concat([y])); };
    const U = UP ? UP.map((u, i) => ({ id: n + '|' + i, label: this.opLabel(u.list), cur: C[i] || '', items: this.opVals(u.list, false).filter((v) => v.on && (!u.narrow || !C[i - 1] || u.narrow(v.x, C[i - 1]))).map((v) => ({ t: v.n, c: v.c })), pick: (v) => { this._opUp = Object.assign({}, this._opUp || {}, { [n]: C.slice(0, i).concat([v]) }); this.setState({ opEd: null, opAdd: null }); } })) : null;   /* 윗칸 고르기(필터칩 드롭다운 · 과목은 영역 구분 → 영역 2단계) = 좁혀 보기만 — 화면 상태에 두지 않아 저장되지 않음(기획서 3장). 윗단을 바꾸면 아랫단은 전체로 */
    const HD = { list: n, crumb: (st ? '상태' : O.grp[n]) + ' › ' + r.name, name: r.name, lv, lvT: { plus: '값까지 고칠 수 있음', pen: '색 · 순서만 고칠 수 있음', lock: '보기만', prep: '준비 중' }[lv], cntT: '값 ' + on.length + (off.length ? ' · 사용 중지 ' + off.length : '') }, US = this.opUsed(n, st).map((u) => ({ t: u.t, go: u.m ? () => this.menuGo(u.m) : null }));
    if (usedTab) return Object.assign(HD, { usedTab: true, used: US, rows: [], none: US.length ? '' : '이 목록을 고르는 화면이 없습니다' });   /* 쓰이는 곳 탭 — 누르면 그 화면으로 */
    return Object.assign(HD, {
      note: this.opSrvNo(n) && can ? '이 목록은 아직 서버에 저장하지 않습니다 — 지금은 처음 값을 보기만 합니다.' : lv === 'prep' ? '준비 중입니다 — 서버 자리가 생기면 열려요. 지금은 처음 값만 보여 줍니다.' : lv === 'lock' ? '시스템이 정한 값이라 보기만 합니다 — 이름 · 색 · 순서를 바꿀 수 없어요.' : lv === 'pen' ? '값은 시스템이 정했어요 — 색 점을 눌러 색을, 손잡이를 끌어 순서를 바꿉니다.' : fol ? this.opClrWhy(n) + '.' : '',
      ups: U, rows, none: plus ? '값이 없습니다 — 아래 ‘새 값’으로 더합니다' : '값이 없습니다',
      hint: ED ? '이 값을 쓰는 줄의 글자도 같이 바뀌어요.' : plus && rows.length && !this.opSrvNo(n) ? '끌어서 순서 · 색 점을 눌러 색 · 이름을 눌러 고치기 — 바로 저장됩니다.' : '',
      add: plus ? { t: cur ? '새 값 (' + cur + ')' : '새 값', on: !!AD, v: AD ? AD.v : '', open: () => { this.setState({ opAdd: { a: n, v: '' }, opEd: null }); if (typeof document !== 'undefined') setTimeout(() => { const i = document.querySelector('[data-ovaddin]'); if (i && i.focus) i.focus(); }, 60); }, input: (t) => this.setState({ opAdd: { a: n, v: t } }), key: (e) => { if (e.key === 'Enter') { stop(e); addEnd(true); } else if (e.key === 'Escape') { stop(e); addEnd(false); } }, blur: () => addEnd(true) } : null,
      offT: off.length ? '사용 중지한 값 ' + off.length + ' — 쓰던 줄은 그대로, 새로 고르는 목록에서만 빠집니다' : '', offs }); }
  opOffAsk(n, nm) { this.openConfirm({ title: n + ' · ' + nm + ' 사용 중지', bodyT: '안내', body: '이 값을 쓰는 줄은 그대로 두고, 새로 고르는 목록에서만 뺍니다.', okT: '사용 중지', okClose: true,
      ok: () => { this.opSet(n, this.opL(n).map((y) => (String(y.n) === String(nm) ? Object.assign({}, y, { u: '사용 중지' }) : y)), true); return { ok: 1, fail: [] }; } }, n + ' · ' + nm + ' 사용 중지'); }
  /* ── 값 원본(화면 상태 lx.ov) 읽기 · 쓰기 ── */
  /* ── 서버 길(서버 길 고침 판 2): 서버 옵션 항목(option_items)에 있는 목록(OPS().items)은 입구의 옵션 구역(tools/server.js hadaSrv.opt)에서 읽고 씀 — 값 · 순서 · 색 · 사용이 서버 값 그대로,
     고치면 그 길로 저장(이름 · 새 값 · 순서 · 색 · 사용). 서버에 없는 목록은 처음 값을 보여 주기만 하고 고치면 '아직 서버에 저장하지 않습니다'. 예시 길(입구에 서버 없음)은 아래 그대로 ── */
  opW() { if (this._opW !== undefined) return this._opW; let w = null; try { let p = window; for (let i = 0; i < 6 && p.parent && p.parent !== p; i++) { p = p.parent; if (p.hadaSrv) { w = p.hadaMe && p.hadaSrv.opt ? p : null; break; } } } catch (e) { w = null; }
    if (w) w.addEventListener('hada-opt', () => this.setState({ optN: (this.state.optN || 0) + 1 }));   /* 서버 값을 다시 읽으면(저장 끝 · 다른 사람이 고침) 다시 그림 */
    return (this._opW = w); }
  opSrv() { const w = this.opW(); return w ? w.hadaSrv.opt : null; }
  opSrvNo(n) { const SV = this.opSrv(); return !!SV && !SV.has(n); }   /* 서버 길인데 서버에 자리가 없는 목록 */
  opL(n) { { const SV = this.opSrv(), SL = SV && SV.has(n) ? SV.list(n) : null; if (SL) return SL.map((r, i) => ({ id: r.id, n: String(r.n), c: r.c || '', o: i + 1, u: r.on ? '사용' : '사용 중지', d: 1 })); }
    const X = this._opX, S = this.state.lx, OV = ((X && (S === X.base || S === X.lx) ? X.lx : S || {}).ov || {}), o = OV[n] || (n === '영역' ? (OV['영역'] || OV['분류'] || OV['교과']) : n === '수강 종료 사유' ? OV['퇴원 사유'] : null), L = (o || this.OPS().seed[n] || []).map((x) => { const y = Object.assign({}, x); ['x:분류', 'x:교과'].forEach((k) => { if (y[k] !== undefined && y['x:영역'] === undefined) { y['x:영역'] = y[k]; } delete y[k]; }); delete y['x:미리보기']; return y; }); if (n === '영역' || n === '과목') this.opClrFollow(n, L); return this.opSort(n, L); }
  /* 색 따라가기(대표 261213): 영역 색 = 그 영역 구분(교과 · 비교과) 줄 색, 과목 색 = 그 영역 색 — 저장된 색은 쓰지 않고 그때그때 원본에서(학년 = 학교 구분 색과 같은 방식) */
  opClrFollow(n, L) { const P = n === '영역' ? this.opL('영역 구분') : this.opL('영역'), k = n === '영역' ? 'x:구분' : 'x:영역'; L.forEach((y) => { const m = P.find((p) => p.n === y[k]); y.c = (m && m.c) || ''; }); }
  opClrWhy(n) { return n === '영역' ? '영역 색은 영역 구분(교과 · 비교과) 색을 따릅니다 — 영역 구분에서 바꿉니다' : n === '과목' ? '과목 색은 영역 색을 따릅니다' : ''; }
  opSort(n, L) { if (!this.OPS().cols[n] || !this.OPS().cols[n].includes('순서')) return L; const q = (x) => (x.o === '' || x.o == null || isNaN(+x.o) ? 1e9 : +x.o); const G = n === '과목' ? this.opL('영역').map((z) => z.n) : null, g = (x) => (G ? (G.indexOf(x['x:영역']) < 0 ? 99 : G.indexOf(x['x:영역'])) : 0); return L.map((x, i) => [x, i]).sort((a, b) => g(a[0]) - g(b[0]) || q(a[0]) - q(b[0]) || a[1] - b[1]).map((a) => a[0]); }
  opOn(x) { return x.u !== '사용 중지'; }
  /* 다른 화면이 읽는 공용 저장(hada-v3-opt['opt']) */
  plPubMap() { return { key: 'opt', rows: Object.fromEntries(this.OPS().names.map((n) => { const off = n === '과목' ? new Set(this.opL('영역').filter((a) => !this.opOn(a)).map((a) => a.n)) : null; return [n, this.opL(n).filter((x) => x.n).map((x) => Object.assign({ n: String(x.n), c: String(x.c || ''), on: this.opOn(x) && !(off && off.has(x['x:영역'])), p: String(x['x:영역'] || x['x:구분'] || '') }, x.id ? { id: x.id } : {}, this.opPubX(x)))]; })) }; }   /* 영역을 끄면 그 아래 과목은 새로 고르는 목록에서 빠짐(켜면 처음 모양대로) */
  /* 목록 전용 칸 값(예: 휴가 종류 기본 단위 · 연차 차감 · 유급, 기타경비 금액) = x { 칸 이름: 값 } — 다른 화면은 옵션 화면 저장(ov)을 직접 읽지 않고 이것만 읽음(대표 작업 261213) */
  opPubX(x) { const o = {}; Object.keys(x).forEach((k) => { if (k.startsWith('x:') && x[k] != null && x[k] !== '') o[k.slice(2)] = String(x[k]); }); return Object.keys(o).length ? { x: o } : {}; }
  /* 이 화면이 옵션 원본을 쥐고 있어 공용 쓰기(optPut — 고르기 줄 끌기 · 다른 부품의 색 바꾸기)가 이리로 옴 — 화면 상태(ov)에 써야 다시 덮어쓰지 않음 */
  opPutHere(n, fn) { const O = this.OPS(), lv = this.opLv(n); if (!O.names.includes(n) || lv === 'lock' || lv === 'prep') return false; const cur = this.opL(n), P = cur.map((x) => ({ n: String(x.n), c: String(x.c || ''), on: this.opOn(x) })), R = fn(P) || P;
    this.opSet(n, R.map((p) => Object.assign({}, cur.find((x) => String(x.n) === p.n) || { n: p.n }, { c: p.c || '', u: p.on === false ? '사용 중지' : '사용' })), true); return true; }
  opDelAsk(n, x) { const U = this.opUsed(n, false), k = U.length, nm = String(x.n || '').trim() || '이 값';   /* 값 지우기 — 쓰이는 곳이 있으면 한 번 확인 */
    this.openConfirm({ title: n + ' · ' + nm + ' 삭제', bodyT: '안내', body: k ? '‘' + nm + '’ 값은 ' + U.map((u) => u.t).slice(0, 3).join(', ') + ' 등 ' + k + '곳에서 쓰입니다. 지우면 이 값을 고른 곳은 비게 됩니다. 지우시겠습니까?' : '‘' + nm + '’ 값을 지우시겠습니까?', okT: '삭제', okTone: 'danger', okClose: true,
      ok: () => { this.opSet(n, this.opL(n).filter((y) => String(y.n) !== String(x.n)), true); return { ok: 1, fail: [] }; } }, n + ' · ' + nm + ' 삭제'); }
  opSet(n, lines, reorder) { if (this.opSrvNo(n)) { this.flash('이 목록은 아직 서버에 저장하지 않습니다'); return; }
    const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), X0 = this._opX, LX = JSON.parse(JSON.stringify((X0 && (S.lx === X0.base || S.lx === X0.lx) ? X0.lx : S.lx) || {})), old = this.opL(n); LX.ov = Object.assign({}, LX.ov || {});
    const L = (lines || []).map((x, i) => Object.assign({}, x, { n: String(x.n == null ? '' : x.n).trim() || (old[i] ? old[i].n : '새 값 ' + (i + 1)) }));
    if (!reorder) { const LK = this.OPS().lock[n] || [], bad = old.findIndex((o, i) => L[i] && L[i].n !== o.n && LK.includes(o.n) && !L.some((q) => q.n === o.n)); if (bad >= 0) { this.flash('기본 값이라 이름을 바꾸거나 끌 수 없어요. 색과 순서만 고칩니다.'); return; } }   /* 잠긴 값(기획서 1장 · 6장 문구) */
    if ((n === '영역' || n === '과목') && !reorder && L.some((x, i) => old[i] && old[i].n === x.n && String(x.c || '') !== String(old[i].c || ''))) { this.flash(this.opClrWhy(n)); return; }   /* 따라가는 색은 여기서 못 바꿈 */
    if (['과목', '영역', '출판사', '단위 목록'].includes(n)) { const cnt = (A) => { const m = {}; A.forEach((x) => { const k = (n === '단위 목록' ? String(x.n).replace(/n/gi, '').replace(/\\s+/g, '') : String(x.n).replace(/\\s+/g, ' ')).toLowerCase(); m[k] = (m[k] || 0) + 1; }); return m; }, c1 = cnt(L), c0 = cnt(old), d = Object.keys(c1).find((k) => c1[k] > 1 && c1[k] > (c0[k] || 0)); if (d) { this.flash('이미 있는 ' + n + ' 이름입니다 — ' + (L.find((x) => (n === '단위 목록' ? String(x.n).replace(/n/gi, '').replace(/\\s+/g, '') : String(x.n).replace(/\\s+/g, ' ')).toLowerCase() === d) || {}).n); return; } }   /* 같은 이름을 또 넣으면 알리고 저장하지 않음(중복 방지, 대표 261213) */
    if (!reorder && (n === '영역 구분' || n === '영역')) { const ren = {}; L.forEach((x, i) => { if (old[i] && old[i].n !== x.n && !L.some((q) => q.n === old[i].n)) ren[old[i].n] = x.n; }); const kid = n === '영역' ? '과목' : '영역', f = n === '영역' ? 'x:영역' : 'x:구분'; if (Object.keys(ren).length) LX.ov[kid] = this.opL(kid).map((y) => (ren[y[f]] ? Object.assign({}, y, { [f]: ren[y[f]] }) : y)); }   /* 윗칸 이름을 바꾸면 그 값을 고른 아랫칸 줄도 따라감(영역 구분 → 영역 · 영역 → 과목) */
    { const hasO = this.OPS().cols[n] && this.OPS().cols[n].includes('순서'); if (reorder && hasO) L.forEach((x, i) => { x.o = i + 1; });   /* 옮긴 줄 순서가 그대로 순번이 됨(정렬 전에 다시 매김) */
      const sorted = this.opSort(n, L); LX.ov[n] = hasO ? sorted.map((x, i) => Object.assign({}, x, { o: i + 1 })) : sorted; }   /* 순번 o = 줄 위치 1..n(사용 중지 줄도 유지) */
    { const SV = this.opSrv(); if (SV) {   /* 서버 길: 고친 줄 목록을 입구 옵션 구역에 넘김 — 먼저 그리고 서버는 뒤에서, 거절되면 서버 값으로 돌아오고 그 문구 */
        const say = (w) => (w === 'net' ? '연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요.' : (w || '다시 시도해 주세요.'));
        const p = SV.save(n, LX.ov[n].map((x) => ({ id: x.id || '', n: x.n, c: x.c || '', on: x.u !== '사용 중지' })));
        this.setState({ optN: (S.optN || 0) + 1 }); this.notice(this.opLabel(n) + ' 값을 저장했습니다');
        p.then((r) => { if (r && r.ok === false) this.notice('저장하지 못했습니다 · ' + say(r.why)); this.setState({ optN: (this.state.optN || 0) + 1 }); }); return; } }
    this._opX = { base: S.lx, lx: LX }; this.setState({ lx: LX }); this.notice(this.opLabel(n) + ' 값을 저장했습니다', before); if (n === '단위 목록' && L.some((x) => !/n/i.test(x.n) && !old.some((o) => o.n === x.n))) this.flash('숫자 자리에 n을 적어 주세요. 예: n쪽, P.n'); }`;
};
