  // ○필터
  // ── 필터 모듈(③-02, 대표 261214) — 필터 창이 칸 종류마다 무엇을 보여 줄지 · 선언을 읽는 한 곳. 판정은 core fHit, 연산 목록은 prop-lib PROP_OPS ──
  // 선언(명세): `필터: ['상태', '학년', '수업일']` = 창에서 고를 수 있는 칸(없으면 모든 칸) · 항목을 '상태 = 재원' 꼴로 적으면 그 칸이 처음 조건(fltInit).
  /* 필터가 보는 칸 종류 = fType + 사람(사람 칸은 이 이름표 연산) — fType 자체는 입력 칸 쪽이 같이 써서 안 바꿈 */
  fltT(a) { const t = this.fType(a), c = t === 'sel' ? this.COLS().find((x) => x.name === a) : null; return c && this.propOf(c) === '사람' ? 'person' : t; }
  /* 값 목록의 보이는 글 — 연결 칸(학생 · 학교 · 수업 …)은 짧은 꼴(propShort, 기획 1-12). 값 자체(거르는 글)는 칸 글 그대로 */
  fltLab(a, x) { const c = this.COLS().find((y) => y.name === a), k = c && this.propOf(c) === '연결' ? this.propLinkKind(c) : ''; if (!k) return x; try { return this.propShort(k, x, null) || x; } catch (e) { return x; } }
  fltDecl() { const d = this.SPEC().필터; return Array.isArray(d) ? d.map((x) => { const m = /^\s*([^=]+?)\s*=\s*(.*?)\s*$/.exec(String(x)); return m ? { a: m[1], v: m[2] } : { a: String(x).trim() }; }) : null; }
  fltCols(AT) { const D = this.fltDecl(); if (!D) return AT; const L = D.map((x) => x.a); return AT.filter((a) => L.includes(a)); }
  fltInit() { const D = this.fltDecl(); return D ? D.filter((x) => x.v != null).map((x) => { const t = this.fltT(x.a), r = this.defRule(x.a); r[2] = (t === 'sel' || t === 'msel' || t === 'person') ? x.v.split(/\s*,\s*/).filter(Boolean) : x.v; if (t === 'sel' || t === 'msel' || t === 'person') r[1] = this.fOps(t)[0]; return r; }) : []; }
  /* 값 입력 모양: 'sel'(옵션 목록) · 'txt' · 'num' · 'date' · 'time' · 'none'(값 없음) */
  fltKind(t, op) { if (op === '비어 있음') return 'none';
    if (op === '나') return 'none'; if (t === 'sel' || t === 'msel' || t === 'person') return 'sel'; if (t === 'num') return 'num'; if (t === 'time') return 'time';
    if (t === 'date') return ['이후', '이전', '기간'].includes(op) ? 'date' : 'none'; if (t === 'range') return op === '겹침' ? 'date' : 'none';
    if (t === 'toggle' || t === 'img') return 'none'; return 'txt'; }
  fltTwo(t, op) { return (t === 'num' && op === '사이') || (t === 'date' && op === '기간') || (t === 'time' && op === '사이') || (t === 'range' && op === '겹침'); }
  fltTy() { return { text: '글자', num: '숫자', date: '날짜', sel: '선택', person: '사람', msel: '여러 선택', time: '시간', range: '기간', toggle: '체크', img: '그림' }; }
  fltVals(t, L) { L = L || []; if (t !== 'msel') return L; const u = []; L.forEach((x) => String(x).split(/\s*[,·]\s*/).forEach((y) => { if (y && !u.includes(y)) u.push(y); })); return u; }
  /* 조건 칩(명세 condChips) 거르기 — 켠 칩의 test를 모두 만족하는 줄만. 칩에 rule이 있으면 필터 판정으로 거름(화면이 test에서 rule로 옮겨 가는 길) */
  fltApply(R) { const CC = this.SPEC().condChips; if (!CC || !CC.length) return R; const on = this.ccSet(); if (!on.size) return R; const T = CC.filter((c) => on.has(c.id)); return R.filter((r) => T.every((c) => { try { return c.rule ? this.fHit(r, c.rule) : !!c.test(r); } catch (e) { return false; } })); }   /* 칩 = 필터 규칙 꼴 { id, label, rule: [칸, 연산, 값] }이면 필터 판정(fHit) 한 길 · 옛 test 함수 칩도 그대로 */
  // ●필터
