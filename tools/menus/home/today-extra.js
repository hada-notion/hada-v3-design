  // ── 홈 › 오늘 수업 덧붙임(대표 261211 "오늘 수업(= 오늘 학습관리), 홈에서 가장 먼저 보이는 전용 페이지") ──
  //   데이터 = 수업(시간표 × 날짜) 줄 중 '오늘'(출결 화면 기준일) 것만. 수업 표와 같은 원천이라 출석 수 · 기록 칸이 출결 · 학습기록과 같이 바뀜. 수업은 시간표에서 저절로 생기므로 여기서 만들 · 고치지 않음.
  //   첫 화면 = 대시보드(기획서 1-홈, 대표 261211 확정): 상태 탭(예정 · 완료 · 전체)과 시간표(표) 탭은 없앰 — 상태는 점 · 배지, 전체 표는 수업 › 수업에서 오늘 줄로 봄. 보조창 = 줄 누르면 그 수업.
  //   범위: 강사는 맡은 반만(대표 261211) — 공용 대시보드 scope('auto')가 원천 own(주인 칸 = 강사)으로 걸러 줌. 판정 D.scope() = this.dashScope()(서버 연결 때 권한 답).
  srcData0() { const T = this.lsT0(), N = this.tdNow(); return this.srcData00().filter((x) => (x.f || {})['날짜'] === T).map((x) => (x.status === '휴강' ? x : Object.assign({}, x, { status: (String((x.f || {})['시간'] || '').split('–')[1] || '') <= N ? '완료' : '예정' }))).sort((a, b) => (a.srt > b.srt ? 1 : a.srt < b.srt ? -1 : 0)); }
  plPerm() { const why = '오늘 수업은 시간표에서 저절로 생깁니다 — 출석은 수업 › 출결, 기록은 수업 › 학습기록에서 합니다';
    return { make: { v: '불가', why, go: { label: '출결로 가기', menu: ['수업', '출결'] } }, edit: { v: '불가', why }, trash: { v: '불가', why }, trashKind: 'none' }; }
  tdNow() { const d = new Date(), p = (x) => String(x).padStart(2, '0'); return p(d.getHours()) + ':' + p(d.getMinutes()); }   /* 수업 표(lesson-vals)의 '지금'과 같음 — 실제 시각 */
  tdRows(data) { const N = this.tdNow(), K = {}; this.PS().cols.forEach((c) => { K[c.name] = c.key; });   /* 공용 표 줄은 칸 이름이 아니라 칸 열쇠(c0…)로 값을 가짐 */
    return (data || []).filter((r) => r && !r.draft && r[K['클래스']] != null).map((r) => {
    const f = { '클래스': r[K['클래스']], '시간': r[K['시간']], '강사': r[K['강사']] || this.clsTch(r[K['클래스']]),   /* 담당 강사 = 공용 core 05 clsTch(수업 · 출결 · 직원과 같은 판정) */ '출석 수': r[K['출석 수']], '기록': r[K['기록']] }, tm = String(f['시간'] || '').split('–'), at = String(f['출석 수'] || '0/0').split('/'), s = tm[0] || '', e = tm[1] || '';
    const ph = e && e <= N ? '완료' : (s && s <= N ? '진행 중' : '예정');
    return Object.assign({}, r, { f, td: { ph, s, came: Number(at[0]) || 0, tot: Number(at[1]) || 0 } }); }); }
  todayDash() {
    const get = (k) => (r) => (r.td || {})[k], st = { n: '단계', k: 'opt', get: (r) => r.td.ph };
    const src = {
      lesson: { t: '수업', unit: '회', tbl: true, own: '강사', rows: (data) => this.tdRows(data), cols: [
        { n: '클래스', k: 'opt', get: (r) => r.f['클래스'] }, { n: '강사', k: 'opt', get: (r) => r.f['강사'] }, { n: '시간', k: 'text', get: (r) => r.f['시간'] }, { n: '시작', k: 'text', get: get('s') }, st,
        { n: '출석', k: 'num', u: '명', get: get('came') }, { n: '정원', k: 'num', u: '명', get: get('tot') }, { n: '출석 수', k: 'text', get: (r) => r.f['출석 수'] }, { n: '기록', k: 'opt', get: (r) => r.f['기록'] }],
        line: { t: '{클래스}', s: '{시간} · {강사}', b: '학생 {정원}명', dot: this.STONE().비활성[5], bBg: '⟦값:회색-2|글자⟧', bInk: '⟦값:회색-8|글자⟧',
          rules: [{ when: { 강사: '' }, set: { s: '{시간}' } }, { when: { 단계: '진행 중' }, set: { dot: '⟦값:파랑-7.2|글자⟧', b: '진행 중 · 출석 {출석 수}', bBg: '⟦값:파랑-1|글자⟧', bInk: '⟦값:파랑-7.2|글자⟧' } }, { when: { 단계: '완료' }, set: { dot: '⟦값:초록-6|글자⟧', b: '출석 {출석 수}', bBg: '⟦값:초록-2|글자⟧', bInk: '⟦값:초록-6|글자⟧' } }] } },
      todo: { t: '기록 작성 전', unit: '건', tbl: true, own: '강사', rows: (data) => this.tdRows(data).filter((r) => r.td.ph === '완료' && r.f['기록'] !== '씀'), cols: [{ n: '클래스', k: 'opt', get: (r) => r.f['클래스'] }, { n: '강사', k: 'opt', get: (r) => r.f['강사'] }, { n: '시간', k: 'text', get: (r) => r.f['시간'] }],
        line: { t: '{클래스}', s: '{시간} · {강사}', b: '기록 작성', dot: this.STONE().경고[5], bBg: '⟦값:주황-2|글자⟧', bInk: '⟦값:주황-7|글자⟧', rules: [{ when: { 강사: '' }, set: { s: '{시간}' } }] } },
      staff: { t: '강사', unit: '명', own: '강사', rows: (data) => { const M = {}; this.tdRows(data).forEach((r) => { const k = r.f['강사'] || '미정', o = M[k] || (M[k] = { name: k, n: 0, c: 0, t: 0 }); o.n += 1; if (r.td.ph === '완료') { o.c += r.td.came; o.t += r.td.tot; } }); return Object.keys(M).sort().map((k) => M[k]); },
        cols: [{ n: '강사', k: 'text', get: (o) => o.name }, { n: '수업', k: 'num', u: '회', get: (o) => o.n }, { n: '출석률', k: 'text', get: (o) => (o.t ? Math.round(o.c / o.t * 100) + '%' : '-') }], line: { t: '{강사}', s: '오늘 {수업}회', b: '출석 {출석률}', dot: '⟦값:파랑-4|글자⟧', bBg: '⟦값:회색-2|글자⟧', bInk: '⟦값:회색-8|글자⟧' } } };
    const cnt = (where, not) => Object.assign({ src: 'lesson', agg: 'count', scope: 'auto' }, where ? { where } : {}, not ? { not } : {});
    const came = { src: 'lesson', where: { 단계: '완료' }, agg: 'sum', col: '출석', scope: 'auto' }, tot = { src: 'lesson', where: { 단계: '완료' }, agg: 'sum', col: '정원', scope: 'auto' };
    return { periods: [], grid: { cols: 4, gap: 16, cardH: 'auto', max: 24 }, months: 6, groups: [], tabL: '오늘 현황', unit: '회', src, scope: () => this.dashScope(),
      kpi: [
        { t: '오늘 수업', u: '회', now: cnt(), sub: '완료 {a} · 진행 중 {b} · 남음 {c}', vals: { a: cnt({ 단계: '완료' }), b: cnt({ 단계: '진행 중' }), c: cnt({ 단계: '예정' }) } },
        { t: '오늘 수강생', u: '명', now: { src: 'lesson', agg: 'sum', col: '정원', scope: 'auto' }, sub: '수업마다 센 학생 수' },
        { t: '출석', u: '%', now: { op: 'pct', a: came, b: tot }, sub: '끝난 수업 {n}회 · {c}/{t}명', subZero: '아직 끝난 수업이 없습니다', vals: { n: cnt({ 단계: '완료' }), c: came, t: tot } },
        { t: '기록 작성 전', u: '건', ink: '⟦값:주황-7|글자⟧', now: { src: 'todo', agg: 'count', scope: 'auto' }, sub: '끝난 수업 중', subZero: '모두 작성했습니다' }],
      cards: [
        { id: 't1', type: 'list', grp: 0, scope: 'auto', span: 2, t: '오늘 시간표', sub: '{n}회 · 시간 순', max: 12, none: '오늘 수업이 없습니다', src: 'lesson', sort: ['시작'] },
        { id: 't2', type: 'list', grp: 0, scope: 'auto', span: 1, t: '확인할 것', sub: '기록 작성 전 {n}건', max: 6, none: '확인할 것이 없습니다', src: 'todo' },
        { id: 't3', type: 'list', grp: 0, scope: 'auto', span: 1, t: '강사별 현황', sub: '오늘 수업 · 출석', max: 8, none: '오늘 수업이 없습니다', src: 'staff' }] }; }
  // 보조창(줄 누르면): 기본 정보 + 이 수업 출석(학생별, 읽기) + 오늘 진도(학습기록에서 읽기) + 수업 열기. 출결 저장은 수업(출결) 소유라 여기서는 고치지 않음.
  tdAtt(cls) { const ED = (this.calLx('attck') || {}).ed || {}, T = this.attDay(0), out = [];
    (this.attData0() || []).forEach((x) => { const p = String(x.k0 || '').split('|'); if (p[0] !== T || p[1] !== cls || x.mk) return; const o = ED[this.rowKey(x)], y = o ? Object.assign({}, x, o) : x; out.push({ nm: x.name, att: y.att || '미체크' }); }); return out; }
  tdProg(cls) { const T = this.lsT0(), v = (a, n) => this.calCol('slogstd', a, n);   /* 칸 이름으로 읽음(card-lib SCRC · tools/parts/README '다른 메뉴 줄은 칸 이름으로') — 줄은 고친 값까지 든 calLxRows(scrRows는 고친 값 ed를 안 씀) */
    const hit = (this.calLxRows('slogstd') || []).filter((x) => v(x, '수업') === cls && String(v(x, '날짜') || '').replace(/\./g, '-') === T), a = hit[0]; return a ? { book: v(a, '교재') || '', unit: v(a, '나간 단원') || '' } : null; }
  tdBlocks(r, c) { const B = this.plBlocks(r, c), K = {}; this.PS().cols.forEach((x) => { K[x.name] = x.key; }); const cls = r[K['클래스']], A = this.tdAtt(cls), P = this.tdProg(cls), G = [];
    G.push({ title: '오늘 진도', rows: P ? [{ k: '교재', v: P.book }, { k: '나간 단원', v: P.unit }] : [{ k: '교재 · 단원', v: '' }] });
    G.push({ title: '출석 · ' + A.length + '명', rows: A.length ? A.map((a) => ({ k: a.nm, v: a.att })) : [{ k: '학생', v: '' }] });
    G.push({ title: '수업', rows: [{ k: '수업 표', v: '수업 열기 ›', go: () => { try { sessionStorage.setItem('hada-v3-lesson-open', 'today'); } catch (e) { } if (window.hadaBranch && window.hadaBranch.go) window.hadaBranch.go(window.hadaBranch.cur(), '수업', '수업'); else this.menuGo([7, 0]); } }] });   /* 화면 틀 안에서 menuGo는 이 화면 틀의 상태만 바꿔 빈 화면이 됨 — 바깥 주소로 이동 */
    return { secs: (B.secs || []).concat(this.asSecs(G, c, (B.secs || []).length)) }; }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(); s.tabs = []; s.chartTab = '오늘 현황'; s.noAll = true; s.dash = this.todayDash(); s.add = Object.assign({}, s.add, { no: '오늘 수업은 시간표에서 저절로 생깁니다' }); s.aside = Object.assign({}, s.aside, { blocks: (r, c) => this.tdBlocks(r, c) }); return (this._spX = s); }
