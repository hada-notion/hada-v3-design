  // ── `보강 잡기` 공용 창(대표 261212 · 구현계획 9단계 · 절 ④): 보강 표 배정 전 줄에서 한 창으로 — 기존 보강 수업 고르기 또는 새 보강 수업 추가(날짜 · 시작 · 끝 · 강의실) → 명단 n → n+1 미리보기 → 과거 날짜 경고(막지 않음, 바로 `완료`으로 감) → 배정.
  //   서버 근거: 보강 수업은 시간표 없는 수업(`create lessons`, 원장·실장)이고 배정은 `assignMakeup {absence, lesson}` 1 결석 → 1 수업(추가 + 배정 = 두 호출, 실패하면 다시). 보강 취소 창구는 출석 줄 `trash`. 조교는 단추 꺼짐.
  //   저장 = hada-v3-screen-att 의 mk[결석키] = { s:'plan', date, s0, e0, who, room, n, g, note, when, what } — 보강 캘린더 끌어 놓기(mkup-cal.js)와 같은 모양. 같은 반의 다른 학생이 같은 날짜 · 시간으로 이미 잡혀 있으면 그 수업이 `기존 보강 수업`으로 나옴.
  //   출결 결석 줄 시작 지점은 출결 화면(AttStd)이 이 선언을 같이 쓰도록 옮길 때 연결(지금은 보강 표 단추만 · 같은 선언).
  mkCanAssign() { try { const R = (window.hadaRole && window.hadaRole.role()) || localStorage.getItem('hada-v3-role') || '원장'; return /원장|실장|관리자/.test(R); } catch (e) { return true; } }
  mkSlotsOf(cls) {   /* 같은 반 결석분에 이미 잡힌 보강 수업(날짜 · 시작 · 끝이 같은 것끼리 한 수업) → [{ k, date, s0, e0, who, room, n }] */
    const MK = this.mkAtt().mk || {}, M = {}; Object.keys(MK).forEach((k) => { const e = MK[k]; if (!e || e.s !== 'plan' || !e.date || !String(e.note || '').startsWith(cls + ' ')) return; const sk = e.date + '|' + e.s0 + '|' + e.e0; (M[sk] = M[sk] || { k: sk, date: e.date, s0: e.s0, e0: e.e0, who: e.who || '', room: e.room || '', n: 0 }).n++; });
    return Object.keys(M).map((k) => M[k]).sort((a, b) => (a.k < b.k ? -1 : 1)); }
  mkAssignDecl(r) {
    const N = this.mkNeeds().find((x) => x.k === r.k0), T = this.lsT0 ? this.lsT0() : (() => { const d = new Date(), p = (x) => String(x).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); })();
    const tom = (() => { const d = new Date(), p = (x) => String(x).padStart(2, '0'); d.setDate(d.getDate() + 1); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); })(), md = (s) => String(s || '').slice(5).replace('-', '/');
    let rooms = []; try { rooms = (JSON.parse(localStorage.getItem('hada-v3-room') || '[]') || []).filter((x) => x.on !== false).map((x) => x.name); } catch (e) { rooms = []; }
    return (v) => {
      const SL = N ? this.mkSlotsOf(N.cls) : [], pick = v.slot === undefined ? '' : v.slot, ex = SL.find((x) => x.k === pick), isNew = !ex,
        date = ex ? ex.date : (v.date === undefined ? tom : v.date), s0 = ex ? ex.s0 : (v.s0 === undefined ? '16:00' : v.s0), e0 = ex ? ex.e0 : (v.e0 === undefined ? '17:30' : v.e0), room = ex ? ex.room : (v.room || ''), past = !!date && date < T;
      const lines = [{ t: ex ? '기존 보강 수업에 배정 · 명단 ' + ex.n + ' → ' + (ex.n + 1) + '명' : '새 보강 수업 추가 · 명단 0 → 1명' }, { t: (date ? md(date) : '날짜 없음') + ' ' + s0 + '–' + e0 + (room ? ' · ' + room : '') }]
        .concat(past ? [{ t: '지난 날짜입니다 — 배정하면 바로 「완료」으로 가서 이 표의 배정 전 · 배정됨에서 사라집니다', dot: this.optBy('빨강').dot }] : [])
        .concat([{ t: '결석 줄은 「배정됨」으로 바뀜', s: '학부모 보강 안내는 담당자가 직접 보냅니다(자동 발송 없음)' }]);
      return { title: '보강 잡기', whoT: '보강이 필요한 학생', who: N ? [N.n + ' · ' + N.cls + ' ' + N.when + ' 결석'] : [], okT: '배정', doneW: '완료', runW: '처리 중',
        okOff: !N ? '이미 배정됐거나 없는 줄입니다' : !this.mkCanAssign() ? '보강을 잡는 일은 원장·실장만 합니다' : isNew && (!date || !s0 || !e0) ? '날짜와 시간을 정해 주세요' : isNew && e0 <= s0 ? '끝나는 시각이 시작보다 늦어야 합니다' : '',
        fields: [{ id: 'slot', label: '보강 수업', kind: 'sel', v: pick, opts: [{ v: '', t: '새 보강 수업 추가' }].concat(SL.map((x) => ({ v: x.k, t: md(x.date) + ' ' + x.s0 + '–' + x.e0 + ' · ' + x.n + '명' }))) }]
          .concat(isNew ? [{ id: 'date', label: '날짜', kind: 'date', v: date }, { id: 's0', label: '시작', kind: 'time', v: s0 }, { id: 'e0', label: '끝', kind: 'time', v: e0 }].concat(rooms.length ? [{ id: 'room', label: '강의실', kind: 'sel', v: room, opts: [{ v: '', t: '정하지 않음' }].concat(rooms.map((n) => ({ v: n, t: n }))) }] : []) : []),
        lnT: '이 일이 일으키는 것', lines, warn: past ? '지난 날짜에도 배정할 수 있습니다(막지 않음)' : '', resultT: (N ? N.n : '') + ' 보강을 ' + md(date) + ' ' + s0 + '에 배정했습니다',
        ok: () => { if (!N) return { ok: 0, fail: ['이미 배정됐거나 없는 줄입니다'] };
          let st = {}; try { st = JSON.parse(localStorage.getItem('hada-v3-screen-att') || '{}') || {}; } catch (e) { st = {}; }
          const S = st.s || {}, mk = Object.assign({}, S.mk || {}), a = String(date).split('-').map(Number);
          mk[N.k] = { s: 'plan', date, s0, e0, who: ex ? ex.who : '', room, n: N.n, g: N.g, note: N.cls + ' ' + N.when + ' 결석분', when: a[1] + '월 ' + a[2] + '일 ' + s0, what: '보강 시간 ' + s0 + '–' + e0 };
          try { localStorage.setItem('hada-v3-screen-att', JSON.stringify(Object.assign({ v: 2 }, st, { s: Object.assign({}, S, { mk }) }))); } catch (e) { return { ok: 0, fail: ['저장하지 못했습니다 — 다시 시도해 주세요'] }; }
          this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); return { ok: 1, fail: [] }; } };
    }; }
  plBtns(r) {
    if (!r || r.status !== '배정 전') return [];
    return [{ id: 'assign', t: '보강 잡기', tone: 'primary', off: this.mkCanAssign() ? undefined : '보강을 잡는 일은 원장·실장만 합니다', go: () => this.openConfirm(this.mkAssignDecl(r), '보강 잡기') }]; }
