  // ── 학생 > 등록 덮어쓰기 (tools/gen-enroll.cjs) — 아래 메서드가 학생 표의 같은 이름 메서드를 대신한다 ──
  // 한 줄 = 등록 한 건(학생 × 클래스 × 기간). 서버 표 academy.enrollments(학생·클래스·등록일·종료일)와 같은 칸.
  // 데이터 원본은 학생 표의 enr(학생 보조창 "등록" 탭과 같은 것) — 여기서 따로 만들지 않는다.
  // 상태는 고르지 않고 날짜로 계산(enrSt): 보류(등록일 없음) → 예정(등록일이 오늘 뒤) → 수강 중 → 종료(종료일 지남).
  CLS() {
    return {
      '중2 수학 A반': ['수학', '양가윤', '320,000'], '중3 수학 A반': ['수학', '양가윤', '340,000'], '중2 영어 클리닉': ['영어', '문하린', '180,000'],
      '초6 수학 기초반': ['수학', '양가윤', '260,000'], '고1 영어 독해반': ['영어', '문하린', '300,000']
    };
  }
  TS() { return ['수강 중', '예정', '보류', '종료']; }
  // [탭 이름, statusTabs 자리] — 탭 자리(stab) 4 = 전체(gen-enroll.cjs가 학생 표의 6을 4로 바꿈)
  TL() { return [['수강 중', 0], ['예정', 1], ['보류', 2], ['종료', 3], ['전체', 4]]; }
  TLabel(i) { return (this.TL()[i] || [''])[0]; }
  AT() { return ['학생', '클래스', '과목', '등록일', '종료일', '상태', '학년', '학교', '담당 강사', '수강료(월)']; }
  stC() { return { '수강 중': '#1E6B3A', '예정': '#2349A3', '보류': '#8A4A0B', '종료': '#6B6962' }; }
  stuEx() { return []; }
  stuData0() {
    const CL = this.CLS(), rows = [];
    this.stuSrc0().forEach((s) => (s.enr || []).forEach((e) => { const C = CL[e[0]] || ['', '', ''];
      rows.push({ name: s.name + ' · ' + e[0], school: s.school, grade: s.grade, reg: '', att: '', enr: [], ex: [], regCount: 0, status: this.enrSt(e),
        f: { '학생': s.name, '클래스': e[0], '과목': C[0], '등록일': e[1], '종료일': e[2], '학년': s.grade, '학교': s.school, '담당 강사': C[1], '수강료(월)': C[2] } }); }));
    // 기본 순서: 클래스 → 학생
    return rows.sort((a, b) => a.f['클래스'].localeCompare(b.f['클래스'], 'ko') || a.f['학생'].localeCompare(b.f['학생'], 'ko'));
  }
  stuData() {
    const X = this.state.lx || {}, del = X.del || {}, end = X.end || {}, D = this.stuData0();
    (X.dup || []).forEach((d) => { const i = D.findIndex((r) => r.name === d.src); if (i >= 0) D.splice(i + 1, 0, Object.assign({}, D[i], { name: d.name, f: Object.assign({}, D[i].f) })); });
    (X.bx || []).forEach((a) => D.push(Object.assign({ school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0 }, a, { f: Object.assign({}, a.f) })));
    // 종료하기(브라우저 저장): 종료일을 넣고 상태를 다시 계산
    D.forEach((r) => { if (end[r.name]) { r.f['종료일'] = end[r.name]; } r.status = this.enrSt(['', r.f['등록일'] || '', r.f['종료일'] || '']); });
    return D.filter((r) => !del[r.name]);
  }
  attrText(r, a) { if (!r) return ''; if (a === '이름' || a === '등록') return r.name; if (a === '상태') return r.status; const x = (r.f || {})[a]; return x == null ? '' : String(x); }
  isNum(a) { return a === '수강료(월)'; }
  fType(a) { if (this.isNum(a)) return 'num'; if (a === '등록일' || a === '종료일') return 'date'; return ['학생', '클래스', '과목', '상태', '학년', '학교', '담당 강사'].includes(a) ? 'sel' : 'text'; }
  nwPh() { return '새 등록'; }
  amOpen(on) { if (on) this.addNew(); else this.setState({ am: false }); }
  // 새 등록: 학생·클래스를 아직 안 고른 줄(등록일 없음 = 보류 탭). 학생·클래스 고르기 보조창은 부품(C-P26 예정) 나오면 붙임
  addNew() {
    const S = this.state, LX = JSON.parse(JSON.stringify(S.lx || {})), D = this.stuData();
    LX.bx = LX.bx || []; let k = 1, nm = '새 등록'; while (D.some((r) => r.name === nm)) { k++; nm = '새 등록 ' + k; }
    LX.bx.push({ name: nm, status: '보류', f: { '등록일': '', '종료일': '' } });
    this.setState({ lx: LX, am: false, stab: S.stab === 4 ? 4 : 2 }); this.notice("'" + nm + "' 줄을 보류 탭에 만들었습니다", S.lx || {});
  }
  menuItems(r) { const go = (act) => (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.libAct(act, [r.name]); };
    const L = [{ label: '복제', sub: '', d: 'M9 9h11v11H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1', pick: go('dup') }];
    if (r.status === '수강 중' || r.status === '예정') L.push({ label: '종료하기', sub: '오늘까지 · 내일부터 종료', d: 'M5 12h14M12 5l7 7-7 7', pick: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.endEnr([r.name]); } });
    L.push({ label: '삭제', sub: '휴지통으로', sep: true, d: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6', pick: go('del') });
    return L.map((m) => Object.assign({ sep: false, ink: '#1F1E1B' }, m)); }
  // 줄 보조창(tools/aside-vals.js): 학생·클래스는 목록에서만 고름, 과목·강사·수강료는 클래스를, 학년·학교는 학생을 따라옴, 이름 = "학생 · 클래스"
  axOpts(a) { if (a === '학생') return this.stuSrc0().map((s) => s.name); if (a === '클래스') return Object.keys(this.CLS()); return []; }
  axReSt(r) {
    const C = this.CLS()[r.f['클래스']], s = this.stuSrc0().find((x) => x.name === r.f['학생']);
    if (C) { r.f['과목'] = C[0]; r.f['담당 강사'] = C[1]; r.f['수강료(월)'] = C[2]; }
    if (s) { r.f['학년'] = s.grade; r.f['학교'] = s.school; r.school = s.school; r.grade = s.grade; }
    if (r.f['학생'] && r.f['클래스']) r.name = r.f['학생'] + ' · ' + r.f['클래스'];
    r.status = this.enrSt(['', r.f['등록일'] || '', r.f['종료일'] || '']);
  }
  // 종료하기도 보조창과 같은 저장(lx.ed)에 종료일을 넣음 — 이름이 바뀐 줄도 따라감
  endEnr(names) {
    const S = this.state, LX = JSON.parse(JSON.stringify(S.lx || {})), T = this.today(), D = this.stuData();
    LX.ed = LX.ed || {}; names.forEach((n) => { const r = D.find((x) => x.name === n); if (!r) return; const e = LX.ed[r.k0] || {}; LX.ed[r.k0] = { name: e.name || '', f: Object.assign({}, e.f || {}, { '종료일': T }) }; });
    this.setState({ lx: LX }); this.notice(names.length + '건의 종료일을 오늘(' + T + ')로 넣었습니다', S.lx || {});
  }
  renderVals() {
    const v = this.renderValsS();
    v.asideDisp = 'none'; v.addTipOn = false;
    if (Array.isArray(v.barActs)) v.barActs = v.barActs.filter((a) => a.label !== '메시지 보내기');
    return v;
  }
