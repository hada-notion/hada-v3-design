  // ── 보강 캘린더(주간): '배정 전' 카드를 끌어 놓아 배정(공용 캘린더 트레이, 캘린더 세션 합의 261211). 저장 = hada-v3-screen-att 의 mk[결석키] = { s:'plan', date, s0, e0, who, room, n, g, note, when, what } ──
  SPEC() { if (this._spM) return this._spM; const s = this.SPEC0(); if (!s.cal) return (this._spM = s);
    const hh = (x) => { const H = Math.floor(x + 1e-6), M = Math.round((x - H) * 60); return String(H).padStart(2, '0') + ':' + String(M).padStart(2, '0'); }, p2 = (q) => String(q).padStart(2, '0');
    s.cal.tray = { title: '배정 전',
      open: (key) => { const R = this.rows(), i = R.findIndex((x) => x.k0 === key); if (i >= 0) setTimeout(() => this.setState({ row: i, none: false, aside: true, dtab: 0 }), 60); else this.flash('이미 배정됐거나 없는 줄입니다'); },   /* 뗀 직후 이어지는 click이 달력 빈 곳 누름(보조창 닫음)으로 받아 닫던 것 → 60ms 미뤄 연다. 칩을 끌지 않고 눌러 뗌 = 보강 상세 보조창 열기(현황 줄과 같은 보조창, 검수 261215 · 공용 캘린더 tray.open) */
      rows: () => { const MK = this.mkAtt().mk || {}; return this.mkNeeds(this.mkAtt()).filter((n) => !MK[n.k]).map((n) => ({ key: n.k, t: n.n + ' 보강', sub: n.cls + ' ' + n.when + ' 결석', dur: 1.5 })); },
      put: (key, o) => { const n = this.mkNeeds(this.mkAtt()).find((x) => x.k === key); if (!n) return '이미 배정됐거나 없는 줄입니다';
        let st = {}; try { st = JSON.parse(localStorage.getItem('hada-v3-screen-att') || '{}') || {}; } catch (e) { st = {}; }
        const S = st.s || {}, mk = Object.assign({}, S.mk || {}), d = o.day, date = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
        mk[key] = { s: 'plan', date, s0: hh(o.s), e0: hh(o.e), who: o.who || '', room: o.room || '', n: n.n, g: n.g, note: n.cls + ' ' + n.when + ' 결석분', when: (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + hh(o.s), what: '보강 시간 ' + hh(o.s) + '–' + hh(o.e) };
        try { localStorage.setItem('hada-v3-screen-att', JSON.stringify(Object.assign({ v: 2 }, st, { s: Object.assign({}, S, { mk }) }))); } catch (e) {}
        this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); return n.n + ' 보강을 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + hh(o.s) + '에 배정했습니다'; } };
    return (this._spM = s); }
