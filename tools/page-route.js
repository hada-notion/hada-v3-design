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
  /* 화면마다 자기 줄만 올릴 수 있어(학생 표는 재원생 · 신규문의 · 퇴원생 화면으로 나뉨) 화면(scope)별 조각으로 두고 합침 — 같은 id가 여러 조각에 있으면 가장 늦게 올린 쪽(분류가 바뀐 뒤의 화면) */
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
  window.hadaPage = { route: route, routeByMenu: routeByMenu, go: go, publish: publish };
})();
