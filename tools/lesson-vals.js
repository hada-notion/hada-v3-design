  // ── 수업 > 수업 표 = 공용 시간표 × 날짜 (db-specs "lesson"의 x, inj로 출결 공용 글과 같이 붙음) ──
  // 한 줄 = 그 날 그 시간표 줄의 수업 한 회. 날짜 = 12/1~12/16(출결 화면 기준일 12/9 앞뒤 한 주), 그 날 요일 · 적용 기간에 걸린 시간표 줄만.
  // 상태 = 기준일 12/9 17:50(출결 '지금')보다 앞서 끝났으면 끝남, 아니면 예정. 강사 = 클래스 담당. 정원 = 그 날 수강 중인 등록 학생 수.
  // 출석 = 출결 화면 체크(브라우저 저장 hada-v3-screen-att의 marks, 출석 · 지각) / 정원 — 출결 체크는 아직 날짜를 나누지 않아 기준일(12/9) 수업에만 셈.
  lsT0() { return '2026-12-09'; }
  lsDays() { const R = [], DK = ['일', '월', '화', '수', '목', '금', '토'], p = (x) => String(x).padStart(2, '0');
    for (let d = 1; d <= 16; d++) { const dt = new Date(2026, 11, d); R.push({ iso: '2026-12-' + p(d), md: '12/' + d, day: DK[dt.getDay()] }); } return R; }
  lsMarks() { let o = null; try { o = JSON.parse(localStorage.getItem('hada-v3-screen-att') || 'null'); } catch (e) {} return (o && o.s && o.s.marks) || { '1-0': 'A', '1-1': 'L' }; }
  lsListen() { if (this._lsOn || typeof window === 'undefined' || !window.addEventListener) return; this._lsOn = true;
    window.addEventListener('storage', (e) => { if (e.key === 'hada-v3-screen-att' || e.key === 'hada-v3-enr') this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); }); }
  stuData0() {
    this.lsListen(); const L = this.ttL(), C = this.attCLS(), E = this.attEnr(), M = this.lsMarks(), T0 = this.lsT0(), NOW = '17:50', out = [], used = {};
    this.lsDays().forEach((d) => L.forEach((x, li) => {
      if (!x.cls || x.day !== d.day || (x.from && x.from > d.iso) || (x.to && x.to < d.iso)) return;
      const who = {}; E.forEach((r) => { if (r.f['클래스'] === x.cls && this.attOnDay(r.f, d.iso)) who[r.f['학생']] = 1; });
      const n = Object.keys(who).length, done = d.iso < T0 || (d.iso === T0 && (x.e || '') <= NOW);
      let att = ''; if (d.iso === T0) { const ks = Object.keys(M).filter((k) => k.indexOf(li + '-') === 0); if (ks.length) att = ks.filter((k) => M[k] === 'A' || M[k] === 'L').length + '/' + n; }
      const cn = this.clsNm(x.cls); let nm = cn + ' ' + d.md; if (used[nm]) nm += ' ' + x.s; used[nm] = 1;
      out.push({ k0: x.k + '|' + d.iso, name: nm, status: done ? '끝남' : '예정', school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0, srt: d.iso + ' ' + x.s,
        f: { '클래스': cn, '날짜': d.iso, '시간': x.s + '–' + x.e, '강사': (C[x.cls] || [])[1] || '', '출석': att, '기록': done ? '씀' : '쓰기 전' } });
    }));
    return out.sort((a, b) => (a.srt < b.srt ? 1 : a.srt > b.srt ? -1 : 0));
  }
