// 설정 › 연동 덧붙임(대표 261213 손글 블록 integ-block.js를 명세로 옮김 — 표 = 일반 표 명세 integ(tools/menus/settings/index.cjs), 여기는 명세로 안 되는 줄만).
//   줄 = 연동 종류(정해져 있음, 추가 · 삭제 없음). 키 값은 저장하지 않고 끝 4자리만(localStorage 'hada-v3-integ') — 비밀값을 다루지 않음. 키 입력 = 공용 확인 창(openConfirm) secret 칸.
//   보조창 '키 받는 곳' 안내 문서 = integ-how.json(값).
const HOW = JSON.stringify(require('./integ-how.json'));
module.exports = () => {
  return `  // ── 설정 › 연동 덧붙임(tools/menus/settings/integ-extra.cjs) ──
  igC() { return { '입력됨': this.optClr('초록'), '서버 키 사용 중': this.optClr('파랑'), '미입력': this.optClr('기본'), '시험 실패': this.optClr('빨강') }; }
  igMe() { return '강하다'; }
  // 연동 종류(정해져 있음) — 키 받는 곳 안내 자리: 문서 값 = integ-how.json(안내 글 · 알림톡 키 = 솔라피 API 키 · 시크릿 두 값, 서버 연동 종류에 'solapi'가 들어오는 판까지는 화면 시안)
  igKinds() { return ${HOW}; }
  // 저장 = { [id]: { tail, by, at, testAt, ok:true|false|null, err } } — 키 값은 남기지 않음(서버도 돌려주지 않음)
  igL() { try { const v = JSON.parse(localStorage.getItem('hada-v3-integ') || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  igSave(M) { try { localStorage.setItem('hada-v3-integ', JSON.stringify(M)); } catch (e) {} }
  igWhen(at) { const s = String(at || ''); return s.length >= 16 ? s.slice(0, 10).replace(/-/g, '.') + ' ' + s.slice(11, 16) : s.slice(0, 10).replace(/-/g, '.'); }
  srcData0() { this.igUndoIn(); const M = this.igL();
    return this.igKinds().map((k) => { const x = M[k.id] || null, set = !!(x && x.tail), fb = !set && !!(M.__fb || {})[k.id], status = set ? (x.ok === false ? '시험 실패' : '입력됨') : fb ? '입력됨' : '미입력', stT = !set && fb ? '서버 키 사용 중' : status;   /* 서버 integrations: 넣음 = set · 시험 실패 = set && test_ok === false · 서버 키 사용 중 = !set && fallback(넣음 탭) */
      const tailT = set ? '••••' + x.tail : fb ? '서버 키' : '없음', keyT = set ? '••••' + x.tail : fb ? '서버 키 · ＋ 키 입력' : '＋ 키 입력', atT = set ? this.igWhen(x.at) : '', testT = set && x.testAt ? this.igWhen(x.testAt) + ' · ' + (x.ok === false ? '실패' : x.ok ? '성공' : '-') : set ? '아직 안 함' : '', err = set && x.ok === false ? x.err || '' : '';
      return { k0: k.id, name: k.name, status, f: { '상태': stT, '키': keyT, '마지막 시험': testT, '오류': err, '등록일시': atT, '쓰는 곳': k.use },
        x: { id: k.id, svc: k.svc, use: k.use, how: k.how, set, fb, stT, tail: set ? x.tail : '', tailT, keyT, atT, by: set ? x.by || '' : '', at: set ? x.at || '' : '', day: set ? String(x.at || '').slice(0, 10).replace(/-/g, '.') : '', testT, err, note: set && x.note ? x.note : '' } }; }); }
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
      line: (x) => ({ t: x.n + '. ' + x.t, s: x.s, b: '', bBg: this.optClr('기본')[0], bInk: this.optClr('기본')[1], dot: '⟦값:파랑-7⟧' }),
      detail: () => [], doc: (x) => x.doc, perm: { add: false, edit: false } }; }
  plZT() { return [{ tab: '키 받는 곳', em: (r) => this.igEm(r) }]; }
  plAddOff() { return '연동 종류는 정해져 있습니다 — 줄 메뉴에서 키를 입력합니다'; }
  plPerm() { return { make: { v: '불가', why: '연동 종류는 정해져 있습니다 — 줄 메뉴에서 키를 입력합니다' }, edit: { v: '불가', why: '키는 줄 메뉴 [키 입력]로만 입력합니다(관리자 · 원장)' }, trash: { v: '불가', why: '연동 줄은 삭제하지 않습니다 — 키만 [삭제]' }, trashKind: 'none' }; }
  plColX(name) {
    if (name === '상태') return { badge: true, chip: (r) => this.igC()[r.stT] };
    if (name === '키') return { key: 'key', act: (r) => this.igKey(r) };   /* 누르면 키 입력 창(대표 261210 "그냥 키를 클릭하면 넣도록") */
    return null; }
  plRowMenu(r) { return [{ label: r.set ? '키 다시 입력' : '키 입력', sub: '붙여넣기', d: 'M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4', pick: () => this.igKey(r) }]
      .concat(r.set ? [{ label: '시험', sub: '지금 한 번', d: 'M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4L12 14l-3-3', pick: () => this.igTest(r) },
        { label: '삭제', sub: '키만 삭제', d: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6', pick: () => this.igClear(r) }] : []); }
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0();
    s.add = Object.assign({}, s.add, { ways: '한 개' }); s.noMenu = true; s.addTip = '연동 종류는 정해져 있습니다'; s.mvText = '줄 메뉴에서 키를 입력합니다';   /* ⋯ 없음 — 키 칸 누름 → 키 입력 창(다시 시험 · 키 삭제도 그 창에, 대표 261210) */
    s.manual = { label: '연동 매뉴얼', at: [8, 3] };
    s.tabs = s.tabs.map((t) => Object.assign({}, t, ({ '미입력': { color: '⟦값:회색-6⟧', empty: { how: '모든 연동에 키를 입력했습니다', go: [] } }, '시험 실패': { color: '⟦값:빨강-6⟧', empty: { how: '시험에 실패한 키가 여기로 옵니다 — 줄 메뉴에서 다시 입력합니다', go: [] } }, '입력됨': { color: '⟦값:초록-6⟧', empty: { how: '키를 입력에 통과한 연동이 여기로 옵니다', go: [{ tab: '미입력', label: '키 입력할 연동 보기' }] } } })[t.label]));
    s.aside = Object.assign({}, s.aside, { head: (r) => ({ info: [r.stT, r.tailT, r.svc] }), blocks: (r, c) => this.igBlocks(r, c) });
    s.cover = (r) => this.igC()[r.stT];
    s.hooks = Object.assign({}, s.hooks, { bkOpen: () => this.notice('연동 종류는 정해져 있습니다'), edBuild: () => null, edCommit: () => this.setState({ ed: null }) });
    s.print = { sens: /$^/, warn: '', sub: (d) => [d.status, d.tailT], boxes: [['info', '기본 정보']],
      detail: (d, on) => [].concat(on.info ? [{ title: '기본 정보', rows: this.igInfo(d).map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : []) };
    s.list = Object.assign({}, s.list, { badge: (r) => (r.status === '시험 실패' ? ['시험 실패', this.optClr('빨강')[0]] : null) });
    return (this._spX = s); }`;
};
