  // ○값꼴
  // ── 값 꼴 한 길(대표 261220 '갈래를 하나로' · '값 하나에 색 하나를 원본에 두고 불러오기만'): 칸과 값을 주면 색과 꼴을 돌려주는 곳은 여기 하나.
  //   표 칸 · 고르기 창(표 칸 입력창 · 보조창 드롭다운 · 필터 칩 · 범례)이 모두 lookOf만 부름. 정보 탭 · 화면별 chip 함수는 2판에서 이리로 옮기고 지움.
  //   lookOf(칸 이름, 값) → { c [바탕, 글자](칩), mark { d, ink }(표지 그림), dot { c }(색 점), kind, t(보일 글), meta(꼬리) } | null(꼴이 따로 없는 값 = 글자)
  //   원본: 옵션 값 = 옵션 목록(hada-v3-opt → 서버 옵션 표의 색 칸) · 학교 · 학년 = 학교 구분 색 · 클래스 = 클래스 줄의 색 · 학생 = 상태 색 · 직원 = 이름 색
  seaChip(n) { if (!n || n === '상시') return this.optClr('회색') || this.optGrey(); let s = null; try { s = (JSON.parse(localStorage.getItem('hada-v3-season') || '[]') || []).find((x) => x && x.name === n); } catch (e) { s = null; } return (s && s.color && this.optClr(s.color)) || this.optGrey(); }   /* 시즌 값 색 한 길(D1): 시즌 줄(hada-v3-season)의 색 — 클래스 · 시간표 표가 같이 씀. 비움 · 상시 · 색 없는 시즌 = 회색 */
  lookOf(a, x) { if (!a || x == null || x === '') return null;
    { const X = this.lxOf(a, x); if (X) return X; }   /* 이어진 값(학교 · 학생 · 클래스 · 직원 · 교재) = 이어진 값 부품 한 곳(linked-lib lxOf) */
    if (a === '학년') { const c = this.markClr('학년', x); return c ? { kind: '학년', c } : null; }   /* 학년 = 학교 구분 색 칩(정보 탭과 같게) */
    { let c = null; try { c = ((this.COLS && this.COLS()) || []).find((y) => y && y.name === a) || null; } catch (e) { c = null; } if (c && this.colSt(c)) { const d = this.stLook(this.colSt(c), x); return d ? { kind: '상태', dot: { c: d.cdot }, ink: d.cink } : null; }   /* 상태 칸 = 상태 장부 한 길(점 + 글자) */ if (c && (c.badge || c.color)) return null; const L = this.propOptList ? this.propOptList(c, a, x) : ''; if (L) { const o = this.optColOf(L, x); return { kind: '옵션', c: o || this.optGrey() }; } if (c && c.chip && c.type === 'sel') { const g = this.propChipOf(a, x, this.optCur ? this.optCur(a, x) : null); if (g) return { kind: '칩', c: g }; } }   /* 칸이 가진 원본 색(시즌 줄 색처럼) = 표 칸과 같은 칩 */   /* 색 없는 옵션 값 = 회색 칩(표 칸 propChipOf와 같게) */   /* 옵션 목록이 있는 칸 = 옵션 원본의 그 값 색 */
    return null; }
  /* 표 칸 한 꼴(table-grid.html c.isL): 이어진 값 부품의 틀(linked-val)로 — 고르기 창 줄 · 정보 줄 값과 같은 모양. 좁은 칸(short)은 짧은 꼴 */
  lookCell(text, lk) { return Object.assign({ isL: true, text: lk.t || text }, this.lxVals(Object.assign({}, lk, { t: lk.t || text }), { ink: '⟦값:회색-9⟧' })); }
  // ●값꼴
