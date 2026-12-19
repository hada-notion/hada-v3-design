  // ○정보줄
  // ── 정보 줄(P51) + 값 모양(P43) — 개별 페이지 정보 탭 1단계(대표 261219 "새 부품 = 새 이름 · 새 파일"). 이 파일이 원본, Screens 의 이 구간은 assemble 이 만든 결과 ──
  //   기준: 서버 저장소 docs/기준/화면/조립-순서-기반먼저-261219.md §3 ①–⑧ · 정보탭-점검-261219.md P43 · P51.
  //   infoVals(spec) → 틀(tools/parts/tpl/info-rows.html)이 받는 값. spec = { title, secs: [{ t 구역 이름, rows: [{ id, label, v: 값 조각 | [값 조각…], hint }] }] }.
  //   값 조각 = ivText · ivChip · ivLink · ivPer · ivLong · ivDim — 값 하나 = 모양 하나. 빈 값은 늘 '비어 있음'(ivEmpty) 한 가지.
  //   날짜 = 늘 YYYY.MM.DD(요일)(ivDay) · 학교 줄만 YYYY.MM. 편집(P44 제자리 편집)은 1-2판에서 이 줄 위에 붙인다.
  ivText(t) { const s = String(t == null ? '' : t).trim(); return s ? { isT: true, t: s } : this.ivEmpty(); }
  ivEmpty() { return { isT: true, t: '비어 있음', dim: true }; }
  ivDim(t) { return { isT: true, t: String(t || ''), dim: true }; }
  ivLong(t) { const s = String(t == null ? '' : t).trim(); return s ? { isL: true, t: s } : this.ivEmpty(); }
  ivChip(t, c) { const s = String(t == null ? '' : t).trim(); if (!s) return this.ivEmpty(); const g = c || ['⟦값:회색-2⟧', '⟦값:회색-7⟧']; return { isC: true, t: s, bg: g[0], ink: g[1] }; }
  ivLink(t, mk) { const s = String(t == null ? '' : t).trim(); return s ? { isK: true, t: s, mk: mk || '학교' } : this.ivEmpty(); }   /* 연결 = 뿌리 표지 + 밑줄 이름(원본 '가기'는 1-4판 P47) */
  ivPer(t) { const s = String(t == null ? '' : t).trim(); return s ? { isP: true, t: s } : this.ivEmpty(); }   /* 학생 = 사람 표지(둥근 사각) + 이름(학교학년) */
  /* 날짜 한 꼴: 'YYYY.MM.DD' · 'YYYY-MM-DD' · 시각이 붙어도 → 'YYYY.MM.DD(요일)[ HH:mm]'. 못 읽으면 글 그대로 */
  ivDay(s) { const m = String(s || '').trim().match(/^(\d{4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})(?:[ T](\d{1,2}:\d{2}))?/); if (!m) return String(s || '').trim();
    const p = (x) => String(x).padStart(2, '0'), d = new Date(+m[1], +m[2] - 1, +m[3]); return m[1] + '.' + p(m[2]) + '.' + p(m[3]) + '(' + '일월화수목금토'[d.getDay()] + ')' + (m[4] ? ' ' + m[4] : ''); }
  ivAge(s) { const m = String(s || '').match(/^(\d{4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})/); if (!m) return ''; const T = this.today().split('-').map(Number); let a = T[0] - +m[1]; if (T[1] < +m[2] || (T[1] === +m[2] && T[2] < +m[3])) a--; return a >= 0 ? '만 ' + a + '세' : ''; }
  /* 학년 글(초1–고3) → 학년 수(1–12) · 학년도(3월 시작) · 학년으로 본 생년(③ '2012(추정)') */
  ivGradeN(g) { const m = String(g || '').match(/^(초|중|고)\s*(\d)/); return m ? { 초: 0, 중: 6, 고: 9 }[m[1]] + +m[2] : 0; }
  ivSchYear() { const T = this.today().split('-').map(Number); return T[1] >= 3 ? T[0] : T[0] - 1; }
  ivBirthGuess(g) { const n = this.ivGradeN(g); return n ? this.ivSchYear() - n - 6 : 0; }
  /* 학생 꼬리(⑦): 이름(학교 줄임 + 학년 수) — '하다중학교' · '중2' → 김하늘(하다중2) */
  ivStuTail(name, school, grade) { const nm = String(name || '').trim(), sc = String(school || '').trim().replace(/학교$/, ''), g = String(grade || '').match(/(\d)/); const tail = sc ? sc + (g ? g[1] : '') : String(grade || '').trim(); return tail ? nm + '(' + tail + ')' : nm; }
  /* 1-2판 제자리 편집(P44): 줄 spec에 kind(입력 · 자동 · 연결 · 고정 — 고른 줄 링 색)와 edit = { type: 'text' | 'long' | 'sel', value, options, ph, max, save(v) → 오류 글 | 없음 }.
     한 번 누름 = 고름(링) · 한 번 더 · Enter · 글자 = 그 자리 편집. 글 줄은 고른 순간부터 줄 안에 보이지 않는 입력칸이 있어 첫 글자(한글 조합 포함)부터 받음 — 덧대는 입력창 없음.
     선택 모드 = 연한 바탕 · 편집 모드 = 성격 색 테두리(대표 261219). Enter = 저장 · Esc = 취소 · ↑↓ = 위아래 줄 · 바깥 누름 = 저장 후 고름 풂. 긴 글은 Ctrl+Enter · 바깥 누름 저장. 고르기 칸은 줄 아래 옵션 판(모양 다듬기는 1-3판 P45) */
  /* 1-4판(대표 261219): P47 성격 표지 · P49 이유 한 줄 · P50 이동 받기.
     P47 = 고를 때 · 올릴 때만 값 칸 오른쪽 끝 아이콘: 고르기 ▾ · 날짜 달력 · 자동 계산(주황) · 연결 가기(강조) · 고정 자물쇠(결정 ② · C1).
     P49 = 못 고치는 줄(편집 없음)에서 한 번 더 누름 · Enter · 글자 → 줄 아래 한 줄 = 아이콘 + 문구(30자 안) + 단추 하나. 문구 = 입구-잠금-관-기획 3-2 표(P61) 키로.
     P50 = 이동 약속 B16 { menu, row, col } → 그 줄 페이지를 열고 그 칸까지 굴려 B15(2px 강조 링 + 연한 바탕이 잠깐 깜빡인 뒤 링만, 다른 곳 누르면 풀림). */
  INFWHY() { return { auto: ['calc', '계산된 값 — 근거를 고치면 바뀌어요', '근거로 가기'], link: ['lock', '연결은 여기서 안 바꿔요', '원본으로 가기'], history: ['lock', '기록된 때 — 지난 사실은 안 고쳐요', '원본으로 가기'], given: ['lock', '하다가 정한 값 — 바꿀 수 없어요', ''], collect: ['lock', '모아 보는 화면 — 원본에서 고쳐요', '원본으로 가기'] }; }
  /* 이동 약속(B16): 같은 줄이면 그 자리에서 칸 표시, 다른 줄이면 그 줄 페이지를 열고(주소) 열린 페이지가 칸 표시를 이어받음(세션 저장 10초) */
  infGo(g, here) { if (!g) return; const row = g.row != null ? String(g.row) : (here && here.row), col = g.col || '';
    if (here && row === here.row) { if (col) this.infMark(col); return; }
    try { if (typeof sessionStorage !== 'undefined') sessionStorage.setItem('hada-inf-go', JSON.stringify({ row, col, t: Date.now() })); } catch (e) { /* 저장 못 하면 줄만 엶 */ }
    try { const w = window.top || window, E = encodeURIComponent; w.location.hash = '#/' + [].concat(g.menu || (here && here.menu) || []).map(E).join('/') + '/' + E(row); } catch (e) { if (this.flash) this.flash('그 줄을 열 수 없습니다'); } }
  /* 개별 페이지는 틀 두 겹 안이라 바로 위(parent)가 아니라 앱 창(top)의 주소를 바꾼다 */
  infMark(id) { this.setState({ infSel: id, infEd: null, infV: null, infOpen: null, infWhy: null, infMark: id, infDt: false });
    if (typeof requestAnimationFrame === 'undefined' || typeof document === 'undefined') return;
    requestAnimationFrame(() => { const el = document.querySelector('[data-inf="' + id + '"]'); if (!el) return; if (el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); const fin = el.querySelector('[data-infin]'); (fin || el).focus({ preventScroll: true }); }); }
  INFRING() { return { 입력: '⟦값:강조⟧', 자동: '⟦값:주황-7⟧', 연결: '⟦값:회색-6⟧', 고정: '⟦값:회색-6⟧' }; }
  infoVals(spec) {
    const S = spec || {}, st = this.state || {}, secs = (S.secs || []).filter((x) => x && (x.rows || []).length), me = this;
    const ids = [].concat(...secs.map((s) => s.rows.map((r) => r.id || r.label))), sel = st.infSel, ed = st.infEd, op = st.infOpen, here = { row: S.row != null ? String(S.row) : '', menu: S.menu || [] };
    if (here.row && typeof sessionStorage !== 'undefined') { try { const p = JSON.parse(sessionStorage.getItem('hada-inf-go') || 'null'); if (p && p.row === here.row && Date.now() - p.t < 10000) { sessionStorage.removeItem('hada-inf-go'); if (p.col && ids.indexOf(p.col) >= 0) setTimeout(() => me.infMark(p.col), 0); } } catch (e) { /* 없음 */ } }
    const focus = (q) => { if (typeof requestAnimationFrame === 'undefined' || typeof document === 'undefined') return; requestAnimationFrame(() => { const el = document.querySelector(q); if (el && el.focus) { el.focus({ preventScroll: true }); if (el.setSelectionRange && el.value != null) { const n = el.value.length; el.setSelectionRange(n, n); } } }); };
    const rowOf = (id) => { for (const s of secs) for (const r of s.rows) if ((r.id || r.label) === id) return r; return null; };
    const isTxt = (r) => !!(r && r.edit && (r.edit.type === 'text' || r.edit.type === 'date'));   /* 날짜 줄도 고른 순간 줄 안 입력칸이 있음 — 숫자를 바로 치면 글로, Enter · 한 번 더 누름이면 날짜 판(P46) */
    const pickRow = (id) => { const r = rowOf(id); me.setState({ infSel: id, infEd: null, infV: null, infOpen: null, infHi: 0, infWhy: null, infMark: null }); focus(isTxt(r) ? '[data-infin="' + id + '"]' : '[data-inf="' + id + '"]'); };
    const move = (id, d) => { const i = ids.indexOf(id), j = i + d; if (j >= 0 && j < ids.length) pickRow(ids[j]); };
    const commit = (r, id, v) => { const cur = String(r.edit.value == null ? '' : r.edit.value).trim(), nv = String(v == null ? '' : v).trim(); me.setState({ infEd: null, infV: null, infOpen: null, infDt: false });
      if (nv !== cur) { const m = r.edit.save ? r.edit.save(nv) : ''; if (m && me.flash) me.flash(m); } };
    const leaveOut = () => setTimeout(() => { if (typeof document === 'undefined') return; const a = document.activeElement; if (!(a && a.closest && a.closest('[data-info]')) && me.state.infSel && !me.state.infEd) me.setState({ infSel: null, infOpen: null, infWhy: null, infMark: null }); }, 0);
    const startEd = (r, id, v) => { if (r.edit.type === 'sel') { me.setState({ infOpen: id, infHi: Math.max(0, (r.edit.options || []).indexOf(r.edit.value)) }); return; }
      if (r.edit.type === 'date') { me._infEsc = 0; me.setState({ infSel: id, infEd: id, infV: null, infDt: true }); if (typeof document !== 'undefined') setTimeout(() => { const h = document.querySelector('[data-inf="' + id + '"] hada-range'), p = h && h.shadowRoot && h.shadowRoot.getElementById('pop'); if (p && p.scrollIntoView) p.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 150); return; }   /* 아래쪽 줄(문의 일시 · 희망 시작일)에서 날짜 판이 창 밖으로 잘리지 않게 판 전체가 보이도록 굴림 */   /* 날짜 판 = 공용 날짜 부품 hada-range(autofocus → 달력이 줄 아래로 열림) */
      me._infEsc = 0; me.setState({ infSel: id, infEd: id, infV: v, infDt: false }); focus(r.edit.type === 'long' ? '[data-infta="' + id + '"]' : '[data-infin="' + id + '"]'); };
    return { infOn: !!secs.length, infTitle: S.title || '정보', infSecs: secs.map((s, i) => ({ t: s.t || '', bt: i ? '1px solid ⟦값:회색-2⟧' : '0', pt: i ? '⟦값:간격-묶음⟧px' : '0', mt: i ? '⟦값:간격-묶음⟧px' : '0',
      rows: s.rows.map((r) => { const id = r.id || r.label, E = r.edit, on = sel === id, editing = on && ed === id, open = on && op === id, kind = r.kind || (E ? '입력' : '고정'), cur = E ? String(E.value == null ? '' : E.value) : '';
        const marked = st.infMark === id && !editing && !open, ring = editing || open ? (me.INFRING()[kind] || '⟦값:강조⟧') : marked ? '⟦값:강조⟧' : '', bg = on && !editing && !open && !marked ? '⟦값:강조-연한바탕⟧' : '';
        const W0 = r.why || (!E ? { k: kind === '자동' ? 'auto' : kind === '연결' ? 'link' : 'given' } : null), W1 = W0 ? (me.INFWHY()[W0.k] || me.INFWHY().given) : null, whyOn = !!W0 && st.infWhy === id && on;
        const why = W0 ? { ic: W0.ic || W1[0], t: W0.t || W1[1], btn: W0.go ? (W0.btn || W1[2] || '원본으로 가기') : '', go: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); me.setState({ infWhy: null }); me.infGo(W0.go, here); } } : null;
        const mk = kind === '연결' ? 'go' : kind === '고정' ? 'lock' : kind === '자동' ? 'calc' : E && E.type === 'sel' ? 'dn' : E && E.type === 'date' ? 'cal' : '';   /* 대표 261219: 선택 모드 = 연한 바탕(예전 정보 탭 방식, 테두리 없음) · 편집 모드 = 성격 색 테두리(입력 파랑 · 자동 주황) */
        const opts = E && E.type === 'sel' ? (E.options || []) : [], hi = st.infHi || 0;
        const rowKey = (e) => { if (!e || e.isComposing) return; if (me.state.infEd === id && me.state.infDt) { if (e.key === 'Escape' && e.preventDefault) e.preventDefault(); return; } const k = e.key;   /* 날짜 판 Esc는 날짜 부품이 받음 — 처리됨 표시만(앱 틀의 페이지 닫기 Esc가 같이 돌지 않게) */   /* 날짜 판이 열려 있으면 키는 날짜 부품 몫 */
          if (open) { if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); me.setState({ infHi: Math.max(0, Math.min(opts.length - 1, hi + (k === 'ArrowDown' ? 1 : -1))) }); return; }
            if (k === 'Enter') { e.preventDefault(); const o = opts[hi]; me.setState({ infOpen: null }); if (o != null && o !== E.value && E.save) { const m = E.save(o); if (m && me.flash) me.flash(m); } focus('[data-inf="' + id + '"]'); return; }
            if (k === 'Escape') { e.preventDefault(); me.setState({ infOpen: null }); return; } return; }
          if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); move(id, k === 'ArrowDown' ? 1 : -1); return; }
          if (k === 'Escape') { e.preventDefault(); if (me.state.infWhy === id) { me.setState({ infWhy: null }); return; } me.setState({ infSel: null, infMark: null }); return; }
          if ((k === 'Enter' || k === 'F2') && E) { e.preventDefault(); startEd(r, id, cur); return; }
          if (!E && W0 && (k === 'Enter' || k === 'F2' || (k && k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey))) { e.preventDefault(); me.setState({ infWhy: id }); } };
        const vw = r.w === 'L' || (E && E.type === 'long') ? 480 : 280;   /* 값 칸 폭 = 유형별 고정(대표 261219 '창이 넓어져도 최대 크기') — 짧은 값(칩 · 날짜 · 번호 · 전화) 280 · 긴 값(주소 · 특이사항) 480. 표 열 폭도 이 두 가지로 */
        return { id, label: r.label || '', vw, hintOn: !!r.hint && !editing, hint: r.hint || '', act: on ? '1' : '0', ring: ring ? 'inset 0 0 0 2px ' + ring : 'none', bg, kind,
          pick: (e) => { if (editing) return; if (!on) { pickRow(id); return; } if (E) startEd(r, id, cur); else if (W0) me.setState({ infWhy: id, infMark: null }); },
          mk, mkDn: mk === 'dn', mkCal: mk === 'cal', mkCalc: mk === 'calc', mkGo: mk === 'go', mkLock: mk === 'lock', mkCss: on && !editing ? 'opacity:1' : '', mkGoAct: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); if (W0 && W0.go) me.infGo(W0.go, here); else { pickRow(id); me.setState({ infWhy: id }); } },
          whyOn, whyCalc: !!why && why.ic === 'calc', whyLock: !!why && why.ic !== 'calc', whyT: why ? why.t : '', whyBtn: why ? why.btn : '', whyBtnOn: !!(why && why.btn), whyGo: why ? why.go : () => {}, mark: marked ? '1' : '0',
          key: rowKey, blur: () => leaveOut(),
          viewOn: !editing, inOn: on && isTxt(r) && !(editing && st.infDt), dtOn: editing && !!st.infDt,
          dtV: JSON.stringify({ s: (cur.match(/^(\d{4})[.\-\/](\d{2})[.\-\/](\d{2})/) || []).slice(1).join('-'), ts: E && E.time ? ((cur.match(/\s(\d{1,2}:\d{2})/) || [])[1] || '') : '', e: '', te: '' }), dtNoT: E && E.time ? '0' : '',   /* edit.time = 날짜 + 시각(문의 일시) — 날짜 부품의 시각 칸을 켬 */
          dtDone: (ev) => { const d = ev && ev.detail; if (!d || me.state.infEd !== id) return; if (d.kind === 'cancel') { me.setState({ infEd: null, infDt: false }); focus('[data-infin="' + id + '"]'); return; }
            const x = d.value || {}, v = x.s ? String(x.s).replace(/-/g, '.') + (E && E.time && x.ts ? ' ' + x.ts : '') : ''; commit(r, id, v); if (d.kind === 'enter') focus('[data-infin="' + id + '"]'); else leaveOut(); }, inCss: editing ? 'display:block;position:static;width:100%;opacity:1;pointer-events:auto' : 'position:absolute;left:0;top:0;width:1px;opacity:0;pointer-events:none',
          val: editing ? (st.infV == null ? cur : st.infV) : '', ph: (E && E.ph) || '', max: (E && E.max) || 524288,
          inInput: (e) => { const v = (e && e.target && e.target.value) || ''; if (me.state.infEd !== id) { me._infEsc = 0; me.setState({ infEd: id, infV: v, infDt: false }); } else me.setState({ infV: v }); },
          inKey: (e) => { if (!e) return; if (e.stopPropagation) e.stopPropagation(); if (e.isComposing) return; const k = e.key;
            if (me.state.infEd !== id) { if (k === 'Backspace' || k === 'Delete') { e.preventDefault(); startEd(r, id, ''); return; } rowKey(e); return; }
            if (k === 'Enter') { e.preventDefault(); me._infEsc = 1; commit(r, id, e.target.value); e.target.value = ''; focus('[data-infin="' + id + '"]'); }
            else if (k === 'Escape') { e.preventDefault(); me._infEsc = 1; me.setState({ infEd: null, infV: null }); e.target.value = ''; focus('[data-infin="' + id + '"]'); } },
          inBlur: (e) => { if (me._infEsc) { me._infEsc = 0; leaveOut(); return; } if (me.state.infEd === id) commit(r, id, e && e.target ? e.target.value : cur); leaveOut(); },
          taOn: editing && E && E.type === 'long',
          taKey: (e) => { if (!e) return; if (e.stopPropagation) e.stopPropagation(); if (e.isComposing) return; if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); me._infEsc = 1; commit(r, id, e.target.value); focus('[data-inf="' + id + '"]'); } else if (e.key === 'Escape') { e.preventDefault(); me._infEsc = 1; me.setState({ infEd: null, infV: null }); focus('[data-inf="' + id + '"]'); } },
          taBlur: (e) => { if (me._infEsc) { me._infEsc = 0; return; } if (me.state.infEd === id) commit(r, id, e && e.target ? e.target.value : cur); leaveOut(); },
          taInput: (e) => me.setState({ infV: (e && e.target && e.target.value) || '' }),
          openOn: open, opts: opts.map((o, j) => { const c = (E.chip && E.chip(o)) || ['⟦값:회색-2⟧', '⟦값:회색-7⟧']; return { t: o, bg: c[0], ink: c[1], hl: j === hi ? '⟦값:회색-1⟧' : 'transparent', ck: o === E.value ? '⟦값:강조⟧' : 'transparent',
            pick: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); me.setState({ infOpen: null }); if (o !== E.value && E.save) { const m = E.save(o); if (m && me.flash) me.flash(m); } focus('[data-inf="' + id + '"]'); } }; }),
          items: (Array.isArray(r.v) ? (r.v.length ? r.v : [this.ivEmpty()]) : [r.v || this.ivEmpty()]).map((x) => Object.assign({ isT: false, isL: false, isC: false, isK: false, isP: false, t: '', bg: '', ink: '' }, x, { ink2: x.dim ? '⟦값:회색-5⟧' : '⟦값:회색-9⟧' })) }; }) })) };
  }
  // ●정보줄
