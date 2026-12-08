  // ── 수업 > 보강 표 = 출결 화면 보강 목록 (db-specs "makeup"의 x — tools/mkup-inj.cjs가 출결 보강 계산을 떼어 옴) ──
  // 읽는 저장: hada-v3-screen-att(출결 화면 — marks · mk(배정·보강 안 함) · mks(보강 시간) · lmv). 출결 화면에서 바꾸면 storage 알림으로 다시 그림.
  // 한 줄 = 결석분 하나. 배정 전 = 출결 '보강 필요', 배정됨 = 보강 시간 · 정규 수업에 배정(앞으로), 끝남 = 보강 시간이 지났거나 '보강 안 함'.
  mkAtt() {
    let o = null; try { o = JSON.parse(localStorage.getItem('hada-v3-screen-att') || 'null'); } catch (e) {}
    const s = (o && o.s) || {};
    return { marks: s.marks || { '1-0': 'A', '1-1': 'L' }, mk: s.mk || {}, mks: s.mks || null, lmv: s.lmv || {}, dayOff: 0 };
  }
  mkListen() { if (this._mkOn || typeof window === 'undefined' || !window.addEventListener) return; this._mkOn = true;
    window.addEventListener('storage', (e) => { if (e.key === 'hada-v3-screen-att' || e.key === 'hada-v3-enr' || e.key === 'hada-v3-tt') this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); }); }
  stuData0() {
    this.mkListen(); const st = this.mkAtt(), { hm } = this.mvFmt(), LS0 = this.attLS(), NOW = 17 + 50 / 60, MK = st.mk, slots = st.mks || this.mkSeed();
    const p = (x) => String(x).padStart(2, '0'), iso = (off) => { const d = new Date(2026, 11, 9 + off); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
    const md = (t) => { const m = String(t || '').match(/(\d+)월 (\d+)일/); return m ? m[1] + '/' + m[2] : ''; };
    const subj = (c) => (String(c).match(/수학|영어|국어|과학/) || ['수업'])[0], out = [], used = {};
    const row = (k0, n, cls, when, status, d, t, who, why) => { let nm = n + ' ' + subj(cls) + ' 보강'; if (used[nm]) nm += ' ' + md(when); used[nm] = 1;
      out.push({ k0, name: nm, status, school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0, srt: (d || '9') + (t || ''),
        f: { '학생': n, '원래 수업': cls + ' ' + md(when), '보강 날짜': d || '', '시간': t || '', '강사': who || '', '사유': why } }); };
    const past = (x) => x.day < 0 || (x.day === 0 && x.e <= NOW);
    // 출결의 보강 필요 목록(오늘 결석 + 지난 결석분) — 배정 · 보강 안 함은 mk
    this.mkNeeds(st).forEach((n) => { const e = MK[n.k];
      if (!e) return row(n.k, n.n, n.cls, n.when, '배정 전', '', '', '', '결석');
      if (e.s === 'skip') return row(n.k, n.n, n.cls, n.when, '끝남', '', '', '', '보강 안 함 · ' + (e.why || ''));
      if (e.slot) { const x = slots.find((y) => y.id === e.slot); if (x) return row(n.k, n.n, n.cls, n.when, past(x) ? '끝남' : '배정됨', iso(x.day), hm(x.s) + '–' + hm(x.e), x.t, '결석'); }
      if (e.reg) { const l = LS0[e.reg.b] || {}; return row(n.k, n.n, n.cls, n.when, e.reg.day < 0 ? '끝남' : '배정됨', iso(e.reg.day), l.t || '', l.teacher || '', '결석'); }
      row(n.k, n.n, n.cls, n.when, '배정됨', '', '', '', '결석'); });
    // 보강 시간에 처음부터 잡혀 있던 학생(출결 예시) — 출결 필요 목록에서 온 학생(need)은 위에서 셈
    slots.forEach((x) => x.who.forEach((w) => { if (w.need) return;
      row(x.id + '|' + w.k, w.n, w.cls, w.note, past(x) ? '끝남' : '배정됨', iso(x.day), hm(x.s) + '–' + hm(x.e), x.t, '결석'); }));
    return out.sort((a, b) => (a.srt < b.srt ? -1 : a.srt > b.srt ? 1 : 0));
  }
