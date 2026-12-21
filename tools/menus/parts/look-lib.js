  // ○값꼴
  // ── 값 꼴 한 길(대표 261220 '갈래를 하나로' · '값 하나에 색 하나를 원본에 두고 불러오기만'): 칸과 값을 주면 색과 꼴을 돌려주는 곳은 여기 하나.
  //   표 칸 · 고르기 창(표 칸 입력창 · 보조창 드롭다운 · 필터 칩 · 범례)이 모두 lookOf만 부름. 정보 탭 · 화면별 chip 함수는 2판에서 이리로 옮기고 지움.
  //   lookOf(칸 이름, 값) → { c [바탕, 글자](칩), mark { d, ink }(표지 그림), av [{ ini, bg, ink, img }](동그라미 글자), dot { c }(색 점), kind, t(보일 글), meta(꼬리) } | null(꼴이 따로 없는 값 = 글자)
  //   원본: 옵션 값 = 옵션 목록(hada-v3-opt → 서버 옵션 표의 색 칸) · 학교 · 학년 = 학교 구분 색 · 클래스 = 클래스 줄의 색 · 학생 = 학년의 학교 구분 색(학생 화면은 상태 색) · 교재 = 과목 색 · 직원 = 이름 색
  seaChip(n) { if (!n || n === '상시') return this.optClr('회색') || this.optGrey(); let s = null; try { s = (JSON.parse(localStorage.getItem('hada-v3-season') || '[]') || []).find((x) => x && x.name === n); } catch (e) { s = null; } return (s && s.color && this.optClr(s.color)) || this.optGrey(); }   /* 시즌 값 색 한 길(D1): 시즌 줄(hada-v3-season)의 색 — 클래스 · 시간표 표가 같이 씀. 비움 · 상시 · 색 없는 시즌 = 회색 */
  /* 이어진 값 종류 한 곳(D3 · 대표 261221 '어느 화면에서나 같은 표지 + 이름'): 칸 이름 → 학생 · 클래스 · 직원 · 학교 · 교재 · 학년 | ''. 명세 선언(link · prop '연결(종류)')이 먼저, 없으면 칸 이름 */
  LOOKK() { return ['학생', '클래스', '직원', '학교', '교재']; }
  lookCol(a) { let c = null; try { c = ((this.COLS && this.COLS()) || []).find((y) => y && y.name === a) || null; } catch (e) { c = null; } return c; }
  lookKind(a, c0) { if (!a) return ''; const c = c0 || this.lookCol(a), P = c && c.prop && this.propParse ? this.propParse(c.prop) : null, d = (c && c.link) || (P && P.k === '연결' && P.o[0]) || '';
    if (d && this.LOOKK().includes(d)) return d; if ((c && c.clsChip) || (this.clsCol && this.clsCol(a))) return '클래스'; if (this.stuColQ && this.stuColQ(a)) return '학생'; if (a === '학교' || a === '학년' || a === '교재') return a; if (this.staffCol && this.staffCol(a)) return '직원'; return ''; }
  /* 종류와 값 → 꼴. 학생 = 사람 표지 + 이름(학교학년) · 클래스 = 클래스 표지 + 그 색 연한 칩 · 직원 = 동그라미 글자 + 이름 · 학교 · 교재 = 표지 + 이름 · 학년 = 학교 구분 색 칩 (기준 아이콘-제목-경로 2 · 3장 · 한장-기준 '학생 꼬리 · 사람 표지') */
  lookBy(k, x) { if (!k || x == null || x === '') return null;
    if (k === '클래스') { const h = this.valMake('dot', x).cdot; const d = this.markD ? this.markD('클래스') : ''; return h ? { kind: '클래스', dot: d ? null : { c: h }, mark: d ? { d, ink: h } : null, c: ['color-mix(in srgb, ' + h + ' 16%, transparent)', '⟦값:회색-9|글자⟧'] } : null; }   /* 클래스 = 클래스 아이콘(그 클래스 색) + 그 색 연한 칩 — 메뉴 아이콘이 없으면 색 점 */
    if (k === '학생') { const M = this.propMark('학생', x), n = this.stuSplit ? this.stuSplit(x).name : String(x), m = this.stuMeta ? this.stuMeta(x) : ''; return { kind: '학생', mark: { d: M.d, ink: M.ink }, t: n + (m ? '(' + m + ')' : ''), name: n }; }
    if (k === '학교' || k === '교재') { const M = this.propMark(k, x); return M.d ? { kind: k, mark: { d: M.d, ink: M.ink } } : null; }
    if (k === '학년') { const c = this.markClr('학년', x); return c ? { kind: '학년', c } : null; }   /* 학년 = 학교 구분 색 칩(정보 탭과 같게) */
    if (k === '직원') { const L = this.staffPp ? this.staffPp(x, 20) : []; return L.length ? { kind: '직원', av: L.map((p) => ({ t: p.t, ini: p.ini, bg: p.bg, ink: p.ink, img: p.bgi })) } : null; }   /* 직원(사용자) = 동그라미 글자 아바타 — 여럿이면 사람 수만큼 */
    return null; }
  lookOf(a, x) { if (!a || x == null || x === '') return null;
    { const lk = this.lookBy(this.lookKind(a), x); if (lk) return lk; }
    { const c = this.lookCol(a); if (c && this.colSt(c)) { const d = this.stLook(this.colSt(c), x); return d ? { kind: '상태', dot: { c: d.cdot }, ink: d.cink } : null; }   /* 상태 칸 = 상태 장부 한 길(점 + 글자) */ if (c && (c.badge || c.color)) return null; const L = this.propOptList ? this.propOptList(c, a, x) : ''; if (L) { const o = this.optColOf(L, x); return { kind: '옵션', c: o || this.optGrey() }; } if (c && c.chip && c.type === 'sel') { const g = this.propChipOf(a, x, this.optCur ? this.optCur(a, x) : null); if (g) return { kind: '칩', c: g }; } }   /* 칸이 가진 원본 색(시즌 줄 색처럼) = 표 칸과 같은 칩 */   /* 색 없는 옵션 값 = 회색 칩(표 칸 propChipOf와 같게) */   /* 옵션 목록이 있는 칸 = 옵션 원본의 그 값 색 */
    return null; }
  /* ↗ 갈 곳 한 곳(이동 약속 B16 { menu, row }): 종류와 이름 → 그 줄의 개별 페이지. 줄 열쇠는 원본 표에서 찾음(학생 = 학생 열쇠 목록 · 학교 = 학교 저장 · 그 밖 = 그 메뉴 화면 줄). 못 찾으면 null */
  lookGo(k, x) { const P = this.markMenuOf()[k], n = this.stuSplit ? this.stuSplit(x) : { name: String(x == null ? '' : x).trim(), k: '' }; if (!P || !n.name || !this.LOOKK().includes(k)) return null; let row = '';
    try { if (k === '학생') { const L = this.stuIdx(), h = (n.k && L.find((y) => y.k === n.k)) || L.find((y) => y.name === n.name); row = h ? h.k : ''; }
      else if (k === '학교') { const S = typeof this.srvSchools === 'function' ? (this.srvSchools() || []) : [], L = this.markLs('hada-v3-schools'), h = S.concat(Array.isArray(L) ? L : []).find((w) => w && w.name === n.name); row = h ? String(h.nid || h.id || '') : ''; }
      else { const h = (this.scrLxRows({ 클래스: 'clsstd', 직원: 'staffstd', 교재: 'lib' }[k]) || []).find((y) => y && y.name === n.name); row = h ? String(h.nid || h.k0 || '') : ''; } } catch (e) { row = ''; }
    return row ? { menu: P.slice(), row: String(row) } : null; }
  lookGoAct(k, x) { return (ev) => { if (ev) { if (ev.preventDefault) ev.preventDefault(); if (ev.stopPropagation) ev.stopPropagation(); } const g = this.lookGo(k, x); if (g) this.infGo(g, null); else if (this.flash) this.flash('그 ' + k + ' 줄을 찾을 수 없습니다'); }; }
  /* 표 칸 한 꼴(table-grid.html c.isL): 표지 그림 + 글(칩이면 칩) + 꼬리 + ↗ — 고르기 창 줄 · 정보 탭 값과 같은 모양. 직원 = 사람 조각(c.isP, 아바타 + 이름) */
  lookCell(text, lk) { const M = lk.mark || null, go = lk.go || null; if (lk.av) return Object.assign(this.valMake('av', text), { lgOn: !!go, lgo: go || (() => {}), lgT: go ? lk.kind + ' 열기' : '' });
    return { isL: true, text: lk.t || text, meta: lk.meta || '', lmOn: !!M, lmD: M ? M.d : '', lmInk: M ? M.ink : 'transparent', lgOn: !!go, lgo: go || (() => {}), lgT: go ? lk.kind + ' 열기' : '', lS: lk.c ? this.optChipCss('M') + 'background:' + lk.c[0] + ';color:' + lk.c[1] : 'min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:⟦값:회색-9⟧;font-weight:⟦값:굵기-600⟧' }; }
  /* 여러 값 칸의 칩 하나에 같은 꼴 입히기: 표지 그림 + (클래스 · 학년은 칩, 그 밖은 글) — 없어진 값(gone)은 회색 칩 그대로 */
  lookChip(k, m) { const L = m && !m.gone && m.t && m.t.charAt(0) !== '+' ? this.lookBy(k, m.t) : null; if (!L) return m; const M = L.mark || null; return Object.assign({}, m, { t: L.t || m.t, mkOn: !!M, md: M ? M.d : '', mink: M ? M.ink : 'transparent', bg: L.c ? L.c[0] : 'transparent', ink: L.c ? L.c[1] : '⟦값:회색-9|글자⟧' }); }
  /* 표 칸(mkCell)이 묻는 곳 하나: 이어진 값 칸이면 그 꼴, 아니면 null. 새로 붙는 종류(학생 · 교재)는 다른 꼴(칩 · 단추 · 상태 · 여러 값)을 선언한 칸이면 비켜 섬. narrow = 좁힌 칸(이름만) */
  lookCellOf(a, col, text, narrow) { const k = this.lookKind(a, col); if (!k || !text) return null; const c = col || {};
    if ((k === '학생' || k === '교재') && (c.type === 'cyc' || c.type === 'toggle' || c.type === 'msel' || c.type === 'img' || c.type === 'num' || c.acts || c.btn || c.chip || c.look || c.badge || this.colSt(c))) return null;
    if (c.type === 'msel' && k !== '직원') return null;   /* 여러 값 칸 = 칩마다 lookChip */
    const lk = this.lookBy(k, text); if (!lk) return null; const one = this.LOOKK().includes(k) && !/[,·\n]/.test(String(text)) && !(this.SPEC().tn === a);
    return this.lookCell(text, Object.assign({}, lk, narrow && lk.name ? { t: lk.name } : {}, one ? { go: this.lookGoAct(k, text) } : {})); }
  // ●값꼴
