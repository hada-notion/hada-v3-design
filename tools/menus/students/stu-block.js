  // ○학생 — 학생 표만 쓰는 변형: 새 학생 입력 · 일괄 추가(엑셀) · 등록→상태 · 형제 · 알림톡
  // ── 신규문의 줄을 공용 저장 hada-v3-inq에 남김(일정 통합 출처 '문의', 캘린더용 · 줄이 변할 때만 씀 · 새로 만드는 중인 줄은 뺌) ──
  //   { v:1, L:[{ id(줄 열쇠), name(학생 · 문의자), date(문의일 YYYY.MM.DD), st(상태: 신규문의 · 수강 예정), who(담당자 = 마지막 상담 담당 · 없으면 '') }] }
  stuInqMirror(D) {
    if (typeof localStorage === 'undefined') return; const n = (v) => String(v || '').split('\u2063')[0].trim();
    const L = (D || []).filter((r) => r && !r.draft && r.name && (r.status === '신규문의' || r.status === '수강 예정')).map((r) => { const m = String(this.attrText(r, '문의일') || '').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/), x = this.stuLast(r.name); return { id: String(this.rowKey(r)), name: String(r.name), date: m ? m[1] + '.' + ('0' + m[2]).slice(-2) + '.' + ('0' + m[3]).slice(-2) : '', st: r.status, who: x ? n(x.by) : '' }; }).filter((x) => x.date);
    const j = JSON.stringify({ v: 1, L }); if (j === this._inqMirJ) return; this._inqMirJ = j;
    try { if (localStorage.getItem('hada-v3-inq') !== j) localStorage.setItem('hada-v3-inq', j); } catch (e) {} }
  stuData() { const o = this.stuData1(); this.stuInqMirror(o); return o; }
  stuData1() {
    const X = this.state.lx || {}, del = X.del || {};
    const D = this.enrMix(this.stuData0());
    // 새 학생: 저장 전(draft)은 늘 맨 끝 하나 — 표·개수에는 안 들어가고 보조창에만 보임
    (X.add || []).forEach((a) => { D.push(Object.assign({}, a, { status: '신규문의', enr: [], reg: '수강 전', regCount: 0, att: '해당 없음', ex: [a.gender || '', this.bdInfo(a.bd).ymd || '', a.sp || '', a.pp || '', a.pr || '', this.dtShow(a.iq || ''), a.src || '', this.dtShow(a.want || ''), a.addr || '', ''] })); });
    this.enrMix(D.filter((r) => r.nid && !r.draft));   /* 새 학생도 등록(hada-v3-enr)으로 상태 계산 — 수강관리에서 등록하면 재원 · 수강 예정으로(261210 체험 데이터) */
    this.dupFix(D, X, (o) => ({ ex: o.ex.slice(), reg: '수강 전', regCount: 0, att: '해당 없음', enr: [], hold: false }));   /* 사본 = 새 학생 다음에도, 열쇠로 */
    // 정보 고치기 덧씌움(LX.ed[열쇠]) — 예시 학생은 처음 이름, 새 학생은 nid가 열쇠
    const ED = X.ed || {};
    return D.filter((r) => !this.isDel(r, del)).map((r) => { const o = ED[this.rowKey(r)]; if (!o) return r; const ex = (r.ex || []).slice(); ex[0] = o.gender || ''; ex[1] = this.bdInfo(o.bd).ymd || ''; ex[2] = o.sp || ''; ex[3] = o.pp || ''; ex[4] = o.pr || ''; if ('iq' in o) ex[5] = this.dtShow(o.iq); if ('addr' in o) ex[8] = o.addr || ''; if ('src' in o) ex[6] = o.src || ''; if ('want' in o) ex[7] = this.dtShow(o.want); return Object.assign({}, r, { name: o.name, school: o.school, grade: o.grade, gp: o.gp, gpo: o.gpo, rel: o.rel, pr: o.pr, ex }); }).map((r) => { const hold = this.holdOf(r); return Object.assign({}, r, { hold, status: this.stOf(r.enr, hold) }); }).map((r, i, L) => {
      // 형제/자매(대표 261208): 학생끼리 짝으로 이어 둠 — 한쪽에서 넣으면 다른 쪽에도 보임. 저장 전 새 학생은 고른 목록 그대로
      if (r.draft) return r; const K = this._sibK || (this._sibK = {}); if (i === 0) { Object.keys(K).forEach((x) => delete K[x]); L.forEach((x) => { if (!x.draft) K[this.rowKey(x)] = x; }); }
      const k = this.rowKey(r), sib = this.sibPairs().map((p) => p.split('|')).filter((p) => p.includes(k)).map((p) => (p[0] === k ? p[1] : p[0])).filter((x, j, a) => K[x] && a.indexOf(x) === j), ex = (r.ex || []).slice(); ex[9] = sib.map((x) => K[x].name).join(', ');
      return Object.assign({}, r, { sib, ex, img: (X.img || {})[k] || '' }); });
  }
  // 학생 현황(차트 탭) 명세 — 옛 학생 현황(C-S09) 지표 4 · 카드 6을 공용 차트 카드로(대표 261209 "공용 차트로 다시")
  // 날짜: 문의일 = 학생 칸, 등록 = 첫 등록일, 종료 = 모든 등록이 끝난 날(오늘까지), 재원 = 그 달 끝(이번 달은 오늘)에 등록 중
  stuLife(r) { const T = this.today(), E = (r.enr || []).filter((e) => e[1]), st = E.map((e) => e[1]).sort()[0] || '', en = E.length && E.every((e) => e[2]) ? E.map((e) => e[2]).sort().pop() : ''; return { iq: this.dParse(this.attrText(r, '문의일')) ? this.attrText(r, '문의일') : '', st: st && st <= T ? st : '', en: en && en <= T ? en : '' }; }
  stuOn(r, day) { const L = this.stuLife(r); return !!L.st && L.st <= day && (!L.en || L.en > day); }
  // 학생 현황 명세 = 선언만(대표 261211 "학생 현황 명세도 선언으로"): 카드 · 숫자 카드에 함수 없음 — 함수는 원천 student(표 줄 + 파생 칸) · fmt · tok에만. 선언 꼴 → 대시보드-공용틀 문서 4장
  stuDash() {
    const T = this.today(), life = (r) => this.stuLife(r), mOf = (d) => (d ? this.chMk(d) : ''), sg = (r) => [this.attrText(r, '학교'), this.attrText(r, '학년')].filter((v) => v && v !== '—').join(' · ');
    const mEnd = (k) => { const e = this.chMEnd(k); return e < T ? e : T; };
    const onMonths = (r) => { const L = life(r), out = []; if (!L.st) return out; let [y, m] = this.chMk(L.st).split('-').map(Number); const [ty, tm] = this.chMk(T).split('-').map(Number); for (let i = 0; i < 240 && (y < ty || (y === ty && m <= tm)); i++) { const k = y + '-' + String(m).padStart(2, '0'); if (this.stuOn(r, mEnd(k))) out.push(k); m++; if (m > 12) { m = 1; y++; } } return out; };
    const src = { student: { t: '학생', unit: '명', tbl: true, rows: (data) => data || [], cols: [
      { n: '이름', k: 'text', get: (r) => r.name || this.nwPh() }, { n: '상태', k: 'opt', get: (r) => r.status }, { n: '학교', k: 'opt', get: (r) => this.attrText(r, '학교') }, { n: '학년', k: 'opt', get: (r) => this.attrText(r, '학년') }, { n: '학교 · 학년', k: 'text', get: (r) => sg(r) || '학교 · 학년 없음' },
      { n: '문의일', k: 'date', get: (r) => life(r).iq }, { n: '수강 시작', k: 'date', get: (r) => life(r).st }, { n: '종료', k: 'date', get: (r) => life(r).en }, { n: '예정 시작일', k: 'date', get: (r) => (r.enr || []).map((e) => e[1]).filter(Boolean).sort()[0] || '' },
      { n: '문의 달', k: 'date', get: (r) => mOf(life(r).iq) }, { n: '시작 달', k: 'date', get: (r) => mOf(life(r).st) }, { n: '종료 달', k: 'date', get: (r) => mOf(life(r).en) },
      { n: '재원 달', k: 'date', get: onMonths }, { n: '지난달 말 재원', k: 'flag', get: (r) => this.stuOn(r, this.chMEnd(this.chMonths(2)[0])) },
      { n: '수강 중 클래스', k: 'opt', get: (r) => (r.enr || []).filter((e) => this.enrSt(e) === '수강 중').map((e) => e[0]) }] } };
    const fmt = { md: (d) => (this.dParse(d) ? (d === T ? '오늘' : (+d.slice(5, 7)) + '/' + (+d.slice(8, 10))) : '') }, tok = { thisM: () => this.chMonths(2)[1], lastM: () => this.chMonths(2)[0] };
    const cnt = (where) => ({ src: 'student', where, agg: 'count' });
    const lst = (id, st, dayCol, dh, bw) => ({ id, type: 'list', grp: 0, t: '', src: 'student', where: { 상태: st }, sort: ['-' + dayCol], sub: '{n}명 · 최근 순', more: st, none: st + ' 학생이 없습니다',
      line: { t: '{이름}', s: '{학교 · 학년}', b: bw + ' {' + dayCol + '|md}', dot: '#8DABE8', rules: [{ when: { [dayCol]: '' }, set: { b: '' } }] },
      cols: [{ h: '이름', col: '이름' }, { h: '학교', col: '학교' }, { h: '학년', col: '학년', w: '64px' }, { h: dh, col: dayCol, fmt: 'md', w: '72px' }] });
    return { months: 6, periods: [6, 12], grid: { cols: 4, gap: 16, kpi: '1.3fr 1fr 1fr 1fr', cardH: 300 }, unit: '명', tabL: '학생 현황', groups: ['인원 추이', '구성'], src, fmt, tok,
      kpi: [
        { t: '현 재원생', drill: true, now: cnt({ 상태: '재원' }), prev: cnt({ '지난달 말 재원': true }) },
        { t: '이번 달 신규문의', drill: true, now: cnt({ '문의 달': '$thisM' }), prev: cnt({ '문의 달': '$lastM' }) },
        { t: '이번 달 수강 시작', drill: true, now: cnt({ '시작 달': '$thisM' }), prev: cnt({ '시작 달': '$lastM' }) },
        { t: '이번 달 종료', drill: true, now: cnt({ '종료 달': '$thisM' }), prev: cnt({ '종료 달': '$lastM' }) }],
      cards: [
        { id: 'c1', grp: 1, span: 2, t: '월별 재원생 수', sub: '월말 기준 · 명', dX: true, kinds: ['line', 'bar'], kind: 'line', src: 'student', pts: { x: '재원 달' } },
        { id: 'c2', grp: 1, span: 2, t: '월별 신규문의 · 수강 시작 · 종료', sub: '건수 · 명', dX: true, ss: ['신규문의', '수강 시작', '종료'], cols: [3, 2, 1], kinds: ['line', 'bar'], kind: 'line', src: 'student', pts: [{ x: '문의 달', s: '신규문의' }, { x: '시작 달', s: '수강 시작' }, { x: '종료 달', s: '종료' }] },
        { id: 'c6', grp: 1, span: 4, t: '월별 순증', sub: '수강 시작 − 종료 · 명', dX: true, pn: true, kinds: ['bar', 'line'], kind: 'bar', src: 'student', pts: [{ x: '시작 달', s: '수강 시작', w: 1 }, { x: '종료 달', s: '종료', w: -1 }] },
        { id: 'c3', grp: 2, t: '학교별 학생수', sub: '현 재원생 · 명', x: '학교', src: 'student', where: { 상태: '재원' }, kinds: ['pie', 'hbar'], kind: 'pie', mode: 'rand' },
        { id: 'c4', grp: 2, t: '학년별 학생수', sub: '현 재원생 · 명', x: '학년', src: 'student', where: { 상태: '재원' }, kinds: ['bar', 'pie'], kind: 'bar' },
        { id: 'c5', grp: 2, span: 2, t: '클래스별 학생수', sub: '한 학생이 여러 반을 다니면 각 반에 셈 · 명', x: '클래스', src: 'student', where: { 상태: '재원' }, kinds: ['hbar', 'bar'], kind: 'hbar', pts: { x: '수강 중 클래스' } },
        Object.assign(lst('l1', '신규문의', '문의일', '문의일', '문의'), { t: '최근 신규문의' }),
        Object.assign(lst('l2', '수강 예정', '예정 시작일', '시작일', '시작'), { t: '수강 예정' }),
        Object.assign(lst('l3', '수강 보류', '문의일', '문의일', '문의'), { t: '수강 보류' }),
        { id: 'c7', grp: 2, off: true, t: '성별 학생수', sub: '현 재원생 · 명', x: '성별', src: 'student', where: { 상태: '재원' }, kinds: ['pie', 'bar'], kind: 'pie', mode: 'rand' }] };
  }
  // 학생 명세(공용 표가 읽는 값 — 이 화면이 표에 주는 것은 여기 한 곳). 열 종류: text · date · sel · num
  SPEC1() { return this._spec1 || (this._spec1 = {
    noun: '학생', unit: '명', tn: '이름', aside: { label: '학생 상세 서랍', tabs: () => this.stuTabs(), em: (r, c, tab) => this.stuEm(r, tab), vals: (v, c) => this.stuAside(v, c), head: (r, c) => this.stuHead(c.v), foot: (c) => this.stuFoot(c.v),
      blocks: (r, c) => ({ secs: c.isNw0 || !(c.dtab || 0) ? this.ieSecs(c.sel0, c.isNw0, c.edOn, c.ie, c.accent, c.all) : null }),
      page: { blocks: (r, c, tab) => (tab === '정보' ? { form: this.stuPageForm(r) } : { secs: null }), head: (r, c) => Object.assign({}, this.stuHead(c.v), { actions: [{ label: '상담 남기기', primary: true, go: () => { try { parent.postMessage({ hada: 1, go: 'cnstd', rs: 3, ss: 5, sync: {} }, '*'); } catch (e) {} } }] }), kind: '학생', rows: () => this.SPEC1().rows(), sub: (r) => (r.status === '퇴원' ? '퇴원생' : r.status === '신규문의' || r.status === '수강 예정' ? '신규문의' : '재원생'), tabs: () => this.stuPageTabs(), em: (r, c, tab) => this.stuPageEm(r, tab), wide: ['수강', '수업', '성적', '상담', '재무', '기록'] } },   /* 개별 페이지(대표 261211): 탭 9 · 표·목록 탭은 넓게 · 기본 정보 · 메모는 가운데 좁게 */   // 보조창 = 공용 틀(asideMake) + 학생 값
    tabs: [
      { label: '재원생', status: '재원', color: '#1E6B3A', empty: { how: '신규문의 학생을 수강등록하면 여기로 옵니다', go: [{ tab: '신규문의', label: '최근 문의 학생 수강등록하러 가기' }, { tab: '수강 보류', label: '보류 학생 수강등록하러 가기' }] } },
      { label: '신규문의', status: '신규문의', color: '#2349A3', empty: { add: true } },
      { label: '수강 예정', status: '수강 예정', color: '#2349A3', empty: { how: '신규문의 학생의 상태를 수강 예정으로 변경하면 여기로 옵니다', go: [{ tab: '신규문의', label: '최근 문의 학생 보러 가기' }] } },
      { label: '수강 보류', status: '수강 보류', color: '#8A4A0B', empty: { how: '줄 메뉴 [수강 보류로 이동]로 옵니다', go: [{ tab: '신규문의', label: '최근 문의 학생 보러 가기' }] } },
      { label: '퇴원', status: '퇴원', color: '#6B6962', empty: { how: '재원생을 퇴원 처리하면 여기로 옵니다', go: [{ tab: '재원생', label: '재원생 보러 가기' }] } }],
    list: { pre: '' },   /* 목록: 앞 칸은 처음엔 비움(생년월일이 앞에 오지 않게) — 보기 설정에서 고름, 상태는 오른쪽 배지 */
    manual: { label: '학생 매뉴얼', at: [8, 1] },   // 화면 매뉴얼(지금은 매뉴얼 > 매일 하는 일 — 메뉴별 매뉴얼이 생기면 그 자리로)
    chartTab: '학생 현황', chartNote: '학생 현황 차트 화면(C-S09)이 이 탭에 연결됩니다.', chart: { x: '학년' }, dash: this.stuDash(),   /* 차트 탭 = 현황(지표 · 카드 여러 장) */   /* 차트 보기 처음 값(X · Y · 나누기 · 모양) */
    addTip: '신규문의 탭에서 추가합니다', mvText: '신규문의 탭으로 이동해 추가합니다', cardNote: '사진 대신 학년 색 띠 표지 · 최소 폭을 지키며 열 수가 맞춰짐',
    rows: () => this.stuData(),   // 줄 데이터(지금은 예시 + 브라우저 저장)
    // 표가 부르는 화면 전용 동작(줄 고치기 · 새 학생 · 일괄 추가 · 고르기 목록)
    hooks: {
      newRow: () => ({ school: '', grade: '', gender: '', bd: '', sp: '', gp: {}, gpo: [], ge: '어머니', pr: '', iq: this.nowDt(), src: '', want: '', addr: '', hold: false, sib: [] }),   /* 새 학생 기본값 */ endNew: (...a) => this.endNew(...a), imgSet: (r, u) => this.stuImg(r, u), edBuild: (...a) => this.edBuild(...a), GK: (...a) => this.GK(...a), edCommit: (...a) => this.edCommit(...a), amBkKd: (...a) => this.amBkKd(...a), bkOpen: (...a) => this.bkOpen(...a), nwVals: (...a) => this.nwVals(...a), nwSchool: (...a) => this.nwSchool(...a), relList: (...a) => this.relList(...a), srcList: (...a) => this.srcList(...a), sibL2: (...a) => this.sibL2(...a), sibPick: (...a) => this.sibPick(...a), bkVals: (...a) => this.bkVals(...a) },
    // 인쇄: 민감 열(경고) · 상세 카드 부제 · 상세 카드 묶음(고를 수 있는 상자 boxes)
    print: {
      sens: /연락처|주소|우선 연락/, warn: '연락처·학부모 정보가 종이에 그대로 찍힙니다. 인쇄한 종이는 보관·폐기에 주의하세요.',
      sub: (d) => [d.school, d.grade, d.status],
      boxes: [['info', '기본 정보'], ['contact', '연락처 · 학부모'], ['att', '출결'], ['score', '성적'], ['counsel', '상담 이력'], ['memo', '메모']],
      detail: (d, on) => { const secs = [];
        if (on.info) secs.push({ title: '기본 정보', rows: [{ k: '학교·학년', v: [d.school, d.grade].filter(Boolean).join(' · ') || '-' }, { k: '수강 클래스', v: d.reg || '-' }, { k: '시작일', v: this.attrText(d, '희망 시작일') || '-' }] });
        if (on.contact) secs.push({ title: '연락처 · 학부모', rows: [{ k: '학생', v: this.attrText(d, '학생 연락처') || '-' }, { k: '보호자', v: [this.attrText(d, '우선 연락 대상'), this.attrText(d, '보호자 연락처')].filter(Boolean).join(' · ') || '-' }] });
        if (on.att) secs.push({ title: '출결 (최근 4주)', rows: [{ k: '이번 주', v: d.att || '-' }, { k: '이번 달', v: '출석 11 · 결석 1 · 지각 0' }] });
        if (on.score) secs.push({ title: '성적', rows: [{ k: '최근 시험', v: '중간고사 · 수학 88 · 영어 91' }, { k: '변화', v: '지난 시험보다 수학 +4' }] });
        if (on.counsel) secs.push({ title: '상담 이력', rows: [{ k: '11.18', v: '진로 상담' }, { k: '10.07', v: '학부모 상담 — 시험 대비 일정 조율' }] });
        if (on.memo) secs.push({ title: '메모', rows: [{ k: '', v: '시험 주간에는 수업을 하루 앞당기는 방안 협의 중' }] });
        return secs; } },
    // 줄 메뉴에 더하는 줄(열기 · 복제 · 삭제는 표 공통): 등록이 없는 학생만 수강 보류로 옮기기 / 되돌리기
    rowAct: (act, names, LX, D, who, R) => { if (act !== 'hold' && act !== 'unhold') return null;
      LX.hold = LX.hold || {}; (R || []).forEach((r) => { if (!(r.enr || []).length) LX.hold[this.rowKey(r)] = act === 'hold'; });
      return who + (act === 'hold' ? ' · 수강 보류로 이동했습니다' : ' · 신규문의로 되돌렸습니다'); },
    rowMenu: (r, go) => { const held = r.status === '수강 보류'; return (r.enr || []).length ? [] : [{ label: held ? '신규문의로 되돌리기' : '수강 보류로 이동', sub: '', d: held ? 'M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3' : 'M10 4H6v16h4zM18 4h-4v16h4z', pick: go(held ? 'unhold' : 'hold') }]; },
    // 열: 이름 · 종류 · 값(get: 줄 r, 덧붙은 값 e = extra) · 저장 열쇠(key, 없으면 표에서 못 고침)
    extra: (r) => r.ex || this.stuEx(r.name),
    cover: (r) => this.gradeC()[r.grade],   // 카드 표지 색 = 학년 색
    cols: [
      { name: '학교', type: 'sel', ref: true, get: (r) => r.school, key: 'school', ph: '학교 이름' },
      { name: '학년', type: 'sel', ref: true, get: (r) => r.grade, key: 'grade' },
      { name: '성별', type: 'sel', get: (r, e) => e[0], key: 'gender' },
      { name: '생년월일', type: 'date', get: (r, e) => e[1], key: 'bd', ph: '예: 2012.03.14' },
      { name: '상태', type: 'sel', get: (r) => r.status, badge: true, optChip: (v) => ({ '재원': ['#DDF1E3', '#1E6B3A'], '신규문의': ['#E1EAFB', '#2349A3'], '수강 예정': ['#E1EAFB', '#2349A3'], '수강 보류': ['#FADEC9', '#8A4A0B'], '퇴원': ['#E3E2E0', '#5A5955'] }[v] || null) },   /* 상태 점 색과 같은 칩 색 → 차트도 이 색(속성색) */
      { name: '학생 연락처', get: (r, e) => e[2], key: 'sp', ph: '예: 010-0000-0000', cardPre: '학생' },
      { name: '보호자 연락처', get: (r, e) => e[3], cardPre: '보호자' },
      { name: '우선 연락 대상', type: 'sel', get: (r, e) => e[4], key: 'pr', noOpts: '보호자 번호를 먼저 적어 주세요(보조창 연락처)' },
      { name: '문의일', type: 'date', get: (r, e) => e[5], key: 'iq', ph: '예: 2026.12.08 14:30' },
      { name: '문의 경로', type: 'sel', get: (r, e) => e[6], key: 'src', noGroup: true, chip: (r) => this.optColOf('문의 경로', r.src) || ['#EFEEEB', '#4A4842'], ph: '경로 찾기·직접 입력' },
      { name: '희망 시작일', type: 'date', get: (r, e) => e[7], key: 'want', ph: '예: 2027.01.05' },
      { name: '주소', get: (r, e) => e[8], key: 'addr', ph: '예: 봄내시 새솔로 12' },
      { name: '형제/자매', type: 'sel', get: (r, e) => e[9], noGroup: true },
      { name: '사진', type: 'img', get: (r) => r.img || '', key: 'img' }],
    cardImg: '사진', icon: { '성격': '자동', '근거': '이름' }   /* 카드 표지 = 사진(없으면 학년 색) · 아이콘 = 이름 첫 글자(변경하지 않음) */
  }); }
  /* 학생 메뉴 5칸(대표 261211 메뉴 4판): 한 학생 DB를 메뉴마다 다르게 보임 — 학생 추가 [3,0] · 신규문의 [3,1] · 재원생 [3,2](기본) · 퇴원생 [3,3] · 학생현황 [3,4]. 데이터 · 저장은 하나(hada-v3-screen-stu), 메뉴마다 탭 · 처음 보기 · 덧붙는 열만 다름 */
  SPEC() { const k = this.state && this.state.ss != null ? this.state.ss : 2; if (this._spec && this._speck === k) return this._spec; if (this._speck !== undefined && this.state && this.state.stab) this.state.stab = 0;   /* 메뉴를 옮기면 탭 번호는 처음으로(탭 수가 달라 번호가 범위를 넘지 않게) */
    this._speck = k; return (this._spec = this.stuMenuSpec(k, this.SPEC1())); }
  stuMenuSpec(k, B) {
    if (![0, 1, 2, 3, 4].includes(k)) return B;
    const X5 = { name: '상담 단계', type: 'sel', get: (r) => this.stuStep(r), key: 'stp', opts: ['전화 상담', '방문 상담', '오리엔테이션'], chip: (r) => this.stuStepC()[this.stuStep(r)] || ['#EFEEEB', '#4A4842'], ph: '단계 고르기', noGroup: false, calNo: true };
    const keep = (L) => B.tabs.filter((t) => L.includes(t.status)), N = (o) => Object.assign({}, B, o), X1 = { name: '문의 내용', type: 'text', get: (r) => r.inqx || this.stuInqText(r), key: 'inqx', ph: '문의 내용 · 상담 내용', calNo: true },
      X3 = [{ name: '퇴원일', type: 'date', get: (r) => this.stuLeaveDay(r), ph: '수강 종료일 중 가장 늦은 날' }, { name: '퇴원 사유', type: 'sel', get: (r) => r.lw || '', key: 'lw', opts: ['이사', '학교 · 학원 변경', '진학 · 졸업', '비용', '학습 성과 만족', '시간 · 일정', '기타'], ph: '퇴원 사유 고르기' }],
      C = (names, extra) => names.map((n) => (B.cols || []).concat(extra || []).find((c) => c.name === n)).filter(Boolean), T = (L, cols) => L.map((t) => Object.assign({}, t, { cols }));   /* 메뉴마다 처음 보이는 열(탭의 열 목록) */
    if (k === 2) return N({ tabs: keep(['재원', '수강 보류']).map((t) => Object.assign({}, t, { cols: C(['학교', '학년', '상태', '학생 연락처', '보호자 연락처', '성별', '생년월일', '문의일', '문의 경로', '희망 시작일', '주소', '형제/자매', '우선 연락 대상', '사진']), empty: { how: t.status === '재원' ? '학생 › 신규문의에서 수강등록하면 여기로 옵니다' : '줄 메뉴 [수강 보류로 이동]로 옵니다' } })), chartTab: undefined, dash: undefined, noAll: true, stChips: { vals: ['재원', '수강 보류'], now: ['재원'], view: '재원생', label: '상태' }, noAdd: '학생 추가는 학생 › 신규문의의 + 학생 추가에서 합니다' });   /* 재원생 = 표 하나 + 상태 칩(재원 켜 둠 · 수강 보류는 칩으로 켬) — 공용 표 stChips(R1, 대표 261211). 수강 예정은 신규문의 오리엔테이션 단계로 흡수 */
    if (k === 1) return N({ chartTab: '문의 현황', chartNote: '신규문의 현황 대시보드', dash: this.stuInqDash(), strip: this.stuInqStrip(), tabs: T(keep(['신규문의']).map((t) => Object.assign({}, t, { rows: () => this.stuByStatus(['신규문의', '수강 예정']) })), C(['문의일', '문의 경로', '학교', '학년', '상태', '상담 단계', '학생 연락처', '보호자 연락처', '희망 시작일', '문의 내용'], [X1, X5])), view: 0, noAll: false, group: ['상담 단계'], groupDays: '문의일',
      feed: { at: '문의일', body: '문의 내용' }, cal: { '날짜': '문의일', view: 2 }, xcols: (B.xcols || []).concat([X1, X5]) });
    if (k === 3) return N({ tabs: T(keep(['퇴원']).map((t) => Object.assign({}, t, { label: '퇴원생' })), C(['퇴원일', '퇴원 사유', '학교', '학년', '학생 연락처', '보호자 연락처', '문의 경로'], X3)), view: 0, chartTab: undefined, dash: undefined, noAll: true, noAdd: '퇴원 처리는 재원생에서 합니다',
      cal: { '날짜': '퇴원일', view: 2 }, xcols: (B.xcols || []).concat(X3) });
    if (k === 4) return N({ tabs: [], view: 0, noAll: false, noAdd: '학생 추가는 학생 › 신규문의의 + 학생 추가에서 합니다' });
    return N({ tabs: [{ label: '최근 한 달', status: '', color: '#2349A3', rows: () => this.stuRecent(30), empty: { add: true }, cols: C(['문의일', '상태', '학교', '학년', '학생 연락처', '보호자 연락처', '문의 경로']) }], view: 2, chartTab: undefined, dash: undefined, noAll: false });
  }
  // 신규문의 현황(대표 261211): 깔때기(전화 상담 → 방문 상담 → 오리엔테이션 → 등록) + 오래 걸린 문의 — 학생 현황과 같은 원천 student에 '진행 단계' 칸만 더함
  stuInqDash() {
    const B = this.stuDash(), src = Object.assign({}, B.src), S0 = src.student, ST = ['전화 상담', '방문 상담', '오리엔테이션', '등록'];
    src.student = Object.assign({}, S0, { cols: S0.cols.concat([{ n: '진행 단계', k: 'opt', get: (r) => (r.status === '신규문의' || r.status === '수강 예정' ? this.stuStep(r) : (r.status === '재원' || r.status === '수강 보류' || r.status === '퇴원') ? '등록' : '') }, { n: '문의 중', k: 'opt', get: (r) => (r.status === '신규문의' || r.status === '수강 예정' ? '문의 중' : '') }]) });
    const cnt = (where) => ({ src: 'student', where, agg: 'count' });
    return { periods: [], grid: { cols: 4, gap: 16, kpi: '1.3fr 1fr 1fr 1fr', cardH: 300 }, months: 6, groups: [], tabL: '문의 현황', unit: '명', src, fmt: B.fmt, tok: B.tok,
      kpi: [{ t: '문의 중', drill: true, now: cnt({ '문의 중': '문의 중' }), sub: '신규문의 + 수강 예정', subZero: '문의 중인 학생 없음' },
        { t: '이번 달 신규문의', drill: true, now: cnt({ '문의 달': '$thisM' }), prev: cnt({ '문의 달': '$lastM' }) },
        { t: '이번 달 수강 시작', drill: true, now: cnt({ '시작 달': '$thisM' }), prev: cnt({ '시작 달': '$lastM' }) },
        { t: '오리엔테이션', drill: true, now: cnt({ '진행 단계': '오리엔테이션' }), sub: '등록 바로 앞 단계', subZero: '오리엔테이션 없음' }],
      cards: [
        { id: 'q1', type: 'funnel', grp: 0, span: 2, t: '문의 → 등록 깔때기', sub: '{n}명이 문의함', none: '문의가 없습니다', src: 'student', col: '진행 단계', stages: ST },
        { id: 'q2', type: 'list', grp: 0, span: 2, t: '오래된 문의', sub: '{n}명 · 문의일이 오래된 순', none: '문의 중인 학생이 없습니다', src: 'student', where: { '문의 중': '문의 중' }, sort: ['문의일'], line: { t: '{이름}', s: '{학교 · 학년}', b: '{문의일|md}', dot: '#8DABE8' }, cols: [{ h: '이름', col: '이름' }, { h: '학교', col: '학교' }, { h: '문의일', col: '문의일', fmt: 'md', w: '72px' }] }] };
  }
  stuInqStrip() {
    const D = this.stuInqDash();
    return Object.assign({}, D, { cards: [], kpi: [Object.assign({}, D.kpi[0], { sub: '신규문의 + 수강 예정' }), Object.assign({}, D.kpi[3], { hit: { col: '상담 단계', val: '오리엔테이션' }, sub: '등록 바로 앞 단계 · 누르면 거릅니다' })] });
  }
  stuStepC() { return { '전화 상담': this.recPal('노랑'), '방문 상담': this.recPal('초록'), '오리엔테이션': this.recPal('보라') }; }
  stuLast(nm) { const n = (v) => String(v || '').split('\u2063')[0].trim(); return this.recL().filter((x) => this.recIsC(x) && x.st !== '취소' && n((x.stu || [])[0]) === nm).sort((a, b) => String(b.at).localeCompare(String(a.at)))[0] || null; }
  stuStep(r) { const x = this.stuLast(r.name); return x ? (x.step === '등록예정' ? '오리엔테이션' : (x.step || '전화 상담')) : (r.status === '수강 예정' ? '오리엔테이션' : ''); }   /* 신규문의 단계 = 그 학생 가장 최근 상담의 단계(없으면 빈칸) */
  stuStepSet(nm, v) { const L = this.recL(), x0 = this.stuLast(nm), x = x0 && L.find((y) => y.id === x0.id);
    if (x && !String(x.md || '').trim()) { x.step = v; this.recTouch(x); } else { const d = new Date(), p = (k) => String(k).padStart(2, '0'); d.setHours(d.getHours() + 1); L.push(this.recTouch({ id: this.recNewId(), kind: '상담', sub: '학생 상담', at: d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':00', st: '예정', stu: [nm], who: '', how: '', by: '', md: '', step: v }, true)); }   /* 아직 안 쓴 최근 상담이면 그 단계를 바꿈 · 이미 쓴 상담이면 새 상담(예정)을 그 단계로 만듦 */
    this.recSave(L); }
  stuInqText(r) { let L = []; try { L = (JSON.parse(localStorage.getItem('hada-v3-rec') || 'null') || {}).L || []; } catch (e) { L = []; } const nm = r.name, M = L.filter((x) => x && x.kind === '상담' && (x.stu || []).includes(nm) && String(x.md || '').trim()).sort((a, b) => String(b.at).localeCompare(String(a.at)))[0];
    if (M) return String(M.md).replace(/[#*_>`-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 120); const ex = r.ex || this.stuEx(r.name) || []; return [ex[6] ? ex[6] + ' 경유 문의' : '문의', ex[7] ? '희망 시작 ' + ex[7] : ''].filter(Boolean).join(' · '); }
  stuLeaveDay(r) { let m = ''; (r.enr || []).forEach((e) => { if (e[2] && String(e[2]) > m) m = String(e[2]); }); return m.replace(/-/g, '.'); }
  stuByStatus(L) { const o = (r) => L.indexOf(r.status); return this.SPEC1().rows().filter((r) => o(r) >= 0).sort((a, b) => o(a) - o(b)); }   /* 지정한 상태들의 학생(상태 순서대로) — 탭 하나에 여러 상태를 담을 때 */
  stuRecent(n) { const t = Date.now() - n * 86400000; return this.SPEC1().rows().filter((r) => { const ex = r.ex || this.stuEx(r.name) || [], d = this.dParse(ex[5]); return d && d.getTime() >= t; }); }
  stuImg(r, u) { const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), k = this.rowKey(r); LX.img = Object.assign({}, LX.img || {});   /* 학생 사진 넣기 · 빼기(공용 표 hooks.imgSet) */
    if (u) LX.img[k] = u; else delete LX.img[k]; this.setState({ lx: LX, mm: null }); this.notice((r.name || '학생') + ' 사진을 ' + (u ? (r.img ? '변경했습니다' : '업로드했습니다') : '뺐습니다'), before); }
  // 학생 보조창 안: 머리(이름 · 상태 · 학교 · 학년) · 탭(정보 · 기록 · 등록 · 알림톡) · 새 학생 입력 — boardVals에서 옮김
  stuAside(v, c) { const { S, all, sel0, isNw0, isNw, isEd, fr, edOn, ie, dtab, accent, stC } = c;
    const ceNm = S.ce && !S.ce.ghost && S.ce.k === 'name' && S.ce.key === this.rowKey(sel0) ? String(S.cv || '') : null;   // 표 이름 칸에서 치는 동안 보조창 머리 이름도 같이
    v.sel = Object.assign({}, sel0, ceNm != null ? { name: ceNm || sel0.name } : {}, { sink: stC[sel0.status] || '#6B6962', sbg: ({ '재원': '#DDF1E3', '신규문의': '#E1EAFB', '수강 예정': '#E1EAFB', '수강 보류': '#FDEBD9', '퇴원': '#EFEEEB' })[sel0.status] || '#EFEEEB', sub: [sel0.school, sel0.grade].filter(Boolean).join(' · ') || '-', phone: this.attrText(sel0, '학생 연락처') || '-' });
    const tn = this.stuTabs()[dtab || 0]; v.showInfo = isNw0 || tn === '정보'; const pgRec = !!c.pg && tn === '기록'; v.showMemo = !isNw && tn === '기록' && !pgRec; v.showReg = false; v.showOther = false; v.otherLabel = ''; v.showAlim = !isNw && tn === '기록' && !pgRec; Object.assign(v, this.alimVals(sel0));   /* 수강 · 출결 · 진도 = 공용 끼워 넣는 보기(stuEm) */
    // 정보 탭 속성 묶음 = 명세 aside.blocks(ieSecs) — 공용 속성 묶음 부품
    { const nm = ie === 'name'; Object.assign(v, { nmView: !nm, nmAct: nm, nmV: nm && S.ed ? S.ed.name : '', nmGo: () => this.ieGo('name') }); }
    // 메모 탭: 남긴 메모(최근 위), 아래 칸에 쓰고 [메모 남기기]·Ctrl+Enter — 브라우저 저장
    { const key = this.rowKey(sel0) || sel0.name, X = (S.lx || {}).memo || {}, L = (X[key] || this.memoEx(sel0.k0 || sel0.name)).slice().sort((a, b) => b.at - a.at), md = S.memoDraft || '';
      const fmt = (t) => { const d = new Date(t), h = d.getHours(), p = (x) => String(x).padStart(2, '0'); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + ':' + p(d.getMinutes()); };
      const add = () => { const t = String(this.state.memoDraft || '').trim(); if (!t) return; const LX = JSON.parse(JSON.stringify(this.state.lx || {})); LX.memo = LX.memo || {}; LX.memo[key] = (LX.memo[key] || this.memoEx(sel0.k0 || sel0.name)).concat([{ t, at: Date.now(), who: '나' }]); this.setState({ lx: LX, memoDraft: '' }); this.flash('기록을 남겼습니다'); };
      Object.assign(v, { memos: L.map((m) => ({ t: m.t, meta: fmt(m.at) + ' · ' + (m.who || '나'), ini: String(m.who || '나').slice(0, 1) })), memoN: L.length, memoNone: L.length === 0, memoDraft: md, memoIn: (e) => this.setState({ memoDraft: (e && e.target && e.target.value) || '' }), memoAdd: add, memoKey: (e) => { if (e && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { if (e.preventDefault) e.preventDefault(); add(); } }, memoBtnBg: md.trim() ? accent : '#E3E1DC', memoBtnInk: md.trim() ? '#FFFFFF' : '#8A877F', memoBtnCur: md.trim() ? 'pointer' : 'default' }); }
    { const RV = this.recAsideVals ? this.recAsideVals(sel0, accent) : null; if (RV) { Object.assign(v, RV); v.showRec = !(sel0 && sel0.draft) && tn === '기록' && !pgRec; } }   // 기록 탭 = 공용 기록 저장(tools/rec-store.js) 피드 — 학생 화면에서만(recStuOn), 아니면 위 옛 메모 탭
    { const dt = (x) => String(x || '').replace(/-/g, '.'), SK = { '수강 중': '#1E6B3A', '예정': '#2349A3', '보류': '#8A4A0B', '종료': '#6B6962' }, TM = { '수학': '월·수 16:00–17:30 · 그룹 수업 / 그룹 진도', '영어': '금 18:00–19:00 · 그룹 수업 / 개별 진도' };
      v.regs = (sel0.enr || []).map((e) => { const s = e[3] ? '보류' : this.enrSt(e), m = /영어/.test(e[0]), nm = e[4] || (sel0.name + ' · ' + e[0]), stop = (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); };
        let CN = {}; try { CN = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-cls')) || '{}') || {}; } catch (x) { CN = {}; }   // 클래스 이름 따라가기(클래스 화면 저장)
        return { cls: CN[e[0]] || e[0], bg: m ? '#FDEBD9' : '#DDF1E3', ink: m ? '#8A4A0B' : '#1E6B3A', state: s, sink: SK[s], period: e[1] ? dt(e[1]) + ' ~ ' + (e[2] ? dt(e[2]) : '진행 중') : '시작일 미정 · 시작일을 입력하면 그날부터 수강 중', time: TM[m ? '영어' : '수학'],
          go: () => this.enrGo({ name: nm }), edit: (ev) => { stop(ev); this.enrGo({ name: nm }); }, end: (ev) => { stop(ev); this.enrGo({ name: nm, end: 1 }); }, endOn: s === '수강 중' || s === '예정' }; });
      v.regAdd = () => this.enrGo({ nw: sel0.name }); }
    v.stWhy = (sel0.enr || []).length ? '상태는 수강의 수강 시작일·종료일로 저절로 정해집니다' : '수강이 아직 없습니다 · 정보 탭의 상태 줄에서 수강 보류를 켜고 끕니다';
    Object.assign(v, { dNewD: isNw ? 'flex' : 'none', dOldD: isNw ? 'none' : 'flex', dOldB: isNw ? 'none' : 'block', dNwName: fr ? fr.name : '', dNwPh: this.nwPh(), dNwIn: (e) => this.nwSet('name', (e && e.target && e.target.value) || ''),
      dNwSub: isEd ? '학생 · 정보 수정 중 · 저장 전' : '학생 · 새 학생 · 저장 전', nwTempOn: !isEd, edInfoOn: isEd, dNwOutD: isNw && this._nwOut ? 'flex' : 'none', dNwOutT: '필터 때문에 곧 숨겨집니다 · 지금 필터·검색에 맞지 않아 닫으면 목록에서 빠집니다', dNwF: [] }, this.nwVals(fr, accent));
    v.edStart = () => this.edStart(sel0);
  }
  // 학생 보조창 끼워 넣는 보기(공용 embedVals): 수강 = 목록 · 표, 출결 = 체크 · 캘린더, 진도 = 차트 · 목록 — 거르기 = 이 학생(부모 값). 출결 · 진도 예시는 이 학생 수강에서 만듦(최근 4주 · 반마다 교재 하나), 고친 값 = lx.emAtt · lx.emProg
  /* 학생 보조창 탭 7개(대표 261211 확정): 정보 · 수강 · 수업 · 성적 · 상담 · 재무 · 기록. 출결 · 진도는 수업 탭 구역, 알림톡은 기록 탭 구역. 역할에 따라 탭이 목록에서 빠짐(강사 = 재무 없음 · 조교 = 수강 · 성적 · 상담 · 재무 없음) */
  stuRole() { try { return window.hadaRole ? window.hadaRole.role() : ((localStorage.getItem('hada-v3-role') || '').trim() || '원장'); } catch (e) { return '원장'; } }   /* 시제품 임시 — 로그인·권한 세션이 정하면 그 값을 읽도록 바꿈 */
  stuTabs() { const R = this.stuRole(), hide = R === '강사' ? ['재무'] : R === '조교' ? ['수강', '성적', '상담', '재무'] : []; return ['정보', '수강', '수업', '성적', '상담', '재무', '기록'].filter((t) => hide.indexOf(t) < 0); }
  stuZoneOf(key, L) { const z = (this.state || {})[key]; return L.indexOf(z) >= 0 ? z : L[0]; }
  stuEmpty(r, id, t, none, note) { return { id, pk: this.rowKey(r) || r.name, t, unit: '건', kinds: ['list'], rows: () => [], key: (x) => String(x.k), line: () => ({ t: '', s: '' }), none, note: note || '', perm: { add: false, edit: false } }; }
  // ── 보조창 수업·성적·재무 구역 = 다른 메뉴의 저장을 이 학생 것만 읽음(읽기 전용 · 원본은 각 메뉴) ──
  stuN(v) { return String(v || '').split('\u2063')[0].trim(); }
  stuLS(k, d) { try { const o = JSON.parse(localStorage.getItem(k) || 'null'); return o == null ? d : o; } catch (e) { return d; } }
  stuScrAdd(id) { return (((this.stuLS('hada-v3-screen-' + id, {}).s || {}).lx || {}).add || []).filter((x) => x && !x.draft); }   /* 화면 저장의 새 줄 */
  stuCls(r) { return (r.enr || []).filter((e) => e[0]).map((e) => this.stuN(e[0])); }
  stuZ(r, id, t, rows, o) { return Object.assign({ id, pk: this.rowKey(r) || r.name, t, unit: '건', kinds: ['list'], rows: () => rows, key: (x) => String(x.k), perm: { add: false, edit: false } }, o); }
  stuZoneEm(r, z) {
    const nm = this.stuN(r.name), id = r.nid || this.rowKey(r), P = (c) => this.recPal(c) || ['#EFEEEB', '#4A4842', '#9C9A93'], W = (v) => Number(v || 0).toLocaleString('ko-KR') + '원', cl = this.stuCls(r);
    const B = (t, c) => { const q = P(c); return { b: t, bBg: q[0], bInk: q[1], dot: q[2] || q[1] }; };
    const SC = { '예정': '파랑', '진행 중': '노랑', '채점 대기': '주황', '채점 중': '주황', '끝남': '초록' };
    if (z === '보강') { const mk = (this.stuLS('hada-v3-screen-att', {}).s || {}).mk || {}, L = Object.keys(mk).filter((k) => this.stuN(k.split('|')[2]) === nm).map((k) => Object.assign({ k, d: k.split('|')[0], c: k.split('|')[1] }, mk[k])).sort((a, b) => b.d.localeCompare(a.d));
      return this.stuZ(r, 'z-mk', '보강', L, { none: '보강이 없습니다', note: '보강의 원본은 수업 › 보강입니다(여기는 이 학생 것을 읽는 창).', line: (x) => Object.assign({ t: x.d + ' · ' + x.c, s: x.s === 'plan' ? [x.when, x.what].filter(Boolean).join(' · ') : (x.why || '') }, x.s === 'plan' ? B('배정됨', '파랑') : x.s === 'skip' ? B('보강 안 함', '회색') : B('끝남', '초록')), detail: (x) => [['결석한 수업', x.d + ' · ' + x.c], ['상태', x.s === 'plan' ? '배정됨' : x.s === 'skip' ? '보강 안 함' : '끝남'], ['보강 일시', x.when || '—'], ['보강 방식', x.what || '—'], ['사유', x.why || '—'], ['메모', x.note || '—']] }); }
    if (z === '과제') { const SB = this.stuLS('hada-v3-task-sub', []).filter((q) => this.stuN(q.stu) === nm), SS = (x) => SB.find((q) => q.tid === x.nid), SK = { '제출': '초록', '지각': '노랑', '미제출': '빨강' }, L = this.stuScrAdd('taskstd').filter((x) => cl.indexOf(this.stuN(x.c0)) >= 0).sort((a, b) => String(b.c4).localeCompare(String(a.c4))).map((x) => Object.assign({ k: x.nid }, x));
      return this.stuZ(r, 'z-tk', '과제', L, { none: '내 수업에 낸 과제가 없습니다', note: '제출 입력의 원본은 수업 › 과제 보조창의 학생별 탭입니다(입력 전이면 과제 단계를 보여 줍니다).', line: (x) => { const q = SS(x); return Object.assign({ t: x.name, s: x.c0 + ' · 마감 ' + x.c4 + (q && q.day ? ' · 제출 ' + q.day : '') }, q ? B(q.st, SK[q.st] || '회색') : B(x.status, SC[x.status] || '회색')); }, detail: (x) => { const q = SS(x); return [['과제', x.name], ['클래스', x.c0], ['교재', x.c1 || '—'], ['범위', x.c2 || '—'], ['내준 날', x.c3], ['마감일', x.c4], ['과제 단계', x.status], ['내 제출', q ? q.st + (q.day ? ' · ' + q.day : '') : '입력 전']]; } }); }
    if (z === '테스트' || z === '학원 테스트') { const done = z === '학원 테스트', XS = this.stuLS('hada-v3-exam-score', []).filter((q) => this.stuN(q.stu) === nm), XQ = (x) => XS.find((q) => q.eid === x.nid), XK = { '통과': '초록', '재시험': '주황', '결시': '회색' }, L = this.stuScrAdd('examstd').filter((x) => cl.indexOf(this.stuN(x.c3)) >= 0 && (!done || x.status === '끝남')).sort((a, b) => String(b.c2).localeCompare(String(a.c2))).map((x) => Object.assign({ k: x.nid }, x));
      return this.stuZ(r, 'z-ex', z, L, { none: done ? '끝난 학원 테스트가 없습니다' : '내 수업의 테스트가 없습니다', note: '점수 입력의 원본은 수업 › 테스트 보조창의 학생별 탭입니다(입력 전이면 반 평균만 보입니다).', line: (x) => { const q = XQ(x); return Object.assign({ t: x.name, s: [x.c1, x.c2, x.c3].filter(Boolean).join(' · ') + (q ? (q.score == null ? ' · 결시' : ' · ' + q.score + '점') : '') + (done && x.c5 ? ' · 반 평균 ' + x.c5 + '점' : '') }, q ? B(q.res || '입력', XK[q.res] || '회색') : B(x.status, SC[x.status] || '회색')); }, detail: (x) => { const q = XQ(x); return [['테스트', x.name], ['종류', x.c0 || '—'], ['교과', x.c1 || '—'], ['날짜', x.c2], ['클래스', x.c3], ['내 점수', q ? (q.score == null ? '결시' : q.score + '점') : '입력 전'], ['결과', q ? (q.res || '—') : '—'], ['반 평균', x.c5 ? x.c5 + '점' : '—'], ['단계', x.status]]; } }); }
    if (z === '학교 시험') { const G = this.stuLS('hada-v3-exgrade', {}), M = {}; Object.keys(G).forEach((k) => { const p = k.split('|'); if (p[0] !== id || !G[k]) return; const g = p[1] + '|' + p[2]; (M[g] = M[g] || { k: g, y: p[1], rd: p[2], S: [] }).S.push([p[3], G[k]]); });
      const L = Object.keys(M).map((g) => M[g]).sort((a, b) => (b.y + b.rd).localeCompare(a.y + a.rd));
      return this.stuZ(r, 'z-sg', '학교 시험', L, { unit: '회', none: '입력된 학교 시험 성적이 없습니다', note: '등급의 원본은 학교 › 시험 성적입니다(1~5등급).', line: (x) => ({ t: x.y + '학년도 ' + x.rd + '회차', s: x.S.map((q) => q[0] + ' ' + q[1]).join(' · ') + ' (등급)', b: x.S.length + '과목', bBg: '#EFEEEB', bInk: '#4A4842', dot: '#2349A3' }), detail: (x) => [['시험', x.y + '학년도 ' + x.rd + '회차']].concat(x.S.map((q) => [q[0], q[1] + '등급'])) }); }
    if (z === '청구') { const T = this.today().slice(0, 7).replace('-', '.'), L = (this.stuLS('hada-v3-bill', {}).L || []).filter((x) => this.stuN(x.name) === nm).sort((a, b) => (b.mon + b.cls).localeCompare(a.mon + a.cls)).map((x) => Object.assign({ k: x.id }, x)), mon = L.filter((x) => x.mon === T), due = L.filter((x) => x.st !== '완납').reduce((a, x) => a + Number(x.amt || 0), 0);
      return this.stuZ(r, 'z-bl', '청구', L, { none: '청구 내역이 없습니다', note: '이번 달 수강료 ' + W(mon.reduce((a, x) => a + Number(x.amt || 0), 0)) + ' · 미납 ' + W(due) + ' (원본 = 재무). 이 탭은 강사에게 보이지 않습니다.', line: (x) => Object.assign({ t: x.mon + ' · ' + x.cls, s: W(x.amt) + (x.paid ? ' · 결제 ' + x.paid : '') }, x.st === '완납' ? B('완납', '초록') : B('결제 대기', '노랑')), detail: (x) => [['달', x.mon], ['클래스', x.cls], ['금액', W(x.amt)], ['상태', x.st === '완납' ? '완납' : '결제 대기'], ['결제일', x.paid || '—']] }); }
    if (z === '결제 내역') { const L = this.stuScrAdd('paystd').filter((x) => this.stuN(x.name) === nm).sort((a, b) => String(b.c5).localeCompare(String(a.c5))).map((x) => Object.assign({ k: x.nid }, x));
      return this.stuZ(r, 'z-py', '결제 내역', L, { none: '결제 내역이 없습니다', note: '결제의 원본은 재무 › 결제입니다. 이 탭은 강사에게 보이지 않습니다.', line: (x) => Object.assign({ t: x.c5 + ' · ' + x.c2, s: W(x.c3) + ' · ' + x.c4 }, x.c1 === '결제 완료' ? B('결제', '초록') : B(x.c1, '주황')), detail: (x) => [['일자', x.c5], ['종류', x.c1], ['청구서', x.c2], ['금액', W(x.c3)], ['방법', x.c4], ['처리자', x.c6 || '—'], ['메모', x.c7 || '—']] }); }
    return this.stuEmpty(r, 'z-' + z, z, '내역이 없습니다');
  }
  stuEm(r, tab) {
    if (!r || !r.name) return null;
    if (tab === '수업' || tab === '성적') { const Z = tab === '수업' ? ['출결', '진도', '보강', '과제', '테스트'] : ['학교 시험', '학원 테스트'], key = tab === '수업' ? 'emZ' : 'emZ2', cur = this.stuZoneOf(key, Z);
      const e = tab === '수업' && (cur === '출결' || cur === '진도') ? this.stuEm0(r, cur) : this.stuZoneEm(r, cur);
      return Object.assign({}, e, { zones: Z.map((z) => ({ t: z, on: z === cur, pick: () => this.setState({ [key]: z, emDr: null }) })) }); }
    if (tab === '상담') { const nm = r.name, my = this.meName(), only = this.stuRole() === '강사', n = (v) => String(v || '').split('\u2063')[0].trim(), K = { '전화 상담': this.recPal('노랑'), '방문 상담': this.recPal('초록'), '오리엔테이션': this.recPal('보라'), '학생 상담': this.recPal('파랑'), '학부모 상담': this.recPal('주황') }, kd = (x) => (x.step === '등록예정' ? '오리엔테이션' : x.step) || x.sub || '상담', dts = (x) => String(x.at || '').slice(0, 16).replace('T', ' ').replace(/-/g, '.');
      return { id: 'cn', pk: this.rowKey(r) || nm, t: '상담', unit: '건', kinds: ['list'], rows: () => this.recL().filter((x) => this.recIsC(x) && x.st !== '취소' && n((x.stu || [])[0]) === nm && (!only || x.by === my)).sort((a, b) => String(b.at).localeCompare(String(a.at))), key: (x) => x.id, none: only ? '내가 맡은 상담이 없습니다' : '상담 기록이 없습니다',
        line: (x) => { const c = K[kd(x)] || ['#EFEEEB', '#4A4842']; return { t: kd(x), s: dts(x) + (x.by ? ' · ' + x.by : ''), b: x.st || '', bBg: c[0], bInk: c[1], dot: c[2] || c[1] }; },
        detail: (x) => [['구분', kd(x)], ['일시', dts(x)], ['상태', x.st || ''], ['담당자', x.by || '—'], ['소요분', x.dur ? x.dur + '분' : '—'], ['내용', String(x.md || '').trim() || '—']],
        acts: (x) => [{ t: '상담 메뉴에서 열기', go: () => this.recCnGo(x) }], add: { t: '새 상담', go: () => { try { parent.postMessage({ hada: 1, go: 'cnstd', rs: 3, ss: 5, sync: {} }, '*'); } catch (e) {} } }, perm: { add: true, edit: false },
        note: '상담 기록의 원본은 학생 › 상담입니다(여기는 이 학생 것을 읽는 창).' }; }
    if (tab === '수강') return this.stuPageEm(r, '수강');   /* 현재 수강 + 이력 타임라인 구역 */
    if (tab === '재무') { const Z = ['청구', '결제 내역'], cur = this.stuZoneOf('emZ3', Z), e = this.stuZoneEm(r, cur); return Object.assign({}, e, { zones: Z.map((z) => ({ t: z, on: z === cur, pick: () => this.setState({ emZ3: z, emDr: null }) })) }); }
    return this.stuEm0(r, tab);
  }
  // ── 개별 페이지(대표 261211 학생 개별 페이지 · 틀 = 기본틀 aside.page): 보조창 요약 ↔ 페이지 전체. 탭 9 = 기본 정보 · 수강 · 출결 · 과제·테스트 · 성적 · 상담 · 청구·납부 · 보고·발송 · 메모 ──
  // 개별 페이지 정보 탭 = 공용 설정 폼(frmVals): 칸을 누르면 그 칸 입력 → Enter · 칸 밖 = 저장(보조창 edCommit과 같은 저장 — 되돌리기 알림). 형제/자매 · 기타 보호자 · 우선 연락 · 보류는 보조창 정보 탭에서
  stuSaveField(r, patch, label) {
    const e = Object.assign({}, this.edBuild(r), patch), S = this.state, LX = JSON.parse(JSON.stringify(S.lx || {})), before = JSON.parse(JSON.stringify(S.lx || {})), pr = this.nwPr(e), o9 = JSON.parse(e.orig || '{}');
    if (JSON.stringify(Object.assign({}, e, { orig: '' })) === JSON.stringify(Object.assign({}, o9, { orig: '' }))) return;
    const o = { name: String(e.name).trim(), school: e.school, grade: e.grade, gender: e.gender, bd: e.bd, sp: e.sp, gp: e.gp, gpo: e.gpo, rel: e.rel, prK: pr, pr: pr === '기타' ? (e.rel || '기타') : pr, pp: pr ? e.gp[pr] : '', iq: e.iq, src: e.src || '', want: e.want || '', addr: String(e.addr || '').trim(), lw: e.lw || '', inqx: e.inqx || '' };
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: o }); LX.sibP = this.sibSet(LX, e.key, e.sib);
    if (e.school && !this.SCH0.concat(LX.sch || []).includes(e.school)) LX.sch = (LX.sch || []).concat([e.school]);
    this.setState({ lx: LX }); this.notice(o.name + ' ' + (label || '정보') + this.josa(label || '정보', '을', '를') + ' 저장했습니다', before);
  }
  stuPageForm(r) {
    const e = this.edBuild(r), me = this;
    const txt = (id, label, key, kind, o) => ({ id, label, type: 'text', value: e[key] || '', ph: (o && o.ph) || '', save: (v) => { const m = kind ? me.errOf(kind, v) : ''; if (m) { me.flash(m); return; } me.stuSaveField(r, { [key]: v }, label); } });
    const sel = (id, label, key, options) => ({ id, label, type: 'select', value: e[key] || '', options, save: (v) => me.stuSaveField(r, Object.assign({ [key]: v }, key === 'school' && e.grade && me.gradesOf(v).indexOf(e.grade) < 0 ? { grade: '' } : {}), label) });
    const ph = (g) => ({ id: 'gp:' + g, label: g, type: 'text', value: (e.gp || {})[g] || '', ph: '010-0000-0000', save: (v) => { const m = me.errOf('ph', v); if (m) { me.flash(m); return; } const gp = Object.assign({}, e.gp || {}, { [g]: v }), gpo = (e.gpo || []).filter((x) => x !== g); if (v) gpo.push(g); me.stuSaveField(r, { gp, gpo }, g + ' 연락처'); } });
    const sib = (e.sib || []).map((k) => { const x = (me.stuData() || []).find((q) => me.rowKey(q) === k); return x ? x.name : ''; }).filter(Boolean).join(', ');
    return { sections: [
      { title: '기본', rows: [sel('school', '학교', 'school', me.schList().map((x) => (typeof x === 'string' ? x : x.x || x.name || String(x)))), sel('grade', '학년', 'grade', me.gradesOf(e.school)), sel('gender', '성별', 'gender', ['여학생', '남학생']), txt('bd', '생년월일', 'bd', 'bd', { ph: '2012.03.14' }), txt('addr', '주소', 'addr', null, { ph: '동·호수까지 적지 않아도 됩니다' }), { id: 'sib', label: '형제/자매', type: 'readonly', value: sib, help: '이어 두거나 끊는 것은 보조창 정보 탭에서 합니다' }] },
      { title: '연락처', rows: [txt('sp', '학생', 'sp', 'ph', { ph: '010-0000-0000' }), ph('어머니'), ph('아버지'), { id: 'pr', label: '우선 연락', type: 'readonly', value: e.pr || '', help: '번호를 적은 보호자 중 먼저 연락할 사람(보조창 정보 탭에서 바꿈)' }] },
      { title: '문의', rows: [{ id: 'iq', label: '문의 일시', type: 'readonly', value: e.iq || '' }, sel('src', '문의 경로', 'src', me.srcList()), txt('want', '희망 시작일', 'want', 'day', { ph: '2026.12.20' })] }] };
  }
  stuPageTabs() { return this.stuTabs(); }   /* 대표 261211: 단독 페이지 7탭 = 보조창 탭과 같은 이름 · 정보 · 수강 · 수업 · 성적 · 상담 · 재무 · 기록 */
  stuPageEm(r, tab) {
    if (!r || !r.name) return null; const Z = (key, L, f) => { const cur = this.stuZoneOf(key, L), e = f(cur); return Object.assign({}, e, { zones: L.map((z) => ({ t: z, on: z === cur, pick: () => this.setState({ [key]: z, emDr: null }) })) }); };
    if (tab === '수강') return Z('emZ4', ['현재 수강', '이력 타임라인'], (z) => (z === '현재 수강' ? this.stuEm0(r, '수강') : this.stuTimelineEm(r)));
    if (tab === '기록') return Z('emZ7', ['메모', '보고·발송'], (z) => (z === '메모' ? this.stuMemoEm(r) : this.stuSendEm(r)));
    return this.stuEm(r, tab);   /* 수업 · 성적 · 상담 · 재무 = 보조창과 같은 구역 · 정보 = blocks */
  }
  stuMemoEm(r) {
    const nm = this.stuN(r.name), n = (v) => String(v || '').split('\u2063')[0].trim(), dts = (x) => String(x.at || '').slice(0, 16).replace('T', ' ').replace(/-/g, '.'), P = this.recPal('파랑');
    return this.stuZ(r, 'z-mm', '메모', this.recL().filter((x) => !this.recIsC(x) && x.st !== '취소' && n((x.stu || [])[0]) === nm).sort((a, b) => String(b.at).localeCompare(String(a.at))), { none: '메모가 없습니다', note: '메모의 원본은 학생 › 기록입니다(보조창 기록 탭에서 쓰기).', line: (x) => ({ t: String(x.md || x.sub || '메모').trim().slice(0, 40), s: dts(x) + (x.by ? ' · ' + x.by : ''), b: '메모', bBg: P[0], bInk: P[1], dot: P[2] || P[1] }), detail: (x) => [['일시', dts(x)], ['작성자', x.by || '—'], ['내용', String(x.md || '').trim() || '—']] });
  }
  // 수강 이력 타임라인 = hada-v3-enr(등록일·종료일·보류·보류 시작일·재개일) 줄에서 계산: 반 이동 = 한 반 종료 ↔ 다른 반 등록이 3일 이내
  stuTimeline(r) {
    const nm = this.stuN(r.name), T = this.today(), d = (x) => String(x || '').replace(/[-\/]/g, '.'), CN = this.stuLS('hada-v3-cls', {}), R = ((this.stuLS('hada-v3-enr', {}).lx || {}).bx || []).filter((b) => b && b.f && this.stuN(b.f['학생']) === nm).map((b) => { const f = b.f, s0 = d(f['등록일']), e0 = d(f['종료일']), hs = d(f['보류 시작일']), hr = d(f['재개일']); return { who: nm, cls: CN[f['클래스']] || f['클래스'] || '', s: s0, e: e0, wait: !s0, hs, hr, st: f['보류'] === '켬' ? '보류' : '' }; }), E = [], used = {}, gap = (a, b) => Math.abs((new Date(d(a).replace(/\./g, '-')) - new Date(d(b).replace(/\./g, '-'))) / 864e5);
    R.forEach((a, i) => { if (!a.e || a.wait) return; R.forEach((b, j) => { if (i !== j && b.s && !b.wait && b.cls !== a.cls && !used['e' + i] && !used['s' + j] && gap(a.e, b.s) <= 3) { used['e' + i] = 1; used['s' + j] = 1; E.push({ k: 'mv' + i + '-' + j, at: d(b.s), kind: '반 이동', t: a.cls + ' → ' + b.cls, s: '' }); } }); });
    R.forEach((a, i) => { if (a.wait) E.push({ k: 'w' + i, at: '', kind: '대기', t: a.cls, s: '등록 대기' }); else { if (a.s && !used['s' + i]) E.push({ k: 's' + i, at: d(a.s), kind: '등록', t: a.cls, s: '' }); if (a.e && !used['e' + i]) E.push({ k: 'e' + i, at: d(a.e), kind: '종료', t: a.cls, s: '' }); }
      if (a.hs) E.push({ k: 'hs' + i, at: d(a.hs), kind: '보류', t: a.cls, s: a.hr ? '' : '지금 보류 중' }); if (a.hr) E.push({ k: 'hr' + i, at: d(a.hr), kind: '재개', t: a.cls, s: '' });
      if (a.st === '보류' && !a.hs) E.push({ k: 'hn' + i, at: '', kind: '보류', t: a.cls, s: '지금 보류 중' }); });
    return E.sort((x, y) => (y.at || '9999').localeCompare(x.at || '9999'));
  }
  stuTimelineEm(r) {
    const P = (c) => this.recPal(c) || ['#EFEEEB', '#4A4842', '#9C9A93'], C = { '등록': P('초록'), '종료': P('회색'), '반 이동': P('파랑'), '보류': P('주황'), '재개': P('초록'), '대기': P('노랑') };
    return this.stuZ(r, 'z-tl', '수강 이력', this.stuTimeline(r), { none: '수강 이력이 없습니다', note: '이력의 원본은 클래스 › 수강관리입니다(등록·종료·보류 시작·재개 날짜).', line: (x) => { const q = C[x.kind] || P('회색'); return { t: x.t, s: [x.at, x.s].filter(Boolean).join(' · ') || '날짜 미정', b: x.kind, bBg: q[0], bInk: q[1], dot: q[2] || q[1] }; }, detail: (x) => [['사건', x.kind], ['내용', x.t], ['날짜', x.at || '—'], ['메모', x.s || '—']] });
  }
  // 보고·발송 = 발송 기록(hada-v3-sent의 stu[] + 발송 확인 단추가 남긴 hada-v3-sendlog의 '<학생> 학부모')
  stuSendEm(r) {
    const nm = this.stuN(r.name), P = (c) => this.recPal(c) || ['#EFEEEB', '#4A4842', '#9C9A93'], A = this.stuLS('hada-v3-sent', []).filter((x) => (x.stu || []).some((y) => this.stuN(y) === nm)).map((x) => ({ k: x.id, at: String(x.at || '').replace('T', ' ').replace(/-/g, '.').slice(0, 16), kind: x.kind || '', to: x.to || '', ok: x.ok !== false, body: x.body || '' })),
      B = this.stuLS('hada-v3-sendlog', []).filter((x) => this.stuN(String(x.to || '').replace(/ 학부모$/, '')) === nm).map((x, i) => ({ k: 'sl' + i, at: String(x.at || '').replace(/-/g, '.').slice(0, 16), kind: x.kind || '', to: x.to || '', ok: x.state !== '실패', body: (x.test ? '(시험 모드) ' : '') + (x.kind || '') })), L = A.concat(B).sort((a, b) => b.at.localeCompare(a.at));
    return this.stuZ(r, 'z-sn', '보고·발송', L, { none: '보낸 기록이 없습니다', note: '발송의 원본은 보고안내 › 발송 기록입니다.', line: (x) => Object.assign({ t: x.kind || '발송', s: x.at + (x.to ? ' · ' + x.to : '') }, x.ok ? { b: '발송됨', bBg: P('초록')[0], bInk: P('초록')[1], dot: P('초록')[2] || P('초록')[1] } : { b: '실패', bBg: (P('빨강') || P('주황'))[0], bInk: (P('빨강') || P('주황'))[1], dot: '#B4231F' }), detail: (x) => [['종류', x.kind || '—'], ['일시', x.at], ['받는 사람', x.to || '—'], ['결과', x.ok ? '발송됨' : '실패'], ['내용', x.body || '—']] });
  }
  stuEm0(r, tab) {
    if (!r || !r.name) return null;
    const nm = r.name, pk = this.rowKey(r) || nm, T = this.today(), dt = (x) => String(x || '').replace(/-/g, '.'), SK = { '수강 중': '#1E6B3A', '예정': '#2349A3', '보류': '#8A4A0B', '휴원': '#5B3499', '퇴원': '#6B6962' };   /* 수강 상태 색·이름 = 상태 배지 정리 R-이름3(종료→퇴원), 휴원 보라 */
    let CN = {}; try { CN = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-cls')) || '{}') || {}; } catch (x) { CN = {}; }
    const PZ = (this.state.lx || {}).pause || {}, inP = (p) => p.from <= T && (!p.to || p.to > T);   /* 휴원 기간(서버 enrollment_pauses): 시작 · 복귀 예정(비면 미정, 복귀일 당일부터 수강). 시제품은 이 화면 기억에만 */
    const EN = (r.enr || []).map((e) => { const nm0 = e[4] || (nm + ' · ' + e[0]), ps = PZ[nm0] || [], s0 = e[3] ? '보류' : this.enrSt(e), s1 = s0 === '종료' ? '퇴원' : s0; return { cls: CN[e[0]] || e[0], st: e[1] || '', en: e[2] || '', ps, state: s1 === '수강 중' && ps.some(inP) ? '휴원' : s1, nm: nm0 }; });
    const sub = (cls) => (/영어/.test(cls) ? '영어' : /국어/.test(cls) ? '국어' : /과학/.test(cls) ? '과학' : '수학'), hs = (s) => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 9973; return h; };
    const LX = this.state.lx || {}, put = (f, k, v) => { const X = JSON.parse(JSON.stringify(this.state.lx || {})); X[f] = Object.assign({}, X[f] || {}); X[f][k] = v; this.setState({ lx: X }); };
    if (tab === '수강') return { id: 'enr', pk, t: '수강', unit: '건', kinds: ['list', 'table'], rows: () => EN, key: (x) => x.nm, none: '수강이 없습니다',
      line: (x) => ({ t: x.cls, s: x.st ? dt(x.st) + ' ~ ' + (x.en ? dt(x.en) : '진행 중') : '시작일 미정', b: x.state, bBg: SK[x.state] + '1F', bInk: SK[x.state], dot: SK[x.state] }),
      cols: [{ h: '클래스', v: (x) => x.cls }, { h: '상태', v: (x) => x.state, w: '64px' }, { h: '수강 시작', v: (x) => dt(x.st), w: '88px', hide: 1 }, { h: '퇴원일', v: (x) => dt(x.en), w: '88px', hide: 2 }],
      detail: (x) => [['학생', nm], ['클래스', x.cls], ['상태', x.state], ['수강 시작일', dt(x.st)], ['퇴원일', x.en ? dt(x.en) : '진행 중']].concat(x.ps.map((p, i) => ['휴원 ' + (i + 1), dt(p.from) + ' ~ ' + (p.to ? dt(p.to) : '복귀 미정')])),
      acts: (x) => [{ t: '수강관리에서 열기', go: () => this.enrGo({ name: x.nm }) }].concat(
        x.state === '수강 중' ? [{ t: '오늘부터 휴원', go: () => put('pause', x.nm, x.ps.concat([{ from: T, to: '' }])) }] : [],
        x.state === '휴원' ? [{ t: '오늘 복귀', go: () => put('pause', x.nm, x.ps.map((p) => (inP(p) ? Object.assign({}, p, { to: T }) : p))) }] : []), add: { t: '수강 등록', go: () => this.enrGo({ nw: nm }) }, perm: { add: true, edit: true },
      note: '새 수강 · 퇴원 · 반 이동은 수강관리에서 저장합니다(이 학생이 미리 채워짐). 휴원은 여기서 시작 · 복귀.' };
    if (tab === '출결') { const AC = { '출석': '#1E6B3A', '지각': '#8A4A0B', '결석': '#9B2C20' }, ED = LX.emAtt || {}, WD = ['일', '월', '화', '수', '목', '금', '토'], L = [];
      EN.filter((x) => x.st && x.st <= T).forEach((x) => { const wd = sub(x.cls) === '영어' ? [5] : [1, 3], tm = sub(x.cls) === '영어' ? '18:00' : '16:00';
        for (let i = 0; i < 35; i++) { const d = new Date(+T.slice(0, 4), +T.slice(5, 7) - 1, +T.slice(8, 10) - i), p = (q) => String(q).padStart(2, '0'), ds = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
          if (wd.indexOf(d.getDay()) < 0 || ds < x.st || (x.en && ds > x.en)) continue; const k = pk + '|' + ds + '|' + x.cls, h = hs(k) % 13, a0 = ds === T ? '' : h === 0 ? '결석' : h < 3 ? '지각' : '출석';
          L.push({ k, date: ds, wd: WD[d.getDay()], cls: x.cls, tm, att: ED[k] !== undefined ? ED[k] : a0 }); } });
      L.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
      return { id: 'att', pk, t: '출결', unit: '회', kinds: ['check', 'cal'], rows: () => L, key: (x) => x.k, none: '수강 중인 수업이 없어 출결이 없습니다',
        line: (x) => ({ t: (+x.date.slice(5, 7)) + '/' + (+x.date.slice(8, 10)) + ' (' + x.wd + ') ' + x.tm, s: x.cls + (x.date === T ? ' · 오늘' : ''), dot: AC[x.att] || '#CFCCC5' }),
        check: { t: '출결', opts: [['출석', AC['출석']], ['지각', AC['지각']], ['결석', AC['결석']]], get: (x) => x.att, set: (x, v) => put('emAtt', x.k, v) },
        date: (x) => x.date, dot: (x) => AC[x.att] || '#CFCCC5', leg: [{ t: '출석', c: AC['출석'] }, { t: '지각', c: AC['지각'] }, { t: '결석', c: AC['결석'] }, { t: '미체크', c: '#CFCCC5' }],
        detail: (x) => [['학생', nm], ['수업', x.cls + ' · ' + x.tm], ['날짜', dt(x.date) + ' (' + x.wd + ')']], perm: { add: false, edit: true }, note: '최근 5주 · 출결은 수업마다 생깁니다(새로 생성 없음).' }; }
    if (tab === '진도') { const BK = { '수학': ['개념서', '단원'], '영어': ['영어 교과서', 'Lesson'], '국어': ['국어 독해', '단원'], '과학': ['과학 개념', '단원'] }, ED = LX.emProg || {};
      const L = EN.filter((x) => x.state === '수강 중').map((x) => { const s = sub(x.cls), k = pk + '|' + x.cls, h = hs(k), b = BK[s], rate = ((h % 80) + 10) / 100, u = Math.max(1, Math.round(rate * 12)); return Object.assign({ k, cls: x.cls, book: b[0] + ' ' + (r.grade || '') , unit: b[1] === 'Lesson' ? 'Lesson ' + u : u + b[1], rate }, ED[k] || {}); });
      Object.keys(ED).filter((k) => k.indexOf(pk + '|new') === 0).forEach((k) => L.push(Object.assign({ k }, ED[k])));
      const pc = (x) => Math.round((x.rate || 0) * 100) + '%';
      return { id: 'prog', pk, t: '진도', unit: '권', kinds: ['chart', 'list'], rows: () => L, key: (x) => x.k, none: '수강 중인 수업이 없어 진도가 없습니다',
        line: (x) => ({ t: String(x.book).trim(), s: x.cls + ' · ' + (x.unit || '시작 전'), b: pc(x), dot: '#8DABE8' }), bar: (x) => ({ t: String(x.book).trim(), s: x.cls + ' · ' + (x.unit || '시작 전'), v: x.rate || 0, lab: pc(x) }),
        detail: (x) => [['학생', nm, !!x.nw], ['클래스', x.cls, !!x.nw], ['교재', String(x.book).trim() || '—'], ['현재 단원', x.unit || '시작 전'], ['진도율', pc(x)]],
        acts: () => [{ t: '진도 화면에서 열기', go: () => this.flash('수업 › 진도에서 ' + nm + ' 진도를 엽니다') }],
        add: { t: '진도 추가', go: () => { const n = Object.keys(ED).filter((k) => k.indexOf(pk + '|new') === 0).length + 1, k = pk + '|new' + n; put('emProg', k, { cls: (EN.find((x) => x.state === '수강 중') || EN[0] || { cls: '' }).cls, book: '새 교재 ' + n, unit: '', rate: 0, nw: true }); this.setState({ emDr: { ek: 'prog', pk, k } }); } }, perm: { add: true, edit: true } }; }
    return null;
  }
  // 학생 보조창 머리 · 바닥 = 공용 틀 값(stuAside가 만든 v에서)
  stuHead(v) { const s = v.sel || {};
    return { badge: { t: s.status, bg: s.sbg, ink: s.sink, tip: v.stWhy }, info: [s.school, s.grade, s.phone !== '-' ? s.phone : ''], nwInfo: [v.dNwSub],
      edit: { on: v.nmAct, v: v.nmV, input: v.dNwIn, key: v.nwKey, go: v.nmGo },
      nw: { v: v.dNwName, ph: v.dNwPh, input: v.dNwIn, blur: v.nwNameBlur, key: v.nwKey, err: v.nwNameErr, errOn: v.nwNameErrOn, errT: '이름을 적어야 저장됩니다.', line: v.nwLine } }; }
  stuFoot(v) { return { msg: v.nwSvT, err: v.nwFootErr, cancel: v.nwCancel, tempOn: v.nwTempOn, temp: v.nwTemp, save: v.nwCommit, key: v.nwSaveKey }; }
  stuData0() {
    return [
    ].map((r) => Object.assign(r, { k0: r.name, ex: this.stuEx(r.name), regCount: r.enr.length }));
  }
  // 메모 예시(학생별, 실제 저장 전)
  memoEx(name) { return []; }
  // 등록 하나의 상태: 수강 중(등록일 ≤ 오늘 ≤ 종료일·종료일 비면 계속) · 예정(등록일이 오늘 뒤) · 보류(등록일이 아직 없음) · 종료
  enrSt(e) { const T = this.today(), s = e[1], en = e[2]; if (!s || s > T) return '예정'; if (en && en < T) return '종료'; return '수강 중'; }
  // ── 등록 저장은 하나(대표 261208): 학생 > 등록 화면이 브라우저 저장 hada-v3-enr({ lx })에 쓰고, 학생 표는 여기서 읽어 enr를 다시 만든다 ──
  enrLX() { let t = ''; try { t = (typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-enr')) || ''; } catch (e) { t = ''; }
    if (t !== this._enrT) { this._enrT = t; try { this._enrX = (JSON.parse(t || '{}') || {}).lx || {}; } catch (e) { this._enrX = {}; } } return this._enrX || {}; }
  // 등록 줄 = { k0, name, f: { 학생, 클래스, 등록일, 종료일, 보류 } } — 등록 화면(gen-enroll-vals.js stuData)과 같은 순서로 덧씌움
  enrRows() {
    const LX = this.enrLX(), ED = LX.ed || {}, del = LX.del || {}, end = LX.end || {}, src = this.stuSrc0 ? this.stuSrc0() : this.stuData0(), R = [];
    src.forEach((s) => (s.enr || []).forEach((e) => R.push({ k0: s.name + ' · ' + e[0], f: { '학생': s.name, '클래스': e[0], '등록일': e[1] || '', '종료일': e[2] || '' } })));
    (LX.dup || []).forEach((d) => { const i = R.findIndex((r) => r.k0 === d.src); if (i >= 0) R.splice(i + 1, 0, { k0: d.name, f: Object.assign({}, R[i].f) }); });
    (LX.bx || []).forEach((a) => R.push({ k0: a.name, f: Object.assign({}, a.f || {}) }));
    return R.map((r) => { const o = ED[r.k0], f = Object.assign({}, r.f, (o && o.f) || {}); if (end[r.k0]) f['종료일'] = end[r.k0];
      return { k0: r.k0, name: f['학생'] && f['클래스'] ? f['학생'] + ' · ' + f['클래스'] : ((o && o.name) || r.k0), f }; }).filter((r) => !del[this.delKey(r)] && r.f['학생'] && r.f['클래스']);
  }
  // 학생 줄의 enr = [클래스, 등록일, 종료일, 보류, 등록 줄 이름]
  enrMix(D) { const R = this.enrRows(); D.forEach((r) => { r.enr = R.filter((x) => x.f['학생'] === r.name).map((x) => [x.f['클래스'], x.f['등록일'] || '', x.f['종료일'] || '', x.f['보류'] === '켬', x.name]); r.regCount = r.enr.length; }); return D; }
  // 학생 보조창 등록 탭 → 학생 > 등록 화면(그 줄 · 새 등록 · 종료하기). 저장은 등록 화면에서만
  enrGo(o) { if (typeof window !== 'undefined' && window.hadaGo) window.hadaGo('enr', 1, 1, { enrGo: Object.assign({ t: Date.now() }, o) }); else this.flash('학생 > 수강관리 화면에서 엽니다'); }
  // 학생 상태 = 등록들로 계산(고를 수 없음): 하나라도 수강 중 → 재원, 아니면 예정 → 수강 예정, 보류 → 등록 보류, 전부 종료 → 퇴원, 등록 없음 → 신규문의
  // 등록 보류 스위치를 켠 등록(e[3])은 상태 계산에서 빼고, 그것만 있으면 등록 보류(대표 261208 "보류는 보류 체크한 것만")
  stOf(enr, hold) { const E = (enr || []).filter((e) => !e[3]), L = E.map((e) => this.enrSt(e)); if (!L.length) return hold || (enr || []).length ? '수강 보류' : '신규문의'; if (L.includes('수강 중')) return '재원'; if (L.includes('예정')) return '수강 예정'; return '퇴원'; }
  // 등록 보류 = 신규문의를 비우는 손 표시(등록이 없을 때만 뜻이 있음, 대표 261208). LX.hold[열쇠]가 예시 값을 덮음
  holdOf(r) { const H = ((this.state.lx || {}).hold) || {}, k = this.rowKey(r); return k in H ? !!H[k] : !!r.hold; }
  holdSw(on, tog) { return { hdOn: true, hdP: on ? 'true' : 'false', hdBg: on ? '#8A4A0B' : '#CFCCC5', hdX: on ? '14' : '0', hdTog: tog, hdSub: '' }; }
  holdSet(r, on) { const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})); LX.hold = Object.assign({}, LX.hold || {}, { [this.rowKey(r)]: !!on }); this.keepAct(() => this.setState({ lx: LX, mm: null })); this.notice("'" + r.name + "' · " + (on ? '수강 보류로 이동했습니다' : '신규문의로 되돌렸습니다'), before); }
  // 형제/자매 짝(열쇠|열쇠)
  sibPairs(LX) { const X = LX || this.state.lx || {}; return X.sibP || []; }
  sibSet(LX, k, list) { const P = this.sibPairs(LX).filter((p) => !p.split('|').includes(k)); (list || []).forEach((x) => { if (x !== k) P.push(k + '|' + x); }); return P; }
  nwSibTog(k) { const a = this.nwCur(); if (!a) return; const L = (a.sib || []).slice(), i = L.indexOf(k); if (i >= 0) L.splice(i, 1); else L.push(k); this.nwSet('sib', L); }
  // 문의 경로 목록(예시 + 학원이 직접 넣은 것)
  srcList() { return this.optNames('문의 경로').concat(((this.state.lx || {}).src || [])).filter((x, i, a) => a.indexOf(x) === i); }
  // 학년 색(카드 표지 · 인쇄 · 보조창)
  gradeC() { return { '초6': ['#FDEBD9', '#8A4A0B'], '중1': ['#DDF1E3', '#1E6B3A'], '중2': ['#E1EAFB', '#2349A3'], '중3': ['#ECE3F8', '#5B3499'], '고1': ['#D8F0EE', '#14625D'] }; }
  stuEx(name) {
    const E = {};
    return E[name] || ['', '', '', '', '', '', '', '', '', ''];
  }
  // C-P20 학생 추가: 한 명 / 여러 명(엑셀·CSV 올리기). 메뉴 z100, 큰 창 덮개 200. 파일은 브라우저에서만 읽음 — "추가"를 누르기 전에는 저장 없음
  BF() { return [['name', '이름'], ['school', '학교'], ['grade', '학년'], ['gender', '성별'], ['bd', '생년월일'], ['status', '상태'], ['sp', '학생 연락처'], ['pp', '보호자 연락처'], ['pr', '우선 연락 대상']]; }
  // 창 전체 키: 큰 창이 열려 있으면 표로 키를 보내지 않음 · Esc 닫기 · N = 한 명 추가 바로
  amBkKd(e) {
    const S = this.state, t = e && e.target, k = e && e.key;
    if (S.bk && !S.bk.hide) { if (k === 'Escape') { if (e.preventDefault) e.preventDefault(); this.bkClose(); } return true; }
    if (S.am && k === 'Escape') { this.amOpen(false); return true; }
    if (e && (e.ctrlKey || e.metaKey) && !e.altKey && (k === 'f' || k === 'F' || k === 'ㄹ') && typeof document !== 'undefined' && document.querySelector('[data-tabl]') && (S.stab || 0) !== 5) { if (e.preventDefault) e.preventDefault(); this.tsOpen(); return true; }
    if (S.tmOpen && k === 'Escape') { this.setState({ tmOpen: false }); return true; }
    if (t && t.closest && t.closest('[data-am]')) return true;
    const inForm = t && t.closest && t.closest('input,textarea,select,[contenteditable="true"]');
    if (!inForm && e && !e.ctrlKey && !e.metaKey && !e.altKey && (k === 'n' || k === 'N' || k === 'ㅜ') && typeof document !== 'undefined' && document.querySelector('[data-addbtn]')) { if (e.preventDefault) e.preventDefault(); this.amOpen(false); if (this.addBusy()) { this.nwFlash(); return true; } this.addNew(); return true; }
    return false;
  }
  bkSet(o) { const b = this.state.bk; if (!b) return; this.setState({ bk: Object.assign({}, b, o) }); }
  bkOpen() { this.endNew(); this.setState({ bk: { step: 1 }, am: false }); if (typeof setTimeout !== 'undefined' && typeof document !== 'undefined') setTimeout(() => { const el = document.querySelector('[data-bkpick]'); if (el && el.focus) el.focus(); }, 40); }
  bkClose() { const b = this.state.bk; if (!b) return; if (b.step === 4) { this.bkSet({ hide: true }); return; } this.setState({ bk: null }); }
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
    if (!n.status.trim()) { n.status = '신규문의'; note.status = '비어 있어 기본값'; } else { const s = n.status.replace(/\s/g, ''), M = { 재원: '재원', 재원생: '재원', 신규문의: '신규문의', 수강예정: '수강 예정', 등록보류: '수강 보류', 수강보류: '수강 보류', 퇴원: '퇴원', 퇴원생: '퇴원' }; if (M[s]) n.status = M[s]; else e.status = '없는 상태'; }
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
    const S = this.state, bk = S.bk; if (!bk) return; const J = this.bkJudge(bk), list = J.filter((x) => x.kind === 'add'); if (!list.length) return;
    const prev = S.lx || {}, batch = 'b-' + Date.now().toString(36), nOut = J.filter((x) => x.kind === 'fix' || x.kind === 'rm').length, nSkip = J.filter((x) => x.kind === 'dup').length;
    this.bkMemSave(bk); this.bkSet({ step: 4, done: 0, total: list.length, hide: false });
    const per = Math.max(1, Math.ceil(list.length / 40)), ticks = Math.ceil(list.length / per), wait = Math.max(25, Math.min(120, Math.floor(1500 / ticks)));
    let k = 0;
    const tick = () => {
      const S1 = this.state; if (!S1.bk) return;
      const LX = JSON.parse(JSON.stringify(S1.lx || {})); LX.add = (LX.add || []).slice(); LX.sch = (LX.sch || []).slice();
      for (let c = 0; c < per && k < list.length; c++, k++) { const n = list[k].n; this._nseq = (this._nseq || 0) + 1; LX.add.push({ nid: 'n-' + Date.now().toString(36) + '-' + this._nseq, bulk: batch, name: n.name, school: n.school, grade: n.grade, status: n.status, gender: n.gender, bd: n.bd, sp: n.sp, pp: n.pp, pr: n.pr }); if (n.school && !(this.SCH0 || []).includes(n.school) && !LX.sch.includes(n.school)) LX.sch.push(n.school); }
      this.setState({ lx: LX, bk: Object.assign({}, S1.bk, { done: k }) });
      this._bkT = setTimeout(k < list.length ? tick : () => this.bkDone(prev, batch, k, nOut, nSkip), k < list.length ? wait : 300);
    };
    this._bkT = setTimeout(tick, 200);
  }
  bkDone(prev, batch, n, nOut, nSkip) {
    const ids = {}; ((this.state.lx || {}).add || []).forEach((a) => { if (a.bulk === batch) ids[a.nid] = true; });
    clearTimeout(this._mvT);
    this.setState({ bk: null, stab: 6, mv: null, row: 0, none: true, aside: false, sel: {}, anc: null, pop: null, hm: null, mm: null, fm: null, flashSet: ids });
    this.cbFlash();
    const more = nOut && nSkip ? nOut + '명은 제외하고 ' + nSkip + '명은 건너뜀' : (nOut ? nOut + '명은 뺌' : (nSkip ? nSkip + '명은 건너뜀' : ''));
    this.notice(n + '명을 추가했습니다' + (more ? ' · ' + more : ''), prev, 10000);
    clearTimeout(this._fsT); this._fsT = setTimeout(() => this.setState({ flashSet: null }), 1500);
  }
  bkVals(v, accent) {
    const S = this.state, bk = S.bk; v.bkOn = !!(bk && !bk.hide); v.bkMini = !!(bk && bk.hide && bk.step === 4);
    v.bkS1 = false; v.bkS2 = false; v.bkS3 = false; v.bkS4 = false;
    if (!bk) return;
    const st = bk.step || 1, off = { bg: '#EFEEEB', ink: '#6B6962' };
    v.bkSteps = ['파일 업로드', '칸 맞추기', '확인', '추가'].map((t, j) => { const done = j + 1 < st, on = j + 1 === st; return { t, n: done ? '' : String(j + 1), done, bg: done || on ? accent : '#EFEEEB', ink: done || on ? '#FFFFFF' : '#6B6962', tc: on ? '#1F1E1B' : (done ? '#2E2D29' : '#6B6962'), wt: on ? 700 : 500, lineOn: j < 3 }; });
    v.bkClose = () => this.bkClose(); v.bkShow = () => this.bkSet({ hide: false });
    v['bkS' + st] = true; v.bkPrevOn = st === 2 || st === 3; v.bkPrev = () => this.bkSet({ step: st - 1 });
    v.bkFootC = '#6B6962'; v.bkNextOn = true; v.bkNextT = '다음'; let dis = false;
    v.bkTot = bk.total || 0; v.bkDone = bk.done || 0; v.bkPct = bk.total ? Math.round((bk.done || 0) / bk.total * 100) : 0;
    if (st === 1) {
      const s = bk.st || '', E = { read: '이 파일은 읽을 수 없습니다. .xlsx 또는 .csv로 저장해 다시 업로드해 주세요.', many: (bk.n || 0) + '명이 있습니다. 한 번에 500명까지 — 파일을 나누어 업로드해 주세요.', empty: '학생 줄이 없습니다. 첫 줄은 열 이름, 둘째 줄부터 학생입니다.' };
      v.bkZoneBd = bk.drag ? accent : (s === 'err' ? '#9B2C20' : '#CFCCC5'); v.bkZoneBg = bk.drag ? '#F1F4FB' : '#FFFFFF'; v.bkZoneIc = bk.drag ? accent : '#9A978F';
      v.bkZoneT = bk.drag ? '놓으면 업로드합니다' : (s === 'reading' ? bk.fname + ' 읽는 중…' : (s === 'ok' ? bk.fname : '엑셀(.xlsx)·CSV 파일을 여기에 끌어 놓거나')); v.bkZoneW = s === 'ok' ? 700 : 400;
      v.bkPickOn = !bk.drag && s !== 'reading'; v.bkPickT = s === 'ok' ? '다른 파일' : '파일 고르기';
      v.bkErrOn = s === 'err'; v.bkErrT = E[bk.err] || E.read; v.bkOkOn = s === 'ok'; v.bkOkT = s === 'ok' ? bk.body.length + '명 · 열 ' + bk.head.length + '개' : '';
      const SH = bk.sheets || []; v.bkShOn = SH.length > 1 && s !== 'reading'; v.bkSh = SH.map((x, j) => { const on = j === bk.si; return { t: x.name, on: on ? 'true' : 'false', bd: on ? accent : '#CFCCC5', bg: on ? '#E8EDF8' : '#FFFFFF', ink: on ? accent : '#2E2D29', wt: on ? 700 : 400, pick: () => this.bkLoad(SH, j, bk.fname) }; });
      v.bkPick = () => { const el = typeof document !== 'undefined' && document.querySelector('[data-bkfile]'); if (el) el.click(); };
      v.bkIn = (e) => { const t = e && e.target, f = t && t.files && t.files[0]; if (f) this.bkFile(f); if (t) t.value = ''; };
      v.bkDOver = (e) => { if (e && e.preventDefault) e.preventDefault(); if (!this.state.bk.drag) this.bkSet({ drag: true }); };
      v.bkDLeave = (e) => { const z = e && e.currentTarget, r = e && e.relatedTarget; if (z && r && z.contains && z.contains(r)) return; this.bkSet({ drag: false }); };
      v.bkDrop = (e) => { if (e && e.preventDefault) e.preventDefault(); const f = e && e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) this.bkFile(f); else this.bkSet({ drag: false }); };
      v.bkTpl = () => this.bkTpl();
      v.bkFoot = '받는 파일 .xlsx · .csv · 500명까지 · 첫 줄은 열 이름'; dis = s !== 'ok';
      v.bkNext = () => { if (this.state.bk && this.state.bk.st === 'ok') this.bkSet({ step: 2 }); };
    }
    if (st === 2) {
      const F = this.BF(), used = {}; bk.map.forEach((k) => { if (k) used[k] = true; });
      v.bkMap = bk.head.map((h, c) => { const k = bk.map[c] || '', w = bk.how[c] || '';
        const f0 = (bk.body.find((r) => r[c]) || [])[c] || '', fo = {}; F.forEach(([fk]) => { fo[fk] = ''; }); if (k) fo[k] = f0; const first = k && k !== 'status' ? (this.bkNorm(fo).n[k] || f0) : f0;
        return { h: h || '(빈 열 이름)', first, v: k, bd: k ? '#CFCCC5' : '#E3E1DC', ink: k ? '#1F1E1B' : '#6B6962',
          tag: k ? w : '칸 없음', tc: !k ? '#9A978F' : (w === '비슷한 이름' ? '#8A4A0B' : '#6B6962'),
          opts: [{ v: '', t: '가져오지 않음', dis: false }].concat(F.map(([fk, l]) => ({ v: fk, t: l + (fk === 'name' ? ' (꼭)' : ''), dis: !!used[fk] && fk !== k }))),
          ch: (e) => { const val = (e && e.target && e.target.value) || '', b = this.state.bk, M = b.map.slice(), H = b.how.slice(); M[c] = val; H[c] = val ? '직접 고름' : ''; this.bkSet({ map: M, how: H, edits: {}, rm: {}, dupAdd: {} }); } }; });
      const nOk = bk.map.filter(Boolean).length, hasName = bk.map.includes('name');
      v.bkFoot = hasName ? bk.body.length + '명 · 열 ' + bk.head.length + '개 중 ' + nOk + '개 맞춤' : '이름 열을 골라 주세요'; if (!hasName) v.bkFootC = '#9B2C20'; dis = !hasName;
      v.bkNext = () => { const b = this.state.bk; if (b && b.map.includes('name')) { this.bkMemSave(b); this.bkSet({ step: 3 }); } };
    }
    if (st === 3) {
      const J = this.bkJudge(bk), cnt = { add: 0, fix: 0, dup: 0, rm: 0 }; J.forEach((x) => { cnt[x.kind]++; });
      const JK = { add: ['추가', '#1E6B3A', '#E7F3EC'], fix: ['수정할 것', '#9B2C20', '#FBEAE7'], dup: ['같은 이름', '#8A4A0B', '#FDEBD9'], rm: ['뺌', '#6B6962', '#EFEEEB'] };
      v.bkCnt = [['add', '추가'], ['fix', '수정할 것'], ['dup', '같은 이름']].filter(([k]) => k === 'add' || cnt[k]).map(([k, t]) => ({ t, n: cnt[k], ink: JK[k][1], bg: JK[k][2] })); if (cnt.rm) v.bkCnt.push({ t: '뺌', n: cnt.rm, ink: '#6B6962', bg: '#EFEEEB' });
      v.bkOnlyOn = cnt.fix > 0 || bk.only; v.bkOnly = bk.only ? 'true' : 'false'; v.bkOnlyT = () => this.bkSet({ only: !this.state.bk.only });
      const W = { name: 130, school: 110, grade: 80, gender: 90, bd: 120, status: 110, sp: 140, pp: 140, pr: 110 }, cols = this.BF().filter(([k]) => k === 'name' || bk.map.includes(k));
      v.bkCols = cols.map(([, t]) => ({ t })); v.bkGtc = '128px ' + cols.map(([k]) => W[k] + 'px').join(' ') + ' 44px';
      v.bkRows = J.filter((x) => !bk.only || x.kind === 'fix' || (bk.edits || {})[x.i]).map((x) => { const i = x.i, E = (bk.edits || {})[i] || {}, rm = x.kind === 'rm';
        return { j: JK[x.kind][0], jc: JK[x.kind][1], jbg: JK[x.kind][2], op: rm ? '0.55' : '1', dupOn: x.dup === 'strong' && !rm && x.kind !== 'fix', dupV: (bk.dupAdd || {})[i] ? 'add' : 'skip',
          dupCh: (e) => { const D = Object.assign({}, this.state.bk.dupAdd || {}); if (e && e.target && e.target.value === 'add') D[i] = true; else delete D[i]; this.bkSet({ dupAdd: D }); },
          rmL: rm ? '다시 입력' : '이 줄 제거', rmD: rm ? 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5' : 'M18 6 6 18M6 6l12 12', rmF: () => { const R = Object.assign({}, this.state.bk.rm || {}); if (R[i]) delete R[i]; else R[i] = true; this.bkSet({ rm: R }); },
          cells: cols.map(([k, lab]) => { const err = x.e[k] || '', edit = !rm && (!!err || E[k] !== undefined), raw = this.bkVal(bk, i)[k];
            return { lab: lab + ' 수정', edit, show: !edit, val: raw, t: x.n[k] || (k === 'name' ? '' : '—'), ink: x.n[k] ? '#1F1E1B' : '#9A978F', errOn: !!err && !rm, err, errA: err ? '1' : '0', bd: err ? '#9B2C20' : '#CFCCC5',
              noteOn: !err && !rm && (!!x.note[k] || (k === 'name' && x.dup === 'weak')), note: k === 'name' && x.dup === 'weak' ? '같은 이름 있음' : (x.note[k] || ''),
              inp: (e) => { const b = this.state.bk, ED = Object.assign({}, b.edits || {}); ED[i] = Object.assign({}, ED[i] || {}, { [k]: (e && e.target && e.target.value) || '' }); this.bkSet({ edits: ED }); } }; }) }; });
      v.bkEmptyOn = v.bkRows.length === 0;
      v.bkFoot = cnt.fix ? '수정할 것 ' + cnt.fix + '줄은 수정하거나 제거해야 추가됩니다' : (cnt.dup ? '같은 이름 ' + cnt.dup + '줄은 건너뜁니다' : '모두 추가할 수 있습니다'); if (cnt.fix) v.bkFootC = '#8A4A0B';
      v.bkNextT = cnt.add + '명 추가'; dis = cnt.add === 0; v.bkNext = () => this.bkRun();
    }
    if (st === 4) { v.bkProgT = '추가하는 중 · ' + (bk.done || 0) + ' / ' + (bk.total || 0) + '명'; v.bkFoot = ''; v.bkNextT = '닫기'; v.bkNext = () => this.bkClose(); }
    v.bkNextDis = dis ? 'true' : 'false'; v.bkNextBg = st === 4 ? '#FFFFFF' : (dis ? off.bg : accent); v.bkNextInk = st === 4 ? '#2E2D29' : (dis ? off.ink : '#FFFFFF'); v.bkNextBd = st === 4 ? '#CFCCC5' : 'transparent'; v.bkNextCur = dis ? 'default' : 'pointer';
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
    const ed = { key: this.rowKey(r), name: r.name || '', school: r.school || '', grade: r.grade || '', gender: ex[0] || '', bd: String(ex[1] || '').replace(/\//g, '.'), sp: ex[2] || '', gp, gpo: Object.keys(gp).filter((g) => gp[g]), ge: pk || '어머니', pr: pk, rel, iq: String(ex[5] || '').replace(/\//g, '.'), addr: ex[8] || '', src: ex[6] || '', want: String(ex[7] || '').replace(/\//g, '.'), sib: (r.sib || []).slice(), hold: !!r.hold, lw: r.lw || '', inqx: r.inqx || '', stp: this.stuStep(r), noEnr: !(r.enr || []).length };
    ed.orig = JSON.stringify(ed); return ed;
  }
  // C-P14 08 저장 표시: 입력이 멈추고 0.6초 뒤 저장, 0.4초 넘을 때만 '저장 중'
  nwSave(name) {
    if (typeof setTimeout === 'undefined') return; clearTimeout(this._sv1); clearTimeout(this._sv2);
    if (!String(name || '').trim()) return;
    this._sv1 = setTimeout(() => this.nwUp({ sv: 'saving' }), 400);
    this._sv2 = setTimeout(() => { clearTimeout(this._sv1); this.nwUp({ sv: 'saved', svAt: Date.now() }); }, 900);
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
    delete b.draft; b.name = String(b.name).trim(); b.pr = pr === '기타' ? (b.rel || '기타') : pr; b.pp = pr ? b.gp[pr] : ''; b.addr = String(b.addr || '').trim(); if ((b.sib || []).length) LX.sibP = this.sibSet(LX, b.nid, b.sib); delete b.sib; if (b.hold) LX.hold = Object.assign({}, LX.hold || {}, { [b.nid]: true }); delete b.hold;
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
    const o = { name: String(e.name).trim(), school: e.school, grade: e.grade, gender: e.gender, bd: e.bd, sp: e.sp, gp: e.gp, gpo: e.gpo, rel: e.rel, prK: pr, pr: pr === '기타' ? (e.rel || '기타') : pr, pp: pr ? e.gp[pr] : '', iq: e.iq, src: e.src || '', want: e.want || '', addr: String(e.addr || '').trim(), lw: e.lw || '', inqx: e.inqx || '' };
    { let o9 = {}; try { o9 = JSON.parse(e.orig || '{}'); } catch (x9) { o9 = {}; } if (e.stp && e.stp !== o9.stp) this.stuStepSet(String(e.name).trim(), e.stp); }   /* 상담 단계 바꾸기(신규문의 · 카드 끌기) → 그 학생 상담 기록 */
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: o }); LX.sibP = this.sibSet(LX, e.key, e.sib); if (e.noEnr) LX.hold = Object.assign({}, LX.hold || {}, { [e.key]: !!e.hold });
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
    // C-P14 05: 닫으면 정렬 자리로 가며 1.5초간 #F1F4FB로 칠해 어디 갔는지 알림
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
  schMeta(x) { const lv = ({ 초: '초등학교', 중: '중학교', 고: '고등학교' })[this.schLv(x)] || ''; return lv + (this.schOff(x) ? (lv ? ' · ' : '') + '사용 중지' : ''); }
  schOff(sc) { const M = this.schMenu().find((x) => x.name === sc); return !!M && !M.inUse; }
  schList() {
    const all = this.SCH0.concat((this.state.lx || {}).sch || []).filter((x, i, a) => a.indexOf(x) === i), n = {};
    this.stuData().forEach((r) => { if (r.school && !r.nid) n[r.school] = (n[r.school] || 0) + 1; });
    return all.map((x, i) => ({ x, i, c: n[x] || 0 })).sort((a, b) => b.c - a.c || a.i - b.i).map((o) => o.x);
  }
  nwFields(r, accent, cur) {
    if (!r) return [];
    const S = this.state, u = S.nwu || {}, err = u.err || {}, stC = this.stC();
    const opt = (label, on, pick, dc, k) => ({ label, on, k: k ? '1' : '0', bg: on ? '#E8EDF8' : '#FFFFFF', ink: on ? accent : '#2E2D29', bd: on ? accent : '#CFCCC5', wt: on ? 700 : 400, pick, dot: !!dc, dc: dc || '' });
    const base = { labD: 'block', isPair: false, isDd: false, moreOn: false, spOpen: false, isIn: false, isCh: false, hasPre: false, canAdd: false, adding: false, notAdding: true, req: false, lc: '#6B6962', v: '', ph: '', in: () => {}, blur: () => {}, foc: () => {}, errOn: false, errT: '', errA: '0', bd: '#CFCCC5', ageOn: false, age: '', opts: [], pre: [], prOn: false, prIs: false, prT: '', prPick: () => {}, prBtnOn: false, prP: 'false', prBg: '', prInk: '', prBd: '', prWt: 500, prCur: 'default', prTip: '', isRo: false, roT: '', roC: '', roN: '', roA: '· 자동', pgc: 'minmax(0,3fr) minmax(0,2fr)', secOn: false, secT: '', secBt: '0', secPt: '0', secMt: '0', isRel: false, relOpen: false, relChips: [], relList: [], relEmpty: false, relQ: '', relN: '', relIn: () => {}, relTog: () => {}, relDone: () => {}, relKey: () => {}, hintOn: false, hintT: '', im: 'numeric', hdOn: false, hdP: 'false', hdBg: '', hdX: '0', hdTog: () => {}, hdSub: '' };
    const ch = (label, key, opts, cur, dots) => { const t0 = Math.max(0, opts.indexOf(cur)); return Object.assign({}, base, { label, isCh: true, opts: opts.map((x, i) => Object.assign(opt(x, x === cur, () => { this.nwSet(key, x === cur ? '' : x); if (this.state.ie === key) this.ieCommit(); }, dots ? (stC[x] || '#6B6962') : null, i === t0), { ti: i === t0 ? '0' : '-1' })) }); };
    const tx = (label, key, ph, kind) => { const v = r[key] || '', e = err[key] || '', bi = kind === 'bd' ? this.bdInfo(v) : {}; return Object.assign({}, base, { label, isIn: true, v, ph, lc: e ? '#9B2C20' : '#6B6962', in: (ev) => { const raw = (ev && ev.target && ev.target.value) || ''; this.nwSet(key, kind === 'ph' ? this.fmtPh(raw) : kind === 'bd' || kind === 'day' ? this.fmtBd(raw) : kind === 'dt' ? this.fmtDt(raw) : raw); }, im: kind === 'txt' ? 'text' : 'numeric', blur: () => this.nwBlur(key, kind), errOn: !!e, errT: e, errA: e ? '1' : '0', bd: e ? '#9B2C20' : '#CFCCC5', ageOn: kind === 'bd' && !!bi.age && !e, age: bi.age || '', ageR: kind === 'bd' ? 44 : 12 }, kind === 'bd' || kind === 'dt' || kind === 'day' ? this.nwCal(v, accent, key, kind, label) : { calOn: false, calOpen: false }); };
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
    const ppC = Object.assign({}, base, { label: '보호자 연락처', lc: err['gp:' + ge] ? '#9B2C20' : '#6B6962', hasPre: true, pre: GK.map((x) => Object.assign(opt(gl(x), x === ge, () => this.nwSet('ge', x), gp[x] ? (x === epr ? '#2F4FA8' : '#9A978F') : null, false), { prT: false })),
      prBtnOn: true, prP: isPr ? 'true' : 'false', prBg: isPr ? '#E1EAFB' : '#FFFFFF', prInk: isPr ? '#2349A3' : (hasN ? '#2E2D29' : '#B7B4AD'), prBd: isPr ? '#A9BEEA' : '#CFCCC5', prWt: isPr ? 700 : 500, prCur: hasN ? 'pointer' : 'default',
      prTip: isPr ? gl(ge) + ' 번호로 먼저 연락합니다(우선 연락처)' : (hasN ? gl(ge) + ' 번호를 우선 연락처로' : '번호를 적으면 우선 연락처로 정할 수 있습니다'), prPick: () => { if (hasN) this.nwSet('pr', ge); } });
    const ppI = Object.assign(tx('보호자 연락처', 'gp:' + ge, '예: 010-0000-0000', 'ph'), { v: gp[ge] || '', labD: 'none' });
    const out = [ppC];
    if (ge === '기타') { const RL = this.relList(), rDd = this.nwDd('rel', '학생과의 관계', RL.map((x) => ({ x, lv: '' })), r.rel || '', { search: true, ph: '관계 찾기·직접 입력', empty: '관계 고르기', lv: '', allowNew: true }, accent); out.push(Object.assign({}, base, { label: '', labD: 'none', isPair: true, pair: [rDd] })); }
    out.push(ppI); const pp = out;
    // 그 자리 고치기(대표 261208): 보호자마다 줄 하나 — 번호 칸만, 기타는 관계 목록(고르기·직접 입력) + 번호, 우선 연락은 칩으로 고르면 바로 저장
    const gpI = (g) => Object.assign(tx(gl(g) + ' 연락처', 'gp:' + g, '예: 010-0000-0000', 'ph'), { v: gp[g] || '', labD: 'none' });
    const relD = this.nwDd('rel', '학생과의 관계', this.relList().map((x) => ({ x, lv: '' })), r.rel || '', { search: true, ph: '관계 찾기·직접 입력', empty: '관계 고르기 (예: 할머니)', lv: '', allowNew: true }, accent);
    const relP = Object.assign({}, base, { label: '', labD: 'none', isPair: true, pair: [Object.assign({}, relD, { ldD: 'none', pos: 'right:0' })], pgc: 'minmax(0,1fr)' });
    // 드롭다운(대표 261208): 성별, 우선 연락(번호 적힌 보호자만 목록에)
    const one = (d) => Object.assign({}, base, { label: '', labD: 'none', isPair: true, pair: [Object.assign({}, d, { ldD: 'none', pos: 'right:0' })], pgc: 'minmax(0,1fr)' });
    const gdF = one(this.nwDd('gender', '성별', ['여학생', '남학생'].map((x) => ({ x, lv: '' })), r.gender || '', { search: false, empty: '성별 고르기', lv: '', allowNew: false }, accent));
    const prL = GK.filter((g) => gp[g]), prD = one(this.nwDd('pr', '우선 연락', prL.map((g) => ({ x: gl(g), lv: '' })), epr && gp[epr] ? gl(epr) : '', { search: false, empty: prL.length ? '우선 연락 고르기' : '보호자 번호를 먼저 적어 주세요', lv: '', allowNew: false }, accent));
    const prF = Object.assign({}, base, { label: '우선 연락', labD: 'none', isCh: true, opts: GK.map((x, i) => { const has = !!gp[x], on = has && x === epr; return Object.assign(opt(gl(x), on, () => { if (!has) { this.flash(gl(x) + ' 번호를 먼저 적어 주세요'); return; } this.nwSet('pr', x); if (this.state.ie === 'pr') this.ieCommit(); }, null, i === 0), { ti: i === 0 ? '0' : '-1' }, has ? {} : { ink: '#A3A099', bd: '#E3E1DC' }); }) });
    // 상태: 고르지 않음 — 등록이 없으니 신규문의, 등록을 넣으면 등록일·종료일로 바뀜
    const noEnr = cur ? !(cur.enr || []).length : true, hd = !!r.hold, st0 = noEnr ? (hd ? '수강 보류' : '신규문의') : cur.status;
    const stF = Object.assign({}, base, { label: '상태', isRo: true, roT: st0, roC: stC[st0] || '#6B6962', roN: noEnr ? '수강등록하면 수강 시작일·종료일로 저절로 바뀝니다' : '수강 탭의 수강 시작일·종료일로 저절로 정해집니다', roA: noEnr ? '· 수강 전' : '· 자동' }, noEnr ? this.holdSw(hd, () => this.nwSet('hold', !hd)) : {});
    const iqH = cur ? '문의 받은 때로 수정할 수 있습니다' : '추가한 때로 채움 · 문의 받은 때로 수정할 수 있습니다', iqF = Object.assign(tx('문의 일시', 'iq', '예: 2026.12.08 14:30', 'dt'), { hintOn: !err.iq, hintT: iqH });
    const srcDd = this.nwDd('src', '문의 경로', this.srcList().map((x) => ({ x, lv: '' })), r.src || '', { search: true, ph: '경로 찾기·직접 입력', empty: '경로 고르기', lv: '', allowNew: true }, accent), srcF = Object.assign({}, base, { label: '', labD: 'none', isPair: true, pair: [srcDd] });
    const wantF = tx('희망 시작일', 'want', '예: 2027.01.05', 'day'), adF = Object.assign(tx('주소', 'addr', '예: 봄내시 새솔로 12', 'txt'), { ageOn: false });
    const io = (x) => Object.assign({}, x, { labD: 'none', secOn: false });
    this._ieF = { school: [io(Object.assign({}, sch, { pair: [Object.assign({}, sDd, { ldD: 'none', pos: 'right:0' })], pgc: 'minmax(0,1fr)' }))], grade: [io(Object.assign({}, sch, { pair: [Object.assign({}, gDd, { ldD: 'none', pos: 'right:0' })], pgc: 'minmax(0,1fr)' }))], gender: [io(gdF)], bd: [io(tx('생년월일', 'bd', '예: 2012.03.14', 'bd'))], sp: [io(tx('학생 연락처', 'sp', '예: 010-0000-0000', 'ph'))], gp: pp.map(io), 'gp:어머니': [io(gpI('어머니'))], 'gp:아버지': [io(gpI('아버지'))], 'gp:기타': [io(relP), io(gpI('기타'))], pr: [io(prD)], iq: [io(Object.assign({}, iqF, { hintOn: false }))], src: [io(Object.assign({}, srcF, { pair: srcF.pair.map((d) => Object.assign({}, d, { ldD: 'none', pos: 'right:0' })), pgc: 'minmax(0,1fr)' }))], want: [io(wantF)], addr: [io(adF)], sib: [io(this.nwSibF(r, cur, base))] };
    const sec = (x, t, first) => Object.assign({}, x, { secOn: true, secT: t, secBt: first ? '0' : '1px solid #DAD8D2', secPt: first ? '0' : '16px', secMt: first ? '0' : '6px' });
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
      relList: L2.map((x, i) => ({ t: x.name, lv: lv(x), on: i === si ? 'true' : 'false', bg: i === si ? '#F1F4FB' : 'transparent', pick: () => pk(x) })),
      relEmpty: !L2.length, relN: '', relDone: () => this.nwDdPop(false),
      relKey: (e) => this.sibKey(e) });
  }
  // 형제/자매 찾기 칸: 고를 수 있는 학생(나·이미 고른 학생 빼고, 이름·학교로 거름)
  sibL2() { const a = this.nwCur() || {}, ch = a.sib || [], u = this.state.nwu || {}, q = u.sp === 'sib' ? String(u.spq || '').trim() : '';
    return this.stuData().filter((x) => !x.draft && this.rowKey(x) !== this._sibSelf && !ch.includes(this.rowKey(x)) && (!q || x.name.includes(q) || String(x.school || '').includes(q))).slice(0, 60); }
  sibPick(x) { this.nwSibTog(this.rowKey(x)); this.nwUp({ sp: 'sib', spq: '', spi: 0 }); }
  // 정보 탭 줄(그 자리 고치기, C-P10 속성 줄 · 수정 중): 줄을 누르면 값 자리에 입력 칸, 바깥을 누르거나 Enter·고르기로 저장, Esc 취소
  // 보조창 폭(대표 261208): 왼쪽 끝을 끌어 넓히기·좁히기(340 ~ 표가 480 남을 때까지, 최대 760), 두 번 누르면 기본 380, 브라우저에 기억
  // 알림톡 탭(대표 261208): 이 학생 연락처로 보낸 알림톡 기록(예시) — 최근 것이 위
  alimVals(r) {
    const nm = (r && r.name) || '', enr = !!(r && (r.enr || []).length), to = (r && this.attrText(r, '우선 연락 대상')) || '보호자';
    const L = [];
    return { alimN: L.length, alimNone: !L.length, alims: L.map(([tp, at, txt, st]) => { const ok = st === '발송됨'; return { tp, txt, st, meta: at + ' · ' + to, sbg: ok ? '#DDF1E3' : '#FBE3E0', sink: ok ? '#1E6B3A' : '#9B2C20' }; }) };
  }
  ieSecs(sel0, isNw0, edOn, ie, accent, all) {
    const S = this.state, fr = isNw0 ? sel0 : (edOn ? S.ed : this.edView(sel0)), err = (S.nwu || {}).err || {}, GK = this.GK();
    const FL = (isNw0 || edOn) ? (this.nwFields(fr, accent, isNw0 ? null : sel0), this._ieF || {}) : {};
    const ds = (x) => this.dtShow(x || ''), gl = (g) => (g === '기타' ? (fr.rel || '기타') : g), pr = this.nwPr(fr), gp = fr.gp || {};
    const byK = {}; (all || []).forEach((x) => { if (!x.draft) byK[this.rowKey(x)] = x; });
    const sibN = (fr.sib || []).filter((k) => byK[k]).map((k) => byK[k].name).join(', ');
    const noE = isNw0 ? true : !(sel0.enr || []).length, hd = isNw0 ? !!fr.hold : !!sel0.hold, st = isNw0 ? (hd ? '수강 보류' : '신규문의') : sel0.status;
    const gRows = GK.map((g) => ['gp:' + g, gl(g), gp[g] || '']).concat([['pr', '우선 연락', pr && gp[pr] ? gl(pr) : '']]);
    const G = [['기본', [['school', '학교', fr.school], ['grade', '학년', fr.grade], ['gender', '성별', fr.gender], ['bd', '생년월일', ds(fr.bd)], ['addr', '주소', fr.addr], ['sib', '형제/자매', sibN]]],
      ['연락처', [['sp', '학생', fr.sp]].concat(gRows)],
      ['문의', [['iq', '문의 일시', ds(fr.iq)], ['src', '문의 경로', fr.src], ['want', '희망 시작일', ds(fr.want)]].concat(noE ? [['hold', '수강 보류', '']] : [])]];
    // 설명은 줄 이름 옆 (?)에만(대표 261208)
    const HLP = { hold: '수강이 없는 학생만 씁니다. 켜면 신규문의에서 빠져 수강 보류로 가고, 끄면 신규문의로 돌아옵니다.', pr: '알림톡·연락을 이 보호자 번호로 먼저 보냅니다. 번호를 적은 보호자만 고를 수 있습니다.', addr: '등·하원 차량이나 우편 안내에 씁니다. 동·호수까지 적지 않아도 됩니다.', sib: '이 학원에 다니는 형제·자매를 이어 둡니다. 이름이나 학교로 찾아 추가하고, 이어 둔 학생은 서로의 정보에 함께 보입니다.' };
    const eOf = (id) => (id === 'gp' ? GK.map((g) => err['gp:' + g]).find(Boolean) : err[id]) || '';
    // 표 칸 잇기: 고른 칸(cs) · 칸 입력창(ce)이 이 학생의 같은 줄이면 그 줄을 켜고, 칸에서 치는 글자를 그대로 보여 줌
    const r0 = isNw0 ? null : sel0, cs = S.cs, ce = S.ce && !S.ce.ghost && r0 && S.ce.key === this.rowKey(r0) ? S.ce.k : null, lk = ce || (!ie && r0 && cs && cs.rk === r0.name && (!cs.key || cs.key === this.sk(r0)) ? this.cellKey(r0, cs.a) : null);
    const lkK = lk ? this.rowKey(r0) + '|' + lk : ''; if (lkK !== this._lkK) { this._lkK = lkK; if (lk && typeof requestAnimationFrame !== 'undefined' && typeof document !== 'undefined') requestAnimationFrame(() => { const el = document.querySelector('[data-ierow="' + lk + '"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }); }
    return G.map(([title, rows], gi) => ({ title, tc: accent, bt: gi ? '1px solid #DAD8D2' : '0', pt: gi ? '16px' : '0', rows: rows.map(([id, k, x, g]) => {
      const lkd = lk === id && ie !== id;
      const act = ie === id, ro = id === 'hold', e = eOf(id), sw = ro && noE ? this.holdSw(hd, () => (isNw0 ? this.nwSet('hold', !hd) : this.holdSet(sel0, !hd))) : null;
      return { id, k, lkS: lkd ? 'background:#EEF2FB' : 'outline:0', v: x || '비어 있음', sub: id === 'bd' && x ? (this.bdInfo(fr.bd).age || '') : '', ink: x ? '#1F1E1B' : '#A3A099', view: !act && !ro, act, actS: act || ro ? '1' : '0', hiS: S.ce && S.ce.k === id && S.ce.key === this.rowKey(sel0) ? '1' : '0', fl: act ? (FL[id] || []) : [], cur: ro ? 'default' : (act ? 'default' : 'pointer'), lpt: act && !['sib'].includes(id) ? '10px' : '0', tip: ro ? '' : (act ? '' : '눌러서 수정'), hlpOn: !!HLP[id], hlpT: HLP[id] || '', hlpO: this.state.hlp === id && this._hlpOn === id ? '1' : '0', hlpX: this.state.hlp === id && this._hlpOn === id ? 'true' : 'false',
        hlpTog: (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); this.hlpTog(id); },
        errOn: false, errT: e, hdOn: !!sw, hdP: sw ? sw.hdP : 'false', hdBg: sw ? sw.hdBg : '', hdX: sw ? sw.hdX : '0', hdSub: sw ? sw.hdSub : '', hdTog: sw ? (ev) => { if (ev && ev.stopPropagation) ev.stopPropagation(); sw.hdTog(); } : () => {},
        go: (ev) => { if (ro || act) return; if (ev && ev.target && ev.target.closest && ev.target.closest('button,input')) { if (ev.target.closest('[data-ierow] [data-ddpop]')) return; } this.ieGo(id, g); } };
    }) }));
  }
  GK() { return ['어머니', '아버지', '기타']; }
  // 기타 보호자 관계(예시) + 직접 넣은 것(학원별 기억)
  relList() { return ['할머니', '할아버지', '이모', '고모', '삼촌', '형제·자매', '후견인'].concat(((this.state.lx || {}).rel || [])).filter((x, i, a) => a.indexOf(x) === i); }
  // 우선 연락처: 고른 사람에게 번호가 있으면 그 사람, 없으면 번호를 처음 적은 사람(순서 기록 gpo)
  nwPr(r) { const gp = (r && r.gp) || {}; if (r && r.pr && gp[r.pr]) return r.pr; const o = ((r && r.gpo) || []).filter((x) => gp[x]); return o[0] || this.GK().find((x) => gp[x]) || ''; }
  nwVals(r, accent) {
    const off = { nwInfoOn: false, nwDupOn: false, nwDupLineOn: false, nwNameErrOn: false, nwNameErr: '0', nwLine: '1px solid #E3E1DC', nwSvT: '', nwSvOk: false, nwSvInfo: false, nwDupL: [], nwDupT: '', nwDupLine: '', nwDupOne: false, nwFootErr: '0', nwCommit: () => {}, nwTemp: () => {}, nwCancel: () => {}, nwSaveKey: () => {} };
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
    return Object.assign(off, { nwInfoOn: !nm && !nameErr, nwNameErrOn: nameErr, nwNameErr: nameErr ? '1' : '0', nwLine: nameErr ? '2px solid #9B2C20' : '1px solid #E3E1DC', nwSvT: t, nwSvOk: ok, nwSvInfo: info,
      nwDupOn: dupOn, nwDupLineOn: lineOn, nwDupT: '같은 이름 학생이 ' + dl.length + '명 있습니다.', nwDupLine: '같은 이름 ' + dl.length + '명 있음 · 다른 학생으로 저장합니다', nwDupOne: dl.length === 1,
      nwDupOpen: () => { if (dl[0]) this.nwOpenDup(dl[0].i); },
      nwDupL: dl.map((o) => ({ name: o.x.name, ini: String(o.x.name).slice(0, 1), sub: [o.x.school, o.x.grade].filter(Boolean).join(' · ') || '-', st: o.x.status, sc: stC[o.x.status] || '#6B6962', open: () => this.nwOpenDup(o.i) })) });
  }
  // ●학생
