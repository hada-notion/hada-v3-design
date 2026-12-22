  // ○고르기판
  // ── 고르기 판 한 벌 pick-board(입력기 ③ — 대표 261222 '입력기 일곱 + 특수 입력창의 마스터 코드를 먼저'): 고르기의 "판"(찾기 · 키 · 고르는 즉시 저장 · 여러 값 · 최근 · 묶음 · 흐린 줄 · 없으면 추가 · 필터 '전체')은 이 파일 하나.
  //   기준 = 서버 저장소 docs/기준/화면/시안/정보탭-시안-5판/Inputs.dc.html ③ · 결정표-입력창-표기-261219.md B1 · B9 · 특수속성-입력창-전수조사-261222.md S2 · S4.
  //   줄은 고르기 줄 부품(pick-lib.js pkRow + tools/parts/tpl/pick-rows.html) 그대로 — 판이 새 줄을 그리지 않는다. 틀 쪽은 <!--pick:<값 이름>:start--> 자리에 pbMake가 낸 L을 준다.
  //   자리(표 칸 · 정보 줄 · 창 · 필터)는 "어디에 띄우나"와 아래 o만 넘긴다. 키 · 저장 시점 · 목록 거르기를 자리에서 다시 짜지 않는다(검사 tools/input-master-check.cjs가 막음).
  //   pbMake(o) → { open, qOn, q, ph, qIn(e), qKey(e), L[pkRow 값…], emptyOn, emptyT, addOn, addT, add(e), cntT }
  //     o = { id(판 이름 — 상태 열쇠), opts [{ v 값, t 글(없으면 v), kind 이어진 값 종류(학교 · 학생 · 클래스 · 직원 · 교재), c [바탕, 글자](칩), dot, mark, meta 꼬리, off 흐림(못 고름), tip 흐린 이유, group 묶음 머리, more ⋯ 누름, dg 손잡이 누름 }],
  //           value(하나) | values [여럿], multi 여러 값, find 'auto'(후보 8개 넘으면 찾기 칸 — 기본) | true | false, ph 찾기 칸 흐린 글, recent 기기 저장 열쇠(최근 3 — 찾는 글이 없을 때만),
  //           add { t(찾는 글) → 줄 글, go(찾는 글) }(후보에 없는 글 = 추가 줄 · Enter), all { t, on, go }(필터 맨 위 '전체' 줄), empty 후보 없음 글,
  //           set(v | [v…]) 고르는 즉시 불림(하나 = 고르고 닫힘 · 여럿 = 넣고 빼며 열린 채), close() 닫힌 뒤 불림(포커스 돌려놓기 등) }
  //   상태 = this.state.pb { id, q, hi }. 여는 것 = pbOpen(id) · 닫는 것 = pbClose(). 키: ↑↓ 옮김(흐린 줄 건너뜀) · Enter 고름(후보가 없고 add가 있으면 추가) · Esc 판만 닫음(창 · 줄 고름은 그대로) · 글자 = 찾기.
  pbState(id) { const S = (this.state && this.state.pb) || null; return S && S.id === id ? S : null; }
  pbOpen(id, q) { this.setState({ pb: { id, q: q || '', hi: 0 } }); }
  pbClose(o) { if (this.state && this.state.pb) this.setState({ pb: null }); if (o && typeof o.close === 'function') o.close(); }
  pbRecent(key) { try { return key && typeof localStorage !== 'undefined' ? (JSON.parse(localStorage.getItem(key) || '[]') || []).slice(0, 3).map(String) : []; } catch (e) { return []; } }
  pbRecentPut(key, v) { try { if (key && typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify([String(v)].concat(this.pbRecent(key).filter((t) => t !== String(v))).slice(0, 3))); } catch (e) { /* 기기 저장이 막혀도 고르기는 됨 */ } }
  pbMake(o) {
    const S = this.pbState(o.id), open = !!S, q = open ? String(S.q || '') : '', multi = !!o.multi;
    const A = (o.opts || []).map((x) => (x && typeof x === 'object' ? Object.assign({}, x, { v: String(x.v == null ? x.t : x.v), t: String(x.t == null ? x.v : x.t) }) : { v: String(x), t: String(x) }));
    const cur = multi ? (Array.isArray(o.values) ? o.values : String(o.values == null ? '' : o.values).split(/\s*,\s*/)).map(String).filter((x) => x !== '') : [String(o.value == null ? '' : o.value)];
    const qOn = o.find === true || (o.find !== false && A.length > 8), lo = q.toLowerCase(), hit = (x) => !lo || (x.t + ' ' + (x.meta || '')).toLowerCase().indexOf(lo) >= 0;
    /* 줄 차례: 찾는 글이 없으면 최근(있으면) → 묶음 차례대로 · 있으면 걸러진 것만(묶음 머리 없음) */
    const rows = [];   // { x, hd }
    if (!q) { const R = this.pbRecent(o.recent).map((v) => A.find((x) => x.v === v)).filter(Boolean); R.forEach((x, i) => rows.push({ x, hd: i === 0 ? '최근' : '' })); let g = null; A.forEach((x) => { const gg = x.group || ''; rows.push({ x, hd: gg !== g && (gg || R.length) ? (gg || '전체') : '' }); g = gg; }); }
    else A.filter(hit).forEach((x) => rows.push({ x, hd: '' }));
    const can = rows.map((r, i) => (r.x.off ? -1 : i)).filter((i) => i >= 0), hi0 = open ? Math.max(0, Math.min(can.length - 1, S.hi || 0)) : 0, at = can.length ? can[hi0] : -1;
    const up = (p) => this.setState({ pb: Object.assign({ id: o.id, q: '', hi: 0 }, this.pbState(o.id) || {}, p) });
    const pick = (x, e) => { if (e) { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); }
      if (x.off) { if (x.tip && this.notice) this.notice(x.tip); return; }
      if (multi) { const n = cur.indexOf(x.v) >= 0 ? cur.filter((v) => v !== x.v) : cur.concat([x.v]); if (typeof o.set === 'function') o.set(n); if (q) up({ q: '', hi: 0 }); return; }   /* 여럿 = 넣고 빼며 열린 채(찾던 글은 비움) */
      this.pbRecentPut(o.recent, x.v); if (typeof o.set === 'function') o.set(x.v); this.pbClose(o); };
    const addOn = open && !!o.add && !!q.trim() && !A.some((x) => x.t === q.trim()), add = (e) => { if (e) { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); } if (!addOn) return; const t = q.trim(); up({ q: '', hi: 0 }); o.add.go(t); if (!multi) this.pbClose(o); };
    const L = rows.map((r, i) => this.pkRow({ t: r.x.t, n: r.x.v, hd: r.hd, kind: r.x.kind || '', c: r.x.c || null, dot: r.x.dot || null, mark: r.x.mark || null, meta: r.x.meta || '', off: !!r.x.off, on: cur.indexOf(r.x.v) >= 0, act: open && i === at, i, more: r.x.more || null, dg: q ? null : (r.x.dg || null), pd: (e) => pick(r.x, e) }));
    if (o.all && !q) L.unshift(this.pkRow({ t: o.all.t || '전체', on: !!o.all.on, pd: (e) => { if (e) { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); } o.all.go(); if (!multi) this.pbClose(o); } }));
    return { open, qOn: open && qOn, q, ph: o.ph || '찾기', L,
      qIn: (e) => up({ q: e && e.target ? e.target.value : '', hi: 0 }),
      qKey: (e) => { if (!e || e.isComposing) return; const k = e.key;
        if (k === 'ArrowDown' || k === 'ArrowUp') { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); if (can.length) up({ hi: (hi0 + (k === 'ArrowDown' ? 1 : -1) + can.length) % can.length }); return; }
        if (k === 'Enter') { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); if (at >= 0) pick(rows[at].x); else if (addOn) add(); return; }
        if (k === 'Escape') { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); this.pbClose(o); } },   /* Esc = 판만 닫음(B1 — 창 · 줄 고름은 그대로) */
      emptyOn: open && !rows.length && !addOn, emptyT: o.empty || (q ? '맞는 값이 없습니다' : '고를 값이 없습니다'),
      addOn, addT: addOn ? (typeof o.add.t === 'function' ? o.add.t(q.trim()) : "'" + q.trim() + "' 추가") : '', add,
      cntT: multi && cur.length ? cur.length + '개 고름' : '' };
  }
