  // ── 발송기록(snstd) 덧붙임 — 일반 표 위에 얹는 것만(옛 손글 블록 sends-block.js를 명세 snrec로 옮김, 261213). 탭 · 칸 · 상태 칩 · 현황 탭 · 메뉴 링크는 명세 값 ──
  //   고정 기록(서버 sent_messages) — 추가 · 수정 · 삭제 없음. 줄은 보내기(수강료 안내 · 보고서 · 가정통신문)가 남기고, 재발송은 새 줄을 덧쌓음. 데이터 = 발송기록 저장(localStorage 'hada-v3-sent')
  //   메뉴 배지 = 오늘 · 어제 보낸 줄 중 실패(SB 4-2.4) → snNav(명세 sends nav)
  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(), P = this.PS();
    s.period = { col: '발송일시', unit: 'month', label: '발송 달' };   /* 보고안내 하위 = 탭 없이 날짜 전환(대표 261218) */
    s.add = Object.assign({}, s.add, { ways: '한 개' }); s.manual = { label: '발송 매뉴얼', at: [8, 1] }; s.addTip = '발송에서 남깁니다'; s.mvText = '발송에서 남깁니다'; s.cardNote = '접수 색 표지';
    s.cols = s.cols.map((c) => Object.assign({}, c, c.name === '접수' ? { badge: true } : {}));
    s.tabs = s.tabs.map((t, i) => Object.assign({}, t, { empty: i ? { how: '접수되지 않은 발송이 여기로 옵니다 — 줄 메뉴에서 다시 보냅니다', go: [{ tab: '발송 완료', label: '발송기록 보기' }] } : { how: '수강료 안내 · 보고서 · 가정통신문을 발송하면 여기에 남습니다', go: [] } }));
    s.perm = { make: { v: '불가', why: '발송기록은 발송이 남깁니다 — 여기서 생성하지 않습니다', go: { label: '청구에서 안내 발송 →', menu: ['재무', '청구'] } }, edit: { v: '불가', why: '고정 기록 — 수정하지 않습니다(다시 발송하면 새 줄이 쌓입니다)' }, trash: { v: '불가', why: '고정 기록 — 삭제하지 않습니다' }, trashKind: 'none' };
    s.aside = { label: '발송 상세 서랍', tabs: ['정보', '같은 학생'], em: (r, c, tab) => (tab === '같은 학생' ? this.snEm(r) : null), infoAside: true, head: (r) => ({ info: [r.kind, r.when, r.ok] }), blocks: (r, c) => this.snBlocks(r, c) };
    s.cover = (r) => this.stChip('발송 접수', r.ok);
    s.hooks = Object.assign({}, s.hooks, { addRow: () => this.flash('발송기록은 발송이 남깁니다'), edBuild: () => null, edCommit: () => this.setState({ ed: null }) });
    s.print = { sens: /$^/, warn: '', sub: (d) => [d.kind, d.when, d.ok], boxes: [['info', '기본 정보'], ['md', '본문']],
      detail: (d, on) => [].concat(on.info ? [{ title: '기본 정보', rows: this.snInfo(d).map(([k, x]) => ({ k, v: x === '' || x == null ? '-' : String(x) })) }] : [])
        .concat(on.md ? [{ title: '본문', rows: [{ k: '본문', v: d.body || '-' }] }] : []) };
    s.rowMenu = (r) => (r.status === '실패' ? [{ label: '재발송', sub: '새 줄로 남음', d: 'M1 4v6h6M3.5 15a9 9 0 1 0 2.1-9.4L1 10', pick: () => this.snAgain(r) }] : []);
    s.rowAct = () => {};
    s.list = { pre: '', badge: (r) => (r.ok === '실패' ? ['실패', this.optClr('빨강')[0]] : null) };
    return (this._spX = s); }
  /* 칸 색(구분 · 종류 · 접수) — 명세 옵션 훅(plOptHook): 칩 = 접수 색 · 구분 색 */
  plOptHook(n, col) { const P = this.PS(), K = (m) => P.cols.find((c) => c.name === m).key;
    if (n === '접수') return { st: '발송 접수', chip: undefined, optChip: undefined };
    if (n === '구분') return { chip: (r) => this.snKc(r[K('구분')]), optChip: (x) => this.snKc(x) };   /* 구분 색 = 그 구분이 드는 발송 종류의 색(옵션 목록 '발송 종류' 한 길). 종류 칸은 목록에 바로 이어짐(GLX) */
    return null; }
  snGrp(k) { k = String(k || ''); return /수강료|청구/.test(k) ? '수강료 안내' : /보고서|리포트/.test(k) ? '보고서 계열' : /일정 안내|가정통신문/.test(k) ? '월간 일정 안내' : '기타'; }   /* 서버 알림 구분 12종을 3묶음으로 거름 — 서버에 거르기 인자가 없어 구분 이름 글자 비교(서버 답 #79) */
  snKc(k) { return this.optColOf('발송 종류', this.snGrp(k)) || this.optGrey(); }   /* 같은 값 = 같은 색: 표 칩 · 현황 차트 막대가 이 한 길(차트는 칩 색을 읽고, '기본' 회색은 속성색으로 안 쳐서 월간 일정 안내가 칩은 회색 · 막대는 팔레트색으로 갈렸음) */
  // 저장 = [{ id, at:'YYYY-MM-DDTHH:MM', stu:[이름], to, kind, ok:true|false, by, body, mon, again }] — 보내기 흐름이 여기에 덧쌓음
  snL() { try { const L = JSON.parse(localStorage.getItem('hada-v3-sent') || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
  snSave(L) { try { localStorage.setItem('hada-v3-sent', JSON.stringify(L)); } catch (e) {} }
  snWhen(at) { const s = String(at || ''); return s.length >= 16 ? s.slice(0, 10).replace(/-/g, '.') + ' ' + s.slice(11, 16) : s.slice(0, 10).replace(/-/g, '.'); }
  // 실패 줄 뒤에 같은 학생 · 구분 · 달 · 받는 사람으로 접수된 줄이 있으면 '다시 보냄'(실패 탭 · 배지에서 빠지고 전체에만, 접수 칸은 실패 그대로)
  snFixed(x, L) { const k = (y) => [(y.stu || []).join(','), y.kind, y.mon || '', y.to || ''].join('|'), kx = k(x); return x.ok === false && L.some((y) => y.ok !== false && String(y.at) > String(x.at) && k(y) === kx); }
  snRow(x, L) { const stuT = (x.stu || []).join(', '), ok = x.ok === false ? '실패' : '발송 완료', fixed = this.snFixed(x, L || []), day = String(x.at || '').slice(0, 10).replace(/-/g, '.');
    return { k0: x.id, name: stuT || '학생 없음', status: fixed ? '재발송' : ok,
      x: { id: x.id, stuT, stu: x.stu || [], at: x.at, day, when: this.snWhen(x.at), to: x.to || '', kind: x.kind || '', ok, fixed, by: x.by || '', body: x.body || '', mon: x.mon || '', again: !!x.again },
      f: { '받는 사람': x.to || '', '구분': x.kind || '', '종류': this.snGrp(x.kind), '발송일시': day, '접수': ok, '발송자': x.by || '' } }; }
  // 발송 확인 단추(보조창 슬롯)가 남긴 줄(hada-v3-sendlog {at, kind, to, source, state, test})도 같은 이력으로 읽음 — 읽기만, 이 화면 저장(hada-v3-sent)에는 안 섞음
  snSl() { let S = []; try { S = JSON.parse(localStorage.getItem('hada-v3-sendlog') || '[]') || []; } catch (e) { S = []; } return S.map((x, i) => ({ id: 'sl-' + i, stu: [String(x.to || '').replace(/ 학부모$/, '')], to: x.to || '', kind: x.kind || '', at: String(x.at || '') + ' 12:00', by: x.by || '', mon: '', ok: x.state !== '실패', body: (x.test ? '(시험 모드) ' : '') + (x.kind || '') })); }
  // 강사·조교는 수강료 안내·월간 일정 안내(가정통신문) 발송기록을 읽지 못함(서버 sent_messages 읽기 규칙, 서버 답 #79) → 그 줄을 목록에서 뺌
  snHid(kind) { let ro = '원장'; try { ro = window.hadaRole ? window.hadaRole.role() : ((localStorage.getItem('hada-v3-role') || '').trim() || '원장'); } catch (e) { ro = '원장'; } return (ro === '강사' || ro === '조교') && this.snGrp(kind) !== '보고서 계열' && this.snGrp(kind) !== '기타'; }
  srcData0() { this.snUndoIn(); const L = this.snL(); return L.concat(this.snSl()).filter((x) => !this.snHid(x.kind)).sort((a, b) => String(b.at).localeCompare(String(a.at))).map((x) => this.snRow(x, L)); }
  // 메뉴 배지: 오늘 · 어제 보낸 줄 중 실패(다시 보낸 것 빼고, build-app navCnt가 명세 sends nav.fn으로 부름)
  snNav() { const t = this.recNow ? this.recNow().slice(0, 10) : new Date().toISOString().slice(0, 10), d = new Date(t + 'T00:00:00'); d.setDate(d.getDate() - 1);
    const y = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), L = this.snL();
    return L.filter((x) => x.ok === false && String(x.at || '').slice(0, 10) >= y && !this.snFixed(x, L)).length; }
  snUndoIn() { const L = this.undoTake('__snd'); if (L) this.snSave(L); }   /* 공용 되돌리기 꾸러미(코어 06-js undoPut · undoTake) */
  // 재발송 = 새 줄 덧쌓기(고정 기록). 시안에서는 접수 성공으로 남김 — 실제 보내기는 보내기 흐름(담당자가 누름)
  snAgain(r) { const L0 = this.snL(), x = L0.find((y) => y.id === r.id); if (!x) return;
    const now = this.recNow ? this.recNow() : new Date().toISOString().slice(0, 16), L = L0.concat([Object.assign({}, x, { id: 's' + Date.now().toString(36), at: now, ok: true, by: '강하다', again: true })]);
    const before = (this.undoPut(JSON.parse(JSON.stringify(this.state.lx || {})), '__snd', L0) || {}).undo;
    this.snSave(L); this.setState({ pop: null, mm: null, sRev: (this.state.sRev || 0) + 1 });
    if (this.state.aside) { const R = this.rows(), i = R.findIndex((y) => y.id === L[L.length - 1].id); this.setState(i >= 0 ? { row: i, none: false } : { aside: false, none: true }); }   /* 보조창이 열려 있으면 새 줄을(지금 탭에 없으면 닫음) */ this.notice(((x.stu || []).join(', ') || '학생 없음') + ' ' + (x.kind || '발송') + this.josa(x.kind || '발송', '을', '를') + ' 다시 발송했습니다 · 발송 완료 탭에 새 줄', before); }
  snInfo(d) { return [['학생', d.stuT], ['받는 사람', d.to], ['구분', d.kind], ['발송일시', d.when], ['접수', d.ok + (d.fixed ? ' · 재발송' : '')], ['발송자', d.by]].concat(d.mon ? [['달', d.mon]] : []).concat(d.again ? [['재발송', '예']] : []); }
  // 보조창 = 기본 정보(읽기만) + 본문
  snBlocks(r, c) { if (this.plInfo) return { info: this.plInfo(r), secs: this.asSecs([{ title: '본문', rows: [{ id: '', k: '본문', v: r.body || '본문 없음' }] }], c, 0) };   /* 정보 줄 부품(plain-info.js) = 표 칸 그대로 + 본문 구역(보조창 몸통이 비던 것) */
    return { secs: this.asSecs([{ title: '기본 정보', rows: this.snInfo(r).map(([k, v]) => ({ id: '', k, v: v || '-' })) },
    { title: '본문', rows: [{ id: '', k: '본문', v: r.body || '본문 없음' }] }], c, 0) }; }
  // 보조창 '같은 학생' = 그 학생에게 간 다른 발송
  snEm(r) { const pk = this.rowKey(r), s0 = (r.stu || [])[0], L = s0 ? this.snL().filter((x) => (x.stu || []).includes(s0) && x.id !== r.id).sort((a, b) => String(b.at).localeCompare(String(a.at))) : [];
    return { id: 'snstu', pk, t: (s0 || '학생 없음') + ' 발송', unit: '건', kinds: ['list'], rows: () => L, key: (x) => x.id, none: s0 ? '이 학생에게 간 다른 발송이 없습니다' : '학생이 없는 발송입니다',
      line: (x) => { const ok = x.ok === false ? '실패' : '발송 완료', C = this.stChip('발송 접수', ok); return { t: x.kind || '발송', s: [this.snWhen(x.at), x.to].filter(Boolean).join(' · '), b: ok, bBg: C[0], bInk: C[1], dot: C[1] }; },
      detail: (x) => [['구분', x.kind || '-'], ['발송일시', this.snWhen(x.at)], ['받는 사람', x.to || '-'], ['접수', x.ok === false ? '실패' : '발송 완료'], ['본문', x.body || '-']], perm: { add: false, edit: false } }; }
