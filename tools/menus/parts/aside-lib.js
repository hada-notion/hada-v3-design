  // ○보조창
  // ── 보조창 부품(대표 261212 블록 조립 1단계): 이 파일이 원본, Screens 의 이 구간은 assemble 이 만든 결과 ──
  //   보조창 머리 · 탭 · 값 줄(asideMake · asFdRows · asSecs · asDocMode) · 값 줄 직접 수정(ieGo · ieCommit · ieCancel · ieAwayOff) · 단추줄(asSendBtn — asBtns · asRun은 확인창 블록 confirm-lib.js) · 탭(asideTab) · 저장(asInSave).
  //   마크업(보조창 구역)은 ▼표:보조창 구역이 따로 가짐 — 이 블록은 JS 몫.
  /* 발송 판정(4-05 쪼갬, 261214): 받는 사람 · 경고 줄 · 막음 · 이미 발송 · 막힌 이유 — 확인창 모듈이 쓰는 판정. 단추 꼴(asSendBtn)은 보조창 몫 */
  sendJudge(s) {
    const T = this.today(), tail = (t) => { const d = String(t || '').replace(/\D/g, ''); return d ? '···' + d.slice(-4) : ''; }, LIM = s.max || 50, to0 = s.to || [], to = to0, over = 0, many = to0.length > LIM,   /* 6-05: 100건 넘어도 확인 창은 처음 한 번 — 전체를 100건씩 나눠 차례로 보냄(asRun이 한 건씩 차례로 돎) */ srcOf = (x) => String(x.source || s.source || ''),
      nTel = to.filter((x) => !x.tel).length, one = to0.length === 1;
    const logs = this.sendLogRead().filter((x) => x.kind === s.kind && (x.state === '발송 완료' || x.state === '발송됨')), before = to.filter((x) => logs.some((l) => l.source === srcOf(x) && l.to === x.name)), last = logs.filter((l) => l.source === String(s.source || '')).pop();
    const off = s.off || (s.enabled === false ? '알림톡 설정이 꺼져 있음 — 설정 › 알림톡에서 켠 뒤 발송할 수 있습니다' : !to0.length ? '받는 사람이 없습니다' : (one || nTel === to.length) && nTel ? '연락처가 없는 학생 ' + nTel + '명' : !to.some((x) => (x.body != null && x.body !== '') || (s.body != null && s.body !== '')) ? '보낼 내용이 아직 비어 있습니다' : '');
    const test = s.test !== false, dd = (a) => (+a.slice(5, 7)) + '월 ' + (+a.slice(8, 10)) + '일';
    /* 경고 줄(발송 확인 창, P2): 받는 사람마다 자동 판단 — 연락처 없음 · 한마디 없음(그 사람 글도 공통 글도 비어 있음) · 이미 발송 · x.warn(부르는 쪽 글: 두 반 학생 등) · x.block(막음 사유 — 아예 안 보냄). okAlt = 경고 없는 사람만 보내는 두 번째 단추 */
    const hasBody = (x) => (x.body != null && x.body !== '') || (s.body != null && s.body !== ''), warnOf = (x) => [!x.tel ? '연락처 없음' : '', !hasBody(x) ? '한마디 없음' : '', before.indexOf(x) >= 0 ? '이미 보낸 적 있음' : '', x.warn || ''].filter(Boolean);
    const WL = []; to.forEach((x) => { if (x.block) WL.push({ who: x.name, why: '막음 — ' + x.block }); else { const w = warnOf(x); if (w.length) WL.push({ who: x.name, why: w.join(' · ') }); } });
    const SEND = to.filter((x) => !x.block), CLEAN = SEND.filter((x) => !warnOf(x).length), ALT = WL.length && CLEAN.length && CLEAN.length < SEND.length ? { t: '경고 줄 빼고 보내기 (' + CLEAN.length + '건)', items: CLEAN.map((x) => ({ key: srcOf(x) + '|' + x.name, name: x.name, x })) } : null;
    return { T, tail, LIM, to0, to, over, many, srcOf, nTel, one, logs, before, last, off, test, dd, hasBody, warnOf, WL, SEND, CLEAN, ALT };
  }
  /* 메시지 보내기(6-05, 261214): 학부모 메시지는 담당자가 [보내기]를 눌러야만 나간다. 예외 둘(확인 없이 바로) = 키오스크 등하원 알림 · 상담 신청 접수 안내 — 설정 › 알림 화면 문구(notif-extra.cjs) 그대로. 이 길(asSendBtn → asRun)은 늘 눌러야 하고 예외 둘은 이 길을 지나지 않는다 */
  sendAutoKinds() { return ['등하원 알림', '상담 신청 접수 안내']; }
  sendAutoOk(kind) { return this.sendAutoKinds().indexOf(kind) >= 0; }
  sendRole() { try { return window.hadaRole ? window.hadaRole.role() : ((localStorage.getItem('hada-v3-role') || '').trim() || '원장'); } catch (e) { return '원장'; } }
  sendRoleOk() { const R = this.sendRole(); return R === '원장' || R === '실장'; }   /* 서버 기준(발송 = 원장 · 실장). permOf에 send 키가 생기면 그쪽을 읽도록 바꿈 */
  sendOffLine() { return '설정 › 알림에서 켜면 보낼 수 있습니다 →'; }   /* 스위치 꺼짐 한 줄(단추는 숨김) */
  asSendBtn(s) {
    const { T, tail, LIM, to0, to, over, many, srcOf, nTel, before, last, off, test, dd, WL, SEND, ALT } = this.sendJudge(s);
    /* 6-05: 알림 구분 스위치가 꺼져 있으면 단추를 숨기고 한 줄만(흐리게 두지 않음). 보낼 사람 · 연락처 같은 그때그때 이유는 지금처럼 흐림 + 이유 */
    const noRole = !this.sendRoleOk(), hide = (s.enabled === false && !s.off) || noRole;
    return { id: 'send', kind: '학부모 발송', hide, hideMsg: noRole ? '보내기는 원장 · 실장만 할 수 있습니다' : hide ? this.sendOffLine() : '', t: s.label || (last || (before.length === to.length && before.length) ? '다시 보내기' : '알림톡 보내기'), tone: 'primary', off, msg: last ? '마지막 보낸 때 ' + dd(last.at) : '',
      confirm: { kind: '학부모 발송', sendKind: s.kind, title: s.kind + ' 게시', whoT: '받는 사람 ' + to0.length + '명' + (nTel && to.length > 1 ? ' · 연락처 없음 ' + nTel + '명(실패로 표시)' : ''), who: to0.map((x) => x.name + (x.tel ? ' (' + tail(x.tel) + ')' : '')),
        bodyT: to.length > 1 ? '보낼 내용 (첫 건 미리보기 · 학부모에게 보이는 그대로)' : '보낼 내용 (학부모에게 보이는 그대로)', body: s.body != null && s.body !== '' ? s.body : ((to[0] || {}).body || ''), okT: SEND.length > 1 ? SEND.length + '건 보내기' : '보내기', test,
        warn: many ? '총 ' + to0.length + '건입니다 — ' + LIM + '건씩 나눠 차례로 보냅니다(확인은 이번 한 번만).' : '',
        warnList: WL, okAlt: ALT,
        items: SEND.map((x) => ({ key: srcOf(x) + '|' + x.name, name: x.name, x })).concat(s.skipRows ? to.filter((x) => x.block).map((x) => ({ key: srcOf(x) + '|' + x.name, name: x.name, x, skipWhy: x.block })) : []),   /* skipRows(흐름 12): 막은 건도 결과 줄에 '건너뜀 · 사유'로 보임(기본은 줄에 안 넣음) */
        each: (it, ctx) => (it.skipWhy ? { skip: true, why: it.skipWhy } : s.sendOne ? s.sendOne(it.x, ctx) : it.x.tel ? { ok: true, res: test ? '시험 · 발송하지 않음' : '' } : { ok: false, why: '연락처 없음' }),   /* 시험 모드(기본): 실제로 안 보냄 — 연락처 없으면 그 건만 실패. 실제 연결은 sendOne(받는 사람) => { ok, why } 로 */
        done: (res, okIt, ctx) => { this.sendLogAdd(okIt.map((it) => ({ at: T, kind: s.kind, to: it.name, source: srcOf(it.x), state: '발송 완료', test, by: (ctx && ctx.by) || '', req: (ctx && ctx.req) || '' }))); if (s.onSent) s.onSent(Object.assign({}, res, { sent: okIt.map((it) => it.x) })); } } };
  }
  // 보조창 머리 상태 배지: 제목 + 간격 + 배지 전체가 한 줄에 들어가면 전체, 아니면 원(점)만 — 중간 크기 없음(대표 261210)
  asideTab(r, i) { const k = this.rows().findIndex((x) => this.sk(x) === this.sk(r)); this.setState(Object.assign({ aside: true, none: false, dtab: i }, k >= 0 ? { row: k } : {})); }   /* 개수 · 요약 칸 = 보조창 그 탭 입구(규칙 '메뉴 검토 판단 기준' 4) */
  dotForm(v) { return v && !Array.isArray(v) && typeof v === 'object' && v.isC && v.cdot && !v.cbg ? v : null; }   /* 값 꼴 판정(화면 · 메뉴 id 아님): 점 꼴 = valMake('dot') { isC, text, cdot, cink } — 칩 꼴 [바탕, 글자] · { t, bg, ink }는 null */
  abFit() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('[data-abadge]').forEach((b) => {
      const row = b.parentNode, t = b.querySelector('[data-abt]'); if (!row || !t) return;
      const ti = row.querySelector('[data-ierow=name],[data-nw]');
      const pd = b.hasAttribute('data-abdot') ? '0' : '0 ⟦값:간격-기본⟧px'; t.style.display = ''; b.style.padding = pd; b.style.width = '';
      const need = b.offsetWidth, tw = ti ? ti.offsetWidth : 0;
      if (tw + 8 + need > row.clientWidth) { t.style.display = 'none'; b.style.padding = '0'; b.style.width = '24px'; }
      if (!b._abRO && typeof ResizeObserver !== 'undefined') { b._abRO = new ResizeObserver(() => requestAnimationFrame(() => this.abFit())); b._abRO.observe(row); }
    });
  }
  ieGo(id, g) {
    const S = this.state;
    if (id === 'name' && !S.nwId && this.HK().nameLock) return;   /* 이름이 다른 화면에서 계산돼 오는 줄(수강료 등) = 보조창 제목을 고치지 않음 — 고쳐도 저장할 곳이 없음 */
    { const now = Date.now(), dbl = !g && this._ieLast && this._ieLast.id === id && now - this._ieLast.t < 450; this._ieLast = { id, t: now };   /* 표 보기 = 보조창 칸 두 번 누름 → 칸 입력창(목록 · 달력까지)을 보조창 그 줄 위에 엶(261211) — 표는 같은 칸 고름 — 한 번 누름은 그 칸 고르기(261210 대표 '보조창에서는 날짜 입력이 막혀 있어') */
      if (dbl && !S.nwId && ((this.cfgOf().vw || {}).mode ?? 0) === 0 && typeof document !== 'undefined') { const r1 = this.rows()[S.row] || this._sel0, a1 = r1 ? this.lnkCol(r1, id) : null; if (r1 && a1 && (!S.ce || S.ce.ghost) && typeof setTimeout !== 'undefined') { if (S.ie) this.ieCancel(); this.setState({ cs: { rk: r1.name, a: a1, key: this.sk(r1) } }); setTimeout(() => { const el = document.querySelector('[data-cs="1"]'); if (!el) return; const el2 = document.querySelector('[data-cs="1"]') || el, av = document.querySelector('aside [data-ierow="' + (typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(String(id)) : id) + '"] > div > span'), ev = { currentTarget: el2, target: el2, anchor: av, stopPropagation() {}, preventDefault() {} };   /* 입력창 자리 = 보조창 그 줄(대표 261211 '보조창에서 두 번 눌러도 입력창이 안 열려') — 표는 같은 칸만 골라 둠, 저장 길은 표 칸과 같음 */ if (this.ceOpen(ev, r1, a1)) { let m = 0; const up = () => { const i = document.querySelector('input[data-ce]'); if (i && this.state.ce && !this.state.ce.ghost) { i.focus(); if (i.select) i.select(); this.ceCalUp(i); } else if (m++ < 20) setTimeout(up, 25); }; setTimeout(up, 0); } }, 60); return; } } }   /* 누름 처리가 다 끝난 뒤 염(같은 누름의 바깥 누름 처리가 바로 닫지 않게) */
    /* 표가 아닌 보기(피드 · 목록 · 카드…)에서 보조창 칸을 누르면: 고르는 칸(선택 · 날짜 · 시각 · 직원 · 학생)은 표 칸 편집과 같은 선택창을 그 줄 자리에 엶(대표 261211 상담 검수 — 글자 입력창만 떴음), 글 · 숫자 칸은 지금의 바로 수정 */
    if (!g && !S.nwId && ((this.cfgOf().vw || {}).mode ?? 0) !== 0 && typeof document !== 'undefined' && typeof setTimeout !== 'undefined') { const r1 = this.rows()[S.row] || this._sel0, a1 = r1 ? this.lnkCol(r1, id) : null, ty1 = a1 ? this.fType(a1) : '';
      if (r1 && a1 && (this.ceIsSel(a1) || ty1 === 'date' || ty1 === 'time' || (() => { const c1 = (this.COLS() || []).find((x) => x.name === a1); return !!(c1 && typeof c1.opts === 'function'); })())) { if (S.ie) this.ieCancel(); const esc = (typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(String(id)) : id); setTimeout(() => { const av = document.querySelector('aside [data-ierow="' + esc + '"] > div > span') || document.querySelector('aside [data-ierow="' + esc + '"]'); if (!av) return; const ev = { currentTarget: av, target: av, anchor: av, stopPropagation() {}, preventDefault() {} };
        if (this.ceOpen(ev, r1, a1)) { let m = 0; const up = () => { const i = document.querySelector('input[data-ce]'); if (i && this.state.ce && !this.state.ce.ghost) { i.focus(); if (i.select) i.select(); this.ceCalUp(i); } else if (m++ < 20) setTimeout(up, 25); }; setTimeout(up, 0); } }, 0); return; } }
    if (S.ie === id && !g) return;
    if (!S.nwId) { const X = this.edXOf(this.rows()[S.row] || this._sel0, null, id); if (typeof X === 'string') { this.flash(X); return; } if (this.editNo() && X !== true) { this.flash(this.editNo()); return; } }   /* 수정 불가 = 보조창 칸도 입력칸 없음(예외 칸 edX는 위 ceOpen과 같음) */
    if (S.ie && S.ie !== id && !this.ieCommit()) return;
    const st = { ie: id };
    if (!this.state.nwId) { const r = this.rows()[this.state.row] || this._sel0; if (!r || !r.name) return; if (!this.state.ed || this.state.ed.key !== this.rowKey(r)) { st.ed = this.HK().edBuild(r); st.nwu = null; } }
    if (!this.state.nwId) { const r = this.rows()[this.state.row] || this._sel0, a = this.lnkCol(r, id), hid = !!a && a !== this.SPEC().tn && !this.visOf(this.cfgOf()).includes(this.AT().indexOf(a)), tbl = ((this.cfgOf().vw || {}).mode ?? 0) === 0; if (!tbl) st.cs = null; else if (a && !hid) st.cs = { rk: r.name, a, key: this.sk(r) }; else if (hid) { st.cs = null; this._hidRow = r; } if (this.state.ce && this.state.ce.ghost) st.ce = null; if (typeof clearTimeout !== 'undefined') clearTimeout(this._cgT); }   // 표 같은 칸을 고르고 보이게(대표 261208) · 표 숨은 입력창은 치움(스크롤 때 포커스를 가져가지 않게)
    this.setState(st); if (g) this.nwSet('ge', g); if (st.cs) this.csShow(0, 1); else if (this._hidRow) { const hr = this._hidRow; this._hidRow = null; if (typeof requestAnimationFrame !== 'undefined') requestAnimationFrame(() => this.rowShow('.tbx-row[data-rsk="' + this.sk(hr) + '"]', (x) => this.sk(x) === this.sk(hr), 1)); }   // 숨긴 열 = 칸은 안 고르고 줄만 가운데로
    const DDK = { school: 'school', grade: 'grade', src: 'src', 'gp:기타': 'rel', gender: 'gender', pr: 'pr' }, DD = Object.keys(DDK);
    if (DDK[id]) this.nwDdPop(DDK[id]);
    if (typeof window === 'undefined' || !window.addEventListener) return;
    this.ieAwayOff();
    this._ieAway = (ev) => { const x = ev && ev.target, cur = this.state.ie; if (!cur) { this.ieAwayOff(); return; } if (x && x.closest && x.closest('[data-ierow="' + cur + '"],[data-ddpop],[data-nwfoot],[role="dialog"]')) return;
      // 다른 칸 줄을 눌렀으면: 여기(누르기 전)서 닫으면 화면이 바뀌어 그 누르기가 사라짐(첫 클릭이 닫기로만 쓰임) — 누르기(ieGo)가 앞 칸을 닫게 두고, 그래도 열려 있으면 그때 닫음
      if (x && x.closest && x.closest('[data-ierow]')) { window.addEventListener('click', () => setTimeout(() => { if (this.state.ie === cur) this.ieCommit(); }, 0), { once: true, capture: true }); return; }
      this.ieCommit(); };
    // 입력칸에 커서: 화면이 늦게 그려지면(느린 기기) 몇 번 더 찾아봄 — 커서 없이 친 글자가 다른 곳(전체 선택 등)으로 가지 않게
    const fo = (n) => { if (this.state.ie !== id || DD.includes(id) || typeof document === 'undefined') return; const box = document.querySelector('[data-ierow="' + id + '"]'), el = box && (box.matches && box.matches('input') ? box : box.querySelector('input.nwi:not([data-ddq]),[data-dd],.nwc')); if (el && el.focus) { if (document.activeElement !== el) el.focus(); } else if (n < 6) setTimeout(() => fo(n + 1), 50); };
    setTimeout(() => { window.addEventListener('pointerdown', this._ieAway, true); fo(0); }, 40);
  }
  ieAwayOff() { if (this._ieAway && typeof window !== 'undefined') window.removeEventListener('pointerdown', this._ieAway, true); this._ieAway = null; }
  ieCommit() {
    const S = this.state, id = S.ie; if (!id) return true; const a = this.nwCur();
    if (id === 'name' && a && !String(a.name || '').trim()) { this.ieCancel(); return true; }
    const V = (id.indexOf('gp:') === 0 ? [[id, 'ph']] : null) || ({ bd: [['bd', 'bd']], sp: [['sp', 'ph']], gp: this.HK().GK().map((x) => ['gp:' + x, 'ph']), iq: [['iq', 'dt']], want: [['want', 'day']] })[id] || [];
    const err = {}; if (a) V.forEach(([k, kind]) => { const m = this.errOf(kind, this.nwVal(a, k)); if (m) err[k] = m; });
    if (Object.keys(err).length) { this.nwUp({ err }); const gk = Object.keys(err).find((k) => k.indexOf('gp:') === 0); if (gk) this.nwSet('ge', gk.slice(3)); return false; }
    this.ieAwayOff(); if (this.state.nwu && this.state.nwu.sp) this.nwDdPop(false);
    if (S.nwId) { this.setState({ ie: null }); return true; }
    if (S.ed && this.edDirty()) { this.setState({ ie: null }); this.edPut(this.rows()[S.row], S.ed, { by: 'aside' }); } else this.setState({ ed: null, nwu: null, ie: null });
    return true;
  }
  ieCancel() { this.ieAwayOff(); if (this.state.nwu && this.state.nwu.sp) this.nwDdPop(false); if (this.state.nwId) this.setState({ ie: null }); else this.setState({ ed: null, nwu: null, ie: null }); }
  asDocMode(DC, r, tab) {
    this._docShown = !!DC;   /* 보조창에 기록 칸이 보이면 글자 키는 표 칸에 쓰지 않음(_kd) */
    if (!DC) return { docView: false, docEdOn: false, docEmpty: false, docEdKey: () => {}, docEdit: () => {}, docSave: () => {}, docCancel: () => {}, docDraft: () => {} };
    let empty = true; try { const B = JSON.parse(DC.v || '[]'); empty = !(Array.isArray(B) && B.some((b) => String((b && (b.h || b.t2 || b.text)) || '').replace(/<[^>]*>/g, '').trim() || (b && b.t && !/^(p|h1|h2|h3|ul|ol|todo|quote|call)$/.test(b.t)))); } catch (e) { empty = !String(DC.v || '').trim(); }
    const key = this.rowKey(r) + ':' + (tab || ''), M = this._docDrafts || (this._docDrafts = {}), dr = M[key];
    const ed = !!dr || (this.state.docEd === key && this._docLive === key);   /* 편집 = 이 화면에서 누른 때 · 저장 안 한 글이 남은 때 */
    this._docKey = key; this._docDC = DC;   /* 단추 손잡이는 처음 그린 때 것이 남을 수 있어 지금 줄 · 칸을 this에서 읽음 */
    const out = () => { delete M[this._docKey]; this._docLive = null; this.setState({ docEd: null, docN: (this.state.docN || 0) + 1 }); };
    const go0 = () => { this._docLive = this._docKey; this.setState({ docEd: this._docKey, cs: null }); let n = 0; const go = () => { const el = document.querySelector('[data-asdoc="edit"] hada-doc'), e2 = el && el.shadowRoot && el.shadowRoot.querySelector('.ed'); if (!e2 || !el._ready) { if (n++ < 30) setTimeout(go, 40); return; } e2.focus(); if (el._caret) el._caret(e2.lastElementChild || e2, true); }; setTimeout(go, 120); };   /* 누르면 글 끝에 커서 */
    return { docView: !ed, docEdOn: ed, docEmpty: !ed && empty, docEdV: dr ? JSON.stringify(dr) : (DC.v || '[]'),
      docEdKey: (e) => { if (e && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go0(); } },
      docDraft: (e) => { const B = e && e.detail && e.detail.value; if (B) M[this._docKey] = B; },   /* 적는 동안은 모아 두기만(줄 · 탭마다) */
      docSave: () => { const el = document.querySelector('[data-asdoc="edit"] hada-doc'); if (el && el.flush) el.flush(); const B = M[this._docKey], D = this._docDC; if (B && D && D.change) D.change({ detail: { value: B } }); out(); },
      docCancel: () => { out(); },
      docEdit: () => { go0(); } };
  }
  asideMake(v, c) {
    const A0 = this.SPEC().aside || {}, pgOn = !!c.pg, { S, sel0, isNw, accent } = c, AP = S.apg, PGS = AP && A0.pages ? A0.pages[AP.kind] : null, PGR = PGS && sel0 && !isNw ? (PGS.row ? PGS.row(AP.key, sel0, c) : sel0) : null;   /* 보조창 안 하위 페이지(조립 01 ①, 대표 261214): 줄 선언 page{kind,key(x)}를 누르면 같은 보조창 몸통을 명세 pages[kind]로 바꿈(‹ 뒤로) — 같은 선언으로 ⤢ 전체 폭 */
    if (AP && !(PGS && PGR) && !this._apgFix) { this._apgFix = 1; setTimeout(() => { this._apgFix = 0; if (this.state.apg) this.setState({ apg: null }); }, 0); }   /* 줄이 바뀌었거나 보조창이 닫혔으면 하위 페이지를 놓음 */
    const A = PGS && PGR ? Object.assign({}, A0, pgOn && A0.page ? A0.page : {}, PGS) : pgOn && A0.page ? Object.assign({}, A0, A0.page) : A0, r = PGR || sel0 || {}, H = A.head ? A.head(r, c) || {} : {}, stC = c.stC || {};
    const tk = (this.COLS().find((x) => x.name === this.SPEC().tn) || {}).key || 'name';
    const ceNm = S.ce && !S.ce.ghost && S.ce.k === tk && S.ce.key === this.rowKey(r) ? String(S.cv || '') : null;   // 표 제목 칸에서 치는 동안 머리 제목도 같이
    const st = r.status, ink0 = stC[st];   // 배지 기본 = 줄 상태가 탭 상태(tabs[].status · color)에 있으면 그 색, 바탕은 같은 색 옅게
    const B0 = H.badge !== undefined ? H.badge : (st && ink0 ? { t: st, ink: ink0, bg: ink0 + '1F', tip: '' } : null), Bs = this.SPEC().stDot && B0 && B0.t && !B0.isC ? this.dotForm(this.statusChip(B0.t)) : null, B1 = Bs ? { t: B0.t, dot: Bs.cdot, ink: Bs.cink || '⟦값:회색-9|글자⟧', bg: 'transparent', tip: B0.tip || '' } : B0 && B0.isC && B0.cdot && !B0.t ? { t: B0.text, dot: B0.cdot, ink: B0.cink || '⟦값:회색-9|글자⟧', bg: 'transparent', tip: B0.tip || '' } : B0;   /* 배지 값이 점 꼴(valMake('dot') = { isC, text, cdot, cink })이면 바탕 없는 점 + 글자, 옛 칩 꼴({ t, bg, ink })이면 칩 */
    const bcN = this.statusBadgeCol(), bK = B1 && bcN ? this.optCS()[this.optKey(bcN, B1.t)] : undefined, bP = bK !== undefined ? this.OPTPAL().find((x) => x[0] === bK) : null, B = bP && !B1.dot ? Object.assign({}, B1, { bg: bP[2], ink: bP[3] }) : B1;   /* 상태 배지 색 = ⋯ 로 고른 색이 먼저(대표 261212) */
    const te = isNw ? null : (H.edit || this.ttlEd()), nw = isNw ? (H.nw || {}) : null, tabs = (typeof A.tabs === 'function' ? A.tabs(r, c) : A.tabs) || [], ti = Math.min(c.dtab || 0, Math.max(tabs.length - 1, 0));   /* 탭이 함수면 보기에 따라(피드 보기 = 기록 탭 없음, 대표 261210) */
    if (this.fkArm && typeof setTimeout !== 'undefined') { this.fkArm(); setTimeout(() => this.fkApply(), 0); }   /* 보조창 칸 공통 키보드(field-lib fk*, 대표 261213 '한번 선택, 두번 닫기') */
    this._dtabs = tabs.slice(); if (c.S.dtabL !== undefined) { const L0 = c.S.dtabL, k0 = tabs.indexOf(L0); setTimeout(() => { if (this.state.dtabL === L0) this.setState({ dtab: k0 >= 0 ? k0 : 0, dtabL: undefined }); }, 0); }
    v.em = this.embedVals(!isNw && sel0 ? (A.em ? A.em(r, c, tabs[ti]) || null : null) || (A.embed ? this.embedDecl(A.embed[tabs[ti]], r) : null) : null, c); v.rc = v.em.rc || { on: false };   // 끼워 넣는 보기(대시보드 카드와 같은 명세 꼴) · 기록 부품 값(명세 em.rec → 틀 아래 ▼부품:rec-list)
    const K = this.asDeclBlocks(A, r, c, tabs[ti], isNw, v.em.on, sel0, tabs[0]), DC = K.doc || null, I = K.img || null, D = (I && I.drop) || {}, Fo = isNw && A.foot ? A.foot(c) || null : null, no = () => {};
    /* 개별 페이지(대표 261211): 보조창과 한 선언 — 보조창을 넓은 전체 페이지로 보임(표 자리를 덮음). aside.page로 탭 · 머리 · 칸 · 보기를 페이지용으로 덮어씀, 주소 #/큰메뉴/메뉴/<id> */
    if (pgOn) { const M = this._frMenu || [], grp = M[this.state.rs], list = () => this.setState({ pg: false, aside: false, none: true });
      v.crumbTOn = true; v.crumbTOff = false; v.crumbT = r.name || ''; v.crumbPickB = list;
      v.crumbPickA = () => { list(); try { const j = grp ? this.frFirstSub(grp[1], grp[0]) : 0, w = window.parent && window.parent !== window ? window.parent : window; if (grp && grp[1][j]) w.location.hash = '#/' + encodeURIComponent(grp[0]) + '/' + encodeURIComponent(grp[1][j][0]); } catch (e) { /* 이동 못 하면 목록만 */ } }; }
    { const P0 = A0.page; if (P0 && P0.kind && typeof P0.sub === 'function' && window.hadaPage && this._frMenu) { try { const M = this._frMenu, grp = M[this.state.rs], cur = grp && grp[1][this.state.ss], map = {}; (P0.rows ? P0.rows() : (this.SPEC().rows ? this.SPEC().rows() : [])).forEach((x) => { const id = this.rowKey(x); if (id) map[id] = P0.sub(x); }); window.hadaPage.publish(P0.kind, grp ? grp[0] : '', P0.def || (cur ? cur[0] : ''), map, this.state.rs + ',' + this.state.ss); } catch (e) { /* 경로 표를 못 올리면 그 화면 안에서만 */ } } }   /* 경로 단일화(대표 261211): 이 화면이 가진 대상의 "id → 하위 메뉴"를 올려 hadaPage가 경로 하나를 정함 */
    if (S.pg && !pgOn && !c.isNw0 && S.aside === false || (S.pg && S.none)) { if (!this._pgFix) { this._pgFix = 1; setTimeout(() => { this._pgFix = 0; if (this.state.pg && (this.state.none || this.state.aside === false)) this.setState({ pg: false }); }, 0); } }   /* 보조창이 닫혀 있는데 페이지 값이 남아 있으면 끔 — 행을 누르면 먼저 보조창(보조창 → 확대 → 개별 페이지, 대표 261211) */
    v.kp = this.kpVals(A, r, tabs, ti, pgOn, isNw, sel0); v.own = this.ownVals(A, r, !isNw, pgOn); if (PGS && PGR && !pgOn) { const bk = (PGS.back || (A0.label || '보조창')); v.chgBack = true; v.chgBackT = '‹ ' + bk; v.chgBackGo = () => this.setState({ apg: null, dtab: AP.dtab || 0 }); }   /* ‹ 뒤로 = 있는 ‹ 단추 자리 재사용 */ v.asPgDr = pgOn && v.em && v.em.drOn ? '1' : '0'; v.asPgOwn = v.own.on ? '1' : '0'; if (pgOn && typeof document !== 'undefined') setTimeout(() => { const R = document.documentElement, M = window.__pgtlM = window.__pgtlM || {}; const measure = () => { try { const aa = document.querySelector('aside[data-aside]'), bb = aa && aa.querySelector('.aspb'); if (!aa) return; const setv = (k, x) => { if (R.style.getPropertyValue(k) !== x) R.style.setProperty(k, x); }; if (bb) setv('--pgt', Math.round(bb.getBoundingClientRect().top - aa.getBoundingClientRect().top) + 'px'); const tl = aa.querySelector('.astl'); if (tl) { setv('--pgtl', Math.round(tl.getBoundingClientRect().top - aa.getBoundingClientRect().top) + 'px'); setv('--pgth', Math.round(tl.getBoundingClientRect().height) + 'px'); } } catch (e) { /* 위치를 못 재면 기본값 */ } }; measure(); const aa2 = document.querySelector('aside[data-aside]'); if (!M.fonts && document.fonts && document.fonts.ready) { M.fonts = 1; document.fonts.ready.then(measure); } if (typeof ResizeObserver !== 'undefined' && aa2) { const tl2 = aa2.querySelector('.astl'); if (M.ro && (M.el !== tl2 || !M.el || !M.el.isConnected)) { M.ro.disconnect(); M.ro = null; } if (!M.ro && tl2) { M.el = tl2; M.ro = new ResizeObserver(measure); M.ro.observe(tl2); M.ro.observe(aa2); const ph = aa2.querySelector('.asph'); if (ph) M.ro.observe(ph); } } }, 0);   /* 개별 페이지 탭 안 줄 보조창 = 몸통 위쪽 위치부터(머리 · 탭은 전체 폭 그대로) */
    v.pgMain = pgOn ? '1' : '0'; v.asPg = pgOn ? '1' : '0'; v.asPgW = 0;   /* 폭 선언(page.wide)은 폐기 — 개별 페이지는 항상 전체 폭(대표 261213) */
    if (pgOn && typeof document !== 'undefined' && !this._pgEsc) { this._pgEsc = 1; document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented && this.state.pg && this.state.emDr) { e.stopPropagation(); this.setState({ emDr: null }); } }); }   /* 탭 안 줄 보조창 = Esc로 닫기 — 가장 안쪽 겹 하나만(규칙 5-9): 처리하면 전파를 멈춰 window의 표 키(보조창·페이지 닫기)가 같이 돌지 않게 */
    const AR = isNw ? { main: [], more: [] } : this.actRead(H, pgOn); const WN = (a) => (a && a.winOpen && !a.go ? Object.assign({}, a, { go: () => this.winOpen(a.winOpen, typeof a.ctx === 'function' ? a.ctx(r) : (a.ctx || {})) }) : a);   /* 동작 선언 { label, winOpen: '창 키', ctx(줄) → 그때 값 } = 공용 창(shared-win-lib winOpen: consult · enroll · makeup · sendCheck)을 엶 — go 대신 쓰는 키(조립 01 ②, 부모 261214) */
    const ACT = AR.main.map(WN), MV = AR.main.concat(AR.more).map(WN); this._actMore = MV;   /* 보조창(개별 페이지 아님) 머리의 동작 줄은 끔(대표 261214): 선언된 동작은 그대로 ⋯ 메뉴로 — 개별 페이지도 같음(기획 추천확정 261214 '머리 단추 없음') */   /* 머리 동작 단추(개별 페이지 틀2 §4): 명세 head.actions = 선언 목록 → 주 1 + 보조 1 + 더보기(⋯ 메뉴), 선언 읽기 = actRead */
    Object.assign(v, K.form && !isNw ? this.frmVals(K.form, accent) : { frmOn: false, frmTitle: '', frmHeadOn: false, frmHeadL: '', frmHeadV: '', frmWarnOn: false, frmWarn: '', frm: [] });
    const avN = String(ceNm != null ? ceNm || r.name || '' : r.name || '').trim(), avOn = !isNw && !!sel0 && !!(H.av || A.av) && !!avN, avP = this.avPal ? this.avPal() : [['⟦값:회색-2|글자⟧', '⟦값:회색-8|글자⟧']], avC = avP[[...avN].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 0) % avP.length];   /* ④ 머리 아바타(대표 평가셋 261214): 명세 aside.head.av(또는 aside.av) = true → 머리 그림 자리가 이름 끝 글자 + 이름 색 원(사람 아바타 = 원, 동그란 면 금지의 유일한 예외) */
    v.ah = { avOn, avIni: avN.slice(-1), avBg: avC[0], avInk: avC[1], icoD: avOn ? 'none' : 'flex', actsOn: false, actsRowOn: false, acts: ACT.map((a) => ({ label: a.label, pick: a.off ? (() => this.flash(a.off)) : (a.go || (() => {})), bg: a.off ? '#F2F1EE' : a.tier === 'primary' ? accent : '⟦값:회색-1|글자⟧', ink: a.off ? '⟦값:회색-4|글자⟧' : a.tier === 'primary' ? '⟦값:회색-1|글자⟧' : '⟦값:회색-8|글자⟧', bd: a.off ? '1px solid #E3E1DC' : a.tier === 'primary' ? '0' : '1px solid ⟦값:회색-3⟧', tip: a.off || '' })), pgOn, pgBackT: A0.pageBack || ((this.SPEC().noun || '') + ' 목록').trim(), pgBack: () => this.setState({ pg: false }), pgBtnOn: !isNw && !pgOn && !!sel0 && !A0.noPage, pgGo: () => this.setState({ pg: true }), label: A.label || '보조창', title: ceNm != null ? (ceNm || r.name || '') : (r.name || ''),
      tView: !isNw && !(te && te.on), tEdOn: !!(te && te.on), tV: te ? te.v : '', tIn: (te && te.input) || no, tKey: (te && te.key) || no, tGo: (te && te.go) || no, tCur: te ? 'text' : 'default', tTip: te ? '눌러서 이름 수정' : '',
      nwOn: !!nw, nwV: nw ? nw.v || '' : '', nwPh: nw ? nw.ph || this.nwPh() : '', nwIn: (nw && nw.input) || no, nwBlur: (nw && nw.blur) || no, nwKey: (nw && nw.key) || no, nwErr: nw ? nw.err || '0' : '0', nwLine: nw ? nw.line || '1px solid #E3E1DC' : '0',
      lk: isNw && nw && nw.v ? this.addLkVals(nw.v) : this.addLkVals(''),
      errOn: !!(nw && nw.errOn), errT: nw ? nw.errT || '' : '',
      bOn: !!B, bT: B ? B.t : '', bBg: B ? B.bg : '', bInk: B ? B.ink : '', bTip: B ? B.tip || '' : '', bChipOn: !!B && !B.dot, bDotOn: !!B && !!B.dot,      info: ((isNw ? H.nwInfo : H.info) || []).filter(Boolean).join(' · ') || ' ',
      tabsOn: !isNw && tabs.length > 1, lineOn: isNw || tabs.length < 2,
      tabs: tabs.map((label, i) => ({ label: (A.tabT && sel0 && !isNw ? A.tabT(r, label) : '') || label, on: ti === i,   /* 탭 이름을 줄에 맞게(예: 강인희 학생의 이전 상담, 대표 261210) — 탭 열쇠는 원래 이름 */ nOn: !!(A.tabN && sel0 && !isNw && A.tabN(r, label, c) !== '' && A.tabN(r, label, c) != null), n: A.tabN && sel0 && !isNw ? String(A.tabN(r, label, c) ?? '') : '', line: ti === i ? accent : 'transparent',   /* ⑤ 탭 이름 옆 개수(대표 평가셋 261214): 명세 aside.tabN(줄, 탭 이름, c) → 수(0도 보임) | '' 이면 안 보임 */ ink: ti === i ? '⟦값:회색-9|글자⟧' : '⟦값:회색-6|글자⟧', weight: ti === i ? 700 : 500, pick: () => { const g = this.state.ce && this.state.ce.ghost; this.setState(Object.assign({ dtab: i, emDr: null, emCd: null, cs: null }, g ? { ce: null } : {})); if (g && typeof document !== 'undefined' && document.activeElement && document.activeElement.matches && document.activeElement.matches('input[data-ce]')) document.activeElement.blur(); } })),   /* 보조창 탭으로 오면 표 칸 고르기 풂 — 키가 칸으로 가지 않게 */
      imgOn: !!I, imgT: I ? I.title || '그림' : '', imgSrc: I ? I.src || '' : '', imgHas: !!(I && I.src), imgNo: !!(I && !I.src), imgAlt: I ? I.alt || '' : '', imgPick: (I && I.pick) || no, imgDel: (I && I.del) || no, imgDov: D.dov || no, imgDlv: D.dlv || no, imgDrop: D.drop || no,
      propsOn: !!(K.secs && K.secs.length), secs: K.secs || [],
      docOn: !!DC, docV: DC ? DC.v || '[]' : '[]', docPh: DC ? DC.ph || '' : '', docLb: DC ? DC.label || '기록' : '', docIn: (DC && DC.change) || no,
      ...this.asDocMode(DC, r, tabs[ti]), fdTopOn: !!(DC && DC.top && DC.top.length), fdTop: DC && DC.top ? this.asFdRows(DC.top) : [],   /* 기록 탭 = 공용 편집기(blocks → doc{v, ph, label, change, top}) — top = 편집기 위 칸 줄(상담 구분 · 방식 · 학생 바꾸기 등, asFdRows) */
      mOn: MV.length > 0 && !isNw,   /* 보조창 머리 ⋯ = 머리 동작 선언의 '더보기'가 있을 때만(없으면 ⋯ 없음 — 정보에서 바로 수정 · 줄 동작은 표의 줄 ⋯ · 우클릭(대표 261210 "모두 제거하자") */ cmX: S.cm ? 'true' : 'false', cmBg: S.cm ? '#F2F1EE' : 'transparent', mTog: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); if (this.state.cm) { this.setState({ cm: null }); return; } const R = ev && ev.currentTarget && ev.currentTarget.getBoundingClientRect ? ev.currentTarget.getBoundingClientRect() : { right: 0, bottom: 0 }; this.cmOpen(this.sk(r), R.right - 196, R.bottom + 4); },
      ftOn: !!Fo, ftMsg: Fo ? Fo.msg || '' : '', ftErr: Fo ? Fo.err || '0' : '0', ftCancel: (Fo && Fo.cancel) || no, ftTempOn: !!(Fo && Fo.tempOn), ftTemp: (Fo && Fo.temp) || no, ftSave: (Fo && Fo.save) || no, ftKey: (Fo && Fo.key) || no, ftInk: '⟦값:빨강-7|글자⟧' };
    { const M = !isNw && sel0 && typeof this.SPEC().meta === 'function' ? this.SPEC().meta(r) || null : null;   /* 보조창 하단 메타데이터(공용, 대표 261211 ⑥): 명세 meta(r) = { cb, ca, ub, ua } 있으면 모든 탭 아래 고정 · 없으면 줄 없음 */
      Object.assign(v.ah, { mtOn: !!M, mt1: M ? '생성 ' + (M.cb || '—') + ' · ' + (M.ca || '—') : '', mt2: M ? '최종 편집 ' + (M.ub || '—') + ' · ' + (M.ua || '—') : '' }); }
    Object.assign(v.ah, this.cfmOpenVals() || (!isNw && sel0 ? this.asBtns(K, r) : { pvOn: false, btnsOn: false, cfOn: false }));   /* 영향 미리보기 · 단추 줄 · 확인 창(공용 슬롯) — 명세 blocks의 pv · btns · send */
    if (v.ah.docEdOn) Object.assign(v.ah, { ftOn: true, ftMsg: 'Ctrl+Enter 저장 · Esc 블록 선택 · / 블록', ftInk: '#8F8C85', ftErr: '0', ftCancel: v.ah.docCancel, ftTempOn: false, ftSave: v.ah.docSave, ftKey: no });   /* 기록 편집 중 = 보조창 아래 취소 · 저장 */
  }
  // 보조창 기록 탭 편집기 위 칸 줄(blocks.doc.top = [[칸…]…], 줄마다 한 줄): 칸 = { key, nm, label, pill(고정 알약) | chip(고정 칩) | link(글자 단추) | 기본 태그(bg · ink · dot),
  //   opts[{ label, on, bg, ink, dot, go }] 고르기 · at{ v, input(값) } 날짜 시간 } — 누르면 아래에 목록이 열리고 고르면 go 뒤 닫힘, 바깥을 누르거나 Esc면 닫힘(열린 칸 = 상태 asFd)
  asFdRows(rows) {
    const stop = (e) => { if (e && e.stopPropagation) e.stopPropagation(); }, W = typeof window !== 'undefined' && window.addEventListener ? window : null;
    const close = () => { this.setState({ asFd: null }); if (this._asFdAway && W) { W.removeEventListener('pointerdown', this._asFdAway, true); W.removeEventListener('keydown', this._asFdKey, true); } this._asFdAway = null; };
    const open = (key) => { this.setState({ asFd: key });
      if (W && !this._asFdAway) { this._asFdAway = (ev) => { const t = ev && ev.target; if (t && t.closest && t.closest('[data-asfd]')) return; close(); }; this._asFdKey = (ev) => { if (ev && ev.key === 'Escape') { stop(ev); close(); } };
        setTimeout(() => { if (this._asFdAway) { W.addEventListener('pointerdown', this._asFdAway, true); W.addEventListener('keydown', this._asFdKey, true); } }, 0); } };
    return (rows || []).map((row) => ({ its: row.map((f) => { const can = !!(f.opts || f.at), on = can && this.state.asFd === f.key && !!this._asFdAway, tag = !f.pill && !f.chip && !f.link;
      return { key: f.key, nm: f.nm || f.label, label: f.label, kPill: !!f.pill, kChip: !!f.chip, kLink: !!f.link, kTag: tag, bg: f.bg || '⟦값:회색-2|글자⟧', ink: f.ink || '#5F5E5A', dot: f.dot || '', dotOn: !!f.dot, ring: on ? '0 0 0 2px #C9D6F2' : 'none', cur: can ? 'pointer' : 'default', open: on ? 'true' : 'false', openOn: on,
        tog: (e) => { stop(e); if (!can) return; if (this.state.asFd === f.key && this._asFdAway) close(); else open(f.key); },
        atOn: !!f.at, atV: f.at ? f.at.v || '' : '', atIn: (e) => { const v = e && e.target && e.target.value; if (v && f.at) { f.at.input(v); close(); } },
        /* 날짜 시간 고르기 = 날짜 입력 부품(hada-range) — 값 YYYY-MM-DDTHH:mm */
        atRgV: (() => { const m = f.at && /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}))?/.exec(f.at.v || ''); return JSON.stringify({ s: m ? m[1] : '', ts: m && m[2] ? m[2] : '', e: '', te: '' }); })(),
        atRgDone: (e) => { const d = e && e.detail; if (!d || !f.at) return; if (d.kind === 'cancel') { close(); return; } const x = d.value; if (d.kind === 'enter' && d.part === 't' && x && x.s) { f.at.input(x.s + 'T' + (x.ts || '00:00')); close(); } },
        lbOv: f.at ? 'visible' : 'auto', lbMh: f.at ? 'none' : '220px',
        opts: (f.opts || []).map((o) => ({ label: o.label, bg: o.bg || 'transparent', ink: o.ink || '⟦값:회색-9|글자⟧', dot: o.dot || '', dotOn: !!o.dot, sel: !!o.on, on: o.on ? 'true' : 'false', rbg: o.on ? '#F1F4FB' : 'transparent', pick: (e) => { stop(e); close(); if (o.go) o.go(); } })) }; }) }));
  }
  // 속성 묶음 부품 값(보기 줄): G = [{ title, rows: [{ id, k(줄 이름), v, sub, help, go }] }], from = 앞에 블록이 있으면 1(첫 묶음 위에도 선). 줄을 누르면 go(없으면 ieGo(id)), 표 칸 입력창과 같은 줄은 파란 테두리
  asInSave(id, v) { const S = this.state; if (S.ie !== id || !S.ed) return; this._inFoc = null; this.ieAwayOff && this.ieAwayOff(); const ed = Object.assign({}, S.ed, { [id]: v }); this.setState({ ie: null }); this.edPut(this.rows()[S.row], ed, { k: id, v, by: 'aside' }); }   /* 줄 규칙을 거쳐 저장 */
  /* 선언형 doc · rel(대표 261213 2-3-22 ⑮): 손글 blocks가 있으면 그것이 먼저, doc이 비면 명세 aside.doc[탭] · 관계 묶음은 aside.rel[탭]을 blocks.secs 뒤에 이음. 둘 다 없으면 blocks 그대로 */
  asDeclBlocks(A, r, c, tab, isNw, emOn, sel0, tabs0) {
    const K0 = A.blocks && !emOn ? A.blocks(r, c, isNw ? tabs0 : tab) || {} : {};
    if (isNw || emOn || !sel0 || (!A.doc && !A.rel)) return K0;
    const K = Object.assign({}, K0), DD = !K.doc && A.doc && A.doc[tab] ? this.docDecl(A.doc[tab], r) : null, RD = A.rel && A.rel[tab] ? this.relDecl(A.rel[tab], r) : null;
    if (DD) K.doc = DD;
    if (RD) K.secs = (K0.secs || []).concat(this.asSecs([RD], c, (K0.secs || []).length ? 1 : 0));
    return K;
  }
  /* 문서 칸 선언(aside.doc = { '<탭>': { field, ph, label } }): 공용 편집기 블록(blocks.doc)을 손글 없이 — 본문은 줄의 field 칸(마크다운 글)에 저장(lx.ed[줄][field], 읽기 · 편집 · 저장 · 취소는 asDocMode가 함) */
  docDecl(D, r) {
    if (!D || !D.field) return null;
    const HD = typeof window !== 'undefined' && window.HadaDocMd, pk = this.rowKey(r), fld = D.field, key = pk + ':' + fld, md = String(r[fld] == null ? '' : r[fld]);
    if (this._ddKey !== key) { this._ddKey = key; this._ddJson = HD ? JSON.stringify(HD.fromMd(md)) : JSON.stringify([{ t: 'p', h: md }]); }
    const save = (m) => { const LX = JSON.parse(JSON.stringify(this.state.lx || {})); LX.ed = Object.assign({}, LX.ed || {}); LX.ed[pk] = Object.assign({}, LX.ed[pk] || {}, { [fld]: m }); this.setState({ lx: LX }); };
    return { v: this._ddJson, ph: D.ph || '글을 적어 보세요 — / 블록 · **굵게** · - 목록', label: D.label || (r.name || '') + ' 기록',
      change: (e) => { const B = e && e.detail && e.detail.value; if (!B || !HD) return; this._ddJson = JSON.stringify(B); const m = HD.toMd(B); clearTimeout(this._ddT); this._ddT = setTimeout(() => { if (m !== String(r[fld] == null ? '' : r[fld])) save(m); }, 600); } };
  }
  /* 관계 칸 선언(aside.rel = { '<탭>': { title, src, where, has, k, v, none, noneK, menu } }): 다른 화면 저장 중 이 줄과 이어진 것을 속성 묶음 한 칸(읽기)으로 — embed와 같은 src · where · has · sort · max. k · v = 줄 글('{칸}' 채움 · '{칸#}' = 그 칸 배열의 개수), menu = { at } 누르면 그 메뉴로 */
  relDecl(D, r) {
    const E = D && D.src ? this.embedDecl(D, r) : null;
    if (!E) return null;
    const get = (x, k) => { if (x == null) return ''; if (/#$/.test(k)) { const q = x[k.slice(0, -1)]; return Array.isArray(q) ? q.length : 0; } return x[k] != null ? x[k] : x.f && x.f[k] != null ? x.f[k] : ''; }, fill = (t, x) => String(t == null ? '' : t).replace(/\{([^{}]+)\}/g, (m, k) => { const q = get(x, k); return Array.isArray(q) ? q.join(', ') : q == null ? '' : String(q); }), M = D.menu;
    const go = M && M.at ? () => { try { const w = window.parent && window.parent !== window ? window.parent : window; w.location.hash = M.at; } catch (e) { /* 못 옮기면 그대로 */ } } : () => {};
    const L = E.rows().slice(0, D.max || 20).map((x, i) => ({ id: 'rel-' + i, k: fill(D.k || '{이름}', x), v: fill(D.v, x), go }));
    return { title: D.title || '관련 항목', rows: L.length ? L : [{ id: 'rel-none', k: D.noneK || '연결된 항목', v: D.none || '없음', go: () => {} }] };
  }
  /* 끼워 보기 선언(대표 261213 2-1-31): 명세 aside.embed = { '<탭 이름>': 선언 } — 손글 em 함수 없이 "다른 화면 저장 · 이 사람(반)으로 거른 읽기 목록"을 보조창 탭에 끼움.
     선언 = { src: 'screen:<메뉴 id>' | 'ls:<저장 열쇠>' | 'own:<칸 이름>'(이 줄 자기 목록), add?: { label, go: '엔진 메서드 이름' }, where: { 칸 이름: '$row.칸' | 글 }(모두 같아야 함 · 값이 비면 줄 없음), t, unit, kinds, sort: '칸' | '-칸', max, none, id,
       line: { t, s, b, tone: { 배지글: 옵션 색 이름 } }('{칸}' 자리 채움) + 둘째 꼴 키(대표 평가셋 261214: who = 직원 이름 · at = 날짜 시간 · meta = 메타 · st = 오른쪽 상태 글 · ex = { 상태 값: 옵션 색 이름 }(예외 값만 점 + 글자로 보임, 없는 값은 안 보임)),
       fold: { t: '끝난', f: '칸', in: [값…] }(그 칸 값이 in에 있는 줄은 맨 아래 '▸ 끝난 n'으로 접음), sum: '다음 수업 {날짜} {시간} · {반}'(접히지 않은 첫 줄로 채운 맨 위 요약 한 줄 — 줄이 없으면 안 보임), detail: ['칸', …], menu: { at, f, tab }('$row.칸' 채움) } → 공용 embedVals가 읽는 꼴(E)로 바꿔 줌. 없는 탭 이름이면 null */
  /* 정보 탭 요약 숫자 블록(대표 261214 보조창 정보 탭 공통 구조): 선언 aside.kpi = 숫자 선언 목록 또는 (줄) => 목록 | null(상태별로 끄기 — null이면 블록 없음), 넷까지.
     한 칸 = { t(작은 이름 12), now(큰 숫자 22 — 값 · 함수(줄) · 대시 계산 꼴), u(단위), sub(작은 설명 한 줄 — 글 · 함수(줄)), go }, go = { tab: '탭 이름' }(같은 보조창 탭으로) · { at, f, tab }(다른 메뉴 · 대시 go 꼴). 보조창 = 2×2 · 테두리 없음 · 아래 구분선, ⤢ 개별 페이지 = 테두리 카드 가로 넷.
     계산 원천 = aside.kpiSrc(줄) → 대시 src 묶음(where 거르기는 dash-lib dashSrcRows가 그대로) — now 가 { src, … } 계산 꼴이면 dashCalc로. 선언 없거나 줄이 새 줄이거나 첫 탭이 아니면 블록 없음 */
  kpVals(A, r, tabs, ti, pgOn, isNw, sel0) {
    const off = { on: false, items: [], cols: '1fr 1fr', bd: '0', pad: '0' };
    if (isNw || !sel0 || !A || !A.kpi || tabs[ti] !== (A.kpiTab || '정보')) return off;
    let L; try { L = typeof A.kpi === 'function' ? A.kpi(r) : A.kpi; } catch (e) { L = null; } if (!Array.isArray(L) || !L.length) return off;
    const stop = (e) => { if (e && e.stopPropagation) e.stopPropagation(); }, fv = (x) => (typeof x === 'number' ? this.dashFmtN(x) : String(x));
    const val = (k) => { try { const n = k.now; if (n == null) return '—'; if (typeof n === 'function') { const x = n(r); return x == null || x === '' ? '—' : fv(x); } if (typeof n === 'object') { const D = { src: (A.kpiSrc ? A.kpiSrc(r) : {}) || {} }, x = this.dashCalc(D, n); return x == null ? '—' : fv(x); } return fv(n); } catch (e) { return '—'; } };
    const items = L.slice(0, 4).map((k) => { const g = k.go || null; return { t: k.t || '', v: val(k), u: k.u || '', sub: (typeof k.sub === 'function' ? (() => { try { return k.sub(r) || ''; } catch (e) { return ''; } })() : k.sub) || ' ', cur: g ? 'pointer' : 'default',
      pick: (e) => { stop(e); if (!g) return; if (g.tab) { const j = tabs.indexOf(g.tab); if (j >= 0) this.setState({ dtab: j, emDr: null, cs: null }); return; } if (g.at && typeof window !== 'undefined' && window.hadaPage && window.hadaPage.goF) window.hadaPage.goF(g.at, g.f, g.tab); } }; });
    return { on: true, items, cols: pgOn ? 'repeat(' + items.length + ',1fr)' : '1fr 1fr', bd: pgOn ? '1px solid ⟦값:회색-3⟧' : '0', pad: pgOn ? '⟦값:간격-기본⟧px' : '0' };
  }
  /* 개별 페이지의 주인 보조창(대표 261214 · 기획 흐름 01): ⤢ 전체 폭 페이지 오른쪽에 페이지 주인 대상(예 P-상담 → 그 학생 A-학생)의 보조창을 그대로 띄움. 선언 aside.owner = { key(줄) → 주인 줄 id, at?(기본 = 지금 메뉴 자신) }.
     끼움 iframe(page-route embSrc ?emb=1&open=) 한 개를 ⤢ 때 한 번 만들어 다시 씀 — 줄이 바뀌면 새로 만들지 않고 메시지로 주인 줄만 바꿈. 줄 상세(emDr)가 열려 있는 동안은 가려 둠(✕ 하면 같은 iframe이 다시 보임) */
  ownVals(A0, r, on, pgOn) {
    const O = A0 && A0.owner, off = { on: false, src: '', t: '', hide: '0' };
    if (!on || !O || typeof O.key !== 'function' || !r || typeof window === 'undefined' || !window.hadaPage || !window.hadaPage.embSrc) return off;
    if (!pgOn && !this._ownReady) { if (!this._ownWait) { this._ownWait = 1; const go = () => { this._ownReady = true; try { this.setState({}); } catch (e) { /* 그대로 */ } }; if (typeof requestIdleCallback === 'function') requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 600); } return off; }   /* ⤢ 전: 보조창이 열린 뒤 브라우저가 쉴 때 주인 iframe을 숨긴 채 미리 만들어 둠(0.5초 안 목표, 부모 261214) — ⤢는 보이기만 */
    let key = ''; try { key = String(O.key(r) || ''); } catch (e) { key = ''; } if (!key) return off;
    const M = this._frMenu || [], grp = M[this.state.rs], cur = grp && grp[1][this.state.ss], at = O.at || (grp && cur ? '#/' + encodeURIComponent(grp[0]) + '/' + encodeURIComponent(cur[0]) : '');
    if (!at) return off;
    if (!this._own || this._own.at !== at) { const src = window.hadaPage.embSrc(at, [], '', '', key); if (!src) return off; this._own = { at, src }; }   /* 처음 한 번만 주소를 만듦(=iframe 한 개) */
    if (this._own.key !== key) { this._own.key = key; setTimeout(() => { try { const f = document.querySelector('iframe[data-pgown]'); if (f && f.contentWindow) f.contentWindow.postMessage({ hadaOpen: key }, '*'); } catch (e) { /* 못 보내면 다음 그리기에 */ } }, 0); }
    if (typeof document !== 'undefined' && !document.querySelector('style[data-pgown-css]')) { const st = document.createElement('style'); st.setAttribute('data-pgown-css', '1'); st.textContent = 'aside[data-pg="1"]:has(iframe[data-pgown]) .aspb{padding-right:calc(var(--ow,380px) + 28px)!important}aside[data-pg="1"][data-pgdr="1"]:has(iframe[data-pgown]) .aspb{padding-right:488px!important}aside[data-pg="1"] iframe[data-pgown]{position:absolute;z-index:2;right:0;top:var(--pgt,130px);width:var(--ow,380px);height:calc(100% - var(--pgt,130px));border-left:1px solid #E3E1DC!important}aside[data-pg="1"] iframe[data-pgown][data-pgown-hide="1"]{visibility:hidden}aside:not([data-pg="1"]) iframe[data-pgown]{display:none!important}'; document.head.appendChild(st); }   /* 틀(Full.dc.html) 밖에서 쓰는 모양 — 폭 380 기본(340~760 폭 규칙은 보조창과 같이 다음 단계) */
    return { on: true, src: this._own.src, t: '주인 보조창', hide: !pgOn || this.state.emDr ? '1' : '0' };
  }
  /* 끼움 캘린더 선언(대표 261214 · 조립 운영일정 3:1 · 휴가 결재 1:3): 선언 cal = { date: '<날짜 칸>', end?: '<끝 날짜 칸>', dot?: '<색>' | { by: '<칸>', map: { 값: 색 이름 }, none?: '<색>' }, leg?: [{ t, c }…] } → E.date(x) · E.end(x) · E.dot(x) · E.leg(범례). 칸 값은 YYYY-MM-DD · YYYY.MM.DD · 시각 붙은 글 모두 받아 'YYYY-MM-DD'로 맞춤. kinds에 'cal'을 넣으면 같은 끼움 보기가 작은 달 · 고른 날 목록으로 그림(주 띠 = calMode:'week'). */
  embedCal(C, get) {
    const dv = (x, k) => String(get(x, k) == null ? '' : get(x, k)).trim().replace(/[./]/g, '-').replace(/-(\d)(?=-|$| )/g, '-0$1').slice(0, 10), o = {};
    if (C.date) o.date = (x) => dv(x, C.date); if (C.end) o.end = (x) => dv(x, C.end);
    if (C.dot) { const Dt = C.dot, by = typeof Dt === 'object' ? Dt.by : null, map = typeof Dt === 'object' ? Dt.map || {} : null; o.dot = (x) => { const col = typeof Dt === 'string' ? Dt : (by && map[String(get(x, by)).trim()] != null ? map[String(get(x, by)).trim()] : Dt.none || '⟦값:강조-중간|글자⟧'); return /^#|^rgb/.test(col) ? col : this.dotPal ? (this.dotPal()[col] || this.optClr && (this.optClr(col) || [])[2] || col) : col; }; }
    if (C.leg) o.leg = C.leg;
    return o;
  }
  embedDecl(D, r) {
    if (!D || !(D.src || (D.edit && D.edit.field))) return null;
    const get = (x, k) => { if (x == null) return ''; if (x[k] != null) return x[k]; if (x.f && x.f[k] != null) return x.f[k]; let v; try { v = this.attrText ? this.attrText(x, k) : ''; } catch (e) { v = ''; } return v == null ? '' : v; };
    const fill = (t, x) => String(t == null ? '' : t).replace(/\{([^{}]+)\}/g, (m, k) => { const v = get(x, k); return Array.isArray(v) ? v.join(', ') : v == null ? '' : String(v); });
    const row$ = (t) => (t === '$key' ? this.rowKey(r) : t === '$id' ? (r && r.id != null ? r.id : this.rowKey(r)) : t === '$name' ? String((r && r.name) || '').split('\u2063')[0].trim() : typeof t === 'string' && t.indexOf('$row.') === 0 ? get(r, t.slice(5)) : t);   /* 줄 값 자리표: $row.칸 · $name(이름 — 보이지 않는 표지 뺀 것) · $id(줄 id, 없으면 줄 열쇠) · $key(줄 열쇠) — 끼움 거르기 f는 이름과 id를 같은 꼴로 받음(나중에 id 칸이 생기면 선언의 자리표만 바꿈, 261214) */
    const rowF = (t) => { const v = row$(t); return typeof v === 'string' ? v.split('\u2063')[0].trim() : v; };   /* 끼움 거르기 f 값: 이름에 붙은 보이지 않는 표지는 뺌(stuN과 같음) */
    const W = Object.keys(D.where || {}).map((k) => [k, row$(D.where[k])]);
    const ED0 = D.edit && D.edit.field ? D.edit : null, pk0 = this.rowKey(r);
    /* 반복 행 편집 선언(embed.<탭>.edit = { field, cols, blank, max, addT, drag }, 대표 261213 2-3-22 ⑧): 줄 자기 칸 field(줄 목록)를 보조창에서 더하고 · 고치고 · 끌어 순서 바꿈 — 저장은 lx.ed[줄][field](공용 반복 행 em.edit). src 없이 쓰면 이 줄 자기 목록 */
    const own = () => { const S0 = this.SPEC(), L0 = (S0.rows ? S0.rows() : this.rows()) || [], x = L0.find((y) => this.rowKey(y) === pk0) || r, a = x[ED0 ? ED0.field : id]; return (Array.isArray(a) ? a : []).map((q, i) => Object.assign({}, typeof q === 'object' && q ? q : { name: q }, { _ek: String(i) })); };
    const own$ = (L) => L.map((q) => { const o = Object.assign({}, q); delete o._ek; return o; }), put = (L) => { const LX = JSON.parse(JSON.stringify(this.state.lx || {})); LX.ed = Object.assign({}, LX.ed || {}, { [pk0]: Object.assign({}, (LX.ed || {})[pk0] || {}, { [ED0.field]: own$(L) }) }); this.setState({ lx: LX }); };
    const sm = String(D.src || 'own:').split(':'), kind = sm.shift(), id = sm.join(':');   /* src 'own:<칸 이름>' = 이 줄 자기 목록(읽기 · edit 선언이 있으면 편집) */
    if (kind === 'own' && !ED0 && !id) throw new Error('끼워 보기 src own: 에는 칸 이름이 필요(own:<칸>)');
    const src = () => { if (kind === 'own') return own(); if (kind === 'screen') return this.scrRows(id); if (kind === 'ls') { try { const a = JSON.parse(localStorage.getItem(id) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } } throw new Error('끼워 보기 src 꼴 아님: ' + D.src); };
    const HS = [].concat(D.has || []), hit = (x) => W.every(([k, t]) => { if (t == null || t === '') return false; let f = get(x, k); if (HS.indexOf(k) >= 0 && !Array.isArray(f)) f = String(f).split(/\s*[,·]\s*/).filter(Boolean); return Array.isArray(f) ? f.map(String).indexOf(String(t)) >= 0 : String(f) === String(t); });
    const rows = () => { let L = src().filter(hit).map((x, i) => (x._ek != null ? x : Object.assign({}, x, { _ek: String(x.nid || x.k0 || x.id || 'i' + i) }))); if (D.sort) { const d = D.sort.charAt(0) === '-' ? -1 : 1, k = D.sort.replace(/^-/, ''); L = L.slice().sort((a, b) => d * String(get(a, k)).localeCompare(String(get(b, k)))); } return L; };
    const ln = D.line || {}, tone = ln.tone || {}, dt = D.detail ? [].concat(D.detail) : null, M = D.menu, EC = ED0 ? ED0.cols || [{ h: '이름', f: 'name', k: 'text' }] : null;
    const edit = ED0 ? { fresh: own, cols: EC, drag: ED0.drag !== false, reorder: put, set: put, blank: ED0.blank || (() => EC.reduce((o, q) => { o[q.f] = ''; return o; }, {})), max: ED0.max || 50, addT: ED0.addT || '추가' } : undefined;
    return { id: D.id || ('emb:' + (D.src || ED0.field)), pk: this.rowKey(r) || r.name, t: D.t || '', unit: D.unit || '건', kinds: D.kinds || ['list'], calMode: D.calMode, max: D.max, rows, key: (x) => x._ek, none: D.none || '없습니다', perm: ED0 ? { add: true, edit: true } : { add: !!D.add, edit: false }, edit, note: D.note,
      add: D.add ? { t: D.add.label || '추가', go: () => { const fn = this[D.add.go]; if (typeof fn !== 'function') { this.flash('연결된 동작이 없습니다: ' + D.add.go); return; } fn.call(this, r); } } : undefined,   /* 추가 단추 선언 add = { label, go: '엔진 메서드 이름' } — 누르면 그 메서드를 (이 줄)로 부름 */
      line: (x) => { const b = fill(ln.b, x), C = b && tone[b] ? this.optClr(tone[b]) : null, st = ln.st ? fill(ln.st, x) : '', X = st && ln.ex && ln.ex[st] ? this.optClr(ln.ex[st]) : null; return { t: fill(ln.t || (EC ? '{' + EC[0].f + '}' : '{이름}'), x), s: fill(ln.s, x), b, bBg: C ? C[0] : undefined, bInk: C ? C[1] : undefined, dot: C ? C[1] : undefined, who: ln.who ? fill(ln.who, x) : undefined, at: ln.at ? fill(ln.at, x) : undefined, meta: ln.meta ? fill(ln.meta, x) : undefined, st: X ? st : undefined, stInk: X ? X[1] : undefined }; },
      fold: D.fold ? { t: D.fold.t, on: (x) => [].concat(D.fold.in || []).map(String).indexOf(String(get(x, D.fold.f))) >= 0 } : undefined,
      ...(D.cal ? this.embedCal(D.cal, get) : {}),   /* 캘린더 보기 선언 cal:{ date, end?, dot?, leg? } → E.date · E.end · E.dot · E.leg(끼움 'cal' 꼴이 읽는 함수) */
      sum: D.sum ? (L) => (L.length ? fill(D.sum, L[0]) : '') : undefined,
      detail: dt ? (x) => dt.map((k) => [k, get(x, k)]) : undefined,
      menu: M ? { at: M.at, f: Array.isArray(M.f) ? M.f.map((q) => (Array.isArray(q) ? q.map(rowF) : rowF(q))) : M.f, tab: M.tab, pd: M.pd, aside: M.aside } : undefined };
  }
  /* 옵션 값 칩 읽는 줄 부품(대표 261212): 읽는 줄의 칩 모양 · ⋯ 색 메뉴 열기 — 보조창 값 줄(asSecs · 학생 ieSecs)이 같이 씀 */
  asChipVS(cg) { return 'display:inline-block;box-sizing:border-box;height:24px;margin:-1px 0;padding:0 ⟦값:간격-기본⟧px;border-radius:⟦값:모서리-작은⟧px;⟦값:글자꼴-세부설명-강조⟧;line-height:24px;vertical-align:top;background:' + (cg || ['⟦값:회색-2|글자⟧'])[0] + ';color:' + (cg || [0, '⟦값:회색-6|글자⟧'])[1]; }
  asOmOpen(col, val, cg, e) { if (e) { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); } const R = e && e.currentTarget && e.currentTarget.getBoundingClientRect ? e.currentTarget.getBoundingClientRect() : { left: 300, bottom: 200 }; const vw = typeof window !== 'undefined' ? window.innerWidth : 1200, vh = typeof window !== 'undefined' ? window.innerHeight : 800; this.optMArm(); this.setState({ optM: { a: col, x: val, as: true, cc: cg || null, X: Math.max(8, Math.min(vw - 208, R.left - 90)), Y: Math.max(8, Math.min(vh - 380, R.bottom + 4)) } }); }
  /* 긴 글 칸 판정(prop '긴 글') — 보조창 줄 x의 칸 명세에 long 깃발이 있나. asLongMenu = 높이 기억 열쇠의 메뉴 이름(속성 모듈 긴 글) */
  asLongCol(r0, x) { const cN = (x && x.id != null && this.lnkCol(r0 || {}, x.id)) || (x && x.k), c = cN && (this.COLS() || []).concat(this.SPEC().cols || []).find((y) => y.name === cN); return !!(c && c.long); }
  asLongMenu() { return String((this.PS ? this.PS().id : this.SPEC().id) || ''); }
  /* ieSecs(학생 정보 · 문의 탭 손글 묶음) 줄에서 긴 글 편집기 쓰기(조립 학생 요청 · 2 화면 261214): ieSecs 줄은 열 명세의 long 깃발을 안 타므로, 줄 id를 알려 주면 asSecs와 같은 긴 글 줄(ltL — 3줄 + 더 보기 · 누르면 여러 줄 · Ctrl+Enter 저장 · Esc 취소 · 높이 기억)을 돌려줌. 돌려준 값을 줄 객체에 덮어 씀. 저장 = save(값) · 취소 = cancel() — 줄 값 직접 수정(ieGo · ieCommit)과 같은 길 */
  ieLongVals(id, label, v, editing, save, cancel) {
    const S = this.state;
    if (editing && this._inFoc !== id && typeof requestAnimationFrame !== 'undefined' && typeof document !== 'undefined') { this._inFoc = id; requestAnimationFrame(() => { const lt = document.querySelector('[data-lt-edit]'); if (lt) { lt.focus(); const n = lt.value.length; if (lt.setSelectionRange) lt.setSelectionRange(n, n); this.propLongBind(lt, { menu: this.asLongMenu(), col: label, min: 88 }); } }); } else if (!editing && this._inFoc === id) this._inFoc = null;
    return { view: false, inOn: false, act: false, actS: '0', fl: [], ltL: [this.propLongVals(v, { editing, expanded: !!((S.ltExp || {})[id]), label, emptyT: '비어 있음', v: String(v == null ? '' : v),
      moreGo: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); this.setState({ ltExp: Object.assign({}, S.ltExp || {}, { [id]: !((S.ltExp || {})[id]) }) }); },
      inKey: (ev) => { const a = this.propLongKey(ev); if (a === 'save') { if (ev.preventDefault) ev.preventDefault(); save(ev.target.value); } else if (a === 'cancel') { if (ev.preventDefault) ev.preventDefault(); this._inFoc = null; cancel(); } },
      inBlur: (ev) => { if (this.state.ie === id) save(ev && ev.target ? ev.target.value : ''); } })] }; }
  asSecs(G, c, from) {
    const { S, sel0, accent } = c, r0 = sel0 || {}, lk = S.ce && !S.ce.ghost && S.ce.key === this.rowKey(r0) ? S.ce.k : (S.cs && (!S.ce || S.ce.ghost) && sel0 && S.cs.key === this.sk(r0) ? this.cellKey(r0, S.cs.a) : null), n0 = from || 0;   /* 표에서 고른 칸 = 보조창 같은 칸도 강조(대표 261210 '같은 속성 하이라이트') */
    return G.map((g, gi) => ({ title: g.title, tc: accent, bt: gi + n0 ? '1px solid #DAD8D2' : '0', pt: gi + n0 ? '⟦값:간격-묶음⟧px' : '0', rows: g.rows.map((x) => { const on = lk ? lk === x.id : !!(S.cs && sel0 && S.cs.key === this.sk(r0) && (!S.ce || S.ce.ghost) && x.k === S.cs.a), hp = S.hlp === x.id && this._hlpOn === x.id;
      const inl = !x.go && !S.nwId && x.id != null && S.ie != null && S.ie === x.id /* 열쇠 없는 칸(읽기 전용)은 id가 없어 undefined === undefined로 켜지던 것 막음 */ && (((this.cfgOf().vw || {}).mode ?? 0) !== 0 || this.asLongCol(r0, x));   /* 긴 글 칸(prop '긴 글') = 표 보기에서도 보조창에서 바로 여러 줄 수정 · 표가 아닌 보기 = 보조창 칸에서 바로 수정됨(표는 표 칸으로 이음, 대표 사용성 시험 261209) */
      if (inl && this._inFoc !== x.id && typeof requestAnimationFrame !== 'undefined' && typeof document !== 'undefined') { this._inFoc = x.id; requestAnimationFrame(() => { const lt = document.querySelector('[data-lt-edit]'); if (lt) { lt.focus(); const n = lt.value.length; lt.setSelectionRange(n, n); this.propLongBind(lt, { menu: this.asLongMenu(), col: (x.id != null && this.lnkCol(r0, x.id)) || x.k, min: 88 }); return; } const el = document.querySelector('[data-iein]'); if (el) { el.focus(); const ii = this._grAct && this._grAct.init; if (el.type === 'time') { /* 시각 칸: 선택 없음 */ } else if (el.select && !ii) el.select(); else if (el.setSelectionRange) { const n = String(el.value).length; el.setSelectionRange(n, n); } } }); } else if (!inl && this._inFoc === x.id) this._inFoc = null;
      const cN = (x.id != null && this.lnkCol(r0, x.id)) || x.k, cC = (this.COLS() || []).concat(this.SPEC().cols || []).find((c) => c.name === cN), cg = x.v && cC && cC.chip && sel0 ? cC.chip(r0, x.v) : (x.v && cC && cC.type === 'sel' && !cC.badge && !this.refColQ(cC) && !!cC.get && !this.stuColQ(cN) && !cC.staff && !cC.person && !this.PROP_RX().staff.test(cN || '') && x.id != null ? (this.optCur(cN, x.v) || this.optChip(cN, x.v, null) || ['⟦값:회색-2|글자⟧', '⟦값:회색-7|글자⟧']) : false), cgOn = !!(x.v && cC && ((cC.chip && sel0) || (cg !== false))) && cg !== false, pp = x.v && this.staffCol(cN) ? this.valMake('av', x.v, 22).pp.map((p) => Object.assign(p, { mOn: true, more: (e) => this.asOmOpen('사람', p.t, [p.bg, p.ink], e) })) : (x.v && cC && cC.clsChip && cC.type === 'msel' ? this.valMake('msel', cC.opts ? cC.opts(r0) : [], cC.get ? cC.get(r0) : []).chips.map((m) => ({ t: m.t, bg: m.ink, ink: m.ink, sz: 10, fs: 0, ini: '', bgi: 'none', mOn: false, more: () => {} })) : []);   /* 클래스 연결 칸(clsChip) = 클래스 색 점 + 이름을 칸 값 수만큼(대표 261212) */   /* 표 칸과 같은 모양(대표 261211): 칩 칸 = 같은 색 칩 · 직원 칸 = 아바타 + 이름 */
      if (on && !(S.ce && !S.ce.ghost) && x.id != null && typeof document !== 'undefined') { const hk = this.rowKey(r0) + '|' + x.id; if (this._hiK !== hk) { this._hiK = hk; setTimeout(() => { const el = document.querySelector('.ier[data-ierow="' + x.id + '"]'); if (el && el.dataset.hi === '2') el.dataset.hi = '3'; }, 1200); } }   /* 셀을 고르면 같은 속성 줄이 켜졌다(2) 1.2초 뒤 꺼짐(3) — 대표 261211 */
      const plk = !pp.length && !cgOn && !inl && x.v && !x.sub ? this.propLinkText(cC, x.v, r0) : null;   /* 속성 모듈 연결 표시 전체 꼴(날짜 · 학교 · 학생 — prop-lib propLinkText) */
      return { id: x.id, k: x.k, v: plk ? plk.name : pp.length ? '' : (x.v ? ((this.stuColQ(x.k) || x.id === 'stuT') && this.stuSplit ? this.stuSplit(x.v).name : x.v) : (x.btn ? '' : '비어 있음')), pp, vS: cgOn ? 'display:inline-block;box-sizing:border-box;height:24px;margin:-1px 0;padding:0 ⟦값:간격-기본⟧px;border-radius:⟦값:모서리-작은⟧px;⟦값:글자꼴-세부설명-강조⟧;line-height:24px;vertical-align:top;background:' + (cg || ['⟦값:회색-2|글자⟧'])[0] + ';color:' + (cg || [0, '⟦값:회색-6|글자⟧'])[1] : 'display:inline-block;max-width:100%;min-width:0;vertical-align:top;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', sub: plk ? plk.tail : x.sub || (x.v && (this.stuColQ(x.k) || x.id === 'stuT') ? this.stuMeta(x.v) : ''), omOn: !!cgOn && !!x.v, om: (e) => { if (e) { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); } const R = e && e.currentTarget && e.currentTarget.getBoundingClientRect ? e.currentTarget.getBoundingClientRect() : { left: 300, bottom: 200 }; const vw = typeof window !== 'undefined' ? window.innerWidth : 1200, vh = typeof window !== 'undefined' ? window.innerHeight : 800; this.optMArm(); this.setState({ optM: { a: x.k, x: x.v, as: true, cc: cg || null, X: Math.max(8, Math.min(vw - 208, R.left - 90)), Y: Math.max(8, Math.min(vh - 380, R.bottom + 4)) } }); },   /* 보조창 ⋯ = 표와 같은 색 메뉴(데이터 색 있으면 없음, 대표 261211) */   /* 학생 = 이름 뒤 학교 · 학년(대표 261211) */ ink: x.v ? '⟦값:회색-9|글자⟧' : '⟦값:회색-6|글자⟧', lkS: 'outline:0', view: !inl && !this.asLongCol(r0, x), inOn: inl && !this.asLongCol(r0, x), ltL: this.asLongCol(r0, x) ? [this.propLongVals(x.v, { editing: inl, expanded: !!((S.ltExp || {})[x.id]), label: x.k, emptyT: '비어 있음', v: inl ? String(((S.ed || {})[x.id]) ?? x.v ?? '') : x.v, moreGo: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); this.setState({ ltExp: Object.assign({}, S.ltExp || {}, { [x.id]: !((S.ltExp || {})[x.id]) }) }); }, inKey: (ev) => { const a = this.propLongKey(ev); if (a === 'save') { if (ev.preventDefault) ev.preventDefault(); this.asInSave(x.id, ev.target.value); } else if (a === 'cancel') { if (ev.preventDefault) ev.preventDefault(); this._inFoc = null; this.ieAwayOff && this.ieAwayOff(); this.setState({ ie: null, ed: null }); } }, inBlur: (ev) => this.asInSave(x.id, ev && ev.target ? ev.target.value : '') })] : [], inV: inl ? String(((S.ed || {})[x.id]) ?? '') : '', inKey: (ev) => { const k = ev && ev.key; if (k === 'Enter') { if (ev.preventDefault) ev.preventDefault(); this.asInSave(x.id, ev.target.value); } else if (k === 'Escape') { if (ev.preventDefault) ev.preventDefault(); this._inFoc = null; this.ieAwayOff && this.ieAwayOff(); this.setState({ ie: null, ed: null }); } }, inBlur: (ev) => this.asInSave(x.id, ev && ev.target ? ev.target.value : ''), act: false, actS: '0', hiS: on ? (S.ce && !S.ce.ghost ? '1' : '2') : '0', fl: [], cur: 'pointer', lpt: '0', tip: '눌러서 수정',
        hlpOn: !!x.help, hlpT: x.help || '', hlpO: hp ? '1' : '0', hlpX: hp ? 'true' : 'false', hlpTog: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); this.hlpTog(x.id); },
        errOn: false, errT: '', hdOn: false, hdP: 'false', hdBg: '', hdX: '0', hdSub: '', hdTog: () => {}, go: x.go || (() => this.ieGo(x.id)), btnOn: !!x.btn, btnT: x.btn ? x.btn.t : '', btnGo: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); if (x.btn) x.btn.go(); } }; }) }));
  }
  // ●보조창
