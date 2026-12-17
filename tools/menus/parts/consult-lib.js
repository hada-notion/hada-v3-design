  // ○상담공용
  // ── 상담 공용 부품(consult-shared 판1 · 대표 261214 "상담 보조창을 학생 보조창 안 하위 페이지로도"): 상담 메뉴(cnstd)의 계산 · 저장 · 보조창 블록 · 추가 · 고침 · 옮기기를 모든 메뉴가 싣는 공용 부품으로 옮김.
  //   옮기기만 — 동작 · 화면은 그대로(상담 메뉴 = 이 위의 얇은 층: SPEC · optGroup · stuStepOrder · recUndoIn · noticeHook은 consult-extra.js에 남음). 데이터 = 공용 기록 저장(tools/rec-store.js) — 이 부품을 쓰는 화면은 그 파일도 싣는 화면.
  //   원본 = 이 파일(Screens의 이 자리는 assemble 결과). 다른 메뉴에서 쓰는 연결(학생 보조창 하위 페이지 aside.pages 'P-상담')은 판2.
  cnK() { return { '전화': this.recPal('노랑'), '방문': this.recPal('초록'), '오리엔테이션': this.recPal('보라'), '등록 상담': this.recPal('보라'), '학생 상담': this.recPal('파랑'), '학부모 상담': this.recPal('주황') }; }   /* 팔레트 이름으로(261211 옵션 색 한 벌) */
  cnC() { return { '예정': (this.optClr('파랑') || ['⟦값:파랑-2|글자⟧', '⟦값:파랑-7.2|글자⟧']), '후속 필요': (this.optClr('빨강') || ['⟦값:빨강-2|글자⟧', '⟦값:빨강-6|글자⟧']), '완료': (this.optClr('초록') || ['⟦값:초록-2|글자⟧', '⟦값:초록-6|글자⟧']), '취소': (this.optClr('기본') || ['⟦값:회색-2|글자⟧', '⟦값:회색-6|글자⟧']) }; }
  cnRow(x) { const day = ((x.at || '').slice(0, 10).replace(/-/g, '.') + ' ' + (x.at || '').slice(11, 16)).trim(), stuT = (x.stu || [])[0] || '';
    return { k0: x.id, id: x.id, name: this.cnNm(x), stuT, stu: x.stu || [], at: x.at, day, sub: x.sub || '', gu: this.cnGu(x), who: x.who || '', how: x.how || '', by: x.by || '', mcb: x.createdBy || x.by || '', mca: x.createdAt || x.at || '', mub: x.updatedBy || x.createdBy || x.by || '', mua: x.updatedAt || x.createdAt || x.at || '', st: x.st || '완료', md: x.md || '', mdC: this.cnMdC(x.md), status: this.recSt(x), kd: this.cnKind(x), ph: this.cnPhase(x), per: this.cnPer(x) }; }
  // 구분 · 시기 계산(대표 261211: 상태 입력 없음). 등록 상담 = 학생 표에 있는데 등록(수강) 줄이 하나도 없는 학생 · 아니면 대상(학생 상담 · 학부모 상담)
  cnEnrolled() { let raw = ''; try { raw = localStorage.getItem('hada-v3-enr') || ''; } catch (e) { raw = ''; } if (raw !== this._enrRaw) { this._enrRaw = raw; const S = {}; try { (((JSON.parse(raw || '{}') || {}).lx || {}).bx || []).forEach((b) => { const n = String(((b && b.f) || {})['학생'] || '').split('\u2063')[0].trim(); if (n) S[n] = 1; }); } catch (e) {} this._enrSet = S; } return this._enrSet || {}; }
  cnNN(v) { return String(v || '').split('\u2063')[0].trim(); }
  cnStep(x, n) { if (x.step) return x.step === '수강 예정' ? '오리엔테이션' : x.step; let m = null; this.recL().forEach((y) => { if (y.id !== x.id && this.recIsC(y) && y.step && y.st !== '취소' && this.cnNN((y.stu || [])[0]) === n && String(y.at || '') <= String(x.at || '') && (!m || y.at > m.at)) m = y; }); return m ? (m.step === '수강 예정' ? '오리엔테이션' : m.step) : '전화'; }   /* 단계가 비면 같은 학생의 앞선 상담 단계를 이어받음 */
  cnKind(x) { if (x.step) return x.step === '수강 예정' ? '오리엔테이션' : x.step; if (x.sub) return x.sub; const n = this.cnNN((x.stu || [])[0]); if (n && this.stuIdx && this.stuIdx().some((y) => y.name === n) && !this.cnEnrolled()[n]) return this.cnStep(x, n); return '학부모 상담'; }   /* 세부(서버 판 107): step = 등록상담 세부 · sub = 정규상담 세부 · 둘 다 빈 옛 줄만 계산(신규문의 학생 = 앞 단계 이어받기) */
  cnRegL() { const L = this.optNames ? this.optNames('정규상담 세부') : []; return L.length ? L : ['학생 상담', '학부모 상담']; }
  cnStepL() { const L = this.optNames ? this.optNames('상담 단계') : []; return L.length ? L : ['전화', '방문', '오리엔테이션']; }
  cnGu(x) { if (x.step) return '등록상담'; if (x.sub) return '정규상담'; return this.cnStepL().indexOf(this.cnKind(x)) >= 0 ? '등록상담' : '정규상담'; }   /* 상담 구분 = 등록상담 · 정규상담(고정 둘, 대표 261217) — 세부가 든 칸이 정함 */
  cnKdNm(k) { return !k || /(상담|오리엔테이션)$/.test(k) ? k || '' : k + ' 상담'; }   /* 보이는 세부 이름: 전화 → 전화 상담(저장 글자는 그대로) */
  cnWk() { const T = this.recToday(), d = new Date(T + 'T00:00:00'), a = this.weekStart(d); const b = new Date(a); b.setDate(a.getDate() + 6); const p = (n) => String(n).padStart(2, '0'), f = (z) => z.getFullYear() + '-' + p(z.getMonth() + 1) + '-' + p(z.getDate()); return [f(a), f(b)]; }
  cnPer(x) { const d = String(x.at || '').slice(0, 10), w = this.cnWk(), T = this.recToday(); if (d >= w[0] && d <= w[1]) return '이번 주'; return d.slice(0, 7) === T.slice(0, 7) ? '이번 달' : ''; }
  cnPhase(x) { if (x.st === '취소') return 'cx'; if (String(x.md || '').trim()) return 'done'; return String(x.at || '') < this.recNow() ? 'todo' : 'up'; }
  cnNext() { const d = new Date(), p = (n) => String(n).padStart(2, '0'); if (d.getHours() >= 21) d.setDate(d.getDate() + 1), d.setHours(8); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours() >= 21 ? 9 : d.getHours() + 1) + ':00'; }   /* 새 상담 기본 시각 = 다음 정시(지금으로 잡으면 바로 '기록 작성'로 넘어감) */
  cnTabFor(x) { const lb = this.cnPer(x) === '이번 주' ? '이번주' : '피드'; const i = this.TL().findIndex((t) => t[0] === lb); return i < 0 ? 0 : i; }
  cnName(stu, sub, kd) { const s = (stu || []).filter(Boolean)[0] || '학생 없음'; const W = { '전화': ' 문의', '방문': ' 방문', '오리엔테이션': ' 오리엔테이션' }; return s + (W[kd] || (kd && kd !== '학생 상담' ? ' ' + kd : ' 상담')); }   // 한 명 기준: 강인희 문의 · 강인희 방문 · 강인희 등록(신규 단계) · 강인희 상담 · 강인희 학부모 상담
  cnNm(x) { return this.cnName(x.stu, x.sub || '', this.cnKind(x)); }
  cnMdC(md) { const t = String(this.recPlain(md || '') || '').trim().split(/\n/)[0].trim(); return t ? (t.length > 40 ? t.slice(0, 40) + '…' : t) : '＋ 내용 작성'; }   // 내용 칸 = 첫 줄(요약은 AI 연결 뒤) · 비면 ＋ 내용 작성(261210 대표)
  // 표 위 숫자 줄(strip) — '기록 필요' 숫자를 누르면 표를 [진행 이다 기록 필요]로 거름(hit, 수강료 feeStrip과 같은 방식)
  cnStrip() {
    const D = this.cnDash();
    return Object.assign({}, D, { cards: [], kpi: [{ t: '기록 필요', hit: { col: '진행', val: '기록 필요' }, u: '건', ink: '⟦값:빨강-7|글자⟧', now: D.kpi[1].now, sub: '지난 상담 중 내용이 없는 것 · 누르면 거릅니다', subZero: '기록 필요 없음' },
      { t: '이번 주 상담', u: '건', now: D.kpi[0].now, sub: '취소 제외', subZero: '이번 주 상담 없음' }] });
  }
  cnOrd(L) { const O = ['구분', '세부', '일시', '담당자', '진행', '학생', '방식', '내용'], i = (c) => { const k = O.indexOf(c.name); return k < 0 ? 99 : k; }; return L.map((c, n) => [c, n]).sort((a, b) => i(a[0]) - i(b[0]) || a[1] - b[1]).map((x) => x[0]); }
  cnDash() {
    const PH = { done: '완료', todo: '기록 필요', up: '예정' };
    const src = { cn: { t: '상담', unit: '건', tbl: true, rows: (data) => (data || []).filter((r) => r && !r.draft && r.ph !== 'cx'), cols: [
      { n: '구분', k: 'opt', get: (r) => r.gu }, { n: '세부', k: 'opt', get: (r) => this.cnKdNm(r.kd) }, { n: '기간', k: 'opt', get: (r) => r.per || '이전' }, { n: '진행', k: 'opt', get: (r) => PH[r.ph] || '' }, { n: '담당자', k: 'opt', get: (r) => r.by || '담당자 없음' },
      { n: '일시', k: 'text', get: (r) => r.day }, { n: '학생', k: 'text', get: (r) => r.stuT || r.name }] } };
    const cnt = (where) => Object.assign({ src: 'cn', agg: 'count' }, where ? { where } : {});
    return { periods: [], grid: { cols: 4, gap: 16, cardH: 280, max: 12 }, months: 6, groups: [], tabL: '상담현황', unit: '건', src, fmt: {}, tok: {},
      kpi: [{ t: '이번 주 상담', drill: true, u: '건', now: cnt({ 기간: '이번 주' }), sub: '취소 제외', subZero: '이번 주 상담 없음' },
        { t: '기록 필요', drill: true, u: '건', ink: '⟦값:빨강-7|글자⟧', now: cnt({ 진행: '기록 필요' }), sub: '지난 상담 중 내용이 없는 것', subZero: '기록 필요 없음' },
        { t: '이번 주 예정', drill: true, u: '건', ink: '⟦값:파랑-7.2|글자⟧', now: cnt({ 기간: '이번 주', 진행: '예정' }), sub: '아직 하지 않은 것', subZero: '예정 없음' },
        { t: '완료', drill: true, u: '건', ink: '⟦값:초록-6|글자⟧', now: cnt({ 진행: '완료' }), sub: '내용이 기록된 것', subZero: '아직 없음' }],
      cards: [
        { id: 'cn1', grp: 0, t: '세부별 상담', sub: '건', x: '세부', src: 'cn', kinds: ['hbar', 'pie'], kind: 'hbar' },
        { id: 'cn2', grp: 0, t: '상담자별', sub: '건', x: '담당자', src: 'cn', kinds: ['hbar', 'bar'], kind: 'hbar' },
        { id: 'cn3', type: 'list', grp: 0, span: 2, t: '기록 필요', sub: '{n}건 · 지난 상담 중 내용 없음', none: '기록할 상담이 없습니다', src: 'cn', where: { 진행: '기록 필요' }, sort: ['-일시'], line: { t: '{학생}', s: '{구분} · {일시}', b: '기록 필요', dot: '⟦값:빨강-6|글자⟧' }, cols: [{ h: '학생', col: '학생' }, { h: '구분', col: '구분' }, { h: '일시', col: '일시' }] }] };
  }
  cnRows() {
    this.recUndoIn(); this.cnAddIn(); const X = this.state.lx || {}, del = X.del || {};
    const D = this.recL().filter((x) => this.recIsC(x)).sort((a, b) => b.at.localeCompare(a.at)).map((x) => this.cnRow(x));
    this.dupFix(D, X);
    /* 일정 등 다른 메뉴의 '원본에서 열기'(sessionStorage hada-v3-openreq = 상담 줄 id): 지금 탭에 그 줄이 안 보이면 전체 탭으로 옮겨 공용 열기가 찾게 함 */
    { let K = ''; try { K = sessionStorage.getItem('hada-v3-openreq') || ''; } catch (e) { } if (K && !this._cnOpenFix && D.some((r) => r.id === K)) { const TL = this.TL(), ai = TL.findIndex((z) => z[0] === '피드'); if (ai >= 0 && (this.state.stab || 0) !== ai) { this._cnOpenFix = 1; setTimeout(() => { this._cnOpenFix = 0; this.setState({ stab: ai }); }, 0); } } }
    return D.filter((r) => !this.isDel(r, del));
  }
  // 피드 맨 위 '새 글'로 쓴 글(공용 표가 lx.add에 얹음) → 상담 기록으로 옮김(대표 261211 "피드에 적어보니 안 나옴"): 첫 줄(제목) = 학생 이름이면 그 학생 · 아니면 본문 맨 위 줄, 일시 = 오늘, 담당자 = 쓴 사람
  cnAddIn() { const X = this.state.lx; if (!X || !(X.add || []).length) return; const A = X.add.filter((o) => o && /^n-/.test(String(o.nid || '')) && o.mdF !== undefined), keep = X.add.filter((o) => !A.includes(o)); if (!A.length) return;
    const L = this.recL(), S = this.cnStuList(), p = (n) => String(n).padStart(2, '0');
    A.forEach((o) => { const t = String(o.name || '').trim(), isS = S.includes(t), body = String(o.mdF || '').trim(), d = /^(\d{4})[.-](\d{1,2})[.-](\d{1,2})/.exec(o.day || '') || [], at = d.length ? d[1] + '-' + p(d[2]) + '-' + p(d[3]) + 'T09:00' : this.cnNext(), md = (isS ? '' : t + (body ? '\n' : '')) + body;
      L.push(this.recTouch({ id: this.recNewId(), kind: '상담', sub: '학부모 상담', at, st: o.status === '완료' || o.status === '취소' ? o.status : (md ? '완료' : '예정'), stu: isS ? [t] : [], who: '', how: '', by: o.by || '강하다', md }, true)); });
    const lx = Object.assign({}, X); if (keep.length) lx.add = keep; else delete lx.add; this.state.lx = lx; this.recSave(L); }
  // 공용 표가 lx에 얹은 휴지통 · 복제를 저장으로 옮김 → 바꾸기 전 줄 목록(없으면 null)
  cnFlush() { const X = this.state.lx || {}; if (!(X.dup || []).length && !Object.keys(X.del || {}).length) return null;
    const L0 = this.recL(), byId = {}; L0.forEach((x) => { byId[x.id] = x; });
    const out = this.cnRows().map((r) => (String(r.k0).startsWith('dup:') || !byId[r.id] ? Object.assign({}, byId[r.id] || { kind: '상담', md: '' }, { id: this.recNewId(), md: '' }) : byId[r.id]));
    this.recSave(L0.filter((x) => !this.recIsC(x)).concat(out)); this.state.lx = Object.assign({}, X, { dup: [], del: {} }); return L0; }
  // 저장에 바로 쓰고 되돌리기에 바꾸기 전 목록을 실음
  cnPut(L, t, after, ms) { const L0 = this.recL(), before = this.undoPut(JSON.parse(JSON.stringify(this.state.lx || {})), '__rec', L0).undo; this.recSave(L); this.setState(Object.assign({ recRev: (this.state.recRev || 0) + 1 }, after || {})); this.notice(t, before, ms || 0); }
  cnAdd(init) { const L = this.recL(), id = this.recNewId(), I = init || {}, dm = /^(\d{4})[.-](\d{1,2})[.-](\d{1,2})/.exec(I.cD || ''), p2 = (n) => String(n).padStart(2, '0'), at = dm ? dm[1] + '-' + p2(dm[2]) + '-' + p2(dm[3]) + 'T' + (I.cT || '09:00') : this.cnNext(), by = ((this.cfgOf && this.cfgOf().vw) || {}).cwho || '';   /* 담당자 = 캘린더에서 고른 강사, 강사 '전체'면 비움(대표 261211 — 보조창에서 고름) */   /* 캘린더에서 만들면 누른 날 · 시각 · 고른 강사(대표 261211) */
    L.push(this.recTouch(Object.assign({ id, kind: '상담', sub: I.step ? '' : (I.sub || '학생 상담'), at, st: '예정', stu: I.stu ? [I.stu] : [], who: '', how: '', by, md: '' }, I.step ? { step: I.step } : {}), true));
    { const h = this.calWhy ? this.calWhy(by, at.slice(0, 10), +at.slice(11, 13) + (+at.slice(14, 16)) / 60, null, id) : null; this._ovN = h ? this.calWhyMsg(h) : ''; }   /* 겹침 안내(막지 않음) — 알림 글에 붙임 */
    this.cnPut(L, this._ovN ? '새 상담을 추가했습니다 · ' + this._ovN : '새 상담을 추가했습니다 · 학생 · 일시를 표나 보조창에서 바로 수정합니다', { mm: null, pop: null }, this._ovN ? 8000 : 0); this._ovN = '';
    const R = this.rows(); if (!this.asideBlock()) this.setState({ row: R.findIndex((r) => r.id === id), none: false, aside: true, dtab: 0 }); return id; }
  // 학생 화면 '새 상담' → 그 학생(·단계)이 채워진 새 상담을 만들고 그 줄 기록 탭을 엶(틀 goto → sync.cnNew, 대표 261212)
  cnNewFor(o) { if (!o || !o.stu) return; const id = this.cnAdd({ stu: o.stu, step: o.kd || '' }); setTimeout(() => this.cnGoTo({ id }), 80); }
  cnEdBuild(r) { const ed = { key: this.rowKey(r), stuT: r.stuT || '', day: r.day || '', cD: String(r.day || '').slice(0, 10), cT: (String(r.day || '').match(/\d{1,2}:\d{2}/) || [''])[0], sub: r.sub || '', gu: r.gu || '', kdv: r.kd || '', who: r.who || '', how: r.how || '', by: r.by || '', mdF: r.md || '' }; ed.orig = JSON.stringify(ed); return ed; }
  cnEdCommit() { const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    { let o = {}; try { o = JSON.parse(e.orig || '{}'); } catch (x) { o = {}; } if (e.cD !== o.cD || e.cT !== o.cT) e.day = (String(e.cD || '').replace(/-/g, '.') + ' ' + (e.cT || '')).trim(); }   /* 캘린더에서 끈 날짜 · 시각 → 일시(대표 261211) */
    const L = this.recL(), x = L.find((y) => y.id === e.key); if (!x) { this.setState({ ed: null }); return; }
    const stu = String(e.stuT || '').split(/[,·]\s*/).map((t) => t.trim()).filter(Boolean), d = /^(\d{4})[.-](\d{1,2})[.-](\d{1,2})/.exec(e.day || ''), p = (n) => String(n).padStart(2, '0');
    if (!x.createdBy) { x.createdBy = x.by || ''; x.createdAt = x.at || ''; }   /* 처음 고칠 때 생성 정보를 굳힘(담당자를 바꿔도 생성자는 그대로) */
    if (e.by && e.by !== x.by) x.by = e.by;
    { let o2 = {}; try { o2 = JSON.parse(e.orig || '{}'); } catch (x2) { o2 = {}; } if (e.mdF !== undefined && String(e.mdF || '') !== String(o2.mdF || '')) { x.md = String(e.mdF || '').trim(); this._cdBase = x.md; } }   /* 피드 카드 인라인 수정의 본문(xcols 본문 열쇠 mdF) — 제목은 자동이라 받지 않음 */   /* 담당자 바꾸기 */
    this._ovN = '';
    { const d2 = /^(\d{4})[.-](\d{1,2})[.-](\d{1,2})\s+(\d{1,2}):(\d{2})/.exec(e.day || ''); if (d2 && e.day !== JSON.parse(e.orig || '{}').day && this.calWhy) { const h = this.calWhy(x.by, d2[1] + '.' + d2[2] + '.' + d2[3], +d2[4] + (+d2[5]) / 60, null, x.id); this._ovN = h ? this.calWhyMsg(h) : ''; } }   /* 일시를 바꿀 때 겹침 안내(막지 않음, 대표 261211) — 알림 글에 붙임 */
    x.stu = stu; this.recOne(x); const tm = /(\d{1,2}):(\d{2})\s*$/.exec(e.day || ''); if (d) x.at = d[1] + '-' + p(d[2]) + '-' + p(d[3]) + (tm ? 'T' + p(tm[1]) + ':' + tm[2] : (x.at || 'T09:00').slice(10));   // 일시 = 날짜 + 시간(261210 대표 '상담은 시간까지')
    { let o3 = {}; try { o3 = JSON.parse(e.orig || '{}'); } catch (x3) { o3 = {}; } const SL = this.cnStepL(), RL = this.cnRegL(), put = (k) => { if (SL.includes(k)) { x.step = k; x.sub = ''; } else if (RL.includes(k)) { x.sub = k; x.step = ''; } };
      if (e.kdv && e.kdv !== o3.kdv) put(e.kdv); else if (e.gu && e.gu !== o3.gu) put((e.gu === '등록상담' ? SL : RL)[0]); }   /* 세부를 고르면 그 목록의 칸에(등록상담 = step · 정규상담 = sub, 한 상담 = 한 구분 — 서버 판 107) · 구분만 바꾸면 그 구분의 첫 세부 */
    x.who = e.who || ''; x.how = e.how;
    this.recTouch(x); { const ov = this._ovN || ''; this._ovN = ''; { const k2 = this.cnKind(x); if (!x.step && !x.sub && this.cnStepL().includes(k2)) x.step = k2; }   /* 단계를 굳혀 둠(일정 · 다른 화면이 같은 말로 보게) */
    this.cnPut(L, this.cnNm(x) + '을 저장했습니다' + (ov ? ' · ' + ov : ''), { ed: null }, ov ? 8000 : 0); } }
  // 보조창 블록 = 기본 정보(누르면 칸 수정) + 상담 내용(본문은 학생 보조창 기록 탭 편집기에서)
  cnBlocks(r, c, cols) { const own = !cols, L = cols || this.SPEC().cols, tx = (col) => (own ? this.attrText(r, col.name) : (v => (v == null ? '' : String(v)))(col.get ? col.get(r) : ''));   /* cols를 넘기면 이 화면의 SPEC 없이(학생 보조창 하위 페이지) 칸 글을 칸 선언으로 바로 읽음 — 안 넘기면(상담 메뉴) 전과 같음 */
    return { secs: this.asSecs([{ title: '기본 정보', rows: L.map((col) => (col.name === '내용' ? { id: 'md', k: '내용', v: this.recPlain(r.md) || '＋ 내용 작성', go: (e) => { if (e && e.detail >= 2) this.cnRecOpen(r); else this.setState({ cs: { rk: r.name, a: '내용', key: this.sk(r) } }); } } :   /* 한 번 = 표 같은 칸 고르기(다른 줄과 같게), 두 번 = 기록 탭 */ { id: col.key, k: col.name, v: tx(col) })) }], c, 0) }; }
  // 기록 탭 = 그 상담 본문을 공용 편집기(hada-doc)로 — 쓰는 대로 저장(0.8초 쉬면 cnPut). 예정 상담에 본문이 생기면 완료. 편집기 위 칸 줄: 종류 '상담' 고정 · 학생 한 명 바꾸기 · 구분 · 상대 · 방식 · 일시(고르면 바로 저장)
  cnDocBlock(r) { const x = r && r.id && !r.draft ? this.recL().find((y) => y.id === r.id) : null; if (!x) return {};
    const HD = typeof window !== 'undefined' && window.HadaDocMd, id = x.id, md = x.md || '';
    if (this._cdId !== id || (md !== this._cdBase && md !== this._cdOwn)) { this._cdId = id; this._cdBase = this._cdOwn = md; this._cdJson = HD ? JSON.stringify(HD.fromMd(md)) : JSON.stringify([{ t: 'p', h: md }]); }   /* 같은 줄에서 쓰는 동안은 편집기 값을 그대로(커서 유지), 줄이 바뀌거나 되돌리기로 본문이 바뀌면 새로 채움 */
    return { doc: { v: this._cdJson, ph: '상담 내용을 적어 보세요 — / 블록 · **굵게** · - 목록', label: this.cnNm(x) + ' 내용',
      change: (e) => { const B = e && e.detail && e.detail.value; if (!B || !HD) return; this._cdJson = JSON.stringify(B); const m = HD.toMd(B); this._cdOwn = m; clearTimeout(this._cdT); this._cdT = setTimeout(() => this.cnDocSave(id, m), 800); } } }; }
  cnFeedOn() { return this.feedOn(); }   /* 피드 보기면 기록 탭 뺌(기록장 plFeedOn과 같은 규칙, 대표 261210) — 상담은 지금 피드 보기가 없어 항상 false */
  cnStuList() { const S = this.stuNames(); this.recL().forEach((x) => (x.stu || []).forEach((n) => { if (n && !S.includes(n)) S.push(n); })); return S; }   /* 학생 칸과 같은 목록: 학생 표 학생 + 상담에 이미 적힌 이름 */
  cnDocSave(id, m) { const L = this.recL(), x = L.find((y) => y.id === id), t = String(m || '').trim(); if (!x || t === String(x.md || '').trim()) return;
    x.md = t; this.recTouch(x); if (t && x.st === '예정') x.st = '완료'; if (this._cdId === id) this._cdBase = t;
    this.cnPut(L, this.cnNm(x) + ' 기록을 저장했습니다'); this.cnFollow(id); }
  // 저장해도 탭은 옮기지 않음(대표 261211) — 보조창만 그 줄에 그대로(쓰는 도중 다른 줄로 바뀌지 않게)
  cnFollow(id) { const x = this.recL().find((y) => y.id === id); if (!x) return;
    const S = this.state, TL = this.TL(), cur = S.stab || 0, lb = (TL[cur] || [])[0], to = this.cnTabFor(x);
    setTimeout(() => { const i = this.rows().findIndex((r) => r.id === id); if (i >= 0 && i !== this.state.row) this.setState({ row: i }); }, 30); }
  // 표 '내용' 칸 · 보조창 '내용' 줄 → 같은 화면 그 줄 보조창 '기록' 탭(대표 261210 — 학생 화면으로 넘어가지 않음)
  cnRecOpen(r) { if (this.asideBlock()) return; const i = this.rows().findIndex((x) => x.id === r.id); this.setState(Object.assign({ aside: true, none: false, dtab: this.cnFeedOn() ? 0 : 1, ie: null, ed: null }, i >= 0 ? { row: i } : {}));
    if (typeof document !== 'undefined') [80, 250, 500].forEach((ms) => setTimeout(() => { const h = document.querySelector('[data-asdoc] hada-doc'); if (h && h.$ed && h._caret && !(h.shadowRoot && h.shadowRoot.activeElement)) { try { h._caret(h.$ed, true); } catch (e) {} } }, ms)); }   /* 편집기 끝에 커서 */
  // 학생 보조창 기록 탭 '상담에서 보기 →'로 넘어옴(틀 goto → sync.cnGo = { id }): 그 상담이 든 탭으로 가서 그 줄 보조창 · 기록 탭을 엶
  cnGoTo(o) { if (!o || !o.id) return; const x = this.recL().find((y) => y.id === o.id); if (!x) { this.notice('상담을 찾지 못했습니다'); return; }
    this.setState({ stab: this.cnTabFor(x), row: 0, aside: false, ie: null, ed: null, ce: null });
    setTimeout(() => { const R = this.rows(), i = R.findIndex((r) => r.id === x.id); if (i < 0) { this.notice('상담을 찾지 못했습니다'); return; } this.cnRecOpen(R[i]); }, 30); }
  // 보조창 '이전 상담' = 그 학생의 이 상담보다 앞선 상담 목록
  cnEm(r) { const pk = this.rowKey(r), s0 = (r.stu || [])[0], L = s0 ? this.recL().filter((x) => (x.stu || []).includes(s0) && x.id !== r.id && x.kind === '상담' && String(x.at || '') < String(r.at || ''))   /* 이 상담보다 앞선 상담만(261210 대표) */.sort((a, b) => b.at.localeCompare(a.at)) : [];
    return { id: 'cnstu', pk, t: s0 ? s0 + ' 학생의 이전 상담' : '이전 상담', unit: '건', kinds: ['list', 'cal'], rows: () => L, key: (x) => x.id, date: (x) => String(x.at || '').slice(0, 10), base: L.length ? L.map((x) => String(x.at || '').slice(0, 10)).sort().pop() : undefined,   /* 캘린더는 가장 최근 이전 상담의 달부터 */ dot: (x) => (this.cnC()[this.recSt(x)] || ['', '⟦값:파랑-4|글자⟧'])[1],   /* 목록 · 캘린더 골라 보기(대표 261211) */ none: s0 ? '이 학생의 이전 상담이 없습니다' : '학생을 먼저 고릅니다',
      line: (x) => { const st = this.cnKind(x), C = this.cnK()[st] || (this.optClr('기본') || ['⟦값:회색-2|글자⟧', '⟦값:회색-6|글자⟧']); return { t: this.cnNm(x), s: [this.recFmt(x.at), this.recPlain(x.md).slice(0, 40)].filter(Boolean).join(' · '), b: st, bBg: C[0], bInk: C[1], dot: C[1] }; },
      detail: (x) => [['일시', this.recFmt(x.at)], ['담당자', x.by || '']],   /* 이전 상담 상세 = 돌아가기 · 제목 · 시간 · 내용(읽기 문서) — 기록 탭처럼 심플하게(대표 261211) */
      doc: (x) => { const HD = typeof window !== 'undefined' && window.HadaDocMd, md = String(x.md || '').trim(); return HD ? HD.fromMd(md || '내용이 없습니다') : [{ t: 'p', h: md || '내용이 없습니다' }]; },
      perm: { add: false, edit: false } }; }
  // 상담 칸 선언(판2): 표 · 보조창 · 학생 보조창 하위 페이지가 같이 씀 — 처음 보기 상한(카드 4 · 목록 3 · 피드 3) 안에서 가장 먼저 볼 순서(cnOrd)
  cnCols() { return this.cnOrd([
      { name: '학생', type: 'text', get: (r) => r.stuT, key: 'stuT', ph: '이름을 치면 학생 목록에서 찾음', opts: () => this.cnStuList() },   // 학생 = 학생 표에서 찾아 한 명 고름(상담은 학생 한 명만, 대표 261210)
      { name: '일시', type: 'date', get: (r) => r.day, key: 'day', calKind: 'dtf', ph: '예: 2026.12.09 15:00', kind: 'datetime', pair: 'single', src: 'input', note: '결정9: 날짜+시각 단일, 소요분 제거(대표 261213)' },
      { name: '구분', type: 'sel', get: (r) => r.gu, key: 'gu', opts: ['등록상담', '정규상담'], chip: (r) => (r.gu === '등록상담' ? this.recPal('보라') : this.recPal('파랑')), optChip: (v) => (v === '등록상담' ? this.recPal('보라') : this.recPal('파랑')), note: '고정 둘(대표 261217) — 바꾸면 세부가 그 구분의 첫 값으로' },
      { name: '세부', type: 'sel', get: (r) => r.kd, key: 'kdv', opts: () => this.cnStepL().concat(this.cnRegL()), chip: (r) => this.cnK()[r.kd] || ['⟦값:회색-2|글자⟧', '⟦값:회색-7|글자⟧'], optChip: (v) => this.cnK()[v], note: '입력 옵션 — 등록상담 세부 = 옵션 › 상담 단계 · 정규상담 세부 = 옵션 › 정규상담 세부(서버 판 107)' },
      { name: '방식', prop: '선택', get: (r) => r.how, key: 'how', opts: () => this.optNames('상담 방식'), chip: (r) => this.optColOf('상담 방식', r.how) || ['⟦값:회색-2|글자⟧', '⟦값:회색-7|글자⟧'], ph: '방문 · 전화 · 문자' },
      { name: '내용', type: 'text', get: (r) => r.mdC, act: (r) => this.cnRecOpen(r) },   // 비면 ＋ 내용 작성 · 있으면 첫 줄 — 두 번 누르면 이 화면 보조창 '기록' 탭(261210 대표)
      { name: '담당자', type: 'sel', get: (r) => r.by, key: 'by', opts: () => { const L = this.calStaff ? this.calStaff() : []; return L.length ? L : ['강하다']; }, ph: '직원 고르기' },   // 담당자 = 상담 맡은 직원(캘린더 강사 겹침의 강사와 같은 칸, 대표 261211 ⑥ — 저장 이름 by 그대로)
      { name: '진행', type: 'sel', get: (r) => ({ done: '완료', todo: '기록 필요', up: '예정' })[r.ph] || '', chip: (r) => (r.ph === 'done' ? this.recPal('초록') : r.ph === 'todo' ? this.recPal('빨강') || this.recPal('주황') : r.ph === 'up' ? this.recPal('파랑') : null), optChip: (v) => (v === '완료' ? this.recPal('초록') : v === '기록 필요' ? this.recPal('빨강') || this.recPal('주황') : this.recPal('파랑')), opts: ['완료', '기록 필요', '예정'], ph: '자동 계산', calNo: true }   /* 상담 진행 = 자동(내용 있으면 완료 · 지난 일시인데 비면 기록 필요 · 앞 일시면 예정) — 표 위 숫자 줄의 거르기 칸 */
  ]); }
  // 학생 보조창 하위 페이지 명세(판2): 학생 보조창의 상담 줄 선언 page{kind:'P-상담', key:(x)=>상담 기록 id}를 누르면 같은 보조창 몸통을 이것으로 바꿈(aside.pages['P-상담'] = this.cnPage()) — 정보 · 기록 · 이전 상담 n, 상담 메뉴 보조창과 같은 블록(cnBlocks · cnDocBlock · cnEm)
  cnPage() { return { label: '상담 상세', row: (key) => { const x = this.recL().find((y) => y.id === key && this.recIsC(y)); return x ? this.cnRow(x) : null; },
    tabs: () => ['정보', '기록', '이전 상담'], em: (r, c, tab) => (tab === '이전 상담' ? this.cnEm(r) : null),
    head: (r) => ({ info: [r.kd, this.recFmt(r.at)] }), blocks: (r, c, tab) => (tab === '기록' ? this.cnDocBlock(r) : this.cnBlocks(r, c, this.cnCols())) }; }
  // ●상담공용
