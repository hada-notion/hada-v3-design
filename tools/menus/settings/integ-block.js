  // ○연동 — 표준 표 페이지(261209 공통틀표, 대표 "설정 › 연동부터" · 서버 세션 부탁 — 대표 261209 "키를 내가 넣는게 아니라 넣는 장치를 만드는게 중요해")
  //   학원이 바깥 서비스 키(학사일정 나이스 · 도서 검색 국립중앙도서관)를 앱에서 직접 넣고 · 시험하고 · 지움. 줄 = 연동 종류(정해져 있음 — 추가 · 삭제 없음)
  //   서버(gen 43 만드는 중): 보기 = 종류별 줄(이름 · 넣었나 · 끝 몇 자리 · 마지막 시험 때 · 결과 · 오류 문구 · 넣은 사람 · 때), op setIntegrationKey · clearIntegrationKey · testIntegrationKey, 관리자 · 원장만
  //   키 값은 서버가 절대 돌려주지 않음 → 화면도 저장하지 않고 끝 4자리만(localStorage 'hada-v3-integ')
  SPEC() { return this._spec || (this._spec = {
    noun: '연동', unit: '개', tn: '연동', noBulk: true, noMenu: true,   // ⋯ 없음 — 키 칸 두 번 누름 → 키 입력 창(다시 시험 · 키 삭제도 그 창에, 대표 261210)
    icon: { '성격': '고정', '모양': 'link' },   // 줄 아이콘 = 메뉴 연동과 같은 링크(대표 261210)
    aside: { label: '연동 상세 서랍', tabs: ['정보', '키 받는 곳'], em: (r, c, tab) => (tab === '키 받는 곳' ? this.igEm(r) : null), head: (r) => ({ info: [r.stT, r.tailT, r.svc] }), blocks: (r, c) => this.igBlocks(r, c) },
    view: 0,
    tabs: [
      { label: '미입력', status: '미입력', color: '#6B6962', empty: { how: '모든 연동에 키를 입력했습니다', go: [] } },
      { label: '시험 실패', status: '시험 실패', color: '#B4231F', empty: { how: '시험에 실패한 키가 여기로 옵니다 — 줄 메뉴에서 다시 입력합니다', go: [] } },
      { label: '입력됨', status: '입력됨', color: '#1E6B3A', empty: { how: '키를 입력에 통과한 연동이 여기로 옵니다', go: [{ tab: '미입력', label: '키 입력할 연동 보기' }] } }],
    perm: {
      make: { v: '불가', why: '연동 종류는 정해져 있습니다 — 줄 메뉴에서 키를 입력합니다' },
      edit: { v: '불가', why: '키는 줄 메뉴 [키 입력]로만 입력합니다(관리자 · 원장)' },
      trash: { v: '불가', why: '연동 줄은 삭제하지 않습니다 — 키만 [삭제]' }, trashKind: 'none' },
    manual: { label: '연동 매뉴얼', at: [8, 3] },
    addTip: '연동 종류는 정해져 있습니다', mvText: '줄 메뉴에서 키를 입력합니다', cardNote: '상태 색 표지',
    rows: () => this.igRows(),
    cover: (r) => this.igC()[r.stT],
    hooks: {
      addRow: () => this.notice('연동 종류는 정해져 있습니다 — 줄 메뉴에서 키를 입력합니다'), newRow: () => ({}),
      endNew: (st) => { if (st) this.setState(st); }, edBuild: () => null, edCommit: () => this.setState({ ed: null }),
      GK: () => [], relList: () => [], srcList: () => [], nwSchool: () => {}, sibL2: () => [], sibPick: () => {},
      amBkKd: () => false, bkOpen: () => this.notice('연동 종류는 정해져 있습니다'), nwVals: () => ({})
    },
    print: { sens: /$^/, warn: '', sub: (d) => [d.status, d.tailT], boxes: [['info', '기본 정보']],
      detail: (d, on) => [].concat(on.info ? [{ title: '기본 정보', rows: this.igInfo(d).map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : []) },
    rowMenu: (r) => [{ label: r.set ? '키 다시 입력' : '키 입력', sub: '붙여넣기', d: 'M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4', pick: () => this.igKey(r) }]
      .concat(r.set ? [{ label: '시험', sub: '지금 한 번', d: 'M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4L12 14l-3-3', pick: () => this.igTest(r) },
        { label: '삭제', sub: '키만 삭제', d: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6', pick: () => this.igClear(r) }] : []),
    rowAct: () => {},
    cols: [
      { name: '상태', type: 'sel', badge: true, get: (r) => r.stT, chip: (r) => this.igC()[r.stT] },
      { name: '키', type: 'text', key: 'key', get: (r) => r.keyT, act: (r) => this.igKey(r) },   // 누르면 키 입력 창(대표 261210 "그냥 키를 클릭하면 넣도록")
      { name: '마지막 시험', type: 'text', get: (r) => r.testT, kind: 'datetime', pair: 'single', src: 'fixed', note: '서버 integrations.tested_at — 시험을 돌린 시각(읽기)' },
      { name: '오류', type: 'text', get: (r) => r.err },
      { name: '등록일시', type: 'text', get: (r) => r.atT, kind: 'datetime', pair: 'single', src: 'fixed', note: '서버 integrations.set_at — 키를 등록한 시각(읽기)' },   // 등록자은 표에서 뺌 — 보조창 정보에만(대표 261210)
      { name: '쓰는 곳', type: 'text', get: (r) => r.use }],
    xcols: [],
    list: { pre: '', badge: (r) => (r.status === '시험 실패' ? ['시험 실패', (this.optClr('빨강') || ['#FBE3E1'])[0]] : null) }
  }); }
  igC() { return { '입력됨': (this.optClr('초록') || ['#DDF1E3', '#1E6B3A']), '서버 키 사용 중': (this.optClr('파랑') || ['⟦값:옵션-파랑-바탕⟧', '⟦값:옵션-파랑-글자⟧']), '미입력': (this.optClr('기본') || ['#EFEEEB', '#6B6962']), '시험 실패': (this.optClr('빨강') || ['#FBE3E1', '#B4231F']) }; }
  igMe() { return '강하다'; }
  // 연동 종류(정해져 있음) — 키 받는 곳 안내 자리
  igKinds() { return [
    { id: 'neis', name: 'NEIS 키', svc: '나이스 교육정보 개방 포털', use: '학사일정 · 학교 찾기', min: 20,
      how: [
        ['회원가입', '나이스 교육정보 개방 포털에 가입', [{ t: 'p', h: '<a href="https://open.neis.go.kr">open.neis.go.kr</a>(나이스 교육정보 개방 포털)에 들어가 오른쪽 위 <b>회원가입</b>을 누릅니다.' }, { t: 'ul', h: '학원에서 함께 쓰는 이메일로 가입하면 담당자가 바뀌어도 이어서 관리하기 쉽습니다.' }, { t: 'ul', h: '가입은 무료입니다.' }]],
        ['인증키 신청', '마이페이지 › 인증키 발급 신청', [{ t: 'p', h: '로그인한 뒤 <b>마이페이지 › 인증키 발급 신청</b>으로 갑니다.' }, { t: 'ol', h: '활용 용도: <b>학원 학사일정 조회</b>처럼 짧게 적습니다.' }, { t: 'ol', h: '약관에 동의하고 신청하면 보통 바로 발급됩니다.' }, { t: 'call', h: '메뉴 이름은 사이트 개편에 따라 조금 다를 수 있습니다 — "인증키"가 들어간 메뉴를 찾습니다.' }]],
        ['키 복사', '발급 내역에서 키 복사', [{ t: 'p', h: '<b>마이페이지 › 인증키 발급 내역</b>에서 발급된 키(영문 · 숫자 32자 안팎)를 복사합니다.' }, { t: 'call', h: '인증키는 비밀번호처럼 다룹니다 — 메신저 · 단체방에 올리지 않습니다.' }]],
        ['하다에 입력', '키 칸 두 번 누름 → 붙여넣기 → 입력', [{ t: 'p', h: '설정 › 연동에서 <b>NEIS 키</b> 줄의 키 칸을 두 번 누릅니다.' }, { t: 'ol', h: '<b>붙여넣기</b>를 누르거나 Ctrl+V로 붙여넣습니다.' }, { t: 'ol', h: '<b>입력</b>을 누르면 저장과 동시에 시험합니다 — 상태가 <b>입력됨</b>이면 끝.' }, { t: 'p', h: '시험 실패면 키를 다시 복사해 같은 칸에 다시 입력합니다.' }]]] },
    { id: 'nl_cert', name: '국립중앙도서관 키', svc: '국립중앙도서관 서지정보', use: '교재 찾기 · 등록', min: 20,
      how: [
        ['회원가입', '서지정보유통지원시스템에 가입', [{ t: 'p', h: '<a href="https://www.nl.go.kr/seoji">nl.go.kr/seoji</a>(국립중앙도서관 서지정보유통지원시스템)에 들어가 <b>회원가입</b>을 합니다.' }, { t: 'ul', h: '국립중앙도서관 통합 회원이면 그 계정으로 로그인합니다.' }]],
        ['인증키 신청', 'Open API › 인증키 신청', [{ t: 'p', h: '<b>Open API › 인증키 신청</b>에서 <b>ISBN 서지정보</b>를 고릅니다.' }, { t: 'ol', h: '활용 목적: <b>학원 교재 정보 조회</b>처럼 짧게 적습니다.' }, { t: 'ol', h: '승인까지 시간이 걸릴 수 있습니다 — 승인되면 메일이나 마이페이지에서 알 수 있습니다.' }]],
        ['키 복사', '마이페이지에서 키 복사', [{ t: 'p', h: '승인된 인증키를 마이페이지에서 복사합니다.' }, { t: 'call', h: '인증키는 비밀번호처럼 다룹니다 — 메신저 · 단체방에 올리지 않습니다.' }]],
        ['하다에 입력', '키 칸 두 번 누름 → 붙여넣기 → 입력', [{ t: 'p', h: '설정 › 연동에서 <b>국립중앙도서관 키</b> 줄의 키 칸을 두 번 누릅니다.' }, { t: 'ol', h: '붙여넣고 <b>입력</b>을 누르면 저장과 동시에 시험합니다.' }, { t: 'p', h: '이 키가 없으면 교재 찾기는 하다 서버 키로 동작할 수 있고, 둘 다 없으면 멈춥니다.' }]]] },
    /* 알림톡 발송 키(261213 매뉴얼 alimtalk 1단계 · 대표 261209 '바깥 서비스 키는 설정 화면 + 서버 장치'): 솔라피 API 키 · API 시크릿 두 값 — 서버 연동 종류(integrations.kinds)에 'solapi'가 들어오는 판까지는 화면 시안(서버는 지금 비밀값 SOLAPI_API_KEY · SECRET) */
    { id: 'solapi', name: '알림톡 키', svc: '솔라피', use: '알림톡 발송', min: 16, he: '솔라피가', keys: [['key', 'API 키'], ['secret', 'API 시크릿']],
      how: [
        ['회원가입', '솔라피에 가입', [{ t: 'p', h: '<a href="https://solapi.com">solapi.com</a>(솔라피)에 가입하고 카카오 채널을 연결합니다.' }, { t: 'ul', h: '학원에서 함께 쓰는 이메일로 가입하면 담당자가 바뀌어도 이어서 관리하기 쉽습니다.' }]],
        ['키 만들기', '개발 › API Key 관리', [{ t: 'p', h: '로그인한 뒤 <b>API Key 관리</b>에서 새 키를 만듭니다.' }, { t: 'ol', h: '<b>API Key</b>와 <b>API Secret</b> 두 값이 나옵니다. 시크릿은 만들 때 한 번만 보이니 바로 복사합니다.' }, { t: 'call', h: '메뉴 이름은 사이트 개편에 따라 조금 다를 수 있습니다 — "API Key"가 들어간 메뉴를 찾습니다.' }]],
        ['키 복사', '두 값을 복사', [{ t: 'p', h: 'API Key와 API Secret을 각각 복사합니다.' }, { t: 'call', h: '키는 비밀번호처럼 다룹니다 — 메신저 · 단체방에 올리지 않습니다.' }]],
        ['하다에 입력', '키 칸 두 번 누름 → 두 칸 붙여넣기 → 입력', [{ t: 'p', h: '설정 › 연동에서 <b>알림톡 키</b> 줄의 키 칸을 두 번 누릅니다.' }, { t: 'ol', h: '<b>API 키</b>와 <b>API 시크릿</b> 칸에 각각 붙여넣고 <b>입력</b>을 누르면 저장과 동시에 시험합니다.' }, { t: 'call', h: '입력한 키는 다시 볼 수 없고 끝 4자리만 보입니다.' }]]] }]; }
  // 저장 = { [id]: { tail, by, at, testAt, ok:true|false|null, err } } — 키 값은 남기지 않음(서버도 돌려주지 않음)
  igL() { try { const v = JSON.parse(localStorage.getItem('hada-v3-integ') || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  igSave(M) { try { localStorage.setItem('hada-v3-integ', JSON.stringify(M)); } catch (e) {} }
  igWhen(at) { const s = String(at || ''); return s.length >= 16 ? s.slice(0, 10).replace(/-/g, '.') + ' ' + s.slice(11, 16) : s.slice(0, 10).replace(/-/g, '.'); }
  igRows() { this.igUndoIn(); const M = this.igL();
    return this.igKinds().map((k) => { const x = M[k.id] || null, set = !!(x && x.tail), fb = !set && !!(M.__fb || {})[k.id], status = set ? (x.ok === false ? '시험 실패' : '입력됨') : fb ? '입력됨' : '미입력', stT = !set && fb ? '서버 키 사용 중' : status;   /* 서버 integrations: 넣음 = set · 시험 실패 = set && test_ok === false · 서버 키 사용 중 = !set && fallback(넣음 탭) */
      return { k0: k.id, id: k.id, name: k.name, svc: k.svc, use: k.use, how: k.how, set, fb, status, stT, tail: set ? x.tail : '', tailT: set ? '••••' + x.tail : fb ? '서버 키' : '없음', keyT: set ? '••••' + x.tail : fb ? '서버 키 · ＋ 키 입력' : '＋ 키 입력', atT: set ? this.igWhen(x.at) : '',
        by: set ? x.by || '' : '', at: set ? x.at || '' : '', day: set ? String(x.at || '').slice(0, 10).replace(/-/g, '.') : '',
        testT: set && x.testAt ? this.igWhen(x.testAt) + ' · ' + (x.ok === false ? '실패' : x.ok ? '성공' : '-') : set ? '아직 안 함' : '', err: set && x.ok === false ? x.err || '' : '', note: set && x.note ? x.note : '' }; }); }
  igUndoIn() { const M = this.undoTake('__ig'); if (M) this.igSave(M); }   /* 되돌리기 꾸러미 = 공용 undoPut · undoTake(코어 06-js, 열쇠 __ig) */
  igPut(M, t, undo) { const M0 = this.igL(), U = undo ? this.undoPut(JSON.parse(JSON.stringify(this.state.lx || {})), '__ig', M0) : null; this.igSave(M); this.setState({ igRev: (this.state.igRev || 0) + 1, pop: null, mm: null }); this.notice(t, U && U.undo); }
  // 키 입력 = setIntegrationKey(키는 저장하지 않고 끝 4자리만) → 넣자마자 시험(testIntegrationKey) — 공용 확인 창(openConfirm): 칸 종류 secret(가림 · 보이기 · 붙여넣기) · 보조 단추(extra) · 확인 막기(okOff)
  igKey(r) { this.setState({ pop: null, mm: null }); const k = this.igKinds().find((x) => x.id === r.id);
    const KS = k.keys || [['key', '인증키']];   /* 값 칸 = 종류마다(솔라피는 API 키 · 시크릿 두 칸) — 칸마다 가림(secret) · 저장하면 비움 */
    this.openConfirm((v) => { const vs = KS.map(([id]) => String(v[id] || '').trim()), bad = vs.some((x) => !x) ? (KS.length > 1 ? '두 칸을 모두 붙여넣습니다' : '키를 붙여넣습니다') : vs.every((x) => /^[A-Za-z0-9_-]{16,128}$/.test(x)) ? '' : '키 꼴이 아님 — 영문 · 숫자 16~128자(띄어쓰기 없이)';   /* 서버 setIntegrationKey 꼴 검사 · 거절 문구 그대로 */
      return { title: r.name + (r.set ? ' 다시 ' : ' ') + '입력', bodyT: '안내', body: k.svc + '에서 받은 ' + (KS.length > 1 ? KS.map((x) => x[1]).join(' · ') + '를' : '인증키를') + ' 붙여넣습니다. 입력한 키는 다시 볼 수 없고 끝 4자리만 보입니다.' + (r.set ? ' 지금 키(••••' + r.tail + ')는 바뀝니다.' : ''),
        fields: KS.map(([id, lb]) => ({ id, label: lb, kind: 'secret', ph: lb + '를 붙여넣습니다', v: '' })), okT: '입력', okOff: bad, okClose: true, extra: r.set ? [{ t: '다시 시험', go: () => this.igTest(r) }, { t: '키 삭제', go: () => this.igClear(r) }] : [],
        ok: (vals) => { const vs2 = KS.map(([id]) => String(vals[id] || '').trim()), vv = vs2[0], M = this.igL(), now = this.recNow(); M[r.id] = { tail: vv.slice(-4), by: this.igMe(), at: now, testAt: null, ok: null, err: '' }; this.igSave(M); this.igTest(Object.assign({}, r, { set: true }), vs2.reduce((a, b) => (b.length < a.length ? b : a)), true); return { ok: 1, fail: [] }; } }; }, r.name + ' 키 입력'); }
  igWho(r) { const k = this.igKinds().find((y) => y.id === r.id) || {}; return k.he || (r.id === 'neis' ? 'NEIS가' : '국립중앙도서관이'); }
  // 시험 = 서버가 그 서비스에 한 번 물어봄(시안: 키 길이로 통과 · 실패를 흉내) — 실패면 오류 문구를 그대로
  igTest(r, v, fresh) { this.setState({ pop: null, mm: null }); const M = this.igL(), x = M[r.id]; if (!x) return; const k = this.igKinds().find((y) => y.id === r.id);
    const ok = v != null ? v.length >= k.min : x.ok !== false; x.testAt = this.recNow(); x.ok = ok; x.note = ok ? '성공' : ''; x.err = ok ? '' : this.igWho(r) + ' 키를 받지 않음';   /* 서버 test_note 문구(— 키를 확인해 주세요는 알림에) */
    this.igPut(M, (fresh ? r.name + '를 입력했습니다 · ' : r.name + ' ') + (ok ? '시험 성공' : '시험 실패 — ' + this.igWho(r) + ' 키를 받지 않음 — 키를 확인해 주세요')); }
  // 삭제 = clearIntegrationKey — 키는 되살릴 수 없음(서버도 지운 키를 모름) → 확인 창
  igClear(r) { this.setState({ pop: null, mm: null });
    this.openConfirm({ title: r.name + ' 삭제', bodyT: '안내', body: '키(••••' + r.tail + ')를 삭제하면 서버 키가 없을 때 ' + r.use + '이(가) 멈춰요. 삭제한 키는 복원할 수 없어 다시 입력해야 합니다.', okT: '삭제', okTone: 'danger', okClose: true,
      ok: () => { const M = this.igL(); delete M[r.id]; this.igPut(M, r.name + '를 삭제했습니다 · 다시 쓰려면 [키 입력]'); return { ok: 1, fail: [] }; } }, r.name + ' 삭제'); }
  igInfo(d) { return [['서비스', d.svc], ['상태', d.status], ['키', d.tailT], ['마지막 시험', d.testT || '-'], ['오류', d.err || '-'], ['등록한 사람', d.by || '-'], ['등록일시', this.igWhen(d.at) || '-'], ['쓰는 곳', d.use]]; }
  // 보조창 = 기본 정보(키 받는 곳은 탭)
  igBlocks(r, c) { return { secs: this.asSecs([{ title: '기본 정보', rows: this.igInfo(r).map(([k, v]) => (k === '키' ? { id: 'key', k, v: r.keyT, go: () => this.igKey(r) } : { id: '', k, v: v || '-' }))   /* 키 줄 = 표 키 칸과 같은 글 · 눌러서 입력 */ }], c, 0) }; }
  // 보조창 '키 받는 곳' = 순서 안내(줄마다 단계 · 할 일)
  igEm(r) { const pk = this.rowKey(r), L = r.how.map(([t, s, doc], i) => ({ id: 'h' + i, n: i + 1, t, s, doc: doc || [] }));   /* 안내 = 고정 문서(수정 불가) — 줄을 누르면 그 단계 상세(공용 편집기 꼴, 대표 261210 "편집기 결과물 · 클릭하면 상세 · 나중에 매뉴얼로") */
    return { id: 'ighow', pk, t: r.svc + ' 키 발급', unit: '단계', kinds: ['list'], rows: () => L, key: (x) => x.id, none: '안내가 없습니다',
      line: (x) => ({ t: x.n + '. ' + x.t, s: x.s, b: '', bBg: (this.optClr('기본') || ['#EFEEEB', '#4A4842'])[0], bInk: (this.optClr('기본') || ['#EFEEEB', '#4A4842'])[1], dot: '⟦값:강조|글자⟧' }),
      detail: () => [], doc: (x) => x.doc, perm: { add: false, edit: false } }; }
  // ●연동
