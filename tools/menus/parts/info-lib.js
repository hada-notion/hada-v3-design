  // ○정보줄
  // ── 정보 줄(P51) + 값 모양(P43) — 개별 페이지 정보 탭 1단계(대표 261219 "새 부품 = 새 이름 · 새 파일"). 이 파일이 원본, Screens 의 이 구간은 assemble 이 만든 결과 ──
  //   기준: 서버 저장소 docs/기준/화면/조립-순서-기반먼저-261219.md §3 ①–⑧ · 정보탭-점검-261219.md P43 · P51.
  //   infoVals(spec) → 틀(tools/parts/tpl/info-rows.html)이 받는 값. spec = { title, secs: [{ t 구역 이름, rows: [{ id, label, v: 값 조각 | [값 조각…], hint }] }] }.
  //   값 조각 = ivText · ivChip · ivLink · ivPer · ivLong · ivDim — 값 하나 = 모양 하나. 빈 값은 늘 '비어 있음'(ivEmpty) 한 가지.
  //   날짜 = 늘 YYYY.MM.DD(요일)(ivDay) · 학교 줄만 YYYY.MM. 편집(P44 제자리 편집)은 1-2판에서 이 줄 위에 붙인다.
  ivText(t) { const s = String(t == null ? '' : t).trim(); return s ? { isT: true, t: s } : this.ivEmpty(); }
  ivEmpty() { return { isT: true, t: '비어 있음', dim: true }; }
  ivDim(t) { return { isT: true, t: String(t || ''), dim: true }; }
  ivLong(t) { const s = String(t == null ? '' : t).trim(); return s ? { isL: true, t: s } : this.ivEmpty(); }
  ivChip(t, c) { const s = String(t == null ? '' : t).trim(); if (!s) return this.ivEmpty(); const g = c || ['⟦값:회색-2⟧', '⟦값:회색-7⟧']; return { isC: true, t: s, bg: g[0], ink: g[1] }; }
  ivLink(t, mk) { const s = String(t == null ? '' : t).trim(); return s ? { isK: true, t: s, mk: mk || '학교' } : this.ivEmpty(); }   /* 연결 = 뿌리 표지 + 밑줄 이름(원본 '가기'는 1-4판 P47) */
  ivPer(t) { const s = String(t == null ? '' : t).trim(); return s ? { isP: true, t: s } : this.ivEmpty(); }   /* 학생 = 사람 표지(둥근 사각) + 이름(학교학년) */
  /* 날짜 한 꼴: 'YYYY.MM.DD' · 'YYYY-MM-DD' · 시각이 붙어도 → 'YYYY.MM.DD(요일)[ HH:mm]'. 못 읽으면 글 그대로 */
  ivDay(s) { const m = String(s || '').trim().match(/^(\d{4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})(?:[ T](\d{1,2}:\d{2}))?/); if (!m) return String(s || '').trim();
    const p = (x) => String(x).padStart(2, '0'), d = new Date(+m[1], +m[2] - 1, +m[3]); return m[1] + '.' + p(m[2]) + '.' + p(m[3]) + '(' + '일월화수목금토'[d.getDay()] + ')' + (m[4] ? ' ' + m[4] : ''); }
  ivAge(s) { const m = String(s || '').match(/^(\d{4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})/); if (!m) return ''; const T = this.today().split('-').map(Number); let a = T[0] - +m[1]; if (T[1] < +m[2] || (T[1] === +m[2] && T[2] < +m[3])) a--; return a >= 0 ? '만 ' + a + '세' : ''; }
  /* 학년 글(초1–고3) → 학년 수(1–12) · 학년도(3월 시작) · 학년으로 본 생년(③ '2012(추정)') */
  ivGradeN(g) { const m = String(g || '').match(/^(초|중|고)\s*(\d)/); return m ? { 초: 0, 중: 6, 고: 9 }[m[1]] + +m[2] : 0; }
  ivSchYear() { const T = this.today().split('-').map(Number); return T[1] >= 3 ? T[0] : T[0] - 1; }
  ivBirthGuess(g) { const n = this.ivGradeN(g); return n ? this.ivSchYear() - n - 6 : 0; }
  /* 학생 꼬리(⑦): 이름(학교 줄임 + 학년 수) — '하다중학교' · '중2' → 김하늘(하다중2) */
  ivStuTail(name, school, grade) { const nm = String(name || '').trim(), sc = String(school || '').trim().replace(/학교$/, ''), g = String(grade || '').match(/(\d)/); const tail = sc ? sc + (g ? g[1] : '') : String(grade || '').trim(); return tail ? nm + '(' + tail + ')' : nm; }
  infoVals(spec) {
    const S = spec || {}, secs = (S.secs || []).filter((x) => x && (x.rows || []).length);
    return { infOn: !!secs.length, infTitle: S.title || '정보', infSecs: secs.map((s, i) => ({ t: s.t || '', bt: i ? '1px solid ⟦값:회색-2⟧' : '0', pt: i ? '⟦값:간격-묶음⟧px' : '0', mt: i ? '⟦값:간격-묶음⟧px' : '0',
      rows: s.rows.map((r) => ({ id: r.id || r.label, label: r.label || '', hintOn: !!r.hint, hint: r.hint || '', act: '0',
        items: (Array.isArray(r.v) ? (r.v.length ? r.v : [this.ivEmpty()]) : [r.v || this.ivEmpty()]).map((x) => Object.assign({ isT: false, isL: false, isC: false, isK: false, isP: false, t: '', bg: '', ink: '' }, x, { ink2: x.dim ? '⟦값:회색-5⟧' : '⟦값:회색-9⟧' })) })) })) };
  }
  // ●정보줄
