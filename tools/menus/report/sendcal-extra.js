  // ── 보고안내 › 발송일정 덧붙임 — 보기 전용 캘린더 · 바탕 = 운영 sched-block(캘린더 부품). 자기 줄 없음 · 예약 발송이 아님(보낼 차례로 보일 뿐, 사람이 원본 메뉴에서 보냄).
  //   줄 = 날짜 통(공용 cal-lib calPool, 대표 261219): 이 화면은 처음 켜진 칩(발송)만 정함 — 보낼 차례 4종 · 보낸 기록
  schData() { return []; }   /* 이 화면 자기 일정 줄은 없음 — 겹쳐 보기만 */
  SPEC() { if (this._spS) return this._spS; const s = this.SPEC0(), why = '발송일정은 보기만 합니다 — 보내는 일은 각 원본 메뉴에서 사람이 합니다', go = { label: '발송기록으로 가기', menu: [8, 4] };
    s.perm = { make: { v: '불가', why, go }, edit: { v: '불가', why, go }, trash: { v: '불가', why, go }, trashKind: 'none' };
    s.add = Object.assign({}, s.add, { no: why }); s.addTip = ''; s.mvText = '';
    s.cal = Object.assign({}, s.cal, { move: false, ownOff: true, view: 2, views: ['월간', '주간'], pool: { id: '발송일정', on: ['발송'] } });   /* 날짜 통(대표 261219) — 보낼 차례 4종 · 보낸 기록은 공용 표로 옮김 */
    s.manual = null; s.rowMenu = () => []; s.rowAct = () => {};
    return (this._spS = s); }
