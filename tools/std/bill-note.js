  // ○청구 메모 — 확정 청구(bills) 한 줄의 텍스트 속성 칸 하나(261210 대표 "기록은 노션의 본문이고, 메모는 텍스트 속성 정도" — 결석 사유와 같은 지위: 미납 사유 · 약속 · 다음 행동)
  //   쓰는 곳 = 재무 › 수강료(feestd '확정' 탭 = 확정했지만 안 낸 줄) · 재무 › 청구·결제(billstd '결제 대기' 탭 · 전체). 같은 청구 id라 두 화면이 같은 값을 읽고 씀.
  //   칸 = 표에서 바로 쓰고 고침(두 번 누름 · 바로 입력), 비면 '＋ 메모'. 보조창 정보에도 같은 '청구 메모' 줄(고칠 수 있음). 쓴 사람 · 시각 · 이력 · 댓글 부품은 쓰지 않음.
  //   고정 기록 예외 칸(명세 edX): 확정 청구는 다른 칸을 못 고치지만(perm.edit 불가) 이 칸만 고침. 확정 전 줄 = 청구가 아직 없어 메모 없음 · 완납 줄 = 읽기만.
  //   권한(명세 수강료.md bill_notes): 관리자 · 원장 = 고침 · 지움 / 실장 = 고침(지우기만 불가 — 칸에서는 빈 값으로 비우기도 지우기로 봄) / 강사 · 조교 = 안 보임.
  //     시제품 역할 전환은 원장 ↔ 강사 둘뿐(hada-v3-role) — 실장 규칙은 bnCan의 '실장' 갈래로만 남김.
  //   서버: bill_notes(청구 id + 본문, 한 청구에 여러 줄) 한 줄로 받을지 bills 칸으로 받을지는 서버 세션과 정할 일 — 여기서는 정하지 않음. 결제 때 남기는 memo(payments.memo)와 다른 칸.
  //   저장 = 브라우저 hada-v3-bn {v:1, M:{청구 id: 글}}. 되돌리기 · Ctrl+Z = 공용 알림(notice)의 lx 되돌리기에 표지 bnUndo{bill, prev, n}를 실어 보냄 → 그 lx가 돌아오면 bnUndoChk가 메모를 앞 값으로
  bnRole() { try { return localStorage.getItem('hada-v3-role') === '강사' ? '강사' : '원장'; } catch (e) { return '원장'; } }
  bnCan(act) { const R = this.bnRole(); if (R === '강사' || R === '조교') return false; if (R === '실장') return act !== 'trash'; return true; }   /* act: read · edit · trash */
  bnMap() { this.bnUndoChk(); try { const o = JSON.parse(localStorage.getItem('hada-v3-bn') || 'null'); return o && o.M && typeof o.M === 'object' ? o.M : {}; } catch (e) { return {}; } }
  bnGet(bill) { return bill ? String(this.bnMap()[bill] || '') : ''; }
  bnWrite(bill, t) { const M = this.bnMap(); if (t) M[bill] = t; else delete M[bill]; try { localStorage.setItem('hada-v3-bn', JSON.stringify({ v: 1, M })); } catch (e) {} }
  bnUndoChk() { const u = ((this.state || {}).lx || {}).bnUndo; if (!u || (this._bnDone || {})[u.n]) return; this._bnDone = Object.assign({}, this._bnDone || {}, { [u.n]: 1 });
    let M = {}; try { M = (JSON.parse(localStorage.getItem('hada-v3-bn') || 'null') || {}).M || {}; } catch (e) { M = {}; } if (u.prev) M[u.bill] = u.prev; else delete M[u.bill];
    try { localStorage.setItem('hada-v3-bn', JSON.stringify({ v: 1, M })); } catch (e) {}
    if (typeof setTimeout !== 'undefined') setTimeout(() => { const LX = JSON.parse(JSON.stringify(this.state.lx || {})); if (LX.bnUndo && LX.bnUndo.n === u.n) { delete LX.bnUndo; this.setState({ lx: LX }); } }, 0); }
  // 칸 값 저장(표 칸 · 보조창 줄 → 화면 edCommit이 부름): before = 저장 전 lx(공용 알림 되돌리기용) — 표지를 실어 돌려줌. 고칠 수 없으면 이유 글
  bnSave(bill, t, before) { t = String(t == null ? '' : t).replace(/\s+/g, ' ').trim(); const prev = this.bnGet(bill); if (t === prev) return null;
    if (!this.bnCan('edit')) return '이 역할에는 청구 메모가 보이지 않습니다'; if (!t && !this.bnCan('trash')) return '청구 메모 지우기는 원장 · 관리자만 합니다';
    this.bnWrite(bill, t); this.setState({ bnV: Date.now() }); this.notice(t ? '청구 메모를 저장했습니다' : '청구 메모를 비웠습니다', Object.assign({}, before || {}, { bnUndo: { bill, prev, n: Date.now() } })); return null; }
  bnCell(bill, paid) { if (!bill || !this.bnCan('read')) return ''; return this.bnGet(bill) || (paid ? '' : '＋ 메모'); }   /* 표 · 보조창 글: 비면 '＋ 메모'(값 자리 = 동작 자리, 규칙 '메뉴 검토 판단 기준' 1) · 완납은 읽기만이라 빈칸 */
  // 고정 기록 예외 칸 판정(명세 칸 edX): true = 고침 · 글 = 못 고치는 이유
  bnEdX(bill, paid) { if (!this.bnCan('read')) return '이 역할에는 청구 메모가 보이지 않습니다'; if (!bill) return '확정한 뒤에 청구 메모를 적습니다 — 확정 전 줄은 아직 청구가 아닙니다';
    if (paid) return '완납한 청구의 메모는 읽기만 합니다'; return true; }
  // ●청구 메모
