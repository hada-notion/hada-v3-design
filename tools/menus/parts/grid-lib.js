  // ○표 칸
  // ── 표 칸 · 표 보기 부품 — 표 값(tblVals) · 칸 편집기(ce*) · 범위 선택/채우기(cs*) · 열 폭(col*) · 줄(row*) · 탭(tab*) · 새 줄(nw*) · 사용자 보기(uv*)(대표 261212 블록 조립): 이 파일이 원본, Screens 의 이 구간은 assemble 이 만든 결과 ──
  // 탭 두 갈래: 같은 데이터를 상태로 나눔(tabs[].status — 학생) / 데이터 · 열이 다른 묶음(tabs[].rows · cols — 라이브러리 교재 · 프로그램). TL 칸 k: 차트 -1 · 전체 tabs.length(명세 noAll이면 없음)
  tabK(j) { return (this.TL()[j === undefined ? (this.state.stab || 0) : j] || [])[1]; }
  tabOf(j) { const T = this.SPEC().tabs, k = this.tabK(j); return (k >= 0 && k < T.length) ? T[k] : null; }
  tabRows(data, j) { const t = this.tabOf(j), R = t && t.groupBy && this.rgGroup ? this.rgGroup(this.tabRows0(data, j), t.groupBy) : this.tabRows0(data, j); return !t || (t.status == null && !t.rows) ? this.ccApply(R) : R; }   /* 조건 칩은 상태 고르기와 같은 탭(상태 없는 탭)에서만 */
  tabRows0(data, j) { const t = this.tabOf(j); if (this.isChart(j)) return []; data = this.pmRows(data, j); if (!t || t.rows || t.status == null) return this.scView(j) ? data.filter((d) => this.scHas(this.scSet(j), d, j)) : data.slice(); return data.filter((d) => d.status === t.status || this.stayHas(d)); }   /* 이동 남김(대표 261218 보류 토글): 이 탭에서 바꿔 다른 탭으로 가게 된 줄은 탭을 떠날 때까지 그 자리에 남김(this._stay) */
  // 보기 거름(필터 규칙 — 끼움 주소 f= 포함 · 검색어)만 적용한 줄: 탭 개수 · 상태 칩 개수가 같이 씀(대표 작업 261213 — 끼운 수강학생 표 칩이 화면 전체 수를 세던 것)
  flRows(L, j) { const F = (this.cfgOf(j) || {}).fl, AT = this.AT(); if (F && F.rules && F.rules.length) L = L.filter((r) => F.m === 0 ? F.rules.every((x) => this.fHit(r, x)) : F.rules.some((x) => this.fHit(r, x))); { const HF = this.SPEC().headFilter; if (typeof HF === 'function') L = L.filter((r) => HF.call(this, r)); }   /* 명세 headFilter(r) = 머리 줄 필터칩(headChips)이 거르는 조건 */ const q = j === (this.state.stab || 0) ? (this.state.tsq || '').trim() : ''; if (q) L = L.filter((r) => this.srchHit(r, q, AT)); return L; }
  tabCount(j) { const n = this.flRows(this.tabRows(this.rows(j).filter((r) => !r.draft && this.brOk(r)), j), j).length, T = (this.TL && this.TL()[j]) || []; return T[0] === '전체' && typeof this.calOwnCount === 'function' ? n + this.calOwnCount() : n; }   /* 탭 숫자 = 그 탭 보기의 결과(탭마다 필터 · 지금 탭은 검색도) — 제목 수와 같게(261209-7) */
  tabView(j) {   /* 처음 보기(대표 261211 "탭마다"): 명세 tabs[].view(0 표 · 1 카드 · 2 목록 · 3 캘린더 · 5 피드 · 6 체크) → 없거나 그 메뉴에 없는 보기면 명세 view → 0. 사용자가 고른 값(저장된 cfgT)은 늘 이김 */
    const P = this.SPEC(), t = this.tabOf(j === undefined ? (this.state.stab || 0) : j), v = t && t.view, ok = (m) => m === 3 ? !!this.calCfg() : m === 5 ? !!P.feed : m === 6 ? !!P.check : m === 7 ? !!(P.matrix || P.cross || this.mxAuto()) : m === 4 ? false : (m === 0 || m === 1 || m === 2);
    return (v != null && ok(v)) ? v : ((this.state.rs === 0 && P.baseView != null) ? P.baseView : (P.view || 0)); }   /* 시작하기(rs 0) 입구 전용 처음 보기 = 명세 baseView(대표 261212 시작하기 8칸은 전부 표) */
  // 칸 목록 기본값은 이 화면 칸 수(AT)에서 — 학생 표를 본뜬 화면(등록·기준 정보)에 학생 표 13칸이 빈 줄로 남지 않게(대표 261208 "유령 속성")
  rowHoldSet(r) { if (!r) return; const k = this.sk(r); this._hold = { key: k, rk: r.name, pos: (this._flat || []).findIndex((x) => this.sk(x) === k) }; }   /* 표 칸에서 값을 고친 줄 — 지금 자리를 기억 */
  rowHoldOn() { const H = this._hold, c = this.state.cs; if (!H) return null; if (!c || typeof c !== 'object' || (c.key ? c.key !== H.key : c.rk !== H.rk)) { this._hold = null; return null; } return H; }   /* 다른 줄을 고르거나 고르기를 풀면 놓음 → 정렬 · 필터 자리로 */
  csTrait(r, a) {   /* 고른 칸의 성격(대표 261219 조립 넘김 1장): in 입력 · auto 자동 · link 연결 · fix 고정 · lock 권한 없음 · 읽기만(P61) */
    if (!r || r.draft || !a) return 'in'; const X = this.edXOf(r, a, null); if (X === true) return 'in';
    if (this.editNo() || String(this.attrText(r, a)) === '숨김') return 'lock'; if (typeof X === 'string') return 'fix';
    if (this.colSet(a) || this.cellKey(r, a)) return 'in';
    const c = (this.COLS() || []).find((x) => x.name === a) || {}, pk = this.propOf ? this.propOf(c) : ''; return c.calc || c.roll || c.via || c.type === 'num' || pk === '계산' || pk === '상태' ? 'auto' : 'link';   /* 칸에서 못 고치는 값: 계산 · 상태 판정 = 자동, 그 밖(다른 표에서 가져온 값) = 연결 */
  }
  csRingV() {   /* 고른 칸 = 연한 강조 바탕(테두리 없음 — 정보 줄과 같게, Q3 · 대표 261221 C1b). 성격 색 테두리는 편집 때(ceCellE), 권한 표지는 열 머리(colMk). 편집 중 · 여러 칸 범위는 바탕 없음 */
    const S = this.state, c = S.cs; if (!c || typeof c !== 'object' || S.ce || this.nvw(this.cfgOf().vw).mode !== 0) return ''; { const o = this.csRectOf(c, this._flat || [], this._csCols || []); if (o && !o.single) return ''; }
    return '--csbg:⟦값:강조-연한바탕⟧';
  }
  colMk(a, r0) {   /* 열 머리 권한 표지(Q4 · 한장-기준 '표지 자리'): 자동 = 계산 · 연결 = 가기 · 고정 = 자물쇠 — 첫 줄의 성격으로 열을 대표. 표 전체 읽기 전용은 열 표지로 안 그림 */
    const t = !r0 || this.editNo() ? 'in' : this.csTrait(r0, a), c = this.state.cs, on = !!(c && typeof c === 'object' && c.a === a); if (t === 'in' || t === 'lock') return { mk: '' };
    const D = { auto: 'M4 2h16v20H4zM8 6h8M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01M8 10h8', link: 'M7 17L17 7M9 7h8v8', fix: 'M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z' }, T = { auto: '자동 — 계산된 값', link: '연결 — 다른 표의 값', fix: '고정 — 여기서 못 고침' };
    return { mk: t, mkD: D[t], mkT: T[t], mkInk: t === 'auto' ? '⟦값:주황-7|글자⟧' : '⟦값:회색-5|글자⟧', mkOn: on ? '1' : '' }; }
  csWhyRow(r) {   /* 못 고치는 칸을 고치려 하면 그 줄 아래 이유 한 줄(P49 · B14 · Q9) — 정보 줄과 같은 말(INFWHY). 고른 칸이 바뀌면 저절로 꺼짐 */
    const S = this.state, w = S.csWhy, c = S.cs; if (!w || !c || typeof c !== 'object' || c.r2 || w.key !== this.sk(r) || (c.key ? c.key !== w.key : c.rk !== r.name) || c.a !== w.a) return { whyOn: false };
    const W = this.INFWHY ? this.INFWHY() : {}, tr = this.csTrait(r, w.a), B = W[tr === 'auto' ? 'auto' : tr === 'link' ? 'link' : 'given'] || ['lock', '여기서는 고칠 수 없는 값이에요', ''], k = w.t ? 'lock' : B[0];
    return { whyOn: true, whyCalc: k === 'calc', whyLock: k === 'lock', whyT: w.t || B[1] }; }
  frzTo(CF) { return CF.frz === 'off' ? null : (CF.frz == null ? -1 : CF.frz); }   /* 고정 끝 열(처음 = 제목까지, 'off' = 고정 없음) */
  frzOf(CF, vis, WD, chartTab) {   /* 첫 칸 고정(대표 261219 조립 넘김 2-8): 왼쪽부터 고정 끝 열까지 붙임 · 표 칸이 600보다 좁으면 잠시 풂(설정은 그대로) */
    const no = { m: {}, on: false }; if (chartTab || this.nvw(CF.vw).mode !== 0 || typeof document === 'undefined' || !document.querySelector) return no;
    const bx = document.querySelector('[data-tbxbox]'), pw = bx && bx.parentElement ? bx.parentElement.clientWidth : 9999; this._fzNarrow = pw < 600;
    if (!window.__frzRs) { window.__frzRs = true; window.addEventListener('resize', () => { const b = document.querySelector('[data-tbxbox]'), w = b && b.parentElement ? b.parentElement.clientWidth : 9999; if ((w < 600) !== !!this._fzNarrow) this.setState({ vTk: (this.state.vTk || 0) + 1 }); }); }
    if (this._fzNarrow) return no; const to = this.frzTo(CF), k = to == null ? -1 : vis.indexOf(to); if (k < 0) return no;
    let x = 0; const m = {}; for (let i = 0; i <= k; i++) { m[vis[i]] = x; x += WD[i]; } return { m, on: true, last: vis[k] };
  }
  colDef() { const n = this.AT().length; return { ordE: [-1].concat(Array.from({ length: n }, (x, i) => i)), onE: Array.from({ length: n }, (x, i) => !this.colHide(i)) }; }
  colHide(i) { const c = (this.COLS() || [])[i]; return !!(c && c.hide); }   /* 칸 명세 `hide:true` = 처음엔 보기에서 가림(정보는 그대로) — 저장된 보기 설정이 있으면 그것이 우선, 보기 초기화하면 다시 숨김(대표 261213) */
  colFit(C) { const n = this.AT().length, o = (C.ordE || []).filter((x) => x === -1 || (x >= 0 && x < n)); for (let i = 0; i < n; i++) if (!o.includes(i)) o.push(i); if (!o.includes(-1)) o.unshift(-1); const on = Array.from({ length: n }, (x, i) => { const w = (C.onE || [])[i]; return w === undefined ? !this.colHide(i) : w !== false; }); return Object.assign(C, { ordE: o, onE: on, gr: (C.gr || []).filter((x) => x < n) }); }
  // 추가 = 보조창 '새 줄' (빈 학생 만들고 활성 + 서랍 열기, 입력하면 바로 반영)
  nwPh() { return '새 ' + this.SPEC().noun; }
  nwFlash() { if (typeof document === 'undefined') return; const b = document.querySelector('.nwft3'); if (!b) return; b.classList.remove('nwflash'); void b.offsetWidth; b.classList.add('nwflash'); if (b.focus) b.focus(); clearTimeout(this._nwFl); this._nwFl = setTimeout(() => b.classList.remove('nwflash'), 1100); }
  // 칸 고르기 · 칸에서 수정(대표 261208 "엑셀처럼" 1·2): 한 번 누름 = 칸 선택(파란 테두리, 줄 보조창은 지금처럼), 두 번 누름 = 그 칸 위 입력창.
  // 저장은 보조창 저장과 같은 길(edBuild → edCommit) — 서버 모드 · 되돌리기도 그대로. 여기서 못 고치는 칸(계산 · 여러 값)은 보조창으로 안내.
  /* 짝 열(기간 시작 · 끝 두 칸, 대표 261214): 시작 칸 선언 pair: 'pair-start → <끝 칸 이름>'(이미 쓰는 꼴)으로 짝을 앎 — 한쪽을 고르면 같은 줄의 짝 칸에도 약한 테두리(data-csp)가 들어가 두 칸이 한 기간으로 보임. 고르기 · 편집 자체는 한 칸씩 그대로 */
  csPair(a) { if (!a) return ''; const SP = (this.SPEC() || {}).pairs; if (Array.isArray(SP)) { const p = SP.find((q) => Array.isArray(q) && (q[0] === a || q[1] === a)); if (p) return p[0] === a ? p[1] : p[0]; } const L = this.COLS() || [], PS = (c) => { const m = c && typeof c.pair === 'string' ? /^pair-start\s*→\s*(.+)$/.exec(c.pair) : null; return m ? m[1].trim() : ''; }; const me = L.find((c) => c && c.name === a), e = PS(me); if (e) return L.some((c) => c && c.name === e) ? e : ''; const st = L.find((c) => c && PS(c) === a); return st ? st.name : ''; }
  csPairOn(r, a) { const c = this.state.cs; if (!c || !r || !a || c.rk !== r.name || (c.key && c.key !== this.sk(r)) || c.a === a) return false; return this.csPair(c.a) === a; }
  csOn(r, a) { const c = this.state.cs; return !!(c && r && c.rk === r.name && c.a === a && (!c.key || c.key === this.sk(r))); }
  ceIsSel(a) { if (typeof this.axKind === 'function') return this.axKind(a) === 'sel'; return this.isBadge(a) || (typeof this.fType === 'function' && this.fType(a) === 'sel'); }
  ceMselCol(a) { return (this.COLS() || []).find((x) => x.name === a && x.type === 'msel') || null; }
  ceMselTxt(col, raw) { const L = typeof col.opts === 'function' ? (col.opts() || []) : [], I = Array.isArray(raw) ? raw : String(raw == null ? '' : raw).split(/\s*,\s*/); return I.filter((x) => x !== '').map((x) => { const o = L.find((q) => String(q.id) === String(x)) || L.find((q) => String(q.name) === String(x)); return o ? String(o.name) : String(x); }).join(', '); }
  ceOptsOf(a, r) { { const cm = this.ceMselCol(a); if (cm) { const raw = this.HK().edBuild(r)[cm.key], L = typeof cm.opts === 'function' ? (cm.opts() || []) : [], ids = (Array.isArray(raw) ? raw : String(raw == null ? '' : raw).split(/\s*,\s*/)).map((x) => { const o = L.find((q) => String(q.id) === String(x)) || L.find((q) => String(q.name) === String(x)); return o ? o.id : x; }); return this.valMselPick(L, ids).map((o) => String(o.name)); } } if (typeof this.axOpts === 'function' && typeof this.axKind === 'function') return this.axKind(a) === 'sel' ? this.axOpts(a, r) : [];   // 보조창 드롭다운과 같은 목록
    if ((a === '학교' || a === '학년') && this.schOptsOf) { const z = this.schOptsOf(a, r); if (z) return z; }   /* ⑦ 학교 = 학교 메뉴 · 학년 = 그 학교급(대표 261211) */
    const nmAx = typeof this.axAT === 'function', X = nmAx && typeof this.AX === 'function' ? (this.AX() || {}) : {}; if ((X.opts || {})[a]) return X.opts[a]; if (this.isBadge(a) && typeof this.TS === 'function') { const L0 = Array.from(new Set(Array.isArray(this.SPEC().statusOpts) ? this.SPEC().statusOpts : this.TS())), cur = r && this.attrText ? String(this.attrText(r, a) || '') : ''; if (cur && !L0.includes(cur)) L0.push(cur); return L0; }   /* 같은 상태가 탭마다 겹쳐 두 번 나오지 않게 · 지금 값은 목록에 늘 보이게 · 신규문의 메뉴는 명세 statusOpts(261214) */   /* 상태 배지 열(명세 badge) = 탭 상태 값 */
    // 우선 연락 대상 = 보조창 '우선 연락'과 같은 칸(ed.pr) · 번호가 적힌 보호자만 목록에
    if (a === '우선 연락 대상' && r && !nmAx) { const e = this.HK().edBuild(r); return this.HK().GK().filter((g) => e.gp[g]).map((g) => (g === '기타' ? (e.rel || '기타') : g)); }
    { const sc = typeof this.SPEC === 'function' ? ((this.SPEC() || {}).cols || []).find((c) => c.name === a) : null; if (sc && sc.opts) return typeof sc.opts === 'function' ? sc.opts(r) : sc.opts.slice(); }   /* 명세 열의 정해진 값 목록(opts) — 데이터에 아직 없는 값도 고름(상담 상태 취소 등, 261209) */
    const M = this.VLM ? this.VLM() : {};
    if (!(this.stuColQ && this.stuColQ(a)) && this.propOptList && this.optNames) { const c = (this.COLS() || []).find((x) => x.name === a), T = c && !Array.isArray(c.opt) ? this.propOptList(c, a) : ''; if (T) { const LD = (c && Array.isArray(c.lead) ? c.lead : []).map(String), L = LD.concat(this.optNames(T).filter((t) => !LD.includes(t))); return L.concat((M[a] || []).filter((t) => !L.includes(t))); } }   /* 칸 명세 lead = 화면이 붙이는 고정 값(상담 단계 '상담 전')은 옵션 순서 앞 — 정렬 · 그룹(optRkOf)과 같은 선언 한 곳. 옵션에 없는 값이라 '옛 값'으로 맨 뒤에 밀리던 뿌리(대표 261222) */   /* 옵션 목록이 있는 칸 = 옵션 목록 그대로(값 · 순서 한 곳, 대표 261220 '문의 경로 개수가 안 맞아') — 쓰인 값만 모으던 것을 바꿈. 목록에 없는 옛 값만 뒤에 */
    if (this.stuColQ && this.stuColQ(a) && this.stuIdx) { const S = this.stuIdx().map((x) => x.v); const I = this.stuIdx(); return S.concat((M[a] || []).filter((t) => !S.includes(t) && !I.some((y) => y.name === this.stuSplit(t).name))); }   /* 학생 칸 = 학생 표 전체(동명이인은 열쇠 붙은 값, 대표 261211) + 표에만 있는 이름 */ return (M[a] || []).slice(0, 40); }
  ceRect(el) { if (el) this._ceEl = el; let x = 0, y = 0, w = 160, h = 40, pl = 16, fs = 14; if (el && el.getBoundingClientRect) { const b = el.getBoundingClientRect(), row = el.closest ? el.closest('.tbx-row') : null, rb = row ? row.getBoundingClientRect() : b; x = b.left; y = rb.top; w = Math.max(b.width, 160); h = rb.height;   /* 화면 크기(zoom) 보정은 build-app ZOOM_JS(zoom-anchor)가 getBoundingClientRect · clientX를 CSS px로 바꿔 줘서 여기서 따로 안 함 */
      if (typeof getComputedStyle !== 'undefined') { const cs = getComputedStyle(el); pl = parseFloat(cs.paddingLeft) || 16; fs = parseFloat(cs.fontSize) || 14; } } return { x, y, w, h, pl, fs }; }   // 칸에 딱 맞춤(대표 261208 노션 참고 "사이즈만 잘 맞춰") — 바깥 3px 옅은 파랑이 칸보다 조금 크게 보이게 함
  // 칸 입력창 ↔ 보조창(대표 261208 "셀의 입력창이 열리면 보조창도 열어서 같은 정보 하이라이트"): 그 줄로 보조창을 열고(정보 탭)
  // 같은 칸 줄(data-ierow = 칸 열쇠)을 보이게 굴림. 강조는 보조창 쪽이 state.ce(k · key)를 보고 그림(data-hi)
  ceAside(r, k) { const D = this.rows(), i = D.findIndex((x) => this.rowKey(x) === this.rowKey(r)); if (i < 0) return;
    const S = this.state, o = {}; if (this.asideBlock()) return; if (S.row !== i || S.none || S.aside === false) return;   /* 칸 편집 때 보조창은 안 엶 · 줄도 안 바꿈(B7 · Q8) — 열린 보조창이 같은 줄일 때만 그 칸을 보이게 */ if ((S.dtab || 0) !== 0) o.dtab = 0;
    if (Object.keys(o).length) this.setState(o);
    if (typeof document === 'undefined' || typeof setTimeout === 'undefined') return;
    let n = 0; const go = () => { const el = document.querySelector('aside[data-aside] [data-ierow="' + k + '"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); else if (n++ < 20) setTimeout(go, 30); }; setTimeout(go, 40); }
  ceRoOk(a, r) { try { return this.ceIsSel(a) && !this.ceMselCol(a) && (this.ceOptsOf(a, r) || []).length > 0; } catch (x) { return false; } }   /* 값 목록을 열어 볼 수 있는 옵션 칸(수정 칸이 아님) */
  ceOpenRo(e, r, a, why, all) {   /* 자동 계산 · 고정 값 옵션 칸: 값 목록 + 값마다 색 보기 · ⋯ 색 바꾸기만(고르기 · 바꾸기는 막음) */
    if (this.state.ed && this.state.ed.key !== this.rowKey(r) && this.edDirty()) { this.notice('보조창에서 수정하던 것을 먼저 저장하거나 취소하세요'); return false; }
    if (this.state.ie) this.ieCancel();
    const el = (e && e.anchor) || (e && e.target && e.target.closest ? e.target.closest('[data-colid]') : null), R = this.ceRect(el), opts = (all || this.ceOptsOf(a, r) || []).map(String), v0 = String(this.attrText(r, a) || '');
    this.setState({ ce: { rk: r.name, key: this.rowKey(r), a, k: 'ro', x: R.x, y: R.y, w: R.w, h: R.h, pl: R.pl, fs: R.fs, opts, v0, sel: true, ro: true, roWhy: why || '', as: !!(e && e.anchor) }, cv: v0, cvErr: '', ceA: Math.max(0, opts.indexOf(v0)) });
    if (typeof setTimeout !== 'undefined' && typeof document !== 'undefined') { let n = 0; const go = () => { const i = document.querySelector('input[data-ce]'); if (i) { i.focus(); this.cellFit(document.querySelector('[data-cs="1"]'), 240); } else if (n++ < 40 && this.state.ce) setTimeout(go, 25); }; setTimeout(go, 0); }
    return true;
  }
  // 색 고르기 부품(대표 261213 직접 그린 곳 교체 6 — 기준정보 › 색에서 옮김): 표 열 명세 picker:'color' → 그 칸을 고치면 목록 없이 색 고르기 창(색 영역 · 색상 막대 · R G B · [선택])이 칸 아래에 뜸.
  //   열 키: picker:'color' · toHex?(칸 값) => '#RRGGBB'(기본: 값 안의 #코드) · fromHex?('#RRGGBB') => 칸에 넣을 글(기본: 코드 그대로). 글로 칠 때는 칸 입력이 맡고, 창은 입력의 포커스를 빼앗지 않음
  colPick(a) { const c = a ? (this.COLS() || []).find((x) => x.name === a) : null; if (!c || c.picker !== 'color') return null; const hx = (v) => { const m = /#[0-9a-fA-F]{6}/.exec(String(v == null ? '' : v)); return m ? m[0].toUpperCase() : ''; }; return { toHex: c.toHex || hx, fromHex: c.fromHex || ((h) => h) }; }
  colorPickInit() { if (this._clPk || typeof document === 'undefined') return; this._clPk = 1; let last = null, drag = 0; const CP = () => this.colPick(this.state && this.state.ce && this.state.ce.a), TH = (v) => { const c = CP(); return c ? c.toHex(v) : ''; }, FH = (h) => { const c = CP(); return c ? c.fromHex(h) : h; };
    const h2r = (h, s, v) => { const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c; const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return [r, g, b].map((q) => Math.round((q + m) * 255)); };
    const hex = (rgb) => '#' + rgb.map((q) => q.toString(16).padStart(2, '0')).join('').toUpperCase();
    const r2h = (r, g, b) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; let H = 0; if (d) { H = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; H = (H * 60 + 360) % 360; } return [H, M ? d / M : 0, M]; };
    const rm = () => { const e = document.getElementById('cl-pk'); if (e) e.remove(); };
    const build = (i) => { const r = i.getBoundingClientRect(); let [H, S, V] = r2h(...[1, 3, 5].map((k) => parseInt((TH(this.state.cv) || '⟦값:회색-2|글자⟧').slice(k, k + 2), 16)));
      const P = document.createElement('div'); P.id = 'cl-pk'; P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', '색 고르기');
      P.setAttribute('style', 'position:fixed;left:' + Math.round(r.left) + 'px;top:' + Math.round(r.bottom + 6) + 'px;width:260px;box-sizing:border-box;padding:⟦값:간격-칸여백⟧px;background:⟦값:회색-1⟧;border-radius:⟦값:모서리-큰⟧px;box-shadow:0 8px 28px ⟦값:그림자-회색9-16⟧,0 0 0 1px #E3E1DC;z-index:2000;display:flex;flex-direction:column;gap:⟦값:간격-칸여백⟧px;font-family:inherit;color:⟦값:회색-9⟧;user-select:none');
      const sv = '<div data-sv style="position:relative;height:140px;border-radius:⟦값:모서리-기본⟧px;cursor:crosshair;touch-action:none;overflow:hidden"><div data-svk style="position:absolute;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:⟦값:모서리-둥근⟧px;border:2px solid ⟦값:회색-1⟧;box-shadow:0 0 0 1px rgba(31,30,27,0.35),0 1px 4px rgba(31,30,27,0.3);pointer-events:none"></div></div>';
      const hue = '<div style="display:flex;align-items:center;gap:⟦값:간격-칸여백⟧px"><div data-sw style="flex:none;width:30px;height:30px;border-radius:⟦값:모서리-작은⟧px;box-shadow:inset 0 0 0 1px rgba(31,30,27,0.12)"></div><div data-hu style="position:relative;flex:1;height:12px;border-radius:⟦값:모서리-작은⟧px;cursor:pointer;touch-action:none;background:linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)"><div data-huk style="position:absolute;top:50%;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:⟦값:모서리-둥근⟧px;border:2px solid ⟦값:회색-1⟧;box-shadow:0 0 0 1px rgba(31,30,27,0.35),0 1px 4px rgba(31,30,27,0.3);pointer-events:none"></div></div></div>';
      const box = (k) => '<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:⟦값:간격-붙임⟧px"><div data-n="' + k + '" style="width:100%;height:30px;box-sizing:border-box;border:⟦값:선-구분⟧;border-radius:⟦값:모서리-기본⟧px;background:#F7F6F3;display:flex;align-items:center;justify-content:center;⟦값:글자꼴-본문-강조⟧"></div><span style="⟦값:글자꼴-세부설명⟧;color:⟦값:회색-6⟧">' + k + '</span></div>';
      P.innerHTML = sv + hue + '<div style="display:flex;gap:⟦값:간격-기본⟧px">' + box('R') + box('G') + box('B') + '</div><div style="display:flex;justify-content:flex-end"><button type="button" data-ok style="height:32px;padding:0 ⟦값:간격-틀⟧px;border:0;border-radius:⟦값:모서리-기본⟧px;background:⟦값:강조⟧;color:⟦값:회색-1⟧;⟦값:글자꼴-본문-강조⟧;font-family:inherit;cursor:pointer">선택</button></div>';
      const q = (a) => P.querySelector('[' + a + ']');
      const paint = (push) => { const rgb = h2r(H, S, V), hx = hex(rgb), sv0 = q('data-sv'); sv0.style.background = 'linear-gradient(to top,#000,rgba(0,0,0,0)),linear-gradient(to right,#fff,' + hex(h2r(H, 1, 1)) + ')'; q('data-svk').style.left = (S * 100) + '%'; q('data-svk').style.top = ((1 - V) * 100) + '%'; q('data-huk').style.left = (H / 360 * 100) + '%'; q('data-sw').style.background = hx; ['R', 'G', 'B'].forEach((k, n) => { q('data-n="' + k + '"').textContent = rgb[n]; }); P._hx = hx; if (push) { cancelAnimationFrame(P._raf); P._raf = requestAnimationFrame(() => this.setState({ cv: FH(hx), cvErr: '' })); } };
      const track = (el, fn) => { el.addEventListener('pointerdown', (e) => { e.preventDefault(); drag = 1; el.setPointerCapture(e.pointerId); fn(e); const mv = (e2) => fn(e2), up = () => { drag = 0; el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); }; el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); }); };
      const clamp = (x) => Math.max(0, Math.min(1, x));
      track(q('data-sv'), (e) => { const b = q('data-sv').getBoundingClientRect(); S = clamp((e.clientX - b.left) / b.width); V = 1 - clamp((e.clientY - b.top) / b.height); paint(1); });
      track(q('data-hu'), (e) => { const b = q('data-hu').getBoundingClientRect(); H = clamp((e.clientX - b.left) / b.width) * 359.99; paint(1); });
      P.setAttribute('data-cedd', '1'); P.addEventListener('mousedown', (e) => e.preventDefault());   /* 입력 칸의 포커스를 지킴(빼앗기면 입력 칸이 닫힘) */
      q('data-ok').addEventListener('click', () => { const v = FH(P._hx); rm(); this.setState({ cv: v, cvErr: '' }); setTimeout(() => this.ceCommit(), 80); });
      P._set = (hx) => { [H, S, V] = r2h(...[1, 3, 5].map((k) => parseInt(hx.slice(k, k + 2), 16))); paint(0); };
      document.body.appendChild(P); paint(0);
      const b = P.getBoundingClientRect(); if (b.bottom > innerHeight - 8 && r.top - 6 - b.height > 8) P.style.top = Math.round(r.top - 6 - b.height) + 'px';   /* 아래 자리가 모자라면 입력 칸 위로 */
      return P; };
    const tick = () => { const c = this.state && this.state.ce, i = document.querySelector('input[data-ce]'), pk = document.getElementById('cl-pk');
      if (!c || !this.colPick(c.a) || !i) { rm(); last = null; return; }
      if (last === i && pk) { const hx = TH(this.state.cv); if (!drag && hx && pk._hx !== hx) pk._set(hx); return; }   /* 입력 칸에 코드를 치면 창도 따라감 */
      last = i; rm(); build(i); };
    const hid = () => { try { return !!(window.frameElement && window.frameElement.offsetParent === null); } catch (e) { return false; } };   /* 화면이 숨은 동안(미리 불러온 뒤·다른 메뉴에 있을 때)은 멈춤 — 다시 보이면 이어짐 */
    let lt = null; const later = () => { clearTimeout(lt); lt = setTimeout(() => { if (!hid()) tick(); }, 150); };   /* 입력 칸이 상태보다 먼저 그려지는 경우: 바뀐 직후 한 번만 다시 봄(쉬지 않고 도는 반복 없음) */
    new MutationObserver(() => { if (!hid()) tick(); later(); }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('input', later, true); document.addEventListener('focusin', later, true); }   /* 색 코드를 치면 창이 따라감 = 입력 이벤트로 */
  // 칸이 직접 저장하는 열(명세 열 set(r, 값), 토글 빼고 — 대표 작업 261213 ③ 모든 입구): 칸 입력창 · 붙여넣기 · 채우기 · 일괄 편집이 모두 set으로 저장(편집 기록 ed를 거치지 않음)
  colSet(a) { const c = (this.COLS() || []).find((x) => x.name === a); return c && typeof c.set === 'function' && c.type !== 'toggle' && c.type !== 'cyc' ? c : null; }
  colSetGet(c, r) { const v = c && typeof c.get === 'function' ? c.get(r) : ''; return String(v == null ? '' : v); }
  // 저장 전 규칙 한 곳(칸 입력창 · 붙여넣기 · 채우기 · 일괄 편집이 같이 씀): 화면 칸 규칙 ceRule(r, k, a, v) → 줄 규칙 rowCheck(r, next, { k, a, v }) — 글이면 막고 그 글을 보임, ''이면 통과
  //   next = 바뀐 뒤 줄 값(편집 기록 키 → 값). 직원 근무 편집 창처럼 다른 입구도 rowCheck를 부르면 같은 규칙
  cellRule(r, k, a, v, ed, cellOnly) { let e = typeof this.ceRule === 'function' ? this.ceRule(r, k, a, v) || '' : ''; if (!e && !cellOnly) e = this.rowRule(r, Object.assign({}, ed || {}, k ? { [k]: v } : {}), { k, a, v }); return e; }
  // 줄 규칙만: 줄 값이 다 바뀐 뒤 한 번(붙여넣기 · 복제 · 끌어 옮기기 · 보조창 입력이 부름). rowCheck 훅이 없으면 ''
  rowRule(r, next, at) { return (typeof this.rowCheck === 'function' ? this.rowCheck(r, next, at || {}) || '' : '') || this.decValidate(r, next, at); }
  // 묶음 규칙: 한 번에 바뀌는 줄 여럿(붙여넣기 · 채우기 · 일괄 편집)을 함께 — 화면 훅 rowsCheck([{ r, next }]) → 막는 글 | ''. 걸리면 그 동작 전체를 저장하지 않음(새 줄끼리 겹침 등)
  // 줄 하나 저장 한 곳(캘린더 끌어 옮기기 · 칸반 끌기 · 보조창 입력 · 카드 글 고치기): 줄 규칙을 거친 뒤 edCommit. 걸리면 알림만 하고 저장하지 않음(false)
  edPut(r, ed, at) { const e = r ? this.rowRule(r, ed, at) : ''; if (e) { this.notice('저장하지 않았습니다 — ' + e); return false; } this.setState({ ed, nwu: null }); this.HK().edCommit(); return true; }
  rowsRule(L) { return L.length > 1 && typeof this.rowsCheck === 'function' ? this.rowsCheck(L) || '' : ''; }
  ceOpen(e, r, a, init) { if (this.colPick(a)) this.colorPickInit();
    const S = this.state;
    if (r.draft || (S.nwId && r.nid === S.nwId)) return false;
    { const cA = (this.SPEC().cols || []).find((x) => x.name === a); if (cA && cA.act) { if (!(typeof document !== 'undefined' && document.querySelector('[role=dialog][aria-modal=true]'))) cA.act(r); return false; } }   // 동작 칸(명세 act) = 한 번 누르면 칸 선택, 두 번 누름 · Enter면 그 동작(예: 연동 키 칸 = 키 입력 창, 대표 261210)
    const peek = (t) => { if ((e && e.anchor) || ((this.cfgOf().vw || {}).mode ?? 0) !== 0) { if (t) this.flash(t); return false; } this.setState({ csWhy: { key: this.sk(r), a, t: t || '' } }); return false; };   // 못 고치는 칸 = 그 줄 아래 이유 한 줄(보조창은 안 엶 · 알림 띠 대신, 대표 261221 C1b). 보조창 칸 · 표가 아닌 보기에서는 알림
    { const X = this.edXOf(r, a, null); if (typeof X === 'string') { const cR = (this.COLS() || []).concat(this.SPEC().cols || [], this.SPEC().xcols || []).find((x) => x.name === a && x.readOnly); if (init == null && cR && cR.readOnly && this.ceRoOk(a, r) && (this.isBadge(a) && typeof this.TS === 'function' ? (Array.isArray(this.SPEC().statusOpts) ? this.SPEC().statusOpts : this.TS()) : (this.ceOptsOf(a, r) || [])).map(String).includes(String(this.attrText(r, a) || ''))) { this.flash(X); return this.ceOpenRo(e, r, a); }   /* 지금 값이 그 목록의 값일 때만 — 값이 목록 밖(수강학생 '휴원' 칸에 수강 · 수강예정 · 종료 목록)이면 목록 없이 이유만(261222 검수) */   /* 잠긴(자동) 옵션 칸도 같은 고르기 창이 열림 — 고르기는 막고 색 · 순서만(대표 261220) */ return peek(X); } if (this.editNo() && X !== true) return peek(this.editNo()); }   /* 수정 불가(권한 edit 불가 · noEdit) = 칸 입력창 없음, 이유만 — 예외 칸(명세 칸 edX(r) = true)은 고정 기록에서도 고침, 글이면 그 이유로 막음(예: 청구 메모, 261210) */
    if (this.fType(a) === 'img') { this.imgPick(r); return false; }   /* 그림 칸 = 그림 고르기 */
    const SC = this.colSet(a), k = SC ? (SC.key || this.cellKey(r, a) || 'set:' + a) : this.cellKey(r, a); if (!k) return (init == null && this.ceRoOk(a, r)) ? this.ceOpenRo(e, r, a) : peek();   /* 자동 계산 · 고정 값 옵션 칸 = 값 목록 열어 보기 + 색만 고침(선택 · 바꾸기 불가, 대표 261212) */
    if (S.ed && S.ed.key !== this.rowKey(r) && this.edDirty()) { this.notice('보조창에서 수정하던 것을 먼저 저장하거나 취소하세요'); return false; }
    if (S.ie) this.ieCancel();
    const ed = this.HK().edBuild(r); if (!SC && (!ed || !(k in ed))) return (init == null && this.ceRoOk(a, r)) ? this.ceOpenRo(e, r, a) : peek();
    const el = (e && e.anchor) || (e && e.target && e.target.closest ? e.target.closest('[data-colid]') : null), R = this.ceRect(el), x = R.x, y = R.y, w = R.w, h = R.h, pl = R.pl, fs = R.fs;
    if (typeof clearTimeout !== 'undefined') clearTimeout(this._cgT);   // 기다리던 고른 칸 포커스(csFocus)가 방금 연 입력의 포커스를 가져가지 않게
    const opts = SC && SC.opts ? (typeof SC.opts === 'function' ? SC.opts(r) : SC.opts).map(String) : this.ceOptsOf(a, r), typed = init != null, sel = SC ? SC.type === 'sel' || this.ceIsSel(a) : this.ceIsSel(a);   /* set 열 = 그 열의 opts · get(sel + set, 설정 권한 261213) */
    { const c0 = this.COLS().find((x) => x.key === k); if (c0 && c0.noOpts && !opts.length) { this.notice(c0.noOpts); return false; } }   /* 고를 값이 없으면 빈 목록을 열지 않음(대표 261208 "안 닫아져") */
    const cmS = this.ceMselCol(a), v0 = SC ? this.colSetGet(SC, r) : cmS ? this.ceMselTxt(cmS, ed[k]) : String(ed[k] == null ? '' : ed[k]);
    this.setState({ ce: { rk: r.name, key: this.rowKey(r), a, k, x, y, w, h, pl, fs, opts, v0, sel, as: !!(e && e.anchor), ty: typed }, cv: typed ? String(init) : (v0 && this.ceMulti({ k }) ? v0 + ', ' : v0), cvErr: '', ceA: typed ? 0 : Math.max(0, opts.indexOf(v0)) });   /* 여러 값 칸을 Enter로 열면 있던 값 뒤에 이어서 침(친 글자 = 더할 값을 거름) */
    this.ceAside(r, k);
    if (typed) { if (typeof setTimeout !== 'undefined') setTimeout(() => { const i = typeof document !== 'undefined' && document.querySelector('input[data-ce]'); if (i) { if (document.activeElement !== i) { i.focus(); const n = i.value.length; if (i.setSelectionRange) i.setSelectionRange(n, n); }   /* 칸 안 입력이 아닌 자리(보조창 칸)에서 글자로 연 경우 = 덧댄 입력으로 옮겨 감 — 친 글자 뒤에 커서 */ this.ceCalUp(i); } }, 30); return true; }   // 고른 칸의 칸 안 입력에서 치기 시작함 — 같은 입력이 그대로 편집이 되므로 포커스 · 선택을 건드리지 않음(한글 조합이 이어짐)
    if (typeof setTimeout !== 'undefined' && typeof document !== 'undefined') { let n = 0; const go = () => { const i0 = document.querySelector('input[data-ce]'), i = i0 && i0.getAttribute('data-egh') === '1' ? null : i0;   /* 고른 칸의 입력이 편집 꼴로 다시 그려진 뒤에 잡음 — 그리기 전(값이 빈 채)에 전체 선택을 하면 선택이 풀려 친 글자가 원래 값 앞에 붙음 */ if (i) { i.focus(); if (this.ceMulti(this.state.ce) && i.setSelectionRange) { const n9 = i.value.length; i.setSelectionRange(n9, n9); } else if (i.select) i.select(); this.cellFit(document.querySelector('[data-cs="1"]'), 240); setTimeout(() => { if (this.state.ce) this.cellFit(document.querySelector('[data-cs="1"]'), 240); }, 320); this.ceCalUp(i); }   /* 보조창이 함께 열려 표가 좁아진 뒤 한 번 더 밀기 */ else if (n++ < 40 && this.state.ce) setTimeout(go, 25); }; setTimeout(go, 0); }   // 보조창이 같이 열려 그리기가 늦어도 입력창이 생기면 바로 포커스
    return true;
  }
  // 목록: 처음(원래 값 그대로)엔 전부, 치면 그 글자가 든 것만. 맞는 게 없고 새 값을 받는 칸이면 친 글자가 그대로 저장됨
  // 자리표시 글 · 달력 종류 = 보조창과 같게(부품관리 261208)
  cePhOf(k, a) { const c = this.COLS().find((x) => x.key === k); if (c && c.ph) return c.ph;   /* 입력 예시 = 명세 열 ph */ if (String(k).indexOf('gp:') === 0) return '예: 010-0000-0000'; if (typeof this.axKind === 'function' && this.axKind(a) === 'day') return '예: 2026.12.08'; return ''; }
  ceCalKind(k, a) { if (this.rngCol(a)) return 'range'; if (k === 'bd') return 'bd'; if (k === 'iq') return 'dt'; if (k === 'want') return 'day'; if (typeof this.axKind === 'function' && String(k).charAt(0) === 'c' && this.axKind(a) === 'day') return 'day'; const dc = typeof this.SPEC === 'function' ? ((this.SPEC() || {}).cols || []).find((x) => x.name === a && x.key === k) : null; if (dc && dc.type === 'date' && !dc.calOwn) return dc.calKind || 'day'; return null; }   /* 날짜 칸(type date · 고칠 수 있음)은 모두 달력으로 고름 — 기간 · 시간까지 쓰는 칸은 calOwn(일정 칸은 캘린더에서 고침, 261210 대표 '날짜는 캘린더로') */
  ceNoList(k, a) { return !!this.ceCalKind(k, a) || k === 'sp' || String(k).indexOf('gp:') === 0; }   // 날짜 = 달력만, 연락처(학생 · 보호자 번호) = 목록 없음(대표 261208)
  ceListOf() { const S = this.state, c = S.ce; if (!c || !(c.opts || []).length || this.ceNoList(c.k, c.a)) return []; const mc = this.ceMulti(c), cv = String(S.cv || ''), q0 = (mc ? cv.split(/[,·]/).pop() : cv).trim(), typing = mc && !!q0 && !c.opts.includes(q0), q = mc && !typing ? '' : q0, have = mc ? cv.split(/[,·]/).map((t) => t.trim()).filter(Boolean).filter((t) => !(typing && t === q0)) : [];   /* 여러 값 칸: 쉼표 뒤 마지막 토막이 아직 값이 아니면 '치는 중' — 그 글자로 거름(치는 글자를 이미 고른 값으로 세어 목록이 안 걸러지던 것) */ if (mc && !q) return c.opts.filter((o) => !have.includes(o));   /* 이미 고른 이름 뒤에서 열면 아직 안 고른 것 전부(눈검수 261212) */ const L = mc ? c.opts.filter((o) => !have.includes(o) || o === q) : c.opts; return (!q || (!mc && q === c.v0)) ? L.slice() : L.filter((o) => String(o).includes(q)); }
  ceFree() { const c = this.state.ce, col = c && (this.COLS() || []).find((x) => x.key === c.k); return !!col && col.type !== 'sel' && col.type !== 'msel' && !col.multi; }   /* 값 목록이 '제안'일 뿐인 자유 입력 칸(글 · 숫자) */
  ceMulti(c) { const col = c && (this.SPEC().cols || []).find((x) => x.key === c.k); return !!(col && (col.multi || col.type === 'msel')); }   /* 여러 값 칸(명세 multi) = 쉼표 뒤 마지막 토막으로 찾고, 고르면 그 토막을 변경 */
  cePick(x) { if (this.state.ce && this.state.ce.ro) { this.notice((this.state.ce.roWhy || '자동으로 정해지는 값이라 바꿀 수 없습니다') + ' · 색과 순서는 바꿀 수 있습니다'); return; } if (this.ceMulti(this.state.ce)) { const P = String(this.state.cv || '').split(/[,·]/).map((t) => t.trim()); if (!((this.state.ce.opts || []).includes(P[P.length - 1]))) P.pop(); x = P.filter(Boolean).concat([x]).join(', '); } this.setState({ cv: x, cvErr: '' }); if (this.ceCommit() !== false) this.csFocus(); }
  ceTrack() {
    if (this._ceTr || typeof requestAnimationFrame === 'undefined' || typeof document === 'undefined') return;
    const tick = () => { const c = this.state.ce; if (!c) { this._ceTr = 0; return; }
      const e0 = this._ceEl, el = e0 && e0.isConnected ? e0 : c.as ? document.querySelector('aside [data-ierow="' + (typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(String(c.k)) : c.k) + '"] > div > span') : (() => { const rw = [...document.querySelectorAll('.tbx-row')].find((x) => (c.key ? x.dataset.rsk === c.key : x.dataset.rn === c.rk)); return rw ? rw.querySelector('[data-cs="1"]') : null; })();   /* 연 칸 그대로(다른 표 · 고정 열의 선택 칸을 잡지 않게) */
      if (el) { const R = this.ceRect(el), b = el.getBoundingClientRect(); let off = false;
        for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const cs = getComputedStyle(p), sx = /auto|scroll/.test(cs.overflowX), sy = /auto|scroll/.test(cs.overflowY); if (sx || sy) { const q = p.getBoundingClientRect(); off = b.right <= q.left || b.left >= q.right || b.bottom <= q.top || b.top >= q.bottom; break; }   /* 굴리는 표 상자 밖으로 칸이 다 나갔을 때만 */ }
        const asE = this.state.ceCal ? document.querySelector('aside[data-aside]') : null, asL = asE ? Math.round(asE.getBoundingClientRect().left) : -1, asM = asL !== this._ceAsL; this._ceAsL = asL;   /* 보조창이 늦게 열려도 넓은 달력 자리를 바로 다시 잼(누르는 사이 달력이 옆으로 밀리지 않게) */
        if (off && !this._ceFitT) { this._ceFitT = true; this._fitAt = Date.now(); this.cellFit(el, 240); setTimeout(() => { this._ceFitT = false; }, 300); }   /* 입력창을 연 칸이 보조창에 밀려 표 밖이면 표를 옆으로 밀어 칸을 보이게 — 안 그러면 입력창이 안 보이다 닫힘(좁은 화면, 대표 261214) */
        if (asM || Math.abs(R.x - c.x) > 0.5 || Math.abs(R.y - c.y) > 0.5 || Math.abs(R.w - c.w) > 0.5 || Math.abs(R.h - c.h) > 0.5 || !!c.off !== off) this.setState({ ce: Object.assign({}, c, { x: R.x, y: R.y, w: R.w, h: R.h, off }) }); }
      this._ceTr = requestAnimationFrame(tick); };
    this._ceTr = requestAnimationFrame(tick);
  }
  // 칸 입력이 쓰는 손잡이(입력 · 키 · 포커스 빠짐) — 편집 중(ce)이 아니어도 고른 칸의 칸 안 입력이 같은 손잡이를 씀
  ceHands(v) { Object.assign(v, {
      ceIn: (e) => { const t = (e && e.target && e.target.value) || '', c2 = this.state.ce; if (c2 && c2.ro) return; if (!c2) { this.ceType(t, e); return; }   /* 고른 칸에서 친 첫 글자 = 그 입력 그대로 편집 시작 */ this.setState({ cv: t, cvErr: '', ceA: 0, ceNv: false }); },
      ceKey: (e) => { const K = e && e.key; if (e && (e.isComposing || e.keyCode === 229)) return; if (!this.state.ce) { this.ghKey(e); return; }   /* 고른 칸(편집 전) = 칸 이동 · 지우기 · 열기 키 */
        if (this.state.ce && this.state.ce.ro) { if (K === 'ArrowDown' || K === 'ArrowUp') { const n = (this.state.ce.opts || []).length; if (n) { if (e.preventDefault) e.preventDefault(); this.setState({ ceA: ((this.state.ceA || 0) + (K === 'ArrowDown' ? 1 : -1) + n) % n }); } return; } if (K === 'Enter' || K === 'Tab' || K === 'Escape') { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); this.ceCommit(); return; } if (K && K.length === 1 && !(e.ctrlKey || e.metaKey)) { if (e.preventDefault) e.preventDefault(); } return; }   /* 값 목록 열어 보기: 글자는 안 들어감 */
        const L = this.ceListOf(); if (L.length && (K === 'ArrowDown' || K === 'ArrowUp')) { if (e.preventDefault) e.preventDefault(); const n = L.length, a = Math.min(this.state.ceA || 0, n - 1); this.setState({ ceA: (a + (K === 'ArrowDown' ? 1 : -1) + n) % n, ceNv: true }); return; }
        let mAdd = false;   /* 여러 값 칸에서 Enter로 값을 하나 더했는지 — 더했으면 저장한 뒤 같은 칸 목록을 다시 열어 이어 더함(261222 검수: 하나 더하면 목록이 닫히고 아래 줄로 갔음). 아무것도 안 치고 Enter = 닫고 아래 줄 */
        if (L.length && K === 'Enter' && (!this.ceFree() || this.state.ceNv)) { const q = String(this.state.cv || '').trim(), a = Math.min(this.state.ceA || 0, L.length - 1); if (this.ceMulti(this.state.ce)) { const P = q.split(/[,·]/).map((t) => t.trim()), lt = P[P.length - 1], part = !((this.state.ce.opts || []).includes(lt)); if (part) P.pop(); if ((part && lt) || this.state.ceNv) this.setState({ cv: (P.includes(L[a]) ? P.filter(Boolean).filter((t) => t !== L[a]) : P.filter(Boolean).concat([L[a]])).join(', ') }); else this.setState({ cv: P.filter(Boolean).join(', ') }); { const nz = (t) => String(t || '').split(/[,·]/).map((x) => x.trim()).filter(Boolean).join(','); mAdd = !e.shiftKey && nz(this.state.cv) !== nz(this.state.ce.v0); } }   /* 친 글자가 있으면 맨 위 맞는 값 · 방향키로 옮겼으면 그 값을 더함. 아무것도 안 치고 Enter = 있던 값 그대로 저장 */   /* 여러 값 칸 = 고른 값을 더함(대표 261221 — 있던 값을 바꿔 버리던 결함) */ else if (q !== L[a]) this.setState({ cv: L[a] }); }   /* 값 목록 Enter = 첫 후보로 바꿈은 고르기 칸 · 방향키로 후보를 옮긴 뒤만 — 글 · 숫자 칸에서 친 값을 후보(예 50000 → 150,000)로 바꾸던 결함(재무 비용 261215) */ if (K === 'Enter' || K === 'Tab') { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); const p0 = this.csPosNow(), c0 = this.state.cs; if (this.ceCommit() !== false) { if (mAdd && c0 && typeof c0 === 'object' && typeof setTimeout !== 'undefined') { setTimeout(() => { const r2 = (this.rows() || []).find((x) => (c0.key ? this.sk(x) === c0.key : x.name === c0.rk)), el = typeof document !== 'undefined' ? document.querySelector('[data-cs="1"]') : null; if (r2 && !this.state.ce && this.ceOpen({ target: el }, r2, c0.a)) setTimeout(() => { const i = document.querySelector('input[data-ce]'); if (i) i.focus(); }, 0); }, 0); return; } if (K === 'Enter' && e.shiftKey && this.csAddRow()) return; const mx = K === 'Enter' ? 0 : (e.shiftKey ? -1 : 1), my = K === 'Enter' ? 1 : 0; if (!this.csMove(mx, my, K === 'Tab')) this.csMoveAt(p0, mx, my, K === 'Tab');   /* 이름 칸을 고치면 줄 이름 · 열쇠가 바뀌어 그리기 전 표에서 그 줄을 못 찾음 — 저장 전 자리 기준으로 옮김(학생 목록만 Enter 뒤 같은 칸에 남던 것) */ this.csFocus(); } } else if (K === 'Escape') { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); this.ceCancel(); } },
      ceBlur: () => { if (this.state.ce) setTimeout(() => this.ceAway(), 0); } });   /* 밖을 누르면 맞지 않는 값은 버리고 닫음 — 입력창이 남아 갇히지 않게 */
  }
  ceVals(v) {
    const S = this.state, c = S.ce; v.ceOn = !!c; this.ceHands(v); if (!c) { v.ceErrOn = false; this.optMVals(v); return; }
    this.ceTrack();
    { const z0 = c.as ? 30 : 10; [0, 1, 2, 3, 4].forEach((i) => { v['ceZ' + i] = z0 + i; }); }   /* 보조창 줄 위에 연 입력창 = 보조창(20)보다 위 층 */
    const gh = !!c.off; v.ceOp = gh ? '0' : '1'; v.cePe = gh ? 'none' : 'auto'; v.cePh = gh ? '' : this.cePhOf(c.k, c.a); v.cePd = (e) => { if (e && e.preventDefault) e.preventDefault(); };   /* 목록 줄 ⋯ 를 마우스로 누르면 클릭이 줄로 올라가 보조창이 열리던 것 막음(대표 261213) */
    const ck0 = gh ? null : this.ceCalKind(c.k, c.a), rgR = ck0 === 'range' ? this.rngCol(c.a) : null, ck = ck0 === 'range' && typeof customElements === 'undefined' ? null : ck0, rgOn = !!ck && typeof customElements !== 'undefined', K = ck && !rgOn ? this.nwCal(S.cv, this.accRes('⟦값:강조⟧'), 'ce', ck, c.a, { G: () => ({ cal: this.state.ceCal || null }), U: (o) => this.setState({ ceCal: o.cal || null }), SET: (x) => { this.setState({ cv: x, cvErr: '', ceCal: null }); this.ceCommit(); }, PUT: (x) => this.setState({ cv: x, cvErr: '' }), CUR: () => this.state.cv, SEL: '[data-cecal]', RANGE: () => (typeof this.ceRange === 'function' ? this.ceRange(c.key, c.k, c.a) : null) }) : null;   /* PUT = 날짜+시간 칸: 값만 바꾸고 창 그대로(저장은 Enter · 바깥 · 확인) */
    /* 날짜 칸 = 공용 기간 입력 부품 <hada-range>(대표 261212: 입력 모드 · 선택 모드 · 5분 시각). 값 글('2026.12.12 15:00' · '2026.12.12')과 부품 값({s,ts}) 사이만 바꿔 줌 — 저장은 입력 완료(Enter) · 밖 누름, Esc 두 번 = 취소 */
    { const rO = rgR ? this.rngParse(S.cv) : null, d0 = String(S.cv || '').replace(/\D/g, ''), rg = rgR ? { s: (rO.s || '').replace(/\./g, '-'), ts: rO.ts, e: (rO.e || '').replace(/\./g, '-'), te: rO.te } : { s: d0.length >= 8 ? d0.slice(0, 4) + '-' + d0.slice(4, 6) + '-' + d0.slice(6, 8) : '', ts: ck === 'dt' && d0.length >= 12 ? d0.slice(8, 10) + ':' + d0.slice(10, 12) : '', e: '', te: '' }, fromRg = (o) => (rgR ? (o && o.s ? this.rngJoin({ s: o.s.replace(/-/g, '.'), ts: rgR._rg.st ? o.ts || '' : '', e: (o.e || '').replace(/-/g, '.'), te: rgR._rg.et ? o.te || '' : '' }) : '') : (o && o.s ? o.s.replace(/-/g, '.') + (ck === 'dt' && o.ts ? ' ' + o.ts : '') : ''));
      v.ceRgOn = rgOn && !rgR; v.ceRg2On = rgOn && !!rgR; v.ceInD = rgOn ? 'none' : ''; v.ceRgV = JSON.stringify(rg); v.ceRgNt = ck === 'dt' || (rgR && (rgR._rg.st || rgR._rg.et)) ? '0' : '1'; v.ceRgW = Math.max(v.ceRgNt === '1' ? 140 : 220, Math.round(c.w));   /* 시간 자리 없는 날짜 칸은 셀 폭 그대로(시간 있는 칸만 220 이상) */
      v.cePopY = Math.round((c.h || 44) / 2 + 11 + 6); v.cePopX = -Math.round(c.pl || 16);   /* 칸 안 날짜 달력 = 칸 아래 끝 + 6(고르기 목록 ceDdT와 같은 자리) */
      v.ceRgChg = (e) => { const o = e && e.detail && e.detail.value; if (o) this.setState({ cv: fromRg(o), cvErr: '' }); };
      v.ceRgDone = (e) => { const d = e && e.detail; if (!d || !this.state.ce) return; if (d.kind === 'cancel') { this.ceCancel(); return; } if (d.kind === 'blur' && this._fitAt && Date.now() - this._fitAt < 800) { const h0 = typeof document !== 'undefined' ? document.querySelector('hada-range[data-cerg]') : null; if (h0) setTimeout(() => { const f0 = h0.shadowRoot && h0.shadowRoot.getElementById('i1'); if (f0) f0.focus(); }, 0); return; }   /* 표가 스스로 칸을 밀어 보이게 하는 사이(cellFit)의 포커스 빠짐은 닫지 않고 되돌림(대표 261214 열렸다 바로 닫힘) */ this.setState({ cv: fromRg(d.value), cvErr: '' }); if ((ck === 'dt' || (rgR && v.ceRgNt === '0')) && d.kind === 'enter' && d.part === 'd') return; /* 날짜+시각 칸 = 날짜에서 Enter는 시각으로 이어 가고, 시각에서 Enter(또는 밖 누르기)가 저장 */ const asC = !!this.state.ce.as; if (this.ceCommit() !== false && d.kind === 'enter' && !asC) { this.csMove(0, 1); this.csFocus(); } };   /* 표 날짜 칸 Enter = 저장 뒤 아래 칸(글 · 숫자 칸과 같게, B10) — 같은 칸에 남아 Enter가 달력 열고 닫기로 보이던 것 */ }
    this._ceCalFoc = K ? K.foc : null; v.ceCal = K || {}; v.ceCalOn = !!(K && K.calOpen); const up = !!(K && K.calUp), vh = typeof window !== 'undefined' ? window.innerHeight : 800;
    { let rx = typeof window !== 'undefined' ? window.innerWidth : 1280; const as = typeof document !== 'undefined' && document.querySelector && document.querySelector('aside[data-aside]'); if (as && as.getBoundingClientRect) { const b = as.getBoundingClientRect(); if (b.width > 0 && b.left > c.x) rx = Math.min(rx, b.left); }   /* 넓은 달력(날짜+시간)이 보조창 밑으로 들어가지 않게 — 오른쪽 끝을 보조창 왼쪽까지 */
      v.ceCalX = Math.round(Math.max(8, Math.min(c.x, rx - ((K && K.calW) || (rgOn ? 300 : 260)) - 8))); v.ceRgPx = rgOn ? v.ceCalX - Math.round(c.x) : 0; } v.ceCalTop = up ? 'auto' : Math.round(c.y + c.h + 6) + 'px'; v.ceCalBot = up ? Math.round(vh - c.y + 6) + 'px' : 'auto';
    const L = this.ceListOf(), A = Math.min(S.ceA || 0, L.length - 1), X0 = typeof this.AX === 'function' ? (this.AX() || {}) : {}, fixed = !!(X0.newOk && X0.newOk[c.a] === false);
    v.ceDdOn = !gh && !S.cvErr && !this.ceNoList(c.k, c.a) && (c.sel || (c.opts || []).length > 0);   /* 경고 한 줄이 떠 있는 동안은 목록을 접어 경고가 가리지 않게 */ v.ceChX = Math.round(c.x + c.w - 28); v.ceChY = Math.round(c.y + c.h / 2 - 8); { const vh = (typeof window !== 'undefined' && window.innerHeight) || 800, H = Math.min(260, Math.min(L.length || 8, 8) * 36 + 10), below = vh - (c.y + c.h + 6) - 8, above = c.y - 6 - 8, up = below < H && above > below; v.ceDdT = up ? 'auto' : Math.round(c.y + c.h + 6) + 'px'; v.ceDdBt = up ? Math.round(vh - c.y + 6) + 'px' : 'auto'; v.ceDdMax = Math.round(Math.max(120, Math.min(260, up ? above : below))); }   /* 아래 자리가 모자라면 입력창 위로 올려 띄움(대표 261212 "자리 없을 때는 입력창 위로") */
    this.optMVals(v); v.ceChOn = v.ceDdOn && !(this._ceInC && !c.as);   /* 칸 안 입력이면 ∨도 칸 안(셀 오른쪽 끝) */
    v.ceList = L.map((x, i) => { const on = x === c.v0, act = i === A, g = this.optGroup(c.a, x), g0 = i > 0 ? this.optGroup(c.a, L[i - 1]) : null; const colA = (this.COLS().find((q) => q.name === c.a) || {}), isPp = this.staffCol(c.a), isSt = colA.type === 'sel' && !!colA.badge, cg0 = isPp ? ((p0) => [p0.bg, p0.ink])(this.valMake('av', x, 20).pp[0] || { bg: '⟦값:회색-2|글자⟧', ink: '⟦값:회색-7|글자⟧' }) : isSt ? this.statusChip(x) : (colA.type === 'sel' && !this.refColQ(colA) ? (this.optCur(c.a, x) || this.optChip(c.a, x, null)) : ['transparent', 'inherit']), dv = this.dotForm(cg0), cg = dv ? ['transparent', 'inherit'] : cg0;   /* 상태 칩 · 사람 칩도 같은 ⋯ (대표 261212) · 선택지 값이 점 꼴(valMake('dot'))이면 점 + 글(dv), 칩 꼴이면 그대로(261213) */
      const cmC = this.ceMselCol(c.a), moC = cmC && typeof cmC.opts === 'function' ? (cmC.opts() || []).find((q) => String(q.name) === String(x)) : null, dotC = dv ? dv.cdot : cg[0] === 'transparent' ? ((moC && moC.ink) || (this.clsCol(c.a) ? this.valMake('dot', x).cdot : '')) : '', clsMore = dotC && (this.clsCol(c.a) || (cmC && cmC.clsChip)) ? ((e) => { if (e) { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); } const R = e && e.currentTarget && e.currentTarget.getBoundingClientRect ? e.currentTarget.getBoundingClientRect() : { right: 300, top: 200 }; const vw = typeof window !== 'undefined' ? window.innerWidth : 1200, vh = typeof window !== 'undefined' ? window.innerHeight : 800, P0 = this.OPTPAL().find((q) => q[4] === this.clsColorN(x)); this.optMArm(); this.setState({ optM: { ol: 1, a: c.a, x, cc: [dotC], cur: P0 ? P0[0] : undefined, set: (k) => this.clsColorPut(x, k), ...this.popPlace(R.right + 6, R.top - 8) } }); }) : null;   /* 클래스 값 줄 = 색 점 + ⋯ 로 그 클래스 색 바꿈(대표 261213 "클래스 기준") */ const mOn = !(dv && isSt) && (colA.type === 'sel' || isPp || !!clsMore);   /* 옵션 값 목록 칸은 모두 ⋯ 색 메뉴(대표 261212 — 데이터 색 있어도 ⋯로 바로 바꿈) */ const lk = dv ? null : this.lookOf(c.a, x);   /* 고유 속성(클래스 · 학생 · 학교 · 직원) = 필터 칩 · 정보 탭과 같은 모양 규칙(pkLook 한 곳, 대표 261220 '여기서는 칩인데 여기서는 아이콘' 없앰) */ return this.pkRow({ t: x, n: x, dg: this.pkDg(c.a, x), c: lk ? (lk.c || null) : cg, mark: lk ? lk.mark : null, kind: lk ? lk.kind : '', on, act, hd: g && g !== g0 ? g : '', i, dot: lk ? (lk.dot || null) : dotC ? { c: dotC, w: dv ? 8 : 10, r: dv ? '⟦값:모서리-작은⟧px' : '50%' } : null,  pd: (e) => { if (e && e.preventDefault) e.preventDefault(); this.cePick(x); }, more: !mOn ? null : clsMore ? clsMore : (e) => { if (e) { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); } const R = e && e.currentTarget && e.currentTarget.getBoundingClientRect ? e.currentTarget.getBoundingClientRect() : { right: 300, top: 200 }; const vw = typeof window !== 'undefined' ? window.innerWidth : 1200, vh = typeof window !== 'undefined' ? window.innerHeight : 800; this.optMArm(); this.setState({ optM: { a: isPp ? '사람' : (isSt ? this.statusBadgeCol() : c.a), x, cc: isPp ? [(this.valMake('av', x, 20).pp[0] || {}).bg || '⟦값:회색-2|글자⟧'] : cg, ...this.popPlace(R.right + 6, R.top - 8) } }); } }); });
    const q0 = String(S.cv || '').trim(); v.ceEmpty = v.ceDdOn && !L.length; v.ceEmptyT = fixed ? '맞는 값이 없습니다' : (q0 ? 'Enter = "' + q0 + '" 새로 입력' : '아직 값이 없습니다 · 쳐서 새로 입력');
    { const el = this._ceEl, bxEl = !c.as && el && el.isConnected && el.closest ? el.closest('[data-tbxbox]') : null;   /* 표 셀 편집 = 표 스크롤 상자 안에 덮음(대표 261215): 입력창이 셀과 같이 굴러가고 틀 · 확대에 안 흔들림 — 좌표는 상자 안쪽 기준(굴림 값 포함) */
      if (this._ceInC && !c.as) { v.ceBoxOn = false; v.ceBoxOff = false; v.ceBX = 0; v.ceBY = 0; } else if (bxEl) { const bb = bxEl.getBoundingClientRect(); v.ceBoxOn = true; v.ceBoxOff = false; v.ceBX = Math.round(c.x - bb.left - bxEl.clientLeft + bxEl.scrollLeft); v.ceBY = Math.round(c.y - bb.top - bxEl.clientTop + bxEl.scrollTop); } else { v.ceBoxOn = false; v.ceBoxOff = true; v.ceBX = 0; v.ceBY = 0; } }
    Object.assign(v, { ceX: Math.round(c.x), ceY: Math.round(c.y), ceW: Math.round(c.w), ceH: Math.round(c.h), ceEY: Math.round(c.y + c.h + 6), ceVal: S.cv || '', ceLab: c.a + (c.ro ? ' 값 목록' : ' 수정'), ceBd: S.cvErr ? '⟦값:빨강-7|글자⟧' : '⟦값:강조⟧', ceHalo: S.cvErr ? '#F6DCD8' : '#DCE5F8', cePl: Math.max(4, Math.round((c.pl || 16) - 1)), ceFs: Math.round(c.fs || 14), ceErrOn: !!S.cvErr && !c.off, ceErr: S.cvErr || '' });
  }
  // 칸 입력창에서 포커스가 나갔을 때: 달력 창 안(시 · 분 목록을 화살표로 고르는 중)으로 갔으면 그대로, 밖이면 저장하고 닫음
  ceAway() {
    { const ae = typeof document !== 'undefined' && document.activeElement; if (ae && ae.closest && (ae.closest('[data-cecal]') || ae.matches('input[data-ce]') || ae.matches('hada-range[data-cerg]'))) return; }   /* 날짜 칸 입력 부품(hada-range)이 포커스를 받은 것도 '안'(칸 입력 → 부품으로 포커스가 옮겨 가는 사이 닫히던 결함, 261214) */
    { const S2 = this.state; if (!S2.ce) return; if (S2.cvErr || this.ceCommit() === false) { const m = this.state.cvErr; this.setState({ ce: null, cv: '', cvErr: '', ceCal: null }); if (m) this.notice('저장 안 함 · ' + m); } }
  }
  // 바로 입력(대표 261208 "바로 입력 + 붙여넣기" · 261220 '입력창 2중 금지'): 고른 칸은 그 칸 안 입력 하나를 보이지 않는 채로 갖고(ceCellE) 포커스만 받음 — 글자를 치면 그 입력이 그대로 편집이 됨
  // (한글은 첫 자모부터 조합이 이어짐). 엑셀처럼 친 글자가 원래 값을 덮어씀. 화살표 · Tab · Enter · Esc는 칸 이동 그대로, Delete = 칸 비우기, Backspace = 비우고 입력. 따로 덧대는 입력창 · 좌표 계산 · 편집 상태(ce)는 없음
  csInOk(r, a) { const S = this.state; return !!r && !S.ce && this.csOn(r, a) && ((this.cfgOf().vw || {}).mode ?? 0) === 0 && !(this._docShown && S.aside !== false) && !r.draft && !(S.nwId && r.nid === S.nwId); }   /* 표 보기에서만 · 보조창 기록 탭이 열려 있으면 두지 않음(대표 261211) · 등록 중인 줄 제외 */
  csFocus() {
    if (typeof document === 'undefined' || typeof setTimeout === 'undefined') return;
    clearTimeout(this._cgT); let n = 0;
    const go = () => { const S = this.state; if (!S.cs || S.ce || ((this.cfgOf().vw || {}).mode ?? 0) !== 0) return;
      const i = document.querySelector('[data-cs="1"] input[data-cein]'); if (!i) { if (n++ < 40) this._cgT = setTimeout(go, 25); return; }
      const ae = document.activeElement; if (ae && ae !== document.body && !(ae.closest && ae.closest('.tbx-row,input[data-ce]'))) return;   // 보조창 입력 중이면 포커스를 뺏지 않음
      if (ae !== i) i.focus({ preventScroll: true }); };
    this._cgT = setTimeout(go, 0);
  }
  /* 제자리 편집(P44, 대표 261220 '입력창 2중 금지'): 칸마다 입력 칸은 하나 — 고른 칸(보이지 않는 채 키만 받음)과 편집이 같은 칸 안 입력 하나를 씀(글자를 바로 쳐도 · 한글 조합도 이어짐). 덧댄 입력창은 보조창 칸(as)에만 남음(기간 칸 = isR 칸 안 상자 · 색 고르기 열 = 칸 안 입력 + 색 판 · 그림 칸 = 입력 없이 그림 고르기) */
  ceInCell(r, a) { const c = this.state.ce; if (!c || c.as || c.a !== a || !r || c.key !== this.rowKey(r)) return false; if (c.ro) return 'sel';   /* 잠긴 옵션 칸(색 · 순서만) = 같은 칸 안 꼴 */ { const ck = this.ceCalKind(c.k, a); if (ck) return c.ty ? 'text' : typeof customElements !== 'undefined' ? (ck === 'range' ? 'range' : 'date') : false; }   /* 날짜 칸: 글자로 연 것 = 칸 안 글 입력, Enter · 한 번 더 누름 = 칸 안 날짜 부품(bare, P46). 기간(두 날짜) 칸의 날짜 판은 다음 판 */ const SC = this.colSet(a); if (this.ceIsSel(a) || this.ceMselCol(a) || this.staffCol(a) || this.clsCol(a) || (SC && SC.type === 'sel')) return 'sel'; return c.sel || (c.opts || []).length ? 'sel' : 'text'; }   /* 시간 · 긴 글 · 고르기(pick · opt) · 색 고르기 열 등 나머지 열도 칸 안 — 덧창은 보조창 칸에만(261221) */
  ceCellE(o, r, a) { if (o && this.csInOk(r, a)) return Object.assign({}, o, { eOn: true, eVal: '', ePh: '', eCh: false, ePl: 0, ePr: 12, eBg: 'transparent', eInk: 'transparent', ePe: 'none', eGh: '1', eCar: 'transparent', eRing: '', eLab: a });   /* 고른 칸 = 보이지 않는 칸 안 입력이 키만 받음(칸 모양은 그대로 · 모든 칸 유형) */ const K = o ? this.ceInCell(r, a) : false; if (!K) return o; const S = this.state, c = S.ce, ring = 'box-shadow:inset 0 0 0 2px ' + (S.cvErr ? '⟦값:빨강-7|글자⟧' : c.ro ? ((this.INFRING ? this.INFRING() : {})['고정'] || '⟦값:회색-6|글자⟧') : '⟦값:강조⟧') + ';';   /* 편집 테두리 = 성격 색(입력 파랑 · 값 목록만 여는 잠긴 칸 회색 — INFRING 한 곳) */ this._ceInC = true;
    if (K === 'date' || K === 'range') { const off = {}; ['isAc', 'isB', 'isCy', 'isC', 'isG', 'isK', 'isL', 'isM', 'isN', 'isP', 'isTg', 'isV', 'isX'].forEach((k) => { off[k] = false; }); return Object.assign({}, o, off, K === 'range' ? { isR: true, eRing: ring } : { isD: true, eRing: ring }); }
    if (c._cv0 === undefined) c._cv0 = String(S.cv || ''); const raw = K === 'sel' && !c.ty && String(S.cv || '') === c._cv0;   /* 고르기 칸 = 글자를 치기 전에는 칩 · 아이콘 모양 그대로(입력은 투명하게 겹침, 대표 261221) */ const pl = Math.max(0, Math.round(c.pl || 0)), x0 = Math.max(0, pl - 4);   /* 편집 = 글 시작 자리부터 흰 바탕으로 덮음(앞 아이콘은 그대로 보임) · 고른 칸 = 투명 */
    return Object.assign({}, o, { eOn: true, eVal: String(S.cv == null ? '' : S.cv), ePh: this.cePhOf(c.k, a), eCh: K === 'sel', ePl: pl, ePr: K === 'sel' ? 28 : 12, eBg: raw ? 'transparent' : 'linear-gradient(90deg,transparent ' + x0 + 'px,⟦값:회색-1|글자⟧ ' + x0 + 'px)', eInk: raw ? 'transparent' : '⟦값:회색-9|글자⟧', ePe: 'auto', eGh: '', eCar: raw ? 'transparent' : 'auto', eRing: ring, eLab: a + ' 수정' }); }
  ceType(t, e) {
    const c = this.state.cs, r = c && (this._flat || []).find((x) => (c.key ? this.sk(x) === c.key : x.name === c.rk));
    const el = (e && e.target && e.target.closest && e.target.closest('[data-colid]')) || (typeof document !== 'undefined' ? document.querySelector('[data-cs="1"]') : null);
    if (!r || this.ceOpen({ target: el }, r, c.a, t) !== true) { if (e && e.target) e.target.value = ''; this.setState({ cv: '' }); return; }
    { const i = e && e.target; if (i && i.style && i.getAttribute && i.getAttribute('data-cein')) { i.style.color = '⟦값:회색-9|글자⟧'; i.style.background = '⟦값:회색-1|글자⟧'; i.style.caretColor = 'auto'; } }   /* 한글 조합 중에는 화면을 다시 그리지 않으므로(조합이 끊기지 않게) 첫 글자가 조합되는 동안에도 보이게 그 입력에 바로 칠함 — 조합이 끝나면 그리기가 같은 값으로 덮음 */
  }
  // ── 범위 선택 · 모서리 끌어 채우기(대표 261210 "표 모서리 잡고 당기기 · 엑셀 일괄 적용")
  // 범위 = 고른 칸(cs) + 끝 칸(cs.r2). 끌어 채우는 동안은 cs.fd(줄 · 열 번호 범위)가 미리 보기. 줄 · 열 번호는 지금 그려진 표(_flat · _csCols) 기준
  csRectOf(c, fl, C) {
    if (!c || typeof c !== 'object') return null;
    if (c.fd) return Object.assign({ single: false }, c.fd);
    const ix = (k, rk, a) => ({ ri: fl.findIndex((x) => (k ? this.sk(x) === k : x.name === rk)), ci: C.indexOf(a) });
    const A = ix(c.key, c.rk, c.a); if (A.ri < 0 || A.ci < 0) return null; let B = A;
    if (c.r2) { B = ix(c.r2.key, c.r2.rk, c.r2.a); if (B.ri < 0 || B.ci < 0) B = A; }
    const o = { r0: Math.min(A.ri, B.ri), r1: Math.max(A.ri, B.ri), c0: Math.min(A.ci, B.ci), c1: Math.max(A.ci, B.ci) }; o.single = o.r0 === o.r1 && o.c0 === o.c1; return o;
  }
  csRect() { return this.csRectOf(this.state.cs, this._flat || [], this._csCols || []); }
  csSetRange(a, b) {
    /* 범위는 여러 열도 됨(Q7 · C3) — 복사 · 붙여넣기 · 지우기 · 채우기. 한꺼번에 고치기(Enter · 글자)는 같은 열 범위일 때만 */
    const fl = this._flat || [], C = this._csCols || [], ra = fl[a.ri], rb = fl[b.ri]; if (!ra || !rb) return;
    const cs = { rk: ra.name, a: C[a.ci], key: this.sk(ra) }; if (a.ri !== b.ri || a.ci !== b.ci) cs.r2 = { rk: rb.name, a: C[b.ci], key: this.sk(rb) }; this.setState({ cs });
  }
  csCellAt(x, y) {
    if (typeof document === 'undefined' || !document.elementsFromPoint) return null;
    for (const el of document.elementsFromPoint(x, y)) { const cell = el.closest && el.closest('[data-colid]'), row = cell && cell.closest('.tbx-row[data-rn]'); if (!row) continue;
      const ci = (this._csIds || []).indexOf(Number(cell.getAttribute('data-colid'))), ri = (this._flat || []).findIndex((r) => (row.dataset.rsk ? this.sk(r) === row.dataset.rsk : r.name === row.dataset.rn)); if (ci >= 0 && ri >= 0) return { ri, ci }; }
    return null;
  }
  // 칸에 보이는 글(복사 · 채우기 원본). 화면 글을 그대로 쓰고, 붙여넣을 때 칸 규칙(ceCheck)이 꼴을 맞춤
  csGrid() {
    const rows = new Map(); if (typeof document !== 'undefined') document.querySelectorAll('.tbx-row[data-rn]').forEach((x) => rows.set(x.dataset.rsk || x.dataset.rn, x));
    return (ri, ci) => { const r = (this._flat || [])[ri], row = r && (rows.get(this.sk(r)) || rows.get(r.name)), cell = row && row.querySelector('[data-colid="' + (this._csIds || [])[ci] + '"]'); return cell ? String(cell.innerText || cell.textContent || '').trim() : ''; };
  }
  csPtr(e) {
    if (!e || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || typeof document === 'undefined') return;
    const S = this.state, c = S.cs; if (S.ce || ((this.cfgOf().vw || {}).mode ?? 0) !== 0 || S.prOpen || S.mm || S.fm || S.am) return;
    const x = e.clientX, y = e.clientY, hd = c && typeof c === 'object' ? document.querySelector('[data-cf="1"]') : null; let kind = null;
    if (hd) { const b = hd.getBoundingClientRect(); if (x >= b.right - 8 && x <= b.right + 8 && y >= b.bottom - 8 && y <= b.bottom + 8) kind = 'fill'; }
    const st = this.csCellAt(x, y);
    if (!kind && !st) { if (c && typeof c === 'object' && c.r2 && !(e.target && e.target.closest && e.target.closest('button,input,textarea,select,a,[role=menu],[role=dialog],[data-pop],[data-hmore]'))) this.setState({ cs: { rk: c.rk, a: c.a, key: c.key } }); return; }   /* 칸 범위 상태에서 빈 곳을 누르면 시작 칸 하나로 풀림(대표 261210) */
    const R0 = this.csRect(); if (kind === 'fill' && !R0) return;
    this._cd = { kind: kind || 'sel', st, R0, on: false, x, y, last: '' };
    if (kind === 'fill') { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); }
    const mv = (ev) => {
      const d = this._cd; if (!d) return; if (!d.on && Math.hypot(ev.clientX - d.x, ev.clientY - d.y) < 4) return;
      const h = this.csCellAt(ev.clientX, ev.clientY); if (!h) return;
      if (d.kind === 'sel') { if (!d.on && h.ri === d.st.ri && h.ci === d.st.ci) return; d.on = true; const k = h.ri + ':' + h.ci; if (k !== d.last) { d.last = k; this.csSetRange(d.st, h); }
        if (window.getSelection) window.getSelection().removeAllRanges(); return; }
      const A = d.R0; let r0 = A.r0, r1 = A.r1, c0 = A.c0, c1 = A.c1;
      if (h.ri < A.r0) r0 = h.ri; else r1 = h.ri;   // 손잡이는 위 · 아래로만(옆으로는 안 감, 대표 261210). 범위 안쪽으로 끌면 범위를 줄임
      d.on = true; d.dst = { r0, r1, c0, c1 }; const k = JSON.stringify(d.dst); if (k !== d.last) { d.last = k; this.setState({ cs: Object.assign({}, this.state.cs, { fd: d.dst }) }); }
    };
    const up = () => {
      window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      const d = this._cd; this._cd = null; if (!d || !d.on) return; this._noClick = true; if (typeof setTimeout !== 'undefined') setTimeout(() => { this._noClick = false; }, 0);
      if (d.kind === 'sel') { this.csFocus(); return; }
      const cs = Object.assign({}, this.state.cs); delete cs.fd; this.setState({ cs });
      if (d.dst) { if (d.dst.r1 < d.R0.r1) { this.csSetRange({ ri: d.dst.r0, ci: d.dst.c0 }, { ri: d.dst.r1, ci: d.dst.c1 }); this.csFocus(); } else this.csFillRun(d.R0, d.dst, d.dst); }   // 줄이기 = 선택만 줄임(값은 안 건드림)
    };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }
  // src 범위의 값을 dst 범위(src를 위·아래로 넓힌 것)까지 같은 값으로 되풀이해 채움(대표 261210 "같은 값으로"). sel = 끝난 뒤 고를 범위
  csFillRun(src, dst, sel) {
    const g = this.csGrid(), h = src.r1 - src.r0 + 1, w = src.c1 - src.c0 + 1; let b;
    if (dst.r1 > src.r1) b = { r0: src.r1 + 1, r1: dst.r1, c0: src.c0, c1: src.c1, v: 1 }; else if (dst.r0 < src.r0) b = { r0: dst.r0, r1: src.r0 - 1, c0: src.c0, c1: src.c1, v: 1 };
    else if (dst.c1 > src.c1) b = { r0: src.r0, r1: src.r1, c0: src.c1 + 1, c1: dst.c1, v: 0 }; else if (dst.c0 < src.c0) b = { r0: src.r0, r1: src.r1, c0: dst.c0, c1: src.c0 - 1, v: 0 }; else return;
    const num = (s) => (/^-?\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN), mod = (a, n) => ((a % n) + n) % n, M = [];
    for (let ri = b.r0; ri <= b.r1; ri++) { const L = [];
      for (let ci = b.c0; ci <= b.c1; ci++) {
        const n = b.v ? h : w, vals = []; for (let k = 0; k < n; k++) vals.push(b.v ? g(src.r0 + k, ci) : g(ri, src.c0 + k));
        const t = b.v ? ri - src.r0 : ci - src.c0; const out = vals[mod(t, n)];
        L.push(out); }
      M.push(L); }
    this.csPut(M, false, { ri: b.r0, ci: b.c0 }, '채웠습니다');
    if (sel) { this.csSetRange({ ri: sel.r0, ci: sel.c0 }, { ri: sel.r1, ci: sel.c1 }); this.csFocus(); }
  }
  // Shift+방향키: 고른 칸(기준)은 그대로 두고 끝 칸만 한 칸씩 옮겨 범위를 넓히거나 줄임(대표 261210)
  csExtend(dx, dy) {
    const c = this.state.cs, fl = this._flat || [], C = this._csCols || []; if (!c || typeof c !== 'object') return;
    const ix = (k, rk, a) => ({ ri: fl.findIndex((x) => (k ? this.sk(x) === k : x.name === rk)), ci: C.indexOf(a) });
    const A = ix(c.key, c.rk, c.a); if (A.ri < 0 || A.ci < 0) return; let B = c.r2 ? ix(c.r2.key, c.r2.rk, c.r2.a) : A; if (B.ri < 0 || B.ci < 0) B = A;
    B = { ri: Math.max(0, Math.min(fl.length - 1, B.ri + dy)), ci: Math.max(0, Math.min(C.length - 1, B.ci + dx)) };
    this.csSetRange(A, B);
    if (typeof requestAnimationFrame !== 'undefined' && typeof document !== 'undefined') requestAnimationFrame(() => { const rw = [...document.querySelectorAll('.tbx-row[data-rn]')].find((x) => x.dataset.rsk === this.sk(fl[B.ri] || {})), el = rw && rw.querySelector('[data-colid="' + (this._csIds || [])[B.ci] + '"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
  }
  // Ctrl+D = 위 칸 값을 아래로, Ctrl+R = 왼쪽 칸 값을 오른쪽으로(한 칸만 골랐으면 바로 위 · 왼쪽 칸에서, 범위면 그 첫 줄 · 첫 열에서)
  csFillKey(e) {
    const R = this.csRect(); if (!R) return false; if (e.preventDefault) e.preventDefault(); const dn = String(e.key).toLowerCase() === 'd'; let src, dst;
    if (dn) { if (R.r0 === R.r1) { if (R.r0 === 0) return true; src = { r0: R.r0 - 1, r1: R.r0 - 1, c0: R.c0, c1: R.c1 }; dst = { r0: R.r0 - 1, r1: R.r1, c0: R.c0, c1: R.c1 }; } else { src = { r0: R.r0, r1: R.r0, c0: R.c0, c1: R.c1 }; dst = R; } }
    else { if (R.c0 === R.c1) { if (R.c0 === 0) return true; src = { r0: R.r0, r1: R.r1, c0: R.c0 - 1, c1: R.c0 - 1 }; dst = { r0: R.r0, r1: R.r1, c0: R.c0 - 1, c1: R.c1 }; } else { src = { r0: R.r0, r1: R.r1, c0: R.c0, c1: R.c0 }; dst = R; } }
    this.csFillRun(src, { r0: dst.r0, r1: dst.r1, c0: dst.c0, c1: dst.c1 }, R); return true;
  }
  csCopy(e) { const R0 = this.csRect(); if (R0 && !R0.single && e && e.clipboardData) { const g = this.csGrid(), q = (v) => (/[\t\n\r"]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v), T = []; for (let ri = R0.r0; ri <= R0.r1; ri++) { const L = []; for (let ci = R0.c0; ci <= R0.c1; ci++) L.push(q(g(ri, ci))); T.push(L.join('\t')); } e.clipboardData.setData('text/plain', T.join('\n')); if (e.preventDefault) e.preventDefault(); this.flash((R0.r1 - R0.r0 + 1) * (R0.c1 - R0.c0 + 1) + '칸을 복사했습니다'); return; }
    const el = typeof document !== 'undefined' ? document.querySelector('[data-cs="1"]') : null; if (!el || !e || !e.clipboardData) return; e.clipboardData.setData('text/plain', String(el.innerText || el.textContent || '').trim()); if (e.preventDefault) e.preventDefault(); this.flash('칸을 복사했습니다'); }
  csPaste(t) {
    let M = this.tsvParse(t); if (!M.length) return; const R = this.csRect(); if (!R) { this.csPut(M); return; }
    if (M.length === 1 && M[0].length === 1 && !R.single) { const v = M[0][0]; M = Array.from({ length: R.r1 - R.r0 + 1 }, () => Array(R.c1 - R.c0 + 1).fill(v)); }
    this.csPut(M, false, { ri: R.r0, ci: R.c0 }, M.length * M[0].length > 1 ? '붙여넣었습니다' : undefined);
    if (M.length > 1 || M[0].length > 1) { const fl = this._flat || [], C = this._csCols || [], w = Math.max(...M.map((x) => x.length)); this.csSetRange({ ri: R.r0, ci: R.c0 }, { ri: Math.min(R.r0 + M.length - 1, fl.length - 1), ci: Math.min(R.c0 + w - 1, C.length - 1) }); this.csFocus(); }
  }
  // 고른 칸부터 오른쪽 · 아래로 채움(표 밖으로 넘치는 것 · 새 줄은 만들지 않음). 고칠 수 없는 칸 · 꼴이 틀린 값은 건너뛰고 알림. 한 번에 되돌리기
  csPut(M, clear, at, verb) {
    const S = this.state, c = S.cs, fl = this._flat || [], C = this._csCols || []; if (!c) return;
    const ri0 = at ? at.ri : fl.findIndex((x) => (c.key ? this.sk(x) === c.key : x.name === c.rk)), ci0 = at ? at.ci : C.indexOf(c.a); if (ri0 < 0 || ci0 < 0) return;
    if (S.ed && this.edDirty()) { this.notice('보조창에서 수정하던 것을 먼저 저장하거나 취소하세요'); return; }
    const undo = !this.dataCan || this.dataCan('undo'), before = JSON.parse(JSON.stringify(S.lx || {})), u0 = (this._undo || []).length;
    let ok = 0, skip = 0, bad = 0, over = 0, lock = 0, nm0 = null, rule = '', setN = 0; const noAll = this.editNo(); const rows = [];
    M.forEach((line, i) => { const r = fl[ri0 + i]; if (!r) { over += line.length; return; } rows.push([r, line]); });
    this.setState({ ce: null, cv: '', cvErr: '' });
    // ① 칸마다 꼴(ceCheck) · 칸 규칙(ceRule) → ② 줄마다 그 줄의 바뀐 값을 다 모아 rowCheck 한 번(중간 상태로 검사하지 않음) → ③ 바뀐 줄 전체를 rowsCheck 한 번(새 줄끼리 비교) → ④ 저장. 대표 작업 261213
    const plan = [];
    rows.forEach(([r, line]) => {
      if (r.draft || (S.nwId && r.nid === S.nwId)) { skip += line.length; return; }
      const key = this.rowKey(r), r2 = this.rows().find((x) => this.rowKey(x) === key); if (!r2) { skip += line.length; return; }
      const ed = this.HK().edBuild(r2); if (!ed) { skip += line.length; return; }
      const P = { r, r2, ed, sets: [], eds: [], n: 0 }, next = {};
      line.forEach((val, j) => { const a = C[ci0 + j]; if (a == null) { over++; return; } { const X = this.edXOf(r2, a, null); if (typeof X === 'string' || (noAll && X !== true)) { lock++; return; } }   /* 잠긴 칸(자동 · 연결 · 고정 · 읽기 전용)은 붙여넣기 · 지우기 · 채우기로도 안 바뀜(C3) */ const SC = this.colSet(a);
        if (SC) { const z = this.ceCheck(SC.key || '', a, val, SC.opts ? (typeof SC.opts === 'function' ? SC.opts(r2) : SC.opts).map(String) : []); if (z.err) { bad++; return; } const ru = this.cellRule(r2, SC.key || '', a, z.v, null, true); if (ru) { bad++; rule = rule || ru; return; }
          P.n++; if (this.colSetGet(SC, r2) !== z.v) { P.sets.push([SC, z.v]); if (SC.key) next[SC.key] = z.v; } return; }   /* set 열 = set으로 저장(③ 모든 입구) */
        const k = this.cellKey(r2, a); if (!k || !(k in ed)) { skip++; return; }
        const z = this.ceCheck(k, a, val, this.ceOptsOf(a, r2)); if (z.err) { bad++; return; } { const ru = this.cellRule(r2, k, a, z.v, null, true); if (ru) { bad++; rule = rule || ru; return; } }
        P.n++; if (String(ed[k] == null ? '' : ed[k]) !== z.v) { P.eds.push([k, z.v]); next[k] = z.v; } });
      if (!P.sets.length && !P.eds.length) { ok += P.n; return; }
      P.next = Object.assign({}, ed, next); { const ru = this.rowRule(r2, P.next); if (ru) { bad += P.n; rule = rule || ru; return; } }
      plan.push(P); });
    { const ru = this.rowsRule(plan.map((P) => ({ r: P.r2, next: P.next }))); if (ru) { bad += plan.reduce((t, P) => t + P.n, 0); rule = rule || ru; plan.length = 0; } }
    plan.forEach((P, i) => { const { r, r2, ed } = P;
      if (i) { const ru = this.rowRule(r2, P.next); if (ru) { bad += P.n; rule = rule || ru; return; } }   /* 공용 기본 묶음 검사: 앞 줄을 저장한 뒤 다음 줄 규칙을 다시 봄 — 붙여넣은 줄끼리 겹침(rowsCheck 훅이 없어도, 대표 작업 261213 A) */
      ok += P.n;
      P.sets.forEach(([SC, v]) => { SC.set(r2, v); setN++; });
      if (P.eds.length) { P.eds.forEach(([k, v]) => { ed[k] = v; if (k === 'name' && r.name === c.rk) nm0 = v; }); this.setState({ ed, nwu: null }); this.HK().edCommit(); } });
    if (nm0) this.setState({ cs: { rk: nm0, a: c.a } });
    const tail = [lock + skip ? '잠긴 칸 ' + (lock + skip) + '칸은 건너뜀' : '', bad ? bad + '칸은 꼴 · 규칙에 맞지 않아 건너뜀' + (rule ? '(' + rule + ')' : '') : '', over ? over + '칸은 표 밖이라 버림' : ''].filter(Boolean).join(' · ');
    const msg = clear ? (ok ? '칸을 비웠습니다' : '이 칸은 비울 수 없습니다') : rule ? '저장하지 않은 칸이 있습니다 — ' + rule + ' · ' + [ok ? ok + '칸 ' + (verb || '붙여넣었습니다') : '', tail.replace(/\(.*?\)$/, '')].filter(Boolean).join(' · ') : (ok ? ok + '칸에 ' + (verb || '붙여넣었습니다') : '붙여넣은 칸이 없습니다') + (tail ? ' · ' + tail : '');   /* 막힌 줄이 있으면 막힌 글이 앞(성공 글이 덮지 않게) */
    if (setN) this.setState({});
    /* 한 번의 범위 작업 = 되돌리기 한 번: 줄마다(edCommit) · 칸마다(set) 쌓인 되돌리기 줄을 하나로 묶음 — 맨 처음 상태(첫 줄의 lx · 화면 몫 저장 꾸러미 '__…'는 열쇠마다 가장 이른 것) */
    let un = before, got = false; { const U = this._undo || []; if (U.length > u0) { const ex = U.splice(u0).filter((x) => x && x.lx !== undefined); if (ex.length) { got = true; un = Object.assign({}, ex[0].lx); ex.slice(1).forEach((x) => Object.keys(x.lx || {}).forEach((k) => { if (k.indexOf('__') === 0 && !(k in un)) un[k] = x.lx[k]; })); } } }
    if (!undo) { if (!ok || tail) this.notice(msg); } else this.notice(msg, ok && (got || !setN) ? un : null, undefined, got);   /* set 열만 있고 set이 되돌리기를 안 실었으면 되돌리기 없음(표 기록 되돌리기로는 못 되돌림) · 묶은 꾸러미는 훅을 다시 안 거침(bare) */
    this.csFocus();
  }
  dtNorm(v, kind) { const x = String(v == null ? '' : v).trim().replace(/\s*\([일월화수목금토]\)/, ''), p2 = (n) => String(n).padStart(2, '0'); let m = x.match(/^(\d{4})(\d{2})(\d{2})(?:\s*(\d{2}):?(\d{2}))?$/) || x.match(/^(\d{4})\s*[.\-/]\s*(\d{1,2})\s*[.\-/]\s*(\d{1,2})\.?(?:\s+(\d{1,2}):(\d{2}))?$/); if (!m) return x; return m[1] + '.' + p2(m[2]) + '.' + p2(m[3]) + (kind === 'dt' && m[4] != null ? ' ' + p2(m[4]) + ':' + m[5] : ''); }   /* 날짜 글 → 저장 꼴 YYYY.MM.DD( HH:mm) — 못 읽으면 그대로(dtErr가 막음) */
  // 칸 값 확인(입력창 · 붙여넣기 같은 규칙): 이름 비움 금지, 생년월일 · 연락처 꼴, 날짜는 점으로, 고르기만 되는 칸은 목록 안 값만
  ceCheck(k, a, v, opts) {
    { const R = this.rngCol(a); if (R) return this.rngCheck(R._rg, v); }
    v = String(v == null ? '' : v).trim(); let err = '';
    { const X = this.auxCheck(k, a, v, opts); if (X) { if (X.err) return X; v = X.v; } else if (v !== '' && this.isNum && this.isNum(a)) { const nc = this.COLS().find((x) => x.name === a) || {}, nu = typeof nc.numUnit === 'string' ? nc.numUnit : '', nt = (nu && v.endsWith(nu) ? v.slice(0, -nu.length) : v).replace(/,/g, '').trim(); if (nt !== '' && !/^-?\d+(\.\d+)?$/.test(nt)) return { v, err: '숫자로 적어 주세요' }; } }   /* 칸 보조 키(norm · alias · posOnly · rule) = col-aux-lib · 숫자 열(type num)은 선언 없어도 숫자 아니면 막음(3-05, 261214) */
    { const dk = this.ceCalKind(k, a); if ((dk === 'day' || dk === 'dt') && v) { v = this.dtNorm(v, dk); const e2 = this.dtErr(v); if (e2) return { v, err: dk === 'day' && /꼴/.test(e2) ? '예: 2026.12.08 꼴로 적어 주세요' : e2 }; return { v, err: this.dtErr(v) || '' }; } }   /* 날짜 칸(달력으로 고르는 칸)을 글자로 바로 쳐도 · 붙여넣어도 달력과 같은 꼴로 — 20261216 · 2026-12-16 · 2026.12.16(수) → 2026.12.16, 날짜+시간 칸은 202612161430 → 2026.12.16 14:30 */
    if (k === 'name' && !v) err = '이름은 비울 수 없습니다';
    else if (k === 'bd') { v = this.fmtBd(v); err = (this.bdInfo(v) || {}).err || ''; }
    else if (k === 'sp') { v = this.fmtPh(v); err = this.phErr(v); }
    else if (k === 'iq' || k === 'want') { v = v.replace(/[-/]/g, '.'); err = this.dtErr(v) || ''; }   /* 날짜 꼴이 아니면 막음 — 붙여넣기로 글자가 들어가던 것(C3) */
    else if (k === 'pr') { if (!(opts || []).length) err = (this.COLS().find((x) => x.key === 'pr') || {}).noOpts || ''; else if (!opts.includes(v)) err = '고를 수 있는 값: ' + opts.join(' · '); else if (!this.HK().GK().includes(v)) v = '기타'; }
    else if (k.charAt(0) === 'c' && typeof this.axKind === 'function') { const kd = this.axKind(a), X = typeof this.AX === 'function' ? (this.AX() || {}) : {};
      if (kd === 'day') v = v.replace(/[-/]/g, '.');
      if (v && X.newOk && X.newOk[a] === false && (opts || []).length && !opts.includes(v)) err = '고를 수 있는 값: ' + opts.slice(0, 6).join(' · '); }
    return { v, err };
  }
  csPosNow() { const c = this.state.cs, fl = this._flat || [], C = this._csCols || []; if (!c || typeof c !== 'object') return null; const ri = fl.findIndex((x) => (c.key ? this.sk(x) === c.key : x.name === c.rk)), ci = C.indexOf(c.a); return ri < 0 || ci < 0 ? null : { ri, ci, K: fl.map((x) => this.sk(x)), N: fl.map((x) => x.name) }; }
  csMoveAt(p, dx, dy, wrap) { if (!p || typeof setTimeout === 'undefined') return; setTimeout(() => { const fl = this._flat || [], C = this._csCols || []; if (!fl.length || !C.length || this.state.ce) return; let ci = p.ci + dx, ri = p.ri + dy; if (wrap) { if (ci >= C.length) { ci = 0; ri++; } else if (ci < 0) { ci = C.length - 1; ri--; } } ci = Math.max(0, Math.min(C.length - 1, ci)); ri = Math.max(0, Math.min(p.K.length - 1, ri)); const own = ri === p.ri, r = fl.find((x) => this.sk(x) === p.K[ri]) || fl.find((x) => x.name === p.N[ri]) || (own ? fl.find((x) => p.N.indexOf(x.name) < 0) : null) || fl[Math.min(fl.length - 1, ri)]; this.setState({ cs: { rk: r.name, a: C[ci], key: this.sk(r) } }); this.csShow(); this.csFocus(); }, 60); }   /* 저장 전 표에서 정한 칸으로 옮김(Enter = 저장 전에 바로 아래 있던 줄 · Tab = 같은 줄 옆 칸): 저장으로 줄 이름이 바뀌거나 줄 순서가 바뀌어도 같은 줄을 찾음(줄 열쇠 → 이름 → 새 이름) */
  // 칸 옮기기(예전 관리 앱 기준 "표 편집 칸 이동"과 같게): ←→↑↓ 한 칸, Tab = 오른쪽(줄 끝이면 다음 줄 첫 칸) · Shift+Tab = 왼쪽, Enter · F2 = 입력창, Esc = 선택 풀기
  csMove(dx, dy, wrap) {
    const c = this.state.cs, fl = this._flat || [], C = this._csCols || []; if (!c || !fl.length || !C.length) return false;
    let ri = fl.findIndex((x) => (c.key ? this.sk(x) === c.key : x.name === c.rk)), ci = C.indexOf(c.a); if (ri < 0 || ci < 0) return false;
    ci += dx; ri += dy;
    if (wrap) { if (ci >= C.length) { ci = 0; ri++; } else if (ci < 0) { ci = C.length - 1; ri--; } }
    ci = Math.max(0, Math.min(C.length - 1, ci)); ri = Math.max(0, Math.min(fl.length - 1, ri));
    const r = fl[ri], st = { cs: { rk: r.name, a: C[ci], key: this.sk(r) } };
    this.setState(st); this.csShow(); this.csFocus(); return true;
  }
  // 마지막 줄에서 Shift+Enter = 새 줄(대표 261211 "노션처럼"): 이 탭에서 줄 추가가 되는 곳(표 끝 [추가]과 같은 판단 emptyOf.add)에서만.
  //   추가 불가(읽기 전용 · 고정 기록 · 서버 모드)면 아무 일 없음. 새 줄 = [추가]과 같은 길(addNew): 등록 창이면 그 이름 칸에 포커스. 표 안에서 새 줄 칸을 바로 여는 길은 없음(C2 — 등록은 보조창)
  // 줄 열기(대표 261221 Q2 · Q17): Space = 고른 칸의 줄을 보조창으로(칸을 한 번 누르면 보조창 · 두 번 = 입력창). '열기' 단추는 걷어 냄(대표 261221 '어짜피 원클릭에 보조창 열림'). 칸 고름 · 탭은 그대로
  csRowOpen(r0) { const c = this.state.cs, r = r0 || (c && typeof c === 'object' ? (this._flat || []).find((x) => (c.key ? this.sk(x) === c.key : x.name === c.rk)) : null); if (!r || r.draft || this.asideBlock()) return false; const i = this.rows().findIndex((x) => this.sk(x) === this.sk(r)); if (i < 0) return false; this.setState({ row: i, none: false, aside: true, mm: null }); return true; }
  csAddRow() {
    const S = this.state, c = S.cs, fl = this._flat || [], C = this._csCols || []; if (!c || !fl.length || !C.length) return false;
    const ri = fl.findIndex((x) => (c.key ? this.sk(x) === c.key : x.name === c.rk)); if (ri !== fl.length - 1) return false;
    if (((this.cfgOf().vw || {}).mode ?? 0) !== 0 || !this.emptyOf(S.stab || 0).add || this.addBusy()) return true;
    const AT = this.AT(), by = {}; (this.cfgOf().gr || []).forEach((i) => { if (AT[i]) by[AT[i]] = this.attrText(fl[ri], AT[i]); });   /* 묶은 표에서는 고른 줄의 묶음 값도 채움(Q6) */ this.setState({ cs: null, ce: null }); this.addNew(null, Object.keys(by).length ? by : undefined);   /* 숨은 표 칸 입력창이 포커스를 붙잡지 않게 먼저 풀기 */
    if (typeof setTimeout === 'undefined') return true;
    if (this.state.nwId) { let k = 0; const fo = () => { const el = document.querySelector('[data-nwname]'); if (el && el.focus) el.focus(); if ((!el || document.activeElement !== el) && k++ < 20) setTimeout(fo, 40); }; setTimeout(fo, 60); return true; }   /* 보조창 새 줄 입력(학생 등) = 그 이름 칸에(보조창이 그려질 때까지 다시 해 봄) */
    return true;
  }
  // mid = 보조창에서 온 이동: 칸을 가장 잘 보이는 곳(가운데)으로(대표 261208), 아니면 가장 가까운 끝으로
  cellFit(el, minW) {   /* 선택·편집하는 칸이 표 오른쪽 끝 흐림·보조창에 가려지면 표를 옆으로 밀어 칸(과 값 목록 폭 minW)이 다 보이게(대표 261213 '가려지는 부분은 밀어주기') */
    if (!el || !el.closest || typeof el.getBoundingClientRect !== 'function') return; const sc = el.closest('[data-tbxbox]'); if (!sc) return; const b = el.getBoundingClientRect(), q = sc.getBoundingClientRect(), need = Math.max(b.width, minW || 0), over = b.left + need - (q.right - 16);
    if (over > 0) { const room = Math.max(0, b.left - (q.left + 140)); const d = Math.min(over, room); if (d > 0) { this._fitAt = Date.now(); sc.scrollLeft += d; if (sc.dispatchEvent && typeof Event !== 'undefined') sc.dispatchEvent(new Event('scroll')); } } }
  csShow(n, mid) { if (typeof requestAnimationFrame === 'undefined' || typeof document === 'undefined') return; requestAnimationFrame(() => { this._fitAt = Date.now(); const el = document.querySelector('[data-cs="1"]'); const P = mid ? 'center' : 'nearest'; if (el && el.scrollIntoView) el.scrollIntoView({ block: P, inline: P }); else {
      // 가로로 안 그려진 열(화면 밖)이면 그 열 자리로 가로 스크롤한 뒤 한 번 더(대표 261208 "셀이 안 보이는 위치면 화면 이동")
      const c0 = this.state.cs, X = (this._csX || {})[c0 && c0.a], row = document.querySelector('.tbx-row[data-rn]'); let sc = row && row.parentElement; while (sc && !(sc.scrollWidth > sc.clientWidth + 4)) sc = sc.parentElement;
      if (X && sc && !n) { const sl = sc.scrollLeft, cw = sc.clientWidth; if (X[0] + X[1] > sl + cw || X[0] < sl) { sc.scrollLeft = Math.max(0, mid ? X[0] + X[1] / 2 - cw / 2 : X[0] + X[1] - cw + 48); setTimeout(() => this.csShow(1, mid), 60); return; } } const c = this.state.cs; if (c) this.rowShow(c.key ? '.tbx-row[data-rsk="' + c.key + '"]' : '[data-rn="' + c.rk + '"]', (r) => (c.key ? this.sk(r) === c.key : r.name === c.rk), mid); } }); }
  csKey(e) {
    const S = this.state, c = S.cs; if (!c || S.ce || !e) return false; const K = e.key;
    if (S.prOpen || S.mm || S.fm || S.am) return false;
    { const vm = (this.cfgOf().vw || {}).mode ?? 0; if (vm !== 0 && vm !== 7) return false; }   /* 칸 커서 키는 표(0)·교차표(7)만 — 카드·목록 등으로 바꾼 뒤에도 남은 cs가 ↑↓를 먹지 않게(줄 이동은 공용 _kd) */
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && /^[dDrR]$/.test(K)) return this.csFillKey(e);
    if (e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && ((this.cfgOf().vw || {}).mode ?? 0) === 0) { const sv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[K]; if (sv) { if (e.preventDefault) e.preventDefault(); this.csExtend(sv[0], sv[1]); return true; } }
    const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[K];
    if (mv && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) { if (e.preventDefault) e.preventDefault(); this.csMove(mv[0], mv[1]); return true; }
    if (K === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) { if (e.preventDefault) e.preventDefault(); this.csMove(e.shiftKey ? -1 : 1, 0, true); return true; }
    if (K === 'Enter' && e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) { if (e.preventDefault) e.preventDefault(); this.csAddRow(); return true; }   /* 마지막 줄 = 새 줄, 다른 줄은 아무 일 없음 */
    if ((K === 'Enter' || K === 'F2') && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) { const r = (this._flat || []).find((x) => (c.key ? this.sk(x) === c.key : x.name === c.rk)); if (!r) return false; if (e.preventDefault) e.preventDefault();
      const el = typeof document !== 'undefined' ? document.querySelector('[data-cs="1"]') : null; this.ceOpen({ target: el }, r, c.a); return true; }
    if (K === ' ' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey && ((this.cfgOf().vw || {}).mode ?? 0) === 0) { if (e.preventDefault) e.preventDefault(); this.csRowOpen(); return true; }   /* Space = 그 줄 보조창(Q2) */
    if (K === 'Escape' && S.csWhy) { this.setState({ csWhy: null }); return true; }   /* 이유 한 줄부터 닫음 */
    if (K === 'Escape') { if (S.pop || S.scMenu) return false; if (c.r2) { this.setState({ cs: { rk: c.rk, a: c.a, key: c.key } }); return true; } this._escRow = { k: c.key || '', nm: c.rk || '' };   /* Esc로 칸 고름을 푼 바로 다음 Delete = 그 줄 삭제(메뉴얼 · 표-체크-없음 '지우기는 한 줄씩 … Delete') — core delKeyDown 이 읽음 */ this.setState({ cs: null, ce: null }); return false; }   /* 규칙 5-9: 열린 메뉴 · 필터가 먼저, 범위 선택 해제는 한 겹, 칸 하나 고른 것은 겹이 아님 — 지우고 다음 겹(보조창 닫기)으로 이어 감(261213 교차 검수 '빈 동작') */
    if (K && K.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && !(e.isComposing || e.keyCode === 229)) { const r = (this._flat || []).find((x) => (c.key ? this.sk(x) === c.key : x.name === c.rk)); if (!r) return false; if (e.preventDefault) e.preventDefault();
      const el = typeof document !== 'undefined' ? document.querySelector('[data-cs="1"]') : null; if (this.ceOpen({ target: el }, r, c.a, K) && typeof setTimeout !== 'undefined') setTimeout(() => { const i = document.querySelector('input[data-ce]'); if (i) { i.focus(); const n = i.value.length; if (i.setSelectionRange) i.setSelectionRange(n, n); } }, 0); return true; }
    return false;
  }
  ceCalUp(i) { let n = 0; const t = () => { const c = this.state.ce; if (!c) return; if (this._ceCalFoc) this._ceCalFoc({ currentTarget: i }); else if (n++ < 20) setTimeout(t, 30); }; t(); }
  ceCancel() { this.setState({ ce: null, cv: '', cvErr: '', ceCal: null }); this.csFocus(); }   // 편집을 닫으면 그 칸은 다시 고른 칸 — 같은 칸 안 입력이 포커스를 그대로 갖고 다음 글자를 받음
  ceCommit() {
    const S = this.state, c = S.ce; if (!c) return true;
    if (c.ro) { this.setState({ ce: null, cv: '', cvErr: '', ceCal: null }); return true; }   /* 값 목록 열어 보기 = 저장할 것 없음, 닫기만 */
    const r = this.rows().find((x) => this.rowKey(x) === c.key); if (!r) { this.ceCancel(); return true; }
    const SC = this.colSet(c.a), ed = this.HK().edBuild(r) || {}, cmS = this.ceMselCol(c.a), old = SC ? this.colSetGet(SC, r) : cmS ? this.ceMselTxt(cmS, ed[c.k]) : String(ed[c.k] == null ? '' : ed[c.k]), z = this.ceCheck(c.k, c.a, S.cv, c.opts), v = z.v; let err = z.err; if (!err) err = this.cellRule(r, c.k, c.a, v, ed);   /* 화면별 칸 규칙(시즌 기간 안 날짜 등) — 한 줄 경고 */
    
    { const dk = this.ceCalKind(c.k, c.a); if ((dk === 'day' || dk === 'dt') && !err && v === this.dtNorm(old, dk)) { this.setState({ ce: null, cv: '', cvErr: '', ceCal: null }); this.csFocus(); return true; } }   /* 날짜 칸 = 꼴만 다른 같은 날(2024-07-04 ↔ 2024.07.04)은 안 바꾼 것 — 열었다 닫기만 해도 저장 · 되돌리기 줄이 생기던 것 */
    if (String(S.cv == null ? '' : S.cv).trim() === old.trim()) { this.setState({ ce: null, cv: '', cvErr: '', ceCal: null }); this.csFocus(); return true; }   /* 안 변경했으면 검사 없이 닫음 */
    if (err) { this.setState({ cvErr: err }); return false; }
    this.setState({ ce: null, cv: '', cvErr: '', ceCal: null });
    // 일괄 편집(대표 261210 "같은 속성이니까"): 같은 열을 범위로 잡고 값을 넣으면 범위 안 그 열 칸 전부에 적용(이름 칸 제외)
    { const Rg = this.csRect(), Cc = this._csCols || [], cj = Cc.indexOf(c.a); if (Rg && !Rg.single && Rg.c0 === Rg.c1 && c.k !== 'name' && cj === Rg.c0) { this.csPut(Array.from({ length: Rg.r1 - Rg.r0 + 1 }, () => [v]), false, { ri: Rg.r0, ci: cj }, '적용했습니다'); this.csFocus(); return true; } }
    if (v === old) { this.csFocus(); return true; }
    this.rowHoldSet(r);
    if (SC) { SC.set(r, v); this.csFocus(); this.setState({}); return true; }   /* 칸이 직접 저장(명세 열 set(r, 값) — sel 등, 대표 261213 설정 요청): 편집 기록(ed) 대신 set이 저장 · 되돌리기 알림은 set 쪽 몫 */
    ed[c.k] = v; if (c.k === 'school' && ed.grade && this.gradesOf && !this.gradesOf(v).includes(ed.grade)) ed.grade = '';   /* ⑦ 학교를 바꾸면 다른 학교급 학년은 비움(대표 261211) */
    this.setState({ ed, nwu: null }); this.HK().edCommit();
    if (c.k === 'name') this.setState({ cs: { rk: v, a: c.a } });
    this.csFocus(); return true;
  }
  stayHas(r) { const Y = this._stay; return !!(Y && r && Y.j === (this.state.stab || 0) && Y.k[this.rowKey(r)]); }
  stayMove(r, st, what) { if (this.pcInfo && this.pcInfo()) return null;   /* 끼운 정보 탭은 줄 하나만 보므로 남김 · 이동 안내 없음 */   /* 값을 바꿔 줄이 지금 탭을 떠나게 될 때(대표 261218): 줄은 이 탭을 떠날 때까지 그대로 · 알림 '… 탭으로 이동했습니다' + 그 탭 열기 단추. 돌려줌 = 알림 open 값(이동 없으면 null) */
    const j0 = this.state.stab || 0, t = this.tabOf(j0); if (!t || t.status == null || t.status === st) return null; const TL = this.TL(), j = TL.findIndex(([, k]) => { const x = this.tabOf(k); return x && x.status === st; }); this._stay = { j: j0, k: Object.assign({}, this._stay && this._stay.j === j0 ? this._stay.k : {}, { [this.rowKey(r)]: 1 }) }; { const kk = this.rowKey(r), Y0 = this._stay; if (typeof setTimeout !== 'undefined') setTimeout(() => { if (this._stay === Y0 || (this._stay && this._stay.k[kk])) { if (this._stay) delete this._stay.k[kk]; this.setState({}); } }, 6000); }   /* 알림이 떠 있는 동안(6초)만 남았다가 사라짐(대표 261218) */ return j < 0 ? null : { t: (what || TL[j][0]) + ' 보기', go: () => { this._stay = null; this.tabGo(j); } }; }
  tabClick(j) { if (j === (this.state.stab || 0)) { if (this.state.uvP === 'menu') this.setState({ uvP: null }); else this.uvOpenP('menu'); return; } this.tabGo(j); }   /* 지금 보기 탭을 다시 누르면 보기 메뉴(추가 · 이름 · 복제 · 공유 · 삭제) — 다른 탭을 누르면 이동 */
  /* 보이지 않게 할 탭(대표 261216 "겹치거나 불필요한 탭 삭제 · 전체는 거의 다") — 메뉴 번호(큰 메뉴-작은 메뉴: uvMenuK) → 탭 이름들. 탭 줄을 만드는 TL() 한 곳에서만 거름 → 명세 · 줄 · 현황 코드는 그대로이고 이 표만 지우면 되돌아옴 */
  tabPrune() { return {"0-2": ["전체"], "0-7": ["전체"], "2-3": ["전체"], "2-5": ["전체"], "3-0": ["전체"], "3-1": ["전체", "문의현황"], "3-4": ["전체 학생"], "4-1": ["전체"], "4-3": ["전체"], "5-2": ["전체"], "5-3": ["현황"], "5-4": ["현황"], "5-5": ["전체", "현황"], "6-1": ["현황"], "6-3": ["전체"], "6-4": ["전체"], "7-1": ["현황"], "7-2": ["현황"], "7-3": ["전체", "현황"], "7-4": ["현황"], "7-5": ["현황"], "7-6": ["현황"], "8-0": ["계획현황"], "8-1": ["통신문현황"], "8-3": ["수료현황"], "8-4": ["발송현황"], "9-2": ["전체"], "9-3": ["전체"], "10-1": ["현황"], "12-2": ["전체"], "12-3": ["전체"], "12-4": ["전체"], "12-5": ["전체"], "12-6": ["전체"], "12-7": ["전체"], "12-8": ["전체"]}; }
  tabGo(j) { this._stay = null; if (j !== (this.state.stab || 0)) this.cbFlash(); clearTimeout(this._mvT); this.HK().endNew(); this.setState({ uvPlus: true, mv: null, stab: j, row: 0, none: true, aside: false, pop: null, hm: null, mm: null, fm: null }); }
  // ── 사용자 보기(대표 261211): 개인 보기가 기본 · 관에 공유 · 명세 탭은 잠금. 저장 hada-v3-views = { v:2, L:[{id, src(메뉴 rs-ss), br(관 이름), owner, shared, name, base(바탕 명세 탭 번호), at}], hide:{사용자:[공유 보기 id]} } · 보기 설정은 cfgT['메뉴-u:id'] ──
  uvAll() { let raw = ''; try { raw = localStorage.getItem('hada-v3-views') || ''; } catch (e) { raw = ''; } if (raw === this._uvRaw && this._uvO) return this._uvO; let o = null; try { o = raw ? JSON.parse(raw) : null; } catch (e) { o = null; } if (o && this.oldFix) o = this.oldFix(o);   /* 저장한 보기의 필터 값도 옛 값 → 새 값 */ if (!o || o.v !== 2 || !Array.isArray(o.L)) o = { v: 2, L: [], hide: {} }; if (!o.hide) o.hide = {}; this._uvRaw = raw; this._uvO = o; return o; }
  uvPut(o) { try { localStorage.setItem('hada-v3-views', JSON.stringify(o)); } catch (e) { /* 저장 못 해도 화면은 계속 */ } this._uvRaw = null; this._tmS = null; this.setState({ uvT: Date.now() }); }
  uvMenuK() { const S = this.state; return (S.rs ?? 2) + '-' + (S.ss ?? 0); }
  uvBr() { const c = this.state ? this.state.cur : -1; return c == null || c < 0 ? '' : String(this.brName(c) || ''); }
  uvMine() { if (!this.state) return []; return (this.tickMemo ? this.tickMemo('uvMine', () => this.uvMine0()) : this.uvMine0()).slice(); }
  uvMine0() { const A = this.uvAll(), me = this.meName(), m = this.uvMenuK(), br = this.uvBr(), hide = A.hide[me] || []; return A.L.filter((x) => x.src === m && x.br === br && (x.owner === me || (x.shared && !hide.includes(x.id)))); }
  uvShared(id) { const u = this.uvAll().L.find((x) => x.id === id); return !!(u && u.shared); }
  uvCur() { const e = this.TL()[(this.state && this.state.stab) || 0]; return e && e[2] ? this.uvAll().L.find((x) => x.id === e[2]) || null : null; }
  uvNameOk(n) { const used = this.TL().map((x) => x[0]); let m = n, i = 2; while (used.includes(m)) m = n + ' ' + (i++); return m; }
  uvMake(name, cfg, base) { name = (name || '').trim(); if (!name) return; const A = JSON.parse(JSON.stringify(this.uvAll())), S = this.state, id = 'v' + Date.now().toString(36), c = JSON.parse(JSON.stringify(cfg)); delete c.sv; A.L.push({ id, src: this.uvMenuK(), br: this.uvBr(), owner: this.meName(), shared: false, name: this.uvNameOk(name), base, at: Date.now() }); const T = Object.assign({}, S.cfgT || {}); T[this.uvMenuK() + '-u:' + id] = c; this.uvPut(A); this.setState({ cfgT: T, uvP: null, uvN: '' }); const j = this.TL().findIndex((x) => x[2] === id); if (j >= 0) this.tabGo(j); this.flash('보기로 저장'); }
  uvSaveNow(name) { const cur = this.state.stab || 0, k = this.tabK(cur); if (k == null) return; this.uvMake(name, this.cfgOf(), k); }
  uvBaseGo(k) { const j = this.TL().findIndex((x) => !x[2] && x[1] === k); this.tabGo(j >= 0 ? j : 0); }
  uvEdit(fn) { const A = JSON.parse(JSON.stringify(this.uvAll())); fn(A); this.uvPut(A); }
  uvRename(name) { const u = this.uvCur(); name = (name || '').trim(); if (!u || !name || u.owner !== this.meName()) return; if (name !== u.name) name = this.uvNameOk(name); this.uvEdit((A) => { A.L.find((x) => x.id === u.id).name = name; }); this.setState({ uvP: null, uvN: '' }); }
  uvDel() { const u = this.uvCur(); if (!u || u.owner !== this.meName()) return; const key = this.uvMenuK() + '-u:' + u.id, T = Object.assign({}, this.state.cfgT || {}); delete T[key]; this.uvBaseGo(u.base); this.uvEdit((A) => { A.L = A.L.filter((x) => x.id !== u.id); Object.keys(A.hide).forEach((k) => { A.hide[k] = A.hide[k].filter((i) => i !== u.id); }); }); this.setState({ cfgT: T, uvP: null }); this.flash('보기를 지웠습니다'); }
  uvShare(on) { const u = this.uvCur(); if (!u || u.owner !== this.meName()) return; this.uvEdit((A) => { A.L.find((x) => x.id === u.id).shared = !!on; }); this.setState({ uvP: null }); this.flash(on ? '관에 공유했습니다' : '공유를 껐습니다'); }
  uvHide() { const u = this.uvCur(), me = this.meName(); if (!u || u.owner === me) return; this.uvBaseGo(u.base); this.uvEdit((A) => { A.hide[me] = (A.hide[me] || []).concat([u.id]); }); this.setState({ uvP: null }); this.flash('이 보기를 숨겼습니다'); }
  uvUnhide(id) { const me = this.meName(); this.uvEdit((A) => { A.hide[me] = (A.hide[me] || []).filter((i) => i !== id); }); this.setState({ uvP: null }); }
  uvHidden() { const A = this.uvAll(), me = this.meName(), m = this.uvMenuK(), br = this.uvBr(), hide = A.hide[me] || []; return A.L.filter((x) => x.src === m && x.br === br && x.owner !== me && x.shared && hide.includes(x.id)); }
  uvCopy() { const u = this.uvCur(); if (!u) return; this.uvMake(u.name + ' 복사', this.cfgOf(), u.base); }
  uvOpenP(mode) { const U = this.uvCur(), cur = this.state.stab || 0; this.setState({ uvP: mode, uvN: mode === 'rename' && U ? U.name : (mode === 'new' ? this.uvNameOk(this.TLabel(cur) + ' 보기') : '') });
    if (typeof window === 'undefined' || !window.addEventListener) return; if (this._uvAway) { window.removeEventListener('pointerdown', this._uvAway, true); this._uvAway = null; }
    this._uvAway = (ev) => { const t = ev && ev.target; if (t && t.closest && t.closest('[data-uv]')) return; window.removeEventListener('pointerdown', this._uvAway, true); this._uvAway = null; this.setState({ uvP: null }); };
    setTimeout(() => { if (this._uvAway) window.addEventListener('pointerdown', this._uvAway, true); if (typeof document !== 'undefined') { const i = document.querySelector('[data-uvin]'); if (i && i.focus) { i.focus(); if (i.select) i.select(); } } }, 0); }
  uvSubmit() { const S = this.state; if (S.uvP === 'rename') this.uvRename(S.uvN); else this.uvSaveNow(S.uvN); }
  uvVals(v, S, cur) { const U = this.uvCur(), P = S.uvP || null, me = this.meName(), I = { ren: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z', cp: 'M8 8h12v12H8zM4 16V4h12', sh: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75', del: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6', hd: 'M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M1 1l22 22' };
    v.uvIs = false; v.uvPlusOn = false;   /* 따로 떠 있던 [+] · […] 단추는 없앰 — 보기 추가 · 삭제는 지금 보기 탭을 누르면 나오는 메뉴에서(대표 261216) */   /* 보기 추가 +는 보기(탭)를 누르면 나옴(대표 261211) */ v.uvOpen = !!P; v.uvIsForm = P === 'new' || P === 'rename'; v.uvIsMenu = P === 'menu'; v.uvName = S.uvN || '';
    v.uvFormT = P === 'rename' ? '이름 바꾸기' : '보기로 저장'; v.uvFormB = P === 'rename' ? '바꾸기' : '추가'; v.uvFormS = P === 'rename' ? '' : '지금 필터 · 정렬 · 열 · 모양을 새 보기로 저장합니다. 명세 탭은 그대로 남습니다.';
    v.uvPlusTog = () => (P === 'new' ? this.setState({ uvP: null }) : this.uvOpenP('new')); v.uvMoreTog = () => (P === 'menu' ? this.setState({ uvP: null }) : this.uvOpenP('menu'));
    v.uvType = (e) => this.setState({ uvN: e && e.target ? e.target.value : '' }); v.uvGo = () => this.uvSubmit(); v.uvCancel = () => this.setState({ uvP: null });
    v.uvKey = (e) => { if (!e) return; if (e.key === 'Enter' && !(e.nativeEvent && e.nativeEvent.isComposing) && !e.isComposing) { if (e.preventDefault) e.preventDefault(); this.uvSubmit(); } else if (e.key === 'Escape') { if (e.preventDefault) e.preventDefault(); this.setState({ uvP: null }); } };
    v.uvOwnerT = U ? (U.owner === me ? (U.shared ? '내 보기 · 관에 공유 중' : '내 보기 · 나만 보임') : '공유 받은 보기 · 만든 사람 ' + U.owner) : '';
    v.uvItems = [{ label: '보기 추가', ip: 'M12 5v14M5 12h14', pick: () => this.uvOpenP('new') }].concat(!U ? [] : U.owner === me ? [{ label: '이름 바꾸기', ip: I.ren, pick: () => this.uvOpenP('rename') }, { label: '복제', ip: I.cp, pick: () => this.uvCopy() }, { label: U.shared ? '공유 끄기' : '관에 공유', ip: I.sh, pick: () => this.uvShare(!U.shared) }, { label: '삭제', ip: I.del, pick: () => this.uvDel() }] : [{ label: '내 보기로 복사', ip: I.cp, pick: () => this.uvCopy() }, { label: '숨기기', ip: I.hd, pick: () => this.uvHide() }]);
    const H = this.uvHidden(); v.uvHidOn = H.length > 0 && P === 'new'; v.uvHid = H.map((u) => ({ label: u.name, sub: u.owner, pick: () => this.uvUnhide(u.id) })); }
  tabFit() {
    if (typeof document === 'undefined') return;
    const fit = () => document.querySelectorAll('[data-tabl]').forEach((b) => { const t = b.querySelector('[aria-selected="true"]'); if (!t) return; const x = t.offsetLeft + 'px', w = t.offsetWidth + 'px'; if (b.style.getPropertyValue('--tabx') !== x) b.style.setProperty('--tabx', x); if (b.style.getPropertyValue('--tabw') !== w) b.style.setProperty('--tabw', w); if (!b.dataset.r) requestAnimationFrame(() => { b.dataset.r = '1'; }); });
    if (!window.__tabFit) { window.__tabFit = true; window.addEventListener('resize', fit); }
    setTimeout(fit, 0);
  }
  nwFocus() { if (typeof document === 'undefined' || !document.querySelector || typeof setTimeout === 'undefined') return; setTimeout(() => { const el = document.querySelector('[data-nwname]'); if (el && el.focus) el.focus(); }, 30); }
  nwCur() { const S = this.state; if (S.ed && !S.nwId) return S.ed; return ((S.lx || {}).add || []).find((x) => x.nid === S.nwId) || null; }
  // 한 줄의 고정 열쇠: 새로 추가한 줄은 nid, 예시 줄은 처음 이름(k0) — 고친 값(LX.ed)이 여기에 붙음
  rowKey(r) { return (r && (r.nid || r.k0)) || ''; }
  nwUp(o) { this.setState({ nwu: Object.assign({}, this.state.nwu || {}, o) }); }
  nwSet(k, val) {
    const S = this.state; const edM = !S.nwId && !!S.ed; if (!S.nwId && !edM) return; const LX = edM ? null : JSON.parse(JSON.stringify(S.lx || {})), a = edM ? Object.assign({}, S.ed) : (LX.add || []).find((x) => x.nid === S.nwId); if (!a) return;
    if (k.indexOf('gp:') === 0) { const g = k.slice(3); a.gp = Object.assign({}, a.gp || {}, { [g]: val }); a.gpo = (a.gpo || []).filter((x) => x !== g); if (val) a.gpo.push(g); } else a[k] = val;
    const u = Object.assign({}, S.nwu || {}); if (k !== 'ge') u.any = true; if (k === 'name' && String(val).trim()) u.nameErr = false; if (u.err && u.err[k]) { u.err = Object.assign({}, u.err); delete u.err[k]; }
    // 달력이 열린 날짜 칸에 연·월까지 쳐 넣으면 달력도 그 달로(대표 261208)
    if (u.cal && (u.cal.k || 'bd') === k) { const dd = String(val || '').replace(/\D/g, ''), yy = +dd.slice(0, 4), mm = +dd.slice(4, 6); if (dd.length >= 6 && yy > 1900 && mm >= 1 && mm <= 12) u.cal = Object.assign({}, u.cal, { y: yy, m: mm, yr: false }); }
    // 저장은 아래 [저장] 버튼으로만(대표 261208) — 입력만으로는 표에 들어가지 않음
    if (edM) this.setState({ ed: a, nwu: u }); else this.setState({ lx: LX, nwu: u });
  }
  nwVal(a, key) { return key.indexOf('gp:') === 0 ? ((a.gp || {})[key.slice(3)] || '') : (a[key] || ''); }
  nwHot(e) {
    if (!e || e.isComposing || !(e.ctrlKey || e.metaKey) || e.altKey) return false; const S = this.state; if (!S.nwId && !S.ed) return false; const k = e.key;
    if (k === 'Enter') { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); const more = e.shiftKey && !!S.nwId, hk = this.HK(); this.nwCommit(); if (more && typeof setTimeout !== 'undefined') setTimeout(() => { if (!this.state.nwId && !this.state.ed) this.addNew(); }, 80); return true; }
    if ((k === 's' || k === 'S') && !e.shiftKey) { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); if (S.nwId) this.nwTemp(); return true; }
    return false; }
  // C-P14 03 칩 줄: ← → 로 옮기고(처음·끝 Home·End) Space로 고름, Tab은 줄 하나로 셈
  nwChipKey(e) {
    if (!e) return; if (this.nwHot(e)) return; const k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowLeft' || k === 'Home' || k === 'End') { if (e.stopPropagation) e.stopPropagation();
      const g = e.target && e.target.closest && e.target.closest('[role=group]'); if (!g) return;
      const L = Array.from(g.querySelectorAll('button,input')).filter((el) => el.offsetParent !== null), i = L.indexOf(e.target);
      const j = k === 'Home' ? 0 : k === 'End' ? L.length - 1 : Math.max(0, Math.min(L.length - 1, i + (k === 'ArrowRight' ? 1 : -1)));
      if (e.preventDefault) e.preventDefault(); if (L[j] && L[j].focus) L[j].focus(); return;
    }
    if (k === 'Enter') { const K = this.HK().nwVals(null).nwKey; K(e); }
  }
  // 드롭다운 팝오버(z-index 100): 열린 것 하나만(nwu.sp = 'school' | 'grade'), 바깥 누르면 닫힘
  nwDdPop(key) {
    this.nwUp({ sp: key || false, spq: '', spi: -1, spUp: !!key && typeof document !== 'undefined' && this.popUp(document.querySelector('[data-dd="' + key + '"]'), 300) }); if (typeof window === 'undefined' || !window.addEventListener) return;
    if (this._spAway) { window.removeEventListener('pointerdown', this._spAway, true); this._spAway = null; } if (!key) return;
    this._spAway = (ev) => { const x = ev && ev.target; if (x && x.closest && x.closest('[data-ddpop],[data-dd]')) return; window.removeEventListener('pointerdown', this._spAway, true); this._spAway = null; if ((this.state.nwu || {}).sp) this.nwUp({ sp: false, spq: '' }); };
    setTimeout(() => { window.addEventListener('pointerdown', this._spAway, true); { const dd = document.querySelector('[data-dd="' + key + '"]'), pop = document.querySelector('[data-ddpop]'), up = this.popUp(dd, pop ? pop.offsetHeight + 8 : 300); if (up !== !!(this.state.nwu || {}).spUp) this.nwUp({ spUp: up }); } const el =document.querySelector('[data-ddpop] [data-ddq]') || document.querySelector('[data-ddpop]'); if (el && el.focus) el.focus(); }, 30);
  }
  // 고르면 닫고 다음 칸으로(학교 → 학년 → 성별 …)
  nwDdPick(key, val) {
    if (key === 'pr') { const a = this.nwCur() || {}; val = this.HK().GK().find((g) => (g === '기타' && a.rel ? a.rel : g) === val) || val; }
    if (this._spAway && typeof window !== 'undefined') { window.removeEventListener('pointerdown', this._spAway, true); this._spAway = null; }
    if (key === 'school') this.HK().nwSchool(val); else { if (key === 'rel' && val && !this.HK().relList().includes(val)) { const LX = JSON.parse(JSON.stringify(this.state.lx || {})); LX.rel = (LX.rel || []).concat([val]); this.setState({ lx: LX }); } if (key === 'src' && val && !this.HK().srcList().includes(val)) { const LX = JSON.parse(JSON.stringify(this.state.lx || {})); LX.src = (LX.src || []).concat([val]); this.setState({ lx: LX }); } this.nwSet(key, val); }
    this.nwUp({ sp: false, spq: '' }); if (this.state.ie === key) { this.ieCommit(); return; }
    if (typeof setTimeout !== 'undefined' && typeof document !== 'undefined') setTimeout(() => { const L = Array.from(document.querySelectorAll('[data-nwname],[data-nwk="1"]')).filter((el) => el.offsetParent !== null), t = document.querySelector('[data-dd="' + key + '"]'), n = L[L.indexOf(t) + 1] || t; if (n && n.focus) n.focus(); }, 30);
  }
  nwDd(key, label, list, cur, o, accent) {
    const u = this.state.nwu || {}, open = u.sp === key, q = open ? String(u.spq || '').trim() : '';
    const hits = q ? list.filter((it) => it.x.includes(q)) : list, newOn = !!o.allowNew && !!q && !list.some((it) => it.x === q);
    const items = hits.map((it) => it.x).concat(newOn ? [q] : []);
    const ai = Math.max(0, Math.min(items.length - 1, u.spi < 0 || u.spi == null ? hits.findIndex((it) => it.x === cur) : u.spi));
    const close = () => { this.nwDdPop(false); setTimeout(() => { const b = document.querySelector('[data-dd="' + key + '"]'); if (b && b.focus) b.focus(); }, 30); };
    const ddS = o.chip && cur && (this.optCur(label, cur) || this.optChip(label, cur, null)), ddV = this.dotForm(ddS);   /* 점 꼴 값이면 점 + 글, 칩 꼴이면 칩(261213) */
    return { key, label, ldD: 'block', pos: o.right ? 'right:0' : 'left:0', popV: open && u.spUp ? 'bottom:calc(100% + 4px)' : 'top:calc(100% + 4px)', open, qOn: !!o.search, ph: o.ph || '', spq: open ? (u.spq || '') : '', hintOn: !!o.hint, hint: o.hint || '',
      ddT: cur || o.empty, ddInk: cur ? '⟦값:회색-9|글자⟧' : '⟦값:회색-4|글자⟧', ddChOn: !!(o.chip && cur) && !ddV, ddDotOn: !!ddV, ddDotC: ddV ? ddV.cdot : '', ddDotInk: ddV ? ddV.cink || '⟦값:회색-9|글자⟧' : '', ddTxOn: !(o.chip && cur), ddCbg: (ddS && !ddV && ddS || ['⟦값:회색-2|글자⟧', '⟦값:회색-7|글자⟧'])[0], ddCink: (ddS && !ddV && ddS || ['⟦값:회색-2|글자⟧', '⟦값:회색-7|글자⟧'])[1], ddLv: cur ? o.lv : '', ddAria: label + (cur ? ': ' + cur + ' (변경)' : ' 고르기'),
      tog: () => this.nwDdPop(open ? false : key),
      ddKey: (e) => { if (!e) return; if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key) && !e.isComposing) { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); if (!open) this.nwDdPop(key); } },
      spIn: (e) => this.nwUp({ spq: (e && e.target && e.target.value) || '', spi: 0 }),
      popKey: (e) => { if (!e) return; const k = e.key; if (['ArrowDown', 'ArrowUp', 'Enter', 'Escape', 'Home', 'End', 'PageUp', 'PageDown'].includes(k) && e.stopPropagation) e.stopPropagation();
        if (k === 'Escape') { if (e.stopPropagation) e.stopPropagation(); close(); }
        else if (k === 'Tab') close();
        else if (k === 'ArrowDown' || k === 'ArrowUp') { if (e.preventDefault) e.preventDefault(); this.nwUp({ spi: Math.max(0, Math.min(items.length - 1, ai + (k === 'ArrowDown' ? 1 : -1))) }); setTimeout(() => { const el = document.querySelector('[data-ddpop] [data-spa="1"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }, 30); }
        else if (k === 'Enter' && !e.isComposing) { if (e.preventDefault) e.preventDefault(); if (items[ai] != null) this.nwDdPick(key, items[ai]); } },
      spList: hits.map((it, i) => { const on = it.x === cur, act = i === ai, g = this.optGroup(label, it.x), g0 = i > 0 ? this.optGroup(label, hits[i - 1].x) : null; const lk = this.lookOf(label, it.x); return this.pkRow({ t: (lk && lk.t) || it.x, n: it.x, dg: this.pkDg(label, it.x), c: lk ? (lk.c || null) : o.chip ? (this.optCur(label, it.x) || this.optChip(label, it.x, null) || ['⟦값:회색-2|글자⟧', '⟦값:회색-7|글자⟧']) : null, dot: lk ? lk.dot : null, mark: lk ? lk.mark : null, kind: lk ? lk.kind : '', on, act, off: it.off, hd: g && g !== g0 ? g : '', meta: (lk && lk.meta) || it.lv, pick: () => this.nwDdPick(key, it.x), more: !o.chip ? null : (e) => { if (e) { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); } const el0 = e && ((e.currentTarget && e.currentTarget.getBoundingClientRect && e.currentTarget.getBoundingClientRect().width > 0) ? e.currentTarget : (e.target && e.target.closest ? e.target.closest('button') : null)), R = el0 ? el0.getBoundingClientRect() : { right: 300, top: 200 }, vw = typeof window !== 'undefined' ? window.innerWidth : 1200, vh = typeof window !== 'undefined' ? window.innerHeight : 800; this.optMArm(); this.setState({ optM: { a: label, x: it.x, as: true, cc: (this.optCur(label, it.x) || this.optChip(label, it.x, null)), ...this.popPlace(R.right + 6, R.top - 8) } }); } }) }),
      spEmpty: hits.length === 0 && !newOn, spNewOn: newOn, spNewT: "'" + q + "' 새로 추가", spNewA: newOn && ai === items.length - 1 ? '1' : '0', spNewBg: newOn && ai === items.length - 1 ? '#F1F4FB' : 'transparent', spNew: () => this.nwDdPick(key, q) };
  }
  // O(표 칸 입력창 등): { G: () => cal이 든 상태, U: (o) => 그 상태 고침, SET: (값) => 고른 날 넣기, SEL: 달력 선택자 } — 없으면 보조창(nwu · nwSet · [data-cal]) 그대로
  nwCal(v, accent, key, kind, label, O) {
    const G = (O && O.G) || (() => this.state.nwu || {}), U = (O && O.U) || ((o) => this.nwUp(o)), SEL = (O && O.SEL) || '[data-cal]';
    const SET = (O && O.SET) || ((x) => { this.nwSet(key, x); const u2 = Object.assign({}, this.state.nwu || {}); u2.cal = null; if (u2.err) { u2.err = Object.assign({}, u2.err); delete u2.err[key]; } this.setState({ nwu: u2 }); });
    key = key || 'bd'; kind = kind || 'bd'; const futOk = kind === 'dtf'; if (futOk) kind = 'dt';   /* dtf = 날짜+시간, 앞날도 고름(상담 일시 등) */
    const u0 = G(), u = u0, c = u0.cal && (u0.cal.k || 'bd') === key ? u0.cal : null, d = String(v || '').replace(/\D/g, ''), t = new Date();
    const vy = d.length >= 8 ? +d.slice(0, 4) : null, vm = d.length >= 8 ? +d.slice(4, 6) : null, vd = d.length >= 8 ? +d.slice(6, 8) : null, tm = kind === 'dt' && d.length >= 12 ? ' ' + d.slice(8, 10) + ':' + d.slice(10, 12) : '';
    const noFut = kind !== 'day' && !futOk, y0 = kind === 'bd' ? t.getFullYear() - 12 : t.getFullYear(), yHi = kind === 'day' || futOk ? t.getFullYear() + 2 : t.getFullYear(), yN = kind === 'bd' ? 25 : 4;
    // 대표 261208: 입력 칸을 누르면(포커스) 달력이 바로 펼쳐짐. 입력 칸·달력·달력 단추를 누를 때는 안 닫히고, 그 밖을 누르거나 Enter·Esc면 닫힘
    const open = (el) => { const ok = vy && vm >= 1 && vm <= 12; U({ cal: { k: key, y: ok ? vy : y0, m: ok ? vm : t.getMonth() + 1, yr: false, up: this.popUp(el, 320) } }); { let n = 0; const sv = () => { const el = typeof document !== 'undefined' && document.querySelector(SEL); if (el && el.scrollIntoView) { const cc = (G()).cal, up = this.popUp(el.parentElement && el.parentElement.querySelector('input'), el.offsetHeight + 8); if (cc && up !== !!cc.up) U({ cal: Object.assign({}, cc, { up }) }); el.scrollIntoView({ block: 'nearest' }); el.querySelectorAll('[data-tmcol]').forEach((L) => this.tmScroll(L, L.querySelector('[aria-selected="true"]') || L.querySelector('[data-tmd="1"]'), true)); const ip = el.parentElement && el.parentElement.querySelector('input'); if (ip && ip.scrollIntoView) ip.scrollIntoView({ block: 'nearest' }); } else if (n++ < 20) setTimeout(sv, 100); }; setTimeout(sv, 30); } if (typeof window !== 'undefined' && window.addEventListener) { if (this._calAway) window.removeEventListener('pointerdown', this._calAway, true); this._calAway = (ev) => { const x = ev && ev.target, cal = typeof document !== 'undefined' && document.querySelector(SEL); if (x && x.closest && x.closest(SEL + ',[aria-label="달력에서 고르기"]')) return; if (cal && cal.parentElement && x && cal.parentElement.contains(x)) return; window.removeEventListener('pointerdown', this._calAway, true); this._calAway = null; if ((G()).cal) U({ cal: null }); }; window.addEventListener('pointerdown', this._calAway, true); } };
    const base = { calOn: true, calOpen: !!c, calAria: (label || '날짜') + ' 달력', calUp: !!(c && c.up), calTog: (ev) => { if ((G()).cal) { U({ cal: null }); return; } open(ev && ev.currentTarget); }, foc: (ev) => { const cc = (G()).cal; if (cc && (cc.k || 'bd') === key) return; open(ev && ev.currentTarget); } };
    if (!c) return base;
    const go = (y, m, yr) => { if (m < 1) { y--; m = 12; } if (m > 12) { y++; m = 1; } U({ cal: { k: key, y, m, yr: !!yr, up: !!c.up } }); };
    /* 시간 고르기(대표 261210 '날짜와 시간을 한 창에서'): dt 계열 + 값만 바꾸는 길(O.PUT, 표 칸 입력창)일 때 달력 오른쪽에 오전/오후 · 시 1–12 · 분 5분 단위.
       날짜 · 시간을 누르면 값만 바로 바뀌고 창은 그대로 — Enter · 바깥 누름 · [확인]으로 저장. 처음 시간이 없으면 오후 3:00 */
    const TM = kind === 'dt' && !!(O && O.PUT), PUT = TM ? O.PUT : null, p2 = (x) => String(x).padStart(2, '0');
    const hh = d.length >= 12 ? +d.slice(8, 10) : null, mi = d.length >= 12 ? +d.slice(10, 12) : null, h0 = hh == null ? 15 : hh, m0 = mi == null ? 0 : mi;
    const ds0 = vy ? vy + '.' + p2(vm) + '.' + p2(vd) : t.getFullYear() + '.' + p2(t.getMonth() + 1) + '.' + p2(t.getDate());
    const now = () => { const q = String((O && O.CUR ? O.CUR() : v) || '').replace(/\D/g, ''), dd = q.length >= 8 ? q.slice(0, 4) + '.' + q.slice(4, 6) + '.' + q.slice(6, 8) : ds0; return { dd, h: q.length >= 12 ? +q.slice(8, 10) : 15, m: q.length >= 12 ? +q.slice(10, 12) : 0 }; };   /* 누를 때의 값으로 계산(빨리 여러 번 눌러도 앞 고름이 덮이지 않게) */
    const putT = (f) => { const o = now(), x = f(o); PUT(o.dd + ' ' + p2(x[0]) + ':' + p2(x[1])); };
    const tb = (on) => ({ on: on ? 'true' : 'false', bg: on ? accent : 'transparent', ink: on ? '⟦값:회색-1|글자⟧' : '⟦값:회색-9|글자⟧', wt: on ? 700 : 400 });
    /* 대표 261210 '날짜 / AM PM / 시간 / 분': 달력 옆 세 칸(오전·오후 · 시 1–12 · 분 5분 단위)을 세로 목록으로. 높이는 달력에 맞추고 넘치면 칸 안에서 스크롤.
       dflt = 시간이 아직 없을 때 처음 보여 줄 줄(오후 3:00) — 열 때 고른 줄(없으면 dflt)이 보이게 스크롤 */
    const it = (on, df, i, o) => Object.assign({ i: String(i), dflt: df ? '1' : '0' }, tb(on), o);
    const tmX = TM ? {
      tmCols: [
        { k: 'ap', hd: '오전/오후', w: 64, items: ['오전', '오후'].map((x, i) => it(hh != null && (hh >= 12) === !!i, hh == null && i === 1, i, { t: x, aria: x, pick: () => putT((o) => [(o.h % 12) + (i ? 12 : 0), o.m]) })) },
        { k: 'h', hd: '시', w: 52, items: Array.from({ length: 12 }, (_, i) => i + 1).map((x, i) => it(hh != null && (hh % 12 || 12) === x, hh == null && x === 3, i, { t: x, aria: x + '시', pick: () => putT((o) => [(x % 12) + (o.h >= 12 ? 12 : 0), o.m]) })) },
        { k: 'm', hd: '분', w: 52, items: Array.from({ length: 12 }, (_, i) => i * 5).map((x, i) => it(mi === x, mi == null ? x === 0 : (mi % 5 !== 0 && x === Math.floor(mi / 5) * 5), i, { t: p2(x), aria: x + '분', pick: () => putT((o) => [o.h, x]) })) }],
      tmSum: vy ? vm + '월 ' + vd + '일 ' + (hh != null ? (hh >= 12 ? '오후 ' : '오전 ') + (hh % 12 || 12) + ':' + p2(mi) : '· 시간 고르기') : '날짜를 고르세요',
      calOk: () => { const o = now(); SET(o.dd + ' ' + p2(o.h) + ':' + p2(o.m)); } } : {};
    const first = new Date(c.y, c.m - 1, 1).getDay(), n = new Date(c.y, c.m, 0).getDate(), days = [];
    for (let i = 0; i < first; i++) days.push({ t: '', vis: 'hidden', bg: 'transparent', ink: '⟦값:회색-9|글자⟧', wt: 400, on: false, aria: '', pick: () => {} });
    const RG = O && O.RANGE ? O.RANGE() : null;   /* 고를 수 있는 날짜 범위(시즌 기간 등): [시작 'YYYY.MM.DD' | '', 끝 | ''] — 밖은 흐리게 · 눌러도 안 고름 */
    for (let k = 1; k <= n; k++) { const dk = c.y + '.' + p2(c.m) + '.' + p2(k), on = c.y === vy && c.m === vm && k === vd, fut = (noFut && new Date(c.y, c.m - 1, k) > t) || (!!RG && ((!!RG[0] && dk < RG[0]) || (!!RG[1] && dk > RG[1]))); days.push({ t: k, vis: 'visible', on, aria: c.y + '년 ' + c.m + '월 ' + k + '일', bg: on ? accent : 'transparent', ink: on ? '⟦값:회색-1|글자⟧' : (fut ? '#B7B4AD' : '⟦값:회색-9|글자⟧'), wt: on ? 700 : 400, pick: () => { if (fut) return; const p = (x) => String(x).padStart(2, '0'); if (TM) { const o = now(); PUT(c.y + '.' + p(c.m) + '.' + p(k) + ' ' + p(o.h) + ':' + p(o.m)); return; } SET(c.y + '.' + p(c.m) + '.' + p(k) + tm); } }); }
    const years = []; for (let y = yHi; y >= yHi - yN; y--) years.push({ t: y, on: y === c.y, bg: y === c.y ? '⟦값:강조-연한바탕⟧' : 'transparent', ink: y === c.y ? accent : '⟦값:회색-9|글자⟧', wt: y === c.y ? 700 : 400, pick: () => go(y, c.m, false) });
    return Object.assign(base, tmX, { calTm: TM, calW: TM ? 438 : 260, calT: c.y + '년 ' + c.m + '월', calYr: !!c.yr, calDayOn: !c.yr, calDays: days, calYears: years, calHead: () => go(c.y, c.m, !c.yr), calPrev: () => go(c.y, c.m - 1, false), calNext: () => go(c.y, c.m + 1, false), calTop: c.up ? 'auto' : '48px', calBot: c.up ? '48px' : 'auto', calKey: (e) => { const tg = e && e.target, li = tg && tg.closest && tg.closest('[data-tmcol]'); if (li && e.key === 'Enter' && tmX.calOk) { if (e.preventDefault) e.preventDefault(); tmX.calOk(); return; } if (li && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { const dlg = li.closest(SEL); if (dlg && !dlg._tmFo) { dlg._tmFo = 1; dlg.addEventListener('focusout', (ev) => { const n = ev.relatedTarget; if (n && (dlg.contains(n) || (n.matches && n.matches('input[data-ce]')))) return; setTimeout(() => { if (typeof this.ceAway === 'function') this.ceAway(); }, 0); }); }   /* 목록에서 화살표로 고르다 바깥으로 나가면 입력창과 같게 저장하고 닫음 */ const bs = Array.from(li.querySelectorAll('[data-tmo]')), j = bs.indexOf(tg) + (e.key === 'ArrowDown' ? 1 : -1); if (e.preventDefault) e.preventDefault(); if (j >= 0 && j < bs.length) { const k = li.getAttribute('data-tmcol'); bs[j].click(); setTimeout(() => { const L2 = document.querySelector(SEL + ' [data-tmcol="' + k + '"]'), b2 = L2 && L2.querySelectorAll('[data-tmo]')[j]; if (b2) { b2.focus({ preventScroll: true }); this.tmScroll(L2, b2, false); } }, 0); } return; } if (e && e.key === 'Escape') { if (li) { const ip = typeof document !== 'undefined' && document.querySelector('input[data-ce]'); if (ip) ip.focus(); } if (e.stopPropagation) e.stopPropagation(); U({ cal: null }); } } });
  }
  // ⋯ 메뉴 · 끌어서 순서 · 알림(되돌리기) · 동작(예시: 로컬 상태만, 실제 삭제·발송 없음)
  rowExtra(r) { const S = this.state, on = S.mm === this.sk(r), o = S.dgO === r.name;
    const RB = typeof this.SPEC().rowBtns === 'function' ? (this.SPEC().rowBtns.call(this, r) || []) : [];   /* 명세 rowBtns(줄) → [{ t, ic(svg 경로), go, tone:'main'|'' }] = 줄 끝에 늘 보이는 동작 단추(아이콘 + 글자, 대표 261217 문의학생 보류 · 등록) */
    return { rbOn: RB.length > 0, rbSt: RB.length ? 'position:sticky;right:0;z-index:calc(⟦값:층-고정⟧ * 2);background:⟦값:회색-1⟧;border-left:⟦값:선-구분⟧;' : '', rbs: RB.map((b) => ({ t: b.t, ic: b.ic || '', bg: b.tone === 'main' ? '⟦값:강조⟧' : '⟦값:회색-1⟧', ink: b.tone === 'main' ? '⟦값:회색-1⟧' : '⟦값:회색-8⟧', bd: b.tone === 'main' ? '⟦값:강조⟧' : '⟦값:회색-3⟧', go: (e) => { if (e && e.stopPropagation) e.stopPropagation(); b.go(e); } })), rsk: this.sk(r), mShow: false,   /* 줄 ⋯ 없음 — 줄 메뉴는 우클릭 · 길게 누르기 · Shift+F10(대표 261217 "우클릭으로 가자 — ⋯이 정보 가리지 않게"). 옛 조건: !noMenu && menuItems(r).length > 1 */   /* 열기 하나뿐이면 ⋯ 숨김 — 눌러도 할 일 없는 단추 없음(대표 261210) */   /* 명세 noMenu = ⋯ 줄 메뉴 없음(할 일이 칸 · 창에 다 있을 때, 대표 261210) */ mOn: on, mOnS: on ? '1' : '0', mTog: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.openMenu(on ? null : this.sk(r)); }, mItems: on ? this.menuItems(r) : [], dn: this.rowDrag(r.name), dg: S.dg === r.name ? '1' : '', dposT: o ? (S.dgA ? 'b' : 't') : '', dposC: o ? (S.dgA ? 'r' : 'l') : '' }; }
  rowDrag(name) { return (e) => {
    if (typeof window === 'undefined' || !window.addEventListener || !e || (e.button != null && e.button > 0)) return;
    const t0 = e.target; if (t0 && t0.closest && t0.closest('input,button,[data-mm]')) return;
    if (t0 && t0.closest && t0.closest('.tbx-row [data-colid]') && this.nvw(this.cfgOf().vw).mode === 0) return;   /* 표 보기: 칸에서 끌면 범위 선택 · 줄 이동는 칸 밖(왼쪽 여백)에서 */
    const x0 = e.clientX || 0, y0 = e.clientY || 0, vm = this.nvw(this.cfgOf().vw).mode, card = vm === 1; let on = false, warned = false, over = null, after = false, gTo = null, gLast = '', gWhy = '';
    const src = t0 && t0.closest ? t0.closest('[data-gby]') : null, srcBy = src ? src.getAttribute('data-gby') : '', rsk = (t0 && t0.closest && t0.closest('[data-rsk]')) ? t0.closest('[data-rsk]').getAttribute('data-rsk') : '', gcap = !!(srcBy && rsk && (vm === 1 || vm === 2));   /* 묶음으로 묶은 카드 · 목록: 다른 묶음으로 끌어 놓으면 그 묶음 값으로 바뀜(칸반, 대표 261211) */
    const mv = (ev) => {
      if (!on) { if (Math.abs(ev.clientX - x0) + Math.abs(ev.clientY - y0) < 6) return; if (!this.dragOk() && !gcap) { if (!warned) { warned = true; this.notice('정렬을 끄면 순서를 바꿀 수 있습니다'); } return; } on = true; if (typeof document !== 'undefined') { try { const sl = window.getSelection && window.getSelection(); if (sl && sl.removeAllRanges) sl.removeAllRanges(); } catch (x) { } if (document.body) document.body.style.userSelect = 'none'; }   /* 끄는 동안 글자 선택 안 됨(선택된 글을 잡으면 브라우저 글 끌기가 가로채 끌기가 끊김) */ this.setState({ dg: name, dgO: null, mm: null }); }
      const el = typeof document !== 'undefined' && document.elementFromPoint ? document.elementFromPoint(ev.clientX, ev.clientY) : null, tg = el && el.closest ? el.closest('[data-rn]') : null, nm = tg ? tg.getAttribute('data-rn') : '';
      if (gcap) { const sec = el && el.closest ? el.closest('[data-gby]') : null, by = sec ? sec.getAttribute('data-gby') : ''; gTo = by && by !== srcBy ? by : null; if (gTo !== gLast) { gLast = gTo; gWhy = gTo ? this.groupBlock(rsk, JSON.parse(gTo)) : ''; if (typeof document !== 'undefined' && document.body) document.body.style.cursor = gWhy ? 'not-allowed' : ''; } const gOk = gTo && !gWhy ? gTo : null, gNo = gTo && gWhy ? gTo : null; if ((this.state.dgG || null) !== gOk || (this.state.dgX || null) !== gNo) this.setState({ dgG: gOk, dgX: gNo, dgO: null }); if (gTo) { over = null; return; } }
      if (!this.dragOk()) { over = null; return; }
      if (!nm || nm === name) { over = null; if (this.state.dgO) this.setState({ dgO: null }); return; }
      const b = tg.getBoundingClientRect(); after = card ? ev.clientX > b.left + b.width / 2 : ev.clientY > b.top + b.height / 2; over = nm;
      if (this.state.dgO !== nm || this.state.dgA !== after) this.setState({ dgO: nm, dgA: after });
    };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); if (typeof document !== 'undefined' && document.body) { document.body.style.userSelect = ''; document.body.style.cursor = ''; } if (!on) return; this._noClick = true; if (typeof setTimeout !== 'undefined') setTimeout(() => { this._noClick = false; }, 0); this.setState({ dg: null, dgO: null, dgG: null, dgX: null }); if (gTo) this.groupMove(rsk, JSON.parse(gTo)); else if (over) this.moveItem(name, over, after); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  }; }
  tblVals(data, stC) { this._ceInC = false;
    const S = this.state, CF = this.cfgOf(), AT = this.AT(), TS = this.TS();
    const stab = S.stab || 0, chartTab = this.isChart(stab);
    let rows = this.tabRows(data, stab); this._fwRows = rows;   /* 열 너비는 필터 · 검색과 상관없이 이 탭 전체 줄로(조립 넘김 2-9) */
    const q = (S.tsq || '').trim(); if (q) rows = rows.filter(r => this.srchHit(r, q, AT));
    const rowsPre = rows;   /* 고친 줄 붙잡기(아래 HOLD)용 — 검색 · 필터 전 */
    const hit = (r, rule) => this.fHit(r, rule);
    if (CF.fl.rules.length) rows = rows.filter(r => CF.fl.m === 0 ? CF.fl.rules.every(x => hit(r, x)) : CF.fl.rules.some(x => hit(r, x)));
    { const HF = this.SPEC().headFilter; if (typeof HF === 'function') rows = rows.filter((r) => HF.call(this, r)); }   /* 머리 줄 필터칩(명세 headChips)의 조건 — flRows(탭 수 · 칩 수)와 같은 조건 */
    this._srchN = rows.length;   /* 검색창 안 개수(P04b): 검색 · 필터를 거친 줄 수 */
    if (typeof this.lvPick === 'function') this.lvPick(rows);   /* 보기 색 규칙(대표 261217): 보이는 줄로 1단계 · 2단계 색 칸을 고름 → coverOf */
    const HOLD = this.rowHoldOn(); let holdR = null; this._holdOut = null;   /* 고친 줄 = 같은 줄을 고르는 동안 그 자리 · 필터에서 벗어나도 흐리게 남김(대표 261219 조립 넘김 2-4 · 2-5) */
    if (HOLD && !chartTab) { holdR = rowsPre.find((r) => this.sk(r) === HOLD.key) || null; if (holdR && !rows.includes(holdR)) { rows = rows.concat([holdR]); this._holdOut = HOLD.key; } }
    { const nw = S.nwId ? data.find((r) => r.nid === S.nwId) : null; this._nwOut = false; if (nw && !chartTab) this._nwOut = !rows.includes(nw) && this.tabRows([nw], stab).length > 0; rows = rows.filter((r) => !r.draft); }   /* 저장 전 줄은 표에 없음 — [저장]을 눌러야 줄이 생김(한장 기준 · C2) */
    if (CF.so.length) rows = this.ooRun(() => rows.slice().sort((a, b) => { for (const [at, dir] of CF.so) { const ea = this.attrText(a, at) === '', eb = this.attrText(b, at) === ''; if (ea !== eb) return ea ? 1 : -1; if (ea) continue; const c = this.cmpA(a, b, at); if (c) return dir === 'asc' ? c : -c; } return 0; }));   /* 빈 값은 ↑ ↓ 모두 맨 아래(③-03) */
    else if (this.SPEC().orderCol) { const oc = this.SPEC().orderCol, nv = (r) => { const q = parseFloat(this.attrText(r, oc)); return isNaN(q) ? 1e9 : q; }; rows = rows.slice().sort((a, b) => nv(a) - nv(b)); }   /* 순서 칸(명세 orderCol)이 있으면 그 번호 순서가 기본 — 끌기는 번호를 다시 매김(총괄 261212) */
    else if ((CF.ord || []).length) { const P = {}; this.orderNames().forEach((n, i) => { P[n] = i; }); rows = rows.slice().sort((a, b) => P[a.name] - P[b.name]); }
    if (holdR && !CF.gr.length && HOLD.pos >= 0) { const i = rows.indexOf(holdR); if (i >= 0) { rows = rows.slice(); rows.splice(i, 1); rows.splice(Math.min(HOLD.pos, rows.length), 0, holdR); } }
    const gl = CF.gr.map((i) => AT[i]); const items = []; let flat = [];
    if (gl.length) rows = this.ooRun(() => rows.slice().sort((x, y) => { for (const at of gl) { const c = this.cmpA(x, y, at); if (c) return c; } return 0; }));
    const keyOf = (r, L) => gl.slice(0, L + 1).map((at) => this.attrText(r, at)).join('\u0001');
    let gIdx = -1; rows.forEach((r, k) => { const first = gl.map((at, L) => k === 0 || keyOf(r, L) !== keyOf(rows[k - 1], L)); if (gl.length && first[0]) gIdx++; items.push({ r, first, gIdx, k }); flat.push(r); });
    items.forEach((it) => { it.span = gl.map((at, L) => { if (!it.first[L]) return 0; let n = 0; for (let j = it.k; j < rows.length && keyOf(rows[j], L) === keyOf(it.r, L); j++) n++; return n; }); });
    items.forEach((it) => { it.gs = gl.map((at, L) => { let j = it.k; while (j > 0 && keyOf(rows[j - 1], L) === keyOf(it.r, L)) j--; return j; }); it.gn = gl.map((at, L) => { let n = 0; for (let j = it.gs[L]; j < rows.length && keyOf(rows[j], L) === keyOf(it.r, L); j++) n++; return n; }); it.last = gl.map((at, L) => it.k === rows.length - 1 || keyOf(rows[it.k + 1], L) !== keyOf(it.r, L)); });
    const vis = this.visOf(CF);
    const pad = '⟦값:간격-칸여백⟧px ⟦값:간격-묶음⟧px'; const rowH = 2 * 12 + 21; const ws = 'nowrap';   /* 일반 표 = 칸 한 줄 · 줄 높이 하나(확정 3-1) — 옛 행 높이 · 긴 글 줄변경 옵션은 없앰(옛 저장값은 읽지 않음) */
    const drag = S.colDrag;
    const WD = vis.map((x) => this.cw(CF, x));
    const FZ = this.frzOf(CF, vis, WD, chartTab);   /* 첫 칸 고정(조립 넘김 2-8) */
    const CWn = this.cWin(WD, !gl.length && CF.vw.mode === 0 && !chartTab && drag == null), GC = {}; vis.forEach((id, k) => { GC[id] = k + 1; });
    const fx0 = (id) => { const k = vis.indexOf(id), a = drag == null ? -1 : vis.indexOf(drag); if (a < 0) return { tx: 0, tr: 'none', zi: 0, cbg: 'transparent' }; const b = S.colB == null ? a : S.colB; if (k === a) return { tx: S.colDx || 0, tr: S.colSettle ? 'transform 160ms cubic-bezier(.2,.8,.2,1)' : 'none', zi: 3, cbg: '#F4F6FC' }; let tx = 0; if (b > a && k > a && k <= b) tx = -WD[a]; else if (b < a && k >= b && k < a) tx = WD[a]; return { tx, tr: 'transform 160ms cubic-bezier(.2,.8,.2,1)', zi: 0, cbg: 'transparent' }; };
    const fx = (id) => { const o = fx0(id), z = FZ.m[id]; if (z == null) return o; const ln = FZ.last === id ? ';box-shadow:inset -1px 0 0 ⟦값:회색-2.2⟧' : ''; return Object.assign({}, o, { cbg: (o.cbg === 'transparent' ? 'transparent;background-color:inherit' : o.cbg) + ';position:sticky;left:' + z + 'px;z-index:' + Math.max(2, o.zi) + ln, fzH: ';position:sticky;left:' + z + 'px' + ln }); };   /* 고정 칸 = 그 자리에 붙음(줄 바탕색 그대로) — 마지막 고정 칸 오른쪽에 선 */
    const NBM = {}, nbMx = (id) => (NBM[id] !== undefined ? NBM[id] : (NBM[id] = Math.max(0, ...items.filter((x) => x.r).map((x) => this.numVal(x.r, AT[id])))));   /* 숫자 열 막대: 이 탭에 보이는 줄 중 가장 큰 값 */
    const mkCell = (r, id) => { if (id === -1 && (this.SPEC().nameAv != null ? !!this.SPEC().nameAv : (this.PS ? this.PS().id : this.SPEC().id) === 'staff') && r.name) return { id, ...this.valMake('av', r.name, 20, { edit: !this.dataCan || this.dataCan('avEdit') }) }; if (id !== -1 && (this.lxKind(AT[id], this.COLS()[id]) || AT[id] === '학년')) { const ct = this.attrText(r, AT[id]), cw = (this.cfgOf().colW || {})[id], lk = !ct ? null : this.lxKind(AT[id], this.COLS()[id]) ? this.lxOf(this.lxKind(AT[id], this.COLS()[id]), ct, !!(cw && cw < 120)) : this.lookOf(AT[id], ct); { const LK = this.lxKind(AT[id], this.COLS()[id]), PT = ct && LK && LK !== '직원' && LK !== '학생' ? this.lxParts(ct) : []; if (PT.length > 1) return { id, isM: true, chips: this.lxChips(LK, PT), text: PT.join(', ') }; }   /* 값이 둘 이상인 이어진 칸(학생 목록 '클래스') = 값마다 표지 + 제 색 칩 — 이름을 쉼표로 이은 칩 하나에 어느 클래스 색도 아닌 색이 나왔음(261222 검수) */ if (lk) return { id, ...this.lookCell(ct, lk) }; }   /* 이어진 값(학교 · 학생 · 클래스 · 직원 · 교재) · 학년 칸 = 이어진 값 부품 한 꼴(lxOf → linked-val, D3) — 고르기 창 · 정보 탭과 같은 모양 · ↗로 그 페이지. 열 폭 120 밑 = 짧은 꼴 */ if (id !== -1) { const pl = this.propLinkCell(r, AT[id], (this.COLS() || []).find((x) => x.name === AT[id])); if (pl) return Object.assign({ id }, pl); }   /* 속성 모듈 연결 표시(날짜 · 학교 — prop-lib) */ if (id === -1) return Object.assign({ id, isN: true, nMetaOn: false, nMeta: '' }, this.propNameTail(r), { name: (this.propNameTail(r).nName) || r.name || this.nwPh(), nInk: r.name ? '⟦값:회색-9|글자⟧' : '⟦값:회색-4|글자⟧' }, this.nameIc(r), this.lxNameVals(r)); const text = this.attrShow(r, AT[id], true); const col = this.COLS()[id] || {}; if (col.type === 'cyc') { const L = (typeof col.states === 'function' ? col.states(r) : col.states) || [], vOf = (q) => (q && typeof q === 'object' ? q.v : q), cur = col.get ? col.get(r) : '', i = Math.max(0, L.findIndex((q) => vOf(q) === cur)), S0 = L[i], X = this.edXOf ? this.edXOf(r, col.name, null) : null, ro = (typeof col.ro === 'function' ? !!col.ro(r) : !!col.ro) || typeof X === 'string' || !!(this.editNo && this.editNo() && X !== true) || L.length < 2, g = (S0 && typeof S0 === 'object' && (S0.c || (S0.tone && this.optClr(S0.tone)))) || ['⟦값:회색-2|글자⟧', '⟦값:회색-6|글자⟧'], has = cur != null && cur !== '' && !!S0, T0 = has ? (S0 && typeof S0 === 'object' ? (S0.t != null ? S0.t : S0.v) : S0) : (col.empty || '—'), NX = L.length > 1 ? L[(i + 1) % L.length] : null, nT = NX && typeof NX === 'object' ? (NX.t != null ? NX.t : NX.v) : NX;   /* 칸 종류 cyc = N상태 순환 칩(대표 261214 · 출결 · 제출 · 권한): states [{ v, t?, tone?(옵션 색 이름) | c?([바탕, 글자]) }] 또는 (r) => 그 목록 · get(r) 지금 값 · set(r, 다음 값) · ro · empty(값 없을 때 글). 칩을 누르면 다음 상태로 돌고(맨 끝 다음 = 처음), 읽기만이면 안 눌림. 칸 고르기 · 편집은 칩 바깥(칸)을 누름 */ return { id, isCy: true, cyT: T0, cyBg: g[0], cyInk: g[1], cyAria: col.name + ' ' + T0 + (ro ? '' : ' · 누르면 ' + nT), cyTip: ro ? '' : '누르면 ' + nT, cyCur: ro ? 'default' : 'pointer', cyOp: ro ? '0.6' : '1', cyDis: ro, cyAd: ro ? 'true' : 'false', cyGo: (e) => { if (e && e.stopPropagation) e.stopPropagation(); if (ro || !col.set || !NX) return; col.set(r, vOf(NX)); this.setState({}); } }; } if (col.type === 'toggle') { const on = !!(col.get && col.get(r)), X = this.edXOf ? this.edXOf(r, col.name, null) : null, XOk = X === true || (typeof col.edX === 'function' && col.edX(r) === true), ro = (typeof col.ro === 'function' ? !!col.ro(r) : !!col.ro) || (typeof X === 'string' && !XOk) || !!(this.editNo && this.editNo() && !XOk);   /* 표 권한이 edit 불가여도 칸이 edX(r)로 '이 칸은 고침'을 선언한 스위치는 눌림(알림톡: 종류는 고정이지만 보낼 수 있음 스위치는 고치는 칸, 261214) */ return { id, isTg: true, text: col.tgText ? (col.tgText(r, on) || '') : '', tgOn: on ? 'true' : 'false', tgAria: col.name + (on ? ' 켜짐' : ' 꺼짐'), tgBg: on ? '⟦값:강조⟧' : '⟦값:회색-3|글자⟧', tgX: on ? 16 : 0, tgCur: ro ? 'default' : 'pointer', tgOp: ro ? '0.5' : '1', tgDis: ro, tgAd: ro ? 'true' : 'false', tgGo: (e) => { if (e && e.stopPropagation) e.stopPropagation(); if (ro || !col.set) return; col.set(r, !on); this.setState({}); } }; }   /* 칸 종류 toggle(대표 261213 직접 그린 곳 교체 1): get(r) 참/거짓 · set(r, 켜짐) · ro(읽기만, 흐리게) · tgText(r, 켜짐) 옆 글 */ if (col.acts) { const L = (col.acts(r) || []); if (L.length) return { id, isAc: true, text, acs: L.map((b) => { const dg = b.tone === 'danger'; return { label: b.t, aria: b.aria || b.t, go: (e) => { if (e && e.stopPropagation) e.stopPropagation(); if (b.go) b.go(r); }, line: dg ? this.toneDanger().line : '⟦값:회색-3|글자⟧', bg: dg ? this.toneDanger().bg : '⟦값:회색-1|글자⟧', ink: dg ? this.toneDanger().ink : '⟦값:회색-8|글자⟧' }; }) }; }   /* 칸 키 acts(r) = 줄 안 작은 단추 묶음 [{ t, go:(r)=>, aria?, tone?:'danger' }] — 보조창 목록 acts와 같은 꼴(대표 261213 이름 하나). 위험 색 = confirm-lib toneDanger() 한 원본. 옛 배열 꼴 [글, fn, aria, 위험]은 설정이 바꿀 때까지만 읽음 */ if (col.btn) { const B = col.btn(r); if (B) return { id, isK: true, text, kt: B.t, kgo: (e) => { if (e && e.stopPropagation) e.stopPropagation(); B.go(); } }; } if (text && this.colSt(col)) { const d = this.stLook(this.colSt(col), text); if (d) return { id, isB: true, text, sink: d.cink }; }   /* 상태 칸 = 상태 장부(STK) 한 길 — 점 + 글자 */ if (col.chip && text && col.chip(r, text) !== false) { const g = col.chip(r, text) || ['⟦값:회색-2|글자⟧', '⟦값:회색-6|글자⟧']; return { id, ...this.valMake('chip', text, g) }; }   /* chip이 false면 그 줄은 글자로 */ if (col.look && text) { const lk = col.look(r, text); if (lk) return { id, ...this.lookCell(text, lk) }; }   /* 칸 키 look(r, 글) = 그 줄 값의 꼴 { mark { d, ink } · c · t · meta }을 화면이 줌(lookOf와 같은 꼴 → lookCell 한 길, 옵션 요약표 '고칠 수 있는 정도') */ if (col.type === 'msel') { const M = this.valMake('msel', col.opts ? col.opts(r) : [], col.get ? col.get(r) : []); { const LK = this.lxMselKind(col); if (LK && M.chips.length) M.chips = this.lxChips(LK, M.chips.map((x) => x.t)); }   /* 다른 메뉴의 줄을 가리키는 여러 값 칸(교재 '사용 클래스' · '사용 학교') = 이어진 값 꼴(표지 + 클래스 색 칩 · 학교는 표지 + 이름) — 옵션 칩으로 나왔음(261222 검수) */ if (col.max && M.chips.length > col.max) { const n = M.chips.length - col.max; M.chips = M.chips.slice(0, col.max).concat([{ t: '+' + n, bg: 'transparent', ink: '⟦값:회색-6|글자⟧', gone: false }]); } if (!M.chips.length && col.none) M.chips = [{ t: col.none, bg: 'transparent', ink: '⟦값:회색-6|글자⟧', gone: false }];   /* 칸 키 max = 칩을 그만큼만 보이고 넘치면 '+n' · none = 값이 없을 때 글(옵션 요약표 값 칸) */ if (M.chips.length) return { id, ...M }; } if (col.badge && text) { const sv = this.valStu ? this.valStu(r.status) : null; return { id, isB: true, text, sink: (sv && sv.cink) || stC[r.status] || '⟦값:회색-6|글자⟧' }; }   /* 상태 색 한 곳 = 상태 6뜻 표(STUK · valStu) 먼저 — 탭에 없는 상태(신규문의 메뉴의 등록예정)도 같은 색, 표에 없는 상태만 탭 색 · 회색(261214) */ if (col.type === 'img') return { id, isX: true, text: text ? '그림 있음' : '', meta: '' }; const nb = col.type === 'num' && text !== '' ? this.nbMode(CF, col) : ''; if (nb) { const p = nb === 'p', x = p ? Number(r[col.key]) : this.numVal(r, AT[id]), mx = p ? 1 : nbMx(id); return { id, isV: true, text: p ? Math.round((isNaN(x) ? 0 : x) * 100) + '%' : text, vWt: p ? 700 : 500, vInk: p ? '⟦값:회색-9|글자⟧' : '⟦값:회색-6|글자⟧', vW: mx ? Math.max(0, Math.min(100, Math.round((isNaN(x) ? 0 : x) / mx * 100))) : 0, vTr: p ? '⟦값:회색-2|글자⟧' : 'transparent', vBg: (this.coverOf(r) || [])[1] || this.accRes('⟦값:강조⟧') }; } return { id, isX: true, text, meta: '' }; };   /* 숫자 열 막대 = 열마다(열 머리 메뉴 막대: 끔 · 숫자 · 퍼센트) — 목록 · 카드와 같은 규칙 */   /* 그림 칸 = '그림 있음' · 색 칩 열 = 명세 열 chip(r) · 상태 배지 열 = badge */
    const RCm = (() => { const c = S.cs; if (!c || typeof c !== 'object' || CF.vw.mode !== 0) return null; const C0 = vis.map((id) => (id === -1 ? this.SPEC().tn : AT[id])), o = this.csRectOf(c, items.map((it) => it.r), C0); if (!o) return null; o.ri = new Map(items.map((it, i) => [this.sk(it.r), i])); o.ci = new Map(vis.map((id, i) => [id, i])); return o; })();
    const crOf = (r, id) => { const E = { cr: '', cf: '' }; if (!RCm) return E; const ri = RCm.ri.get(this.sk(r)), ci = RCm.ci.get(id); if (ri == null || ci == null || ri < RCm.r0 || ri > RCm.r1 || ci < RCm.c0 || ci > RCm.c1) return E; return { cr: RCm.single ? '' : 'x' + (ri === RCm.r0 ? 't' : '') + (ri === RCm.r1 ? 'b' : '') + (ci === RCm.c0 ? 'l' : '') + (ci === RCm.c1 ? 'r' : ''), cf: ri === RCm.r1 && ci === RCm.c1 && !r.draft && this.cellKey(r, id === -1 ? this.SPEC().tn : AT[id]) && (!RCm.single || this.csOn(r, id === -1 ? this.SPEC().tn : AT[id])) ? '1' : '' }; };   /* 한 칸일 때 손잡이 = 칸 상자(data-cs)가 그려지는 칸에만 — 상자 없이 손잡이만 남지 않게(대표 261210) */   /* 손잡이는 수정할 수 있는 열의 끝 칸에만 — 못 고치는 열은 네모 테두리만 */
    const mkCell0 = mkCell; let curIt = null, curFirst = null, curSpan = null, curBg = '⟦값:회색-1|글자⟧', curK = 0; const act = (!S.none && this.rows()[S.row]) ? this.sk(this.rows()[S.row]) : null;   /* 보조창 줄 = rows()[S.row](보조창 · edPut과 같은 기준) */ this._actName = act; const mkCellX = (r, id) => { const L = CF.gr.indexOf(id); const gi = curIt; const expd = L >= 0 && gi && gi.gs && onGs[L] && onGs[L].has(gi.gs[L]), isAct = act === this.sk(r); const ms = L < 0 ? '' : (expd ? (isAct ? 'color:⟦값:회색-8⟧;font-weight:⟦값:굵기-600⟧;' : 'opacity:.45;font-weight:⟦값:굵기-400⟧;') : ((curFirst && curFirst[L]) ? 'color:var(--gfc,⟦값:회색-8⟧);font-weight:⟦값:굵기-600⟧;' : 'color:var(--gtc,transparent);font-weight:⟦값:굵기-600⟧;')), ty = '0px', ml = 'display:none'; const o = Object.assign(mkCell0(r, id), fx(id), crOf(r, id), { ms, ml, ty, pick: (e) => { if (e && (e.ctrlKey || e.metaKey) && o.lxGoOn && o.lxGoAct) return o.lxGoAct(e); return this.cellPick(e, r, id === -1 ? this.SPEC().tn : AT[id]); },   /* Ctrl(맥 ⌘)+클릭 = ↗와 같이 그 페이지로(대표 261221) */   /* 표 편집 모드에서 고친 칸 = 칸 왼쪽 파란 점(정보 탭과 같은 표시, 대표 261220) */ cs: this.csOn(r, id === -1 ? this.SPEC().tn : AT[id]) ? '1' : '', csp: this.csPairOn(r, id === -1 ? this.SPEC().tn : AT[id]) ? '1' : '', gk: (L >= 0 && gi && gi.gs) ? L + ':' + gi.gs[L] : '', gf: (L >= 0 && curFirst && curFirst[L]) ? '1' : '', gh: (L >= 0 && !expd && curFirst && !curFirst[L]) ? '1' : '', gx: expd ? '1' : '', gl: (L >= 0 && gi && gi.last && gi.last[L]) ? '1' : '' }); return this.ceCellE(this.lnkCell(o, r, id === -1 ? this.SPEC().tn : AT[id]), r, id === -1 ? this.SPEC().tn : AT[id]); };
    const onIt = items.filter((x) => x.r && this.sk(x.r) === act && S.aside !== false);   /* 묶음 이름을 줄마다 펼침 = 보조창에 연 줄의 묶음만 — 칸만 고른 때(보조창 닫힘)는 묶음마다 한 번 그대로 */ const onGs = CF.gr.map((g, L) => new Set(onIt.map((x) => x.gs && x.gs[L])));
    const sumOn = !!this.SPEC().sumTop && !chartTab && CF.vw.mode === 0 && items.length > 0;   /* 합계 줄(명세 sumTop): 머리 아래에 고정 */
    const VW = this.vWin(items.length, rowH, !gl.length && CF.vw.mode === 0 && !chartTab);   /* 합계 줄이 있어도 가상 스크롤 유지 — 합계 줄 높이는 vWin이 머리 높이에 더해 읽음 */
    // 그릴 칸 = 보이는 칸 + 꼬리표·상태처럼 글자 칸보다 키가 큰 칸(줄 높이를 정하므로 늘 그림 — 가로 스크롤해도 글자 위치 그대로)
    const r0 = items.length ? items[0].r : null, visW = !CWn.on ? vis : vis.filter((id, k) => (k >= CWn.a && k < CWn.b) || FZ.m[id] != null || (r0 && (() => { const c = mkCell0(r0, id); return !c.isX && !c.isN; })()));
    const trows0 = items.map(it => { const r = it.r, idx = data.indexOf(r); curIt = it; curFirst = it.first; curSpan = it.span; curK = it.k; curBg = (gl.length && it.gIdx % 2 === 1) ? '#F7F9FD' : '⟦값:회색-1|글자⟧'; const nL = gl.length, bar = 'none'; const cells = (it.k < VW.s || it.k >= VW.e) ? [] : visW.map(id => ({ ...mkCellX(r, id), gc: GC[id] })); return { isRow: true, ...this.csWhyRow(r), bar, lc: (nL && it !== items[0] && Array.isArray(it.first) && it.first.some(Boolean)) ? '#D3D1CA' : '⟦값:회색-2|글자⟧', ...(() => { const first0 = it === items[0]; const E = nL ? it.gs.filter((g, L) => onGs[L] && onGs[L].has(g)).length : 0; const dk = nL && !first0 ? it.first.findIndex(Boolean) : -1; let allx = 0, dx = 0; for (let L = 0; L < nL; L++) allx += WD[L]; if (dk >= 0) for (let L = 0; L < dk; L++) dx += WD[L]; const lx = E > 0 ? 0 : allx, lcol = '⟦값:회색-2|글자⟧'; const bi = [], bs = [], bp = []; const lay = (col, size, pos) => { bi.push('linear-gradient(' + col + ',' + col + ')'); bs.push(size); bp.push(pos); }; const st = (x) => (x <= 0 ? 0 : x); if (first0) lay(lcol, '100% 1px', '0 0'); else if (dk >= 0) { lay(['#D3D1CA', '#D3D1CA', '#D3D1CA'][dk] || '#D3D1CA', 'calc(100% - ' + st(dx) + 'px) 1px', st(dx) + 'px 0'); if (E > 0 && dx > 0) lay(lcol, dx + 'px 1px', '0 0'); } else lay(lcol, 'calc(100% - ' + st(lx) + 'px) 1px', st(lx) + 'px 0'); return { bi: bi.join(','), br: bi.map(() => 'no-repeat').join(','), bs: bs.join(','), bp: bp.join(',') }; })(), act: act === this.sk(r) && !S.cs, name: r.name, fl: r.nid && (r.nid === S.flashNid || (S.flashSet || {})[r.nid]) ? '1' : '0', bg: nL && it.gIdx % 2 === 1 ? '#F7F9FD' : '⟦값:회색-1|글자⟧', hop: this._holdOut && this.sk(r) === this._holdOut ? '0.5' : '1', bgv: (r.nid && (r.nid === S.flashNid || (S.flashSet || {})[r.nid])) ? '#F1F4FB' : 'var(--hb,' + (nL && it.gIdx % 2 === 1 ? '#F7F9FD' : '⟦값:회색-1|글자⟧') + ')', pick: (e) => { if (this._noClick) return; if (this.state.nwId && r.nid !== this.state.nwId) this.HK().endNew(); const mod = !!(e && (e.shiftKey || e.ctrlKey || e.metaKey));   /* 줄 여러 개 고르기는 두지 않음(대표 261221 표-체크-없음) — Shift · Ctrl 누름은 칸 범위 고름만 */ const ck = this._csKeep, keep = mod || ck; this._csKeep = false; const op0 = this.state.aside !== false && !this.state.none; if (ck && op0) this.setState({ mm: null });   /* 칸 누름 = 고름만 — 열린 보조창은 그 줄 그대로(Q8, 대표 261221) */ else this.setState({ row: idx, none: false, aside: keep ? op0 : true, mm: null }); }, cells, ...this.rowExtra(r) }; });
    items.forEach((it, i) => { it.tr = trows0[i]; }); const trows = VW.on ? trows0.slice(VW.s, VW.e) : trows0;
    const tcols = visW.map(id => ({ ...this.colMk(id === -1 ? this.SPEC().tn : AT[id], (this._flat || [])[0]), id, gc: GC[id], label: id === -1 ? (this.SPEC().tnShow || this.SPEC().tn) : AT[id] + this.unitHead(AT[id]), ink: drag === id ? '⟦값:회색-9|글자⟧' : '⟦값:회색-6|글자⟧', bg: (drag === id ? '⟦값:강조-연한바탕⟧' : (FZ.m[id] != null ? '⟦값:회색-1⟧' : 'transparent')) + (FZ.m[id] != null ? fx(id).fzH : ''), down: this.colDown(id), rsDown: this.colResize(id), rsBg: S.colRs === id ? '⟦값:강조⟧' : '⟦값:회색-3|글자⟧', ...fx(id), zi: (S.hm === id && drag == null) ? 8 : (FZ.m[id] != null ? Math.max(4, fx(id).zi) : fx(id).zi), menu: S.hm === id && drag == null, hmItems: this.hmItems(id), stop: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); } }));
    this._flat = items.map((it) => it.r); this._data = data; this._csCols = vis.map((id) => (id === -1 ? this.SPEC().tn : AT[id])); this._csIds = vis; { let x0 = 0; const M = {}; vis.forEach((id) => { const w = this.cw(CF, id); M[id === -1 ? this.SPEC().tn : AT[id]] = [x0, w]; x0 += w; }); this._csX = M; } this.initKeys();
    const sumCells = !sumOn ? [] : visW.map((id) => { const c = id === -1 ? null : (this.COLS().find((x) => x.name === AT[id]) || (this.SPEC().xcols || []).find((x) => x.name === AT[id])); let t = ''; if (id === -1) t = '합계'; else if (this.propSum(c)) { const sm = flat.reduce((a, r) => a + (this.numVal(r, AT[id]) || 0), 0), un = typeof c.numUnit === 'string' ? c.numUnit : ''; t = un === '원' ? this.wonText(sm, { unit: false }) : Math.round(sm * 100) / 100 === sm ? sm.toLocaleString('ko-KR') + un : (Math.round(sm * 100) / 100).toLocaleString('ko-KR') + un; } return { id, gc: GC[id], t }; });   /* 숫자 열(type num)의 보이는 줄 합계 · numUnit이 있으면 쉼표 + 단위(열 sum:false = 빼기) */
    return { shown: flat, items, count: chartTab ? '' : (this.cntNote() ? '전체 ' : '') + flat.length + this.SPEC().unit + this.cntNote(), vals: { colsOn: !!S.chm, colsOnS: S.chm ? '1' : '0', colsStop: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); },
      colsTog: (e) => { if (e && e.stopPropagation) e.stopPropagation(); const o = !this.state.chm; this.setState({ chm: o, hm: null });
        if (o && typeof window !== 'undefined') { if (this._away2) window.removeEventListener('pointerdown', this._away2, true); this._away2 = (ev) => { const t = ev && ev.target; if (t && t.closest && t.closest('[data-hm]')) return; window.removeEventListener('pointerdown', this._away2, true); this._away2 = null; this.setState({ chm: false }); }; window.addEventListener('pointerdown', this._away2, true); } },
      colsHideAll: () => this.setCfg({ onE: CF.onE.map(() => false) }, {}), colsShowAll: () => this.setCfg({ onE: CF.onE.map(() => true) }, {}),
      colsList: (CF.ordE || []).map((id) => { const on = id === -1 || !!CF.onE[id], lock = id === -1; return { label: id === -1 ? this.SPEC().tn : AT[id], sub: lock ? '항상 표시' : '', ink: on ? '⟦값:회색-9|글자⟧' : '⟦값:회색-4|글자⟧', d: on ? 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z' : 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 3l18 18', pick: () => { if (lock) return; const onE = CF.onE.slice(); onE[id] = !on; this.setCfg({ onE }, {}); } }; }),
      scrR: (e) => this.scrBy(e, 1), scrL: (e) => this.scrBy(e, -1), frzOn: FZ.on ? '1' : '', csRV: this.csRingV(), sumOn, sumCells, tcols, trows, vTop: VW.vTop, vBot: VW.vBot, tblOn: !chartTab && CF.vw.mode === 0, cardsOn: !chartTab && (CF.vw.mode === 1 || CF.vw.mode === 2 || CF.vw.mode === 8),   /* 카드 · 목록은 같은 카드 자료 */ chartTab, rhPad: pad, rhCS: 'padding-top:0;padding-bottom:0;align-self:stretch;display:flex;align-items:center;', rhCL: 'padding-top:0;padding-bottom:0;align-self:stretch;line-height:' + (rowH - 1) + 'px;',   /* 줄 높이에 맞춘 칸(선택 상자 = 줄 높이): 칩·점 칸 = 세로 가운데 맞춤, 글 칸 = 줄 높이 한 줄(말줄임 유지) */ rowH, rowW: 48 + vis.reduce((a, id) => a + (this.cw(CF, id)), 0), rowHs: rowH + "px", wrapWs: ws, hrZ: this.state.hm != null ? 8 : 6, /* 열 머리 메뉴가 열려 있으면 머리 줄을 오른쪽 끝 흐림 층(7) 위로 — 메뉴가 흐려지지 않게(대표 261208) */ gcols: vis.map(id => (this.cw(CF, id)) + 'px ').join('') + (typeof this.SPEC().rowBtns === 'function' && (this.SPEC().rowBtnsOn ? this.SPEC().rowBtnsOn.call(this) : true) ? ' 176px' : ' 48px'), nameRsDown: this.colResize(-1), nameRsBg: S.colRs === -1 ? '⟦값:강조⟧' : '⟦값:회색-3|글자⟧' } };
  }
  // 줄을 화면에 보이게: 그려져 있으면 그 줄로, 아직 안 그린 줄(큰 표)이면 그 자리로 스크롤 → 다음 프레임에 그려짐
  rowShow(sel, find, mid) {
    if (typeof document === 'undefined' || !document.querySelector) return; const el = document.querySelector(sel);
    if (el) { if (el.scrollIntoView) el.scrollIntoView({ block: mid ? 'center' : 'nearest' }); return; }
    const w = this._vw, b = document.querySelector('[data-tbxbox]'), i = (this._flat || []).findIndex(find); if (!w || !b || i < 0) return;
    const y = w.hh + i * w.rowH; if (y < b.scrollTop + w.hh) b.scrollTop = y - w.hh; else if (y + w.rowH > b.scrollTop + b.clientHeight) b.scrollTop = y + w.rowH - b.clientHeight;
  }
  domFitW(id) {   /* 화면에 그려진 그 열 칸들을 잘림 없이 늘어놓았을 때의 폭(가장 긴 것) — 줄 목록을 못 읽는 화면도 같은 길(대표 261217) */
    if (typeof document === 'undefined') return 0; let m = 0;
    if (!document.getElementById('fitm-css')) { const st = document.createElement('style'); st.id = 'fitm-css'; st.textContent = '.fitm,.fitm *{max-width:none!important;flex-shrink:0!important;overflow:visible!important;text-overflow:clip!important}'; document.head.appendChild(st); }
    document.querySelectorAll('.tbx-row [data-colid="' + id + '"]').forEach((c) => { const k = c.cloneNode(true); k.classList.add('fitm'); k.style.cssText += ';position:absolute;left:-99999px;top:0;width:max-content!important;min-width:0!important;visibility:hidden'; c.parentElement.appendChild(k); const w = k.getBoundingClientRect().width; k.remove(); if (w > m) m = w; });
    return Math.ceil(m) + 2; }
  colResize(id) {
    return (e) => {
      if (typeof window === 'undefined' || typeof document === 'undefined') return;
      if (e && e.stopPropagation) e.stopPropagation(); if (e && e.preventDefault) e.preventDefault();
      const nowT = Date.now(), last = this._lastRs;
      this._lastRs = { id, t: nowT };
      if (last && last.id === id && nowT - last.t < 450) { this._lastRs = null; const fw = Math.min(this.colMaxW(), Math.max(this.colMinW(id), this.fitW(id), this.domFitW(id))); this.setCfg({ colW: Object.assign({}, this.cfgOf().colW || {}, { [id]: fw }) }); return; }   /* 두 번 누르기 = 칸에서 가장 긴 글에 맞춤 · 열 이름보다 좁지 않게 · 약 30자(colMaxW)에서 끊고 …(대표 261217) */
      const th = e && e.currentTarget && e.currentTarget.parentElement; const x0 = e ? e.clientX : 0;
      const w0 = (this.cfgOf().colW || {})[id] || (id === -1 ? 180 : 0) || (th && th.getBoundingClientRect ? Math.round(th.getBoundingClientRect().width) : 160);
      this.setState({ colRs: id });
      const fmin = Math.min(this.colMaxW(), Math.max(this.colMinW(id), this.fitW(id), this.domFitW(id)));   /* 줄일 때 하한 = 두 번 누르기로 맞추는 폭(대표 261221) */
      const mv = (ev) => { const w = Math.max(fmin, Math.min(this.colMaxW(), Math.round(w0 + ev.clientX - x0))); this.setCfg({ colW: Object.assign({}, this.cfgOf().colW || {}, { [id]: w }) }); };
      const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); this.setState({ colRs: null }); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    };
  }
  colDown(id) {
    return (e) => {
      if (typeof window === 'undefined' || typeof document === 'undefined') return;
      if (e && e.preventDefault) e.preventDefault();
      const C = this.cfgOf(), vis = this.visOf(C), a = vis.indexOf(id); if (a < 0) return;
      const WD = vis.map((x) => this.cw(C, x)), pre = []; let acc = 0; WD.forEach((w) => { pre.push(acc); acc += w; });
      const total = acc, x0 = e ? e.clientX : 0, sc = this.scrollerOf(e && e.currentTarget), sc0 = sc ? sc.scrollLeft : 0; const FZd = this.frzOf(C, vis, WD, false), fzN = vis.filter((x) => FZd.m[x] != null).length, fzMe = FZd.m[id] != null, lo = fzN && !fzMe ? pre[fzN] - pre[a] : -pre[a];   /* 고정 열은 끌어 옮기지 않음 · 다른 열도 고정 구역 안으로 못 들어감(대표 261221) */
      let lastX = x0, live = true, b = a;
      const calc = () => { const sh = sc ? sc.scrollLeft - sc0 : 0, dx = Math.max(lo, Math.min(total - pre[a] - WD[a], lastX - x0 + sh)), c0 = pre[a] + dx + WD[a] / 2; b = vis.length - 1; for (let k = 0; k < vis.length; k++) if (c0 < pre[k] + WD[k]) { b = k; break; } this.setState({ colDx: dx, colB: b }); };
      this.setState({ colDrag: id, colDx: 0, colB: a, colSettle: false });
      let moved = false; const mv = (ev) => { lastX = ev.clientX; if (!fzMe && Math.abs(lastX - x0) > 3) moved = true; if (moved) calc(); };
      const tick = () => { if (!live) return; if (sc && sc.getBoundingClientRect) { const r = sc.getBoundingClientRect(), E = 56; let d = 0; if (lastX < r.left + E) d = -Math.ceil(18 * Math.min(1, (r.left + E - lastX) / E)); else if (lastX > r.right - E) d = Math.ceil(18 * Math.min(1, (lastX - (r.right - E)) / E)); if (d) { const b0 = sc.scrollLeft; sc.scrollLeft = b0 + d; if (sc.scrollLeft !== b0) calc(); } } if (typeof requestAnimationFrame !== 'undefined') requestAnimationFrame(tick); };
      if (typeof requestAnimationFrame !== 'undefined') requestAnimationFrame(tick);
      const up = () => {
        live = false; window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
        if (!moved) { this.setState({ colDrag: null, colSettle: false, colDx: 0, colB: 0, hm: this.state.hm === id ? null : id }); if (this._away) window.removeEventListener('pointerdown', this._away, true); this._away = (ev) => { const t = ev && ev.target; if (t && t.closest && t.closest('[data-hm],.tbx-hc')) return; window.removeEventListener('pointerdown', this._away, true); this._away = null; this.setState({ hm: null }); }; setTimeout(() => window.addEventListener('pointerdown', this._away, true), 0); return; }
        const left = b > a ? pre[b] + WD[b] - WD[a] : pre[b], fin = b === a ? 0 : left - pre[a];
        this.setState({ colSettle: true, colDx: fin });
        setTimeout(() => {
          const Cn = this.cfgOf(), ord = Cn.ordE.slice(), aa = ord.indexOf(id), bb = ord.indexOf(vis[b]);
          const clr = { colDrag: null, colSettle: false, colDx: 0, colB: 0 };
          if (b !== a) { ord.splice(aa, 1); ord.splice(bb, 0, id); this.setCfg({ ordE: ord }, clr); } else this.setState(clr);
        }, 170);
      };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    };
  }
  // ── 저장 선언 store · 상태 규칙 derive / status (2-1-35, 대표 261213 "부품에 집중") — 규격 = 장 C-P46 ──
  /* 명세 store = { key, wrap?, seed?, undoKey?, readAlso?, mask?, srv? } — 화면 몫 저장(localStorage 줄 배열) 한 길. 명세 rows: () => this.stoRows() 한 줄로 읽고,
     알림(notice)은 noticeHook이 없는 화면이면 자동으로 stoNotice를 거쳐 휴지통 · 복제 · 고침 · 추가 대기분을 저장에 옮기고 되돌리기 꾸러미(undoKey)에 바뀌기 전 목록을 실음.
     key = 저장 열쇠(글) · wrap = 저장이 { L: […] } 꼴이면 'L'(다른 칸은 그대로 둠) · seed = 열쇠가 비었을 때 처음 채울 예시 줄(배열 | 함수) — 서버(?srv=1)에서는 안 씀
     undoKey = 되돌리기 꾸러미 열쇠 '__' + 두 글자 · readAlso = 열쇠가 비었을 때 한 번 이어받을 옛 열쇠 글 배열 | 줄 배열을 돌려주는 함수(그 뒤엔 새 열쇠만 읽음)
     mask = 읽을 때 가림 — { fields: ['칸', …], roles: ['강사', …], keep: 4 }(그 역할이면 글 끝 keep자만 남기고 *로) | (줄, 맥락) => 줄. 저장은 원본 그대로
     srv = { row: (서버 줄, 맥락, i) => 줄, slice?, watch?, ro?: '글' } — 서버 모드(srvOn)면 서버 보기에서 읽은 줄을 줄 모양으로 바꿔 씀(저장 · 예시 안 읽음). 읽기 전용 이유 글 ro는 명세 perm: this.stoPerm()
     저장 줄 = 표 줄 모양 그대로(칸 이름은 줄 칸 — 계산 값은 cols[].derive · status가 맡음). 줄 열쇠 = nid | k0 | id */
  stoSpec() { const P = this.SPEC(); return (P && P.store) || null; }
  stoRole() { try { if (typeof this.role === 'function') return String(this.role() || ''); return (localStorage.getItem('hada-v3-role') || '').trim() || '원장'; } catch (e) { return '원장'; } }
  stoDate(v) { const m = /(\d{4})\D(\d{1,2})\D(\d{1,2})/.exec(String(v == null ? '' : v)); return m ? m[1] + '-' + String(+m[2]).padStart(2, '0') + '-' + String(+m[3]).padStart(2, '0') : ''; }   /* 2026.12.9 · 2026-12-09 · 2026-12-09T10:00 → 2026-12-09(못 읽으면 빈 글) */
  stoCtx() { return { today: this.today(), role: this.stoRole(), date: (v) => this.stoDate(v), days: (a, b) => { const p = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(this.stoDate(v)); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000 : null; }, x = p(a), y = p(b); return x == null || y == null ? null : Math.round(y - x); }, ls: (k) => { try { const a = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }, scr: (id) => this.scrRows(id), rows: () => this.rows(this.state.stab || 0) }; }
  stoRow(x, i) { return x && (x.nid || x.k0) ? x : Object.assign({}, x, { k0: String(x && x.id != null ? x.id : 'i' + i) }); }
  stoParse(t, W) { let v = null; try { v = JSON.parse(t); } catch (e) { return null; } if (W) v = v && v[W]; return Array.isArray(v) ? v : null; }
  stoL(S) {
    S = S || this.stoSpec(); if (!S || !S.key) return [];
    let t = null; try { t = localStorage.getItem(S.key); } catch (e) { t = null; }
    if (t != null) return this.stoParse(t, S.wrap) || [];
    let L = null; const RA = typeof S.readAlso === 'function' ? S.readAlso.call(this) : S.readAlso;   /* 열쇠가 비었음 → 옛 열쇠 한 번 이어받기 → 없으면 예시 */
    if (Array.isArray(RA) && RA.length && typeof RA[0] === 'object') L = RA.slice(); else [].concat(RA || []).forEach((k) => { if (!L && typeof k === 'string') { let u = null; try { u = localStorage.getItem(k); } catch (e) { u = null; } const g = u == null ? null : this.stoParse(u, S.wrap); if (g && g.length) L = g.slice(); } });
    if (!L) { const s = typeof S.seed === 'function' ? S.seed.call(this) : S.seed; L = Array.isArray(s) ? JSON.parse(JSON.stringify(s)) : []; }
    this.stoSave(L, S); return L;
  }
  stoSave(L, S) { S = S || this.stoSpec(); if (!S || !S.key) return false; if (this.stoSubK()[S.key]) return false;   /* 보조 저장 열쇠에는 화면 줄을 쓰지 않음(C-P46) */
    try { let o = L; if (S.wrap) { try { o = JSON.parse(localStorage.getItem(S.key) || '{}') || {}; } catch (e) { o = {}; } if (Array.isArray(o) || typeof o !== 'object') o = {}; o[S.wrap] = L; } localStorage.setItem(S.key, JSON.stringify(o)); } catch (e) { return false; } return true; }
  stoMask(r, M) {
    if (!M) return r; const T = this.stoCtx(); if (typeof M === 'function') return M.call(this, r, T) || r;
    if (M.roles && M.roles.indexOf(T.role) < 0) return r;
    const keep = M.keep == null ? 4 : +M.keep, o = Object.assign({}, r); (M.fields || []).forEach((k) => { const v = o[k]; if (v == null || v === '') return; const s = String(v), n = (s.match(/[0-9A-Za-z가-힣]/g) || []).length; let i = 0; o[k] = s.replace(/[0-9A-Za-z가-힣]/g, (c) => (++i > n - keep ? c : '*')); });
    return o;
  }
  stoSrv(S) { S = S || this.stoSpec(); return !!(S && S.srv && typeof this.srvOn === 'function' && this.srvOn()); }
  stoPerm() { const S = this.stoSpec(); if (!this.stoSrv(S)) return undefined; const why = S.srv.ro || '서버에 연결된 화면은 아직 읽기만 합니다', f = { v: '불가', why, go: null }; return { make: f, edit: f, trash: f }; }   /* 명세 perm: this.stoPerm() — 서버 모드에서만 읽기 전용(서버 32판 perm 꼴 그대로) */
  stoMerge(S) {   /* 저장 줄 + 아직 저장에 안 옮긴 대기분(추가 · 복제 · 고침 · 지움) — 마스크 전 */
    const X = this.state.lx || {}, del = X.del || {}, ED = X.ed || {};
    let D = this.stoL(S).map((x, i) => this.stoRow(x, i)); (X.add || []).forEach((a) => D.push(Object.assign({}, a))); this.dupFix(D, X);
    return D.filter((r) => !this.isDel(r, del)).map((r) => { const o = ED[this.rowKey(r)]; return o ? Object.assign({}, r, o) : r; });
  }
  stoRows() {
    const S = this.stoSpec(); if (!S) return [];
    if (this.stoSrv(S)) { const T = this.stoCtx(); return this.srvRows0().map((x, i) => S.srv.row.call(this, x, T, i)).filter(Boolean).map((r) => this.stoMask(r, S.mask)); }
    const U = S.undoKey ? this.undoTake(S.undoKey) : null; if (U) this.stoSave(U, S);   /* 되돌린 꾸러미 = 저장 전 목록을 그대로 다시 씀 */
    const D = this.stoMerge(S); return S.mask ? D.map((r) => this.stoMask(r, S.mask)) : D;
  }
  stoFlush(S) {   /* 대기분을 저장으로 옮김 → 바뀌기 전 목록(없으면 null). 작성 중(draft) 줄은 대기에 남김 */
    S = S || this.stoSpec(); if (!S || this.stoSrv(S)) return null;
    const X = this.state.lx || {}, add = X.add || [], dup = X.dup || [], del = X.del || {}, ED = X.ed || {};
    if (!add.length && !dup.length && !Object.keys(del).length && !Object.keys(ED).length) return null;
    const L0 = this.stoL(S); let D = L0.map((x, i) => this.stoRow(x, i)); add.forEach((a) => D.push(Object.assign({}, a))); this.dupFix(D, X);
    const out = [], keepAdd = [], keepEd = {}, seen = {}, now = Date.now().toString(36); let seq = 0;
    D.forEach((r) => { const k = this.rowKey(r); seen[k] = 1; if (this.isDel(r, del)) return; const o = ED[k]; let x = o ? Object.assign({}, r, o) : r;
      if (r.draft) { keepAdd.push(r); if (o) keepEd[k] = o; return; }
      if (String(r.k0 || '').indexOf('dup:') === 0) { const id = 'n-' + now + '-' + (++seq); x = Object.assign({}, x); delete x.k0; x.nid = id; if ('id' in x) x.id = id; }
      out.push(x); });
    Object.keys(ED).forEach((k) => { if (!seen[k]) keepEd[k] = ED[k]; });
    this.stoSave(out, S); this.state.lx = Object.assign({}, X, { add: keepAdd, dup: [], del: {}, ed: keepEd }); return L0;
  }
  /* 보조 저장(C-P46 sub, 261214) — 줄 모양이 아닌 꾸러미(과제 × 학생 제출 · 테스트 × 학생 점수). 화면 줄 저장(store.key)과 따로: stoFlush · stoNotice가 절대 건드리지 않음.
     stoSubRead(열쇠, 되돌리기 꾸러미?) · stoSubSave(열쇠, 목록) · stoSubPut(열쇠, idF, 줄 열쇠, 학생, 기록 | null, 알림 글?, 되돌리기 꾸러미?) — 알림은 bare(코어 훅 안 거침)로 이 저장의 되돌리기만 실음.
     한 번 보조 저장으로 쓴 열쇠는 _stoSubK에 적어 두고, 화면 줄 저장(stoSave)이 같은 열쇠에 쓰려 하면 막음(줄 모양이 달라 망가짐) */
  stoSubK() { return this._stoSubK || (this._stoSubK = {}); }
  stoSubRead(k, uk) { this.stoSubK()[k] = 1; const U = uk && this.undoTake ? this.undoTake(uk) : null; if (U) Object.keys(U).forEach((kk) => { try { if (U[kk] == null) localStorage.removeItem(kk); else localStorage.setItem(kk, U[kk]); } catch (e) {} });
    try { const L = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
  stoSubSave(k, L) { this.stoSubK()[k] = 1; try { localStorage.setItem(k, JSON.stringify(Array.isArray(L) ? L : [])); } catch (e) {} this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); }
  stoSubPut(k, idF, key, n, rec, t, uk) { uk = uk || '__sb'; let raw0 = null; try { raw0 = localStorage.getItem(k); } catch (e) {}
    const L = this.stoSubRead(k, uk).filter((x) => !(String(x[idF]) === String(key) && x.stu === n)); if (rec) L.push(Object.assign({ [idF]: key, stu: n }, rec)); this.stoSubSave(k, L);
    if (this.notice) { const P = this.undoPut ? this.undoPut(JSON.parse(JSON.stringify(this.state.lx || {})), uk, { [k]: raw0 }) : null; this.notice(t || (n + ' · 저장했습니다'), P ? P.undo : null, undefined, true); } }
  stoNotice(t, undo) { const S = this.stoSpec(); if (!S || !S.undoKey) return null; return this.undoPut(undo, S.undoKey, this.stoFlush(S)); }   /* core notice가 noticeHook 없는 화면에서 부름 */
  stoPut(L, t, after) { const S = this.stoSpec(); if (!S) return; const before = this.undoPut(JSON.parse(JSON.stringify(this.state.lx || {})), S.undoKey || '__st', this.stoL(S)); this.stoSave(L, S); this.setState(Object.assign({ stoRev: (this.state.stoRev || 0) + 1 }, after || {})); this.notice(t, before ? before.undo : null); }   /* 화면이 저장을 바로 바꿀 때: 바뀌기 전 목록을 꾸러미에 싣고 알림 */
  /* 칸 계산 derive(cols[].derive) — 칸 명세에 get이 없고 derive: (줄, 맥락) => 값이면 get으로 만들고(오류 = 빈 글) 읽기 전용(ro)으로. 맥락 = stoCtx() { today · role · date(글) · days(a, b) · ls(열쇠) · scr(메뉴 id) · rows() } */
  drvCols(C) { if (!C || !C.forEach) return C; this.decCols(C); C.forEach((c) => { if (c && typeof c.derive === 'function' && !c.get) { const f = c.derive; c.get = (r) => { let v; try { v = f.call(this, r, this.stoCtx()); } catch (e) { v = ''; } return v == null ? '' : v; }; if (c.ro === undefined) c.ro = true; } }); return C; }
  /* 상태 규칙 status(명세 맨 위): byDate = { from, to?, single?, before, during, after, none? } — 날짜로 줄 status를 정함(from > 오늘 = before · 끝 < 오늘 = after · 그 밖 during, 끝 = to, 없고 single이면 from, 둘 다 비면 none ?? during)
     map = { from?: '칸' | 줄=>값(기본 status), to: { 원래값: 화면 값 }, other?: 글 } — 값 이름 바꾸기(서버 값 → 화면 값). byDate 뒤에 map. 규칙이 없는 화면은 줄 그대로 */
  stApply(R) {
    const P = this.SPEC(), st = P && P.status; if (!st || !R || !R.map || !(st.byDate || st.map)) return R;
    const B = st.byDate, M = st.map, T = this.today(), get = (r, f) => { if (typeof f === 'function') { try { return f.call(this, r); } catch (e) { return ''; } } if (r[f] != null) return r[f]; try { return this.attrText ? this.attrText(r, f) : ''; } catch (e) { return ''; } };
    return R.map((r) => { if (!r || r.draft) return r; let s = r.status;
      if (B) { const a = this.stoDate(get(r, B.from)), b = B.to ? this.stoDate(get(r, B.to)) : '', e = b || (B.single ? a : ''); s = a && a > T ? B.before : (e && e < T ? B.after : (!a && !b && B.none != null ? B.none : B.during)); }
      if (M) { const v = M.from ? get(r, M.from) : s; s = Object.prototype.hasOwnProperty.call(M.to || {}, v) ? M.to[v] : (M.other != null ? M.other : v); }
      return s === r.status ? r : Object.assign({}, r, { status: s }); });
  }
  /* ── 명세 선언 부품 (2-1-37, 대표 261213 "부품에 집중") ──
     ⑤ add:{ defaults, open, msg } · edit:{ cols, validate, msg }  ⑥ cols[].opts = { list?, refSrc, group, other? }  ⑦ cols[].type:'range' { from, to, st, et }
     새 키가 없는 화면은 동작 그대로. 코어는 훅 몇 줄(addNew · edXOf · addTip · optGroup)만 이 이름들을 부름. */
  /* ⑤ 추가 — defaults: 객체 | () => 객체(새 줄 처음 값, 칸 키 → 값. 명세 hooks.newRow와 합침) · open: 함수 (처음 값) => 화면이 추가를 맡음(hooks.addRow와 같은 자리) | 'aside'(기본, 보조창 새 줄) · msg: 글 = [+ 추가] 단추 설명(addTip와 같은 자리) */
  decAdd() { const P = this.SPEC(); return (P && P.add) || null; }
  decDefs() { const A = this.decAdd(), H = this.HK() || {}, d = A && A.defaults; let x = {}; try { x = typeof d === 'function' ? d.call(this) : d; } catch (e) { x = {}; } return Object.assign({}, H.newRow ? H.newRow() : {}, x || {}); }
  /* ── 새로 추가 모듈(③-04 · 대표 261214 '공용 구조로'): 선언 add:{ ways, no, go, open, defaults, msg } 하나가 옛 noBulk · noAdd · addGo · hooks.bkOpen(아니오 글)을 덮음.
       ways = '한 개' | ['한 개', '여러 개', '찾아서'] (쓸 길만, 없으면 지금처럼 — 여러 개는 명세 noBulk가 끔) · no = 이 메뉴는 못 만드는 이유 글 · go = { menu: [묶음, 메뉴], label } 만드는 곳 단추.
       addNorm(P?) → { ways | null, no, go } (옛 이름은 뒤로 물려 읽음) · addWay(길) → 그 길이 열려 있나 */
  addNorm(P0) { const P = P0 || (this.roSpec ? this.roSpec(this.SPEC()) : this.SPEC()) || {}, A = P.add || {};   /* 읽기 전용 선언(readOnly.only 'add')도 같은 길로 — 추가 막힘 판정 = 여기 한 곳(permOf · calAddOk가 이걸 읽음) */ return { ways: A.ways == null ? null : [].concat(A.ways), no: A.no != null ? A.no : P.noAdd, go: A.go != null ? A.go : P.addGo, lookup: A.lookup && typeof A.lookup.find === 'function' ? A.lookup : null }; }
  /* 같은 학생 찾기(add.lookup, 조립 요청 261214): add:{ lookup:{ min:2, find(q) → 줄[] | Promise, title, line(x) → { t, s, top }, pick(x), newText } } — 새 줄 이름 칸에 min자 이상 적히면 find를 불러 이름 칸 아래 후보 목록을 띄움(값 → aside-lib v.ah.lk*). 후보를 누르면 pick(x). 목록이 떠 있어도 '새 학생으로 저장'은 막지 않음(목록을 닫기만 — addLkHide). find · pick 본문은 화면(조립)이 채움. */
  addLkVals(q0) { const L = this.addNorm().lookup, off = { lkOn: false, lkTitle: '', lkBusy: false, lkL: [], lkNewT: '', lkNew: () => {} }; if (!L) return off;
    const q = String(q0 == null ? '' : q0).trim(); if ([...q].length < (L.min || 2)) return off;
    const C = this._lkC = this._lkC || {}; if (C.q !== q) { C.q = q; C.res = []; C.busy = false; C.hide = false; let x; try { x = L.find.call(this, q); } catch (e) { x = []; }
      if (x && typeof x.then === 'function') { C.busy = true; const done = (a) => { if (this._lkC.q !== q) return; this._lkC.res = Array.isArray(a) ? a : []; this._lkC.busy = false; this.setState({ lkT: Date.now() }); }; x.then(done, () => done([])); } else C.res = Array.isArray(x) ? x : []; }
    if (C.hide || (!C.busy && !C.res.length)) return off;
    const ln = (x) => { let o = {}; try { o = (typeof L.line === 'function' ? L.line.call(this, x) : null) || {}; } catch (e) { o = {}; } return o; };
    return Object.assign(off, { lkOn: true, lkBusy: C.busy, lkTitle: L.title || '같은 학생이 있나요?', lkNewT: L.newText || '새 학생으로 저장', lkNew: () => this.addLkHide(),
      lkL: C.res.map((x) => { const o = ln(x); return { t: o.t || '', s: o.s || '', top: o.top || '', topOn: !!o.top, pick: () => { this.addLkHide(); if (typeof L.pick === 'function') L.pick.call(this, x); } }; }) });
  }
  addLkHide() { if (this._lkC) this._lkC.hide = true; this.setState({ lkT: Date.now() }); }
  addWay(w) { const N = this.addNorm(); if (N.ways) return N.ways.indexOf(w) >= 0; return w === '여러 개' ? !(this.SPEC() || {}).noBulk : true; }
  decOpen() { const A = this.decAdd(), H = this.HK() || {}; return H.addRow || (A && typeof A.open === 'function' ? A.open.bind(this) : null); }
  /* 고침 — cols: 이 표에서 고칠 수 있는 칸 이름 목록(없으면 전부, 목록 밖 칸은 읽기 전용) · validate: (줄, 바뀐 값, { k, a, v, by }) => 막는 글 | '' (rowCheck와 같은 자리, 화면 rowCheck 뒤) · msg: 글 = 목록 밖 칸을 눌렀을 때 이유(기본 '이 칸은 여기서 고치지 않습니다') */
  decEdit() { const P = this.SPEC(); return (P && P.edit) || null; }
  decEditNo(name) { const E = this.decEdit(); if (!E || !Array.isArray(E.cols) || !name || E.cols.indexOf(name) >= 0) return null; return typeof E.msg === 'string' && E.msg ? E.msg : '이 칸은 여기서 고치지 않습니다'; }
  decValidate(r, next, at) { const E = this.decEdit(); if (!E || typeof E.validate !== 'function') return ''; try { return E.validate.call(this, r, next, at || {}) || ''; } catch (e) { return ''; } }
  /* ⑥ 옵션 목록 읽기 — cols[].opts 가 배열 · 함수가 아니라 객체면: { list?: [값…] | () => […], refSrc?: { scr: '메뉴 id', col: '칸 이름', group?: '칸 이름', on?: (줄) => 참거짓 } | { rows: () => [[값, 묶음]…] }, group?: '칸 이름' | (값) => 묶음 이름, other?: '묶음 없는 값의 머리(기본 그 밖)' }
     = 다른 화면 목록(scrRows)이나 화면이 준 줄에서 값을 읽어 고르기 목록으로 · 묶음 머리 한 줄(core optGroup) · 겹친 값은 한 번 · 표에 이미 적힌 값(목록 밖)은 끝에 '그 밖'은 안 더함(고른 값 보존은 칸 입력창 몫) */
  decRef(D) { const R = D.refSrc; if (!R) return []; const t = Date.now(), C = this._decRC || (this._decRC = {}), id = R.scr ? 's:' + R.scr + ':' + R.col + ':' + (R.group || '') : null; if (id && C[id] && t - C[id].t < 400) return C[id].v;
    let L = []; try { if (R.scr) L = this.scrRows(R.scr).filter((x) => (typeof R.on === 'function' ? R.on.call(this, x) : true)).map((x) => [String(x[R.col] == null ? '' : x[R.col]), R.group ? String(x[R.group] == null ? '' : x[R.group]) : '']); else if (typeof R.rows === 'function') L = (R.rows.call(this) || []).map((x) => (Array.isArray(x) ? [String(x[0]), x[1] == null ? '' : String(x[1])] : [String(x), ''])); } catch (e) { L = []; }
    const seen = {}; L = L.filter((x) => x[0] && !seen[x[0]] && (seen[x[0]] = 1)); if (id) C[id] = { t, v: L }; return L; }
  decOptList(D) { const a = D.list == null ? [] : (typeof D.list === 'function' ? D.list.call(this) : D.list); return (a || []).map(String).concat(this.decRef(D).map((x) => x[0]).filter((v) => (a || []).map(String).indexOf(v) < 0)); }
  optGrpDecl(a, x) { const c = (this.COLS() || []).find((q) => q && q.name === a && q._optsDecl); if (!c) return ''; const D = c._optsDecl, g = D.group; if (!g) { const r = this.decRef(D).find((q) => q[0] === String(x)); return r && r[1] ? r[1] : (r ? '' : ''); }
    if (typeof g === 'function') { let v = ''; try { v = g.call(this, x) || ''; } catch (e) { v = ''; } return v; }
    const r = this.decRef(D).find((q) => q[0] === String(x)); return r ? (r[1] || '') : (D.other != null ? D.other : '그 밖'); }
  /* ⑦ 기간 칸 — { name, type: 'range', from: '시작 칸 이름', to: '끝 칸 이름', st?: '시작 시각 칸', et?: '끝 시각 칸' } = 날짜 입력 부품 <hada-range> 한 칸으로 시작 ~ 끝(+시각)을 같이 고침. 값 글 '2026.12.12 15:00 ~ 2026.12.14 18:00'(끝이 없거나 같으면 앞 하나). 저장 = 각 칸의 set(줄, 글) 또는 편집 기록(ed[칸 key]) → edCommit 한 번 */
  rngCol(a) { return a ? (this.COLS() || []).find((c) => c && c.name === a && c.type === 'range' && c._rg) || null : null; }
  rngPart(r, nm) { if (!nm) return ''; const c = (this.COLS() || []).concat((this.SPEC().xcols || [])).find((q) => q && q.name === nm); if (!c) return ''; let v = ''; try { v = typeof c.get === 'function' ? c.get(r) : (c.key ? r[c.key] : ''); } catch (e) { v = ''; } return v == null ? '' : String(v).trim(); }
  rngDay(t) { const d = String(t || '').replace(/\D/g, ''); return d.length >= 8 ? d.slice(0, 4) + '.' + d.slice(4, 6) + '.' + d.slice(6, 8) : ''; }
  rngTime(t) { const m = String(t || '').match(/(\d{1,2}):(\d{2})/); return m ? ('0' + m[1]).slice(-2) + ':' + m[2] : ''; }
  rngText(R, r) { const s = this.rngDay(this.rngPart(r, R.from)), e = this.rngDay(this.rngPart(r, R.to)); if (!s) return ''; return this.rngJoin({ s, ts: R.st ? this.rngTime(this.rngPart(r, R.st)) : '', e, te: R.et ? this.rngTime(this.rngPart(r, R.et)) : '' }); }
  rngParse(t) { const p = String(t || '').split(/~|–/),   /* 일정 '일시' 글은 '10:00–11:00'(줄표)로 보여 줌 — 열었다 닫기만 해도 끝 시각이 사라지던 결함(261221) */  one = (x) => { const d = this.rngDay(x), m = String(x || '').match(/(\d{1,2}):(\d{2})/); return { d, t: m ? this.rngTime(x) : '' }; }, a = one(p[0]), b = p.length > 1 ? one(p[1]) : { d: '', t: '' }; return { s: a.d, ts: a.t, e: b.d || (a.d && b.t ? a.d : ''), te: b.t }; }
  rngCheck(R, v) { v = String(v == null ? '' : v).trim(); if (!v) return { v: '', err: '' }; const o = this.rngParse(v); if (!o.s) return { v, err: '시작 날짜를 적어 주세요 (예 2026.12.12)' }; const a = o.s + ' ' + (o.ts || '00:00'), b = (o.e || o.s) + ' ' + (o.te || (o.e ? '23:59' : o.ts || '23:59')); if (b < a) return { v, err: '끝이 시작보다 앞입니다' }; return { v: this.rngJoin(o), err: '' }; }
  rngJoin(o) { const e = o.e && o.e !== o.s ? o.e : '', a = o.s + (o.ts ? ' ' + o.ts : ''), b = (e ? e + (o.te ? ' ' + o.te : '') : (o.te || '')); return !b || b === a ? a : a + ' ~ ' + b; }
  rngSet(R, r, v) { const o = this.rngParse(v), L = (this.COLS() || []).concat(this.SPEC().xcols || []), by = (nm) => L.find((q) => q && q.name === nm), ed = this.HK().edBuild(r) || {}; let dirty = false;
    const put = (nm, val) => { const c = nm && by(nm); if (!c) return; if (typeof c.set === 'function') c.set(r, val); else if (c.key) { ed[c.key] = val; dirty = true; } };
    put(R.from, o.s); put(R.to, o.e && o.e !== o.s ? o.e : (o.e ? o.e : '')); if (R.st) put(R.st, o.ts); if (R.et) put(R.et, o.te);
    if (dirty) { this.setState({ ed, nwu: null }); this.HK().edCommit(); } }
  /* 칸 정리 한 곳 — COLS(j)가 부름(drvCols 뒤). 두 번 돌려도 같음 */
  decCols(C) { if (!C || !C.forEach) return C; C.forEach((c) => { if (!c) return; this.propFix(this.propDecl(c));   /* 속성 이름표 선언(prop) → 옛 칸 꼴 */
    const od = c._optsDecl ? null : Object.getOwnPropertyDescriptor(c, 'opts');   /* 읽기 함수(get)로 걸린 opts는 건드리지 않음 — COLS마다 옵션 목록을 다시 만들던 것(속도 261217) */
    if (od && !od.get && c.opts && typeof c.opts === 'object' && !Array.isArray(c.opts)) { const D = c.opts; c._optsDecl = D; c.opts = () => this.decOptList(D); }
    if (c.type === 'range' && !c._rg && c.from) { const R = { from: c.from, to: c.to, st: c.st, et: c.et }; c._rg = R; if (!c.get) c.get = (r) => this.rngText(R, r); if (typeof c.set !== 'function') c.set = (r, v) => this.rngSet(R, r, v); if (!c.ph) c.ph = '예: 2026.12.12 15:00 ~ 2026.12.14 18:00'; } });
    return C; }
  // ●표 칸
