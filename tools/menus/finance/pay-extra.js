  // 숫자 줄(대표 261211 "결제와 비용 위에도 대시보드 숫자"): 표 위 대시보드 숫자 카드 4장 — 결제 완료 · 환불 · 취소 · 순 입금. 달 = 위 ‹ 달 › 로 고른 달($pm). 원천 pay = 이 화면의 줄(종류 칸 = 결제 완료 · 환불 · 취소, 탭 아님)
  // 결제는 고정 기록 · 청구서 줄에서만 받는다(대표 261212 "결제 추가 없애고 청구서 결제 받기로" — 서버 payments 직접 생성 거절, op pay만). 추가 · 수정 · 삭제 없음.
  plColX(name) { return name === '금액' ? { posOnly: true, fmt: 'won' } : null; }   /* 금액 열: 음수 막음 · 원 단위(C-P55) */
  plPerm() { const why = '고정 기록 — 고치지 · 지우지 않습니다(잘못 받은 결제는 원장이 환불 · 취소로 정정)';
    return { make: { v: '불가', why: '결제는 청구서에서 `결제 받기`로 받으면 생깁니다', go: { label: '청구서에서 결제 받기', menu: ['재무', '청구서'] } }, edit: { v: '불가', why }, trash: { v: '불가', why }, trashKind: 'none' }; }
  // 환불(부록 B 6단계): 청구서 `결제 받기`로 생긴 결제 완료 줄에만, 원장만, 이유 글 필수. 환불 금액 ≤ 그 결제 금액 · 받은 돈이 줄어 청구액 아래면 청구가 다시 미납(부분 납부)으로. 새 환불 줄(음수)이 남고 원래 결제 줄은 그대로(고정 기록). 서버 연결 때 = refund op(결제 id, 금액, 이유)
  plBtns(r) {
    if (r.c1 !== '결제 완료') return [];
    const W = (n) => this.wonText(Number(n || 0)), nid = String(r.nid || ''), bid = /^pay-/.test(nid) ? nid.slice(4, nid.lastIndexOf('-')) : '', pay = Number(String(r.c3 || '').replace(/[^0-9]/g, '')) || 0, R = (() => { try { return window.hadaRole ? window.hadaRole.role() : '원장'; } catch (e) { return '원장'; } })(), boss = R === '원장' || R === '관리자', T = this.today().replace(/-/g, '.');
    return [{ id: 'refund', t: '환불', tone: 'danger', off: !boss ? '환불 · 결제 취소는 원장' : !bid ? '청구서 `결제 받기`로 받은 결제만 환불할 수 있습니다(예시 줄)' : '',
      confirm: (v) => { const cap = (() => { try { const o = JSON.parse(localStorage.getItem('hada-v3-bill') || 'null') || { L: [] }, b = (o.L || []).find((x) => x.id === bid); return b ? Number(b.got) || 0 : pay; } catch (e) { return pay; } })(), n = Number(String((v && v.amt) != null ? v.amt : Math.min(pay, cap)).replace(/[^0-9]/g, '')) || 0, why = String((v && v.why) || '').trim();
        return { title: '환불', whoT: '학생', who: [String(r.name || '')], bodyT: '환불할 결제', body: String(r.c2 || '') + ' · ' + W(pay) + ' · ' + String(r.c5 || ''), fields: [{ id: 'amt', label: '환불 금액', kind: 'money', v: String(Math.min(pay, cap)) }, { id: 'why', label: '이유 (필수)', kind: 'text', v: '' }],
          okOff: n < 1 ? '1원 이상으로 넣어 주세요' : n > cap ? '환불이 받은 돈보다 큼(청구에서 받은 돈 ' + W(cap) + ')' : !why ? '이유를 적어 주세요' : '', lnT: '이 일이 일으키는 것', lines: [{ t: '환불 ' + W(n) + ' 한 줄이 결제 메뉴에 남습니다(원래 결제 줄은 그대로)' }, { t: '청구의 받은 돈이 줄어 미납 · 부분 납부로 돌아갈 수 있습니다' }, { t: '손익 매출에서 환불 금액이 빠집니다' }], okT: '환불', okTone: 'danger', resultT: (X) => (X.ok ? '환불 ' + W(n) + ' 함' : '환불하지 못함'),
          ok: () => this.billRefund(bid, r, n, T, why) }; } }]; }
  billRefund(bid, r, amt, day, why) {
    try {
      const o = JSON.parse(localStorage.getItem('hada-v3-bill') || 'null') || { v: 1, L: [] }, b = (o.L || []).find((x) => x.id === bid);
      if (!b) return { ok: 0, fail: [{ who: r.name, why: '청구를 찾지 못했습니다' }] };
      b.got = Math.max((Number(b.got) || 0) - amt, 0); if (b.got < (Number(b.amt) || 0)) b.st = '확정'; localStorage.setItem('hada-v3-bill', JSON.stringify(o));
    } catch (e) { return { ok: 0, fail: [{ who: r.name, why: '저장하지 못했습니다' }] }; }
    const LX = JSON.parse(JSON.stringify(this.state.lx || {})); LX.add = (LX.add || []).concat([{ nid: 'ref-' + bid + '-' + Date.now(), name: r.name, status: r.status, c0: r.c0, c1: '환불', c2: r.c2, c3: String(-amt), c4: r.c4 || '', c5: day, c6: '', c7: why }]);   /* 이 화면의 저장 상태에 바로 더함(다른 화면에서 쓰는 결제 받기와 달리 이 화면이 저장을 덮어쓰기 때문) */
    this.setState({ lx: LX }); return { ok: 1, fail: [] }; }
  plStrip() {
    const K = (n) => (this.PS().cols.find((c) => c.name === n) || {}).key, amt = (r) => Number(String(r[K('금액')] || '').replace(/[^0-9-]/g, '')) || 0;
    const src = { pay: { t: '결제', unit: '건', rows: () => this.plData(), tbl: true, cols: [{ n: '달', k: 'opt', get: (r) => r[K('달')] }, { n: '금액', k: 'num', u: '원', get: amt }, { n: '종류', k: 'opt', get: (r) => r[K('종류')] }], line: 'row' } };
    const W = (st) => Object.assign({ 달: '$pm' }, st ? { 종류: st } : {}), sum = (st) => ({ src: 'pay', where: W(st), agg: 'sum', col: '금액' }), cnt = (st) => ({ src: 'pay', where: W(st), agg: 'count' });
    return { periods: [], grid: { cols: 4, gap: 16, cardH: 'auto', max: 8 }, months: 6, groups: [], tabL: '결제', unit: '원', src, fmt: {}, tok: { pm: () => this.pmVal() },
      kpi: [
        { t: '결제 완료', u: '원', ink: '⟦값:초록-6⟧', now: sum('결제 완료'), sub: '{n}건', vals: { n: cnt('결제 완료') } },
        { t: '환불', u: '원', ink: '⟦값:빨강-7⟧', now: sum('환불'), sub: '{n}건', subZero: '환불 없음', vals: { n: cnt('환불') } },
        { t: '취소', u: '건', now: cnt('취소'), sub: '금액 {a}원', subZero: '취소 없음', vals: { a: sum('취소') } },
        { t: '순 입금', u: '원', now: { op: 'add', a: sum('결제 완료'), b: sum('환불') }, sub: '결제 완료 − 환불' }], cards: [] }; }
