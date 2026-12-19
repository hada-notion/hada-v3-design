  // ── 재무 › 재무일정 덧붙임 — 보기 전용 캘린더 · 바탕 = 운영 sched-block(캘린더 부품). 자기 줄 없음.
  //   줄 = 날짜 통(공용 cal-lib calPool, 대표 261219): 이 화면은 처음 켜진 칩(재무)만 정함 — 납부 전 · 청구 · 수입 · 지출(금액 = 재무 권한 키 그대로)
  schData() { return []; }   /* 이 화면은 자기 일정 줄이 없음 — 보이는 줄은 모두 합치기 출처 */
  SPEC() { if (this._spF) return this._spF; const s = this.SPEC0(), why = '재무일정은 보기만 합니다 — 청구서 · 결제 · 비용은 각 메뉴에서 만들고 고칩니다', go = { label: '청구서로 가기', menu: ['재무', '청구서'] };
    s.perm = { make: { v: '불가', why, go }, edit: { v: '불가', why, go }, trash: { v: '불가', why, go }, trashKind: 'none' };
    s.add = Object.assign({}, s.add, { no: why }); s.addTip = ''; s.mvText = '';
    s.cal = Object.assign({}, s.cal, { move: false, ownOff: true, view: 2, views: ['월간', '주간'], pool: { id: '재무일정', on: ['재무'] } });   /* 날짜 통(대표 261219) — 납부 전 · 수입 · 지출 줄은 공용 표로 옮김(권한 규칙 그대로) */
    s.manual = null; s.rowMenu = () => []; s.rowAct = () => {};
    return (this._spF = s); }
