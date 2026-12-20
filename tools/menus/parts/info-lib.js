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
  ivLink(t, mk) { const s = String(t == null ? '' : t).trim(); if (!s) return this.ivEmpty(); const M = this.propMark(mk || '학교', s); return { isK: true, t: s, mk: mk || '학교', md: M.d, mbg: M.bg, mink: M.ink }; }   /* 연결 = 뿌리 표지 + 밑줄 이름(원본 '가기'는 1-4판 P47) */
  ivPer(t) { const s = String(t == null ? '' : t).trim(); if (!s) return this.ivEmpty(); const M = this.propMark('학생', s); return { isP: true, t: s, md: M.d, mbg: M.bg, mink: M.ink }; }   /* 학생 = 사람 표지(둥근 사각) + 이름(학교학년) */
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
     한 번 누름 = 고름(링) · 한 번 더 · Enter · 글자 = 그 자리 편집. 글 줄은 고른 순간 값 칸이 그대로 입력칸이 되어(값 전체가 잡힌 채, 커서 없음) 첫 글자(한글 조합 포함)부터 받음 — 숨은 입력창 · 덧대는 입력창 없음.
     선택 모드 = 연한 바탕 · 편집 모드 = 성격 색 테두리(대표 261219). Enter = 저장 · Esc = 취소 · ↑↓ = 위아래 줄 · 바깥 누름 = 저장 후 고름 풂. 긴 글은 Ctrl+Enter · 바깥 누름 저장. 고르기 칸은 줄 아래 옵션 판(모양 다듬기는 1-3판 P45) */
  /* 1-4판(대표 261219): P47 성격 표지 · P49 이유 한 줄 · P50 이동 받기.
     P47 = 고를 때 · 올릴 때만 값 칸 오른쪽 끝 아이콘: 고르기 ▾ · 날짜 달력 · 자동 계산(주황) · 연결 가기(강조) · 고정 자물쇠(결정 ② · C1).
     P49 = 못 고치는 줄(편집 없음)에서 한 번 더 누름 · Enter · 글자 → 줄 아래 한 줄 = 아이콘 + 문구(30자 안) + 단추 하나. 문구 = 입구-잠금-관-기획 3-2 표(P61) 키로.
     P50 = 이동 약속 B16 { menu, row, col } → 그 줄 페이지를 열고 그 칸까지 굴려 B15(2px 강조 링 + 연한 바탕이 잠깐 깜빡인 뒤 링만, 다른 곳 누르면 풀림). */
  INFWHY() { return { auto: ['calc', '계산된 값 — 근거를 고치면 바뀌어요', '근거로 가기'], link: ['', '연결은 여기서 안 바꿔요', '원본으로 가기'], history: ['lock', '기록된 때 — 지난 사실은 안 고쳐요', '원본으로 가기'], given: ['lock', '하다가 정한 값 — 바꿀 수 없어요', ''], collect: ['lock', '모아 보는 화면 — 원본에서 고쳐요', '원본으로 가기'] }; }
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
    const focus = (q, all) => { if (typeof requestAnimationFrame === 'undefined' || typeof document === 'undefined') return; requestAnimationFrame(() => { const el = document.querySelector(q); if (el && el.focus) { el.focus({ preventScroll: true }); if (all && el.select) el.select(); else if (el.setSelectionRange && el.value != null) { const n = el.value.length; el.setSelectionRange(n, n); } } }); };
    const rowOf0 = (id) => { for (const s of secs) for (const r of s.rows) if ((r.id || r.label) === id) return r; return null; };
    const rowOf = (id) => { for (const s of secs) for (const r of s.rows) if ((r.id || r.label) === id) return r; return null; };
    const isTxt = (r) => !!(r && r.edit && (r.edit.type === 'text' || r.edit.type === 'date'));   /* 날짜 줄도 고른 순간 줄 안 입력칸이 있음 — 숫자를 바로 치면 글로, Enter · 한 번 더 누름이면 날짜 판(P46) */
    /* 보기 ↔ 편집 모드(대표 261219, 시안 5판 ⑧): 명세에 mode { snap, restore, done }가 있으면 평소 = 보기(전화 · 연결 값만 눌림), 펜을 켠 동안만 지금의 선택 · 편집. 편집 중 고친 값은 화면 자료에만 얹어 두고 [저장]에서 한 번 알림(되돌리기 = 편집 전), [취소]는 편집 전으로 돌림 */
    const M = S.mode || null, modeOn = !!M, edM = !modeOn || !!st.infMode, O = st.infO || {}, curOf = (r) => String(r && r.edit && r.edit.value != null ? r.edit.value : '');
    const chIds = modeOn && edM ? ids.filter((id) => { const r = rowOf0(id); return !!(r && r.edit) && Object.prototype.hasOwnProperty.call(O, id) && O[id] !== curOf(r); }) : [];
    const CLR = { infSel: null, infEd: null, infV: null, infOpen: null, infWhy: null, infMark: null, infFail: null, infDt: false };
    const modeIn = () => { const o = {}; ids.forEach((id) => { const r = rowOf0(id); if (r && r.edit) o[id] = curOf(r); }); me._infSnap = M.snap ? M.snap() : null; me.setState(Object.assign({}, CLR, { infMode: true, infO: o })); };
    const modeOut = (save) => { const f = me.state.infFail; if (save && f) { me.setState({ infSel: f.id }); return; }   /* 꼴이 틀린 칸이 남아 있으면 저장하지 않고 그 칸을 보여 줌 */
      const snap = me._infSnap; me._infSnap = null;
      if (save) { const n = chIds.length, ok = {}; chIds.forEach((id) => { ok[id] = 1; }); me.setState(Object.assign({}, CLR, { infMode: false, infO: null, infOkAll: n ? ok : null })); if (n) { clearTimeout(me._infOkT2); me._infOkT2 = setTimeout(() => me.setState({ infOkAll: null }), 1000); if (M.done) M.done(snap, n); } }
      else { if (chIds.length && M.restore) M.restore(snap); me.setState(Object.assign({}, CLR, { infMode: false, infO: null })); } };
    const penAct = () => { if (!me.state.infMode) modeIn(); };   /* 편집 단추 = 하단바 오른쪽 끝(저장 단추와 같은 자리, 대표 261219) — 편집 중에는 그 자리가 취소 · 저장 */
    /* 떠나기 전 묻기(대표 261219 '모든 길에 걸기'): 고친 칸이 남은 채 다른 곳으로 가려 하면 껍데기(top.hadaLeave)가 확인 창을 띄움 — 이 부품은 '고친 것이 있는지 · 저장 · 버리기'만 알려 줌 */
    if (modeOn && typeof window !== 'undefined') {
      me._infLv = { dirty: () => !!me.state.infMode && chIds.length > 0, count: () => chIds.length, label: () => M.label || S.title || '정보', save: () => { const f = me.state.infFail; modeOut(true); return !f; }, drop: () => modeOut(false) };
      if (!me._infG) { let T = null; try { T = window.top.hadaLeave || null; } catch (e) { T = null; }
        if (T) { me._infG = { dirty: () => !window.closed && !!document.defaultView && me._infLv.dirty(), count: () => me._infLv.count(), label: () => me._infLv.label(), save: () => me._infLv.save(), drop: () => me._infLv.drop() }; T.add(me._infG); } }
    }
    const telGo = (v) => { const n = String(v || '').replace(/[^0-9+]/g, ''); if (!n) return; const touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer:coarse)').matches; if (touch) { try { (window.top || window).location.href = 'tel:' + n; } catch (e) { /* 못 걸면 둠 */ } return; } try { if (navigator.clipboard) navigator.clipboard.writeText(String(v)).catch(() => {}); } catch (e) { /* 복사 못 해도 알림은 띄움 */ } if (me.flash) me.flash('번호를 복사했습니다'); };   /* 보기 모드: 전화번호 = 손끝 기기에서는 전화, PC에서는 번호 복사 */
    const held = (id) => { const f = me.state.infFail; if (!f || f.id === id || f.net || me.state.infEd !== f.id) return false; const fr = rowOf(f.id); focus(fr && fr.edit && fr.edit.type === 'long' ? '[data-infta="' + f.id + '"]' : '[data-infin="' + f.id + '"]'); return true; };   /* B8: 꼴이 틀린 채 다른 줄을 눌러도 입력을 붙잡음 — Esc · [고치기 전으로]로만 버림 */
    const pickRow = (id) => { if (held(id)) return; const r = rowOf(id); me.setState({ infSel: id, infEd: null, infV: null, infOpen: null, infHi: 0, infWhy: null, infMark: null, infFail: null }); focus(isTxt(r) ? '[data-infin="' + id + '"]' : '[data-inf="' + id + '"]', true); };
    const move = (id, d) => { const i = ids.indexOf(id), j = i + d; if (j >= 0 && j < ids.length) pickRow(ids[j]); };
    /* 저장 실패 줄(대표 261219, 시안 5판 ③ 다): save가 오류 글을 돌려주면(또는 약속이 실패하면) 넣은 글은 칸에 그대로 두고 줄 아래 한 줄 + [다시 하기](연결 실패일 때) · [고치기 전으로]. 알림 띠로 흘리지 않음 */
    const NET = '저장하지 못했어요 · 인터넷 연결을 확인해 주세요';
    const failed = (r, id, nv, m, net, quiet) => { const txt = r.edit.type === 'text' || r.edit.type === 'date' || r.edit.type === 'long'; me._infEsc = 0;
      me.setState(Object.assign({ infSel: id, infOpen: null, infDt: false, infFail: { id, v: nv, t: m, net: !!net } }, txt ? { infEd: id, infV: nv } : { infEd: null, infV: null }));
      if (txt && !quiet) focus(r.edit.type === 'long' ? '[data-infta="' + id + '"]' : '[data-infin="' + id + '"]'); };
    const dnorm = (x, tm) => { const t = String(x || '').trim().replace(/\([일월화수목금토]\)/, ''), m = t.match(/^(\d{4})[.\-\/ ]?(\d{1,2})[.\-\/ ]?(\d{1,2})\.?(?:[ T]?(\d{1,2}):?(\d{2}))?$/); if (!m) return t; const p = (n) => String(n).padStart(2, '0'); return m[1] + '.' + p(m[2]) + '.' + p(m[3]) + (tm && m[4] ? ' ' + p(m[4]) + ':' + m[5] : ''); };   /* 날짜 줄에 글로 친 값: 20270104 · 2027-1-4 · 2027.01.04(월) → 2027.01.04 (날짜 부품과 같은 꼴) */
    const okFlash = (id) => { me.setState({ infOk: id }); clearTimeout(me._infOkT); me._infOkT = setTimeout(() => { if (me.state.infOk === id) me.setState({ infOk: null }); }, 1000); };   /* 저장됨 = 초록 테두리가 1초쯤 떴다 사라짐(대표 261219 — 오류 빨강의 짝). '저장했습니다 · 되돌리기' 알림은 그대로 */
    const commit = (r, id, v, quiet) => { const isD = r.edit.type === 'date', cur = String(r.edit.value == null ? '' : r.edit.value).trim(), nv = isD ? dnorm(v, r.edit.time) : String(v == null ? '' : v).trim(); me.setState({ infEd: null, infV: null, infOpen: null, infDt: false, infFail: null });
      if (nv === cur || (isD && nv === dnorm(cur, r.edit.time))) return true; const m = r.edit.save ? r.edit.save(nv) : '';
      if (m && typeof m.then === 'function') { m.then((x) => { if (x) failed(r, id, nv, typeof x === 'string' ? x : NET, true, true); }, () => failed(r, id, nv, NET, true, true)); return true; }
      if (m) { failed(r, id, nv, m, false, quiet); return false; } okFlash(id); return true; };
    const leaveOut = () => setTimeout(() => { if (typeof document === 'undefined') return; const a = document.activeElement; if (!(a && a.closest && a.closest('[data-info]')) && me.state.infSel && !me.state.infEd) me.setState({ infSel: null, infOpen: null, infWhy: null, infMark: null, infFail: null }); }, 0);
    const outWatch = (id) => { if (typeof document === 'undefined') return; const off = () => { if (!me._infOut) return; document.removeEventListener('mousedown', me._infOut, true); window.removeEventListener('blur', me._infOut); me._infOut = null; }; off();
      me._infOut = (ev) => { const t = ev && ev.target, row = document.querySelector('[data-inf="' + id + '"]'); if (ev && ev.type === 'mousedown' && row && t && t.nodeType && row.contains(t)) return; off();
        setTimeout(() => { const s = me.state; if (s.infOpen === id) me.setState({ infOpen: null }); else if (s.infEd === id && s.infDt) me.setState({ infEd: null, infV: null, infDt: false }); }, 250); };
      document.addEventListener('mousedown', me._infOut, true); window.addEventListener('blur', me._infOut); };   /* 대표 261219: 고르기 판 · 날짜 판이 열린 동안 줄 바깥 아무 곳이나 누르면(다른 틀 포함) 닫힘 — 날짜 판은 부품이 먼저 값을 넘기고, 여기는 남은 편집 꼴만 걷음 */
    const startEd = (r, id, v, q0) => { if (r.edit.type === 'pick') { outWatch(id); me.setState({ infSel: id, infOpen: id, infHi: 0, infQ: q0 || '' }); focus('[data-infq="' + id + '"]'); if (typeof document !== 'undefined') setTimeout(() => { const p = document.querySelector('[data-infop="' + id + '"]'); if (p && p.scrollIntoView) p.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 150); return; }   /* 찾아 고르기(대표 261219 '형제는 학생 DB에서 검색해서 입력'): 값 칸 아래에 찾기 칸 + 후보 목록, 누를 때마다 넣고 뺌(여러 명) */
      if (r.edit.type === 'sel') { outWatch(id); me.setState({ infOpen: id, infHi: Math.max(0, (r.edit.options || []).indexOf(r.edit.value)) }); focus('[data-inf="' + id + '"]'); return; }
      if (r.edit.type === 'date') { me._infEsc = 0; outWatch(id); me.setState({ infSel: id, infEd: id, infV: null, infDt: true }); if (typeof document !== 'undefined') setTimeout(() => { const h = document.querySelector('[data-inf="' + id + '"] hada-range'), p = h && h.shadowRoot && h.shadowRoot.getElementById('pop'); if (p && p.scrollIntoView) p.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 150); return; }   /* 아래쪽 줄(문의 일시 · 희망 시작일)에서 날짜 판이 창 밖으로 잘리지 않게 판 전체가 보이도록 굴림 */   /* 날짜 판 = 공용 날짜 부품 hada-range(autofocus → 달력이 줄 아래로 열림) */
      me._infEsc = 0; me.setState({ infSel: id, infEd: id, infV: v, infDt: false }); focus(r.edit.type === 'long' ? '[data-infta="' + id + '"]' : '[data-infin="' + id + '"]'); };
    return { infOn: !!secs.length, infTitle: S.title || '정보', infModeN: edM ? 'edit' : 'view', infMd: modeOn, infPen: penAct, infBarOn: modeOn && edM, infViewOn: modeOn && !edM, infChT: !(modeOn && edM) ? '' : chIds.length ? '고친 칸 ' + chIds.length + '개' : '고친 칸 없음', infSave: () => modeOut(true), infCancel: () => modeOut(false), infSecs: secs.map((s, i) => ({ t: s.t || '', bt: i ? '1px solid ⟦값:회색-2⟧' : '0', pt: i ? '⟦값:간격-묶음⟧px' : '0', mt: i ? '⟦값:간격-묶음⟧px' : '0',
      rows: s.rows.map((r) => { const id = r.id || r.label, E = r.edit, on = sel === id, editing = on && ed === id, open = on && op === id, kind = r.kind || (E ? '입력' : '고정'), cur = E ? String(E.value == null ? '' : E.value) : '';
        const F = st.infFail && st.infFail.id === id ? st.infFail : null, txtRow = isTxt(r), disp = E && E.type === 'date' ? me.ivDay(cur) : cur, its = Array.isArray(r.v) ? r.v : [r.v], dimT = !cur && its[0] && its[0].dim ? its[0].t : '';
        const marked = st.infMark === id && !editing && !open, ring = F ? '⟦값:빨강-7⟧' : editing || open ? (me.INFRING()[kind] || '⟦값:강조⟧') : st.infOk === id || (st.infOkAll && st.infOkAll[id]) ? '⟦값:초록-6⟧' : marked ? '⟦값:강조⟧' : '', bg = on && !editing && !open && !marked ? '⟦값:강조-연한바탕⟧' : '';
        const W0 = r.why || (!E ? { k: kind === '자동' ? 'auto' : kind === '연결' ? 'link' : 'given' } : null), W1 = W0 ? (me.INFWHY()[W0.k] || me.INFWHY().given) : null, whyOn = !!W0 && st.infWhy === id && on;
        const why = W0 ? { ic: W0.ic || W1[0], t: W0.t || W1[1], btn: W0.go ? (W0.btn || W1[2] || '원본으로 가기') : '', go: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); me.setState({ infWhy: null }); me.infGo(W0.go, here); } } : null;
        const mk = kind === '연결' ? 'go' : kind === '고정' ? 'lock' : kind === '자동' ? 'calc' : E && (E.type === 'sel' || E.type === 'pick') ? 'dn' : E && E.type === 'date' ? 'cal' : E && E.type === 'long' ? 'long' : 'txt';   /* 대표 261219: 유형 · 성격 표지는 이름 칸 오른쪽 끝, 올렸거나 고른 줄에만 보임 — 값 칸은 값 · ×만, 뜻은 테두리 색으로 */   /* 대표 261219: 선택 모드 = 연한 바탕(예전 정보 탭 방식, 테두리 없음) · 편집 모드 = 성격 색 테두리(입력 파랑 · 자동 주황) */
        const pk = !!E && E.type === 'pick', pq = pk && open ? String(st.infQ || '').trim().toLowerCase() : '', pOn = pk ? (E.on || []) : [];
        const pC = pk && open ? (E.cands || []).filter((c) => !pq || String(c.t).toLowerCase().indexOf(pq) >= 0).sort((a, b) => (pOn.indexOf(b.k) >= 0) - (pOn.indexOf(a.k) >= 0)).slice(0, 30) : [];
        const pTog = (c) => { if (!c) return; const n = pOn.indexOf(c.k) >= 0 ? pOn.filter((x) => x !== c.k) : pOn.concat([c.k]); if (E.save) E.save(n.join(',')); };
        const pClose = () => { me.setState({ infOpen: null, infQ: '' }); focus('[data-inf="' + id + '"]'); };
        const opts = E && E.type === 'sel' ? (E.options || []) : [], hi = pk ? Math.min(st.infHi || 0, Math.max(0, pC.length - 1)) : st.infHi || 0;
        const rowKey = (e) => { if (!e || e.isComposing || !edM) return; if (me.state.infEd === id && me.state.infDt) { if (e.key === 'Escape' && e.preventDefault) e.preventDefault(); return; } const k = e.key;   /* 날짜 판 Esc는 날짜 부품이 받음 — 처리됨 표시만(앱 틀의 페이지 닫기 Esc가 같이 돌지 않게) */   /* 날짜 판이 열려 있으면 키는 날짜 부품 몫 */
          if (open && pk) { if (k === 'Escape') { e.preventDefault(); pClose(); } return; }   /* 찾아 고르기: 키는 찾기 칸 몫 */
          if (open) { if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); me.setState({ infHi: Math.max(0, Math.min(opts.length - 1, hi + (k === 'ArrowDown' ? 1 : -1))) }); return; }
            if (k === 'Enter') { e.preventDefault(); const o = opts[hi]; me.setState({ infOpen: null }); if (o != null) commit(r, id, o); focus('[data-inf="' + id + '"]'); return; }
            if (k === 'Escape') { e.preventDefault(); me.setState({ infOpen: null }); return; } return; }
          if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); move(id, k === 'ArrowDown' ? 1 : -1); return; }
          if (k === 'Tab') { const j = ids.indexOf(id) + (e.shiftKey ? -1 : 1); if (j >= 0 && j < ids.length) { e.preventDefault(); pickRow(ids[j]); } return; }   /* Tab = 다음 줄 고름(끝 줄에서는 브라우저 몫) */
          if ((e.ctrlKey || e.metaKey) && /^[zZyY]$/.test(k || '') && me.undoRedo && !modeOn) { e.preventDefault(); me.undoRedo(k === 'y' || k === 'Y' || e.shiftKey); focus(txtRow ? '[data-infin="' + id + '"]' : '[data-inf="' + id + '"]', true); return; }   /* 고른 채 Ctrl+Z = 화면 되돌리기(R12) — 입력칸 안 글자 되돌리기가 아님 */
          if (E && !txtRow && k && (k.length === 1 || k === 'Process') && !e.ctrlKey && !e.metaKey && !e.altKey && k !== ' ') { if (E.type === 'pick') { if (k.length === 1) e.preventDefault(); startEd(r, id, cur, k.length === 1 ? k : ''); return; } if (E.type === 'sel') { e.preventDefault(); const q = k.length === 1 ? opts.findIndex((o) => String(o).toLowerCase().indexOf(k.toLowerCase()) === 0) : -1; startEd(r, id, cur); if (q >= 0) me.setState({ infHi: q }); return; } if (E.type === 'long') { if (k.length === 1) e.preventDefault(); startEd(r, id, cur + (k.length === 1 ? k : '')); return; } }   /* 글자 = 편집(B6): 고르기 = 목록 열고 그 글자로 시작하는 값으로, 긴 글 = 끝에 이어 씀 */
          if (k === 'Escape') { e.preventDefault(); if (me.state.infWhy === id) { me.setState({ infWhy: null }); return; } me.setState({ infSel: null, infMark: null }); return; }
          if ((k === 'Enter' || k === 'F2') && E) { e.preventDefault(); startEd(r, id, cur); return; }
          if (!E && W0 && (k === 'Enter' || k === 'F2' || (k && k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey))) { e.preventDefault(); me.setState({ infWhy: id }); } };
        const lnk = edM ? null : r.tel && cur ? () => telGo(cur) : r.go && r.go.row ? () => me.infGo(r.go, here) : W0 && W0.go ? () => me.infGo(W0.go, here) : null;   /* 보기 모드에서 눌리는 값: 전화 · 연결 */
        const unit = String(r.unit || ''), tk = unit || mk === 'go' || mk === 'lock' || mk === 'calc' ? '' : mk === 'dn' || mk === 'cal' ? mk : '';   /* 대표 261219(뒤 결정): 값 칸 오른쪽 끝 = 고르기는 모두 ∨ · 날짜는 달력 · 글은 아무것도 없음 · 단위가 있는 값(원 · 회 · 쪽 …)은 그 단위 글(명세 unit, 늘 보임) */
        const perm = mk === 'go' || mk === 'lock' || mk === 'calc';   /* 대표 261219: 권한 표지(연결 · 고정 · 자동)는 이름 칸 오른쪽 끝, 유형 표지(글 · 긴 글 · 고르기 · 날짜)는 값 칸 안 왼쪽 — 둘 다 올렸거나 고른 줄에만 보임 */
        const vw = 292;   /* 값 칸 폭 = 한 가지 292(대표 261219 '290' — 날짜 판 폭과 같아 판이 값 칸과 좌우가 맞음) */
        const icD = r.ic ? me.markD(r.ic) : '';   /* 특수 속성(학교 · 학생 연결)은 유형 표지로 그 메뉴의 실제 아이콘(대표 261219) — 그림 = 기본틀 옆 메뉴와 같은 길 */
        const xOn = !!E && !!cur && kind === '입력' && !r.noX && !editing;   /* 날짜 판이 열린 동안은 부품 안의 지우기가 있으니 바깥 ×는 숨김 */   /* 값 지우기 ×(대표 261219): 칸 안쪽, 표지 왼쪽 — 올린 줄 · 고른 줄에만. 빈 칸 · 자동 · 연결 · 고정 칸에는 없음 */
        const TONE = { info: ['⟦값:회색-1⟧', '⟦값:회색-7⟧'], warn: ['⟦값:주황-2⟧', '⟦값:주황-7⟧'], err: ['⟦값:빨강-2⟧', '⟦값:빨강-7⟧'] };
        const lines = (r.lines || []).filter((n) => n && (n.when !== 'sel' || (on && !editing && !open))).map((n) => ({ tone: n.tone || 'info', t: n.t, btns: (edM ? n.btns || [] : []).map((b) => ({ t: b.t, act: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); if (b.ed && E) startEd(r, id, cur); else if (b.act) { b.act(); me.setState({ infSel: id }); focus(txtRow ? '[data-infin="' + id + '"]' : '[data-inf="' + id + '"]', true); } } })) }));
        if (F) lines.push({ tone: 'err', t: F.t, btns: (F.net ? [{ t: '다시 하기', act: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); commit(r, id, F.v); } }] : []).concat([{ t: '고치기 전으로', act: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); me.setState({ infFail: null, infEd: null, infV: null }); focus(txtRow ? '[data-infin="' + id + '"]' : '[data-inf="' + id + '"]', true); } }]) });
        return { id, label: r.label || '', vw, pr: editing && E && E.type === 'long' ? 2 : unit ? 16 + 14 * unit.length : tk ? 30 : 8, unit, unitOn: !!unit,   /* 대표 261219(뒤 결정): 한 줄 = 이름 · 권한 표지 | 값 · 유형 표지 | × — 유형 표지는 값 칸 안 오른쪽 끝, 특별한 유형이 없는 단순 고르기는 ∨ */   /* 긴 글 편집 중에는 표지 자리를 비우지 않음 — 높이 손잡이가 테두리 모서리에 붙게(대표 261219) */ est: r.est ? '1px dashed ⟦값:주황-7⟧' : '0', xOn, xAct: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); commit(r, id, ''); me.setState({ infSel: id }); focus(txtRow ? '[data-infin="' + id + '"]' : '[data-inf="' + id + '"]', true); },
          lines: lines.map((n) => ({ t: n.t, bg: TONE[n.tone][0], ink: TONE[n.tone][1], btns: n.btns })), edN: editing ? '1' : '0', hintOn: !!r.hint && !editing, hint: r.hint || '', act: on ? '1' : '0', ring: ring ? 'inset 0 0 0 2px ' + ring : 'none', bg, kind,
          lnk: lnk ? '1' : '0', chOn: chIds.indexOf(id) >= 0,
          pick: (e) => { if (!edM) { if (lnk) lnk(); return; } if (editing) return; if (!on) { pickRow(id); return; } if (E) startEd(r, id, cur); else if (W0) me.setState({ infWhy: id, infMark: null }); },
          mk: perm ? mk : '', tk, tkIc: false, mkDn: tk === 'dn', icD, mkCal: tk === 'cal', mkTxt: false, mkLong: false, mkCalc: mk === 'calc', mkGo: mk === 'go', mkLock: mk === 'lock', mkGoAct: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); if (W0 && W0.go) me.infGo(W0.go, here); else { pickRow(id); me.setState({ infWhy: id }); } },
          whyOn, whyCalc: !!why && why.ic === 'calc', whyLock: !!why && why.ic === 'lock', whyT: why ? why.t : '', whyBtn: why ? why.btn : '', whyBtnOn: !!(why && why.btn), whyGo: why ? why.go : () => {}, mark: marked ? '1' : '0',
          key: rowKey, blur: () => leaveOut(),
          viewOn: !editing && !(on && txtRow), inOn: on && txtRow && !(editing && st.infDt), dtOn: editing && !!st.infDt,
          dtV: JSON.stringify({ s: (cur.match(/^(\d{4})[.\-\/](\d{2})[.\-\/](\d{2})/) || []).slice(1).join('-'), ts: E && E.time ? ((cur.match(/\s(\d{1,2}:\d{2})/) || [])[1] || '') : '', e: '', te: '' }), dtNoT: E && E.time ? '0' : '',   /* edit.time = 날짜 + 시각(문의 일시) — 날짜 부품의 시각 칸을 켬 */
          dtDone: (ev) => { const d = ev && ev.detail; if (!d || me.state.infEd !== id) return; if (d.kind === 'cancel') { me.setState({ infEd: null, infDt: false }); focus('[data-infin="' + id + '"]'); return; }
            const x = d.value || {}, v = x.s ? String(x.s).replace(/-/g, '.') + (E && E.time && x.ts ? ' ' + x.ts : '') : ''; commit(r, id, v); if (d.kind === 'enter') focus('[data-infin="' + id + '"]'); else leaveOut(); }, inCss: editing ? 'display:block;flex:1 1 100%;width:100%;min-width:0' : 'display:block;flex:0 1 auto;field-sizing:content;min-width:2ch;max-width:100%;cursor:pointer;caret-color:transparent',   /* 고른 값 칸이 그대로 입력칸(숨은 입력창 없음) — 고른 동안은 값 전체가 잡혀 있어 바로 치면 바뀌고, 한 번 더 누름 · Enter면 커서 */
          val: editing ? (st.infV == null ? cur : st.infV) : disp, ph: editing ? ((E && E.ph) || '') : (dimT || '비어 있음'), max: (E && E.max) || 524288,
          inInput: (e) => { const v0 = (e && e.target && e.target.value) || '', v = E && E.fmt ? E.fmt(v0) : v0; if (v !== v0 && e && e.target) e.target.value = v;   /* 꼴 맞춤(전화 000-0000-0000 등, 대표 261220) — 치는 동안 맞춤 */ if (me.state.infEd !== id) { me._infEsc = 0; me.setState({ infEd: id, infV: v, infDt: false }); } else me.setState({ infV: v }); },
          inKey: (e) => { if (!e) return; if (e.stopPropagation) e.stopPropagation(); if (e.isComposing) return; const k = e.key;
            if (me.state.infEd !== id) { if (k === 'Backspace' || k === 'Delete') { e.preventDefault(); startEd(r, id, ''); return; } rowKey(e); return; }
            if (k === 'Enter') { e.preventDefault(); me._infEsc = 1; if (commit(r, id, e.target.value)) focus('[data-infin="' + id + '"]', true); }
            else if (k === 'Tab') { const j = ids.indexOf(id) + (e.shiftKey ? -1 : 1); e.preventDefault(); me._infEsc = 1; if (commit(r, id, e.target.value)) { if (j >= 0 && j < ids.length) pickRow(ids[j]); else focus('[data-infin="' + id + '"]', true); } }
            else if (k === 'Escape') { e.preventDefault(); me._infEsc = 1; me.setState({ infEd: null, infV: null, infFail: null }); e.target.value = disp; focus('[data-infin="' + id + '"]', true); } },
          inBlur: (e) => { if (me._infEsc) { me._infEsc = 0; leaveOut(); return; } if (me.state.infDt) return; if (me.state.infEd === id) commit(r, id, e && e.target ? e.target.value : cur, true); leaveOut(); },
          taOn: editing && E && E.type === 'long',
          taKey: (e) => { if (!e) return; if (e.stopPropagation) e.stopPropagation(); if (e.isComposing) return; if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); me._infEsc = 1; commit(r, id, e.target.value); focus('[data-inf="' + id + '"]'); } else if (e.key === 'Escape') { e.preventDefault(); me._infEsc = 1; me.setState({ infEd: null, infV: null, infFail: null }); focus('[data-inf="' + id + '"]'); } },
          taBlur: (e) => { if (me._infEsc) { me._infEsc = 0; return; } if (me.state.infEd === id) commit(r, id, e && e.target ? e.target.value : cur, true); leaveOut(); },
          taInput: (e) => me.setState({ infV: (e && e.target && e.target.value) || '' }),
          pkOn: pk && open, q: pk ? String(st.infQ || '') : '', pkNone: pk && open && !pC.length, pkNoneT: pq ? '찾는 이름이 없어요' : '고를 수 있는 사람이 없어요',
          qIn: (e) => me.setState({ infQ: (e && e.target && e.target.value) || '', infHi: 0 }), qStop: (e) => { if (e && e.stopPropagation) e.stopPropagation(); },
          qKey: (e) => { if (!e) return; if (e.stopPropagation) e.stopPropagation(); if (e.isComposing) return; const k = e.key; if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); me.setState({ infHi: Math.max(0, Math.min(pC.length - 1, hi + (k === 'ArrowDown' ? 1 : -1))) }); } else if (k === 'Enter') { e.preventDefault(); pTog(pC[hi]); } else if (k === 'Escape') { e.preventDefault(); pClose(); } },
          openOn: open, opts: pk ? ((PM) => pC.map((c, j) => ({ t: c.t, isK: false, isC: false, isP: true, md: PM.d, mbg: PM.bg, mink: PM.ink, bg: '', ink: '', hl: j === hi ? '⟦값:회색-2⟧' : 'transparent', ck: pOn.indexOf(c.k) >= 0 ? '⟦값:강조⟧' : 'transparent', pick: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); pTog(c); focus('[data-infq="' + id + '"]'); } })))(me.propMark('학생', '')) : opts.map((o, j) => { const c = (E.chip && E.chip(o)) || ['⟦값:회색-2⟧', '⟦값:회색-7⟧']; const MK = icD ? me.propMark(r.ic, o) : null; return { t: o, isK: !!icD, isC: !icD, isP: false, md: MK ? MK.d : '', mbg: MK ? MK.bg : '', mink: MK ? MK.ink : '', bg: c[0], ink: c[1], hl: j === hi ? '⟦값:회색-2⟧' : 'transparent', ck: o === E.value ? '⟦값:강조⟧' : 'transparent',
            pick: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); commit(r, id, o); focus('[data-inf="' + id + '"]'); } }; }),
          items: (Array.isArray(r.v) ? (r.v.length ? r.v : [this.ivEmpty()]) : [r.v || this.ivEmpty()]).map((x) => Object.assign({ isT: false, isL: false, isC: false, isK: false, isP: false, t: '', bg: '', ink: '' }, x, { ink2: x.dim ? '⟦값:회색-5⟧' : lnk ? '⟦값:강조⟧' : '⟦값:회색-9⟧' })) }; }) })) };
  }
  // ●정보줄
