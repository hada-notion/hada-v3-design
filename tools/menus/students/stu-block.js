  // ○학생 — 학생 표만 쓰는 변형: 새 학생 입력 · 일괄 추가(엑셀) · 등록→상태 · 형제 · 알림톡
  // ── 신규문의 줄을 공용 저장 hada-v3-inq에 남김(일정 통합 출처 '문의', 캘린더용 · 줄이 변할 때만 씀 · 새로 만드는 중인 줄은 뺌) ──
  //   { v:1, L:[{ id(줄 열쇠), name(학생 · 문의자), date(문의일 YYYY.MM.DD), st(상태: 신규문의 · 수강 예정), who(담당자 = 마지막 상담 담당 · 없으면 '') }] }
  stuInqMirror(D) {
    if (typeof localStorage === 'undefined') return; const n = (v) => String(v || '').split('\u2063')[0].trim();
    const L = (D || []).filter((r) => r && !r.draft && r.name && (r.status === '신규문의' || r.status === '수강 예정')).map((r) => { const m = String(this.attrText(r, '문의일') || '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/), x = this.stuLast(r.name); return { id: String(this.rowKey(r)), name: String(r.name), date: m ? m[1] + '.' + ('0' + m[2]).slice(-2) + '.' + ('0' + m[3]).slice(-2) : '', st: r.status, who: x ? n(x.by) : '' }; }).filter((x) => x.date);
    const j = JSON.stringify({ v: 1, L }); if (j === this._inqMirJ) return; this._inqMirJ = j;
    try { if (localStorage.getItem('hada-v3-inq') !== j) localStorage.setItem('hada-v3-inq', j); } catch (e) {} }
  stuData() { if (!this.tickMemo) { const o = this.stuData1(); this.stuInqMirror(o); return o; } return this.tickMemo('stuData', () => { const o = this.stuData1(); this.stuInqMirror(o); return o; }).slice(); }   /* 학생 줄 = 한 번의 그리기 안에서 한 번 계산(다이어트 A 261219 — 그리기마다 여러 번 계산) */
  stuData1() {
    const X = this.state.lx || {}, del = X.del || {};
    const D = this.enrMix(this.stuData0());
    // 새 학생: 저장 전(draft)은 늘 맨 끝 하나 — 표·개수에는 안 들어가고 보조창에만 보임
    (X.add || []).forEach((a) => { D.push(Object.assign({}, a, { status: '신규문의', enr: [], reg: '수강 전', regCount: 0, att: '해당 없음', ex: [a.gender || '', this.bdInfo(a.bd).ymd || '', a.sp || '', a.pp || '', a.pr || '', this.dtShow(a.iq || ''), a.src || '', this.dtShow(a.want || ''), a.addr || '', ''] })); });
    this.enrMix(D.filter((r) => r.nid && !r.draft));   /* 새 학생도 등록(hada-v3-enr)으로 상태 계산 — 수강학생에서 등록하면 재원 · 수강 예정으로(261210 체험 데이터) */
    this.dupFix(D, X, (o) => ({ ex: o.ex.slice(), reg: '수강 전', regCount: 0, att: '해당 없음', enr: [], hold: false }));   /* 사본 = 새 학생 다음에도, 열쇠로 */
    // 정보 수정 덧씌움(LX.ed[열쇠]) — 예시 학생은 처음 이름, 새 학생은 nid가 열쇠
    const ED = X.ed || {};
    return D.filter((r) => !this.isDel(r, del)).map((r) => { const o = ED[this.rowKey(r)]; if (!o) return r; const ex = (r.ex || []).slice(); ex[0] = o.gender || ''; ex[1] = this.bdInfo(o.bd).ymd || ''; ex[2] = o.sp || ''; ex[3] = o.pp || ''; ex[4] = o.pr || ''; if ('iq' in o) ex[5] = this.dtShow(o.iq); if ('addr' in o) ex[8] = o.addr || ''; if ('src' in o) ex[6] = o.src || ''; if ('want' in o) ex[7] = this.dtShow(o.want); return Object.assign({}, r, { name: o.name, school: o.school, grade: o.grade, gp: o.gp, gpo: o.gpo, rel: o.rel, pr: o.pr, ex }, 'hw' in o ? { hw: o.hw } : {}, 'memo' in o ? { memo: o.memo } : {}, 'remarks' in o ? { remarks: o.remarks } : {}, 'no' in o ? { no: o.no } : {}, 'gk' in o ? { gk: o.gk } : {}, 'sch' in o ? { sch: o.sch } : {}, 'gs' in o ? { gs: o.gs, gsP: o.gsP } : {}); }).map((r) => { const hold = this.holdOf(r), rq = (X.rq || {})[this.rowKey(r)], st = this.stOf(r.enr, hold); return Object.assign({}, r, { hold, status: rq && this.stuStKind(st) === '퇴원' ? '신규문의' : st }, rq ? { rq, ex: (r.ex || []).map((v, i) => (i === 5 ? this.dtShow(rq) : v)) } : {}, (X.cl || {})[this.rowKey(r)] !== undefined ? { cl: X.cl[this.rowKey(r)] } : {}); }).map((r, i, L) => {
      // 형제/자매(대표 261208): 학생끼리 짝으로 이어 둠 — 한쪽에서 넣으면 다른 쪽에도 보임. 저장 전 새 학생은 고른 목록 그대로
      if (r.draft) return r; const K = this._sibK || (this._sibK = {}); if (i === 0) { Object.keys(K).forEach((x) => delete K[x]); L.forEach((x) => { if (!x.draft) K[this.rowKey(x)] = x; }); }
      const k = this.rowKey(r), sib = this.sibPairs().map((p) => p.split('|')).filter((p) => p.includes(k)).map((p) => (p[0] === k ? p[1] : p[0])).filter((x, j, a) => K[x] && a.indexOf(x) === j), ex = (r.ex || []).slice(); ex[9] = sib.map((x) => K[x].name).join(', ');
      return Object.assign({}, r, { sib, ex, img: (X.img || {})[k] || '', sch: this.stuSchOf(r) }); });   /* 학적 줄은 읽는 한 곳에서: 학교만 등록된 학생도 그 학교로 지금 줄 하나(현재 학교를 등록하면 학적이 생김, 대표 261220) — 정보 탭 · 보조창 학적 구역이 같은 줄을 봄 */
  }
  // 학생 현황(차트 탭) 명세 — 옛 학생 현황(C-S09) 지표 4 · 카드 6을 공용 차트 카드로(대표 261209 "공용 차트로 다시")
  // 날짜: 문의일 = 학생 칸, 등록 = 첫 수강 시작일, 퇴원 = 모든 등록이 끝난 날(오늘까지), 재원 = 그 달 끝(이번 달은 오늘)에 등록 중
  stuLife(r) { const T = this.today(), E = (r.enr || []).filter((e) => e[1]), st = E.map((e) => e[1]).sort()[0] || '', en = E.length && E.every((e) => e[2]) ? E.map((e) => e[2]).sort().pop() : ''; return { iq: this.dParse(this.attrText(r, '문의일')) ? this.attrText(r, '문의일') : '', st: st && st <= T ? st : '', en: en && en <= T ? en : '' }; }
  stuOn(r, day) { return this.stOf(r.enr, false, day) === '재원'; }   /* 그날 재원 = 공용 판정(stuState)에 그날을 넘김 — 등록 보류는 지금 표시라 지난 달 셈에서는 안 봄 */
  // 학생 현황 명세 = 선언만(대표 261211 "학생 현황 명세도 선언으로"): 카드 · 숫자 카드에 함수 없음 — 함수는 원천 student(표 줄 + 파생 칸) · fmt · tok에만. 선언 꼴 → 대시보드-공용틀 문서 4장
  /* 개별 페이지 대시보드(대표 261213 "대시보드 레이아웃을 활용해서 필요한 정보를 한 탭 안에 복합적으로"): 학생 페이지 수업 탭 = 학생현황 메뉴 화면을 끼우고(hadaPage.pd = '수업'), 현황 탭이 이 학생 몫 대시보드를 그림.
     원천 = 각 메뉴의 저장(학습기록 · 과제 · 테스트 · 보강)과 출결 화면과 같은 생성기(attData0) — 이 학생 것만. 카드를 누르면 그 메뉴를 이 학생으로 거른 화면(go { at, f } → hadaPage.goF) */
  stuPgDash(pd, rules) {
    const nm = this.stuN(((rules || []).find((x) => x && x[0] === '이름') || [])[2] || ''), T0 = this.today();   /* 명세를 만드는 중이라 학생 줄(stuData → SPEC)을 부르지 않음 — 수강 클래스는 등록 저장(hada-v3-enr)에서 */
    const cl = Array.from(new Set(((this.stuLS('hada-v3-enr', {}).lx || {}).bx || []).map((e) => (e && e.f) || {}).filter((f) => this.stuN(f['학생']) === nm && f['클래스'] && (!f['퇴원일'] || f['퇴원일'] >= T0)).map((f) => this.stuN(f['클래스']))));
    const MK =(this.stuLS('hada-v3-screen-att', {}).s || {}).mk || {};
    const SB = this.stuLS('hada-v3-task-sub', []).filter((q) => this.stuN(q.stu) === nm), XS = this.stuLS('hada-v3-exam-score', []).filter((q) => this.stuN(q.stu) === nm);
    const att = () => this.stuAttOf(nm);
    const mkL = () => Object.keys(MK).filter((k) => this.stuN(k.split('|')[2]) === nm).map((k) => Object.assign({ k, d: k.split('|')[0], c: k.split('|')[1] }, MK[k]));
    const mkS = (x) => (x.s === 'plan' ? '배정됨' : x.s === 'skip' ? '보강 안 함' : '완료');
    const src = {
      att: { t: '출결', unit: '회', rows: att, cols: [{ n: '날짜', k: 'date', get: (r) => r.date }, { n: '수업', k: 'text', get: (r) => String(r.lesson || '').replace(/^\S+\s/, '') }, { n: '출결', k: 'opt', get: (r) => r.att || '미체크' }, { n: '메모', k: 'text', get: (r) => r.memo || '' }] },
      slog: { t: '학습기록', unit: '건', rows: () => this.stuSlogOf(nm), cols: ['날짜', '수업', '교재', '나간 단원', '과제', '평가'].map((n, i) => ({ n, k: ['date', 'opt', 'opt', 'text', 'opt', 'opt'][i], get: (x) => x[n] })) },
      task: { t: '과제', unit: '건', rows: () => this.stuTaskOf(cl), cols: [{ n: '과제', k: 'text', get: (x) => x.name }, { n: '단계', k: 'opt', get: (x) => x.status }, { n: '클래스', k: 'opt', get: (x) => x['클래스'] }, { n: '마감일', k: 'date', get: (x) => x['마감일'] }, { n: '제출', k: 'opt', get: (x) => { const q = SB.find((z) => z.tid === x.nid); return q ? q.st : '입력 전'; } }] },
      exam: { t: '테스트', unit: '회', rows: () => this.stuExamOf(cl), cols: [{ n: '테스트', k: 'text', get: (x) => x.name }, { n: '단계', k: 'opt', get: (x) => x.status }, { n: '종류', k: 'opt', get: (x) => x['종류'] }, { n: '날짜', k: 'date', get: (x) => x['날짜'] }, { n: '클래스', k: 'opt', get: (x) => x['대상 클래스'] }, { n: '반 평균', k: 'num', get: (x) => (x['평균'] === '' || x['평균'] == null ? null : Number(x['평균'])) },
        { n: '점수', k: 'num', get: (x) => { const q = XS.find((z) => z.eid === x.nid); return q && q.score != null ? Number(q.score) : null; } }, { n: '결과', k: 'opt', get: (x) => { const q = XS.find((z) => z.eid === x.nid); return q ? (q.res || '입력') : x.status === '예정' ? '예정' : '입력 전'; } }] },
      mk: { t: '보강', unit: '건', rows: mkL, cols: [{ n: '결석한 날', k: 'date', get: (x) => x.d }, { n: '수업', k: 'text', get: (x) => x.c }, { n: '상태', k: 'opt', get: mkS }, { n: '보강 일시', k: 'text', get: (x) => x.when || '' }, { n: '방식', k: 'text', get: (x) => x.what || x.why || '' }] } };
    const ME = [['학생', '이다', nm]], C = cl.length ? [['클래스', '이다', cl]] : ME, AC = { 출석: '⟦값:초록-6⟧', 지각: '⟦값:주황-7⟧', 결석: '⟦값:빨강-7⟧', 미체크: '⟦값:회색-6⟧' };
    const cnt = (s, where) => ({ src: s, where, agg: 'count' });
    if (pd !== '수업') return { months: 6, periods: [], grid: { cols: 4, gap: 16, kpi: '1fr 1fr 1fr 1fr', cardH: 260 }, unit: '건', tabL: pd, src, kpi: [], cards: [] };
    return { months: 6, periods: [], grid: { cols: 4, gap: 16, kpi: '1fr 1fr 1fr 1fr', cardH: 260 }, unit: '건', tabL: '수업', src,
      kpi: [
        { t: '최근 출석률', u: '%', now: att().some((r) => r.att) ? { op: 'pct', a: cnt('att', { 출결: ['출석', '지각'] }), b: { op: 'sub', a: cnt('att'), b: cnt('att', { 출결: '미체크' }) } } : { const: '–' }, sub: '오늘 · 어제 수업 중 체크한 것', subZero: '체크한 수업이 없습니다', go: { at: '#/수업/출결', f: ME } },
        { t: '과제 미제출', u: '건', ink: '⟦값:빨강-7⟧', now: cnt('task', { 제출: '미제출' }), sub: '내 수업에 낸 과제 중', subZero: '미제출 없음', go: { at: '#/수업/과제', f: C } },
        { t: '테스트 평균', u: '점', now: { src: 'exam', agg: 'avg', col: '점수', round: 0 }, sub: '점수가 입력된 테스트', go: { at: '#/수업/테스트', f: cl.length ? [['대상 클래스', '이다', cl]] : ME } },
        { t: '보강 배정됨', u: '건', now: cnt('mk', { 상태: '배정됨' }), sub: '결석한 수업의 보강', subZero: '기다리는 보강 없음', go: { at: '#/수업/보강', f: ME } }],
      cards: [
        { id: 'p1', type: 'list', grp: 0, span: 2, t: '진도 · 학습기록', src: 'slog', sort: ['-날짜'], sub: '{n}건 · 최근 순', none: '학습기록이 없습니다', line: { t: '{나간 단원}', s: '{날짜} · {수업}', b: '{평가}', dot: '⟦값:파랑-7⟧' }, cols: [{ h: '날짜', col: '날짜', w: '96px' }, { h: '나간 단원', col: '나간 단원' }, { h: '과제', col: '과제', w: '72px' }, { h: '평가', col: '평가', w: '80px' }], go: { at: '#/수업/학습기록', f: ME } },
        { id: 'p2', type: 'list', grp: 0, span: 2, t: '출결', src: 'att', sort: ['-날짜'], sub: '{n}회 · 오늘 · 어제', none: '오늘 · 어제 수업이 없습니다', line: { t: '{수업}', s: '{날짜}', b: '{출결}', dot: '⟦값:파랑-4⟧', rules: Object.keys(AC).map((k) => ({ when: { 출결: k }, set: { dot: AC[k], bInk: AC[k] } })) }, go: { at: '#/수업/출결', f: ME } },
        { id: 'p3', type: 'list', grp: 0, span: 2, t: '과제', src: 'task', sort: ['-마감일'], sub: '{n}건 · 마감 늦은 순', none: '내 수업에 낸 과제가 없습니다', line: { t: '{과제}', s: '{클래스} · 마감 {마감일}', b: '{제출}', dot: '⟦값:파랑-4⟧', rules: [{ when: { 제출: '미제출' }, set: { dot: '⟦값:빨강-7⟧', bInk: '⟦값:빨강-7⟧' } }, { when: { 제출: '제출' }, set: { dot: '⟦값:초록-6⟧' } }] }, go: { at: '#/수업/과제', f: C } },
        { id: 'p4', type: 'list', grp: 0, span: 2, t: '테스트', src: 'exam', sort: ['-날짜'], sub: '{n}회 · 최근 순', none: '내 수업의 테스트가 없습니다', line: { t: '{테스트}', s: '{날짜} · {클래스}', b: '{결과}', dot: '⟦값:파랑-4⟧', rules: [{ when: { 결과: '통과' }, set: { dot: '⟦값:초록-6⟧' } }, { when: { 결과: '재시험' }, set: { dot: '⟦값:주황-7⟧', bInk: '⟦값:주황-7⟧' } }] }, cols: [{ h: '테스트', col: '테스트' }, { h: '날짜', col: '날짜', w: '96px' }, { h: '점수', col: '점수', w: '56px' }, { h: '반 평균', col: '반 평균', w: '64px' }], go: { at: '#/수업/테스트', f: cl.length ? [['대상 클래스', '이다', cl]] : ME } },
        { id: 'p5', type: 'list', grp: 0, span: 2, t: '보강', src: 'mk', sort: ['-결석한 날'], sub: '{n}건', none: '보강할 결석이 없습니다', line: { t: '{결석한 날} · {수업}', s: '{보강 일시}', b: '{상태}', dot: '⟦값:파랑-4⟧' }, go: { at: '#/수업/보강', f: ME } },
        { id: 'p6', grp: 0, span: 1, t: '과제 제출', sub: '내 수업에 낸 과제 · 건', x: '제출', src: 'task', kinds: ['pie', 'bar'], kind: 'pie', go: { at: '#/수업/과제', f: C } },
        { id: 'p7', grp: 0, span: 1, t: '테스트 결과', sub: '내 수업의 테스트 · 회', x: '결과', src: 'exam', kinds: ['pie', 'bar'], kind: 'pie', go: { at: '#/수업/테스트', f: cl.length ? [['대상 클래스', '이다', cl]] : ME } }] };
  }
  stuDash(noPg) {
    { const HP = !noPg && typeof window !== 'undefined' ? window.hadaPage : null; if (HP && HP.pd && HP.pd !== '개요') return this.stuPgDash(HP.pd, HP.rules); }   /* 직원 '담당 › 한눈에'(담당반)는 직원 개요로 옮김(대표 261213 개요 탭 — staff-extra stOverview) */   /* 개별 페이지에 끼운 학생현황 = 이 학생 몫 대시보드 */
    const T = this.today(), life = (r) => this.stuLife(r), mOf = (d) => (d ? this.chMk(d) : ''), sg = (r) => [this.attrText(r, '학교'), this.attrText(r, '학년')].filter((v) => v && v !== '—').join(' · ');
    const mEnd = (k) => { const e = this.chMEnd(k); return e < T ? e : T; };
    const onMonths = (r) => { const L = life(r), out = []; if (!L.st) return out; let [y, m] = this.chMk(L.st).split('-').map(Number); const [ty, tm] = this.chMk(T).split('-').map(Number); for (let i = 0; i < 240 && (y < ty || (y === ty && m <= tm)); i++) { const k = y + '-' + String(m).padStart(2, '0'); if (this.stuOn(r, mEnd(k))) out.push(k); m++; if (m > 12) { m = 1; y++; } } return out; };
    const src = { student: { t: '학생', unit: '명', tbl: true, rows: (data) => data || [], cols: [
      { n: '이름', k: 'text', get: (r) => r.name || this.nwPh() }, { n: '상태', k: 'opt', get: (r) => r.status }, { n: '학교', k: 'opt', get: (r) => this.attrText(r, '학교') }, { n: '학년', k: 'opt', get: (r) => this.attrText(r, '학년') }, { n: '학교 · 학년', k: 'text', get: (r) => sg(r) || '학교 · 학년 없음' },
      { n: '문의일', k: 'date', get: (r) => life(r).iq }, { n: '수강 시작', k: 'date', get: (r) => life(r).st }, { n: '퇴원', k: 'date', get: (r) => life(r).en }, { n: '예정 시작일', k: 'date', get: (r) => (r.enr || []).map((e) => e[1]).filter(Boolean).sort()[0] || '' },
      { n: '문의 달', k: 'date', get: (r) => mOf(life(r).iq) }, { n: '시작 달', k: 'date', get: (r) => mOf(life(r).st) }, { n: '퇴원 달', k: 'date', get: (r) => mOf(life(r).en) },
      { n: '재원 달', k: 'date', get: onMonths }, { n: '지난달 말 재원', k: 'flag', get: (r) => this.stuOn(r, this.chMEnd(this.chMonths(2)[0])) },
      { n: '수강 중 클래스', k: 'opt', get: (r) => (r.enr || []).filter((e) => this.enrState(e[1], e[2], this.stuPz(e)) === '수강 중').map((e) => e[0]) }] } };
    const fmt = { md: (d) => (this.dParse(d) ? ((+d.slice(5, 7)) + '/' + (+d.slice(8, 10))) : '') }, tok = { thisM: () => this.chMonths(2)[1], lastM: () => this.chMonths(2)[0] };
    const cnt = (where) => ({ src: 'student', where, agg: 'count' });
    const lst = (id, st, dayCol, dh, bw) => ({ id, type: 'list', grp: 0, t: '', src: 'student', where: { 상태: st }, sort: ['-' + dayCol], sub: '{n}명 · 최근 순', more: st, none: st + ' 학생이 없습니다',
      line: { t: '{이름}', s: '{학교 · 학년}', b: bw + ' {' + dayCol + '|md}', dot: '⟦값:파랑-4⟧', rules: [{ when: { [dayCol]: '' }, set: { b: '' } }] },
      cols: [{ h: '이름', col: '이름' }, { h: '학교', col: '학교' }, { h: '학년', col: '학년', w: '64px' }, { h: dh, col: dayCol, fmt: 'md', w: '72px' }] });
    return { months: 6, periods: [6, 12], grid: { cols: 4, gap: 16, kpi: '1.3fr 1fr 1fr 1fr', cardH: 300 }, unit: '명', tabL: '학생 현황', groups: ['인원 추이', '구성'], src, fmt, tok,
      kpi: [
        { t: '현 재원생', drill: true, now: cnt({ 상태: '재원' }), prev: cnt({ '지난달 말 재원': true }) },
        { t: '이번 달 신규문의', drill: true, now: cnt({ '문의 달': '$thisM' }), prev: cnt({ '문의 달': '$lastM' }) },
        { t: '이번 달 수강 시작', drill: true, now: cnt({ '시작 달': '$thisM' }), prev: cnt({ '시작 달': '$lastM' }) },
        { t: '이번 달 퇴원', drill: true, now: cnt({ '퇴원 달': '$thisM' }), prev: cnt({ '퇴원 달': '$lastM' }) }],
      cards: [
        { id: 'c1', grp: 1, span: 2, t: '월별 재원생 수', sub: '월말 기준 · 명', dX: true, kinds: ['line', 'bar'], kind: 'line', src: 'student', pts: { x: '재원 달' } },
        { id: 'c2', grp: 1, span: 2, t: '월별 신규문의 · 수강 시작 · 퇴원', sub: '건수 · 명', dX: true, ss: ['신규문의', '수강 시작', '퇴원'], cols: [3, 2, 1], kinds: ['line', 'bar'], kind: 'line', src: 'student', pts: [{ x: '문의 달', s: '신규문의' }, { x: '시작 달', s: '수강 시작' }, { x: '퇴원 달', s: '퇴원' }] },
        { id: 'c6', grp: 1, span: 4, t: '월별 순증', sub: '수강 시작 − 퇴원 · 명', dX: true, pn: true, kinds: ['bar', 'line'], kind: 'bar', src: 'student', pts: [{ x: '시작 달', s: '수강 시작', w: 1 }, { x: '퇴원 달', s: '퇴원', w: -1 }] },
        { id: 'c3', grp: 2, t: '학교별 학생수', sub: '현 재원생 · 명', x: '학교', src: 'student', where: { 상태: '재원' }, kinds: ['pie', 'hbar'], kind: 'pie' },
        { id: 'c4', grp: 2, t: '학년별 학생수', sub: '현 재원생 · 명', x: '학년', src: 'student', where: { 상태: '재원' }, kinds: ['bar', 'pie'], kind: 'bar' },
        { id: 'c5', grp: 2, span: 2, t: '클래스별 학생수', sub: '한 학생이 여러 반을 다니면 각 반에 셈 · 명', x: '클래스', src: 'student', where: { 상태: '재원' }, kinds: ['hbar', 'bar'], kind: 'hbar', pts: { x: '수강 중 클래스' } },
        Object.assign(lst('l1', '신규문의', '문의일', '문의일', '문의'), { t: '최근 신규문의' }),
        Object.assign(lst('l2', '수강 예정', '예정 시작일', '시작일', '시작'), { t: '수강 예정' }),
        Object.assign(lst('l3', '등록 보류', '문의일', '문의일', '문의'), { t: '등록 보류' }),
        { id: 'c7', grp: 2, off: true, t: '성별 학생수', sub: '현 재원생 · 명', x: '성별', src: 'student', where: { 상태: '재원' }, kinds: ['pie', 'bar'], kind: 'pie' }] };
  }
  // 학생 명세(공용 표가 읽는 값 — 이 화면이 표에 주는 것은 여기 한 곳). 열 종류: text · date · sel · num
  SPEC1() { return this._spec1 || (this._spec1 = {
    noun: '학생', unit: '명', stDot: true, tn: '이름', baseTab: '학생 목록', baseOnly: '신규문의',
    enrollWin: { slots: (k) => this.stuEnrKit().slotsOf(k), cap: (k) => this.stuEnrKit().capOf(k) },   /* 수강등록 공용 창(C-P51)이 읽는 시간표 · 정원 — 나머지(학생 · 클래스 · 저장)는 stuEnrCtx가 그때그때 넘김 */
    aside: { label: '학생 상세 서랍', av: true, ntabs: ['일정'], ntEm: (r, tab) => (tab === '일정' ? this.stuSchedEm(r) : null), tabs: (r) => this.stuTabs(r), tabT: (r, label) => ({ '수강학생': '수강', '기록': '메모' })[label] || label, em: (r, c, tab) => this.stuEm(r, tab), pages: { 'P-상담': Object.assign({}, this.cnPage(), { head: (r) => ({ info: [r.kd, this.recFmt(r.at)], actions: this.stuCnActs(r) }) }) },   /* 화면 이름 수강 · 메모(대표 261214 · 조립 01 §10) — 탭 열쇠는 수강학생 · 기록 그대로 */   /* 학생 보조창 안 하위 페이지: 상담 줄을 누르면 같은 보조창이 상담 상세로(정보 · 기록 · 이전 상담, 공용 consult-lib cnPage, 대표 261214) */ vals: (v, c) => this.stuAside(v, c), head: (r, c) => this.stuHead(c.v), foot: (c) => this.stuFoot(c.v),
      blocks: (r, c) => { const TB = c.isNw0 ? ['정보'] : this.stuTabs(c.sel0 || r), tn = TB[c.dtab || 0]; if (!c.isNw0 && tn === '정보' && (c.sel0 || r)) return { info: Object.assign(this.stuInfo(c.sel0 || r, true), { narrow: true }) };   /* 2-1판(대표 261220): 보조창 정보 탭 = 개별 페이지와 같은 정보 줄 부품(좁은 꼴) */ return { secs: c.isNw0 ? this.ieSecs(c.sel0, c.isNw0, c.edOn, c.ie, c.accent, c.all) : tn === '정보' || tn === '문의' ? this.ieSecs(c.sel0, c.isNw0, c.edOn, c.ie, c.accent, c.all, tn === '문의' ? 'inq' : TB.indexOf('문의') >= 0 ? 'info' : undefined) : null }; },
      page: { blocks: (r, c, tab) => (tab === '정보' ? { info: this.stuInfo(r) } : tab === '문의' ? { secs: this.ieSecs((c && c.sel0) || r, false, c && c.edOn, c && c.ie, c && c.accent, c && c.all, 'inq') } : { secs: null }), head: (r, c) => Object.assign({}, this.stuHead(c.v), { actions: (() => { if (this.stuPageTabs(r)[Math.min((c && c.dtab) || 0, this.stuPageTabs(r).length - 1)] === '재무') return this.stuFinActs(r); return this.stuActions(r); })() }), kind: '학생', rows: () => this.SPEC1().rows(), sub: () => '학생 목록', tabs: (r) => this.stuPageTabs(r), em: (r, c, tab) => this.stuPageEm(r, tab) } },   /* 개별 페이지(대표 261211): 전체 너비 · 탭 안 줄은 오른쪽 상세(기본틀 cal-pgaside) */   // 보조창 = 공용 틀(asideMake) + 학생 값
    tabs: [
      { label: '재원생', status: '재원', color: '⟦값:상태-완료|글자⟧', empty: { how: '신규문의 학생을 수강등록하면 여기로 옵니다', go: [{ tab: '문의학생', label: '최근 문의 학생 수강등록하러 가기' }, { tab: '등록 보류', label: '보류 학생 수강등록하러 가기' }] } },
      { label: '신규문의', status: '신규문의', color: '⟦값:상태-새로움|글자⟧', empty: { add: true } },
      { label: '수강 예정', status: '수강 예정', color: '⟦값:상태-정상|글자⟧', empty: { how: '신규문의 학생의 상태를 수강 예정으로 변경하면 여기로 옵니다', go: [{ tab: '문의학생', label: '최근 문의 학생 보러 가기' }] } },
      { label: '휴원', status: '휴원', color: '⟦값:보라-7⟧', empty: { how: '다니는 수강이 모두 휴원이면 여기로 옵니다(클래스 › 수강학생의 휴원 시작)', go: [{ tab: '재원생', label: '재원생 보러 가기' }] } },
      { label: '등록 보류', status: '등록 보류', color: '⟦값:상태-비활성|글자⟧', empty: { how: '줄 메뉴 [등록 보류로 이동]로 옵니다', go: [{ tab: '문의학생', label: '최근 문의 학생 보러 가기' }] } },
      { label: '퇴원', status: '퇴원', color: '⟦값:상태-끝|글자⟧', empty: { how: '재원생을 퇴원 처리하면 여기로 옵니다', go: [{ tab: '재원생', label: '재원생 보러 가기' }] } }],
    actKinds: { hold: '되돌릴 수 있음', unhold: '되돌릴 수 있음' },   /* 줄 메뉴 등록 보류 · 되돌리기 = 알림 [되돌리기] */
    list: { pre: '' },   /* 목록: 앞 칸은 처음엔 비움(생년월일이 앞에 오지 않게) — 보기 설정에서 고름, 상태는 오른쪽 배지 */
    manual: { label: '학생 매뉴얼', at: [8, 1] },   // 화면 매뉴얼(지금은 매뉴얼 > 매일 하는 일 — 메뉴별 매뉴얼이 생기면 그 자리로)
    chartTab: '학생 현황', chartNote: '학생 현황 차트 화면(C-S09)이 이 탭에 연결됩니다.', chart: { x: '학년' }, dash: this.stuDashAll(), overview: this.stuOverview(),   /* 차트 탭 = 현황(지표 · 카드 여러 장) */   /* 차트 보기 처음 값(X · Y · 나누기 · 모양) */
    addTip: '신규문의 탭에서 추가합니다', mvText: '신규문의 탭으로 이동해 추가합니다', cardNote: '사진 대신 학년 색 띠 표지 · 최소 폭을 지키며 열 수가 맞춰짐',
    rows: () => this.stuData(),   // 줄 데이터(지금은 예시 + 브라우저 저장)
    // 표가 부르는 화면 전용 동작(줄 수정 · 새 학생 · 일괄 추가 · 고르기 목록)
    hooks: {
      newRow: () => ({ school: '', grade: '', gender: '', bd: '', sp: '', gp: {}, gpo: [], ge: '어머니', pr: '', iq: this.nowDt(), src: '', want: '', addr: '', hold: false, sib: [] }),   /* 새 학생 기본값 */ endNew: (...a) => this.endNew(...a), imgSet: (r, u) => this.stuImg(r, u), edBuild: (...a) => this.edBuild(...a), GK: (...a) => this.GK(...a), edCommit: (...a) => this.edCommit(...a), amBkKd: (...a) => this.amBkKd(...a), bkOpen: (...a) => this.bkOpen(...a), nwVals: (...a) => this.nwVals(...a), nwSchool: (...a) => this.nwSchool(...a), relList: (...a) => this.relList(...a), srcList: (...a) => this.srcList(...a), sibL2: (...a) => this.sibL2(...a), sibPick: (...a) => this.sibPick(...a), wizard: (W, ctl) => this.bkWizard(W, ctl), wizardSamples: () => this.bkSamples() },
    // 인쇄: 민감 열(경고) · 상세 카드 부제 · 상세 카드 묶음(고를 수 있는 상자 boxes)
    print: {
      sens: /연락처|주소|우선 연락/, warn: '연락처·학부모 정보가 종이에 그대로 찍힙니다. 인쇄한 종이는 보관·폐기에 주의하세요.',
      sub: (d) => [d.school, d.grade, d.status],
      boxes: [['info', '기본 정보'], ['contact', '연락처 · 학부모'], ['att', '출결'], ['score', '성적'], ['counsel', '상담 기록'], ['memo', '메모']],
      detail: (d, on) => { const secs = [];
        if (on.info) secs.push({ title: '기본 정보', rows: [{ k: '학교·학년', v: [d.school, d.grade].filter(Boolean).join(' · ') || '-' }, { k: '수강 클래스', v: d.reg || '-' }, { k: '시작일', v: this.attrText(d, '희망 시작일') || '-' }] });
        if (on.contact) secs.push({ title: '연락처 · 학부모', rows: [{ k: '학생', v: this.attrText(d, '학생 연락처') || '-' }, { k: '보호자', v: [this.attrText(d, '우선 연락 대상'), this.attrText(d, '보호자 연락처')].filter(Boolean).join(' · ') || '-' }] });
        if (on.att) secs.push({ title: '출결 (최근 4주)', rows: [{ k: '이번 주', v: d.att || '-' }, { k: '이번 달', v: '출석 11 · 결석 1 · 지각 0' }] });
        if (on.score) secs.push({ title: '성적', rows: [{ k: '최근 시험', v: '중간고사 · 공통수학 88 · 영어1 91' }, { k: '변화', v: '지난 시험보다 공통수학 +4' }] });
        if (on.counsel) secs.push({ title: '상담 기록', rows: [{ k: '11.18', v: '진로 상담' }, { k: '10.07', v: '학부모 상담 — 시험 대비 일정 조율' }] });
        if (on.memo) secs.push({ title: '메모', rows: [{ k: '', v: '시험 주간에는 수업을 하루 앞당기는 방안 협의 중' }] });
        return secs; } },
    // 줄 메뉴에 더하는 줄(열기 · 복제 · 삭제는 표 공통): 등록이 없는 학생만 등록 보류로 옮기기 / 되돌리기
    rowAct: (act, names, LX, D, who, R) => { if (act !== 'hold' && act !== 'unhold') return null;
      LX.hold = LX.hold || {}; (R || []).forEach((r) => { if (!(r.enr || []).length) LX.hold[this.rowKey(r)] = act === 'hold'; });
      return who + (act === 'hold' ? ' · 등록 보류로 이동했습니다' : ' · 신규문의로 되돌렸습니다'); },
    // 줄 끝 단추 없앰(대표 261217 '보류는 토글 칸, 등록은 수강 탭에서') — 보류 = 칸 '보류'(XH)
    rowMenu: (r, go) => { const k = this.stuStKind(r.status), me = this.stuCanMake(), pick = (f) => (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ mm: null }); f(); }; if (!me) return [];
      return []; },   /* 줄 ⋯ 의 상담 잡기는 공용 줄 동작(stuActions cn-plan)이 이미 넣음 — 여기서 또 넣으면 같은 항목이 두 번(검수 261214) */
    // 열: 이름 · 종류 · 값(get: 줄 r, 덧붙은 값 e = extra) · 저장 열쇠(key, 없으면 표에서 못 고침)
    extra: (r) => r.ex || this.stuEx(r.name),
    infoCard: 'P',   // 목록 > 카드 앞 아이콘 = 프로필(사람 DB, 대표 261215)
    mark: { noSt: true, clr: (r) => this.iconColor(r), aff: (r) => [{ t: r.school, go: { menu: ['학교', '학교'], row: this.schKeyOf(r.school) } }, r.grade] },   // 머리 얼굴(대표 261220 '학생은 상태 따라서'): 색 = 상태 색(목록 줄 아이콘과 같은 색) · 상태 점 + 글자는 머리에서 뺌(noSt) · 아랫줄 = 학교 · 학년
    cover: (r) => (r.grade ? this.markClr('학년', r.grade) : undefined),   // 카드 표지 색 = 학년 색 = 학교 구분 색(결정 넘겨받은-색, 표지 부품 propMark와 같은 원본)
    cols: [
      { name: '학교', prop: '연결(학교)', type: 'sel', ref: true, get: (r) => r.school, key: 'school', ph: '학교 이름' },
      { name: '학년', prop: '선택', type: 'sel', get: (r) => r.grade, key: 'grade', kind: 'date', pair: 'single', src: 'calc', note: '생년월일로 계산하는 읽기 칸(학년·만 나이)' },
      { name: '성별', prop: '선택', type: 'sel', get: (r, e) => e[0], key: 'gender', alias: { '남학생': ['남', '남자', 'M'], '여학생': ['여', '여자', 'F'] }, chip: (r, v) => this.optColOf('성별', v != null && v !== '' ? v : (r.ex || [])[0]) || ['⟦값:회색-2⟧', '⟦값:회색-7⟧'] },
      { name: '생년월일', prop: '날짜', type: 'date', get: (r, e) => e[1], key: 'bd', norm: 'bd', ph: '예: 2012.03.14', kind: 'date', pair: 'single', src: 'input' },
      { name: '상태', prop: '상태', type: 'sel', get: (r) => r.status, badge: true, act: (r) => this.stuStPop(r), optChip: (v) => this.valStu(v) || this.STUC()[this.stuStKind(v)] || null },   /* 상태 점 색과 같은 칩 색 → 차트도 이 색(속성색). 색 원본 = val-lib STUC(서버 7상태) */
      { name: '학생 연락처', prop: '전화', get: (r, e) => e[2], key: 'sp', norm: 'phone', ph: '예: 010-0000-0000', cardPre: '학생' },
      { name: '보호자 연락처', prop: '전화', get: (r, e) => e[3], cardPre: '보호자' },
      { name: '우선 연락 대상', prop: '선택', type: 'sel', get: (r, e) => e[4], key: 'pr', noOpts: '보호자 번호를 먼저 적어 주세요(보조창 연락처)' },
      { name: '문의일', prop: '날짜', type: 'date', get: (r, e) => e[5], key: 'iq', ph: '예: 2026.12.08 14:30', kind: 'datetime', pair: 'single', src: 'input', note: '결정1: 입력, 새 줄에 지금 시각 미리 채움' },
      { name: '문의 경로', prop: '선택', type: 'sel', get: (r, e) => e[6], key: 'src', noGroup: true, chip: (r, v) => this.optColOf('문의 경로', v != null && v !== '' ? v : r.src) ||   /* 색은 보이는 값(고친 값)으로 찾음 — 고치기 전 값의 색이 남던 것 고침(대표 261220) */ ['⟦값:회색-2⟧', '⟦값:회색-7⟧'], ph: '경로 찾기·직접 입력' },
      { name: '희망 시작일', prop: '날짜', type: 'date', get: (r, e) => e[7], key: 'want', ph: '예: 2027.01.05', kind: 'date', pair: 'single', src: 'input' },
      { name: '주소', prop: '글', get: (r, e) => e[8], key: 'addr', ph: '예: 봄내시 새솔로 12' },
      { name: '형제/자매', prop: '선택', type: 'sel', get: (r, e) => e[9], noGroup: true },
      { name: '사진', prop: '사진', type: 'img', get: (r) => this.stuPhotoUrl(r), key: 'img' }],
    cardImg: '사진', icon: { '성격': '자동', '근거': '이름', '메뉴': ['학생', '학생 목록'], 색: (r) => { const c = (this.staffPp(String((r && r.name) || '').split('⁣')[0].trim(), 20)[0]) || null; return c ? [c.bg, c.ink] : ['⟦값:회색-2⟧', '⟦값:회색-6⟧']; } }   /* 카드 표지 = 사진(없으면 학년 색) · 보조창 머리 아이콘 = 학생 메뉴의 사람 모양(신규문의·재원생·퇴원생 어느 목록에서 열어도), 색 = 그 학생의 사람 색(사람 칩 ⋯ 색 편집과 같은 값, 없으면 회색) — icon을 두 번 적으면 뒤의 것이 앞을 덮어 색이 사라졌음 */
  }); }
  /* 학생 메뉴 5칸(대표 261211 메뉴 4판): 한 학생 DB를 메뉴마다 다르게 보임 — 학생 추가 [3,0] · 신규문의 [3,1] · 재원생 [3,2](기본) · 퇴원생 [3,3] · 학생현황 [3,4]. 데이터 · 저장은 하나(hada-v3-screen-stu), 메뉴마다 탭 · 처음 보기 · 덧붙는 열만 다름 */
  SPEC() { const k = this.state && this.state.ss != null ? this.state.ss : 2; if (this._spec && this._speck === k) return this._spec; if (this._speck !== undefined && this.state && this.state.stab) this.state.stab = 0;   /* 메뉴를 옮기면 탭 번호는 처음으로(탭 수가 달라 번호가 범위를 넘지 않게) */
    this._speck = k; return (this._spec = this.stuMenuSpec(k, this.SPEC1())); }
  stuMenuSpec(k, B) {
    if (k === 7) return this.stuOneMenu(B);   /* 학생 목록(대표 261218 '같은 DB = 메뉴 하나') */
    if (![0, 1, 2, 3, 4].includes(k)) return B;
    const X5 = { name: '상담 단계', prop: '선택', type: 'sel', get: (r) => this.stuStep(r), opts: this.stuStepNames(), chip: (r) => this.stuStepC()[this.stuStep(r)] || ['⟦값:회색-2⟧', '⟦값:회색-7⟧'], ph: '', noGroup: false, calNo: true, readOnly: { why: '상담 단계는 마지막 상담 기록을 따라 정해집니다 — 보조창 상담 탭에서 상담을 잡으세요' }, note: '읽기 칸(롤업) — 그 학생 마지막 상담 기록의 상담 단계(records.step), 상담이 없으면 빈칸. 칸을 누르면 보조창 상담 탭이 열림(대표 261214)' };
    const X9 = { name: '문의 종료', prop: '날짜', type: 'date', get: (r) => (r.cl && r.cl.on ? String(r.cl.on).slice(0, 10) : ''), ph: '', noGroup: true, calNo: true, note: '서버 students.inquiry_closed_on(문의 종료일) — 읽기만' },
      X10 = { name: '종료 사유', prop: '선택', type: 'sel', get: (r) => (r.cl && r.cl.why) || '', ph: '', noGroup: true, calNo: true, note: '서버 students.inquiry_closed_reason — 읽기만' };
    const XH = { name: '보류', prop: '체크', type: 'toggle', get: (r) => !!r.hold, set: (r, on) => this.holdSet(r, on), ro: (r) => !!(r.enr || []).length || !this.stuCanMake() || (!r.hold && this.stuHoldLocked(r)), noGroup: true, calNo: true, note: '등록 보류 켜고 끄기(보조창 정보 탭 토글과 같은 값, 대표 261217) — 등록은 보조창 수강 탭에서' };
    const X7 = { name: '마지막 상담', prop: '날짜', type: 'date', get: (r) => String((this.stuLast(r.name) || {}).at || '').slice(0, 10), ph: '', noGroup: true, calNo: true, note: '화면 계산 칸 — 가장 최근 상담 날짜(읽기만). 보류일 · 보류 메모 · 담당은 서버 칸이 아직 없어 숨김' };
    const keep = (L) => B.tabs.filter((t) => L.includes(t.status)), N = (o) => Object.assign({}, B, o), X1 = { name: '문의 내용', type: 'text', get: (r) => r.inqx || this.stuInqText(r), key: 'inqx', ph: '문의 내용 · 상담 내용', calNo: true },
      X3 = [{ name: '퇴원일', prop: '날짜', type: 'date', get: (r) => this.stuLeaveDay(r), ph: '수강 종료일 중 가장 늦은 날', kind: 'date', pair: 'pair-end', src: 'input', note: '수강 시작일의 짝 끝(enrollments.ends_on). 표는 가장 늦은 수강 종료일 계산 표시' }, { name: '퇴원 사유', prop: '선택', type: 'sel', get: (r) => this.stuLeaveWhy(r), chip: (r) => this.optColOf('수강 종료 사유', this.stuLeaveWhy(r)) || ['⟦값:회색-2⟧', '⟦값:회색-7⟧'], note: '읽기 칸 — 가장 늦은 수강 종료일 수강의 사유(서버 enrollments.end_reason, 수강 단위). 고치는 곳은 수강학생·학생 수강 탭' }],
      C = (names, extra) => names.map((n) => (B.cols || []).concat(extra || []).find((c) => c.name === n)).filter(Boolean), T = (L, cols) => L.map((t) => Object.assign({}, t, { cols }));   /* 메뉴마다 처음 보이는 열(탭의 열 목록) */
    const R2 = this.stuRole(), C2 = C(['학교', '학년', '상태', '학생 연락처', '보호자 연락처', '성별', '생년월일', '문의일', '문의 경로', '희망 시작일', '주소', '형제/자매', '우선 연락 대상', '사진']), HOW = { '재원': '학생 › 신규문의에서 수강등록하면 여기로 옵니다', '휴원': '다니는 수강이 모두 휴원이면 여기로 옵니다(클래스 › 수강학생의 휴원 시작)', '등록 보류': '줄 메뉴 [등록 보류로 이동]로 옵니다' },
      OB = R2 === '원장' || R2 === '실장' ? [{ label: '다른 관 재원', last: true, color: '⟦값:청록-7⟧', rows: () => this.SPEC1().rows().filter((r) => this.stuStKind(r.status) === '‹관› 재원'), cols: C2, empty: { how: '이 관에 수강이 없고 다른 관에 다니는 학생이 여기 보입니다(원장 · 실장만, 서버 ‹관› 재원)' } }] : [];
    if (k === 2) return N({ tabs: keep(['재원', '휴원']).map((t) => Object.assign({}, t, { cols: C2, empty: { how: HOW[t.status] } })).concat(OB, [this.stuChgDash()]), chartTab: undefined, dash: undefined, noAll: true, stChips: { vals: ['재원', '휴원'], now: ['재원'], view: '재원생', label: '상태' }, readOnly: { why: '학생 추가는 문의학생 탭에서 합니다', only: 'add', go: { menu: ['학생', '신규문의'], label: '문의학생 탭으로' } } });   /* 재원생 = 표 하나 + 상태 칩(처음엔 재원만 켬 → 탭 숫자 = 서버 '재원' = 관 현황 재원생 · 클래스 재원과 같은 계산(대표 작업 261213 '같은 이름 = 같은 계산'), 휴원 · 등록 보류는 상태 고르기에서 상태마다 수를 보고 켬) — 공용 표 stChips(R1, 대표 261211). 다른 관 재원(서버 ‹관› 재원)은 원장 · 실장에게만 따로 탭. 수강 예정은 신규문의 오리엔테이션 단계로 흡수 */
    if (k === 1) return this.stuAddOnlyInq(N({ statusOpts: ['신규문의', '수강 예정', '등록 보류'], add: { lookup: { min: 2, title: '같은 학생일 수 있어요', newText: '새 학생으로 저장', find: (q) => this.stuSameFind(q), line: (x) => ({ t: x.name, s: [x.status, x.school, x.grade, x.tail ? '번호 끝 ' + x.tail : '', x.last ? '마지막 문의 ' + x.last : ''].filter(Boolean).join(' · '), top: x.same ? '번호 같음' : '' }), pick: (x) => this.stuSamePick(x) } }, chartTab: '문의현황', chartFirst: true, chartNote: '신규문의 현황', dash: this.stuInqDash(), tabs: T(keep(['신규문의']).map((t) => Object.assign({}, t, { label: '문의학생', rows: () => this.stuInqRows(), empty: { how: '문의학생은 늘 비어 있어야 하는 할 일 함입니다 — 연락해서 수강등록(신규학생)하거나 등록 보류로 옮깁니다' } })), C(['상태', '보류', '문의일', '상담 단계', '문의 경로', '학교', '학년', '보호자 연락처'], [X1, X5, XH])).concat([this.stuRegDash()], [this.stuNewDash()], T(keep(['등록 보류']).map((t) => Object.assign({}, t, { label: '등록보류', rows: () => this.stuByStatus(['등록 보류']).concat(this.stuInqClosed()), empty: { how: '문의학생 보조창 문의 탭의 [등록 보류]로 옵니다' } })), C(['상태', '보류', '문의일', '상담 단계', '문의 경로', '학교', '학년', '보호자 연락처', '종료 사유'], [X1, X5, X10, XH]))), view: 0, noAll: false, group: ['상담 단계'], groupDays: '문의일',
      feed: { at: '문의일', body: '문의 내용' }, cal: { '날짜': '문의일', view: 2 }, xcols: (B.xcols || []).concat([X1, X5, X7, X9, X10, XH]) }));
    if (k === 3) return N({ tabs: T(keep(['퇴원']).map((t) => Object.assign({}, t, { label: '퇴원생' })), C(['퇴원일', '퇴원 사유', '학교', '학년', '학생 연락처', '보호자 연락처', '문의 경로'], X3)), view: 0, chartTab: undefined, dash: undefined, noAll: true, readOnly: { why: '퇴원 처리는 재원생에서 합니다', only: 'add' },
      cal: { '날짜': '퇴원일', view: 2 }, xcols: (B.xcols || []).concat(X3) });
    if (k === 4) return N({ tabs: [], baseTab: '전체 학생', stChips: { vals: ['신규문의', '수강 예정', '재원', '휴원', '퇴원', '등록 보류'], now: ['신규문의', '수강 예정', '재원', '휴원', '퇴원', '등록 보류'], view: '전체 학생', label: '상태' }, view: 0, noAll: false, readOnly: { why: '학생 추가는 문의학생 탭에서 합니다', only: 'add', go: { menu: ['학생', '신규문의'], label: '문의학생 탭으로' } } });
    return N({ tabs: [{ label: '최근 한 달', status: '', color: '⟦값:파랑-7.2⟧', rows: () => this.stuRecent(30), empty: { add: true }, cols: C(['문의일', '상태', '학교', '학년', '학생 연락처', '보호자 연락처', '문의 경로']) }], view: 2, chartTab: undefined, dash: undefined, noAll: false });
  }
  // 신규문의 현황(대표 261211): 깔때기(전화 → 방문 → 오리엔테이션 → 등록) + 오래 걸린 문의 — 학생 현황과 같은 원천 student에 '진행 단계' 칸만 더함
  stuDashAll() { const A = this.stuDash(); if (A.tabL !== '학생 현황') return A; const Q = this.stuInqDash(), g = A.groups.length + 1;   /* 학생현황 = 학생 현황 + 신규문의 묶음(대표 261218 '문의현황은 학생현황으로') — 문의 카드는 같은 학생 출처(문의 칸 더한 판)로 셈 */
    return Object.assign({}, A, { src: Q.src, tok: Q.tok, groups: A.groups.concat(['신규문의']), cards: (() => { const C = A.cards.slice(), i = C.findIndex((c) => c.type === 'list'), Q2 = Q.cards.map((c) => Object.assign({}, c, { id: 'i' + c.id, grp: g })); C.splice(i < 0 ? C.length : i, 0, ...Q2); return C; })() }); }   /* 문의 카드는 목록 카드 앞(한 줄 4칸이 맞게) */
  stuInqDash() {
    const B = this.stuDash(), src = Object.assign({}, B.src), S0 = src.student, ST = this.stuStepNames().concat(['등록']), inqSet = () => new Set(this.stuInqRows().map((r) => this.rowKey(r)));   /* 문의 중 = 문의학생 탭과 같은 함수로 셈(대표 261214) */
    src.student = Object.assign({}, S0, { cols: S0.cols.concat([{ n: '진행 단계', k: 'opt', get: (r) => (inqSet().has(this.rowKey(r)) ? this.stuStep(r) : (['재원', '휴원', '등록 보류', '‹관› 재원', '퇴원'].includes(this.stuStKind(r.status))) ? '수강' : '') }, { n: '문의 중', k: 'opt', get: (r) => (inqSet().has(this.rowKey(r)) ? '문의 중' : '') }, { n: '등록함', k: 'opt', get: (r) => (this.stuRegDay(r) ? '등록함' : '') }, { n: '문의 경로', k: 'opt', get: (r) => r.src || '' }, { n: '등록 달', k: 'date', get: (r) => { const d = this.stuRegDay(r); return d ? this.chMk(d) : ''; } }, { n: '최근 6달 문의', k: 'opt', get: (r) => { const q = this.chMk(this.stuLife(r).iq || ''); return q && q >= this.chMonths(6)[0] ? '최근 6달 문의' : ''; } }]) });
    const cnt = (where) => ({ src: 'student', where, agg: 'count' });
    return { periods: [6, 12], grid: { cols: 4, gap: 16, kpi: '1fr 1fr 1fr 1fr', cardH: 300 }, months: 6, groups: [], tabL: '문의현황', first: true, unit: '명', src, fmt: B.fmt, tok: Object.assign({}, B.tok, { recentM: () => this.chMonths(this.nvw(this.cfgOf().vw).dm || 6) }),   /* $recentM = 기간 칩(6 · 12개월)의 달 목록 */
      kpi: [{ t: '이번 달 문의학생', u: '명', now: cnt({ '문의 달': '$thisM' }), prev: cnt({ '문의 달': '$lastM' }) }, { t: '이번 달 등록학생', u: '명', sub: '등록일시가 이번 달', now: cnt({ '등록 달': '$thisM' }), prev: cnt({ '등록 달': '$lastM' }) },
        { t: '최근 등록률', u: '%', sub: '기간 안에 문의한 학생 중 등록한 비율', now: { op: 'pct', a: cnt({ '문의 달': '$recentM', '등록함': '등록함' }), b: cnt({ '문의 달': '$recentM' }) } }, { t: '신규문의', u: '명', sub: '학생 목록 › 신규문의 탭과 같은 수', now: cnt({ '문의 중': '문의 중' }) }],   /* 신규문의 현황(대표 261212): 달력 3칸(전화 · 방문 · 오리엔테이션) + 리스트 1칸 — 숫자 카드 없음(리스트 칸은 261214에 지움, 숫자 · 카드는 흐름 01 명세로 바뀜) */
      cards: [{ id: 'q5', grp: 0, span: 2, t: '월별 문의학생 · 등록학생', sub: '명', dX: true, ss: ['문의학생', '등록학생'], cols: [3, 2], kinds: ['bar', 'line'], kind: 'bar', src: 'student', pts: [{ x: '문의 달', s: '문의학생' }, { x: '등록 달', s: '등록학생' }] },
        { id: 'q6', grp: 0, span: 1, t: '문의 채널 비율', sub: '최근 6달 · 명', x: '문의 경로', src: 'student', where: { '최근 6달 문의': '최근 6달 문의' }, kinds: ['pie', 'hbar'], kind: 'pie' },
        { id: 'q7', grp: 0, span: 1, t: '지금 어디까지 · 상담 단계', sub: '문의 중 학생 · 명', x: '진행 단계', src: 'student', where: { '문의 중': '문의 중' }, kinds: ['hbar', 'pie'], kind: 'hbar' },
      ] };   /* 문의현황 카드 = 숫자 넷 + 월별 문의 · 등록 + 채널 + 상담 단계. 달력 3칸(전화 · 방문 · 오리엔테이션) · 연락할 문의 목록은 영구 제거(대표 261215 · 조립 01 §10 4) */
  }
  stuStepNames() { const L = this.optNames('상담 단계'); return L.length ? L : ['전화', '방문', '오리엔테이션']; }   /* 상담 단계 이름 = 옵션 › 상담 단계(서버 판 80 consult_step 처음 값 '전화 · 방문 · 오리엔테이션' · 순서 1 · 2 · 3) 한 곳 — 이 밖에 단계 이름을 코드에 적지 않음(대표 261215) */
  stuStepC() { return this.optColMap('상담 단계'); }
  stuLast(nm) { return this.recL().filter((x) => this.recIsC(x) && x.st !== '취소' && String((x.stu || [])[0] || '').trim() === String(nm || '').trim()).sort((a, b) => String(b.at).localeCompare(String(a.at)))[0] || null; }
  stuStep(r) { const x = this.stuLast(r.name); return x ? (x.step === '수강 예정' ? '오리엔테이션' : (x.step || this.stuStepNames()[0])) : (r.status === '수강 예정' ? '오리엔테이션' : ''); }   /* 신규문의 단계 = 그 학생 가장 최근 상담의 단계(없으면 빈칸) */
  stuStepSet(nm, v) { const L = this.recL(), x0 = this.stuLast(nm), x = x0 && L.find((y) => y.id === x0.id);
    if (x && !String(x.md || '').trim()) { x.step = v; this.recTouch(x); } else { const d = new Date(), p = (k) => String(k).padStart(2, '0'); d.setHours(d.getHours() + 1); L.push(this.recTouch({ id: this.recNewId(), kind: '상담', sub: '학생 상담', at: d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':00', st: '예정', stu: [nm], who: '', how: '', by: '', md: '', step: v }, true)); }   /* 아직 안 쓴 최근 상담이면 그 단계를 바꿈 · 이미 쓴 상담이면 새 상담(예정)을 그 단계로 만듦 */
    this.recSave(L); }
  stuInqText(r) { let L = []; try { L = (JSON.parse(localStorage.getItem('hada-v3-rec') || 'null') || {}).L || []; } catch (e) { L = []; } const nm = r.name, M = L.filter((x) => x && x.kind === '상담' && (x.stu || []).includes(nm) && String(x.md || '').trim()).sort((a, b) => String(b.at).localeCompare(String(a.at)))[0];
    if (M) return String(M.md).replace(/[#*_>`-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 120); const ex = r.ex || this.stuEx(r.name) || []; return [ex[6] ? ex[6] + ' 경유 문의' : '문의', ex[7] ? '희망 시작 ' + ex[7] : ''].filter(Boolean).join(' · '); }
  stuLeaveWhy(r) { let m = '', nm0 = ''; (r.enr || []).forEach((e) => { if (e[2] && String(e[2]) > m) { m = String(e[2]); nm0 = e[4] || (r.name + ' · ' + e[0]); } }); if (!nm0) return ''; const b = (((this.stuLS('hada-v3-enr', {}) || {}).lx || {}).bx || []).filter((q) => q && q.name === nm0)[0]; return b && b.f ? (b.f['퇴원 사유'] || '') : ''; }   /* 학생 단위 퇴원 사유 = 가장 늦은 수강 종료일 수강의 사유(읽기, 수강 단위가 원본) */
  stuLeaveDay(r) { let m = ''; (r.enr || []).forEach((e) => { if (e[2] && String(e[2]) > m) m = String(e[2]); }); return m.replace(/-/g, '.'); }
  stuRegDay(r) { const t = String(r.regAt || '').slice(0, 10); return t || this.stuLife(r).st || ''; }   /* 등록일 = 서버 판 79 enrollments.created_at(수강 등록일시)가 있으면 그 날, 없는 옛 줄 · 체험 데이터는 첫 수강 시작일(starts_on)로(총괄 261214) — r.regAt은 서버 화면 길(srv-stu, 2-4)이 채움 */
  stuNewDays() { return 30; }   /* 신규학생 = 수강 예정 + 첫 수업 뒤 이 날수 안의 재원생(대표 261214 판 3, 등록 초기 관리) — 나중에 설정값이 될 수 있어 이름 하나로 */
  stuNewRows() { const T = this.today(), N = this.stuNewDays(), d = (v) => String(v || '').replace(/\./g, '-').slice(0, 10), gap = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5);
    return this.stuByStatus(['수강 예정', '재원']).filter((r) => { if (r.status === '수강 예정') return true; const st = (r.enr || []).map((e) => d(e[1])).filter(Boolean).sort()[0]; return !!st && st <= T && gap(st, T) <= N; }); }   /* 첫 수업 = 그 학생 수강의 가장 이른 시작일 */
  // 학생 추가 입구 = 문의학생 탭 하나(대표 261214): 신규문의 메뉴는 지금 탭이 문의학생일 때만 [+ 추가]를 열고, 그 밖의 탭(등록일정 · 신규학생 · 등록보류)은 안내 + 문의학생으로 가는 단추. 문의현황 탭은 표가 없어 [+ 추가]가 안 보임.
  // 학생 목록(대표 261218 학생-메뉴-한-곳): 탭 셋 = 신규문의 · 재원생 · 퇴원생(1단 목록), 탭마다 칩 — 신규문의 = 문의 중 · 등록 보류(등록 보류 체크 · 문의 종료면 보류 쪽) · 재원생 = 클래스 · 퇴원생 = 없음.
  //   옛 메뉴의 다른 탭은 뺌(대표 261218 정리 — 아래 tabs 주석). 옛 메뉴 셋(신규문의 · 재원생 · 퇴원생)은 사이드에서 숨김, 주소로는 열림
  stuOneMenu(B) { const S1 = this.stuMenuSpec(1, B), S2 = this.stuMenuSpec(2, B), S3 = this.stuMenuSpec(3, B), t1 = S1.tabs[0], t3 = S3.tabs[0], t2 = S2.tabs[0];
    const hold = (r) => r.status === '등록 보류' || !!(r.cl && r.cl.on), cls = (r) => { const L = (r.enr || []).filter((e) => ['수강 중', '휴원'].includes(this.enrState(e[1], e[2], this.stuPz(e)))).map((e) => e[0]); return L.length ? L : ['반 없음']; };
    const inqAll = () => { const A = this.stuInqRows(), K = new Set(A.map((r) => this.rowKey(r))); return A.concat(this.stuByStatus(['등록 보류']).concat(this.stuInqClosed()).filter((r) => !K.has(this.rowKey(r)))); };   /* 문의 줄 전체(문의 중 + 등록 보류 · 문의 종료) */
    const inq = Object.assign({}, t1, { label: '신규문의', cols: (t1.cols || []).filter((c) => c.name !== '보류'), rows: () => inqAll().filter((r) => !hold(r)), empty: { how: '문의 중인 학생이 없습니다 — 새 문의는 [+]로 추가합니다' } });
    const tH = S1.tabs.find((t) => t && t.label === '등록보류') || t1, hl = Object.assign({}, tH, { label: '등록 보류', status: undefined, cols: (tH.cols || []).filter((c) => c.name !== '보류'), rows: () => inqAll().filter(hold), empty: { how: '신규문의 학생 보조창에서 등록 보류를 켜면 여기로 옵니다' } });   /* 등록 보류 = 신경 안 써도 되는 대상(대표 261218 탭으로) */
    const on = Object.assign({}, t2, { label: '재원생', status: undefined, rows: () => this.stuByStatus(['재원', '휴원']), stChips: { get vals() { return [...new Set(self.stuByStatus(['재원', '휴원']).flatMap(cls))].sort((a, b) => (a === '반 없음') - (b === '반 없음') || a.localeCompare(b)); }, label: '클래스', key: cls }, empty: { how: '신규문의 학생을 수강등록하면 여기로 옵니다' } }), self = this;
    const off = Object.assign({}, t3, { label: '퇴원생' });
    const XF = { name: '첫 수업', prop: '날짜', type: 'date', get: (r) => this.stuNewFirst(r), ph: '', noGroup: true, calNo: true, note: '화면 계산 칸 — 가장 이른 수강 시작일(읽기만)' };
    const pre = Object.assign({}, B.tabs.find((t) => t.status === '수강 예정') || {}, { label: '수강 예정', status: undefined, rows: () => this.stuByStatus(['수강 예정']), cols: [XF].concat(t2.cols || []), empty: { how: '신규문의 학생을 수강등록하면 첫 수업 전까지 여기 보입니다' } });   /* 수강 예정 = 첫 수업 준비 대상(대표 261218 '수강 예정만 탭', 등록 보류는 신규문의 칩) */
    const S = Object.assign({}, S1, { tabs: [inq, hl, pre, on, off], statusCol: '상태', chartTab: undefined, dash: undefined, chartFirst: false,   /* 탭 넷만(대표 261218): 등록일정 · 신규학생 · 변동일정 = 학생일정 캘린더(상담 · 문의 · 등록 · 종료 · 휴원 겹쳐 보기)로, 문의현황 = 학생현황으로, 다른 관 재원 = 숨김(같은 학생 찾기로 이어짐) */ group: undefined, groupDays: undefined, noAll: true, stChips: undefined, view: 2, xcols: (S1.xcols || []).concat([XF], (B.cols || []).filter((c) => c.name === '상태' && !(S1.xcols || []).some((x) => x.name === '상태')), (S3.xcols || []).filter((c) => !(S1.xcols || []).some((x) => x.name === c.name))) });
    S.editMode = true;   /* 학생 = 명부 표: 칸 고치기는 하단바 [편집]을 켠 동안만(대표 261220 · 편집-구분.md) */
    Object.defineProperty(S, 'readOnly', { enumerable: true, configurable: true, get: () => { let t = null; try { t = this.tabOf((this.state && this.state.stab) || 0); } catch (e) { t = null; } return t && t.label && t.label !== '신규문의' ? { why: '학생 추가는 신규문의 탭에서 합니다', only: 'add' } : (t && t.label === '퇴원생' ? S3.readOnly : undefined); } });
    return S; }
  stuAddOnlyInq(S) { const tb = () => { try { return this.tabOf((this.state && this.state.stab) || 0); } catch (e) { return null; } };
    Object.defineProperty(S, 'readOnly', { enumerable: true, configurable: true, get: () => { const t = tb(); return t && t.label && t.label !== '문의학생' ? { why: '학생 추가는 문의학생 탭에서 합니다', only: 'add', go: { menu: ['학생', '신규문의'], label: '문의학생 탭으로' } } : undefined; } });
    return S; }
  stuSchMis(r) { if (String(r.k0 || '').indexOf('srv:') === 0) return !!r.schMis; const c = String(r.grade || '').slice(0, 1), lv = this.schLv(r.school); return !!(lv && '초중고'.indexOf(c) >= 0 && c !== lv); }   /* 학교급 어긋남(서버 판 83 school_mismatch 같은 뜻): 서버 모드는 학생목록 열 '학교급어긋남'(r.schMis), 체험은 학년 글자(초 · 중 · 고)와 학교구분이 다를 때 */
  // 등록일정 탭(대표 261214 탭 설계, 엔진 tab-dash): 단 1:3 — 왼쪽 지금 문의 중인 학생(문의학생 · 신규학생)을 상담 단계 순으로 · 오른쪽 상담 주간 캘린더(전화 노랑 · 방문 초록 · 오리엔테이션 보라, 서로 안 거름). 끌어 놓기(1단 → 2단 칸 → W-상담잡기)는 엔진 몫(link 없음). 단 묶음 머리글(group 키)은 아직 없어 상담 단계 칸 정렬 + 줄 배지로 보임
  // 등록일정 탭 줄(엔진 tab-dash · 끼움 src 'fn:' — 대시 판 embed-engine): 왼쪽 = 문의학생 + 신규학생을 상담 단계 순(stuStepOrder)으로, 오른쪽 = 상담 일정 중 세 단계(전화 · 방문 · 오리엔테이션)만 — 날짜 칸 '일시'
  // 신규학생 탭(대표 261215 · 조립 01 §10 · 탭 설계 단 1:3, 엔진 tab-dash · 끼움 src 'fn:'): 왼쪽 신규학생(수강 예정 + 첫 수업 뒤 30일 안 재원생)을 첫 수업 전 · 첫 주 · 2~4주로 나눠 줄로(묶음 머리글 group 키는 아직 없어 칸 정렬 + 줄 배지) · 오른쪽 일정 주간 캘린더(첫 수업 초록 · 오리엔테이션 보라 · 정착 상담 노랑). 끌어 놓기(→ 정착 상담 잡기)는 엔진 몫
  stuNewFirst(r) { const d = (v) => String(v || '').replace(/\./g, '-').slice(0, 10); return (r.enr || []).map((e) => d(e[1])).filter(Boolean).sort()[0] || ''; }
  stuNewStage(r) { const T = this.today(), st = this.stuNewFirst(r); if (!st || st > T) return '첫 수업 전'; const g = Math.round((new Date(T + 'T00:00:00') - new Date(st + 'T00:00:00')) / 864e5); return g < 7 ? '첫 주' : '2~4주'; }
  stuNewList() { const ord = ['첫 수업 전', '첫 주', '2~4주'];
    return this.stuNewRows().map((r) => Object.assign({}, r, { 이름: r.name, 상태: r.status, 구분: this.stuNewStage(r), 첫수업: this.stuNewFirst(r) || '미정', k0: this.rowKey(r) })).sort((a, b) => ord.indexOf(a.구분) - ord.indexOf(b.구분) || String(a.첫수업).localeCompare(String(b.첫수업))); }
  stuNewCal() { const names = {}, p = (n) => String(n).padStart(2, '0'), out = [];
    this.stuNewRows().forEach((r) => { names[this.stuN(r.name)] = 1; const st = this.stuNewFirst(r); if (st) out.push({ 학생: r.name, 구분: '첫 수업', 일시: st, k0: this.rowKey(r) + '|첫수업' }); });
    (this.calSrc_상담() || []).forEach((e) => { const nm = ((e.scope || {}).학생 || [])[0] || ''; if (!names[this.stuN(nm)]) return; const h = Math.floor(e.s), d = e.d0; out.push({ 학생: nm, 구분: e.sb === '오리엔테이션' ? '오리엔테이션' : '정착 상담', 일시: d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(h) + ':' + p(Math.round((e.s - h) * 60)), k0: e.key }); });
    return out; }
  stuNewDash() { const C = { '첫 수업': '초록', '오리엔테이션': '보라', '정착 상담': '노랑' };
    return { label: '신규학생', dash: { cols: 'R', link: { l: '이름', r: '학생' },
      left: { id: 'ns-list', src: 'fn:stuNewList', acts: [{ t: '열기', go: 'dashOpenRow' }], t: '신규학생', unit: '명', kinds: ['list'], none: '신규학생이 없습니다 — 수강등록을 하면 여기 보입니다', line: { t: '{이름}', s: '{구분} · 첫 수업 {첫수업}', b: '{상태}' } },
      right: { id: 'ns-cal', src: 'fn:stuNewCal', t: '신규학생 일정', unit: '건', kinds: ['cal'], calMode: '주간', none: '이번 주 일정이 없습니다', line: { t: '{학생}', s: '{구분}' },
        cal: { date: '일시', dot: { by: '구분', map: C, none: '회색' }, leg: Object.keys(C).map((x) => ({ t: x, c: this.stuDotC(C[x]) })) } } } }; }
  stuRegRows() { const ord = this.stuStepNames(), seen = {}, so = (r) => { const i = ord.indexOf(this.stuStep(r)); return i < 0 ? 99 : i; };   /* 상담 단계 순 = 옵션 › 상담 단계 */
    return this.stuInqRows().concat(this.stuNewRows()).filter((r) => { const k = this.rowKey(r); if (seen[k]) return false; seen[k] = 1; return true; }).sort((a, b) => so(a) - so(b)).map((r) => Object.assign({}, r, { 이름: r.name, 상태: r.status, '상담 단계': this.stuStep(r) || '단계 없음', 문의일: String((r.ex || [])[5] || ''), k0: this.rowKey(r) })); }
  stuRegCal() { const p = (n) => String(n).padStart(2, '0'), ST = this.stuStepNames();
    return (this.calSrc_상담() || []).filter((e) => ST.indexOf(e.sb) >= 0).map((e) => { const h = Math.floor(e.s), d = e.d0; return { 학생: ((e.scope || {}).학생 || [])[0] || '', 구분: e.sb, 일시: d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(h) + ':' + p(Math.round((e.s - h) * 60)), 담당자: e.who || '', k0: e.key }; }); }
  stuDotC(n) { return (this.dotPal ? this.dotPal()[n] : null) || (this.optClr && (this.optClr(n) || [])[2]) || n; }   /* 캘린더 범례 점 색 — 날짜 아래 점(embedCal dot)과 같은 풀이(범례는 색 이름을 안 풀고 그대로 배경에 씀, 검수 261215) */
  stuRegDash() { const nm = this.stuStepNames(), CN = {}; nm.forEach((x, k) => { CN[x] = ['노랑', '초록', '보라'][k] || '회색'; });   /* 점 · 범례 색 = 옵션 순서대로 노랑 · 초록 · 보라 */
    return { label: '등록일정', dash: { cols: 'R', link: { l: '이름', r: '학생' },
      left: { id: 'rs-list', src: 'fn:stuRegRows', acts: [{ t: '열기', go: 'dashOpenRow' }], t: '문의 중인 학생', unit: '명', kinds: ['list'], none: '문의 중인 학생이 없습니다', line: { t: '{이름}', s: '{상담 단계} · 문의 {문의일}', b: '{상태}' } },
      right: { id: 'rs-cal', src: 'fn:stuRegCal', t: '상담 주간', unit: '건', none: '이번 주 상담이 없습니다', line: { t: '{학생}', s: '{구분}' },
        cw: { id: 'rs-cal', name: '상담', lines: () => this.stuRegLines(CN), vw: { cd: 7 } } } } }; }   /* 오른쪽 단 = 공용 주간 캘린더(calWeekFn — 페이지 캘린더와 같은 타임라인, 대표 261217 '단 전용 디자인 말고 공용 보기와 동일') · 블록 색 = 상담 단계 색 · 왼쪽 학생을 누르면 그 학생 상담만 */
  stuRegLines(CN) { const ST = this.stuStepNames(), sel = this.state.dcSel, P = this.OPTPAL(), col = (n) => { const r = P.find((x) => x[4] === n || x[1] === n); return r ? [r[2], r[3]] : null; };
    return (this.calSrc_상담() || []).filter((e) => ST.indexOf(e.sb) >= 0 && (!sel || ((e.scope || {}).학생 || []).indexOf(sel.v) >= 0)).map((e) => Object.assign({}, e, { t: ((e.scope || {}).학생 || [])[0] || e.t, c: col(CN[e.sb]) || e.c })); }
  // 같은 학생 찾기(대표 261214 · 조립-01 13장 · 서버 판 85): 새 줄 이름 칸에 2자 이상(번호는 4자리 이상) 적으면 같은 이름 · 같은 번호 학생을 보임(등록 보류 · 문의 종료 · 퇴원 · 지금 진행 중 모두) — 번호까지 같으면 맨 위 + '번호 같음'. 체험 = 이 학원 학생 줄, 서버 모드는 srv-stu.js가 findSame op로 덮음
  stuSameFind(q) { const t = String(q || '').trim(), dq = t.replace(/\D/g, ''), tl = (r) => [(r.ex || [])[2], (r.ex || [])[3], r.sp, r.pp].concat(Object.values(r.gp || {})).map((v) => String(v || '').replace(/\D/g, '')).filter(Boolean);
    const me = this.state.nwId; return this.stuData().filter((r) => !r.draft && r.name && !(me && r.nid === me)).map((r) => { const nm = String(r.name).indexOf(t) >= 0, ph = dq.length >= 4 && tl(r).some((v) => v.slice(-dq.length) === dq || v.indexOf(dq) >= 0), tails = tl(r);
      return nm || ph ? { name: r.name, school: r.school, grade: r.grade, status: this.stuSameSt(r), tail: tails[1] ? tails[1].slice(-4) : tails[0] ? tails[0].slice(-4) : '', last: String((r.ex || [])[5] || ''), same: ph, ref: r } : null; }).filter(Boolean).sort((a, b) => (b.same ? 1 : 0) - (a.same ? 1 : 0)).slice(0, 8); }
  stuSameSt(r) { return r.cl && r.cl.on ? '문의 종료' : r.status; }
  // 후보를 고르면(같은 학생으로): 등록 보류 · 문의 종료 · 퇴원 → 문의학생으로 다시 문의(옛 기록 그대로) / 지금 진행 중이면 그 학생 보조창으로(새로 만들지 않음) / 다른 관 학생은 관 잇기가 먼저(실장 이상)
  stuSamePick(x) { const r = x && (x.ref || this.stuData().find((q) => q.sid != null && String(q.sid) === String(x.sid))); if (!r) { this.flash('이 관에 연결되지 않은 학생입니다 — 실장 이상이 관을 먼저 이어야 합니다'); return; }
    const k = this.stuStKind(r.status), back = (r.cl && r.cl.on) || r.status === '등록 보류' || k === '퇴원';
    if (back) { this.stuReInquire(r); return; }
    const M = this.stuMenuOf(r); if (M) { this.stuSameGo(r, M); return; }   /* 다른 메뉴 학생(재원 · 휴원 · 퇴원)은 그 학생이 속한 메뉴 주소로 — 이 화면 지금 탭 거르기에 안 맞아 바로 숨겨지던 것(검수 261215) */
    const kk = this.rowKey(r), i = this.stuData().findIndex((q) => this.rowKey(q) === kk); if (i >= 0) this.nwOpenDup(i); }
  stuMenuOf(r) { const k = this.stuStKind(r && r.status); return k === '퇴원' || k === '재원' || k === '휴원' || k === '‹관› 재원' ? '학생 목록' : ''; }   /* 학생이 속한 학생 메뉴(신규문의 메뉴에서 못 여는 상태만) */
  stuSameGo(r, menu) { const S = this.state, LX = JSON.parse(JSON.stringify(S.lx || {})); LX.add = (LX.add || []).filter((a) => a.nid !== S.nwId);
    if (typeof clearTimeout !== 'undefined') { clearTimeout(this._sv1); clearTimeout(this._sv2); }
    this.setState({ lx: LX, nwId: null, nwu: null });   /* 새 줄은 버림 — 같은 학생이라 새로 만들지 않음 */
    try { const w = window.parent && window.parent !== window ? window.parent : window, e = encodeURIComponent; w.location.hash = '#/' + e('학생') + '/' + e(menu) + '/' + e(this.rowKey(r)); } catch (x) { this.flash('학생 > ' + menu + '에서 ' + r.name + ' 학생을 열어 주세요'); } }
  stuReInquire(r) { const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), key = this.rowKey(r), d = new Date(), p2 = (n) => String(n).padStart(2, '0');
    if (typeof clearTimeout !== 'undefined') { clearTimeout(this._sv1); clearTimeout(this._sv2); }
    LX.add = (LX.add || []).filter((a) => a.nid !== S.nwId);
    LX.hold = Object.assign({}, LX.hold || {}, { [key]: false }); LX.cl = Object.assign({}, LX.cl || {}, { [key]: { on: '', why: '' } }); LX.rq = Object.assign({}, LX.rq || {}, { [key]: d.getFullYear() + '.' + p2(d.getMonth() + 1) + '.' + p2(d.getDate()) });
    this.keepAct(() => this.setState({ lx: LX, nwId: null, nwu: null, mm: null })); this.notice("'" + r.name + "' · 다시 문의로 돌렸습니다 (" + ((this.stuData().find((q) => this.rowKey(q) === key) || {}).status === '수강 예정' ? '신규학생' : '문의학생') + ')', before); }   /* 체험 = 브라우저 저장(lx.rq = 다시 문의한 날, 서버 students.reinquired_on) — 보류 풀기 · 문의 종료 지우기 · 문의일 = 오늘 · 퇴원이면 문의학생. 서버 모드는 srv-stu.js가 reInquire op로 덮음 */
  // 변동일정 탭(대표 261214 탭 설계, 엔진 tab-dash · 끼움 src 'fn:'): 단 1:3 — 왼쪽 바뀔 학생(수강 예정 · 복귀 예정 · 퇴원 예정, 가까운 날 먼저) · 오른쪽 수강 변동 월 캘린더(시작 · 휴원 · 복귀 · 퇴원). 서로 안 거름(5장 규칙). 수강 줄 e = [클래스, 시작일, 퇴원일, ?, 줄 이름, 휴원 기간들 {from, to}]
  stuChgEv() { const d = (v) => String(v || '').replace(/\./g, '-').slice(0, 10), out = [];
    this.stuData().filter((r) => !r.draft && r.name).forEach((r) => (r.enr || []).forEach((e) => { const k = this.rowKey(r), st = d(e[1]), en = d(e[2]), base = { 학생: r.name, 반: String(e[0] || ''), k0: k };
      out.push(Object.assign({}, base, { 구분: '시작', 일: st, _o: st }));
      (this.stuPz(e) || []).forEach((p) => { if (p && p.from) out.push(Object.assign({}, base, { 구분: '휴원', 일: d(p.from) })); if (p && p.to) out.push(Object.assign({}, base, { 구분: '복귀', 일: d(p.to) })); });
      if (en) out.push(Object.assign({}, base, { 구분: '퇴원', 일: en })); }));
    return out.filter((x) => x.일); }
  stuChgRows() { const T = this.today(), d = (v) => String(v || '').replace(/\./g, '-').slice(0, 10), L = [];
    this.stuData().filter((r) => !r.draft && r.name).forEach((r) => (r.enr || []).forEach((e) => { const st = d(e[1]), en = d(e[2]), base = { 이름: r.name, 반: String(e[0] || '') };
      if (!st || st > T) L.push(Object.assign({}, base, { 상태: '수강 예정', 변동일: st || '시작일 미정', k0: this.rowKey(r) + '|시작|' + e[0] }));
      (this.stuPz(e) || []).forEach((p) => { const to = d(p && p.to); if (to && to >= T && d(p.from) <= T) L.push(Object.assign({}, base, { 상태: '복귀 예정', 변동일: to, k0: this.rowKey(r) + '|복귀|' + e[0] })); });
      if (en && en > T) L.push(Object.assign({}, base, { 상태: '퇴원 예정', 변동일: en, k0: this.rowKey(r) + '|퇴원|' + e[0] })); }));
    return L.sort((a, b) => String(a.변동일).localeCompare(String(b.변동일))); }
  stuChgDash() { const C = { '시작': '초록', '휴원': '노랑', '복귀': '파랑', '퇴원': '회색' };
    return { label: '변동일정', last: true, dash: { cols: 'R', link: { l: '이름', r: '학생' },
      left: { id: 'cg-list', src: 'fn:stuChgRows', acts: [{ t: '열기', go: 'dashOpenRow' }], t: '바뀔 학생', unit: '건', kinds: ['list'], none: '곧 바뀔 학생이 없습니다', line: { t: '{이름}', s: '{반} · {변동일}', b: '{상태}' } },
      right: { id: 'cg-cal', src: 'fn:stuChgCal', t: '수강 변동', unit: '건', kinds: ['cal'], calMode: '월간', none: '이번 달 변동이 없습니다', line: { t: '{학생}', s: '{구분} · {반}' },
        cal: { date: '일', dot: { by: '구분', map: C, none: '회색' }, leg: Object.keys(C).map((x) => ({ t: x, c: this.stuDotC(C[x]) })) } } } }; }
  stuChgCal() { return this.stuChgEv(); }
  stuInqClosed() { return this.stuByStatus(['신규문의']).filter((r) => r.cl && r.cl.on); }   /* 문의 종료한 줄(서버 students.inquiry_closed_on 있음, r.cl = { on, why }) — 문의학생이 아니라 등록보류 표에서 봄 */
  stuInqRows() { return this.stuByStatus(['신규문의', '등록 보류']).filter((r) => (r.status === '신규문의' || this.stayHas(r)) && !(r.cl && r.cl.on)).map((r, i) => ({ r, i })).sort((a, b) => String(b.r.iq || '').localeCompare(String(a.r.iq || '')) || a.i - b.i).map((x) => x.r); }   /* 문의학생 표 처음 정렬 = 문의일 최신 위(대표 261214 — 연락 차례 개념 없앰) */
  stuByStatus(L) { const o = (r) => L.indexOf(r.status); return this.SPEC1().rows().filter((r) => o(r) >= 0).sort((a, b) => o(a) - o(b)); }   /* 지정한 상태들의 학생(상태 순서대로) — 탭 하나에 여러 상태를 담을 때 */
  stuRecent(n) { const t = Date.now() - n * 86400000; return this.SPEC1().rows().filter((r) => { const ex = r.ex || this.stuEx(r.name) || [], d = this.dParse(ex[5]); return d && d.getTime() >= t; }); }
  stuImg(r, u) { const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), k = this.rowKey(r); LX.img = Object.assign({}, LX.img || {});   /* 학생 사진 넣기 · 빼기(공용 표 hooks.imgSet) */
    if (u) LX.img[k] = u; else delete LX.img[k]; this.setState({ lx: LX, mm: null }); this.notice((r.name || '학생') + ' 사진을 ' + (u ? (r.img ? '변경했습니다' : '업로드했습니다') : '뺐습니다'), before); }
  // 학생 보조창 안: 머리(이름 · 상태 · 학교 · 학년) · 탭(정보 · 기록 · 등록 · 알림톡) · 새 학생 입력 — boardVals에서 옮김
  /* 학생 일정 탭(대표 261217 '학생일정에서 그 학생으로 거른 캘린더'): 출처 = 학생 › 학생일정과 같은 겹쳐 보기 출처(상담 · 신규문의 · 등록 · 종료 · 휴원 — students/index.cjs stusched cal.merge와 같은 id · 이름 · 색) 중 학생(scope.학생)이 이 줄인 것 */
  stuSchedSrc() { return [{ id: '상담', name: '상담', split: 'stage', vals: ['문의', '방문', '오리엔테이션'], c: ['⟦값:청록-2|글자⟧', '⟦값:청록-7|글자⟧'] }, { id: '문의', name: '신규문의', c: ['⟦값:초록-2|글자⟧', '⟦값:초록-6|글자⟧'] }, { id: '등록', name: '등록 · 종료', c: ['⟦값:주황-2|글자⟧', '⟦값:주황-7|글자⟧'] }, { id: '휴원', name: '휴원', c: ['⟦값:보라-2|글자⟧', '⟦값:보라-7|글자⟧'] }]; }   /* students/index.cjs stusched cal.merge와 같은 id · 이름 · 색 · 나누기(모두 켬 = 그 학생의 모든 일정) */
  stuSchedEm(r) {   /* 개별페이지 = 기본 공용 캘린더(월간 · 주간, calWeekFn 사본 — 대표 261217 '보조창 버전 말고') · 출처 = 학생일정 출처 중 학생(scope.학생)이 이 줄인 것 */
    const nm = String((r && r.name) || '').split('\u2063')[0].trim(), mine = (x) => { const q = x.scope && x.scope.학생; return [].concat(q == null ? [] : q).map((z) => String(z).split('\u2063')[0].trim()).indexOf(nm) >= 0; };
    if (this.state.pg) return { id: 'stu-sched', pk: this.rowKey(r) || nm, t: '일정', unit: '건', menu: { at: '#/학생/학생일정', f: ['학생', '이다', nm] }, rows: () => [], key: (x) => x._ek };   /* 개별페이지 = 학생일정 메뉴 화면 그대로 + 그 학생 필터(대표 261217 '학생일정 메뉴에 해당 학생 필터가 걸린 게 전부') */
    /* 보조창 = 공용 보조창 캘린더(칸에는 점 · 아래 고른 날) — 같은 출처 · 같은 거르기 */
    const p2 = (n) => String(n).padStart(2, '0'), ymd = (d) => (d instanceof Date ? d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) : ''), hm = (h) => (h == null || h === '' ? '' : p2(Math.floor(h)) + ':' + p2(Math.round((h % 1) * 60)));
    const D = this.stuSchedSrc().filter((d) => typeof this['calSrc_' + d.id] === 'function');
    const rows = () => D.reduce((A, d) => A.concat(this.calSrcLines(d).filter(mine).map((x, i) => ({ _ek: d.id + ':' + (x.key != null ? x.key : i) + ':' + ymd(x.d0), 이름: x.t, 날짜: ymd(x.d0), '끝 날': x.d1 && x.d1 > x.d0 ? ymd(x.d1) : '', 시간: x.s != null ? hm(x.s) : '', __dot: d.c[1] }))), []).sort((a, b) => String(a.날짜).localeCompare(String(b.날짜)));
    return { id: 'stu-sched', pk: this.rowKey(r) || nm, t: '일정', unit: '건', kinds: ['cal'], kind: 'cal', calView: '월', rows, key: (x) => x._ek, none: '이 학생의 일정이 없습니다', perm: { add: false, edit: false },
      line: (x) => ({ t: x.이름, s: '', dot: x.__dot }), date: (x) => x.날짜, end: (x) => x['끝 날'] || x.날짜, dot: (x) => x.__dot, tm: (x) => x.시간 || '' };
  }
  stuAside(v, c) { const { S, all, sel0, isNw0, isNw, isEd, fr, edOn, ie, dtab, accent, stC } = c;
    const ceNm = S.ce && !S.ce.ghost && S.ce.k === 'name' && S.ce.key === this.rowKey(sel0) ? String(S.cv || '') : null;   // 표 이름 칸에서 치는 동안 보조창 머리 이름도 같이
    v.sel = Object.assign({}, sel0, ceNm != null ? { name: ceNm || sel0.name } : {}, { sink: (this.STUC()[this.stuStKind(sel0.status)] || [])[1] || stC[sel0.status] || '⟦값:회색-6⟧', sbg: (this.STUC()[this.stuStKind(sel0.status)] || [])[0] || '⟦값:회색-2⟧', sub: [sel0.school, sel0.grade].filter(Boolean).join(' · ') || '-', phone: this.attrText(sel0, '학생 연락처') || '-' });
    const tn = (c.pg ? this.stuPageTabs(sel0) : this.stuTabs(sel0))[dtab || 0]; v.showInfo = isNw0 || (dtab || 0) === 0; const pgRec = false; v.showMemo = false;   /* 다시 디자인 앞 비움(대표 261217): 보조창 본문 없음 · 개별 페이지는 기본(정보)만 */ v.showReg = false; v.showOther = false; v.otherLabel = ''; v.showAlim = false;   /* 메모 탭 아래 '발송한 알림톡' 묶음 뺌(대표 261217) */ Object.assign(v, this.alimVals(sel0));   /* 수강 · 출결 · 진도 = 공용 끼워 넣는 보기(stuEm) */
    // 정보 탭 속성 묶음 = 명세 aside.blocks(ieSecs) — 공용 속성 묶음 부품
    { const nm = ie === 'name'; Object.assign(v, { nmView: !nm, nmAct: nm, nmV: nm && S.ed ? S.ed.name : '', nmGo: () => this.ieGo('name') }); }
    // 메모 탭: 남긴 메모(최근 위), 아래 칸에 쓰고 [메모 남기기]·Ctrl+Enter — 브라우저 저장
    { const key = this.rowKey(sel0) || sel0.name, X = (S.lx || {}).memo || {}, L = (X[key] || this.memoEx(sel0.k0 || sel0.name)).slice().sort((a, b) => b.at - a.at), md = S.memoDraft || '';
      const fmt = (t) => { const d = new Date(t), h = d.getHours(), p = (x) => String(x).padStart(2, '0'); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + ':' + p(d.getMinutes()); };
      const add = () => { const t = String(this.state.memoDraft || '').trim(); if (!t) return; const LX = JSON.parse(JSON.stringify(this.state.lx || {})); LX.memo = LX.memo || {}; LX.memo[key] = (LX.memo[key] || this.memoEx(sel0.k0 || sel0.name)).concat([{ t, at: Date.now(), who: '나' }]); this.setState({ lx: LX, memoDraft: '' }); this.flash('기록을 남겼습니다'); };
      Object.assign(v, { memos: L.map((m) => ({ t: m.t, meta: fmt(m.at) + ' · ' + (m.who || '나'), ini: String(m.who || '나').slice(0, 1) })), memoN: L.length, memoNone: L.length === 0, memoDraft: md, memoIn: (e) => this.setState({ memoDraft: (e && e.target && e.target.value) || '' }), memoAdd: add, memoKey: (e) => { if (e && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { if (e.preventDefault) e.preventDefault(); add(); } }, memoBtnBg: md.trim() ? accent : '⟦값:회색-2⟧', memoBtnInk: md.trim() ? '⟦값:회색-1⟧' : '⟦값:회색-5⟧', memoBtnCur: md.trim() ? 'pointer' : 'default' }); }
    { const RV = this.recAsideVals ? this.recAsideVals(sel0, accent) : null; if (RV) { Object.assign(v, RV); v.showRec = !(sel0 && sel0.draft) && tn === '기록' && !pgRec; } }   // 기록 탭 = 공용 기록 저장(tools/rec-store.js) 피드 — 학생 화면에서만(recStuOn), 아니면 위 옛 메모 탭
    { const dt = (x) => String(x || '').replace(/-/g, '.'), SK = { '수강 중': '⟦값:초록-6⟧', '예정': '⟦값:파랑-7.2⟧', '휴원': '⟦값:보라-7⟧', [this.ENR().end]: '⟦값:회색-6⟧' }, TM = { '수학': '월·수 16:00–17:30 · 그룹 수업 / 그룹 진도', '영어': '금 18:00–19:00 · 그룹 수업 / 개별 진도' };
      v.regs = (sel0.enr || []).map((e) => { const s = this.stuEnrSt(e), m = /영어/.test(e[0]), nm = e[4] || (sel0.name + ' · ' + e[0]), stop = (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); };
        let CN = {}; try { CN = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-cls')) || '{}') || {}; } catch (x) { CN = {}; }   // 클래스 이름 따라가기(클래스 화면 저장)
        return { cls: CN[e[0]] || e[0], bg: m ? '⟦값:주황-2⟧' : '⟦값:초록-2⟧', ink: m ? '⟦값:주황-7⟧' : '⟦값:초록-6⟧', state: s, sink: SK[s], period: e[1] ? dt(e[1]) + ' ~ ' + (e[2] ? dt(e[2]) : '진행 중') : '시작일 미정 · 시작일을 입력하면 그날부터 수강 중', time: TM[m ? '영어' : '수학'],
          go: () => this.enrGo({ name: nm }), edit: (ev) => { stop(ev); this.enrGo({ name: nm }); }, end: (ev) => { stop(ev); this.enrGo({ name: nm, end: 1 }); }, endOn: s === '수강 중' || s === '예정' }; });
      v.regAdd = () => this.stuEnrOpen(sel0.name); }
    v.stWhy = (sel0.enr || []).length ? '상태는 수강의 수강 시작일·수강 종료일로 저절로 정해집니다' : '수강이 아직 없습니다 · 정보 탭의 상태 줄에서 등록 보류를 켜고 끕니다';
    Object.assign(v, { dNewD: isNw ? 'flex' : 'none', dOldD: isNw ? 'none' : 'flex', dOldB: isNw ? 'none' : 'block', dNwName: fr ? fr.name : '', dNwPh: this.nwPh(), dNwIn: (e) => this.nwSet('name', (e && e.target && e.target.value) || ''),
      dNwSub: isEd ? '학생 · 정보 수정 중 · 저장 전' : '학생 · 새 학생 · 저장 전', nwTempOn: !isEd, edInfoOn: isEd, dNwOutD: isNw && this._nwOut ? 'flex' : 'none', dNwOutT: '필터 때문에 곧 숨겨집니다 · 지금 필터·검색에 맞지 않아 닫으면 목록에서 빠집니다', dNwF: [] }, this.nwVals(fr, accent));
    v.edStart = () => this.edStart(sel0);
  }
  // 학생 보조창 끼워 넣는 보기(공용 embedVals): 수강 = 목록 · 표, 출결 · 진도 = 출결 · 학습기록 메뉴 원천에서 이 학생 줄(stuAttOf · stuSlogOf) — 거르기 = 이 학생(부모 값)
  /* 학생 보조창 탭 7개(대표 261211 확정): 정보 · 수강 · 수업 · 성적 · 상담 · 재무 · 기록. 출결 · 진도는 수업 탭 구역, 알림톡은 기록 탭 구역. 역할에 따라 탭이 목록에서 빠짐(강사 = 재무 없음 · 조교 = 수강 · 성적 · 상담 · 재무 없음) */
  stuRole() { try { return window.hadaRole ? window.hadaRole.role() : ((localStorage.getItem('hada-v3-role') || '').trim() || '원장'); } catch (e) { return '원장'; } }   /* 시제품 임시 — 로그인·권한 세션이 정하면 그 값을 읽도록 바꿈 */
  stuTabs(s) { const R = this.stuRole(), hide = R === '강사' ? ['재무'] : R === '조교' ? ['수강학생', '성적', '상담', '재무'] : [], k = s && this.stuStKind(s.status);
    const L = k === '신규문의' || k === '등록 보류' ? ['정보', '상담', '기록'] : k === '수강 예정' || k === '‹관› 재원' ? ['정보', '수강학생', '상담', '기록'] : k === '퇴원' ? ['정보', '수강학생', '상담', '기록'].concat(this.stuHasScore(s) ? ['성적'] : [], this.stuHasBill(s) ? ['재무'] : []) : ['정보', '수강학생', '상담', '기록', '성적'].concat(this.stuHasBill(s) ? ['재무'] : []);
    return L.filter((t) => hide.indexOf(t) < 0); }   /* 학생 탭(대표 261214 탭 설계 원칙 C): 정보 · 문의 · 일정 · 수강 · 상담 · 메모 · 성적 + 재무(청구가 있을 때), 그 밖은 수강 · 일정 탭이나 거른 메뉴로 — 개요 · 수업 탭은 없앰(stuPgDash 내용은 버림). 일정 탭은 통합일정 끼움(2-2 G 칸 · page-embed 대기). 화면 이름 수강 · 메모는 aside.tabT, 내부 키는 수강학생 · 기록 그대로 */
  stuHasBill(r) { try { const nm = this.stuN(r.name); return !!(this.stuLS('hada-v3-bill', {}).L || []).some((x) => this.stuN(x.name) === nm); } catch (e) { return false; } }   /* 재무 탭 = 청구가 있을 때만 */
  stuHasScore(r) { try { const id = r.nid || this.rowKey(r), nm = this.stuN(r.name); return Object.keys(this.stuLS('hada-v3-exgrade', {})).some((k) => k.split('|')[0] === id) || (this.stuLS('hada-v3-exam-score', []) || []).some((q) => this.stuN(q.stu) === nm); } catch (e) { return false; } }   /* 성적 탭(퇴원 학생) = 기록이 있을 때만 */
  stuEnrSt(e) { return this.enrState(e[1], e[2], this.stuPz(e)); }   /* 수강 한 건의 상태 = 공용 수강 줄 판정 enrState(휴원 포함) 그대로 */
  stuPz(e) { return e[5] || []; }   /* 학생 줄 enr → enrState의 pz(휴원 기간 — 수강 줄 보류는 없음) */
  stuZoneOf(key, L) { const z = (this.state || {})[key]; return L.indexOf(z) >= 0 ? z : L[0]; }
  stuEmpty(r, id, t, none, note) { return { id, pk: this.rowKey(r) || r.name, t, unit: '건', kinds: ['list'], rows: () => [], key: (x) => String(x.k), line: () => ({ t: '', s: '' }), none, note: note || '', perm: { add: false, edit: false } }; }
  // ── 보조창 수업·성적·재무 구역 = 다른 메뉴의 저장을 이 학생 것만 읽음(읽기 전용 · 원본은 각 메뉴) ──
  stuN(v) { return String(v || '').split('\u2063')[0].trim(); }
  stuLS(k, d) { try { const o = JSON.parse(localStorage.getItem(k) || 'null'); return o == null ? d : o; } catch (e) { return d; } }
  stuCls(r) { return (r.enr || []).filter((e) => e[0]).map((e) => this.stuN(e[0])); }
  stuZ(r, id, t, rows, o) { return Object.assign({ id, pk: this.rowKey(r) || r.name, t, unit: '건', kinds: ['list'], rows: () => rows, key: (x) => String(x.k), perm: { add: false, edit: false } }, o); }
  stuTaskOf(cl) { return this.scrRows('taskstd').filter((x) => cl.indexOf(this.stuN(x['클래스'])) >= 0); }   /* 이 학생 수강 클래스의 과제 — 보조창 요약 · 한눈에 대시보드 같이 씀 · 칸 이름으로 읽음(card-lib scrRows) */
  stuExamOf(cl) { return this.scrRows('examstd').filter((x) => cl.indexOf(this.stuN(x['대상 클래스'])) >= 0); }   /* 이 학생 수강 클래스의 학원 테스트 */
  stuAttOf(nm) { const ED = ((this.stuLS('hada-v3-screen-attck', {}).s || {}).lx || {}).ed || {}; return (typeof this.attData0 === 'function' ? this.attData0() : []).filter((r) => this.stuN(r.name) === nm).map((r) => Object.assign({}, r, ED[r.k0] || {})); }   /* 출결 = 출결 화면과 같은 생성기 + 그 화면에서 고친 값(같은 정체성 · 모든 입구, 261213 다른 눈 ①) */
  stuSlogOf(nm) { return this.scrRows('slogstd').filter((x) => this.stuN(x['학생']) === nm).sort((a, b) => String(b['날짜']).localeCompare(String(a['날짜']))); }   /* 진도 = 수업 › 학습기록의 이 학생 줄(칸 이름으로 읽음) */
  stuZoneEm(r, z) {
    const nm = this.stuN(r.name), id = r.nid || this.rowKey(r), P = (c) => this.recPal(c) || ['⟦값:회색-2⟧', '⟦값:회색-7⟧', '⟦값:회색-4⟧'], W = (v) => Number(v || 0).toLocaleString('ko-KR') + '원', cl = this.stuCls(r);
    const B = (t, c) => { const q = P(c); return { b: t, bBg: q[0], bInk: q[1], dot: q[2] || q[1] }; };
    const SC = { '예정': '파랑', '진행 중': '노랑', '채점 대기': '주황', '채점 중': '주황', '완료': '초록' };
    if (z === '출결') { const AC = { '출석': '초록', '지각': '주황', '결석': '빨강' }, L = this.stuAttOf(nm).map((x) => Object.assign({ k: x.k0 }, x));
      return this.stuZ(r, 'z-at', '출결', L, { none: '최근 수업 출결이 없습니다', note: '출결의 원본은 수업 › 출결입니다(체크는 그 화면에서).', line: (x) => Object.assign({ t: String(x.date || '') + ' · ' + String(x.lesson || '').replace(/^\S+\s/, ''), s: x.memo || '' }, B(x.att || '미체크', AC[x.att] || '회색')), detail: (x) => [['날짜', x.date || '—'], ['수업', x.lesson || '—'], ['출결', x.att || '미체크'], ['메모', x.memo || '—']] }); }
    if (z === '진도') return this.embedDecl({ id: 'z-sl', src: 'screen:slogstd', where: { '학생': '$row.name' }, t: '진도', unit: '건', sort: '-날짜', none: '학습기록이 없습니다', note: '진도의 원본은 수업 › 학습기록입니다.', line: { t: '{교재} · {나간 단원}', s: '{날짜} · {수업}' }, detail: ['날짜', '수업', '교재', '나간 단원', '과제', '평가'] }, r);   /* 진도 = 끼워 보기 선언(C-P45 embed) — 수업 › 학습기록 저장의 이 학생 줄 */
    if (z === '보강') { const mk = (this.stuLS('hada-v3-screen-att', {}).s || {}).mk || {}, L = Object.keys(mk).filter((k) => this.stuN(k.split('|')[2]) === nm).map((k) => Object.assign({ k, d: k.split('|')[0], c: k.split('|')[1] }, mk[k])).sort((a, b) => b.d.localeCompare(a.d));
      return this.stuZ(r, 'z-mk', '보강', L, { none: '보강이 없습니다', note: '보강의 원본은 수업 › 보강입니다(여기는 이 학생 것을 읽는 창).', line: (x) => Object.assign({ t: x.d + ' · ' + x.c, s: x.s === 'plan' ? [x.when, x.what].filter(Boolean).join(' · ') : (x.why || '') }, x.s === 'plan' ? B('배정됨', '파랑') : x.s === 'skip' ? B('보강 안 함', '회색') : B('완료', '초록')), detail: (x) => [['결석한 수업', x.d + ' · ' + x.c], ['상태', x.s === 'plan' ? '배정됨' : x.s === 'skip' ? '보강 안 함' : '완료'], ['보강 일시', x.when || '—'], ['보강 방식', x.what || '—'], ['사유', x.why || '—'], ['메모', x.note || '—']] }); }
    if (z === '과제') { const SB = this.stuLS('hada-v3-task-sub', []).filter((q) => this.stuN(q.stu) === nm), SS = (x) => SB.find((q) => q.tid === x.nid), SK = { '제출': '초록', '일부 제출': '노랑', '지각': '노랑', '미제출': '빨강' }, L = this.stuTaskOf(cl).sort((a, b) => String(b['마감일']).localeCompare(String(a['마감일']))).map((x) => Object.assign({ k: x.nid }, x));
      return this.stuZ(r, 'z-tk', '과제', L, { none: '내 수업에 낸 과제가 없습니다', note: '제출 입력의 원본은 수업 › 과제 보조창의 학생별 탭입니다(입력 전이면 과제 단계를 보여 줍니다).', line: (x) => { const q = SS(x); return Object.assign({ t: x.name, s: x['클래스'] + ' · 마감 ' + x['마감일'] + (q && q.day ? ' · 제출 ' + q.day : '') }, q ? B(q.st, SK[q.st] || '회색') : B(x.status, SC[x.status] || '회색')); }, detail: (x) => { const q = SS(x); return [['과제', x.name], ['클래스', x['클래스']], ['교재', x['교재'] || '—'], ['범위', x['범위'] || '—'], ['출제일', x['출제일']], ['마감일', x['마감일']], ['과제 단계', x.status], ['내 제출', q ? q.st + (q.day ? ' · ' + q.day : '') : '입력 전']]; } }); }
    if (z === '테스트' || z === '학원 테스트') { const done = z === '학원 테스트', XS = this.stuLS('hada-v3-exam-score', []).filter((q) => this.stuN(q.stu) === nm), XQ = (x) => XS.find((q) => q.eid === x.nid), XK = { '통과': '초록', '재시험': '주황', '결시': '회색' }, L = this.stuExamOf(cl).filter((x) => !done || x.status === '완료').sort((a, b) => String(b['날짜']).localeCompare(String(a['날짜']))).map((x) => Object.assign({ k: x.nid }, x));
      return this.stuZ(r, 'z-ex', z, L, { none: done ? '끝난 학원 테스트가 없습니다' : '내 수업의 테스트가 없습니다', note: '점수 입력의 원본은 수업 › 테스트 보조창의 학생별 탭입니다(입력 전이면 반 평균만 보입니다).', line: (x) => { const q = XQ(x); return Object.assign({ t: x.name, s: [x['과목'], x['날짜'], x['대상 클래스']].filter(Boolean).join(' · ') + (q ? (q.score == null ? ' · 결시' : ' · ' + q.score + '점') : '') + (done && x['평균'] ? ' · 반 평균 ' + x['평균'] + '점' : '') }, q ? B(q.res || '입력', XK[q.res] || '회색') : B(x.status, SC[x.status] || '회색')); }, detail: (x) => { const q = XQ(x); return [['테스트', x.name], ['종류', x['종류'] || '—'], ['과목', x['과목'] || '—'], ['영역', x['영역'] || '—'], ['날짜', x['날짜']], ['클래스', x['대상 클래스']], ['내 점수', q ? (q.score == null ? '결시' : q.score + '점') : '입력 전'], ['결과', q ? (q.res || '—') : '—'], ['반 평균', x['평균'] ? x['평균'] + '점' : '—'], ['단계', x.status]]; } }); }   /* 칸 이름으로 읽음(card-lib scrRows — 칸 순서는 db-specs, regress가 대조) */
    if (z === '학교 시험') { const G = this.stuLS('hada-v3-exgrade', {}), M = {}; Object.keys(G).forEach((k) => { const p = k.split('|'); if (p[0] !== id || !G[k]) return; const g = p[1] + '|' + p[2]; (M[g] = M[g] || { k: g, y: p[1], rd: p[2], S: [] }).S.push([p[3], G[k]]); });
      const L = Object.keys(M).map((g) => M[g]).sort((a, b) => (b.y + b.rd).localeCompare(a.y + a.rd));
      const SJ = []; L.forEach((g) => g.S.forEach((q) => { if (SJ.indexOf(q[0]) < 0) SJ.push(q[0]); })); const GR = L.slice().reverse();   /* 교차표 = 과목 × 회차(옛 회차 → 새 회차), 칸 = 등급(1~2등급 강조) */
      return this.stuZ(r, 'z-sg', '학교 시험', L, { kinds: ['mx', 'list'], kind: 'mx', mx: { rh: '과목', rows: () => SJ.map((t) => ({ k: t, t })), cols: () => GR.map((g) => ({ k: g.k, h: String(g.y).slice(2) + '년 ' + g.rd + '회' })), get: (rw, c) => { const g = GR.find((z) => z.k === c.k), q = g ? g.S.find((z) => z[0] === rw.k) : null; return q ? q[1] + '등급' : ''; }, hi: (v) => parseInt(v, 10) <= 2 }, unit: '회', none: '입력된 학교 시험 성적이 없습니다', note: '등급의 원본은 학교 › 시험 성적입니다(1~5등급).', line: (x) => ({ ini: x.rd, t: x.rd + '회차', s: x.S.map((q) => q[0] + ' ' + q[1]).join(' · ') + ' (등급)', b: x.S.length + '과목', bBg: '⟦값:회색-2⟧', bInk: '⟦값:회색-7⟧', dot: '⟦값:파랑-7.2⟧' }), detail: (x) => [['시험', x.y + '학년도 ' + x.rd + '회차']].concat(x.S.map((q) => [q[0], q[1] + '등급'])) }); }
    if (z === '청구') { const T = this.today().slice(0, 7).replace('-', '.'), L = (this.stuLS('hada-v3-bill', {}).L || []).filter((x) => this.stuN(x.name) === nm).sort((a, b) => (b.mon + b.cls).localeCompare(a.mon + a.cls)).map((x) => Object.assign({ k: x.id }, x)), mon = L.filter((x) => x.mon === T), LB = (b) => { const a = Number(b.amt) || 0, g = Number(b.got) || 0; return b.st === '완납' ? (g > a ? '과오납' : '완납') : g > a ? '과오납' : g > 0 && g === a ? '완납' : g > 0 ? '부분 납부' : '미납'; }, RS = (b) => (b.st === '완납' ? 0 : this.billLeft(b)),   /* 남은 금액 = 공용 bill-lib billLeft(완납 표시 청구는 0) */ due = L.reduce((a, x) => a + RS(x), 0);
      return this.stuZ(r, 'z-bl', '청구', L, { kinds: ['table', 'list'], kind: 'table', cols: [{ h: '달', v: (x) => (+String(x.mon || '').slice(5, 7) || x.mon) + '월', w: '56px' }, { h: '반', v: (x) => x.cls }, { h: '금액', v: (x) => W(x.amt), num: true }, { h: '상태', v: (x) => LB(x) }, { h: '결제일', v: (x) => x.paid || '' }], none: '청구 내역이 없습니다', note: '이번 달 수강료 ' + W(mon.reduce((a, x) => a + Number(x.amt || 0), 0)) + ' · 미납 ' + W(due) + ' (원본 = 재무). 이 탭은 강사에게 보이지 않습니다.', line: (x) => Object.assign({ ini: +String(x.mon || '').slice(5, 7) || '', t: x.cls, s: W(x.amt) + (x.paid ? ' · 결제 ' + x.paid : '') }, LB(x) === '완납' ? B('완납', '초록') : LB(x) === '과오납' ? B('과오납', '빨강') : B(LB(x), '노랑')), detail: (x) => [['달', x.mon], ['클래스', x.cls], ['금액', W(x.amt)], ['상태', LB(x)], ['결제일', x.paid || '—']] }); }
    if (z === '결제 내역') { const L = this.scrRows('paystd').filter((x) => this.stuN(x.name) === nm).sort((a, b) => String(b['결제일']).localeCompare(String(a['결제일']))).map((x) => Object.assign({ k: x.nid }, x));
      return this.stuZ(r, 'z-py', '결제 내역', L, { kinds: ['table', 'list'], kind: 'table', cols: [{ h: '결제일', v: (x) => x['결제일'], w: '96px' }, { h: '금액', v: (x) => W(x['금액']), num: true }, { h: '방법', v: (x) => x['결제 방법'] }, { h: '종류', v: (x) => x['종류'] }, { h: '청구서', v: (x) => x['청구서'] }], none: '결제 내역이 없습니다', note: '결제의 원본은 재무 › 결제입니다. 이 탭은 강사에게 보이지 않습니다.', line: (x) => Object.assign({ ini: +String(x['결제일'] || '').slice(5, 7) || '', t: W(x['금액']), s: x['결제일'] + ' · ' + x['결제 방법'] }, x['종류'] === '결제 완료' ? B('결제', '초록') : B(x['종류'], '주황')), detail: (x) => [['일자', x['결제일']], ['종류', x['종류']], ['청구서', x['청구서']], ['금액', W(x['금액'])], ['방법', x['결제 방법']], ['처리자', x['처리자'] || '—'], ['메모', x['메모'] || '—']] }); }
    return this.stuEmpty(r, 'z-' + z, z, '내역이 없습니다');
  }
  stuEm(r, tab) {
    if (!r || !r.name) return null;
    if (tab === '문의') return null;
    if (tab === '개요') return this.stuOvEm(r);
    if (tab === '수업' || tab === '성적' || tab === '재무') return this.stuZoneTab(r, tab);
    if (tab === '상담') { const nm = r.name, my = this.meName(), only = this.stuRole() === '강사', n = (v) => String(v || '').split('\u2063')[0].trim(), same = (a) => String(a || '').trim() === String(nm || '').trim(), K = this.optColMap('상담 단계', '정규상담 세부'), kd = (x) => (x.step === '수강 예정' ? '오리엔테이션' : x.step) || x.sub || '상담', dts = (x) => String(x.at || '').slice(0, 16).replace('T', ' ').replace(/-/g, '.');
      return { id: 'cn', pk: this.rowKey(r) || nm, t: '상담', unit: '건', kinds: ['cal'], calView: '목록', date: (x) => String(x.at || '').slice(0, 10), dot: (x) => (K[kd(x)] || [0, 0, '⟦값:회색-5⟧'])[2] || (K[kd(x)] || [])[1],   /* 보조창 상담 탭 = 목록 · 캘린더(대표 261217 '보조창 탭마다 공용 보기') */ page: { kind: 'P-상담', key: (x) => x.id }, menu: { at: '#/학생/상담', f: ['학생', '이다', this.stuN(nm)], tab: '피드' }, rows: () => this.recL().filter((x) => this.recIsC(x) && x.st !== '취소' && same((x.stu || [])[0]) && (!only || x.by === my)).sort((a, b) => String(b.at).localeCompare(String(a.at))), key: (x) => x.id, none: only ? '내가 맡은 상담이 없습니다' : '상담 기록이 없습니다',
        line: (x) => { const c = K[kd(x)] || ['⟦값:회색-2⟧', '⟦값:회색-7⟧']; return { t: kd(x), s: dts(x) + (x.by ? ' · ' + x.by : ''), b: x.st || '', bBg: c[0], bInk: c[1], dot: c[2] || c[1] }; },
        detail: (x) => [['구분', kd(x)], ['일시', dts(x)], ['상태', x.st || ''], ['담당자', x.by || '—'], ['내용', String(x.md || '').trim() || '—']],
        acts: (x) => [{ t: '상담 메뉴에서 열기', go: () => this.recCnGo(x) }], add: { t: '새 상담', go: () => { const nx = this.stuNext(r); this.stuCnNew(nm, nx.kd); } }, perm: { add: true, edit: false },
        note: '상담 기록의 원본은 학생 › 상담입니다(여기는 이 학생 것을 읽는 창).' }; }
    if (tab === '수강학생') return this.stuPageEm(r, '수강학생');   /* 현재 수강 + 이력 타임라인 구역 */
    return this.stuEm0(r, tab);
  }
  /* 학생 개요(대표 261213 · 개요-탭-설계 2장 7상태): 상태 = 공용 stOf → stuState(서버 status 식) 종류. 재원 · 휴원 · ‹관› 재원 = 옛 수업 › 한눈에(stuPgDash '수업')의 원천 · 숫자 · 카드 그대로 + 상태 머리,
     수강 예정 · 신규문의 · 등록 보류 · 퇴원 = 그 상태에 볼 것(첫 수업 · 상담 · 수강 이력). 원천 = 학습기록 · 과제 · 테스트 · 출결 · 보강(stuPgDash) + 상담(recL) + 수강 줄(r.enr) + 날짜별 수업(lsRows) */
  stuOverview() { const T = this.today(), d10 = (v) => String(v || '').replace(/[./]/g, '-').slice(0, 10), dt = (v) => d10(v).replace(/-/g, '.'), dd = (a, b) => { const p = (s) => new Date(d10(s) + 'T00:00:00'); return d10(a) && d10(b || T) ? Math.round((p(b || T) - p(a)) / 864e5) : null; }, mon = (a, b) => { const x = d10(a).split('-').map(Number), y = d10(b || T).split('-').map(Number); return x[0] && y[0] ? Math.max(0, (y[0] - x[0]) * 12 + y[1] - x[1]) : 0; };
    const nmOf = (r) => this.stuN(r.name), E = (r) => r.enr || [], pz = (e) => this.stuPz(e), on = (r) => E(r).filter((e) => this.enrOnNow(e[1], e[2], pz(e))).map((e) => this.stuN(e[0])), first = (r) => E(r).map((e) => d10(e[1])).filter((s) => s && s <= T).sort()[0] || '';
    const cns = (r) => { const nm = nmOf(r), n = (v) => String(v || '').split('⁣')[0].trim(); return this.recL().filter((x) => this.recIsC(x) && x.st !== '취소' && n((x.stu || [])[0]) === nm).sort((a, b) => String(b.at).localeCompare(String(a.at))); };
    const PG = (r) => this.stuPgDash('수업', [['이름', '이다', nmOf(r)]]), ME = (r) => [['학생', '이다', nmOf(r)]], go = { cns: (r) => ({ at: '#/학생/상담', f: ME(r) }), enr: (r) => ({ at: '#/클래스/수강학생', f: ME(r) }) };
    const src = (r) => Object.assign({}, PG(r).src, {
      cns: { t: '상담', unit: '건', rows: () => cns(r), cols: [{ n: '날짜', k: 'date', get: (x) => String(x.at || '').slice(0, 10) }, { n: '구분', k: 'opt', get: (x) => (x.step === '수강 예정' ? '오리엔테이션' : x.step) || x.sub || '상담' }, { n: '상태', k: 'opt', get: (x) => x.st || '' }, { n: '작성자', k: 'text', get: (x) => x.by || '' }], line: { t: '{구분}', s: '{날짜} · {작성자}', b: '{상태}' }, go: go.cns(r) },
      enrH: { t: '수강 이력', unit: '건', rows: () => E(r).map((e) => ({ name: this.stuN(e[0]), s: d10(e[1]), e: d10(e[2]), st: this.enrState(e[1], e[2], pz(e)) })), cols: [{ n: '클래스', k: 'text', get: (x) => x.name }, { n: '시작', k: 'date', get: (x) => x.s }, { n: '종료', k: 'date', get: (x) => x.e }, { n: '상태', k: 'opt', get: (x) => x.st }], line: { t: '{클래스}', s: '{시작} ~ {종료}', b: '{상태}' }, go: go.enr(r) },
      wk: { t: '다가오는 수업', unit: '회', rows: () => { const C = E(r).map((e) => this.stuN(e[0])); return this.lsRows((x) => C.indexOf(x.sb) >= 0, 0, 13); }, cols: [{ n: '날짜', k: 'date', get: (x) => x.d }, { n: '시간', k: 'text', get: (x) => x.tm }, { n: '반', k: 'text', get: (x) => x.name }], line: { t: '{날짜} {시간}', s: '{반}' }, go: { at: '#/수업/수업일정', f: [['클래스', '이다', E(r).map((e) => this.stuN(e[0]))]] } } });
    const cnt = (s, w) => ({ src: s, where: w, agg: 'count' }), L = (id, t, s, sp, none) => ({ id, type: 'list', span: sp || 2, h: 'auto', t, sub: '{n}건', max: 8, none, src: s });
    const lastC = (r) => { const c = cns(r).find((x) => d10(x.at) && d10(x.at) <= T); return c ? dt(String(c.at).slice(0, 10)) : null; };   /* 마지막 상담 날짜(절대 날짜, 대표 261214 날짜 규칙) */
    const cnsK = (r) => [{ t: '상담', u: '회', now: cnt('cns'), go: go.cns(r) }];
    const live = (warnOf) => ({ kpi: (r) => PG(r).kpi, cards: (r) => PG(r).cards, head: warnOf });
    const attWarn = (r) => { const A = (this.stuAttOf(nmOf(r)) || []).filter((x) => x.att && x.att !== '미체크').sort((a, b) => String(b.date).localeCompare(String(a.date))); return A.length >= 2 && A[0].att === '결석' && A[1].att === '결석' ? '결석 2회 연속' : ''; };
    return { state: (r) => this.stuStKind(this.stOf(r.enr, r.hold)), color: this.STUC(), src,
      byState: {
        '재원': live((r) => ({ date: first(r) ? '다닌 지 ' + (mon(first(r)) + 1) + '개월째 · ' + dt(first(r)) + '부터' : '', next: '수강 반 ' + (on(r).join(' · ') || '없음'), warn: attWarn(r), acts: [{ t: '상담 기록', go: go.cns(r) }, { t: '수강학생', go: go.enr(r) }] })),
        '‹관› 재원': live((r) => ({ date: '다른 관 재원', next: '이 관에는 수강이 없습니다 · 원장 · 실장만 보는 상태', acts: [{ t: '상담 기록', go: go.cns(r) }] })),
        '휴원': live((r) => { const P = E(r).map(pz).reduce((a, b) => a.concat(b || []), []).filter((p) => p && d10(p.from) <= T && (!d10(p.to) || d10(p.to) >= T))[0] || {}; return { date: '휴원 ' + (d10(P.from) ? dt(P.from) + '부터' : '시작일 미정') + (d10(P.to) ? ' · 복귀 예정 ' + dt(P.to) : ' · 복귀 미정'), next: P.why || P.reason ? '사유 ' + (P.why || P.reason) : '휴원 기간은 수강 › 휴원에서 고칩니다', acts: [{ t: '수강학생', go: go.enr(r) }, { t: '상담 기록', go: go.cns(r) }] }; }),
        '수강 예정': { head: (r) => { const S = E(r).map((e) => d10(e[1])).filter((s) => s && s > T).sort()[0] || ''; return { date: S ? '첫 수업 D-' + dd(T, S) + ' · ' + dt(S) : '시작일 미정', next: '시작 반 ' + (E(r).map((e) => this.stuN(e[0])).join(' · ') || '없음'), acts: [{ t: '수강학생', go: go.enr(r) }, { t: '상담 기록', go: go.cns(r) }] }; },
          kpi: (r) => [{ t: '첫 수업까지', u: '일', ink: '⟦값:파랑-7.2⟧', now: () => { const S = E(r).map((e) => d10(e[1])).filter((s) => s && s > T).sort()[0]; return S ? dd(T, S) : '–'; } }, { t: '시작 반', u: '개', now: cnt('enrH') }, { t: '2주 안 수업', u: '회', now: cnt('wk') }].concat(cnsK(r).slice(0, 1)),
          cards: [L('o-wk', '다가오는 수업', 'wk', 2, '2주 안 수업이 없습니다'), L('o-enr', '시작할 수강', 'enrH', 2, '수강이 없습니다'), L('o-cns', '상담 기록', 'cns', 4, '상담 기록이 없습니다')] },
        '신규문의': { head: (r) => { const q = this.attrText(r, '문의일'), n = dd(q); return { date: n == null ? '문의일 없음' : '문의 ' + dt(q), next: '상담 ' + cns(r).length + '회' + (lastC(r) == null ? '' : ' · 마지막 상담 ' + lastC(r)), warn: n != null && n >= 7 && !cns(r).length ? '문의 뒤 상담 기록 없음' : '', acts: [{ t: '상담 기록', go: go.cns(r) }, { t: '수강 등록', go: go.enr(r) }] }; },
          kpi: (r) => [{ t: '문의 뒤', u: '일', now: () => { const n = dd(this.attrText(r, '문의일')); return n == null ? '–' : n; } }].concat(cnsK(r)),
          cards: [L('o-cns', '상담 기록', 'cns', 4, '상담 기록이 없습니다')] },
        '등록 보류': { head: (r) => ({ date: '수강 ' + E(r).length + '건 · 보류 동안 수업 · 출결에서 빠짐', next: '상담 ' + cns(r).length + '회' + (lastC(r) == null ? '' : ' · 마지막 상담 ' + lastC(r)), acts: [{ t: '상담 기록', go: go.cns(r) }] }),
          kpi: (r) => cnsK(r).concat([{ t: '수강 이력', u: '건', now: cnt('enrH') }]),
          cards: [L('o-cns', '상담 기록', 'cns', 2, '상담 기록이 없습니다'), L('o-enr', '수강 이력', 'enrH', 2, '수강 이력이 없습니다')] },
        '퇴원': { head: (r) => { const e = E(r).map((x) => d10(x[2])).filter(Boolean).sort().pop() || '', s = E(r).map((x) => d10(x[1])).filter(Boolean).sort()[0] || ''; return { date: e ? '수강 종료 ' + dt(e) : '수강 종료', next: s ? '다닌 기간 ' + dt(s) + ' ~ ' + dt(e) + ' · ' + (mon(s, e) + 1) + '개월' : '', acts: [{ t: '다시 수강 등록', go: go.enr(r) }, { t: '상담 기록', go: go.cns(r) }] }; },
          kpi: (r) => [{ t: '다닌 기간', u: '개월', now: () => { const e = E(r).map((x) => d10(x[2])).filter(Boolean).sort().pop(), s = E(r).map((x) => d10(x[1])).filter(Boolean).sort()[0]; return s ? mon(s, e) + 1 : '–'; } }, { t: '수강한 반', u: '개', now: { src: 'enrH', agg: 'uniq', col: '클래스' } }].concat(cnsK(r)),
          cards: [L('o-enr', '수강 이력', 'enrH', 2, '수강 이력이 없습니다'), L('o-cns', '상담 기록', 'cns', 2, '상담 기록이 없습니다')] } } }; }
  stuOvEm(r) { const nm = this.stuN(r.name); return { t: '개요', id: 'stu-ov', kinds: ['list'], kind: 'list', rows: () => [{ k: 's', t: '상태', s: this.stOf(r.enr, r.hold) }, { k: 'c', t: '수강 반', s: (r.enr || []).filter((e) => this.enrOnNow(e[1], e[2], this.stuPz(e))).map((e) => this.stuN(e[0])).join(' · ') || '없음' }], key: (x) => x.k, line: (x) => ({ t: x.t, s: x.s }), none: '', perm: { add: false, edit: false }, menu: { at: '#/학생/학생현황', f: [['이름', '이다', nm]], tab: '학생 현황', pd: '개요' } }; }
  /* 수업 · 성적 · 재무 탭 = 칩 + 끼움(대표 261213 B안): 개별 페이지에서는 칩마다 그 메뉴를 이 학생으로 거른 화면, '한눈에' 칩 = 이 학생 몫 대시보드(stuPgDash) — 페이지에만 있는 칩(pgOnly).
     보조창에서는 같은 칩이 요약 목록(규칙 3-5) · [확대]로 페이지. 칩 이름 → 원본 메뉴 · 거르기 칸은 그 메뉴의 칸 이름 */
  stuZoneTab(r, tab) {
    const nm = this.stuN(r.name), cl = this.stuCls(r), ME = [['학생', '이다', nm]], CL = cl.length ? [['클래스', '이다', cl]] : ME;
    const M = {
      '한눈에': { at: '#/학생/학생현황', f: [['이름', '이다', nm]], tab: '학생 현황', pd: '수업' },
      '출결': { at: '#/수업/출결', f: ME }, '진도': { at: '#/수업/학습기록', f: ME }, '보강': { at: '#/수업/보강', f: ME }, '과제': { at: '#/수업/과제', f: CL },
      '테스트': { at: '#/수업/테스트', f: cl.length ? [['대상 클래스', '이다', cl]] : ME }, '학원 테스트': { at: '#/수업/테스트', f: cl.length ? [['대상 클래스', '이다', cl]] : ME },
      '학교 시험': { at: '#/학교/시험성적', f: [['학교', '이다', this.attrText(r, '학교')], ['학년', '이다', this.attrText(r, '학년')]].filter((x) => x[2] && x[2] !== '—') },   /* 시험성적 줄 = 학교 · 학년 시험(학생 등급은 그 줄 보조창) */ '청구': { at: '#/재무/청구서', f: ME }, '결제 내역': { at: '#/재무/결제', f: ME } };
    const T = { '수업': [['출결', '진도', '보강', '과제', '테스트'], 'emZ'],   /* '한눈에'는 개요 탭으로 옮김(대표 261213 개요 결정) */ '성적': [['학교 시험', '학원 테스트'], 'emZ2'], '재무': [['청구', '결제 내역'], 'emZ3'] }[tab], Z = T[0], key = T[1], cur = this.stuZoneOf(key, Z), sum = cur === '한눈에' ? Z[1] : cur;
    const e = this.stuZoneEm(r, sum);
    return Object.assign({}, e, { menu: M[cur], zones: Z.map((z) => ({ t: z, on: z === cur, pgOnly: z === '한눈에', at: (M[z] || {}).at, pick: () => this.setState({ [key]: z, emDr: null }) })) });
  }
  // ── 학생 일정 합침(대표 261214 확정 · 보조창 일정 탭 원천, 2-3 em ['list','cal']이 읽음) ──
  //   꼴 = (학생 열쇠 = nid 또는 rowKey, 주 시작 'YYYY-MM-DD' · 'YYYY.MM.DD') → [{ date 'YYYY-MM-DD', time 'HH:MM'(없으면 ''), kind '수업' | '상담' | '보강' | '시험', title, staff, state }] · 날짜 → 시간순
  //   state = 예외만(결석 · 보강 · 예정), 보통은 ''. 수업 없는 날은 목록에서 빠짐 · 원천이 없으면 그 종류만 빠지고 전부 없으면 [] · 학생이 없어도 []
  //   원천 = 각 메뉴의 공용 읽기 길로만(수업 lsRows ← calSrc_수업 · 출결 stuAttOf · 상담 recL · 보강 저장 hada-v3-screen-att · 학사일정 slL) — 서버 모드는 그 길이 서버 줄로 바뀌어 그대로 따라감
  // ── 개별 페이지(대표 261211 학생 개별 페이지 · 틀 = 기본틀 aside.page): 보조창 요약 ↔ 페이지 전체. 탭 9 = 기본 정보 · 수강 · 출결 · 과제·테스트 · 성적 · 상담 · 청구·납부 · 보고·발송 · 메모 ──
  // 개별 페이지 정보 탭 저장 = 보조창 edCommit과 같은 저장(되돌리기 알림) — 줄 그림은 stuInfo(정보 줄 부품). 형제/자매 · 기타 보호자 · 우선 연락 · 보류는 보조창 정보 탭에서
  stuSaveField(r, patch, label, quiet) {
    const e = Object.assign({}, this.edBuild(r), patch), S = this.state; if (patch.gs || 'gsP' in patch) { const D = this.gsToGp(e.gs, e.gsP); Object.assign(e, { gp: D.gp, gpo: D.gpo, rel: D.rel, pr: D.prK, gsP: D.p }); }
    if (patch.sch) { const c = e.sch[this.stuSchCur(e.sch)]; e.school = c ? c.school : ''; }   /* 학교급이 바뀌어도 학년은 비우지 않음 — 어긋나면 학년 줄 아래에서 물음(대표 261220) */   /* 묶음 → 표 · 목록이 읽는 한 값(지금 학교 · 우선 연락)으로 */
    const LX = JSON.parse(JSON.stringify(S.lx || {})), before = JSON.parse(JSON.stringify(S.lx || {})), pr = this.nwPr(e), o9 = JSON.parse(e.orig || '{}');
    if (JSON.stringify(Object.assign({}, e, { orig: '' })) === JSON.stringify(Object.assign({}, o9, { orig: '' }))) return;
    const o = { name: String(e.name).trim(), school: e.school, grade: e.grade, gender: e.gender, bd: e.bd, sp: e.sp, gp: e.gp, gpo: e.gpo, rel: e.rel, prK: pr, pr: pr === '기타' ? (e.rel || '기타') : pr, pp: pr ? e.gp[pr] : '', iq: e.iq, src: e.src || '', want: e.want || '', addr: String(e.addr || '').trim(), inqx: e.inqx || '', hw: String(e.hw || '').trim(), memo: String(e.memo || '').trim(), remarks: String(e.remarks || '').trim(), no: String(e.no || '').trim(), gk: !!e.gk, sch: e.sch, gs: e.gs, gsP: e.gsP };
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: o }); LX.sibP = this.relApply(LX, 'sibP', e.key, e.sib).sibP;
    if (e.school &&!this.SCH0.concat(LX.sch || []).includes(e.school)) LX.sch = (LX.sch || []).concat([e.school]);
    if (this.state.infMode || quiet) { this.setState({ lx: LX }); return; }   /* 편집 모드(대표 261219): 칸마다 알리지 않고 화면 자료에만 얹음 — 알림 · 되돌리기는 [저장]에서 한 번(stuInfo mode.done) */
    this.setState({ lx: LX }); this.notice(o.name + ' ' + (label || '정보') + this.josa(label || '정보', '을', '를') + ' 저장했습니다', before);
  }
  /* 정보 탭 1단계(대표 261219): 공용 정보 줄(info-lib P51) + 값 모양(P43) + 제자리 편집(P44, 1-2판). 순서 문서 §3 ③ 생년 '2012(추정)' · ④ 학생 번호 기본 구역 맨 위(자동이되 고칠 수 있음 · 대표 261219 뒤 '처음으로') · 특이사항 기본 구역 맨 아래 · ⑥ 특이사항 · ⑦ 학생 꼬리 · 날짜 한 꼴.
     kind = 고른 줄 링 색(입력 파랑 · 자동 주황 · 연결/고정 회색). edit 없는 줄(형제/자매 · 우선 연락 · 문의 일시)은 고르기만 — 이유 한 줄 · 가기는 1-4판(P49 · P47) */
  /* ── 1-6판 묶음 자료(대표 261220 · 순서 문서 ⑤ ⑧) ──
     학교 줄 sch = [{ school, from 'YYYY.MM', to 'YYYY.MM' | '' }] — 서버 student_schools(starts_on · ends_on · school_id)와 같은 뜻. 지금 학교 = 끝 달이 빈 첫 줄, 자동 추정 줄 없음.
       처음(학교 · 학년만 있는 학생)은 지금 줄 하나 = 그 학교급 1학년이 된 해 3월부터.
     보호자 줄 gs = [{ rel 관계, ph 번호 }] · gsP = 우선 연락 줄 번호(한 명) — 서버 guardian_contacts(relation · phone · is_primary)와 같은 뜻.
       표 · 목록 · 발송이 읽는 값(gp · pr · rel)은 여기서 뽑아 같이 저장(gsToGp) */
  stuSchCur(L) { return (L || []).findIndex((x) => x.school && !x.to); }
  stuSchOf(r) { const A = Array.isArray(r.sch), L = (A ? r.sch : []).map((x) => ({ school: x.school || '', from: x.from || '', to: x.to || '', lv: x.school ? '' : x.lv || '' })), ci = this.stuSchCur(L);
    if (!A && r.school) { const m = String(r.grade || '').match(/(\d)/); return [{ school: r.school, from: m ? (this.ivSchYear() - (+m[1] - 1)) + '.03' : '', to: '', lv: '' }]; }
    if (A && ci < 0 && r.school && !L.some((x) => !x.school)) L.unshift({ school: r.school, from: '', to: '', lv: '' }); else if (ci >= 0 && r.school && L[ci].school !== r.school) L[ci].school = r.school; return L; }
  schLvName(sc) { const s = String(sc || '').trim(), M = this.schMenu().find((x) => x.name === s); return (M && M.level) || (/초등학교$/.test(s) ? '초등학교' : /중학교$/.test(s) ? '중학교' : /고등학교$/.test(s) ? '고등학교' : /유치원|어린이집/.test(s) ? '유치원/어린이집' : ''); }
  schLvList() { const L = this.optNames('학교 구분'); return L && L.length ? L : ['유치원/어린이집', '초등학교', '중학교', '고등학교']; }
  gsToGp(gs, p0) { const L = gs || [], gp = {}, gpo = []; let rel = '', prK = '', p = L[p0] && L[p0].ph ? p0 : L.findIndex((g) => g.ph);
    (p >= 0 ? [p] : []).concat(L.map((g, i) => i).filter((i) => i !== p)).forEach((i) => { const g = L[i]; if (!g || !g.ph) return; const k = (g.rel === '어머니' || g.rel === '아버지') && !gp[g.rel] ? g.rel : gp['기타'] ? '' : '기타'; if (!k) return; gp[k] = g.ph; gpo.push(k); if (k === '기타') rel = g.rel && g.rel !== '기타' ? g.rel : ''; if (i === p) prK = k; });
    return { gp, gpo, rel, prK, p }; }
  stuGsOf(r, gp, rel, pk) { const GK = this.GK(), now = this.nwPr({ gp, pr: pk, gpo: r.gpo || Object.keys(gp) }), D = Array.isArray(r.gs) ? this.gsToGp(r.gs, r.gsP) : null;
    if (D && GK.every((g) => (D.gp[g] || '') === (gp[g] || '')) && (D.prK || '') === (now || '')) return { gs: r.gs.map((g) => ({ rel: g.rel || '', ph: g.ph || '', memo: g.memo || '' })), gsP: D.p };
    const gs = (now ? [now] : []).concat(GK.filter((g) => g !== now)).filter((g) => gp[g]).map((g) => ({ rel: g === '기타' ? rel || '기타' : g, ph: gp[g], memo: '' })); return { gs, gsP: gs.length ? 0 : -1 }; }   /* 저장 뒤 꼴과 같게(memo 빈 값 포함) — 고치지 않은 묶음이 '고친 칸'으로 세이지 않게 */
  stuBundleClean(r0) { const k = this.rowKey(r0), r = (this.stuData() || []).find((q) => this.rowKey(q) === k); if (!r) return; const e = this.edBuild(r), sch = e.sch.filter((x) => x.school), I = e.gs.map((g, i) => (g.ph ? i : -1)).filter((i) => i >= 0);
    if (sch.length !== e.sch.length || I.length !== e.gs.length) this.stuSaveField(r, { sch, gs: I.map((i) => e.gs[i]), gsP: I.indexOf(e.gsP) }, '정보', true); }   /* [저장] 때: 학교를 고르지 않은 줄 · 번호가 빈 보호자 줄은 빠짐 */
  schKeyOf(name) { if (!name) return ''; try { const S = typeof this.srvSchools === 'function' ? (this.srvSchools() || []) : [], L = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-schools')) || '[]'), x = S.concat(Array.isArray(L) ? L : []).find((w) => w && w.name === name); return x ? String(x.nid || x.id || '') : ''; } catch (e) { return ''; } }   /* 학교 이름 → 학교 메뉴 줄 열쇠(보기 모드에서 학교 값을 누르면 그 학교 페이지로) — 못 찾으면 안 눌림 */
  stuInfo(r, nar) {
    const e = this.edBuild(r), me = this, C = (col, v) => me.ivChip(v, (col === '학년' && v ? me.markClr('학년', v) : me.optColOf(col, v)) || null), gp = e.gp || {}, sv = (key, label) => (v) => { me.stuSaveField(r, { [key]: v }, label); return ''; };
    const PHX = '번호 꼴이 맞지 않아요. 010-0000-0000 꼴로 적어 주세요.';   /* 숫자가 하나도 없는 글(예 abc)은 공용 판정이 빈 값으로 봐서 통과 — 여기서 막음 */
    const T = (key, label, kind, ph) => ({ type: 'text', value: e[key] || '', ph: ph || '', fmt: kind === 'ph' ? (x) => me.fmtPh(x) : null, save: (v) => { const m = kind === 'ph' && v && !/\d/.test(v) ? PHX : kind ? me.errOf(kind, v) : ''; if (m) return m; return sv(key, label)(v); } });
    const SEL = (key, label, options) => ({ type: 'sel', value: e[key] || '', options, chip: (o) => (key === 'grade' ? me.markClr('학년', o) : me.optColOf(label, o)), save: (v) => { me.stuSaveField(r, Object.assign({ [key]: v }, key === 'school' && e.grade && me.gradesOf(v).indexOf(e.grade) < 0 ? { grade: '' } : {}), label); return ''; } });
    const bdG = !e.bd && me.ivBirthGuess(e.grade), bd = e.bd ? me.ivText(me.ivDay(e.bd)) : (bdG ? me.ivDim(bdG + '(추정)') : me.ivEmpty());
    /* 학년 ↔ 생년(③): 생년월일로 계산한 학년과 고른 학년이 다르면 줄 아래에서 물음 — '학년 유지'(보정 gk) / '생년월일대로'. 생년월일을 고치면 보정은 풀림 */
    const by = +((String(e.bd || '').match(/^(\d{4})/) || [])[1] || 0), gN = by ? me.ivSchYear() - by - 6 : 0, gCalc = gN >= 1 && gN <= 12 ? (gN <= 6 ? '초' + gN : gN <= 9 ? '중' + (gN - 6) : '고' + (gN - 9)) : '', gMis = !!(gCalc && me.ivGradeN(e.grade) && me.ivGradeN(e.grade) !== gN);
    const schools = me.schList().map((x) => (typeof x === 'string' ? x : x.x || x.name || String(x)));
    /* 1-6판 묶음 셋(대표 261220, 시안 ⑪): 학교 = 기간 줄 · 보호자 = 관계 + 번호 + 우선 연락 하나 · 형제/자매 = 학생 줄. 보기 모드 줄(view)과 편집 모드 줄(lines)을 따로 줌 */
    const SCH = e.sch, ci = me.stuSchCur(SCH), ym = me.today().slice(0, 7).replace('-', '.'), MX = '달 꼴이 맞지 않아요. 2025.03 꼴로 적어 주세요.', mFmt = (x) => { const d = String(x || '').replace(/\D/g, '').slice(0, 6); return d.length > 4 ? d.slice(0, 4) + '.' + d.slice(4) : d; };
    const schPut = (L, label) => me.stuSaveField(r, { sch: L }, label || '학교'), schCopy = () => SCH.map((x) => Object.assign({}, x)), LVS = me.schLvList(), lvOf = (x) => (x.school ? me.schLvName(x.school) : x.lv || ''), rk = (x) => LVS.indexOf(lvOf(x));
    const mCell = (i, key, label, ph) => ({ id: 'sch:' + i + ':' + key, label, w: 100, sep: key === 'to', v: SCH[i][key] ? me.ivText(SCH[i][key]) : me.ivDim(ph), edit: { type: 'text', value: SCH[i][key] || '', ph: '2025.03', fmt: mFmt, save: (v) => { if (v && !/^\d{4}\.(0[1-9]|1[0-2])$/.test(v)) return MX; const L = schCopy(); L[i][key] = v; if (key === 'to' && v && i > 0 && L[i - 1].school) L[i - 1].from = v; schPut(L, label); return ''; } } });   /* 지난 줄의 끝 달을 고치면 다음(위) 줄의 시작 달이 같은 달로 따라옴(⑤) */
    const schLines = SCH.map((x, i) => ({ id: 'sch:' + i, del: () => { const L = schCopy(); L.splice(i, 1); schPut(L); }, cells: [
      { id: 'sch:' + i + ':school', label: '학교', w: 292, ic: '학교', v: x.school ? me.ivLink(x.school, '학교') : me.ivDim(x.lv ? x.lv + ' 고르기' : '학교 고르기'), edit: { type: 'sel', value: x.school || '', options: ((o) => (o.length ? o : schools))(schools.filter((n) => !x.lv || me.schLvName(n) === x.lv)), save: (v) => { const L = schCopy(); L[i].school = v; L[i].lv = ''; schPut(L); return ''; } } },
      mCell(i, 'from', '시작 달', '시작 달'), mCell(i, 'to', '끝 달', i === ci || (ci < 0 && i === 0) ? '재학 중' : '끝 달')] }));
    const schView = SCH.map((x, i) => ({ x, i })).filter((o) => o.x.school).sort((a, b) => (b.i === ci) - (a.i === ci) || String(b.x.from).localeCompare(String(a.x.from))).map((o) => ({ id: 'schv:' + o.i, tag: o.i === ci ? { t: '지금', bg: '⟦값:초록-2⟧', ink: '⟦값:초록-6⟧' } : null, cells: [{ id: 'schv:' + o.i, label: '학교', w: o.i === ci ? 248 : 292, ic: '학교', go: { menu: ['학교', '학교'], row: me.schKeyOf(o.x.school) },
      v: Object.assign({}, me.ivLink(o.x.school, '학교'), o.i === ci ? {} : { mink: '⟦값:회색-5⟧' }), hint: [o.x.from, o.i === ci ? '재학 중' : o.x.to].filter(Boolean).join(' – ') }] }));
    const lvMis = !!e.school && !!e.grade && !!me.schLv(e.school) && '초중고'.indexOf(e.grade.slice(0, 1)) >= 0 && me.schLv(e.school) !== e.grade.slice(0, 1);   /* 학교급 ↔ 학년 어긋남 */
    const gN0 = me.ivGradeN(e.grade) || (by ? me.ivSchYear() - by - 6 : 0), Y1 = gN0 >= 1 && gN0 <= 12 ? me.ivSchYear() - (gN0 - 1) : 0, SPAN = Y1 ? { '유치원/어린이집': ['', Y1 + '.02'], '초등학교': [Y1 + '.03', (Y1 + 6) + '.02'], '중학교': [(Y1 + 6) + '.03', (Y1 + 9) + '.02'], '고등학교': [(Y1 + 9) + '.03', (Y1 + 12) + '.02'] } : {};   /* 학년(없으면 생년)으로 본 학교급별 다닌 달 — 사람이 더한 지난 학교 줄의 달만 채움(줄을 자동으로 만들지는 않음 ⑧) */
    const curRk = SCH.some((x) => x.school) ? Math.max.apply(null, SCH.map(rk)) : LVS.length;   /* 등록된 학교 중 가장 위 학교급 */
    const schChips = LVS.filter((lv, n) => n < curRk && !/유치원|어린이집/.test(lv) && !SCH.some((x) => lvOf(x) === lv)).reverse().map((lv) => ({ t: lv, act: () => { const L = schCopy(), n = LVS.indexOf(lv); let at = L.findIndex((x, j) => j !== ci && rk(x) >= 0 && rk(x) < n); if (at < 0) at = L.length; if (ci >= 0 && at <= ci) at = ci + 1; L.splice(at, 0, { school: '', from: (SPAN[lv] || [])[0] || '', to: (SPAN[lv] || [])[1] || '', lv }); schPut(L); return { id: 'sch:' + at + ':school', open: true }; } }));   /* 빠른 더하기 칩('나' 안): 지금 학교보다 아래 학교급 중 아직 없는 것만 — 지난 학교 자리. 위 학교급 · 전학은 [학교 더하기]. 유치원/어린이집은 칩에서 뺌(대표 261220 '자주 쓰지 않음') */
    const schB = { id: 'school', label: '학교', bundle: { value: JSON.stringify(SCH), view: schView.length ? schView : [{ id: 'schv', cells: [{ id: 'schv', label: '학교', w: 292, v: me.ivEmpty() }] }], lines: schLines, chips: schChips, note: SCH.some((x) => x.school) && ci < 0 && !SCH.some((x) => !x.school) ? '지금 다니는 학교가 없어요' : '',
      add: { t: '학교 더하기', act: () => { const L = schCopy(); if (ci >= 0) L[ci].to = ym; L.unshift({ school: '', from: ci >= 0 ? ym : '', to: '', lv: '' }); schPut(L); return { id: 'sch:0:school', open: true }; } } } };   /* 전학 · 진학: 지금 줄은 이번 달로 닫히고 새 줄이 이번 달부터 */
    const GS = e.gs, gsP = e.gsP, gsCopy = () => GS.map((x) => Object.assign({}, x)), gsPut = (L, p, label) => me.stuSaveField(r, { gs: L, gsP: p }, label || '보호자'), RL = ['어머니', '아버지'].concat(me.relList()).filter((x, i, a) => a.indexOf(x) === i);
    const gsLines = GS.map((g, i) => ({ id: 'gs:' + i, del: () => { const L = gsCopy(); L.splice(i, 1); gsPut(L, i === gsP ? -1 : gsP > i ? gsP - 1 : gsP); }, cells: [
      { id: 'gs:' + i + ':rel', label: '관계', w: 120, wN: 104, ord: 1, v: g.rel ? me.ivText(g.rel) : me.ivDim('관계'), edit: { type: 'sel', value: g.rel || '', options: RL, save: (v) => { const L = gsCopy(); L[i].rel = v; gsPut(L, gsP, '보호자 관계'); return ''; } } },
      { id: 'gs:' + i + ':ph', label: (g.rel || '보호자') + ' 연락처', w: 292, wN: 196, ord: 1, telIc: true, v: g.ph ? me.ivText(g.ph) : me.ivDim('010-0000-0000'), edit: { type: 'text', value: g.ph || '', ph: '010-0000-0000', fmt: (x) => me.fmtPh(x), save: (v) => { const m = v && !/\d/.test(v) ? PHX : me.errOf('ph', v); if (m) return m; const L = gsCopy(); L[i].ph = v; gsPut(L, gsP, (g.rel || '보호자') + ' 연락처'); return ''; } } },
      { id: 'gs:' + i + ':memo', label: (g.rel || '보호자') + ' 메모', w: 292, wN: 196, indent: 124, indentN: 108, ord: 3, hideEmpty: true, v: g.memo ? me.ivText(g.memo) : me.ivDim('메모'), edit: { type: 'text', value: g.memo || '', ph: '예: 하원 때 연락', max: 500, save: (v) => { if (String(v).length > 500) return '보호자 메모는 500자까지'; const L = gsCopy(); L[i].memo = v; gsPut(L, gsP, (g.rel || '보호자') + ' 메모'); return ''; } } }] }));   /* 메모 = 서버 판 115 guardian_contacts.memo(500자까지) */
    const gsView = GS.map((g, i) => ({ g, i })).filter((o) => o.g.ph).map((o) => ({ id: 'gsv:' + o.i, pre: o.g.rel || '보호자', cells: [{ id: 'gsv:' + o.i, label: (o.g.rel || '보호자') + ' 연락처', w: 292, tel: true, telV: o.g.ph, v: me.ivText(o.g.ph), note: o.g.memo || '' }] }));
    const gsB = { id: 'gs', label: '보호자', bundle: { value: JSON.stringify(GS), view: gsView.length ? gsView : [{ id: 'gsv', cells: [{ id: 'gsv', label: '보호자', w: 292, v: me.ivEmpty() }] }], lines: gsLines, labelCol: true,
      add: { t: '보호자 더하기', act: () => { const L = gsCopy(); L.push({ rel: '', ph: '' }); gsPut(L, gsP); return { id: 'gs:' + (L.length - 1) + ':rel', open: true }; } } } };
    const SB = (e.sib || []).map((k) => ({ k, x: (me.stuData() || []).find((q) => me.rowKey(q) === k) })).filter((o) => o.x), sbTail = (x) => String(x.school || '').replace(/학교$/, '') + ((String(x.grade || '').match(/(\d)/) || [])[1] || ''), sbPut = (L) => me.stuSaveField(r, { sib: L }, '형제/자매');
    const sbCell = (o, i, w) => ({ id: 'sib:' + i, label: '형제/자매', w, ic: '학생', go: { row: o.k }, why: { k: 'link', go: { row: o.k } }, v: me.ivPer(o.x.name), hint: sbTail(o.x) });
    const sibB = { id: 'sibs', label: '형제/자매', bundle: { value: (e.sib || []).join(','),
      view: SB.length ? SB.map((o, i) => { const c = me.optColOf('상태', o.x.status) || null; return { id: 'sibv:' + i, tag: o.x.status ? { t: o.x.status, dot: (c && c[1]) || '⟦값:회색-5⟧', ink: '⟦값:회색-8⟧' } : null, cells: [sbCell(o, i, 220)] }; }) : [{ id: 'sibv', cells: [{ id: 'sibv', label: '형제/자매', w: 292, v: me.ivDim('없음') }] }],
      lines: SB.map((o, i) => ({ id: 'sib:' + i, del: () => sbPut((e.sib || []).filter((k) => k !== o.k)), cells: [sbCell(o, i, 292)] })).concat([{ id: 'sib', hide: true, cells: [{ id: 'sib', label: '형제/자매', w: 292, ic: '학생', v: me.ivDim('이름으로 찾기'), edit: { type: 'pick', value: (e.sib || []).join(','), on: (e.sib || []).slice(), cands: (me.stuData() || []).filter((q) => !q.draft && me.rowKey(q) !== e.key).map((q) => ({ k: me.rowKey(q), t: me.ivStuTail(q.name, q.school, q.grade) })), save: (v) => { sbPut(String(v || '').split(',').filter(Boolean)); return ''; } } }] }]),
      add: { t: '형제/자매 더하기', after: { id: 'sib', open: true } } } };
    /* 우선 연락 = 고르기 한 줄(대표 261220 — 줄마다 ○ 대신): 번호가 있는 보호자 가운데 한 명. 보기 모드도 같은 한 줄 */
    const gsOpt = GS.map((g, i) => ({ g, i })).filter((o) => o.g.ph), gsNm = (o) => { const n = o.g.rel || '보호자'; return gsOpt.filter((x) => (x.g.rel || '보호자') === n).length > 1 ? n + ' ' + String(o.g.ph).slice(-4) : n; }, gsCur = gsOpt.find((o) => o.i === gsP);
    const gsPRow = { id: 'gsP', label: '우선 연락', noX: true, v: gsCur ? me.ivText(gsNm(gsCur)) : me.ivDim('보호자 고르기'), edit: { type: 'sel', value: gsCur ? gsNm(gsCur) : '', options: gsOpt.map(gsNm), save: (v) => { const o = gsOpt.find((x) => gsNm(x) === v); if (o) gsPut(gsCopy(), o.i, '우선 연락'); return ''; } } };
    /* 보조창(nar)의 학교 = 다른 줄과 같은 자리에 지금 학교 하나만(대표 261220 '줄바꿈 없이 · 지금 표시 없이 · 다른 학교는 여기서 노출하지 않음') — 지난 학교 · 기간은 개별 페이지 묶음에서 */
    const schR = nar && ci >= 0 ? Object.assign({}, schLines[ci].cells[0], { id: 'school', label: '학교', go: { menu: ['학교', '학교'], row: me.schKeyOf(SCH[ci].school) } }) : nar && !SCH.length ? { id: 'school', label: '학교', v: me.ivEmpty() } : schB;
    return { title: '학생 정보', row: me.rowKey(r), menu: ['학생', '학생 목록'], mode: { label: e.name + ' 정보', snap: () => JSON.parse(JSON.stringify(me.state.lx || {})), restore: (x) => { if (x) me.setState({ lx: x }); }, done: (x) => { me.stuBundleClean(r); me.notice(e.name + ' 정보를 저장했습니다', x); } }, secs: [
      { t: '기본', rows: [{ id: 'no', label: '학생 번호', kind: '자동', v: e.no ? me.ivText(e.no) : me.ivDim('첫 등원 때 자동'), edit: T('no', '학생 번호', null, '첫 등원 때 자동') }, schR, { id: 'grade', label: '학년', kind: '자동', v: C('학년', e.grade), hint: gMis && e.gk ? '보정' : '', edit: SEL('grade', '학년', me.gradesOf('', e.grade)), lines: (gMis && !e.gk ? [{ tone: 'warn', t: '생년월일(' + by + ')로는 ' + gCalc + ('136'.indexOf(gCalc.slice(-1)) >= 0 ? '이에요' : '예요'), btns: [{ t: '학년 유지', act: () => me.stuSaveField(r, { gk: true }, '학년') }, { t: '생년월일대로', act: () => me.stuSaveField(r, { grade: gCalc, gk: false }, '학년') }] }] : []).concat(lvMis ? [{ tone: 'warn', t: '학교는 ' + me.schLvName(e.school) + ', 학년은 ' + e.grade + ('136'.indexOf(e.grade.slice(-1)) >= 0 ? '이에요' : '예요'), btns: [{ t: '학년 고르기', ed: true }, { t: '학교 더하기', act: () => { me._infAfter = schB.bundle.add.act(); } }] }] : []) }, { id: 'gender', label: '성별', v: C('성별', e.gender), edit: SEL('gender', '성별', ['여학생', '남학생']) },
        { id: 'bd', label: '생년월일', v: bd, est: !!bdG, hint: e.bd ? me.ivAge(e.bd) : '', lines: bdG ? [{ when: 'sel', t: '학년(' + e.grade + ')에서 채운 연도예요', btns: [{ t: '생년월일 넣기', ed: true }] }] : [], edit: Object.assign(T('bd', '생년월일', 'bd', '2012.03.14'), { type: 'date', save: (v) => { const m = me.errOf('bd', v); if (m) return m; const y = +((String(v || '').match(/^(\d{4})/) || [])[1] || 0), n = y ? me.ivSchYear() - y - 6 : 0, g = n >= 1 && n <= 12 ? (n <= 6 ? '초' + n : n <= 9 ? '중' + (n - 6) : '고' + (n - 9)) : ''; me.stuSaveField(r, Object.assign({ bd: v, gk: false }, !e.grade && g ? { grade: g } : {}), '생년월일'); return ''; } }) }, { id: 'addr', label: '주소', w: 'L', v: me.ivText(e.addr), edit: T('addr', '주소', null, '동·호수까지 적지 않아도 됩니다') },
        { id: 'remarks', label: '특이사항', v: me.ivLong(e.remarks), edit: { type: 'long', value: e.remarks || '', ph: '강사도 보는 특이사항(2000자까지)', max: 2000, save: (v) => (String(v).length > 2000 ? '특이사항은 2000자까지' : sv('remarks', '특이사항')(v)) } }] },
      { t: '연락처', rows: [{ id: 'sp', label: '학생', tel: true, v: me.ivText(e.sp), edit: T('sp', '학생 연락처', 'ph', '010-0000-0000') }].concat(gsOpt.length ? [gsPRow] : []   /* 보기 모드도 편집 모드와 같은 놓임(대표 261220 — [우선 연락] 표시 때문에 메모 아이콘이 줄바꿈되던 것) */, [gsB]) },
      { t: '형제/자매', rows: [sibB] },
      { t: '문의', rows: [{ id: 'iq', label: '문의 일시', v: me.ivText(me.ivDay(e.iq)), edit: Object.assign(T('iq', '문의 일시', 'dt', '2026.12.08 14:30'), { type: 'date', time: true }) }, { id: 'src', label: '문의 경로', v: C('문의 경로', e.src), edit: SEL('src', '문의 경로', me.srcList()) }, { id: 'want', label: '희망 시작일', v: me.ivText(me.ivDay(e.want)), edit: Object.assign(T('want', '희망 시작일', 'day', '2026.12.20'), { type: 'date' }) }] }] };
  }
  stuPageTabs(s) { const k = s && this.stuStKind(s.status), q = this.attrText(s, '문의일'); return this.stuTabs(s).concat(k !== '신규문의' && k !== '등록 보류' && q && q !== '—' ? ['문의'] : []); }   /* ⤢ 개별 페이지 탭(대표 261214 판 3): 기록 있는 탭 전부 = 보조창 탭 + 맨 뒤 문의(등록 뒤 · 문의일이 있으면) */
  stuPageEm(r, tab) {
    if (!r || !r.name) return null; const Z = (key, L, f) => { const cur = this.stuZoneOf(key, L), e = f(cur); return Object.assign({}, e, { zones: L.map((z) => ({ t: z, on: z === cur, pick: () => this.setState({ [key]: z, emDr: null }) })) }); };
    if (tab === '수강학생') return Z('emZ4', ['현재 수강', '이력 타임라인'], (z) => (z === '현재 수강' ? this.stuEm0(r, '수강학생') : this.stuTimelineEm(r)));
    if (tab === '기록') return Z('emZ7', ['메모', '보고·발송'], (z) => (z === '메모' ? this.stuMemoEm(r) : this.stuSendEm(r)));
    return this.stuEm(r, tab);   /* 수업 · 성적 · 상담 · 재무 = 보조창과 같은 구역 · 정보 = blocks */
  }
  stuMemoEm(r) {
    const nm = this.stuN(r.name), n = (v) => String(v || '').split('\u2063')[0].trim(), dts = (x) => String(x.at || '').slice(0, 16).replace('T', ' ').replace(/-/g, '.'), P = this.recPal('파랑');
    const L = this.recL().filter((x) => !this.recIsC(x) && x.st !== '취소' && n((x.stu || [])[0]) === nm).sort((a, b) => String(b.at).localeCompare(String(a.at)));
    return this.stuZ(r, 'z-mm', '메모', L, { none: '메모가 없습니다', note: '메모의 원본은 학생 › 기록입니다(보조창 기록 탭에서 작성).', line: (x) => ({ t: String(x.md || x.sub || '메모').trim().slice(0, 40), s: dts(x) + (x.by ? ' · ' + x.by : ''), b: '메모', bBg: P[0], bInk: P[1], dot: P[2] || P[1] }), detail: (x) => [['일시', dts(x)], ['작성자', x.by || '—'], ['내용', String(x.md || '').trim() || '—']],
      rec: { rows: () => L.map((x) => ({ id: x.id, who: x.by || '', at: x.at, kind: '메모', txt: this.recPlain(x.md) || String(x.sub || '메모') })), opt: { t: '메모', dateFmt: 'Y.M.D', note: '메모의 원본은 학생 › 기록입니다(보조창 기록 탭에서 작성).', kindBadge: '파랑', none: '메모가 없습니다', addT: '기록 남기기', add: () => this.recFlash('메모는 학생 보조창의 기록 탭에서 남깁니다') } } });   /* 기록 탭 메모 구역 = 공용 기록 부품(rec-list, 대표 261213) — 줄 원천(recL · 같은 거름)은 그대로 */
  }
  // 수강 이력 타임라인 = hada-v3-enr(수강 시작일·수강 종료일 + 휴원 기간 lx.pause) 줄에서 계산: 반 이동 = 한 반 종료 ↔ 다른 반 등록이 3일 이내. 수강 줄 보류는 없음(서버에 없음 — 261213 클래스 bdb1aa65b에서 걷음)
  stuTimeline(r) {
    const nm = this.stuN(r.name), T = this.today(), d = (x) => String(x || '').replace(/[-\/]/g, '.'), CN = this.stuLS('hada-v3-cls', {}), LX0 = this.stuLS('hada-v3-enr', {}).lx || {}, PZ = LX0.pause || {}, R = (LX0.bx || []).filter((b) => b && b.f && this.stuN(b.f['학생']) === nm).map((b) => { const f = b.f, s0 = d(f['수강 시작일']), e0 = d(f['퇴원일']); return { who: nm, cls: CN[f['클래스']] || f['클래스'] || '', s: s0, e: e0, wait: !s0, pz: Array.isArray(PZ[b.name]) ? PZ[b.name] : [] }; }), E = [], used = {}, gap = (a, b) => Math.abs((new Date(d(a).replace(/\./g, '-')) - new Date(d(b).replace(/\./g, '-'))) / 864e5);
    R.forEach((a, i) => { if (!a.e || a.wait) return; R.forEach((b, j) => { if (i !== j && b.s && !b.wait && b.cls !== a.cls && !used['e' + i] && !used['s' + j] && gap(a.e, b.s) <= 3) { used['e' + i] = 1; used['s' + j] = 1; E.push({ k: 'mv' + i + '-' + j, at: d(b.s), kind: '반 이동', t: a.cls + ' → ' + b.cls, s: '' }); } }); });
    R.forEach((a, i) => { if (a.wait) E.push({ k: 'w' + i, at: '', kind: '예정', t: a.cls, s: '수강 예정' }); else { if (a.s && !used['s' + i]) E.push({ k: 's' + i, at: d(a.s), kind: '수강', t: a.cls, s: '' }); if (a.e && !used['e' + i]) E.push({ k: 'e' + i, at: d(a.e), kind: this.ENR().end, t: a.cls, s: '' }); }
      a.pz.forEach((p, j) => { if (p.from) E.push({ k: 'ps' + i + '-' + j, at: d(p.from), kind: '휴원', t: a.cls, s: p.to ? '' : '복귀 미정' }); if (p.to) E.push({ k: 'pr' + i + '-' + j, at: d(p.to), kind: '복귀 예정', t: a.cls, s: '이날까지 휴원' }); }); });
    return E.sort((x, y) => (y.at || '9999').localeCompare(x.at || '9999'));
  }
  stuTimelineEm(r) {
    const P = (c) => this.recPal(c) || ['⟦값:회색-2⟧', '⟦값:회색-7⟧', '⟦값:회색-4⟧'], C = { '수강': P('초록'), [this.ENR().end]: P('회색'), '반 이동': P('파랑'), '휴원': P('보라') || P('주황'), '복귀 예정': P('초록'), '예정': P('노랑') };
    return this.stuZ(r, 'z-tl', '수강 이력', this.stuTimeline(r), { none: '수강 이력이 없습니다', note: '이력의 원본은 클래스 › 수강학생입니다(등록·' + this.ENR().end + '·보류 시작·재개 날짜).', line: (x) => { const q = C[x.kind] || P('회색'); return { t: x.t, s: [x.at, x.s].filter(Boolean).join(' · ') || '날짜 미정', b: x.kind, bBg: q[0], bInk: q[1], dot: q[2] || q[1] }; }, detail: (x) => [['사건', x.kind], ['내용', x.t], ['날짜', x.at || '—'], ['메모', x.s || '—']] });
  }
  // 보고·발송 = 발송기록(hada-v3-sent의 stu[] + 발송 확인 단추가 남긴 hada-v3-sendlog의 '<학생> 학부모')
  stuSendEm(r) {
    const nm = this.stuN(r.name), P = (c) => this.recPal(c) || ['⟦값:회색-2⟧', '⟦값:회색-7⟧', '⟦값:회색-4⟧'], A = this.stuLS('hada-v3-sent', []).filter((x) => (x.stu || []).some((y) => this.stuN(y) === nm)).map((x) => ({ k: x.id, at: String(x.at || '').replace('T', ' ').replace(/-/g, '.').slice(0, 16), kind: x.kind || '', to: x.to || '', ok: x.ok !== false, body: x.body || '' })),
      B = this.stuLS('hada-v3-sendlog', []).filter((x) => this.stuN(String(x.to || '').replace(/ 학부모$/, '')) === nm).map((x, i) => ({ k: 'sl' + i, at: String(x.at || '').replace(/-/g, '.').slice(0, 16), kind: x.kind || '', to: x.to || '', ok: x.state !== '실패', body: (x.test ? '(시험 모드) ' : '') + (x.kind || '') })), L = A.concat(B).sort((a, b) => b.at.localeCompare(a.at));
    return this.stuZ(r, 'z-sn', '보고·발송', L, { none: '보낸 기록이 없습니다', note: '발송의 원본은 보고안내 › 발송기록입니다.', line: (x) => Object.assign({ t: x.kind || '발송', s: x.at + (x.to ? ' · ' + x.to : '') }, x.ok ? { b: '발송 완료', bBg: P('초록')[0], bInk: P('초록')[1], dot: P('초록')[2] || P('초록')[1] } : { b: '실패', bBg: (P('빨강') || P('주황'))[0], bInk: (P('빨강') || P('주황'))[1], dot: '⟦값:빨강-6⟧' }), detail: (x) => [['종류', x.kind || '—'], ['일시', x.at], ['받는 사람', x.to || '—'], ['결과', x.ok ? '발송 완료' : '실패'], ['내용', x.body || '—']] });
  }
  stuEm0(r, tab) {
    if (!r || !r.name) return null;
    const nm = r.name, pk = this.rowKey(r) || nm, T = this.today(), dt = (x) => String(x || '').replace(/-/g, '.'), SK = { '수강 중': '⟦값:초록-6⟧', '예정': '⟦값:파랑-7.2⟧', '휴원': '⟦값:보라-7⟧', [this.ENR().end]: '⟦값:회색-6⟧' };   /* 수강 상태 색·이름 = 상태 배지 정리 수강 상태 이름 원본 = val-lib ENR(), 휴원 보라 */
    let CN = {}; try { CN = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-cls')) || '{}') || {}; } catch (x) { CN = {}; }
    const inP = (p) => p.from <= T && (!p.to || p.to >= T), YD = (() => { const d = new Date(T + 'T00:00:00'); d.setDate(d.getDate() - 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();   /* 휴원 기간(서버 enrollment_pauses): 시작 · 복귀 예정(비면 미정, 서버처럼 끝날 당일까지 휴원 — 오늘 복귀 = 어제로 닫음). 기간은 enrMix가 수강학생 휴원 + 이 화면 기억을 합쳐 e[5]에 */
    const EN = (r.enr || []).map((e) => { const nm0 = e[4] || (nm + ' · ' + e[0]), ps = e[5] || []; const bx = (((this.stuLS('hada-v3-enr', {}) || {}).lx || {}).bx || []).filter((q) => q && q.name === nm0)[0]; return { cls: CN[e[0]] || e[0], st: e[1] || '', en: e[2] || '', why: e[2] && bx && bx.f ? (bx.f['퇴원 사유'] || '') : '', ps, own: ((this.state.lx || {}).pause || {})[nm0] || [], state: this.stuEnrSt(e), nm: nm0 }; });
    const LX = this.state.lx || {}, put = (f, k, v) => { const X = JSON.parse(JSON.stringify(this.state.lx || {})); X[f] = Object.assign({}, X[f] || {}); X[f][k] = v; this.setState({ lx: X }); };
    if (tab === '수강학생') return { id: 'enr', pk, t: '수강학생', go: (x) => this.enrGo({ name: nm, cls: x.cls }), menu: { at: '#/클래스/수강학생', f: ['학생', '이다', nm] }, unit: '건', kinds: ['list', 'table'], rows: () => EN, key: (x) => x.nm, none: '수강이 없습니다',
      line: (x) => ({ t: x.cls, s: x.st ? dt(x.st) + ' ~ ' + (x.en ? dt(x.en) : '진행 중') : '시작일 미정', b: x.state, bBg: SK[x.state] + '1F', bInk: SK[x.state], dot: SK[x.state] }),
      cols: [{ h: '클래스', v: (x) => x.cls }, { h: '상태', v: (x) => x.state, w: '64px' }, { h: '수강 시작', v: (x) => dt(x.st), w: '88px', hide: 1 }, { h: '수강 종료일', v: (x) => dt(x.en), w: '88px', hide: 2 }],
      detail: (x) => [['학생', nm], ['클래스', x.cls], ['상태', x.state], ['수강 시작일', dt(x.st)], ['수강 종료일', x.en ? dt(x.en) : '진행 중']].concat(x.en && this.stuRole() !== '강사' && this.stuRole() !== '조교' ? [['수강 종료 사유', x.why || '—']] : []).concat(x.ps.map((p, i) => ['휴원 ' + (i + 1), dt(p.from) + ' ~ ' + (p.to ? dt(p.to) : '복귀 미정')])),
      acts: (x) => [{ t: '수강학생에서 열기', go: () => this.enrGo({ name: nm, cls: x.cls }) }].concat(
        x.state === '수강 중' ? [{ t: '오늘부터 휴원', go: () => put('pause', x.nm, x.own.concat([{ from: T, to: '' }])) }] : [],
        x.state === '휴원' && x.own.some(inP) ? [{ t: '오늘 복귀', go: () => put('pause', x.nm, x.own.map((p) => (inP(p) ? Object.assign({}, p, { to: YD }) : p))) }] : []), add: { t: '수강등록', go: () => this.stuEnrOpen(nm) }, perm: { add: true, edit: true },
      note: '새 수강 · 퇴원 · 반 이동은 수강학생에서 저장합니다(이 학생이 미리 채워짐). 휴원은 여기서 시작 · 복귀.' };
    return null;   /* 출결 · 진도 = stuZoneEm(출결 · 학습기록 메뉴 원천 — 해시로 만든 예시 emAtt · emProg는 지움, 261213 다른 눈 ①) */
  }
  // 학생 보조창 머리 · 바닥 = 공용 틀 값(stuAside가 만든 v에서)
  // 학생 머리 동작 단추 선언(개별페이지-틀2 §4 규약 모양, 대표 261212 안 3): 단추마다 { id, label, tier(primary·secondary·more·danger), when, who(역할), flow(confirm·mid·screen), at(page·both), kd, go }.
  // 주 단추 = 위에서부터 when이 맞는 첫 primary(primaryBy). who에 없는 역할은 숨김, when이 안 맞는 단추는 목록에 안 듦(회색+이유는 공용 머리가 생기면 why를 씀).
  // flow:'screen' = 지금은 상담 화면으로 넘어가 새 상담 줄을 엶 — 규약의 confirm/mid(일시 한 칸 창)가 공용 머리에 들어오면 그 창으로 바꿈(총괄 261212).
  stuActions(s) { const nm = (s && s.name) || '', st = (s && s.status) || '', n = (v) => String(v || '').split('\u2063')[0].trim(), so = (x) => (x.step === '수강 예정' ? '오리엔테이션' : x.step), SF = ['원장', '실장'];
    const L = this.recL().filter((x) => this.recIsC(x) && x.st !== '취소' && String((x.stu || [])[0] || '').trim() === nm.trim() && x.step).sort((a, b) => String(b.at).localeCompare(String(a.at))), last = L[0], cur = last ? so(last) : '';
    const hold = st === '등록 보류', inq = st === '신규문의' || st === '수강 예정' || hold, unwritten = !!last && !String(last.md || '').trim();
    const SL = this.stuStepNames(), si = SL.indexOf(cur), lab = (n) => (n === SL[SL.length - 1] ? n + ' 잡기' : n + ' 상담 잡기'), NX = si >= 0 && si < SL.length - 1 ? [SL[si + 1], lab(SL[si + 1])] : [SL[0], SL[0] + ' 상담 기록'];
    const toEnr = inq && (hold || (!unwritten && (cur === '오리엔테이션' || st === '수강 예정')));   /* 보류 학생은 단계 단추 없이 수강등록이 주 단추(수강 탭 빈 안내 '보류 학생 수강등록하러 가기'와 같음) */
    return [
      { id: 'enr', label: '수강등록', tier: 'primary', when: toEnr, who: SF, flow: 'mid', at: 'both', kd: '', go: () => this.stuEnrOpen(nm) },
      { id: 'rejoin', label: '복학 (수강등록)', tier: 'primary', when: st === '퇴원', who: SF, flow: 'mid', at: 'both', kd: '', go: () => this.stuEnrOpen(nm) },
      { id: 'cn-new', label: '상담 남기기', tier: 'primary', when: !inq && st !== '퇴원', who: SF, flow: 'screen', at: 'both', kd: '', go: () => this.stuCnNew(nm, '') },
      { id: 'cn-more', label: '상담 남기기', tier: 'more', when: inq || st === '퇴원', who: SF, flow: 'screen', at: 'both', kd: '', go: () => this.stuCnNew(nm, '') },
      { id: 'cn-plan', label: '상담 잡기', tier: 'more', when: ['신규문의', '수강 예정', '등록 보류'].indexOf(this.stuStKind(st)) >= 0, who: SF, flow: 'mid', at: 'both', kd: '', go: () => this.stuCnOpen(nm, this.stuNextStepKd(s)) },   /* 상담 예정 만들기(공용 창 consult) — '상담 남기기'(기록)는 따로 */
      { id: 'enr-more', label: '수강등록', tier: 'more', when: !toEnr && st !== '퇴원', who: SF, flow: 'mid', at: 'both', kd: '', go: () => this.stuEnrOpen(nm) }
    ]; }
  // P-상담 ⋯ 결과 넷(조립 01 §2 · 261214): 수강등록 · 등록 보류 · 문의 종료 · 다음 상담 잡기 — 학생 동작(stuActions)과 같은 함수를 부름(새 동작 없음), 학생 줄은 상담 기록의 학생 이름으로 찾음
  stuCnActs(r) { const n = (v) => String(v || '').split('\u2063')[0].trim(), T = (r && r.stuT) || '', s = (this.stuData() || []).find((q) => q.name === T) || (this.stuData() || []).find((q) => n(q.name) === n(T)); if (!s) return [];
    const st = s.status, SF = ['원장', '실장'], inq = st === '신규문의' || st === '수강 예정', A = this.stuActions(s), ar = A.filter((a) => a.id === 'enr' || a.id === 'enr-more' || a.id === 'rejoin')[0], pl = A.filter((a) => a.id === 'cn-plan')[0], M = (a, o) => Object.assign({}, a, o, { tier: 'more', when: true });
    const done = () => this.stuCnDone(r.id), X = (id, label, go) => ({ id, label, tier: 'more', when: true, who: SF, flow: 'mid', at: 'both', kd: '', tag: '이음 2→3', go });
    return [].concat(ar ? [X('cnr-enr', '수강등록', () => this.stuEnrOpen(s.name, done))] : [], inq ? [X('cnr-hold', '등록 보류', () => { if (this.stuHoldLocked(s)) { this.flash(this.stuHoldLockNotice()); return; } this.holdSet(s, true); done(); })] : [], pl ? [X('cnr-plan', '다음 상담 잡기', () => this.stuCnOpen(s.name, this.stuNextStepKd(s), done))] : []); }
  stuVisAct(s) { const role = this.stuRole(); return this.stuActions(s).filter((a) => a.when && (!a.who || a.who.indexOf(role) >= 0 || role === '관리자')); }
  // 재무 탭 머리 단추(대표 J1 · 부록 B 4단계): 읽기 + 단추 3개 — 주 '수강료 보기' · 보조 '결제 보기' · ⋯ '청구서 보기'. 모두 재무 화면으로 이동(원본은 재무), 학부모 발송 단추는 두지 않음(담당자 확인 창을 거치는 재무 화면에서만). 위험 동작(정정 · 취소 · 환불)은 재무 보조창 본문
  stuFinActs(s) { const SF = ['원장', '실장'], go = (id, ss) => () => { if (typeof window !== 'undefined' && window.hadaGo) window.hadaGo(id, 9, ss, {}, (s && s.name) || ''); else this.flash('재무 화면에서 엽니다'); };
    return [{ id: 'fin-fee', label: '수강료 보기', tier: 'primary', when: true, who: SF, flow: 'screen', at: 'page', go: go('feestd', 0) }, { id: 'fin-pay', label: '결제 보기', tier: 'secondary', when: true, who: SF, flow: 'screen', at: 'page', go: go('paystd', 2) }, { id: 'fin-bill', label: '청구서 보기', tier: 'more', when: true, who: SF, flow: 'screen', at: 'page', go: go('billstd', 1) }]; }
  stuNext(s) { const P = this.stuVisAct(s).filter((a) => a.tier === 'primary')[0]; return P || { label: '', kd: '', go: () => {} }; }
  stuCnNew(nm, kd) { try { parent.postMessage({ hada: 1, from: 'stu', go: 'cnstd', rs: 3, ss: 5, sync: { cnNew: { stu: nm, kd: kd || '', t: Date.now() } } }, '*'); } catch (e) {} }
  stuHead(v) { const s = v.sel || {};
    return { actions: s.name ? (() => { try { return this.stuActions(s); } catch (e) { return []; } })() : [], badge: this.valStu(s.status) ? Object.assign({}, this.valStu(s.status), { tip: v.stWhy }) : { t: s.status, bg: s.sbg, ink: s.sink, tip: v.stWhy }, info: [s.school, s.grade, s.phone !== '-' ? s.phone : ''].concat(s.status === '신규문의' || s.status === '수강 예정' ? [[s.src, String(s.iq || '').replace(/^\d{4}[.-]/, '').slice(0, 5).replace('-', '/').replace('.', '/')].filter(Boolean).join(' ')] : []), nwInfo: [v.dNwSub],
      edit: { on: v.nmAct, v: v.nmV, input: v.dNwIn, key: v.nwKey, go: v.nmGo },
      nw: { v: v.dNwName, ph: v.dNwPh, input: v.dNwIn, blur: v.nwNameBlur, key: v.nwKey, err: v.nwNameErr, errOn: v.nwNameErrOn, errT: '이름을 적어야 저장됩니다.', line: v.nwLine } }; }
  stuFoot(v) { return { msg: v.nwSvT, err: v.nwFootErr, cancel: v.nwCancel, tempOn: v.nwTempOn, temp: v.nwTemp, save: v.nwCommit, key: v.nwSaveKey }; }
  stuData0() {
    return [
    ].map((r) => Object.assign(r, { k0: r.name, ex: this.stuEx(r.name), regCount: r.enr.length }));
  }
  // 메모 예시(학생별, 실제 저장 전)
  memoEx(name) { return []; }
  // 등록 하나의 상태: 수강 중(수강 시작일 ≤ 오늘 ≤ 수강 종료일·수강 종료일 비면 계속) · 예정(수강 시작일이 오늘 뒤) · 보류(수강 시작일이 아직 없음) · 종료
  // ── 등록 저장은 하나(대표 261208): 클래스 > 수강학생 화면이 브라우저 저장 hada-v3-enr({ lx })에 쓰고, 학생 표는 여기서 읽어 enr를 다시 만든다 ──
  enrLX() { return this.enrLx(); }   /* 공용 등록 저장 lx(card-lib) */
  // 등록 줄 = 공용 조립 enrAll(card-lib — 예시 → 사본 → 새 수강 → 고친 값 · 종료 · 지움, 261213 다른 눈: 사본 넷을 하나로)
  enrRows() { return this.enrAll({ src: this.stuSrc0 ? this.stuSrc0() : this.stuData0() }); }
  // 학생 줄의 enr = [클래스, 수강 시작일, 퇴원일, 비움(옛 수강 줄 보류 자리 — 늘 false, 자리 번호 지키려고 남김), 등록 줄 이름, 휴원 [{ from, to }](수강학생 휴원 저장 enrLX().pause[줄 열쇠])]
  enrMix(D) { const R = this.enrRows(), PZ = this.enrLX().pause || {}, PS = (this.state.lx || {}).pause || {}, A = (x) => (Array.isArray(x) ? x : []); D.forEach((r) => { r.enr = R.filter((x) => x.f['학생'] === r.name).map((x) => [x.f['클래스'], x.f['수강 시작일'] || '', x.f['퇴원일'] || '', false, x.name, A(PZ[x.k0]).concat(x.k0 !== x.name ? A(PZ[x.name]) : [], A(PS[x.name]))]); r.regCount = r.enr.length; }); return D; }   /* 휴원 = 수강학생 휴원(줄 열쇠) + 학생 수강 탭에서 시작한 휴원(이 화면 기억) */
  // 학생 보조창 수강 탭 → 클래스 > 수강학생 화면(그 줄 · 새 수강 · 종료하기). 저장은 등록 화면에서만
  // ── 수강등록 중형 창(대표 261212 J8) — 학생을 고정하고 클래스 · 수강 시작일 · 수강 시간을 고르면 정원 · 클래스 시간표 · 이 학생 기존 수업과의 겹침이 같은 창에 미리 보임. 저장 = 수강 화면과 같은 hada-v3-enr(lx.bx). 새 수강 줄은 원장 · 실장만(서버 답 #46) · 같은 학생 × 클래스 활동 수강은 막고 · 정원 초과는 경고만(대기로 저장 = 수강 시작일 비움)
  // 수강등록 · 상담 잡기 = 공용 창(C-P51 shared-win-lib winOpen('enroll' | 'consult')). 이 메뉴가 넘기는 것: 읽기(클래스 · 시간표 · 정원 · 이 학생 수강)와 저장 콜백만 — 창 틀 · 줄 · 막기 판정은 부품이 함
  stuEnrKit() {   /* 수강등록이 읽는 저장(클래스 이름 · 시간표 · 수강 줄 · 정원) 한 묶음 */
    const T = this.today(), up = (x) => String(x || '').replace(/[-\/]/g, '.'), LS = (k, d) => this.stuLS(k, d);
    const names = () => LS('hada-v3-cls', {}) || {}, tt = () => { const o = LS('hada-v3-tt', null); return o && o.v === 1 && Array.isArray(o.L) ? o.L : []; }, enr = () => ((LS('hada-v3-enr', {}).lx || {}).bx || []).filter((b) => b && b.f && b.f['학생'] && b.f['클래스']);
    const nmOf = (k) => names()[k] || k, live = (f) => { const e = up(f['종료일']); return !(e && e < T.replace(/-/g, '.')); };
    const clsList = () => { const seen = {}, out = []; Object.keys(names()).concat(tt().map((x) => x.cls), enr().map((b) => b.f['클래스'])).forEach((k) => { if (k && !seen[k]) { seen[k] = 1; out.push(k); } }); return out; };
    const slotsOf = (k) => tt().filter((x) => x.cls === k && !(x.to && String(x.to).replace(/\./g, '-') < T));
    const capOf = (k) => { const c = LS('hada-v3-clscap', {})[k] || null, n = enr().filter((b) => b.f['클래스'] === k && live(b.f) && up(b.f['수강 시작일'])).length; return { n, cap: c && c.cap ? +c.cap : 0 }; };
    return { T, enr, nmOf, live, clsList, slotsOf, capOf };
  }
  stuCanMake() { const R = this.stuRole(); return R === '원장' || R === '실장' || R === '관리자'; }   /* 새 수강 · 상담 줄 = 원장 · 실장만(서버 답 #46 · #50) */
  stuEnrCtx(nm) {   /* 수강등록 창에 그때그때 넘기는 값(명세 enrollWin 값과 합쳐짐) — 저장 = 수강 화면과 같은 hada-v3-enr(lx.bx) */
    const K = this.stuEnrKit();
    return { nm, today: K.T, can: this.stuCanMake(), classes: K.clsList().map((k) => ({ k, t: K.nmOf(k), sub: this.clsTch ? this.clsTch(k) : '' })),   /* sub = 담당 강사(클래스 고르기 팝오버 둘째 줄 글) */
      mine: K.enr().filter((b) => this.stuN(b.f['학생']) === this.stuN(nm) && K.live(b.f)).map((b) => ({ k: b.f['클래스'], name: K.nmOf(b.f['클래스']), slots: K.slotsOf(b.f['클래스']) })),
      save: (z) => { let S = {}; try { S = JSON.parse(localStorage.getItem('hada-v3-enr') || '{}') || {}; } catch (e) { S = {}; } const LX = S.lx || {}, bx = (LX.bx || []).slice();
        bx.push({ name: nm + ' · ' + K.nmOf(z.cls) + ' · ' + Math.random().toString(36).slice(2, 6), f: { '학생': nm, '클래스': z.cls, '수강 시작일': z.day, '퇴원일': '', enrollment_slots: z.all ? [] : z.sel.map((k) => ({ timetable_id: k, valid_from: z.day, valid_to: '' })) } });
        try { localStorage.setItem('hada-v3-enr', JSON.stringify({ lx: Object.assign({}, LX, { bx }) })); } catch (e) { return { ok: 0, fail: ['저장하지 못했습니다'] }; }
        this.setState({ enrRev: (this.state.enrRev || 0) + 1 }); return { ok: 1, fail: [] }; } };
  }
  // 상담 잡기 일시 한 칸 창(flow:'mid'): 단계(kd)만 고정 — 저장하면 그 단계 상담이 '예정'으로 생김(서버: 미래 at + 상태 '예정'). 원장 · 실장만(강사는 상담 줄을 못 만듦, 서버 답 #50)
  stuCnCtx(nm, kd) {
    const p = (k) => String(k).padStart(2, '0'), d0 = new Date(); d0.setDate(d0.getDate() + 1);
    const RG = this.optNames('정규상담 세부');
    return { nm, kd, kds: this.stuStepNames(), regs: RG.length ? RG : ['학생 상담', '학부모 상담'], can: this.stuCanMake(), at0: d0.getFullYear() + '-' + p(d0.getMonth() + 1) + '-' + p(d0.getDate()) + 'T15:00', pend: this.stuLast(nm) || null, slot: this.stuCnSlot(),
      ok: (at, z) => { const L = this.recL(); L.push(this.recTouch({ id: this.recNewId(), kind: '상담', sub: z && z.gu === '정규상담' ? z.kd : '', at, st: '예정', stu: [nm], who: '', how: (z && z.how) || '', by: (z && z.by) || '', md: (z && z.md) || '', step: z ? (z.gu === '정규상담' ? '' : z.kd) : kd }, true)); this.recSave(L); return { ok: 1, fail: [] }; } };
  }
  // 상담 잡기 창의 시간 격자(C-P58) 선언 — 줄 = 재직 원장 · 실장 · 강사(직원 화면 줄), 점유 = 이미 잡힌 예정 상담(상담 기록), 근무 = 직원 줄의 요일 · 시각. 직원 줄을 못 읽으면 null(옛 일시 칸 + 담당 칸 그대로). ?srv=1에서는 이 세 함수의 원천만 서버 데이터로 바뀜
  stuCnSlot() {
    let R = []; try { R = this.scrRows('staffstd') || []; } catch (e) { R = []; }
    const T = R.filter((r) => r && r.status === '재직' && ['원장', '실장', '강사'].indexOf(r.c0) >= 0); if (!T.length) return null;
    const by = {}; T.forEach((r) => { by[r.name] = r; });
    return { who: () => T.map((r) => r.name), from: 9, to: 22, snap: 30, len: 40, lens: [],   /* 상담 잡기 창은 시작 시각만 고름(대표 261215 · 261213 '소요분 제거') — 길이 단추 끔, 격자에는 기본 길이 블록으로만 보임 */
      busy: (day, w) => this.recL().filter((x) => this.recIsC(x) && x.st === '예정' && x.by === w && String(x.at || '').slice(0, 10) === day).map((x) => { const s = String(x.at).slice(11, 16), m = +s.slice(0, 2) * 60 + +s.slice(3, 5) + 40, f2 = (n) => String(n).padStart(2, '0'); return { s, e: f2(Math.floor(m / 60)) + ':' + f2(m % 60), t: '상담 · ' + (x.stu && x.stu[0] || ''), kind: 'consult' }; }),
      work: (w, day) => { const r = by[w]; if (!r || !r.c5 || !r.c6) return null; const d = new Date(day + 'T00:00:00'); return String(r.c4 || '').indexOf('일월화수목금토'.charAt(d.getDay())) >= 0 ? [{ s: r.c5, e: r.c6 }] : []; } };
  }
  stuNextStepKd(r) { const L = this.stuStepNames(), k = L.indexOf(this.stuStep(r)); return k >= 0 && k < L.length - 1 ? L[k + 1] : L[0]; }   /* 다음 상담 단계(보조창 ⋯ · 줄 ⋯ '상담 잡기'가 미리 채움) — 옵션 › 상담 단계 순서(2-4 opt-inq-steps 자리) */
  stuCnOpen(nm, kd, after) { if (typeof this.openConfirm === 'function') { const c = this.stuCnCtx(nm, kd), ok = c.ok; if (after) c.ok = (at, z) => { const r = ok(at, z); if (r && r.ok) after(); return r; }; this.winOpen('consult', c); } else this.stuCnNew(nm, kd); }
  stuEnrOpen(nm, after) { if (typeof this.openConfirm === 'function') this.winOpen('enroll', this.stuEnrCtxIeum(nm, after)); else this.enrGo({ nw: nm }); }
  // 이음 2→3(조립-01b 4장): 상담 결과 → 수강등록 — 시작일 미리 채움 = 희망 시작일(없으면 오늘) · 저장하면 등록 보류를 끄고 이 상담을 완료로(after)
  stuWish(s) { const m = String(this.attrText(s, '희망 시작일') || '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/); return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : ''; }
  stuHoldOff(s) { if (!s) return; const k = this.rowKey(s), LX = JSON.parse(JSON.stringify(this.state.lx || {})); if (LX.hold && LX.hold[k]) { LX.hold = Object.assign({}, LX.hold, { [k]: false }); this.setState({ lx: LX }); } }
  stuEnrCtxIeum(nm, after) { const c = this.stuEnrCtx(nm), s = (this.stuData() || []).find((q) => q.name === nm), w = s ? this.stuWish(s) : '', sv = c.save; if (w) c.today = w; c.save = (z) => { const r = sv(z); if (r && r.ok) { this.stuHoldOff(s); if (after) after(); } return r; }; return c; }
  stuCnDone(id) { const L = this.recL(), x = L.find((y) => y.id === id); if (x && x.st === '예정') { x.st = '완료'; this.recTouch(x); this.recSave(L); this.setState({ rcRev: (this.state.rcRev || 0) + 1 }); } }
  enrGo(o) { if (typeof window !== 'undefined' && window.hadaGo) window.hadaGo('enrstd', 6, 1, { enrGo: Object.assign({ t: Date.now() }, o) }); else this.flash('학생 > 수강학생 화면에서 엽니다'); }
  // 학생 상태 = 공용 판정 stuState(val-lib [학생상태] — 서버 student_status와 같은 7상태, 대표 261213)에 이 학생의 수강 · 휴원을 넘기기만(판정 없음 — 학생 줄 enr 꼴을 stuState 꼴로 바꾸는 어댑터, 고를 수 없음)
  stOf(enr, hold, day) { const R = this.stuRole(); return this.stuState(hold, (enr || []).map((e) => ({ s: e[1], e: e[2], pz: this.stuPz(e) })), { mgr: R === '원장' || R === '실장', day }); }   /* ‹관› 재원 = 원장 · 실장만(서버 status 식 — 관리자 아님) */
  // 등록 보류 = 신규문의를 비우는 손 표시(등록이 없을 때만 뜻이 있음, 대표 261208). LX.hold[열쇠]가 예시 값을 덮음
  holdOf(r) { const H = ((this.state.lx || {}).hold) || {}, k = this.rowKey(r); return k in H ? !!H[k] : !!r.hold; }
  stuHoldLockWhy() { return '수강 중 · 예정 수강이 있어 잠김'; }   /* 등록 보류 토글 잠금 이유 · 알림 · 판정 — 이름 붙인 값 하나(대표 261214), 표 토글 셀(2-2 F)이 같은 값 · 함수를 씀 */
  stuHoldLockNotice() { return '수강 탭에서 수강을 먼저 끝내세요'; }
  stuHoldLocked(r) { return !!r && (r.enr || []).some((e) => ['수강 중', '예정', '휴원'].indexOf(this.stuEnrSt(e)) >= 0); }   /* 잠김 = 수강 중이거나 예정 · 휴원 수강이 있을 때만 — 끝난 수강만 있는 학생(퇴원 뒤 다시 문의 등)은 보류할 수 있음 */
  holdSw(on, tog) { return { hdOn: true, hdP: on ? 'true' : 'false', hdBg: on ? '⟦값:주황-7⟧' : '⟦값:회색-3⟧', hdX: on ? '14' : '0', hdTog: tog, hdSub: '' }; }
  holdSet(r, on) { if (on && this.stuHoldLocked(r)) { this.flash(this.stuHoldLockNotice()); return; } const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})); LX.hold = Object.assign({}, LX.hold || {}, { [this.rowKey(r)]: !!on }); const op = this.stayMove(r, this.stOf(r.enr, !!on)); this.keepAct(() => this.setState({ lx: LX, mm: null })); this.notice("'" + r.name + "' · " + (on ? '등록 보류' : '신규문의') + (op ? ' 탭으로 이동했습니다' : (on ? '로 이동했습니다' : '로 되돌렸습니다')), before, 6000, false, op); }
  // 형제/자매 짝(열쇠|열쇠)
  sibPairs(LX) { const X = LX || this.state.lx || {}; return X.sibP || []; }
  nwSibTog(k) { const a = this.nwCur(); if (!a) return; const L = (a.sib || []).slice(), i = L.indexOf(k); if (i >= 0) L.splice(i, 1); else L.push(k); this.nwSet('sib', L); }
  // 문의 경로 목록(예시 + 학원이 직접 넣은 것)
  srcList() { return this.optNames('문의 경로').concat(((this.state.lx || {}).src || [])).filter((x, i, a) => a.indexOf(x) === i); }
  // 학년 색(카드 표지 · 인쇄 · 보조창)
  /* 상태 칸 → 상태 팝오버(모듈 ①-09 · 부품 status-pop: 이 글자 data-status-pop 이 있는 화면에 build-app이 STATUSPOP · POPSHELL을 넣음). 학생 상태는 stuState 판정으로 정해지는 자동 상태 = 단계 목록 없이 이유 한 줄. 칸을 고른 뒤 두 번 누름 · Enter(명세 act)로 열림 */
  stuStPop(r) { const el = typeof document !== 'undefined' ? document.querySelector('[data-cs="1"]') : null; if (!el || !r) return; const K = this.STUK(), why = (r.enr || []).length ? '상태는 수강의 수강 시작일·수강 종료일로 저절로 정해집니다' : '수강이 아직 없습니다 · 정보 탭의 상태 줄에서 등록 보류를 켜고 끕니다';
    this.statusPop(el, Object.keys(K).filter((t) => t !== '‹관› 재원' && t !== '미납').map((t) => ({ t, k: K[t] })), r.status, { auto: why }); }
  stuEx(name) {
    const E = {};
    return E[name] || ['', '', '', '', '', '', '', '', '', ''];
  }
  // C-P20 학생 추가: 한 명 / 여러 명(엑셀·CSV 업로드). 메뉴 z100, 큰 창 덮개 200. 파일은 브라우저에서만 읽음 — "추가"를 누르기 전에는 저장 없음
  BF() { return [['name', '이름'], ['school', '학교'], ['grade', '학년'], ['gender', '성별'], ['bd', '생년월일'], ['status', '상태'], ['sp', '학생 연락처'], ['pp', '보호자 연락처'], ['pr', '우선 연락 대상']]; }
  // 창 전체 키: 큰 창이 열려 있으면 표로 키를 보내지 않음 · Esc 닫기 · N = 한 명 추가 바로
  amBkKd(e) {
    const S = this.state, t = e && e.target, k = e && e.key;
    if (S.am && k === 'Escape') { this.amOpen(false); return true; }
    if (e && (e.ctrlKey || e.metaKey) && !e.altKey && (k === 'f' || k === 'F' || k === 'ㄹ') && typeof document !== 'undefined' && document.querySelector('[data-tabl]') && (S.stab || 0) !== 5) { if (e.preventDefault) e.preventDefault(); this.tsOpen(); return true; }
    if (S.tmOpen && k === 'Escape') { this.setState({ tmOpen: false }); return true; }
    if (t && t.closest && t.closest('[data-am]')) return true;
    const inForm = t && t.closest && t.closest('input,textarea,select,[contenteditable="true"]');
    if (!inForm && e && !e.ctrlKey && !e.metaKey && !e.altKey && (k === 'n' || k === 'N' || k === 'ㅜ') && typeof document !== 'undefined' && document.querySelector('[data-addbtn]')) { if (e.preventDefault) e.preventDefault(); this.amOpen(false); if (this.addBusy()) { this.nwFlash(); return true; } this.addNew(); return true; }
    return false;
  }
  // 여러 명 추가 = 공용 단계 창(hooks.wizard · 엔진 wzVals, 261213 직접그린 9): 상태는 S.wz({ id:'bk', step:1~4, … }) — bkBk()가 지금 값
  bkBk() { const w = this.state.wz; return w && w.id === 'bk' ? w : null; }
  bkSet(o) { const b = this.bkBk(); if (!b) return; this.setState({ wz: Object.assign({}, b, o) }); }
  bkOpen() { this.endNew(); this.setState({ wz: { id: 'bk', step: 1 }, am: false }); if (typeof setTimeout !== 'undefined' && typeof document !== 'undefined') setTimeout(() => { const el = document.querySelector('[data-wz-pick]'); if (el && el.focus) el.focus(); }, 40); }
  bkClose() { const b = this.bkBk(); if (!b) return; if (b.step === 4) { this.bkSet({ hide: true }); return; } this.setState({ wz: null }); }
  async bkFile(f) {
    if (!f) return; const nm = f.name || '파일', ext = (nm.split('.').pop() || '').toLowerCase();
    this.bkSet({ st: 'reading', fname: nm, err: '', drag: false });
    try {
      const buf = new Uint8Array(await f.arrayBuffer()); let sheets;
      if (ext === 'csv' || ext === 'txt') sheets = [{ name: nm, rows: this.csvRows(this.csvText(buf)) }];
      else if (ext === 'xlsx' && buf[0] === 0x50 && buf[1] === 0x4B) sheets = await this.xlsxSheets(buf);
      else throw new Error('type');
      this.bkLoad(sheets, 0, nm);
    } catch (x) { this.bkSet({ st: 'err', err: 'read', fname: nm, sheets: null }); }
  }
  bkLoad(sheets, si, nm) {
    const str = (c) => String(c == null ? '' : c).trim(), rows = ((sheets[si] || {}).rows || []).filter((r) => r && r.some((c) => str(c) !== ''));
    const head = (rows[0] || []).map(str), body = rows.slice(1).map((r) => head.map((_, c) => str(r[c])));
    const base = { sheets, si, fname: nm };
    if (!body.length) { this.bkSet(Object.assign(base, { st: 'err', err: 'empty' })); return; }
    if (body.length > 500) { this.bkSet(Object.assign(base, { st: 'err', err: 'many', n: body.length })); return; }
    const m = this.bkAutoMap(head);
    this.bkSet(Object.assign(base, { st: 'ok', err: '', head, body, map: m.map, how: m.how, edits: {}, rm: {}, dupAdd: {}, only: false }));
  }
  bkNz(s) { return String(s || '').replace(/[\s_\-·()]/g, '').toLowerCase(); }
  bkAutoMap(head) {
    const nz = (s) => this.bkNz(s), SYN = { name: ['성명', '학생명', '학생이름', 'name'], school: ['학교명', '재학학교', 'school'], grade: ['grade'], gender: ['남녀', 'gender', 'sex'], bd: ['생일', '출생일', '생년', 'birth', 'birthday'], status: ['학생상태', '재원여부', '구분'], sp: ['연락처', '학생번호', '학생전화', '학생전화번호', '휴대폰', '핸드폰', '전화번호', '학생휴대폰', '학생핸드폰', 'phone'], pp: ['학부모연락처', '부모님연락처', '부모연락처', '보호자번호', '보호자전화', '엄마번호', '아빠번호', '어머니연락처', '아버지연락처', '학부모번호', '학부모전화'], pr: ['우선연락', '연락대상', '우선연락처'] };
    let mem = {}; try { mem = JSON.parse(localStorage.getItem('hada-v3-bulkmap') || '{}') || {}; } catch (e) { mem = {}; }
    const map = [], how = [], used = {};
    head.forEach((h) => { const z = nz(h); let k = '', w = '';
      if (z && Object.prototype.hasOwnProperty.call(mem, z)) { k = mem[z]; w = k ? '지난번대로' : ''; }
      else { const f = this.BF().find(([, l]) => nz(l) === z); if (f) { k = f[0]; w = '자동'; } else { const s = Object.keys(SYN).find((x) => SYN[x].includes(z)); if (s) { k = s; w = '비슷한 이름'; } } }
      if (k && used[k]) { k = ''; w = ''; } if (k) used[k] = true; map.push(k); how.push(w); });
    return { map, how };
  }
  bkMemSave(bk) { try { const mem = JSON.parse(localStorage.getItem('hada-v3-bulkmap') || '{}') || {}; bk.head.forEach((h, c) => { const z = this.bkNz(h); if (z) mem[z] = bk.map[c] || ''; }); localStorage.setItem('hada-v3-bulkmap', JSON.stringify(mem)); } catch (e) {} }
  // 한 줄 값(칸 맞춤 + 고친 값) → 다듬기 + 고칠 것
  bkVal(bk, i) { const r = bk.body[i] || [], o = {}, E = (bk.edits || {})[i] || {}; this.BF().forEach(([k]) => { const c = bk.map.indexOf(k); o[k] = E[k] !== undefined ? String(E[k]) : (c >= 0 ? String(r[c] || '') : ''); }); return o; }
  bkNorm(o) {
    const e = {}, note = {}, n = Object.assign({}, o);
    n.name = n.name.replace(/\s+/g, ' ').trim(); if (!n.name) e.name = '이름이 없음';
    n.school = n.school.trim();
    if (n.gender.trim()) { const g = n.gender.replace(/\s/g, '').toLowerCase(); if (/^(여|여자|여학생|여성|f|female)$/.test(g)) n.gender = '여학생'; else if (/^(남|남자|남학생|남성|m|male)$/.test(g)) n.gender = '남학생'; else e.gender = '여학생·남학생'; } else n.gender = '';
    if (n.grade.trim()) { const m = n.grade.replace(/\s/g, '').match(/^(초|중|고)(?:등학교|학교|등)?([1-6])(?:학년)?$/); if (m && (m[1] === '초' || +m[2] <= 3)) n.grade = m[1] + m[2]; else e.grade = '초1~6·중1~3·고1~3'; } else n.grade = '';
    if (n.bd.trim()) { let s = n.bd.trim(); if (/^\d{4,5}(\.\d+)?$/.test(s) && +s > 1000 && +s < 80000) { const d = new Date(Date.UTC(1899, 11, 30) + Math.floor(+s) * 864e5); s = d.getUTCFullYear() + String(d.getUTCMonth() + 1).padStart(2, '0') + String(d.getUTCDate()).padStart(2, '0'); } else { const p = s.split(/[^0-9]+/).filter(Boolean); if (p.length === 3 && p[0].length === 4) s = p[0] + p[1].padStart(2, '0') + p[2].padStart(2, '0'); }
      n.bd = this.fmtBd(s); const bi = this.bdInfo(n.bd); if (bi.err) e.bd = /없는 날짜/.test(bi.err) ? '없는 날짜' : (/오늘 뒤/.test(bi.err) ? '오늘 뒤 날짜' : '날짜가 짧음'); } else n.bd = '';
    ['sp', 'pp'].forEach((k) => { if (!n[k].trim()) { n[k] = ''; return; } let d = n[k].replace(/[^0-9+]/g, ''); if (/^1\d{8,9}$/.test(d)) d = '0' + d; n[k] = this.fmtPh(d); const pe = this.phErr(n[k]); if (pe) e[k] = /짧/.test(pe) ? '번호가 짧음' : '번호 꼴이 다름'; });
    if (!n.status.trim()) { n.status = '신규문의'; note.status = '비어 있어 기본값'; } else { const s = n.status.replace(/\s/g, ''), M = { 재원: '재원', 재원생: '재원', 신규문의: '신규문의', 수강예정: '수강 예정', 휴원: '휴원', 등록보류: '등록 보류', 수강보류: '등록 보류', 퇴원: '퇴원', 퇴원생: '퇴원' }; if (M[s]) n.status = M[s]; else e.status = '없는 상태'; }
    if (n.pr.trim()) { const s = n.pr.replace(/\s/g, ''), M = { 어머니: '어머니', 엄마: '어머니', 모: '어머니', 아버지: '아버지', 아빠: '아버지', 부: '아버지', 기타: '기타' }; if (M[s]) n.pr = M[s]; else e.pr = '어머니·아버지·기타'; } else n.pr = '';
    return { n, e, note };
  }
  // 줄마다 판정: add 추가 · fix 고칠 것 · dup 같은 이름(이름 + 생년월일·연락처까지 같으면 기본 건너뛰기) · rm 뺌
  bkJudge(bk) {
    const dg = (x) => String(x || '').replace(/\D/g, ''), seen = this.stuData().map((r) => ({ name: r.name, bd: dg(r.bd) || dg((r.ex || [])[1]), ph: [r.sp, r.pp, (r.ex || [])[2], (r.ex || [])[3]].map(dg).filter(Boolean) }));
    return bk.body.map((_, i) => {
      const o = this.bkNorm(this.bkVal(bk, i)), n = o.n, me = { name: n.name, bd: dg(n.bd), ph: [n.sp, n.pp].map(dg).filter(Boolean) };
      let kind = Object.keys(o.e).length ? 'fix' : 'add', dup = '';
      const same = n.name ? seen.filter((x) => x.name === n.name) : [];
      if (same.length) dup = same.some((x) => (me.bd && x.bd === me.bd) || me.ph.some((p) => x.ph.includes(p))) ? 'strong' : 'weak';
      if (kind === 'add' && dup === 'strong' && !(bk.dupAdd || {})[i]) kind = 'dup';
      if ((bk.rm || {})[i]) kind = 'rm';
      if (kind === 'add') seen.push(me);
      return Object.assign(o, { i, kind, dup });
    });
  }
  bkRun() {
    const S = this.state, bk = this.bkBk(); if (!bk) return; const J = this.bkJudge(bk), list = J.filter((x) => x.kind === 'add'); if (!list.length) return;
    const prev = S.lx || {}, batch = 'b-' + Date.now().toString(36), nOut = J.filter((x) => x.kind === 'fix' || x.kind === 'rm').length, nSkip = J.filter((x) => x.kind === 'dup').length;
    this.bkMemSave(bk); this.bkSet({ step: 4, done: 0, total: list.length, hide: false });
    const per = Math.max(1, Math.ceil(list.length / 40)), ticks = Math.ceil(list.length / per), wait = Math.max(25, Math.min(120, Math.floor(1500 / ticks)));
    let k = 0;
    const tick = () => {
      const S1 = this.state, B1 = this.bkBk(); if (!B1) return;
      const LX = JSON.parse(JSON.stringify(S1.lx || {})); LX.add = (LX.add || []).slice(); LX.sch = (LX.sch || []).slice();
      for (let c = 0; c < per && k < list.length; c++, k++) { const n = list[k].n; this._nseq = (this._nseq || 0) + 1; LX.add.push({ nid: 'n-' + Date.now().toString(36) + '-' + this._nseq, bulk: batch, name: n.name, school: n.school, grade: n.grade, status: n.status, gender: n.gender, bd: n.bd, sp: n.sp, pp: n.pp, pr: n.pr }); if (n.school && !(this.SCH0 || []).includes(n.school) && !LX.sch.includes(n.school)) LX.sch.push(n.school); }
      this.setState({ lx: LX, wz: Object.assign({}, B1, { done: k }) });
      this._bkT = setTimeout(k < list.length ? tick : () => this.bkDone(prev, batch, k, nOut, nSkip), k < list.length ? wait : 300);
    };
    this._bkT = setTimeout(tick, 200);
  }
  bkDone(prev, batch, n, nOut, nSkip) {
    const ids = {}; ((this.state.lx || {}).add || []).forEach((a) => { if (a.bulk === batch) ids[a.nid] = true; });
    clearTimeout(this._mvT);
    this.setState({ wz: null, stab: 6, mv: null, row: 0, none: true, aside: false, sel: {}, anc: null, pop: null, hm: null, mm: null, fm: null, flashSet: ids });
    this.cbFlash();
    const more = nOut && nSkip ? nOut + '명은 제외하고 ' + nSkip + '명은 건너뜀' : (nOut ? nOut + '명은 뺌' : (nSkip ? nSkip + '명은 건너뜀' : ''));
    this.notice(n + '명을 추가했습니다' + (more ? ' · ' + more : ''), prev, 10000);
    clearTimeout(this._fsT); this._fsT = setTimeout(() => this.setState({ flashSet: null }), 1500);
  }
  bkSamples() {   /* 검사용 예시 상태(tools/slots-check.cjs): 2 칸 맞추기 · 3 확인(고칠 것 · 뺌 섞음) · 4 추가 중 — 예시 이름만 */
    const head = ['성명', '학교', '학년', '연락처'], body = [['예시 학생', '예시중', '중2', '010-0000-0001'], ['', '예시중', '중9', '0101']], m = this.bkAutoMap(head), base = { id: 'bk', st: 'ok', fname: 'sample.csv', head, body, map: m.map, how: m.how, edits: {}, rm: {}, dupAdd: {} };
    return [Object.assign({}, base, { step: 1 }), Object.assign({}, base, { step: 2 }), Object.assign({}, base, { step: 3 }), Object.assign({}, base, { step: 3, rm: { 1: true }, only: true }), Object.assign({}, base, { step: 4, done: 1, total: 2 })]; }
  // 단계 창 모델(엔진 wzVals가 그림): 1 파일 업로드(drop) → 2 칸 맞추기(map) → 3 확인(grid) → 4 추가(prog). 4단계에서 닫으면 접어 두고 계속 추가(W.hide)
  bkWizard(W, ctl) {
    const bk = W && W.id === 'bk' ? W : { id: 'bk', step: 1 }, st = bk.step >= 1 && bk.step <= 4 ? bk.step : 1, ready = !!(bk.head && bk.body && bk.map);
    const M = { title: '학생 여러 명 추가', wide: true, steps: ['파일 업로드', '칸 맞추기', '확인', '추가'], step: st - 1, close: () => this.bkClose() };
    const prev = { t: '이전', tone: 'plain', go: () => this.bkSet({ step: st - 1 }) };
    if (st === 1 || !ready) {
      const s = bk.st || '', E = { read: '이 파일은 읽을 수 없습니다. .xlsx 또는 .csv로 저장해 다시 업로드해 주세요.', many: (bk.n || 0) + '명이 있습니다. 한 번에 500명까지 — 파일을 나누어 업로드해 주세요.', empty: '학생 줄이 없습니다. 첫 줄은 열 이름, 둘째 줄부터 학생입니다.' }, SH = bk.sheets || [];
      M.drop = { t: '엑셀(.xlsx)·CSV 파일을 여기에 끌어 놓거나', busy: s === 'reading' ? bk.fname + ' 읽는 중…' : '', file: s === 'ok' ? bk.fname : '', ok: s === 'ok' ? bk.body.length + '명 · 열 ' + bk.head.length + '개' : '', err: s === 'err' ? E[bk.err] || E.read : '',
        sheets: SH.map((x, j) => ({ t: x.name, on: j === bk.si, pick: () => this.bkLoad(SH, j, bk.fname) })), accept: '.xlsx,.csv', onFile: (f) => this.bkFile(f),
        tpl: { t: '처음이면 학생 양식을 받아 채워 주세요 — 열: 이름 · 학교 · 학년 · 성별 · 생년월일 · 상태 · 학생 연락처 · 보호자 연락처 · 우선 연락 대상', b: '양식 다운로드 (.xlsx)', go: () => this.bkTpl() },
        note: '파일은 이 브라우저에서만 읽습니다. "추가"를 누르기 전에는 아무것도 저장되지 않습니다.' };
      M.foot = { t: '받는 파일 .xlsx · .csv · 500명까지 · 첫 줄은 열 이름' };
      M.btns = [{ t: '다음', off: s === 'ok' ? '' : '파일을 먼저 올려 주세요', go: () => { const b = this.bkBk(); if (b && b.st === 'ok') this.bkSet({ step: 2 }); } }];
      return M;
    }
    if (st === 2) {
      const F = this.BF(), used = {}; bk.map.forEach((k) => { if (k) used[k] = true; });
      M.map = { t: '파일의 열 이름을 학생 칸에 맞춥니다. 같은·비슷한 이름은 자동으로 맞춰 두었습니다.', head: ['파일의 열', '첫 줄 값', '학생 칸'],
        rows: bk.head.map((h, c) => { const k = bk.map[c] || '', w = bk.how[c] || '';
          const f0 = (bk.body.find((r) => r[c]) || [])[c] || '', fo = {}; F.forEach(([fk]) => { fo[fk] = ''; }); if (k) fo[k] = f0; const first = k && k !== 'status' ? (this.bkNorm(fo).n[k] || f0) : f0;
          return { h: h || '(빈 열 이름)', first, v: k, lab: (h || '(빈 열 이름)') + ' 열을 입력할 학생 칸', tag: k ? w : '칸 없음', tone: w === '비슷한 이름' ? 'warn' : undefined,
            opts: [{ v: '', t: '가져오지 않음' }].concat(F.map(([fk, l]) => ({ v: fk, t: l + (fk === 'name' ? ' (꼭)' : ''), dis: !!used[fk] && fk !== k }))),
            ch: (val) => { const b = this.bkBk(); if (!b) return; const Mp = b.map.slice(), H = b.how.slice(); Mp[c] = val || ''; H[c] = val ? '직접 고름' : ''; this.bkSet({ map: Mp, how: H, edits: {}, rm: {}, dupAdd: {} }); } }; }) };
      const nOk = bk.map.filter(Boolean).length, hasName = bk.map.includes('name');
      M.foot = hasName ? { t: bk.body.length + '명 · 열 ' + bk.head.length + '개 중 ' + nOk + '개 맞춤' } : { t: '이름 열을 골라 주세요', tone: 'bad' };
      M.btns = [prev, { t: '다음', off: hasName ? '' : '이름 열을 골라 주세요', go: () => { const b = this.bkBk(); if (b && b.map.includes('name')) { this.bkMemSave(b); this.bkSet({ step: 3 }); } } }];
      return M;
    }
    if (st === 3) {
      const J = this.bkJudge(bk), cnt = { add: 0, fix: 0, dup: 0, rm: 0 }; J.forEach((x) => { cnt[x.kind]++; });
      const JT = { add: '추가', fix: '수정할 것', dup: '같은 이름', rm: '뺌' }, WD = { name: 130, school: 110, grade: 80, gender: 90, bd: 120, status: 110, sp: 140, pp: 140, pr: 110 }, cols = this.BF().filter(([k]) => k === 'name' || bk.map.includes(k));
      M.grid = { lead: '판정', cols: cols.map(([k, t]) => ({ t, w: WD[k] })), cnt: ['add', 'fix', 'dup', 'rm'].filter((k) => k === 'add' || cnt[k]).map((k) => ({ t: JT[k], n: cnt[k], tone: k })),
        only: cnt.fix > 0 || bk.only ? { on: !!bk.only, t: '수정할 것만 보기', tog: () => { const b = this.bkBk(); if (b) this.bkSet({ only: !b.only }); } } : null, empty: '수정할 줄이 없습니다',
        rows: J.filter((x) => !bk.only || x.kind === 'fix' || (bk.edits || {})[x.i]).map((x) => { const i = x.i, E = (bk.edits || {})[i] || {}, rm = x.kind === 'rm';
          return { j: JT[x.kind], tone: x.kind, dim: rm,
            dup: x.dup === 'strong' && !rm && x.kind !== 'fix' ? { v: (bk.dupAdd || {})[i] ? 'add' : 'skip', lab: '같은 이름 처리', opts: [{ v: 'skip', t: '건너뛰기' }, { v: 'add', t: '그래도 추가' }], ch: (val) => { const b = this.bkBk(); if (!b) return; const D = Object.assign({}, b.dupAdd || {}); if (val === 'add') D[i] = true; else delete D[i]; this.bkSet({ dupAdd: D }); } } : null,
            act: { t: rm ? '다시 입력' : '이 줄 제거', undo: rm, go: () => { const b = this.bkBk(); if (!b) return; const R = Object.assign({}, b.rm || {}); if (R[i]) delete R[i]; else R[i] = true; this.bkSet({ rm: R }); } },
            cells: cols.map(([k, lab]) => { const err = rm ? '' : x.e[k] || '', edit = !rm && (!!x.e[k] || E[k] !== undefined);
              return { lab: lab + ' 수정', edit, val: this.bkVal(bk, i)[k], t: x.n[k] || '', err, note: !err && !rm ? (k === 'name' && x.dup === 'weak' ? '같은 이름 있음' : x.note[k] || '') : '',
                inp: (val) => { const b = this.bkBk(); if (!b) return; const ED = Object.assign({}, b.edits || {}); ED[i] = Object.assign({}, ED[i] || {}, { [k]: val || '' }); this.bkSet({ edits: ED }); },
                esc: () => { const b = this.bkBk(); if (!b || !(b.edits || {})[i]) return; const ED = Object.assign({}, b.edits), R = Object.assign({}, ED[i]); delete R[k]; if (Object.keys(R).length) ED[i] = R; else delete ED[i]; this.bkSet({ edits: ED }); } }; }) }; }) };   /* Esc = 이 칸 고친 값 되돌림(규칙 5-9) */
      M.foot = cnt.fix ? { t: '수정할 것 ' + cnt.fix + '줄은 수정하거나 제거해야 추가됩니다', tone: 'warn' } : { t: cnt.dup ? '같은 이름 ' + cnt.dup + '줄은 건너뜁니다' : '모두 추가할 수 있습니다' };
      M.btns = [prev, { t: cnt.add + '명 추가', off: cnt.add ? '' : '추가할 줄이 없습니다', go: () => this.bkRun() }];
      return M;
    }
    M.prog = { t: '추가하는 중 · ' + (bk.done || 0) + ' / ' + (bk.total || 0) + '명', done: bk.done || 0, total: bk.total || 0, note: '창을 닫아도 계속 추가됩니다(오른쪽 아래 작은 진행 표시).', mini: '학생 추가 중', lab: '학생 추가 진행' };
    M.btns = [{ t: '닫기', tone: 'plain', go: () => this.bkClose() }];
    return M;
  }
  // 엑셀(.xlsx) 읽기 — zip을 브라우저 압축 풀기(DecompressionStream)로, 시트·공유 문자열만 읽음
  async xlsxSheets(buf) {
    const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength), dec = new TextDecoder('utf-8');
    let eo = -1; for (let i = buf.length - 22; i >= Math.max(0, buf.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eo = i; break; }
    if (eo < 0) throw new Error('zip');
    const cnt = dv.getUint16(eo + 10, true), ent = {}; let p = dv.getUint32(eo + 16, true);
    for (let k = 0; k < cnt; k++) { if (dv.getUint32(p, true) !== 0x02014b50) break; const nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true); ent[dec.decode(buf.subarray(p + 46, p + 46 + nl)).replace(/^\//, '')] = { meth: dv.getUint16(p + 10, true), csz: dv.getUint32(p + 20, true), lo: dv.getUint32(p + 42, true) }; p += 46 + nl + el + cl; }
    const read = async (nm) => { const e = ent[nm]; if (!e) return ''; const st = e.lo + 30 + dv.getUint16(e.lo + 26, true) + dv.getUint16(e.lo + 28, true), raw = buf.subarray(st, st + e.csz); if (e.meth === 0) return dec.decode(raw); if (e.meth !== 8) throw new Error('meth'); return dec.decode(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); };
    const X = (s) => new DOMParser().parseFromString(s, 'application/xml'), all = (d, t) => Array.from(d.getElementsByTagNameNS('*', t));
    const wb = X(await read('xl/workbook.xml')), rl = X(await read('xl/_rels/workbook.xml.rels')), tg = {};
    all(rl, 'Relationship').forEach((r) => { const t = r.getAttribute('Target') || ''; tg[r.getAttribute('Id')] = t.charAt(0) === '/' ? t.slice(1) : 'xl/' + t.replace(/^\.\//, ''); });
    const ssx = await read('xl/sharedStrings.xml'), ss = ssx ? all(X(ssx), 'si').map((si) => all(si, 't').filter((t) => !(t.parentNode && t.parentNode.localName === 'rPh')).map((t) => t.textContent).join('')) : [];
    const sheets = [];
    for (const sh of all(wb, 'sheet')) {
      const path = tg[sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || sh.getAttribute('r:id')]; if (!path || !ent[path]) continue;
      const d = X(await read(path)), rows = [];
      all(d, 'row').forEach((row) => { const y = (+row.getAttribute('r') || rows.length + 1) - 1, line = []; let auto = 0;
        all(row, 'c').forEach((c) => { const m = (c.getAttribute('r') || '').match(/^[A-Z]+/); let x = auto; if (m) { x = 0; for (const ch of m[0]) x = x * 26 + ch.charCodeAt(0) - 64; x--; } auto = x + 1;
          const t = c.getAttribute('t'), vEl = all(c, 'v')[0], v0 = vEl ? vEl.textContent : ''; line[x] = t === 's' ? (ss[+v0] || '') : (t === 'inlineStr' ? all(c, 't').map((n) => n.textContent).join('') : v0); });
        for (let i = 0; i < line.length; i++) if (line[i] == null) line[i] = ''; rows[y] = line; });
      for (let i = 0; i < rows.length; i++) if (!rows[i]) rows[i] = [];
      sheets.push({ name: sh.getAttribute('name') || '시트', rows });
    }
    if (!sheets.length) throw new Error('sheet');
    return sheets;
  }
  // 양식 내려받기: 압축 없는 zip으로 최소 .xlsx를 만듦(열 이름만)
  bkTpl() {
    if (typeof document === 'undefined') return;
    const R = [this.BF().map(([, l]) => l)];
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', NS = 'http://schemas.openxmlformats.org/', RT = NS + 'officeDocument/2006/relationships/';
    const sheet = X + '<worksheet xmlns="' + NS + 'spreadsheetml/2006/main"><cols><col min="1" max="9" width="16" customWidth="1"/></cols><sheetData>' + R.map((r, y) => '<row r="' + (y + 1) + '">' + r.map((c, x) => '<c r="' + String.fromCharCode(65 + x) + (y + 1) + '" t="inlineStr"><is><t>' + esc(c) + '</t></is></c>').join('') + '</row>').join('') + '</sheetData></worksheet>';
    const files = [
      ['[Content_Types].xml', X + '<Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
      ['_rels/.rels', X + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + RT + 'officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', X + '<workbook xmlns="' + NS + 'spreadsheetml/2006/main" xmlns:r="' + NS + 'officeDocument/2006/relationships"><sheets><sheet name="학생" sheetId="1" r:id="rId1"/></sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', X + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + RT + 'worksheet" Target="worksheets/sheet1.xml"/></Relationships>'],
      ['xl/worksheets/sheet1.xml', sheet]
    ];
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([this.zipStore(files)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })); a.download = 'student-template.xlsx'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  zipStore(files) {
    const enc = new TextEncoder(), T = this._crcT || (this._crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })());
    const crc = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
    const parts = [], cen = []; let off = 0;
    files.forEach(([name, text]) => { const nb = enc.encode(name), db = enc.encode(text), c = crc(db);
      const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(12, 0x21, true); h.setUint32(14, c, true); h.setUint32(18, db.length, true); h.setUint32(22, db.length, true); h.setUint16(26, nb.length, true);
      parts.push(new Uint8Array(h.buffer), nb, db);
      const d = new DataView(new ArrayBuffer(46)); d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 0x0800, true); d.setUint16(14, 0x21, true); d.setUint32(16, c, true); d.setUint32(20, db.length, true); d.setUint32(24, db.length, true); d.setUint16(28, nb.length, true); d.setUint32(42, off, true);
      cen.push(new Uint8Array(d.buffer), nb); off += 30 + nb.length + db.length; });
    const cs = cen.reduce((s, b) => s + b.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
    return new Blob(parts.concat(cen, [new Uint8Array(e.buffer)]));
  }
  edBuild(r) {
    const ex = r.ex || [], GK = this.GK(), prv = r.pr || ex[4] || '', gp = Object.assign({}, r.gp || {}); let rel = r.rel || '', pk = GK.includes(prv) ? prv : (prv ? '기타' : '');
    if (!r.gp && ex[3]) { if (!pk) pk = '어머니'; gp[pk] = ex[3]; if (pk === '기타' && !rel) rel = prv; }
    const ed = { key: this.rowKey(r), name: r.name || '', school: r.school || '', grade: r.grade || '', gender: ex[0] || '', bd: String(ex[1] || '').replace(/\//g, '.'), sp: ex[2] || '', gp, gpo: Object.keys(gp).filter((g) => gp[g]), ge: pk || '어머니', pr: pk, rel, iq: String(ex[5] || '').replace(/\//g, '.'), addr: ex[8] || '', src: ex[6] || '', want: String(ex[7] || '').replace(/\//g, '.'), sib: (r.sib || []).slice(), hold: !!r.hold, hw: r.hw || '', memo: r.memo || '', remarks: r.remarks || '', no: String(r.no || ''), gk: !!r.gk, inqx: r.inqx || '', stp: this.stuStep(r), noEnr: !(r.enr || []).length };
    ed.sch = this.stuSchOf(r); Object.assign(ed, this.stuGsOf(r, gp, rel, pk));   /* 1-6판 묶음: 학교 줄(sch) · 보호자 줄(gs · 우선 연락 gsP) */
    ed.orig = JSON.stringify(ed); return ed;
  }
  // C-P14 08 저장 표시: 입력이 멈추고 0.6초 뒤 저장, 0.4초 넘을 때만 '저장 중'
  nwSave(name) {
    if (typeof setTimeout === 'undefined') return; clearTimeout(this._sv1); clearTimeout(this._sv2);
    if (!String(name || '').trim()) return;
    this._sv1 = setTimeout(() => this.nwUp({ sv: 'saving' }), 400);
    this._sv2 = setTimeout(() => { clearTimeout(this._sv1); this.nwUp({ sv: 'saved', svAt: Date.now() }); }, 900);
  }
  /* 새 줄 · 학생 보조창 날짜 칸 = 날짜 입력 부품(hada-range) — 칸 편집기(ceVals)와 같은 값 모양 YYYY.MM.DD[ HH:mm] */
  nwRg(v, key, kind) {
    const d = String(v || '').replace(/\D/g, ''), D = d.length >= 8 ? d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6, 8) : '', T = kind === 'dt' && d.length >= 12 ? d.slice(8, 10) + ':' + d.slice(10, 12) : '';
    const fromRg = (x) => x && x.s ? x.s.replace(/-/g, '.') + (kind === 'dt' && x.ts ? ' ' + x.ts : '') : '';
    return { calOn: false, calOpen: false, rgOn: true, inD: 'none', rgV: JSON.stringify({ s: D, ts: T, e: '', te: '' }), rgNt: kind === 'dt' ? '0' : '1',
      rgChg: (ev) => { const x = ev && ev.detail && ev.detail.value; this.nwSet(key, fromRg(x)); },
      rgDone: (ev) => { const x = ev && ev.detail && ev.detail.value; this.nwSet(key, fromRg(x)); } };
  }
  nwBlur(key, kind) {
    const a = this.nwCur(); if (!a) return; const v = this.nwVal(a, key), msg = this.errOf(kind, v);
    const u = Object.assign({}, this.state.nwu || {}); u.err = Object.assign({}, u.err || {}); if (msg) u.err[key] = msg; else delete u.err[key]; this.setState({ nwu: u });
  }
  // C-P14 01·07 이름 칸을 떠날 때: 비었으면 안내, 같은 이름 학생이 있으면 한 번 알림
  nwNameBlur() {
    const a = this.nwCur(); if (!a) return; const nm = String(a.name || '').trim(), u = this.state.nwu || {};
    if (!nm) { this.nwUp({ nameErr: true }); return; }
    if (u.dupName === nm) return;
    const n = this.stuData().filter((x, i) => x.name === nm && x.nid !== a.nid && !(this.state.ed && !this.state.nwId && i === this.state.row)).length;
    this.nwUp({ dupName: nm, dupOpen: n > 0 });
  }
  nwOpenDup(i) {
    const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), D0 = this.stuData(), r = D0[i]; if (!r) return;
    const M0 = this.stuMenuOf(r); if (M0) { this.stuSameGo(r, M0); return; }   /* 재원 · 휴원 · 퇴원 학생은 이 메뉴 지금 탭 거르기에 안 맞아 열자마자 숨겨짐(검수 261215) — 그 학생이 속한 메뉴 주소로 이동해 엶 */
    const LX = JSON.parse(JSON.stringify(S.lx || {})); LX.add = (LX.add || []).filter((x) => x.nid !== S.nwId);
    if (typeof clearTimeout !== 'undefined') { clearTimeout(this._sv1); clearTimeout(this._sv2); }
    this.setState({ lx: LX, nwId: null, nwu: null });
    const D = this.stuData(), j = D.findIndex((x) => x.name === r.name && x.school === r.school && x.status === r.status && !x.nid);
    this.setState({ row: j, none: j < 0, aside: j >= 0, dtab: 0 });
    this.notice('새 학생을 삭제하고 ' + r.name + this.josa(r.name, '을', '를') + ' 열었습니다', before);
  }
  nwTmpOf(a) { const t = JSON.parse(JSON.stringify(a)); delete t.draft; t.nid = 't-' + Date.now().toString(36) + '-' + ((this._nseq = (this._nseq || 0) + 1)); t.at = Date.now(); return t; }
  // [저장] — 이름 필수, 번호·생년월일 꼴 확인 뒤 표에 넣음(되돌리기 10초)
  nwCommit() {
    const S = this.state, a = this.nwCur(); if (!a) return;
    const err = {}; [['sp', 'ph'], ['bd', 'bd'], ['iq', 'dt'], ['want', 'day']].concat(this.GK().map((g) => ['gp:' + g, 'ph'])).forEach(([k, kind]) => { const v = this.nwVal(a, k), m = this.errOf(kind, v); if (m) err[k] = m; });
    const nameErr = !String(a.name || '').trim();
    if (nameErr || Object.keys(err).length) { const g = Object.keys(err).find((k) => k.indexOf('gp:') === 0); this.nwUp({ nameErr, err, any: true }); if (g && !err.sp && !err.bd && !nameErr) this.nwSet('ge', g.slice(3)); { const k0 = Object.keys(err)[0]; if (k0 && !nameErr) this.setState({ ie: k0 }); }
      if (typeof setTimeout !== 'undefined' && typeof document !== 'undefined') setTimeout(() => { const el = nameErr ? document.querySelector('[data-nwname]') : document.querySelector('[data-nw] [data-err="1"]'); if (el && el.focus) el.focus(); }, 30); return; }
    if (!S.nwId && S.ed) { this.edCommit(); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})); before.add = (before.add || []).filter((x) => !x.draft);
    const LX = JSON.parse(JSON.stringify(S.lx || {})), b = LX.add.find((x) => x.nid === S.nwId), pr = this.nwPr(b);
    delete b.draft; b.name = String(b.name).trim(); if (!String(b.iq || '').trim()) b.iq = this.nowDt();   /* 판 68: 새 줄 문의 일시가 비면 서버가 지금으로 채움 — 화면도 같게(고칠 때 비우면 비운 채) */ b.pr = pr === '기타' ? (b.rel || '기타') : pr; b.pp = pr ? b.gp[pr] : ''; b.addr = String(b.addr || '').trim(); if ((b.sib || []).length) LX.sibP = this.sibSet(LX, b.nid, b.sib); delete b.sib; if (b.hold) LX.hold = Object.assign({}, LX.hold || {}, { [b.nid]: true }); delete b.hold;
    if (S.mv && typeof setTimeout !== 'undefined') { clearTimeout(this._mvT); this._mvT = setTimeout(() => this.setState({ mv: null }), 4000); }
    this.setState({ lx: LX, nwId: null, nwu: null, flashNid: b.nid, dtab: 0 });
    if (typeof setTimeout !== 'undefined') { clearTimeout(this._flT); this._flT = setTimeout(() => { if (this.state.flashNid === b.nid) this.setState({ flashNid: null }); }, 1500);
      if (typeof document !== 'undefined') setTimeout(() => this.rowShow('.tbx-row[data-fl="1"]', (r) => r.nid && r.nid === this.state.flashNid), 40); }
    this.notice(b.name + this.josa(b.name, '을', '를') + ' 추가했습니다', before);
  }
  // 고친 정보 저장: 고친 값은 LX.ed[열쇠]로 덧씌움(stuData), 되돌리기 가능
  edCommit() {
    const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null, nwu: null }); this.flash('변경된 것이 없습니다'); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), pr = this.nwPr(e);
    const o = { name: String(e.name).trim(), school: e.school, grade: e.grade, gender: e.gender, bd: e.bd, sp: e.sp, gp: e.gp, gpo: e.gpo, rel: e.rel, prK: pr, pr: pr === '기타' ? (e.rel || '기타') : pr, pp: pr ? e.gp[pr] : '', iq: e.iq, src: e.src || '', want: e.want || '', addr: String(e.addr || '').trim(), inqx: e.inqx || '', hw: String(e.hw || '').trim(), memo: String(e.memo || '').trim(), remarks: String(e.remarks || '').trim(), no: String(e.no || '').trim(), gk: !!e.gk, sch: e.sch, gs: e.gs, gsP: e.gsP };
    { let o9 = {}; try { o9 = JSON.parse(e.orig || '{}'); } catch (x9) { o9 = {}; } if (e.stp && e.stp !== o9.stp) this.stuStepSet(String(e.name).trim(), e.stp); }   /* 상담 단계 바꾸기(신규문의 · 카드 끌기) → 그 학생 상담 기록 */
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: o }); LX.sibP = this.relApply(LX, 'sibP', e.key, e.sib).sibP; if (e.noEnr) LX.hold = Object.assign({}, LX.hold || {}, { [e.key]: !!e.hold });
    this.setState({ lx: LX, ed: null, nwu: null });
    this.notice(o.name + ' 정보를 저장했습니다', before);
  }
  // [임시 저장] — 표에 넣지 않고 따로 두었다가 + 학생 추가에서 이어 씀
  nwTemp() { const S = this.state, a = this.nwCur(); if (!a) return; if (!this.nwHas(a)) { this.nwCancel(); return; } const LX = JSON.parse(JSON.stringify(S.lx || {})); LX.add = (LX.add || []).filter((x) => x.nid !== S.nwId); LX.tmp = (LX.tmp || []).concat([this.nwTmpOf(a)]); this.setState({ lx: LX, nwId: null, nwu: null, none: true, aside: false }); this.notice('임시 저장했습니다 · + 학생 추가에서 이어 쓸 수 있습니다'); }
  // [취소] — 적은 것을 버림(되돌리기로 다시 열 수 있게 임시 저장 꼴로 남김)
  nwCancel() { const S = this.state, a = this.nwCur(); if (!a) return; if (!S.nwId && S.ed) { this.setState({ ed: null, nwu: null }); return; } const LX = JSON.parse(JSON.stringify(S.lx || {})); LX.add = (LX.add || []).filter((x) => x.nid !== S.nwId); const had = this.nwHas(a), U = JSON.parse(JSON.stringify(LX)); if (had) U.tmp = (U.tmp || []).concat([this.nwTmpOf(a)]); this.setState({ lx: LX, nwId: null, nwu: null, none: true, aside: false }); if (had) this.notice('새 학생 입력을 버렸습니다', U); }
  endNew(st) {
    const S = this.state, o = Object.assign({}, st || {});
    // 고치는 중에 닫거나 다른 학생으로 가면: 저장 안 한 고침은 버리고 알림
    if (!S.nwId && S.ed) { const dirty = this.edDirty(); o.ed = null; o.nwu = null; this.setState(o); if (dirty) this.notice('수정한 정보는 저장하지 않았습니다'); return; }
    if (!S.nwId) { if (st) this.setState(o); return; }
    if (S.mv && typeof setTimeout !== 'undefined') { clearTimeout(this._mvT); this._mvT = setTimeout(() => this.setState({ mv: null }), 4000); }
    if (typeof clearTimeout !== 'undefined') { clearTimeout(this._sv1); clearTimeout(this._sv2); }
    const LX = JSON.parse(JSON.stringify(S.lx || {})), a = (LX.add || []).find((x) => x.nid === S.nwId); o.nwId = null; o.nwu = null;
    // 저장을 누르지 않고 닫으면(✕·Esc·바깥·탭 바꿈): 적은 것이 있으면 임시 저장, 없으면 그냥 닫음 — 표에는 들어가지 않음
    if (a && a.draft) { LX.add = LX.add.filter((x) => x.nid !== S.nwId); o.lx = LX; o.none = true; o.aside = false; const had = this.nwHas(a); if (had) LX.tmp = (LX.tmp || []).concat([this.nwTmpOf(a)]); this.setState(o); if (had) this.notice('임시 저장했습니다 · + 학생 추가에서 이어 쓸 수 있습니다'); return; }
    // C-P14 05: 닫으면 정렬 자리로 가며 1.5초간 연한 파랑(파랑-2)으로 칠해 어디 갔는지 알림
    if (a) o.flashNid = a.nid;
    this.setState(o);
    if (a && typeof setTimeout !== 'undefined') { clearTimeout(this._flT); this._flT = setTimeout(() => { if (this.state.flashNid === a.nid) this.setState({ flashNid: null }); }, 1500);
      if (typeof document !== 'undefined') setTimeout(() => this.rowShow('.tbx-row[data-fl="1"]', (r) => r.nid && r.nid === this.state.flashNid), 40); }
    if (a) { const U = JSON.parse(JSON.stringify(LX)); U.add = (U.add || []).filter((x) => x.nid !== a.nid); const nm = String(a.name).trim(); this.notice(nm + this.josa(nm, '을', '를') + ' 추가했습니다', U); }
  }
  nwSchool(name) {
    const S = this.state, a = this.nwCur(), nm = String(name || '').trim(), u = Object.assign({}, S.nwu || {}, { addOpen: false, addV: '', any: true }); if (!a) return;
    const edM = !S.nwId && !!S.ed, LX = JSON.parse(JSON.stringify(S.lx || {})), b = edM ? Object.assign({}, S.ed) : (LX.add || []).find((x) => x.nid === S.nwId);
    if (nm) { const all = this.SCH0.concat(LX.sch || []); if (!all.includes(nm)) LX.sch = (LX.sch || []).concat([nm]); b.school = nm; const lv = this.gradesOf(nm); if (b.grade && !lv.includes(b.grade)) b.grade = ''; }
    if (edM) this.setState({ lx: LX, ed: b, nwu: u }); else this.setState({ lx: LX, nwu: u });
  }
  // C-P14 04 학교 목록(예시) — 많이 고른 순, 같으면 목록 순
  get SCH0() { return this.schMenu().map((x) => x.name); }   /* 학생 학교 고르기 = 학교 메뉴 목록(대표 261211 ⑦) — 사용 중 먼저 */
  schMenu() { try { const L = JSON.parse(localStorage.getItem('hada-v3-schools') || '[]'); return (Array.isArray(L) ? L : []).filter((x) => x && x.name).map((x) => ({ name: x.name, level: x.level || '', inUse: x.inUse !== false })).sort((a, b) => (b.inUse ? 1 : 0) - (a.inUse ? 1 : 0)); } catch (e) { return []; } }
  schLv(sc) { const s = String(sc || '').trim(), M = this.schMenu().find((x) => x.name === s), lv = (M && M.level) || s; return /초등학교$|초$/.test(lv) ? '초' : /중학교$|중$/.test(lv) ? '중' : /고등학교$|고$/.test(lv) ? '고' : ''; }   /* 학교급 글자(초 · 중 · 고) — 학교 메뉴의 구분 먼저, 없으면 이름 끝 */
  schOptsOf(a, r) {   /* 학생 학교 · 학년 고르기 목록(표 칸 · 보조창 같은 목록) — 학교 메뉴가 없으면 null(원래대로) */
    const M = this.SCH0; if (!M.length) return null; const have = (this.stuData ? this.stuData() : []).map((x) => this.attrText(x, '학교')).filter((t, i, L) => t && L.indexOf(t) === i);
    if (a === '학교') return M.concat(have.filter((t) => !M.includes(t)));
    const sc = r ? this.attrText(r, '학교') : ''; return this.gradesOf(sc); }
  schOff(sc) { const M = this.schMenu().find((x) => x.name === sc); return !!M && !M.inUse; }
  schList() {
    const all = this.SCH0.concat((this.state.lx || {}).sch || []).filter((x, i, a) => a.indexOf(x) === i), n = {};
    this.stuData().forEach((r) => { if (r.school && !r.nid) n[r.school] = (n[r.school] || 0) + 1; });
    return all.map((x, i) => ({ x, i, c: n[x] || 0 })).sort((a, b) => b.c - a.c || a.i - b.i).map((o) => o.x);
  }
  nwFields(r, accent, cur) {
    if (!r) return [];
    const S = this.state, u = S.nwu || {}, err = u.err || {}, stC = this.stC();
    const opt = (label, on, pick, dc, k) => ({ label, on, k: k ? '1' : '0', bg: on ? '⟦값:파랑-2⟧' : '⟦값:회색-1⟧', ink: on ? accent : '⟦값:회색-8⟧', bd: on ? accent : '⟦값:회색-3⟧', wt: on ? 700 : 400, pick, dot: !!dc, dc: dc || '' });
    const base = { labD: 'block', isPair: false, isDd: false, moreOn: false, spOpen: false, isIn: false, isCh: false, hasPre: false, canAdd: false, adding: false, notAdding: true, req: false, lc: '⟦값:회색-6⟧', v: '', ph: '', in: () => {}, blur: () => {}, foc: () => {}, errOn: false, errT: '', errA: '0', bd: '⟦값:회색-3⟧', ageOn: false, age: '', opts: [], pre: [], prOn: false, prIs: false, prT: '', prPick: () => {}, prBtnOn: false, prP: 'false', prBg: '', prInk: '', prBd: '', prWt: 500, prCur: 'default', prTip: '', isRo: false, roT: '', roC: '', roN: '', roA: '· 자동', pgc: 'minmax(0,3fr) minmax(0,2fr)', secOn: false, secT: '', secBt: '0', secPt: '0', secMt: '0', isRel: false, relOpen: false, relChips: [], relList: [], relEmpty: false, relQ: '', relN: '', relIn: () => {}, relTog: () => {}, relDone: () => {}, relKey: () => {}, hintOn: false, hintT: '', im: 'numeric', hdOn: false, hdP: 'false', hdBg: '', hdX: '0', hdTog: () => {}, hdSub: '' };
    const ch = (label, key, opts, cur, dots) => { const t0 = Math.max(0, opts.indexOf(cur)); return Object.assign({}, base, { label, isCh: true, opts: opts.map((x, i) => Object.assign(opt(x, x === cur, () => { this.nwSet(key, x === cur ? '' : x); if (this.state.ie === key) this.ieCommit(); }, dots ? (stC[x] || '⟦값:회색-6⟧') : null, i === t0), { ti: i === t0 ? '0' : '-1' })) }); };
    const tx = (label, key, ph, kind) => { const v = r[key] || '', e = err[key] || '', bi = kind === 'bd' ? this.bdInfo(v) : {}; return Object.assign({}, base, { label, isIn: true, v, ph, lc: e ? '⟦값:빨강-7⟧' : '⟦값:회색-6⟧', in: (ev) => { const raw = (ev && ev.target && ev.target.value) || ''; this.nwSet(key, kind === 'ph' ? this.fmtPh(raw) : kind === 'bd' || kind === 'day' ? this.fmtBd(raw) : kind === 'dt' ? this.fmtDt(raw) : raw); }, im: kind === 'txt' ? 'text' : 'numeric', blur: () => this.nwBlur(key, kind), errOn: !!e, errT: e, errA: e ? '1' : '0', bd: e ? '⟦값:빨강-7⟧' : '⟦값:회색-3⟧', ageOn: kind === 'bd' && !!bi.age && !e, age: bi.age || '', ageR: kind === 'bd' ? 44 : 12 }, kind === 'bd' || kind === 'dt' || kind === 'day' ? (typeof customElements !== 'undefined' ? this.nwRg(v, key, kind) : this.nwCal(v, accent, key, kind, label)) : { calOn: false, calOpen: false, rgOn: false, inD: 'block' }); };
    // 학교·학년 = 한 줄 두 칸 드롭다운(대표 261208). 서로 걸러짐: 학교를 고르면 그 학교급 학년만, 학년을 먼저 고르면 그 학교급 학교만.
    const LV = (x) => ({ 초: '초등학교', 중: '중학교', 고: '고등학교' })[String(x).length === 2 && String(x)[0] === 'x' ? String(x).slice(-1) : this.schLv(x)] || '';
    const gLv = r.grade ? String(r.grade).slice(0, 1) : '', sLv = r.school ? this.schLv(r.school) : '';
    const schools = this.schList().filter((x) => !gLv || !this.schLv(x) || this.schLv(x) === gLv);
    const grades = this.gradesOf(r.school);
    const sDd = this.nwDd('school', '학교', schools.map((x) => ({ x, lv: LV(x) + (this.schOff(x) ? ' · 사용 중지' : ''), off: this.schOff(x) })), r.school, { search: true, ph: '학교 이름', empty: '학교 고르기', lv: LV(r.school), allowNew: true, hint: gLv ? r.grade + ' · ' + LV('x' + gLv) + '만 보기' : '' }, accent);
    const gDd = this.nwDd('grade', '학년', grades.map((x) => ({ x, lv: '' })), r.grade, { search: false, empty: '학년', lv: '', allowNew: false, right: true, hint: sLv ? LV(r.school) + ' 학년만' : '' }, accent);
    const sch = Object.assign({}, base, { label: '', labD: 'none', isPair: true, pair: [sDd, gDd] });
    // 보호자 연락처(대표 261208): 칩마다 번호 따로(칩을 바꾸면 그 사람 번호), 번호 있는 칩은 점. 우선 연락처는 칩 고르기와 따로 —
    // 처음 적은 번호가 저절로 우선, 칩 줄 오른쪽 [✓ 우선 연락] 버튼으로 바꿈(번호를 넣으려고 칩을 눌렀다가 우선이 바뀌지 않게).
    // 기타를 고르면 칩 바로 아래 "학생과의 관계"(고르기 + 직접 입력), 고른 관계가 칩 이름이 됨.
    const GK = this.GK(), ge = r.ge || '어머니', gp = r.gp || {}, epr = this.nwPr(r), gl = (x) => (x === '기타' && r.rel ? r.rel : x);
    const hasN = !!gp[ge], isPr = hasN && ge === epr;
    const ppC = Object.assign({}, base, { label: '보호자 연락처', lc: err['gp:' + ge] ? '⟦값:빨강-7⟧' : '⟦값:회색-6⟧', hasPre: true, pre: GK.map((x) => Object.assign(opt(gl(x), x === ge, () => this.nwSet('ge', x), gp[x] ? (x === epr ? '⟦값:파랑-7⟧' : '⟦값:회색-4⟧') : null, false), { prT: false })),
      prBtnOn: true, prP: isPr ? 'true' : 'false', prBg: isPr ? '⟦값:파랑-1⟧' : '⟦값:회색-1⟧', prInk: isPr ? '⟦값:파랑-7.2⟧' : (hasN ? '⟦값:회색-8⟧' : this.dotPal()['회색']), prBd: isPr ? '⟦값:파랑-4⟧' : '⟦값:회색-3⟧', prWt: isPr ? 700 : 500, prCur: hasN ? 'pointer' : 'default',
      prTip: isPr ? gl(ge) + ' 번호로 먼저 연락합니다(우선 연락처)' : (hasN ? gl(ge) + ' 번호를 우선 연락처로' : '번호를 적으면 우선 연락처로 정할 수 있습니다'), prPick: () => { if (hasN) this.nwSet('pr', ge); } });
    const ppI = Object.assign(tx('보호자 연락처', 'gp:' + ge, '예: 010-0000-0000', 'ph'), { v: gp[ge] || '', labD: 'none' });
    const out = [ppC];
    if (ge === '기타') { const RL = this.relList(), rDd = this.nwDd('rel', '학생과의 관계', RL.map((x) => ({ x, lv: '' })), r.rel || '', { search: true, ph: '관계 찾기·직접 입력', empty: '관계 고르기', lv: '', allowNew: true }, accent); out.push(Object.assign({}, base, { label: '', labD: 'none', isPair: true, pair: [rDd] })); }
    out.push(ppI); const pp = out;
    // 그 자리 수정(대표 261208): 보호자마다 줄 하나 — 번호 칸만, 기타는 관계 목록(고르기·직접 입력) + 번호, 우선 연락은 칩으로 고르면 바로 저장
    const gpI = (g) => Object.assign(tx(gl(g) + ' 연락처', 'gp:' + g, '예: 010-0000-0000', 'ph'), { v: gp[g] || '', labD: 'none' });
    const relD = this.nwDd('rel', '학생과의 관계', this.relList().map((x) => ({ x, lv: '' })), r.rel || '', { search: true, ph: '관계 찾기·직접 입력', empty: '관계 고르기 (예: 할머니)', lv: '', allowNew: true }, accent);
    const relP = Object.assign({}, base, { label: '', labD: 'none', isPair: true, pair: [Object.assign({}, relD, { ldD: 'none', pos: 'right:0' })], pgc: 'minmax(0,1fr)' });
    // 드롭다운(대표 261208): 성별, 우선 연락(번호 적힌 보호자만 목록에)
    const one = (d) => Object.assign({}, base, { label: '', labD: 'none', isPair: true, pair: [Object.assign({}, d, { ldD: 'none', pos: 'right:0' })], pgc: 'minmax(0,1fr)' });
    const gdF = one(this.nwDd('gender', '성별', ['여학생', '남학생'].map((x) => ({ x, lv: '' })), r.gender || '', { search: false, empty: '성별 고르기', lv: '', allowNew: false, chip: true }, accent));
    const prL = GK.filter((g) => gp[g]), prD = one(this.nwDd('pr', '우선 연락', prL.map((g) => ({ x: gl(g), lv: '' })), epr && gp[epr] ? gl(epr) : '', { search: false, empty: prL.length ? '우선 연락 고르기' : '보호자 번호를 먼저 적어 주세요', lv: '', allowNew: false }, accent));
    const prF = Object.assign({}, base, { label: '우선 연락', labD: 'none', isCh: true, opts: GK.map((x, i) => { const has = !!gp[x], on = has && x === epr; return Object.assign(opt(gl(x), on, () => { if (!has) { this.flash(gl(x) + ' 번호를 먼저 적어 주세요'); return; } this.nwSet('pr', x); if (this.state.ie === 'pr') this.ieCommit(); }, null, i === 0), { ti: i === 0 ? '0' : '-1' }, has ? {} : { ink: '⟦값:회색-6⟧', bd: '⟦값:회색-2⟧' }); }) });
    // 상태: 고르지 않음 — 등록이 없으니 신규문의, 등록을 넣으면 수강 시작일·수강 종료일로 바뀜
    const noEnr = cur ? !(cur.enr || []).length : true, hd = !!r.hold, st0 = this.stOf(cur ? cur.enr : [], hd);   /* 공용 판정 — 보류 스위치를 바꾸는 중에도 같은 규칙 */
    const stF = Object.assign({}, base, { label: '상태', isRo: true, roT: st0, roC: stC[st0] || '⟦값:회색-6⟧', roN: noEnr ? '수강등록하면 수강 시작일·수강 종료일로 저절로 바뀝니다' : '수강 탭의 수강 시작일·수강 종료일로 저절로 정해집니다', roA: noEnr ? '· 수강 전' : '· 자동' }, noEnr ? this.holdSw(hd, () => this.nwSet('hold', !hd)) : {});
    const iqH = cur ? '문의 받은 때로 수정할 수 있습니다' : '추가한 때로 채움 · 문의 받은 때로 수정할 수 있습니다', iqF = Object.assign(tx('문의 일시', 'iq', '예: 2026.12.08 14:30', 'dt'), { hintOn: !err.iq, hintT: iqH });
    const srcDd = this.nwDd('src', '문의 경로', this.srcList().map((x) => ({ x, lv: '' })), r.src || '', { search: true, ph: '경로 찾기·직접 입력', empty: '경로 고르기', lv: '', allowNew: true, chip: true }, accent), srcF = Object.assign({}, base, { label: '', labD: 'none', isPair: true, pair: [srcDd] });
    const wantF = tx('희망 시작일', 'want', '예: 2027.01.05', 'day'), adF = Object.assign(tx('주소', 'addr', '예: 봄내시 새솔로 12', 'txt'), { ageOn: false });
    const io = (x) => Object.assign({}, x, { labD: 'none', secOn: false });
    this._ieF = { school: [io(Object.assign({}, sch, { pair: [Object.assign({}, sDd, { ldD: 'none', pos: 'right:0' })], pgc: 'minmax(0,1fr)' }))], grade: [io(Object.assign({}, sch, { pair: [Object.assign({}, gDd, { ldD: 'none', pos: 'right:0' })], pgc: 'minmax(0,1fr)' }))], gender: [io(gdF)], bd: [io(tx('생년월일', 'bd', '예: 2012.03.14', 'bd'))], sp: [io(tx('학생 연락처', 'sp', '예: 010-0000-0000', 'ph'))], gp: pp.map(io), 'gp:어머니': [io(gpI('어머니'))], 'gp:아버지': [io(gpI('아버지'))], 'gp:기타': [io(relP), io(gpI('기타'))], pr: [io(prD)], iq: [io(Object.assign({}, iqF, { hintOn: false }))], src: [io(Object.assign({}, srcF, { pair: srcF.pair.map((d) => Object.assign({}, d, { ldD: 'none', pos: 'right:0' })), pgc: 'minmax(0,1fr)' }))], want: [io(wantF)], hw: [io(tx('보류 사유', 'hw', '보류한 이유를 적어 주세요', 'txt'))], memo: [io(tx('특이사항', 'memo', '특이사항을 적어 주세요', 'txt'))], addr: [io(adF)], sib: [io(this.nwSibF(r, cur, base))] };
    const sec = (x, t, first) => Object.assign({}, x, { secOn: true, secT: t, secBt: first ? '0' : '⟦값:간격-1⟧px solid ⟦값:회색-3⟧', secPt: first ? '0' : '⟦값:간격-묶음⟧px', secMt: first ? '0' : '⟦값:간격-기본⟧px' });
    return [sec(sch, '기본', true), Object.assign({}, gdF, { label: '성별', labD: 'block' }), tx('생년월일', 'bd', '예: 2012.03.14', 'bd'), stF, sec(tx('학생 연락처', 'sp', '예: 010-0000-0000', 'ph'), '연락처')].concat(pp, [sec(iqF, '문의'), srcF, wantF, sec(adF, '그 밖'), this.nwSibF(r, cur, base)]);
  }
  // 형제/자매 칸: 이어진 학생 칩(× 빼기) + [학생 찾아 넣기] → 찾기 창에서 여러 명 체크(C-P10 관계 칸 수정 중)
  nwSibF(r, cur, base) {
    const D = this.stuData().filter((x) => !x.draft), selfK = cur ? this.rowKey(cur) : (r.nid || ''), ch = r.sib || [], byK = {}; D.forEach((x) => { byK[this.rowKey(x)] = x; });
    const u = this.state.nwu || {}, open = u.sp === 'sib', q = open ? String(u.spq || '').trim() : '', lv = (x) => [x.school, x.grade].filter(Boolean).join(' ');
    const cand = D.filter((x) => this.rowKey(x) !== selfK && (!q || x.name.includes(q) || String(x.school || '').includes(q)));
    // 찾기 칸(대표 261208): 돋보기 칸에 적으면 아래로 목록, 고른 학생은 칸 아래로 쌓임(목록에서는 빠짐)
    this._sibSelf = selfK; const L2 = this.sibL2(), si = Math.min(u.spi || 0, Math.max(0, L2.length - 1)), pk = (x) => this.sibPick(x);
    return Object.assign({}, base, { label: '형제/자매', isRel: true, relOpen: open,
      relChips: ch.filter((k) => byK[k]).map((k) => ({ t: byK[k].name, lv: lv(byK[k]), aria: byK[k].name + ' 제거', rm: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); this.nwSibTog(k); } })),
      relQ: u.spq || '', relIn: (e) => this.nwUp({ sp: 'sib', spq: (e && e.target && e.target.value) || '', spi: 0 }), relOpenF: () => { if ((this.state.nwu || {}).sp !== 'sib') this.nwUp({ sp: 'sib', spi: 0 }); },
      relList: L2.map((x, i) => ({ t: x.name, lv: lv(x), on: i === si ? 'true' : 'false', bg: i === si ? '⟦값:파랑-2⟧' : 'transparent', pick: () => pk(x) })),
      relEmpty: !L2.length, relN: '', relDone: () => this.nwDdPop(false),
      relKey: (e) => this.sibKey(e) });
  }
  // 형제/자매 찾기 칸: 고를 수 있는 학생(나·이미 고른 학생 빼고, 이름·학교로 거름)
  sibL2() { const a = this.nwCur() || {}, ch = a.sib || [], u = this.state.nwu || {}, q = u.sp === 'sib' ? String(u.spq || '').trim() : '';
    return this.stuData().filter((x) => !x.draft && this.rowKey(x) !== this._sibSelf && !ch.includes(this.rowKey(x)) && (!q || x.name.includes(q) || String(x.school || '').includes(q))).slice(0, 60); }
  sibPick(x) { this.nwSibTog(this.rowKey(x)); this.nwUp({ sp: 'sib', spq: '', spi: 0 }); }
  // 정보 탭 줄(그 자리 수정, C-P10 속성 줄 · 수정 중): 줄을 누르면 값 자리에 입력 칸, 바깥을 누르거나 Enter·고르기로 저장, Esc 취소
  // 보조창 폭(대표 261208): 왼쪽 끝을 끌어 넓히기·좁히기(340 ~ 표가 480 남을 때까지, 최대 760), 두 번 누르면 기본 380, 브라우저에 기억
  // 알림톡 탭(대표 261208): 이 학생 연락처로 보낸 알림톡 기록(예시) — 최근 것이 위
  alimVals(r) {
    const nm = (r && r.name) || '', enr = !!(r && (r.enr || []).length), to = (r && this.attrText(r, '우선 연락 대상')) || '보호자';
    const L = [];
    return { alimN: L.length, alimNone: !L.length, alims: L.map(([tp, at, txt, st]) => { const ok = st === '발송 완료'; return { tp, txt, st, meta: at + ' · ' + to, sbg: ok ? '⟦값:초록-2⟧' : '⟦값:빨강-2⟧', sink: ok ? '⟦값:초록-6⟧' : '⟦값:빨강-7⟧' }; }) };
  }
  ieSecs(sel0, isNw0, edOn, ie, accent, all, part) {
    const S = this.state, fr = isNw0 ? sel0 : (edOn ? S.ed : this.edView(sel0)), err = (S.nwu || {}).err || {}, GK = this.GK();
    const FL = (isNw0 || edOn) ? (this.nwFields(fr, accent, isNw0 ? null : sel0), this._ieF || {}) : {};
    const ds = (x) => this.dtShow(x || ''), gl = (g) => (g === '기타' ? (fr.rel || '기타') : g), pr = this.nwPr(fr), gp = fr.gp || {};
    const byK = {}; (all || []).forEach((x) => { if (!x.draft) byK[this.rowKey(x)] = x; });
    const sibN = (fr.sib || []).filter((k) => byK[k]).map((k) => byK[k].name).join(', ');
    const noE = isNw0 ? true : !(sel0.enr || []).length, hd = isNw0 ? !!fr.hold : !!sel0.hold, st = this.stOf(isNw0 ? [] : sel0.enr, hd);
    const gRows = GK.map((g) => ['gp:' + g, gl(g), gp[g] || '']).concat([['pr', '우선 연락', pr && gp[pr] ? gl(pr) : '']]);
    const G = [['기본', [['school', '학교', fr.school], ['grade', '학년', fr.grade], ['gender', '성별', fr.gender], ['bd', '생년월일', ds(fr.bd)], ['addr', '주소', fr.addr], ['sib', '형제/자매', sibN], ['memo', '특이사항', fr.memo || '']]],
      ['연락처', [['sp', '학생', fr.sp]].concat(gRows)],
      ['문의', [['iq', '문의 일시', ds(fr.iq)], ['src', '문의 경로', fr.src], ['want', '희망 시작일', ds(fr.want)]].concat(!isNw0 && sel0.rq ? [['rq', '다시 문의', ds(sel0.rq)]] : []).concat(noE || part === 'inq' ? [['hold', '등록 보류', '']] : []).concat(part === 'inq' && hd ? [['hw', '보류 사유', fr.hw || '']] : [])   /* 보류를 켜면 아래 줄은 보류 사유 하나(대표 261214, 속성은 '긴 글' — prop-longtext가 main에 들어오면 선언을 그 이름으로, 지금은 한 줄 글) */]];
    const SC = isNw0 ? [] : (sel0.sch || []), mis = !isNw0 && this.stuSchMis(sel0);   /* 학적 묶음(대표 261214, 서버 판 83): 줄 = 학교 · 'YYYY.MM – 지금/YYYY.MM', 지금 학교가 맨 위 — 읽기(고치기 · 지난 학교 접힘 · [+ 지난 학교 더하기]는 다음 판) */
    if (SC.length || mis) G.splice(1, 0, ['학적', SC.slice().sort((a, b) => (a.to ? 1 : 0) - (b.to ? 1 : 0) || String(b.from).localeCompare(String(a.from))).map((x, i) => ['sch:' + i, x.school || '-', (x.from || '') + ' – ' + (x.to || '지금')]).concat(mis ? [['schmis', '학교급 어긋남', '학년은 ' + (fr.grade || '-') + ', 학교는 ' + (fr.school || '-') + ' — 학교 바꾸기']] : [])]);
    if (part === 'info') { const q = G.findIndex((g) => g[0] === '문의'); if (q >= 0) G.splice(q, 1); } else if (part === 'inq') { const q = G.findIndex((g) => g[0] === '문의'); G.splice(0, G.length, G[q]); }   /* 문의 탭 = 문의 묶음(문의일 · 경로 · 희망 시작일 · 등록 보류 스위치), 정보 탭 = 기본 · 연락처(대표 261214) — 문의 탭이 없는 상태(재원 · 퇴원 등)는 part 없이 옛 3묶음 그대로 */
    if (isNw0) G.splice(0, 3, G[1], G[2], G[0]);   /* 문의 접수(대표 261212 안 3): 새 학생은 보호자 번호 · 문의 경로가 먼저 — 통화 중에 적는 칸부터, 기본 정보는 아래 */
    // 설명은 줄 이름 옆 (?)에만(대표 261208)
    const HLP = { hold: '수강이 없는 학생만 씁니다. 켜면 신규문의에서 빠져 등록 보류로 가고, 끄면 신규문의로 돌아옵니다.', pr: '알림톡·연락을 이 보호자 번호로 먼저 발송합니다. 번호를 적은 보호자만 고를 수 있습니다.', addr: '등·하원 차량이나 우편 안내에 씁니다. 동·호수까지 적지 않아도 됩니다.', sib: '이 학원에 다니는 형제·자매를 이어 둡니다. 이름이나 학교로 찾아 추가하고, 이어 둔 학생은 서로의 정보에 함께 보입니다.' };
    const eOf = (id) => (id === 'gp' ? GK.map((g) => err['gp:' + g]).find(Boolean) : err[id]) || '';
    // 표 칸 잇기: 고른 칸(cs) · 칸 입력창(ce)이 이 학생의 같은 줄이면 그 줄을 켜고, 칸에서 치는 글자를 그대로 보여 줌
    const r0 = isNw0 ? null : sel0, cs = S.cs, ce = S.ce && !S.ce.ghost && r0 && S.ce.key === this.rowKey(r0) ? S.ce.k : null, lk = ce || (!ie && r0 && cs && cs.rk === r0.name && (!cs.key || cs.key === this.sk(r0)) ? this.cellKey(r0, cs.a) : null);
    const lkK = lk ? this.rowKey(r0) + '|' + lk : ''; if (lkK !== this._lkK) { this._lkK = lkK; if (lk && typeof requestAnimationFrame !== 'undefined' && typeof document !== 'undefined') requestAnimationFrame(() => { const el = document.querySelector('[data-ierow="' + lk + '"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }); }
    return G.map(([title, rows], gi) => ({ title, tc: accent, bt: gi ? '⟦값:간격-1⟧px solid ⟦값:회색-3⟧' : '0', pt: gi ? '⟦값:간격-묶음⟧px' : '0', rows: rows.map(([id, k, x, g]) => {
      const lkd = lk === id && ie !== id;
      const act = ie === id, ro = id === 'hold', e = eOf(id), sw = ro ? (!this.stuHoldLocked(isNw0 ? null : sel0) ? this.holdSw(hd, () => (isNw0 ? this.nwSet('hold', !hd) : this.holdSet(sel0, !hd))) : Object.assign(this.holdSw(hd, () => this.flash(this.stuHoldLockNotice())), { hdSub: this.stuHoldLockWhy() })) : null;
      const CHC = x && !act && ({ gender: '성별', src: '문의 경로' })[id], cg = CHC ? (this.optCur(CHC, x) || this.optChip(CHC, x, null)) : null;   /* 옵션 칸(성별 · 문의 경로)은 표와 같은 색 칩 + ⋯ 색 메뉴(대표 261212) */
      const o = { id, k, lkS: lkd ? 'background:⟦값:파랑-2⟧' : 'outline:0', vS: cg ? this.asChipVS(cg) : '', omOn: !!cg, om: (e) => this.asOmOpen(CHC, x, cg, e), v: x || '비어 있음', sub: id === 'bd' && x ? (this.bdInfo(fr.bd).age || '') : '', ink: x ? '⟦값:회색-9⟧' : '⟦값:회색-6⟧', view: !act && !ro, act, actS: act || ro ? '1' : '0', hiS: S.ce && S.ce.k === id && S.ce.key === this.rowKey(sel0) ? '1' : '0', fl: act ? (FL[id] || []) : [], cur: ro ? 'default' : (act ? 'default' : 'pointer'), lpt: act && !['sib'].includes(id) ? '⟦값:간격-칸여백⟧px' : '0', tip: ro ? '' : (act ? '' : '눌러서 수정'), hlpOn: !!HLP[id], hlpT: HLP[id] || '', hlpO: this.state.hlp === id && this._hlpOn === id ? '1' : '0', hlpX: this.state.hlp === id && this._hlpOn === id ? 'true' : 'false',
        hlpTog: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); this.hlpTog(id); },
        errOn: false, errT: e, hdOn: !!sw, hdP: sw ? sw.hdP : 'false', hdBg: sw ? sw.hdBg : '', hdX: sw ? sw.hdX : '0', hdSub: sw ? sw.hdSub : '', hdTog: sw ? (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); sw.hdTog(); } : () => {},
        go: (ev) => { if (ro || act || /^(sch|rq$)/.test(id)) return; if (ev && ev.target && ev.target.closest && ev.target.closest('button,input')) { if (ev.target.closest('[data-ierow] [data-ddpop]')) return; } this.ieGo(id, g); } };
      return this.ieLongIds().indexOf(id) >= 0 ? Object.assign(o, this.ieLongVals(id, k, x, act, (v) => { this.nwSet(id, v); this.ieCommit(); }, () => this.ieCancel())) : o;   /* 긴 글 줄(ieLongIds) = 여러 줄 편집기 */
    }) }));
  }
  ieLongIds() { return ['hw']; }   /* 정보 · 문의 탭 손글 줄 중 긴 글(여러 줄) 편집기로 쓰는 줄 id — 보류 사유(hw). 조립 학생이 특이사항 줄을 더하면 그 줄 id를 여기에 */
  GK() { return ['어머니', '아버지', '기타']; }
  // 기타 보호자 관계(예시) + 직접 넣은 것(학원별 기억)
  relList() { return this.optNames('보호자 관계').concat(((this.state.lx || {}).rel || [])).filter((x, i, a) => a.indexOf(x) === i); }
  // 우선 연락처: 고른 사람에게 번호가 있으면 그 사람, 없으면 번호를 처음 적은 사람(순서 기록 gpo)
  nwPr(r) { const gp = (r && r.gp) || {}; if (r && r.pr && gp[r.pr]) return r.pr; const o = ((r && r.gpo) || []).filter((x) => gp[x]); return o[0] || this.GK().find((x) => gp[x]) || ''; }
  nwVals(r, accent) {
    const off = { nwInfoOn: false, nwDupOn: false, nwDupLineOn: false, nwNameErrOn: false, nwNameErr: '0', nwLine: '⟦값:간격-1⟧px solid ⟦값:회색-2⟧', nwSvT: '', nwSvOk: false, nwSvInfo: false, nwDupL: [], nwDupT: '', nwDupLine: '', nwDupOne: false, nwFootErr: '0', nwCommit: () => {}, nwTemp: () => {}, nwCancel: () => {}, nwSaveKey: () => {} };
    const K = (e) => { if (this.nwHot(e)) return; if (e && !e.isComposing && (e.key === 'Enter' || e.key === 'Escape') && (this.state.nwu || {}).cal) { this.nwUp({ cal: null }); if (e.key === 'Escape') { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); return; } }
      if (e && this.state.ie && !e.isComposing && (e.key === 'Enter' || e.key === 'Escape')) { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); if (e.key === 'Enter') this.ieCommit(); else this.ieCancel(); return; } if (!e || e.key !== 'Enter' || e.isComposing || typeof document === 'undefined') return; if (e.preventDefault) e.preventDefault(); const L = Array.from(document.querySelectorAll('[data-nwname],[data-nwk="1"]')).filter((el) => el.offsetParent !== null); const i = L.indexOf(e.target), n = L[(i + 1) % L.length]; if (n && n.focus) n.focus(); };
    off.nwKey = K; off.nwChipKey = (e) => this.nwChipKey(e); off.nwNameBlur = () => this.nwNameBlur(); off.nwDupNo = () => this.nwUp({ dupOpen: false });
    if (!r) return off;
    const S = this.state, u = S.nwu || {}, nm = String(r.name || '').trim(), stC = this.stC(), nameErr = !!u.nameErr && !nm;
    const dl = nm ? this.stuData().map((x, i) => ({ x, i })).filter((o) => o.x.name === nm && o.x.nid !== S.nwId && !(S.ed && o.i === S.row)) : [];
    const dupOn = !!(u.dupOpen && u.dupName === nm && dl.length), lineOn = !!(!u.dupOpen && u.dupName === nm && dl.length);
    // 아래 줄: [취소] [임시 저장] [저장] — 저장을 눌러야 표에 들어감(대표 261208)
    const nErr = Object.keys(u.err || {}).length + (nameErr ? 1 : 0);
    let t = nErr ? '고칠 칸 ' + nErr + '개' : '', ok = false, info = false;
    off.nwFootErr = nErr ? '1' : '0'; off.nwCommit = () => this.nwCommit(); off.nwTemp = () => this.nwTemp(); off.nwCancel = () => this.nwCancel(); off.nwSaveKey = (e) => { this.nwHot(e); };
    return Object.assign(off, { nwInfoOn: !nm && !nameErr, nwNameErrOn: nameErr, nwNameErr: nameErr ? '1' : '0', nwLine: nameErr ? '⟦값:간격-2⟧px solid ⟦값:빨강-7⟧' : '⟦값:간격-1⟧px solid ⟦값:회색-2⟧', nwSvT: t, nwSvOk: ok, nwSvInfo: info,
      nwDupOn: dupOn, nwDupLineOn: lineOn, nwDupT: '같은 이름 학생이 ' + dl.length + '명 있습니다.', nwDupLine: '같은 이름 ' + dl.length + '명 있음 · 다른 학생으로 저장합니다', nwDupOne: dl.length === 1,
      nwDupOpen: () => { if (dl[0]) this.nwOpenDup(dl[0].i); },
      nwDupL: dl.map((o) => ({ name: o.x.name, ini: String(o.x.name).slice(0, 1), sub: [o.x.school, o.x.grade].filter(Boolean).join(' · ') || '-', st: o.x.status, sc: stC[o.x.status] || '⟦값:회색-6⟧', open: () => this.nwOpenDup(o.i) })) });
  }
  // ── 학생 서버 쓰기 길(2-3-25, 대표 261213 "다 추천대로") — 학부모 링크 · 사진 동의 · 학교(school_id). 서버 모드(?srv=1)에서만 바뀜(srvWrap), 예시 데이터(?srv=0)는 원래 그대로 ──
  //   op 이름만 약속표(hada-system 50405d1)대로 짠 길: 정확한 인자 · 답 꼴은 서버 문서(docs/화면-창구-연결.md)가 오면 '확인 필요' 줄만 고침. 서버에 실제로 부르는 시험은 아직 안 함.
  // 서버 판 70 꼴: {op:'guardianLink'|'newGuardianLink', student, branch} → {ok, link, url}(원장 · 실장 · 관리자만). 복사는 url
  //   renew = false → guardianLink, true → newGuardianLink(다시 만들기). 표 guardian_links(열쇠 = 학생 × 관)
  stuSrvGuardianLink(r, renew) {
    if (!r || !r.sid) return Promise.resolve({ ok: false, why: '서버에 있는 학생만 링크를 만듭니다' });
    return this.srvCall({ op: renew ? 'newGuardianLink' : 'guardianLink', student: r.sid, branch: this.srvBrId((r.f || {})['관']) }).then((x) => {
      const url = x.ok ? String(x.url || '') : '';
      if (x.ok && url) { try { if (navigator.clipboard) navigator.clipboard.writeText(url); } catch (e) { /* 복사 불가 */ } }
      this.notice(x.ok ? (url ? '학부모 링크를 ' + (renew ? '다시 만들어 ' : '') + '복사했습니다' : '학부모 링크를 처리했습니다 · 주소를 받지 못했습니다') : '학부모 링크 · ' + this.srvSay(x.why));
      return x; });
  }
  // 서버 판 70 꼴: edit {src:{t:'students', id, c:'photo_consent'}, value:'true'|'false', expect}(실장 이상). 끄면 서버가 사진을 지움 → 확인창에서 먼저 알리고, 저장 뒤 목록을 다시 읽음
  //   사진 올리기 길(imageUpload → PUT → imageSave)은 이번 범위 아님
  // 학생 사진 보이기(대표 261215 · 서버 docs/화면-창구-연결.md 4장 '그림'): 있으면 그 사진, 없거나 동의 꺼짐 · 불러오기 실패면 '' (카드 프로필 40 · 목록 앞 칸이 사람 아이콘으로)
  //   r.img = 이 화면에서 바로 넣은 그림(체험 · 방금 올린 것) 먼저. 서버 줄은 칸 '사진'(경로) + '사진동의'(true)가 있을 때만 imageUrl{t,id,col}로 5분 서명 주소를 받아 둠 — 화면이 그리는 줄만(이 함수를 부를 때) 부르고, 같은 줄 · 같은 경로는 만료 30초 전까지 다시 안 부름(동시 4건까지, 실패하면 1분 쉼)
  stuPhotoUrl(r) {
    if (r && r.img) return r.img;
    const C = r && r.srv, p = C && C['사진'] && C['사진'].v, ok = !!C && String((C['사진동의'] || {}).v) === 'true';
    if (!r.sid || !p || !ok) return '';
    const M = this._phC || (this._phC = {}), k = r.sid + '|' + p, e = M[k], now = Date.now();
    if (e && e.url && now < e.exp) return e.url;
    if (e && (e.pend || now < (e.retry || 0))) return '';
    if ((this._phN || 0) >= 4) return '';
    this._phN = (this._phN || 0) + 1; M[k] = { pend: true, url: '', exp: 0 };
    this.srvCall({ op: 'imageUrl', t: 'students', id: r.sid, col: 'image' }).then((x) => {
      this._phN = Math.max(0, (this._phN || 1) - 1);
      M[k] = x && x.ok && x.url ? { url: x.url, exp: Date.now() + Math.max(30, (x.expiresIn || 300) - 30) * 1000 } : { url: '', exp: 0, retry: Date.now() + 60000 };
      this.setState({ phT: Date.now() });
    });
    return '';
  }
  stuSrvPhotoConsent(r, on) {
    if (!r || !r.sid) return Promise.resolve({ ok: false, why: '서버에 있는 학생만 바꿉니다' });
    const cur = ((r.srv || {})['사진동의'] || {}).v, op = { op: 'edit', src: { t: 'students', id: r.sid, c: 'photo_consent' }, value: on ? 'true' : 'false' }; if (cur != null) op.expect = String(cur);   // expect = 학생목록 '사진동의' 현재값('true' | 'false')
    return this.srvSeq([() => this.srvCall(op)], "'" + r.name + "' · 사진 동의를 " + (on ? '켰습니다' : '껐습니다 · 사진을 지웠습니다'));
  }
  // 학교 읽기 = 학생목록 slice '학교선택'(학교 이름) 그대로(srv-stu.js srvStu).
  // 학교 목록 = 학교목록 slice(서버 판 70): 칸 이름 · 학교구분(초 · 중 · 고) · 사용 · 교육청코드 · 학교코드 — 학교 id = 줄의 row. 고르기 목록은 사용 중인 학교만(schMenu), 학년 따라 학교구분으로 거름(nwFields)
  srvSchools() {
    if (this._srvSc === undefined) { this._srvSc = null; this.srvCall({ op: 'slice', name: '학교목록' }).then((x) => { if (!x.ok) { this._srvSc = undefined; return; }
      this._srvSc = (x.rows || []).map((w) => { const C = w.cells || {}; return { id: w.row, name: this.srvT(C['이름']), level: this.srvT(C['학교구분']), use: String(this.srvT(C['사용'])) !== 'false', office: this.srvT(C['교육청코드']), code: this.srvT(C['학교코드']) }; });
      this.setState({ srvScT: Date.now() }); }); }
    return this._srvSc || null;
  }
  // 이름(+ 학년 첫 글자의 학교구분)으로 학교 줄 찾기. 같은 이름이 여럿이면 학교구분이 맞는 것
  srvSchoolFind(name, grade) {
    const nm = String(name || '').trim(), g = String(grade || '').slice(0, 1), L = (this.srvSchools() || []).filter((w) => w.name === nm);
    return L.find((w) => g && w.level === g) || (L.length === 1 ? L[0] : null) || L[0] || null;
  }
  // 학교 쓰기 = 그 id 칸 edit(서버 판 70): '학교id' + 학년이 중이면 '중학교id'(학교구분 중인 학교만) · 고면 '고등학교id'(학교구분 고인 학교만). 빈 이름 = 비움(null)
  srvSchoolPut(name, grade) {
    const nm = String(name || '').trim(), g = String(grade || '').slice(0, 1), hit = nm ? this.srvSchoolFind(nm, grade) : null;
    if (nm && !hit) { this.notice("'" + nm + "' 학교는 학교 목록에 없어 학교 칸은 저장하지 않았습니다"); return []; }
    const v = hit ? hit.id : null, out = [{ col: '학교id', c: 'school_id', val: v }];
    if (g === '중' && (!hit || hit.level === '중')) out.push({ col: '중학교id', c: 'middle_school_id', val: v });
    if (g === '고' && (!hit || hit.level === '고')) out.push({ col: '고등학교id', c: 'high_school_id', val: v });
    return out;
  }
  // 새 학교(관리자만, 권한 행동 school_register): searchSchools {query} → rows[{name, office, code, address, kind, website, registered}] → 고르면 registerSchool {found:{office, code}}.
  //   검색에 없을 때만 직접 적기 registerSchool {name, level, searched:true}. 이미 있는 학교(코드 없음)를 나이스에 잇기 = linkSchool {school, found}. 나이스 키가 없으면 서버가 거절 — 그 문구 그대로 알림
  srvSchoolNew(name, grade, after) {
    const nm = String(name || '').trim(), lv = String(grade || '').slice(0, 1);
    if (!nm) return;
    const done = (x, msg) => { if (!x.ok) { this.notice('학교 등록 · ' + this.srvSay(x.why)); return false; } this._srvSc = undefined; this.srvSchools(); this.notice(msg); if (after) after(); return true; };
    this.notice("'" + nm + "' 학교를 찾는 중…");
    this.srvCall({ op: 'searchSchools', query: nm }).then((r) => {
      if (!r.ok) { this.notice('학교 찾기 · ' + this.srvSay(r.why)); return; }
      const rows = (r.rows || []).filter((x) => x && x.code), pick = rows.find((x) => x.name === nm) || rows[0], ask = (title, body, okT, ok) => this.openConfirm({ title, bodyT: '', body, okT, warn: '', lines: [], ok: () => { ok(); return true; } }, title);
      if (!pick) { if (!/^[초중고]$/.test(lv)) { this.notice("'" + nm + "'은(는) 나이스에서 찾지 못했습니다 · 학년을 먼저 고르면 직접 적어 등록할 수 있습니다"); return; }
        ask('새 학교 직접 등록', "'" + nm + "'은(는) 나이스 검색에 없습니다. " + lv + " 학교로 직접 적어 등록합니다.", '직접 등록', () => this.srvCall({ op: 'registerSchool', name: nm, level: lv, searched: true }).then((x) => done(x, "'" + nm + "' 학교를 등록했습니다")));
        return; }
      const info = [pick.name, pick.kind, pick.address].filter(Boolean).join(' · '), own = (this.srvSchools() || []).find((w) => w.name === pick.name);
      if (pick.registered && own && !own.code) { ask('나이스에 잇기', info + ' — 이미 있는 학교를 나이스 학교에 잇습니다.', '잇기', () => this.srvCall({ op: 'linkSchool', school: own.id, found: { office: pick.office, code: pick.code } }).then((x) => done(x, "'" + pick.name + "' 학교를 나이스에 이었습니다"))); return; }
      if (pick.registered) { this._srvSc = undefined; this.srvSchools(); this.notice("'" + pick.name + "' 학교는 이미 등록돼 있습니다"); return; }
      ask('새 학교 등록', info + (rows.length > 1 ? ' (다른 ' + (rows.length - 1) + '곳은 이름을 더 적어 다시 찾기)' : '') + ' — 학교 목록에 등록합니다.', '등록', () => this.srvCall({ op: 'registerSchool', found: { office: pick.office, code: pick.code } }).then((x) => done(x, "'" + pick.name + "' 학교를 등록했습니다")));
    });
  }
  static {
    const SF = ['원장', '실장'];
    this.srvWrap({
      // 학교 고르기 = 학교목록 slice(사용 중). 아직 못 읽었으면 빈 목록
      schMenu() { return (this.srvSchools() || []).filter((w) => w.use && w.name).map((w) => ({ name: w.name, level: w.level, inUse: true })); },
      // 목록에 없는 학교: 관리자만 새 학교 찾기(searchSchools → registerSchool), 그 밖은 막음
      nwSchool(o, name) { const nm = String(name || '').trim(); if (!nm || this.srvSchoolFind(nm, '')) return o.call(this, name);
        if (this.stuRole() !== '관리자') { this.notice("'" + nm + "' 학교는 목록에 없습니다 · 새 학교는 관리자만 등록합니다"); return; }
        const g = (this.nwCur() || this.state.ed || {}).grade; this.srvSchoolNew(nm, g, () => o.call(this, name)); },
      nwDd(o, k, l, items, cur, opts, accent) { return o.call(this, k, l, items, cur, k === 'school' && this.stuRole() !== '관리자' ? Object.assign({}, opts, { allowNew: false }) : opts, accent); },
      // 보조창 머리 '더보기': 학부모 링크 · 사진 동의(서버에 있는 학생만, 원장 · 실장). 확인창 = 공용 openConfirm
      stuActions(o, s) {
        const A = o.call(this, s); if (!s || !s.sid) return A;
        const nm = s.name || '학생';
        const ask = (title, body, okT, ok, warn) => () => this.openConfirm({ title, bodyT: '', body, okT, warn: warn || '', lines: [], ok: () => { ok(); return true; } }, title);
        return A.concat([
          { id: 'glink', label: '학부모 링크 복사', tier: 'more', when: true, who: SF, flow: 'confirm', at: 'both', kd: '', go: ask('학부모 링크 복사', nm + ' 학생의 학부모 화면 링크를 복사합니다.', '링크 복사', () => this.stuSrvGuardianLink(s, false)) },
          { id: 'glink-new', label: '학부모 링크 다시 만들기', tier: 'more', when: true, who: SF, flow: 'confirm', at: 'both', kd: '', go: ask('학부모 링크 다시 만들기', nm + ' 학생의 학부모 링크를 새로 만들어 복사합니다.', '다시 만들기', () => this.stuSrvGuardianLink(s, true)) },
          { id: 'photo-off', label: '사진 동의 끄기', tier: 'more', when: true, who: SF, flow: 'confirm', at: 'both', kd: '', go: ask('사진 동의 끄기', nm + ' 학생의 사진 동의를 끕니다.', '동의 끄기', () => this.stuSrvPhotoConsent(s, false), '끄면 등록된 사진이 지워집니다.') },
          { id: 'photo-on', label: '사진 동의 켜기', tier: 'more', when: true, who: SF, flow: 'confirm', at: 'both', kd: '', go: ask('사진 동의 켜기', nm + ' 학생의 사진 동의를 켭니다.', '동의 켜기', () => this.stuSrvPhotoConsent(s, true)) },
        ]);
      },
    });
  }
  // ●학생
