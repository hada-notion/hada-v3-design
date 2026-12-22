  // ── 대시보드 값 (tools/gen-dash.cjs) — 운영 > 홈(0,0) · 재무 > 손익(4,2) ──
  // 홈은 표 예시(db-specs.cjs, 생성 때 넣음)에서 그대로 셈 — 표를 고치면 다시 생성하면 따라감
  DB() { return __DB__; }
  // 홈 숫자 = 앱에 저장된 표에서 셈(학생 hada-v3-screen-stu · 등록 hada-v3-enr · 시간표 hada-v3-tt · 클래스 · 할 일 · 상담 hada-v3-rec · 청구 hada-v3-bill) — 눈검수 #2. 저장이 없으면 빈 칸(0)
  __BILLST__
  ls(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  scrLx(id) { const o = this.ls('hada-v3-screen-' + id); return (o && o.s && o.s.lx) || {}; }
  addRows(id) { return this.scrLxRows(id).filter((a) => a.name); }   /* 다른 메뉴 줄 = card-lib scrLxRows 한 길(고친 값 · 지움 포함) — 이름 있는 줄만 */
  // 서버 모드(입구 ?srv=1 로그인)의 학생 원천(대표 261215 "서버는 신규문의가 좀 이상하다"): 홈은 브라우저 저장(hada-v3-screen-stu · hada-v3-enr — 옛 체험이 남은 것)이 아니라 서버 보기 '학생목록'의 줄 · 상태(서버 student_status 글자 그대로)를 읽음.
  //   읽기는 비동기 — 처음엔 빈 목록으로 그리고, 읽으면 setState로 다시 그림. 20초 지나면 뒤에서 다시 읽음(실시간 표지는 학생 화면 몫). 서버 모드가 아니면 null(=옛 길 그대로)
  srvHomeStu() {
    if (!(typeof this.srvOn === 'function' && this.srvOn())) return null;
    const H = this._srvHome = this._srvHome || { rows: null, at: 0, busy: 0 }, now = Date.now();
    if (!H.busy && (H.rows === null || now - H.at > 20000)) { H.busy = 1; this.srvCall({ op: 'slice', name: '학생목록' }).then((r) => { H.busy = 0; H.at = Date.now(); if (r && r.ok) { H.rows = r.rows || []; this.setState({ srvHomeAt: H.at }); } else if (H.rows === null) H.rows = []; }); }
    return (H.rows || []).map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]); return { name: T('이름'), '구분': T('상태') || '신규문의', '학교': T('학교선택') }; });
  }
  storeStuRows() { const SV = this.srvHomeStu(); if (SV) return SV; const M = this.stuStMap(); return this.addRows('stu').map((r) => { const n = String(r.name).trim(); return { name: r.name, '구분': M[n] || '신규문의', '학교': String(r.school || '') }; }); }   /* 학생 한 줄씩 + 구분 = 공용 학생 상태(val-lib stuStMap → stuState, 서버 7상태 — 관 현황 등록 학생 · 문의와 같은 함수). 깔때기 단계는 신규문의 · 등록예정 · 등록만 셈 */
  storeLessons() { const T = this.today(), W = '일월화수목금토', t0 = new Date(T + 'T00:00:00'), tt = this.ls('hada-v3-tt'), N = this.ls('hada-v3-cls') || {}, out = [];
    const f = (n) => (n < 10 ? '0' : '') + n; ((tt && tt.L) || []).forEach((x) => { const cn = N[x.cls] || x.cls || ''; if (!cn) return;
      for (let k = 0; k < 7; k++) { const d = new Date(t0.getTime() + k * 864e5), iso = d.getFullYear() + '-' + f(d.getMonth() + 1) + '-' + f(d.getDate()); if (String(x.day || '').indexOf(W[d.getDay()]) < 0) continue; if (x.from && iso < x.from) continue; if (x.to && iso > x.to) continue;
        out.push({ name: cn + ' ' + iso, status: '예정', '날짜': iso, '시간': (x.s || '') + '–' + (x.e || ''), '클래스': cn, '강사': this.clsTch(cn) }); } }); return out; }   /* 담당 강사 = 공용 core 05 clsTch */
  storeRows(id) {
    if (id === 'lesson') return this.storeLessons();
    if (id === 'todo') return this.scrRows('todostd').filter((r) => r.name).map((r) => { const g = (k) => r[k]; return { name: r.name, status: r.status || '할 일', '담당': g('담당'), '마감일': g('마감일'), '관련 학생': g('관련 학생'), '우선순위': g('우선순위') }; });
    if (id === 'consult') return ((this.ls('hada-v3-rec') || {}).L || []).filter((r) => r.kind === '상담' && r.st !== '취소').map((r) => ({ name: (r.stu || []).join(', ') + ' · ' + (r.sub || '상담'), status: r.st || '예정', '날짜': String(r.at || '').slice(0, 10), '학생': (r.stu || []).join(', '), '대상': r.who || '학생', '방식': r.how || '', '작성자': r.by || '' }));
    if (id === 'fee') return this.billUnpaidList().map((b) => ({ name: b.mon + ' ' + b.cls, status: this.billStView(b.st), '학생': b.name, '청구액': String(this.billLeft(b)) }));   /* 남은 금액 = 공용 bill-lib billLeft */
    if (id === 'makeup' && !(typeof this.srvOn === 'function' && this.srvOn())) { try { return this.stuData0().map((r) => ({ name: r.name, status: r.status })); } catch (e) { return null; } }   /* 보강 = 보강 메뉴와 같은 줄(mkup-vals stuData0: 출결 결석 줄 + 배정 저장) — 예시 표(빈 줄)를 세면 늘 0건이었음. 서버 모드는 예전 길 그대로 */
    return null; }
  dbRows(id) { const q = this.storeRows(id); if (q) return q; const d = this.DB()[id]; return d.rows.map((r) => Object.assign({ name: r[0], status: r[1] }, Object.fromEntries(d.cols.map((c, j) => [c, r[j + 2]])))); }
  md(d) { if (!d) return ''; const p = d.split('-'); return (+p[1]) + '/' + (+p[2]); }
  dayTag(d) { if (!d) return ''; return this.md(d); }   /* 절대 날짜만 — 오늘 · 내일 · 어제 안 씀(대표 261214) */
  man(n) { n = Math.round(n); if (n >= 10000) { const e = Math.floor(n / 10000), r = n % 10000; return e + '억' + (r ? ' ' + r.toLocaleString() + '만' : ''); } return n.toLocaleString() + '만'; }
  // ── 홈 = 대시보드 공용틀(▼표:코드 안 ▼대시) 명세. 홈은 표가 없어서 카드마다 자기 값을 저장소에서 읽음(rows · now가 인자를 안 씀) ──
  // 표 구역(차트 · 대시보드 코드)이 SPEC()을 부르므로 표 없는 화면용 껍데기: 탭 하나(홈 = 현황), 칸 · 줄 없음
  SPEC() { if (!this._spec) this._spec = {
    noun: '항목', unit: '', tn: '홈', aside: { label: '상세', tabs: [], em: () => null, head: () => ({}), blocks: () => [] }, view: 0,
    tabs: [], chartTab: '홈', noAll: true, rows: () => [], cols: [], hooks: { endNew: () => {}, GK: () => [], relList: () => [], srcList: () => [], sibL2: () => [], sibPick: () => {}, nwVals: () => ({}) },
    print: { sens: /$^/, warn: '', sub: () => [], boxes: [], detail: () => [] }, rowMenu: () => [], rowAct: () => {},
    dash: null };
    const s = this._spec; s.dash = (this.state.rs === 9 && this.state.ss === 4) ? this.pnlDash() : this.homeDash(); return s; }
  // ── 홈 · 손익 명세 = 선언(JSON으로 쓸 수 있는 값)만 — 함수는 원천 등록처(src · fmt · tok · toggle)에만 있고, 카드 · 숫자 카드는 이름과 값으로만 적는다(대표 261211 "카드 명세를 선언만으로") ──
  // 숫자 카드: now · prev = 계산 { src, where, not, agg, col, div, round } · { op, a, b } · { const } · { ref:'now' } / sub · subAlt · subZero = 글틀 {이름} + vals{이름: 계산} / good:'down' · inkPos
  // 목록 카드: src · where · not · sort · sub 글틀 {n} · date 칸 이름 · cb {col} · go · views · max / 차트 카드: src · where · pts {x, s | sc, w} · kinds · kind · ss · cols · dX · pn · mode
  // 원천 등록처 src = { 이름: { t, unit, go, rows(), cols: [{ n, k, get?, u? }], line: 선언 | 'row', toggle? } } · fmt = 서식 이름 → 함수 · tok = '$이름' 값 풀이(null = 해당 없음)
  schoolRows() { const S = this.ls('hada-v3-schools'), C = {}; this.storeStuRows().forEach((r) => { if (r['학교']) C[r['학교']] = (C[r['학교']] || 0) + 1; });
    return (Array.isArray(S) ? S : []).filter((x) => x && x.name).map((x) => ({ name: x.name, '학교급': String(x.level || ''), '학생 수': C[x.name] || 0 })); }
  // 확인할 것 줄 모음(홈 목록 카드 '확인할 것' 원천 · 모바일 오늘 화면도 이 함수를 읽음) — 줄 = { t, s, b, bBg?, bInk?, dot?, go }
  homeChecks() { const C = [], md = (d) => this.md(d);
    this.dbRows('sends').filter((r) => r.status === '실패').forEach((r) => C.push({ t: '발송 실패 · ' + r.name, s: r['받는 사람'] + ' · ' + r['종류'] + ' · ' + md(r['발송일']), b: '재발송', bBg: '⟦값:빨강-2|글자⟧', bInk: '⟦값:빨강-7|글자⟧', dot: '⟦값:빨강-7|글자⟧', go: ['보고안내', '발송기록'] }));
    this.dbRows('report').filter((r) => r.status === '확인 대기').forEach((r) => C.push({ t: '보고서 확인 대기 · ' + r.name, s: r['작성자'] + ' 작성', b: '확인', go: ['보고안내', '학습보고서'] }));
    this.dbRows('leave').filter((r) => r.status === '신청').forEach((r) => C.push({ t: '휴가 신청 · ' + r.name, s: r['종류'] + ' ' + r['일수'] + '일 · 결재 ' + r['결재자'], b: '결재', go: ['직원', '휴가'] }));
    this.dbRows('exam').filter((r) => r.status === '채점 중').forEach((r) => C.push({ t: '채점 중 · ' + r.name, s: r['대상 클래스'] + ' · 응시 ' + r['응시'], b: '성적 입력', go: ['학교', '시험성적'] }));
    return C; }
  homeDash() {
    const won = (x) => Number(String(x || '0').replace(/[^0-9]/g, '')), hd = () => this.state.hd || {};
    const toggle = (r) => { const h = Object.assign({}, this.state.hd || {}); h[r.name] = !h[r.name]; this.setState({ hd: h }); };
    const checks = () => this.homeChecks();
    const st = { n: '상태', k: 'opt', get: (r) => r.status }, BG = '⟦값:회색-2|글자⟧', INK = '⟦값:회색-8|글자⟧';
    const src = {
      student: { t: '학생', unit: '명', go: ['학생', '학생 목록', '등록'], rows: () => this.storeStuRows(), cols: [{ n: '구분', k: 'opt' }, { n: '학교', k: 'opt' }], line: { t: '{name}', s: '{구분}', dot: '⟦값:파랑-4|글자⟧' } },
      school: { t: '학교', unit: '곳', rows: () => this.schoolRows(), cols: [{ n: '학교급', k: 'opt' }, { n: '학생 수', k: 'num', u: '명' }], line: { t: '{name}', s: '{학교급}', b: '{학생 수}명' } },   /* 학교 저장(hada-v3-schools) + 학교별 학생 수 */
      lesson: { t: '수업', unit: '회', go: ['수업', '수업일정'], own: '강사', rows: () => this.dbRows('lesson'), cols: [{ n: '클래스', k: 'opt' }, { n: '강사', k: 'opt' }, { n: '날짜', k: 'date' }, { n: '시간', k: 'text' }, st],
        line: { t: '{클래스}', s: '{시간} · {강사} · {상태}', b: '{날짜|tag}', bBg: BG, bInk: INK, go: ['수업', '수업일정'], rules: [{ when: { 날짜: '$today' }, set: { bBg: '⟦값:파랑-1|글자⟧', bInk: '⟦값:파랑-7.2|글자⟧' } }] } },
      todo: { t: '할 일', unit: '건', go: ['운영', '할 일'], own: '담당', rows: () => this.dbRows('todo'), toggle, cols: [{ n: '담당', k: 'opt' }, { n: '우선순위', k: 'opt' }, { n: '마감일', k: 'date' }, st, { n: '완료', k: 'flag', get: (r) => !!hd()[r.name] }],
        line: { t: '{name}', s: '{담당}{관련 학생|dot} · {상태}', b: '마감 {마감일|tag}', bBg: BG, bInk: INK, dot: '⟦값:강조⟧', strike: 'none', ink: '⟦값:회색-9|글자⟧',
          rules: [{ when: { 우선순위: '높음' }, set: { bBg: '⟦값:주황-2|글자⟧', bInk: '⟦값:주황-7|글자⟧', dot: this.OPTPAL0()[3][5] } }, { when: { 완료: true }, set: { dot: '#C9C6BF', strike: 'line-through', ink: '⟦값:회색-5|글자⟧' } }] } },
      consult: { t: '상담', unit: '건', go: ['학생', '상담'], own: '작성자', rows: () => this.dbRows('consult'), cols: [{ n: '대상', k: 'opt' }, { n: '방식', k: 'opt' }, { n: '날짜', k: 'date' }, st],
        line: { t: '{name}', s: '{학생} {대상} · {방식} · {작성자}', b: '{날짜|tag}', bBg: BG, bInk: INK } },
      makeup: { t: '보강', unit: '건', go: ['수업', '보강'], rows: () => this.dbRows('makeup'), cols: [st], line: { t: '{name}', s: '', b: '{상태}', dot: '⟦값:파랑-4|글자⟧' } },
      fee: { t: '수강료 청구', unit: '건', go: ['재무', '수강료'], rows: () => this.dbRows('fee'), cols: [{ n: '청구액', k: 'num', u: '원', get: (r) => won(r['청구액']) }, st],
        line: { t: '{학생}', s: '{청구액}원', b: '{상태}', dot: '⟦값:파랑-4|글자⟧', rules: [{ when: { 상태: '미납' }, set: { dot: '⟦값:빨강-7|글자⟧' } }] } },
      prog: { t: '진도', unit: '건', go: ['라이브러리', '진도'], rows: () => this.progRows(), cols: [{ n: '클래스', k: 'opt', get: (r) => r['클래스'] }, { n: '교재', k: 'opt', get: (r) => r['교재'] }, { n: '상태', k: 'opt', get: (r) => r['상태'] }, { n: '진도율', k: 'num', u: '%', get: (r) => Math.round((Number(r['진도율']) || 0) * 100) }], line: { t: '{클래스}', s: '{교재}', b: '{진도율}%', dot: '⟦값:파랑-4|글자⟧' } },   /* 라이브러리 공용 progRows(진도율은 학습기록에서 계산) */
      check: { t: '확인할 것', unit: '건', go: ['운영', '할 일'], rows: () => checks(), cols: [], line: 'row' } };
    const fmt = { tag: (d) => this.dayTag(d), md: (d) => this.md(d), dot: (v) => (v ? ' · ' + v : '') };
    const cnt = (s, where) => ({ src: s, where, agg: 'count' }), un = { src: 'fee', where: { 상태: '미납' } };
    const acad = this.dashScope() !== 'mine', W = (a) => (acad ? a : null);   /* 학원 전체 숫자(등록 학생·보강 배정 전·미납·학생 단계·확인할 것)는 강사(내 것) 화면에서 숨김(대표 261211 R3) — 내 것 원천(own)이 있는 카드만 남음 */
    return { periods: [], grid: { cols: 4, gap: 16, cardH: 'auto', max: 24 }, months: 6, groups: [], tabL: '홈', src, fmt, tok: {}, scope: () => this.dashScope(),
      kpi: [
        /* 등록 학생 지표는 뺌(대표 설계기준 261211 '숫자 적게', 아래 '학생 단계' 카드가 같은 숫자를 보임) — 되돌리려면 아래 줄의 '//'를 풀기 */
        // W({ t: '등록', u: '명', go: ['학생', '학생 목록', '등록'], drill: true, now: cnt('student', { 구분: '등록' }), sub: '신규문의 {inq} · 등록예정 {soon}', vals: { inq: cnt('student', { 구분: '신규문의' }), soon: cnt('student', { 구분: '등록예정' }) } }),
        { t: '예정 수업', u: '회', go: ['수업', '수업일정'], drill: true, now: Object.assign(cnt('lesson', { 상태: '예정' }), { scope: 'auto' }), sub: '휴강 {n}회', vals: { n: Object.assign(cnt('lesson', { 상태: '휴강' }), { scope: 'auto' }) } },
        W({ t: '보강 배정 전', u: '건', go: ['수업', '보강'], drill: true, ink: '⟦값:주황-7|글자⟧', now: cnt('makeup', { 상태: '배정 전' }), sub: '배정됨 {n}건', vals: { n: cnt('makeup', { 상태: '배정됨' }) } }),
        W({ t: '진행 중 평균 진도율', u: '%', go: ['라이브러리', '진도'], now: { src: 'prog', where: { 상태: '진행 중' }, agg: 'avg', col: '진도율', round: 0 }, sub: '진행 중 {n}개 · 완료 {d}개', subZero: '진행 중인 진도가 없습니다', vals: { n: cnt('prog', { 상태: '진행 중' }), d: cnt('prog', { 상태: '완료' }) } }),
        W({ t: '미납 수강료', u: '만원', go: ['재무', '수강료'], drill: true, ink: '⟦값:빨강-7|글자⟧', now: Object.assign({ agg: 'sum', col: '청구액', div: 10000 }, un), sub: '{n}건{names}', vals: { n: Object.assign({ agg: 'count' }, un), names: Object.assign({ agg: 'list', col: '학생', prefix: ' · ' }, un) } }),
      ].filter(Boolean),
      cards: [
        { id: 'h1', type: 'list', grp: 0, scope: 'auto', span: 2, t: '다가오는 수업', sub: '예정 {n}회 · 가까운 순', views: ['list', 'week'], date: '날짜', max: 6, go: ['수업', '수업일정'], none: '예정된 수업이 없습니다', src: 'lesson', where: { 상태: '예정' }, sort: ['날짜', '시간'] },
        { id: 'h2', type: 'list', grp: 0, scope: 'auto', span: 2, t: '할 일', sub: '남은 {n}건', views: ['list', 'week'], date: '마감일', max: 6, go: ['운영', '할 일'], none: '남은 할 일이 없습니다', src: 'todo', not: { 상태: '완료' }, sort: ['마감일'], cb: { col: '완료' } },
        { id: 'h3', type: 'list', grp: 0, scope: 'auto', span: acad ? 2 : 4, t: '다가오는 상담', sub: '잡힌 상담 {n}건', views: ['list', 'week'], date: '날짜', max: 6, go: ['학생', '상담'], none: '잡힌 상담이 없습니다', src: 'consult', not: { 상태: '완료' }, sort: ['날짜'] },
        W({ id: 'h5', type: 'funnel', grp: 0, span: 2, t: '학생 단계', sub: '문의 {n}명에서 시작', go: ['학생', '학생 목록', '등록'], none: '학생이 없습니다', src: 'student', col: '구분', stages: ['신규문의', '등록예정', '등록'] }),
        { id: 'h6', type: 'cal', grp: 0, scope: 'auto', span: 4, t: '이번 주 일정', sub: '{n}건 · 오늘부터 7일', view: '주간', src: ['수업', '상담', '할일'], max: 3, go: ['홈', '통합일정'], none: '이번 주 일정이 없습니다' },
        W({ id: 'h4', type: 'list', grp: 0, span: 4, t: '확인할 것', sub: '{n}건', max: 6, go: ['운영', '할 일'], none: '확인할 것이 없습니다', src: 'check' })].filter(Boolean) }; }
  // 손익 = 대시보드 공용틀(홈과 같은 틀). 숫자 줄은 위 기간 탭(이번 달 · 지난달 · 올해: 풀이표 $per · $per.prev), 차트는 공용 차트 카드. 매출 = 완납 청구(결제일 달 · 없으면 청구 달), 미수금 = 결제 전 청구(청구 달), 비용 = 재무 > 비용 화면의 줄(costRows)
  // 손익의 비용 = 재무 > 비용 화면(coststd)의 줄: 처음 예시(명세 cost) + 그 화면의 저장(추가 add · 고침 ed · 지움 del)을 합쳐 셈. 달 = 줄의 달(2026.12 → 2026-12) · 금액은 원 → 만원
  // ── 다른 메뉴 표를 읽는 공용 길(대표 261211 착수순서 1번) ──
  //   tblRows(id) = 일반 표 화면(<id>std · 수강료 = feestd)의 줄 = 처음 예시(명세 db-specs) + 그 화면의 저장(추가 add · 고침 ed · 이동 mv · 지움 del). 한 줄 = { name, status, [칸 이름]: 값 } (숫자 칸은 숫자, 나머지 글)
  //   tblSrc(id, 덮어쓰기) = 그 줄을 대시보드 원천으로 등록하는 선언(칸 종류는 명세 num · date · sel에서) — 새 메뉴 원천은 src 안에 한 줄: pay: this.tblSrc('pay')
  tblScr(id) { return ({ fee: 'feestd' })[id] || id + 'std'; }
  tblRows(id) {
    const X = this.scrLx(this.tblScr(id)), ED = X.ed || {}, MV = X.mv || {}, del = X.del || {}, d = this.DB()[id] || { cols: [], rows: [] }, N = d.num || [];
    const mk = (a) => Object.assign({ k0: a.k0, nid: a.nid, name: a.name, status: a.status }, Object.fromEntries(d.cols.map((c, j) => [c, a['c' + j] == null ? '' : a['c' + j]])));
    const seed = (d.rows || []).map((a, i) => Object.assign({ k0: 'r' + i, name: a[0], status: a[1] }, Object.fromEntries(d.cols.map((c, j) => ['c' + j, a[j + 2]]))));
    return seed.concat((X.add || []).filter((a) => a && !a.draft && a.name)).filter((r) => !this.isDel(r, del)).map((r) => { const k = r.nid || r.k0, q = Object.assign({}, r, ED[k] || {}, MV[k] ? { status: MV[k] } : {}), o = mk(q);
      N.forEach((c) => { o[c] = Number(String(o[c] == null ? '' : o[c]).replace(/[^0-9.-]/g, '')) || 0; }); return o; }); }
  tblSrc(id, over) { const d = this.DB()[id] || { cols: [], rows: [] }, kd = (c) => ((d.num || []).includes(c) ? 'num' : (d.date || []).includes(c) ? 'date' : (d.sel || []).includes(c) ? 'opt' : 'text');
    return Object.assign({ t: d.title || id, unit: d.unit || '건', rows: () => this.tblRows(id), cols: d.cols.map((c) => ({ n: c, k: kd(c) })).concat([{ n: '상태', k: 'opt', get: (r) => r.status }]),
      line: { t: '{name}', s: d.cols.length > 1 ? '{' + d.cols[1] + '}' : '', b: '{상태}' } }, over || {}); }
  // 손익의 비용 = 재무 > 비용 화면의 줄(위 공용 길) → 달 = 줄의 달(2026.12 → 2026-12) · 금액은 원 → 만원
  payRows() { return this.tblRows('pay').filter((r) => r['종류'] !== '취소').map((r) => ({ name: r.name, kind: '매출', key: String(r['달'] || '').replace(/\./g, '-').slice(0, 7), amt: (Number(r['금액']) || 0) / 10000 })).filter((c) => c.key); }   /* 매출 = 재무 > 결제 줄(결제 완료 + 환불(음수), 취소 제외) */
  costRows() { return this.tblRows('cost').map((r) => ({ name: r.name, kind: String(r['구분'] || ''), key: String(r['달'] || '').replace(/\./g, '-').slice(0, 7), amt: (Number(r['금액']) || 0) / 10000 })).filter((c) => c.key); }
  pnlDash() {
    const norm = (t) => String(t || '').replace(/\./g, '-').slice(0, 7), per = () => this.state.per || 0, M0 = new Date().getMonth(), Y0 = new Date().getFullYear();
    const ym = (m) => { const d = new Date(Y0, m, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
    const bills = () => this.billAll().map(   /* 청구 줄 = 재무 공용 bill-lib billAll(저장 직접 안 읽음) */(b) => ({ name: b.name, cls: b.cls, st: b.st, amt: (Number(b.amt) || 0) / 10000, key: b.st === '완납' ? (norm(b.paid) || norm(b.mon)) : norm(b.mon) }));
    const src = {
      bill: { t: '청구', unit: '건', go: ['재무', '청구서'], rows: () => bills(), cols: [{ n: '금액', k: 'num', u: '만원', get: (b) => b.amt }, { n: '학생', k: 'text', get: (b) => b.name }, { n: '클래스', k: 'opt', get: (b) => b.cls }, { n: '상태', k: 'opt', get: (b) => b.st }, { n: '달', k: 'date', get: (b) => b.key }],
        line: { t: '{학생}', s: '{클래스} · {달}', b: '{금액|n0}만원', dot: '⟦값:빨강-7|글자⟧', rules: [{ when: { 상태: '완납' }, set: { dot: '⟦값:파랑-4|글자⟧' } }] } },
      flow: { t: '매출 · 비용', unit: '건', rows: () => this.payRows().map((b) => ({ name: b.name, kind: '매출', amt: b.amt, net: b.amt, key: b.key })).concat(this.costRows().map((c) => ({ name: c.name, kind: '비용', amt: c.amt, net: -c.amt, key: c.key }))),
        cols: [{ n: '금액', k: 'num', u: '만원', get: (r) => r.amt }, { n: '순액', k: 'num', u: '만원', get: (r) => r.net }, { n: '구분', k: 'opt', get: (r) => r.kind }, { n: '달', k: 'date', get: (r) => r.key }], line: { t: '{name}', s: '{구분} · {달}', b: '{금액|n0}만원', dot: '⟦값:파랑-4|글자⟧' } },   /* 매출(완납 청구) + 비용 한 줄씩 — 매출과 비용 · 월별 이익 차트의 원천 */
      pay: this.tblSrc('pay', { go: ['재무', '결제'] }),   /* 결제 줄 그대로(표 원천) */
      rev: { t: '결제', unit: '건', go: ['재무', '결제'], rows: () => this.payRows(), cols: [{ n: '금액', k: 'num', u: '만원', get: (c) => c.amt }, { n: '달', k: 'date', get: (c) => c.key }], line: { t: '{name}', s: '{달}', b: '{금액|n0}만원', dot: '⟦값:파랑-4|글자⟧' } },   /* 매출 = 결제 완료 − 환불 */
      cost: { t: '비용', unit: '건', go: ['재무', '비용'], rows: () => this.costRows(), cols: [{ n: '금액', k: 'num', u: '만원', get: (c) => c.amt }, { n: '달', k: 'date', get: (c) => c.key }, { n: '구분', k: 'opt', get: (c) => c.kind }], line: { t: '{name}', s: '{구분} · {달}', b: '{금액|n0}만원', dot: '⟦값:주황-7|글자⟧' } } };   /* 비용 = 재무 > 비용 화면(coststd)의 줄 */
    const tok = { per: () => (per() === 2 ? Array.from({ length: 12 }, (_, i) => ym(i)) : [ym(M0 - per())]), 'per.prev': () => (per() === 2 ? null : ym(M0 - per() - 1)), '12m': () => ({ from: this.chMonths(12)[0] }) };
    const fmt = { n0: (v) => Math.round(Number(v) || 0).toLocaleString('ko-KR') };
    const sum = (s, where, not) => Object.assign({ src: s, where, agg: 'sum', col: '금액', round: 0 }, not ? { not } : {});
    const rev = (t) => sum('rev', { 달: t }), cost = (t) => sum('cost', { 달: t }), prof = (t) => ({ op: 'sub', a: rev(t), b: cost(t) });
    return { periods: [6, 12], months: 6, groups: ['월별 변화', '항목별 비중'], tabL: '손익', unit: '만원', grid: { cols: 2, gap: 16, cardH: 'auto', max: 24 }, src, fmt, tok,
      kpi: [
        { t: '매출', u: '만원', go: ['재무', '수강료'], now: rev('$per'), prev: rev('$per.prev'), subAlt: '월평균 {avg}만원', vals: { avg: { op: 'div', a: { ref: 'now' }, b: { const: 12 }, round: 0 } } },
        { t: '비용', u: '만원', good: 'down', now: cost('$per'), prev: cost('$per.prev'), subAlt: '월평균 {avg}만원', vals: { avg: { op: 'div', a: { ref: 'now' }, b: { const: 12 }, round: 0 } } },
        { t: '이익', u: '만원', ink: '⟦값:초록-6|글자⟧', now: prof('$per'), prev: prof('$per.prev'), subAlt: '이익률 {pct}%', vals: { pct: { op: 'pct', a: { ref: 'now' }, b: rev('$per') } } },
        { t: '미수금', u: '만원', go: ['재무', '청구서'], inkPos: '⟦값:빨강-7|글자⟧', now: sum('bill', { 달: '$per' }, { 상태: '완납' }), sub: '청구했지만 아직 안 들어온 돈', subZero: '없음' }],
      cards: [
        { id: 'p1', grp: 1, span: 2, t: '매출과 비용', sub: '달별 · 만원', dX: true, ss: ['매출', '비용'], cols: [0, 1], kinds: ['bar', 'line'], kind: 'bar', src: 'flow', pts: { x: '달', sc: '구분', w: '금액' } },
        { id: 'p3', grp: 1, span: 2, t: '월별 이익', sub: '매출 − 비용 · 만원', dX: true, pn: true, kinds: ['bar', 'line'], kind: 'bar', src: 'flow', pts: { x: '달', w: '순액' } },
        { id: 'p4', grp: 2, span: 4, t: '클래스별 매출', sub: '최근 12개월 합계 · 만원', src: 'bill', where: { 상태: '완납', 달: '$12m' }, not: { 클래스: '' }, kinds: ['hbar', 'bar'], kind: 'hbar', pts: { x: '클래스', w: '금액' } }] }; }
  // 현재 시간(브라우저 시계, 시:분) — 1분마다 다시 그림. 외부 호출 없음
  clock() { if (typeof window !== 'undefined' && !this._clk) this._clk = setInterval(() => { try { const d = new Date(), tx = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); document.querySelectorAll('[data-clock]').forEach((e) => { if (e.textContent !== tx) e.textContent = tx; }); } catch (e) { /* 화면이 닫히면 그대로 */ } }, 15000);   /* 화면 전체를 다시 그리지 않고 시계 글자만 바꿈(15초마다 확인 → 분이 바뀌면 최대 15초 안에 반영) */ const t = new Date(); return String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0'); }
  dashVals(accent) {
    const S = this.state, home = !(S.rs === 9 && S.ss === 4);
    const v = {};
    v.isHome = home; v.isPnl = !home;
    v.dTitle = home ? '학원현황' : '손익';
    v.dClock = home ? this.clock() : '';   /* 홈 머리 인사 한 줄(대표 261211): '이름 직책님, 환영합니다' — 이름은 로그인 계정(서버 모드 hadaMe), 없으면 직책만 */
    // 설명 문장은 화면에 두지 않고 제목 옆 (?)에(화면검사 묶음 다)
    // 탭 없는 화면(홈)은 탭 줄 자리를 비워 두지 않음(화면검사 묶음 라)
    v.dHeadPb = home ? '20px' : '0';
    v.dHlp = home ? '' : '매출 = 재무 › 결제의 결제 완료 − 환불(결제한 달), 미수금 = 확정했지만 아직 안 낸 청구, 비용 = 재무 › 비용의 줄입니다.'; v.dHlpOn = !!v.dHlp;
    v.dIcon = home ? 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z' : 'M3 3v18h18M7 14l4-4 4 4 5-6';
    const T = this.today().split('-');
    v.dNote = home ? (+T[1]) + '월 ' + (+T[2]) + '일' : [this.today().slice(0, 4) + '년 ' + (+T[1]) + '월', (T[1] > 1 ? this.today().slice(0, 4) + '년 ' + (T[1] - 1) + '월' : (T[0] - 1) + '년 12월'), this.today().slice(0, 4) + '년'][S.per || 0];
    /* 탭 줄 = 공용 머리 줄 부품(tools/menus/parts/title-row.html)의 값 v.tabs — 홈 = '학원현황' 한 칸, 손익 = 기간 세 칸 */
    const tab = (label, on, i, ip) => ({ k: String(i), label, on, ip: ip || '', disp: 'flex', line: on ? accent : 'transparent', ink: on ? '⟦값:회색-9|글자⟧' : '⟦값:회색-6|글자⟧', weight: on ? 700 : 500, pick: () => { if (!home) this.setState({ per: i }); } });
    v.tabs = home ? [tab('학원현황', true, 0, 'M18 20V10M12 20V4M6 20v-6')] : ['이번 달', '지난달', '올해'].map((label, i) => tab(label, (S.per || 0) === i, i));
    return v;
  }
