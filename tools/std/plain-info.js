  // ── 일반 표 정보 줄(5-메뉴 넓히기 ③ · ④, 대표 261221 Q46): 보조창 · 개별 페이지 정보 탭 = 학생과 같은 정보 줄 부품(info-lib infoVals) ──
  //   이 파일을 덧붙인 화면은 공용 plain-block의 plBlocks가 옛 '기본 정보' 줄 대신 plInfo(r)를 씀(보조창 = 좁은 꼴, 개별 페이지 = 넓은 꼴).
  //   줄 = 표 칸 그대로(제목 칸 · 본문 칸 빼고). 성격 = 표 칸과 같은 판정(csTrait: 입력 · 자동 · 연결 · 고정), 고르기 목록 = 표 칸과 같은 목록(ceOptsOf), 값 검사 = 표 칸과 같은 검사(ceCheck · rowRule), 저장 = 표 칸과 같은 길(edBuild → edCommit).
  //   화면 훅 plInfoSecs(r) => [{ t, rows }] = 기본 구역 뒤에 붙는 구역(정보 줄 꼴).
  plInfo(r) { const me = this, P = this.SPEC(), TC = (P.tabs.find((x) => x.status === r.status) || {}).cols || P.cols, BD = ((this.PS ? this.PS() : {}).feed || {}).body, ro = !!(this.editNo && this.editNo());
    const TR = { auto: '자동', link: '연결' }, WK = { auto: 'auto', link: 'link' };
    const put = (col, v) => { const opts = this.ceIsSel(col.name) ? this.ceOptsOf(col.name, r) : null, z = this.ceCheck(col.key, col.name, v, opts); if (z.err) return z.err;
      const ed = this.HK().edBuild(r) || {}; ed[col.key] = z.v; const e = this.rowRule(r, ed, { k: col.key, v: z.v, by: 'aside' }) || this.cellRule(r, col.key, col.name, z.v, ed); if (e) return e;
      this.setState({ ed, nwu: null }); this.HK().edCommit(); return ''; };
    const row = (col) => { const t = this.csTrait(r, col.name), raw = r[col.key] == null ? '' : String(r[col.key]), tx = String(this.attrText(r, col.name) || ''), kind = TR[t] || (t === 'in' && col.key && !ro ? '입력' : '고정');
      const sel = this.ceIsSel(col.name), ms = this.ceMselCol(col.name), isD = col.type === 'date' || col.kind === 'date', chip = (o) => (col.chip && col.chip(r, o)) || this.optCur(col.name, o) || this.optChip(col.name, o, null) || this.optGrey();
      const v = !tx ? this.ivEmpty() : isD ? this.ivText(this.ivDay(tx)) : this.stuColQ && this.stuColQ(col.name) ? this.ivLx(col.name, tx) : sel && !ms ? this.ivChip(tx, chip(tx)) : this.ivText(col.type === 'num' ? this.attrShow(r, col.name) : col.type === 'range' ? tx.replace(/(\d{4})\.(\d{2})\.(\d{2})(?!\()/g, (m0, y, mo, d) => m0 + '(' + '일월화수목금토'[new Date(+y, +mo - 1, +d).getDay()] + ')') : tx);   /* 숫자 칸 = 표와 같은 꼴(천 단위 쉼표 · 단위) · 기간 칸(일시) = 해가 붙은 날짜에 요일(날짜-꼴: YYYY.MM.DD(요일)) */
      const o = { id: col.key || col.name, label: col.name, kind, v };
      if (kind !== '입력') { o.why = { k: WK[t] || 'given' }; return o; }
      if (col.type === 'cyc' && col.set) { const S = col.states || [], cy = (q) => (S.find((s) => s.v === q) || {}).c || this.optGrey();   /* 순환 칩 칸(출결 등) = 표 칩과 같은 상태 · 같은 저장(col.set) */
        if (col.ro && col.ro(r)) { o.kind = '고정'; o.why = { k: 'given' }; return o; }
        o.v = raw ? this.ivChip(raw, cy(raw)) : this.ivEmpty(); o.edit = { type: 'sel', value: raw, options: S.filter((s) => s.v).map((s) => s.v), chip: cy, save: (x) => { col.set(r, x); return ''; } }; return o; }
      if (ms) { const L = this.ceOptsOf(col.name, r) || []; o.edit = { type: 'pick', value: tx, on: tx.split(/\s*,\s*/).filter(Boolean), cands: L.map((q) => ({ k: q, t: q })), save: (x) => put(col, x) }; }
      else if (sel) o.edit = { type: 'sel', value: raw || tx, options: this.ceOptsOf(col.name, r) || [], chip, save: (x) => put(col, x) };
      else if (isD) { const dash = String((this.rows().map((x) => x[col.key]).find(Boolean)) || '').indexOf('-') > 0; o.edit = { type: 'date', value: raw, save: (x) => put(col, dash ? String(x).replace(/\./g, '-') : x) }; }   /* 날짜 글 꼴 = 그 칸에 이미 쓰인 꼴(- 또는 .) */
      else o.edit = { type: 'text', value: raw, ph: col.ph || col.name, save: (x) => put(col, x) };
      return o; };
    const rows = TC.filter((col) => col.name !== P.tn && col.name !== BD).map(row), X = this.plInfoSecs ? this.plInfoSecs(r) || [] : [];
    return { title: (P.noun || '') + ' 정보', row: this.rowKey(r), narrow: !(this.pcInfo && this.pcInfo()), secs: [{ t: '기본', rows }].concat(X) }; }
