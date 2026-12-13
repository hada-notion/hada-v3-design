  // ── 수업 > 수업 표 = 공용 시간표 × 날짜 (db-specs "lesson"의 x, inj로 출결 공용 글과 같이 붙음) ──
  // 한 줄 = 그 날 그 시간표 줄의 수업 한 회. 날짜 = 오늘 앞 9일 ~ 뒤 7일, 그 날 요일 · 적용 기간에 걸린 시간표 줄만.
  // 상태 = 지금보다 앞서 끝났으면 완료, 아니면 예정, 시간표 줄의 skip 날짜(클래스 › 시간표 휴강)면 휴강. 강사 = 클래스 담당. 정원 = 그 날 수강 중인 수강 학생 수.
  // 출석 수 = 출결 줄(날짜 · 수업별 상태)에서 센 출석 · 지각 수 / 정원 — 같은 날 · 같은 클래스 이름의 출결 줄 중 그 날 수강 중인 학생만(예시 + 고친 것 hada-v3-screen-attck의 lx.ed, 지운 줄 제외). 옛 marks 저장은 읽지 않음(쓰는 화면 없음). 출결 줄이 없는 수업도 0/정원
  lsT0() { const d = new Date(), p = (x) => String(x).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }   /* 기준일 = 실제 오늘(출결 줄 attDay(0)과 같음 — 홈 오늘 수업 출석이 맞게) */
  lsDays() { const R = [], DK = ['일', '월', '화', '수', '목', '금', '토'], p = (x) => String(x).padStart(2, '0');
    const n = new Date(); for (let o = -9; o <= 7; o++) { const dt = new Date(n.getFullYear(), n.getMonth(), n.getDate() + o); R.push({ iso: dt.getFullYear() + '-' + p(dt.getMonth() + 1) + '-' + p(dt.getDate()), md: (dt.getMonth() + 1) + '/' + dt.getDate(), day: DK[dt.getDay()] }); } return R; }   /* 기준일 앞 9일 · 뒤 7일 */
  lsAttIdx() { const X = this.calLx('attck') || {}, ED = X.ed || {}, del = X.del || {}, R = {}; (this.attData0() || []).forEach((r) => { if (this.isDel(r, del)) return; const o = ED[this.rowKey(r)], x = o ? Object.assign({}, r, o) : r, a = x.att; if (a !== '출석' && a !== '지각') return; const k = String(x.date || '').replace(/\./g, '-') + '|' + String(r.k0 || '').split('|')[1]; (R[k] = R[k] || {})[x.name] = 1; }); return R; }   /* 출결 줄에서 세기: {날짜|수업 이름: {출석 · 지각한 학생 이름}} — 세는 건 그 날 수강 중인 학생만 */
  lsListen() { if (this.lsOpenReq) this.lsOpenReq(); if (this._lsOn || typeof window === 'undefined' || !window.addEventListener) return; this._lsOn = true;
    window.addEventListener('storage', (e) => { if (e.key === 'hada-v3-screen-attck' || e.key === 'hada-v3-enr') this.setState({ ttRev: (this.state.ttRev || 0) + 1 }); }); }
  stuData0() {
    this.lsListen(); const L = this.ttL(), E = this.attEnr(), AI = this.lsAttIdx(), T0 = this.lsT0(), NOW = (() => { const d = new Date(), p = (x) => String(x).padStart(2, '0'); return p(d.getHours()) + ':' + p(d.getMinutes()); })(), out = [], used = {}, SL = {}; ((this.calLx('slogstd') || {}).add || []).forEach((a) => { if (a && !a.draft) SL[String(a.c2 || '') + '|' + String(a.c1 || '') + '|' + String(a.c0 || '')] = 1; });   /* 학습기록이 있는 (날짜|수업|학생) */
    this.lsDays().forEach((d) => L.forEach((x, li) => {
      if (!x.cls || x.day !== d.day || (x.from && x.from > d.iso) || (x.to && x.to < d.iso)) return;
      const who = {}; E.forEach((r) => { if (r.f['클래스'] === x.cls && this.attOnDay(r.f, d.iso, r.pz)) who[r.f['학생']] = 1; });
      const dot = d.iso.replace(/-/g, '.'), off = (x.skip || []).indexOf(dot) >= 0, n = Object.keys(who).length, done = d.iso < T0 || (d.iso === T0 && (x.e || '') <= NOW);
      const cn = this.clsNm(x.cls), att = Object.keys(who).filter((nm) => (AI[d.iso + '|' + cn] || {})[nm]).length + '/' + n;
      let nm = cn + ' ' + d.md; if (used[nm]) nm += ' ' + x.s; used[nm] = 1;
      out.push({ k0: x.k + '|' + d.iso, name: nm, status: off ? '휴강' : done ? '완료' : '예정', school: '', grade: '', reg: '', att: '', enr: [], ex: [], regCount: 0, srt: d.iso + ' ' + x.s,
        f: { '클래스': cn, '날짜': d.iso, '시간': x.s + '–' + x.e, '강사': this.clsTch(x.cls),   /* 담당 강사 = 공용 clsTch(클래스 화면 줄 · 직원 담당 반과 같은 함수) */ '출석 수': off ? '—' : att, '기록': off ? '' : !done ? '작성 전' : Object.keys(who).every((q) => SL[d.iso + '|' + cn + '|' + q]) ? '씀' : '작성 전' } });
    }));
    return out.sort((a, b) => (a.srt < b.srt ? 1 : a.srt > b.srt ? -1 : 0));
  }
