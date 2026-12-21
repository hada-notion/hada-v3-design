  // ○옵션값판
  // ── 옵션 값 판 opt-vals(대표 261221 옵션 화면 요약표 꼴 · 기획서 12-설정-옵션 3장): 보조창에 옵션 목록 하나의 값을 보이고 고치는 판. 이 파일이 값의 원본, 마크업 원본 = tools/parts/tpl/opt-vals.html.
  //   값 줄 = 고르기 줄 부품(pick-rows · pkRow) 그대로 — 손잡이(끌어 순서) · 색 점 · 이름 칩 · 꼬리 · ⋯. 고르기(✓)만 없음(기획서 4장 '옵션 화면에서는 ✓가 없다').
  //   보조창 블록 { ov } → ovVals(o). o = { list 목록 이름, crumb 줄기(묶음 › 항목), name, lv(plus · pen · lock · prep), lvT, cntT(값 수),
  //     used [{ t, go? }](쓰이는 곳 — go가 있으면 누름), note(안내 한 줄), ups [{ id, label, cur, items [{ t, c }], pick(값) }](윗칸 고르기 단계 — 필터칩 드롭다운, 좁혀 보기만), usedTab(쓰이는 곳 탭 — 목록을 세로로),
  //     rows [pkRow 입력](쓰는 값), none(값이 없을 때 글), hint(줄 아래 한 줄), add { t, on, v, open(), input(글), key(e), blur(e) }(+ 새 값), offT · offs [pkRow 입력](사용 중지한 값) }
  ovLvD(lv) { return { plus: 'M12 5v14M5 12h14', pen: 'M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4', lock: 'M7 11h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2zM8 11V8a4 4 0 0 1 8 0v3', prep: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18' }[lv] || ''; }   /* 고칠 수 있는 정도 그림(더하기 = 값까지 · 펜 = 색 · 순서 · 자물쇠 = 보기만 · 시계 = 준비 중) — 요약표 칸과 값 판 머리가 같이 씀 */
  ovVals(o) { const N = () => {};
    if (!o) return { on: false, list: '', lv: '', aria: '', crumb: '', name: '', lvD: '', lvT: '', cntT: '', usedOn: false, usedHd: 'inline', usedDir: 'row', usedAl: 'center', used: [], noteOn: false, note: '', olOn: false, ols: [], rows: [], noneOn: false, noneT: '', hintOn: false, hint: '', addOn: false, addIn: false, addBtn: false, addV: '', addT: '', addInput: N, addKey: N, addBlur: N, addOpen: N, offOn: false, offT: '', offs: [] };
    const U = o.ups || null, A = o.add || null, rows = (o.rows || []).map((x) => this.pkRow(x)), offs = (o.offs || []).map((x) => this.pkRow(x));
    return { on: true, list: o.list || '', lv: o.lv || '', aria: (o.name || o.list || '') + ' 값', crumb: o.crumb || '', name: o.name || o.list || '', lvD: this.ovLvD(o.lv), lvT: o.lvT || '', cntT: o.cntT || '',
      usedOn: !!(o.used && o.used.length), usedHd: o.usedTab ? 'none' : 'inline', usedDir: o.usedTab ? 'column' : 'row', usedAl: o.usedTab ? 'flex-start' : 'center', used: (o.used || []).map((u) => ({ t: u.t, dis: u.go ? 'false' : 'true', ink: u.go ? '⟦값:강조⟧' : '⟦값:회색-6|글자⟧', cur: u.go ? 'pointer' : 'default', go: u.go || N })),
      noteOn: !!o.note, note: o.note || '',
      olOn: !!(U && U.length), ols: (U || []).map((u) => { const id = 'ov|' + u.id, open = this.state.ovOl === id, close = () => this.setState({ ovOl: '' }), c0 = u.cur ? ((u.items || []).find((x) => x.t === u.cur) || {}).c || null : null;   /* 윗칸 고르기 = 필터칩과 같은 드롭다운(optListMake 그대로) — 단계마다 하나 */
        return this.optListMake({ id, label: u.label, open, tog: () => this.setState({ ovOl: open ? '' : id }), close, trigT: u.cur || '전체', trigC: c0, items: [{ t: '전체', on: !u.cur, pick: () => { u.pick(''); close(); } }].concat((u.items || []).map((x) => ({ t: x.t, bg: x.c ? x.c[0] : undefined, ink: x.c ? x.c[1] : undefined, on: u.cur === x.t, pick: () => { u.pick(x.t); close(); } }))) }); }),
      rows, noneOn: !rows.length && !!o.none, noneT: o.none || '', hintOn: !!o.hint, hint: o.hint || '',
      addOn: !!A, addIn: !!A && !!A.on, addBtn: !!A && !A.on, addV: A ? String(A.v || '') : '', addT: A ? A.t || '새 값' : '', addOpen: A ? A.open : N, addInput: A ? (e) => A.input(e && e.target ? e.target.value : '') : N, addKey: A ? A.key : N, addBlur: A ? A.blur : N,
      offOn: offs.length > 0, offT: o.offT || '', offs }; }
  // ●옵션값판
