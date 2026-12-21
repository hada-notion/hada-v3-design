/* 개별 페이지 경로 한 길(대표 261211 총괄 지시 '경로 단일화 · MECE') — build-app이 화면마다 · 입구에 같이 넣음(role.js · branch.js와 같은 길).
 * 한 대상의 경로는 하나: 큰 메뉴 › 하위 메뉴 › 대상 이름. 하위 메뉴 = 그 대상이 지금 속한 분류 하나(메뉴가 aside.page.sub로 선언).
 * 모든 링크(틀 · 정보 가리킴 · 검색 · 보조창의 대상 줄 · 다른 메뉴 링크)와 입구의 옛 주소 정리는 이 길로만:
 *   hadaPage.route(종류, id)            → { ok, g, sub, id, hash } (모르는 대상이면 ok:false — 종류의 기본 하위 메뉴로)
 *   hadaPage.routeByMenu(큰, 하위, id)  → 그 메뉴 이름으로 찾은 canonical(종류를 모를 때: 정보 가리킴 · 옛 주소) — 모르면 null
 *   hadaPage.go(종류, id)               → 부모(입구) 주소를 canonical로 옮김
 *   hadaPage.publish(종류, g, def, rows, 화면열쇠) → 그 종류를 가진 화면이 자기 {id: 하위 메뉴 이름}을 올림(화면별 조각으로 합침 · 바뀔 때만 저장)
 * 저장 하나: 'hada-v3-pgmap' = { 종류: { g, def, rows: { id: 하위 메뉴 이름 } } }. 서버 연결 때는 이 파일의 저장 읽기 · 쓰기 한 곳만 바뀜.
 */
(function () {
  if (window.hadaPage) return;
  var KEY = 'hada-v3-pgmap';
  function read() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function enc(x) { return encodeURIComponent(x); }
  function mk(g, sub, id) { return '#/' + enc(g) + '/' + enc(sub) + '/' + enc(id); }
  function route(kind, id) {
    var K = read()[kind]; id = String(id == null ? '' : id);
    if (!K || !K.g) return { ok: false, g: '', sub: '', id: id, hash: '' };
    var sub = (K.rows || {})[id], ok = !!sub; sub = sub || K.def || '';
    return { ok: ok, g: K.g, sub: sub, id: id, hash: sub ? mk(K.g, sub, id) : '' };
  }
  function routeByMenu(g, sub, id) {
    if (g === '시작하기') return null;   /* 기준정보(시작하기) 입구는 경로 단일화 · MECE 판단에서 뺌(대표 261212) — 입구로 열린 페이지의 원래 경로 표기는 build-app ENTRY_REAL */
    var M = read(), id2 = String(id == null ? '' : id);
    for (var k in M) { var K = M[k]; if (K && K.g === g && K.rows && K.rows[id2]) { var s = K.rows[id2]; return { kind: k, g: g, sub: s, id: id2, hash: mk(g, s, id2), moved: s !== sub }; } }
    return null;
  }
  function go(kind, id) {
    var r = route(kind, id); if (!r.hash) return r;
    var w = window.parent && window.parent !== window ? window.parent : window;
    try { w.location.hash = r.hash; } catch (e) { /* 이동 못 하면 그대로 */ }
    return r;
  }
  /* 화면마다 자기 줄만 올릴 수 있어(학생 표는 등록 학생 · 신규문의 · 퇴원 학생 화면으로 나뉨) 화면(scope)별 조각으로 두고 합침 — 같은 id가 여러 조각에 있으면 가장 늦게 올린 쪽(분류가 바뀐 뒤의 화면) */
  function publish(kind, g, def, rows, scope) {
    if (!kind || !g) return;
    var M = read(), K = M[kind] || { g: g, def: def || '', rows: {}, parts: {} }; K.g = g; K.def = K.def || def || ''; K.parts = K.parts || {};
    var key = scope || '*', old = K.parts[key];
    if (old && JSON.stringify(old.rows) === JSON.stringify(rows || {})) return;
    K.parts[key] = { t: Date.now(), rows: rows || {} };
    var all = {}, tt = {};
    Object.keys(K.parts).forEach(function (k) { var p = K.parts[k]; Object.keys(p.rows).forEach(function (id) { if (tt[id] == null || p.t >= tt[id]) { tt[id] = p.t; all[id] = p.rows[id]; } }); });
    K.rows = all; M[kind] = K;
    try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) { /* 저장 못 하면 그대로 */ }
  }
  /* 끼움(대표 261213 규칙 3-2 "정보가 아닌 탭은 메뉴 페이지와 같은 레이아웃"): 개별 페이지 탭 = 그 줄을 가진 메뉴 화면 그대로 + 대상 필터 한 줄.
   *   hadaPage.embSrc(메뉴 주소 '#/큰/하위', 필터 [칸 이름, 조건, 값]) → 탭 본문 iframe 주소(그 메뉴의 앱 + ?emb=1) — 모르는 메뉴면 ''
   *   끼운 앱(?emb=1): 틀(관 · 윗줄 · 사이드 · 채팅 · 화면 제목 줄)만 숨기고 보기 탭 · 도구 줄 · 표 · 보조창은 메뉴와 한 벌.
   *   필터는 그 화면의 보기 탭마다 같은 규칙(사람이 필터 창에서 보고 고칠 수 있음 — 메뉴에서 거른 것과 같은 모양).
   *   저장: 화면 저장(hada-v3-screen-*)에는 데이터(s.lx)만 합쳐 쓰고 '어디'(rs · ss · 탭 · 필터 · 보조창)는 쓰지 않음 — 메뉴 화면 상태를 오염시키지 않게. */
  function embSrc(at, rule, tab, pd, open, tb, pc, dt) {   /* dt = open 으로 연 줄에서 보일 탭 이름(개별 페이지의 메뉴 끼움이 아닌 탭 — 진도 등) */   /* rule = 한 줄 [칸, 조건, 값] 또는 여러 줄 [[...], [...]](모두 맞음) · tab = 끼울 보기 탭 이름(없으면 첫 탭 — 캘린더 같은 다른 레이아웃을 고를 때) · pd = 페이지 대시보드 이름(그 메뉴 현황 탭이 이 대상 몫 대시보드를 그림) */
    try {
      var T = window.top, R = T && T.hadaRouteOf ? T.hadaRouteOf(at) : null; if (!R || !R.id) return '';
      return R.id + '.html?emb=1&rs=' + R.rs + '&ss=' + R.ss + '&at=' + enc(at) + '&f=' + enc(JSON.stringify(rule || [])) + (tab ? '&vt=' + enc(tab) : '') + (pd ? '&pd=' + enc(pd) : '') + (open ? '&open=' + enc(open) : '') + (tb === 0 ? '&tb=0' : '') + (pc ? '&pc=' + enc(JSON.stringify(pc)) : '') + (dt ? '&dt=' + enc(dt) : '');
    } catch (e) { return ''; }
  }
  /* 거른 메뉴로 가기(대표 261213 개별 페이지 대시보드 카드): 틀 주소를 그 메뉴로 옮기고, 그 화면이 자리에 오면 보기 탭마다 같은 필터를 건다(사람이 필터 창에서 보고 지울 수 있음 — 메뉴에서 직접 거른 것과 같은 모양) */
  var PGF = 'hada-v3-pgf';
  function rulesOf(rule) { return !Array.isArray(rule) || !rule.length ? [] : Array.isArray(rule[0]) ? rule : [rule]; }
  function pickTab(C, vt) { var TT = C.TL() || [], fi = function (f) { for (var j = 0; j < TT.length; j++) if (TT[j] && f(TT[j][0])) return j; return -1; }, p = vt ? fi(function (t) { return t === vt; }) : -1; if (p < 0) p = fi(function (t) { return t === '전체'; }); if (p < 0) p = fi(function (t) { return t !== '현황'; }); return p < 0 ? 0 : p; }   /* 보기 탭: 선언(vt) → '전체' → '현황'(요약판)이 아닌 첫 탭 — 상태별 탭은 숨김일 뿐이라 대상의 줄을 모두 보이게 */
  function putRules(C, rules) { var T = Object.assign({}, C.state.cfgT || {}), n = (C.TL() || []).length || 1; for (var j = 0; j < n; j++) { var key = C.cfgKeyOf(j), base = T[key] || (C.cfgKeyBase ? T[C.cfgKeyBase(j)] : null) || {}; T[key] = Object.assign({}, base, { fl: { m: 0, rules: rules } }); } var o = { cfgT: T };
    try { var SC = C.SPEC().stChips; if (SC && SC.vals && typeof C.keyOf === 'function') { o.scOn = Object.assign({}, C.state.scOn || {}); o.scOn[C.keyOf()] = SC.vals.slice(); } } catch (e) { /* 상태 칩 없는 화면 */ }   /* 상태 칩도 모두 켬 — 상태별은 숨김일 뿐이라 대상의 줄을 모두 보이게(완납 청구 · 보류 학생 등) */
    C.setState(o); }
  function keepRules(C, T, rules) {
    try { var n = (C.TL() || []).length || 1, same = function (x, y) { return JSON.stringify(x) === JSON.stringify(y); };
      for (var j = 0; j < n; j++) { var key = C.cfgKeyOf(j), R = T[key]; if (!R) continue;
        var vk = C.vkOf({ vw: R.vw || { mode: C.tabView(j) } }), P = R.pv ? R.pv[vk] : null, fl = (R.pv ? P && P.fl : R.fl) || { m: 0, rules: [] }, L = Array.isArray(fl.rules) ? fl.rules : [];
        if (rules.every(function (q) { return L.some(function (x) { return same(x, q); }); })) continue;
        var nf = { m: fl.m || 0, rules: rules.concat(L.filter(function (x) { return !rules.some(function (q) { return same(x, q); }); })) }, o = Object.assign({}, R, { fl: nf });
        if (R.pv) { o.pv = Object.assign({}, R.pv); o.pv[vk] = Object.assign({}, P || {}, { fl: nf }); }
        T[key] = o; }
    } catch (e) { /* 설정 꼴이 다르면 그대로 */ } }
  function goF(at, rule, tab) {
    try { if (EMB && window.parent !== window && window.parent.hadaPageZone && window.parent.hadaPageZone(at)) return true; } catch (e) { /* 다른 출처면 아래 길 */ }   /* 개별 페이지 칩 안 대시보드 = 같은 탭의 그 칩으로(페이지를 떠나지 않음, B안) */
    try { var T = window.top, R = T && T.hadaRouteOf ? T.hadaRouteOf(at) : null; if (!R || !R.id) return false;
      var SI0 = Storage.prototype.setItem; SI0.call(localStorage, PGF, JSON.stringify({ id: R.id, rs: R.rs, ss: R.ss, rules: rulesOf(rule), tab: tab || '', t: Date.now() }));
      T.location.hash = at; return true; } catch (e) { return false; }
  }
  function takeF() {   /* 이 화면 몫으로 남은 '거른 메뉴로 가기'가 있으면 자리(rs · ss)가 맞을 때 건다 — 10초 지나면 버림 */
    var o = null; try { o = JSON.parse(localStorage.getItem(PGF) || 'null'); } catch (e) { o = null; } if (!o || Date.now() - o.t > 10000 || !new RegExp('/' + o.id + '\\.html$').test(location.pathname)) return;
    var C; try { C = comp; } catch (e) { C = null; } if (!C || typeof C.TL !== 'function' || typeof C.cfgKeyOf !== 'function') return;
    var n = 0, tick = function () { if (++n > 50) return; if (C.state.rs !== o.rs || C.state.ss !== o.ss) { setTimeout(tick, 100); return; }
      try { localStorage.removeItem(PGF); } catch (e) { /* 그대로 */ } C.setState({ stab: pickTab(C, o.tab) }); setTimeout(function () { putRules(C, o.rules); }, 0); };
    tick();
  }
  var Q = String(location.search || ''), EMB = /[?&]emb=1(&|$)/.test(Q);
  if (EMB) {
    var qv = function (k) { var m = Q.match(new RegExp('[?&]' + k + '=([^&]*)')); try { return m ? decodeURIComponent(m[1]) : ''; } catch (e) { return ''; } };
    document.documentElement.setAttribute('data-emb', '1');
    try { if (window.frameElement) window.frameElement.removeAttribute('data-ok'); } catch (e) { /* 다른 출처면 그대로 */ }   /* 같은 iframe이 다른 탭 주소로 바뀌어도 새 화면이 다 될 때까지 숨김 */
    setTimeout(function () { try { if (window.frameElement && !window.frameElement.hasAttribute('data-ok')) window.frameElement.setAttribute('data-ok', '1'); } catch (e) { /* 그대로 */ } }, 5000);   /* 안전판: 엔진이 못 떠도 5초 뒤엔 보임(영영 빈 자리 방지) */
    var PC = null; try { PC = JSON.parse(qv('pc') || 'null'); } catch (e) { PC = null; }   /* 개별 페이지 탭(대표 261217 '메뉴 페이지 그대로 · 명세만 제목 · 아이콘'): pc = { t 제목, ic 아이콘 path, tabs [탭 이름], on 지금 탭 } — 화면 머리 · 탭 줄을 숨기지 않고 제목 · 아이콘 · 탭만 바꿔 그림 */
    if (PC) document.documentElement.setAttribute('data-embpc', '1');
    var st = document.createElement('style');
    var ASF = false; try { var fa0 = window.frameElement && window.frameElement.closest ? window.frameElement.closest('aside[data-aside]') : null; ASF = !!fa0 && fa0.getAttribute('data-pg') !== '1'; } catch (e) { ASF = false; }   /* 보조창(개별 페이지 아님)에 끼운 화면 = 단축키 안내 줄(하단바)을 따로 그리지 않음 — 주인 화면 안내 줄과 두 줄이 됨 */
    st.textContent = (ASF ? 'html[data-emb] [data-part="하단바"]{display:none!important}' : '') + 'html[data-emb] [data-root]{grid-template-columns:0 1fr 0!important;grid-template-rows:0 auto 1fr!important;height:100vh!important;max-width:none!important;transition:none!important}'
      + 'html[data-emb] [data-part="상단 바"],html[data-emb] [data-part="학원 칸"],html[data-emb] [data-part="사이드 칸"],html[data-emb] [data-part="채팅 칸"]{display:none!important}'   /* 틀 이름표(기본틀) */
      + (PC ? 'html[data-emb] [data-pghead]>[data-step]{display:none!important}' : 'html[data-emb] [data-pghead]>div:first-child,html[data-emb] [data-pghead]>[data-step]{display:none!important}'
      + 'html[data-emb] [data-pghead]{padding-top:0!important}html[data-emb] [role=tablist][data-tabl="1"]{visibility:hidden!important}');   /* 탭은 한 줄만(대표 261213 "탭이 2번 나올 필요 없어"): 끼운 화면의 보기 탭은 숨기고, 그 줄을 페이지 탭 줄과 겹쳐 도구 줄이 페이지 탭 줄 오른쪽에 오게 함(겹침 CSS = Full 개별 페이지 줄) */
    if (qv('tb') === '0') { document.documentElement.setAttribute('data-embnotb', '1'); st.textContent += 'html[data-embnotb] [role=tablist][data-tabl="1"],html[data-embnotb] [role=tablist][data-tabl="1"]~div,html[data-embnotb] [role=tablist][data-tabl="1"]~span{display:none!important}html[data-embnotb] [data-pghead]{display:none!important}html[data-embnotb] main{padding-left:0!important;padding-right:0!important;padding-top:0!important}'; }   /* 보조창 탭 미리보기(tb=0): 도구 단추(돋보기 · 설정 · 인쇄 · 거르기 · +)는 숨김(대표 261214 — 같은 끼움 선언을 보조창 · ⤢가 한 벌로) */
    st.textContent += 'html[data-emb] [data-chatfab],html[data-emb] [data-chatpop]{display:none!important}';   /* 끼운 앱의 채팅 단추 · 창은 숨김 — 바깥 틀의 것 하나만(끼움 때문에 단추가 둘 보이던 것, 261214) */
    st.textContent += 'html[data-embopen]:not([data-embpc]) [data-pghead]{display:none!important}html[data-embopen] main{position:absolute!important;flex:none!important;width:0!important;height:0!important;padding:0!important;overflow:hidden!important;visibility:hidden!important}html[data-embopen] main [role="status"]{visibility:visible!important}html[data-embopen][data-embpc] [data-pgwrap]{grid-row:3!important}html[data-embopen][data-embpc] aside[data-aside] .asph,html[data-embopen][data-embpc] aside[data-aside] .astl{display:none!important}html[data-embopen] aside[data-aside]{width:100%!important;flex:1 1 0!important;border-left:0!important;animation:none}html[data-embopen] aside[data-aside] .awh{display:none}';
    document.head.appendChild(st);
    var SI = Storage.prototype.setItem, mine = function (k) { return /^hada-v3-(screen-|count$|nav$)/.test(k); };
    localStorage.setItem = function (k, v) {
      if (!mine(String(k))) return SI.call(this, k, v);
      if (!/^hada-v3-screen-/.test(k)) return;
      try { var nw = JSON.parse(v), od = JSON.parse(localStorage.getItem(k) || 'null'); if (!nw || !nw.s || !('lx' in nw.s)) return; if (!od) return; od.s = od.s || {}; if (JSON.stringify(od.s.lx) === JSON.stringify(nw.s.lx)) return; od.s.lx = nw.s.lx; return SI.call(this, k, JSON.stringify(od)); } catch (e) { /* 못 합치면 쓰지 않음 */ }
    };
    var rs = +qv('rs'), ss = +qv('ss'), vt = qv('vt'), pd = qv('pd'), rule = null; try { rule = JSON.parse(qv('f') || 'null'); } catch (e) { rule = null; }
    var rules = rulesOf(rule);
    window.addEventListener('message', function (e) { var P = e && e.data && e.data.hadaPc; if (!P || !PC) return; for (var k in PC) if (!(k in P)) delete PC[k]; for (var k2 in P) PC[k2] = P[k2]; var C3; try { C3 = comp; } catch (x) { C3 = null; } if (C3 && typeof C3.setState === 'function') C3.setState({}); });   /* 부모가 머리 꼴(제목 · 소속 · 상태 · 색)만 바꿈 — 끼운 화면은 다시 만들지 않음 */
    window.addEventListener('message', function (e) { if (!e || !e.data || e.data.hadaFilter === undefined) return; var C2; try { C2 = comp; } catch (x) { C2 = null; } rules = rulesOf(e.data.hadaFilter); if (window.hadaPage) window.hadaPage.rules = rules; if (C2 && typeof C2.cfgKeyOf === 'function') putRules(C2, rules); });   /* 부모(보조창)가 줄이 바뀌면 iframe을 다시 만들지 않고 거르기만 바꿈 */
    var apply = function () {
      var C; try { C = comp; } catch (e) { C = null; } if (!C || typeof C.setState !== 'function') return;   /* comp = 화면 엔진(build-app 앞 스크립트) */
      if (pd) { C._spec = null; C._spec1 = null; C._spX = null; }   /* 명세는 이 글보다 먼저 만들어져 캐시됨 — 페이지 대시보드(hadaPage.pd)를 읽게 다시 만듦 */
      var tb = 0; if (typeof C.TL === 'function') { C.state.rs = rs; C.state.ss = ss; tb = pickTab(C, vt); }
      C.setState({ rs: rs, ss: ss, stab: tb, aside: false, none: true, pg: false, row: null, tsq: '', tsOn: false });
      /* 끼운 화면의 보조창 [확대] = 그 줄의 개별 페이지로(틀 주소를 옮김 — 탭 안에 페이지를 겹치지 않음) */
      var at = qv('at'), set0 = C.setState.bind(C);
      C.setState = function (o, cb) {
        if (o && o.pg === true && at) {
          try { var R = typeof C.rows === 'function' ? C.rows() : (typeof C.stuData === 'function' ? C.stuData() : []), i = 'row' in o ? o.row : C.state.row, key = R && R[i] && C.rowKey ? C.rowKey(R[i]) : ''; if (key) { window.top.location.hash = at + '/' + enc(key); return; } } catch (e) { /* 못 찾으면 그대로 */ }
        }
        if (o && o.cfgT && rules.length) keepRules(C, o.cfgT, rules);   /* 끼운 화면의 주인 거름(이 학교 · 이 학생)은 보기마다 그대로 — 보기를 바꾸면 보기별 설정(pv)으로 넘어가며 거름이 빠져 다른 주인의 줄이 섞였음(학교 › 학사일정 탭 목록 · 주간 · 연간) */
        var rv = set0(o, cb); if (qv('open') && PC && o && o.lx) { try { window.parent.postMessage({ hadaLx: o.lx }, '*'); } catch (e) { /* 부모 없음 */ } }   /* 개별 페이지 정보 탭(끼운 같은 메뉴): 고친 값을 부모 화면에도(대표 261218) */
        if (qv('open') && PC) setTimeout(function () { try { var R = C.rows(), r = R && C.state.row != null ? R[C.state.row] : null, k = qv('open'); if (C.state.aside !== false && (!r || String(C.rowKey(r)) !== String(k)) && typeof openRow === 'function') openRow(k); } catch (e) { /* 다음 그리기에 */ } }, 0);   /* 정보 탭 = 늘 그 줄(값을 바꿔 줄이 다른 보기 탭으로 가도 따라감) */
        return rv;
      };
      var openKey = qv('open');   /* 주인 보조창(대표 261214): ?open=<줄 id> = 그 줄의 보조창만 열린 채 시작(표 가림) · 부모가 {hadaOpen:id} 메시지로 줄만 바꿈(iframe은 다시 만들지 않음) */
      if (openKey) {
        document.documentElement.setAttribute('data-embopen', '1');
        var openRow = function (k) { try { var R = typeof C.rows === 'function' ? C.rows() : (typeof C.stuData === 'function' ? C.stuData() : []), i = -1; for (var x = 0; x < R.length; x++) if (C.rowKey && String(C.rowKey(R[x])) === String(k)) { i = x; break; } if (i >= 0) { set0(Object.assign({ row: i, aside: true, none: false, pg: false }, PC ? (qv('dt') ? { dtab: 0, apg: null, dtabL: qv('dt') } : { dtab: 0, apg: null }) : {})); return; } var n = typeof C.TL === 'function' ? (C.TL() || []).length : 0; for (var j = 0; j < n; j++) { var Rj = C.rows(j) || []; for (var y = 0; y < Rj.length; y++) if (C.rowKey && String(C.rowKey(Rj[y])) === String(k)) { set0({ stab: j }); setTimeout(function (jj, yy) { return function () { set0(Object.assign({ row: yy, aside: true, none: false, pg: false }, PC ? (qv('dt') ? { dtab: 0, apg: null, dtabL: qv('dt') } : { dtab: 0, apg: null }) : {})); }; }(j, y), 0); return; } } } catch (e) { /* 못 찾으면 그대로 */ } };   /* 지금 탭에 없으면 다른 보기 탭에서 찾아 그 탭으로(공통 캘린더 블록 누름 — 완료 · 다른 상태 줄, 대표 261217) */
        window.addEventListener('message', function (e) { if (e && e.data && e.data.hadaOpen != null) openRow(e.data.hadaOpen); });
        var okSet = function () { try { if (window.frameElement) window.frameElement.setAttribute('data-ok', '1'); } catch (e) { /* 다른 출처면 그대로 */ } };   /* 줄 페이지가 열린 뒤에 보임 — 그 메뉴의 메인 캘린더 · 표가 먼저 비치지 않게(대표 261218 '블록을 누르면 메인 캘린더가 한번 보이고 넘어감') */
        var tries = 0, go = function () { if (++tries > 30) { okSet(); return; } openRow(openKey); if (!C.state || C.state.row == null) setTimeout(go, 100); else requestAnimationFrame(function () { requestAnimationFrame(okSet); }); }; setTimeout(go, 0);
      }
      if (pd || !rules.length || typeof C.cfgKeyOf !== 'function' || typeof C.TL !== 'function') { if (!openKey) try { if (window.frameElement) window.frameElement.setAttribute('data-ok', '1'); } catch (e) { /* 그대로 */ } return; }   /* 줄 열기(open)는 위 go가 줄을 연 뒤 data-ok */   /* 페이지 대시보드(pd)는 화면이 규칙을 읽어 스스로 거름(hadaPage.rules) — 표 필터를 걸지 않음 */
      setTimeout(function () {
        putRules(C, rules);
        if (!openKey) setTimeout(function () { try { if (window.frameElement) window.frameElement.setAttribute('data-ok', '1'); } catch (e) { /* 다른 출처면 그대로 */ } }, 30);   /* 틀을 숨기고 필터까지 건 뒤에 보임(불러오는 동안 메뉴 틀이 비치지 않게) */
      }, 0);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else setTimeout(apply, 0);
  } else {
    /* 끼움 첫 그리기 가리기(대표 작업 261213 교차 검수 — 칩을 누르면 1초쯤 앱 틀 · 거르지 않은 목록이 비침): 끼운 화면이 틀을 숨기고 필터를 건 뒤 data-ok를 달 때까지 자리만 보임. 주소(src)가 바뀌면 바로 data-ok를 떼어 옛 표시가 남지 않게 */
    var est = document.createElement('style'); est.textContent = 'iframe[data-pgemb]:not([data-ok]){visibility:hidden}iframe[data-pgemb][data-pgoff="1"]{visibility:hidden!important;pointer-events:none!important}';   /* 개별 페이지의 다른 탭 창(미리 띄움) = 숨김 · 누르지 못함, 탭을 누르면 표지만 바뀜(aside-lib pgFrames, 대표 261218) */ (document.head || document.documentElement).appendChild(est);
    try { new MutationObserver(function (L) { L.forEach(function (m) { var t = m.target; if (t && t.tagName === 'IFRAME' && t.hasAttribute('data-pgemb') && m.attributeName === 'src') t.removeAttribute('data-ok'); }); }).observe(document.documentElement, { attributes: true, attributeFilter: ['src'], subtree: true }); } catch (e) { /* 그대로 */ }
    var onF = function () { setTimeout(takeF, 0); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onF); else onF();
    window.addEventListener('storage', function (e) { if (e.key === PGF && e.newValue) takeF(); });   /* 이미 불러 둔 화면 = 다른 창의 저장 알림으로 받음 */
  }
  /* 좁은 꼴 표지 켜기(대표 261214): 화면 엔진의 narrow()는 처음 부를 때 html[data-narrow] 표지를 달고 창 크기를 지켜봄 — 아무 보기도 안 부르는 화면(카드 · 표)에서도 표지가 서게 시작할 때 한 번 부름 */
  (function () { var n = 0, boot = function () { var C; try { C = comp; } catch (e) { C = null; } if (C && typeof C.narrow === 'function') { try { C.narrow(); } catch (e) { /* 표지만 못 달 뿐 */ } return; } if (++n < 40) setTimeout(boot, 150); }; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); }); else setTimeout(boot, 0); })();
  window.hadaPage = { route: route, routeByMenu: routeByMenu, go: go, goF: goF, publish: publish, embSrc: embSrc, emb: EMB, pd: EMB ? pd : '', rules: EMB ? rules : [], pc: EMB ? PC : null };
})();
