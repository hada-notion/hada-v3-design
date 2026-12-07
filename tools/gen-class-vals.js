  // ── 수업 > 클래스 덮어쓰기 (tools/gen-class.cjs) — 아래 메서드가 학생 표의 같은 이름 메서드를 대신한다 ──
  // 한 줄 = 클래스 하나. 원본 칸: 이름·과목·학년·담당 강사·시간표·정원·수강료·개강일·종강일.
  // 계산 칸: 재원(이 클래스의 수강 중 등록 수, 학생 표 enr에서) · 상태(개강일·종강일·오늘).
  // 정규 수업은 모두 클래스 기반(1:1도 클래스), 보강만 클래스 없이 — 그래서 보강은 이 표에 없다.
  CLS0() {
    // [이름, 과목, 학년, 담당 강사, 시간표, 정원, 수강료(월), 개강일, 종강일]
    return [
      ['중2 수학 A반', '수학', '중2', '양가윤', '월·수 17:00–18:30', '8', '320,000', '2026-03-02', ''],
      ['중3 수학 A반', '수학', '중3', '양가윤', '화·목 18:30–20:00', '8', '340,000', '2026-03-02', ''],
      ['중2 영어 클리닉', '영어', '중2', '문하린', '금 17:00–18:30', '6', '180,000', '2026-05-04', ''],
      ['초6 수학 기초반', '수학', '초6', '양가윤', '월·수 15:30–16:40', '8', '260,000', '2027-03-02', ''],
      ['고1 영어 독해반', '영어', '고1', '문하린', '화·목 20:00–21:30', '10', '300,000', '2026-03-02', '2026-11-30'],
      ['중1 수학 1:1', '수학', '중1', '양가윤', '토 10:00–11:00', '1', '400,000', '2027-01-05', '']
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
  // 클래스별 수강 중 등록 수(학생 표 enr의 enrSt)
  clsN() { const N = {}; this.stuSrc0().forEach((s) => (s.enr || []).forEach((e) => { if (this.enrSt(e) === '수강 중') N[e[0]] = (N[e[0]] || 0) + 1; })); return N; }
  stuData0() {
    const N = this.clsN();
    return this.CLS0().map((c) => ({ name: c[0], school: '', grade: c[2], reg: '', att: '', enr: [], ex: [], regCount: 0, status: this.clsSt(c[7], c[8]),
      f: { '과목': c[1], '학년': c[2], '담당 강사': c[3], '시간표': c[4], '재원': String(N[c[0]] || 0), '정원': c[5], '수강료(월)': c[6], '개강일': c[7], '종강일': c[8] } }));
  }
  stuData() {
    const X = this.state.lx || {}, del = X.del || {}, end = X.end || {}, D = this.stuData0();
    (X.dup || []).forEach((d) => { const i = D.findIndex((r) => r.name === d.src); if (i >= 0) D.splice(i + 1, 0, Object.assign({}, D[i], { name: d.name, f: Object.assign({}, D[i].f, { '재원': '0' }) })); });
    (X.bx || []).forEach((a) => D.push(Object.assign({ school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0 }, a, { f: Object.assign({}, a.f) })));
    // 종강하기(브라우저 저장): 종강일을 넣고 상태를 다시 계산
    D.forEach((r) => { if (end[r.name]) r.f['종강일'] = end[r.name]; r.status = this.clsSt(r.f['개강일'] || '', r.f['종강일'] || ''); });
    return D.filter((r) => !del[r.name]);
  }
  attrText(r, a) { if (!r) return ''; if (a === '이름' || a === '클래스') return r.name; if (a === '상태') return r.status; const x = (r.f || {})[a]; return x == null ? '' : String(x); }
  isNum(a) { return a === '재원' || a === '정원' || a === '수강료(월)'; }
  fType(a) { if (this.isNum(a)) return 'num'; if (a === '개강일' || a === '종강일') return 'date'; return ['과목', '학년', '담당 강사', '상태'].includes(a) ? 'sel' : 'text'; }
  nwPh() { return '새 클래스'; }
  amOpen(on) { if (on) this.addNew(); else this.setState({ am: false }); }
  // 새 클래스: 개강일이 비면 운영 중으로 셈 — 개강일을 오늘로 넣어 운영 중 탭에
  addNew() {
    const S = this.state, LX = JSON.parse(JSON.stringify(S.lx || {})), D = this.stuData();
    LX.bx = LX.bx || []; let k = 1, nm = '새 클래스'; while (D.some((r) => r.name === nm)) { k++; nm = '새 클래스 ' + k; }
    LX.bx.push({ name: nm, status: '운영 중', f: { '재원': '0', '개강일': this.today(), '종강일': '' } });
    this.setState({ lx: LX, am: false, stab: S.stab === 3 ? 3 : 0 }); this.notice("'" + nm + "' 줄을 만들었습니다", S.lx || {});
  }
  endCls(names) {
    const S = this.state, LX = JSON.parse(JSON.stringify(S.lx || {})), T = this.today();
    LX.end = LX.end || {}; names.forEach((n) => { LX.end[n] = T; });
    this.setState({ lx: LX }); this.notice(names.length + '개 클래스의 종강일을 오늘(' + T + ')로 넣었습니다', S.lx || {});
  }
  menuItems(r) { const go = (act) => (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.libAct(act, [r.name]); };
    const L = [{ label: '복제', sub: '학생 없이', d: 'M9 9h11v11H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1', pick: go('dup') }];
    if (r.status !== '종강') L.push({ label: '종강하기', sub: '오늘까지 · 내일부터 종강', d: 'M5 12h14M12 5l7 7-7 7', pick: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.endCls([r.name]); } });
    L.push({ label: '삭제', sub: '휴지통으로', sep: true, d: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6', pick: go('del') });
    return L.map((m) => Object.assign({ sep: false, ink: '#1F1E1B' }, m)); }
  renderVals() {
    const v = this.renderValsS();
    v.asideDisp = 'none'; v.addTipOn = false;
    if (Array.isArray(v.barActs)) v.barActs = v.barActs.filter((a) => a.label !== '메시지 보내기');
    return v;
  }
