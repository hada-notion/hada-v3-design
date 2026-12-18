  // ○차트 피드
  // ── 차트 · 기록 피드 부품 — 차트 카드/보기(chartCard · chartView · ch*) · 기록 피드(feedOf · feedOn · feedView · fdCmVals) · 체크(ck*) · 매트릭스(mxView)(대표 261212 블록 조립): 이 파일이 원본, Screens 의 이 구간은 assemble 이 만든 결과 ──
  // ── 차트 보기(보기 방식 5 = vw.mode 4, 대표 261209 "차트로 넘어가자") — 부품 C-P29 차트 카드 · 차트 설정 팝오버 그대로, 공용 표 몫은 X · Y · 나누기만 더함 ──
  // 같은 줄(탭 · 필터 · 검색 = TB.shown), 그룹화 없음(R10), 막대 · 점 · 조각을 누르면 보조창에 그 묶음 줄 목록(A안), 숨김 · 빈 값은 합계 · 평균에서 빠짐, 퍼센트 = ratio 칸 평균만
  // 현황(차트 탭, 대표 261209 "공용 차트로 다시") = 같은 카드 여러 장 + 지표 줄. 카드 명세(SPEC().dash.cards)는 칸이 정해져 있고(X · Y · 나누기 줄 없음) 모양 · 색 · 값 표시만 고름
  chPAL() { const D = this.dotPal(); return ['파랑', '주황', '초록', '보라', '분홍', '노랑', '빨강', '갈색', '회색', '기본'].map((n) => [n, D[n]]); }   /* C-P40 색 10개(저장 번호 0~9 순서) — 값 원본 = dotPal(opt-lib) */
  chCand() { const C = this.COLS().filter((c) => !c.hidden && c.type !== 'img'); const f = (n) => C.find((c) => c.name === n) || {}; return { xs: C.filter((c) => c.type === 'sel' || c.type === 'date').map((c) => c.name), ys: C.filter((c) => c.type === 'num').map((c) => c.name), ss: C.filter((c) => c.type === 'sel').map((c) => c.name), ratio: (n) => !!f(n).ratio, isDate: (n) => f(n).type === 'date' }; }   /* X = 고르기 · 날짜 칸, Y = 숫자 칸, 나누기 = 고르기 칸 (R9) */
  chSumOk() { const K = this.chCand(); return K.xs.length > 0 && (K.ys.length > 0 || K.ss.length > 0); }   /* 요약 묶음 보임 = 숫자 칸 또는 고르기 칸(부품 C-P43 문구) + 차트가 그릴 X축(고르기 · 날짜) 후보 하나 이상 */
  chCandSrc(s) { const C = (s && s.cols) || [], f = (n) => C.find((c) => c.n === n) || {}; return { xs: C.filter((c) => c.k === 'opt' || c.k === 'date').map((c) => c.n), ys: C.filter((c) => c.k === 'num').map((c) => c.n), ss: C.filter((c) => c.k === 'opt').map((c) => c.n), ratio: () => false, isDate: (n) => f(n).k === 'date' }; }   /* 원천 cols → 차트 칸 후보(X = 고르기 · 날짜, Y = 숫자, 나누기 = 고르기) */
  chCfg(VW, CD) {   /* 차트 설정 = 보기 설정 vw의 g* 값(사용자, 현황 카드는 vw.dc[카드]) → 명세 chart{x, y, split, kind, agg}(처음 값) → 첫 고르기 칸 · 개수 · 막대 */
    if (CD && CD.fix) { const W = ((VW.dc || {})[CD.id]) || {}, kinds = CD.kinds || ['bar'];
      let kind = W.gk || CD.kind || kinds[0]; if (!kinds.includes(kind)) kind = kinds[0];
      const modes = CD.ss ? ['ser'] : (CD.pn ? ['pn', 'size'] : (CD.dX ? ['one'] : ['attr', 'size'])), mode = modes.includes(W.gm) ? W.gm : (modes.includes(CD.mode) ? CD.mode : modes[0]);   /* 색 방식(대표 261212): 속성색 또는 크기순 — 무작위 · 한 색은 없음(날짜 축은 한 색 그대로, 이익 카드는 이익·손해) */
      return { W, fix: true, K: { xs: [], ys: [], ss: [] }, x: CD.x || '', y: '', s: CD.ss ? '계열' : '', dX: !!CD.dX, yR: false, ag: CD.vals || CD.side ? 1 : 0, kinds, kind, unit: 2, mode, modes, cols: Array.isArray(W.gc) ? W.gc : (CD.cols || []), seed: W.gsd || 0, lab: W.gv ?? (CD.lab ?? 0) }; }
    if (CD && CD.custom) VW = Object.assign({}, CD.init || {}, ((VW.dc || {})[CD.id]) || {});   /* 커스텀 카드(대시보드, 대표 261211): 보기 설정 vw 하나가 아니라 카드마다 vw.dc[uid]의 g* 값 */
    const K = CD && CD.csrc ? this.chCandSrc(CD.csrc) : this.chCand(), P = (CD && CD.csrc ? null : this.SPEC().chart) || {};   /* CD.csrc = 원천(대시보드 src)에서 만든 직접 차트: 칸 후보를 표가 아니라 원천 cols에서 */
    const per = VW.gk === 'period' && !(CD && (CD.csrc || CD.custom)) && K.xs.some((n) => K.isDate(n));   /* 요약 · 기간(대표 261213): 날짜 칸 기준 일 · 주 · 달 · 해별 흐름 */
    const x = per ? (K.xs.includes(VW.gx) && K.isDate(VW.gx) ? VW.gx : K.xs.find((n) => K.isDate(n))) : (K.xs.includes(VW.gx) ? VW.gx : (K.xs.includes(P.x) ? P.x : (K.xs.find((n) => !K.isDate(n)) || K.xs[0] || '')));
    const y0 = VW.gy !== undefined && VW.gy !== null ? VW.gy : (P.y || ''), y = K.ys.includes(y0) ? y0 : '';
    const s0 = VW.gs !== undefined && VW.gs !== null ? VW.gs : (P.split || ''), s = K.ss.includes(s0) && s0 !== x ? s0 : '';
    const dX = K.isDate(x), yR = !!y && K.ratio(y), ag = y ? (yR ? 1 : (VW.ga ?? (P.agg === 'avg' ? 1 : 0))) : 0;
    const kinds = dX ? ['bar', 'line'] : (s ? (ag ? ['bar'] : ['bar', 'hbar']) : (ag ? ['bar', 'hbar'] : ['bar', 'hbar', 'pie']));
    let kind = VW.gk || P.kind || 'bar'; if (!kinds.includes(kind)) kind = kinds[0];
    return { W: VW, fix: false, per, K, x, y, s, dX, yR, ag, kinds, kind, unit: VW.gu ?? (P.unit ?? 2), mode: s ? 'ser' : (dX ? 'one' : (['attr', 'size'].includes(VW.gm) ? VW.gm : 'attr')), modes: s ? ['ser'] : (dX ? ['one'] : ['attr', 'size']), cols: Array.isArray(VW.gc) ? VW.gc : [], seed: VW.gsd || 0, lab: VW.gv ?? 0 };
  }
  chKpiOn() { return this.chSumOk(); }   /* 요약 · 숫자 카드 = 요약이 보이면 늘 보임(대표 261215): 숫자 칸이 없어도 '줄 수' 카드는 만들 수 있음 — 숫자 칸마다 합계 카드는 있을 때만 더해짐(2-2-4 팝오버가 읽음) */
  chPeriodOn() { const K = this.chCand(); return K.xs.some((n) => K.isDate(n)); }   /* 요약 · 기간 = 날짜 칸이 있을 때 */
  // 달 열쇠(YYYY-MM): 최근 n달(이번 달까지) · 날짜 글자 → 달 · 달 끝 날
  chMonths(n) { const t = new Date(), L = []; for (let i = n - 1; i >= 0; i--) { const d = new Date(t.getFullYear(), t.getMonth() - i, 1); L.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0')); } return L; }
  chMk(t) { const d = this.dParse(t); return d ? d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') : null; }
  chMEnd(k) { const [y, m] = k.split('-').map(Number), d = new Date(y, m, 0); return y + '-' + String(m).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  // 카드 한 장 — CD: { id, fix?, t, sub, span, x(이름), dX, kinds, kind, ss[계열], pn, months, pts(r) → [{ x, s, w }] }. 공용 표 차트는 CD = { id: 'v' } 하나
  chartCard(rows0, VW, accent, stC, CD, ctx) {
    const S = this.state, P = this.SPEC(), G = this.chCfg(VW, CD), PAL = this.chPAL(), gray = PAL[9][1], unit = P.unit, cid = CD.id;
    const setV = G.fix || CD.custom ? (o) => { const F = this.cfgOf(), dc = Object.assign({}, F.vw.dc || {}); dc[cid] = Object.assign({}, dc[cid] || {}, o); this.setCfg({ vw: Object.assign({}, F.vw, { dc }) }); } : (o) => { const F = this.cfgOf(); this.setCfg({ vw: Object.assign({}, F.vw, o) }); };
    const out = { id: cid, cs: CD.cs || 'flex:1;min-height:0;', chpXOn: !G.fix };
    const rows = rows0.filter((r) => r && !r.draft), EMP = '(비어 있음)', OTH = '그 밖', pad = (n) => String(n).padStart(2, '0');
    const yU0 = !G.y ? (CD.u || unit) : (G.yR ? '%' : ''), yCol = G.y && !G.yR ? (this.COLS().find((x) => x.name === G.y) || (P.xcols || []).find((x) => x.name === G.y)) : null, won = yU0 === '원' || !!(yCol && yCol.numUnit === '원');   /* 돈 칸 · 단위 '원' = 돈 꼴 한 길 wonText(축 · 값 · 안내 글 모두, 단위 '원'은 wonText가 붙이니 따로 안 붙임) */
    const fmtN = (n) => won ? this.wonText(n, { empty: '0원' }) : (Math.round(n * 10) / 10).toLocaleString('ko-KR'), yU = won ? '' : yU0;
    const dKey = (d) => { if (G.unit === 0) return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); if (G.unit === 1) { const m = this.weekStart(d); return m.getFullYear() + '-' + pad(m.getMonth() + 1) + '-' + pad(m.getDate()); } if (G.unit === 2) return d.getFullYear() + '-' + pad(d.getMonth() + 1); return String(d.getFullYear()); };
    const csrc = CD.csrc, AT = csrc ? (r, a) => { const v = this.dashSrcGet(csrc, r, a); return Array.isArray(v) ? v.join(', ') : v; } : (r, a) => this.attrText(r, a), NV = csrc ? (r, a) => this.dashSrcNum(csrc, r, a) || 0 : (r, a) => this.numVal(r, a);   /* 원천 차트(CD.csrc)면 칸 값을 원천 cols에서 */
    const xOf = (r) => { const t = AT(r, G.x); if (!G.dX) return t === '' || t == null ? EMP : String(t); const d = this.dParse(t); return d ? dKey(d) : null; };
    const sOf = (r) => { const t = AT(r, G.s); return t === '' || t == null ? EMP : String(t); };
    const yOk = (r) => { const t = AT(r, G.y); return t !== '' && t != null && t !== '숨김'; };   /* 숨김 · 빈 값은 합계 · 평균에서 빠짐 */
    if (VW.gk === 'kpi' && !CD.fix && !CD.custom && !CD.csrc && this.chKpiOn()) {   /* 요약 · 숫자 카드(대표 261213): 같은 줄 묶음의 개수 + 숫자 칸마다 합계(퍼센트 칸은 평균) — 현황 숫자 카드(card-num)와 같은 모양 */
      const K = G.K, mk = (id, t, v, u, d) => Object.assign(this.numFace(cid + '-' + id, '', this.numCalc({ t, u, now: () => v, sub: d || '' }, null, { id: cid + '-' + id }, {}, { unit: u }), false), { chGearOn: false, chPop: false, chIsCol: false, chIsH: false, chIsP: false, chNone: false });
      const L = [mk('n', P.noun + ' 수', fmtN(rows.length), unit, (ctx && ctx.tabL) || '')];
      K.ys.forEach((n, i) => { const M = rows.filter((r) => { const t = AT(r, n); return t !== '' && t != null && t !== '숨김'; }), sm = M.reduce((a, r) => a + NV(r, n), 0), rt = K.ratio(n); L.push(mk('y' + i, n + (rt ? ' 평균' : ' 합계'), fmtN(rt ? (M.length ? sm / M.length : 0) : sm), rt ? '%' : '', M.length + unit + ' 기준')); });
      return Object.assign(out, { _kpi: L, chNone: false });
    }
    // 몫(contribution) = { r, s, w } — 보통은 줄 하나가 X 한 칸에 1, 현황 카드는 명세 pts가 정함(여러 반 = 칸마다, 사건 = 달마다, 순증 = 등록 +1 · 종료 −1)
    const val = (L) => { if (!G.y) { const t = L.reduce((a, c) => a + c.w, 0); return CD.agg === 'avg' ? (L.length ? t / L.length : 0) : t; } const M = L.filter((c) => yOk(c.r)); if (!M.length) return 0; const sm = M.reduce((a, c) => a + NV(c.r, G.y), 0); return G.ag ? sm / M.length : sm; };
    const optOrd = (a) => { if (csrc) return []; try { return (this.ceOptsOf(a, {}) || []).map((z) => (typeof z === 'string' ? z : (z && (z.label || z.v || z.name || z.t)) || '')).filter(Boolean); } catch (e) { return []; } };
    const byOrd = (ord, sc) => (a, b) => { if (a === EMP) return 1; if (b === EMP) return -1; const ia = ord.indexOf(a), ib = ord.indexOf(b); if (ia >= 0 || ib >= 0) return (ia < 0 ? 1e9 : ia) - (ib < 0 ? 1e9 : ib); return sc(b) - sc(a); };
    let noD = 0; const byX = new Map(), M0 = CD.months ? this.chMonths(CD.months) : null; if (M0) M0.forEach((k) => byX.set(k, []));
    rows.forEach((r) => { const L = CD.pts ? CD.pts(r, ctx) : [{ x: xOf(r), s: G.s ? sOf(r) : '', w: 1 }]; L.forEach((c) => { const k = c.x; if (k == null) { noD++; return; } if (M0 && !byX.has(k)) return; if (!byX.has(k)) byX.set(k, []); byX.get(k).push({ r, s: c.s == null ? '' : c.s, w: c.w == null ? 1 : c.w }); }); });
    const rowsOf = (k) => byX.get(k) || [];
    let xs;
    if (M0) xs = M0.slice();
    else if (G.dX) {   /* 날짜 = 시간 순, 사이 빈 칸도 0으로(60칸까지) */
      xs = Array.from(byX.keys()).sort();
      if (xs.length > 1) { const nx = (k) => { if (G.unit === 3) return String(+k + 1); if (G.unit === 2) { let [yy, mm] = k.split('-').map(Number); mm++; if (mm > 12) { mm = 1; yy++; } return yy + '-' + pad(mm); } const [yy, mm, dd] = k.split('-').map(Number), t = new Date(yy, mm - 1, dd + (G.unit === 1 ? 7 : 1)); return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()); }; const fill = []; let k = xs[0], n = 0; while (k <= xs[xs.length - 1] && n < 61) { fill.push(k); k = nx(k); n++; } if (fill.length <= 60) xs = fill; }
    } else {   /* 고르기 = 그 칸의 고를 값 순서(학년이면 학년 순), 없으면 큰 순 · 빈 값은 맨 끝 · 9개 넘으면 큰 순 8 + 그 밖 */
      const GO = typeof this.gradesOf === 'function' ? this.gradesOf('') : [], ks0 = Array.from(byX.keys()).filter((k) => k !== EMP);
      xs = Array.from(byX.keys()).sort(byOrd(ks0.length && ks0.every((k) => GO.includes(k)) ? GO : (CD.ord || optOrd(G.x)), (k) => val(rowsOf(k))));
      if (xs.length > 9) { const top = xs.slice().sort((a, b) => val(rowsOf(b)) - val(rowsOf(a))).slice(0, 8), rest = []; xs.forEach((k) => { if (!top.includes(k)) rest.push(...rowsOf(k)); }); xs = xs.filter((k) => top.includes(k)); byX.set(OTH, rest); xs.push(OTH); }
    }
    let ss = [''], sm = {};
    if (CD.ss) { ss = CD.ss.slice(); ss.forEach((q) => { sm[q] = q; }); }
    else if (G.s) { const cnt = {}; xs.forEach((k) => rowsOf(k).forEach((c) => { cnt[c.s] = (cnt[c.s] || 0) + 1; })); ss = Object.keys(cnt).sort(byOrd(optOrd(G.s), (q) => cnt[q])); ss.forEach((q) => { sm[q] = q; }); if (ss.length > 8) { ss.slice(7).forEach((q) => { sm[q] = OTH; }); ss = ss.slice(0, 7).concat([OTH]); } }
    const HS = Array.isArray(G.W.gh) ? G.W.gh : [], ssAll = ss.slice(); if (G.s) ss = ss.filter((q) => !HS.includes(q)); if (G.s && !ss.length) ss = [''];   /* 범례에서 끈 값(캘린더 범례와 같은 몸짓) */
    const ser = !!G.s;
    /* 색 통일(대표 261211): 옵션 칸(속성색이 하나라도 있는 값)으로 X · 나누기를 하면 속성색만 · 아니면 무작위(날짜 축은 한 색). 저장된 색 방식(gm)은 그대로 존중 */
    /* 261213 검수: 색을 안 고른 옵션('기본' 칩)도 chipFill이 회색을 돌려줘 상태별 원 그래프가 한 회색이었음 → '기본' 회색은 속성색으로 치지 않고, 속성색 없는 값은 팔레트 색을 차례로 */
    const baseF = (this.optBy('기본') || {}).fill, aF = (c, v) => { const f = this.chipFill(c, v); return f && f !== baseF ? f : null; };
    const attrC = G.dX ? '' : (ser ? (CD.ss ? '' : G.s) : (G.x || CD.ax || '')), attrAv = !!attrC && (ser ? ssAll : xs).some((v) => v !== EMP && v !== OTH && v !== '' && aF(attrC, v));
    G.attrOk = attrAv; if (ser) { if (attrAv) G.mode = 'attr'; } else if (G.mode === 'attr' && !attrAv) G.mode = 'size'; const attr = ser ? attrAv : G.mode === 'attr';   /* 속성색을 고르거나 처음인데 이 칸에 옵션 색이 없으면 크기순 */
    const vis = (L) => (ser ? L.filter((c) => !HS.includes(sm[c.s])) : L), cell = (xk, sk) => (ser ? rowsOf(xk).filter((c) => sm[c.s] === sk) : rowsOf(xk));
    const curY = new Date().getFullYear(), xLab = (k) => { if (!G.dX) return k; if (G.unit === 3) return k + '년'; const p = k.split('-').map(Number), yy = p[0] !== curY ? String(p[0]).slice(2) + '년 ' : ''; return G.unit === 2 ? yy + p[1] + '월' : yy + p[1] + '/' + p[2] + (G.unit === 1 ? '주' : ''); };
    const tot = xs.map((k) => val(vis(rowsOf(k)))), cv = xs.map((k) => ss.map((q) => val(cell(k, q))));
    // 색(C-P29 팝오버): 나누기 = 값마다 색 칸 · 없으면 한 색 · 무작위 · 크기별 · 양수 · 음수
    const C = G.cols, pi = (i, d) => { const x = C[i]; return x == null || x < 0 || x > 9 ? d : x; };
    const sCol = (q, j) => { if (q === EMP || q === OTH) return gray; if (attr && ser) return aF(G.s, q) || PAL[j % 9][1]; return PAL[pi(j, j % 9)][1]; };
    const rk = xs.map((_, i) => i).sort((a, b) => tot[b] - tot[a]), SL = C.length >= 2 ? C : [0, 9];
    const xCol = (k, i) => { if (k === OTH || k === EMP) return gray; if (G.mode === 'attr') return aF(attrC, k) || PAL[i % 9][1]; if (G.mode === 'pn') return PAL[tot[i] < 0 ? pi(1, 7) : pi(0, 0)][1]; if (G.mode === 'size') { const p = rk.indexOf(i); if (G.kind === 'pie' && C.length < 2) return PAL[p % 9][1];   /* 원은 조각마다 다른 색(크기순 팔레트) — 큰 것 하나만 색 · 나머지 회색이면 조각이 안 갈림(261213 검수) */ return PAL[p < SL.length - 1 ? SL[p] : SL[SL.length - 1]][1]; } return PAL[pi(0, 0)][1]; };
    // 강조(C-P29): 날짜 축 = 마지막 칸만 진하게 · 나머지 45%, 누른 묶음이 있으면 그것만 진하게 / 값 글자 기본 = 날짜 축 마지막 칸만 · 그 밖 축은 모두
    const cg = S.chg && S.chg.cid === cid && (ctx && ctx.live) ? S.chg : null, nX = xs.length;
    const opOf = (k, i) => (cg ? (k === cg.x ? 1 : 0.45) : (G.dX && nX > 1 ? (i === nX - 1 ? 1 : 0.45) : 1));
    const labOn = (i) => G.lab === 2 || (G.lab === 0 && (!G.dX || i === nX - 1));
    const pk = (k, q) => (e) => { if (e && e.stopPropagation) e.stopPropagation(); if (this.asideBlock()) { const L0 = (byX.get(k) || []).filter((c) => q == null || q === '' || !ser || sm[c.s] === q), L = []; L0.forEach((c) => { if (!L.includes(c.r)) L.push(c.r); }); const nm = L.map((r) => (r && r.name) || '').filter(Boolean); this.dashInfoOpen(e, { t: (CD.t && G.fix ? CD.t + ' · ' : '') + xLab(k) + (q != null && q !== '' ? ' · ' + q : ''), when: L.length + (unit || '건') + (G.y ? ' · ' + G.y + ' ' + fmtN(val(L0)) + yU : ''), line: nm.length ? nm.slice(0, 3).join(' · ') + (nm.length > 3 ? ' 외 ' + (nm.length - 3) : '') : '', src: '차트', go: CD.go ? () => this.dashGo(CD)({}) : null }); return; } const c0 = this.state.chg; if (c0 && c0.list && c0.cid === cid && c0.x === k && c0.s === q) { this.setState({ chg: null }); return; } this.setState({ chg: { cid, x: k, s: q, list: true }, none: true, aside: true, chPop: false, chSel: null }); };   /* 누르기 = 보조창에 그 묶음 줄 목록(A안), 같은 것을 다시 누르면 닫음 */
    const tipOf = (k, q, x) => xLab(k) + (q != null && q !== '' ? ' · ' + q : '') + ' ' + fmtN(x) + yU;
    // 눈금: 작은 값(0 또는 음수) ~ 큰 값, 0선 = z
    const stack = ser && !G.ag && G.kind !== 'line', flat = stack || !ser ? tot : cv.reduce((a, r) => a.concat(r), []), mx0 = Math.max(0, ...flat), mn0 = Math.min(0, ...flat);
    let stp = 1, mx = 1, mn = 0; if (mx0 > 0 || mn0 < 0) { const raw = (mx0 - mn0) / 4, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p; stp = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; if (!G.y || !G.ag) stp = Math.max(1, Math.round(stp)); mx = Math.ceil(mx0 / stp - 1e-9) * stp; mn = Math.floor(mn0 / stp + 1e-9) * stp; if (mx === mn) mx = mn + stp; }
    const pos = (v) => (v - mn) / (mx - mn) * 100, z = pos(0);
    const ticks = []; for (let t = mn; t <= mx + 1e-9 && ticks.length < 12; t += stp) ticks.push({ b: pos(t).toFixed(3), t: fmtN(t), c: Math.abs(t) > 1e-9 ? '⟦값:회색-2⟧' : '⟦값:회색-3⟧' });
    const cw = nX ? 100 / nX : 100, nB = ser && G.ag ? ss.length : 1;
    const KN = { bar: '막대', hbar: '가로 막대', line: '선', pie: '원' }, kind = G.kind;
    Object.assign(out, { chIsCol: kind === 'bar' || kind === 'line', chIsH: kind === 'hbar', chIsP: kind === 'pie', chNone: nX === 0 || (CD.months && !rows.length), chNoneT: this.dataLoading() ? this.slotSay('loading') : CD.none ? CD.none : CD.months ? this.slotSay('chartEmpty') : (G.dX ? this.slotSay('chartX', { x: G.x }) : this.slotSay('chartNone')), chTicks: ticks, chCols: [], chLines: [], chDots: [], chLabs: [], chH: [], chPl: [], chBw: nB > 1 ? 'min(24px, calc(80% / ' + nB + '))' : 'min(24px, 70%)' });
    if (out.chNone) Object.assign(out, { chIsCol: false, chIsH: false, chIsP: false });
    const mxL = G.fix ? ((CD.span || 1) >= 3 ? 16 : (CD.span || 1) >= 2 ? 12 : 4) : 16, stL = Math.ceil(nX / mxL);   /* 좁은 카드는 X 글을 건너뛰어 겹치지 않게(끝 칸 기준 같은 간격) */
    out.chX = xs.map((k, i) => ({ l: (cw * (i + 0.5)).toFixed(3), w: (cw * (nX <= mxL ? 1 : stL)).toFixed(3), t: xLab(k), on: nX <= mxL || (nX - 1 - i) % stL === 0 }));   /* 이름이 칸보다 길면 겹치지 않게 칸 너비에서 … (261213 검수 '정원 대비 재원' 이름 겹침) */
    const hIn = (v) => (v >= 0 ? (100 - z > 0 ? (pos(v) - z) / (100 - z) * 100 : 0) : (z > 0 ? (z - pos(v)) / z * 100 : 0));   /* 칸(0선 위 · 아래) 안 높이 % */
    if (kind === 'bar') out.chCols = xs.map((k, i) => {
      const op = opOf(k, i), neg = tot[i] < 0 && !ser, L = { x0: (cw * i).toFixed(3), w: cw.toFixed(3), ct: neg ? (100 - z).toFixed(3) : '0', cb: neg ? '0' : z.toFixed(3), al: neg ? 'flex-start' : 'flex-end', lbs: '0', lab: '', labOn: false };
      const R = neg ? '0 0 ⟦값:모서리-작은⟧px ⟦값:모서리-작은⟧px' : '⟦값:모서리-작은⟧px ⟦값:모서리-작은⟧px 0 0', fd = neg ? 'column' : 'column-reverse', at = (v) => (neg ? 'calc(' + (100 - hIn(v)).toFixed(3) + '% - 18px)' : 'calc(' + hIn(v).toFixed(3) + '% + 4px)');
      if (stack) { const segs = ss.map((q, j) => ({ q, j, v: cv[i][j] })).filter((o) => o.v > 0); L.bars = [{ h: hIn(tot[i]).toFixed(3), fd, op, segs: segs.map((o, y) => ({ f: o.v, c: sCol(o.q, ssAll.indexOf(o.q)), bt: y ? '1px solid ⟦값:회색-1⟧' : '0', rad: y === segs.length - 1 ? R : '0', tip: tipOf(k, o.q, o.v) + ' / 합계 ' + fmtN(tot[i]) + yU, pick: pk(k, o.q) })) }]; L.lbs = at(tot[i]); L.lab = fmtN(tot[i]); }
      else if (ser) { L.bars = ss.map((q, j) => ({ h: hIn(cv[i][j]).toFixed(3), fd, op, segs: [{ f: 1, c: sCol(q, ssAll.indexOf(q)), bt: '0', rad: R, tip: tipOf(k, q, cv[i][j]), pick: pk(k, q) }] })); }
      else { L.bars = [{ h: hIn(tot[i]).toFixed(3), fd, op, segs: [{ f: 1, c: xCol(k, i), bt: '0', rad: R, tip: tipOf(k, null, tot[i]), pick: pk(k, null) }] }]; L.lbs = at(tot[i]); L.lab = (CD.pn && tot[i] > 0 ? '+' : '') + fmtN(tot[i]) + (G.yR ? '%' : ''); }
      L.bars.forEach((b) => { if (+b.h <= 0) b.segs = []; });
      L.labOn = !!L.lab && labOn(i) && tot[i] !== 0; return L; });
    if (kind === 'line') ss.forEach((q, j) => {
      const c = ser ? sCol(q, ssAll.indexOf(q)) : PAL[pi(0, 0)][1];
      out.chLines.push({ c, pts: xs.map((k, i) => (cw * (i + 0.5) * 10).toFixed(1) + ',' + (1000 - pos(cv[i][j]) * 10).toFixed(1)).join(' ') });
      xs.forEach((k, i) => { const last = i === nX - 1, sz = last ? 10 : 6, b = pos(cv[i][j]).toFixed(3); out.chDots.push({ l: (cw * (i + 0.5)).toFixed(3), b, c, s: sz, op: cg ? (k === cg.x ? 1 : 0.45) : 1, tip: tipOf(k, ser ? q : null, cv[i][j]), pick: pk(k, ser ? q : null) }); if (j === 0 && !ser && labOn(i) && cv[i][j] !== 0) out.chLabs.push({ l: (cw * (i + 0.5)).toFixed(3), b, t: fmtN(cv[i][j]) + (G.yR ? '%' : '') }); });
    });
    const sum = tot.reduce((a, b) => a + b, 0), share = (x) => (sum > 0 && !G.ag ? Math.round(x / sum * 100) + '%' : '');
    if (kind === 'hbar') { const mH = G.yR ? 100 : Math.max(1e-9, ...tot); out.chH = xs.map((k, i) => ({ t: xLab(k), v: fmtN(tot[i]) + yU, p: share(tot[i]), op: opOf(k, i), tip: tipOf(k, null, tot[i]), pick: pk(k, null), segs: (ser ? ss.map((q, j) => ({ w: (cv[i][j] / mH * 100).toFixed(3), c: sCol(q, ssAll.indexOf(q)), x: cv[i][j] })) : [{ w: (tot[i] / mH * 100).toFixed(3), c: xCol(k, i), x: tot[i] }]).filter((o) => o.x > 0) })); }
    if (kind === 'hbar') {   /* 261213 검수 '강사별 수업' 4번째 줄 잘림: 카드에 들어가는 줄 수(cap)를 그린 뒤 재서, 넘치면 그만큼만 + '더 보기' · 펼치면 모두(스크롤) + '접기' */
      const HX = (S.chHx || {})[cid] || {}, nH = out.chH.length, setHX = (o) => { const A = this.state.chHx || {}; this.setState({ chHx: Object.assign({}, A, { [cid]: Object.assign({}, A[cid] || {}, o) }) }); };
      out.chHid = cid; out.chHMore = false; out.chHMoreT = ''; out.chHMoreAct = (e) => { if (e && e.stopPropagation) e.stopPropagation(); setHX({ all: !HX.all }); };
      if (HX.all) { if (HX.cap && nH > HX.cap) Object.assign(out, { chHMore: true, chHMoreT: '접기' }); }
      else {
        if (HX.cap && nH > HX.cap) { out.chH = out.chH.slice(0, HX.cap); Object.assign(out, { chHMore: true, chHMoreT: '+' + (nH - HX.cap) + ' 더 보기' }); }
        if (ctx && ctx.live !== false && typeof requestAnimationFrame !== 'undefined' && typeof document !== 'undefined') requestAnimationFrame(() => { try {
          const el = document.querySelector('[data-chh="' + cid + '"]'), r = el && el.querySelector('.chh'); if (!r || !el.clientHeight) return;
          const cap = Math.max(1, Math.floor((el.clientHeight - 16 + 10) / (r.offsetHeight + 10))), c0 = ((this.state.chHx || {})[cid] || {}).cap;
          if (cap !== c0 && !(c0 && c0 >= nH && cap >= nH)) setHX({ cap });
        } catch (x) {} });
      }
    }
    if (kind === 'pie') {
      let acc = 0; const st = xs.map((k, i) => { const a0 = sum ? acc / sum * 360 : 0; acc += tot[i]; const a1 = sum ? acc / sum * 360 : 0; const c0 = xCol(k, i), cc = opOf(k, i) < 1 ? 'color-mix(in srgb, ' + c0 + ' 45%, ⟦값:회색-1⟧)' : c0; return cc + ' ' + a0.toFixed(2) + 'deg ' + a1.toFixed(2) + 'deg'; });
      out.chPieBg = sum ? 'conic-gradient(' + st.join(', ') + ')' : '⟦값:회색-2⟧'; out.chPieT = fmtN(sum); out.chPieU = yU;
      out.chPl = xs.map((k, i) => ({ c: xCol(k, i), t: xLab(k), p: (G.lab === 2 ? fmtN(tot[i]) + ' · ' : '') + share(tot[i]), op: opOf(k, i), tip: tipOf(k, null, tot[i]), pick: pk(k, null) }));
      out.chPieClick = (e) => { const el = e && e.currentTarget; if (!el || !sum) return; const R = el.getBoundingClientRect(), dx = e.clientX - (R.left + R.width / 2), dy = e.clientY - (R.top + R.height / 2), rr = Math.hypot(dx, dy) / (R.width / 2); if (rr < 0.6 || rr > 1) return; const ang = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360; let a = 0; for (let i = 0; i < nX; i++) { a += tot[i] / sum * 360; if (ang <= a) { pk(xs[i], null)(e); return; } } };
    }
    // 머리(C-P29): 제목 = "X별 noun 수"(현황 카드는 명세 제목) · 부제 = 탭 · 단위 · 범례 = 나누기 값(2개 이상일 때만)
    const UN = ['일', '주', '달', '해'][G.unit] || '달', tabL = ctx && ctx.tabL;
    out.chT = CD.t || ((G.dX ? G.x + ' · ' + UN + '별 ' : G.x + '별 ') + (G.y ? G.y + (G.ag ? ' 평균' : ' 합계') : P.noun + ' 수'));
    out.chSub = CD.sub || [tabL, G.y ? (G.yR ? '평균 %' : (G.ag ? '평균' : '합계')) : unit, G.s ? G.s + '별' : '', noD ? G.x + ' 없는 ' + noD + unit + ' 빠짐' : ''].filter(Boolean).join(' · ');
    const legB = (c, t, pick, off) => ({ c, t, on: off ? 'false' : 'true', op: off ? 0.4 : 1, td: off ? 'line-through' : 'none', cur: pick ? 'pointer' : 'default', tip: pick ? t + (off ? ' 보이기' : ' 숨기기') : t, pick: pick || (() => {}) });
    out.chLeg = ser && ssAll.length > 1 && kind !== 'pie' ? ssAll.map((q) => { const j = (CD.ss ? CD.ss : ssAll).indexOf(q), off = HS.includes(q); return legB(sCol(q, j), q, (e) => { if (e && e.stopPropagation) e.stopPropagation(); setV({ gh: off ? HS.filter((x) => x !== q) : HS.concat([q]) }); }, off); }) : (G.mode === 'pn' && kind === 'bar' ? [legB(PAL[pi(0, 0)][1], '증가'), legB(PAL[pi(1, 7)][1], '감소')] : []);
    out.chVs = G.kinds.length > 1 ? G.kinds.map((k) => ({ label: KN[k], on: k === kind ? 'true' : 'false', bg: k === kind ? '⟦값:회색-2⟧' : '⟦값:회색-1⟧', ink: k === kind ? '⟦값:회색-9⟧' : '⟦값:회색-8⟧', pick: (e) => { if (e && e.stopPropagation) e.stopPropagation(); setV({ gk: k }); } })) : [];
    if (G.per) out.chVs = [['일', 0], ['주', 1], ['달', 2], ['해', 3]].map(([label, u]) => ({ label, on: u === G.unit ? 'true' : 'false', bg: u === G.unit ? '⟦값:회색-2⟧' : '⟦값:회색-1⟧', ink: u === G.unit ? '⟦값:회색-9⟧' : '⟦값:회색-8⟧', pick: (e) => { if (e && e.stopPropagation) e.stopPropagation(); setV({ gu: u }); } }));   /* 기간 = 막대 · 선 대신 일 · 주 · 달 · 해 */
    out.chVsOn = out.chVs.length > 0; { const cur = out.chVs.find((o) => o.on === 'true'); out.chVw = cur ? cur.label : (KN[kind] || ''); out.chVwOn = cid !== 'v' && !!out.chVw; out.chVsPT = G.per ? '기간' : '모양'; out.chVsPOn = cid !== 'v' && out.chVsOn; if (cid !== 'v') out.chVsOn = false; }   /* 격자 카드 머리 = 제목 · 보기이름 ⋯ — 보기 고르기는 ⋯ 설정 안(대표 261217 보조창 · 카드 시안) */
    // 설정 팝오버(C-P29 02 + 공용 표 몫 X · Y · 나누기)
    const sg = (opts, cur, key, x2) => opts.map(([label, x, dis, why]) => ({ label, on: x === cur ? 'true' : 'false', dis: dis ? 'true' : 'false', bg: x === cur ? '⟦값:회색-2⟧' : '⟦값:회색-1⟧', ink: dis ? this.dotPal().회색 : (x === cur ? '⟦값:회색-9⟧' : '⟦값:회색-8⟧'), bd: dis ? '⟦값:회색-2|글자⟧' : '⟦값:회색-3⟧', cur: dis ? 'default' : 'pointer', tip: why || label, pick: dis ? () => {} : () => setV(Object.assign({ [key]: x }, x2 || {})) }));
    const popOn = S.chPop === cid || (S.chPop === true && cid === 'v');
    out.chPop = popOn; out.chGearBg = popOn ? '⟦값:회색-2⟧' : '⟦값:회색-1⟧';
    out.chPopTop = S.chPopTop && S.chPopTop.cid === cid ? S.chPopTop.v : 52;   /* 설정창 세로 자리: 기본은 톱니 아래(52), 화면 아래로 넘치면 톱니 위로 뒤집거나 위로 밀어 올림(대표 261212 눈검수 걸림) */
    out.chGear = (e) => { if (e && e.stopPropagation) e.stopPropagation(); const gear = e && e.currentTarget, open = this.state.chPop !== cid; this.setState({ chPop: open ? cid : false, chSel: null, chPopTop: null });
      if (open && gear && typeof requestAnimationFrame !== 'undefined') requestAnimationFrame(() => { try {
        const pop = document.querySelector('[data-chpop]'), card = pop && pop.offsetParent; if (!pop || !card) return;
        const gr = gear.getBoundingClientRect(), pr = pop.getBoundingClientRect(), cr = card.getBoundingClientRect(); let a = card, top0 = 0, bot0 = window.innerHeight;
        while (a && a !== document.body) { const o = getComputedStyle(a).overflowY; if (a !== card && (o === 'auto' || o === 'scroll') && a.scrollHeight > a.clientHeight) { const ar = a.getBoundingClientRect(); top0 = Math.max(top0, ar.top); bot0 = Math.min(bot0, ar.bottom); break; } a = a.parentElement; }
        const over = pr.bottom - (bot0 - 8); if (over <= 0) return;
        const flip = gr.top - cr.top - pr.height - 8, v = cr.top + flip >= top0 + 8 ? flip : Math.max(52 - over, top0 + 8 - cr.top);
        this.setState({ chPopTop: { cid, v: Math.round(v) } }); } catch (x) { } }); };
    out.chpX = sg(G.K.xs.map((n) => [n, n]), G.x, 'gx');
    out.chpX.forEach((o, i) => { const n = G.K.xs[i]; o.pick = () => setV(Object.assign({ gx: n, gc: null }, G.s === n ? { gs: '' } : {})); });
    out.chpDOn = G.dX && !G.fix; out.chpU = sg([['일', 0], ['주', 1], ['달', 2], ['해', 3]], G.unit, 'gu');
    out.chpY = sg([['개수', '']].concat(G.K.ys.map((n) => [n, n])).concat(G.K.ys.length ? [] : [['숫자 칸 없음', '#', true, '이 표에는 숫자 칸이 없어 개수만 셉니다']]), G.y, 'gy');
    out.chpAOn = !!G.y; out.chpA = sg([['합계', 0, G.yR, '퍼센트 칸은 평균만'], ['평균', 1]], G.ag, 'ga');
    out.chpS = sg([['없음', '']].concat(G.K.ss.filter((n) => n !== G.x).map((n) => [n, n])), G.s, 'gs', { gc: null });
    out.chpSHint = G.kind === 'pie' || G.fix ? '' : (G.s && G.ag ? '평균은 나란히 막대 · 개수 · 합계는 쌓은 막대' : '');
    const MN = { pn: '양수 · 음수', one: '한 색', attr: '속성색', size: '크기순' };
    out.chpAttr = attr; out.chpMOn = !ser && G.modes.length > 1; out.chpM = sg(G.modes.map((m) => [MN[m], m, m === 'attr' && !G.attrOk, m === 'attr' && !G.attrOk ? '이 칸은 옵션 색이 없어 속성색을 쓸 수 없습니다' : '']), G.mode, 'gm', { gc: null });
    out.chpRand = false; out.chpShuffle = () => {};
    const slot = (label, key, idx, put) => { const k2 = cid + ':' + key, open = S.chSel === k2; return { rk: '', ta: 'auto', tf: 'none', op: 1, zi: 0, tr: 'none', canDel: false, down: () => {}, label, hex: PAL[idx][1], name: PAL[idx][0], open, bg: open ? '⟦값:회색-1|글자⟧' : '⟦값:회색-1⟧', toggle: () => { if (this._rkUp && Date.now() - this._rkUp < 300) return; this.setState({ chSel: open ? null : k2 }); }, dots: PAL.map((p, y) => ({ hex: p[1], tip: p[0] + (y === idx ? ' (고름)' : ''), bd: y === idx ? '2px solid ⟦값:회색-9⟧' : '2px solid transparent', pick: () => { this.setState({ chSel: null }); put(y); } })) }; };
    const putC = (i, y, base) => { const a = (base || C).slice(); while (a.length <= i) a.push(null); a[i] = y; setV({ gc: a }); };
    if (attr) out.chpSlots = [];
    else if (ser) out.chpSlots = ssAll.map((q, j) => (q === EMP || q === OTH ? null : slot(q, 's' + j, pi(j, j % 9), (y) => putC(j, y)))).filter(Boolean);
    else if (G.mode === 'pn') out.chpSlots = [slot('증가(양수)', 'p0', pi(0, 0), (y) => putC(0, y)), slot('감소(음수)', 'p1', pi(1, 7), (y) => putC(1, y))];
    else if (G.mode === 'size') out.chpSlots = this.chRanks(SL, cid, (a) => setV({ gc: a }), (x, i) => slot(i < SL.length - 1 ? (i + 1) + '위' : '나머지', 'r' + i, x, (y) => putC(i, y, SL)));
    else if (G.mode === 'one') out.chpSlots = [slot('색', 'o', pi(0, 0), (y) => putC(0, y))];
    else out.chpSlots = [];
    out.chpAddOn = !ser && G.mode === 'size' && SL.length < 6; out.chpAdd = () => { let p = 0; while (p < 9 && SL.slice(0, -1).includes(p)) p++; setV({ gc: SL.slice(0, -1).concat([p, SL[SL.length - 1]]) }); };
    { const dg = S.chDrag && S.chDrag.cid === cid ? S.chDrag : null, tz = !!(dg && dg.over === 'trash'); out.chpTrashOn = !!dg && G.mode === 'size' && SL.length > 2; out.chpTrashLine = tz ? '⟦값:빨강-7⟧' : this.dotPal().빨강; out.chpTrashBg = tz ? '⟦값:빨강-2|글자⟧' : '⟦값:회색-1⟧'; out.chpTrashTf = tz ? 'scale(1.05)' : 'none'; if (dg) out.chpAddOn = false; }
    out.chpLab = sg([['기본', 0], ['없음', 1], ['모두', 2]], G.lab, 'gv');
    out.chpReset = G.fix || CD.custom ? () => { const F = this.cfgOf(), dc = Object.assign({}, F.vw.dc || {}); delete dc[cid]; this.setState({ chSel: null }); this.setCfg({ vw: Object.assign({}, F.vw, { dc }) }); }
      : () => { const F = this.cfgOf(), w = Object.assign({}, F.vw); ['gx', 'gy', 'gs', 'gk', 'gu', 'ga', 'gm', 'gc', 'gsd', 'gv', 'gh'].forEach((k) => { delete w[k]; }); this.setState({ chSel: null }); this.setCfg({ vw: w }); };
    // 누른 묶음 = 보조창 줄 목록(A안) — 한 줄이 여러 몫이면 한 번만
    if (cg) { const L0 = (byX.get(cg.x) || []).filter((c) => cg.s == null || !ser || sm[c.s] === cg.s), L = []; L0.forEach((c) => { if (!L.includes(c.r)) L.push(c.r); });
      const g = { chgL: L, chgT: (CD.t && G.fix ? '' : '') + xLab(cg.x) + (cg.s != null && cg.s !== '' ? ' · ' + cg.s : ''), chgN: L.length + unit };
      g.chgInfo = [G.fix ? CD.t : G.x + ' ' + xLab(cg.x), G.s && !CD.ss && cg.s != null ? G.s + ' ' + cg.s : '', tabL ? tabL + (G.fix ? '' : ' 탭') : '', G.y ? G.y + ' ' + fmtN(val(L0)) + yU : (CD.pn ? '순증 ' + fmtN(val(L0)) + yU : '')].filter(Boolean).join(' · ');
      g.chgRows = L.map((r) => { const gc = this.coverOf(r), b = stC && stC[r.status] ? r.status : ''; const own = L0.filter((c) => c.r === r); return { t: r.name || this.nwPh(), ini: r.name ? Array.from(r.name)[0] : '?', bg: gc[0], ink: gc[1], sub: G.y ? AT(r, G.y) : (CD.rowSub ? CD.rowSub(r, own, cg) : (ser && cg.s == null && !CD.ss ? own[0].s : '')), bOn: !!b, b, bBg: '⟦값:회색-2⟧', bInk: b ? stC[r.status] : '⟦값:회색-6⟧', pick: () => { if (this.asideBlock()) return; const D = this.rows(), k = this.sk(r), i = D.findIndex((x) => x === r || (k && this.sk(x) === k)); if (i < 0) return; this.setState({ row: i, none: false, aside: true, dtab: 0, chg: Object.assign({}, this.state.chg, { list: false }) }); } }; });   /* 줄 = 같은 보조창(줄 찾기는 열쇠로 — 보이는 줄은 복사본일 수 있음) */
      g.chgNone = L.length === 0; g.chgHint = '줄을 누르면 그 ' + (this.SPEC().noun || '항목') + ' 보조창이 열립니다 · 보조창 위 ‹ 로 이 목록'; out._grp = g; }
    return out;
  }
  // 크기별 색 순위(C-P29 · 옛 학생 현황과 같은 몸짓): 줄을 위아래로 끌면 순위가 바뀌고 나머지는 비켜남, [순위 삭제] 자리에 놓거나 [이 순위 삭제]면 지움(순위 1개 + 나머지는 남김)
  chRanks(SL, cid, put, mk, opt) {   /* opt.noDel = 끄는 중 [삭제] 자리 없음(옵션 값 보조창 줄 옮기기 등 — 대표 261212, 마지막 칸은 자리 채움 줄) */
    const S = this.state, n = SL.length - 1, dg = S.chDrag && S.chDrag.cid === cid ? S.chDrag : null, canDel = SL.length > 2 && !(opt && opt.noDel);
    return SL.map((x, si) => { const o = mk(x, si); if (si >= n) return o; o.rk = String(si); o.ta = 'none'; o.canDel = canDel; o.del = () => { this.setState({ chSel: null }); put(SL.filter((_, i) => i !== si)); };
      if (dg) { const P = dg.pitch || 42, b = dg.over === 'trash' ? -1 : dg.b; o.tr = 'transform .2s cubic-bezier(.2,.8,.2,1),opacity .15s ease';
        if (si === dg.si) { o.zi = 3; o.tr = 'none'; o.tf = 'translateY(' + dg.dy + 'px)' + (dg.over === 'trash' ? ' scale(0.86)' : ''); o.op = dg.over === 'trash' ? 0.6 : 1; }
        else if (b < 0) { if (si > dg.si) o.tf = 'translateY(-' + P + 'px)'; }
        else if (dg.si < b && si > dg.si && si <= b) o.tf = 'translateY(-' + P + 'px)';
        else if (dg.si > b && si < dg.si && si >= b) o.tf = 'translateY(' + P + 'px)'; }
      o.down = (e, elArg) => { if ((e && e.button) || typeof window === 'undefined') return; const el = elArg || (e.currentTarget && e.currentTarget.closest && e.currentTarget.closest('[data-rk]')) || e.currentTarget, box = el.parentElement, L = box ? Array.from(box.querySelectorAll('[data-rk]')).filter((z) => z.getAttribute('data-rk') !== '') : [], r0 = el.getBoundingClientRect(), sc = (r0.height / (el.offsetHeight || 1)) || 1, y0 = e.clientY;
        const P = L.length > 1 ? (L[1].getBoundingClientRect().top - L[0].getBoundingClientRect().top) / sc : 42; let moved = false, dy = 0, b = si, over = null;
        const mv = (ev) => { const d = (ev.clientY - y0) / sc; if (!moved && Math.abs(d) < 4) return; moved = true; dy = Math.max(-si * P, Math.min((n - 1 - si) * P + (canDel ? P * 2.5 : 0), d)); b = Math.max(0, Math.min(n - 1, Math.round(si + dy / P))); const tz = canDel && dy >= (n + 0.5 - si) * P; over = tz ? 'trash' : null;   /* [순위 삭제] 자리 = 나머지 줄 아래(끄는 동안만 보임) */ this.setState({ chDrag: { cid, si, dy, b, over, pitch: P }, chSel: null }); };
        const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); if (!moved) return; this._rkUp = Date.now(); const a = SL.slice(0, -1), rest = SL[n]; this.setState({ chDrag: null });
          if (over === 'trash' && canDel) { put(SL.filter((_, i) => i !== si)); return; } if (b !== si) { const m = a.splice(si, 1)[0]; a.splice(b, 0, m); put(a.concat([rest])); } };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); };
      return o; });
  }
  // 공용 표 차트 보기 = 카드 한 장(같은 줄)
  chartView(TB, VW, accent, stC) {
    const card = this.chartCard(TB.shown, VW, accent, stC, { id: 'v' }, { live: VW.mode === 4, tabL: this.TLabel(this.state.stab || 0) });
    if (card._kpi) { const o = this.chWrap(card._kpi, false); o.chGrid = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:⟦값:간격-묶음⟧px;align-items:start;flex:none'; o.chOuter = 'flex:1;min-height:0;overflow:auto;padding-bottom:⟦값:간격-틀⟧px'; return o; }   /* 숫자 카드 여러 장 = 격자 */
    return this.chWrap([card], false);
  }
  chWrap(cards, dash, G) {
    G = G || { cols: 3, gap: 16 };
    cards.forEach((c) => { if (c.chGearOn === undefined) c.chGearOn = true; ['bcOpen', 'lsOn', 'tbOn', 'moreOn', 'edOn', 'numOn', 'nGear', 'nOpen', 'wkOn', 'fnOn', 'cdOn'].forEach((k) => { if (c[k] === undefined) c[k] = false; }); if (c.numOff === undefined) c.numOff = true; if (!c.bcMenu) c.bcMenu = []; });
    const o = { chgDr: false, chOn: true, chDash: dash, chCards: cards, chgOn: false, chgL: [], dEdOn: false, dEdOff: false, dAddOn: false };
    o.chOuter = dash ? 'flex:1;min-height:0;overflow:auto;margin-right:-⟦값:간격-칸여백⟧px;display:flex;flex-direction:column;gap:' + G.gap + 'px;padding-top:' + (this.state.dEd ? ⟦값:간격-묶음|글자⟧ : 0) + 'px;padding-bottom:' + (this.state.dNumPop ? 400 : ⟦값:간격-틀|글자⟧) + 'px' : 'flex:1;min-height:0;display:flex;flex-direction:column;padding-bottom:⟦값:간격-틀⟧px';
    o.chGrid = dash ? '--dcn:' + G.cols * 3 + ';display:grid;grid-template-columns:repeat(var(--dc),minmax(0,1fr));gap:' + G.gap + 'px;align-items:stretch;flex:none' : 'flex:1;min-height:0;display:flex;flex-direction:column';
    o.chBg = (e) => { const t = e && e.target; if (this._rkUp && Date.now() - this._rkUp < 300) return; if (this.state.chPop && t && t.closest && !t.closest('[data-chpop]') && !t.closest('[data-chgear]')) this.setState({ chPop: false, chSel: null }); };
    const g = cards.map((c) => c._grp).find(Boolean); if (g) Object.assign(o, g);
    return o;
  }
  ckRo2(w) { return this.josa(w, '으로', '로'); }   /* 조사 '(으)로' — 받침 없음 · ㄹ = 로 */
  ckIcon() { return 'M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11'; }   /* 체크 보기 모양(보기 방식 · 레이아웃 단추) */
  ckBulk(C0) { const C = C0 || this.ckSpec() || {}, ST = C.states || []; if (C.bulk === false) return null; if (C.bulk) return C.bulk; return ST[0] ? { label: '모두 ' + ST[0].v, to: ST[0].v } : null; }   /* 일괄 = 명세 bulk{label, to} · 없으면 첫 상태(목표 — 출결 출석 · 할 일 완료) · false면 없음(수납처럼 위험한 화면) */
  ckRo(r, cn) { const P = this.SPEC(), C = P.check && (cn ? cn === P.check.col : this.ckPick() === P.check.col) ? P.check : { col: cn || this.ckPick() }, col = (P.cols || []).concat(P.xcols || []).find((c) => c.name === C.col) || {}; if (this.editNo()) return this.editNo(); if (!col.key) return '자동 계산 칸이라 여기서 수정하지 않습니다'; const w = C.can ? C.can(r) : true; return w === true || w == null || w === '' ? '' : (typeof w === 'string' ? w : '읽기 전용'); }   /* 수정할 수 없는 줄 = 칩만(R4 · 서버 권한 '수정 불가 · 일부') */
  fdCmVals(r, k, tr) {
    const S = this.state, room = r.name || '', A0 = (S.added || {})[room] || [], acc = this.accRes('⟦값:강조⟧');
    const AV = this.avPal(), hs = (s) => { let h = 0; String(s || '').split('').forEach((c) => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return h; };
    const nm = (m) => (m.me || m.who === '나' ? this.meName() : m.who || ''), open = S.fdCm === k, stop = (e) => { if (e && e.stopPropagation) e.stopPropagation(); };
    const ok = (m) => m && !m.sys && !m.failed, all = A0.filter(ok), roots = A0.map((m, i) => ({ m, i })).filter((x) => ok(x.m) && x.m.re == null);
    const rres = S.rres || {}, rexp = S.rexp || {}, RXT = this.frRxT(acc), isOpen = () => { if (this.state.fdCm !== k) this.setState({ fdCm: k }); };
    const focus = () => { if (typeof document !== 'undefined') setTimeout(() => { const q = document.querySelector('textarea[data-fdcm="' + k + '"]'); if (q) q.focus(); }, 40); };
    const fit = () => { if (typeof document !== 'undefined') setTimeout(() => { const q = document.querySelector('textarea[data-fdcm="' + k + '"]'); if (q) { q.style.height = 'auto'; q.style.height = Math.min(q.scrollHeight, 160) + 'px'; } }, 30); };
    const show = (S.fdAll || {})[k] ? roots : roots.slice(-2), hid = roots.length - show.length;
    const row = (m, i, isRe) => { const w = nm(m), c = AV[hs(w) % AV.length], rk = room + ':' + i, rcur = (S.rx || {})[rk] || {}, rpOn = S.fdRp === rk;
      const rootK = isRe ? m.re : i, done = !!rres[room + ':' + rootK], nRe = A0.filter((y) => ok(y) && y.re === i).length;
      return { key: rk, who: w, ini: w.slice(0, 1), abg: c[0], aink: c[1], at: m.at || '', parts: this.frParts(m.text || '', acc), txtOn: !!m.text, indent: isRe ? '30px' : '0',
        atts: (m.att || []).map((a) => ({ name: a.name, meta: a.meta || '', photo: a.kind === 'photo', tbg: a.kind === 'photo' ? '⟦값:파랑-2|글자⟧' : '⟦값:회색-2⟧' })), attOn: !!(m.att && m.att.length),
        rxs: RXT.filter((t) => (rcur[t.id] || []).length).map((t) => { const a = rcur[t.id], mine = a.includes('나'); return { d: t.d, ic: mine ? t.ic : '⟦값:회색-6⟧', bg: mine ? t.tint : '⟦값:회색-1|글자⟧', n: a.length, label: t.label + ' ' + a.length + '명' + (mine ? ' (나 포함, 누르면 취소)' : ''), tog: (e) => { stop(e); this.frRxTog(room, i, t.id); } }; }),
        rpOn, rpick: RXT.map((t) => ({ d: t.d, label: t.label, ink: t.ic, bg: (rcur[t.id] || []).includes('나') ? t.tint : 'transparent', pick: (e) => { stop(e); this.frRxTog(room, i, t.id); this.setState({ fdRp: null }); } })),
        doRx: (e) => { stop(e); this.setState({ fdRp: rpOn ? null : rk }); },
        reOn: !isRe && !done, doRe: (e) => { stop(e); this.setState({ fdCm: k, fdRe: { room, k: i, who: w }, fdRp: null }); focus(); },
        resOn: !isRe, resT: done ? '다시 열기' : '해결', resInk: done ? '⟦값:회색-8⟧' : '⟦값:초록-6⟧', doRes: (e) => { stop(e); this.frResTog(room, i); this.setState({ fdRp: null }); },
        reN: !isRe && nRe ? '답글 ' + nRe + '개' : '' }; };
    const rows = []; show.forEach(({ m, i }) => { const rk = room + ':' + i, done = !!rres[rk], ex = !!rexp[rk];
      if (done && !ex) { const n = A0.filter((y) => ok(y) && y.re === i).length; rows.push(Object.assign(row(m, i, false), { col: true, full: false, colTxt: nm(m) + ' · ' + String(m.text || '첨부').replace(/@/g, ''), colN: n ? '답글 ' + n + '개' : '', expand: (e) => { stop(e); this.setState({ rexp: { ...(this.state.rexp || {}), [rk]: true } }); } })); return; }
      rows.push(Object.assign(row(m, i, false), { col: false, full: true, done }));
      A0.forEach((y, j) => { if (ok(y) && y.re === i) rows.push(Object.assign(row(y, j, true), { col: false, full: true, done })); }); });
    // 입력: 글자 · 답글 표지 · 첨부 · @ 멘션 후보(틀 frSug — 채팅과 같은 사람 목록)
    const T = open ? String(S.fdCmT || '') : '', RE = open && S.fdRe && S.fdRe.room === room ? S.fdRe : null, AT = open ? (S.fdAtt || []) : [];
    const sug = open ? this.frSug(T, acc, (n) => { this.setState({ fdCmT: T.replace(/@([^@\s]*)$/, '@' + n + ' ') }); focus(); }) : [];
    const send = () => { const t = String(this.state.fdCmT || '').trim(), at = this.state.fdAtt || [], re = this.state.fdRe && this.state.fdRe.room === room ? this.state.fdRe.k : undefined; if ((!t && !at.length) || !room) return;
      this.frSendTo(room, t, at, re); this.setState({ fdCmT: '', fdAtt: [], fdRe: null, fdPlus: false }); this.frChatToBottom && this.frChatToBottom(); };
    const addAtt = (kind) => (e) => { stop(e); const n = (this.state.fdAtt || []).length + 1; this.setState({ fdPlus: false, fdAtt: [...(this.state.fdAtt || []), kind === 'photo' ? { kind, name: '사진-' + n + '.jpg', meta: '사진 · 1.2MB' } : { kind, name: '자료-' + n + '.pdf', meta: '파일 · 240KB' }] }); focus(); };
    const ppl = [...new Set(all.map(nm))].slice(0, 3).map((w) => { const c = AV[hs(w) % AV.length]; return { ini: w.slice(0, 1), abg: c[0], aink: c[1], who: w }; });
    return { cmN: all.length ? String(all.length) : '', cmHas: all.length > 0, cmShowCms: open && all.length > 0, cmRows: rows, cmPpl: ppl, cmMore: hid > 0, cmMoreT: '이전 댓글 ' + hid + '개 더 보기', cmOpen: open, cmT: T,
      cmMoreGo: (e) => { stop(e); this.setState({ fdAll: { ...(this.state.fdAll || {}), [k]: true } }); },
      cmAria: all.length ? '댓글 ' + all.length + '개' : '댓글 달기', cmOff: !T.trim() && !AT.length,
      cmTog: (e) => { stop(e); const on = !open; this.setState({ fdCm: on ? k : null, fdCmT: '', fdRe: null, fdAtt: [], fdPlus: false, fdRp: null }); if (on) focus(); },
      cmIn: (e) => { isOpen(); this.setState({ fdCmT: (e && e.target && e.target.value) || '' }); fit(); },
      cmKey: (e) => { const key = e && e.key; if (key === 'Enter' && !e.isComposing && !e.shiftKey) { if (e.preventDefault) e.preventDefault(); if (sug.length && /@[^@\s]*$/.test(T)) sug[0].pick(); else { send(); fit(); } } else if (key === 'Escape') { if (S.fdRe) this.setState({ fdRe: null }); else this.setState({ fdCm: null, fdCmT: '', fdAtt: [], fdPlus: false }); } },
      cmSend: (e) => { stop(e); send(); }, cmStop: (e) => { stop(e); if (this.state.fdRp || this.state.fdPlus) this.setState({ fdRp: null, fdPlus: false }); },   /* 댓글 칸 빈 곳 누르면 리액션 · + 메뉴 닫힘 */
      cmReOn: !!RE, cmReT: RE ? RE.who + '님에게 답글' : '', cmReX: (e) => { stop(e); this.setState({ fdRe: null }); focus(); },
      cmSugOn: sug.length > 0, cmSug: sug,
      cmAttOn: AT.length > 0, cmAtt: AT.map((a, i) => ({ name: a.name, x: (e) => { stop(e); this.setState({ fdAtt: (this.state.fdAtt || []).filter((_, j) => j !== i) }); } })),
      cmPlusOn: open && !!S.fdPlus, cmPlus: (e) => { stop(e); this.setState({ fdPlus: !this.state.fdPlus }); }, cmPhoto: addAtt('photo'), cmFile: addAtt('file'), cmAt: (e) => { stop(e); this.setState({ fdPlus: false, fdCmT: (T && !/\s$/.test(T) ? T + ' ' : T) + '@' }); focus(); },
      cmChat: (e) => { stop(e); if (tr.pick) tr.pick(e); this.setState({ chat: true, cuser: true, ctab: 0, openId: null }); this.frChatToBottom && this.frChatToBottom(); } };
  }
  feedOf() { return this.SPEC().feed || null; }
  fdLineOn() { const w = (this.cfgOf && this.cfgOf().vw) || {}; return this.feedOn() && (this.nvw(w).fv ?? w.fv) === 1; }   /* 피드 세부 '속성 줄'(vw.fv 1, 대표 261213 6묶음) — 글 본문 없이 줄마다 속성만. 이름 고정(보기 방식 팝오버가 읽음) */
  feedOn() { return !!(this.feedOf() && ((this.cfgOf && this.cfgOf().vw) || {}).mode === 5); }
  feedView(TB, act, CF, visA) {
    const P = this.SPEC(), F = P.feed || {}, AV = this.avPal();
    const hs = (s) => { let h = 0; String(s || '').split('').forEach((c) => { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return h; };
    const skip = [F.by, F.at, F.body, P.tn], props = visA.filter((a) => !skip.includes(a) && this.fType(a) !== 'img').slice(0, this.visMax({ mode: 5 }));
    const PIN = F.pin || [], pin = (r) => PIN.includes(r.status) || (F.pinBy && PIN.includes(this.attrText(r, F.pinBy))) ? 1 : 0;   /* pinBy = 그 칸 값으로도 고정(운영 기록 종류 = 공지, 대표 261211) */   /* 명세 feed.pin 탭(공지 등) 글은 늘 맨 위(대표 261210 "공지사항이 필요해") */
    const items = TB.items.map((it, i) => Object.assign({ _i: i }, it)); if (!(CF.so || []).length && F.at) items.sort((a, b) => pin(b.r) - pin(a.r) || String(this.attrText(b.r, F.at) || '').localeCompare(String(this.attrText(a.r, F.at) || '')) || b._i - a._i);   /* 같은 날 = 나중에 쓴 글이 위 */
    const HD = typeof window !== 'undefined' && window.HadaDocMd;
    /* 카드 누름 동작(명세 feed.open, 대표 261211): 'aside' = 보조창만(표 줄과 같음) · 'inline' = 그 자리에서 제목 · 본문 수정 · 'both' = 수정 + 보조창(기본, 대표 261211 "운영 기록 피드도 바로 작성되는데" — 새 글이 그 자리 편집이라 수정도 같게). 속성(담당자 · 상태 등)은 보조창 정보 탭에서 */
    const OPEN = F.open || 'both', kOf = (n) => (P.cols.find((c) => c.name === n) || (P.xcols || []).find((c) => c.name === n) || {}).key, noop = () => {}, stopE = (e) => { if (e && e.stopPropagation) e.stopPropagation(); };
    const canEd = (r) => OPEN !== 'aside' && !this.editNo() && !r.draft;
    const edStart = (r, k, body) => { this._fdeT = this._fdeT0 = String(r.name || ''); this._fdeMd = this._fdeMd0 = body; this.setState({ fdE: k }); };
    /* 고치는 카드 바깥을 누르면 읽기로 돌아감 — 고친 곳이 없을 때만(고친 글은 저장 · 취소를 누를 때까지 유지, 대표 261211). 같은 카드 안을 누르는 건 그대로 */
    const edDirty = () => String(this._fdeT == null ? '' : this._fdeT) !== String(this._fdeT0 == null ? '' : this._fdeT0) || String(this._fdeMd == null ? '' : this._fdeMd).trim() !== String(this._fdeMd0 == null ? '' : this._fdeMd0).trim();
    this._fdEdOutF = () => { if (this.state.fdE != null && !edDirty()) this.setState({ fdE: null }); };
    if (!this._fdEdOut && typeof document !== 'undefined') { this._fdEdOut = (e) => { if (this.state.fdE == null) return; const ed = document.querySelector('[data-fded]'), art = ed && ed.closest('article'); if (!art || (e && e.target && art.contains(e.target))) return; if (this._fdEdOutF) this._fdEdOutF(); }; document.addEventListener('mousedown', this._fdEdOut, true); }
    const edEnd = () => this.setState({ fdE: null });
    const edSave = (r) => { const t = String(this._fdeT == null ? '' : this._fdeT).trim(); if (!t) return; const bk = F.body ? kOf(F.body) : null, ed = this.HK().edBuild(r); ed.name = t; if (bk) ed[bk] = String(this._fdeMd == null ? '' : this._fdeMd).replace(/^\s+|\s+$/g, ''); this.setState({ fdE: null }); this.edPut(r, ed, { by: 'feed' }); };
    const cards = items.map((it) => { const r = it.r, tr = it.tr || {}, k = this.sk(r), by = F.by ? String(this.attrText(r, F.by) || '') : '', c = AV[hs(by) % AV.length], cv = (P.cover && P.cover(r)) || [], body = F.body ? String(this.attrText(r, F.body) || '') : '';
      const pr = props.map((a) => { const t = String(this.attrText(r, a) || ''), col = (this.COLS() || []).find((c) => c.name === a), g = t && col && col.chip ? this.valMake('opt', a, t, r) : null, cc = !!g; const stu = !!t && this.stuColQ(a), pp = !!t && !cc && !stu && this.staffCol(a) ? this.valMake('av', t, 18).pp : [], cls = !!t && !cc && !stu && !pp.length && this.clsCol(a); const lk = !cc && !pp.length && !stu && !cls ? this.propLinkKind(col || { name: a }) : '', sh = stu ? this.propShort('학생', t, r) : lk === '날짜' || lk === '학교' ? this.propShort(lk, t, r) : t; return { a, t: sh, chipOn: cc, txtOn: !cc && !pp.length, stuOn: stu, meta: '', ppOn: pp.length > 0, pp, clsOn: cls, cdot: cls ? this.valMake('dot', t).cdot : '', cbg: g ? g.gbg : '', cink: g ? g.gink : '' }; }).filter((p) => p.t);   /* 속성 이름은 안 씀 · 학생 = 이름 + 학교 학년 · 직원 = 앞에 사진/이니셜 · 클래스 = 앞에 색 점(공통 규칙, 대표 261211) */   /* 칩 칸(명세 chip · 옵션 칸)은 표와 같은 색 칩 S로, 나머지는 글(대표 261211) */
      const ic = this.icoVals(r);   /* 왼쪽 = 페이지 아이콘(명세 icon, 원본이면 눌러서 고름) · 쓴 사람은 오른쪽 위 작은 아바타(대표 261210) */
      return { rsk: k, actS: act === k ? '1' : '0', lnPick: (e) => { (tr.pick || noop)(e); }, pick: !canEd(r) ? (tr.pick || noop) : OPEN === 'inline' ? () => edStart(r, k, body) : () => { edStart(r, k, body); (tr.pick || noop)(); }, byOn: !!F.by, ini: by.slice(0, 1) || '?', abg: c[0], aink: c[1],
        ic, icPick: (e) => { if (e && e.stopPropagation) e.stopPropagation(); ic.pick(e); }, icTip: ic.can ? '아이콘 변경' : '', by: by || '쓴 사람 없음', at: F.at ? (() => { const t = String(this.attrText(r, F.at) || ''), m = t.match(/(\d{4})[.\-\/](\d{1,2})[.\-\/](\d{1,2})/); if (!m) return t; const d0 = new Date(+m[1], +m[2] - 1, +m[3]), n0 = new Date(), dd = Math.round((d0 - new Date(n0.getFullYear(), n0.getMonth(), n0.getDate())) / 864e5), a = Math.abs(dd), u = a >= 365 ? Math.floor(a / 365) + '년' : a >= 60 ? Math.floor(a / 30) + '개월' : a + '일'; return t + ' (' + (dd === 0 ? '오늘' : dd === 1 ? '내일' : dd === -1 ? '어제' : u + (dd < 0 ? ' 전' : ' 후')) + ')'; })() : '', metaOn: !(this.state.fdE === k && canEd(r)), st: r.status || '', stOn: !!r.status, sbg: cv[0] || '⟦값:회색-2|글자⟧', sink: cv[1] || '⟦값:회색-8|글자⟧',
        ...this.fdCmVals(r, k, tr),
        title: r.name || this.nwPh(), pinOn: !!pin(r), edOn: this.state.fdE === k && canEd(r), tDsp: this.state.fdE === k && canEd(r) ? 'none' : 'flex', edTi: String(r.name || ''), edStop: stopE, edTiIn: (e) => { this._fdeT = (e && e.target && e.target.value) || ''; }, edDocIn: (e) => { const B = e && e.detail && e.detail.value; if (B && HD) this._fdeMd = HD.toMd(B); }, edKey: (e) => { const kk = e && e.key; if (kk === 'Enter' && (e.ctrlKey || e.metaKey)) { if (e.preventDefault) e.preventDefault(); edSave(r); } else if (kk === 'Escape') { stopE(e); edEnd(); } }, edSave: (e) => { stopE(e); edSave(r); }, edCancel: (e) => { stopE(e); edEnd(); }, bodyOn: !!body.trim() && !(this.state.fdE === k && canEd(r)), bodyDoc: HD ? JSON.stringify(HD.fromMd(body)) : JSON.stringify([{ t: 'p', h: body }]), props: pr.slice(0, 3), propsOn: pr.length > 0, propsMoreOn: pr.length > 3, propsMore: '+' + (pr.length - 3) }; });   /* 칩 줄은 제목 · 날짜 아래, 보이는 속성은 3개까지(대표 261213) */
    // 맨 위 새 글 칸(대표 261210 "Threads 느낌 · 보조창 안 열고 바로 편집기"): 누르면 그 자리에서 공용 편집기(hada-doc)가 열림 · 첫 줄 = 제목, 나머지 = 본문(마크다운 글) · 탭(상태)은 고름
    const S = this.state, me = this.meName(), TS = (P.tabs || []).filter((t) => t.status), stab = S.stab || 0, st0 = TS[stab] ? TS[stab].status : (TS[0] || {}).status, st = TS.some((t) => t.status === S.fdSt) ? S.fdSt : st0, wOn = !!S.fdW && !F.noNew, wShow = !F.noNew && (!!S.fdW || this.makeOf().ok);   /* wOn = 쓰는 중(보조창 속성 칸도 열림) · wShow = 새 글 칸이 펼쳐져 보임 — 쓸 수 있는 피드는 늘 펼침(대표 261211) */
    const ed = () => (typeof document !== 'undefined' ? document.querySelector('hada-doc[data-fddoc]') : null);
    const tiEl = () => (typeof document !== 'undefined' ? document.querySelector('input[data-fdti]') : null);
    const toBody = () => { const h = ed(); if (h && h._caret) { try { h._caret(h.$ed, true); } catch (e) {} } };
    const focus = () => { if (typeof document !== 'undefined') [40, 160].forEach((ms) => setTimeout(() => { const t = tiEl(); if (t && document.activeElement !== t && !(ed() && ed().shadowRoot && ed().shadowRoot.activeElement)) t.focus(); }, ms)); };
    // 열고 닫는 움직임(대표 261210 "자연스러운 애니메이션") — 움직임 층 기준(C-P35 · tools/motion.js): 260ms · cubic-bezier(.16,1,.3,1), 줄이기 설정 · hada-v3-motion off면 끔
    const mOff = () => { try { return typeof window === 'undefined' || !Element.prototype.animate || matchMedia('(prefers-reduced-motion: reduce)').matches || localStorage.getItem('hada-v3-motion') === 'off'; } catch (e) { return true; } };
    const E_OUT = 'cubic-bezier(.16,1,.3,1)';
    const grow = (h0) => { if (mOff()) return; setTimeout(() => requestAnimationFrame(() => { const el = document.querySelector('[data-fdw]'); if (!el) return; const h1 = el.offsetHeight; if (!h0 || h1 <= h0) return; el.style.overflow = 'hidden';
      const a = el.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 260, easing: E_OUT }); a.onfinish = a.oncancel = () => { el.style.overflow = ''; };
      [...el.querySelectorAll('[data-fdin]')].forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 240, delay: 60 + i * 35, easing: E_OUT, fill: 'backwards' })); }), 0); };
    const open = () => { if (!this.state.fdW) { const r0 = typeof document !== 'undefined' && document.querySelector('.fd-new'), h0 = r0 ? r0.offsetHeight : 0; this._fdMd = ''; this._fdJson = ''; this.setState({ fdW: true, fdHas: false, fdSt: null, fdTi: '', fdIc: '' }); grow(h0); } focus(); };
    const shut = () => { this._fdMd = ''; this._fdJson = ''; this.setState({ fdPn: null, fdW: false, fdHas: false, fdSt: null, fdTi: '', fdIc: '' }); };
    const close = () => { this._fdShut = false; shut(); };   /* 새 글 칸은 늘 펼쳐 둠 — 접는 움직임 없이 글만 비움(대표 261211) */
    const empty = () => !String(this.state.fdTi || '').trim() && !String(this._fdMd || '').trim();
    /* 새 글 칸 바깥을 누르면 닫음 — 제목 · 본문이 비어 있을 때만(쓰던 글은 남김, 대표 261211). 아이콘 고르기 창이 열려 있는 동안은 닫지 않음 */
    this._fdOutF = () => { if (this.state.fdW && !this.state.icoP && empty()) close(); };
    if (!this._fdOut && typeof document !== 'undefined') { this._fdOut = (e) => { const w = document.querySelector('[data-fdw]'); if (!w || !this.state.fdW || (e && e.target && w.contains(e.target))) return; if (e && e.target && e.target.closest && e.target.closest('.fd-new,[data-icopop],[data-ico],[data-fdpn]')) return; if (this._fdOutF) this._fdOutF(); }; document.addEventListener('mousedown', this._fdOut, true); }
    const post = () => {
      const h = ed(); if (h && h.flush) h.flush(); const title = String(this.state.fdTi || '').trim().slice(0, 80), body = String(this._fdMd || '').replace(/^\s+|\s+$/g, ''); if (!title) return;   /* 제목이 비면 막힘(C-P11) */
      const key = (n) => (P.cols.find((c) => c.name === n) || (P.xcols || []).find((c) => c.name === n) || {}).key, d = new Date(), p2 = (x) => String(x).padStart(2, '0'), ymd = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
      const before = JSON.parse(JSON.stringify(this.state.lx || {})), LX = JSON.parse(JSON.stringify(this.state.lx || {}));
      this._nseq = (this._nseq || 0) + 1; const o = Object.assign({ nid: 'n-' + Date.now().toString(36) + '-' + this._nseq, name: title || '새 ' + P.noun, status: st }, this.state.fdIc ? { icon: this.state.fdIc } : {});
      Object.keys(this.state.fdPn || {}).forEach((kk) => { const vv = String(this.state.fdPn[kk] == null ? '' : this.state.fdPn[kk]).trim(); if (vv) o[kk] = vv; });   /* 쓰는 중 보조창에서 채운 속성 */
      if (key(F.at)) o[key(F.at)] = ymd; if (key(F.by)) o[key(F.by)] = me; if (key(F.body)) o[key(F.body)] = body;
      LX.add = (LX.add || []).concat([o]); this._fdMd = ''; this._fdJson = ''; this.setState({ fdPn: null, lx: LX, fdW: false, fdHas: false, fdSt: null, fdTi: '', fdIc: '' });
      this.notice(P.noun + this.josa(P.noun, '을', '를') + ' 남겼습니다', before);
      setTimeout(() => { const D = this.rows(), kk = this.sk(o), i = D.findIndex((y) => y === o || (kk && this.sk(y) === kk)); if (i >= 0 && !this.asideBlock()) this.setState({ row: i, none: false, aside: true, dtab: 0, chg: null, chPop: false }); }, 80);   /* 새 글도 카드를 누른 것처럼 보조창을 엶(대표 261211 "이미 작성된 피드 · 새로 작성하는 피드 둘 다 보조창") */
    };
    const PNK = [F.by, F.at, F.body].filter(Boolean), pnTab = (P.tabs || [])[stab], pnCols = (((pnTab && pnTab.cols) || P.cols) || []).filter((c) => c && c.key && !c.ro && !PNK.includes(c.name) && c.type !== 'img' && c.name !== P.tn), PNV = S.fdPn || {};
    const pnL = pnCols.map((c) => { const op = Array.isArray(c.opts) ? c.opts : (typeof c.opts === 'function' ? (c.opts() || []) : []), sel = c.type === 'sel' && op.length > 0; const set = (e) => { const t = e && e.target, vv = t ? t.value : ''; this.setState({ fdPn: Object.assign({}, this.state.fdPn || {}, { [c.key]: vv }) }); }; return { label: c.name, val: PNV[c.key] == null ? '' : String(PNV[c.key]), set, selOn: sel, inOn: !sel, ty: c.type === 'date' ? 'date' : c.type === 'num' ? 'number' : 'text', opts: [{ t: '', l: '선택 안 함' }].concat(op.map((x) => ({ t: String(x), l: String(x) }))).map((x) => Object.assign(x, { sel: String(PNV[c.key] == null ? '' : PNV[c.key]) === x.t })) }; });
    const pnDraft = this.HK().feedDraft ? this.HK().feedDraft(PNV) : Object.assign({}, this.HK().newRow ? this.HK().newRow() : {}, ...pnCols.map((c) => ({ [c.key]: PNV[c.key] })));   /* 명세 hooks.feedDraft(값) = 새 글이 저장되면 될 줄(자동 계산 칸이 읽음) */
    const pnA = (((pnTab && pnTab.cols) || P.cols) || []).filter((c) => c && c.chip && !c.key && !PNK.includes(c.name) && c.name !== P.tn).map((c) => { let t = '', o = null; try { const g0 = c.get ? c.get(pnDraft) : ''; t = g0 == null ? '' : String(g0); o = c.chip(pnDraft, t); } catch (e) { t = ''; o = null; } const cc = t ? this.optChip(c.name, t, Array.isArray(o) ? o : undefined) : ['⟦값:회색-2|글자⟧', '⟦값:회색-5|글자⟧']; return { label: c.name, t: t || '자동', cbg: cc[0], cink: cc[1] }; });
    const q = (S.tsq || '').trim(), I = P.icon || {}, icCan = I['성격'] === '원본', shp = (n) => ((this.ICOS().find((x) => x[0] === n) || [])[2] || ''), dD = shp(S.fdIc) || shp(I['모양']) || shp('pen');
    return { fdAtNow: (() => { const d = new Date(), f = (n) => (n < 10 ? '0' : '') + n; return d.getFullYear() + '.' + f(d.getMonth() + 1) + '.' + f(d.getDate()) + ' ' + f(d.getHours()) + ':' + f(d.getMinutes()); })(), fdPnOn: wOn, fdPnT: '새 ' + P.noun, fdPnL: pnL, fdPnHas: pnL.length > 0 || pnA.length > 0, fdPnA: pnA, fdPnNone: pnL.length === 0, fdPnClose: close, fdOn: !this.fdLineOn(), fdLnOn: this.fdLineOn(), fdLn: cards, fdCards: cards.filter((c) => !c.pinOn), fdPinCards: cards.filter((c) => c.pinOn), fdPinOn: cards.some((c) => c.pinOn), fdNoun: P.noun, fdMe: me, fdMeIni: me.slice(0, 1), fdIcD: dD, fdIcCan: icCan, fdIcBg: ((P.cover && P.cover({ status: st })) || [])[0] || '⟦값:회색-2|글자⟧', fdIcInk: ((P.cover && P.cover({ status: st })) || [])[1] || '⟦값:회색-7|글자⟧', fdIcCur: icCan ? 'pointer' : 'default', fdIcTip: icCan ? '아이콘 고르기' : '',
      fdIcPick: (e) => { if (e && e.stopPropagation) e.stopPropagation(); if (!icCan) return; const b = e && e.currentTarget && e.currentTarget.getBoundingClientRect ? e.currentTarget.getBoundingClientRect() : { left: 200, bottom: 200 }; if (!this.state.fdW) open(); this.setState({ icoP: { key: '__fd', x: Math.round(b.left), y: Math.round(b.bottom + 6) } }); }, fdPh: '새 ' + P.noun + this.josa(P.noun, '을', '를') + ' 남겨 보세요', fdPhOpen: S.fdHas ? ' ' : "내용을 입력하세요",
      fdWOn: wShow, fdWOff: false, fdEngage: () => { if (!this.state.fdW) this.setState({ fdW: true }); }, fdOpen: open, fdOpenKey: (e) => { if (e && (e.key === 'Enter' || e.key === ' ')) { if (e.preventDefault) e.preventDefault(); open(); } }, fdClose: close, fdPost: post, fdHintOn: !S.fdHas, fdBodyIn: (e) => { const h = e && e.currentTarget, ed = h && h.shadowRoot && h.shadowRoot.querySelector('.ed'), has = !!(ed && ed.textContent.trim()); if (has !== !!this.state.fdHas) this.setState({ fdHas: has }); }, fdNoPost: !String(S.fdTi || '').trim(), fdPostTip: String(S.fdTi || '').trim() ? '게시 (Ctrl+Enter)' : '제목을 쓰면 게시할 수 있습니다',
      fdTi: S.fdTi || '', fdTiIn: (e) => this.setState({ fdTi: (e && e.target && e.target.value) || '' }),
      fdTiKey: (e) => { const k = e && e.key; if (k === 'Enter' && (e.ctrlKey || e.metaKey)) { if (e.preventDefault) e.preventDefault(); post(); return; } if (k === 'Enter' && !e.isComposing) { if (e.preventDefault) e.preventDefault(); toBody(); return; } if (k === 'Escape' && empty()) close(); },
      fdSts: TS.map((t) => { const on = t.status === st; return { label: t.label || t.status, on: on ? 'true' : 'false', bg: on ? '⟦값:강조-연한바탕⟧' : 'transparent', ink: on ? '⟦값:강조⟧' : '⟦값:회색-9|글자⟧', wt: on ? 700 : 400, pick: () => this.setState({ fdSt: t.status, fdStO: false }) }; }), fdStCur: ((TS.find((t) => t.status === st) || TS[0] || {}).label || (TS.find((t) => t.status === st) || TS[0] || {}).status || ''), fdStOpen: !!S.fdStO, fdStOpenS: S.fdStO ? 'true' : 'false', fdStTog: (e) => { if (e && e.stopPropagation) e.stopPropagation(); this.setState({ fdStO: !this.state.fdStO }); },   /* 새 글 탭 = 칩 하나 · 누르면 드롭다운(대표 261217) */
      fdDocV: wShow && this._fdJson ? this._fdJson : '[]',   /* 쓰는 중 다시 그려도 같은 값을 돌려줘 글 · 커서 유지 */
      fdDocIn: (e) => { const B = e && e.detail && e.detail.value; if (!B || !HD) return; this._fdJson = JSON.stringify(B); this._fdMd = HD.toMd(B); const has = !!this._fdMd.trim(); if (has !== !!this.state.fdHas) this.setState({ fdHas: has }); },
      fdKey: (e) => { const k = e && e.key; if (k === 'Enter' && (e.ctrlKey || e.metaKey)) { if (e.preventDefault) e.preventDefault(); post(); return; }
        if (k === 'Escape') { const h = ed(); if (h && h.flush) h.flush(); if (empty()) close(); } },
      fdNone: cards.length === 0, fdNoneT: this.dataLoading() ? this.slotSay('loading') : q || (CF.fl && CF.fl.rules && CF.fl.rules.length) ? this.slotSay('feedFiltered', { noun: P.noun }) : this.slotSay('feedNone', { noun: P.noun }) };
  }
  ckGrpBks(C, h, L, P) {   /* 묶음 일괄 = 줄 끝 체크 단추와 같은 꼴(ck-seg) · 같은 오른쪽 자리 — 묶음 전체가 그 값이면 켜짐(전원 출석 대신, 대표 261218) */
    const valOf = (r) => this.attrText(r, C.col) || '', ro = (r) => this.ckRo(r, C.col), unit = (P && P.unit) || '개';
    return { xBkOn: true, xBkMr: 40, xBks: (C.states || []).map((x) => { const tg = L.filter((r) => !ro(r) && valOf(r) !== x.v), on = !tg.length && L.some((r) => valOf(r) === x.v); return { t: (x.sym ? x.sym + ' ' : '') + x.v, on: on ? 'true' : 'false', bg: on ? x.c[0] : '⟦값:회색-1|글자⟧', ink: on ? x.c[1] : '⟦값:회색-8|글자⟧', wt: on ? ⟦값:굵기-700⟧ : ⟦값:굵기-500⟧, tip: tg.length ? '이 묶음 ' + tg.length + unit + this.josa(unit, '을', '를') + ' 모두 ' + x.v + this.josa(x.v, '으로', '로') : '모두 ' + x.v + '입니다', pick: (e) => { if (e && e.stopPropagation) e.stopPropagation(); if (!tg.length) return; const before = this.ckPut(tg, x.v, null, true, C.col); if (before) this.notice(h.label + ' ' + tg.length + unit + this.josa(unit, '을', '를') + ' ' + x.v + this.josa(x.v, '으로', '로') + ' 체크했습니다', before); } }; }) };
  }
  ckFilterOl(C, CF, base) {   /* 목록 뒷칸(체크 · 옵션 4개 이하 선택)의 값 거름 = 머리 줄 알약 단추(돋보기 왼쪽, 출결 알약과 같은 꼴 · 대표 261218). 누르면 그 값만 · 다시 누르면 풂 */
    if (!C || C.filter === false) return null;
    const fl = CF.fl || { m: 0, rules: [] }, valOf = (r) => this.attrText(r, C.col) || '', others = (fl.rules || []).filter((x) => x[0] !== C.col), fr = (fl.rules || []).find((x) => x[0] === C.col && x[1] === '이다'), fv = fr && Array.isArray(fr[2]) && fr[2].length === 1 ? fr[2][0] : (fr && !Array.isArray(fr[2]) ? fr[2] : null), noneT = C.none || '미체크';
    const pool = (base || []).filter((r) => !others.length || (fl.m === 1 ? others.some((x) => this.fHit(r, x)) : others.every((x) => this.fHit(r, x)))), o = {}; pool.forEach((r) => { const x = valOf(r); o[x] = (o[x] || 0) + 1; });
    const setF = (val) => { const n = JSON.parse(JSON.stringify(fl)); n.rules = (n.rules || []).filter((x) => x[0] !== C.col); if (fv !== val) n.rules.push([C.col, '이다', [val]]); this.setCfg({ fl: n }, {}); };
    return { col: C.col, pills: (C.states || []).map((s) => ({ v: s.v, label: s.v, bg: s.c[0], ink: s.c[1] })).concat([{ v: '', label: noneT, bg: '⟦값:회색-2|글자⟧', ink: '⟦값:회색-7|글자⟧' }]).map((p) => ({ label: p.label, n: String(o[p.v] || 0), bg: p.bg, ink: p.ink, on: fv === p.v ? 'true' : 'false', tip: fv === p.v ? '다시 누르면 필터를 풉니다' : p.label + '만 보기', pick: () => setF(p.v) })) };
  }
  ckListX(LC, secs, CF, base, TB, nL) {   /* 목록 오른쪽 끝 체크(메뉴 명세 check)일 때 보기 6이 하던 일: 구역 머리 합계·시간 꼬리표·구역 일괄 + 위 합계 줄(알약 필터 · 키 안내 · 전체 일괄) + 지금 줄 표시(261213 대표 2c) */
    const out = { ctOn: false, ckl: '0' }, C = LC && LC.ce ? this.ckSpecOf(LC.ce) : null; this._ckListOrder = secs.flatMap((g) => (g.rr || []).map((r) => this.sk(r)));   /* 키 이동 순서(보이는 순서) */
    if (!C) return out; out.ckl = '1'; out.ctOl = this.ckFilterOl(C, CF, base);   /* 목록 끝 체크 · 선택 칸 = 머리 줄 '칸 이름 ▾' 거름 자동(대표 261218) — 명세 check.filter:false면 안 만듦 */
    if (C.plain) { secs.forEach((g) => { const L = g.rr || []; if (!g.heads.length || !L.length) return; Object.assign(g.heads[g.heads.length - 1], this.ckGrpBks(C, g.heads[g.heads.length - 1], L, this.SPEC())); }); return out; }   /* 옵션 뒷칸도 묶음 머리 일괄 단추(대표 261218 '동일한 체크 버튼이 그룹화 위에') */
    const P = this.SPEC(), ST = C.states || [], noneT = C.none || '미체크', one = ST.length === 1, valOf = (r) => this.attrText(r, C.col) || '', ro = (r) => this.ckRo(r, C.col);
    const cnt = (L) => { const o = {}; L.forEach((r) => { const x = valOf(r); o[x] = (o[x] || 0) + 1; }); return o; };
    const sumT = (o) => ST.map((x) => x.v + ' ' + (o[x.v] || 0)).concat([noneT + ' ' + (o[''] || 0)]).join(' · ');
    const W0 = C.when, W = W0 ? { day: W0.day || (() => ''), s: W0.s || (() => null), e: W0.e || (() => null), today: W0.today } : null, n0 = new Date(), NOW = n0.getHours() + n0.getMinutes() / 60, TD = W ? (W.today ? W.today() : [n0.getFullYear(), n0.getMonth() + 1, n0.getDate()].map((x, i) => (i && x < 10 ? '0' : '') + x).join('.')) : '', hm = (x) => { const H = Math.floor(x), M = Math.round((x - H) * 60); return H + ':' + (M < 10 ? '0' : '') + M; };
    const tSt = (r) => { if (!W) return ''; const d = W.day ? W.day(r) : ''; if (!d) return ''; if (d < TD) return 'end'; if (d > TD) return 'next'; const a = W.s ? W.s(r) : null, b = W.e ? W.e(r) : null; if (a == null || a === '') return 'now'; return b != null && b !== '' && b <= NOW ? 'end' : (a <= NOW ? 'now' : 'next'); }, missR = (r) => tSt(r) === 'end' && !valOf(r) && !ro(r);
    const tk = (r) => { const d = W && W.day ? W.day(r) : ''; if (!d) return null; return d + '|' + (W.s ? W.s(r) : '') + '|' + (W.e ? W.e(r) : ''); };
    const BK = this.ckBulk(C);
    secs.forEach((g) => { const L = g.rr || []; g.cards.forEach((c, i) => { const r = L[i]; if (!r) return; c.ckn = tSt(r) === 'now' ? '1' : '0'; });
      const same = !!g.heads.length && W && L[0] && tk(L[0]) != null && L.every((r) => tk(r) === tk(L[0]));
      if (!same) g.cards.forEach((c, i) => { c.lateOn = !!L[i] && missR(L[i]); });
      if (!g.heads.length || !L.length) return; const h = g.heads[g.heads.length - 1], o2 = cnt(L); h.xSum = sumT(o2);
      if (P.rowHead && same) { const tch = (L[0].x && L[0].x.tch) || L[0].tch || '', okN = ST.filter((x) => /^(출석|지각)$/.test(x.v)).reduce((n, x) => n + (o2[x.v] || 0), 0); h.xSum = [tch ? '강사 ' + tch : '', '출석 ' + okN + '/' + L.length].filter(Boolean).concat(ST.filter((x) => !/^출석$/.test(x.v)).map((x) => x.v + ' ' + (o2[x.v] || 0)), [noneT + ' ' + (o2[''] || 0)]).join(' · '); }   /* 수업 머리 줄(⑥-02): 클래스 · 시각(머리 글) + 강사 · 출석 n/m(출석+지각 / 수강 학생) · 나머지 상태 수 */ h.xBkOn = false; h.xTOn = false;
      if (BK) { const gt = L.filter((r) => !valOf(r) && !ro(r)); h.xBkOn = true; h.xBkT = BK.label; h.xBkDis = gt.length ? '' : 'true'; h.xBkOp = gt.length ? '1' : '0.4'; h.xBkCur = gt.length ? 'pointer' : 'default'; h.xBkTip = gt.length ? '이 묶음 ' + noneT + ' ' + gt.length + P.unit + '만 ' + BK.to + this.ckRo2(BK.to) : (L.some((r) => !valOf(r)) ? '수정할 수 없는 줄입니다' : noneT + '인 줄이 없습니다');
        h.xBk = (e) => { if (e && e.stopPropagation) e.stopPropagation(); if (!gt.length) return; const before = this.ckPut(gt, BK.to, null, true, C.col); if (before) this.notice(h.label + ' ' + noneT + ' ' + gt.length + P.unit + this.josa(P.unit, '을', '를') + ' ' + BK.to + this.ckRo2(BK.to) + ' 체크했습니다', before); }; } Object.assign(h, this.ckGrpBks(C, h, L, P));
      if (same) { const t = tSt(L[0]), m = L.filter(missR).length; h.xTOn = t !== 'now';
        if (t === 'end') { h.xTT = m ? '놓침 ' + m + P.unit : '완료'; h.xTBg = m ? '⟦값:빨강-2⟧' : '⟦값:회색-2⟧'; h.xTInk = m ? '⟦값:빨강-7⟧' : '⟦값:회색-6⟧'; }
        else if (t === 'next') { const a0 = W.s ? W.s(L[0]) : null; h.xTT = '예정 · ' + (a0 == null || a0 === '' ? String(W.day(L[0])).slice(5) : hm(a0)); h.xTBg = '⟦값:회색-1⟧'; h.xTInk = '⟦값:회색-6⟧'; } } });
    const fl = CF.fl || { m: 0, rules: [] }, others = (fl.rules || []).filter((x) => x[0] !== C.col), fr = (fl.rules || []).find((x) => x[0] === C.col && x[1] === '이다'), fv = fr && Array.isArray(fr[2]) && fr[2].length === 1 ? fr[2][0] : (fr && !Array.isArray(fr[2]) ? fr[2] : null);
    const pool = base.filter((r) => !others.length || (fl.m === 1 ? others.some((x) => this.fHit(r, x)) : others.every((x) => this.fHit(r, x)))), o = cnt(pool);
    const setF = (val) => { const n = JSON.parse(JSON.stringify(fl)); n.rules = (n.rules || []).filter((x) => x[0] !== C.col); if (fv !== val) n.rules.push([C.col, '이다', [val]]); this.setCfg({ fl: n }, {}); };
    const NONE = ['⟦값:회색-2|글자⟧', '⟦값:회색-7|글자⟧'];
    out.ctOn = true;   /* 알약 줄 · 키 안내는 없앰 — 거름 = 머리 줄 칩(ctOl), 키 = 하단바(대표 261218) */
    const tg = BK ? TB.items.map((it) => it.r).filter((r) => !valOf(r) && !ro(r)) : [];
    out.ctBulkOn = !!BK && !nL; out.ctBulkT = BK ? BK.label : ''; out.ctBulkDis = tg.length ? '' : 'true'; out.ctBulkOp = tg.length ? '1' : '0.4'; out.ctBulkCur = tg.length ? 'pointer' : 'default'; out.ctBulkTip = BK ? (tg.length ? noneT + ' ' + tg.length + P.unit + '만 ' + BK.to + this.ckRo2(BK.to) + ' · 이미 고른 줄은 그대로' : noneT + '인 줄이 없습니다') : '';
    out.ctBulk = () => { if (!tg.length) return; const before = this.ckPut(tg, BK.to, null, true, C.col); this.notice(noneT + ' ' + tg.length + P.unit + this.josa(P.unit, '을', '를') + ' ' + BK.to + this.ckRo2(BK.to) + ' 체크했습니다', before); };
    return out;
  }
  ckPut(list, val, extra, quiet, colName) {   /* 값 넣기: 화면 hooks.ckSet(줄 목록, {칸 이름: 값})이 있으면 한 번에, 없으면 표 칸 수정과 같은 길(edBuild · edCommit). 되돌리기 = 앞 저장 상태(lx) — Ctrl+Z · 알림 되돌리기 */
    const S = this.state, C = this.ckSpec() || {}, Pm = extra || { [colName || C.col]: val }; if (!list.length) return null;
    const bad = list.map((r) => this.ckRo(r, colName)).find(Boolean); if (bad) { this.flash(bad); return null; }
    const before = JSON.parse(JSON.stringify(S.lx || {}));
    if (this.HK().ckSet) this.HK().ckSet(list, Pm); else { list = list.filter((r) => this.calMove(r, Pm) !== false); if (!list.length) return null; }   /* 줄 규칙에 막힌 줄은 되돌리기 · '저장됨' 표시에서 뺌 */
    if (!quiet) { this._undo = this._undo || []; this._undo.push({ lx: before }); this._redo = []; }   /* 되돌리기 = 공용 Ctrl+Z · Ctrl+Y 목록 하나(R12) — 일괄은 알림이 한 칸으로 넣음 */
    const sv = {}; list.forEach((r) => { sv[this.sk(r)] = 1; }); this.setState({ ckSv: sv }); clearTimeout(this._ckSvT); if (typeof setTimeout !== 'undefined') { this._ckSvT = setTimeout(() => this.setState({ ckSv: null }), 1500); if (this._ckSvT && this._ckSvT.unref) this._ckSvT.unref(); }   /* 저장됨 = 누른 직후 1.5초만(C-P18 03) */
    return before;
  }
  ckKey(e) {   /* 체크 보기 키: ↑↓ 줄 · 1–n 상태(넣으면 다음 줄로, 같은 값이면 미체크) · 0 미체크 · Enter 보조창 */
    if (!e || e.ctrlKey || e.metaKey || e.altKey) return false; const VW = this.nvw(this.cfgOf().vw), CF0 = this.cfgOf(), AT0 = this.AT(), LCk = VW.mode === 2 ? this.lstCfg(VW, CF0.gr.map((i) => AT0[i])) : null, C = LCk && LCk.ce ? this.ckSpecOf(LCk.ce) : null, cn = LCk && LCk.ce; if (!C || this.isChart(this.state.stab || 0)) return false;   /* 보기 6 또는 목록 오른쪽 끝 체크 */
    const t = e.target; if (t && t.closest && t.closest('input,textarea,select,[contenteditable="true"],[data-mm]')) return false;
    const K = e.key, O = this._ckListOrder || [], D = this.rows(), S = this.state, ST = C.states || []; if (!O.length) return false;
    const ck = !S.none && D[S.row] ? this.sk(D[S.row]) : null, p = O.indexOf(ck);
    const go = (k) => { const i = D.findIndex((r) => this.sk(r) === k); if (i < 0 || this.asideBlock()) return; this.setState({ row: i, none: false, aside: S.aside !== false && !S.none, mm: null }); if (typeof setTimeout !== 'undefined' && typeof document !== 'undefined') setTimeout(() => { const el = document.querySelector('.lbc[data-rsk="' + String(k).replace(/"/g, '\\"') + '"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }, 0); };
    if (K === 'ArrowDown' || K === 'ArrowUp') { go(O[p < 0 ? 0 : Math.max(0, Math.min(O.length - 1, p + (K === 'ArrowDown' ? 1 : -1)))]); return true; }
    if (p < 0) return false; const r = D.find((x) => this.sk(x) === O[p]);
    if (K === 'Enter') { if (t && t.closest && t.closest('button,a,[role=tab]')) return false; if (!this.asideBlock()) this.setState({ aside: true, none: false }); return true; }
    if (/^[0-9]$/.test(K) && !e.shiftKey) { const n = +K; if (n > ST.length) return false; const cv = this.attrText(r, C.col) || '', nv = n === 0 ? '' : (cv === ST[n - 1].v ? '' : ST[n - 1].v); if (!this.ckPut([r], nv, null, false, cn)) return true; if (n > 0 && nv && p + 1 < O.length) go(O[p + 1]); return true; }
    return false;
  }
  // 기간 넘김 머리 공용 부품(대표 261213 원본 하나): 마크업 tools/parts/tpl/period-nav.html(값 pn). pnMake({ t, prev, next, today, unit:'달'|'주'|'해', todayT?, pick?(제목 누르기 = 골라 가기 · 캘린더 달 고르기), pickOpen?, pickT? }) — null이면 안 보임. 첫 사용 = 매트릭스 period
  // 크기: 기본(36px 단추 · 16px 제목 · 오늘 단추) | size:'mini'(28px · 14px · 제목이 가운데 채움 — 보조창 안 작은 달력 머리). today가 없으면 오늘 단추를 그리지 않음
  pnSize(z) { return z === 'mini' ? { bh: 28, ic: 16, fs: ⟦값:글자-14|글자⟧, tw: '0', tf: '1' } : { bh: 36, ic: 20, fs: ⟦값:글자-16|글자⟧, tw: '140px', tf: 'none' }; }
  pnMake(o) { return o ? Object.assign({ on: true, t: o.t, prev: o.prev, next: o.next, today: o.today, prevT: '이전 ' + (o.unit || '달'), nextT: '다음 ' + (o.unit || '달'), todayT: o.todayT || (o.unit === '주' ? '이번 주' : o.unit === '해' ? '올해' : '이번 달'), pickOn: !!o.pick, pickOff: !o.pick, pick: o.pick || (() => {}), pickOpen: !!o.pickOpen, pickBg: o.pickOpen ? '#F2F1EE' : 'transparent', pickT: o.pickT || '골라 가기', todayOn: !!o.today }, this.pnSize(o.size)) : Object.assign({ on: false, todayOn: false, pickOn: false, pickOff: true, pick: () => {}, pickOpen: false, pickBg: 'transparent', pickT: '', t: '', prevT: '', nextT: '', todayT: '', prev: () => {}, next: () => {}, today: () => {} }, this.pnSize()); }
  mxView(rows) { const M = this.SPEC().matrix, PE = !!M.period, nw = new Date(), P = PE ? (this.state.mxP || { y: nw.getFullYear(), m: nw.getMonth() + 1 }) : null, cols = typeof M.cols === 'function' ? M.cols(P) : M.cols, tn = this.SPEC().tn, g = Object.assign({}, M, { cols: cols || [], rowH: M.rowH || M.row || tn }, PE ? { get: (r, k) => M.get(r, k, P), set: (r, k, v) => M.set(r, k, v, P) } : {}), lab = (r) => (typeof M.label === 'function' ? M.label(r) : !M.row || M.row === tn ? this.propTitleShort(r.name, r) : this.propShort(this.propLinkKind((this.COLS() || []).find((c) => c.name === M.row) || { name: M.row }), this.attrText(r, M.row), r)), src = typeof M.rows === 'function' ? (M.rows(rows, P) || []) : rows, R = this.gridCells(g, src.slice(0, M.maxRows || 500), lab, 'data-mxgrid'); if (typeof M.rows !== 'function' && typeof this.nameIc === 'function') R.grR.forEach((q, i) => Object.assign(q, { nIcOn: false }, this.nameIc(src[i])));   /* 교차 이름 칸 = 아이콘 상자(보기 색 규칙, 대표 261217) — 표 첫 칸과 같은 nameIc(명세 icon.표일 때) */   /* 명세 matrix.rows(표 줄, P)가 있으면 격자의 줄을 직접 정함(예: 루틴 격자 = 루틴 × 학생) · label(줄) = 줄 머리 글(대표 261213 추천: 흐름 06 루틴 격자) */
    const mv = (d) => () => { const t = P.y * 12 + (P.m - 1) + d; this.setState({ mxP: { y: Math.floor(t / 12), m: t % 12 + 1 } }); };   /* 월 머리(period) — 명세 matrix.period:true면 ‹ 달 › 로 달을 옮기고 cols(P)·get/set(…, P)에 {y, m}을 넘김(대표 261213, 설계안 '월 머리 = period') */
    return { pn: this.pnMake(PE ? { t: P.y + '년 ' + P.m + '월', prev: mv(-1), next: mv(1), today: () => this.setState({ mxP: 0 }), unit: '달' } : null), mxOn: true, mxCols: R.grCols, mxRowH: R.grRowH, mxH: R.grH, mxR: R.grR, mxNoneOn: R.grNoneOn, mxHint: R.grHint }; }
  /* 자동 교차표(대표 261217 "표에서 일반표 · 교차표를 고르게"): 명세 matrix가 없는 메뉴도 날짜 · 선택 칸이 있으면 행 × 열 격자 — 캘린더 자동(calCfgOf)처럼 DB 칸에서. 열 축이 될 칸(날짜 · 선택)이 없으면 null = 교차표 세부 안 보임. 탭 칸 배열마다 한 번 */
  mxAuto() { const L = this.COLS(); if (!L || !L.filter) return null; const M = this._mxAM || (this._mxAM = new WeakMap()); if (M.has(L)) return M.get(L);
    const tn = this.SPEC().tn, A = L.filter((c) => c && c.name && c.name !== tn && !c.hidden && c.type !== 'img' && c.type !== 'chart' && !(c.long || (this.propOf && this.propOf(c) === '긴 글'))), isS = (c) => c.type === 'sel' || !!c.badge || (c.type !== 'date' && c.type !== 'num' && this.clsCol(c.name)), nm = (c) => c.name;
    const dates = A.filter((c) => c.type === 'date').map(nm), sels = A.filter(isS).map(nm), nums = A.filter((c) => c.type === 'num' || (this.isNum && this.isNum(c.name))).map(nm).filter((n) => !sels.includes(n) && !dates.includes(n)), st = this.SPEC().statusCol || this.statusBadgeCol();
    let out = null; if (dates.length + sels.length) { const axes = dates.concat(sels), vals = ['#', '✓'].concat(sels, nums).concat(st && !sels.includes(st) && A.some((c) => c.name === st) ? [st] : []), rowsC = [tn].concat(A.filter((c) => !['date', 'num', 'time', 'range'].includes(c.type) && !nums.includes(c.name)).map(nm)), cd = (this.calCfg() || {})['날짜'], c0 = (cd && dates.includes(cd) && !/생년|생일/.test(cd) ? cd : dates.find((n) => !/생년|생일/.test(n))) || axes[0];   /* 처음 열 = 캘린더 날짜 칸(생년월일 말고) → 첫 날짜 칸 → 첫 선택 칸 */
      out = { tn, dates, sels, axes, vals, rowsC, r: tn, c: c0, v: st && vals.includes(st) && st !== c0 ? st : (vals.find((n) => n !== '#' && n !== c0 && sels.includes(n)) || '#') }; }
    M.set(L, out); return out; }
  mxAutoCfg(NV) { const B = this.mxAuto(); if (!B) return null; const w = NV || this.nvw(this.cfgOf().vw), r = B.rowsC.includes(w.mr) ? w.mr : B.r, c = B.axes.includes(w.mc) && w.mc !== r ? w.mc : (B.c !== r ? B.c : (B.axes.find((x) => x !== r) || B.c)), v = B.vals.includes(w.mv) ? w.mv : (B.v === c ? '#' : B.v);
    return { r, c, v, u: ['d', 'w', 'm'].includes(w.mu) ? w.mu : 'd', me: w.me === 0 ? 0 : 1, s: w.ms === 1 ? 1 : 0, isD: B.dates.includes(c) }; }   /* 저장값(vw.mr 행 · mc 열 · mv 칸 값('#' = 개수) · mu 날짜 단위 · me 빈 날 · ms 합계)이 이 탭 칸에 없으면 기본으로 */
  mxAutoView(rows, NV) { const B = this.mxAuto(), K = this.mxAutoCfg(NV), tn = B.tn, txt = (r, a) => { const t = this.attrText(r, a); return String(t == null ? '' : t).trim(); }, f2 = (n) => (n < 10 ? '0' : '') + n, ymd = (d) => d.getFullYear() + '-' + f2(d.getMonth() + 1) + '-' + f2(d.getDate()), n0 = new Date(), T0 = new Date(n0.getFullYear(), n0.getMonth(), n0.getDate());
    const src = rows.slice(0, 2000); let cols = [], keyOf, pn = null;
    if (K.isD) { const ws = this.envGet && this.envGet('calWeek') === '월' ? 1 : 0, wk = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() - ws + 7) % 7)), span = K.u === 'w' ? 3 : K.u === 'm' ? 12 : 1, per = (d) => d.getFullYear() * 12 + (K.u === 'm' ? 0 : K.u === 'w' ? Math.floor(d.getMonth() / 3) * 3 : d.getMonth()), dOf = (r) => this.dParse(txt(r, K.c));   /* 기간 = 일 → 한 달 · 주 → 한 분기 · 달 → 한 해 */
      const ds = src.map(dOf).filter(Boolean), S0 = this.state.mxA, sk0 = K.u + '|' + K.c; let t = S0 && S0.k === sk0 ? S0.t : per(T0);
      if (!(S0 && S0.k === sk0) && ds.length && !ds.some((d) => per(d) === t)) t = per(ds.reduce((a, b) => (b > a ? b : a)));   /* 처음엔 이번 기간 — 이번 기간에 기록이 없으면 가장 늦은 기록의 기간으로 */
      const d0 = new Date(Math.floor(t / 12), t % 12, 1), d1 = new Date(Math.floor((t + span) / 12), (t + span) % 12, 1), DW = '일월화수목금토';
      if (K.u === 'd') { for (let d = new Date(d0); d < d1; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) cols.push({ k: ymd(d), h: d.getDate() + ' ' + DW[d.getDay()], td: +d === +T0 }); keyOf = (r) => { const d = dOf(r); return d ? ymd(d) : null; }; }
      else if (K.u === 'w') { for (let d = wk(d0); d < d1; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7)) cols.push({ k: ymd(d), h: (d.getMonth() + 1) + '/' + d.getDate() + '~', td: +d === +wk(T0) }); keyOf = (r) => { const d = dOf(r); return d ? ymd(wk(d)) : null; }; }
      else { for (let m = 0; m < 12; m++) cols.push({ k: d0.getFullYear() + '-' + f2(m + 1), h: (m + 1) + '월', td: d0.getFullYear() === T0.getFullYear() && m === T0.getMonth() }); keyOf = (r) => { const d = dOf(r); return d ? d.getFullYear() + '-' + f2(d.getMonth() + 1) : null; }; }
      const mv = (n) => () => this.setState({ mxA: { k: sk0, t: t + n * span } }), q = Math.floor((t % 12) / 3) + 1;
      pn = this.pnMake({ t: K.u === 'm' ? d0.getFullYear() + '년' : K.u === 'w' ? d0.getFullYear() + '년 ' + q + '분기' : d0.getFullYear() + '년 ' + (d0.getMonth() + 1) + '월', prev: mv(-1), next: mv(1), today: () => { this._mxTK = null; this.setState({ mxA: { k: sk0, t: per(T0) } }); }, unit: K.u === 'm' ? '해' : K.u === 'w' ? '분기' : '달', todayT: K.u === 'w' ? '이번 분기' : undefined }); }
    else { const V = ((this.VLM() || {})[K.c] || []).slice(); src.forEach((r) => { const x = txt(r, K.c); if (x && !V.includes(x)) V.push(x); }); cols = V.map((x) => ({ k: x, h: x, td: false })); if (src.some((r) => !txt(r, K.c))) cols.push({ k: '', h: '비어 있음', td: false }); keyOf = (r) => txt(r, K.c); }   /* 선택 칸 열 = 옵션 순서(값 목록 VLM) · 값 없는 줄은 '비어 있음' 열 */
    const rk = (r) => (K.r === tn ? this.sk(r) : txt(r, K.r)), G = new Map(), CELL = new Map(), ck = new Set(cols.map((c) => c.k));
    if (K.r !== tn) { ((this.VLM() || {})[K.r] || []).forEach((x) => { if (src.some((r) => txt(r, K.r) === x)) G.set(x, { k: x, t: x, r: null }); }); }   /* 행 순서 = 그 칸 옵션 순서 · 이름 행은 표 순서 */
    src.forEach((r) => { const a = rk(r); if (!G.has(a)) G.set(a, { k: a, t: K.r === tn ? this.propTitleShort(r.name, r) : (a || '비어 있음'), r }); const g = G.get(a); if (!g.r) g.r = r; const b = keyOf(r); if (b == null || !ck.has(b)) return; const z = a + '\u0001' + b; if (!CELL.has(z)) CELL.set(z, []); CELL.get(z).push(r); });
    if (K.r !== tn && G.has('')) { const e = G.get(''); G.delete(''); G.set('', e); }   /* 비어 있음 행은 맨 아래 */
    if (K.isD && !K.me) { const used = new Set([...CELL.keys()].map((z) => z.split('\u0001')[1])); cols = cols.filter((c) => used.has(c.k)); }   /* 빈 날 숨김 */
    const GR = [...G.values()].slice(0, 500), open = (r) => { if (!r || this.asideBlock()) return; const i = this.rows().findIndex((x) => this.sk(x) === this.sk(r)); if (i >= 0) this.setState({ row: i, none: false, aside: true, dtab: 0 }); }, nop = () => {}, stop = (e) => { if (e && e.stopPropagation) e.stopPropagation(); };
    const isCk = K.v === '✓', cnt = K.v === '#' || isCk, OP = [];   /* 칸 값 '✓' = 있음 체크(대표 261217) — 개수처럼 세되 칸에는 ✓ */ if (K.s && !cnt) { const L0 = ((this.VLM() || {})[K.v] || []).slice(); CELL.forEach((L) => L.forEach((r) => { const x = txt(r, K.v); if (x && !L0.includes(x)) L0.push(x); })); L0.forEach((x) => { let hit = false; CELL.forEach((L) => { if (!hit && L.some((r) => txt(r, K.v) === x)) hit = true; }); if (hit) OP.push(x); }); }   /* 합계 = 칸 값 옵션별 개수(이 기간 · 이 열들 안) */
    const kOf = (L) => (!K.s ? [] : cnt ? [{ v: String(L.length) }] : OP.map((o) => ({ v: String(L.filter((r) => txt(r, K.v) === o).length) })));
    const cellOf = (g, c, ri, ci) => { const L = CELL.get(g.k + '\u0001' + c.k) || [], n = L.length, x = n && !cnt ? txt(L[0], K.v) : '', c0 = x ? this.propChipOf(K.v, x) : null, ch = Array.isArray(c0) ? c0 : c0 && c0.cdot ? [this.acTint(c0.cdot, 0.16), c0.cink || c0.cdot] : null, go = () => open(L[0]);
      return { h: g.t + ' ' + c.h, ri, ci, v: '', isIn: false, isRg: false, isTx: true, show: !n ? '·' : isCk ? '✓' : cnt ? String(n) : (x || '-') + (n > 1 ? ' +' + (n - 1) : ''), bg: !n ? 'transparent' : isCk ? '⟦값:강조-연한바탕⟧' : ch ? ch[0] : '⟦값:회색-2⟧', ink: !n ? '⟦값:회색-3⟧' : isCk ? '⟦값:강조⟧' : ch ? ch[1] : '⟦값:회색-9⟧', bds: 'solid', bdc: 'transparent', sbg: 'transparent', foc: nop, paste: nop, click: (e) => { stop(e); if (n) go(); }, key: (e) => { if (n && e && (e.key === 'Enter' || e.key === ' ')) { if (e.preventDefault) e.preventDefault(); go(); } } }; };   /* 칩 색 = 칸 옵션 색(상태 배지 칸은 점 색을 옅게 깐 바탕) · 기록 있는 칸 = 누르면 그 기록 보조창(여러 개면 첫 기록) · 빈 칸은 읽기만 */
    const R = GR.map((g, ri) => { const all = cols.reduce((A, c) => A.concat(CELL.get(g.k + '\u0001' + c.k) || []), []); return Object.assign({ t: g.t, nIcOn: false, rbulkOn: false, rbulkT: '', rbulk: nop, c: cols.map((c, ci) => cellOf(g, c, ri, ci)), k: kOf(all) }, K.r === tn && g.r && typeof this.nameIc === 'function' ? this.nameIc(g.r) : {}); });
    if (K.s && GR.length) { const tot = cols.map((c) => GR.reduce((A, g) => A.concat(CELL.get(g.k + '\u0001' + c.k) || []), [])); R.push({ t: '합계', nIcOn: false, rbulkOn: false, rbulkT: '', rbulk: nop, c: tot.map((L, ci) => ({ h: '합계 ' + cols[ci].h, ri: GR.length, ci, v: '', isIn: false, isRg: false, isTx: true, show: L.length ? String(L.length) : '·', bg: 'transparent', ink: L.length ? '⟦값:회색-8⟧' : '⟦값:회색-3⟧', bds: 'solid', bdc: 'transparent', sbg: 'transparent', foc: nop, paste: nop, click: nop, key: nop })), k: kOf(tot.reduce((A, L) => A.concat(L), [])) }); }   /* 합계 줄 = 열마다 기록 수 · 옵션별 합 */
    const wOf = (s) => Math.max(48, Math.min(160, String(s).length * 13 + 24)), cw = cols.map((c) => { let m = c.h.length; if (!cnt) GR.forEach((g) => { const L = CELL.get(g.k + '\u0001' + c.k); if (L && L.length) m = Math.max(m, (txt(L[0], K.v) || '-').length + (L.length > 1 ? 3 : 0)); }); return wOf('x'.repeat(m)); });
    const KH = !K.s ? [] : cnt ? ['합계'] : OP, H = cols.map((c) => ({ h: c.h, hl: c.td ? '⟦값:강조-연한바탕⟧' : 'transparent', hInk: c.td ? '⟦값:강조⟧' : '⟦값:회색-6⟧', bulkOn: false, bulkT: '', bulk: nop })).concat(KH.map((h) => ({ h, hl: 'transparent', hInk: '⟦값:회색-6⟧', bulkOn: false, bulkT: '', bulk: nop })));
    { const ti = cols.findIndex((c) => c.td); if (ti >= 0 && typeof requestAnimationFrame !== 'undefined' && typeof document !== 'undefined') { const tk = K.u + '|' + K.c + '|' + cols[0].k + '|' + cols.length; requestAnimationFrame(() => { const sc = document.querySelector('[data-mxgrid]'), hr = sc && sc.querySelector(':scope > div > div'), el = hr && hr.children[1 + ti]; if (!el || (this._mxTK === tk && this._mxEl === sc)) return; this._mxTK = tk; this._mxEl = sc; const lw = hr.children[0].getBoundingClientRect().width, SR = sc.getBoundingClientRect(), ER = el.getBoundingClientRect(), x = ER.left - SR.left + sc.scrollLeft; if (x + ER.width > sc.scrollLeft + sc.clientWidth || x < sc.scrollLeft + lw) sc.scrollLeft = Math.max(0, x - lw - (sc.clientWidth - lw - ER.width) / 2); }); } }   /* 오늘 열이 화면 밖이면 가운데로(대표 261217 1단 완성 — 처음 열 때 · 기간 · 단위를 바꿀 때 한 번) */
    return { pn: pn || this.pnMake(null), mxOn: true, mxCols: Math.max(96, Math.min(240, GR.concat(K.s ? [{ t: '합계' }] : []).reduce((m, g) => Math.max(m, String(g.t || '').length), String(K.r).length) * 15 + (K.r === tn ? 40 : 16))) + 'px ' + cw.map((w) => w + 'px').join(' ') + KH.map((h) => ' ' + wOf(h) + 'px').join(''), mxRowH: K.r, mxH: H, mxR: R, mxNoneOn: !GR.length, mxHint: '기록이 있는 칸을 누르면 그 기록이 열립니다 · 행 · 열 · 칸 값은 보기 설정에서 고릅니다' }; }
  colIc(n) {   /* 속성 아이콘(대표 261217 '각 속성마다 아이콘'): 서버에는 칸 아이콘이 없어 화면이 정함 — 다른 메뉴를 가리키는 칸 = 그 메뉴 아이콘(클래스 = 레이어 · 학생 · 직원 = 사람 · 학교 = 깃발), 그 밖은 칸 종류(날짜 달력 · 시간 시계 · 숫자 # · 선택 꼬리표 · 글 · 사유 · 메모 펜) */
    const P = { lay: 'M12 2 2 7l10 5 10-5zM2 17l10 5 10-5M2 12l10 5 10-5', user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', cal: 'M3 4h18v18H3zM16 2v4M8 2v4M3 10h18', clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 6v6l4 2', hash: 'M4 9h16M4 15h16M10 3 8 21M16 3l-2 18', tag: 'M12 2H2v10l9.3 9.3a1 1 0 0 0 1.4 0l8.6-8.6a1 1 0 0 0 0-1.4zM7 7h.01', pen: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', flag: 'M4 22V4M4 4h13l-2 4 2 4H4', check: 'M20 6 9 17l-5-5', book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5', txt: 'M4 6h16M4 12h16M4 18h10' };
    if (n === '#') return P.hash; if (n === '✓') return P.check; const nm = String(n || ''), c = (this.COLS() || []).find((x) => x.name === nm) || {}, k = typeof this.propLinkKind === 'function' ? this.propLinkKind(c.name ? c : { name: nm }) : '';
    if (nm === this.SPEC().tn) return ((this.SPEC().icon || {})['메뉴'] && typeof this.menuIconD === 'function' && this.menuIconD()) || P.txt;
    if (k === '클래스' || /클래스|반$/.test(nm)) return P.lay; if (k === '학생' || k === '직원' || /학생|강사|담당|작성자|처리자|대상/.test(nm)) return P.user; if (k === '학교' || /학교/.test(nm)) return P.flag; if (/교재|라이브러리/.test(nm)) return P.book;
    if (/시간|시각|시작$|끝$/.test(nm) || c.type === 'time') return P.clock; if (k === '날짜' || c.type === 'date' || c.type === 'range' || /일$|날짜|일시|기간|달$|주차/.test(nm)) return P.cal;
    if (c.type === 'num') return P.hash; if (/사유|메모|내용|비고|기록/.test(nm) || c.long) return P.pen; if (c.type === 'sel' || c.type === 'msel' || c.type === 'cyc' || /상태|구분|종류|단계|진행/.test(nm)) return P.tag; return P.txt; }
  ddMake(key, lab, cur, opts, onPick, accent) {   /* 공용 드롭다운(부품표, 대표 261217 '레이아웃 팝업도 공용 부품'): 닫힌 단추 = 아이콘 + 고른 값 + 꺾쇠, 열면 ddpop 목록(줄 32 · 아이콘 · 고른 줄 ✓ · 못 고르는 줄 흐리게). opts [{ v, t, dis?, ic? }] · 아이콘 없으면 colIc(값) */
    const open = this.state.ddOpen === key, c0 = opts.find((o) => o.v === cur) || opts[0] || { v: '', t: '' }, icOf = (o) => o.ic || (o.v === '' ? 'M18 6 6 18M6 6l12 12' : this.colIc(o.v));
    return { lab, open, openX: open ? 'true' : 'false', vt: c0.t, vic: icOf(c0), tog: () => this.setState({ ddOpen: open ? null : key }), shut: () => this.setState({ ddOpen: null }),
      items: opts.map((o) => { const on = o.v === cur, dis = !!o.dis && o.dis !== 'false'; return { t: o.t, ic: icOf(o), on, selX: on ? 'true' : 'false', op: dis ? '0.4' : '1', cur: dis ? 'default' : 'pointer', bg: on ? '⟦값:강조-연한바탕⟧' : 'transparent', ink: on ? accent : '⟦값:회색-9⟧', pick: () => { if (dis) return; this.setState({ ddOpen: null }); onPick(o.v); } }; }) }; }
  mxSet(NV, v, setV) {   /* 보기 설정 창의 교차표 칸(자동 교차표만 — 명세 matrix가 있는 메뉴는 옛 안내 글): 행 · 열 · 칸 값 · 날짜 축 단위 · 빈 날 · 합계 */
    const B = this.mxAuto(), K = B && NV.mode === 7 && !this.SPEC().matrix ? this.mxAutoCfg(NV) : null; v.vIsMx = !!K; v.mxSel = []; v.mxUnit = []; v.mxEmp = []; v.mxSum = []; v.mxDOn = false; if (!K) return;
    const sg = (opts, cur, k) => opts.map(([l, x]) => ({ label: l, bg: x === cur ? '⟦값:강조-연한바탕⟧' : '⟦값:회색-1|글자⟧', ink: x === cur ? v.accent : '⟦값:회색-8|글자⟧', wt: x === cur ? ⟦값:굵기-700⟧ : ⟦값:굵기-500⟧, bd: x === cur ? 'none' : 'inset 0 0 0 1px ⟦값:회색-2|글자⟧', pick: () => setV({ [k]: x }) })), ev = (e) => (e && e.target && e.target.value) || '';
    const dd = (key, lab, cur, opts, sk) => this.ddMake('mx' + key, lab, cur, opts, (x) => setV({ [sk]: x }), v.accent);
    v.mxSel = [dd('r', '행', K.r, B.rowsC.map((n) => ({ v: n, t: n, dis: n === K.c })), 'mr'), dd('c', '열', K.c, B.axes.map((n) => ({ v: n, t: n, dis: n === K.r })), 'mc'), dd('v', '칸 값', K.v, B.vals.map((n) => ({ v: n, t: n === '#' ? '개수' : n === '✓' ? '체크(있으면 ✓)' : n })), 'mv')];
    v.mxDOn = K.isD; v.mxUnit = sg([['일', 'd'], ['주', 'w'], ['달', 'm']], K.u, 'mu'); v.mxEmp = sg([['보임', 1], ['숨김', 0]], K.me, 'me'); v.mxSum = sg([['끔', 0], ['켬', 1]], K.s, 'ms'); }
  // ●차트 피드
