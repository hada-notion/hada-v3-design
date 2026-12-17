  // ○공용창
  // ── 공용 창 묶음 나머지 넷(C-P51 · 기획 '차례 4' · 대표 261213): 상담 잡기 · 수강등록 · 보강 잡기 · 발송 확인 — 확인 창(confirm-lib asBtns · openConfirm) 선언을 만드는 부품 ──
  //   창 틀 = 확인 창 그대로(입력 칸 fields → 오른쪽 '이 일이 일으키는 것' lines → 경고 warn → 단추). 이 파일은 '선언 만들기'만: 저장 · 읽기는 부르는 쪽이 콜백으로 넘김(localStorage · 화면 상태를 직접 읽지 않음).
  //   명세 칸(spec-keys 등록): consultWin · enrollWin · makeupWin · sendCheckWin — 값 = 아래 각 메서드의 옵션 한 덩이. 화면은 this.winOpen('enroll', { nm: '예시 학생' })처럼 명세 값 + 그때그때 값을 합쳐 엶.
  //   메서드: winOpen(종류, 그때 값) · winConsult(o) · winEnroll(o) · winMakeup(o) · winSendCheck(o) · winLines(…). 앞 셋은 (입력 값) => 선언(입력 값이 바뀔 때마다 줄 · 경고 · 막기가 다시 계산됨), winSendCheck은 선언 객체.
  //   '엔진 큰 일'(이 부품이 안 하는 것): 서버에 쓰기(수강 줄 · 상담 줄 · 보강 수업 · 알림톡 발송 호출) — 콜백 save · ok · sendOne 안에서 메뉴가 함. 메뉴 블록의 손글 선언을 이 부품으로 옮기는 일도 메뉴 몫.
  //   색 점 = 기존 값 이름표만(새 이름 · hex 없음): 초록-5(생김) · 파랑-4(참고) · 빨강-5(막힘 · 겹침) · 주황-7(주의 — 노랑 이름이 없어 가장 가까운 기존 이름). 옮기기 전 손글 선언의 점 색(#2F8F5B · #C9A21A 등)과 아주 조금 다름.
  winP2(x) { return String(x).padStart(2, '0'); }
  winMD(s) { return String(s || '').slice(5, 10).replace('-', '/'); }
  winLine(t, tone, s) { const D = { make: '⟦값:초록-5⟧', ref: '⟦값:파랑-4⟧', bad: '⟦값:빨강-5⟧', warn: '⟦값:주황-7⟧' }; const o = { t, dot: D[tone] || D.ref }; if (s) o.s = s; return o; }
  // 명세 값 + 그때 값을 합쳐 창을 엶: kind = 'consult' | 'enroll' | 'makeup' | 'sendCheck'. 명세에 그 칸이 없으면 그때 값만 씀.
  winOpen(kind, ctx) {
    const K = { consult: 'consultWin', enroll: 'enrollWin', makeup: 'makeupWin', sendCheck: 'sendCheckWin', close: 'closeWin', hold: 'holdWin', pause: 'pauseWin', move: 'moveWin', end: 'endWin', back: 'backWin' }[kind]; if (!K) return;
    const o = Object.assign({}, (this.SPEC && this.SPEC()[K]) || {}, ctx || {});
    const M = 'win' + kind.charAt(0).toUpperCase() + kind.slice(1), d = this[M](o);
    if (typeof this.openConfirm === 'function') this.openConfirm(d, d && d.title ? undefined : o.title);
  }
  // 상담 잡기(W-상담잡기 · 창폭-넓은) — 구분 · 방식 · 일시 · 담당 · 메모. o = { nm(학생 이름), kd(구분 처음 값: '전화'|'방문'|'오리엔테이션' · 기본 '전화'), kds?(구분 후보 · 기본 위 셋), hows?(방식 후보 글 배열 · 기본 ['전화','방문','온라인','문자']), how0?(방식 처음 값),
  //   staff?(담당 후보 글 배열 — 없으면 글 칸), slot?(시간 격자 선언 { who, busy, work, from, to, snap, len } — 있으면 일시 · 담당을 시간 격자 한 칸으로), by0?(담당 처음 값), can(참거짓: 원장 · 실장만), at0('YYYY-MM-DDTHH:MM' 처음 일시), pend?:{ step, at, st:'예정', md } (이미 잡힌 예정 상담),
  //   ok(at 글, { kd, how, at, by, md }) => void|{ ok, fail } 저장 — 첫 값은 옛 부르는 쪽 그대로, 둘째가 새 칸 전부 }
  //   상담 구분 · 세부(대표 261217 · 서버 판 107): 구분 = 등록상담 · 정규상담(고정 둘) → 세부 = 그 구분의 옵션(o.kds 등록상담 세부 = 상담 단계 consult_step → step · o.regs 정규상담 세부 = consult_regular → sub). o.gu 처음 구분(없으면 kd가 든 목록). ok 둘째 값에 gu
  winConsult(o) {
    const KDR = o.kds || ['전화', '방문', '오리엔테이션'], RG = o.regs || ['학생 상담', '학부모 상담'], HW = o.hows || ['전화', '방문', '온라인', '문자'];
    const GU = ['등록상담', '정규상담'], LOf = (g) => (g === '정규상담' ? RG : KDR), nmOf = (x) => (/(상담|오리엔테이션)$/.test(x) ? x : x + ' 상담');   /* 보이는 이름 = 저장 글자 + ' 상담'(전화 → 전화 상담, 대표 261217) — 저장은 옵션 글자 그대로 */
    const gu0 = o.gu || (RG.indexOf(o.kd) >= 0 && KDR.indexOf(o.kd) < 0 ? '정규상담' : '등록상담');
    const SL = o.slot && ((typeof o.slot.who === 'function' ? o.slot.who() : o.slot.who) || []).length ? o.slot : null;   /* slot = 시간 격자(C-P58) 선언(field-lib fieldSlot) — 있으면 일시 · 담당을 한 칸의 시간 격자로 고름 */
    return (v) => { const at = v.at === undefined ? o.at0 || '' : v.at, gu = v.gu === undefined ? gu0 : v.gu, KD = LOf(gu), kd0 = v.kd === undefined ? (o.kd || KD[0]) : v.kd, kd = KD.indexOf(kd0) >= 0 ? kd0 : (KD[0] || ''), kn = kd ? nmOf(kd) : '', how = v.how === undefined ? (o.how0 || (kd === '방문' ? '방문' : kd === '전화' ? '전화' : '')) : v.how,
        by = v.by === undefined ? o.by0 || '' : v.by, md = v.md === undefined ? '' : v.md, pend = o.pend || null, open = !!(pend && !String(pend.md || '').trim() && pend.st === '예정');
      return { title: '상담 잡기 · ' + o.nm, w: ⟦값:창폭-넓은⟧, okT: '잡기', okOff: o.can === false ? '상담은 원장 · 실장만 잡습니다' : !kd ? '세부를 골라 주세요' : !at ? '일시를 정해 주세요' : '',
        fields: [{ id: 'gu', label: '구분', kind: 'sel', v: gu, opts: GU.map((x) => ({ v: x, t: x })) }, { id: 'kd', label: '세부', kind: 'sel', v: kd, opts: KD.map((x) => ({ v: x, t: nmOf(x) })) }, { id: 'how', label: '방식', kind: 'sel', v: how, opts: [{ v: '', t: '정하지 않음' }].concat(HW.map((x) => ({ v: x, t: x }))) }, SL ? { id: 'at', label: '일시 · 담당', kind: 'slot', v: at, slot: Object.assign({ whoId: 'by', day0: String(at).slice(0, 10) || undefined }, SL) } : { id: 'at', label: '일시', kind: 'datetime', v: at },
          SL ? null : o.staff ? { id: 'by', label: '담당', kind: 'sel', v: by, opts: [{ v: '', t: '정하지 않음' }].concat(o.staff.map((x) => ({ v: x, t: x }))) } : { id: 'by', label: '담당', kind: 'text', v: by, ph: '담당자 이름' }, { id: 'md', label: '메모(선택)', kind: 'long', v: md }].filter(Boolean), lnT: '이 일이 일으키는 것',
        lines: [this.winLine(o.nm + ' 학생에 ' + gu + ' · ' + kn + ' 예정 한 건이 생깁니다', 'make', String(at).replace('T', ' ').replace(/-/g, '.') + (how ? ' · ' + how : '') + (by ? ' · ' + by : '')), (gu === '등록상담' ? this.winLine('학생 상태는 그대로(상담 단계만 ' + kd + '으로)', 'ref') : this.winLine('학생 상태 · 상담 단계는 그대로', 'ref'))].concat(open ? [this.winLine('이미 잡힌 ' + (pend.step === '수강 예정' ? '오리엔테이션' : pend.step) + ' 예정(' + this.winMD(pend.at) + ')이 있습니다 — 기록 전', 'warn')] : []),
        warn: open ? '이미 잡힌 상담이 있습니다 — 그래도 새로 잡을 수 있습니다' : '', resultT: o.nm + ' · ' + kn + ' 잡았습니다',
        ok: () => { const z = o.ok ? o.ok(at, { gu, kd, how, at, by, md }) : null; return z && typeof z === 'object' ? z : { ok: 1, fail: [] }; } }; };
  }
  // 문의 종료(W-문의종료 · 창폭-작은) — 학생 · 사유 · 메모. 서버 칸 students.inquiry_closed_on(오늘) · inquiry_closed_reason(사유 글). o = { nm, today, can, why0?, whys?(기본 비용·시간·거리·다른 학원·기타), save({ why, md, on }) => void|{ ok, fail } }
  winClose(o) {
    const W = o.whys || ['비용', '시간', '거리', '다른 학원', '기타'];
    return (v) => { const why = v.why === undefined ? o.why0 || '' : v.why, md = v.md === undefined ? '' : v.md;
      return { title: '문의 종료 · ' + o.nm, w: ⟦값:창폭-작은⟧, okT: '문의 종료', okTone: 'danger', okOff: o.can === false ? '문의 종료는 원장 · 실장만 합니다' : !why ? '사유를 골라 주세요' : why === '기타' && !String(md).trim() ? '기타는 메모에 사유를 적어 주세요' : '',
        fields: [{ id: 'why', label: '사유', kind: 'sel', v: why, opts: [{ v: '', t: '사유 고르기' }].concat(W.map((x) => ({ v: x, t: x }))) }, { id: 'md', label: '메모(선택)', kind: 'long', v: md }],
        lnT: '이 일이 일으키는 것', lines: [this.winLine(o.nm + ' 학생의 문의가 종료됩니다', 'make', '서버 칸 inquiry_closed_on · inquiry_closed_reason'), this.winLine('사유 · ' + (why || '아직 안 고름'), 'ref'), this.winLine('상담 · 수강 기록은 그대로 남습니다', 'ref')], warn: '문의 종료 뒤에도 학생 줄은 남습니다 — 다시 문의가 오면 새로 잡으면 됩니다', resultT: o.nm + ' · 문의를 종료했습니다',
        ok: () => { const z = o.save ? o.save({ why, md, on: o.today }) : null; return z && typeof z === 'object' ? z : { ok: 1, fail: [] }; } }; };
  }
  // 보류(W-보류 · 창폭-작은) — 학생 · 보류 메모 · 다시 연락일. 서버 칸 students.on_hold(켬). 다시 연락일은 recontact_on에 같이 저장(비우면 안 바꿈). o = { nm, can, day0?, md0?, save({ md, day }) => void|{ ok, fail } }
  winHold(o) {
    return (v) => { const md = v.md === undefined ? o.md0 || '' : v.md, day = v.day === undefined ? o.day0 || '' : v.day;
      return { title: '보류 · ' + o.nm, w: ⟦값:창폭-작은⟧, okT: '보류', okOff: o.can === false ? '보류는 원장 · 실장만 합니다' : '',
        fields: [{ id: 'md', label: '보류 메모', kind: 'long', v: md }, { id: 'day', label: '다시 연락일(선택)', kind: 'date', v: day }],
        lnT: '이 일이 일으키는 것', lines: [this.winLine(o.nm + ' 학생이 보류됩니다', 'make', '서버 칸 on_hold'), this.winLine(day ? String(day).replace(/-/g, '.') + '에 다시 연락 알림' : '다시 연락일 없음 — 알림 없이 보류만', 'ref'), this.winLine('수강 · 상담 기록은 그대로 남습니다', 'ref')], resultT: o.nm + ' · 보류했습니다',
        ok: () => { const z = o.save ? o.save({ md, day }) : null; return z && typeof z === 'object' ? z : { ok: 1, fail: [] }; } }; };
  }
  // ── 수강 줄 창 넷(클래스 메뉴 소유 → 공용 승격 · 학생 메뉴에서도 엶): 휴원 시작 · 반 이동 · 수강 종료 · 복귀. 부르는 쪽이 읽기 값과 save 콜백만 넘김 ──
  // 휴원 시작(W-휴원 · 창폭-기본) — o = { nm, cls, today, can, list:[{ from, to }](이 수강의 지금 휴원 — 겹침 계산), save({ from, to, why }) => void|{ ok, fail } }
  winPause(o) {
    const dd = (x) => String(x || '').replace(/\./g, '-'), dot = (x) => String(x || '').replace(/-/g, '.');
    return (v) => { const from = v.from === undefined ? o.today : v.from, to = v.to === undefined ? '' : v.to, why = v.why === undefined ? '' : v.why, L = o.list || [],
        rev = from && to && to < from, ov = from && L.find((p) => dd(p.from) <= (to || '9999-12-31') && (!p.to || dd(p.to) > from));
      return { title: '휴원 시작 · ' + o.nm, w: ⟦값:창폭-기본⟧, okT: '휴원 시작', okOff: o.can === false ? '휴원은 원장 · 실장만 정합니다' : !from ? '시작일을 정해 주세요' : rev ? '휴원 기간이 거꾸로입니다' : ov ? '같은 수강의 휴원 기간이 겹칩니다' : '',
        fields: [{ id: 'from', label: '휴원 시작', kind: 'date', pair: 'pair-start → 복귀 예정', src: 'input', v: from }, { id: 'to', label: '복귀 예정(비우면 미정)', kind: 'date', pair: 'pair-end', src: 'input', v: to }, { id: 'why', label: '이유(선택)', kind: 'text', v: why }],
        lnT: '이 일이 일으키는 것', lines: [this.winLine(o.cls + ' 수강은 그대로 두고 ' + dot(from) + '부터 쉽니다', 'ref'), this.winLine(to ? dot(to) + ' 복귀 — 그날부터 다시 수강' : '복귀일 미정 — 돌아오면 복귀일을 넣습니다', 'ref'), this.winLine('휴원 중에는 이 수업 출결 명단에서 빠집니다', 'warn')], resultT: '휴원을 시작했습니다',
        ok: () => { const z = o.save ? o.save({ from, to, why }) : null; return z && typeof z === 'object' ? z : { ok: 1, fail: [] }; } }; };
  }
  // 반 이동(W-반이동 · 창폭-기본) — 옛 수강을 이동일에 닫고 새 반 수강을 이어서 만듦. o = { nm, cls(지금 클래스 이름), today, can, classes:[{ k, t }](옮길 수 있는 클래스 — 지금 반 뺀 것), save({ cls, day, cn }) => void|{ ok, fail } }
  winMove(o) {
    const CL = o.classes || [];
    return (v) => { const cid = v.cls === undefined ? ((CL[0] || {}).k || '') : v.cls, day = v.day === undefined ? o.today : v.day, cn = (CL.find((x) => x.k === cid) || {}).t || '';
      return { title: '반 이동 · ' + o.nm, w: ⟦값:창폭-기본⟧, okT: '반 이동', okOff: o.can === false ? '반 이동은 원장 · 실장만 합니다' : !CL.length ? '옮길 클래스가 없습니다' : !cid ? '옮길 클래스를 골라 주세요' : !day ? '이동일을 정해 주세요' : '',
        fields: [{ id: 'cls', label: '옮길 클래스', kind: 'pick', ph: '클래스 고르기', phSearch: '클래스 · 과목 · 강사로 찾기', v: cid, recent: 'hada-v3-recent-cls', opts: [{ v: '__cur', t: o.cls || '지금 반', dim: true, right: '지금 반', tip: o.nm + '은(는) 지금 이 반을 수강 중입니다 — 다른 반을 고르세요' }].concat(CL.map((x) => { const b = (o.mine || []).find((m) => m.k === x.k); return { v: x.k, t: x.t, sub: x.sub || '', lead: x.lead || '', group: x.group || '', dim: !!b, right: b ? '수강 중' : '', tip: b ? o.nm + '은(는) 이미 이 클래스에 수강 중입니다' : '' }; })) }, { id: 'day', label: '이동일', kind: 'date', v: day }],   /* 새 반 고르기 팝오버(C-P32 02): 지금 반은 '지금 반'으로 흐림 · 이미 수강 중인 반도 흐림(o.mine) */
        lnT: '이 일이 일으키는 것', lines: [this.winLine(o.cls + ' 수강을 닫고 ' + cn + ' 수강을 ' + String(day || '').replace(/-/g, '.') + '부터 이어 만듭니다', 'make'), this.winLine('거절되면 서버가 준 문구를 그대로 알려 드립니다', 'ref')], resultT: '반 이동을 보냈습니다',
        ok: () => { const z = o.save ? o.save({ cls: cid, day, cn }) : null; return z && typeof z === 'object' ? z : { ok: 1, fail: [] }; } }; };
  }
  // 수강 종료(W-수강종료 · 창폭-기본) — 종료일(마지막 수업 날, 처음 = 오늘) · 사유(선택). o = { nm, cls, today, can, save({ day, why }) => void|{ ok, fail } }
  winEnd(o) {
    return (v) => { const day = v.day === undefined ? o.today : v.day, why = v.why === undefined ? '' : v.why, T = o.today;
      return { title: '수강 종료 · ' + o.nm, w: ⟦값:창폭-기본⟧, okT: '수강 종료', okTone: 'danger', okOff: o.can === false ? '수강 종료는 원장 · 실장만 합니다' : !day ? '종료일을 정해 주세요' : '',
        fields: [{ id: 'day', label: '수강 종료일(마지막 수업 날)', kind: 'date', v: day }, { id: 'why', label: '종료 사유(선택)', kind: 'text', v: why }],
        lnT: '이 일이 일으키는 것', lines: [this.winLine(String(day || '').replace(/-/g, '.') + '이 마지막 수업 날' + (day && day > T ? ' (그 전까지 수강 중)' : ''), 'make'), this.winLine('다음 날부터 출결 명단에서 빠집니다', 'ref'), this.winLine('다른 수강 중 등록이 없으면 퇴원 후보로 안내', 'ref')], warn: '이미 쌓인 출결·수강료 기록은 그대로 남습니다', resultT: o.nm + ' · 수강 종료일을 정했습니다',
        ok: () => { const z = o.save ? o.save({ day, why }) : null; return z && typeof z === 'object' ? z : { ok: 1, fail: [] }; } }; };
  }
  // 복귀(W-복귀 · 창폭-작은 · 대표 261214 값 = 수강* + 복귀일) — 휴원 중인 수강을 골라 복귀일(처음 = 오늘)을 정함. 그 수강의 열린 휴원 줄 복귀 예정일을 이 날로 채움. o = { nm, today, can, enrolls:[{ k, t(클래스 이름), from(휴원 시작일) }](휴원 중인 수강), enr0?(처음 고른 k), save({ enr, day }) => void|{ ok, fail } }
  winBack(o) {
    const dd = (x) => String(x || '').replace(/\./g, '-'), EN = o.enrolls || [];
    return (v) => { const enr = v.enr === undefined ? (o.enr0 || (EN.length === 1 ? EN[0].k : '')) : v.enr, day = v.day === undefined ? o.today : v.day, E = EN.find((x) => x.k === enr) || null, rev = !!(day && E && day < dd(E.from));
      return { title: '복귀 · ' + o.nm, w: ⟦값:창폭-작은⟧, okT: '복귀', okOff: o.can === false ? '복귀는 원장 · 실장만 정합니다' : !EN.length ? '휴원 중인 수강이 없습니다' : !enr ? '복귀할 수강을 골라 주세요' : !day ? '복귀일을 정해 주세요' : rev ? '복귀일이 휴원 시작일보다 앞입니다' : '',
        fields: [{ id: 'enr', label: '수강', kind: 'sel', v: enr, req: true, opts: [{ v: '', t: '수강 고르기' }].concat(EN.map((x) => ({ v: x.k, t: x.t }))) }, { id: 'day', label: '복귀일', kind: 'date', v: day }],
        lnT: '이 일이 일으키는 것', lines: [this.winLine((E ? E.t : '수강') + ' 수강이 ' + String(day || '').replace(/-/g, '.') + '부터 다시 시작됩니다', 'make'), this.winLine('그날부터 출결 명단에 다시 들어갑니다', 'ref')], resultT: o.nm + ' · 복귀를 저장했습니다',
        ok: () => { const z = o.save ? o.save({ enr, day }) : null; return z && typeof z === 'object' ? z : { ok: 1, fail: [] }; } }; };
  }
  // 수강등록 — 학생 고정 · 클래스 · 수강 시작일 · 수강 시간. o = { nm, today('YYYY-MM-DD'), can,
  //   classes:[{ k, t }](고를 수 있는 클래스), slots(k) => [{ k, day, s, e, room? }](그 클래스 시간표), cap(k) => { n(지금 수강 수), cap(정원 · 0이면 없음) },
  //   mine:[{ k, name, slots:[{ day, s, e }] }](이 학생이 지금 다니는 수업 — 겹침 계산), save({ cls, day, full(대기), sel(고른 시간 k 배열), all(시간표 전체인지) }) => void|{ ok, fail } }
  winEnroll(o) {
    const up = (x) => String(x || '').replace(/[-\/]/g, '.'), hm = (t) => String(t || '').slice(0, 5), nmOf = (k) => (o.classes.find((c) => c.k === k) || { t: k }).t;
    return (v) => { const CL = o.classes || [], cls = v.cls === undefined ? (o.cls0 === undefined ? '' : o.cls0) : v.cls,   /* 처음 고른 클래스 = 비움(고르기 팝오버 '클래스 고르기' — 이미 수강 중인 반이 먼저 골라져 경고가 바로 뜨던 것, 2 화면 261215) · 부르는 쪽이 미리 골라 둘 때만 o.cls0 */ cp = cls ? (o.cap ? o.cap(cls) : { n: 0, cap: 0 }) : { n: 0, cap: 0 }, full = !!(cp.cap && cp.n >= cp.cap), day = v.day === undefined ? o.today : v.day,
        sl = cls ? (o.slots ? o.slots(cls) : []) : [], allK = sl.map((x) => x.k), pickK = v.slots === undefined ? allK : String(v.slots).split(',').filter((k) => allK.includes(k)), sel = sl.filter((x) => pickK.includes(x.k)),
        lab = (x) => (x.day || '') + ' ' + hm(x.s) + '–' + hm(x.e) + (x.room ? ' · ' + x.room : ''), busy = cls ? (o.mine || []).find((b) => b.k === cls) : null, clash = [];
      (o.mine || []).filter((b) => b.k !== cls).forEach((b) => (b.slots || []).forEach((y) => sel.forEach((x) => { if (y.day === x.day && hm(x.s) < hm(y.e) && hm(y.s) < hm(x.e)) clash.push(x.day + ' ' + hm(x.s) + '–' + hm(x.e) + ' · 지금 다니는 ' + b.name + ' ' + hm(y.s) + '–' + hm(y.e) + '와 겹침'); })));
      const lines = [this.winLine(cls ? (full ? '정원이 찼습니다(' + cp.n + '/' + cp.cap + '명) — 예정으로 저장, 자리가 나면 수강 시작' : '정원 ' + cp.n + ' → ' + (cp.n + 1) + (cp.cap ? ' / ' + cp.cap + '명' : '명')) : '클래스를 고르면 정원이 보입니다', full ? 'bad' : 'make')]
        .concat(sel.length ? sel.map((x) => this.winLine(lab(x), 'ref', '이 클래스 시간표')) : (cls ? [this.winLine('이 클래스에는 아직 시간표가 없습니다', 'warn')] : [])).concat(clash.map((t) => this.winLine(t, 'bad')))
        .concat([this.winLine(full ? '수강 시작일 비움 · 예정' : up(day || o.today) + '부터 수강 중', 'ref')]);
      return { title: '수강등록 · ' + o.nm, okT: full ? '예정으로 저장' : '등록',
        okOff: o.can === false ? '새 수강은 원장 · 실장만 등록합니다' : !cls ? '클래스를 골라 주세요' : busy ? o.nm + '은(는) 이미 ' + nmOf(cls) + '을(를) 수강 중입니다' : sl.length > 1 && !sel.length ? '수강 시간을 하나 이상 골라 주세요' : !full && !day ? '수강 시작일을 정해 주세요' : '',
        fields: [{ id: 'cls', label: '클래스', kind: 'pick', ph: '클래스 고르기', phSearch: '클래스 · 과목 · 강사로 찾기', v: cls, recent: 'hada-v3-recent-cls', opts: CL.map((c) => { const b = (o.mine || []).find((m) => m.k === c.k); return { v: c.k, t: c.t, sub: c.sub || '', lead: c.lead || '', group: c.group || '', dim: !!b, right: b ? '수강 중' : '', tip: b ? o.nm + '은(는) 이미 이 클래스에 수강 중입니다. 기간을 바꾸려면 그 등록을 여세요.' : '' }; }) },   /* 클래스 고르기 팝오버(C-P32 02): 찾기 · 최근 · 이미 수강 중인 클래스는 흐림 + 말풍선 — 묶음(group) · 과목 · 강사(sub) · 색(lead)은 부르는 쪽이 classes[]에 담음 */ { id: 'day', label: '수강 시작일', kind: 'date', pair: 'pair-start → 수강 종료일', src: 'input', v: day }].concat(sl.length > 1 ? [{ id: 'slots', label: '수강 시간(기본 전체)', kind: 'multi', v: pickK.join(','), opts: sl.map((x) => ({ v: x.k, t: lab(x) })) }] : []),
        lnT: '이 일이 일으키는 것', lines, warn: clash.length ? '시간이 겹치는 수업이 있습니다 — 그래도 등록할 수 있습니다' : '', resultT: o.nm + ' · ' + (full ? '예정으로 저장했습니다' : '수강등록했습니다'),
        ok: () => { const z = o.save ? o.save({ cls, day: full ? '' : day, full, sel: sel.map((x) => x.k), all: !(sl.length > 1 && sel.length < sl.length) }) : null; return z && typeof z === 'object' ? z : { ok: 1, fail: [] }; } }; };
  }
  // 보강 잡기 — 기존 보강 수업 고르기 또는 새 보강 수업(날짜 · 시작 · 끝 · 강의실). o = { need:{ n(학생), cls, when(결석 날) }|null(없으면 '이미 배정됐거나 없는 줄'), today, tomorrow('YYYY-MM-DD'), can,
  //   slots:[{ k, date, s0, e0, n(명단), who?, room? }](같은 반에 이미 잡힌 보강 수업), rooms:['강의실 이름'], save({ ex(고른 기존 수업|null), date, s0, e0, room }) => void|{ ok, fail } }
  winMakeup(o) {
    return (v) => { const N = o.need || null, SL = o.slots || [], pick = v.slot === undefined ? '' : v.slot, ex = SL.find((x) => x.k === pick) || null, isNew = !ex, rooms = o.rooms || [],
        date = ex ? ex.date : (v.date === undefined ? o.tomorrow : v.date), s0 = ex ? ex.s0 : (v.s0 === undefined ? '16:00' : v.s0), e0 = ex ? ex.e0 : (v.e0 === undefined ? '17:30' : v.e0), room = ex ? ex.room || '' : (v.room || ''), past = !!date && date < o.today;
      const lines = [this.winLine(ex ? '기존 보강 수업에 배정 · 명단 ' + ex.n + ' → ' + (ex.n + 1) + '명' : '새 보강 수업 추가 · 명단 0 → 1명', 'make'), this.winLine((date ? this.winMD(date) : '날짜 없음') + ' ' + s0 + '–' + e0 + (room ? ' · ' + room : ''), 'ref')]
        .concat(past ? [this.winLine('지난 날짜입니다 — 배정하면 바로 「완료」으로 가서 이 표의 배정 전 · 배정됨에서 사라집니다', 'bad')] : [])
        .concat([this.winLine('결석 줄은 「배정됨」으로 바뀜', 'ref', '학부모 보강 안내는 담당자가 직접 보냅니다(자동 발송 없음)')]);
      return { title: '보강 잡기', whoT: '보강이 필요한 학생', who: N ? [N.n + ' · ' + N.cls + ' ' + N.when + ' 결석'] : [], okT: '배정', doneW: '완료', runW: '처리 중',
        okOff: !N ? '이미 배정됐거나 없는 줄입니다' : o.can === false ? '보강을 잡는 일은 원장·실장만 합니다' : isNew && (!date || !s0 || !e0) ? '날짜와 시간을 정해 주세요' : isNew && e0 <= s0 ? '끝나는 시각이 시작보다 늦어야 합니다' : '',
        fields: [{ id: 'slot', label: '보강 수업', kind: 'sel', v: pick, opts: [{ v: '', t: '새 보강 수업 추가' }].concat(SL.map((x) => ({ v: x.k, t: this.winMD(x.date) + ' ' + x.s0 + '–' + x.e0 + ' · ' + x.n + '명' }))) }]
          .concat(isNew ? [{ id: 'date', label: '날짜', kind: 'date', v: date }, { id: 's0', label: '시작', kind: 'time', v: s0 }, { id: 'e0', label: '끝', kind: 'time', v: e0 }].concat(rooms.length ? [{ id: 'room', label: '강의실', kind: 'sel', v: room, opts: [{ v: '', t: '정하지 않음' }].concat(rooms.map((n) => ({ v: n, t: n }))) }] : []) : []),
        lnT: '이 일이 일으키는 것', lines, warn: past ? '지난 날짜에도 배정할 수 있습니다(막지 않음)' : '', resultT: (N ? N.n : '') + ' 보강을 ' + this.winMD(date) + ' ' + s0 + '에 배정했습니다',
        ok: () => { if (!N) return { ok: 0, fail: ['이미 배정됐거나 없는 줄입니다'] }; const z = o.save ? o.save({ ex, date, s0, e0, room }) : null; return z && typeof z === 'object' ? z : { ok: 1, fail: [] }; } }; };
  }
  // 발송 확인 — 받는 사람 목록 · 보낼 내용 · 경고 줄(연락처 없음 · 한마디 없음 · 이미 발송 · 막음) · 차례 발송 · 결과. 알림톡 단추(asSendBtn)가 만드는 확인 창 선언을 그대로 돌려줌 — 입력 값 = asSendBtn(s)의 s:
  //   o = { kind('알림톡 종류 글'), to:[{ name, tel?, body?, source?, warn?(부르는 쪽 경고 글), block?(막음 사유) }], body?(공통 글), source?, max?(한 번에 최대 · 기본 50), enabled?(false면 막음), test?(기본 true = 실제로 안 보냄), label?, off?(막는 사유 글),
  //         sendOne?(받는 사람) => { ok, why?, res? } 실제 발송 연결, onSent?(결과) 끝난 뒤 할 일,
  //         by?(보내는 사람 글), role?('원장' | '실장' | '강사' | '조교'), noticeRows?([{ kind, noticeOn }] — 없는 구분 = 꺼짐), noSend?(발송 op 없는 구분 글 배열 · 기본 ['수업 일정 안내']), noKind?(true | 사유 글 — 서버 구분이 없는 안내: 단추 회색 + 사유), skipRows?(기본 true — 막은 건도 결과 줄에 '건너뜀' · 흐름 12) }
  winSendCheck(o0) {
    // 기획 흐름 12(261213 확정): 확인 창 한 벌 — 받는 사람 · 보낼 글 · 보냄 / 건너뜀 / 막음 세기 · 경고 줄 · 보내는 사람 · [취소 · 경고 줄 포함해 보내기 · 경고 줄 빼고 보내기] → 결과 줄 4종(발송됨 · 일부 발송 · 오류 · 건너뜀) → 오류만 다시 보내기.
    //   서버 구분이 없는 안내(o.noKind)는 숨기지 않고 단추를 회색으로 + 사유 글(okOff). 빨강은 안 씀 — 오류는 다시 보내면 되는 주황.
    //   회색 단추 사유 판정(기획 서버 판 74 · 화면 값 ?srv=0 — 서버 이름 noticeOn 그대로): ㉠ 조교(o.role '조교')는 서버가 거절 → '원장·실장에게 물어 주세요' ㉡ 발송 op가 아직 없는 구분(noSend 목록 · 기본 ['수업 일정 안내']) 또는 noKind → '발송 종류가 아직 없어요' ㉢ o.noticeRows = [{ kind, noticeOn }] 에서 이 구분이 없거나 noticeOn이 꺼짐 → 알림 꺼짐(원장 · 실장 · 강사만 켬 판정; 안내 링크 글은 원장에게만)
    const noSend = o0.noSend || ['수업 일정 안내'], nr = o0.noticeRows, row = nr ? nr.find((r) => r.kind === o0.kind) : null, mgr = o0.role === '원장';
    const why = o0.off ? o0.off : o0.role === '조교' ? '원장·실장에게 물어 주세요' : o0.noKind ? (typeof o0.noKind === 'string' ? o0.noKind : '발송 종류가 아직 없어요') : noSend.indexOf(o0.kind) >= 0 ? '발송 종류가 아직 없어요' : nr && !(row && row.noticeOn) ? (mgr ? '알림이 꺼져 있어요 — 설정 › 알림톡에서 켜세요' : '원장이 켜야 보낼 수 있어요') : '';
    const o = Object.assign({ skipRows: true }, o0, why ? { off: why } : {}), B = this.asSendBtn(o), C = B.confirm, SEND = (C.items || []).filter((it) => !it.skipWhy), warn = (C.warnList || []).filter((w) => !/^막음/.test(w.why)).length, blocked = (o.to || []).filter((x) => x.block).length;
    const sentBefore = (C.warnList || []).filter((w) => /이미 발송/.test(w.why)).length;
    C.okOff = B.off || '';   /* 회색이면 '경고 줄 빼고 보내기'도 같이 막힘(확인 창이 okOff일 때 그 단추를 안 보임) */
    C.w = ⟦값:창폭-기본⟧;   /* 긴 단추 글 — 단계 창 중형 폭(wzW 560)과 같은 기존 값 */
    C.okT = warn ? '경고 줄 포함해 보내기' : SEND.length > 1 ? SEND.length + '건 보내기' : '보내기';
    if (C.okAlt) C.okAlt.t = '경고 줄 빼고 보내기 (' + C.okAlt.items.length + '건)';
    C.retryT = (n) => '오류 ' + n + '명 다시 보내기';
    C.doneW = '발송됨'; C.runW = '보내는 중'; C.failW = '오류'; C.failWarn = true;
    C.sumT = (R) => '발송됨 ' + (R.ok || 0) + ' · 일부 발송 0 · 오류 ' + ((R.fail || []).length) + ' · 건너뜀 ' + (R.skip || 0);
    C.lnT = '이 일이 일으키는 것';   /* 오른쪽 칸: 세기 · 경고 · 보내는 사람 · 이력 */
    C.lines = [this.winLine('보냄 ' + SEND.length + ' · 건너뜀 ' + blocked + ' · 경고 ' + warn + (sentBefore ? ' (이미 보냄 ' + sentBefore + ')' : ''), SEND.length ? 'make' : 'warn', C.test ? '시험 — 실제로 보내지 않고 이력만 남김' : '한 건씩 차례로 · 같은 창에서 두 번 눌러도 요청 번호가 같아 한 번만')]
      .concat(blocked ? [this.winLine('막음 ' + blocked + '건은 보내지 않고 결과 줄에 건너뜀으로 남김', 'warn')] : [])
      .concat(o.by ? [this.winLine('보내는 사람 · ' + o.by, 'ref')] : [])
      .concat([this.winLine('발송기록에 사람별 한 줄로 남음(고정 — 수정 · 삭제 없음)', 'ref', '오류였던 사람만 새 요청 번호로 다시 보낼 수 있음')]);
    return C;
  }
  // ●공용창
