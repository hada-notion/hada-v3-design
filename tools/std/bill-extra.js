  // ── 청구·결제 덧붙임(261210 대표 청구 메모 시나리오): 줄 원본 = 수강료 화면이 비춘 확정 청구(브라우저 hada-v3-bill — 확정 · 완납 줄, tools/std/fee-block.js feeBillSync)
  //   한 줄 = 확정 청구 한 건(학생 × 클래스 × 달). 탭: 확정 = 결제 대기(미납) · 완납 = 결제됨. 청구는 고정 기록(명세 bills perm — 고치기 · 지우기 · 탭 옮기기 없음, 만들기 = 수강료에서 확정)
  //   예외 칸 '청구 메모'(tools/std/bill-note.js): 고정 기록이지만 이 칸만 고침(명세 edX) — 결제 대기 탭(과 전체)에만 열, 결제됨 줄은 보조창에 읽기만. 수강료 줄과 같은 값(청구 id가 같음)
  //   서버 연결 때 rows = unpaidList · feeMonths.head
  srcData0() { let o = null; try { o = JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-bill')) || 'null'); } catch (e) { o = null; }
    const L = o && Array.isArray(o.L) ? o.L.slice() : [];
    L.sort((a, b) => String(b.mon).localeCompare(String(a.mon)) || String(a.name).localeCompare(String(b.name), 'ko'));
    return L.map((b) => ({ k0: b.id, name: b.mon + ' 수강료 · ' + b.cls, status: b.st === '완납' ? '결제됨' : '결제 대기', x: { bid: b.id },
      f: { '학생': b.name, '청구일': String(b.at || '').slice(0, 10), '항목 수': 1, '금액': (Number(b.amt) || 0).toLocaleString('ko-KR') + '원', '결제 방법': b.st === '완납' ? '계좌이체' : '', '결제일': b.paid || '', '청구 메모': this.bnGet(b.id) } })); }
  plColX(name) { return name === '청구 메모' ? { get: (r) => this.bnCell(r.bid, r.status === '결제됨'), ph: '예: 12/25에 낸다고 함', edX: (r) => this.bnEdX(r.bid, r.status === '결제됨'), asShow: (r) => this.bnCan('read') && !!this.bnGet(r.bid) } : null; }
  plEdX(e, before) { const k = (this.PS().cols.find((c) => c.name === '청구 메모') || {}).key, o0 = JSON.parse(e.orig || '{}'); if (!k || String(e[k] || '') === String(o0[k] || '')) return false;
    const r = this.rows().find((x) => this.rowKey(x) === e.key); const why = r ? this.bnSave(r.bid, e[k], before) : '청구를 찾지 못했습니다'; if (why) this.flash(why); return true; }   /* 청구 메모만 저장(다른 칸은 고정 기록) */
  plRowMenu() { return []; }   /* 탭 옮기기 없음 — 결제 상태는 결제 · 취소가 바꿈 */
  plPerm() { const why = '고정 기록 — 고치지 · 지우지 않습니다(정정 · 취소는 수강료에서) · 청구 메모 칸만 고칩니다';
    return { make: { v: '불가', why: '확정 청구는 수강료에서 확정하면 생깁니다', go: { label: '수강료에서 확정', menu: ['재무', '수강료'] } }, edit: { v: '불가', why }, trash: { v: '불가', why }, trashKind: 'none' }; }
