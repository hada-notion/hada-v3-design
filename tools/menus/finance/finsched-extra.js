  // ── 재무 › 재무일정 덧붙임(대표 261213 "메뉴마다 캘린더 하나") — 보기 전용 캘린더 · 바탕 = 운영 › 운영일정과 같은 캘린더 부품(ops/sched-block.js) + 합치기(cal.merge) 출처 셋.
  //   이 화면은 자기 줄이 없음(schData 비움). 출처 = 이미 있는 재무 저장을 읽기만: 청구서(hada-v3-bill) · 결제(화면 저장 paystd) · 비용(화면 저장 coststd). 새 저장 키 없음.
  //   칩 = 결제일(청구서: 완납 = 결제 받은 날 · 미납 = 청구일 — 청구서에 납부 기한 칸이 없음) / 수입(결제 줄: 결제 완료 · 환불, 취소는 뺌) / 지출(비용 줄: 지출 · 정기 비용).
  //   금액 = 재무 메뉴와 같은 권한 키(hadaRole.perm('재무', 청구서 · 결제 · 비용)): 보기 이상이면 줄 글에 금액 · 안 보임이면 그 출처 줄을 안 줌(새 권한 키 없음). 합 · 이익 집계는 공용 함수가 없어 '—'(손익은 재무 › 손익).
  //   줄을 누르면 안내창 → 원본 메뉴(청구서 · 결제 · 비용)로 가는 단추(기존 go · menu 꼴). 손익(dash) · 수강료(fee)는 건드리지 않음.
  fsPerm(menu) { try { return window.hadaRole ? window.hadaRole.perm('재무', menu) : 2; } catch (e) { return 2; } }
  fsW(n) { return Number(n || 0).toLocaleString('ko-KR') + '원'; }
  fsPd(t) { const m = /^(\d{4})[.-](\d{1,2})[.-](\d{1,2})/.exec(t || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  fsNum(v) { return Number(String(v == null ? '' : v).replace(/[^0-9-]/g, '')) || 0; }
  schData() { return []; }   /* 이 화면은 자기 일정 줄이 없음 — 보이는 줄은 모두 합치기 출처 */
  calSrc_결제일() {   /* 청구서(저장 hada-v3-bill의 줄: name · cls · mon · amt · st · paid · at) — 완납 = 결제 받은 날(paid) · 미납(확정) = 청구일(at) · 취소 · 확정 전은 뺌 · 원본 = 재무 › 청구서 */
    if (this.fsPerm('청구서') < 1) return []; const out = [];
    this.billAll().forEach((b) => { if (!b || !b.name) return; const paid = b.st === '완납', d0 = this.fsPd(paid ? b.paid : b.at); if (!d0 || (!paid && b.st !== '확정')) return;
      out.push({ t: b.name + (paid ? ' 결제 · ' : ' 납부 전 · ') + this.fsW(b.amt), d0, d1: null, s: null, e: null, key: b.id, who: '', scope: { 학생: [b.name] }, imp: !paid, sb: paid ? '결제 받음' : '납부 전' }); });
    return out; }
  calSrc_수입() {   /* 결제 줄(화면 저장 paystd — 종류 결제 완료 · 환불 · 취소) — 결제일 기준 · 취소는 뺌 · 환불은 음수 금액 · 원본 = 재무 › 결제 */
    if (this.fsPerm('결제') < 1) return []; const out = [];
    this.calLxRows('paystd').forEach((a) => { const k = this.calCol('paystd', a, '종류'), d0 = this.fsPd(this.calCol('paystd', a, '결제일')); if (!d0 || (k !== '결제 완료' && k !== '환불')) return;
      out.push({ t: (a.name || '학생') + (k === '환불' ? ' 환불 · ' : ' 입금 · ') + this.fsW(this.fsNum(this.calCol('paystd', a, '금액'))), d0, d1: null, s: null, e: null, key: a.nid, who: '', scope: { 학생: a.name ? [a.name] : [] }, imp: false, sb: k }); });
    return out; }
  calSrc_지출() {   /* 비용 줄(화면 저장 coststd — 탭 지출 · 정기 비용) — 지출일 기준 · 원본 = 재무 › 비용 */
    if (this.fsPerm('비용') < 1) return []; const out = [];
    this.calLxRows('coststd').forEach((a) => { const d0 = this.fsPd(this.calCol('coststd', a, '지출일')); if (!d0 || !a.name) return;
      out.push({ t: a.name + ' · ' + this.fsW(this.fsNum(this.calCol('coststd', a, '금액'))), d0, d1: null, s: null, e: null, key: a.nid, who: '', scope: {}, imp: false, sb: a.status || '지출' }); });
    return out; }
  fsMerge() {
    const C = (n, f) => this.optClr(n) || f;
    return [
      { id: '결제일', name: '결제일', c: C('파랑', ['#E1EAFB', '#2349A3']), go: '청구서', menu: ['재무', '청구서'] },
      { id: '수입', name: '수입', c: C('초록', ['#DDF0DD', '#2F6B2F']), go: '결제', menu: ['재무', '결제'] },
      { id: '지출', name: '지출', c: C('빨강', ['#FBE3E0', '#9B2C20']), go: '비용', menu: ['재무', '비용'] }];
  }
  SPEC() { if (this._spF) return this._spF; const s = this.SPEC0(), why = '재무일정은 보기만 합니다 — 청구서 · 결제 · 비용은 각 메뉴에서 만들고 고칩니다', go = { label: '청구서로 가기', menu: ['재무', '청구서'] };
    s.perm = { make: { v: '불가', why, go }, edit: { v: '불가', why, go }, trash: { v: '불가', why, go }, trashKind: 'none' };
    s.noAdd = why; s.addTip = ''; s.mvText = '';
    s.cal = Object.assign({}, s.cal, { move: false, view: 2, views: ['월간', '주간'], top: { name: '재무일정', c: ['#E4E8F7', '#2F3F8F', this.dotPal()['파랑-분류']] }, merge: this.fsMerge() });
    s.manual = null; s.rowMenu = () => []; s.rowAct = () => {};
    return (this._spF = s); }
