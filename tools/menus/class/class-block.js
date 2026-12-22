  // ○클래스 — 표준 표 페이지(261210 대표 "클래스부터 하나씩"): 기본 틀 + 공용 표 + 클래스 명세. 한 줄 = 클래스 하나. 데이터 = 브라우저 저장(lx) + 공용 시간표 저장(tt-store) + 공용 등록 저장(hada-v3-enr)
  //   원본 칸: 이름 · 영역 · 학년 · 담당 강사 · 정원 · 수강료(월) · 개강일 · 종강일. 계산 칸(읽기만): 시간표(공용 시간표 줄을 묶음) · 등록(수강 중 등록 수) · 상태(탭 = 개강일 · 종강일 · 오늘).
  //   정규 수업은 모두 클래스 기반(1:1도 클래스) — 보강만 클래스 없이라 이 표에 없음. 시간표 줄은 수업 › 시간표에서 고침(보조창은 보여 주기만).
  //   보조창 = 정보 · 등록 명단(끼워 넣는 보기, 학생 > 수강학생 등록 줄). 종강하기 = 줄 메뉴(오늘로 종강일 + 공용 시간표 줄도 오늘로 끝냄, 되돌리기 가능)
  SPEC() { return this._spec || (this._spec = {
    noun: '클래스', unit: '개', tn: '클래스', add: { ways: '한 개' }, baseTab: '클래스 목록',
    help: { t: '클래스를 누르면 정보 · 수강학생 · 커리큘럼 · 시간표가 열립니다. 커리큘럼 탭은 이 클래스가 고른 칸만 보이고, 전체 보기를 켜면 진한 칸이 고른 칸입니다. 흐린 칸을 누르면 그 칸을 받고, 고른 칸을 누르면 학생이 사용 중 · 사용 안 함으로 나뉘어 열립니다.' },   /* 제목 옆 ⓘ 도움말(커리큘럼 탭 아래 안내 문장을 여기로, 대표 261221 커리큘럼-지도-배치) */
    aside: { label: '클래스 상세 서랍', tabs: ['정보'], ntabs: ['수강학생', '커리큘럼', '시간표'], ntEm: (r, tab, c) => this.clAsEm(r, c, tab), infoAside: true, kpi: (r) => (r.n == null || r.n === '' ? null : [{ t: '수강 학생', u: '명', now: () => r.n, sub: r.cap ? '정원 ' + r.cap + '명' : '', go: { tab: '수강학생' } }]),   /* 요약 구역(정보탭-점검 P54 · 시안 4판 '수강 학생 / 정원') — 누르면 수강학생 탭 */ head: (r) => ({ info: [r.subj, r.grade, r.tch].filter(Boolean) }), blocks: (r, c) => ({ info: this.plInfo(r) }), help: this.clHelp(),
      page: { blocks: (r) => ({ info: this.plInfo(r) }), tabs: ['정보'] } },   /* 6-2 클래스(대표 261221 메뉴-탭 초안): 보조창 = 개별 페이지 = 정보(정보 줄 부품 plain-info) · 수강학생 · 커리큘럼(6-3b — 과목 지도 화면을 이 클래스로 끼움) · 시간표(읽기). 빈 보조창 = 할 일 도우미(help) */
    view: 0,
    stChips: { vals: ['운영 중', '개강 예정', '종강'], now: ['운영 중', '개강 예정'], view: '클래스', label: '상태' },   /* R1: 상태 탭 → 칩(기본 = 지금 할 것) */
    tabs: [
      { label: '운영 중', status: '운영 중', color: this.STONE().정상[3], empty: { add: true } },
      { label: '개강 예정', status: '개강 예정', color: this.STONE().완료[3], empty: { how: '개강일이 오늘보다 뒤인 클래스가 여기로 옵니다', go: [{ tab: '운영 중', label: '운영 중 클래스 보러 가기' }] } },
      { label: '종강', status: '종강', color: this.STONE().비활성[3], empty: { how: '종강일이 지난 클래스가 여기로 옵니다', go: [{ tab: '운영 중', label: '운영 중 클래스 보러 가기' }] } }],
    manual: { label: '클래스 매뉴얼', at: [8, 1] },
    addTip: '운영 중 탭에서 추가합니다(개강일은 오늘)', mvText: '운영 중 탭으로 추가합니다', cardNote: '클래스 색 표지',
    rows: () => this.clData(),
    infoCard: 'L',   // 목록 > 카드 앞 아이콘 = 클래스 색 아이콘(확정 6장, 대표 261215)
    cardOn: ['시간표', '등록', '담당 강사'],   // 클래스 카드 정보 줄 = 요일 · 인원 · 담당 강사(기획 레이아웃-정리 2장 L 꼴, 대표 261216)
    cover: (r) => (r.colorN && this.optClr(r.colorN)) || [this.clsFill(r.name), this.clsColor(r.name)],   /* 표지 · 보조창 머리 아이콘 색 = 그 클래스의 색(색 설정 등록 색, 대표 261212) */
    hooks: {
      addRow: () => this.clAdd(), newRow: () => ({}),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: (r) => this.clEdBuild(r), edCommit: () => this.clEdCommit(),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.subj, d.grade, d.status], boxes: [['info', '기본 정보'], ['tt', '시간표']],
      detail: (d, on) => [].concat(on.info ? [{ title: '기본 정보', rows: [['관', d.br || this.clBrDef()], ['과목', d.subj], ['영역', this.clCat(d.subj)], ['학년', d.grade], ['담당 강사', d.tch], ['시즌', d.sea || '상시'], ['교재', (this.cbBooks(d.name) || []).join(', ')], ['정원', d.cap], ['수강료(월)', d.fee], ['개강일', d.sd], ['종강일', d.edd], ['등록', d.n]].map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [])
        .concat(on.tt ? [{ title: '시간표', rows: (d.ttl.length ? d.ttl : [['-', '', '', '']]).map((t) => ({ k: t[0] === '-' ? '-' : t[0] + '요일', v: t[0] === '-' ? '-' : [t[1] + '–' + t[2], t[3]].filter(Boolean).join(' · ') })) }] : []) },
    rowMenu: (r) => [].concat(r.status !== '종강' ? [{ label: '종강하기', sub: '오늘까지 · 내일부터 종강', d: 'M5 12h14M12 5l7 7-7 7', keep: true, pick: () => this.clEnd(r) }] : []),
    rowAct: () => {},
    cols: [   /* 6-2 초안 앞 열: 이름(색) · 과목 · 담당강사 · 인원/정원 · 수업 시간 · 강의실 · 개강 · 종강 — 나머지는 뒤 */
      { name: '과목', type: 'sel', get: (r) => r.subj, key: 'subj', ph: '과목 고르기', opts: () => this.clSubL(), opt: '과목' },   /* 사용자는 과목만 고름(대표 261213) — 영역(영역)·구분은 옵션에서 과목을 따라 자동으로 읽음 */
      Object.assign({ name: '담당 강사', type: 'sel', get: (r) => r.tch }, this.srvOn() ? { type: 'msel', key: 'tch', ph: '담당 고르기(여러 명 가능)', opts: () => (this._srvStf || []).map((x) => ({ id: x.v, name: x.t, inUse: true })), get: (r) => this.clSrvTchIds(r) } : {}),   /* 서버 계산 칸(판 67: 담당 · 담당id)이지만 정보 칸에서 고르면 서버 assign · unassign(4-2)으로 감 — 서버 모드만(예시는 시간표 줄에서 계산) */
      { name: '등록', type: 'num', get: (r) => (r.n == null ? '' : r.n + (r.cap ? '/' + r.cap : '') + '명' + (r.cap && r.n > r.cap ? ' · 정원 초과' : '')) },   /* 인원/정원 한 칸(초안 6-2) */   /* 서버 계산 칸(재원수) — 정원을 넘으면 경고 글(서버는 막지 않음, 판 67) */
      { name: '시간표', type: 'text', get: (r) => r.ttT, act: (r) => { this.asideTab(r, /^\+/.test(String(r.ttT || '')) ? 2 : 0); } },   /* 빈 값 '+ 시간표 입력'을 두 번 누르면 보조창이 시간표 탭(1)으로, 값이 있으면 정보 탭(0) — 직원 근무 시간 칸과 같은 방식(대표 261213). 값은 보조창 격자에서만 */
      { name: '강의실', type: 'text', get: (r) => (r.ttl || []).map((t) => t[3]).filter((x, i, a) => x && a.indexOf(x) === i).join(', ') },   /* 읽기 — 이 클래스 시간표 줄이 고른 방(6-2 초안 앞 열) */
      { name: '개강일', type: 'date', get: (r) => r.sd, kind: 'date', pair: 'pair-start → 종강일', src: 'calc', note: '서버 계산(시간표 적용 시작의 가장 이른 날) — 읽기(판 67, 날짜 선언 5-10)' },
      { name: '종강일', type: 'date', get: (r) => r.edd, kind: 'date', pair: 'pair-end', src: 'calc', note: '서버 계산(시간표 적용 끝의 가장 늦은 날, 끝이 비면 계속) — 읽기' },
      { name: '관', type: 'sel', get: (r) => r.br || this.clBrDef(), key: 'br', ph: '비우면 첫 운영 관', opts: () => this.clBrL() },   /* 서버 classes.branch_id(필수, 판 69) — 관 하나 고름, 비우면 첫 운영 관. 관 현황 오늘 수업 · 출결은 이 값으로 관을 나눔(lesson-count lcBrOf) */
      { name: '영역', type: 'text', ro: true, get: (r) => this.clCat(r.subj), ph: '과목의 영역' },
      { name: '학년', type: 'msel', opts: () => this.clGradeL().map((n) => ({ id: n, name: n })), get: (r) => this.clGradeA(r.grade), key: 'grade', ph: '학년 고르기(여러 개 가능)' },   /* 서버 학년ids(학년 표 id 목록, 판 67) — 여러 개 고름, 학년 옵션(학교 › 학년) 사용 중인 값만 */
      { name: '색', type: 'sel', get: (r) => r.colorN || '', key: 'colorN', ph: '비우면 자동', opts: () => this.OPTPAL().map((p) => p[4]), color: true },
      { name: '시즌', type: 'sel', get: (r) => r.sea || '상시', key: 'seaN', ph: '상시', opts: () => ['상시'].concat(this.clSeaL().map((x) => x.name)), chip: (r, x) => this.seaChip(x != null && x !== '' ? x : (r && r.sea) || '상시') },   /* 시즌 연결 칸(시즌 표 줄 하나 고르기) — 비우면 상시 · 고르면 개강일 · 종강일이 시즌 기간 안에서만(대표 261212) */
      { name: '정원', type: 'num', get: (r) => (r.cap === '' || r.cap == null ? '' : r.cap + '명'), key: 'cap', ph: '예: 8' },
      { name: '수강료(월)', type: 'num', get: (r) => (r.fee === '' || r.fee == null ? '' : Number(r.fee).toLocaleString('ko-KR') + '원'), key: 'fee', ph: '예: 320000' },
      { name: '교재', hide: true, type: 'msel', opts: () => (this.srvOn() ? (this._srvLib || []).map((x) => ({ id: x.v, name: x.t, inUse: true })) : this.clBookL().map((n) => ({ id: n, name: n, inUse: true }))), get: (r) => (this.srvOn() && this.clSrvId(r) ? this.clSrvBkIds(r) : this.cbBooks(r.name)), key: 'bk', ph: '예: 예시 중등수학 2-2' }],   /* 반 교재 = 라이브러리 교재를 여러 개 고름(공용 저장 hada-v3-cb · 서버 class_books). 고르면 그 반 수강생마다 진도가 '다음'으로 생김(진도 화면) */
    xcols: [],
    list: { pre: '', badge: (r) => (r.cap && r.n > r.cap ? ['정원 초과', (this.optClr('빨강') || [this.STONE().끝[2]])[0]] : null) }
  }); }
  // 클래스 색 = 이름 → 진한 색(저장 hada-v3-clscap[클래스].color = 진한 색 값, 비우면 공용 clsColor가 순서대로 자동)
  clColors() { const o = {}; this.OPTPAL().forEach((p) => { o[p[4]] = p[5] || p[3]; }); return o; }   /* 이름 → 점 색: 자체 색표 없음 — 기준정보 › 색 설정(hada-v3-colors + 기본 색)이 주는 순서·값 그대로(대표 261212) */
  // ── 시즌 연결(대표 261212): 클래스의 시즌 = 시즌 표(hada-v3-season [{ id, name, s, e, color }]) 줄 하나, 비움 = 상시(칩 '상시' 회색) ──
  clSeaL() { try { return (JSON.parse(localStorage.getItem('hada-v3-season') || '[]') || []).filter((x) => x && x.name); } catch (e) { return []; } }
  clSeaOf(r) { const n = r && r.sea; return n && n !== '상시' ? this.clSeaL().find((x) => x.name === n) || null : null; }
  clDd(v) { return String(v == null ? '' : v).trim().replace(/[-\/]/g, '.'); }
  AX() { return { newOk: { '담당 강사': false, '시즌': false, '관': false } }; }
  // 관 목록 = 공용 frBrNames(홈 › 관 현황, 휴관 뺌) · 기본 = 첫 운영 관(lcBrOf · stuBrMain과 같은 규칙)
  clBrL() { return this.frBrNames().filter((b) => !b.meta).map((b) => b.name); }
  clBrDef() { return this.clBrL()[0] || ''; }   /* 고르기만 되는 칸(새 값 입력 없음) */
  // 날짜 선택 창 범위 · 입력 검사: 시즌이 있으면 개강일 · 종강일은 시즌 기간 안에서만(시즌 비움 = 제한 없음)
  ceRange(key, k, a) { if (a !== '개강일' && a !== '종강일') return null; const r = (this.rows() || []).find((x) => this.rowKey(x) === key), s = this.clSeaOf(r); return s ? [this.clDd(s.s), this.clDd(s.e)] : null; }
  ceRule(r, k, a, v) {
    if (a === '관') { return v && !this.clBrL().includes(v) ? '운영 중인 관에서 고르세요: ' + this.clBrL().join(' · ') : ''; }
    if (a === '담당 강사') { return v && !this.clStaffNames().includes(v) ? '직원 목록에서 고르세요: ' + this.clStaffNames().slice(0, 5).join(' · ') : ''; }
    const fmt = (s) => this.clDd(s.s) + ' ~ ' + this.clDd(s.e);
    if (a === '시즌') { if (!v || v === '상시') return ''; const s = this.clSeaL().find((x) => x.name === v); if (!s) return '시즌 표에 있는 시즌만 고를 수 있습니다: ' + this.clSeaL().slice(0, 5).map((x) => x.name).join(' · ');
      const lo = this.clDd(s.s), hi = this.clDd(s.e), bad = [['개강일', r.sd], ['종강일', r.edd]].find(([, d]) => { d = this.clDd(d); return d && ((lo && d < lo) || (hi && d > hi)); });
      return bad ? bad[0] + ' ' + this.clDd(bad[1]) + '이 \'' + v + '\' 기간(' + fmt(s) + ') 밖입니다 · 날짜를 먼저 고치세요' : ''; }
    if (a === '개강일' || a === '종강일') { const s = this.clSeaOf(r), d = this.clDd(v); if (!s || !d) return ''; const lo = this.clDd(s.s), hi = this.clDd(s.e); return (lo && d < lo) || (hi && d > hi) ? '시즌 \'' + s.name + '\' 기간(' + fmt(s) + ') 안에서만 고를 수 있습니다' : ''; }
    return ''; }
  clGradeL() { try { return this.gradesOf('', ''); } catch (e) { return []; } }   /* 학년 옵션 사용 중인 값 */
  clGradeA(v) { return (Array.isArray(v) ? v : String(v == null ? '' : v).split(/\s*,\s*/)).map((x) => String(x).trim()).filter(Boolean); }
  clSubL() { return this.optNames('과목'); }   /* 쓰는 과목만(옵션 › 과목에서 사용 중인 값) */
  clCat(sub) { if (!sub) return ''; const cats = this.optNames('영역'), x = this.optRows('과목').find((y) => String(y.n) === String(sub)); if (!x) return ''; const v = [x.p, x['x:영역'], x['x:분류'], x['x:교과'], x.c].find((z) => z && cats.includes(String(z))); return v ? String(v) : ''; }   /* 과목 → 영역(영역) 자동 읽기 */
  clDot(x) { return String(x || '').replace(/-/g, '.'); }
  clUnd(x) { return String(x || '').replace(/\./g, '-'); }
  clSt(s, e) { const T = this.today(); if (s && s > T) return '개강 예정'; if (e && e < T) return '종강'; return '운영 중'; }
  // ── 시간표 묶음 글 ──
  DAYS() { return ['월', '화', '수', '목', '금', '토', '일']; }
  ttSort(L) { const D = this.DAYS(); return (L || []).slice().sort((a, b) => D.indexOf(a[0]) - D.indexOf(b[0]) || String(a[1]).localeCompare(String(b[1]))); }
  ttDays(L) { const O = '월화수목금토일', ix = [...new Set((L || []).map((t) => O.indexOf(t[0])).filter((i) => i >= 0))].sort((a, b) => a - b); if (!ix.length) return '+ 시간표 입력'; const runs = []; ix.forEach((i) => { const t = runs[runs.length - 1]; if (t && t[1] === i - 1) t[1] = i; else runs.push([i, i]); }); return runs.map(([a, b]) => (b - a >= 2 ? O[a] + '~' + O[b] : O.slice(a, b + 1).split('').join('·'))).join('·'); }   /* 표 '시간표' 칸 = 요일만(직원 '근무 시간' 칸과 같은 나열 · 구분 점 · 3일 이상 이어지면 월~수, 대표 261213) — 시각 · 강의실은 보조창 시간표 탭 */
  // 이 클래스의 시간표 줄(공용 저장) — 끝난 줄은 빼되, 종강한 클래스는 마지막 시간표. 줄 = [요일, 시작, 끝, 강의실, 줄 열쇠]
  ttOf(k0, edd, L) { const T = this.today(), thr = edd && edd < T ? edd : T;
    return this.ttSort((L || this.ttL()).filter((x) => x.cls === k0 && (!x.to || x.to >= thr)).map((x) => [x.day, x.s, x.e, x.room, x.k])); }
  // ── 등록(공용 등록 저장 hada-v3-enr) — 클래스별 수강 중 수 · 명단 ──
  clEnr() { return this.enrAll(); }   /* 등록 줄 = 공용 enrAll({k0, stu, cls(클래스 열쇠), s, e, pz 휴원 기간}) — 휴원까지 같은 판정(학생 7상태 판 261213) */
  // ── 데이터 ──
  stuData() { return this.clData().filter((r) => !r.draft); }   /* 공용 표 코드가 v.page.refs(검색 · 정보 가리킴 줄 목록)를 이 이름으로 부름 — 클래스 화면에서는 클래스 줄(검색 창 클래스 묶음, 대표 261212) */
  clData() {
    this.ttUndoIn();
    const X = this.state.lx || {}, del = X.del || {}, end = X.end || {}, ED = X.ed || {}, TL = this.ttL(), EN = this.clEnr(), N = {};
    EN.forEach((e) => { if (this.enrOnNow(e.s, e.e, e.pz)) N[e.cls] = (N[e.cls] || 0) + 1; });   /* 등록 = 공용 enrOnNow(서버 등록 등록 조건 — 휴원 빼고), 개요 · 직원 담당과 같은 판정 */
    const D = this.clData0(); (X.add || []).filter((a) => !a.tmp || (this.state.clTmp === a.nid && this.state.aside)).forEach((a) => D.push(Object.assign({ k0: a.nid }, a))); this.dupFix(D, X);
    const R = D.filter((r) => !this.isDel(r, del)).map((r) => { const k = this.rowKey(r), o = ED[k] || {}, f = Object.assign({}, r, o);
      const LL = TL.filter((x) => x.cls === k), fr = LL.map((x) => String(x.from || '').replace(/\./g, '-')).filter(Boolean).sort()[0], open = LL.some((x) => !x.to), mx = LL.map((x) => String(x.to || '').replace(/\./g, '-')).filter(Boolean).sort().pop();   /* 개강 · 종강 = 시간표 줄에서 계산(서버 규칙, 판 67): 가장 이른 적용 시작 · 가장 늦은 적용 끝(끝 비는 줄이 있으면 계속) — 줄이 없으면 저장된 값 */
      const edd = end[k] ? this.clDot(end[k]) : (LL.length ? (open ? '' : this.clDot(mx)) : (f.edd || '')), tt = this.ttOf(k, this.clUnd(edd), TL), sd = fr ? this.clDot(fr) : (f.sd || ''), TT = this.today(), tchL = LL.filter((x) => !x.to || String(x.to).replace(/\./g, '-') >= TT).map((x) => String(x.tch || '').trim()).filter((v, i, a) => v && a.indexOf(v) === i), tch = tchL.length ? tchL.join(', ') : (f.tch || '');   /* 담당 = 이 클래스 시간표 줄의 강사(hada-v3-tt tch)를 중복 없이 이음 — 줄에 강사가 없으면 저장된 담당 */
      return Object.assign({}, f, { k0: r.k0, nid: r.nid, edd, sd, tch, grade: this.clGradeA(f.grade).join(', '), ttl: tt, ttT: this.ttDays(tt), sea: f.seaN && f.seaN !== '상시' ? f.seaN : '', n: N[k] || 0, status: this.clSt(this.clUnd(sd), this.clUnd(edd)) }); });
    { const M = {}; R.forEach((r) => { M[r.k0 || r.nid] = r.name; }); const raw = JSON.stringify(M); if (raw !== this.ttLS('hada-v3-cls')) { try { localStorage.setItem('hada-v3-cls', raw); } catch (e) {} } }   /* 클래스 이름 표를 공용 저장에 — 시간표 · 등록 화면이 따라 보여 줌 */
    { const M = {}; R.forEach((r) => { M[r.k0 || r.nid] = { tch: r.tch || '', cap: r.cap === '' || r.cap == null ? 0 : Number(r.cap), fee: r.fee === '' || r.fee == null ? 0 : Number(r.fee), n: r.n || 0, color: this.clColors()[r.colorN] || '', colorN: r.colorN || '' }; }); const raw = JSON.stringify(M); if (raw !== this.ttLS('hada-v3-clscap')) { try { localStorage.setItem('hada-v3-clscap', raw); } catch (e) {} } }   /* 정원 · 수강료 · 수강 중 수 — 수강학생가 정원 · 영향 미리보기에 씀 */
    return R.slice().sort((a, b) => (!!a.tmp - !!b.tmp) || String(a.subj || '').localeCompare(String(b.subj || ''), 'ko') || String(a.name || '').localeCompare(String(b.name || ''), 'ko'));   /* 처음 순서 = 과목 → 이름(6-2 초안) · 막 만든 임시 줄은 맨 아래 */
  }
  // 추가 = 개강일 오늘 · 운영 중 탭에 '새 클래스' 한 줄을 바로 넣고 보조창을 엶
  clAdd() {
    const S = this.state, LX = JSON.parse(JSON.stringify(S.lx || {})), before = JSON.parse(JSON.stringify(S.lx || {}));
    this._nseq = (this._nseq || 0) + 1; const nid = 'n-' + Date.now().toString(36) + '-' + this._nseq, D = this.clData(); let k = 1, nm = '새 클래스'; while (D.some((r) => r.name === nm)) { k++; nm = '새 클래스 ' + k; }
    LX.add = (LX.add || []).concat([{ nid, name: nm, sd: this.clDot(this.today()), edd: '', tmp: 1 }]);   /* tmp = 임시 줄: 이름 · 값을 넣어 저장하기 전에는 보조창을 닫으면 사라짐(빈 클래스가 남지 않게, 대표 261212) */
    this.setState({ lx: LX, stab: 0, mm: null, pop: null, clTmp: nid });
    const R = this.rows(); this.setState({ row: R.findIndex((r) => r.nid === nid), none: false, aside: true, dtab: 0 });
    this.notice("'" + nm + "' 줄을 만들었습니다 · 이름 · 영역 · 정원을 채워 저장하세요(그대로 닫으면 사라집니다)", before);
  }
  // 종강하기: 종강일을 오늘로, 공용 시간표 줄도 오늘로 끝냄(되돌리기에 함께 실음)
  clEnd(r) {
    const S = this.state, LX = JSON.parse(JSON.stringify(S.lx || {})), T = this.today(), k = this.rowKey(r), before = JSON.parse(JSON.stringify(S.lx || {}));
    LX.end = Object.assign({}, LX.end || {}, { [k]: T });
    const dd = (v) => String(v || '').replace(/\./g, '-'), L0 = this.ttL(), fut = L0.filter((x) => x.cls === k && dd(x.from) > T).length;   /* 아직 시작 전인 줄은 오늘로 끝내면 적용 기간이 거꾸로(서버 거절, 판 68) → 그 줄은 지움(되돌리기로 살림) */
    const L = L0.filter((x) => !(x.cls === k && dd(x.from) > T)).map((x) => (x.cls === k && (!x.to || dd(x.to) > T) ? Object.assign({}, x, { to: T }) : x));
    const ch = JSON.stringify(L) !== JSON.stringify(L0); if (ch) this.ttSave(L); const U = this.undoPut(before, '__tt', ch ? L0 : null);   /* 꾸러미 싣기는 공용 undoPut 한 곳 */
    this.setState({ lx: LX }); this.notice((r.name || '클래스') + '의 종강일을 오늘(' + T + ')로 입력했습니다' + (fut ? ' · 시작 전 시간표 ' + fut + '줄은 지웠습니다' : ''), U ? U.undo : before);
  }
  // 라이브러리 교재 이름 목록(보관 제외) — 반 교재 칸이 고름
  clBookL() { try { return this.calLxRows('lib').filter((b) => b.status !== '보관').map((b) => String(b.name)).filter((x, i, a) => x && a.indexOf(x) === i); } catch (e) { return []; } }
  clEdBuild(r) { const sv = this.srvOn() && this.clSrvId(r), ed = { key: this.rowKey(r), name: r.name || '', br: r.br || '', bk: sv ? this.clSrvBkIds(r) : this.cbBooks(r.name), subj: r.subj || '', grade: r.grade || '', tch: sv ? this.clSrvTchIds(r) : r.tch || '', seaN: r.sea || '', cap: r.cap == null ? '' : String(r.cap), fee: r.fee == null ? '' : String(r.fee), sd: r.sd || '', edd: r.edd || '' }; ed.orig = JSON.stringify(ed); return ed; }
  clEdCommit() { const S = this.state, e = S.ed; if (!e) return; if (!this.edDirty()) { this.setState({ ed: null }); return; }
    const before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), nu = (x) => { const d = String(x || '').replace(/[^0-9]/g, ''); return d === '' ? '' : Number(d); };
    { const old = ((this.clData().find((x) => this.rowKey(x) === e.key)) || {}).name, nm = String(e.name).trim(), L = this.clBookL(), B = (Array.isArray(e.bk) ? e.bk : String(e.bk || '').split(/\s*,\s*/)).map((x) => String(x).trim()).filter(Boolean).filter((x) => L.indexOf(x) >= 0 || this.cbBooks(old || nm).indexOf(x) >= 0);   /* 목록에 없는 이름은 버림(이미 정한 것은 유지) */
      if (old && old !== nm) this.cbSet(old, []); const prevB = this.cbBooks(old || nm), gone = prevB.filter((x) => B.indexOf(x) < 0); this.cbSet(nm, B.concat(gone)); if (gone.length) this._cbGone = { cls: nm, books: gone, keep: B }; }   /* 빼는 교재는 확인 창에서 승인해야 실제로 빠짐(서버 #58: 빼면 진도 연결이 비워져 안 쓴 진도를 빼기 전에 잡아야 함) */
    { const ti = (LX.add || []).findIndex((a) => a && a.tmp && a.nid === e.key); if (ti >= 0) { const a0 = LX.add[ti], put = String(e.name).trim() !== a0.name || e.br || e.subj || e.grade || e.tch || e.seaN || e.cap || e.fee || e.edd; if (put) { LX.add = LX.add.slice(); LX.add[ti] = Object.assign({}, a0); delete LX.add[ti].tmp; } } }   /* 이름이나 값을 넣어 저장하면 진짜 줄 */
    LX.ed = Object.assign({}, LX.ed || {}, { [e.key]: { name: String(e.name).trim(), br: e.br || '', subj: e.subj, grade: e.grade, tch: e.tch, seaN: e.seaN === '상시' ? '' : (e.seaN || ''), cap: nu(e.cap), fee: nu(e.fee), sd: e.sd, edd: e.edd } });
    if (LX.end && LX.end[e.key] && this.clUnd(e.edd) !== LX.end[e.key]) { LX.end = Object.assign({}, LX.end); delete LX.end[e.key]; }
    this.setState({ lx: LX, ed: null }); this.notice(String(e.name).trim() + ' 정보를 저장했습니다', before); if (this._cbGone) { const g = this._cbGone; this._cbGone = null; try { this.clCbAsk(g); } catch (x) { this.flash('확인 창 오류: ' + x.message); } } }
  // 반 교재 빼기 확인 창: 안 쓴 진도(그 반 교재에서 생긴 '다음' · 학습기록 없음) 수를 빼기 전에 계산해 보여 주고 정리 여부를 고름. 안 정리하는 진도는 빼도 남도록 진도 화면 저장에 실제 줄로 옮김(진도는 그대로 두고 반 교재 연결만 비우는 서버 동작과 같음)
  clCbAsk(g) {
    const rows = this.cbProgRows(), n0 = (this.clData().find((x) => x.name === g.cls) || {}).n || 0, info = g.books.map((b) => { const P = rows.filter((x) => x.name === g.cls && x.book === b && !x.stu), unused = P.filter((x) => x.derived && x.status === '다음' && !this.cbRecs(x.name, x.book, '').length); return { b, P, unused, n: unused.length ? Math.max(1, n0) : 0 }; }), tot = info.reduce((a, x) => a + x.n, 0);
    this.openConfirm((v) => ({ title: '반 교재 빼기 · ' + g.cls, whoT: '빼는 교재', who: g.books, lnT: '이 일이 일으키는 것', lines: [{ t: '이 반 교재 연결이 끊어집니다' }, { t: tot ? '안 쓴 진도 ' + tot + '개(아직 시작 안 한 교재)를 정리할 수 있습니다' : '안 쓴 진도는 없습니다 — 진도 줄은 그대로 남습니다' }, { t: '쓰던 진도(진행 중 · 학습기록 있음)는 그대로 남습니다' }],
      fields: tot ? [{ id: 'clean', label: '안 쓴 진도 ' + tot + '개도 정리하기', kind: 'check', v: '1' }] : [], warn: '빼고 나면 어느 진도가 이 반 교재에서 생겼는지 다시 찾을 수 없습니다 — 정리할 진도는 지금 정해 주세요', okT: '빼기',
      ok: (w) => { const clean = tot && (w.clean === '1' || w.clean === true || w.clean === undefined); this.clCbApply(g, info, !!clean); return { ok: g.books.length, fail: [] }; }, resultT: (R) => R.ok + '개를 뺐습니다' + (tot ? ' · ' + (this._cbCleaned ? '안 쓴 진도 ' + this._cbCleaned + '개 정리' : '진도는 그대로') : '') }));
  }
  clCbApply(g, info, clean) {
    this.cbSet(g.cls, g.keep); this._cbCleaned = 0;
    const K = 'hada-v3-screen-prog'; let o = {}; try { o = JSON.parse(localStorage.getItem(K) || '{}') || {}; } catch (e) { o = {}; } o.s = o.s || {}; o.s.lx = o.s.lx || {}; const add = (o.s.lx.add || []).slice();
    info.forEach((x) => x.P.forEach((p) => { if (!p.derived) return; if (clean && x.unused.indexOf(p) >= 0) { this._cbCleaned += Math.max(1, (this.clData().find((q) => q.name === g.cls) || {}).n || 1); return; } this._nseq = (this._nseq || 0) + 1; add.push({ nid: 'n-' + Date.now().toString(36) + '-' + this._nseq, name: p.name, book: p.book, stu: '', unit: '', rate: 0, status: p.status }); }));
    o.s.lx.add = add; try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) { }
  }
  // 담당 강사 값 목록 = 직원 저장 hada-v3-staff의 names(재직 강사, 직원 화면을 한 번 열어야 채워짐). 비면 지금 클래스에 적힌 이름으로 대신
  clStaffNames() {
    { const L = this.calStaff ? this.calStaff() : []; if (L.length) return L.slice(); }
    let N = []; try { N = (JSON.parse(localStorage.getItem('hada-v3-staff') || '{}') || {}).names || []; } catch (e) { N = []; }
    if (N.length) return N.slice();
    const have = []; (this.plData ? this.plData() : []).forEach((r) => { const t = r.tch; if (t && !have.includes(t)) have.push(t); });
    return have; }
  // 보조창 '수강학생' = 이 클래스를 지금 다니는 학생(수강 중) — 공용 학생 목록 부품(stuListEm)에 이름만 넘김. 등록 줄 자체는 클래스 › 수강학생
  // 보조창 '시간표' 탭 = 이 클래스의 시간표 줄(요일 · 시작 · 끝 · 강의실)을 바로 더하고 지우고 고침(공용 반복 행 편집 em.edit) — 저장은 공용 시간표 hada-v3-tt(수업 > 시간표와 같은 줄). 끝난 줄은 그대로 둠
  clTtLines(k0) { const T = this.today(); return this.ttL().filter((x) => x.cls === k0 && (!x.to || String(x.to).replace(/\./g, '-') >= T)); }
  clTtEm(r) {   /* 보조창 '시간표' 탭 = 직원 근무 탭과 같은 요일 × 시간 격자(공용 wkVals): 끌어 추가 · 옮기기 · 늘이기 · 눌러 고르면 × 로 지움 · 강의실은 구간을 눌러 고름(대표 261212). 구간 색 = 이 클래스의 색 */
    const k0 = this.rowKey(r), T = this.today(), tn = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? +m[1] + (+m[2]) / 60 : null; };
    const LN = () => this.clTtLines(k0).map((x) => ({ k: x.k, d: x.day || '', s: x.s || '', e: x.e || '', room: x.room || '' }));
    const cc = () => { const n = (this.clData().find((y) => this.rowKey(y) === k0) || r).colorN, hit = n && this.optClr(n), p = n && this.optBy(n); if (hit) return [hit[0], hit[1], p && p.dot || hit[1]]; const d = this.clsColor(r.name); return [this.clsFill(r.name), d, d]; };
    const RM = () => { try { return (JSON.parse(localStorage.getItem('hada-v3-room') || '[]') || []).filter((x) => x.on !== false); } catch (e) { return []; } };
    const rooms = () => RM();
    const set = (rows) => { const all = this.ttL(), mine = new Set(this.clTtLines(k0).map((x) => x.k)), keep = all.filter((x) => !mine.has(x.k)), byK = {}, RS = rooms(); all.forEach((x) => { byK[x.k] = x; });
      const mk = (w) => { const o = w.k && byK[w.k] ? Object.assign({}, byK[w.k]) : { k: this.ttNewK(), cls: k0, season: '', from: T, to: '' }; const rm = RS.find((y) => y.name === w.room); return Object.assign(o, { day: w.d, s: w.s, e: w.e, room: w.room || '', rid: rm ? rm.id : '' }); };
      this.ttSave(keep.concat(rows.map(mk))); this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); };
    const warn = () => { const me = (this.clData().find((y) => this.rowKey(y) === k0) || r), nm = {}, tch = {}; this.clData().forEach((y) => { nm[this.rowKey(y)] = y.name; tch[this.rowKey(y)] = y.tch || ''; });
      const act = this.ttL().filter((x) => !x.to || String(x.to).replace(/\./g, '-') >= T), mine = act.filter((x) => x.cls === k0), out = [];
      mine.forEach((m) => act.forEach((o) => { if (o.cls === k0 || o.day !== m.day) return; const a1 = tn(m.s), a2 = tn(m.e), b1 = tn(o.s), b2 = tn(o.e); if (a1 == null || b1 == null || !(a1 < b2 && b1 < a2)) return; const wh = m.day + ' ' + o.s + '–' + o.e;
        if (m.room && o.room === m.room) out.push(m.room + ' 겹침 · ' + (nm[o.cls] || o.cls) + ' ' + wh); else if ((m.tch && o.tch ? o.tch === m.tch : (me.tch && tch[o.cls] === me.tch)) && (m.tch || me.tch)) out.push('담당 강사(' + (m.tch || me.tch) + ') 겹침 · ' + (nm[o.cls] || o.cls) + ' ' + wh); }));
      return out.length ? out[0] + (out.length > 1 ? ' 외 ' + (out.length - 1) + '건' : '') + ' — 시간이나 강의실을 바꾸세요' : ''; };
    const L0 = LN(), lo = Math.min(9, Math.floor(Math.min.apply(null, [9].concat(L0.map((x) => tn(x.s)).filter((v) => v != null))))), hi = Math.max(22, Math.ceil(Math.max.apply(null, [22].concat(L0.map((x) => tn(x.e)).filter((v) => v != null)))));
    return { id: 'clstt', pk: k0, t: '시간표', unit: '줄', none: '', key: (x) => x.k, line: (x) => ({ t: x.d + ' ' + x.s + '–' + x.e }), rows: LN,
      wk: { days: '월화수목금토일', from: lo, to: Math.min(24, hi), snap: 15, merge: false, rows: LN, set, color: () => cc().slice(0, 2), label: (x) => x.room || '',
        warn, note: '빈 곳을 끌어 수업 시간을 추가하고, 구간을 끌어 옮기고, 위 · 아래 끝을 끌어 늘입니다. 구간을 눌러 고르면 강의실을 정하고 × 로 삭제합니다.',
        detail: (x, patch) => { const RS = rooms(), dot = cc()[2]; return { t: x.d + '요일 ' + x.s + '–' + x.e, label: '강의실', chips: [{ name: '' , t: '없음' }].concat(RS.map((y) => ({ name: y.name, t: y.name, c: y.color }))).map((c) => { const on = (x.room || '') === c.name, pc = (c.c && this.optClr(c.c)) || this.optClr('회색') || this.STONE().비활성.slice(2, 4); return { t: c.t, on: on ? 'true' : 'false', bg: pc[0], ink: pc[1], ring: on ? 'inset 0 0 0 ⟦값:간격-2⟧px ' + dot : 'none', pick: () => patch({ room: c.name }) }; }) }; } } }; }
  /* 보조창 '수업' 탭(타고다니기 지도 261213 — 클래스 → 수업 · 과제 · 테스트 · 진도): 칩마다 그 메뉴를 이 클래스로 거른 것(페이지 = 끼움, 보조창 = 요약) */
  // 클래스 개별 페이지 탭(탭설계-03 3-1, 대표 261214): 개요(속성 폼) · 시간표 · 교재 · 수강학생 — 개강 예정 · 운영 중 = 이 네 탭 / 종강 = 개요 · 수강학생 · 시간표(기록). 보조창 = 개별 페이지 축소형이라 같은 탭. 옛 '수업 · 기록' 탭은 뺌(수업 = 수업일정 메뉴를 이 반으로 거른 보기, 기록 원천 없음).
  //   엔진 대기: 시간표 탭의 주 캘린더 · 수강학생 탭 3분할은 page-embed(E2) 뒤에 선언으로 바꿈. 지금은 기존 끼움(clTtEm · clStuEm) 그대로.
  /* 6-2: 보조창 '시간표' = 읽기(공용 tt-store ttRoEm — 요일 × 시각 격자에 이 클래스 줄만). 고치기 · 끌어 넣기는 클래스 › 시간표(6-7 판). 위 clTtEm(고치는 격자)은 6-7에서 다시 쓸 때까지 부르지 않음 */
  clTtRoEm(r) { const k0 = this.rowKey(r); return this.ttRoEm({ id: 'clsttro', pk: k0, on: (x) => x.cls === k0, label: (x) => x.room || '', note: '읽기 전용입니다 — 시간표는 클래스 › 시간표에서 넣고 고칩니다.' }); }
  /* 빈 보조창 할 일 도우미 묶음(6-2 초안 · 6-3b 커리큘럼 없음 = 과목 지도에서 고른 칸 0) */
  clHelp() { const T = () => this.today(), dd = (v) => String(v || '').replace(/\./g, '-').slice(0, 10), in7 = (v) => { const d = dd(v); if (!d) return false; const n = Math.round((new Date(d + 'T00:00:00') - new Date(T() + 'T00:00:00')) / 86400000); return n >= 0 && n <= 7; };
    return [
      { t: '정원 초과', test: (r) => r.status !== '종강' && !!r.cap && r.n > r.cap, sub: (r) => r.n + '/' + r.cap + '명' },
      { t: '담당강사 없음', test: (r) => r.status !== '종강' && !String(r.tch || '').trim() },
      { t: '시간표 없음', test: (r) => r.status !== '종강' && !(r.ttl || []).length },
      { t: '커리큘럼 없음', test: (r) => r.status !== '종강' && !r.tmp && !this.clCellN(r) },
      { t: '곧 개강', test: (r) => r.status === '개강 예정' && in7(r.sd), sub: (r) => r.sd },
      { t: '곧 종강', test: (r) => r.status === '운영 중' && in7(r.edd), sub: (r) => r.edd }]; }
  clAsEm(r, c, tab) { return tab === '수강학생' ? this.clStuEm(r) : tab === '커리큘럼' ? this.clCurrEm(r) : tab === '시간표' ? this.clTtRoEm(r) : null; }
  /* 6-3b 커리큘럼 탭(대표 261221 결정 화면/클래스-커리큘럼-탭) = 라이브러리 › 커리큘럼(과목 지도 교차표) 화면을 그대로 끼움 — 보조창 · 개별 페이지 한 벌(menu.aside). 거르기 '고른 클래스 포함 <이 클래스>'를 받은 그 화면이 클래스 몫으로 그림(curr-extra cxCm*: 고른 칸만 · 전체 보기 · 칸 받기 · 칸 학생 · 교재 등록) */
  clCurrEm(r) { return { id: 'clcurr', pk: this.rowKey(r), t: '커리큘럼', unit: '칸', kinds: ['list'], kind: 'list', rows: () => [], key: () => '', line: () => ({ t: '' }), none: '커리큘럼은 앱 안에서 열립니다 (라이브러리 › 커리큘럼)', perm: { add: false, edit: false },
    menu: { at: '#/라이브러리/커리큘럼', f: ['고른 클래스', '포함', r.name], aside: true } }; }
  // 이 클래스가 과목 지도에서 고른 칸 수 — 예시 = 커리큘럼 화면 저장(lx.cel[].cls = 고른 클래스 이름), 서버 = 칸이 붙은 반 교재(반교재목록 칸id, 아래 srvWrap)
  clCellN(r) { const T = Math.floor(Date.now() / 2000); if (!this._clCx || this._clCxT !== T) { this._clCxT = T; this._clCx = (this.calLx('currstd') || {}).cel || []; } return this._clCx.filter((c) => (c.cls || []).indexOf(r.name) >= 0).length; }
  clRecEm(r) { return { t: '기록', id: 'cl-rec', kinds: ['list'], kind: 'list', rows: () => [], key: (x) => x.k, line: (x) => ({ t: x.t }), perm: { add: false, edit: false },
    rec: { rows: () => [], opt: { t: '기록', none: '이 클래스에 남긴 기록이 없습니다', addT: '기록 남기기', add: () => this.recFlash('클래스 기록 저장은 아직 서버 항목이 없어 열리지 않았습니다') } } }; }   /* 기록 탭 = 공용 기록 부품(rec-list, 대표 261213). 클래스에는 아직 기록 원천이 없어 줄은 비어 있음 — 원천(서버 항목)이 생기면 rows에 연결 */
  clLessonEm(r) { const nm = r.name || '', SC = (s) => ((this.optClr && this.optClr({ '예정': '파랑', '진행 중': '노랑', '채점 중': '주황', '완료': '초록' }[s] || '기본')) || this.OPTPAL0()[0].slice(2, 4));
    const B = (s) => { const q = SC(s); return { b: s || '', bBg: q[0], bInk: q[1], dot: q[1] }; };
    return this.zoneEm(r, 'emClL', [
      { t: '수업', at: '#/수업/수업일정', f: ['클래스', '이다', nm], rows: () => this.lsRows((x) => x.sb === nm, 0, 6), line: (x) => ({ t: x.d.slice(5).replace('-', '/') + '(' + x.dw + ') ' + x.tm, s: [x.who, x.room].filter(Boolean).join(' · '), b: x.skip ? '휴강' : '' }), none: '이번 주 수업이 없습니다', note: '오늘부터 7일입니다(수업 메뉴와 같은 원천). 지난 수업 · 출석은 [확대]에서 봅니다.' },   /* 다른 눈 ② — 페이지와 같은 기록(날짜별 수업) */
      { t: '과제', at: '#/수업/과제', f: ['클래스', '이다', nm], src: 'taskstd', sort: (a, b) => String(b['마감일']).localeCompare(String(a['마감일'])),   /* 거름 f 하나가 줄과 [모두 보기] 이동을 같이 정함(zoneSrcRows) */ line: (x) => Object.assign({ t: x.name, s: '마감 ' + (x['마감일'] || '—') + (x['제출'] ? ' · 제출 ' + x['제출'] : '') }, B(x.status)), none: '이 클래스 과제가 없습니다' },
      { t: '테스트', at: '#/수업/테스트', f: ['대상 클래스', '이다', nm], src: 'examstd', sort: (a, b) => String(b['날짜']).localeCompare(String(a['날짜'])), line: (x) => Object.assign({ t: x.name, s: [x['날짜'], x['평균'] ? '평균 ' + x['평균'] + '점' : ''].filter(Boolean).join(' · ') }, B(x.status)), none: '이 클래스 테스트가 없습니다' },
      { t: '진도', at: '#/라이브러리/진도', f: ['클래스', '이다', nm], unit: '권', rows: () => this.scrLxRows('prog').filter((x) => x.name === nm), line: (x) => ({ t: x.book || '교재', s: x.unit || x.status || '' }), none: '이 클래스 진도가 없습니다' }]); }
  clStuEm(r) { const pk = this.rowKey(r), names = this.clEnr().filter((e) => e.cls === pk && this.enrOnNow(e.s, e.e, e.pz)).map((e) => e.stu);
    return Object.assign(this.stuListEm({ id: 'clstu', pk, names, t: '수강학생', none: '지금 이 클래스를 다니는 학생이 없습니다 (등록은 클래스 › 수강학생에서)' }), { menu: { at: '#/클래스/수강학생', f: ['클래스', '이다', r.name] } }); }   /* 개별 페이지 = 수강학생 메뉴를 이 클래스로(규칙 3-3) */
  // ── 서버 모드(읽기 전용, 입구 ?srv=1 로그인): 줄을 서버 보기 '클래스목록'(이름 · 관 · 교습과목 · 수강료 · 운영상태)에서 읽어 표에 보임(tools/srv-rows.js). 학년 · 정원 · 담당 · 개강 · 종강은 서버 보기에 아직 없어 비어 있음, 상태는 서버 계산(운영상태). 시간표 · 등록 칸은 서버 연결 다음 판. 추가 · 수정은 막음 ──
  srvSlice() { return '클래스목록'; }
  srvWatch() { return /^(classes|timetables|enrollments)/; }
  clData0() { return []; }   // 예시 길: 서버 줄 없음 — 서버 길은 아래 srvWrap(데이터 길 한 곳)
  clDataSrv() {
    const M = {}, CC = {}, rows = this.srvRows0().map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]), NM = (k) => { const v = C[k] && C[k].v; return v == null || v === '' || isNaN(Number(v)) ? '' : Number(v); };   /* 판 67 칸: 정원 · 학년ids · 색 · 개강일 · 종강일 · 재원수 · 담당 */
      M['srv:' + x.row] = { st: T('운영상태'), n: NM('재원수') }; CC['srv:' + x.row] = C;
      const GM = this._srvGrd || [], gr = this.srvArr(C['학년ids']).map((id) => (GM.find((g) => g.id === id) || {}).name).filter(Boolean).join(', '), br = T('관');   /* 학년ids(학년 표 id 목록) → 학년 이름 · 담당(서버 배열 글자 '{}' → 이름 목록) · 관(틀 관 거르기 brOk 가 f['관']을 읽음) */
      return { k0: 'srv:' + x.row, name: T('이름'), br, f: { '관': br }, subj: T('교습과목'), grade: gr, tch: this.srvArr(C['담당']).join(', '), cap: NM('정원'), fee: T('수강료'), colorN: T('색'), sd: this.clDot(T('개강일')), edd: this.clDot(T('종강일')) }; });
    this._srvCS = M; this._srvCC = CC; return rows;
  }
  // ── 서버 쓰기 길(대표 261213 "다 추천대로"): op마다 어댑터 하나 — srvCall은 이 안에서만. 인자 · 답 꼴은 서버 문서(docs/화면-창구-연결.md)가 오면 이 몸통만 고침 ──
  // 열린 것 = 만들기 · 고치기(칸 edit) · 종강하기 · 휴지통(trash — 아래 등록 · 시간표는 서버가 같은 묶음으로 같이 넣음, 5-8) · 복제(create + 칸 edit + 담당 · 교재). 막은 것 = 영구 삭제(대표 몫)
  clSrvPerm() { return {}; }
  srvTrashRows(names, R) { const ids = (R || (names || []).map((nm) => this.clData().find((x) => x.name === nm))).filter((x) => x && String(this.rowKey(x)).indexOf('srv:') === 0).map((x) => this.clSrvId(x)); return { t: 'classes', ids }; }   /* R = 줄 동작이 받은 줄들(srv-rows srvActRows) — 이름이 아니라 줄 열쇠로 id 를 찾음 */
  // 복제 = 같은 관에 '이름 사본' 클래스를 create op로 만들고(5-19) 정원 · 수강료 · 교습과목은 칸 edit, 담당 · 교재는 assign · class_books create로 옮김. 시간표 · 등록 · 개강 · 종강은 복사하지 않음(서버 계산 칸 · 사본에 사람이 없음). 학년 · 시즌 · 관 칸은 인자 확인 필요
  srvDupRows(names, R0) {
    const D = this.clData(), R = (R0 || (names || []).map((nm) => D.find((x) => x.name === nm))).filter((x) => x && String(this.rowKey(x)).indexOf('srv:') === 0); if (!R.length) return false;
    if (this._srvBusy) { this.notice('저장하는 중입니다 · 잠시만 기다려 주세요'); return true; }
    const used = D.map((x) => x.name), one = (r) => { let k = 1, nn = r.name + ' 사본'; while (used.indexOf(nn) >= 0) { k++; nn = r.name + ' 사본 ' + k; } used.push(nn); return nn; };
    const go = (i, made) => { if (i >= R.length) { this._srvBusy = 0; this.notice(made.length === 1 ? made[0] + ' 클래스를 복제했습니다' : made.length + '개 클래스를 복제했습니다'); return; }
      const r = R[i], nm = one(r), e = this.clEdBuild(r), br = this.srvBrs().find((x) => x.name === r.br) || this.srvBrDef(); e.name = nm;
      if (!br) { this._srvBusy = 0; this.notice('볼 수 있는 관이 없어 복제하지 못했습니다'); return; }
      this.clSrvCreate({ name: nm, brId: br.id }).then((res) => {
        if (!res.ok) { this._srvBusy = 0; this.notice('복제하지 못했습니다 · ' + this.srvSay(res.why)); return; }
        const id = ((res.made || []).find((m) => m.t === 'classes') || (res.made || [])[0] || {}).id;
        this.srvLoad().then(() => { const x = (this.state.srvRows || []).find((q) => q.row === id), J = x ? this.clSrvJobs(x.cells, e, { name: nm }).filter((j) => ['정원', '수강료', '교습과목'].indexOf(j.col) >= 0) : [], F = x ? this.clSrvFieldSteps(String(id), e, { tch: [], bk: [] }, []) : [];
          if (J.length || F.length) this.srvEdits(J, nm + ' 클래스를 복제했습니다', F, () => go(i + 1, made.concat([nm]))); else go(i + 1, made.concat([nm])); }); }); };
    this._srvBusy = 1; this.notice('복제하는 중…'); go(0, []); return true;
  }
  // op create · 표 classes. 인자 확인 필요(docs/화면-창구-연결.md): 칸 이름(name · branch_id만 확실, 정원 · 수강료 · 개강일 · 종강일 · 교습과목 · 학년은 만든 뒤 칸 edit으로)
  clSrvCreate(v) { return this.srvCall({ op: 'create', items: [{ t: 'classes', values: { name: v.name, branch_id: v.brId } }] }); }
  // op assign · 표 class_staff(담당 강사 잇기) — 서버 판 70 꼴: { op, class, staff, role: '강사' | '조교' } → { ok }. 확인 필요: 직원 id를 받을 보기
  clSrvAssign(classId, staffId, role) { return this.srvCall({ op: 'assign', class: classId, staff: staffId, role: role || '강사' }); }
  // op unassign · 표 class_staff(담당 풀기) — { op, class, staff, role? }
  clSrvUnassign(classId, staffId, role) { const o = { op: 'unassign', class: classId, staff: staffId }; if (role) o.role = role; return this.srvCall(o); }
  // 반 교재(class_books) 더하기 = create { t:'class_books', values:{ class_id, book_id, ord? } } · 빼기 = trash { t:'class_books', id } (서버 문서 5-25 · 5-8). 순서 칸 edit은 이 창에 칸이 없어 안 함(더한 차례가 순서) — 순서 바꾸기는 인자 확인 필요
  clSrvBookAdd(classId, libId, ord) { const v = { class_id: classId, book_id: libId }; if (ord) v.ord = ord; return this.srvCall({ op: 'create', items: [{ t: 'class_books', values: v }] }); }
  clSrvBookTrash(rowId) { return this.srvCall({ op: 'trash', items: [{ t: 'class_books', id: rowId }] }); }
  // 칸 edit 일감(srvEdits 꼴): 서버가 준 칸(src)이 있는 것만
  clSrvJobs(cells, e, O0) {
    const C = cells || {}, J = [], calc = (col) => !!(C[col] && C[col].src && C[col].src.kind === '계산'), put = (col, val) => { if (C[col] && !calc(col)) J.push({ c: C[col], col, val }); }, tx = (x) => String(x == null ? '' : x).trim(), dg = (x) => String(x == null ? '' : x).replace(/[^0-9]/g, '');
    if (tx(e.name) && tx(e.name) !== tx(O0.name)) put('이름', tx(e.name));
    if (dg(e.cap) !== dg(O0.cap)) put('정원', dg(e.cap) || null);
    if (dg(e.fee) !== dg(O0.fee)) put('수강료', dg(e.fee) || null);
    if (tx(e.sd) !== tx(O0.sd)) put('개강일', this.srvYmd(e.sd));   /* 개강일 · 종강일 = 서버 계산 칸(시간표 줄 적용 시작 · 끝에서 나옴, 판 67) — 계산 칸은 보내지 않음(put 이 거름). 원본 칸으로 오면 그대로 감 */
    if (tx(e.edd) !== tx(O0.edd)) put('종강일', this.srvYmd(e.edd));
    { const ga = (v) => this.clGradeA(v).join(','), GM = this._srvGrd || []; if (ga(e.grade) !== ga(O0.grade) && GM.length) { const ids = this.clGradeA(e.grade).map((n) => (GM.find((g) => g.name === n) || {}).id).filter(Boolean); put('학년ids', ids.length ? '{' + ids.join(',') + '}' : null); } }   /* 학년 = classes.grade_ids(학년 표 id 목록) — 값 꼴 = 서버 배열 글자 '{id,id}', 비우면 null */
    if (tx(e.subj) !== tx(O0.subj)) put('교습과목', tx(e.subj) || null);   /* 영역 · 과목 칸 = 서버 클래스목록 '교습과목'(classes.report_subject, 글자) — 화면이 읽는 칸과 같은 칸 */
    return J;
  }
  // 서버에 아직 안 보내는 칸을 고쳤으면 그 이름들(알림용)
  clSrvSkip(e, O0) { const ga = (v) => this.clGradeA(v).join(','), L = [['seaN', '시즌'], ['br', '관']].filter((p) => String(e[p[0]] || '') !== String(O0[p[0]] || '')).map((p) => p[1]).concat(ga(e.grade) !== ga(O0.grade) && !(this._srvGrd || []).length ? ['학년'] : []).concat([['sd', '개강일'], ['edd', '종강일']].filter((p) => String(e[p[0]] || '') !== String(O0[p[0]] || '') && O0.key).map((p) => p[1] + '(시간표에서 계산)')); return L; }   /* 인자 확인 필요(서버 문서 5-17 · 판 67): 학년 = classes.grade_ids(학년 표 id 목록 — 학년 줄 id를 받을 보기 · 목록 edit 꼴), 시즌 = 시간표 줄의 season_id(클래스 칸 아님), 관 = 클래스 관 바꾸는 길 없음(moveClass는 수강 반 이동) */
  clSrvCommit(o) {
    const e = this.state.ed; if (!e) return o.call(this);
    const k = e.key, LX = this.state.lx || {}, nw = (LX.add || []).find((a) => a && a.nid === k), isSrv = String(k).indexOf('srv:') === 0;
    if (!isSrv && !nw) return o.call(this);
    if (!this.edDirty() && !(nw && nw.tmp)) { this.setState({ ed: null }); return; }
    if (this._srvBusy) { this.notice('저장하는 중입니다 · 잠시만 기다려 주세요'); return; }
    const nm = String(e.name || '').trim(); if (!nm) { this.flash('이름을 적어 주세요'); return; }
    const O0 = JSON.parse(e.orig || '{}'), skip = this.clSrvSkip(e, O0), say = skip.length ? ' · ' + skip.join(' · ') + ' 칸은 아직 서버에 저장하지 않습니다' : '';
    if (isSrv) { const J = this.clSrvJobs((this._srvCC || {})[k], e, O0); this.setState({ ed: null });
      const F = this.clSrvFieldSteps(k.slice(4), e, O0, (this._srvBk || {})[k.slice(4)] || []);
      if (!J.length && !F.length) { this.notice(skip.length ? skip.join(' · ') + ' 칸은 아직 서버에 저장하지 않습니다' : '이 칸은 아직 서버에 저장하지 않습니다'); return; }
      this.srvEdits(J, nm + ' 정보를 저장했습니다' + say, F); return; }
    const br = this.srvBrs().find((x) => x.name === e.br) || this.srvBrDef(); if (!br) { this.notice('볼 수 있는 관이 없어 추가하지 못했습니다'); return; }
    this._srvBusy = 1; this.notice('저장하는 중…');
    this.clSrvCreate({ name: nm, brId: br.id }).then((r) => {
      if (!r.ok) { this._srvBusy = 0; this.notice('저장하지 못했습니다 · ' + this.srvSay(r.why)); return; }
      const id = ((r.made || []).find((m) => m.t === 'classes') || (r.made || [])[0] || {}).id, L2 = JSON.parse(JSON.stringify(this.state.lx || {}));
      L2.add = (L2.add || []).filter((a) => a.nid !== k); this.setState({ lx: L2, ed: null, clTmp: null, row: -1, none: true, aside: false });
      this.srvLoad().then(() => { this._srvBusy = 0; const x = (this.state.srvRows || []).find((q) => q.row === id), J = x ? this.clSrvJobs(x.cells, e, { name: nm }) .filter((j) => j.col !== '이름') : [], F = x ? this.clSrvFieldSteps(String(id), e, { tch: [], bk: [] }, []) : [];
        if (J.length || F.length) this.srvEdits(J, nm + ' 클래스를 만들었습니다' + say, F); else this.notice(nm + ' 클래스를 만들었습니다' + say); });
    });
  }
  // 종강하기: 서버 줄은 종강일 칸 edit(오늘). 시간표 줄 정리는 서버 판에서 아직 안 함
  clSrvEnd(o, r) {
    const k = this.rowKey(r), c = ((this._srvCC || {})[k] || {})['종강일']; if (String(k).indexOf('srv:') !== 0) return o.call(this, r);
    if (c && !(c.src && c.src.kind === '계산')) { this.srvEdits([{ c, col: '종강일', val: this.today() }], (r.name || '클래스') + '의 종강일을 오늘(' + this.today() + ')로 입력했습니다'); return; }
    /* 종강일 = 계산 칸(시간표 줄 적용 끝 중 가장 늦은 날): 이 클래스 시간표 줄을 오늘로 끝냄 — 아직 시작 전인 줄은 휴지통으로(적용 기간이 거꾸로면 서버 거절), 이미 끝난 줄은 그대로 */
    const T = this.today(), cid = k.slice(4);
    this.clSrvGet('시간표목록').then((rows) => { if (!rows) { this.notice('시간표를 서버에서 받지 못해 종강하지 못했습니다'); return; }
      const L = rows.filter((x) => String(((x.cells || {})['클래스id'] || {}).v) === cid), J = [], S = [];
      L.forEach((x) => { const C = x.cells || {}, fr = this.srvYmd(this.srvT(C['적용시작'])) || '', to = this.srvYmd(this.srvT(C['적용끝'])) || '';
        if (fr > T) S.push(() => this.srvCall({ op: 'trash', items: [{ t: 'timetables', id: x.row }] })); else if (!to || to > T) J.push({ c: C['적용끝'], col: '적용 끝', val: T }); });
      if (!J.length && !S.length) { this.notice(L.length ? '이미 끝난 클래스입니다' : '시간표 줄이 없어 종강일을 넣을 수 없습니다 · 종강일은 시간표 적용 끝에서 계산됩니다'); return; }
      this.srvEdits(J, (r.name || '클래스') + '의 시간표를 오늘(' + T + ')로 끝냈습니다 · 종강일은 시간표에서 계산됩니다', S); });
  }
  // ── 서버 쓰기: 담당 배정 · 반 교재(대표 261213 "다 추천대로", 서버 판 70). 읽기 = srvLoad 뒤에 직원목록 · 반교재목록(· 라이브러리목록)을 이 화면 안에 받아 둠(저장 칸 아님). 줄 id = 서버 줄 row ──
  clSrvGet(name) { return this.srvCall({ op: 'slice', name }).then((h) => (h && h.ok ? h.rows || [] : null), () => null); }
  clSrvLoadX() {
    return Promise.all([this.clSrvGet('직원목록'), this.clSrvGet('반교재목록'), this._srvLibTry ? null : this.clSrvGet('라이브러리목록'), this.clSrvGet('학년목록'), this.clSrvGet('수강목록'), this.clSrvGet('학생목록'), this.clSrvGet('시간표목록')]).then((A) => {
      const S = A[0], B = A[1], Lb = A[2]; this._srvLibTry = 1;
      if (A[3]) this._srvGrd = A[3].map((x) => { const C = x.cells || {}; return { id: String(x.row), name: this.srvT(C['이름']), ord: Number(this.srvT(C['순서'])) || 0, use: this.srvT(C['사용']) !== 'false' }; }).filter((g) => g.name).sort((a, b) => a.ord - b.ord);   /* 학년 표(id ↔ 이름) — 학년 칸 읽기 · 저장 */
      if (A[6]) { const D = '월화수목금토일', hm = (v) => String(v || '').slice(0, 5); this._srvTT = A[6].map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]), n = Number((C['요일'] || {}).v);   /* 시간표 줄(표 시간표 칸 · 보조창 시간표 탭) = 서버 시간표목록 — 클래스 열쇠 = 'srv:' + 클래스id, 요일 = 값 1~7 */
        return { k: 'srv:' + x.row, cls: 'srv:' + String((C['클래스id'] || {}).v || ''), season: T('시즌'), day: n >= 1 && n <= 7 ? D[n - 1] : '', s: hm(T('시작')), e: hm(T('끝')), room: T('강의실'), rid: '', tch: T('강사'), from: this.srvYmd(T('적용시작')) || '', to: this.srvYmd(T('적용끝')) || '' }; }); }
      if (A[5]) { const M = {}; A[5].forEach((x) => { const C = x.cells || {}; M[String(x.row)] = { name: this.srvT(C['이름']), school: this.srvT(C['학교선택']), grade: this.srvT(C['학년']) }; }); this._srvStuM = M; }
      /* 수강 줄(보조창 수강학생 탭 · 등록 수): 클래스 = 보기 수강목록 '클래스id' 열 · 수강 종료일 = '끝' 열(서버 판 123 — 비면 수강 중, 지금 다니는지는 enrOnNow 가 시작 · 끝으로 셈). 두 열이 없는 옛 서버면 '클래스' 칸의 출처 줄 id · 상태가 종료인 줄 빼기 */
      if (A[4]) this._srvEnr = A[4].map((x) => { const C = x.cells || {}, cs = C['클래스'] && C['클래스'].src, cid = C['클래스id'] && C['클래스id'].v != null ? String(C['클래스id'].v) : (cs && cs.id) || '', sid = C['학생id'] && C['학생id'].v != null ? String(C['학생id'].v) : ''; return { k0: 'srv:' + x.row, id: String(x.row), stu: this.srvT(C['학생']), sid, cls: cid ? 'srv:' + cid : '', s: this.srvYmd(this.srvT(C['시작'])) || '', e: C['끝'] ? this.srvYmd(this.srvT(C['끝'])) || '' : '', pz: [], st: this.srvT(C['상태']), hasE: !!C['끝'] }; }).filter((x) => x.cls && (x.hasE || this.clSrvEnrLive(x.st)));
      if (S) this._srvStf = S.map((x) => { const C = x.cells || {}; return { v: String(x.row), n: this.srvT(C['이름']), br: this.srvT(C['관']), t: this.srvT(C['이름']) + (this.srvT(C['관']) ? ' · ' + this.srvT(C['관']) : '') }; });   /* 직원 id = 직원목록 줄 row(서버 답) */
      if (B) { const M = {}; B.forEach((x) => { const C = x.cells || {}, cid = String(C['클래스id'] && C['클래스id'].v != null ? C['클래스id'].v : this.srvT(C['클래스id'])); (M[cid] = M[cid] || []).push({ id: String(x.row), n: this.srvT(C['라이브러리']), lib: String(C['라이브러리id'] && C['라이브러리id'].v != null ? C['라이브러리id'].v : this.srvT(C['라이브러리id'])), kind: this.srvT(C['종류']), ord: Number(this.srvT(C['순서'])) || 0, c: C['순서'], cell: this.srvT(C['칸id']) }); }); Object.keys(M).forEach((k) => M[k].sort((a, b) => a.ord - b.ord)); this._srvBk = M; }
      if (Lb) this._srvLib = Lb.map((x) => ({ v: String(x.row), t: this.srvT((x.cells || {})['이름']) })).filter((x) => x.t);   /* 서버 라이브러리 보기가 없으면 비어 있음 → 교재 더하기 단추가 꺼짐 */
      this.setState({ srvRows: (this.state.srvRows || []).slice() });
    }, () => null);
  }
  clSrvEnrLive(st) { const N = this.ENR(), v = (N.old && N.old[st]) || st; return v !== N.end; }   /* 서버 수강 상태 글(예정 · 수강 중 · 휴원 · 수강 종료)에서 끝난 수강만 뺌 */
  clSrvId(r) { const k = String(this.rowKey(r)); return k.indexOf('srv:') === 0 ? k.slice(4) : ''; }
  clSrvTchL(r) { const C = (this._srvCC || {})[this.rowKey(r)] || {}, c = C['담당id'], S = this._srvStf || [], ids = this.srvArr(c);   /* 담당id = 서버 배열 글자('{}' = 없음) */
    return ids.filter(Boolean).map((i) => ({ v: i, t: (S.find((s) => s.v === i) || {}).t || ('직원 ' + i) })); }
  clSrvBooks(r) { return (this._srvBk || {})[this.clSrvId(r)] || []; }
  // 담당 · 교재는 정보 칸(편집 창)에서 고른다 — 저장 때 바뀐 것만 서버로(담당 assign · unassign, 반 교재 create · trash). 칸 값 = 담당 직원목록 줄 row · 라이브러리 줄 row 배열
  clSrvTchIds(r) { return this.clSrvTchL(r).map((x) => x.v); }
  clSrvBkIds(r) { return this.clSrvBooks(r).map((b) => b.lib); }
  clSrvIdsOf(v) { return (Array.isArray(v) ? v : String(v == null ? '' : v).split(/\s*,\s*/)).map((x) => String(x).trim()).filter(Boolean); }
  // 바뀐 담당 · 교재 → 서버 일(차례로). cid = 클래스 줄 row, e = 고친 값, O0 = 처음 값, bks = 이 반의 지금 반 교재(줄 row · 라이브러리 row · 순서)
  clSrvFieldSteps(cid, e, O0, bks) {
    const S = [], df = (a, b) => a.filter((x) => b.indexOf(x) < 0), T0 = this.clSrvIdsOf(O0.tch), T1 = this.clSrvIdsOf(e.tch), B0 = this.clSrvIdsOf(O0.bk), B1 = this.clSrvIdsOf(e.bk);
    df(T1, T0).forEach((s) => S.push(() => this.clSrvAssign(cid, s, '강사')));   /* 역할은 강사(조교 배정은 인자 확인 필요 — 직원목록에서 직책을 받을 칸) */
    df(T0, T1).forEach((s) => S.push(() => this.clSrvUnassign(cid, s)));
    let ord = (bks || []).reduce((m, b) => Math.max(m, b.ord || 0), 0);
    df(B1, B0).forEach((l) => { ord += 1; const o = ord; S.push(() => this.clSrvBookAdd(cid, l, o)); });
    df(B0, B1).forEach((l) => { const b = (bks || []).find((x) => x.lib === l); if (b) S.push(() => this.clSrvBookTrash(b.id)); });
    return S;
  }
  plPerm() { return undefined; }
  static { this.srvWrap({ clData0() { return this.clDataSrv(); }, clEnr() { return this._srvEnr || []; }, ttL() { return (this._srvTT || []).map((x) => Object.assign({}, x)); }, clGradeL(o) { const G = (this._srvGrd || []).filter((g) => g.use).map((g) => g.name); return G.length ? G : o.call(this); },
    clStuEm(o, r) { const E = o.call(this, r), pk = this.rowKey(r), M = this._srvStuM || {}, sh = (t) => String(t || '').replace(/초등학교$/, '초').replace(/중학교$/, '중').replace(/고등학교$/, '고').replace(/학교$/, '');   /* 수강학생 탭 줄 = 서버 수강 줄의 학생(브라우저 학생 저장이 아니라) */
      return Object.assign(E, { rows: () => (this._srvEnr || []).filter((e) => e.cls === pk && this.enrOnNow(e.s, e.e, e.pz)).map((e) => { const u = M[e.sid] || {}; return { k: 'srv:' + e.sid, name: e.stu, v: e.stu, school: u.school || '', grade: u.grade || '', meta: [sh(u.school), u.grade].filter(Boolean).join(' ') }; }) }); }, clCellN(o, r) { return this.clSrvId(r) ? this.clSrvBooks(r).filter((b) => b.cell).length : 0; }, plPerm() { return this.clSrvPerm(); }, libAct(o, act, names) { return this.constructor.srvCommon().libAct.call(this, o, act, names); }, clEdCommit(o) { return this.clSrvCommit(o); }, clEnd(o, r) { return this.clSrvEnd(o, r); }, srvLoad(o) { return o.call(this).then((r) => (r && r.ok ? this.clSrvLoadX().then(() => r) : r)); }, clData(o) { const R = o.call(this), M = this._srvCS || {}; return R.map((r) => (M[r.k0] ? Object.assign({}, r, { status: M[r.k0].st, n: M[r.k0].n === '' ? r.n : M[r.k0].n }) : r)); }, renderVals(o) { return this.srvEmpty(o.call(this)); } }); }
  // ●클래스
