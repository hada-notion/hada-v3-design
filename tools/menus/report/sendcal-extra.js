  // ── 보고안내 › 발송일정 덧붙임(대표 261213 "메뉴마다 캘린더 하나"): 보기 전용 · 홈 통합일정(homecal-extra.js)과 같은 틀 — 바탕 = 운영 sched-block(캘린더 부품), 줄은 이 화면 자기 것 없이 겹쳐 보기(cal.merge)만.
  //   예약 발송이 아님 — 날짜에 '보낼 차례'로 보일 뿐, 누르면 원본 메뉴로 가서 사람이 보냄. 칩 = 보낼 차례 4종(go.menu = 칸 번호 [레일, 하위] — 메뉴 이름 바뀜에 안 흔들림)(보고서 · 통신문 · 학습계획 · 수료) + 보낸 기록(종류별 = 칩마다 가는 원본 메뉴가 다름).
  //   출처는 이미 있는 저장을 읽기만(새 저장 키 없음): 주간/월간 보고서 reportstd · 가정통신문 letterstd · 월별 학습계획 planstd · 수료보고서 certstd(각 화면 저장 hada-v3-screen-<id>) · 발송 기록 hada-v3-sent(sends-block.js 저장).
  schData() { return []; }   /* 이 화면 자기 일정 줄은 없음 — 겹쳐 보기만 */
  scPd(t) { const m = /^(\d{4})[.-](\d{1,2})[.-](\d{1,2})/.exec(t || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  scMerge() {
    return [
      { id: '발송보고서', name: '보고서 보낼 차례', c: this.optClr('주황'), go: '주간/월간 보고서', menu: [8, 2] },
      { id: '발송통신문', name: '통신문 보낼 차례', c: this.optClr('노랑'), go: '가정통신문', menu: [8, 1] },
      { id: '발송계획', name: '학습계획 보낼 차례', c: this.optClr('갈색'), go: '월별 학습계획', menu: [8, 0] },
      { id: '발송수료', name: '수료 보낼 차례', c: this.optClr('보라'), go: '수료보고서', menu: [8, 3] },
      { id: '발송기록', name: '보낸 기록', c: this.optClr('초록'), go: '발송 기록', menu: [8, 4] },
      { id: '발송실패', name: '발송 실패', c: this.optClr('빨강'), go: '발송 기록', menu: [8, 4] }];
  }
  /* 보낼 차례 줄 하나(하루 종일 · 읽기만) */
  scLine(t, d0, key, sb, who) { return { t, d0, d1: null, s: null, e: null, key: key || '', who: who || '', scope: {}, imp: false, sb }; }
  scRows(id) { try { return this.calLxRows(id); } catch (e) { return []; } }
  /* 보고서 — 주간 · 월간 줄 중 아직 안 보낸 것(작성 중 · 확인 대기): 보낼 날 = 보고 기간의 끝(주간 = 그 주 일요일 · 월간 = 그 달 말일) */
  calSrc_발송보고서() { const out = [];
    this.scRows('reportstd').forEach((r) => { const u = r.status, st = this.calCol('reportstd', r, '진행'); if ((u !== '주간' && u !== '월간') || st === '발송 완료') return; const per = String(this.calCol('reportstd', r, '기간') || ''), a = this.scPd(per); if (!a) return;
      const d0 = u === '주간' ? new Date(a.getFullYear(), a.getMonth(), a.getDate() + 6) : new Date(a.getFullYear(), a.getMonth() + 1, 0);
      out.push(this.scLine((this.calCol('reportstd', r, '학생') || r.name || '보고서') + ' ' + u + ' 보고서 (' + st + ')', d0, r.nid, u, this.calCol('reportstd', r, '작성자'))); }); return out; }
  /* 가정통신문 — 아직 공개 안 한 것(작성 중): 보낼 날 = 그 달 월초(1일) */
  calSrc_발송통신문() { const out = [];
    this.scRows('letterstd').forEach((r) => { if (r.status === '공개') return; const m = /^(\d{4})[.-](\d{1,2})/.exec(String(this.calCol('letterstd', r, '달') || '')); if (!m) return;
      out.push(this.scLine((r.name || '가정통신문') + ' (' + (this.calCol('letterstd', r, '대상') || '전체') + ')', new Date(+m[1], +m[2] - 1, 1), r.nid, this.calCol('letterstd', r, '대상') || '전체', this.calCol('letterstd', r, '작성자'))); }); return out; }
  /* 학습계획 — 아직 공개 안 한 반(작성 중): 날짜 = 그 주 월요일(기간 시작) */
  calSrc_발송계획() { const out = [];
    this.scRows('planstd').forEach((r) => { if (r.status === '공개') return; const d0 = this.scPd(this.calCol('planstd', r, '기간')); if (!d0) return; const cls = this.calCol('planstd', r, '클래스') || '';
      out.push(this.scLine(cls + ' 학습계획 ' + (this.calCol('planstd', r, '주차') || ''), d0, r.nid, cls, this.calCol('planstd', r, '강사'))); }); return out; }
  /* 수료 — 보낼 차례(확인 대기): 날짜 = 수료일 */
  calSrc_발송수료() { const out = [];
    this.scRows('certstd').forEach((r) => { if (r.status !== '확인 대기') return; const d0 = this.scPd(this.calCol('certstd', r, '수료일')); if (!d0) return; const cls = this.calCol('certstd', r, '클래스') || '';
      out.push(this.scLine((r.name || '학생') + ' 수료보고서', d0, r.nid, cls, this.calCol('certstd', r, '작성자'))); }); return out; }
  /* 보낸 기록 — 발송 기록 저장(hada-v3-sent): 실패는 제목에 표시 · 시각 있으면 그 시각(한 시간) */
  calSrc_발송기록() { return this.scSent(false); }
  calSrc_발송실패() { return this.scSent(true); }   /* 실패 기록은 따로 둔 출처(빨강 칩) — 분류 색이 줄 색을 덮으므로 줄마다 색을 주는 대신 출처로 나눔 */
  scSent(fail) { let L = []; try { L = JSON.parse(localStorage.getItem('hada-v3-sent') || '[]') || []; } catch (e) { L = []; } const out = [];
    L.forEach((x) => { if (!x || (x.ok === false) !== fail) return; const d0 = this.scPd(x.at); if (!d0) return; const m = /[T ](\d{1,2}):(\d{2})/.exec(x.at || ''), s = m ? +m[1] + (+m[2]) / 60 : null, stu = (x.stu || []).filter(Boolean);
      out.push({ t: (stu[0] || x.to || '받는 사람 없음') + ' ' + (x.kind || '발송') + (x.ok === false ? ' 실패' : ''), d0, d1: null, s, e: null, key: x.id || '', who: x.by || '', scope: { 학생: stu }, imp: false, sb: x.kind || '기타' }); }); return out; }   /* 실패 = 빨강 칩 + '실패' 글자 */
  SPEC() { if (this._spS) return this._spS; const s = this.SPEC0(), why = '발송일정은 보기만 합니다 — 보내는 일은 각 원본 메뉴에서 사람이 합니다', go = { label: '발송 기록으로 가기', menu: [8, 4] };
    s.perm = { make: { v: '불가', why, go }, edit: { v: '불가', why, go }, trash: { v: '불가', why, go }, trashKind: 'none' };
    s.noAdd = why; s.addTip = ''; s.mvText = '';
    s.cal = Object.assign({}, s.cal, { move: false, ownOff: true, view: 2, views: ['월간', '주간'], top: { name: '발송', c: [...this.optClr('파랑'), this.dotPal()['파랑-분류']] }, merge: this.scMerge() });
    s.manual = null; s.rowMenu = () => []; s.rowAct = () => {};
    return (this._spS = s); }
