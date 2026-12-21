  // ── 시험·성적 덧붙임(대표 261211 "시험 표를 따로 — 학교가 섞여도 학년끼리 묶어 보기", 탭 = 지필고사 / 모의고사): 줄 = 학년도 × 회차 × 학교 × 학년
  //   지필고사 = 학교 시험(저장하지 않고 계산, 과제 261209-학교시험설계): 학교 저장(hada-v3-schools)의 학사일정 시험 줄 × 학생 표의 학교 · 학년. 줄은 고치지 않고(읽기 전용) 묶기 · 거르기 · 정렬만 — 점수 입력은 2단계
  //   모의고사 = 고등학교 학생이 보는 학년 모의고사(3 · 6 · 9 · 11월 기본, 학사일정에 '모의고사' 시험 줄이 있으면 그 날짜 · 이름). 점수 · 평균은 예시 값
  //   계산 = school-data.js(학교 보조창 '시험' 탭과 같은 글) · 줄을 누르면 보조창 '응시 학생' 탭 = 학생 목록 줄(이름 · 학년 / 영역 점수 / 평균)
  /* 날짜 칸 선언(규칙 5-10, 대표 261213) — 새 키만 더함: kind · pair · src · note */
  plColX(n) { return n === '시험일' ? { kind: 'date', pair: 'single', src: 'input', note: '서버 exam_notes.exam_on · 화면은 학사일정 시험 줄에서 저절로(읽기 칸 ro) — 서버가 직접 받으면 입력' } : null; }
  exGr(g) { const m = String(g || '').match(/(\d)/); return m ? +m[1] : 0; }
  exYears() { const y = this.slYear(); return [y, y - 1]; }   // 올해 + 지난해(예시 — 성적이 저장되면 성적 있는 해만, 대표 261211 연도 필터)
  exMock() { return [['3월 모의고사', '03-26'], ['6월 모의고사', '06-04'], ['9월 모의고사', '09-02'], ['수능', '11-12']]; }
  // 그 학교의 회차 목록 = [{ rd 이름, kind, sk 점수 열쇠, on 시험일, past }] (지필 = 4회차, 모의 = 기본 4 + 학사일정 모의고사 줄)
  exRounds(s, y) {
    const t = new Date(), out = []; t.setHours(0, 0, 0, 0);
    this.slRounds().forEach((rd, i) => { const e = this.slExEv(s, y, rd); out.push({ rd, kind: '지필고사', sk: i, on: e ? String(e.on) : y + '-' + ['04-30', '07-10', '10-25', '12-20'][i], past: this.slExPast(s, y, i) }); });
    const ev = (s.events || []).filter((e) => e.kind === '시험' && String(e.name).includes('모의고사') && this.slYear(new Date(String(e.on) + 'T00:00:00')) === y), used = {};
    this.exMock().forEach(([rd, md]) => { const e = ev.find((q) => String(q.name).includes(rd)); if (e) used[e.id] = 1; const on = e ? String(e.on) : y + '-' + md; out.push({ rd, kind: '모의고사', sk: 'M' + rd, on, past: new Date(String(e ? e.end || e.on : on) + 'T00:00:00') < t }); });
    ev.filter((e) => !used[e.id]).forEach((e) => out.push({ rd: String(e.name), kind: '모의고사', sk: 'M' + e.name, on: String(e.on), past: new Date(String(e.end || e.on) + 'T00:00:00') < t }));
    return out; }
  srcData0() {
    const out = [], sub = this.slSubjs(), SC = this.slL().filter((s) => s.inUse !== false).sort((a, b) => String(a.name).localeCompare(String(b.name))), avg = (a) => { const v = this.cxCalc({ op: 'avg', round: 0 }, a); return v === '' ? '' : +v; };
    this.exYears().forEach((y) => ['지필고사', '모의고사'].forEach((kind) => SC.forEach((s) => this.exRounds(s, y).filter((q) => q.kind === kind).forEach((q) => {
      const S = this.slExStu(s).filter((x) => kind === '지필고사' || /^고/.test(x.grade)), G = {}; S.forEach((x) => { if (x.grade) G[x.grade] = 1; });
      Object.keys(G).sort((a, b) => this.exGr(a) - this.exGr(b) || a.localeCompare(b)).forEach((g) => {
        const R = S.filter((x) => x.grade === g), av = R.map((x) => avg(sub.map((b) => this.slScore(x.k, y, q.sk, b)))), inN = R.filter((x) => sub.some((b) => { const v = this.slScore(x.k, y, q.sk, b); return v !== '' && v != null; })).length;   /* 입력 n명 = 점수가 하나라도 있는 학생(서버 판 95 '학교시험메모' 입력수와 같은 정의 — 점수 칸이 있는 줄) */
        out.push({ k0: 'ex:' + s.id + ':' + y + ':' + q.sk + ':' + g, name: y + '학년도 ' + q.rd, status: kind,
          x: { exSid: s.id, exSn: s.name, exY: y, exSk: q.sk, exG: g, exP: q.past, exK: kind },
          f: { '회차': q.rd, '학교': s.name, '학년': g, '시험일': q.on, '진행': (new Date(String(q.on) + 'T00:00:00') > new Date(new Date().setHours(0, 0, 0, 0))) ? '예정' : (R.length && inN >= R.length ? '입력 완료' : '입력 대기'), '학년도': y + '학년도', '응시': R.length, '입력': inN, '평균': q.past ? avg(av) : '' } });   /* 상태(탭설계-13, 검수 261215): 시험일(시작) 전 = 예정 · 시작했고 입력이 덜 찼으면 입력 대기 · 모두 찼으면 입력 완료(입력수 = 대상수, 체험은 응시 수). 기간 시험은 끝나기 전이라도 시작했으면 예정이 아님 */
      });
    }))));
    return out.sort((a, b) => String(b.f['학년도']).localeCompare(String(a.f['학년도'])) || String(a.f['시험일']).localeCompare(String(b.f['시험일'])) || a.f['학교'].localeCompare(b.f['학교']) || this.exGr(a.f['학년']) - this.exGr(b.f['학년']));
  }
  plPerm() { const why = '시험은 학사일정(시험 줄)과 학생의 학교 · 학년으로 저절로 만들어집니다 — 일정은 일정 메뉴, 학교 · 학년은 학생에서 고칩니다';
    return { make: { v: '불가', why }, edit: { v: '불가', why }, trash: { v: '불가', why }, trashKind: 'none' }; }
  plAddOff() { return '시험은 학사일정과 학생의 학교 · 학년으로 저절로 만들어집니다'; }
  // 응시 학생 = 그 줄의 학교 · 학년 학생(이름 순) + 점수(끝난 회차만 · 예시 값, 2단계에서 저장 값이 먼저)
  exList(r) { const sub = this.slSubjs();
    return this.slExStu({ name: r.exSn }).filter((x) => x.grade === r.exG).sort((a, b) => a.name.localeCompare(b.name)).map((x) => {
      const sc = r.exP ? sub.map((b) => this.slScore(x.k, r.exY, r.exSk, b)) : null; return Object.assign({}, x, { sc, avg: sc ? +this.cxCalc({ op: 'avg', round: 0 }, sc.map((q) => this.cxNum(q))) : null }); }); }
  // 등급 입력(대표 261211 "점수 입력 5등급"): 끝난 시험의 응시 학생마다 1~5등급을 체크 모양으로 고름 — 저장 hada-v3-exgrade = { '학생열쇠|학년도|회차열쇠': '2' }(고르면 바로 저장 · 같은 단추를 다시 누르면 지움)
  exGrKey(x, r) { return x.k + '|' + r.exY + '|' + r.exSk; }
  exGrAll() { try { return JSON.parse(localStorage.getItem('hada-v3-exgrade') || '{}') || {}; } catch (e) { return {}; } }
  exGrSet(k, v) { const m = this.exGrAll(); if (v) m[k] = v; else delete m[k]; try { localStorage.setItem('hada-v3-exgrade', JSON.stringify(m)); } catch (e) { /* 저장 못 해도 화면은 계속 */ } this.setState({ exGv: Date.now() }); }
  exEm(r) { const sub = this.slSubjs(), S0 = this.exList(r), GR = this.exGrAll(), GO = ['1', '2', '3', '4', '5'], GC = ['⟦값:초록-6⟧', '⟦값:파랑-7.2|글자⟧', this.optClr('노랑')[1], '⟦값:주황-7⟧', '⟦값:빨강-7⟧'];
    // 끝난 시험 = 줄이 학생 × 과목(과목별 1~5등급, 대표 261211 "과목별로"), 예정 시험 = 학생 줄. 과목 목록은 설정 › 옵션의 과목
    const L = r.exP ? [].concat(...S0.map((x) => sub.map((b, j) => Object.assign({}, x, { id: x.k + '|' + b, sb: b, sj: j })))) : S0.map((x) => Object.assign({ id: x.k }, x));
    const gk = (x) => this.exGrKey(x, r) + '|' + x.sb, gv = (x) => (r.exP ? GR[gk(x)] : '') || '';
    if (r.exP) return { id: 'exstu', pk: this.rowKey(r), t: '과목별 등급', unit: '명', kinds: ['list'], rows: () => S0, key: (x) => x.k, none: '응시 학생이 없습니다', perm: { add: false, edit: true }, line: (x) => ({ t: x.name, s: x.grade || '' }),
      grid: { rowH: '학생', cols: sub.map((b) => ({ k: b, h: b })), val: 'grade', get: (x, k) => this.exGrAll()[this.exGrKey(x, r) + '|' + k] || '', set: (x, k, v) => this.exGrSet(this.exGrKey(x, r) + '|' + k, v),   /* 공용 점수 입력 격자(표 세션 261211) — 저장 hada-v3-exgrade 그대로 */
        calc: [{ h: '평균 등급', fn: this.cxFn({ op: 'avg', round: 1, empty: '-' }) }], hint: '칸을 누르고 1~5등급을 고릅니다 · Tab 다음 칸 · Enter 아래 줄' } };
    return { id: 'exstu', pk: this.rowKey(r), t: r.exP ? '과목별 등급' : '응시 학생', unit: r.exP ? '칸' : '명', kinds: r.exP ? ['list', 'check'] : ['list'], check: r.exP ? { t: '등급', opts: GO.map((g, i) => [g, GC[i]]), get: (x) => gv(x), set: (x, v) => this.exGrSet(gk(x), v) } : undefined, rows: () => L, key: (x) => x.id, none: '응시 학생이 없습니다', perm: { add: false, edit: !!r.exP },
      line: (x) => r.exP ? ({ t: x.name + ' · ' + x.sb, s: (x.grade || '') + ' · ' + x.sc[x.sj] + '점', b: gv(x) ? gv(x) + '등급' : '', bBg: (this.optClr('파랑') || ['⟦값:파랑-1|글자⟧', '⟦값:파랑-7.2|글자⟧'])[0], bInk: (this.optClr('파랑') || ['⟦값:파랑-1|글자⟧', '⟦값:파랑-7.2|글자⟧'])[1], dot: gv(x) ? GC[+gv(x) - 1] : '⟦값:회색-4⟧' })
        : ({ t: x.name + (x.grade ? ' · ' + x.grade : ''), s: '아직 보기 전', b: '', bBg: '⟦값:회색-2⟧', bInk: '⟦값:회색-6⟧', dot: '⟦값:회색-4⟧' }),
      detail: (x) => r.exP ? [['학생', x.name], ['과목', x.sb], ['학년', x.grade || '-'], ['점수', x.sc[x.sj] + '점'], ['등급', gv(x) ? gv(x) + '등급' : '입력 전']] : [['학교', r.exSn], ['학년', x.grade || '-'], ['성적', '없음 — ' + r.name + '은(는) 아직 보기 전입니다']] }; }
  /* 시험 정보 탭: 줄은 학사일정(시험 줄) × 학생의 학교 · 학년으로 저절로 생김 — 모두 고정 · 자동(이유 한 줄), 학교 줄은 ↗ 그 학교 */
  exInfoSpec(r) { const me = this, A = (c) => String(me.attrText(r, c) == null ? '' : me.attrText(r, c)), go = r.exSid ? { menu: ['학교', '학교'], row: r.exSid } : null, rd = A('회차'), st = A('진행');
    const W = { k: 'collect', t: '학사일정 시험 줄 · 학생의 학교 · 학년에서 와요', go }, U = (t) => ({ k: 'auto', t });
    return { title: '시험 정보', row: me.rowKey(r), menu: ['학교', '시험성적'], secs: [
      { t: '기본', rows: [
        { id: '회차', label: '회차', kind: '고정', v: me.ivChip(rd, me.optChip('회차', rd, null) || me.optGrey()), why: W },
        { id: '학교', label: '학교', kind: '연결', v: me.ivLink(A('학교'), '학교'), why: { k: 'link', go } },
        { id: '학년', label: '학년', kind: '고정', v: me.ivText(A('학년')), why: W },
        { id: '시험일', label: '시험일', kind: '고정', v: me.ivText(me.ivDay(A('시험일'))), why: W },
        { id: '학년도', label: '학년도', kind: '고정', v: me.ivText(A('학년도')), why: W },
        { id: '진행', label: '진행', kind: '자동', v: me.ivChip(st, me.optChip('진행', st, null) || me.optGrey()), why: U('시험일 · 성적 입력 수로 정해져요') }] },
      { t: '성적', rows: [
        { id: '응시', label: '응시', kind: '자동', v: me.ivText(A('응시') !== '' ? A('응시') + '명' : ''), why: U('이 학교 · 학년 학생 수예요') },
        { id: '입력', label: '입력', kind: '자동', v: me.ivText(A('입력') !== '' ? A('입력') + '명' : ''), why: U('성적이 입력된 학생 수예요 — 응시 학생 탭에서 넣어요') },
        { id: '평균', label: '평균', kind: '자동', v: A('평균') !== '' ? me.ivText(A('평균')) : me.ivDim(r.exP ? '입력 전' : '시험 전'), why: U('응시 학생 성적의 평균이에요') }] }] }; }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(), a = s.aside || {};
    /* 보조창 · 개별 페이지 = 정보 줄 부품(5-2 시험·성적) + 새 탭 '응시 학생'(과목별 등급 입력 격자 exEm) — 기본 탭만 두던 보조창(261217)에 ntabs로 되살림 */
    s.aside = Object.assign({}, a, { tabs: ['정보'], infoAside: true, ntabs: ['응시 학생'], ntEm: (r, tab) => (tab === '응시 학생' ? this.exEm(r) : null),
      blocks: (r) => ({ info: Object.assign(this.exInfoSpec(r), { narrow: true }) }), page: { blocks: (r) => ({ info: this.exInfoSpec(r) }), tabs: ['정보'] } });
    s.period = { col: '학년도', unit: 'year', suffix: '학년도', label: '시험 학년도', now: () => this.slYear() };   /* ‹ 2026학년도 › 로 년도 넘기기(대표 261211) */
    return (this._spX = s); }
