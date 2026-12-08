  // ── 수업 > 클래스 덮어쓰기 (tools/gen-class.cjs) — 아래 메서드가 학생 표의 같은 이름 메서드를 대신한다 ──
  // 한 줄 = 클래스 하나. 원본 칸: 이름·과목·학년·담당 강사·시간표(요일마다 한 줄)·정원·수강료·개강일·종강일.
  // 계산 칸: 재원(이 클래스의 수강 중 등록 수, 학생 표 enr에서) · 상태(개강일·종강일·오늘) · 시간표 글(시간표 줄을 묶음).
  // 정규 수업은 모두 클래스 기반(1:1도 클래스), 보강만 클래스 없이 — 그래서 보강은 이 표에 없다.
  // 보조창(대표 261208 "학생 보조창 규칙 그대로"): 44px 줄 · 누르면 그 자리에서 고치기 · 고르는 칸은 드롭다운 · 설명은 (?) · 날짜는 달력.
  // 탭 = 정보 · 재원 명단 · 기록. 고친 값은 LX.ced[열쇠]로 덧씌움(열쇠 k0 = 처음 이름 — 이름을 바꿔도 등록 명단이 따라옴).
  CLS0() {
    // [이름, 과목, 학년, 담당 강사, 정원, 수강료(월), 개강일, 종강일] — 시간표 줄은 공용 시간표 저장(tools/tt-store.js, 수업 > 시간표와 같은 것)
    return [
      ['중2 수학 A반', '수학', '중2', '양가윤', '8', '320,000', '2026-03-02', ''],
      ['중3 수학 A반', '수학', '중3', '양가윤', '8', '340,000', '2026-03-02', ''],
      ['중2 영어 클리닉', '영어', '중2', '문하린', '6', '180,000', '2026-05-04', ''],
      ['초6 수학 기초반', '수학', '초6', '양가윤', '8', '260,000', '2027-03-02', ''],
      ['고1 영어 독해반', '영어', '고1', '문하린', '10', '300,000', '2026-03-02', '2026-11-30'],
      ['중1 수학 1:1', '수학', '중1', '양가윤', '1', '400,000', '2027-01-05', '']
    ];
  }
  TS() { return ['운영 중', '개강 예정', '종강']; }
  // [탭 이름, statusTabs 자리] — 탭 자리(stab) 3 = 전체(gen-class.cjs가 학생 표의 6을 3으로 바꿈)
  TL() { return [['운영 중', 0], ['개강 예정', 1], ['종강', 2], ['전체', 3]]; }
  TLabel(i) { return (this.TL()[i] || [''])[0]; }
  AT() { return ['과목', '학년', '담당 강사', '시간표', '재원', '정원', '수강료(월)', '개강일', '종강일', '상태']; }
  stC() { return { '운영 중': '#1E6B3A', '개강 예정': '#2349A3', '종강': '#6B6962' }; }
  stuEx() { return []; }
  clsSt(s, e) { const T = this.today(); if (s && s > T) return '개강 예정'; if (e && e < T) return '종강'; return '운영 중'; }
  // ── 시간표 줄 ──
  DAYS() { return ['월', '화', '수', '목', '금', '토', '일']; }
  ttSort(L) { const D = this.DAYS(); return (L || []).slice().sort((a, b) => D.indexOf(a[0]) - D.indexOf(b[0]) || String(a[1]).localeCompare(String(b[1]))); }
  // 같은 시각끼리 요일을 묶어 한 칸 글로: "월·수 17:00–18:30"
  ttText(L) { const G = []; this.ttSort(L).filter((t) => t[0]).forEach((t) => { const k = t[1] + '–' + t[2], g = G.find((x) => x.k === k); if (g) g.d.push(t[0]); else G.push({ k, d: [t[0]] }); }); return G.map((g) => g.d.join('·') + ' ' + g.k).join(', '); }
  hm(t) { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '')); return m ? (+m[1]) * 60 + (+m[2]) : null; }
  hmT(n) { const p = (x) => String(x).padStart(2, '0'); return p(Math.floor(n / 60)) + ':' + p(n % 60); }
  durT(a, b) { const x = this.hm(a), y = this.hm(b); if (x == null || y == null || y <= x) return ''; const d = y - x, h = Math.floor(d / 60), m = d % 60; return (h ? h + '시간' : '') + (h && m ? ' ' : '') + (m ? m + '분' : ''); }
  // 클래스별 수강 중 등록 수(학생 표 enr의 enrSt) — 등록은 클래스의 처음 이름(k0)으로 이어짐
  clsN() { const N = {}; this.stuSrc0().forEach((s) => (s.enr || []).forEach((e) => { if (this.enrSt(e) === '수강 중') N[e[0]] = (N[e[0]] || 0) + 1; })); return N; }
  stuData0() {
    return this.CLS0().map((c) => ({ k0: c[0], name: c[0], school: '', grade: c[2], reg: '', att: '', enr: [], ex: [], regCount: 0,
      f: { '과목': c[1], '학년': c[2], '담당 강사': c[3], '정원': c[4], '수강료(월)': c[5], '개강일': c[6], '종강일': c[7] } }));
  }
  // 이 클래스의 시간표 줄(공용 저장) — 끝난 줄은 빼되, 종강한 클래스는 마지막 시간표를 보여 줌. 줄 = [요일, 시작, 끝, 강의실, 줄 열쇠]
  ttOf(k0, f, L) { const T = this.today(), e = (f || {})['종강일'] || '', thr = e && e < T ? e : T;
    return this.ttSort((L || this.ttL()).filter((x) => x.cls === k0 && (!x.to || x.to >= thr)).map((x) => [x.day, x.s, x.e, x.room, x.k])); }
  stuData() {
    this.ttUndoIn();
    const X = this.state.lx || {}, del = X.del || {}, end = X.end || {}, CE = X.ced || {}, D = this.stuData0(), N = this.clsN(), TL = this.ttL();
    (X.dup || []).forEach((d) => { const i = D.findIndex((r) => r.name === d.src); if (i >= 0) D.splice(i + 1, 0, Object.assign({}, D[i], { k0: 'dup:' + d.name, name: d.name, f: Object.assign({}, D[i].f) })); });
    (X.bx || []).forEach((a) => D.push(Object.assign({ school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0 }, a, { k0: a.k0 || ('new:' + a.name), f: Object.assign({}, a.f) })));
    // 덧씌움 순서: 고친 값(ced) → 종강하기(end, 열쇠로) → 계산 칸(시간표는 공용 저장에서)
    return D.map((r) => { const o = CE[r.k0]; if (!o) return r; return Object.assign({}, r, { name: o.name, grade: o.grade, f: Object.assign({}, r.f, { '과목': o.subj, '학년': o.grade, '담당 강사': o.tch, '정원': o.cap, '수강료(월)': o.fee, '개강일': o.sd, '종강일': o.edd }) }); })
      .map((r) => { const f = Object.assign({}, r.f); if (end[r.k0]) f['종강일'] = end[r.k0]; const tt = this.ttOf(r.k0, f, TL); f['시간표'] = this.ttText(tt); f['재원'] = String(N[r.k0] || 0); return Object.assign({}, r, { f, tt, status: this.clsSt(f['개강일'] || '', f['종강일'] || '') }); })
      .filter((r) => !del[r.name]);
  }
  attrText(r, a) { if (!r) return ''; if (a === '이름' || a === '클래스') return r.name; if (a === '상태') return r.status; const x = (r.f || {})[a]; return x == null ? '' : String(x); }
  isNum(a) { return a === '재원' || a === '정원' || a === '수강료(월)'; }
  fType(a) { if (this.isNum(a)) return 'num'; if (a === '개강일' || a === '종강일') return 'date'; return ['과목', '학년', '담당 강사', '상태'].includes(a) ? 'sel' : 'text'; }
  nwPh() { return '새 클래스'; }
  amOpen(on) { if (on) this.addNew(); else this.setState({ am: false }); }
  // 새 클래스: 개강일을 오늘로 넣어 운영 중 탭에 만들고, 보조창을 열어 이름부터 고치게
  addNew() {
    const S = this.state, LX = JSON.parse(JSON.stringify(S.lx || {})), D = this.stuData();
    LX.bx = LX.bx || []; let k = 1, nm = '새 클래스'; while (D.some((r) => r.name === nm)) { k++; nm = '새 클래스 ' + k; }
    const k0 = 'new:' + Date.now().toString(36);
    LX.bx.push({ k0, name: nm, status: '운영 중', tt: [], f: { '재원': '0', '개강일': this.today(), '종강일': '' } });
    this.setState({ lx: LX, am: false, stab: S.stab === 3 ? 3 : 0 });
    const D2 = this.stuData(), i = D2.findIndex((r) => r.k0 === k0);
    this.setState({ row: i, none: false, aside: true, dtab: 0, ed: null, ie: null });
    this.notice("'" + nm + "' 줄을 만들었습니다 · 보조창에서 이름·시간표를 채우세요", S.lx || {});
    this.ieGo('name');
    // 이름 칸을 통째로 골라 두어 바로 덮어 쓰게
    if (typeof setTimeout !== 'undefined' && typeof document !== 'undefined') setTimeout(() => { const el = document.querySelector('input[data-ierow="name"]'); if (el && el.select) { el.focus(); el.select(); } }, 90);
  }
  endCls(names) {
    const S = this.state, LX = JSON.parse(JSON.stringify(S.lx || {})), T = this.today(), D = this.stuData();
    LX.end = LX.end || {}; const ks = []; names.forEach((n) => { const r = D.find((x) => x.name === n); if (r) { LX.end[r.k0] = T; ks.push(r.k0); } });
    // 공용 시간표도 오늘로 끝냄(되돌리기에 함께 실음)
    const before = JSON.parse(JSON.stringify(S.lx || {})), L0 = this.ttL(), L = L0.map((x) => (ks.includes(x.cls) && (!x.to || x.to > T) ? Object.assign({}, x, { to: T }) : x));
    if (JSON.stringify(L) !== JSON.stringify(L0)) { this.ttSave(L); before.__tt = L0; }
    this.setState({ lx: LX }); this.notice(names.length + '개 클래스의 종강일을 오늘(' + T + ')로 넣었습니다', before);
  }
  menuItems(r) { const go = (act) => (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.libAct(act, [r.name]); };
    const L = [{ label: '열기', sub: '보조창', d: 'M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6', pick: go('open') },
      { label: '복제', sub: '학생 없이', d: 'M9 9h11v11H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1', pick: go('dup') }];
    if (r.status !== '종강') L.push({ label: '종강하기', sub: '오늘까지 · 내일부터 종강', d: 'M5 12h14M12 5l7 7-7 7', pick: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.endCls([r.name]); } });
    L.push({ label: '삭제', sub: '휴지통으로', sep: true, d: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6', pick: go('del') });
    return L.map((m) => Object.assign({ sep: false, ink: '#1F1E1B' }, m)); }

  // ── 보조창: 그 자리에서 고치기 ──
  // 고치는 판(S.ed): 날짜는 점(2026.03.02), 시간표는 줄 목록
  edBuild(r) {
    const f = r.f || {}, dot = (x) => String(x || '').replace(/-/g, '.');
    const ed = { key: this.rowKey(r), name: r.name || '', subj: f['과목'] || '', grade: f['학년'] || '', tch: f['담당 강사'] || '', cap: f['정원'] || '', fee: f['수강료(월)'] || '', sd: dot(f['개강일']), edd: dot(f['종강일']), tt: this.ttSort(r.tt).map((t) => t.slice()) };
    ed.orig = JSON.stringify(ed); return ed;
  }
  nwCur() { return this.state.ed || null; }
  // 값 넣기: 시간표 칸 열쇠는 tt<줄><d요일|s시작|e끝|r강의실>. 시작을 바꾸면 수업 길이를 그대로 두고 끝도 옮김
  nwSet(k, val) {
    const S = this.state; if (!S.ed) return; const a = Object.assign({}, S.ed), m = /^tt(\d+)([dser])$/.exec(k);
    if (m) { const i = +m[1], j = 'dser'.indexOf(m[2]); a.tt = a.tt.map((t) => t.slice()); const t = a.tt[i]; if (!t) return;
      if (j === 1 || j === 2) { const d = String(val || '').replace(/\D/g, ''); if (/^\d{3,4}$/.test(d)) val = d.padStart(4, '0').slice(0, 2) + ':' + d.padStart(4, '0').slice(2); }
      if (j === 1) { const s0 = this.hm(t[1]), e0 = this.hm(t[2]), s1 = this.hm(val); if (s0 != null && e0 != null && e0 > s0 && s1 != null) t[2] = this.hmT(Math.min(s1 + e0 - s0, 23 * 60 + 50)); else if (e0 != null && s1 != null && e0 <= s1) t[2] = ''; }
      t[j] = val; }
    else a[k] = val;
    const u = Object.assign({}, S.nwu || {}); if (u.err) { u.err = Object.assign({}, u.err); delete u.err[k]; if (m) Object.keys(u.err).filter((x) => x.indexOf('tt' + m[1]) === 0).forEach((x) => delete u.err[x]); }
    this.setState({ ed: a, nwu: u });
  }
  // 고를 목록(예시): 과목·강의실은 쓰던 것 + 직접 입력, 담당 강사는 직원 화면의 재직 강사·원장
  subjList() { const L = ['수학', '영어', '국어', '과학', '사회']; this.stuData().forEach((r) => { const x = r.f['과목']; if (x && !L.includes(x)) L.push(x); }); return L; }
  roomList() { const L = ['강의실 1', '강의실 2', '강의실 3']; this.stuData().forEach((r) => (r.tt || []).forEach((t) => { if (t[3] && !L.includes(t[3])) L.push(t[3]); })); return L; }
  tchList() { return [['양가윤', '수학 · 본관'], ['문하린', '영어 · 본관'], ['김준영', '수학 · 2관'], ['강하다', '원장']]; }
  // 시각 목록: 시작 = 08:00~22:00 30분 간격(직접 입력 16:40 같은 것도), 끝 = 시작 뒤 10분 간격 4시간까지(수업 길이 함께)
  startList(cur) { const L = []; for (let n = 8 * 60; n <= 22 * 60; n += 30) L.push(this.hmT(n)); if (cur && !L.includes(cur)) { L.push(cur); L.sort(); } return L; }
  endList(s, cur) { const a = this.hm(s); if (a == null) return []; const L = []; for (let n = a + 10; n <= Math.min(a + 240, 23 * 60 + 50); n += 10) L.push(this.hmT(n)); if (cur && this.hm(cur) > a && !L.includes(cur)) { L.push(cur); L.sort(); } return L; }
  nwFields(r, accent) {
    if (!r) return [];
    const S = this.state, err = (S.nwu || {}).err || {};
    const base = { labD: 'block', isPair: false, isDd: false, moreOn: false, spOpen: false, isIn: false, isCh: false, hasPre: false, canAdd: false, adding: false, notAdding: true, req: false, lc: '#6B6962', v: '', ph: '', in: () => {}, blur: () => {}, errOn: false, errT: '', errA: '0', bd: '#CFCCC5', ageOn: false, age: '', ageR: 12, opts: [], pre: [], prOn: false, prIs: false, prT: '', prPick: () => {}, prBtnOn: false, prP: 'false', prBg: '', prInk: '', prBd: '', prWt: 500, prCur: 'default', prTip: '', isRo: false, roT: '', roC: '', roN: '', roA: '', pgc: 'minmax(0,1fr)', secOn: false, secT: '', secBt: '0', secPt: '0', secMt: '0', isRel: false, relOpen: false, relChips: [], relList: [], relEmpty: false, relQ: '', relN: '', relIn: () => {}, relTog: () => {}, relDone: () => {}, relKey: () => {}, hintOn: false, hintT: '', im: 'numeric', hdOn: false, hdP: 'false', hdBg: '', hdX: '0', hdTog: () => {}, hdSub: '', calOn: false, calOpen: false, isBtn: false, btnT: '', btnGo: () => {} };
    const one = (d) => Object.assign({}, base, { labD: 'none', isPair: true, pair: [Object.assign({}, d, { ldD: 'none', pos: 'right:0' })] });
    const two = (a, b, g) => Object.assign({}, base, { labD: 'none', isPair: true, pgc: g || 'minmax(0,1fr) minmax(0,1fr)', pair: [a, Object.assign({}, b, { pos: 'right:0' })] });
    const tx = (key, ph, kind) => { const v = r[key] || '', e = err[key] || ''; return Object.assign({}, base, { labD: 'none', isIn: true, v, ph, lc: e ? '#9B2C20' : '#6B6962', im: 'numeric',
      in: (ev) => { const raw = (ev && ev.target && ev.target.value) || '', d = raw.replace(/\D/g, ''); this.nwSet(key, kind === 'day' ? this.fmtBd(raw) : kind === 'won' ? (d ? Number(d.slice(0, 9)).toLocaleString('ko-KR') : '') : d.slice(0, 3)); },
      blur: () => this.nwBlur(key, kind), errOn: !!e, errT: e, errA: e ? '1' : '0', bd: e ? '#9B2C20' : '#CFCCC5' }, kind === 'day' ? this.nwCal(v, accent, key, 'day', key === 'sd' ? '개강일' : '종강일') : {}); };
    const dd = (key, label, list, cur, o) => this.nwDd(key, label, list.map((x) => (Array.isArray(x) ? { x: x[0], lv: x[1] } : { x, lv: '' })), cur, Object.assign({ search: false, lv: '', allowNew: false }, o), accent);
    const F = {
      subj: [one(dd('subj', '과목', this.subjList(), r.subj, { search: true, ph: '과목 찾기·직접 입력', empty: '과목 고르기', allowNew: true }))],
      grade: [one(dd('grade', '학년', this.gradesOf(''), r.grade, { empty: '학년 고르기' }))],
      tch: [one(dd('tch', '담당 강사', this.tchList(), r.tch, { search: true, ph: '강사 이름 찾기', empty: '담당 강사 고르기', lv: (this.tchList().find((x) => x[0] === r.tch) || [])[1] || '' }))],
      cap: [Object.assign(tx('cap', '예: 8', 'num'), {})],
      fee: [Object.assign(tx('fee', '예: 320,000', 'won'), {})],
      sd: [tx('sd', '예: 2027.03.02', 'day')], edd: [tx('edd', '비우면 계속 운영', 'day')]
    };
    (r.tt || []).forEach((t, i) => { const k = 'tt' + i;
      const dD = dd(k + 'd', '요일', this.DAYS(), t[0], { empty: '요일' }), rD = dd(k + 'r', '강의실', this.roomList(), t[3], { search: true, ph: '강의실 찾기·직접 입력', empty: '강의실', allowNew: true });
      const sD = dd(k + 's', '시작', this.startList(t[1]), t[1], { search: true, ph: '시각 찾기·직접 입력 (예: 16:40)', empty: '시작', allowNew: true });
      // 직접 적은 시각: 1640·16:40 모두 16:40으로, 꼴이 틀리면 넣기 버튼 대신 안내
      { const q = String((S.nwu || {}).sp === k + 's' ? (S.nwu || {}).spq || '' : '').trim(), dq = q.replace(/\D/g, ''), hm = dq.length >= 3 && dq.length <= 4 ? dq.padStart(4, '0').replace(/^(\d\d)(\d\d)$/, '$1:$2') : '', ok = hm && this.hm(hm) != null && +hm.slice(0, 2) < 24 && +hm.slice(3) < 60;
        if (sD.spNewOn) { if (ok && !sD.spList.some((x) => x.x === hm)) Object.assign(sD, { spNewT: hm + ' 로 넣기', spNew: () => this.nwDdPick(k + 's', hm) }); else Object.assign(sD, { spNewOn: false, spEmpty: !sD.spList.length, hintOn: !ok, hint: ok ? '' : '16:40 꼴로 적어 주세요' }); } }
      const eD = dd(k + 'e', '끝', this.endList(t[1], t[2]).map((x) => [x, this.durT(t[1], x)]), t[2], { empty: t[1] ? '끝' : '시작 먼저' });
      F['tt:' + i] = [two(dD, rD, 'minmax(0,2fr) minmax(0,3fr)'), two(sD, eD), Object.assign({}, base, { labD: 'none', isBtn: true, btnT: '이 요일 빼기', btnGo: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); this.ttDrop(i); } })]; });
    this._ieF = F; return [];
  }
  ttDrop(i) { const S = this.state; if (!S.ed) return; const a = Object.assign({}, S.ed); a.tt = a.tt.filter((_, j) => j !== i); this.setState({ ed: a, nwu: null }); this.ieAwayOff(); if (this.edDirty()) this.edCommit(); this.setState({ ie: null, ed: null }); }
  ieSecs(sel0, isNw0, edOn, ie, accent) {
    const S = this.state, fr = edOn ? S.ed : this.edBuild(sel0), err = (S.nwu || {}).err || {};
    const FL = edOn ? (this.nwFields(fr, accent), this._ieF || {}) : {};
    const ds = (x) => this.dtShow(x || ''), N = +((sel0.f || {})['재원'] || 0), cap = +(fr.cap || 0);
    const ttRows = fr.tt.map((t, i) => ['tt:' + i, t[0] ? t[0] + '요일' : '요일 고르기', t[1] ? t[1] + '–' + (t[2] || '?') : '', t[3] || '']);
    const G = [['기본', [['subj', '과목', fr.subj], ['grade', '학년', fr.grade], ['tch', '담당 강사', fr.tch, (this.tchList().find((x) => x[0] === fr.tch) || [])[1] || '']]],
      ['시간표', ttRows.concat([['tt:new', fr.tt.length ? '' : '시간표', '', '', 'add']])],
      ['운영', [['cap', '정원', fr.cap ? fr.cap + '명' : '', fr.cap ? (cap && N > cap ? '정원보다 ' + (N - cap) + '명 많음' : '재원 ' + N + '명') : ''], ['fee', '수강료(월)', fr.fee ? fr.fee + '원' : ''], ['sd', '개강일', ds(fr.sd)], ['edd', '종강일', ds(fr.edd)]]]];
    // 설명은 줄 이름 옆 (?)에만(학생 보조창 규칙)
    const HLP = { tch: '출결·수업 기록에 이 강사 이름이 남습니다. 직원 화면의 재직 강사·원장만 고를 수 있습니다.', 'tt:0': '요일마다 한 줄입니다. 같은 시각이 여러 요일이면 줄을 더 넣으세요. 표의 시간표 칸은 같은 시각끼리 묶어 보여 줍니다.', 'tt:new': '요일마다 한 줄입니다. 같은 시각이 여러 요일이면 줄을 더 넣으세요.', cap: '재원이 정원을 넘어도 등록은 됩니다. 넘으면 이 줄에 빨간 글씨로 알려 줍니다.', fee: '등록에 금액을 따로 적지 않으면 이 금액으로 청구합니다.', sd: '개강일이 오늘 뒤면 개강 예정 탭에 있다가, 그날부터 운영 중으로 옮겨 갑니다.', edd: '종강일까지 수업하고 다음 날부터 종강 탭으로 옮겨 갑니다. 비워 두면 계속 운영합니다.' };
    const eOf = (id) => { if (id.indexOf('tt:') === 0) { const p = 'tt' + id.slice(3); return Object.keys(err).filter((k) => k.indexOf(p) === 0 && /^tt\d+[dser]$/.test(k)).map((k) => err[k])[0] || ''; } return err[id] || ''; };
    return G.map(([title, rows], gi) => ({ title, tc: accent, bt: gi ? '1px solid #DAD8D2' : '0', pt: gi ? '16px' : '0', rows: rows.map(([id, k, x, sub, kind]) => {
      const act = ie === id, add = kind === 'add', e = eOf(id), over = id === 'cap' && cap && N > cap;
      return { id, k, v: add ? '+ 요일·시간 더하기' : (x || '비어 있음'), sub: sub || '', ink: add ? accent : (x ? (over ? '#9B2C20' : '#1F1E1B') : '#A3A099'), view: !act, act, actS: act ? '1' : '0', fl: act ? (FL[id] || []) : [], cur: act ? 'default' : 'pointer', lpt: '0', tip: act ? '' : (add ? '눌러서 요일 더하기' : '눌러서 고치기'),
        hlpOn: !!HLP[id] && !!k, hlpT: HLP[id] || '', hlpO: this.state.hlp === id && this._hlpOn === id ? '1' : '0', hlpX: this.state.hlp === id && this._hlpOn === id ? 'true' : 'false',
        hlpTog: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); this.hlpTog(id); },
        errOn: !!e, errT: e, hdOn: false, hdP: 'false', hdBg: '', hdX: '0', hdSub: '', hdTog: () => {},
        go: (ev) => { if (act) return; if (ev && ev.target && ev.target.closest && ev.target.closest('[data-hlp]')) return; this.ieGo(id); } };
    }) }));
  }
  ieGo(id) {
    let S = this.state; if (S.ie === id) return;
    if (S.ie && S.ie !== id && !this.ieCommit()) return;
    S = this.state; const r = this.stuData()[S.row] || this._sel0; if (!r || !r.name) return;
    let ed = S.ed && S.ed.key === this.rowKey(r) ? S.ed : this.edBuild(r);
    if (id === 'tt:new') { const last = ed.tt[ed.tt.length - 1] || ['', '', '', ''], D = this.DAYS(); const nd = last[0] ? (D.find((d) => D.indexOf(d) > D.indexOf(last[0]) + 1 && !ed.tt.some((t) => t[0] === d)) || '') : ''; ed = Object.assign({}, ed, { tt: ed.tt.concat([[nd, last[1], last[2], last[3]]]) }); id = 'tt:' + (ed.tt.length - 1); }
    this.setState({ ie: id, ed, nwu: S.ed === ed ? S.nwu : null });
    const DDK = { subj: 'subj', grade: 'grade', tch: 'tch' }, m = /^tt:(\d+)$/.exec(id), dk = DDK[id] || (m && !ed.tt[+m[1]][0] ? 'tt' + m[1] + 'd' : '');
    if (dk) this.nwDdPop(dk);
    if (typeof window === 'undefined' || !window.addEventListener) return;
    this.ieAwayOn();
    setTimeout(() => { if (dk || typeof document === 'undefined') return; const box = document.querySelector('[data-ierow="' + id + '"]'), el = box && (box.matches && box.matches('input') ? box : box.querySelector('input.nwi:not([data-ddq]),[data-dd]')); if (el && el.focus) el.focus(); }, 40);
  }
  // 고치는 칸 바깥을 누르면 저장(다시 열었을 때 남아 있던 고치는 중 상태에도 붙임)
  ieAwayOn() {
    if (typeof window === 'undefined' || !window.addEventListener) return; this.ieAwayOff();
    const h = (ev) => { const x = ev && ev.target, cur = this.state.ie; if (!cur) { this.ieAwayOff(); return; } if (x && x.closest && x.closest('[data-ierow="' + cur + '"],[data-ddpop],[data-cal],[role="dialog"]')) return; this.ieCommit(); };
    // Esc = 고치기 취소(열린 목록·달력이 있으면 그것만 닫힘), Enter = 저장(목록·달력·찾기 칸 밖에서)
    const k = (ev) => { const cur = this.state.ie, u = this.state.nwu || {}; if (!cur || !ev || ev.isComposing) return; const x = ev.target;
      if (ev.key === 'Escape') { if (u.sp || u.cal) return; ev.stopPropagation(); ev.preventDefault(); this.ieCancel(); }
      else if (ev.key === 'Enter' && !u.sp && !u.cal && x && x.closest && x.closest('[data-ierow="' + cur + '"]') && !x.closest('[data-dd],button')) { ev.stopPropagation(); ev.preventDefault(); this.ieCommit(); } };
    this._ieAway = h; this._ieKey = k; setTimeout(() => { if (this._ieAway === h) { window.addEventListener('pointerdown', h, true); window.addEventListener('keydown', k, true); } }, 0);
  }
  ieAwayOff() { if (typeof window !== 'undefined') { if (this._ieAway) window.removeEventListener('pointerdown', this._ieAway, true); if (this._ieKey) window.removeEventListener('keydown', this._ieKey, true); } this._ieAway = null; this._ieKey = null; }
  // 드롭다운을 열면 고른 값이 보이게 목록을 내림(시각 목록이 길어서)
  nwDdPop(key) {
    this.nwUp({ sp: key || false, spq: '', spi: -1 }); if (typeof window === 'undefined' || !window.addEventListener) return;
    if (this._spAway) { window.removeEventListener('pointerdown', this._spAway, true); this._spAway = null; } if (!key) return;
    this._spAway = (ev) => { const x = ev && ev.target; if (x && x.closest && x.closest('[data-ddpop],[data-dd]')) return; window.removeEventListener('pointerdown', this._spAway, true); this._spAway = null; if ((this.state.nwu || {}).sp) this.nwUp({ sp: false, spq: '' }); };
    setTimeout(() => { window.addEventListener('pointerdown', this._spAway, true); const el = document.querySelector('[data-ddpop] [data-ddq]') || document.querySelector('[data-ddpop]'); if (el && el.focus) el.focus(); let n = 0; const sc = () => { const a = document.querySelector('[data-ddpop] [role=option][aria-selected="true"]') || document.querySelector('[data-ddpop] [data-spa="1"]'), box = a && a.closest('[role=listbox]'); if (!a || !box) { if (n++ < 20) setTimeout(sc, 50); return; } box.scrollTop += a.getBoundingClientRect().top - box.getBoundingClientRect().top - (box.clientHeight - a.offsetHeight) / 2; }; sc(); }, 30);
  }
  // 칸을 떠날 때 확인 → 맞으면 바로 저장(되돌리기 가능), 틀리면 그 줄에 빨간 글씨로 남음
  ieCommit() {
    const S = this.state, id = S.ie; if (!id) return true; const a = S.ed;
    if (!a) { this.ieAwayOff(); this.setState({ ie: null }); return true; }
    if (id === 'name' && !String(a.name || '').trim()) { this.ieCancel(); return true; }
    const err = {}, und = (x) => String(x || '').replace(/\./g, '-');
    if (id === 'sd' || id === 'edd') { const m = this.dtErr(a[id]); if (m) err[id] = m; else if (a.sd && a.edd && und(a.edd) < und(a.sd)) err[id] = '종강일이 개강일보다 앞입니다.'; }
    let tt = a.tt; const mt = /^tt:(\d+)$/.exec(id);
    if (mt) { const i = +mt[1], t = tt[i];
      if (t && !t[1] && !t[2] && !t[3]) tt = tt.filter((_, j) => j !== i);
      else if (t) { const s = this.hm(t[1]), e = this.hm(t[2]);
        if (!t[0]) err['tt' + i + 'd'] = '요일을 골라 주세요.';
        else if (tt.some((x, j) => j !== i && x[0] === t[0] && x[1] === t[1])) err['tt' + i + 'd'] = t[0] + '요일 ' + t[1] + ' 수업이 이미 있습니다.';
        else if (s == null) err['tt' + i + 's'] = '시작 시각을 골라 주세요. 직접 적을 때는 16:40 꼴로.';
        else if (e == null || e <= s) err['tt' + i + 'e'] = '끝 시각은 시작보다 뒤여야 합니다.'; } }
    if (Object.keys(err).length) { this.nwUp({ err }); return false; }
    this.ieAwayOff(); if ((this.state.nwu || {}).sp) this.nwDdPop(false);
    if (tt !== a.tt) this.setState({ ed: Object.assign({}, a, { tt }) });
    if (this.edDirty()) this.edCommit(); this.setState({ ed: null, nwu: null, ie: null });
    return true;
  }
  edCommit() {
    const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null, nwu: null }); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), und = (x) => String(x || '').replace(/\./g, '-');
    const r = this.stuData().find((x) => this.rowKey(x) === e.key), k0 = r ? r.k0 : e.key;
    LX.ced = Object.assign({}, LX.ced || {}, { [k0]: { name: String(e.name).trim(), subj: e.subj, grade: e.grade, tch: e.tch, cap: e.cap, fee: e.fee, sd: und(e.sd), edd: und(e.edd) } });
    if (LX.end && LX.end[k0] && und(e.edd) !== LX.end[k0]) delete LX.end[k0];
    // 시간표는 공용 저장에: 보이던 줄은 그 자리에서 고치고(열쇠 그대로), 뺀 줄은 지우고, 새 줄은 개강일(없으면 오늘)부터. 종강일이 있으면 줄 끝도 그날
    const L0 = this.ttL(), L = this.ttClsSave(L0, k0, r ? r.tt : [], e.tt, und(e.sd), und(e.edd));
    if (JSON.stringify(L) !== JSON.stringify(L0)) { this.ttSave(L); before.__tt = L0; }
    this.keepAct(() => this.setState({ lx: LX, ed: null, nwu: null }));
    this.notice(String(e.name).trim() + ' 정보를 저장했습니다', before);
  }
  ttClsSave(L0, k0, shown, tt, sd, edd) {
    const keep = {}, T = this.today(); (shown || []).forEach((t) => { if (t[4]) keep[t[4]] = true; });
    const now = {}; tt.forEach((t) => { if (t[4]) now[t[4]] = t; });
    const L = L0.filter((x) => !(keep[x.k] && !now[x.k])).map((x) => { if (x.cls !== k0) return x; const t = now[x.k], y = Object.assign({}, x); if (t) Object.assign(y, { day: t[0], s: t[1], e: t[2], room: t[3] }); if (edd && (!y.to || y.to > edd)) y.to = edd; return y; });
    tt.filter((t) => !t[4] && t[0]).forEach((t) => L.push({ k: this.ttNewK(), cls: k0, day: t[0], s: t[1], e: t[2], room: t[3], from: sd && sd > T ? sd : T, to: edd || '' }));
    return L;
  }
  // 재원 명단 탭: 이 클래스 등록(학생 표 enr) — 수강 중 · 예정 · 보류, 끝난 등록은 아래 묶음
  // 재원 명단 줄을 누르면 학생 화면으로 가서 그 학생 보조창을 엶(앱 틀의 화면 이동 + open)
  goStu(k) { try { parent.postMessage({ hada: 1, from: 'cls', go: 'stu', rs: 1, ss: 0, open: k, sync: {} }, '*'); } catch (e) {} }
  rosterVals(r, accent) {
    const dt = (x) => String(x || '').replace(/-/g, '/'), G = { '수강 중': [], '예정': [], '보류': [], '종료': [] };
    this.stuSrc0().forEach((s) => (s.enr || []).forEach((e) => { if (e[0] !== r.k0) return; const st = this.enrSt(e); (G[st] || G['종료']).push({ go: () => this.goStu(s.k0 || s.name), name: s.name, ini: Array.from(s.name)[0], sub: [s.school, s.grade].filter(Boolean).join(' · '), per: st === '종료' ? dt(e[1]) + ' – ' + dt(e[2]) : (e[1] ? dt(e[1]) + '부터' : '등록일 전'), st, sink: { '수강 중': '#1E6B3A', '예정': '#2349A3', '보류': '#8A4A0B', '종료': '#6B6962' }[st], sbg: { '수강 중': '#DDF1E3', '예정': '#E1EAFB', '보류': '#FDEBD9', '종료': '#EFEEEB' }[st] }); }));
    Object.values(G).forEach((L) => L.sort((a, b) => a.name.localeCompare(b.name, 'ko')));
    const N = G['수강 중'].length, cap = +((r.f || {})['정원'] || 0), over = cap && N > cap;
    const groups = [['수강 중', G['수강 중']], ['예정 · 보류', G['예정'].concat(G['보류'])], ['끝난 등록', G['종료']]].filter((g) => g[1].length).map(([title, rows], gi) => ({ title: title + ' ' + rows.length + '명', tc: gi ? '#6B6962' : accent, bt: gi ? '1px solid #DAD8D2' : '0', pt: gi ? '16px' : '0', rows }));
    return { rsT: '재원 ' + N + '명', rsCap: cap ? (over ? '정원 ' + cap + '명 · ' + (N - cap) + '명 많음' : '정원 ' + cap + '명 · 빈자리 ' + (cap - N)) : '정원 없음', rsCapInk: over ? '#9B2C20' : '#6B6962', rsGroups: groups, rsNone: !groups.length };
  }
  renderVals() {
    const v = this.renderValsS(), S = this.state, accent = this.props.accent ?? '#2F4FA8', sel0 = this._sel0 || {}, dtab = S.dtab || 0;
    v.addTipOn = false; if (S.ie && !this._ieAway) this.ieAwayOn();
    if (Array.isArray(v.barActs)) v.barActs = v.barActs.filter((a) => a.label !== '메시지 보내기');
    const tabs = ['정보', '재원 명단', '기록'];
    v.drawerTabs = tabs.map((label, i) => ({ label, on: dtab === i, line: dtab === i ? accent : 'transparent', ink: dtab === i ? '#1F1E1B' : '#6B6962', weight: dtab === i ? 700 : 500, pick: () => { if (this.state.ie && !this.ieCommit()) return; this.setState({ dtab: i }); } }));
    v.showInfo = dtab === 0; v.showRoster = dtab === 1; v.showMemo = dtab === 2; v.showReg = false; v.showAlim = false; v.showOther = false;
    const f = sel0.f || {}, st = sel0.status;
    v.sel = Object.assign({}, v.sel, { sink: this.stC()[st] || '#6B6962', sbg: { '운영 중': '#DDF1E3', '개강 예정': '#E1EAFB', '종강': '#EFEEEB' }[st] || '#EFEEEB', sub: [f['과목'], f['학년'], f['담당 강사']].filter(Boolean).join(' · ') || '-' });
    v.stWhy = '상태는 개강일·종강일로 저절로 정해집니다';
    Object.assign(v, this.rosterVals(sel0, accent));
    // 클래스 이름 표(처음 이름 → 지금 이름)를 공용 저장에 — 시간표·등록 화면이 따라 보여 줌
    { const N = {}; this.stuData().forEach((r) => { N[r.k0] = r.name; }); const raw = JSON.stringify(N); if (raw !== this.ttLS('hada-v3-cls')) { try { localStorage.setItem('hada-v3-cls', raw); } catch (e) {} } }
    return v;
  }
