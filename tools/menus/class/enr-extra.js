  // ── 수강학생 덧붙임: 줄 원본 = 등록 공용 저장(hada-v3-enr · 학생 보조창 수강 탭과 클래스 등록 명단이 같은 것을 읽음). 수정 · 복제 · 삭제 · 추가는 이 화면 판(lx)에 얹혔다가 알림(notice) 때 공용 저장으로 옮겨짐 ──
  //   줄 = 등록 한 건(학생 × 클래스 × 기간). 이름 칸 = 학생. 칸 키: c0 클래스 · c1 수강 시작일 · c2 수강 종료일(저장 열쇠 '퇴원일') · c3 수강 시간(계산, 읽기만) · c4 수강 종료 사유(저장 열쇠 '퇴원 사유'). 상태는 날짜로 저절로(시작일 비움/오늘 뒤 → 예정 · 수강 종료일 지남 → 수강 종료). 수강 줄에는 보류가 없음(서버 판 68 — 보류는 학생 '등록보류'만, 수강은 휴원 enrollment_pauses)
  //   줄 열쇠 x.slots = 이 등록이 다니는 시간표 줄(저장 이름 enrollment_slots) — 비면 클래스 모든 시간. 클래스는 저장에 열쇠(clsK0)로, 화면에는 지금 이름(clsNm)으로
  enrStore() { let r = ''; try { r = localStorage.getItem('hada-v3-enr') || ''; } catch (e) { r = ''; } if (r !== this._enrR || !this._enrX) { this._enrR = r; let X = {}; try { X = JSON.parse(r || '{}') || {}; } catch (e) { X = {}; } this._enrX = X; } return this._enrX; }   /* 같은 글이면 다시 풀지 않음(읽기만 — 고칠 때는 Object.assign으로 새로, 속도 261217) */
  enrSlotsOf(cls) { const k0 = this.clsK0(cls || ''); return this.ttL().filter((x) => x.cls === k0 && !(x.to && x.to < this.today())); }
  enrSlotText(r) { const L = this.enrSlotsOf(r.c0), sel = (r.slots || []).map((x) => x.timetable_id), got = L.filter((x) => sel.includes(x.k)), lab = (x) => x.day + ' ' + x.s;
    if (!L.length) return '시간 없음';   /* 클래스에 지금 시간표 줄이 없음 = '시간 없음'(6-2 초안 — 필터 칩 · 도우미가 이 글로 찾음) */ return got.length ? got.map(lab).join(' · ') : '클래스 모든 시간(' + L.map(lab).join(' · ') + ')'; }
  plOpts(a) {
    if (a === '클래스') return Object.values(this.clsNames());
    if (a === '수강 종료 사유') return this.optNames('수강 종료 사유');   /* 닫힌 목록 withdraw_reason의 사용 중인 값만(판 67) */
    if (a !== '학생') return null;
    let rs = ''; try { rs = localStorage.getItem('hada-v3-screen-stu') || ''; } catch (e) { rs = ''; } const E = this.enrStore(); if (this._poK === rs && this._poE === E) return this._poL.slice();   /* 같은 저장이면 다시 만들지 않음(속도 261217) */
    let add = []; try { const o = JSON.parse(rs || 'null'); add = (((o || {}).s || {}).lx || {}).add || []; } catch (e) { add = []; }
    this._poK = rs; this._poE = E; this._poL = add.map((x) => String(x.name || '').trim()).concat(((this.enrStore().lx || {}).bx || []).map((a) => (a.f || {})['학생'])).filter(Boolean).filter((x, i, L) => L.indexOf(x) === i); return this._poL.slice();
  }
  srcData0() {
    return this.enrAll({ all: true })   /* 공용 수강 줄 조립(card-lib, 261213 다른 눈) — 편집 화면이라 학생 · 클래스가 빈 줄도 */
      .map((r) => ({ k0: r.k0, name: r.f['학생'] || '', status: this.enrState(r.s, r.e, r.pz), x: { slots: Array.isArray(r.f.enrollment_slots) ? r.f.enrollment_slots : [] }, f: { '클래스': r.f['클래스'] ? this.clsNm(r.f['클래스']) : '', '수강 시작일': r.f['수강 시작일'] || '', '수강 종료일': r.f['퇴원일'] || '', '수강 종료 사유': r.f['퇴원일'] ? (r.f['퇴원 사유'] || '') : '' } }));
  }
  plColX(a) { if (a === '상태') return { prop: '상태', badge: true, st: '수강 상태', calNo: true, readOnly: { why: '수강 상태는 시작일 · 종료일로 저절로 정해집니다' } }; if (a === '휴원') return { prop: '상태', badge: true, st: '휴원 표시', ph: '', noGroup: true, calNo: true, readOnly: { why: '휴원은 수강 안의 기간입니다 — 보조창 정보 탭의 휴원 · 복귀 단추로 고칩니다' } }; if (a === '과목') return { hide: true, calNo: true, readOnly: { why: '클래스의 과목을 따라옵니다' } };   /* 6-2 초안: 상태 · 휴원(갈색) 칸 + 과목(필터용, 처음엔 숨김) — 모두 계산 칸 */ if (a !== '수강 종료 사유') return null; let ro = '원장'; try { ro = window.hadaRole ? window.hadaRole.role() : ((localStorage.getItem('hada-v3-role') || '').trim() || '원장'); } catch (x) { ro = '원장'; } return Object.assign({ edX: (r) => (r && r.c2 ? true : '수강 종료일이 있어야 수강 종료 사유를 고를 수 있습니다') }, ro === '강사' || ro === '조교' ? { hide: true } : {}); }   /* 강사·조교에게는 기본 숨김(판 67 hideFor) · 수강 종료일이 없으면 읽기(서버가 '수강 종료일이 있을 때만'으로 거절) */
  plPost(r) { const q = Object.assign({}, r, { status: this.enrState(r.c1, r.c2, this.enrPauseList(r)) }); q.c3 = this.enrSlotText(q); if (!q.c2) q.c4 = '';   /* 수강 종료 사유는 수강 종료일이 있을 때만(판 67) — 수강 종료일을 비우면 사유도 같이 비움 */ q.wait = q.status === this.ENR().plan && !r.c1; if (q.wait) q.c3 = '예정' + (q.c3 ? ' · ' + q.c3 : ''); q.c5 = q.status; q.c6 = this.enrPaused(r.c1, r.c2, this.enrPauseList(r)) ? this.ENR().pause : ''; q.c7 = this.enrSubjOf(r.c0); return q; }
  // 줄 메뉴: 수강 종료(오늘이 마지막 수업 날) · 수강 시간 고르기(클래스 시간표 줄 켜기/끄기, 모두 켜짐이면 '클래스 모든 시간')
  plRowMenu(r, go) {
    const stp = (e) => { if (e && e.stopPropagation) e.stopPropagation(); }, L = [], live = r.status === this.ENR().on || r.status === this.ENR().plan;
    const setR = (patch, msg) => this.enrPatch(r, patch, msg);
    if (r.wait) { const cp = this.enrCap(r.c0), full = cp && cp.cap && cp.n >= cp.cap; L.push({ label: '수강 시작', sub: full ? '정원이 찼습니다(' + cp.n + '/' + cp.cap + '명)' : '오늘부터 수강 시작', d: 'M5 12l5 5L20 7', pick: (e) => { stp(e); if (full) { this.flash('정원이 찼습니다 — 자리가 나면 등록하세요'); return; } setR({ c1: this.today() }, r.name + ' · 오늘 수강 추가했습니다(수강 중)'); } }); }
    else if (r.status === this.ENR().plan || r.status === this.ENR().on) L.push({ label: '예정으로 두기', sub: '수강 시작일을 비워 자리 날 때까지 기다림', d: 'M12 8v4l3 3M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0', pick: (e) => { stp(e); setR({ c1: '' }, r.name + ' · 예정으로 뒀습니다(수강 시작일 비움)'); } });
    if (live) L.push({ label: this.ENR().end, sub: '오늘이 마지막 수업 날', d: 'M5 12h14M12 5l7 7-7 7', pick: (e) => { stp(e); setR({ c2: this.today() }, r.name + ' · 수강 종료일을 오늘로 정했습니다'); } });
    if (r.status !== this.ENR().end) this.enrSlotsOf(r.c0).forEach((x, i, A) => { const sel = (r.slots || []).map((s) => s.timetable_id), cur = sel.length ? sel : A.map((a) => a.k), on = cur.includes(x.k);
      L.push({ label: (on ? '수강 시간 빼기 · ' : '수강 시간 넣기 · ') + x.day + ' ' + x.s + '–' + x.e, sub: (x.room || ''), d: 'M12 8v4l3 3M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0', pick: (e) => { stp(e);
        const nx = on ? cur.filter((k) => k !== x.k) : cur.concat([x.k]); if (!nx.length) { this.flash('마지막 수강 시간을 빼면 클래스의 모든 시간으로 바뀝니다 — 하나 이상 남겨 주세요'); return; }
        setR({ slots: nx.length === A.length ? [] : nx.map((k) => ({ timetable_id: k, valid_from: '', valid_to: '' })) }, r.name + ' · 수강 시간을 ' + (nx.length === A.length ? '클래스 모든 시간' : nx.length + '개') + '으로 정했습니다'); } }); });
    return L.map((m) => Object.assign({ sep: false, ink: '⟦값:회색-9|글자⟧' }, m));
  }
  // ── 클래스 정원·수강료(클래스 화면이 공용 저장 hada-v3-clscap에 남김: { 클래스 열쇠: { cap, fee, n(수강 중 수) } }) ──
  enrCap(cls) { let o = {}; try { o = JSON.parse(localStorage.getItem('hada-v3-clscap') || '{}') || {}; } catch (e) { o = {}; } return o[this.clsK0(cls || '')] || null; }
  // ── 등록을 공용 저장 hada-v3-enrrows에 남김(일정 통합 출처, 캘린더용 · 줄이 변할 때만 씀) ──
  //   { v:1, L:[{ id(줄 열쇠), who(학생), cls(클래스 지금 이름), s(수강 시작일 YYYY.MM.DD · 예정이면 ''), e(수강 종료일 · 없으면 ''), st(수강 중 · 예정 · 수강 종료), wait(예정이면 1) }] } · 새로 만드는 중인 줄은 뺌
  plMirror(D) {
    if (typeof localStorage === 'undefined') return; const dd = (v) => String(v || '').replace(/[-\/]/g, '.');
    const L = (D || []).filter((r) => r && !r.draft && r.name && r.c0).map((r) => ({ id: String(this.rowKey(r)), who: String(r.name), cls: String(r.c0), s: dd(r.c1), e: dd(r.c2), st: r.status, wait: r.status === this.ENR().plan && !r.c1 ? 1 : 0, pz: this.enrPauseList(r).map((q) => ({ from: dd(q && q.from), to: dd(q && q.to) })) }));
    const j = JSON.stringify({ v: 1, L }); if (j === this._enrMirJ) return; this._enrMirJ = j;
    try { if (localStorage.getItem('hada-v3-enrrows') !== j) localStorage.setItem('hada-v3-enrrows', j); } catch (e) {} }
  // ── 보조창 정보 = 기본 정보 + '이 등록이 일으키는 것'(영향 미리보기: 정원 · 학생 상태 · 출결 명단 · 수강료 첫 달) ──
  //   plBlocks는 plain-block의 것과 같은 기본 정보 + 영향 구역(공용 기능 요구: 보조창 '영향 미리보기' 블록이 생기면 이 구역을 그리로)
  enrImpact(r) {
    const T = this.today(), cp = this.enrCap(r.c0), rows = [], fmt = (x) => String(x || '').replace(/-/g, '.');
    if (cp && cp.cap) { const after = cp.n + (r.status === this.ENR().on ? 0 : 0); rows.push({ k: '정원', v: after + ' / ' + cp.cap + '명', sub: after > cp.cap ? '정원보다 ' + (after - cp.cap) + '명 많음 — 예정으로 두면 자리가 날 때 등록' : (cp.cap - after) + '자리 남음' }); }
    const st = r.wait ? '예정 — 수강 시작일을 정하면 시작합니다' : this.enrPaused(r.c1, r.c2, this.enrPauseList(r)) ? '휴원 중 — 복귀일까지 출결 명단에서 빠집니다(이력 탭)' : r.status === this.ENR().plan ? '수강 시작일(' + fmt(r.c1) + ')부터 출결 명단에 들어갑니다' : r.status === this.ENR().end ? fmt(r.c2) + ' 이후 출결 명단에서 빠졌습니다' : '지금 출결 명단에 있습니다';
    rows.push({ k: '출결 명단', v: st });
    rows.push({ k: '학생 상태', v: r.wait || r.status === this.ENR().plan ? '신규문의(오리엔테이션) 그대로 → 수강 시작일에 등록 학생' : r.status === this.ENR().end ? '다른 수강 중 등록이 없으면 퇴원 후보로 안내' : '등록' });
    if (cp && cp.fee && r.c1 && !r.wait) { const d = String(r.c1).replace(/[^0-9-]/g, '').split('-').map(Number); if (d.length === 3) { const dim = new Date(d[0], d[1], 0).getDate(), left = dim - d[2] + 1, amt = Math.round(cp.fee * left / dim / 100) * 100; rows.push({ k: '수강료 첫 달', v: d[2] === 1 ? '월 ' + Number(cp.fee).toLocaleString('ko-KR') + '원' : '약 ' + amt.toLocaleString('ko-KR') + '원', sub: d[2] === 1 ? '' : '월 ' + Number(cp.fee).toLocaleString('ko-KR') + '원을 ' + left + '/' + dim + '일 일할(담당자가 수강료에서 고침)' }); } }
    return rows; }
  // 등록 줄 한 군데 고침(되돌리기 가능) — 줄 메뉴 · 보조창 단추가 같이 씀
  enrPatch(r, patch, msg) { const S = this.state, before = JSON.parse(JSON.stringify(S.lx || {})), LX = JSON.parse(JSON.stringify(S.lx || {})), k = this.rowKey(r);
    LX.ed = Object.assign({}, LX.ed || {}, { [k]: Object.assign({}, (LX.ed || {})[k] || {}, { name: r.name }, patch) }); this.setState({ lx: LX, mm: null }); this.notice(msg, before); return { ok: 1, fail: [] }; }
  // 보조창 단추 줄(공용 슬롯 btns): 예정(시작일 비움) → 수강 시작 · 수강 중/예정 → 수강 종료. 단추 → 확인 창 → 저장
  enrBtns(r) {
    const cp = this.enrCap(r.c0), full = !!(cp && cp.cap && cp.n >= cp.cap), T = this.today(), L = [];
    if (r.wait) L.push({ id: 'reg', t: '수강 시작', tone: 'primary', off: full ? '정원이 찼습니다(' + cp.n + '/' + cp.cap + '명) — 자리가 나면 등록하세요' : undefined, msg: '오늘 등록',
      confirm: (v) => { const day = v.day === undefined ? T : v.day;
        return { title: '수강 추가 · ' + r.name, okT: '수강 추가', okOff: day ? '' : '수강 시작일을 골라 주세요', fields: [{ id: 'day', label: '수강 시작일', kind: 'date', pair: 'pair-start → 수강 종료일', src: 'input', v: day }],
          lnT: '이 일이 일으키는 것', lines: [{ t: (day || '').replace(/-/g, '.') + (day > T ? '부터 수강(그 전까지 예정)' : '부터 수강 중') }, { t: '출결 명단에 ' + (day > T ? '그 날부터 ' : '') + '들어갑니다' }, { t: '학생 상태: ' + (day > T ? '신규문의 → 수강 시작일에 등록 학생' : '신규문의 → 등록 학생') }],
          ok: (w) => this.enrPatch(r, { c1: w.day === undefined ? day : w.day }, r.name + ' · 수강 추가했습니다') }; } });
    if (r.status === this.ENR().on && !this.srvOn()) L.push(this.enrPauseNow(r) ? { id: 'back', t: '복귀', tone: 'plain', msg: '휴원을 끝내고 다시 수강', confirm: this.enrBackDecl(r) } : { id: 'pause', t: '휴원', tone: 'plain', msg: '수강은 그대로 두고 기간만 쉼', confirm: this.enrPauseAddDecl(r) });   /* 6-2: 휴원 · 복귀도 같은 단추 줄(⋯ 메뉴는 인쇄 · 삭제만 — 대표 261217). 서버 길의 휴원 · 복귀는 학생 › 수강 탭 */
    if (r.status === this.ENR().on || r.status === this.ENR().plan) L.push({ id: 'end', t: this.ENR().end, tone: 'plain', msg: '수강 종료일 오늘',
      confirm: this.winEnd({ nm: r.name, cls: r.c0, today: T, can: this.enrCanWrite(), save: (z) => this.enrPatch(r, Object.assign({ c2: z.day }, z.why ? { c4: z.why } : {}), r.name + ' · 수강 종료일을 ' + z.day.replace(/-/g, '.') + '로 정했습니다') }) });
    return L; }
  // ── 수강학생 개별 페이지(대표 261212 "등록은 반드시 개별 페이지"): 탭 = 내용 구분. 공용 plain-block이 aside.page = plPage()를 읽음(page 선언 — 개별 페이지 틀 4장). 보조창은 '정보' 한 탭 그대로(축약판).
  //   지금 있는 자료로 채우는 탭: 정보 · 수업 시간 · 휴원 · 이력. 출석 · 진도/학습 · 수강료 탭은 그 자료의 원본(출결 · 진도 · 수강료 화면)이 이 화면에 없어 서버 연결 뒤에 더함(기획 플로우 4-5). 탭 안 줄을 누르면 그 줄의 자세히(detail)가 열림.
  // P-수강(탭설계-02 3-2, 대표 261214): 수강 한 줄의 탭 = 관계 DB 하나, 상태별로 줄임 — 수강예정 = 정보 · 수업시간 · 이력 / 수강 = 정보 · 수업시간 · 진도 · 수강료 · 이력(휴원 중이면 + 휴원, 정보 바로 뒤) / 종료 = 정보 · 진도 · 수강료 · 이력. 보조창 = 개별 페이지 축소형이라 같은 탭(plZT)을 씀.
  //   엔진 대기: '출석' 탭(단 3:1 = 출석 캘린더 | 보강 목록, E1 tab-dash · E2 page-embed) — 들어오면 수업시간 뒤에 한 줄 더함(예정 · 종료에서는 종료만 해당 없음: 종료 = 정보 · 출석 · 진도 · 수강료 · 이력).
  plZT(r) {
    const N = this.ENR(), st = r && r.status, plan = !st || st === N.plan || st === N.hold, T = (tab, em) => ({ tab, em }), L = [];
    if (st === N.on && r && this.enrPaused(r.c1, r.c2, this.enrPauseList(r))) L.push(T('휴원', (x) => this.enrPauseEm(x)));   /* 휴원 중이면 휴원 탭(상태는 수강 그대로, 대표 261221) */
    if (st !== N.end) L.push(T('수업시간', (x) => this.enrSlotEm(x)));
    if (!plan) L.push(T('진도', (x) => this.enrProgEm(x)), T('수강료', (x) => this.enrFeeEm(x)));
    L.push(T('이력', (x) => this.enrHistEm(x)));
    return L;
  }
  plPage() { const TB = (r) => ['정보'].concat(this.plZT(r).map((z) => z.tab)); return { tabs: TB, head: (r, c) => ({ info: [r.status].concat((this.SPEC().cols || []).slice(0, 2).map((x) => r[x.key]).filter(Boolean)), actions: (TB(r)[Math.min((c && c.dtab) || 0, TB(r).length - 1)] === '수강료' ? this.enrFeeActs(r) : []).concat([{ id: 'stu-open', label: '학생 열기', tier: 'more', when: true, flow: 'screen', at: 'both', go: () => { if (typeof window !== 'undefined' && window.hadaGo) window.hadaGo('stu', 3, 1, {}, r.name || ''); else this.flash('학생 화면에서 엽니다'); } }]) }),   /* 학생과 수강 왕래(대표 261215): 수강 보조창 · 개별 페이지 ⋯ '학생 열기' = 학생 메뉴로 옮겨 A-학생 */ blocks: (r, c, tab) => (tab === '정보' ? this.plBlocks(r, c) : { secs: null }), em: (r, c, tab) => { const z = this.plZT(r).find((q) => q.tab === tab); return z ? z.em(r) : null; } }; }
  /* 머리 얼굴(대표 261221 아이콘-제목 6판 · 단추 자리 시안 2판 ②): 윗줄 = 클래스 이름 + 상태(점 + 글자) · 개별 페이지 아랫줄 = 경로(학생 › 이름 › 클래스)가 말하지 않은 덧붙일 것 둘(수강 시작일 · 담당) · 보조창 아랫줄(경로 줄 없음) = 소속(학생 · 담당). 목록 표 이름 칸은 그대로 */
  plMark() { const tch = (r) => (typeof this.clsTch === 'function' ? this.clsTch(r.c0) : '') || '', day = (r) => (r.c1 ? ((this.propDateShow && this.propDateShow(r.c1)) || this.enrDot(r.c1)) + ' 시작' : '');
    return { title: (r) => r.c0 || '', clr: (r) => this.iconColor(r),
      aff: (r) => [{ t: String(r.name || '').split('\u2063')[0].trim(), go: typeof this.lxGo === 'function' ? this.lxGo('학생', r.name) : null }, tch(r)], ext: (r) => [day(r), tch(r)] }; }
  enrDot(s) { return String(s || '').replace(/-/g, '.'); }
  enrPal(n) { return this.optClr(n) || ['⟦값:회색-2|글자⟧', '⟦값:회색-7|글자⟧']; }
  // 수업 시간 = 이 수강이 다니는 시간표 줄(수강 시간이 비면 클래스 모든 시간) + 줄마다 앞으로 수업 날짜 3개
  enrSlotEm(r) {
    const L = this.enrSlotsOf(r.c0), sel = (r.slots || []).map((x) => x.timetable_id), all = !sel.length, D = ['일', '월', '화', '수', '목', '금', '토'], T = this.today(), pk = this.rowKey(r);
    const next = (x) => { const di = D.indexOf(x.day); if (di < 0) return []; const o = [], d = new Date(T + 'T00:00:00'); for (let i = 0; i < 60 && o.length < 3; i++) { if (d.getDay() === di) { const s = d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0'); if (!x.to || s.replace(/\./g, '-') <= String(x.to).replace(/\./g, '-')) o.push(s); } d.setDate(d.getDate() + 1); } return o; };
    const rows = L.map((x) => ({ k: x.k, t: x.day + ' ' + (x.s || '') + '–' + (x.e || ''), room: x.room || '', on: all || sel.includes(x.k), nx: next(x) }));
    return { id: 'enrslot', pk, t: '수업시간', unit: '줄', kinds: ['list'], rows: () => rows, key: (x) => x.k, none: '이 클래스에는 아직 시간표가 없습니다', note: '수강 시간을 바꾸는 곳 = 수강학생 표의 줄 메뉴(수강 시간 고르기). 비어 있으면 클래스의 모든 시간입니다.',
      line: (x) => { const C = x.on ? this.enrPal('초록') : this.enrPal('회색'); return { t: x.t, s: (x.room || '강의실 미정') + (x.nx.length ? ' · 다음 ' + x.nx[0].slice(5) : ''), b: x.on ? '다님' : '다니지 않음', bBg: C[0], bInk: C[1], dot: C[1] }; },
      detail: (x) => [['클래스', r.c0], ['시간', x.t], ['강의실', x.room || '미정'], ['이 수강', x.on ? (all ? '다님(클래스 모든 시간)' : '다님(고른 시간)') : '다니지 않음'], ['앞으로 수업', x.nx.length ? x.nx.join(' · ') : '없음']], perm: { add: false, edit: false } };
  }
  // 휴원 = 수강 단위 기간 여러 건(서버 enrollment_pauses — 수강 줄 보류는 없음, 판 68). 휴원 추가 · 삭제 = 원장·실장(서버 답 #4), 겹침 · 거꾸로는 서버 문구 그대로 거절
  enrCanWrite() { let ro = '원장'; try { ro = window.hadaRole ? window.hadaRole.role() : ((localStorage.getItem('hada-v3-role') || '').trim() || '원장'); } catch (e) { ro = '원장'; } return ['원장', '실장', '관리자'].indexOf(ro) >= 0; }
  enrPauseList(r) { const k = this.rowKey(r), P = ((this.enrStore().lx || {}).pause || {})[k] || ((this.state.lx || {}).pause || {})[k] || []; return Array.isArray(P) ? P : []; }   /* 휴원 원본 = 공용 저장 hada-v3-enr lx.pause[수강 열쇠](enrAll · 학생 화면 · 클래스 등록이 같은 것을 읽음) — 옛 화면 판 lx.pause는 읽기만 */
  enrPauseSave(r, L) { const S = this.enrStore(), X = Object.assign({}, S.lx || {}); X.pause = Object.assign({}, X.pause || {}); if (L.length) X.pause[this.rowKey(r)] = L; else delete X.pause[this.rowKey(r)]; try { localStorage.setItem('hada-v3-enr', JSON.stringify(Object.assign({}, S, { lx: X }))); } catch (e) { } this.setState({ pzRev: (this.state.pzRev || 0) + 1 }); }
  enrPauseAddDecl(r) {   /* 창 틀 = 공용 shared-win-lib winPause(학생 메뉴도 같은 창) — 여기는 읽기 값 + 저장만 */
    return this.winPause({ nm: r.name, cls: r.c0, today: this.today(), can: this.enrCanWrite(), list: this.enrPauseList(r), save: (z) => { this.enrPauseSave(r, this.enrPauseList(r).concat([{ k: 'p' + Date.now().toString(36), from: z.from, to: z.to, why: z.why }])); return { ok: 1, fail: [] }; } });
  }
  enrPauseDelDecl(r, p) {
    return (v) => ({ title: '휴원 삭제 · ' + r.name, okT: '삭제', okOff: '', fields: [{ id: 'why', label: '이유(선택)', kind: 'text', v: v.why === undefined ? '' : v.why }],
      lnT: '이 일이 일으키는 것', lines: [{ t: this.enrDot(p.from) + ' ~ ' + (p.to ? this.enrDot(p.to) : '복귀 미정') + ' 휴원 줄이 휴지통으로 갑니다', dot: '⟦값:빨강-5|글자⟧' }, { t: '휴지통에서 되살릴 수 있고 영구 삭제는 원장만 합니다', dot: '⟦값:파랑-4|글자⟧' }, { t: '그 기간은 다시 정상 수강으로 봅니다', dot: '⟦값:파랑-4|글자⟧' }], resultT: '휴원을 삭제했습니다',
      ok: () => { this.enrPauseSave(r, this.enrPauseList(r).filter((x) => x.k !== p.k)); return { ok: 1, fail: [] }; } });
  }
  enrPauseEm(r) {
    const can = this.enrCanWrite(), rows = this.enrPauseList(r).map((p) => Object.assign({}, p, { now: p.from <= this.today() && (!p.to || p.to > this.today()) }));
    return { id: 'enrpause', pk: this.rowKey(r), t: '휴원', unit: '건', kinds: ['list'], rows: () => rows, key: (x) => x.k, none: '휴원 기록이 없습니다', note: '휴원은 아래 + 휴원 시작에서 만듭니다. 휴원 추가·삭제는 원장·실장만 합니다.',
      line: (x) => { const C = x.now ? this.enrPal('갈색') : this.enrPal('회색'); return { t: (x.from ? this.enrDot(x.from) : '시작일 미정') + ' ~ ' + (x.to ? this.enrDot(x.to) : '복귀 미정'), s: '휴원' + (x.why ? ' · ' + x.why : ''), b: x.now ? '지금 휴원 중' : '종료', bBg: C[0], bInk: C[1], dot: C[1] }; },
      detail: (x) => [['학생', r.name], ['클래스', r.c0], ['시작', x.from ? this.enrDot(x.from) : '미정'], ['복귀', x.to ? this.enrDot(x.to) : '미정'], ['이유', x.why || '-']],
      acts: (x) => (!can ? [] : [{ t: '휴원 삭제', go: () => this.openConfirm(this.enrPauseDelDecl(r, x), '휴원 삭제') }]),
      add: can ? { t: '휴원 시작', confirm: this.enrPauseAddDecl(r) } : undefined, perm: { add: can, edit: false } };
  }
  // 진도/학습 = 이 수강(학생 × 클래스)의 진도 줄: 그 클래스의 반 교재마다 하나(서버 class_books → progresses 자동 생성, 옛 진도 값은 안 따라옴) + 이 학생만의 예외 줄. 줄을 누르면 최근 학습기록(학습기록의 나간 단원). 위치 수정·상태 바꾸기는 진도 화면(읽기 전용 탭)
  enrProgEm(r) {
    const P = this.cbProgRows().filter((x) => x.name === r.c0 && (!x.stu || x.stu === r.name)), g = (a, n) => this.calCol('slogstd', a, n), RC = this.calLxRows('slogstd').filter((a) => g(a, '학생') === r.name && g(a, '수업') === r.c0);   /* 학습기록 줄은 칸 이름으로(card-lib SCRC slogstd) */
    const CL = { '진행 중': '초록', '다음': '파랑', '종료': '회색', '완료': '회색', '사용 안 함': '노랑' }, pct = (x) => Math.round((Number(x.rate) || 0) * 100) + '%';
    const recs = (x) => RC.filter((a) => g(a, '교재') === x.book).sort((a, b) => String(g(b, '날짜')).localeCompare(String(g(a, '날짜'))));
    return { id: 'enrprog', pk: this.rowKey(r), t: '진도', unit: '건', kinds: ['list'], rows: () => P, key: (x) => x.book + '|' + (x.stu || ''), none: '이 클래스에는 반 교재가 없습니다 — 클래스의 교재 칸에서 정합니다', note: '반 교재마다 진도가 \'다음\'으로 저절로 생깁니다(이 등록 이전의 진도 값은 따라오지 않습니다). 위치 · 상태는 진도 화면에서 고칩니다.',
      line: (x) => { const C = this.enrPal(CL[x.status] || '회색'), n = recs(x).length; return { t: x.book + (x.stu ? ' (이 학생만)' : ''), s: (x.unit ? x.unit + ' · ' : '') + pct(x) + (n ? ' · 학습기록 ' + n : ''), b: x.status, bBg: C[0], bInk: C[1], dot: C[1] }; },
      detail: (x) => [['학생', r.name], ['클래스', r.c0], ['교재', x.book], ['상태', x.status], ['지금 위치', x.unit || '시작 전'], ['진도율', pct(x)]].concat(recs(x).slice(0, 3).map((a, i) => ['학습기록 ' + (i + 1), this.enrDot(g(a, '날짜')) + ' · ' + (g(a, '나간 단원') || '위치 없음')])), perm: { add: false, edit: false } };
  }
  // 이력 = 같은 학생의 수강 줄들을 날짜순으로(등록 · 종료 · 예정), 한 반을 끝내고 3일 안에 다른 반을 시작하면 '반 이동'
  // 수강료 탭(재무 부록 B · 총괄 261212): 이 수강(학생 + 클래스)의 달별 청구 줄을 읽기만 함 — 원본은 재무 › 청구서(hada-v3-bill). 서버 연결 때 = feeMonths 줄(수강id|달). 머리 단추 = 재무 화면 이동만(발송 없음)
  enrFeeEm(r) {
    const mine = (x) => x.name === r.name && x.cls === r.c0, L = this.billAll().filter(mine).sort((a, b) => String(b.mon).localeCompare(String(a.mon)));   /* 청구 읽기 · 상태 이름 · 미납 = 공용 bill-lib(재무 · 홈과 같은 계산) */
    const W = (v) => Number(v || 0).toLocaleString('ko-KR') + '원', LB = (b) => this.billStView(b.st), due = this.billUnpaidList().filter(mine).reduce((a, x) => a + this.billLeft(x), 0);
    return { id: 'enrfee', pk: this.rowKey(r), t: '수강료', unit: '건', kinds: ['list'], rows: () => L, key: (x) => x.id || x.mon, none: '이 수강의 수강료 청구가 없습니다', note: '달별 청구를 읽는 창입니다 — 미납 ' + W(due) + ' · 원본 = 재무 › 청구서.',
      line: (x) => { const C = this.enrPal(LB(x) === '완납' ? '초록' : LB(x) === '미납' ? '노랑' : '회색'); return { t: x.mon, s: W(x.amt) + (x.paid ? ' · 결제 ' + x.paid : ''), b: LB(x), bBg: C[0], bInk: C[1], dot: C[1] }; },
      detail: (x) => [['달', x.mon], ['클래스', x.cls], ['청구액', W(x.amt)], ['상태', LB(x)], ['결제일', x.paid || '—']], perm: { add: false, edit: false } };
  }
  enrFeeActs(r) { const SF = ['원장', '실장'], go = (id, ss) => () => { if (typeof window !== 'undefined' && window.hadaGo) window.hadaGo(id, 9, ss, {}, r.name || ''); else this.flash('재무 화면에서 엽니다'); };
    return [{ id: 'fin-fee', label: '수강료 보기', tier: 'primary', when: true, who: SF, at: 'page', go: go('feestd', 0) }, { id: 'fin-pay', label: '결제 보기', tier: 'secondary', when: true, who: SF, at: 'page', go: go('paystd', 2) }]; }
  enrHistEm(r) {
    const R = this.plData().filter((x) => x.name === r.name), E = [], used = {}, gap = (a, b) => Math.abs((new Date(String(b).replace(/\./g, '-')) - new Date(String(a).replace(/\./g, '-'))) / 86400000);
    R.forEach((a, i) => { if (!a.c2 || !a.c1) return; R.forEach((b, j) => { if (i !== j && b.c1 && b.c0 !== a.c0 && !used['e' + i] && !used['s' + j] && gap(a.c2, b.c1) <= 3) { used['e' + i] = 1; used['s' + j] = 1; E.push({ k: 'mv' + i + '-' + j, at: this.enrDot(b.c1), kind: '반 이동', t: a.c0 + ' → ' + b.c0 + '(반 이동으로 보임)' }); } }); });
    R.forEach((a, i) => { if (!a.c1) E.push({ k: 'w' + i, at: '', kind: '예정', t: a.c0 }); else if (!used['s' + i]) E.push({ k: 's' + i, at: this.enrDot(a.c1), kind: '등록', t: a.c0 }); if (a.c2 && !used['e' + i]) E.push({ k: 'e' + i, at: this.enrDot(a.c2), kind: this.ENR().end, t: a.c0 }); this.enrPauseList(a).forEach((p, j) => { if (p && p.from) E.push({ k: 'p' + i + '-' + j, at: this.enrDot(p.from), kind: '휴원', t: a.c0 + ' · ' + (p.to ? this.enrDot(p.to) + ' 복귀' : '복귀 미정') }); }); });   /* 휴원 기간도 이력 줄로(6-2 — 휴원 탭 없이 이력에서 봄) */
    E.sort((x, y) => (y.at || '9999').localeCompare(x.at || '9999'));
    const CL = { '등록': '초록', [this.ENR().end]: '회색', '반 이동': '파랑', '예정': '노랑', '휴원': '갈색' };
    return { id: 'enrhist', pk: this.rowKey(r), t: '수강 이력', unit: '건', kinds: ['list'], rows: () => E, key: (x) => x.k, none: '수강 이력이 없습니다', note: '이 학생의 모든 수강 줄에서 계산합니다. 이력의 원본은 이 표(수강 시작일 · 수강 종료일)입니다.',
      line: (x) => { const C = this.enrPal(CL[x.kind] || '회색'); return { t: x.t, s: x.at || '날짜 미정', b: x.kind, bBg: C[0], bInk: C[1], dot: C[1] }; },
      detail: (x) => [['학생', r.name], ['종류', x.kind], ['클래스', x.t], ['날짜', x.at || '미정']], perm: { add: false, edit: false } };
  }
  // ── 수강 추가 중형 창 = 학생 › 수강 탭 '+ 추가'가 건너와 여는 창(enrGo add · 서버 모드 srv-stu). 수강학생 표에는 입구 없음(대표 261221 결정 수강등록-입구-하나). 학생 · 클래스 · 수강 시작일 · 수강 시간 + 정원 n/m · 클래스 시간표 · 학생 기존 수업 겹침 미리보기. 저장은 ndSave와 같은 줄(lx.bx)을 씀
  enrAddDecl() {
    const T = this.today(), hm = (t) => String(t || '').slice(0, 5), stus = () => this.stuIdx().map((x) => x.v), clss = () => Object.keys(this.clsNames());
    return (v) => {
      const SL = stus(), CL = clss(), stu = v.stu === undefined ? (SL[0] || '') : v.stu, cls = v.cls === undefined ? (CL[0] || '') : v.cls, cp = cls ? this.enrCap(cls) : null, full = !!(cp && cp.cap && cp.n >= cp.cap), day = v.day === undefined ? T : v.day,
        tt = cls ? this.enrSlotsOf(cls) : [], allK = tt.map((x) => x.k), pickK = v.slots === undefined ? allK : String(v.slots).split(',').filter((k) => allK.includes(k)), sel = tt.filter((x) => pickK.includes(x.k)),
        lab = (x) => (x.day || '') + ' ' + hm(x.s) + '–' + hm(x.e) + (x.room ? ' · ' + x.room : ''), busy = stu && cls ? this.plData().find((x) => !x.draft && x.name === stu && this.clsK0(x.c0) === cls && x.status !== this.ENR().end) : null, clash = [];
      if (stu && cls) this.plData().filter((x) => !x.draft && x.name === stu && this.clsK0(x.c0) !== cls && x.status !== this.ENR().end).forEach((e) => this.enrSlotsOf(e.c0).forEach((y) => sel.forEach((x) => { if (y.day === x.day && hm(x.s) < hm(y.e) && hm(y.s) < hm(x.e)) clash.push(x.day + ' ' + hm(x.s) + '–' + hm(x.e) + ' · 지금 다니는 ' + this.clsNm(this.clsK0(e.c0)) + ' ' + hm(y.s) + '–' + hm(y.e) + '와 겹침'); } )));
      const lines = [{ t: cls ? (full ? '정원이 찼습니다(' + cp.n + '/' + cp.cap + '명) — 예정으로 저장, 자리가 나면 수강 시작' : '정원 ' + (cp ? cp.n : 0) + ' → ' + ((cp ? cp.n : 0) + 1) + (cp && cp.cap ? ' / ' + cp.cap + '명' : '')) : '클래스를 고르면 정원이 보입니다', dot: full ? '⟦값:빨강-5|글자⟧' : this.OPTPAL0()[5][5] }]
        .concat(sel.length ? sel.map((x) => ({ t: lab(x), s: '이 클래스 시간표', dot: '⟦값:파랑-4|글자⟧' })) : (cls ? [{ t: '이 클래스에는 아직 시간표가 없습니다', dot: this.OPTPAL0()[4][5] }] : [])).concat(clash.map((t) => ({ t, dot: '⟦값:빨강-5|글자⟧' })))
        .concat([{ t: full ? '수강 시작일 비움 · 예정' : (day || T).replace(/-/g, '.') + '부터 수강 중' }]);
      return { title: '수강 추가', okT: full ? '예정으로 저장' : '등록',
        okOff: !stu ? '학생을 골라 주세요' : !cls ? '클래스를 골라 주세요' : busy ? stu + '은(는) 이미 ' + this.clsNm(cls) + '에 ' + busy.status + '입니다' : tt.length && !sel.length ? '수강 시간을 하나 이상 골라 주세요' : !full && !day ? '수강 시작일을 정해 주세요' : '',
        fields: [{ id: 'stu', label: '학생', kind: 'sel', v: stu, opts: SL.map((n) => ({ v: n, t: n })) }, { id: 'cls', label: '클래스', kind: 'sel', v: cls, opts: CL.map((k) => ({ v: k, t: this.clsNm(k) })) }, { id: 'day', label: '수강 시작일', kind: 'date', v: day }]
          .concat(tt.length > 1 ? [{ id: 'slots', label: '수강 시간(기본 전체)', kind: 'multi', v: pickK.join(','), opts: tt.map((x) => ({ v: x.k, t: lab(x) })) }] : []),
        lnT: '이 일이 일으키는 것', lines, warn: clash.length ? '시간이 겹치는 수업이 있습니다 — 그래도 등록할 수 있습니다' : (stu && cls && !busy && this.srvOn && this.srvOn() && this.enrSrvDup(stu, cls, day, '').length ? '같은 반에 기간이 겹치는 수강이 이미 있습니다 — 그래도 등록할 수 있습니다' : ''), resultT: stu + ' · ' + (full ? '예정으로 저장했습니다' : '수강 추가했습니다'),
        ok: () => { const before = JSON.parse(JSON.stringify(this.state.lx || {})), LX = JSON.parse(JSON.stringify(this.state.lx || {})); LX.bx = LX.bx || []; let nm = stu + ' · ' + cls, k = 1; while (this.plData().some((r) => r.k0 === nm) || LX.bx.some((a) => a.name === nm)) { k++; nm = stu + ' · ' + cls + ' (' + k + ')'; }
          LX.bx.push({ name: nm, f: { '학생': stu, '클래스': cls, '수강 시작일': full ? '' : day, '퇴원일': '', fee: '', enrollment_slots: tt.length > 1 && sel.length < tt.length ? sel.map((x) => ({ timetable_id: x.k, valid_from: full ? '' : day, valid_to: '' })) : [] } });
          this.setState({ lx: LX }); this.notice(stu + ' · ' + this.clsNm(cls) + (full ? ' 예정으로 저장했습니다' : ' 등록을 저장했습니다'), before); return { ok: 1, fail: [] }; } };
    };
  }
  // ── 서버 쓰기 길(대표 261213 "다 추천대로"): op마다 어댑터 하나 — srvCall은 이 안에서만(tools/srv-rows.js). 인자 · 답 꼴은 서버 문서(docs/화면-창구-연결.md)가 오면 이 몸통만 고침.
  //   화면은 아직 수강목록(slice)을 읽지 않아 이 어댑터를 부르는 곳(등록 · 반 이동 · 고치기 단추)은 읽기 길과 함께 붙임 — 지금은 길과 중복 경고만 ──
  // op create · 표 enrollments(+ enrollment_slots: 시간표를 고른 것만, 안 고르면 저장 안 함). 서버 판 70 꼴: values = { student_id, class_id, starts_on?, ends_on? } · 슬롯 { enrollment_id:'$e', timetable_id, valid_from?, valid_to? }
  enrSrvCreate(v) {
    const IT = [{ t: 'enrollments', as: 'e', values: { student_id: v.sid, class_id: v.cid, starts_on: v.from } }];
    (v.slots || []).forEach((x) => IT.push({ t: 'enrollment_slots', values: { enrollment_id: '$e', timetable_id: x.tid } }));   /* valid_from 비움 = 등록 기간 그대로(문서 5-2) */
    return this.srvCall({ op: 'create', items: IT });
  }
  // op moveClass · 표 enrollments(옛 수강 닫고 새로). 서버 판 70 꼴: { op, enrollment, class, date } → { ok, id }
  enrSrvMove(v) { return this.srvCall(Object.assign({ op: 'moveClass', enrollment: v.eid, class: v.cid, date: v.day }, v.copy ? { copySlots: true } : {})); }   /* copySlots = 판 93: 켜면 같은 거래에서 수강 시간을 새 클래스 같은 요일 시간표로 이어 줌(답 slots { copied, skipped: [{ weekday, start, why }] }), 휴원은 안 옮김 */
  // 중복 수강: 같은 학생 · 같은 반 · 기간이 겹치는 수강 줄(서버가 안 막아서 화면이 경고). from · to = 'YYYY-MM-DD'(to 비면 열려 있음)
  enrSrvDup(stu, cls, from, to) {
    const dd = (x) => String(x || '').replace(/\./g, '-'), a = dd(from), b = dd(to);
    return this.plData().filter((x) => !x.draft && x.name === stu && x.status !== this.ENR().end && (x.c0 === cls || this.clsK0(x.c0) === cls) && (!b || !dd(x.c1) || dd(x.c1) <= b) && (!a || !dd(x.c2) || dd(x.c2) >= a));
  }
  // ── 서버 읽기 · 쓰기(대표 261213 "다 추천대로", 서버 판 70): 줄 = 서버 보기 '수강목록'(학생 · 클래스 · 시작 · 수강료 · 시간 · 상태 · 퇴원사유, 줄 row = 수강 id). 수강료 · 상태 · 시간은 서버 계산 — 읽기만. 종료일 칸은 목록에 없어 종료 = ends_on 칸 edit ──
  srvSlice() { return '수강목록'; }
  srvWatch() { return /^(enrollments|enrollment_slots|enrollment_pauses|classes|students)/; }
  plPerm() { return { make: { v: '불가', why: '수강 추가는 학생 › 수강 탭에서 합니다' } }; }   /* 수강 추가 입구 = 학생 한 곳(대표 261221) — 이 표는 보기 · 수강 보조창 열기만 */
  srcDataSrv() {
    const EC = {}, R = this.srvRows0().map((x) => { const C = x.cells || {}, T = (k) => this.srvT(C[k]), k0 = 'srv:' + x.row; EC[k0] = C;
      return { k0, name: T('학생'), status: T('상태'), x: { slots: [] }, f: { '클래스': T('클래스'), '수강 시작일': this.srvYmd(T('시작')) || T('시작'), '수강 종료일': '', '수강 시간': T('시간'), '수강 종료 사유': T('퇴원사유'), '수강 등록일시': T('등록일시') } }; });
    this._srvEC = EC; return R;
  }
  // 학생 · 클래스 고르는 목록(등록 · 반 이동): 서버 보기 '학생목록' · '클래스목록'의 줄 row = id
  enrSrvLoadX() {
    const nm = (rows, k) => (rows || []).map((x) => ({ v: String(x.row), t: this.srvT((x.cells || {})[k]) })).filter((x) => x.t);
    return Promise.all([this.srvCall({ op: 'slice', name: '학생목록' }), this.srvCall({ op: 'slice', name: '클래스목록' }), this.srvCall({ op: 'slice', name: '시간표목록' })]).then((A) => {
      if (A[0] && A[0].ok) this._srvSt = nm(A[0].rows, '이름'); if (A[1] && A[1].ok) this._srvCl = nm(A[1].rows, '이름');
      /* 시간표목록(서버 문서 5-2 · 판 70): 줄 row = 시간표 id(enrollment_slots.timetable_id), 클래스id · 요일 · 시작 · 끝 · 적용끝 */
      if (A[2] && A[2].ok) this._srvTt = (A[2].rows || []).map((x) => { const C = x.cells || {}; return { k: String(x.row), cid: String((C['클래스id'] || {}).v == null ? '' : C['클래스id'].v), day: this.srvT(C['요일']), s: this.srvT(C['시작']), e: this.srvT(C['끝']), to: this.srvYmd(this.srvT(C['적용끝'])) || '' }; }); this.setState({ srvRows: (this.state.srvRows || []).slice() }); }, () => null);
  }
  // 줄 고치기 → 서버 칸 edit: 종료일 = ends_on(expect null) · 시작일 · 퇴원사유 = 목록이 준 칸(src). 수강 시간 바꾸기 · 예정으로 두기는 아직 서버에 안 보냄
  enrSrvPatch(r, patch, msg) {
    if (!this.enrCanWrite()) { this.notice('수강 시작 · 종료는 원장 · 실장만 합니다'); return { ok: 0, fail: ['권한'] }; }
    const k = this.rowKey(r), id = String(k).slice(4), C = (this._srvEC || {})[k] || {}, J = [];
    if ('c2' in patch) J.push({ c: { src: { t: 'enrollments', id, c: 'ends_on' }, v: null }, col: '수강 종료일', val: this.srvYmd(patch.c2) });
    if ('c1' in patch) { if (!C['시작'] || !C['시작'].src) { this.notice('수강 시작일 칸을 서버에서 받지 못했습니다'); return { ok: 0, fail: ['칸'] }; } J.push({ c: C['시작'], col: '수강 시작일', val: patch.c1 ? this.srvYmd(patch.c1) : null }); }   /* 예정 = 시작일 비움(서버 문서 5: starts_on 비면 예정) → edit null */
    if ('c4' in patch) { if (!C['퇴원사유'] || !C['퇴원사유'].src) { this.notice('수강 종료 사유 칸을 서버에서 받지 못했습니다'); return { ok: 0, fail: ['칸'] }; } J.push({ c: C['퇴원사유'], col: '수강 종료 사유', val: patch.c4 || null }); }
    /* 수강 시간: 연결 줄이 없는 수강(= 클래스 모든 시간)에서 일부만 고르면 enrollment_slots create. 연결 줄이 이미 있으면 옛 줄 id · 시간표 id를 읽는 보기가 없어(수강목록 시간 = 글자뿐) 인자 확인 필요 — 줄 옮기기(옛 줄 valid_to = 전날 edit → 새 줄 valid_from = 그날 create)는 그 보기가 생긴 뒤 */
    if (patch.slots) {
      if (this.srvT(C['시간'])) { this.notice('이미 시간을 고른 수강의 시간 바꾸기는 아직 서버에 보내지 않습니다(인자 확인 필요)'); return { ok: 0, fail: ['시간'] }; }
      if (!patch.slots.length) return { ok: 1, fail: [] };
      const IT = patch.slots.map((x) => ({ t: 'enrollment_slots', values: { enrollment_id: id, timetable_id: x.timetable_id } }));
      this.srvSeq([() => this.srvCall({ op: 'create', items: IT })], msg); return { ok: 1, fail: [] };
    }
    if (!J.length) return { ok: 1, fail: [] };
    this.srvEdits(J, msg); return { ok: 1, fail: [] };
  }
  // 수강 추가(+ 추가): 학생 · 클래스 · 시작일(비우면 예정) → create enrollments. 수강 시간(enrollment_slots) 고르기는 서버 시간표 보기를 받는 다음 판
  enrSrvAddDecl() {
    const T = this.today(), CL = this._srvCl || [], SL = this._srvSt || [];
    return (v) => { const sid = v.stu === undefined ? ((SL[0] || {}).v || '') : v.stu, cid = v.cls === undefined ? ((CL[0] || {}).v || '') : v.cls, day = v.day === undefined ? T : v.day, sn = (SL.find((x) => x.v === sid) || {}).t || '', cn = (CL.find((x) => x.v === cid) || {}).t || '', dup = sn && cn ? this.enrSrvDup(sn, cn, day, '') : [];
      const tt = (this._srvTt || []).filter((x) => x.cid === cid && !(x.to && x.to < T)), allK = tt.map((x) => x.k), pickK = v.slots === undefined ? allK : String(v.slots).split(',').filter((k) => allK.includes(k)), part = tt.length > 1 && pickK.length > 0 && pickK.length < tt.length, lab = (x) => x.day + ' ' + x.s + '–' + x.e;
      return { title: '수강 추가', okT: '등록', okOff: !this.enrCanWrite() ? '수강 추가는 원장 · 실장만 합니다' : !SL.length || !CL.length ? '학생 · 클래스 목록을 서버에서 받지 못했습니다' : !sid ? '학생을 골라 주세요' : !cid ? '클래스를 골라 주세요' : '',
        fields: [{ id: 'stu', label: '학생', kind: 'sel', v: sid, opts: SL.map((x) => ({ v: x.v, t: x.t })) }, { id: 'cls', label: '클래스', kind: 'sel', v: cid, opts: CL.map((x) => ({ v: x.v, t: x.t })) }, { id: 'day', label: '수강 시작일(비우면 예정)', kind: 'date', v: day }].concat(tt.length > 1 ? [{ id: 'slots', label: '수강 시간(기본 전체)', kind: 'multi', v: pickK.join(','), opts: tt.map((x) => ({ v: x.k, t: lab(x) })) }] : []),
        lnT: '이 일이 일으키는 것', lines: [{ t: day ? day.replace(/-/g, '.') + '부터 수강' : '수강 시작일 비움 · 예정' }, { t: part ? '수강 시간: ' + tt.filter((x) => pickK.includes(x.k)).map(lab).join(' · ') : '수강 시간은 정하지 않음 — 클래스 모든 시간', dot: '⟦값:파랑-4|글자⟧' }], warn: dup.length ? '같은 반에 기간이 겹치는 수강이 이미 있습니다 — 그래도 등록할 수 있습니다' : '', resultT: sn + ' · 수강 추가를 보냈습니다',
        ok: () => { this.srvSeq([() => this.enrSrvCreate({ sid, cid, from: day || undefined, slots: part ? pickK.map((k) => ({ tid: k })) : [] })], sn + ' · ' + cn + ' 수강 추가했습니다'); return { ok: 1, fail: [] }; } }; };
  }
  // 반 이동: { op:'moveClass', enrollment, class, date } — 옛 수강을 이동일에 닫고 새 반 수강을 이어서 만듦(서버)
  enrSrvMoveDecl(r) {
    const T = this.today(), CL = (this._srvCl || []).filter((x) => x.t !== r.c0), id = String(this.rowKey(r)).slice(4);
    return (v) => { const cid = v.cls === undefined ? ((CL[0] || {}).v || '') : v.cls, day = v.day === undefined ? T : v.day, cp = v.copy === undefined ? '' : v.copy, cn = (CL.find((x) => x.v === cid) || {}).t || '';
      return { title: '반 이동 · ' + r.name, okT: '반 이동', okOff: !cid ? '옮길 클래스를 골라 주세요' : !day ? '이동일을 정해 주세요' : '', fields: [{ id: 'cls', label: '옮길 클래스', kind: 'pick', ph: '클래스 고르기', phSearch: '클래스 · 과목 · 강사로 찾기', v: cid, recent: 'hada-v3-recent-cls', opts: [{ v: '__cur', t: r.c0, dim: true, right: '지금 반', tip: r.name + '은(는) 지금 이 반을 수강 중입니다 — 다른 반을 고르세요' }].concat(CL.map((x) => ({ v: x.v, t: x.t }))) }, { id: 'day', label: '이동일', kind: 'date', v: day }, { id: 'copy', label: '수강 시간도 같은 요일 시간표로 이어 주기', kind: 'check', v: cp }],
        lnT: '이 일이 일으키는 것', lines: [{ t: r.c0 + ' 수강을 닫고 ' + cn + ' 수강을 ' + (day || '').replace(/-/g, '.') + '부터 이어 만듭니다' }, { t: '거절되면 서버가 준 문구를 그대로 알려 드립니다', dot: '⟦값:파랑-4|글자⟧' }], warn: '수강 시간 · 휴원 기록은 새 수강으로 옮겨지지 않습니다 — 수강 시간은 아래 선택 칸을 켜면 같은 요일 시간표로 이어 주고, 휴원은 옮기지 않습니다(대표 261214 02·D)', resultT: '반 이동을 보냈습니다',
        ok: () => { this.srvSeq([() => this.enrSrvMove({ eid: id, cid, day, copy: cp === '1' })], r.name + ' · ' + r.c0 + ' → ' + cn + ' 반 이동을 저장했습니다', (res) => { const sl = res && (res.slots || (res.data && res.data.slots)), sk = (sl && sl.skipped) || []; if (sk.length) this.notice('수강 시간 ' + sk.length + '줄은 이어지지 않았습니다 · ' + sk.map((q) => q.weekday + ' ' + q.start + '(' + q.why + ')').join(', ')); }); return { ok: 1, fail: [] }; } }; };
  }
  // 단추 목록(누가 보이는지): 수강 시작 · 수강 종료 · 반 이동 · + 추가(수강 추가) = 원장 · 실장(관리자) — 강사 · 조교는 읽기만
  enrSrvBtns(r, base) {
    const can = this.enrCanWrite(), why = '원장 · 실장만 합니다', L = base.map((b) => (can ? b : Object.assign({}, b, { off: b.off || why, confirm: b.confirm })));
    if (r.status === this.ENR().on || r.status === this.ENR().plan) L.push({ id: 'move', t: '반 이동', tone: 'plain', off: can ? ((this._srvCl || []).length > 1 ? undefined : '옮길 클래스 목록을 서버에서 받지 못했습니다') : why, confirm: this.enrSrvMoveDecl(r) });
    return L;
  }
  static { this.srvWrap({ srcData0() { return this.srcDataSrv(); }, plPerm() { const can = this.enrCanWrite(); return { make: { v: '불가', why: '수강 추가는 학생 › 수강 탭에서 합니다' }, edit: { v: '불가', why: '수강 시작 · 종료 · 반 이동은 줄 메뉴 · 보조창 단추로 합니다(수강료 · 상태 · 시간은 서버 계산)' }, trash: { v: '불가', why: '수강 줄은 지우지 않습니다 — 수강 종료로 닫습니다' }, trashKind: 'none' }; },
    srvLoad(o) { return o.call(this).then((r) => (r && r.ok ? this.enrSrvLoadX().then(() => r) : r)); },
    plPost(o, r) { const q = o.call(this, r); q.status = r.status || q.status; q.c4 = r.c4 || ''; q.wait = q.status === this.ENR().plan && !r.c1; q.c3 = (q.wait ? '시작일 미정' + (r.c3 ? ' · ' + r.c3 : '') : r.c3 || ''); q.c5 = q.status; return q; },
    plRowMenu(o, r, go) { if (!this.enrCanWrite()) return []; const hasSl = !!this.srvT(((this._srvEC || {})[this.rowKey(r)] || {})['시간']), L = o.call(this, r, go).filter((m) => !(hasSl && /^수강 시간/.test(m.label || '')));   /* 이미 고른 시간이 있으면 줄 id를 읽을 길이 없어 시간 메뉴는 감춤(인자 확인 필요) */ if (r.status === this.ENR().on || r.status === this.ENR().plan) L.push({ label: '반 이동', sub: '옛 수강을 닫고 다른 반으로 이어 감', d: 'M5 12h14M12 5l7 7-7 7', sep: false, ink: '⟦값:회색-9|글자⟧', pick: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ mm: null }); this.openConfirm(this.enrSrvMoveDecl(r), '반 이동'); } }); return L; },
    enrSlotsOf(o, cls) { const ci = ((this._srvCl || []).find((x) => x.t === cls) || {}).v; return (this._srvTt || []).filter((x) => x.cid === ci && !(x.to && x.to < this.today())); }, enrPatch(o, r, patch, msg) { return this.enrSrvPatch(r, patch, msg); }, enrBtns(o, r) { return this.enrSrvBtns(r, o.call(this, r)); }, enrAddDecl() { return this.enrSrvAddDecl(); },
    renderVals(o) { return this.srvEmpty(o.call(this)); } }); }
  plExtra(r) { return { pv: { t: '이 등록이 일으키는 것', lines: this.enrImpact(r).map((x) => ({ t: x.k + ' · ' + x.v, s: x.sub })), note: '저장 전에 바뀌는 것을 미리 보여 줍니다' }, btns: this.enrBtns(r) }; }   // 공용 plBlocks 훅(기본 정보는 공용이 만듦)
  // ── 6-2 클래스 › 수강학생(대표 261221 메뉴-탭 초안): 보조창 = 개별 페이지 = 정보 · 시간 · 이력(진도교재 탭은 6-6). 단추 = 정보 탭 아래 단추 줄 그대로(휴원 · 복귀 · 반 이동 · 종료, enrBtns). 처음 순서 = 클래스 → 이름. 조건 칩 '시간 없음'. 빈 보조창 = 할 일 도우미 ──
  enrSubjOf(cls) { const t = Date.now(); if (!this._enrSj || t - this._enrSj.t > 400) { const M = {}; try { (this.calLxRows('clsstd') || []).forEach((a) => { if (a && a.name) M[a.name] = a.subj || ''; }); } catch (e) { } this._enrSj = { t, M }; } return this._enrSj.M[cls] || ''; }
  plSort(D) { const s = (v) => String(v || ''); return D.slice().sort((a, b) => (!!a.draft - !!b.draft) || s(a.c0).localeCompare(s(b.c0), 'ko') || s(a.name).localeCompare(s(b.name), 'ko')); }
  plCond() { return [{ id: 'notime', label: '시간 없음', test: (r) => r.status !== this.ENR().end && String(r.c3 || '').indexOf('시간 없음') >= 0 }]; }
  enrPauseNow(r) { const T = this.today(), d = (v) => String(v || '').replace(/[./]/g, '-').slice(0, 10); return this.enrPauseList(r).find((p) => p && d(p.from) && d(p.from) <= T && (!d(p.to) || d(p.to) >= T)) || null; }
  enrBackDecl(r) { const cur = this.enrPauseNow(r);   /* 복귀 = 공용 창 winBack — 지금 휴원 줄의 복귀 예정일을 이 날로 채움 */
    return this.winBack({ nm: r.name, today: this.today(), can: this.enrCanWrite(), enrolls: cur ? [{ k: this.rowKey(r), t: r.c0, from: cur.from }] : [], enr0: this.rowKey(r), save: (z) => { if (!cur) return { ok: 0, fail: ['휴원 중이 아닙니다'] }; this.enrPauseSave(r, this.enrPauseList(r).map((p) => (p.k === cur.k ? Object.assign({}, p, { to: z.day }) : p))); return { ok: 1, fail: [] }; } }); }
  plAsideX() { const d7 = (v) => { const d = String(v || '').replace(/[./]/g, '-').slice(0, 10); if (!d) return false; const n = Math.round((new Date(d + 'T00:00:00') - new Date(this.today() + 'T00:00:00')) / 86400000); return n >= 0 && n <= 7; };
    return { ntabs: ['시간', '이력'], ntEm: (r, tab) => (tab === '시간' ? Object.assign(this.enrSlotEm(r), { t: '시간' }) : tab === '이력' ? this.enrHistEm(r) : null),
      help: [
        { t: '시간 없음', test: (r) => r.status !== this.ENR().end && String(r.c3 || '').indexOf('시간 없음') >= 0, sub: (r) => r.c0 },
        { t: '곧 끝남', test: (r) => r.status === this.ENR().on && d7(r.c2), sub: (r) => this.enrDot(r.c2) },
        { t: '휴원 중', test: (r) => r.c6 === this.ENR().pause, sub: (r) => { const p = this.enrPauseNow(r); return p && p.to ? '복귀 ' + this.enrDot(p.to) : '복귀 미정'; } }] }; }
  enrFlush() {
    const X = this.state.lx || {}; if (!Object.keys(X.ed || {}).length && !(X.dup || []).length && !(X.add || []).length && !Object.keys(X.del || {}).length) return;
    const S = this.enrStore(), SX = S.lx || {}, seen = {}, bx = this.plData().map((r) => { let k = r.k0 || ''; if (!k || seen[k]) k = (r.name || '학생') + ' · ' + (r.c0 || '클래스') + ' · ' + Math.random().toString(36).slice(2, 6); seen[k] = 1;
      return { name: k, f: { '학생': r.name || '', '클래스': r.c0 ? this.clsK0(r.c0) : '', '수강 시작일': r.c1 || '', '퇴원일': r.c2 || '', '퇴원 사유': r.c2 ? (r.c4 || '') : '', enrollment_slots: r.slots || [] } }; });
    try { localStorage.setItem('hada-v3-enr', JSON.stringify({ lx: Object.assign({}, SX, { bx, ed: {}, del: {}, end: {}, dup: [] }) })); } catch (e) {}
    this.setState({ lx: Object.assign({}, X, { ed: {}, dup: [], add: [], del: {} }) });
  }
  noticeHook() { this.enrFlush(); return null; }   // 알림 직전 대기 저장 비움(공용 notice 훅)

  // ── 다른 화면에서 수강학생으로 건너옴(학생 화면 enrGo → 틀이 d.sync.enrGo로 부름, 메뉴 요청 261213): { name } = 그 학생 줄 보조창 열기 · { name, end } = 그 학생 수강 줄의 기존 종료 확인창 · { nw } = 기존 수강 추가 창(학생 칸 미리 채움). 새 단추 · 새 창 · 새 저장 없음 — 위 함수만 부름 ──
  enrGoTo(o) { o = o || {}; const nm = String(o.name || o.nw || ''), live = (r) => r.status === this.ENR().on || r.status === this.ENR().plan;
    if (o.nw || o.add) { this.openConfirm(this.enrAddDecl(), '수강 추가'); const pick = (L, t) => ((L || []).find((x) => x.t === t) || {}).v, V = {};   /* 서버 모드는 목록 값 = id라 이름으로 찾아 채움(없으면 이름 그대로) */
      if (nm) V.stu = this.srvOn && this.srvOn() ? pick(this._srvSt, nm) || nm : nm; if (o.cls) V.cls = this.srvOn && this.srvOn() ? pick(this._srvCl, o.cls) || o.cls : o.cls;
      if (nm || o.cls) this.setState({ cf: Object.assign({}, this.state.cf, { vals: Object.assign({}, (this.state.cf && this.state.cf.vals) || {}, V) }) }); return; }
    const ck = o.cls ? this.clsK0(o.cls) : '', me = (r) => !r.draft && r.name === nm && (!ck || this.clsK0(r.c0 || '') === ck);   /* 학생 + 클래스(있으면)로 그 수강 줄 — 같은 학생 여러 반 */
    const R = this.rows(), i0 = R.findIndex((r) => me(r) && live(r)), i = i0 >= 0 ? i0 : R.findIndex(me); if (i < 0) { this.flash(nm + (o.cls ? ' · ' + o.cls : '') + ' 수강 줄이 없습니다'); return; }
    this.setState({ row: i, none: false, aside: true, dtab: 0 });
    if (o.end) { const b = this.enrBtns(R[i]).find((x) => x.id === 'end'); if (b && b.confirm) this.openConfirm(b.confirm, b.t); else this.flash('이 수강은 이미 종료됐습니다'); } }
