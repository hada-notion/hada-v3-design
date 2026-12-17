  // ○좁은줄
  // ── 좁은 꼴 두 줄 줄(대표 261214 · 좁은 꼴 나눔, 2-3-2): 보조창 · 폰 · 대시 카드 · 표 좁은 꼴이 같이 쓰는 공용 줄 렌더 한 곳. 새 모양 없이 보조창 em 줄(aside-list-rows 둘째 꼴 — 첫 줄 제목 굵게 · 둘째 줄 아바타+이름 → 날짜 · 메타 · 오른쪽 예외 상태 점+글자 · ›)과 같은 값 이름 · 글꼴 · 줄 높이 · 구분선(박스 없음).
  //   lineSq(줄, 날짜 있나) · lineRow(줄 { t, s, b, bBg, bInk, dot, who, at, meta, st, stInk }, { pick, date, two }) → 마크업 값(보조창 끼움 em 줄 · 틀 aside-embed r.*) — two:true면 둘째 줄이 비어도 두 줄 꼴.
  //   narrowPick(칸 선언, 명세) → { t, s[], b, at } — 주요 칸 = 명세 narrow { t, s:[…], b:{ 칸, ex:[…] }, at } 표지가 있으면 그것, 없으면 이름 칸 + 보이는 앞 칸 2~3 + 상태 예외(상태 칸 = 명세 statusCol).
  //   rowsToLines(칸 선언, 줄들, 명세, { go(줄) → 누를 때 할 일 }) → line[{ id, t, s, st, stInk, at, go }] — 표 줄 → 두 줄 줄 데이터(상태는 예외 값일 때만 st).
  //   narrowLines(line[], { max, more:{ t:'모두 보기 >', go }, fold:{ t:'끝난', on(줄) }, sum:'요약 글', key }) → HTML 글(두 줄 꼴 · 접힘 '▸ 끝난 n' · 요약 줄 · 더 보기). 누르기는 문서 한 곳의 위임(data-nrgo)이 받음.
  lineSq(z, hasDate) { const c0 = z.dot || '⟦값:강조-중간|글자⟧'; return { sqOn: !hasDate, sqBg: /^#[0-9a-f]{6}$/i.test(c0) ? c0 + '33' : '⟦값:회색-2|글자⟧', ini: z.ini != null ? String(z.ini) : String(z.t || '').trim().charAt(0),   /* 줄 ini = 네모 글자 직접(달 · 회차 — 대표 261217 보조창 시안) */ dotD: hasDate ? 'block' : 'none' }; }   /* 앞 모양 = 날짜 없는 줄은 이니셜 네모 28, 날짜 있는 줄만 점(목록 한 줄 꼴 규격 261211) */
  lineRow(z, o) {   /* 보조창 · 좁은 꼴 공용 줄 렌더(대표 평가셋 261214 · 좁은 꼴 나눔): 줄 데이터 z({ t, s, b, bBg, bInk, dot, who, at, meta, st, stInk })와 o({ pick, date })를 받아 마크업 값을 돌려줌 — 명세 em 줄 · narrow-lib rowsToLines 결과가 같은 렌더를 씀. 박스 없이 줄 + 구분선(둘째 꼴만) */
    const AVP = this.avPal ? this.avPal() : [['⟦값:회색-2|글자⟧', '⟦값:회색-8|글자⟧']], avH = (n) => { let h = 0; String(n || '').split('').forEach((c) => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return AVP[h % AVP.length]; };   /* 사람 아바타 색 = 이름으로(기록 목록 recMake와 같은 방식) */
    const v2 = !!o.two || !!(z.who || z.at || z.meta), wn = String(z.who || '').trim(), AV = avH(wn);   /* 목록 줄 둘째 꼴(대표 평가셋 261214): line { who(직원 이름) · at(날짜 시간) · meta } 중 하나라도 있으면 → 첫 줄 제목 굵게 · 둘째 줄 아바타 + 이름 → 날짜/시간 · 메타 · 오른쪽 상태(st = 예외만 점 + 글자, 색 = stInk) · › · 칩 없음. 없으면 옛 꼴 그대로 */
      return Object.assign({ t: z.t, s: z.s || '', b: z.b || '', sel: z.sel ? '1' : '0', key: (e) => { if (e && e.target !== e.currentTarget) return; if (e && (e.key === 'Enter' || e.key === ' ')) { if (e.preventDefault) e.preventDefault(); if (o.pick) o.pick(e); } }, actsOn: !!(z.acts && z.acts.length), acts: (z.acts || []).map((a) => ({ t: a.t, label: a.label || a.t, go: (e) => { if (e && e.stopPropagation) e.stopPropagation(); if (a.go) a.go(e); } })), bOn: !v2 && !!z.b, bBg: z.bBg || '⟦값:회색-2|글자⟧', bInk: z.bInk || '⟦값:회색-8|글자⟧', dot: z.dot || '⟦값:강조-중간|글자⟧', pick: o.pick,
        v2, v1: !v2, rh: v2 ? '56px' : '44px', whoOn: !!wn, who: wn, avIni: wn.slice(-1), avBg: AV[0], avInk: AV[1], atOn: !!z.at, at: z.at || '', metaOn: !!z.meta, meta: z.meta || '', stOn: v2 && !!z.st, st: z.st || '', stInk: z.stInk || z.dot || '⟦값:회색-8|글자⟧', bb: v2 ? '1px solid ⟦값:회색-2⟧' : '0' }, this.lineSq(z, !!o.date), v2 ? { sqOn: false, dotD: 'none' } : {}); }

  narrowPick(cols, spec) {
    const N = (spec && spec.narrow) || {}, C = (cols || []).filter((c) => c && c.name), L = C.filter((c) => !/^(img|file|photo)$/.test(c.type || '') && !c.hide), nm = N.t || (spec && spec.tn) || (L[0] && L[0].name), rest = L.filter((c) => c.name !== nm).map((c) => c.name);
    const B = N.b || (spec && spec.statusCol ? { 칸: spec.statusCol } : null), S = Array.isArray(N.s) && N.s.length ? N.s.filter((n) => C.some((c) => c.name === n)) : rest.filter((n) => !(B && B.칸 === n)).slice(0, 3);   /* 자동 주요 칸에서는 상태 칸을 뺌(상태는 예외만 오른쪽에) */
    return { t: nm, s: S, b: B && B.칸 ? { 칸: B.칸, ex: B.ex || null } : null, at: N.at || '' };
  }
  rowsToLines(cols, rows, spec, o) {
    o = o || {}; const P = this.narrowPick(cols, spec), by = {}; (cols || []).forEach((c) => { if (c && c.name) by[c.name] = c; });
    const val = (r, n) => { const c = by[n]; let v; try { v = c && typeof c.get === 'function' ? c.get(r) : c && c.key != null ? r[c.key] : r[n]; } catch (e) { v = ''; } if (Array.isArray(v)) v = v.join(', '); return v == null ? '' : String(v).split('\u2063')[0].trim(); };
    return (rows || []).map((r, i) => { const st = P.b ? val(r, P.b.칸) : '', show = st && (!P.b.ex || P.b.ex.indexOf(st) >= 0), pk = this.rowKey ? this.rowKey(r) : '';
      return { id: String(pk || 'i' + i), t: val(r, P.t) || '—', s: P.s.map((n) => val(r, n)).filter(Boolean).join(' · '), at: P.at ? val(r, P.at) : '', st: show ? st : '', stInk: '⟦값:회색-8|글자⟧', go: typeof o.go === 'function' ? () => o.go(r) : undefined, row: r }; });
  }
  narrowArm() {
    if (this._nrArm || typeof document === 'undefined') return; this._nrArm = 1;
    const hit = (e) => { const el = e.target && e.target.closest ? e.target.closest('[data-nrgo]') : null; if (!el) return; const f = (this._nrGo || {})[el.getAttribute('data-nrgo')]; if (typeof f === 'function') { e.stopPropagation(); f(e); } };
    document.addEventListener('click', hit, true); document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.closest && e.target.closest('[data-nrgo]')) { e.preventDefault(); hit(e); } }, true);
  }
  narrowLines(lines, o) {
    o = o || {}; this.narrowArm(); const G = (this._nrGo = this._nrGo || {}), F = (this._nrFo = this._nrFo || {}), kk = 'nr:' + (o.key || ''), esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
    const one = (z, i) => { const r = this.lineRow({ t: z.t, who: z.who, at: z.at, meta: z.s, st: z.st, stInk: z.stInk }, { two: true }), id = kk + ':' + (z.id != null ? z.id : i); if (typeof z.go === 'function') G[id] = z.go;
      return '<div role="button" tabindex="0" class="chgr" data-nrgo="' + esc(id) + '" style="display:flex;align-items:center;gap:⟦값:간격-칸여백⟧px;min-height:' + r.rh + ';width:100%;box-sizing:border-box;padding:0 ⟦값:간격-기본⟧px;border-bottom:' + r.bb + ';border-radius:⟦값:모서리-기본⟧px;cursor:' + (typeof z.go === 'function' ? 'pointer' : 'default') + '">'
        + '<span style="flex:1;min-width:0;display:flex;flex-direction:column;gap:⟦값:간격-붙임⟧px"><span style="⟦값:글자꼴-본문-강조⟧;color:⟦값:회색-9⟧;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.t) + '</span>'
        + '<span style="display:flex;align-items:center;gap:⟦값:간격-기본⟧px;min-width:0;⟦값:글자꼴-세부설명⟧;color:⟦값:회색-6⟧;white-space:nowrap">'
        + (r.whoOn ? '<span style="flex:none;display:inline-flex;align-items:center;gap:⟦값:간격-붙임⟧px;max-width:50%;min-width:0;color:⟦값:회색-8⟧"><span aria-hidden="true" style="width:20px;height:20px;flex:none;border-radius:⟦값:모서리-둥근⟧px;background:' + r.avBg + ';color:' + r.avInk + ';display:inline-flex;align-items:center;justify-content:center;⟦값:글자꼴-세부설명-강조⟧">' + esc(r.avIni) + '</span><span style="overflow:hidden;text-overflow:ellipsis">' + esc(r.who) + '</span></span>' : '')
        + (r.atOn ? '<span style="flex:none">' + esc(r.at) + '</span>' : '') + (r.metaOn ? '<span style="flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis">' + esc(r.meta) + '</span>' : '') + '</span></span>'
        + (r.stOn ? '<span style="flex:none;display:inline-flex;align-items:center;gap:⟦값:간격-붙임⟧px;⟦값:글자꼴-세부설명-강조⟧;color:' + r.stInk + ';white-space:nowrap"><span aria-hidden="true" style="width:6px;height:6px;border-radius:⟦값:모서리-둥근⟧px;background:' + r.stInk + ';flex:none"></span>' + esc(r.st) + '</span>' : '')
        + '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;color:⟦값:회색-5⟧"><path d="m9 6 6 6-6 6"></path></svg></div>'; };
    const all = lines || [], FD = o.fold, isF = (z) => !!FD && !!FD.on(z), main = FD ? all.filter((z) => !isF(z)) : all, fd = FD ? all.filter(isF) : [], mx = o.max || 0, shown = mx ? main.slice(0, mx) : main;
    let h = '<div data-nr="1" style="display:flex;flex-direction:column;margin:0 -8px">';
    if (o.sum) h += '<div style="padding:⟦값:간격-붙임⟧px ⟦값:간격-기본⟧px ⟦값:간격-기본⟧px;⟦값:글자꼴-본문-강조⟧;color:⟦값:회색-8⟧">' + esc(o.sum) + '</div>';
    h += shown.map(one).join('');
    if (fd.length) { const open = !!F[kk], fid = kk + ':fold'; G[fid] = () => { F[kk] = !F[kk]; try { this.setState({}); } catch (e) { /* 다음 그리기에 */ } };
      h += '<div role="button" tabindex="0" class="chgr" data-nrgo="' + esc(fid) + '" aria-expanded="' + (open ? 'true' : 'false') + '" style="display:flex;align-items:center;gap:⟦값:간격-기본⟧px;height:36px;box-sizing:border-box;padding:0 ⟦값:간격-기본⟧px;border-radius:⟦값:모서리-기본⟧px;cursor:pointer;⟦값:글자꼴-세부설명-강조⟧;color:⟦값:회색-6⟧"><span aria-hidden="true">' + (open ? '▾' : '▸') + '</span>' + esc((FD.t || '끝난') + ' ' + fd.length) + '</div>'; if (open) h += fd.map(one).join(''); }
    if (o.more && (main.length > shown.length || o.more.always)) { const mid = kk + ':more'; if (typeof o.more.go === 'function') G[mid] = o.more.go;
      h += '<div role="button" tabindex="0" class="chgr" data-nrgo="' + esc(mid) + '" style="display:flex;align-items:center;justify-content:flex-end;height:36px;box-sizing:border-box;padding:0 ⟦값:간격-기본⟧px;border-radius:⟦값:모서리-기본⟧px;cursor:pointer;⟦값:글자꼴-세부설명-강조⟧;color:⟦값:회색-6⟧">' + esc(o.more.t || '모두 보기 >') + '</div>'; }
    return h + '</div>';
  }
  // ●좁은줄
