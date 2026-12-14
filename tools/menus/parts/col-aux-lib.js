  // ○칸 보조
  // ── 칸 보조 키 부품(2-1-61, 대표 261213 "부품 작업 쭉 진행") — cols[] 선언 키: norm · alias · posOnly · rule · fmt · upload ──
  //   "입력 값 규격"을 칸 명세에 선언하면 입력창 · 붙여넣기 · 채우기가 같은 규칙으로 정리·검사(손글 ceCheck 분기 대신). 키가 없는 칸은 동작 그대로.
  //   norm: 'digits' | 'phone' | 'bd' | 'day' | 'int' | 'num' | 'trim' | 'nospace' | 'upper' | 'lower' | (v) => v | [위 것들을 차례로]  = 저장 전 값 정리
  //   alias: { 입력 글: 정규 값 } | { 정규 값: [입력 글…] }  = 같은 뜻 다른 글을 한 값으로(대소문자 · 앞뒤 공백 무시). norm 뒤에 적용
  //   posOnly: true = 숫자 0 이상만(음수 막음) | 'strict' = 0보다 커야 함. 숫자 아니면 막음
  //   rule: (값, 줄 없음 → { k, a }) => 막는 글 | '' | { re: /정규식/, msg } | { min, max, len, oneOf: […], msg }  = 칸 규칙(맨 뒤, 막으면 저장 안 함)
  //   fmt: type:'num' 칸 = 'won' | 'cnt' | 'person' | 'num' | { unit } → numUnit(쉼표 + 단위, 표시 전용) 으로 읽음(colsWrap이 auxCols로) · 그 밖은 auxFmt(칸 이름, 값)로 보이는 글을 만듦(보기가 부름)
  //   upload: { accept: ['pdf', …] | 'image/*', maxMB, multiple? }  = 파일 칸. auxUpload(칸 이름, (파일들, 못 쓴 개수) => …)가 filePick(입력칸 블록)을 같은 선언으로 부름. 서버로 올리기 · 저장 = 엔진 큰 일(이 부품은 고르기 · 검사까지)
  //   여기 안 한 것: roll(역할 — 엔진에 역할 상태가 아직 없음) · via(뜻 확인 필요). 값은 읽지 않음.
  //   부르는 곳: core colsWrap(auxCols 한 줄) · 표 칸 ceCheck(auxCheck 한 줄). 코어는 이 두 이름만 앎.
  auxKeys() { return ['norm', 'alias', 'posOnly', 'rule', 'fmt', 'upload']; }
  auxCol(a) { return a ? (this.COLS() || []).concat(this.SPEC().xcols || []).find((c) => c && c.name === a && this.auxKeys().some((x) => c[x] != null)) || null : null; }
  auxNormV(n, v) { v = String(v == null ? '' : v);
    if (Array.isArray(n)) return n.reduce((s, x) => this.auxNormV(x, s), v);
    if (typeof n === 'function') { let o = v; try { o = n.call(this, v); } catch (e) { o = v; } return o == null ? '' : String(o); }
    const t = v.trim();
    switch (n) {
      case 'trim': return t;
      case 'nospace': return t.replace(/\s+/g, '');
      case 'digits': return t.replace(/\D/g, '');
      case 'int': { const m = t.replace(/[,\s]/g, '').match(/^-?\d+/); return m ? m[0] : t.replace(/[,\s]/g, ''); }
      case 'num': { const s = t.replace(/[,\s]/g, ''); return /^-?\d*\.?\d+$/.test(s) ? String(Number(s)) : s; }
      case 'phone': return this.fmtPh(t);
      case 'bd': return this.fmtBd(t);
      case 'day': return t.replace(/[-/]/g, '.');
      case 'upper': return t.toUpperCase();
      case 'lower': return t.toLowerCase();
      default: return t; } }
  auxAlias(A, v) { if (!A || typeof A !== 'object') return v; const k = String(v).trim().toLowerCase(); let o = v;
    Object.keys(A).forEach((x) => { const w = A[x]; if (Array.isArray(w)) { if (x.toLowerCase() === k || w.some((q) => String(q).trim().toLowerCase() === k)) o = x; } else if (x.trim().toLowerCase() === k) o = w; });
    return o; }
  auxRuleErr(R, v, at) { if (!R) return ''; if (typeof R === 'function') { try { return R.call(this, v, at || {}) || ''; } catch (e) { return ''; } }
    const m = R.msg || '', n = String(v).length;
    if (R.re && !R.re.test(v)) return m || '꼴이 맞지 않습니다';
    if (R.len != null && n !== R.len) return m || R.len + '자로 적어 주세요';
    if (R.min != null && n < R.min) return m || R.min + '자 이상 적어 주세요';
    if (R.max != null && n > R.max) return m || R.max + '자까지 적을 수 있습니다';
    if (Array.isArray(R.oneOf) && R.oneOf.map(String).indexOf(v) < 0) return m || '고를 수 있는 값: ' + R.oneOf.join(' · ');
    return ''; }
  /* 입력 한 칸 정리 · 검사 → { v, err } | null(보조 키 없는 칸). ceCheck 맨 앞에서 부름 — 돌려준 v로 기존 분기가 이어짐 */
  auxCheck(k, a, v, opts) { const c = this.auxCol(a); if (!c || (c.norm == null && c.alias == null && c.posOnly == null && c.rule == null)) return null;
    v = String(v == null ? '' : v).trim(); if (c.norm != null) v = this.auxNormV(c.norm, v); if (c.alias != null) v = this.auxAlias(c.alias, v);
    if (v === '') return { v, err: '' };
    if (c.posOnly) { const n = Number(String(v).replace(/,/g, '')); if (isNaN(n)) return { v, err: '숫자로 적어 주세요' }; if (n < 0) return { v, err: '0 이상의 숫자만 적을 수 있습니다' }; if (c.posOnly === 'strict' && n === 0) return { v, err: '0보다 큰 숫자를 적어 주세요' }; }
    const e = this.auxRuleErr(c.rule, v, { k, a }); return { v, err: e }; }
  /* 보이는 글 — fmt 'won' | 'cnt' | 'person' | 'num' | 'phone' | 'bd' | 'day' | 'pct' | (값, 칸) => 글 | { unit } */
  auxFmt(a, v) { const c = (this.COLS() || []).concat(this.SPEC().xcols || []).find((x) => x && x.name === a), f = c && c.fmt; if (!f || v == null || v === '') return v == null ? '' : String(v);
    const n = Number(String(v).replace(/,/g, '')), cm = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    if (typeof f === 'function') { try { return String(f.call(this, v, c)); } catch (e) { return String(v); } }
    if (f === 'phone') return this.fmtPh(v); if (f === 'bd') return this.fmtBd(v); if (f === 'day') return String(v).replace(/[-/]/g, '.');
    if (isNaN(n)) return String(v);
    if (f === 'pct') return (Math.abs(n) <= 1 ? Math.round(n * 100) : n) + '%';
    if (f === 'won') return this.wonText(n);
    const u = this.auxUnit(f); return u == null ? String(v) : cm(n) + u; }
  /* 돈 꼴 한 곳(⑥ 수납 금액 모듈, 대표 261214): 쉼표 + '원' · 음수 '-' · 0 = '0원' · 빈 값 = '—'(o.empty로 바꿈) · o.unit === false면 '원' 뺌. 재무 화면 손글 W(n)들이 이것을 씀 */
  wonText(v, o) { const O = o || {}; if (v == null || String(v).trim() === '') return O.empty != null ? O.empty : '—'; const n = typeof v === 'number' ? v : Number(String(v).replace(/[^0-9.-]/g, '')); if (isNaN(n)) return String(v); return (n < 0 ? '-' : '') + Math.abs(Math.round(n)).toLocaleString('ko-KR') + (O.unit === false ? '' : '원'); }
  auxUnit(f) { return f === 'won' ? '원' : f === 'cnt' ? '개' : f === 'person' ? '명' : f === 'num' ? '' : f && typeof f === 'object' && typeof f.unit === 'string' ? f.unit : null; }
  /* colsWrap가 부름 — fmt 이름이 단위꼴인 숫자 칸에 numUnit(표 그리기가 이미 읽는 키)을 이어 줌. 보조 키가 없으면 같은 배열 */
  auxCols(C) { if (!C || !C.map || !C.some((c) => c && c.fmt != null && c.type === 'num' && c.numUnit === undefined && this.auxUnit(c.fmt) != null)) return C;
    return C.map((c) => (c && c.fmt != null && c.type === 'num' && c.numUnit === undefined && this.auxUnit(c.fmt) != null ? Object.assign({}, c, { numUnit: this.auxUnit(c.fmt) }) : c)); }
  /* 파일 칸 — 선언한 꼴 · 크기로 파일 고르기. done(고른 파일들, 못 쓴 개수). 선언이 없으면 false */
  auxUpload(a, done) { const c = this.auxCol(a), U = c && c.upload; if (!U || typeof this.filePick !== 'function') return false; this.filePick({ accept: U.accept, multiple: !!U.multiple, maxMB: U.maxMB }, done); return true; }
  auxUploadTip(a) { const c = this.auxCol(a), U = c && c.upload; if (!U) return ''; const A = U.accept, t = Array.isArray(A) ? A.join(' · ') : A === 'image/*' ? '그림' : String(A || ''); return (t ? t + ' · ' : '') + (U.maxMB ? U.maxMB + 'MB까지' : '크기 제한 없음'); }
  // ●칸 보조
