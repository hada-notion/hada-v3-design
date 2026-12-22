  // ○이어진값
  // ── 이어진 값 한 부품(D3 · 1차 목표 3, 대표 261221): 학교 · 학생 · 클래스 · 직원 · 교재처럼 다른 메뉴의 줄을 가리키는 값. 이 파일이 값의 원본, 마크업 원본 = tools/parts/tpl/linked-val.html
  //   (사본 = ▼부품:linked-val 자리 — 표 칸 table-grid · 정보 줄 info-rows · 고르기 줄 pick-rows. rebuild --sync-src가 채움). 표 칸 · 정보 줄 · 필터칩 · 고르기 창이 모두 이 꼴 하나.
  //   기준: 서버 저장소 docs/기준/화면/칸-표기-특수속성-261219.md 4 · 6장 — 사람(직원) = 동그라미 아바타, 나머지 = 메뉴 아이콘 표지 + 이름. 꼬리는 학생의 학교학년만(`이름(학교학년)` 한 꼴).
  //   lxKind(칸 이름, 칸?) → '학교' | '학생' | '클래스' | '직원' | '교재' | ''  (종류 이름을 칸 이름으로 줘도 됨)
  //   lxOf(칸, 값, 짧게?) → { kind, mark { d, ink } | null, dot, pp [아바타…], c [바탕, 글자] | null(칩), t, meta, go { menu, row } | null } | null
  //   lxVals(꼴, o?) → 틀(linked-val.html)이 받는 값 lx*. o = { go: false(↗ 끔), bold, ink }. 색 점(dot)은 틀 밖 — 고르기 줄이 자기 점 자리에 그림
  lxKind(a, c) { const s = String(a || ''); if (!s) return ''; if (c && c.key === 'stuT') return '학생'; { const pk = c && this.propLinkKind ? this.propLinkKind(c) : ''; if (['학생', '학교', '클래스', '직원', '교재'].indexOf(pk) >= 0) return pk; }   /* 명세 prop '연결(학교)'처럼 선언한 칸 먼저 */
    if (this.stuColQ && this.stuColQ(s)) return '학생'; if (s === '학교') return '학교'; if (s === '교재') return '교재';
    if (this.clsCol && this.clsCol(s)) return '클래스'; if (this.staffCol && this.staffCol(s)) return '직원'; return ''; }
  lxOf(a, x, short) { const k = this.lxKind(a); if (!k || x == null || String(x).trim() === '') return null; const v = String(x);
    if (k === '학생') { const p = this.stuSplit ? this.stuSplit(v) : { name: v.trim(), k: '' }, m = short ? '' : (this.stuMeta ? this.stuMeta(v) : ''), M = this.propMark('학생', p.name);
      return { kind: k, mark: { d: M.d, ink: M.ink }, dot: null, pp: [], c: null, t: p.name + (m ? '(' + m + ')' : ''), meta: '', go: this.lxGo(k, v) }; }   /* 학생 = 둥근 사각 사람 표지 + 이름(학교학년) 한 꼴 — 좁은 자리는 이름만 */
    if (k === '직원') { const P = this.staffPp ? this.staffPp(v, 18) : []; return P.length ? { kind: k, mark: null, dot: null, pp: P, c: null, t: P.map((q) => q.t).join(', '), meta: '', go: P.length === 1 ? this.lxGo(k, P[0].t) : null } : null; }   /* 직원 = 사용자 → 동그라미 아바타 + 이름(여럿이면 여럿) */
    if (k === '클래스') { const h = this.valMake('dot', v).cdot, d = this.markD('클래스'); return h ? { kind: k, mark: d ? { d, ink: h } : null, dot: d ? null : { c: h }, pp: [], c: ['color-mix(in srgb, ' + h + ' 16%, transparent)', '⟦값:회색-9|글자⟧'], t: v, meta: '', go: this.lxGo(k, v) } : null; }   /* 클래스 = 클래스 아이콘(그 클래스 색) + 그 색 연한 칩 — 메뉴 아이콘이 없으면 색 점 */
    const M = this.propMark(k, v); return { kind: k, mark: M.d ? { d: M.d, ink: M.ink } : null, dot: null, pp: [], c: null, t: v, meta: '', go: this.lxGo(k, v) }; }   /* 학교 · 교재 = 메뉴 아이콘 표지 + 이름, 꼬리 없음(R3) */
  /* ↗ 갈 곳 = 그 종류 메뉴(markMenuOf — 사이드 메뉴 · 표지와 같은 원본)의 그 줄. 줄 열쇠를 못 찾으면 null(↗ 안 보임) */
  lxGo(k, v) { const P = this.markMenuOf()[k], row = P ? this.lxKeyOf(k, v) : ''; return row ? { menu: P, row } : null; }
  lxKeyOf(k, v) { const n = String(v == null ? '' : v).trim(); if (!n) return ''; const ls = (key) => (this.markLs ? this.markLs(key) : null);
    try {
      if (k === '학생' && typeof this.stuIdx === 'function') { const p = this.stuSplit(n), I = this.stuIdx(), x = (p.k && I.find((y) => y.k === p.k)) || I.find((y) => y.k === n) || I.find((y) => y.name === n) || I.find((y) => this.stuSplit(y.name).name === p.name); if (x) return String(x.k); }   /* 학생 = 줄 열쇠(id)로: 값에 붙은 열쇠(이름 + U+2063 + 열쇠) → 값이 곧 열쇠 → 표지까지 같은 이름(같은 이름 학생을 가르는 보이지 않는 표지 포함) → 표지 뗀 이름. 값은 다듬지 않은 그대로 받는다(표지를 떼고 넘기면 같은 이름의 다른 학생이 열림) */
      if (k === '학교') { const S = typeof this.srvSchools === 'function' ? (this.srvSchools() || []) : [], L = ls('hada-v3-schools'), x = S.concat(Array.isArray(L) ? L : []).find((w) => w && w.name === n); return x ? String(x.nid || x.id || '') : ''; }
      if (k === '클래스') { const M = ls('hada-v3-cls') || {}; return Object.keys(M).find((q) => M[q] === n) || ''; }
      if (k === '직원') { const o = ls('hada-v3-staff'), x = o && Array.isArray(o.L) ? o.L.find((w) => w && w.name === n) : null; return x ? String(x.id || '') : ''; }
      if (k === '학생' || k === '교재') { const X = ((ls(k === '학생' ? 'hada-v3-screen-stu' : 'hada-v3-screen-lib') || {}).s || {}).lx || {}, ED = X.ed || {}, a = (X.add || []).find((w) => w && !w.draft && w.name === n); if (a) return String(a.nid || ''); const e = Object.keys(ED).find((q) => ED[q] && ED[q].name === n); return e || n; }   /* 예시 줄은 처음 이름이 열쇠 · 새 줄은 nid · 이름을 고친 예시 줄은 고침(ed)의 열쇠 */
    } catch (e) { return ''; } return ''; }
  lxVals(L, o) { o = o || {}; L = L || {}; const M = L.mark || null, P = L.pp || [], c = L.c && L.c[0] && L.c[0] !== 'transparent' ? L.c : null, go = o.go === false ? null : (L.go || null), stop = (e) => { if (e && e.stopPropagation) e.stopPropagation(); };
    return { lxK: L.kind || '', lxMkOn: !!M, lxMd: M ? M.d : '', lxMink: M ? M.ink : 'transparent',
      lxPpOn: P.length > 0, lxPp: P.map((q) => ({ t: q.t, ini: q.ini, bg: q.bg, bgi: q.bgi, ink: q.ink, fs: q.fs || 11 })), lxTOn: !P.length && String(L.t == null ? '' : L.t) !== '', lxT: P.length ? '' : String(L.t == null ? '' : L.t),
      lxTS: c ? this.optChipCss('M') + 'background:' + c[0] + ';color:' + c[1] : 'min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap' + (o.ink ? ';color:' + o.ink : '') + (o.bold ? ';font-weight:⟦값:굵기-600⟧' : ''),
      lxMeta: L.meta || '', lxGoOn: !!go, lxGoT: go ? (L.t || '') + ' 페이지 열기 (Ctrl+클릭)' : '', lxStop: stop, lxGoAct: (e) => { stop(e); if (go && this.infGo) this.infGo(go, null); } }; }
  /* 여러 값 이어진 칸(261222 검수): 값마다 이어진 값 한 꼴 — 표지(메뉴 아이콘 · 주인 색) + 칩(클래스 = 그 클래스 색) 또는 글(학교 · 학생 · 교재). 표의 여러 값 칸 틀(table-grid c.isM 의 칩 줄)이 받는 꼴.
     lxMselKind(칸) = 여러 값 칸(type msel)이 가리키는 종류: 명세 lx → clsChip → 칸 이름 끝말(…클래스 · …학교 · …학생 · …교재) */
  lxMselKind(col) { if (!col) return ''; if (col.lx) return String(col.lx); if (col.clsChip) return '클래스'; const m = /(클래스|학교|학생|교재)$/.exec(String(col.name || '')); return m ? m[1] : ''; }
  lxParts(v) { return (Array.isArray(v) ? v : String(v == null ? '' : v).split(/\s*,\s*/)).map((x) => String(x == null ? '' : x).trim()).filter(Boolean); }
  lxChips(k, vals) { return this.lxParts(vals).map((v) => { const X = k === '직원' ? null : this.lxOf(k, v, true), c = X && X.c && X.c[0] && X.c[0] !== 'transparent' ? X.c : null;
    return { lxK: X ? k : '', t: X ? X.t : v, bg: c ? c[0] : 'transparent', ink: c ? c[1] : '⟦값:회색-9|글자⟧', xs: c ? '' : 'padding:0;font:inherit', mkOn: !!(X && X.mark), md: X && X.mark ? X.mark.d : '', mink: X && X.mark ? X.mark.ink : 'transparent', gone: false }; }); }
  /* 표 이름 칸이 이어진 값일 때(수강 표의 학생 · 명세 tn = 학생 등): 이름 칸은 그 줄을 열고, 옆 ↗가 그 값의 페이지로(같은 틀 linked-val — 표지 · 글은 이름 칸이 그림) */
  lxNameVals(r) { const P = this.SPEC ? this.SPEC() : {}, k = this.lxKind(P.tn || ''), nm = r && r.name ? String(r.name) : ''; if (!k || !nm || k === '직원') return { nLxOn: false }; const go = this.lxGo(k, nm);
    return go ? Object.assign({ nLxOn: true }, this.lxVals({ kind: k, t: '', go })) : { nLxOn: false }; }
  // ●이어진값
