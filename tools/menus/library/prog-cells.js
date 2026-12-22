  // ── 진도 공용(6-6 · 서버 판 120 · 122): 진도 화면 · 학생 진도 탭 · 수강학생 진도교재 탭이 같이 씀. 서버 길(입구 ?srv=1 로그인)에서만 서버를 부르고, 예시 길은 부르는 쪽 원래 함수 그대로 ──
  //   모델 = 서버 한 벌: 진도교재 한 줄 = 학생(수강) × 교재(보기 `진도목록` — 거르기 eq 학생id · 수강id) + 칸 표기(op progressCells · markProgressCells). 진도율 = 체크한 칸 ÷ 전체 칸(서버 `진행도`), 진행상태는 서버가 스스로.
  //   읽은 것은 브라우저에 남기지 않음(this._pgL · _pgC — 다시 그리기는 state.pgRev 숫자만).
  //   pgRow(서버 줄) → { id, stu, stuId, enr, cls, book, bookId, kind, cur, curName, tot, unit, rate(0~1 | null), status, done, cell(빈 값 = 커리큘럼 밖), chk, stSrc }
  //   pgList(열쇠, eq) → { rows, load, err } · pgCells(진도 id) → { load, ok, why, cells[{ no, name, state, date, record, by }], head } · pgMark(진도, 시작, 끝, 표기) · pgCellsEm(진도) = 칸 현황 끼움 보기
  pgSrv() { try { return typeof this.srvOn === 'function' && !!this.srvOn(); } catch (e) { return false; } }
  pgBump() { this.setState({ pgRev: (this.state.pgRev || 0) + 1 }); }
  pgRow(x) { const C = x.cells || {}, T = (k) => this.srvT(C[k]), num = (k) => { const v = (C[k] || {}).v; return v == null || v === '' || isNaN(Number(v)) ? null : Number(v); }, sid = (k) => String((((C[k] || {}).src) || {}).id || '');
    return { id: String(x.row), stu: T('학생'), stuId: T('학생id'), enr: T('수강id'), cls: T('클래스'), book: T('라이브러리'), bookId: sid('라이브러리'), kind: T('종류'), cur: num('지금단원'), curName: T('지금단원이름'), tot: num('전체칸') != null ? num('전체칸') : num('전체단원'), unit: T('단위'), rate: num('진행도'), status: T('진행상태'), done: T('수료일'), cell: T('칸id'), chk: num('체크칸') || 0, stSrc: (C['진행상태'] || {}).src || null }; }
  /* 숫자 + 단위(서버 단위 = 쪽 · P. · 단원 · 문항 · 강): 3쪽 · P.3 · 3단원 */
  pgUnit(n, u) { if (n == null || n === '') return ''; const s = String(u == null || u === '' ? '단원' : u).trim(); if (s.indexOf('n') >= 0) return s.replace('n', String(n)); return /\.$/.test(s) ? s + n : n + s; }
  pgPct(v) { return v == null || v === '' || isNaN(Number(v)) ? '' : Math.round(Number(v) * 100) + '%'; }
  /* 진도율 글 = 퍼센트 + 체크칸/전체칸(미사용 · 전체 분량 없음 = 퍼센트 없음) */
  pgRateT(p) { if (!p || p.status === '미사용') return '—'; if (!(p.tot > 0)) return '전체 분량 없음'; return (this.pgPct(p.rate == null ? 0 : p.rate) || '0%') + ' · ' + (p.chk || 0) + '/' + p.tot; }
  pgPosT(p) { if (!p) return ''; if (p.cur == null || !(p.cur > 0)) return p.status === '다음' ? '시작 전' : ''; return this.pgUnit(p.cur, p.unit) + (p.curName ? ' ' + p.curName : ''); }
  pgWatch() { if (this._pgW || typeof parent === 'undefined' || parent === window) return; this._pgW = 1;
    try { parent.addEventListener('hada-srv-change', (e) => { const t = String(((e && e.detail) || {}).t || ''); if (!/^(progress|learning_records|books|book_units|enrollments)/.test(t) || this._pgBusy) return; clearTimeout(this._pgWt); this._pgWt = setTimeout(() => { if (this.pgSrv()) this.pgDrop(); }, 400); }); } catch (e) { /* 실시간을 못 달면 눌러 다시 읽음 */ } }
  pgList(k, eq) { const M = this._pgL || (this._pgL = {}), c = M[k]; if (c) return c; const o = M[k] = { rows: [], load: true, err: '' }; this.pgWatch();
    this.srvCall({ op: 'slice', name: '진도목록', eq }).then((r) => { if (M[k] !== o) return; o.load = false; if (r && r.ok) o.rows = (r.rows || []).map((x) => this.pgRow(x)); else o.err = this.srvSay(r && r.why); this.pgBump(); }); return o; }
  pgCells(id) { const M = this._pgC || (this._pgC = {}), c = M[id]; if (c) return c; const o = M[id] = { load: true, ok: false, why: '', cells: [], head: null }; this.pgWatch();
    this.srvCall({ op: 'progressCells', progress: id }).then((r) => { if (M[id] !== o) return; o.load = false; o.ok = !!(r && r.ok); if (o.ok) { o.cells = r.cells || []; o.head = r; } else o.why = this.srvSay(r && r.why); this.pgBump(); }); return o; }
  pgDrop() { this._pgL = {}; this._pgC = {}; this.pgBump(); }
  /* 손 표기(체크 · 진행 중 · 빈 값 = 풀기): 서버 거절 글은 그대로 이유 한 줄. 되면 '바꿨습니다 · 되돌리기'(되돌리기 = 바꾸기 전 표기를 범위마다 다시 보냄 — 학습활동이 체크한 칸은 손 표기로 바뀌지 않아 건너뜀) */
  pgMark(p, from, to, state, quiet) { const a = Math.min(Number(from), Number(to || from)), b = Math.max(Number(from), Number(to || from)), st = state || '', Q = (this._pgC || {})[p.id];
    const prev = ((Q && Q.cells) || []).filter((c) => c.no >= a && c.no <= b && c.by !== '학습활동').map((c) => ({ no: c.no, st: c.state || '' })), U = (n) => this.pgUnit(n, p.unit);
    this._pgBusy = 1;
    return this.srvCall({ op: 'markProgressCells', progress: p.id, from: a, to: b, state: st }).then((r) => { this._pgBusy = 0;
      if (!r || !r.ok) { this.notice((quiet ? '되돌리지 못했습니다 · ' : '바꾸지 못했습니다 · ') + this.srvSay(r && r.why)); return r || { ok: false }; }
      this._pgL = {}; if (this._pgC) delete this._pgC[p.id]; if (typeof this.pgAfter === 'function') this.pgAfter(p, r); this.pgBump();
      if (!quiet) this.notice([p.stu, p.book].filter(Boolean).join(' · ') + ' ' + (a === b ? U(a) : U(a) + '~' + U(b)) + ' — ' + (st ? st + ' 표기로' : '표기를 풀어') + ' 바꿨습니다 · 진도율 ' + (this.pgPct(r.ratio == null ? 0 : r.ratio) || '0%'), null, 8000, false, prev.length ? { t: '되돌리기', go: () => this.pgUndo(p, prev) } : null);
      return r; }); }
  pgUndo(p, prev) { const runs = []; prev.forEach((c) => { const l = runs[runs.length - 1]; if (l && l.st === c.st && l.to === c.no - 1) l.to = c.no; else runs.push({ from: c.no, to: c.no, st: c.st }); });
    return runs.reduce((q, x) => q.then((r) => (r && r.ok ? this.pgMark(p, x.from, x.to, x.st, true) : r)), Promise.resolve({ ok: true })).then((r) => { if (r && r.ok) this.notice('되돌렸습니다 · 바꾸기 전 표기로'); return r; }); }
  /* 범위 표기 창: 시작 칸 → 끝 칸 · 표기(체크 · 진행 중 · 풀기) */
  pgRangeAsk(p, at, st0) { if (typeof this.openConfirm !== 'function') return; const tot = Number(p.tot) || 0, n = (v) => { const q = parseInt(String(v == null ? '' : v).replace(/[^0-9]/g, ''), 10); return isNaN(q) ? 0 : q; }, U = (x) => this.pgUnit(x, p.unit);
    this.openConfirm((v) => { const from = v.from === undefined ? String(at || 1) : v.from, to = v.to === undefined ? String(at || 1) : v.to, st = v.st === undefined ? (st0 || '체크') : v.st, a = n(from), b = n(to), bad = !a || !b ? '칸 번호를 적어 주세요' : a > b ? '끝 칸이 시작 칸보다 앞입니다' : b > tot ? '끝 칸이 전체 분량(' + U(tot) + ')보다 큽니다' : '';
      return { title: '칸 범위 표기 · ' + p.book, okT: st === '풀기' ? '풀기' : st + ' 표기', okClose: true, okOff: bad,
        fields: [{ id: 'from', label: '시작 칸(번호)', kind: 'text', v: from }, { id: 'to', label: '끝 칸(번호)', kind: 'text', v: to }, { id: 'st', label: '표기', kind: 'sel', v: st, opts: ['체크', '진행 중', '풀기'].map((t) => ({ v: t, t })) }],
        lnT: '이 일이 일으키는 것', lines: [this.winLine(bad ? '칸 1 ~ ' + tot + ' 안에서 고릅니다' : (a === b ? U(a) : U(a) + ' ~ ' + U(b)) + ' ' + (b - a + 1) + '칸을 ' + (st === '풀기' ? '빈 칸으로 풉니다' : st === '체크' ? '체크로 표기합니다' : '진행 중으로 표기합니다'), 'make'), this.winLine('진도율 · 상태는 서버가 다시 셉니다(체크한 칸 ÷ 전체 칸)', 'ref'), this.winLine('학습활동이 체크한 칸은 손으로 풀 수 없습니다 — 그 학습기록에서 고칩니다', 'ref')], resultT: '표기를 보냈습니다',
        ok: () => { this.pgMark(p, a, b, st === '풀기' ? '' : st); return { ok: 1, fail: [] }; } }; }, '칸 범위 표기'); }
  pgBookGo() { try { (window.top || window).location.hash = '#/' + encodeURIComponent('라이브러리') + '/' + encodeURIComponent('교재'); } catch (e) { /* 못 옮기면 그대로 */ } }   /* 교재 메뉴로(그 교재 줄을 바로 여는 것은 교재 화면이 서버 줄을 읽게 된 뒤) */
  pgRecGo() { try { (window.top || window).location.hash = '#/' + encodeURIComponent('수업') + '/' + encodeURIComponent('학습기록'); } catch (e) { /* 못 옮기면 그대로 */ } }
  /* 진도 화면의 그 줄로(학생 · 수강학생 탭에서): 메뉴로 가고 줄 열쇠를 남겨 두면 받는 화면이 서버 줄을 읽은 뒤 그 줄 보조창을 엶(공용 04-js 'hada-v3-openreq' — 줄 주소로 바로 가면 서버 줄을 읽기 전이라 첫 화면으로 튕김) */
  pgRowGo(p) { try { sessionStorage.setItem('hada-v3-openreq', 'srv:' + p.id); } catch (e) { /* 못 남기면 메뉴만 엶 */ }
    try { (window.top || window).location.hash = '#/' + encodeURIComponent('라이브러리') + '/' + encodeURIComponent('진도'); } catch (e) { /* 못 옮기면 그대로 */ } }
  pgStC(st) { const N = { '체크': '초록', '진행 중': '파랑' }[st], c = N && typeof this.optClr === 'function' ? this.optClr(N) : null; return c || (typeof this.optGrey === 'function' ? this.optGrey() : ['⟦값:회색-2⟧', '⟦값:회색-7⟧']); }
  /* 칸 현황(보조창 · 개별 페이지 탭): 칸마다 번호 · 이름 · 표기 · 날짜 · 무엇이 체크했나(학습활동 · 옮김 · 직접). 줄을 누르면 상세 + 체크 · 진행 중 · 풀기 · 범위 표기. o = { pk, can(고칠 수 있나), ex(예시 길 칸 목록) } */
  pgCellsEm(p, o) { o = o || {}; const srv = this.pgSrv(), Q = srv ? this.pgCells(p.id) : { load: false, ok: true, why: '', cells: o.ex || [] }, L = Q.cells || [], can = srv && o.can !== false, U = (n) => this.pgUnit(n, p.unit), noTot = !(Number(p.tot) > 0);
    const chk = L.filter((c) => c.state === '체크').length, ing = L.filter((c) => c.state === '진행 중').length, day = (d) => (d ? ((typeof this.propDateShow === 'function' && this.propDateShow(String(d).slice(0, 10))) || String(d).slice(0, 10)) : ''), byT = (c) => (c.by === '학습활동' ? '학습활동' : c.by === '옮김' ? '옮김(옛 지금 위치)' : c.by === '직접' ? '직접 표기' : '');
    const acts = (c) => { if (!can) return []; if (c.by === '학습활동') return [{ t: '학습기록에서 고치기 ↗', go: () => this.pgRecGo() }];
      return [c.state !== '체크' ? { t: '체크', go: () => this.pgMark(p, c.no, c.no, '체크') } : null, c.state !== '진행 중' ? { t: '진행 중', go: () => this.pgMark(p, c.no, c.no, '진행 중') } : null, c.state ? { t: '풀기', go: () => this.pgMark(p, c.no, c.no, '') } : null, { t: '여기부터 범위로', go: () => this.pgRangeAsk(p, c.no, c.state === '체크' ? '풀기' : '체크') }].filter(Boolean); };
    return { id: 'pgcells', pk: o.pk || p.id, t: '칸 현황', unit: '칸', kinds: ['list', 'table'], kind: 'list', rows: () => L, key: (c) => 'c' + c.no, perm: { add: srv && (noTot || can), edit: false },
      none: Q.load ? '불러오는 중…' : !Q.ok ? Q.why : noTot ? '전체 분량이 없는 교재입니다 — 라이브러리에서 전체 분량을 먼저 입력해 주세요' : '칸이 없습니다',
      note: noTot ? '전체 분량(쪽 · 단원 수)이 있어야 칸이 생기고 진도율을 셉니다.' : '체크 ' + chk + '/' + L.length + '칸' + (ing ? ' · 진행 중 ' + ing + '칸' : '') + ' · 진도율 = 체크한 칸 ÷ 전체 칸' + (can ? ' · 칸을 누르면 체크 · 진행 중 · 풀기 · 학습활동이 체크한 칸은 그 학습기록에서 고칩니다.' : srv ? '' : ' · 칸 표기는 서버에 연결한 화면에서 합니다.'),
      line: (c) => { const k = this.pgStC(c.state); return { t: U(c.no) + (c.name ? ' · ' + c.name : ''), s: [day(c.date), byT(c)].filter(Boolean).join(' · '), b: c.state || '빈 칸', bBg: k[0], bInk: k[1], ic: { d: c.state === '체크' ? 'M20 6L9 17l-5-5' : c.state === '진행 중' ? 'M5 12h14' : 'M12 12h.01', bg: k[0], ink: k[1] } }; },   /* 줄 표지 = 표기(체크 ✓ · 진행 중 ― · 빈 칸 ·) */
      cols: [{ h: '칸', v: (c) => U(c.no) + (c.name ? ' · ' + c.name : '') }, { h: '표기', v: (c) => c.state || '빈 칸', w: '72px' }, { h: '날짜', v: (c) => day(c.date), w: '112px', hide: 1 }, { h: '근거', v: (c) => byT(c), w: '96px', hide: 2 }],
      detail: (c) => [['칸', U(c.no)], ['이름', c.name || '—'], ['표기', c.state || '빈 칸'], ['날짜', day(c.date) || '—'], ['무엇이 체크했나', byT(c) || '—']],
      acts, add: !srv ? undefined : noTot ? { t: '교재로 가기 ↗', go: () => this.pgBookGo(p) } : can ? { t: '범위 표기', go: () => this.pgRangeAsk(p, Math.min(Number(p.tot) || 1, (Number(p.cur) || 0) + 1)) } : undefined }; }
  /* 진도교재 묶음 끼움 보기(학생 진도 탭 · 수강학생 진도교재 탭 — 서버 길): 퍼센트 막대 + 체크칸/전체칸 · 줄을 누르면 상세 + [진도에서 칸 표기 ↗]. o = { id, pk, t, none, note, add, acts(진도교재 없는 줄 — status '없음') } */
  pgBooksEm(Q, o) { const ORD = ['진행 중', '다음', '완료', '미사용', '없음'], GY = typeof this.optGrey === 'function' ? this.optGrey() : ['⟦값:회색-2⟧', '⟦값:회색-7⟧'], SK = (n) => (typeof this.optColOf === 'function' && this.optColOf('진도 단계', n)) || GY;
    const L = (Q.rows || []).slice().sort((a, b) => ORD.indexOf(a.status) - ORD.indexOf(b.status) || String(a.book).localeCompare(String(b.book), 'ko')); L.forEach((x, i) => { x.first = i === 0 || L[i - 1].status !== x.status; });
    const ic = () => { const M = typeof this.propMark === 'function' ? this.propMark('교재', '') : { d: '', bg: GY[0], ink: GY[1] }; return { d: M.d, bg: M.bg, ink: M.ink }; }, where = (x) => (x.cell ? x.cls : '커리큘럼 밖' + (o.cls === false ? '' : ' · ' + x.cls)), off = (x) => x.status === '미사용' || x.status === '없음', stT = (x) => (x.status === '없음' ? '진도교재 없음' : x.status);
    return { id: o.id, pk: o.pk, t: o.t || '진도', unit: '권', kinds: ['chart', 'list'], kind: 'chart', rows: () => L, key: (x) => x.id, perm: { add: !!o.add, edit: false }, add: o.add || undefined,
      none: Q.load ? '불러오는 중…' : Q.err ? '진도를 읽지 못했습니다 · ' + Q.err : (o.none || '받은 교재가 없습니다'), note: o.note || '진도율 = 체크한 칸 ÷ 전체 칸 · 칸 표기는 라이브러리 › 진도에서 합니다.',
      bar: (x) => ({ t: x.book, lab: off(x) ? stT(x) : this.pgRateT(x), v: off(x) ? 0 : Number(x.rate) || 0, c: SK(x.status)[1], s: [where(x), this.pgPosT(x)].filter(Boolean).join(' · '), h: x.first ? stT(x) : '', ic: ic() }),
      line: (x) => { const k = SK(x.status); return { t: x.book, s: [where(x), off(x) ? '' : this.pgRateT(x), this.pgPosT(x)].filter(Boolean).join(' · '), b: stT(x), bBg: k[0], bInk: k[1], dot: k[1], ic: ic() }; },
      detail: (x) => [['교재', x.book], ['클래스', x.cls], ['커리큘럼', x.cell ? '클래스가 고른 칸' : '커리큘럼 밖'], ['상태', stT(x)], ['진도율', this.pgRateT(x)], ['지금 위치', this.pgPosT(x) || '—']],
      acts: (x) => (x.status === '없음' ? ((o.acts && o.acts(x)) || []) : [{ t: '진도에서 칸 표기 ↗', go: () => this.pgRowGo(x) }]) }; }
