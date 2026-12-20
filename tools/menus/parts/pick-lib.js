  // ○고르기줄
  // ── 고르기 줄 한 벌 pick-rows(대표 261220 '필터칩과 입력창의 부품을 한 부품으로'): 이 파일이 값의 원본, 마크업 원본 = tools/parts/tpl/pick-rows.html(사본 = <!--pick:값:start--> 자리, gen-pick-rows.cjs) ──
  //   쓰는 곳 = 표 칸 입력창(ceList) · 보조창 드롭다운(d.spList) · 필터칩 · 범례 목록(ol.rows) · 정보 줄 고르기(f.pk) — 어디서 열어도 같은 줄(손잡이 · 점/표지 · 칩 · 꼬리 · ✓ · ⋯).
  //   pkRow(o) → 템플릿 한 줄 값. o = { t 글, c [바탕, 글자](칩 색 — 없거나 transparent면 글), on 고른 값, act 방향키 자리, off 흐림, hd 묶음 머리, meta 꼬리, i 번호,
  //     dot { c, w, r }(색 점), mark { d, ink }(표지 그림), kind(data-iok), pd(누르는 순간 고름 — 입력창이 포커스를 안 잃게) | pick(클릭), tab(탭으로 닿음), dg(손잡이 끌기), more(⋯) }
  pkRow(o) { const N = () => {}, c = o.c && o.c[0] && o.c[0] !== 'transparent' ? o.c : null, on = !!o.on, act = !!o.act, D = o.dot || null, M = o.mark || null;
    return { hdOn: !!o.hd, hd: o.hd || '', rowBg: act ? '⟦값:파랑-2|글자⟧' : 'transparent'   /* 고른 값 = ✓만(줄 바탕을 칠하면 칩 색이 묻힘, 대표 261220) */, dgD: o.dg ? 'inline-flex' : 'none', dg: o.dg || N,
      on: on ? 'true' : 'false', aria: o.aria || (o.t + (o.meta ? ' · ' + o.meta : '')), ti: o.tab ? '0' : '-1', i: o.i == null ? '' : String(o.i), a: act ? '1' : '0', pd: o.pd || N, pick: o.pick || N,
      ink: o.off ? '⟦값:회색-4|글자⟧' : '⟦값:회색-9|글자⟧', dotD: D ? 'inline-block' : 'none', dotC: D ? D.c : 'transparent', dotW: D ? D.w || 10 : 10, dotR: D ? D.r || '50%' : '50%',
      mkOn: !!M, md: M ? M.d : '', mink: M ? M.ink : '', kind: o.kind || '',
      tS: c ? this.optChipCss('M') + 'background:' + c[0] + ';color:' + c[1] : 'min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap' + (on ? ';font-weight:⟦값:굵기-600⟧' : ''),
      t: o.t, n: String(o.n == null ? o.t : o.n), meta: o.meta || '', ck: on ? '✓' : '', mOn: !!o.more, more: o.more || N, stop: (e) => { if (e) { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); } } }; }
  // pkLook(칸 이름, 값) → 고유 속성(클래스 · 학생 · 학교 · 사람)의 줄 꼴 = 속성 규칙 그대로(대표 261220 '고유 속성은 속성 규칙에 따라'): 클래스 = 색 점 + 이름, 학생 · 학교 = 표지 + 이름 + 꼬리, 사람 = 사람 칩. 옵션 칸이면 null(칩 색 = 옵션 목록 색).
  pkLook(a, x) { if (!a || x == null || x === '') return null;
    if (this.clsCol && this.clsCol(a)) { const h = this.valMake('dot', x).cdot; const d = this.markD ? this.markD('클래스') : ''; return h ? { dot: d ? null : { c: h }, mark: d ? { d, ink: h } : null, c: ['color-mix(in srgb, ' + h + ' 16%, transparent)', '⟦값:회색-9|글자⟧'] } : null; }   /* 클래스 = 클래스 아이콘(그 클래스 색) + 그 클래스 색 연한 칩(대표 261220 '칩 배경색도 색깔로' · '점 말고 클래스 아이콘에 색') — 메뉴 아이콘이 없으면 색 점 */
    if (this.stuColQ && this.stuColQ(a)) { const M = this.propMark('학생', x); return { kind: '학생', mark: { d: M.d, ink: M.ink }, t: this.stuSplit ? this.stuSplit(x).name : x, meta: this.stuMeta ? this.stuMeta(x) : '' }; }
    if (a === '학교') { const M = this.propMark('학교', x); return { kind: '학교', mark: { d: M.d, ink: M.ink }, meta: (this.propLink('학교', x) || {}).tail || '' }; }
    if (this.staffCol && this.staffCol(a)) { const p = this.valMake('av', x, 20).pp[0]; return p ? { c: [p.bg, p.ink] } : null; }
    return null; }
  /* 끌어 순서 바꾸기 한 길(대표 261220 '입력창에서 바꾸면 필터도, 필터에서 바꾸면 입력창도'): 옵션 목록이 있는 칸의 고르기 줄 = 손잡이를 끌면 옵션 원본(optPut)의 순서를 바꿈 → 모든 고르기 창 · 필터 · 정렬이 따라옴.
     pkDg(칸, 값) → 손잡이 누름 함수 | null(옵션 목록이 없거나 목록에 없는 값 · 순서를 못 바꾸는 목록) */
  pkDgList(a) { if (!a || !this.propOptList) return ''; let c = null; try { c = ((this.COLS && this.COLS()) || []).find((y) => y && y.name === a) || null; } catch (e) { c = null; } const L = this.propOptList(c, a); return !L || ['영역', '과목', '단위 목록'].includes(L) ? '' : L; }
  pkDg(a, x) { const L = this.pkDgList(a); if (!L || !this.optL(L).some((q) => q && String(q.n) === String(x))) return null; return (e) => this.pkDrag(e, L); }
  pkDrag(e, L) { if (!e || typeof document === 'undefined') return; if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation();
    const me = e.currentTarget && e.currentTarget.closest ? e.currentTarget.closest('[data-olrow]') : null, box = me && me.parentElement; if (!box) return;
    const NM = this.optL(L).map((q) => String(q.n)), nm = (r) => r.getAttribute('data-pkn') || '', R = [...box.querySelectorAll('[data-olrow]')].filter((r) => NM.includes(nm(r))), i = R.indexOf(me); if (i < 0 || R.length < 2) return;
    /* 선 없이 줄 자체가 따라 움직임(대표 261220): 잡은 줄은 포인터를 따라가고, 지나친 줄들이 한 칸씩 비켜 섬 */
    let j = i; const CS = R.map((r) => r.style.cssText), B = R.map((r) => r.getBoundingClientRect()), y0 = e.clientY, lo = B[0].top - B[i].top, hi = B[B.length - 1].top - B[i].top, st = B.length > 1 ? B[1].top - B[0].top : B[0].height;
    R.forEach((r, n) => { r.style.transition = n === i ? 'none' : 'transform ⟦값:시간-빠름⟧'; }); me.style.position = 'relative'; me.style.zIndex = '2'; me.style.background = '⟦값:회색-1⟧'; me.style.boxShadow = '⟦값:그림자-팝오버⟧'; me.style.cursor = 'grabbing';
    const mvf = (ev) => { const dy = Math.max(lo, Math.min(hi, ev.clientY - y0)), mid = B[i].top + (ev.clientY - y0) + B[i].height / 2; let k = i; B.forEach((b, n) => { if (n < i && mid < b.top + b.height / 2 && n < k) k = n; if (n > i && mid > b.top + b.height / 2) k = n; }); j = k; me.style.transform = 'translateY(' + Math.round(dy) + 'px)';
      R.forEach((r, n) => { if (n === i) return; r.style.transform = n >= k && n < i ? 'translateY(' + st + 'px)' : n <= k && n > i ? 'translateY(-' + st + 'px)' : ''; }); };
    const clr = () => R.forEach((r, n) => { r.style.cssText = CS[n]; });
    const up = () => { document.removeEventListener('pointermove', mvf); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); const a = nm(R[i]), b = nm(R[j]); clr(); if (j !== i) this.optMove(L, a, b); };
    document.addEventListener('pointermove', mvf); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up); }
  optMove(L, a, b) { let hit = false; const ok = this.optPut(L, (R) => { const i = R.findIndex((x) => String(x.n) === String(a)), j = R.findIndex((x) => String(x.n) === String(b)); if (i < 0 || j < 0 || i === j) return; const [x] = R.splice(i, 1); R.splice(j, 0, x); hit = true; });
    if (!ok || !hit) { if (this.flash) this.flash('이 목록의 순서는 여기서 바꿀 수 없습니다'); return false; }
    this._puc = null; const S = { optN: (this.state.optN || 0) + 1 }, c = this.state.ce;
    if (c && Array.isArray(c.opts)) { const o = c.opts.map((x, n) => [x, n]).sort((p, q) => (this.optRank(L, p[0]) - this.optRank(L, q[0])) || (p[1] - q[1])).map((p) => p[0]); S.ce = Object.assign({}, c, { opts: o }); S.ceA = Math.max(0, o.indexOf(String(a))); }   /* 열려 있는 칸 입력창의 목록도 바로 새 순서로 */
    this.setState(S); if (this.notice) this.notice(L + ' 순서를 바꿨습니다'); return true; }
  // ●고르기줄
