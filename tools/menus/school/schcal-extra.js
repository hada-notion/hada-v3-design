  // ── 학사일정 덧붙임(대표 261211 "학교 › 학사일정 = 캘린더 + 표"): 줄 = 학교 저장(hada-v3-schools)의 학사일정 한 줄(학교 × 일정). 시험 · 방학 · 학교 행사 · 기타 탭 + 전체
  //   날짜 열(시작일 · 종료일)이 있어 공용 표의 캘린더 · 주간 · 연간 · 목록 보기가 저절로 켜짐(처음 보기 = 월간 캘린더). 줄은 읽기 전용 — 학교를 고르고 가져오기 · 수정은 학교 메뉴(보조창 학사일정 탭)
  /* 날짜 칸 선언(규칙 5-10, 대표 261213) — 새 키만 더함: kind · pair · src · note. 짝은 이름으로 연결(시작일 → 종료일) */
  plColX(n) { return n === '시작일' ? { kind: 'date', pair: 'pair-start → 종료일', src: 'input', note: '서버 school_events.starts_on · 화면은 학교 메뉴에서 가져오기(읽기 칸 ro)' } : n === '종료일' ? { kind: 'date', pair: 'pair-end', src: 'input', note: '서버 school_events.ends_on · 시작일과 같거나 비면 하루' } : null; }
  schKinds() { return ['시험', '방학', '학교 행사', '학교 휴업']; }   /* 서버 school_events 세부 구분 값 넷(3 서버 261215 확인: '기타'는 서버 값이 아님) */
  srcData0() {
    const out = [], K = this.schKinds();
    this.slL().filter((s) => s.inUse !== false).forEach((s) => (s.events || []).forEach((e) => {
      const k = K.includes(e.kind) ? e.kind : '학교 행사';   /* 모르는 값은 서버 기본값 '학교 행사' */
      out.push({ k0: 'sc:' + s.id + ':' + e.id, name: s.name + ' ' + e.name, status: k, f: { '구분': k, '학교': s.name, '학년': e.grade || '', '시작일': e.on, '종료일': e.end && e.end !== e.on ? e.end : '', '출처': e.src || '직접' } });
    }));
    return out.sort((a, b) => String(a.f['시작일']).localeCompare(String(b.f['시작일'])) || String(a.f['학교']).localeCompare(String(b.f['학교'])));
  }
  plPerm() { const why = '학사일정은 학교 메뉴에서 고릅니다 — 학교를 열어 학사일정 탭에서 나이스로 가져오거나 고칩니다';
    return { make: { v: '불가', why }, edit: { v: '불가', why }, trash: { v: '불가', why }, trashKind: 'none' }; }
  plAddOff() { return '학사일정은 학교 메뉴의 학교 보조창(학사일정 탭)에서 가져오거나 고칩니다'; }
