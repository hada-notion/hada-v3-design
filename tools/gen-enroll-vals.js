  // ── 학생 > 등록 덮어쓰기 (tools/gen-enroll.cjs) — 아래 메서드가 학생 표의 같은 이름 메서드를 대신한다 ──
  // 한 줄 = 등록 한 건(학생 × 클래스 × 기간). 서버 표 academy.enrollments(학생·클래스·등록일·종료일)와 같은 칸.
  // 데이터 원본은 학생 표의 enr(학생 보조창 "등록" 탭과 같은 것) — 여기서 따로 만들지 않는다.
  // 저장은 하나: 이 화면의 lx = 브라우저 저장 hada-v3-enr(tools/build-app.cjs) — 학생 표가 같은 것을 읽어 학생 보조창 등록 탭·학생 상태를 만든다(대표 261208).
  // 상태는 고르지 않고 날짜로 계산(enrStat): 보류 스위치 켬 → 보류, 시작일 비움·오늘 뒤 → 예정, 종료일 지남 → 종료, 나머지 수강 중(C-P31, 3891f7c).
  CLS() {
    return {
    };
  }
  TS() { return ['수강 중', '예정', '보류', '종료']; }
  // [탭 이름, statusTabs 자리] — 탭 자리(stab) 4 = 전체(gen-enroll.cjs가 학생 표의 6을 4로 바꿈)
  TL() { return [['수강 중', 0], ['예정', 1], ['보류', 2], ['종료', 3], ['전체', 4]]; }
  TLabel(i) { return (this.TL()[i] || [''])[0]; }
  // 첫 열(고정 · 누르면 보조창) = 학생, 다음 = 클래스(대표 261208 "등록 열 숨기고 학생이 첫 열", 등록-어긋남-안 4번 1안). 줄 열쇠(r.name)는 그대로 "학생 · 클래스"
  AT() { return ['클래스', '교과', '등록일', '종료일', '상태', '학년', '학교', '담당 강사', '수강료(월)']; }
  nmCell(r) { return (r && r.f && r.f['학생']) || (r ? r.name : '') || this.nwPh(); }
  stC() { return { '수강 중': '#1E6B3A', '예정': '#2349A3', '보류': '#8A4A0B', '종료': '#6B6962' }; }
  stuEx() { return []; }
  enrStat(f) { return (f || {})['보류'] === '켬' ? '보류' : this.enrSt(['', (f || {})['등록일'] || '', (f || {})['종료일'] || '']); }
  stuData0() {
    const CL = this.CLS(), rows = [];
    this.stuSrc0().forEach((s) => (s.enr || []).forEach((e) => { const C = CL[e[0]] || ['', '', ''], nm = s.name + ' · ' + e[0];
      rows.push({ name: nm, k0: nm, school: s.school, grade: s.grade, reg: '', att: '', enr: [], ex: [], regCount: 0, status: this.enrSt(e),
        f: { '학생': s.name, '클래스': e[0], '교과': C[0], '등록일': e[1], '종료일': e[2], '학년': s.grade, '학교': s.school, '담당 강사': C[1], '수강료(월)': C[2], '보류': '' } }); }));
    // 기본 순서: 클래스 → 학생
    return rows.sort((a, b) => a.f['클래스'].localeCompare(b.f['클래스'], 'ko') || a.f['학생'].localeCompare(b.f['학생'], 'ko'));
  }
  stuData() {
    const X = this.state.lx || {}, del = X.del || {}, end = X.end || {}, D = this.stuData0();
    (X.dup || []).forEach((d) => { const i = D.findIndex((r) => r.name === d.src); if (i >= 0) D.splice(i + 1, 0, Object.assign({}, D[i], { name: d.name, k0: d.name, f: Object.assign({}, D[i].f) })); });
    (X.bx || []).forEach((a) => D.push(Object.assign({ school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0 }, a, { k0: a.name, f: Object.assign({}, a.f) })));
    // 예전 종료하기 저장(lx.end)도 읽음
    D.forEach((r) => { if (end[r.name]) { r.f['종료일'] = end[r.name]; } r.status = this.enrStat(r.f); });
    return D.filter((r) => !del[r.name]);
  }
  // 저장 전 새 등록(state.nd)은 늘 맨 끝 한 줄 — 표·개수에는 안 들어가고 보조창에만(draft, 학생 표 새 학생과 같은 길)
  stuDataFin() {
    const D = this.stuDataA(), nd = this.state.nd; if (!nd) return D;
    const r = { draft: true, k0: '__new', name: '새 등록', school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0, f: Object.assign({}, nd.f) };
    // 학생·클래스를 다 고르기 전에는 상태 꼬리표 = 회색 "저장 전"(C-P31 01 "클래스를 고르면 정해집니다")
    this.axReSt(r); if (!(r.f['학생'] && r.f['클래스'])) { r.name = (r.f['학생'] || '학생') + ' · ' + (r.f['클래스'] || '클래스'); r.status = '저장 전'; }
    D.push(r); return D;
  }
  attrText(r, a) { if (!r) return ''; if (a === '이름' || a === '등록' || a === '학생') return (r.f || {})['학생'] || r.name; if (a === '시간표') return this.slotText(r); if (a === '클래스') return this.clsNm((r.f || {})['클래스'] || ''); if (a === '상태') return r.status; if (a === '보류') return (r.f || {})['보류'] === '켬' ? '켬' : ''; const x = (r.f || {})[a]; return x == null ? '' : String(x); }
  isNum(a) { return a === '수강료(월)'; }
  fType(a) { if (this.isNum(a)) return 'num'; if (a === '등록일' || a === '종료일') return 'date'; return ['학생', '클래스', '교과', '상태', '학년', '학교', '담당 강사'].includes(a) ? 'sel' : 'text'; }
  nwPh() { return '새 등록'; }
  amOpen(on) { if (on) this.addNew(); else this.setState({ am: false }); }
  // 보조창 칸 = 표 열 + 등록 보류 스위치(종료일 다음)
  axAT(r) { const A = ['학생'].concat(this.AT()); A.splice(A.indexOf('종료일') + 1, 0, '보류', '시간표'); return A; }
  // ── 수강 시간(대표 261208, 안 2번 2안 · 서버 v3 1ddc5b6 docs/화면-창구-연결.md 5-2): f.enrollment_slots = [{ timetable_id, valid_from, valid_to }]
  //    줄이 없으면(또는 그 날 걸린 줄이 없으면) 클래스 시간표 전부. 같은 클래스 시간표만, 기간 거꾸로 거절. 다른 시간표로 옮기기 = 옛 줄 valid_to 전날 + 새 줄 valid_from 그날
  //    옛 임시 이름 f['시간표'](열쇠 배열)는 기간 없는 줄로 읽음
  slotRows(f) { f = f || {}; if (Array.isArray(f.enrollment_slots)) return f.enrollment_slots; return Array.isArray(f['시간표']) ? f['시간표'].map((k) => ({ timetable_id: k, valid_from: '', valid_to: '' })) : []; }
  slotOn(f, d) { d = d || this.today(); return this.slotRows(f).filter((x) => (!x.valid_from || x.valid_from <= d) && (!x.valid_to || x.valid_to >= d)).map((x) => x.timetable_id); }
  slotsOf(cls) { const k0 = this.clsK0(cls || ''); return this.ttL().filter((x) => x.cls === k0 && !(x.to && x.to < this.today())).map((x) => ({ k: x.k, label: x.day + ' ' + x.s + '–' + x.e, sub: (x.room || '') + (x.from && x.from > this.today() ? ' · ' + this.dotOf(x.from) + '부터' : '') })); }
  slotText(r, ax) { const f = (r && r.f) || {}, L = this.slotsOf(f['클래스']), sel = this.slotOn(f);
    const nx = this.slotRows(f).filter((x) => x.valid_from && x.valid_from > this.today()).map((x) => x.valid_from).sort()[0];
    const got = L.filter((x) => sel.includes(x.k)), all = this.slotShort(L.map((x) => x.label.split('–')[0]), ax), t = !got.length ? (ax && all ? all : '클래스 모든 시간' + (all ? '(' + all + ')' : '')) : got.map((x) => x.label.split('–')[0]).join(' · ') + ' 만';
    return t + (nx ? ' · ' + this.dotOf(nx) + '부터 바뀜' : ''); }
  // 시간 목록 줄이기: 보조창(ax)에서 시작 시각이 모두 같으면 '월·수 16:00', 아니면 '월 16:00 · 수 17:00'
  slotShort(T, ax) { const tm = T.map((x) => x.split(' ').slice(1).join(' ')); return ax && T.length > 1 && tm.every((x) => x === tm[0]) ? T.map((x) => x.split(' ')[0]).join('·') + ' ' + tm[0] : T.join(' · '); }
  slotOpen(r) { if (!r) return; if (!r.f['클래스']) { this.flash('클래스를 먼저 고르세요'); return; } this.setState({ em: { mode: 'slot', key: r.k0, names: [r.name], sel: this.slotOn(r.f), d: this.dotOf(this.today()) } }); }
  // ── 수강료(안 3번 1안 · 서버 5-2): f.fee = 이 학생만(숫자 글자 '200000', 비우면 클래스 값) · f.fee_applied = 계산(읽기만, fee 없으면 클래스 fee)
  //    표·보조창 "수강료(월)" = fee_applied를 1,000 꼴로. 옛 임시 이름 f['금액']('200,000')도 읽음
  digits(v) { return String(v == null ? '' : v).replace(/[^0-9]/g, ''); }
  feeOf(f) { f = f || {}; return 'fee' in f ? this.digits(f.fee) : this.digits(f['금액']); }
  amtFix(v, cls) { const d = this.digits(v); if (!d) return ''; const C = this.CLS()[this.clsK0(cls || '')]; return C && this.digits(C[2]) === String(Number(d)) ? '' : String(Number(d)); }
  axCol(a) { return 'c' + this.axAT().indexOf(a); }
  // 새 등록(C-P31 01): 보조창 하나에 학생 → 클래스 → 기간 + 보류 스위치. [저장]을 눌러야 표에 들어감. 시작일 기본 오늘(모르면 비움 = 예정)
  addNew(pre) {
    const S = this.state, P = pre || {}, n = this.stuDataA().length;
    const nd = { prev: S.nd ? S.nd.prev : S.row, f: { '학생': P['학생'] || '', '클래스': P['클래스'] || '', '등록일': this.today(), '종료일': '', '보류': '' } };
    this.setState({ nd, row: n, aside: true, none: false, am: false, ie: null, ed: null, nwu: null, dtab: 0 });
    if (typeof setTimeout !== 'undefined') setTimeout(() => this.ieGo(this.axCol(nd.f['학생'] ? '클래스' : '학생')), 80);
  }
  ndCancel() { const S = this.state, p = S.nd ? S.nd.prev : 0; if (this.ieAwayOff) this.ieAwayOff(); this.setState({ nd: null, ie: null, ed: null, nwu: null, row: typeof p === 'number' ? p : 0 }); }
  // 같은 학생이 이 클래스에 수강 중·예정·보류 등록이 있으면 막음(종료된 등록은 다시 등록 가능, C-P32 02)
  enrBusy(stu, cls, skipK) { return this.stuDataA().find((x) => x.k0 !== skipK && x.f['학생'] === stu && x.f['클래스'] === cls && x.status !== '종료'); }
  ndSave() {
    const S = this.state, nd = S.nd; if (!nd) return; if (S.ie && !this.ieCommit()) return;
    const f = Object.assign({}, (this.state.nd || nd).f); if (f['클래스']) f['클래스'] = this.clsK0(f['클래스']); const stu = f['학생'], cls = f['클래스'];
    if (!stu || !cls) { this.flash(!stu ? '학생을 고르세요' : '클래스를 고르세요'); return; }
    const b = this.enrBusy(stu, cls); if (b) { this.flash(stu + '은(는) 이미 ' + cls + '에 ' + b.status + '입니다 · 기간을 변경하려면 그 등록을 여세요'); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})); LX.bx = LX.bx || [];
    const D = this.stuDataA(); let nm = stu + ' · ' + cls, k = 1; while (D.some((r) => r.k0 === nm) || LX.bx.some((a) => a.name === nm)) { k++; nm = stu + ' · ' + cls + ' (' + k + ')'; }
    LX.bx.push({ name: nm, f: { '학생': stu, '클래스': cls, '등록일': f['등록일'] || '', '종료일': f['종료일'] || '', '보류': f['보류'] || '', fee: this.amtFix(f.fee, cls), enrollment_slots: this.slotRows(f) } });
    const st = this.enrStat(f), tab = { '수강 중': 0, '예정': 1, '보류': 2, '종료': 3 }[st];
    this.setState({ lx: LX, nd: null, ie: null, ed: null, nwu: null, stab: S.stab === 4 ? 4 : tab });
    const i = this.stuData().findIndex((r) => r.k0 === nm); if (i >= 0) this.setState({ row: i });
    this.notice(stu + ' · ' + cls + ' 등록을 저장했습니다(' + st + ')', before);
  }
  // 보조창 칸 고치기: 저장 전 새 등록은 nd에, 저장된 줄은 lx.ed에(aside-vals edCommitA)
  edCommit() {
    const S = this.state, e = S.ed;
    // 저장된 줄: 공용 고치기(edCommitA) 뒤에 수강료(월) → 금액(비우거나 클래스 값과 같으면 클래스 따라감), 클래스가 바뀌면 고른 시간표는 비움
    if (!e || e.key !== '__new' || !S.nd) { const k = e && e.key; this.edCommitA(); const LX = this.state.lx || {}, o = k && LX.ed && LX.ed[k];
      if (o && o.f && ('수강료(월)' in o.f || '클래스' in o.f)) { const L2 = JSON.parse(JSON.stringify(LX)), f = L2.ed[k].f, r = this.stuDataA().find((x) => x.k0 === k), cls = f['클래스'] || (r && r.f['클래스']);
        if ('수강료(월)' in f) { f.fee = this.amtFix(f['수강료(월)'], cls); delete f['수강료(월)']; delete f['금액']; }
        this.setState({ lx: L2 }); }   // 클래스를 변경하면 옛 클래스 시간표 열쇠는 slotText가 걸러 "클래스 모든 시간"으로 보임
      return; }
    const o = JSON.parse(e.orig || '{}'), f = Object.assign({}, S.nd.f); let picked = '';
    this.axAT().forEach((a, i) => { const k = 'c' + i; if (this.axRo(a) || e[k] === o[k]) return; const v = String(e[k] || '').trim(); f[a] = this.axKind(a) === 'day' ? v.replace(/\./g, '-') : v; picked = picked || a; });
    if ('수강료(월)' in f && e[this.axCol('수강료(월)')] !== o[this.axCol('수강료(월)')]) { f.fee = this.amtFix(f['수강료(월)'], f['클래스']); }
    delete f['수강료(월)']; if (picked === '클래스') f.enrollment_slots = [];
    this.setState({ nd: Object.assign({}, S.nd, { f }), ed: null, nwu: null });
    // 학생을 고르면 클래스 고르기가 바로 열림(C-P32 01)
    if (picked === '학생' && f['학생'] && !f['클래스'] && typeof setTimeout !== 'undefined') setTimeout(() => this.ieGo(this.axCol('클래스')), 80);
  }
  axKind(a) { if (a === '상태') return 'sel'; if (a === '보류' || a === '시간표') return 'txt'; const t = this.fType(a); return t === 'date' ? 'day' : t === 'num' ? 'num' : t === 'sel' ? 'sel' : 'txt'; }
  holdTog(r) {
    if (!r) return; const on = (r.f || {})['보류'] !== '켬', S = this.state;
    if (r.draft) { this.setState({ nd: Object.assign({}, S.nd, { f: Object.assign({}, S.nd.f, { '보류': on ? '켬' : '' }) }) }); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})); LX.ed = LX.ed || {};
    const c = LX.ed[r.k0] || {}; LX.ed[r.k0] = { name: c.name || '', f: Object.assign({}, c.f || {}, { '보류': on ? '켬' : '' }) };
    this.setState({ lx: LX }); const i = this.stuData().findIndex((x) => x.k0 === r.k0); if (i >= 0) this.setState({ row: i });
    this.notice(r.name + (on ? ' · 등록 보류로 이동했습니다' : ' · 등록 보류를 풀었습니다(' + this.enrStat(Object.assign({}, r.f, { '보류': '' })) + ')'), before);
  }
  // 학생 보조창 등록 탭에서 넘어옴(tools/build-app.cjs goto → enrGo): 그 줄 열기 · 새 등록(학생 미리 채움) · 종료하기
  enrGoTo(o) {
    if (!o) return; if (o.nw != null) { this.addNew({ '학생': o.nw }); return; }
    const D = this.stuData(), i = D.findIndex((r) => !r.draft && (r.name === o.name || r.k0 === o.name));
    if (i < 0) { this.flash("'" + o.name + "' 등록을 찾지 못했습니다"); return; }
    this.setState({ stab: 4, row: i, aside: true, none: false, nd: null, ie: null, ed: null, dtab: 0 });
    if (o.end) this.endEnr([D[i].name]);
  }
  menuItems(r) { const go = (act) => (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.libAct(act, [r.name]); }, stp = (e) => { if (e && e.stopPropagation) e.stopPropagation(); };
    const L = [{ label: '복제', sub: '', d: 'M9 9h11v11H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1', pick: go('dup') }];
    if (r.status === '수강 중' || r.status === '예정') {
      L.push({ label: '종료하기', sub: '마지막 수업 날 고르기 · 기본 오늘', d: 'M5 12h14M12 5l7 7-7 7', pick: (e) => { stp(e); this.endEnr([r.name]); } });
      L.push({ label: '다른 반으로 이동', sub: '옛 등록 종료 + 새 등록', d: 'M7 7h11l-3-3M17 17H6l3 3', pick: (e) => { stp(e); this.moveEnr(r.name); } }); }
    L.push({ label: '삭제', sub: '휴지통으로', sep: true, d: 'M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6', pick: go('del') });
    return L.map((m) => Object.assign({ sep: false, ink: '#1F1E1B' }, m)); }
  // 줄 보조창(tools/aside-vals.js): 학생·클래스는 목록에서만 고름, 교과·강사·수강료는 클래스를, 학년·학교는 학생을 따라옴, 이름 = "학생 · 클래스"
  // 학생 목록 = 예시 학생 + 학생 표에서 새로 추가한 학생(같은 브라우저 저장)
  axOpts(a) {
    if (a === '클래스') return Object.keys(this.CLS()).map((c) => this.clsNm(c));
    if (a !== '학생') return [];
    let add = []; try { const t = typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-screen-stu'); const o = t ? JSON.parse(t) : null; add = (((o || {}).s || {}).lx || {}).add || []; } catch (e) { add = []; }
    return this.stuSrc0().map((s) => s.name).concat(add.map((x) => String(x.name || '').trim()).filter(Boolean)).filter((x, i, L) => L.indexOf(x) === i);
  }
  // 클래스 이름 따라가기(클래스 화면 저장 hada-v3-cls, tools/tt-store.js): 저장은 처음 이름, 보이기는 지금 이름
  enrNm(r) { const f = (r && r.f) || {}; return f['학생'] && f['클래스'] ? f['학생'] + ' · ' + this.clsNm(f['클래스']) : (r ? r.name : ''); }
  axReSt(r) {
    if (r.f['클래스']) r.f['클래스'] = this.clsK0(r.f['클래스']);
    const C = this.CLS()[r.f['클래스']], s = this.stuSrc0().find((x) => x.name === r.f['학생']);
    { const own = this.feeOf(r.f); r.f.fee = own; r.f.fee_applied = own || (C ? this.digits(C[2]) : ''); r.f['수강료(월)'] = r.f.fee_applied ? Number(r.f.fee_applied).toLocaleString('ko-KR') : ''; delete r.f['금액']; }
    if (C) { r.f['교과'] = C[0]; r.f['담당 강사'] = C[1]; }
    if (s) { r.f['학년'] = s.grade; r.f['학교'] = s.school; r.school = s.school; r.grade = s.grade; }
    if (r.f['학생'] && r.f['클래스']) r.name = r.f['학생'] + ' · ' + r.f['클래스'];
    r.status = this.enrStat(r.f);
  }
  // ── 종료하기(C-P33) · 다른 반으로 옮기기(C-P34) 창: state.em = { mode, names, d, cls } ──
  isoOf(t) { const m = String(t || '').match(/(\d{4})\D*(\d{1,2})\D*(\d{1,2})/); if (!m) return ''; const p = (x) => String(x).padStart(2, '0'), iso = m[1] + '-' + p(m[2]) + '-' + p(m[3]), d = new Date(iso + 'T00:00:00'); return isNaN(d) || d.getDate() !== +m[3] ? '' : iso; }
  isoAdd(iso, n) { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); const p = (x) => String(x).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  kday(iso) { const d = new Date(iso + 'T00:00:00'), y = d.getFullYear() !== +this.today().slice(0, 4) ? d.getFullYear() + '년 ' : ''; return y + (d.getMonth() + 1) + '월 ' + d.getDate() + '일(' + '일월화수목금토'[d.getDay()] + ')'; }
  dotOf(iso) { return String(iso || '').replace(/-/g, '.'); }
  endEnr(names) { this.setState({ em: { mode: 'end', names: names.slice(), d: this.dotOf(this.today()) } }); }
  moveEnr(name) { this.setState({ em: { mode: 'move', names: [name], d: this.dotOf(this.isoAdd(this.today(), 1)), cls: '' } }); }
  emSet(o) { this.setState({ em: Object.assign({}, this.state.em, o) }); }
  emCheck() {
    const E = this.state.em, T = this.today(), D = this.stuData(), rows = E.names.map((n) => D.find((r) => r.name === n)).filter(Boolean), d = this.isoOf(E.d), C = this.CLS();
    const R = { rows, d, err: '', guide: '', g2: '', warn: false, ok: false };
    if (E.mode === 'end') {
      const use = rows.filter((r) => r.status === '수강 중' || r.status === '예정'); R.use = use; R.skip = rows.length - use.length;
      if (!d) { R.err = '날짜를 2026.12.08처럼 적어 주세요'; return R; }
      if (!use.length) { R.err = '종료할 수 있는 등록이 없습니다(이미 종료 · 보류)'; return R; }
      const early = use.find((r) => r.f['등록일'] && d < r.f['등록일']); if (early) { R.err = early.name + ' — 시작일(' + this.dotOf(early.f['등록일']) + ')보다 앞 날로는 끝낼 수 없습니다 · 시작 전 등록은 삭제하세요'; return R; }
      R.guide = this.kday(d) + '까지 수업 · ' + this.kday(this.isoAdd(d, 1)) + '부터 종료';
      if (d < T) { R.warn = true; R.g2 = '지난날이라 바로 종료 탭으로 갑니다 · 출결 · 보강 기록은 삭제하지 않습니다'; }
      else if (d > T) R.g2 = '그때까지는 수강 중 탭에 그대로 · ' + Math.round((new Date(d) - new Date(T)) / 864e5) + '일 남음';
      R.ok = true; return R;
    }
    const r = rows[0]; R.use = rows; R.skip = 0; if (!r) { R.err = '등록을 찾지 못했습니다'; return R; }
    if (!E.cls) { R.err = '새 반을 고르세요'; return R; }
    if (!d) { R.err = '날짜를 2026.12.09처럼 적어 주세요'; return R; }
    if (r.f['등록일'] && d <= r.f['등록일']) { R.err = '새 반 첫 수업 날이 지금 등록 시작일(' + this.dotOf(r.f['등록일']) + ')과 같거나 앞입니다 · 이럴 땐 이동가 아니라 보조창에서 클래스를 수정하세요'; return R; }
    const a = C[r.f['클래스']] || [], b = C[E.cls] || [];
    R.guide = this.clsNm(r.f['클래스']) + ' ' + this.kday(this.isoAdd(d, -1)) + '까지 · ' + this.clsNm(E.cls) + ' ' + this.kday(d) + '부터';
    R.g2 = '수강료(월) ' + (a[2] === b[2] ? '같음(' + b[2] + ')' : a[2] + ' → ' + b[2]) + ' · 담당 강사 ' + (a[1] === b[1] ? '같음(' + b[1] + ')' : a[1] + ' → ' + b[1]) + ' · 요일 ' + (a[3] === b[3] ? '같음' : a[3] + ' → ' + b[3]);
    if (d <= T) R.warn = true; R.ok = true; return R;
  }
  // 시간표 고르기 창(mode 'slot'): 비움 = 클래스 모든 시간
  // 시작 전(저장 전 · 시작일 비움 · 시작일이 오늘 뒤) 등록은 줄을 통째로 바꿈(기간 비움 = 등록 기간 그대로).
  // 시작한 등록은 [바뀌는 날] d부터: 빠지는 줄 valid_to = d 전날, 새 줄 valid_from = d(서버 5-2 "다른 시간표로 옮기기"). d 이후 시작 예정 줄은 새로 짬
  slotPlan(r, sel, dTxt) {
    const f = (r && r.f) || {}, T = this.today(), st = f['등록일'] || '', fresh = !!(r && r.draft) || !st || st > T, k0 = this.clsK0(f['클래스'] || '');
    const own = new Set(this.ttL().filter((x) => x.cls === k0).map((x) => x.k)), R = { fresh, rows: [], err: '', d: '' };
    if (fresh) R.rows = sel.map((k) => ({ timetable_id: k, valid_from: '', valid_to: '' }));
    else {
      const d = this.isoOf(dTxt); R.d = d; if (!d) { R.err = '날짜를 2026.12.08처럼 적어 주세요'; return R; }
      if (d < st) { R.err = '시작일(' + this.dotOf(st) + ')보다 앞 날로는 바꿀 수 없습니다'; return R; }
      const keep = [];
      this.slotRows(f).forEach((x) => { if (x.valid_from && x.valid_from >= d) return; const on = !x.valid_to || x.valid_to >= d;
        if (!on) { R.rows.push(x); return; } if (sel.includes(x.timetable_id)) { R.rows.push(x); keep.push(x.timetable_id); return; }
        R.rows.push(Object.assign({}, x, { valid_to: this.isoAdd(d, -1) })); });
      sel.filter((k) => !keep.includes(k)).forEach((k) => R.rows.push({ timetable_id: k, valid_from: d, valid_to: '' }));
    }
    // 서버 거절 문구 그대로(enrollment_slots 지킴이)
    if (R.rows.some((x) => !own.has(x.timetable_id))) R.err = '그 클래스의 시간표가 아님';
    else if (R.rows.some((x) => x.valid_from && x.valid_to && x.valid_to < x.valid_from)) R.err = '연결 기간이 거꾸로';
    return R;
  }
  slotSave() {
    const S = this.state, E = S.em, sel = (E.sel || []).slice(), isNew = E.key === '__new' && S.nd;
    const r = isNew ? this.stuData().find((x) => x.k0 === '__new') : this.stuData().find((x) => x.k0 === E.key); if (!r) { this.setState({ em: null }); return; }
    const P = this.slotPlan(r, sel, E.d); if (P.err) { this.flash(P.err); return; }
    if (isNew) { this.setState({ nd: Object.assign({}, S.nd, { f: Object.assign({}, S.nd.f, { enrollment_slots: P.rows }) }), em: null }); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})); LX.ed = LX.ed || {};
    const c = LX.ed[r.k0] || {}, cf = Object.assign({}, c.f || {}, { enrollment_slots: P.rows }); delete cf['시간표']; LX.ed[r.k0] = { name: c.name || '', f: cf };
    this.setState({ lx: LX, em: null }); this.notice(this.enrNm(r) + ' · 시간표 ' + this.slotText(Object.assign({}, r, { f: Object.assign({}, r.f, { enrollment_slots: P.rows }) })) + (P.d && P.d > this.today() ? ' · ' + this.kday(P.d) + '부터' : ''), before);
  }
  emGo() {
    const E = this.state.em; if (!E) return; if (E.mode === 'slot') { this.slotSave(); return; } const R = this.emCheck(); if (!R.ok) { this.flash(R.err); return; }
    const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})); LX.ed = LX.ed || {};
    const put = (r, f) => { const c = LX.ed[r.k0] || {}; LX.ed[r.k0] = { name: c.name || '', f: Object.assign({}, c.f || {}, f) }; };
    if (E.mode === 'end') {
      R.use.forEach((r) => put(r, { '종료일': R.d }));
      this.setState({ lx: LX, em: null });
      this.notice((R.use.length === 1 ? R.use[0].name : R.use.length + '건') + ' · ' + this.kday(this.isoAdd(R.d, 1)) + '부터 종료', before);
      return;
    }
    const r = R.use[0], stu = r.f['학생']; put(r, { '종료일': this.isoAdd(R.d, -1) });
    LX.bx = LX.bx || []; const D = this.stuDataA(); let nm = stu + ' · ' + E.cls, k = 1; while (D.some((x) => x.k0 === nm) || LX.bx.some((a) => a.name === nm)) { k++; nm = stu + ' · ' + E.cls + ' (' + k + ')'; }
    LX.bx.push({ name: nm, f: { '학생': stu, '클래스': E.cls, '등록일': R.d, '종료일': '', '보류': '' } });
    this.setState({ lx: LX, em: null, stab: 4 }); const i = this.stuData().findIndex((x) => x.k0 === nm); if (i >= 0) this.setState({ row: i });
    this.notice(stu + ' · ' + this.clsNm(r.f['클래스']) + ' → ' + this.clsNm(E.cls) + ' · ' + this.kday(R.d) + '부터 이동했습니다', before);
  }
  emVals(accent) {
    const E = this.state.em, off = { dlOn: false, dlTitle: '', dlRows: [], dlSkipOn: false, dlSkip: '', dlMoveOn: false, dlCls: [], dlLab: '', dlD: '', dlIn: () => {}, dlBd: '#CFCCC5', dlGuide: '', dlGBg: '#E1EAFB', dlGInk: '#2349A3', dlG2On: false, dlG2: '', dlOk: '', dlOkBg: '#CFCCC5', dlOkCur: 'default', dlCancel: () => {}, dlGo: () => {}, dlKey: () => {}, dlBg: () => {}, dlListT: '새 반', dlDOn: true };
    if (!E) return off;
    if (E.mode === 'slot') {
      const r = this.stuData().find((x) => x.k0 === E.key) || { f: {}, name: '' }, L = this.slotsOf(r.f['클래스']), sel = E.sel || [], close = () => this.setState({ em: null }), P = this.slotPlan(r, sel, E.d);
      const pick = (k) => { const s = sel.slice(), i = s.indexOf(k); if (k === '') { this.emSet({ sel: [] }); return; } if (i >= 0) s.splice(i, 1); else s.push(k); this.emSet({ sel: s.length === L.length ? [] : s }); };
      const item = (k, label, sub, on) => ({ label: (on ? '✓ ' : '') + label, sub, tag: on ? '고름' : '', dis: 'false', on: on ? 'true' : 'false', op: '1', cur: 'pointer', bg: on ? '#E1EAFB' : '#FFFFFF', tip: '', pick: () => pick(k) });
      const cls = [item('', '클래스 모든 시간', '기본 · 클래스 시간표가 바뀌면 따라감', !sel.length)].concat(L.map((x) => item(x.k, x.label, x.sub || '', sel.includes(x.k))));
      return Object.assign(off, { dlOn: true, dlTitle: '시간표 고르기', dlRows: [{ name: this.enrNm(r), st: r.status || '', sink: (this.stC() || {})[r.status] || '#6B6962' }], dlMoveOn: true, dlListT: '이 학생이 오는 시간 · 여럿 고름', dlCls: cls, dlDOn: !P.fresh,
        dlLab: '바뀌는 날 · 이 날부터 새 시간(전날까지는 지금 시간)', dlD: E.d || '', dlIn: (ev) => this.emSet({ d: (ev && ev.target && ev.target.value) || '' }), dlBd: P.err && /날짜|앞 날/.test(P.err) ? '#9B2C20' : '#CFCCC5',
        dlGBg: P.err ? '#FBE9E6' : '#E1EAFB', dlGInk: P.err ? '#9B2C20' : '#2349A3',
        dlGuide: P.err || (sel.length ? '고른 시간에만 출결 명단에 나옵니다' : '클래스의 모든 수업 시간에 출결 명단에 나옵니다') + (P.fresh ? '' : ' · ' + this.kday(P.d) + '부터'), dlG2On: true, dlG2: L.length ? '클래스 시간표 ' + L.length + '개 · ' + L.map((x) => x.label).join(', ') : '이 클래스에 시간표가 없습니다(수업 > 시간표)',
        dlOk: '저장', dlOkBg: P.err ? '#CFCCC5' : accent, dlOkCur: P.err ? 'not-allowed' : 'pointer', dlCancel: close, dlGo: () => this.slotSave(), dlBg: (ev) => { if (ev && ev.target && ev.target.closest && !ev.target.closest('[role="dialog"]')) close(); },
        dlKey: (ev) => { if (!ev) return; if (ev.key === 'Escape') { if (ev.stopPropagation) ev.stopPropagation(); close(); } else if (ev.key === 'Enter') { if (ev.preventDefault) ev.preventDefault(); this.slotSave(); } } });
    }
    const R = this.emCheck(), SC = this.stC(), close = () => this.setState({ em: null }), mv = E.mode === 'move', r0 = R.rows[0];
    const cls = !mv || !r0 ? [] : Object.keys(this.CLS()).map((c) => {
      const C = this.CLS()[c], same = c === r0.f['클래스'], busy = !same && this.enrBusy(r0.f['학생'], c), past = !same && !busy && this.stuDataA().some((x) => x.f['학생'] === r0.f['학생'] && x.f['클래스'] === c), dis = same || !!busy, on = E.cls === c;
      return { label: this.clsNm(c), sub: C[0] + ' · ' + C[1] + ' · ' + C[3], tag: same ? '지금 반' : busy ? busy.status : past ? '지난 등록' : '', dis: dis ? 'true' : 'false', on: on ? 'true' : 'false', op: dis ? '0.45' : '1', cur: dis ? 'not-allowed' : 'pointer', bg: on ? '#E1EAFB' : '#FFFFFF',
        tip: same ? '지금 등록된 반입니다' : busy ? r0.f['학생'] + '은(는) 이미 이 클래스에 ' + busy.status + '입니다' : '', pick: () => { if (!dis) this.emSet({ cls: c }); } }; });
    const err = R.ok ? '' : R.err;
    return Object.assign(off, {
      dlOn: true, dlTitle: mv ? '다른 반으로 이동' : (R.use && R.use.length > 1 ? '등록 ' + R.use.length + '건 종료하기' : '등록 종료하기'),
      dlRows: (mv ? R.rows : (R.use && R.use.length ? R.use : R.rows)).map((r) => ({ name: this.enrNm(r), st: r.status, sink: SC[r.status] || '#6B6962' })),
      dlSkipOn: !mv && R.skip > 0, dlSkip: '종료 · 보류 ' + R.skip + '건은 제외하고 ' + ((R.use || []).length) + '건',
      dlMoveOn: mv, dlCls: cls, dlLab: mv ? '새 반 첫 수업 날 · 날짜는 이것 하나' : '마지막 수업 날 · 이 날까지 수업', dlD: E.d,
      dlIn: (ev) => this.emSet({ d: (ev && ev.target && ev.target.value) || '' }), dlBd: err && /날짜|앞 날|같거나/.test(err) ? '#9B2C20' : '#CFCCC5',
      dlGuide: R.ok ? R.guide : err, dlGBg: !R.ok ? '#FBE9E6' : R.warn ? '#FDEBD9' : '#E1EAFB', dlGInk: !R.ok ? '#9B2C20' : R.warn ? '#8A4A0B' : '#2349A3', dlG2On: R.ok && !!R.g2, dlG2: R.g2,
      dlOk: mv ? '이동' : '종료하기', dlOkBg: R.ok ? accent : '#CFCCC5', dlOkCur: R.ok ? 'pointer' : 'not-allowed',
      dlCancel: close, dlGo: () => this.emGo(), dlBg: (ev) => { if (ev && ev.target && ev.target.closest && !ev.target.closest('[role="dialog"]')) close(); },
      dlKey: (ev) => { if (!ev) return; if (ev.key === 'Escape') { if (ev.stopPropagation) ev.stopPropagation(); close(); } else if (ev.key === 'Enter') { if (ev.preventDefault) ev.preventDefault(); this.emGo(); } } });
  }
  renderVals() {
    const v = this.renderValsS();
    if (Array.isArray(v.barActs)) v.barActs = v.barActs.filter((a) => a.label !== '메시지 발송');
    return v;
  }
  // 그리기 마지막(aside-vals renderValsA 다음): 보류 줄 = 스위치, 새 등록 = [취소][저장] 바닥줄, 종료·옮기기 창
  renderValsFin() {
    const v = this.renderValsA(), S = this.state, all = this.stuData(), r = (S.aside !== false && !S.none) ? all[S.row] : null, accent = v.accent || '#2F4FA8';
    v.addTipOn = false; this.ttListen();
    // [새로 만들기] 누름이 표 바탕까지 올라가 보조창을 닫지 않게
    v.addNew = (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); this.addNew(); };
    if (r && v.sel) v.sel = Object.assign({}, v.sel, { name: this.enrNm(r) });
    if (r && Array.isArray(v.infoSecs)) {
      const tog = (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); this.holdTog(r); }, on = (r.f || {})['보류'] === '켬';
      const slotGo = (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); this.slotOpen(r); }, own = !!this.feeOf(r.f);
      v.infoSecs = v.infoSecs.map((g) => Object.assign({}, g, { rows: g.rows.map((x) => {
        if (x.k === '보류') return Object.assign({}, x, this.holdSw(on, tog), { k: '등록 보류', view: false, act: false, fl: [], go: tog, cur: 'pointer', tip: '', sub: '', hlpOn: true, hlpT: '켜면 날짜와 상관없이 보류 탭으로 갑니다. 시작일을 비운 것은 보류가 아니라 예정(시작일 미정)입니다.' });
        if (x.k === '시간표') return Object.assign({}, x, { v: this.slotText(r, true), ink: '#1F1E1B', view: true, act: false, fl: [], go: slotGo, cur: 'pointer', tip: (this.slotOn(r.f).length ? '' : '기본 = 클래스 모든 시간 · ') + '눌러서 시간 고르기', sub: this.slotOn(r.f).length ? '이 학생만' : '기본' });
        if (x.k === '수강료(월)' && !x.act) return Object.assign({}, x, { sub: own ? '이 학생만' : '클래스 값' });
        return x; }) }));
    }
    const dr = !!(r && r.draft), f = dr ? r.f : {}, ok = !!(f['학생'] && f['클래스']);
    Object.assign(v, { ndFootD: dr ? 'flex' : 'none', ndFootT: !f['학생'] ? '학생과 클래스를 고르면 저장됩니다' : !f['클래스'] ? '클래스를 고르면 저장됩니다' : '[저장]을 눌러야 표에 들어갑니다',
      ndBg: dr && ok ? accent : '#CFCCC5', ndCur: dr && ok ? 'pointer' : 'not-allowed', ndSave: () => this.ndSave(), ndCancel: () => this.ndCancel() });
    if (dr) { v.sel = Object.assign({}, v.sel, { sub: '등록 · 새 등록 · 저장 전' }); if (Array.isArray(v.drawerTabs)) v.drawerTabs = v.drawerTabs.slice(0, 1); }
    return Object.assign(v, this.emVals(accent));
  }
