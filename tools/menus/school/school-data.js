  // ○학교 자료 — 학교 표 · 시험 표가 같이 쓰는 저장 · 시험 계산(대표 261211): 학교 저장(hada-v3-schools) · 학년도 · 회차 · 응시 학생 · 성적. 학교 표(school-block.js)와 시험·성적 표(exam-extra.js)가 이 글을 같이 넣음
  // 저장 = [{ id, name, level, addr, url, office, code, inUse, sync:{ st, at, from, to, err }, events:[{ id, name, kind, on, end, grade, src }] }] — 예시 학교 · 학사일정(실제 학교 아님)
  slSeed() { const e = (id, name, kind, on, end, grade) => ({ id, name, kind, on, end: end || '', grade: grade || '', src: '나이스' });
    return [
      { id: 's1', name: '하다초등학교', level: '초등학교', addr: '예시시 하다로 12', url: 'https://hadacho.example.com', office: 'X10', code: '7000101', inUse: true, sync: null, events: [] },
      { id: 's2', name: '하다중학교', level: '중학교', addr: '예시시 하다로 40', url: 'https://hadajung.example.com', office: 'X10', code: '7000201', inUse: true,
        sync: { st: '완료', at: '2026-12-01T09:10', from: '2026-03-01', to: '2027-02-28', err: '' },
        events: [e('e1', '2학기 기말고사', '시험', '2026-12-14', '2026-12-16', '1~3학년'), e('e2', '겨울방학', '방학', '2026-12-31', '2027-02-28'), e('e3', '학교 축제', '학교 행사', '2026-12-23')].concat(this.slSeedX('s2')) },
      { id: 's3', name: '새봄중학교', level: '중학교', addr: '예시시 새봄길 7', url: 'https://saebomjung.example.com', office: 'X10', code: '7000202', inUse: true,
        sync: { st: '오류', at: '2026-12-08T18:30', from: '2026-03-01', to: '2027-02-28', err: '나이스에 닿지 못함 — 잠시 뒤 다시' },
        events: [e('e4', '2학기 기말고사', '시험', '2026-12-10', '2026-12-12', '1~3학년')].concat(this.slSeedX('s3')) },
      { id: 's4', name: '하다고등학교', level: '고등학교', addr: '예시시 하다로 88', url: 'https://hadago.example.com', office: 'X10', code: '7000301', inUse: true,
        sync: { st: '완료', at: '2026-12-02T10:00', from: '2026-03-01', to: '2027-02-28', err: '' },
        events: [e('e5', '2학기 기말고사', '시험', '2026-12-15', '2026-12-18', '1~2학년'), e('e6', '12월 모의고사', '시험', '2026-12-03', '', '1~2학년'), e('e7', '겨울방학', '방학', '2027-01-02', '2027-02-28')].concat(this.slSeedX('s4')) },
      { id: 's5', name: '새봄고등학교', level: '고등학교', addr: '', url: '', office: '', code: '', inUse: true, sync: null, events: [] },
      { id: 's6', name: '푸른숲중학교', level: '중학교', addr: '예시시 숲길 3', url: 'https://purunsup.example.com', office: 'X10', code: '7000203', inUse: false, sync: null, events: [] }]; }
  slL() { try { const v = localStorage.getItem('hada-v3-schools'); if (v == null) { const L = this.slSeed(); this.slSave(L); return L; } const L = JSON.parse(v); if (!Array.isArray(L)) return []; if (localStorage.getItem('hada-v3-schools-sv') !== '2') { L.forEach((r) => { const X = this.slSeedX(r.id); if (X.length && r.name === this.slSeed().find((q) => q.id === r.id).name) { r.events = (r.events || []).concat(X.filter((x) => !(r.events || []).some((y) => y.id === x.id))); } }); this.slSave(L); localStorage.setItem('hada-v3-schools-sv', '2'); } return L; } catch (e) { return this.slSeed(); } }
  slSave(L) { try { localStorage.setItem('hada-v3-schools', JSON.stringify(L)); } catch (e) {} }
  // 예시 학사일정(실제 학교 아님) — 한 학년도 흐름(개학 · 시험 · 방학 · 행사). 처음 만들 때 넣고, 이미 저장된 예시 학교에는 없는 줄만 더함(slL의 slSv)
  slSeedX(id) { const e = (i, name, kind, on, end, grade) => ({ id: i, name, kind, on, end: end || '', grade: grade || '', src: '나이스' });
    if (id === 's2') return [e('x1', '입학식 · 1학기 개학', '학교 행사', '2026-03-02'), e('x2', '1학기 중간고사', '시험', '2026-04-27', '2026-04-30', '1~3학년'), e('x3', '체육대회', '학교 행사', '2026-05-15'), e('x4', '1학기 기말고사', '시험', '2026-07-06', '2026-07-10', '1~3학년'), e('x5', '여름방학', '방학', '2026-07-20', '2026-08-23'), e('x6', '2학기 개학', '학교 행사', '2026-08-24'), e('x7', '2학기 중간고사', '시험', '2026-10-19', '2026-10-22', '1~3학년')];
    if (id === 's3') return [e('x8', '입학식 · 1학기 개학', '학교 행사', '2026-03-02'), e('x9', '1학기 중간고사', '시험', '2026-04-28', '2026-05-01', '1~3학년'), e('x10', '현장체험학습', '학교 행사', '2026-05-22'), e('x11', '1학기 기말고사', '시험', '2026-07-07', '2026-07-10', '1~3학년'), e('x12', '여름방학', '방학', '2026-07-21', '2026-08-24'), e('x13', '2학기 중간고사', '시험', '2026-10-20', '2026-10-23', '1~3학년')];
    if (id === 's4') return [e('x14', '3월 모의고사', '시험', '2026-03-26', '', '1~3학년'), e('x15', '1학기 중간고사', '시험', '2026-04-27', '2026-04-30', '1~3학년'), e('x16', '6월 모의고사', '시험', '2026-06-04', '', '1~3학년'), e('x17', '1학기 기말고사', '시험', '2026-07-06', '2026-07-10', '1~3학년'), e('x18', '여름방학', '방학', '2026-07-20', '2026-08-23'), e('x19', '9월 모의고사', '시험', '2026-09-02', '', '1~3학년'), e('x20', '2학기 중간고사', '시험', '2026-10-20', '2026-10-23', '1~3학년'), e('x21', '수학능력시험', '학교 행사', '2026-11-19')];
    return []; }
  slDay(on, end) { const f = (d) => String(d || '').slice(5).replace('-', '.'); return on ? f(on) + (end && end !== on ? '~' + f(end) : '') : ''; }
  // ── 시험 탭(대표 261211): 학년도마다 지필고사 4회차 자동 → 누르면 응시 학생 + 성적. 1단계 = 보기(점수는 예시, 입력 · 등급은 2단계)
  //   설계 원본 = 과제 261209-학교시험설계(학교 시험은 저장하지 않고 계산, 성적 school_scores는 학생 따라감). 학년도 = 3월 1일 ~ 다음 해 2월 말
  slRounds() { return ['1학기 중간고사', '1학기 기말고사', '2학기 중간고사', '2학기 기말고사']; }
  slSubjs() { return ['문학', '영어1', '공통수학', '물리'];   /* 시험 과목 = 옵션 사용 중 과목(대표 261213: 국어→문학 · 영어→영어1 · 수학→공통수학 · 과학→물리) */ }
  slYear(d) { d = d || new Date(); return d.getMonth() >= 2 ? d.getFullYear() : d.getFullYear() - 1; }
  slYears() { return [this.slYear()]; }   // 2단계: 성적이 저장된 해를 더함(대표 261211 — 성적 있는 해만 + 올해)
  // 학생 = 학생 표(브라우저 저장 hada-v3-screen-stu)의 지금 값 — 학교 이름이 같은 학생이 그 학교 응시 학생
  slStu() { let X = {}; try { X = ((JSON.parse(localStorage.getItem('hada-v3-screen-stu') || '{}') || {}).s || {}).lx || {}; } catch (e) { X = {}; }
    const ED = X.ed || {}, del = X.del || {}, out = [], put = (k, r) => { const e = Object.assign({}, r, ED[k] || {}); if (!e.name || del[k] || del[r.name]) return; out.push({ k, name: String(e.name).trim(), school: String(e.school || '').trim(), grade: String(e.grade || '').trim() }); };
    (this.attStu ? this.attStu() : []).forEach((r) => put(r.name, r)); (X.dup || []).forEach((d) => put('dup:' + d.name, d)); (X.add || []).forEach((a) => { if (!a.draft) put(a.nid, a); }); const SN = {}; this.slL().forEach((x) => { SN[x.name] = 1; }); return out.some((x) => SN[x.school]) ? out : out.concat(this.slDemoStu()); }
  // 그 회차의 학사일정 시험 줄(이름에 회차가 들어 있고 같은 학년도) — 없으면 null
  slExEv(r, y, rd) { const ev = (r.events || []).filter((e) => e.kind === '시험' && String(e.name).includes(rd) && this.slYear(new Date(String(e.on) + 'T00:00:00')) === y).sort((a, b) => String(a.on).localeCompare(String(b.on))); return ev[0] || null; }
  // 지났나 = 일정 끝날(없으면 시험일) < 오늘, 일정이 없으면 보통 시기(4/30 · 7/10 · 10/25 · 12/20)로 가늠
  slExPast(r, y, i) { const e = this.slExEv(r, y, this.slRounds()[i]), t = new Date(); t.setHours(0, 0, 0, 0);
    const d = e ? new Date(String(e.end || e.on) + 'T00:00:00') : new Date([y, y, y, y][i], [3, 6, 9, 11][i], [30, 10, 25, 20][i]); return d < t; }
  slHash(t) { let h = 7; for (const ch of String(t)) h = (h * 31 + ch.charCodeAt(0)) % 100003; return h; }
  slScore(stuK, y, i, sub) { return 52 + this.slHash(stuK + '|' + y + '|' + i + '|' + sub) % 47; }   // 예시 점수(52~98) — 2단계에서 저장 값이 먼저
  slExStu(r) { return this.slStu().filter((x) => x.school === r.name); }
  slExList(r, y, i) { const past = this.slExPast(r, y, i), S = this.slExStu(r), sub = this.slSubjs();
    const rows = S.map((x) => { const sc = past ? sub.map((b) => this.slScore(x.k, y, i, b)) : sub.map(() => null), got = sc.filter((v) => v != null); return Object.assign({}, x, { sc, avg: got.length ? Math.round(got.reduce((a, b) => a + b, 0) / got.length) : null }); });
    const gs = rows.filter((x) => x.avg != null); return { past, rows, avg: gs.length ? Math.round(gs.reduce((a, x) => a + x.avg, 0) / gs.length) : null }; }
  // 예시 학생(실제 학생 아님) — 학생 표에 학교가 적힌 학생이 하나도 없을 때만 학교 시험 · 시험 표가 보여 줄 명단
  slDemoStu() { return [['류태오', '하다중학교', '중3'], ['한소율', '하다중학교', '중1'], ['정서윤', '하다중학교', '중2'], ['백지안', '하다중학교', '중2'], ['고하준', '새봄중학교', '중1'], ['남서진', '새봄중학교', '중2'], ['유다온', '새봄중학교', '중3'],
    ['임도현', '하다고등학교', '고1'], ['신유나', '하다고등학교', '고1'], ['오세린', '하다고등학교', '고2'], ['권지호', '하다고등학교', '고3'], ['배하람', '새봄고등학교', '고2'], ['조민서', '새봄고등학교', '고3'], ['문서아', '하다초등학교', '초5'], ['양지우', '하다초등학교', '초6']].map(([name, school, grade]) => ({ k: 'demo:' + name, name, school, grade })); }
  // ●학교 자료
