  // ── 수업 표 회차 동작(대표 261212 · 구현계획 9단계 · 절 ③ 나): 보조창 단추 `휴강` / `휴강 취소` — 정규 수업은 시간표가 만드는 회차이므로 그 날 한 번만 쉼(시간표 줄 skip 날짜, 캘린더 줄무늬 · 출결 · 홈이 같이 읽음).
  //   줄 열쇠 r.k0 = 시간표줄열쇠|YYYY-MM-DD. 서버: 가상 회차를 `edit … scope:'this'`로 저장하며 `cancelled`(조교는 저장 못 함 — 단추 꺼짐). 이 회차만 날짜·시간을 옮기는 동작은 읽는 곳(캘린더 · 출결 · 홈)이 한꺼번에 바뀌어야 해서 다음 단계.
  //   확인 창에 "이미 입력된 출석 n건"과 "학부모 알림은 [보내기]를 눌러야 나감"(자동 발송 없음)을 보임.
  // 정규 수업은 서버가 직접 추가를 막음(`create lessons`는 보강만) → 머리 `+ 수업 추가`는 `시간표에서 추가 →`(시간표 화면으로). 회차는 삭제하지 않고 시간표에서 끝 날짜로 닫음
  plPerm() { const why = '정규 수업은 시간표가 만듭니다 — 새 수업은 시간표에서 만들고, 쉬는 날은 이 수업의 휴강으로 합니다(보강은 수업 › 보강)';
    return { make: { v: '불가', why, go: { label: '시간표에서 추가', menu: ['클래스', '시간표'] } }, trash: { v: '불가', why: '수업은 지우지 않습니다 — 시간표의 끝 날짜로 닫으세요' }, trashKind: 'none' }; }
  lsCanWrite() { try { const R = (window.hadaRole && window.hadaRole.role()) || localStorage.getItem('hada-v3-role') || '원장'; return !/조교/.test(R); } catch (e) { return true; } }
  lsSkipSet(r, on) {
    const a = String(r.k0 || '').split('|'), L = this.ttL(), x = L.find((y) => y.k === a[0]), date = String(a[1] || '').replace(/-/g, '.');
    if (!x || !date) return { ok: 0, fail: ['시간표 줄을 찾지 못했습니다'] };
    const S = (x.skip || []).filter((d) => d !== date); if (on) S.push(date); S.sort(); if (S.length) x.skip = S; else delete x.skip;
    this.ttSave(L); this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); return { ok: 1, fail: [] }; }
  plBtns(r) {
    if (!r || !r.k0 || !/\|\d{4}-\d{2}-\d{2}$/.test(r.k0)) return [];
    const can = this.lsCanWrite(), off = can ? undefined : '수업을 바꾸는 일은 강사 이상만 합니다', md = String(r.c1 || '').slice(5).replace('-', '/'), cnt = String(r.c4 || ''), n = parseInt(cnt, 10) || 0;
    if (r.status !== '휴강' && !this.lsPast(r)) return [{ id: 'cancel', t: '휴강', tone: 'plain', off,
      confirm: { title: '이 날 휴강', whoT: '휴강할 수업', who: [r.c0 + ' · ' + md + ' ' + r.c2], lnT: '이 일이 일으키는 것', okT: '휴강',
        lines: [{ t: '캘린더에 휴강 줄무늬로 표시' }, { t: '수업 목록 · 출결에서 그 날 수업이 쉬는 날로 바뀜' }, { t: n ? '이미 입력된 출석 ' + n + '건은 그대로 남음' : '입력된 출석이 없습니다', dot: n ? this.optBy('주황').dot : undefined }, { t: '시간표 줄은 그대로(그 날 한 번만 쉼)' }, { t: '학부모 휴강 안내는 담당자가 [보내기]를 눌러야 나갑니다', s: '자동으로 보내지 않음' }],
        ok: () => this.lsSkipSet(r, true), resultT: r.c0 + ' ' + md + ' 휴강' } }];
    if (r.status === '휴강') return [{ id: 'uncancel', t: '휴강 취소', tone: 'plain', off,
      confirm: { title: '휴강 취소', whoT: '수업', who: [r.c0 + ' · ' + md + ' ' + r.c2], lnT: '이 일이 일으키는 것', okT: '휴강 취소', lines: [{ t: '그 날 정상 수업으로 돌아갑니다' }, { t: '학부모에게 이미 보낸 휴강 안내는 되돌려지지 않습니다', s: '필요하면 직접 알려 주세요', dot: this.optBy('주황').dot }], ok: () => this.lsSkipSet(r, false), resultT: r.c0 + ' ' + md + ' 정상 수업' } }];
    return []; }
  lsPast(r) { const P = this.PS(), g = (n) => { const c = P.cols.find((y) => y.name === n); return (r.f && r.f[n]) || (c && r[c.key]) || ''; }, T = this.lsT0(), d = new Date(), p = (x) => String(x).padStart(2, '0'), dt = String(g('날짜')).replace(/\./g, '-'), e = String(g('시간')).split('–')[1] || ''; return dt < T || (dt === T && e <= p(d.getHours()) + ':' + p(d.getMinutes())); }   /* 지난 회 = 날짜 · 끝 시각으로만 판단(진행 상태 값 없음, 대표 261221) */
