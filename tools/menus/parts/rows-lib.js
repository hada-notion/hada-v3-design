  // ○행 합치기
  // ── 행 합치기 부품(rowsFrom, 261213 2-1-58) — 여러 저장(시간표 × 등록 · 홈 · 보강 …)을 합쳐 줄을 만드는 손글(att-rows attData0 같은 것)을 명세 선언 한 칸으로.
  // 명세 맨 위 `rowsFrom: { from, days, sort, join, key, row, extra }` + `rows: () => this.rwRows()`. 새 마크업 없음 — 값 · 규칙만. rowsFrom이 없는 화면은 아무 일도 안 함.
  //   from  = [{ as, src, where?, map? }, …] — 첫째 = 틀(수업 한 줄 같은 것), 나머지 = 틀마다 붙일 줄. src = 'ls:<저장 열쇠>[#감싼 칸]' | 'screen:<메뉴 id>' | 'this:<엔진 메서드>' | 함수.
  //           where = (줄, 맥락) → 참인 줄만 · map = (줄, 맥락) → 바꾼 줄(이름 붙이기 · 계산 칸).
  //   days  = { offs: [0, -1] | () => […](숫자 = 오늘 기준 날 수 · 글 '2026-12-09' = 그 날), weekday?:'day', start?:'from', end?:'to', skip?:'skip' | false(건너뜀을 거르지 않고 줄에 남김 — 휴강 표시용), names?:'일월화수목금토' } — 날짜 펼치기: offs날마다 틀(from[0])을 그 요일 · 기간 · 건너뜀에 맞는 것만 펼침. 없으면 틀을 한 번(맥락 날짜 없음).
  //   sort  = 틀 순서(날마다) — 칸 이름 | (a, b) → 수.
  //   join  = { on?: { '틀.칸': '붙임.칸' } 같은 값끼리 붙임(경로 = 'as이름.칸.칸') | (a, b, C) → 참, when?: (a, b, C) → 참(날짜마다 거름), uniq?: 경로 | (b) → 값 — 한 틀에서 같은 값은 한 번만 }.
  //   key   = 줄 열쇠 k0 — '{date}|{tt.name}|{en.f.학생}' 꼴(맥락 · as이름 · 줄 칸) | (줄, C) → 글. 줄이 k0를 이미 가지면 안 덮음.
  //   row   = (틀 a, 붙임 b, C) → 줄 | null.   extra = (틀 a, 붙임들 bs, C, 내기) — 틀 하나가 끝난 뒤 줄을 더 냄(내기(줄)).
  //   맥락 C = { off, date('2026.12.13'), iso('2026-12-13'), dn('금'), li(그 날 틀 번호), n(그 날 틀 수), i(붙임 번호), m(붙임 수), src: { as: 줄들 } }.
  rwDot(off) { const d = new Date(), q = typeof off === 'string' ? off.replace(/\./g, '-').split('-') : null, x = q ? new Date(+q[0], +q[1] - 1, +q[2]) : new Date(d.getFullYear(), d.getMonth(), d.getDate() + (off || 0)), f = (n) => (n < 10 ? '0' : '') + n; return { iso: x.getFullYear() + '-' + f(x.getMonth() + 1) + '-' + f(x.getDate()), date: x.getFullYear() + '.' + f(x.getMonth() + 1) + '.' + f(x.getDate()), dow: x.getDay() }; }
  rwGet(o, p) { if (typeof p === 'function') return p(o); let v = o; String(p).split('.').forEach((k) => { v = v == null ? undefined : v[k]; }); return v; }
  rwSrc(s, ctx) {   /* 원천 한 곳 읽기 — 없는 것 · 읽기 오류는 빈 목록 */
    try {
      if (typeof s === 'function') return s.call(this, ctx) || [];
      const m = String(s || '').match(/^(ls|screen|this):(.*)$/); if (!m) return [];
      if (m[1] === 'this') return typeof this[m[2]] === 'function' ? (this[m[2]]() || []) : [];
      if (m[1] === 'screen') return (typeof this.scrRows === 'function' ? this.scrRows(m[2]) : this.calLxRows(m[2])) || [];
      const q = m[2].split('#'), o = JSON.parse(localStorage.getItem(q[0]) || 'null'), v = q[1] ? (o || {})[q[1]] : o; return Array.isArray(v) ? v : [];
    } catch (e) { return []; } }
  rwFill(t, E) { return String(t).replace(/\{([^}]+)\}/g, (z, p) => { const q = p.split('.'), v = this.rwGet(E, p); return v == null ? '' : v; }); }
  rwDayOn(x, C, D) {   /* 틀 한 줄이 그 날 도는가 = 요일 · 기간(시작 · 끝) · 건너뜀 날짜 */
    const dd = (v) => String(v || '').replace(/\./g, '-'), nm = D.names || '일월화수목금토', wk = D.weekday || 'day', st = dd(x[D.start || 'from']), en = dd(x[D.end || 'to']), sk = D.skip === false ? [] : (x[D.skip || 'skip'] || []);
    return x[wk] === nm[C.dow] && !(st && st > C.iso) && !(en && en < C.iso) && sk.indexOf(C.date) < 0 && sk.map(dd).indexOf(C.iso) < 0; }
  rwRows(R0) {
    const R = R0 || ((this.SPEC && this.SPEC()) || {}).rowsFrom; if (!R || !Array.isArray(R.from) || !R.from.length) return [];
    const S = {}, ctx0 = {}; R.from.forEach((f) => { let L = this.rwSrc(f.src, ctx0).slice(); if (f.map) L = L.map((x) => f.map.call(this, x, ctx0)); if (f.where) L = L.filter((x) => f.where.call(this, x, ctx0)); S[f.as] = L; });
    const FA = R.from[0].as, SA = R.from.slice(1).map((f) => f.as), J = R.join || {}, out = [], D = R.days;
    const offs = !D ? [null] : (typeof D.offs === 'function' ? D.offs.call(this) : (D.offs || [0]));
    const cmp = R.sort == null ? null : (typeof R.sort === 'function' ? R.sort : (a, b) => (a[R.sort] < b[R.sort] ? -1 : a[R.sort] > b[R.sort] ? 1 : 0));
    const onOf = (a, b) => (J.on ? Object.keys(J.on).every((k) => { const va = this.rwGet(a, k.replace(new RegExp('^' + FA + '\\.'), '')), vb = this.rwGet(b, String(J.on[k]).replace(new RegExp('^' + SA[0] + '\\.'), '')); return va === vb; }) : true);
    offs.forEach((off) => {
      const day = off == null ? {} : this.rwDot(off), C = Object.assign({ off, src: S, dn: D && day.dow != null ? (D.names || '일월화수목금토')[day.dow] : '' }, day);
      let frames = S[FA].filter((x) => !D || this.rwDayOn(x, C, D)); if (cmp) frames = frames.slice().sort(cmp);
      frames.forEach((a, li) => {
        const seen = {}, bs = [], C1 = Object.assign({}, C, { li, n: frames.length });
        (SA.length ? S[SA[0]] : [null]).forEach((b) => {
          if (b != null && (!onOf(a, b) || (J.when && !J.when.call(this, a, b, C1)))) return;
          if (b != null && J.uniq != null) { const u = typeof J.uniq === 'function' ? J.uniq.call(this, b) : this.rwGet(b, String(J.uniq).replace(new RegExp('^' + SA[0] + '\\.'), '')); if (seen[u]) return; seen[u] = 1; }
          bs.push(b); });
        bs.forEach((b, i) => { const C2 = Object.assign({}, C1, { i, m: bs.length }), r = R.row.call(this, a, b, C2); if (!r) return; out.push(this.rwKey(r, R, a, b, C2, FA, SA)); });
        if (R.extra) R.extra.call(this, a, bs, C1, (r) => { if (r) out.push(this.rwKey(r, R, a, null, C1, FA, SA)); });
      }); });
    return out; }
  rwKey(r, R, a, b, C, FA, SA) { if (R.key == null || r.k0 != null) return r; const E = Object.assign({}, r, C); E[FA] = a; if (SA[0]) E[SA[0]] = b; const k = typeof R.key === 'function' ? R.key.call(this, r, C, a, b) : this.rwFill(R.key, E); return Object.assign({}, r, { k0: k }); }
  // ●행 합치기
