  // ── 출결 화면에 덧붙임(tools/build-app.cjs가 Attendance의 frameInit 앞에 넣음, 261208 예시 맞춤) ──
  // 수업 목록 = 공용 시간표 저장(hada-v3-tt, tools/tt-store.js) 중 그 날 요일·적용 기간에 걸린 줄
  // 명단 = 학생 표 예시 등록(Screens stuData0의 enr — 빌드 때 옮겨 옴) + 클래스 > 수강학생 화면 저장(hada-v3-enr)
  // 클래스 담당 강사·색 = 비어 있음(옛 등록 화면 표는 261212 은퇴)
  attStu() { return __STU__; }
  attClsC(k0) { const P = {};
    return P[k0] || ['⟦값:회색-2|글자⟧', '⟦값:회색-7|글자⟧', '#F7F6F3']; }
  // 등록 줄 = 공용 조립 enrAll(card-lib, 학생 표 예시 포함) + 클래스 칸만 클래스 열쇠로(출결 시간표 줄이 열쇠로 비교)
  attEnr() { return this.enrAll({ src: this.attStu() }).map((r) => { const f = Object.assign({}, r.f); f['클래스'] = this.clsK0(f['클래스']); return Object.assign({}, r, { f, name: f['학생'] + ' · ' + f['클래스'] }); }); }
  /* 그 수강이 이 시간표 줄에 다니는가(서버 판 121 — 수강 시간 줄이 없으면 출석이 생기지 않음): 수강 시간 줄(enrollment_slots)에 이 시간표 줄 열쇠가 있을 때만. 옛 '시간 줄이 없으면 클래스 시간표 전부' 갈래는 없음.
     시간표 줄 열쇠가 없는 줄(보강 등) · 서버 길(수강목록이 시간 줄 id를 주지 않음 — 명단은 서버가 셈)은 거르지 않음 */
  attInSlot(r, x) { if (!x || !x.k || (this.srvOn && this.srvOn())) return true; const L = r && r.f && r.f.enrollment_slots; return Array.isArray(L) && L.some((s) => s && s.timetable_id === x.k); }
  attGrade(nm) { const s = this.attStu().find((x) => x.name === nm); if (s) return s.grade; let a = []; try { a = ((JSON.parse(localStorage.getItem('hada-v3-screen-stu') || '{}').s || {}).lx || {}).add || []; } catch (e) { a = []; } const x = a.find((y) => String(y.name || '').trim() === nm); return (x && (x.grade || (x.f || {})['학년'])) || ''; }
  // 날짜 d(YYYY-MM-DD)에 수강 중인 등록인가 = 공용 enrOnAt(시작일 · 종료일 · 휴원 기간 pz, 학생 세션 261213 — 수강 줄 '보류'는 서버에 없음). pz = attEnr 줄의 pz
  attOnDay(f, d, pz) { return this.enrOnAt(f['수강 시작일'] || '', f['퇴원일'] || f['종료일'] || '', pz || [], false, d); }
  // 수업 틀 = 시간표 줄 하나(번호 = 시간표 줄 순서, 출결 열쇠·이 주만 옮기기가 이 번호를 씀). who = 오늘(12/9) 이후에 끝나지 않은 수강 학생(날짜별로 attDay가 거름)
  attLS() {
    const T0 = '2026-12-09', hn = (t) => { const p = String(t || '0:0').split(':'); return +p[0] + (+p[1] || 0) / 60; }, E = this.attEnr();
    return this.ttL().map((x) => { const cc = this.attClsC(x.cls), who = [];
      E.forEach((r) => { if (r.f['클래스'] !== x.cls || !this.attInSlot(r, x) || (r.f['퇴원일'] && r.f['퇴원일'] < T0) || this.enrPaused(r.f['수강 시작일'] || '', r.f['퇴원일'] || '', r.pz || [], T0)) return; if (who.some((w) => w[0] === r.f['학생'])) return; who.push([r.f['학생'], this.attGrade(r.f['학생'])]); });
      return { s: hn(x.s), e: hn(x.e), t: x.s + '–' + x.e, name: this.clsNm(x.cls), cls: x.cls, day: x.day, from: x.from || '', to: x.to || '', room: x.room || '', teacher: this.clsTch(x.cls), n: who.length, bg: cc[0], ink: cc[1], band: cc[2], who }; });
  }
