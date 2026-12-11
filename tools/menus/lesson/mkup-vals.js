  // ── 수업 > 보강 표 = 출결 화면 보강 목록 (db-specs "makeup"의 x — tools/mkup-inj.cjs가 출결 보강 계산을 떼어 옴) ──
  // 읽는 저장: hada-v3-screen-att(출결 화면 — marks · mk(배정·보강 안 함) · mks(보강 시간) · lmv). 출결 화면에서 바꾸면 storage 알림으로 다시 그림.
  // 한 줄 = 결석분 하나. 배정 전 = 출결 '보강 필요', 배정됨 = 보강 시간 · 정규 수업에 배정(앞으로), 끝남 = 보강 시간이 지났거나 '보강 안 함'.
  mkAtt() {
    let o = null; try { o = JSON.parse(localStorage.getItem('hada-v3-screen-att') || 'null'); } catch (e) {}
    const s = (o && o.s) || {};
    return { marks: s.marks || {}, mk: s.mk || {}, mks: s.mks || null, lmv: s.lmv || {}, dayOff: 0 };
  }
  mkListen() { if (this._mkOn || typeof window === 'undefined' || !window.addEventListener) return; this._mkOn = true;
    window.addEventListener('storage', (e) => { if (e.key === 'hada-v3-screen-att' || e.key === 'hada-v3-screen-attck' || e.key === 'hada-v3-enr' || e.key === 'hada-v3-tt') this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); }); }
  // 보강 필요 줄 = 출결 표(attck 저장 + 시간표×등록 줄)에서 '결석'인 줄(보강으로 온 줄 제외) — 출결을 바꾸면 보강 필요도 같이 바뀜(대표 261211 "따로 놀면 어긋남").
  //   열쇠 = 출결 줄 열쇠(날짜|수업|학생). 배정 · 보강 안 함은 그대로 hada-v3-screen-att 의 mk[열쇠]. 옛 계산(marks)은 안 씀.
  mkNeeds() {
    const X = this.calLx('attck') || {}, ED = X.ed || {}, del = X.del || {}, out = [];
    (this.attData0() || []).forEach((r) => { if (this.isDel(r, del) || r.mk) return; const o = ED[this.rowKey(r)], x = o ? Object.assign({}, r, o) : r; if (x.att !== '결석') return;
      const d = String(x.date || '').split('.'), cls = String(r.k0 || '').split('|')[1] || '';
      out.push({ k: r.k0, n: x.name, g: x.grade || '', b: 0, cls, when: (+d[1]) + '월 ' + (+d[2]) + '일', srt: x.date }); });
    return out.sort((a, b) => (a.srt < b.srt ? 1 : -1));
  }
  stuData0() {
    this.mkListen(); const st = this.mkAtt(), { hm } = this.mvFmt(), LS0 = this.attLS(), NOW = 17 + 50 / 60, MK = st.mk, slots = st.mks || this.mkSeed();
    const p = (x) => String(x).padStart(2, '0'), iso = (off) => { const d = new Date(2026, 11, 9 + off); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
    const md = (t) => { const m = String(t || '').match(/(\d+)월 (\d+)일/); return m ? m[1] + '/' + m[2] : ''; };
    const subj = (c) => (String(c).match(/수학|영어|국어|과학/) || ['수업'])[0], out = [], used = {};
    const row = (k0, n, cls, when, status, d, t, who, why) => { let nm = n + ' ' + subj(cls) + ' 보강'; if (used[nm]) nm += ' ' + md(when); used[nm] = 1;
      out.push({ k0, name: nm, status, school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0, srt: (d || '9') + (t || ''),
        f: { '학생': n, '원래 수업': cls + ' ' + md(when), '보강 날짜': d || '', '시간': t || '', '강사': who || '', '사유': why, '강의실': '' } }); };
    const past = (x) => x.day < 0 || (x.day === 0 && x.e <= NOW);
    // 출결의 보강 필요 목록(오늘 결석 + 지난 결석분) — 배정 · 보강 안 함은 mk
    this.mkNeeds(st).forEach((n) => { const e = MK[n.k];
      if (!e) return row(n.k, n.n, n.cls, n.when, '배정 전', '', '', '', '결석');
      if (e.s === 'skip') return row(n.k, n.n, n.cls, n.when, '끝남', '', '', '', '보강 안 함 · ' + (e.why || ''));
      if (e.s === 'plan' && e.date) { const nw = new Date(), p2 = (q) => String(q).padStart(2, '0'), now = nw.getFullYear() + '-' + p2(nw.getMonth() + 1) + '-' + p2(nw.getDate()) + ' ' + p2(nw.getHours()) + ':' + p2(nw.getMinutes());   /* 캘린더에서 끌어 놓은 배정(날짜 · 시작 · 끝 · 강사 · 강의실) */
        row(n.k, n.n, n.cls, n.when, e.date + ' ' + e.e0 <= now ? '끝남' : '배정됨', e.date, e.s0 + '–' + e.e0, e.who || '', '결석'); out[out.length - 1].f['강의실'] = e.room || ''; return; }
      if (e.slot) { const x = slots.find((y) => y.id === e.slot); if (x) return row(n.k, n.n, n.cls, n.when, past(x) ? '끝남' : '배정됨', iso(x.day), hm(x.s) + '–' + hm(x.e), x.t, '결석'); }
      if (e.reg) { const l = LS0[e.reg.b] || {}; return row(n.k, n.n, n.cls, n.when, e.reg.day < 0 ? '끝남' : '배정됨', iso(e.reg.day), l.t || '', l.teacher || '', '결석'); }
      row(n.k, n.n, n.cls, n.when, '배정됨', '', '', '', '결석'); });
    // 보강 시간에 처음부터 잡혀 있던 학생(출결 예시) — 출결 필요 목록에서 온 학생(need)은 위에서 셈
    slots.forEach((x) => x.who.forEach((w) => { if (w.need) return;
      row(x.id + '|' + w.k, w.n, w.cls, w.note, past(x) ? '끝남' : '배정됨', iso(x.day), hm(x.s) + '–' + hm(x.e), x.t, '결석'); }));
    return out.sort((a, b) => (a.srt < b.srt ? -1 : a.srt > b.srt ? 1 : 0));
  }
