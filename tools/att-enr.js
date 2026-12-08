  // ── 출결 화면에 덧붙임(tools/build-app.cjs가 Attendance의 frameInit 앞에 넣음, 261208 예시 맞춤) ──
  // 수업 목록 = 공용 시간표 저장(hada-v3-tt, tools/tt-store.js) 중 그 날 요일·적용 기간에 걸린 줄
  // 명단 = 학생 표 예시 등록(Screens stuData0의 enr — 빌드 때 옮겨 옴) + 학생 > 등록 화면 저장(hada-v3-enr)
  // 클래스 담당 강사·색 = 등록 화면 클래스 표(gen-enroll-vals.js CLS) · 학년 색 = 학생 표 gradeC)
  attStu() { return __STU__; }
  attCLS() { return __CLS__; }
  attGRC() { return __GRC__; }
  attClsC(k0) { const P = { '중2 수학 A반': ['#DDF1E3', '#1E6B3A', '#F3FAF5'], '중3 수학 A반': ['#ECE3F8', '#5B3499', '#F8F4FC'], '중2 영어 클리닉': ['#E1EAFB', '#2349A3', '#F4F7FD'], '초6 수학 기초반': ['#FDEBD9', '#8A4A0B', '#FDF6EE'], '고1 영어 독해반': ['#D8F0EE', '#14625D', '#F2FAF9'] };
    return P[k0] || ['#EFEEEB', '#4A4842', '#F7F6F3']; }
  // 등록 줄(예시 + 저장 덧씌움) — Screens enrRows와 같은 순서: 예시 → 복제 → 새 등록 → 고친 값 · 종료 · 삭제
  attEnr() {
    let X = {}; try { X = (JSON.parse((typeof localStorage !== 'undefined' && localStorage.getItem('hada-v3-enr')) || '{}') || {}).lx || {}; } catch (e) { X = {}; }
    const ED = X.ed || {}, del = X.del || {}, end = X.end || {}, R = [];
    this.attStu().forEach((s) => (s.enr || []).forEach((e) => R.push({ k0: s.name + ' · ' + e[0], f: { '학생': s.name, '클래스': e[0], '등록일': e[1] || '', '종료일': e[2] || '' } })));
    (X.dup || []).forEach((d) => { const i = R.findIndex((r) => r.k0 === d.src); if (i >= 0) R.splice(i + 1, 0, { k0: d.name, f: Object.assign({}, R[i].f) }); });
    (X.bx || []).forEach((a) => R.push({ k0: a.name, f: Object.assign({}, a.f || {}) }));
    return R.map((r) => { const o = ED[r.k0], f = Object.assign({}, r.f, (o && o.f) || {}); if (end[r.k0]) f['종료일'] = end[r.k0]; if (f['클래스']) f['클래스'] = this.clsK0(f['클래스']);
      return { k0: r.k0, name: f['학생'] && f['클래스'] ? f['학생'] + ' · ' + f['클래스'] : r.k0, f }; }).filter((r) => !del[r.name] && !del[r.k0] && r.f['학생'] && r.f['클래스']);
  }
  attGrade(nm) { const s = this.attStu().find((x) => x.name === nm); if (s) return s.grade; let a = []; try { a = ((JSON.parse(localStorage.getItem('hada-v3-screen-stu') || '{}').s || {}).lx || {}).add || []; } catch (e) { a = []; } const x = a.find((y) => String(y.name || '').trim() === nm); return (x && (x.grade || (x.f || {})['학년'])) || ''; }
  // 날짜 d(YYYY-MM-DD)에 수강 중인 등록인가: 보류 아님 · 시작일 있음 · 시작일 ≤ d ≤ 종료일(비면 열림)
  attOnDay(f, d) { const st = f['등록일'] || ''; return f['보류'] !== '켬' && !!st && st <= d && (!f['종료일'] || f['종료일'] >= d); }
  // 수업 틀 = 시간표 줄 하나(번호 = 시간표 줄 순서, 출결 열쇠·이 주만 옮기기가 이 번호를 씀). who = 오늘(12/9) 이후에 끝나지 않은 등록 학생(날짜별로 attDay가 거름)
  attLS() {
    const T0 = '2026-12-09', hn = (t) => { const p = String(t || '0:0').split(':'); return +p[0] + (+p[1] || 0) / 60; }, C = this.attCLS(), E = this.attEnr();
    return this.ttL().map((x) => { const cc = this.attClsC(x.cls), C1 = C[x.cls] || [], who = [];
      E.forEach((r) => { if (r.f['클래스'] !== x.cls || r.f['보류'] === '켬' || (r.f['종료일'] && r.f['종료일'] < T0)) return; if (who.some((w) => w[0] === r.f['학생'])) return; who.push([r.f['학생'], this.attGrade(r.f['학생'])]); });
      return { s: hn(x.s), e: hn(x.e), t: x.s + '–' + x.e, name: this.clsNm(x.cls), cls: x.cls, day: x.day, from: x.from || '', to: x.to || '', room: x.room || '', teacher: C1[1] || '', n: who.length, bg: cc[0], ink: cc[1], band: cc[2], who }; });
  }
  // 그 날 이 클래스에 수강 중인 학생 { 이름: true/false } — 등록이 있는 학생만 값이 있음
  enrRoster(cls, d) { const R = {}; this.attEnr().forEach((r) => { if (r.f['클래스'] !== cls) return; const nm = r.f['학생']; R[nm] = R[nm] || this.attOnDay(r.f, d); }); return R; }
