  // ○계산 칸
  // ── 계산 칸 부품(2-3-22 ⑱ calc, 대표 261213 "부품에 집중") — 명세 cols[].calc 한 줄로 평균 · 합계 · 등급 · 백분률 같은 계산 칸. 규격 = 장 C-P56 ──
  /* 칸 명세에 get이 없고 calc: { op, of, … }가 있으면 cxCols가 get을 만들고 읽기 전용(ro)으로 — 화면은 cols: this.cxCols([…]) 한 번만 감쌈(코어는 안 바뀜).
     저장하지 않고 줄을 읽을 때마다 계산(학교 시험은 계산, 사람이 적은 점수만 저장 — 서버 school_scores 원칙). of = 같은 cols 안 칸 이름 배열(그 칸의 get 값을 읽음). 없는 칸 이름 · 모르는 op = 명세를 만들 때 오류
     op: sum 합 · avg 평균 · min · max · count(숫자가 든 칸 수) · wavg 가중 평균(w = of와 같은 길이 가중치) · diff of[0] − of[1] · ratio of[0] ÷ of[1](pct: true면 ×100 — 서버 school_scores.percent = round(rank ÷ takers × 100, 1)와 같은 식) · band 구간 글(bands: [[최소, '글'], …] 큰 최소부터 첫 맞음 · 등급 = '1등급' 꼴, 서버 grade_rank 규칙 ^[1-5]등급$ 그대로)
     옵션: round = 소수 자릿수(없으면 avg · wavg · ratio · diff는 그대로, ratio+pct는 1) · min = 숫자가 든 칸이 이만큼 이상일 때만(기본 1, ratio · diff · band는 모든 입력) · empty = 못 셀 때 글(기본 빈 글) · unit = 뒤에 붙일 글('점' · '%') · below = band에서 어느 구간에도 안 맞을 때 글 */
  /* roll(2-1-62 ⑭): 한 줄 안의 하위 배열을 모아 한 칸 값으로 — roll: { from: '줄 칸 이름(배열)', agg: 'count' | 'sum' | 'max' | 'min' | 'last', key?: '배열 원소 안 칸', fmt?: 'size' | 'date', unit?, empty? }. count = 원소 수(0도 0), 나머지는 key 값(숫자면 숫자로, 아니면 글로 견줌 — 날짜 글 max = 가장 늦은 날), 빈 배열 = empty(기본 빈 글). fmt는 roll 안에 둠(칸 맨 위 fmt는 칸 보조 키 col-aux 몫)
     via(2-1-62 ⑭): 칸 값을 옵션 목록의 다른 칸으로 한 번 건너 읽기 — via: { from: '같은 표 칸 이름', opt: '옵션 탭 이름', key?: 'p'(기본), empty? }. 옵션 줄(optRows, 없으면 처음 값 OPTD)에서 이름(n)이 from 칸 값인 줄의 key 칸을 돌려줌(예 과목 → 소속 영역 p). 둘 다 읽기 전용 계산 칸, 저장 안 함 */
  cxFmt(v, f) { if (v === '' || v == null) return v; if (f === 'size') { const n = +v || 0; return n >= 1048576 ? (n / 1048576).toFixed(1) + 'MB' : n >= 1024 ? Math.round(n / 1024) + 'KB' : n ? n + 'B' : '0B'; } if (f === 'date') { const m = /(\d{4})\D(\d{1,2})\D(\d{1,2})/.exec(String(v)); return m ? m[1] + '.' + String(+m[2]).padStart(2, '0') + '.' + String(+m[3]).padStart(2, '0') : String(v); } return v; }
  cxRoll(S, r) {
    let A = r ? r[S.from] : null; if (!Array.isArray(A) && r && r.f) A = r.f[S.from]; if (!Array.isArray(A)) A = [];
    const E = S.empty == null ? '' : S.empty, u = S.unit || '', pick = (x) => (S.key && x != null && typeof x === 'object' ? x[S.key] : x);
    if (S.agg === 'count') { const c = this.cxFmt(A.length, S.fmt); return u ? c + u : c; }
    const V = A.map(pick).filter((x) => x != null && x !== ''); if (!V.length) return E;
    let x; const N = V.map((q) => this.cxNum(q)), allN = V.every((q) => typeof q === 'number' || /^\s*-?\d+(\.\d+)?\s*$/.test(String(q)));   /* 견줄 때 숫자로 읽는 건 순수 숫자 글뿐('2026-03-01' 같은 날짜 글을 2026으로 읽지 않게) */
    if (S.agg === 'sum') { x = N.filter((q) => q != null).reduce((p, q) => p + q, 0); x = Number(x.toFixed(this.cxDec(N))); }
    else if (S.agg === 'last') x = V[V.length - 1];
    else { const W = allN ? N : V.map(String); x = W.reduce((p, q) => (S.agg === 'max' ? (q > p ? q : p) : (q < p ? q : p))); }
    const f = this.cxFmt(x, S.fmt); return u ? f + u : f;
  }
  cxVia(S, v) { if (v == null || v === '') return S.empty == null ? '' : S.empty; const k = S.key || 'p', n = String(v); let m = null; try { m = (this.optRows(S.opt) || []).find((q) => q && String(q.n) === n); } catch (e) { m = null; } if (!m) { try { m = (((this.optD0 ? this.optD0() : this.OPTD()) || {})[S.opt] || []).find((q) => q && String(q.n) === n); } catch (e) { m = null; } } const o = m && m[k]; return o == null || o === '' ? (S.empty == null ? '' : S.empty) : o; }
  cxNum(v) { if (v == null || v === '') return null; if (typeof v === 'number') return isFinite(v) ? v : null; const t = String(v).replace(/[^0-9.-]/g, ''); if (t === '') return null; const n = Number(t); return isFinite(n) ? n : null; }   /* 숫자 읽기 — 공용 표 숫자 칸 판정(cmpA · 거르기)과 같은 규칙: 글에서 0-9 . - 만 남겨 Number로('88점' · '2등급' · '1,234' 모두 숫자, 글자만 · 빈 글 = null, 남은 꼴이 숫자가 아니면 null) */
  cxDec(A) { let d = 0; A.forEach((q) => { if (q == null) return; const m = /\.(\d+)/.exec(String(q)); if (m) d = Math.max(d, Math.min(10, m[1].length)); }); return d; }   /* 들어온 수의 소수 자리 최대값 — 합 · 차 · 최소 · 최대의 기본 반올림 자리(33.3 + 66.6 = 99.9, 부동소수 꼬리 없앰) */
  cxOps() { return { sum: 1, avg: 1, min: 1, max: 1, count: 1, wavg: 1, diff: 1, ratio: 1, band: 1 }; }
  cxCalc(S, v) {   /* 입력 숫자 배열(비면 null) → 값. 칸 계산 · 입력 격자 calc fn이 같이 씀 */
    const op = S.op, N = v.filter((x) => x != null), n = N.length, need = op === 'ratio' || op === 'diff' || op === 'band' ? v.length : (S.min == null ? 1 : +S.min), E = S.empty == null ? '' : S.empty;
    if (n < need || (op !== 'count' && !n)) return E;
    let x;
    if (op === 'sum') x = N.reduce((p, q) => p + q, 0); else if (op === 'avg') x = N.reduce((p, q) => p + q, 0) / n; else if (op === 'min') x = Math.min.apply(null, N); else if (op === 'max') x = Math.max.apply(null, N); else if (op === 'count') x = n;
    else if (op === 'wavg') { const W = S.w || []; let a = 0, b = 0; v.forEach((q, i) => { if (q != null && +W[i] > 0) { a += q * W[i]; b += +W[i]; } }); if (!b) return E; x = a / b; }
    else if (op === 'diff') x = v[0] - v[1];
    else if (op === 'ratio') { if (!v[1]) return E; x = v[0] / v[1] * (S.pct ? 100 : 1); }
    else if (op === 'band') { const B = (S.bands || []).slice().sort((p, q) => q[0] - p[0]).find((q) => v[0] >= q[0]); return B ? String(B[1]) : (S.below == null ? '' : S.below); }
    const add = op === 'sum' || op === 'diff' || op === 'min' || op === 'max', d = S.round != null ? +S.round : (op === 'ratio' && S.pct ? 1 : (add ? this.cxDec(v) : null)), u = S.unit || '';
    if (d == null) { x = Number(x.toPrecision(12)); return u ? x + u : x; }   /* 평균 · 가중 평균 · 비율은 round를 안 주면 그대로(꼬리만 정리) */
    if (S.round == null && add) { x = Number(x.toFixed(d)); return u ? x + u : x; }   /* 기본 자리 반올림은 숫자로(소수 꼬리 0 없음) */
    const f = Math.round(x * Math.pow(10, d)) / Math.pow(10, d); return d > 0 ? f.toFixed(d) + u : f + u;
  }
  cxFn(S) { return (vals) => this.cxCalc(S, [].concat(vals || []).map((q) => this.cxNum(q))); }   /* 숫자 배열 → 값 — 공용 점수 입력 격자(명세 grid.calc[].fn)에 그대로: calc: [{ h: '평균 등급', fn: this.cxFn({ op: 'avg', round: 1, empty: '-' }) }] */
  cxCols(C) {
    if (!C || !C.map) return C; const ops = this.cxOps(), names = {}; C.forEach((c) => { if (c && c.name) names[c.name] = c; });
    const out = C.map((c) => {
      if (!c || c.get || !(c.calc || c.roll || c.via)) return c;
      if (c.roll) { const S = c.roll; if (typeof S.from !== 'string' || !S.from) throw new Error('계산 칸 ' + c.name + ': roll.from(줄 칸 이름)이 필요'); if (['count', 'sum', 'max', 'min', 'last'].indexOf(S.agg) < 0) throw new Error('계산 칸 ' + c.name + ': 모르는 roll.agg ' + S.agg); if (S.fmt && ['size', 'date'].indexOf(S.fmt) < 0) throw new Error('계산 칸 ' + c.name + ': 모르는 roll.fmt ' + S.fmt); return Object.assign({}, c, { ro: c.ro === undefined ? true : c.ro, get: (r) => { try { return this.cxRoll(S, r); } catch (e) { return ''; } } }); }
      if (c.via) { const S = c.via; if (typeof S.from !== 'string' || !S.from || names[S.from] === c) throw new Error('계산 칸 ' + c.name + ': via.from(칸 이름 또는 줄 필드 이름)이 필요');   /* 같은 표 칸이 아니어도 됨 — 칸이 없으면 줄 필드(r[from] → r.f[from]) */ if (typeof S.opt !== 'string' || !S.opt) throw new Error('계산 칸 ' + c.name + ': via.opt(옵션 탭 이름)이 필요'); return Object.assign({}, c, { ro: c.ro === undefined ? true : c.ro, get: (r) => { let v; try { const q = out.find((x) => x && x.name === S.from); v = q && q.get ? q.get(r) : undefined; } catch (e) { v = undefined; } if (v === undefined) v = r ? (r[S.from] !== undefined && r[S.from] !== null ? r[S.from] : (r.f ? r.f[S.from] : undefined)) : undefined; try { return this.cxVia(S, v); } catch (e) { return ''; } } }); }
      const S = c.calc;
      if (!ops[S.op]) throw new Error('계산 칸 ' + c.name + ': 모르는 op ' + S.op);
      if (!Array.isArray(S.of) || !S.of.length) throw new Error('계산 칸 ' + c.name + ': of(칸 이름 배열)가 필요');
      S.of.forEach((n) => { if (typeof n !== 'string' || !n || names[n] === c) throw new Error('계산 칸 ' + c.name + ': of에는 칸 이름 또는 줄 필드 이름(글)이 필요 ' + n); });   /* 칸이 없으면 줄 필드(r[n] → r.f[n]) */
      if (S.op === 'wavg' && (!Array.isArray(S.w) || S.w.length !== S.of.length)) throw new Error('계산 칸 ' + c.name + ': wavg는 w가 of와 같은 길이');
      if ((S.op === 'ratio' || S.op === 'diff') && S.of.length !== 2) throw new Error('계산 칸 ' + c.name + ': ' + S.op + '는 of가 둘');
      if (S.op === 'band' && (S.of.length !== 1 || !Array.isArray(S.bands) || !S.bands.length)) throw new Error('계산 칸 ' + c.name + ': band는 of 하나 + bands');
      let busy = false;
      return Object.assign({}, c, { ro: c.ro === undefined ? true : c.ro, get: (r) => { if (busy) return ''; busy = true; try { return this.cxCalc(S, S.of.map((n) => { const q = out.find((x) => x && x.name === n); let v; try { v = q && q.get ? q.get(r) : undefined; } catch (e) { v = undefined; } if (v === undefined && r) v = r[n] !== undefined && r[n] !== null ? r[n] : (r.f ? r.f[n] : undefined); return this.cxNum(v); })); } catch (e) { return ''; } finally { busy = false; } } });
    });
    return out;
  }
  // ●계산 칸
