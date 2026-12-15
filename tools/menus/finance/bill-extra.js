  // ── 청구·결제 덧붙임(261210 대표 청구 메모 시나리오): 줄 원본 = 수강료 화면이 비춘 확정 청구(브라우저 hada-v3-bill — 확정 · 완납 줄, tools/std/fee-block.js feeBillSync)
  //   한 줄 = 확정 청구 한 건(학생 × 클래스 × 달). 탭: 확정 = 미납(미납) · 완납 = 완납. 청구는 고정 기록(명세 bills perm — 수정 · 삭제 · 탭 옮기기 없음, 추가 = 수강료에서 확정)
  //   예외 칸 '청구 메모'(bill-lib billNoteDecl · rel-lib rn*): 고정 기록이지만 이 칸만 고침(명세 edX) — 미납 탭(과 전체)에만 열, 완납 줄은 보조창에 읽기만. 수강료 줄과 같은 값(청구 id가 같음)
  //   서버 연결 때 rows = unpaidList · feeMonths.head
  srcData0() { const L = this.billAll();   /* 공용 tools/bill-lib.js */
    L.sort((a, b) => String(b.mon).localeCompare(String(a.mon)) || String(a.name).localeCompare(String(b.name), 'ko'));
    return L.map((b) => ({ k0: b.id, name: b.mon + ' 수강료 · ' + b.cls, status: this.billStView(b.st), got: Number(b.got) || 0, x: { bid: b.id },
      f: { '학생': b.name, '청구일': String(b.at || '').slice(0, 10), '항목 수': 1, '금액': Number(b.amt) || 0, '결제 방법': b.st === '완납' ? '계좌이체' : '', '결제일': b.paid || '', '청구 메모': this.rnGet(this.billNoteDecl(), b.id) } })); }
  /* 보조창 '결제' 탭(타고다니기 지도 261213 — 청구 → 결제): 결제 메뉴를 이 청구의 학생 · 달로 거른 것 */
  plZT() { return [{ tab: '결제', em: (r) => { const stu = String((r.f || {})['학생'] || this.attrText(r, '학생') || ''), mon = String(r.name || '').split(' ')[0];
    return this.zoneEm(r, 'emBlP', [{ t: '결제', at: '#/재무/결제', f: [['학생', '이다', stu], ['달', '이다', mon]], rows: () => this.scrRows('paystd').filter((x) => x.name === stu && x['달'] === mon), line: (x) => ({ t: x['청구서'] || '결제', s: [x['결제일'], x['결제 방법'], x['금액'] ? this.wonText(Number(x['금액'])) : ''].filter(Boolean).join(' · '), b: x['종류'] || '' }), none: '이 청구의 결제가 없습니다' }]); } }]; }
  plColX(name) { if (name === '금액') return { posOnly: true, fmt: 'won' }; return name === '청구 메모' ? Object.assign(this.rnColX(this.billNoteDecl(), (r) => r.bid, (r) => r.status === '완납'), { ph: '예: 12/25에 낸다고 함' }) : null; }
  plEdX(e, before) { const k = (this.PS().cols.find((c) => c.name === '청구 메모') || {}).key, o0 = JSON.parse(e.orig || '{}'); if (!k || String(e[k] || '') === String(o0[k] || '')) return false;
    const r = this.rows().find((x) => this.rowKey(x) === e.key); const why = r ? this.rnSave(this.billNoteDecl(), r.bid, e[k], before) : '청구를 찾지 못했습니다'; if (why) this.flash(why); return true; }   /* 청구 메모만 저장(다른 칸은 고정 기록) */
  plRowMenu() { return []; }   /* 탭 옮기기 없음 — 결제 상태는 결제 · 취소가 바꿈 */
  // 숫자 줄(대표 261211 "청구 화면에도 숫자 줄"): 표 위 대시보드 숫자 카드 4장 — 청구 총액 · 완납 · 미납 · 결제율. 원천 bill = 확정 청구 전체(탭과 상관없이 모든 줄)
  plStrip() {
    const amt = (x) => Number(String((x.f || {})['금액'] || '').replace(/[^0-9]/g, '')) || 0;
    const src = { bill: { t: '청구', unit: '건', rows: () => this.srcData0(), tbl: true, cols: [{ n: '학생', k: 'text', get: (x) => x.f['학생'] }, { n: '금액', k: 'num', u: '원', get: amt }, { n: '잔액', k: 'num', u: '원', get: (x) => Math.max(amt(x) - (Number(x.got) || 0), 0) }, { n: '상태', k: 'opt', get: (x) => x.status }], line: 'row' } };
    const sum = (st) => ({ src: 'bill', where: st ? { 상태: st } : undefined, agg: 'sum', col: '금액' }), cnt = (st) => ({ src: 'bill', where: st ? { 상태: st } : undefined, agg: 'count' });
    return { periods: [], grid: { cols: 4, gap: 16, cardH: 'auto', max: 8 }, months: 6, groups: [], tabL: '청구', unit: '원', src, fmt: {}, tok: {},
      kpi: [
        { t: '청구 총액', u: '원', now: sum(), sub: '{n}건', vals: { n: cnt() } },
        { t: '완납', u: '원', ink: '⟦값:초록-6⟧', now: sum('완납'), sub: '{n}건', vals: { n: cnt('완납') } },
        { t: '미납', u: '원', ink: '⟦값:빨강-7⟧', now: sum('미납'), sub: '{n}건 · 학생 {m}명', subZero: '미납 없음', vals: { n: cnt('미납'), m: { src: 'bill', where: { 상태: '미납' }, agg: 'uniq', col: '학생' } } },
        { t: '결제율', u: '%', now: { op: 'pct', a: sum('완납'), b: sum() }, sub: '{n}건 중 {p}건 결제', subZero: '결제된 청구 없음', vals: { p: cnt('완납'), n: cnt() } }],
      cards: [] }; }
  // 결제 받기(대표 261212 "결제는 청구서에서만 받는다" — 서버 payments는 직접 생성 거절, op pay가 청구 하나를 가리켜야 만듦): 미납 줄의 보조창 단추 → 확인 창 → 청구 완납 + 결제 줄 한 줄(결제 메뉴).
  //   시제품: 청구 저장(hada-v3-bill) 상태 완납 · 결제일 + 결제 화면 저장(hada-v3-screen-paystd lx.add)에 줄 추가. 결제 방법은 계좌이체 고정(고르는 칸은 서버 연결 때). 서버 연결 때 = op pay(bill, amount, paid_on, method, memo).
  plBtns(r) {
    if (r.status !== '미납') return [];
    const B = (this.srcData0().find((x) => x.x.bid === r.bid) || { f: {} }), mon = (String(r.name || '').match(/^(\d{4}\.\d{2})/) || [])[1] || '', amt = Number(String(B.f['금액'] || '').replace(/[^0-9]/g, '')) || 0, stu = B.f['학생'] || '', T = this.today().replace(/-/g, '.');   /* 줄 값은 원천(청구 저장)에서 읽음 */
    const got = Number((this.srcData0().find((x) => x.x.bid === r.bid) || { got: 0 }).got) || 0, rest = Math.max(amt - got, 0), W = (n) => this.wonText(Number(n || 0));
    return [{ id: 'pay', t: '결제 받기', tone: 'primary',
      confirm: (v) => { const a = Number(String((v && v.amt) || '').replace(/[^0-9]/g, '')) || 0, after = got + a, kind = after >= amt ? (after > amt ? '과오납' : '완납') : '부분 납부';
        return { title: '결제 받기', whoT: '학생', who: [stu], bodyT: '청구', body: String(r.name || '') + ' · 청구 ' + W(amt) + (got ? ' · 받은 돈 ' + W(got) : '') + ' · 잔액 ' + W(rest),
          fields: [{ id: 'amt', label: '받은 금액', kind: 'money', v: String(rest) }, { id: 'mth', label: '방법', kind: 'sel', v: (this.optNames('결제 방법').includes('계좌이체') ? '계좌이체' : (this.optNames('결제 방법')[0] || '계좌이체')), opts: this.optNames('결제 방법') }, { id: 'day', label: '결제일', kind: 'date', v: T.replace(/\./g, '-') }, { id: 'memo', label: '메모', kind: 'text', v: '' }],
          okOff: a > 0 ? '' : '받은 금액을 1원 이상 넣어 주세요', lnT: '이 일이 일으키는 것',
          lines: [{ t: a > 0 ? '결제 후 상태: ' + kind + (kind === '부분 납부' ? ' (잔액 ' + W(amt - after) + ')' : kind === '과오납' ? ' (초과 ' + W(after - amt) + ' — 환불은 원장)' : '') : '금액을 넣으면 결제 후 상태가 보입니다' }, { t: '결제 메뉴에 결제 완료 한 줄이 생깁니다' }, { t: '손익 매출에 받은 금액이 더해집니다' }], okT: '결제 받기', resultT: (R) => (R.ok ? '결제 ' + W(a) + ' 받음 — ' + kind : '결제하지 못함'),
          ok: (f) => this.billPayRecv(r.bid, stu, mon, a, String((f && f.day) || '').replace(/-/g, '.') || T, (f && f.mth) || '계좌이체', (f && f.memo) || '') }; } }, this.billNoticeBtn([r])]; }
  // 청구 안내 발송(부록 B 5단계 · 기본틀 발송 확인 창 P2): 미납 줄(보조창 단추 · 체크한 줄의 일괄 막대) → 학생별로 묶어 보호자 한 명에게 한 통(줄이 여러 개면 한 통에 나열) → 확인 창에서 직원이 `보내기`를 눌러야만 시작(자동·예약 발송 없음). 시험 모드 = 실제로 보내지 않고 발송 이력에만 남김. 서버 연결 때 = sendBillNotices(≤100명, request uuid) · 보호자 연락처 = 학생 보호자(예시는 010-0000-000n)
  billTel(stu) { let h = 0; String(stu).split('').forEach((c) => { h = (h * 31 + c.charCodeAt(0)) % 9; }); return '010-0000-000' + (h + 1); }
  billNoticeBtn(rows) {
    const W = (n) => this.wonText(Number(n || 0)), M = {}, order = [];
    (rows || []).forEach((r) => { const B = this.srcData0().find((x) => x.x.bid === r.bid); if (!B) return; const stu = B.f['학생']; if (!M[stu]) { M[stu] = []; order.push(stu); } M[stu].push({ r, B }); });
    const to = order.map((stu) => { const L = M[stu], lines = L.map(({ r, B }) => { const amt = Number(String(B.f['금액'] || '').replace(/[^0-9]/g, '')) || 0, mon = (String(r.name || '').match(/^(\d{4}\.\d{2})/) || [])[1] || '', cls = String(r.name || '').split(' · ')[1] || ''; return mon + ' ' + cls + ' ' + W(Math.max(amt - (Number(B.got) || 0), 0)); });
      return { name: stu + ' 보호자', tel: this.billTel(stu), body: stu + ' 학생 수강료 안내입니다.\n' + lines.join('\n') + '\n확인 부탁드립니다.', source: 'bill|' + L.map((x) => x.r.bid).join(','), warn: L.length > 1 ? '수강료 ' + L.length + '건을 한 통에 안내' : '' }; });
    return Object.assign(this.asSendBtn({ kind: '청구 안내', to, label: '안내 발송' }), { tone: 'plain' }); }
  plBulk() { return [{ id: 'notice', label: '안내 발송', unit: '건', d: 'M22 2 11 13M22 2l-7 20-4-9-9-4z', can: (r) => r.status === '미납', confirm: (rows) => this.billNoticeBtn(rows).confirm }]; }
  billPayRecv(bid, stu, mon, amt, day, mth, memo) {   /* 받은 돈을 쌓음 — 합이 청구액 이상이면 완납(넘으면 과오납), 모자라면 부분 납부(청구는 미납 탭에 남아 결제 받기를 또 받을 수 있음) */
    try {
      const o = JSON.parse(localStorage.getItem('hada-v3-bill') || 'null') || { v: 1, L: [] }, b = (o.L || []).find((x) => x.id === bid);
      if (!b) return { ok: 0, fail: [{ who: stu, why: '청구를 찾지 못했습니다' }] }; if (b.st === '취소') return { ok: 0, fail: [{ who: stu, why: '취소된 청구에는 결제를 입력하지 않음' }] };   /* 서버 판 34 · 83: 완납이어도 결제는 받음(과오납), 거절은 정정 · 취소된 청구뿐 */
      const got = (Number(b.got) || 0) + amt; b.got = got; b.paid = day; if (got >= (Number(b.amt) || 0)) b.st = '완납'; localStorage.setItem('hada-v3-bill', JSON.stringify(o));
      const PK = 'hada-v3-screen-paystd', sv = JSON.parse(localStorage.getItem(PK) || 'null') || { v: 2, s: {} }; sv.s = sv.s || {}; sv.s.lx = sv.s.lx || {}; sv.s.lx.add = (sv.s.lx.add || []).concat([{ nid: 'pay-' + bid + '-' + Date.now(), name: stu, status: '결제', c0: mon, c1: '결제 완료', c2: mon + ' 수강료', c3: String(amt), c4: mth || '계좌이체', c5: day, c6: '', c7: memo || '' }]);
      localStorage.setItem(PK, JSON.stringify(sv));
    } catch (e) { return { ok: 0, fail: [{ who: stu, why: '저장하지 못했습니다' }] }; }
    return { ok: 1, fail: [] }; }
  // ── 서버 모드 읽기만(대표 261214 · 재무 판 2b): ?srv=1이면 청구서 줄을 서버 op unpaidList{branch}(미납 · 부분 납부 · 과오납 — 학생 합 + 달 × 반 줄)와 feeMonths{branch, month}(이 달 완납)로 읽음. 체험 모드(?srv=0)는 위 srcData0 그대로.
  //   한 줄 = 청구 하나(학생 × 반 × 달 · 서버 months[].classes[] 줄 id = 청구 id). 탭 = 미납(미납 · 부분 납부 · 과오납) · 완납. 결제 받기 · 안내 · 메모 고치기는 서버 모드에서 막음(판 2c)
  //   창구 원본 academy-management-v3 docs/화면-창구-연결.md 5-13(unpaidList) · 5-11(feeMonths)
  billSrvRows() { const S = this.state, mk = (id, stu, mon, cls, total, got, st, note, over) => ({ k0: String(id), name: String(mon).replace('-', '.').slice(0, 7) + ' 수강료 · ' + cls + (st === '미납' ? '' : ' · ' + st), status: st === '완납' ? '완납' : '미납', got: Number(got) || 0, x: { bid: String(id) },
      f: { '학생': stu, '청구일': '', '항목 수': 1, '금액': Number(total) || 0, '결제 방법': '', '결제일': '', '청구 메모': note || '' }, srvState: st, over: !!over }), L = [];
    ((S.srvUnpaid || {}).rows || []).forEach((u) => (u.months || []).forEach((m) => (m.classes || []).forEach((c) => L.push(mk(c.id, u.name || u.student || '', c.month || m.month, c.class_name || '', c.total, c.paid, c.state || '미납', (u.note || {}).body || '', u.ended)))));
    (S.srvPaid || []).forEach((x) => { if (String(x.state) === '완납') L.push(mk(x.bill || x.id || (x.enrollment + '|' + x.month), x.student_name || x.name || '', x.month, x.class_name || '', x.total, x.paid, '완납', '', 0)); });
    L.sort((a, b) => String(b.name).localeCompare(String(a.name), 'ko')); return L; }
  billSrvLoad() { const br = this.srvBrDef(), mon = this.today().slice(0, 7), key = mon + '|' + (br ? br.id : ''); if (!br || this._bsk === key) return; this._bsk = key;
    Promise.all([this.srvCall({ op: 'unpaidList', branch: br.id }), this.srvCall({ op: 'feeMonths', branch: br.id, month: mon })]).then(([u, p]) => { if (this._bsk !== key) return;
      this.setState({ srvUnpaid: u.ok ? { summary: u.summary || {}, rows: u.rows || [] } : { summary: {}, rows: [] }, srvPaid: p.ok ? (p.rows || []) : [], srvE: u.ok ? '' : this.srvSay(u.why) }); }); }
  static { this.srvWrap({ srcData0(o) { this.billSrvLoad(); return this.billSrvRows(); }, plBtns(o) { return []; }, plBulk(o) { return []; }, plStrip(o) { const D = o.call(this); D.kpi[2].now.col = '잔액'; D.kpi[2].t = '미납 잔액'; return D; }, plColX(o, name) { return name === '금액' ? o.call(this, name) : null; }, plEdX(o) { return false; } }); }
  plPerm() { const why = '고정 기록 — 고치지 · 지우지 않습니다(정정 · 취소는 수강료에서) · 청구 메모 칸만 고칩니다';
    return { make: { v: '불가', why: '확정 청구는 수강료에서 확정하면 생깁니다', go: { label: '수강료에서 확정', menu: ['재무', '수강료'] } }, edit: { v: '불가', why }, trash: { v: '불가', why }, trashKind: 'none' }; }
