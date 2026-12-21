  // ── 라이브러리 정보 줄(5-5 메뉴 넓히기, 대표 261221 Q46): 표 칸(명세 cols) → 학생과 같은 정보 줄 부품(info-lib · 머리 · 구역 · 줄). 보조창 · 개별 페이지 정보 탭이 이것 하나를 씀 ──
  //   고침 = 표 칸과 같은 길(cellKey · ceOptsOf · ceCheck · cellRule → 명세 hooks edBuild · edCommit, 열 set이면 set) — 저장 · 되돌리기 알림이 표와 같음. 못 고치는 칸(자동 · 고정)은 이유 한 줄
  //   o = { title, menu: [큰 메뉴, 하위 메뉴], secs: [{ t, cols: [열 이름] }](없으면 '기본' 하나에 모든 열), skip: [뺄 열] 또는 (줄) => [뺄 열], mk: { 열 이름: 특수속성 종류(학교 · 클래스 · 교재 · 학생) }, narrow, more(줄) → 정보 줄 앞에 둘 다른 블록(예: 표지 그림 img) }
  lbInfo(r, o) { const me = this, P = this.SPEC(), O = o || {}, MK = O.mk || {}, skip = (typeof O.skip === 'function' ? O.skip(r) : O.skip) || [];
    const C = (P.cols || []).filter((c) => c && c.name && c.type !== 'img' && c.name !== P.tn && skip.indexOf(c.name) < 0);
    const row = (c) => { const a = c.name, mk = MK[a] || '', cm = me.ceMselCol ? me.ceMselCol(a) : null, txt = String(me.attrText(r, a) || '').trim();
      const SC = me.colSet ? me.colSet(a) : null, X = me.edXOf ? me.edXOf(r, a, null) : null, k = SC ? (SC.key || 'set:' + a) : me.cellKey(r, a), ed = k && !SC ? (me.HK().edBuild(r) || {}) : {};
      const names = cm ? txt.split(/\s*,\s*/).filter(Boolean) : [];
      const v = cm ? (names.length ? names.map((n) => (mk ? me.ivLink(n, mk) : me.ivChip(n, me.propChipOf(a, n)))) : me.ivEmpty()) : mk ? me.ivLink(txt, mk) : (me.ceIsSel && me.ceIsSel(a)) ? me.ivChip(txt, me.propChipOf(a, txt)) : me.ivText(txt);
      const base = { id: c.key || a, label: a, v, ic: mk || undefined };
      if (c.act) return Object.assign(base, { kind: '연결', act: () => c.act(r), why: { k: 'link', t: '칸을 누르면 그 일로 갑니다' } });   /* 동작 칸(예: 자료 파일) = 누르면 그 동작 */
      if (typeof X === 'string' || !k || (!SC && !(k in ed))) return Object.assign(base, { kind: typeof X === 'string' ? '고정' : '자동', why: typeof X === 'string' ? { k: 'given', t: X.slice(0, 30) } : { k: 'auto' } });
      const opts = SC && SC.opts ? (typeof SC.opts === 'function' ? SC.opts(r) : SC.opts).map(String) : me.ceOptsOf(a, r);
      const save = (nv) => { const z = me.ceCheck(k, a, nv, opts); if (z.err) return z.err; const ed2 = me.HK().edBuild(r) || {}, e2 = me.cellRule ? me.cellRule(r, k, a, z.v, ed2) : ''; if (e2) return e2;
        if (SC) { SC.set(r, z.v); me.setState({}); return ''; } ed2[k] = z.v; me.setState({ ed: ed2 }); me.HK().edCommit();
        const r2 = me.rows().find((x) => me.rowKey(x) === me.rowKey(r)), v2 = r2 ? (me.HK().edBuild(r2) || {})[k] : null; return typeof v2 === 'string' && v2.trim() !== String(z.v).trim() ? '저장하지 못했습니다 — 알림을 보세요' : ''; };   /* 저장이 거절되면(예: 남이 올린 자료) 줄에 초록 대신 이유 한 줄 */
      if (cm) return Object.assign(base, { edit: { type: 'pick', value: names.join(','), on: names, cands: opts.map((n) => ({ k: n, t: n })), save: (s) => save(String(s || '').split(',').filter(Boolean).join(', ')) } });   /* 여러 값 = 찾아 고르기(표 칸과 같은 목록) */
      const sel = SC ? SC.type === 'sel' : (me.ceIsSel && me.ceIsSel(a));
      if (sel && opts.length) return Object.assign(base, { edit: { type: 'sel', value: txt, options: opts, chip: (x) => me.propChipOf(a, x), save } });
      const cur = cm ? '' : String(ed[k] == null ? '' : ed[k]);
      return Object.assign(base, { edit: { type: c.type === 'date' ? 'date' : 'text', value: c.type === 'date' ? txt : cur, ph: String(c.ph || '').slice(0, 40), save } }); };
    const by = {}; C.forEach((c) => { by[c.name] = c; });
    const secs = (O.secs || [{ t: '기본', cols: C.map((c) => c.name) }]).map((s) => ({ t: s.t, rows: s.cols.map((n) => by[n]).filter(Boolean).map(row) })).filter((s) => s.rows.length);
    return { title: O.title || ((P.noun || '') + ' 정보'), row: this.rowKey(r), menu: O.menu || [], narrow: !!O.narrow, secs }; }
  /* 보조창 · 개별 페이지에 정보 줄을 얹음(학교와 같은 꼴: infoAside = 보조창 몸통에 정보 탭, 개별 페이지 = 넓은 꼴) — A = 명세 aside(고쳐서 돌려줌), o = lbInfo 선택 */
  lbAside(A, o) { const me = this, B0 = A.blocks, P0 = A.page || {}, I = (r, nar) => Object.assign({}, o.more ? o.more(r) : {}, { info: me.lbInfo(r, Object.assign({}, o, { narrow: nar })) });
    return Object.assign(A, { infoAside: true, blocks: (r, c, tab) => (tab && tab !== '정보' && B0 ? B0(r, c, tab) : I(r, true)), page: Object.assign({}, P0, { blocks: (r, c, tab) => (tab && tab !== '정보' && B0 ? B0(r, c, tab) : I(r, false)) }) }); }
