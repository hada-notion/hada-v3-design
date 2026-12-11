  // ○라이브러리 데이터(교재 예시 + 브라우저 저장 lx) — 라이브러리 화면 · 학교 화면(보조창 교과서 탭)이 함께 씀
  libData0() {
    return [];   /* 예시 교재는 tools/menus/library/seed.js(체험 데이터)로 옮김 */
  }
  libDataX(X) {
    X = X || {}; const del = X.del || {}, ED = X.ed || {}, MV = X.mv || {}, D = this.libData0();
    (X.add || []).forEach((a) => D.push(Object.assign({ status: '쓰는 중' }, a))); this.dupFix(D, X);
    const IMG = X.img || {}, ICO = X.ico || {};
    return D.filter((r) => !this.isDel(r, del)).map((r) => { const k = this.rowKey(r), o = ED[k], st = MV[k], im = IMG[k], ic = ICO[k], q = (o || st || im || ic) ? Object.assign({}, r, o || {}, st ? { status: st } : {}, im ? { img: im } : {}, ic ? { icon: ic } : {}) : r;
      return this.libKind(this.libSchFix(q)); });
  }
  // 교과서 학교 = 학교 열쇠(id) 배열(대표 261211 합동 설계): 옛 이름 글('하다중학교, 새봄중학교')은 읽을 때 id로 한 번 바꿈 — 이름을 못 찾으면 비움(저장은 다음 고침 때 id로 남음)
  libSchL() { if (typeof this.slL === 'function') return this.slL(); try { const L = JSON.parse(localStorage.getItem('hada-v3-schools') || 'null'); if (Array.isArray(L)) return L; } catch (e) { } return [['s1', '하다초등학교'], ['s2', '하다중학교'], ['s3', '새봄중학교'], ['s4', '하다고등학교'], ['s5', '새봄고등학교']].map((a) => ({ id: a[0], name: a[1], inUse: true })); }   /* 학교 목록 = 학교 화면의 저장 한 곳(라이브러리 화면엔 학교 코드가 없어 같은 저장을 직접 읽음 · 처음이면 학교 예시) */
  libSchIds(v) { const L = this.libSchL(), out = []; (Array.isArray(v) ? v : String(v == null ? '' : v).split(/\s*,\s*/)).forEach((x) => { x = String(x).trim(); const o = x && (L.find((s) => s.id === x) || L.find((s) => s.name === x)); if (o && out.indexOf(o.id) < 0) out.push(o.id); }); return out; }
  libSchFix(r) { const a = this.libSchIds(r.sch), same = Array.isArray(r.sch) && r.sch.length === a.length && r.sch.every((x, i) => x === a[i]); return same || (!r.sch && !a.length) ? r : Object.assign({}, r, { sch: a }); }
  // 교과서 학교를 고르면 교재 유형에 '교과서'가 저절로 붙음(대표 261211 — 유형은 걸러 보는 표시, 학교 연결이 교과서의 뜻)
  libKind(r) { const sch = Array.isArray(r.sch) ? r.sch.join(',') : String(r.sch || '').trim(); return sch && r.kind !== '교과서' ? Object.assign({}, r, { kind: '교과서' }) : r; }   /* 유형은 옵션 '교재 유형' 한 값 */
  // 한 학교의 교과서 = 쓰는 교재 중 교과서 학교에 그 학교가 든 것(학교 보조창 '교과서' 탭)
  libTextbooks(school, X, sid) { const has = (v) => { const L = Array.isArray(v) ? v : String(v || '').split(/\s*,\s*/); return L.indexOf(school) >= 0 || (!!sid && L.indexOf(sid) >= 0); };   /* 교과서 학교 = 학교 열쇠(id) 배열(승격 후) 또는 옛 이름 글(호환) — 이름이 바뀌어도 id로 이어짐(대표 261211) */
    return this.libDataX(X).filter((x) => x.status !== '보관' && has(x.sch));
  }
  // ○진도 줄 계산(공용: 진도 화면 · 홈 등이 같은 함수): 줄 = 클래스 × 교재(개별 학생 예외 줄 포함). 현재 단원 · 진도율 = 수업 기록의 '나간 단원'에서 읽음(그 클래스·교재의 가장 최근 줄, 진도율 = 단원 번호 ÷ 교재 단원 수, 번호를 못 읽으면 저장된 값)
  progRecs(r) { return this.calLxRows('slogstd').filter((a) => a.c1 === r.name && a.c3 === r.book && (!r.stu || a.c0 === r.stu)).sort((a, b) => String(b.c2).localeCompare(String(a.c2))); }
  progRowsX(X) {
    X = X || {}; const del = X.del || {}, ED = X.ed || {}, MV = X.mv || {}, D = [], BK = {}; this.libDataX(this.calLx('lib')).forEach((b) => { BK[b.name] = b; });
    (X.add || []).forEach((a) => D.push(Object.assign({ status: '다음' }, a))); this.dupFix(D, X);
    return D.filter((r) => !this.isDel(r, del)).map((r) => { const k = this.rowKey(r), o = ED[k], st = MV[k], q = (o || st) ? Object.assign({}, r, o || {}, st ? { status: st } : {}) : Object.assign({}, r), b = BK[q.book], rc = this.progRecs(q)[0];
      if (b) q.subject = b.subject;
      if (rc && rc.c4) { q.unit = rc.c4; const n = parseInt(String(rc.c4).replace(/[^0-9].*$/, ''), 10), t = b && +b.units; if (n > 0 && t > 0) q.rate = Math.min(1, n / t); }
      return q; });
  }
  // 다른 화면용: 진도 화면의 저장(lx)을 읽어 같은 계산 → [{클래스, 교재, 진도율 0~1, 상태, 단원, 개별학생}]
  progRows() { return this.progRowsX(this.calLx('prog')).map((r) => ({ '클래스': r.name, '교재': r.book, '진도율': Number(r.rate) || 0, '상태': r.status, '단원': r.unit || '', '개별학생': r.stu || '' })); }
  subC() { return { '수학': this.optClr('파랑'), '영어': this.optClr('주황'), '국어': this.optClr('초록'), '과학': this.optClr('청록') }; }   /* 과목 색(라이브러리 · 학교 화면이 함께) */
