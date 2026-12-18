  // ○라이브러리 데이터(교재 예시 + 브라우저 저장 lx) — 라이브러리 화면 · 학교 화면(보조창 교과서 탭)이 함께 씀
  // 숫자 + 진도 단위 표기(한 곳) — 단위 값의 'n'이 숫자 자리: 'n쪽'→'3쪽' · 'P.n'→'P.3'. n 없는 옛 값('단원')은 숫자 뒤에 붙임('3단원'), 끝이 '.'인 옛 값('P.')은 'P.3'
  unitText(n, u) { if (n === '' || n == null) return ''; u = String(u == null || u === '' ? 'n단원' : u).trim(); if (u.includes('n')) return u.replace('n', String(n)); return /\.$/.test(u) ? u + n : n + u; }
  libData0() {
    return [];   /* 예시 교재는 tools/menus/library/seed.js(체험 데이터)로 옮김 */
  }
  libDataX(X) {
    X = X || {}; const del = X.del || {}, ED = X.ed || {}, MV = X.mv || {}, D = this.libData0();
    (X.add || []).forEach((a) => D.push(Object.assign({ status: '사용 중' }, a))); this.dupFix(D, X);
    const IMG = X.img || {}, ICO = X.ico || {};
    return D.filter((r) => !this.isDel(r, del)).map((r) => { const k = this.rowKey(r), o = ED[k], st = MV[k], im = IMG[k], ic = ICO[k], q = (o || st || im || ic) ? Object.assign({}, r, o || {}, st ? { status: st } : {}, im ? { img: im } : {}, ic ? { icon: ic } : {}) : r;
      return this.libKind(this.libSchFix(q)); });
  }
  // 사용 학교 = 학교 열쇠(id) 배열(대표 261211 합동 설계): 옛 이름 글('하다중학교, 새봄중학교')은 읽을 때 id로 한 번 바꿈 — 이름을 못 찾으면 비움(저장은 다음 고침 때 id로 남음)
  libSchL() { if (this._lsl) return this._lsl; const L = this.libSchL0(); this._lsl = L; Promise.resolve().then(() => { this._lsl = null; }); return L; }   /* 한 번 그리는 동안은 한 번만 읽음 */
  libSchL0() { if (typeof this.slL === 'function') return this.slL(); try { const L = JSON.parse(localStorage.getItem('hada-v3-schools') || 'null'); if (Array.isArray(L)) return L; } catch (e) { } return [['s1', '하다초등학교'], ['s2', '하다중학교'], ['s3', '새봄중학교'], ['s4', '하다고등학교'], ['s5', '새봄고등학교']].map((a) => ({ id: a[0], name: a[1], inUse: true })); }   /* 학교 목록 = 학교 화면의 저장 한 곳(라이브러리 화면엔 학교 코드가 없어 같은 저장을 직접 읽음 · 처음이면 학교 예시) */
  libSchIds(v) { const L = this.libSchL(), out = []; (Array.isArray(v) ? v : String(v == null ? '' : v).split(/\s*,\s*/)).forEach((x) => { x = String(x).trim(); const o = x && (L.find((s) => s.id === x) || L.find((s) => s.name === x)); if (o && out.indexOf(o.id) < 0) out.push(o.id); }); return out; }
  libSchFix(r) { const a = this.libSchIds(r.sch), same = Array.isArray(r.sch) && r.sch.length === a.length && r.sch.every((x, i) => x === a[i]); return same || (!r.sch && !a.length) ? r : Object.assign({}, r, { sch: a }); }
  // 사용 학교는 유형과 상관없이 어느 교재에서나 고름(대표 261212 — 학교 부교재·연계 교재도 있음). 학교를 골라도 교재 유형은 바뀌지 않음(교과서 보기 = 유형 걸러 보기 그대로)
  libKind(r) { return r.bk === '과정' || r.bk === '진도 프로그램' ? Object.assign({}, r, { bk: '프로그램' }) : r; }   /* 종류 값 = 서버 books.kind '교재' · '프로그램'(판 69) — 옛 저장값 '과정' · '진도 프로그램'은 읽을 때 '프로그램'으로 */
  // 한 학교의 교과서 = 쓰는 교재 중 사용 학교에 그 학교가 든 것(학교 보조창 '사용 교재' 탭)
  libTextbooks(school, X, sid) { const has = (v) => { const L = Array.isArray(v) ? v : String(v || '').split(/\s*,\s*/); return L.indexOf(school) >= 0 || (!!sid && L.indexOf(sid) >= 0); };   /* 사용 학교 = 학교 열쇠(id) 배열(승격 후) 또는 옛 이름 글(호환) — 이름이 바뀌어도 id로 이어짐(대표 261211) */
    return this.libDataX(X).filter((x) => x.status !== '보관' && has(x.sch));
  }
  // ○진도 줄 계산(공용: 진도 화면 · 홈 등이 같은 함수): 줄 = 클래스 × 교재(개별 학생 예외 줄 포함). 현재 단원 · 진도율 = 학습기록의 '나간 단원'에서 읽음(그 클래스·교재의 가장 최근 줄, 진도율 = 단원 번호 ÷ 교재 단원 수, 번호를 못 읽으면 저장된 값)
  progRecs(r) { const C = (a, n) => this.calCol('slogstd', a, n); return this.calLxRows('slogstd').filter((a) => C(a, '수업') === r.name && C(a, '교재') === r.book && (!r.stu || C(a, '학생') === r.stu)).sort((a, b) => String(C(b, '날짜')).localeCompare(String(C(a, '날짜')))); }   /* 학습기록 줄은 칸 이름으로 읽음(calCol — 고친 값 lx.ed 포함 calLxRows) */
  progRowsX(X) {
    X = X || {}; const del = X.del || {}, ED = X.ed || {}, MV = X.mv || {}, D = [], BK = {}; this.libDataX(this.calLx('lib')).forEach((b) => { BK[b.name] = b; });
    (X.add || []).forEach((a) => D.push(Object.assign({ status: '다음' }, a)));
    /* 반 교재(교재 추가 확인 단계 · 클래스 교재 칸에서 정한 클래스 × 교재)마다 진도 줄이 '다음'으로 저절로 생김 — 서버 class_books → progresses와 같은 규칙(이미 같은 클래스 × 교재 줄이 있으면 건너뜀) */
    this.cbRead().forEach((c) => { if (c && c.cls && c.book && BK[c.book] && !D.some((r) => r.name === c.cls && r.book === c.book && !r.stu)) D.push({ nid: 'cb-' + c.cls + '|' + c.book, name: c.cls, book: c.book, stu: '', how: '단원 순서', unit: '', rate: 0, status: '다음' }); });
    this.dupFix(D, X);
    return D.filter((r) => !this.isDel(r, del)).map((r) => { const k = this.rowKey(r), o = ED[k], st = MV[k], q = (o || st) ? Object.assign({}, r, o || {}, st ? { status: st } : {}) : Object.assign({}, r), b = BK[q.book], rc = this.progRecs(q)[0];
      if (b) q.subject = b.subject;
      const ru = rc ? this.calCol('slogstd', rc, '나간 단원') : ''; if (ru) { q.unit = ru; const n = parseInt(String(ru).replace(/[^0-9].*$/, ''), 10), t = b && +b.units; if (n > 0 && t > 0) q.rate = Math.min(1, n / t); }
      if (o && o.pos != null) { q.unit = o.pos; const n = parseInt(String(o.pos).replace(/[^0-9].*$/, ''), 10), t = b && +b.units; q.rate = n > 0 && t > 0 ? Math.min(1, n / t) : 0; }   /* 손으로 고친 위치(서버 진도 edit current_unit — 낮출 수 있음, 학습기록은 그대로) */
      return q; });
  }
  // 다른 화면용: 진도 화면의 저장(lx)을 읽어 같은 계산 → [{클래스, 교재, 진도율 0~1, 상태, 단원, 개별학생}]
  progRows() { return this.progRowsX(this.calLx('prog')).map((r) => ({ '클래스': r.name, '교재': r.book, '진도율': Number(r.rate) || 0, '상태': r.status, '단원': r.unit || '', '개별학생': r.stu || '' })); }
  subC() { if (this._subC) return this._subC; const o = this.subC0(); this._subC = o; Promise.resolve().then(() => { this._subC = null; }); return o; }   /* 한 번 그리는 동안은 한 번만 셈(카드마다 다시 세면 무거웠음, 대표 261218) */
  subC0() { const o = { '수학': this.optClr('파랑'), '영어': this.optClr('주황'), '국어': this.optClr('초록'), '과학': this.optClr('청록') }; if (this.subjRows) this.subjRows().forEach((r) => { const c = this.optColOf('영역', r[1]) || this.optColOf('교과', r[1]) || o[r[1]]; if (c) o[r[0]] = c; }); return o; }   /* 과목 색 = 그 과목 영역의 색(옵션 영역 · 옛 키 교과 · 없으면 큰 과목 처음 색) */   /* 과목 색(라이브러리 · 학교 화면이 함께) */
