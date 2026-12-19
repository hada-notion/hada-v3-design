  // ○입력칸
  // ── 입력 칸 공용 부품(대표 261211 "추천대로 진행", 설계 결과\입력칸-공용부품-설계-261211.md): 이 파일이 원본, Screens 의 이 구간은 assemble 이 만든 결과 ──
  //   fieldMake(q, o): q = { id, label, kind('text'|'long'|'num'|'date'|'time'|'datetime'|'sel'|'chip'|'rel'), v?, ph?, opts?(sel · chip), suggest?[글](누르면 채움), req?, unit?, err? }
  //   칸 종류 목록(한 원천 — tools/slots-check.cjs가 이 줄을 읽고, fieldMake 안 k === '…'와 대조): text · long · num · date · time · datetime · sel · check · money · multi · secret · chip · rel · pick · slot
  //   o = { vals: {id: 값}, set(id, 값) } → 템플릿 한 칸 값(label · selOn · longOn · inOn · type · v · ph · opts · bd · errOn · err · unitOn · unit · sgOn · sg[{t,bg,ink,pick}] · chg)
  //   호스트(확인 창 · 새 줄 폼 · 보조창 · 칸 편집기)는 줄 값만 다르고 칸 코드는 이 함수 하나. 모양 한 벌: 높이 36 · 테두리 1px #CFCCC5(오류 #9B2C20) · 모서리 8 · 14px.
  // 한 줄 입력 칸의 겉모양 한 벌(테두리 색만 칸마다 달라 템플릿에서 `border:1px solid {{f.bd}}`를 뒤에 붙임): M = 확인 창 · 보조창(높이 36 · 좌우 10) / L = 새 줄 폼(높이 44 · 좌우 12). 모서리 8 · 14px · 파란 포커스 선은 공통.
  fieldInCss(sz) { const L = sz === 'L'; return 'box-sizing:border-box;height:' + (L ? 44 : 36) + 'px;padding:0 ' + (L ? ⟦값:간격-칸여백⟧ : ⟦값:간격-칸여백⟧) + 'px;border-radius:⟦값:모서리-8⟧px;font-size:⟦값:글자-14⟧px;font-family:inherit;color:⟦값:회색-9⟧;background:⟦값:회색-1⟧;outline-color:⟦값:강조⟧;'; }
  // 보조창 값 줄을 눌러 고치는 중일 때의 한 줄 입력 칸(테두리 대신 2px 안쪽 파란 선 · 높이 44 · 모서리 6). 대표가 보는 모양은 그대로, 코드만 한 곳.
  fieldEditCss() { return 'display:block;width:100%;min-height:44px;box-sizing:border-box;padding:⟦값:간격-10⟧px ⟦값:간격-칸여백⟧px;border:0;border-radius:⟦값:모서리-6⟧px;box-shadow:inset 0 0 0 2px ⟦값:강조⟧;background:⟦값:회색-1⟧;color:⟦값:회색-9⟧;font:inherit;line-height:22px;outline:0;'; }
  // 표 칸을 눌러 고치는 칸 편집기 입력 칸의 겉모양(칸 위에 띄우는 fixed 입력창). 위치·크기·테두리 색·후광·글자 크기는 칸마다 달라 템플릿이 따로 붙임. 모양은 그대로, 코드만 한 곳.
  fieldCellCss() { return 'box-sizing:border-box;margin:0;border-radius:⟦값:모서리-6⟧px;font-weight:500;font-family:inherit;background:⟦값:회색-1⟧;color:⟦값:회색-9⟧;outline:none;'; }
  // 검색 · 필터 · 채팅 칸의 겉모양 두 벌(크기 · 글자 크기 · 색은 칸마다 달라 템플릿이 따로 붙임). 모양은 그대로, 코드만 한 곳.
  //   fieldBareCss = 테두리 없는 투명 칸(바깥 상자가 테두리를 가진 검색줄: 메뉴 찾기 · 이 화면 검색 · 대화 안 검색) / fieldBoxCss = 테두리 칸(높이 36 · 테두리 1px #CFCCC5 · 모서리 8: 아이콘 찾기 · 보기 이름)
  fieldBareCss() { return 'flex:1;min-width:0;border:0;outline:none;background:transparent;font-family:inherit;'; }
  fieldBoxCss() { return 'box-sizing:border-box;height:36px;border:⟦값:선-테두리⟧;border-radius:⟦값:모서리-8⟧px;outline:0;font-family:inherit;'; }
  // 파일 고르기 부품(대표 261213 직접 그린 곳 교체 8): 화면이 <input type=file>을 직접 만들지 않고 이것만 부름. Full 바탕 화면도 이 블록(field-lib.js)을 꽂으면 씀.
  //   filePick({ accept: 'image/*' | ['pdf','hwp',…](확장자), multiple?, maxMB? }, (고른 파일들, 못 쓴 개수) => …) — 꼴 · 크기가 안 맞는 파일은 빼고 개수만 넘김
  //   imgShrink(파일, { max: 긴 변 px(흰 바탕) } | { square: 한 변 px(가운데 자름) }, (dataURL) => …) — 그림이 아니거나 못 읽으면 notice 후 부르지 않음
  //   fileOk(파일들, o) → [쓸 수 있는 파일들, 못 쓴 개수] — 꼴(accept) · 크기(maxMB) 거름 한 곳(고르기 · 끌어 놓기가 같이 씀, 화면 없이도 돎). multiple이 아니면 첫 파일 하나만
  //   fileDrop(파일들, o, (고른 파일들, 못 쓴 개수) => …) — 끌어 놓기 자리(사진/파일 모듈 ①-14)가 부름. 거르는 법은 filePick과 같음
  fileOk(P, o) { const A = o && o.accept, ext = Array.isArray(A) ? A.map((t) => String(t).toLowerCase()) : null, img = A === 'image/*', max = ((o && o.maxMB) || 0) * 1048576, L = Array.from(P || []);
    const ok = L.filter((p) => (!max || p.size <= max) && (!ext || ext.includes(String(p.name.split('.').pop()).toLowerCase())) && (!img || /^image\//.test(p.type || ''))); const use = o && o.multiple ? ok : ok.slice(0, 1); return [use, L.length - use.length]; }
  fileDrop(P, o, done) { const R = this.fileOk(P, o); done(R[0], R[1]); }
  filePick(o, done) { if (typeof document === 'undefined' || !document.createElement) return; const A = o && o.accept, ext = Array.isArray(A) ? A.map((t) => String(t).toLowerCase()) : null, i = document.createElement('input'); i.type = 'file'; i.multiple = !!(o && o.multiple); i.accept = ext ? ext.map((t) => '.' + t).join(',') : (A || '');
    i.onchange = () => { const R = this.fileOk(i.files, Object.assign({}, o, { multiple: true })); done(R[0], R[1]); }; i.click(); }
  imgShrink(fl, o, done) { const say = (t) => { if (this.notice) this.notice(t); }; if (!fl || !/^image\//.test(fl.type || '')) { say('그림 파일만 올릴 수 있습니다(jpg · png · gif · webp)'); return; }
    const fr = new FileReader(); fr.onload = () => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'), g = c.getContext('2d'); let u = '';
      if (o && o.square) { const S = o.square, m = Math.min(im.width, im.height); c.width = S; c.height = S; g.drawImage(im, (im.width - m) / 2, (im.height - m) / 2, m, m, 0, 0, S, S); }
      else { const M = (o && o.max) || 800, k = Math.min(1, M / Math.max(im.width, im.height)); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k)); g.fillStyle = '⟦값:회색-1|글자⟧'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); }
      try { u = c.toDataURL('image/jpeg', (o && o.q) || 0.82); if (o && o.maxKB) { let q = (o.q || 0.82), w = c.width, h = c.height; for (let n = 0; n < 8 && u.length * 0.75 > o.maxKB * 1024; n++) { if (q > 0.5) q -= 0.1; else { w = Math.max(1, Math.round(w * 0.8)); h = Math.max(1, Math.round(h * 0.8)); const d = document.createElement('canvas'); d.width = w; d.height = h; const dg = d.getContext('2d'); dg.fillStyle = '⟦값:회색-1|글자⟧'; dg.fillRect(0, 0, w, h); dg.drawImage(c, 0, 0, w, h); c.width = w; c.height = h; g.drawImage(d, 0, 0); } u = c.toDataURL('image/jpeg', q); } } } catch (e) { u = String(fr.result || ''); } done(u); };   /* maxKB = 바이트 한도까지 품질 → 크기 순으로 줄임(설정 폼 그림 300KB, 261213) */ im.onerror = () => say('그림을 읽지 못했습니다'); im.src = String(fr.result || ''); }; fr.readAsDataURL(fl); }
  //   kind 'chip' = 여러 값을 칩으로 고름(옵션 칩 한 벌 optChipCss · 값은 쉼표로 이음 — multi와 같은 꼴). opts가 없으면 suggest가 후보. one: true = 하나만, add: true = 후보 밖 값 직접 입력(Enter), col = 옵션 색을 따를 열 이름(optChip). 켠 칩 = 색, 끈 칩 = 흰 바탕 · 회색 테두리(대표 작업 261213, 라이브러리 학년)
  /* 고르기 팝오버 칸 fieldPick(q, o, val, O) — C-P32: q = { id, label, kind:'pick', ph, opts:[{ v, t, sub?, lead?(색), dim?(못 고름), right?(오른쪽 글), tip?(흐린 줄 말풍선), group?(묶음 머리), state? }], recent?(기기 저장 열쇠 · 최근 3), filter?:{ t:'재원만', fn:(x)=>불린 }, add?:{ t:(찾는 글)=>글, go:(찾는 글)=>… }, phSearch? }. 팝오버 열림 · 찾는 글 · 고른 줄은 상태 fdPk { id, q, hv, f }. ↑ ↓ 줄 옮김(흐린 줄 건너뜀) · Enter 고름 · Esc 닫기(창은 안 닫힘). 값 = 고른 줄의 v */
  fieldPick(q, o, val, O) {
    const S = (this.state && this.state.fdPk) || {}, open = S.id === q.id, qq = open ? String(S.q || '') : '', up = (x) => this.setState({ fdPk: Object.assign({ id: q.id }, S.id === q.id ? S : {}, x) }), hit = (x) => !qq || (String(x.t) + ' ' + String(x.sub || '')).toLowerCase().indexOf(qq.toLowerCase()) >= 0;
    const RK = q.recent, rec = () => { try { return RK && typeof localStorage !== 'undefined' ? (JSON.parse(localStorage.getItem(RK) || '[]') || []).slice(0, 3) : []; } catch (e) { return []; } }, put = (v) => { try { if (RK && typeof localStorage !== 'undefined') localStorage.setItem(RK, JSON.stringify([v].concat(rec().filter((t) => t !== v)).slice(0, 3))); } catch (e) { /* 기기 저장이 막혀도 고르기는 됨 */ } };
    const FL = q.filter && typeof q.filter.fn === 'function' ? q.filter : null, fOn = !!(open && S.f && FL), items = (q.opts || []).map((x) => (typeof x === 'object' ? x : { v: String(x), t: String(x) })).filter((x) => !fOn || FL.fn(x)), list = items.filter(hit);
    const flat = [], rows = [], row = (x, hv) => ({ hd: false, t: x.t, sub: x.sub || '', subOn: !!x.sub, leadOn: !!x.lead, lead: x.lead || '', rightOn: !!x.right, right: x.right || '', dim: !!x.dim, tip: x.dim ? (x.tip || '') : '', ink: x.dim ? '⟦값:회색-5⟧' : '⟦값:회색-9⟧', op: x.dim ? '0.45' : '1', cur: x.dim ? 'not-allowed' : 'pointer', bg: hv ? '⟦값:강조-연한바탕⟧' : 'transparent', on: String(x.v) === String(val), pick: (e) => { if (e && e.preventDefault) e.preventDefault(); if (e && e.stopPropagation) e.stopPropagation(); if (x.dim) { if (x.tip && this.notice) this.notice(x.tip); return; } put(String(x.v)); o.set(q.id, String(x.v)); this.setState({ fdPk: null }); } });
    const add = (t, hd, right) => rows.push({ hd: true, hdNot: false, hdT: t, rightOn: !!right, right: right || '' }), cand = (x) => { flat.push(x); };
    if (!qq) { const R = rec().map((v) => items.find((x) => String(x.v) === String(v))).filter(Boolean); if (R.length) { add('최근'); R.forEach((x) => { cand(x); rows.push({ x }); }); } let g = null; items.forEach((x) => { if ((x.group || '') !== g) { g = x.group || ''; if (g) add(g); } cand(x); rows.push({ x }); }); } else list.forEach((x) => { cand(x); rows.push({ x }); });
    const sel0 = flat.findIndex((x) => !x.dim), hvI = Math.min(Math.max(0, S.hv == null ? sel0 : S.hv), Math.max(0, flat.length - 1)), skip = (from, d) => { let i = from; for (let n = 0; n < flat.length; n++) { i = (i + d + flat.length) % flat.length; if (!flat[i].dim) return i; } return from; };
    let fi = 0; const R2 = rows.map((r) => { if (r.hd) return r; const me = fi++; return Object.assign(row(r.x, me === hvI), { hd: false, hdNot: true, hv: me }); });
    const cur = O.find((x) => x.v === val), shown = cur ? cur.t : '';
    return { v: shown || q.ph || '고르기', ink: shown ? '⟦값:회색-9⟧' : '⟦값:회색-5⟧', open, q: qq, ph: q.phSearch || '찾기', tog: (e) => { if (e && e.preventDefault) e.preventDefault(); if (e && e.stopPropagation) e.stopPropagation(); if (open) this.setState({ fdPk: null }); else { this.setState({ fdPk: { id: q.id, q: '', hv: null, f: false } }); if (typeof document !== 'undefined') setTimeout(() => { const el = document.querySelector('[data-fd-pkq]'); if (el && el.focus) el.focus(); }, 30); } },
      input: (e) => up({ q: e && e.target ? e.target.value : '', hv: null }),
      key: (e) => { const K = e && e.key; if (!K || e.isComposing) return; if (K === 'ArrowDown' || K === 'ArrowUp') { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); if (flat.length) up({ hv: skip(hvI, K === 'ArrowDown' ? 1 : -1) }); } else if (K === 'Enter') { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); const x = flat[hvI]; if (x && !x.dim) { put(String(x.v)); o.set(q.id, String(x.v)); this.setState({ fdPk: null }); } } else if (K === 'Escape') { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); this.setState({ fdPk: null }); } },
      rows: R2, emptyOn: !!qq && !list.length, emptyT: "'" + qq + "' 찾는 결과가 없습니다", addOn: !!(qq && !list.length && q.add && typeof q.add.go === 'function'), addT: q.add && q.add.t ? q.add.t(qq) : '', add: (e) => { if (e && e.preventDefault) e.preventDefault(); this.setState({ fdPk: null }); if (q.add && q.add.go) q.add.go(qq); },
      filtOn: !!(open && FL), filtT: FL ? FL.t : '', filt: (e) => { if (e && e.preventDefault) e.preventDefault(); up({ f: !S.f, hv: null }); }, cntT: qq && list.length ? list.length + '명' : '' }; }
  /* 시간 격자 칸 fieldSlot(q, o, val) — C-P58 시간·직원 판(창 안): q = { id, label, kind:'slot', slot:{ whoId?(고른 담당을 받는 다른 칸 id), who:[이름]|()=>[이름](줄 = 직원), day0?('YYYY-MM-DD' 처음 보일 날), from?(9) · to?(21)(시) · snap?(30분 칸), len?(40분) · lens?([30,40,60,90]),
      busy?(day, who) => [{ s:'HH:MM', e, t?(이유 말풍선), kind?('class'|'consult'|'leave') }](읽는 자리 = 부르는 쪽 · ?srv=1에서 원천만 바꿈), work?(who, day) => [{ s, e }]|null(근무 시각 · 없으면 모두 근무) } }.
      값 = 고른 시작 'YYYY-MM-DDTHH:MM'(칸 id) · 길이 분(칸 id~len) · 담당(whoId 칸). 빈 칸 누름(또는 ←→↑↓ + Enter) = 시작을 정함, 길이 단추 = 구간 길이. 점유 · 근무 아님 칸도 막지 않고 고르면 경고 줄만(C-P58). 보는 날(‹ ›)은 값 날짜와 따로 기억(상태 fdSl { id, day, hw, hm }) */
  fieldSlot(q, o, val) {
    const Z = q.slot || {}, S0 = (this.state && this.state.fdSl) || {}, S = S0.id === q.id ? S0 : {}, f2 = (n) => String(n).padStart(2, '0'), V = o.vals || {};
    const tn = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? +m[1] * 60 + +m[2] : null; }, th = (m) => f2(Math.floor(m / 60)) + ':' + f2(m % 60);
    const SN = Z.snap || 30, F = Math.round((Z.from != null ? Z.from : 9) * 60), T = Math.round((Z.to != null ? Z.to : 21) * 60), LENS = Z.lens || [30, 40, 60, 90];
    const vm = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}))?/.exec(String(val || '')), t0 = new Date(), td = t0.getFullYear() + '-' + f2(t0.getMonth() + 1) + '-' + f2(t0.getDate());
    const day = S.day || (vm ? vm[1] : (Z.day0 || td)), st = vm && vm[2] ? tn(vm[2]) : null, len = Math.max(SN, +(V[q.id + '~len'] || Z.len || 40) || 40), cur = Z.whoId ? String(V[Z.whoId] || '') : '';
    const WHO = (typeof Z.who === 'function' ? Z.who() : Z.who) || [], up = (x) => this.setState({ fdSl: Object.assign({ id: q.id }, S, x) });
    const shift = (n) => { const d = new Date(day + 'T00:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + f2(d.getMonth() + 1) + '-' + f2(d.getDate()); };
    const dl = (() => { const d = new Date(day + 'T00:00:00'); return day.replace(/-/g, '.') + ' (' + '일월화수목금토'.charAt(d.getDay()) + ')'; })();
    const cols = []; for (let m = F; m + SN <= T; m += SN) cols.push(m);
    const B = (w) => ((Z.busy ? Z.busy(day, w) : null) || []).map((x) => ({ s: tn(x.s), e: tn(x.e), t: x.t || '', kind: x.kind || 'class' })).filter((x) => x.s != null && x.e != null && x.e > x.s);
    const W = (w) => { const r = Z.work ? Z.work(w, day) : null; return r ? r.map((x) => ({ s: tn(x.s), e: tn(x.e) })).filter((x) => x.s != null && x.e != null) : null; };
    const pick = (w, m) => { o.set(q.id, day + 'T' + th(m)); if (Z.whoId) o.set(Z.whoId, w); };
    const hc = S.hw != null && S.hm != null ? { w: Math.min(S.hw, Math.max(0, WHO.length - 1)), m: Math.min(S.hm, Math.max(0, cols.length - 1)) } : null;
    const rows = WHO.map((w, wi) => { const bs = B(w), wk = W(w); return { who: w, cells: cols.map((m, mi) => { const bz = bs.find((x) => x.s < m + SN && x.e > m), off = !!wk && !wk.some((x) => x.s <= m && m + SN <= x.e), sel = cur === w && st != null && m >= st && m < st + len, hv = !!hc && hc.w === wi && hc.m === mi;
        const bg = sel ? '⟦값:강조⟧' : bz ? (bz.kind === 'leave' ? '⟦값:주황-2⟧' : '⟦값:회색-3⟧') : off ? '⟦값:회색-2⟧' : '⟦값:회색-1⟧', tip = th(m) + (bz ? ' · ' + (bz.t || (bz.kind === 'leave' ? '휴가' : bz.kind === 'consult' ? '상담 있음' : '수업 있음')) : off ? ' · 근무 시간 아님' : '');
        return { bg, tip, lab: tip, bd: hv ? '⟦값:강조⟧' : 'transparent', hatch: off && !bz && !sel ? 'repeating-linear-gradient(135deg,⟦값:회색-3⟧ 0,⟦값:회색-3⟧ 1px,transparent 1px,transparent 4px)' : 'none', pick: (e) => { if (e && e.preventDefault) e.preventDefault(); if (e && e.stopPropagation) e.stopPropagation(); pick(w, m); up({ hw: wi, hm: mi }); } }; }) }; });
    const hd = []; for (let i = 0; i < cols.length;) { const m = cols[i]; if (m % 60 === 0) { let n = 0; while (i + n < cols.length && cols[i + n] < m + 60) n++; hd.push({ t: String(Math.floor(m / 60)), sp: n }); i += n; } else { hd.push({ t: '', sp: 1 }); i++; } }
    const wn = []; if (cur && st != null) { const en = st + len, ov = B(cur).find((x) => x.s < en && x.e > st), wk = W(cur); if (ov) wn.push(cur + ' ' + th(ov.s) + '~' + th(ov.e) + ' ' + (ov.t || (ov.kind === 'leave' ? '휴가' : ov.kind === 'consult' ? '상담' : '수업')) + '와 겹칩니다'); if (wk && !wk.some((x) => x.s <= st && en <= x.e)) wn.push(cur + ' 근무 시간이 아닙니다'); }
    return { day: dl, prev: (e) => { if (e && e.preventDefault) e.preventDefault(); const nd = shift(-1); up({ day: nd }); if (st != null) o.set(q.id, nd + 'T' + th(st)); }, next: (e) => { if (e && e.preventDefault) e.preventDefault(); const nd = shift(1); up({ day: nd }); if (st != null) o.set(q.id, nd + 'T' + th(st)); },
      hd, rows, nCols: cols.length, noneOn: !WHO.length, lens: LENS.map((n) => ({ t: n + '분', bg: n === len ? '⟦값:강조-연한바탕⟧' : '⟦값:회색-1⟧', ink: n === len ? '⟦값:강조-진함⟧' : '⟦값:회색-7⟧', pick: (e) => { if (e && e.preventDefault) e.preventDefault(); o.set(q.id + '~len', String(n)); } })),
      sumOn: st != null && !!cur, sumT: (cur || '') + ' · ' + day.replace(/-/g, '.') + ' ' + (st != null ? th(st) + '~' + th(st + len) : ''), warnOn: wn.length > 0, warnT: wn.join(' · '),
      key: (e) => { const K = e && e.key; if (!K || e.isComposing || !WHO.length) return; const mv = (dw, dm) => { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); const w0 = hc ? hc.w : 0, m0 = hc ? hc.m : 0; up({ hw: Math.min(Math.max(0, w0 + dw), WHO.length - 1), hm: Math.min(Math.max(0, m0 + dm), cols.length - 1) }); };
        if (K === 'ArrowLeft') mv(0, -1); else if (K === 'ArrowRight') mv(0, 1); else if (K === 'ArrowUp') mv(-1, 0); else if (K === 'ArrowDown') mv(1, 0); else if (K === 'Enter' && hc) { if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); pick(WHO[hc.w], cols[hc.m]); } } }; }
  fieldMake(q, o) {
    if (this.relField) q = this.relField(q);   /* kind 'rel' = 관계 칸(rel-lib) — 후보를 opts로 채워 칩 칸으로 */
    if (q.kind === 'sel' && !q.native && typeof this.fieldPick === 'function') q = Object.assign({}, q, { kind: 'pick', opts: (q.opts || []).map((x) => (typeof x === 'object' ? Object.assign({}, x, { v: String(x.v), t: x.t == null ? String(x.v) : x.t }) : { v: String(x), t: String(x) })) });   /* 고르기 칸 = 공용 고르기 팝오버(C-P32, 대표 261217 '공통창도 공용 부품') — 브라우저 기본 select는 native:true일 때만 */
    const k = q.kind || 'text', sel = k === 'sel', lg = k === 'long', val = String((o.vals || {})[q.id] == null ? '' : o.vals[q.id]), err = q.err ? String(q.err) : '';
    const O = (q.opts || []).map((x) => (typeof x === 'object' ? { v: String(x.v), t: x.t == null ? String(x.v) : x.t } : { v: String(x), t: String(x) }));
    const SG = (q.suggest || []).map((t) => { const on = val === String(t); return { t: String(t), bg: on ? '⟦값:강조-연한바탕⟧' : '⟦값:회색-2|글자⟧', ink: on ? '⟦값:강조-진함⟧' : '⟦값:회색-7|글자⟧', pick: (e) => { if (e && e.preventDefault) e.preventDefault(); o.set(q.id, String(t)); } }; });
    const ck = k === 'check', mn = k === 'money', mu = k === 'multi', yes = (t) => t === '1' || t === 'true' || t === 'on';
    const picked = mu ? val.split(',').filter((t) => t !== '') : [];
    const MU = mu ? O.map((x) => ({ t: x.t, on: picked.includes(x.v), tog: (e) => { if (e && e.preventDefault) e.preventDefault(); if (e && e.stopPropagation) e.stopPropagation(); const nx = picked.includes(x.v) ? picked.filter((t) => t !== x.v) : picked.concat([x.v]); o.set(q.id, O.map((y) => y.v).filter((v) => nx.includes(v)).join(',')); } })) : [];
    const lk = q.link || (q.col && this.propLinkKind ? this.propLinkKind(((this.COLS && this.COLS()) || []).find((c) => c && c.name === q.col) || { name: q.col }) : '');   /* 연결 종류(학생 · 클래스 · 직원 · 학교 · 관 …) = 입력칸 선언 link 또는 칸 이름 */
    const OF = lk ? O.map((x) => { const p = this.propLink(lk, x.v); return p && x.t === x.v ? { v: x.v, t: p.name + (p.tail ? (lk === '학생' ? '(' + p.tail + ')' : ' ' + p.tail) : '') } : x; }) : O;   /* 고르기 칸 옵션 글 = 전체 꼴(이름 + 꼬리, 글만 되는 자리) */
    const chp = k === 'chip' || k === 'rel', chV = chp ? val.split(',').map((t) => t.trim()).filter((t) => t !== '') : [], chO = chp ? (O.length ? O : (q.suggest || []).map((t) => ({ v: String(t), t: String(t) }))) : [], chAll = chO.concat(chV.filter((v) => !chO.some((x) => x.v === v)).map((v) => ({ v, t: v })));
    const chPut = (nx) => o.set(q.id, chAll.map((y) => y.v).concat(nx.filter((v) => !chAll.some((y) => y.v === v))).filter((v) => nx.includes(v)).join(','));
    const chCss = (this.optChipCss ? this.optChipCss('M') : 'display:inline-flex;align-items:center;box-sizing:border-box;height:24px;padding:0 ⟦값:간격-기본⟧px;border-radius:⟦값:모서리-6⟧px;font-size:⟦값:글자-12⟧px;font-weight:600;line-height:1;white-space:nowrap;') + 'border:0;font-family:inherit;cursor:pointer;';
    const CH = chAll.map((x) => { const on = chV.includes(x.v), cc = on ? ((q.col && this.optChip) ? this.optChip(q.col, x.v, ['⟦값:옵션-기본-바탕|글자⟧', '⟦값:옵션-파랑-글자⟧']) : ['⟦값:옵션-기본-바탕|글자⟧', '⟦값:옵션-파랑-글자⟧']) : ['⟦값:회색-1|글자⟧', '⟦값:회색-6|글자⟧'];
      const pl = lk ? this.propLink(lk, x.v) : null, pre = pl && pl.pre;   /* 속성 모듈 전체 꼴(propLink): 앞 장식(점 · 머리글자) + 이름 + 꼬리 — 칩 높이 · 모양은 그대로, 넘치면 자름 */
      return { t: pl ? pl.name : x.t, preOn: !!pre, preT: pre && pre.t !== 'dot' ? (pre.txt || '') : '', preCss: pre ? (pre.t === 'dot' ? 'display:inline-block;width:8px;height:8px;flex:none;margin-right:⟦값:간격-붙임⟧px;border-radius:⟦값:모서리-둥근⟧px;background:' + (pre.c || '⟦값:회색-4⟧') : 'display:inline-flex;align-items:center;justify-content:center;flex:none;width:16px;height:16px;margin-right:⟦값:간격-붙임⟧px;border-radius:' + (pre.t === 'badge' ? '⟦값:모서리-작은⟧px' : '⟦값:모서리-둥근⟧px') + ';background:⟦값:강조-연한바탕⟧;color:⟦값:강조⟧;⟦값:글자꼴-꼬리표⟧') : '', tlOn: !!(pl && pl.tail), tl: pl ? pl.tail : '', on, css: chCss + 'overflow:hidden;max-width:100%;background:' + cc[0] + ';color:' + cc[1] + ';box-shadow:' + (on ? 'none' : 'inset 0 0 0 1px ⟦값:회색-3⟧') + ';', tog: (e) => { if (e && e.preventDefault) e.preventDefault(); if (e && e.stopPropagation) e.stopPropagation(); chPut(on ? chV.filter((v) => v !== x.v) : (q.one ? [x.v] : chV.concat([x.v]))); } }; });
    const pk = k === 'pick', PK = pk ? this.fieldPick(q, o, val, O) : null;
    const sl = k === 'slot', SL = sl ? this.fieldSlot(q, o, val) : null;   /* 시간 격자 칸(C-P58): 줄 = 직원 · 칸 = 시각 · 빈 칸 누름 = 시작 */   /* 고르기 팝오버 칸(C-P32 · 학생 고르기 · 클래스 고르기): 칸 + 찾기 + 최근 + 묶음 + 흐림 — 값 하나, 고르면 닫힘 */
    const sc = k === 'secret', shown = sc && (o.vals || {})[q.id + '~show'] === '1';   /* secret = 인증키 같은 가려 쓰는 칸: 기본 점으로 가림 · [보이기] · [붙여넣기] 단추(값은 다른 칸과 같이 ok(vals)로 넘어옴, 저장은 부르는 쪽 몫) */
    return { secOn: sc, showT: shown ? '가리기' : '보이기', showTog: (e) => { if (e && e.preventDefault) e.preventDefault(); o.set(q.id + '~show', shown ? '' : '1'); },
      paste: (e) => { if (e && e.preventDefault) e.preventDefault(); const nc = typeof navigator !== 'undefined' && navigator.clipboard; if (nc && nc.readText) nc.readText().then((s) => o.set(q.id, String(s || '').trim())).catch(() => {}); },
      label: q.label + (q.req ? ' *' : ''), slOn: sl, slDay: SL ? SL.day : '', slPrev: SL ? SL.prev : () => {}, slNext: SL ? SL.next : () => {}, slHd: SL ? SL.hd : [], slRows: SL ? SL.rows : [], slCols: SL ? SL.nCols : 0, slNoneOn: SL ? SL.noneOn : false, slLens: SL ? SL.lens : [], slSumOn: SL ? SL.sumOn : false, slSumT: SL ? SL.sumT : '', slWarnOn: SL ? SL.warnOn : false, slWarnT: SL ? SL.warnT : '', slKey: SL ? SL.key : () => {}, selOn: sel, longOn: lg, dtOn: k === 'date' && !q.native, dtInk: val ? '⟦값:회색-9⟧' : '⟦값:회색-5⟧', dtT: /^\d{4}-\d{2}-\d{2}/.test(val) ? val.slice(0, 10).replace(/-/g, '.') + '(' + '일월화수목금토'[new Date(val.slice(0, 10) + 'T00:00:00').getDay()] + ')' : (q.ph || '날짜 고르기'), dtPick: (e) => { try { if (e && e.target && e.target.showPicker) e.target.showPicker(); } catch (x) { /* 못 열면 칸 기본 동작 */ } },   /* 날짜 칸 = 우리 날짜 꼴 2026.12.21(월) + 달력 아이콘(대표 261217 공통창), 값은 그대로 YYYY-MM-DD */ inOn: !sel && !lg && !ck && !mu && !chp && !pk && !sl && !(k === 'date' && !q.native), pkOn: pk, pkV: PK ? PK.v : '', pkInk: PK ? PK.ink : '', pkOpen: PK ? PK.open : false, pkOpenS: PK && PK.open ? 'true' : 'false', pkTog: PK ? PK.tog : () => {}, pkQ: PK ? PK.q : '', pkPh: PK ? PK.ph : '', pkIn: PK ? PK.input : () => {}, pkKey: PK ? PK.key : () => {}, pkRows: PK ? PK.rows : [], pkEmptyOn: PK ? PK.emptyOn : false, pkEmptyT: PK ? PK.emptyT : '', pkAddOn: PK ? PK.addOn : false, pkAddT: PK ? PK.addT : '', pkAdd: PK ? PK.add : () => {}, pkFiltOn: PK ? PK.filtOn : false, pkFiltT: PK ? PK.filtT : '', pkFilt: PK ? PK.filt : () => {}, pkCntT: PK ? PK.cntT : '',
      chOn: chp, ch: CH, chAddOn: chp && !!q.add, chAddPh: q.addPh || '직접 입력 후 Enter', chAddKey: (e) => { if (!e || e.key !== 'Enter') return; e.preventDefault(); if (e.stopPropagation) e.stopPropagation(); if (e.isComposing) return;   /* Enter는 칩 넣기만 — 창의 Enter(다음 · 등록)로 새지 않게 */ const t = String(e.target.value || '').trim(); if (!t) return; e.target.value = ''; if (!chV.includes(t)) chPut(q.one ? [t] : chV.concat([t])); }, type: sc ? (shown ? 'text' : 'password') : k === 'num' ? 'number' : k === 'datetime' ? 'datetime-local' : (k === 'date' || k === 'time') ? k : 'text',
      v: mn ? (val.replace(/[^0-9]/g, '') === '' ? '' : this.wonText(val.replace(/[^0-9]/g, ''), { unit: false })) : val, ph: q.ph || '', opts: OF, bd: err ? '⟦값:빨강-7|글자⟧' : '⟦값:회색-3|글자⟧', errOn: !!err, err, unitOn: !!q.unit || mn, unit: q.unit || (mn ? '원' : ''), sgOn: SG.length > 0 && !chp, sg: SG,
      ckOn: ck, ckV: ck && yes(val), ckTog: (e) => { if (e && e.preventDefault) e.preventDefault(); o.set(q.id, yes(val) ? '' : '1'); }, muOn: mu, mu: MU, mode: mn ? 'numeric' : 'text',
      lgFocus: (e) => { if (lg && e && e.target && this.propLongBind) this.propLongBind(e.target, { menu: this.asLongMenu ? this.asLongMenu() : '', col: q.label, min: 88 }); },   /* kind long = 긴 글(속성 모듈): 자동 높이 · 세로 손잡이 · 높이 기억을 입력칸에 붙임 */
      chg: (e) => { const t = e && e.target ? (ck ? (e.target.checked ? '1' : '') : e.target.value) : ''; o.set(q.id, mn ? String(t).replace(/[^0-9]/g, '') : t); } };
  }
  // ── 보조창 칸 공통 키보드(대표 261213 "한번 선택, 두번 닫기로 모두 적용", 규칙 6-3 A1~A7 · 5-9) — 글 · 선택 · 칩 · 날짜 칸 모두 같은 몸짓 한 벌, 칸마다 따로 짜지 않음 ──
  //   입력 모드 = 칸에 커서 · 날짜 보드(값 목록은 안쪽 겹 — Esc 1번은 목록만 닫음, 5-9) / 선택 모드 = 칸에 파란 틀(입력 틀과 같음, 커서만 없음 · 값 그대로). Esc 1번 = 입력 → 선택(값 유지), 선택에서 Esc = 보조창 닫기(규칙 5-9 '칸 고름은 겹 아님').
  //   안쪽 겹(확인 창 · 값 목록 · 달력 · 칸 편집)이 떠 있으면 그 겹이 먼저 닫힘 — 여기는 안 건드림. 선택 모드 몸짓: ↑↓←→ · Tab = 줄 옮김 · Enter = 다시 입력 · Backspace · Delete = 비우기 · 글자 · 숫자 = 바로 입력으로 덮어씀(A3).
  //   fkArm(): 보조창 그릴 때(asideMake) 한 번 켬(문서 keydown 앞단 한 개) · fkSlots(): 보조창 안 칸(줄 · 새 줄 폼 입력) 순서 목록 · fkApply(): 선택 틀 표시(data-fksel, 날짜 칸 선택 틀과 같은 색 · 크기) · fkRangeEsc2(host): 날짜 칸(hada-range) 선택 모드의 둘째 Esc
  fkArm() {
    if (this._fk || typeof document === 'undefined' || !document.addEventListener) return;
    this._fk = (e) => this.fkKey(e);
    document.addEventListener('keydown', this._fk, true);
    document.addEventListener('pointerdown', () => { if (this._fkSel) { this._fkSel = null; this.fkApply(); } }, true);   /* 어디든 누르면 선택 모드 끝(누른 칸이 새로 입력 · 고름을 정함) */
    document.addEventListener('range-done', (e) => { const d = e && e.detail, h = e && e.target; if (!d || d.kind !== 'enter' || !h || !h.closest) return; const rw = h.closest('aside[data-aside] [data-ierow]'); if (!rw || (h.getAttribute('notime') !== '1' && d.part !== 't')) return; const id = rw.dataset.ierow;   /* A1 날짜 칸 Enter(마지막 부분) = 완료 + 선택 모드 */
      setTimeout(() => { if (this.state.ie === id) this.fkToSel(id, h); }, 60); });
    if (typeof window !== 'undefined') window.hadaFieldEsc2 = (host) => this.fkRangeEsc2(host);
    if (!document.getElementById('fk-style')) { const st = document.createElement('style'); st.id = 'fk-style';
      st.textContent = '[data-fksel="1"]{border-color:⟦값:강조⟧ !important;box-shadow:0 0 0 3px ⟦값:강조-연한바탕⟧ !important;background:⟦값:강조-연한바탕⟧ !important;caret-color:transparent;outline:0 !important}.ier[data-fksel="1"]{border-radius:⟦값:모서리-8⟧px;box-shadow:inset 0 0 0 1px ⟦값:강조⟧,0 0 0 3px ⟦값:강조-연한바탕⟧ !important}aside input::placeholder{color:⟦값:회색-6⟧}aside [data-ierow] [style*="#A3A099" i]{color:⟦값:회색-6⟧ !important}';   /* A7: 빈 값 안내 = 회색-6 · 선택 틀 = 강조(학원 색 따라감). [style*="#A3A099"] 덮기 규칙 = 메뉴가 stu 값 줄 인라인색을 이름으로 바꾸면 지울 규칙 */
      document.head.appendChild(st); }
  }
  fkSlots() {
    const A = typeof document !== 'undefined' ? document.querySelector('aside[data-aside]') : null; if (!A) return [];
    const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const out = [];
    A.querySelectorAll('[data-ierow]').forEach((row) => { if (!vis(row) || row.closest('[role=tablist],[role=menu],[role=dialog]')) return; const cs = getComputedStyle(row); if (cs.cursor !== 'pointer' && !row.querySelector('input,button[data-dd],hada-range')) return; out.push({ key: 'r:' + row.dataset.ierow, el: row, id: row.dataset.ierow, row }); });
    let n = 0; A.querySelectorAll('[data-nw] input.nwi:not([data-ddq]):not([type=checkbox]),[data-nw] input.nwn,[data-nw] textarea,[data-nw] button[data-dd],[data-nw] hada-range,[data-nw] [role=group]').forEach((el) => { if (!vis(el) || el.closest('[data-ierow]')) return; out.push({ key: 'n:' + (n++), el, id: null, row: null }); });
    return out.sort((a, b) => (a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1));
  }
  fkApply() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('[data-fksel]').forEach((n) => n.removeAttribute('data-fksel'));
    if (!this._fkSel) return;
    if (this.state.ie || this.state.aside === false || this.state.none) { this._fkSel = null; return; }
    const s = this.fkSlots().find((x) => x.key === this._fkSel); if (!s) { this._fkSel = null; return; }
    s.el.setAttribute('data-fksel', '1'); if (s.el.scrollIntoView) s.el.scrollIntoView({ block: 'nearest' });
  }
  fkInput(slot) { return slot.row ? slot.row.querySelector('input:not([type=checkbox]),textarea,[data-iein]') : (slot.el.matches('input,textarea') ? slot.el : null); }
  fkType(el, text) { if (!el) return; el.focus(); if (el.select) el.select(); const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value'); if (set && set.set) set.set.call(el, text); else el.value = text; el.dispatchEvent(new Event('input', { bubbles: true })); if (el.setSelectionRange) el.setSelectionRange(text.length, text.length); }
  fkOpen(slot, text) {
    this._fkBuf = text == null ? null : text;   /* 입력창이 뜨기 전에 이어 친 글자도 놓치지 않게 모음 */   /* Enter = 다시 입력(A1) · 글자 = 덮어씀(A3) · 빈 날짜 · 시각 칸은 보드가 합리적 값을 채움(A5) */
    this._fkSel = null; this.fkApply();
    if (slot.row) slot.row.click(); else if (slot.el.tagName === 'HADA-RANGE') { const i = slot.el.shadowRoot && slot.el.shadowRoot.getElementById('i1'); if (i) i.focus(); } else if (slot.el.getAttribute && slot.el.getAttribute('role') === 'group') { const c = slot.el.querySelector('button.nwc'); if (c) c.focus(); } else slot.el.focus();
    let n = 0; const go = () => {
      const rg = slot.row ? slot.row.querySelector('hada-range') || document.querySelector('hada-range[data-cerg]') : (slot.el.tagName === 'HADA-RANGE' ? slot.el : null), el = rg ? null : this.fkInput(slot) || document.querySelector('input[data-ce]:not([data-ddq])');
      if (rg && rg.shadowRoot) { const i1 = rg.shadowRoot.getElementById('i1'); if (!i1 || !i1.offsetParent) { if (n++ < 12) setTimeout(go, 40); return; } i1.focus();
        if (text != null && /^[0-9]$/.test(text)) { const tx = this._fkBuf != null ? this._fkBuf : text; this._fkBuf = null; i1.select(); this.fkType(i1, tx); } else if (text == null && !i1.value) i1.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true, cancelable: true })); return; }
      if (!el && n++ < 12) { setTimeout(go, 40); return; }
      const tx = this._fkBuf != null ? this._fkBuf : text; this._fkBuf = null;
      if (el && tx != null) this.fkType(el, tx); else if (el) { el.focus(); if (el.select) el.select(); };
      if (tx != null && !el) { const q = document.querySelector('input[data-ddq]'); if (q) this.fkType(q, tx); }
    }; setTimeout(go, 30);
  }
  fkClear(slot) {   /* Backspace · Delete = 선택한 칸 비우기(A2) */
    if (slot.row && slot.id) { this.ieGo(slot.id); this.nwSet(slot.id, ''); this.ieCommit(); } else if (slot.el.matches && slot.el.matches('input,textarea')) this.fkType(slot.el, ''), slot.el.blur();
    else if (slot.el.tagName === 'HADA-RANGE' && slot.el.shadowRoot) { const i = slot.el.shadowRoot.getElementById('i1'); if (i) { i.value = ''; i.dispatchEvent(new Event('change')); } }
    this._fkSel = slot.key; setTimeout(() => this.fkApply(), 0);
  }
  fkLayer() { const S = this.state; return !!(document.querySelector('[data-ddpop],[data-cal]') || (S.ce && !S.ce.ghost) || S.pop || S.mm || S.fm || S.scMenu || S.prOpen || S.help || S.bell || S.search || S.am || S.emDr); }
  fkToSel(id, el) {   /* 입력 → 선택(값 유지): 친 글은 그대로 저장 · 값 목록은 닫힌 채 · 커서 뺌 */
    const S = this.state; if (S.ie && this.ieCommit && this.ieCommit() === false) return;
    if (el && el.blur) el.blur(); if (document.activeElement && document.activeElement.blur && document.activeElement !== document.body) document.activeElement.blur();
    const slots = this.fkSlots(), s = id ? slots.find((x) => x.id === id) : slots.find((x) => x.el === el || x.el.contains(el));
    this._fkSel = s ? s.key : null; setTimeout(() => this.fkApply(), 0); this.fkApply();
  }
  fkRangeEsc2(host) {   /* 날짜 칸 선택 모드의 둘째 Esc = 보조창 닫기(옛 '편집 취소'는 그 칸 값을 그대로 두는 것까지만 하고 이어 닫음) */
    if (host && host.closest && host.closest('[data-info]')) return;   /* 정보 줄(info-lib P46) 날짜 판의 Esc는 그 줄 편집 취소까지만 — 개별 페이지가 닫혀 정보 탭이 비던 결함(261219) */
    const A = typeof document !== 'undefined' ? document.querySelector('aside[data-aside]') : null; if (!A || this.state.aside === false) return;
    const r = host && host.getBoundingClientRect ? host.getBoundingClientRect() : null, R = A.getBoundingClientRect();
    if (!(host.closest && host.closest('aside[data-aside]')) && !(r && r.left + r.width / 2 >= R.left && r.left + r.width / 2 <= R.right && r.top + r.height / 2 >= R.top && r.top + r.height / 2 <= R.bottom)) return;
    setTimeout(() => { if (this.state.aside === false) return; if (this.state.ie && this.ieCommit) this.ieCommit(); this.HK().endNew({ aside: false }); }, 0);
  }
  fkKey(e) {
    const K = e && e.key, S = this.state; if (!K || e.isComposing || e.keyCode === 229) return;
    { const t0 = e.target; if (t0 && t0.closest && t0.closest('[data-info]')) return; }   /* 정보 줄(info-lib P44) 안의 키는 그 부품 몫 — 개별 페이지 정보 탭 Esc가 입력칸을 흐리게 해 저장되던 결함(261219) */
    if (S.aside === false || S.none || S.cm || (S.wz && !S.wz.hide)) { if (this._fkSel) { this._fkSel = null; this.fkApply(); } return; }
    const A = document.querySelector('aside[data-aside]'); if (!A) return;
    const t = e.target, mod = e.ctrlKey || e.metaKey || e.altKey, inA = !!(t && t.closest && t.closest('aside[data-aside]'));
    const ctl = inA && t.closest ? t.closest('input,textarea,select,button[data-dd],button.nwc,hada-range') : null;
    if (this._fkBuf != null && K.length === 1 && !mod && !ctl) { e.preventDefault(); e.stopImmediatePropagation(); this._fkBuf += K; return; }
    if (this.fkLayer()) return;   /* 안쪽 겹이 먼저(5-9) */
    if (ctl && !this._fkSel) {   // ── 입력 모드 ──
      if (K === 'Enter' && !mod && !e.shiftKey && ctl.tagName !== 'HADA-RANGE' && ctl.tagName !== 'TEXTAREA' && !ctl.hasAttribute('data-ddq') && !ctl.closest('[role=dialog]')) { const rw = ctl.closest('[data-ierow]'), id0 = rw && rw.dataset.ierow; if (id0) setTimeout(() => { if (this.state.ie !== id0 && this.state.aside !== false) { this._fkSel = 'r:' + id0; this.fkApply(); } }, 80); return; }   /* A1 Enter = 완료(저장은 기존 칸 몫) + 선택 모드 */
      if (K !== 'Escape' || mod || e.shiftKey) return;
      if (ctl.tagName === 'HADA-RANGE') return;   /* 날짜 칸은 제 안에서 Esc 1번 = 선택 모드, 둘째 Esc = fkRangeEsc2 */
      if (ctl.closest('[role=dialog]') || ctl.hasAttribute('data-ddq')) return;
      const row = ctl.closest('[data-ierow]'); e.preventDefault(); e.stopImmediatePropagation(); this.fkToSel(row ? row.dataset.ierow : null, ctl); return;
    }
    if (!this._fkSel) return;
    // ── 선택 모드 ──
    if (ctl) { this._fkSel = null; this.fkApply(); return; }   /* 커서가 칸에 있으면 입력 모드 */
    if (K === 'Escape') { this._fkSel = null; this.fkApply(); return; }   /* 선택 모드 Esc = 닫기: 아래 표 키 처리(_kd)가 보조창을 닫음 */
    const slots = this.fkSlots(), i = slots.findIndex((x) => x.key === this._fkSel), cur = slots[i]; if (!cur) { this._fkSel = null; this.fkApply(); return; }
    const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); }, go = (k) => { stop(); this._fkSel = slots[k].key; this.fkApply(); };
    if (!mod && !e.shiftKey && (K === 'ArrowDown' || K === 'ArrowRight')) { if (i + 1 < slots.length) go(i + 1); else stop(); return; }
    if (!mod && !e.shiftKey && (K === 'ArrowUp' || K === 'ArrowLeft')) { if (i > 0) go(i - 1); else stop(); return; }
    if (K === 'Tab' && !mod) { const k = i + (e.shiftKey ? -1 : 1); if (k >= 0 && k < slots.length) go(k); else { this._fkSel = null; this.fkApply(); } return; }
    if (K === 'Enter' && !mod && !e.shiftKey) { stop(); this.fkOpen(cur); return; }
    if ((K === 'Backspace' || K === 'Delete') && !mod) { stop(); this.fkClear(cur); return; }
    if (K.length === 1 && !mod) { stop(); this.fkOpen(cur, K); return; }
  }
  // ●입력칸
