  // ○좁은꼴
  // ── 좁은 꼴 공통(대표 261214 · 보조창 = 개별 페이지의 축소형): 화면마다 따로 그린 축소 디자인 없이 공용 보기마다 '좁은 꼴' 하나. 본문 폭이 값 이름 본문폭-좁은-끝보다 좁으면(보조창 380 · 휴대폰은 늘 좁음) 저절로 그 꼴.
  //   narrow(폭?) = 판정 한 곳 — 폭을 주면 그 폭(보조창 안 같은 앱의 좁은 칸), 안 주면 본문 폭 = 창 폭(끼운 iframe 앱이면 iframe 폭). 처음 부를 때 크기가 바뀌는지 지켜보다 html[data-narrow]를 달고 · 경계를 넘으면 다시 그림(CSS는 이 표지나 컨테이너 쿼리로).
  //   rowsToLines(칸 선언, 줄들, 명세) = 표 줄 → 두 줄 목록 줄({ t: 이름 굵게, s: 주요 칸 2~3을 · 로 잇기, b: 상태 예외만, bBg, bInk }) — 주요 칸 = 명세 narrow { t, s, b } 표지가 있으면 그것, 없으면 자동(이름 칸 + 보이는 앞 칸 2~3 + 상태 예외). 70개 메뉴에 표지를 다 달지 않아도 돎.
  //   명세 칸(spec-keys 등록): narrow = { t: 이름 칸 이름, s: [주요 칸 이름들], b: { 칸: 이름, ex: [예외 값들] } } — 모두 선택.
  narrowEnd() { return ⟦값:본문폭-좁은-끝⟧; }
  narrow(w) {
    const L = this.narrowEnd(); if (w != null) return w < L; if (typeof window === 'undefined') return false;
    if (!this._nwWatch) { this._nwWatch = 1; const ap = () => { const n = window.innerWidth < L; if (document.documentElement.hasAttribute('data-narrow') !== n) { if (n) document.documentElement.setAttribute('data-narrow', '1'); else document.documentElement.removeAttribute('data-narrow'); if (this._nwState !== undefined && this._nwState !== n) { try { this.setState({}); } catch (e) { /* 다음 그리기에 */ } } } this._nwState = n; }; ap(); window.addEventListener('resize', ap); }
    return window.innerWidth < L;
  }
  narrowPick(cols, spec) {
    const N = (spec && spec.narrow) || {}, L = (cols || []).filter((c) => c && c.name && !/^(img|file|photo)$/.test(c.type || '') && !c.hide), nm = N.t || (spec && spec.tn) || (L[0] && L[0].name), rest = L.filter((c) => c.name !== nm).map((c) => c.name);
    const S = Array.isArray(N.s) && N.s.length ? N.s.filter((n) => rest.indexOf(n) >= 0 || (cols || []).some((c) => c.name === n)) : rest.slice(0, 3), B = N.b || (spec && spec.statusCol ? { 칸: spec.statusCol } : null);
    return { t: nm, s: S, b: B && B.칸 ? { 칸: B.칸, ex: B.ex || null } : null };
  }
  rowsToLines(cols, rows, spec) {
    const P = this.narrowPick(cols, spec), by = {}; (cols || []).forEach((c) => { if (c && c.name) by[c.name] = c; });
    const val = (r, n) => { const c = by[n]; let v; try { v = c && typeof c.get === 'function' ? c.get(r) : c && c.key != null ? r[c.key] : r[n]; } catch (e) { v = ''; } if (Array.isArray(v)) v = v.join(', '); return v == null ? '' : String(v).split('⁣')[0].trim(); };
    return (rows || []).map((r) => { const s = P.s.map((n) => val(r, n)).filter(Boolean).join(' · '), st = P.b ? val(r, P.b.칸) : '', show = st && (!P.b.ex || P.b.ex.indexOf(st) >= 0);
      return { t: val(r, P.t) || '—', s, b: show ? st : '', bBg: '⟦값:회색-2|글자⟧', bInk: '⟦값:회색-8|글자⟧', row: r }; });
  }
  // ●좁은꼴
