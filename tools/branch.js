/* 지금 관 한 곳(대표 261211 총괄 지시 '관 전체' 협조) — build-app이 화면마다 · 입구에 같이 넣음(role.js · motion.js와 같은 길).
 * 모든 화면 · 입구는 지금 관을 이 길로만 읽는다: window.hadaBranch.cur() / isAll() / list() / set(번호) / onChange(fn) / go(번호, 큰 메뉴, 메뉴, id).
 * 저장은 하나: 'hada-v3-branch' = '0' | '1' | …(관 번호, 화면 틀의 state.cur와 같은 번호) 또는 'all'(전체 관). 없으면 cur() = 0(틀의 기본과 같음, 있을 때만 틀이 따라감).
 * list() = 홈 › 관 현황 저장('hada-v3-screen-brhomestd', 관 목록 원본 — 설정이 관 표를 없앰, 줄 순서 = 관 번호)의 관 줄 [{ i, name, closed }] — 전체 관 줄은 넣지 않음. 휴관 = 상태에 '휴관'이 든 줄.
 * 바뀌면 같은 창은 'hada-branch' 알림, 다른 창(화면 틀)은 storage 알림으로 같은 알림이 다시 발생. 서버 연결 때는 이 파일의 저장 읽기 · 쓰기와 list() 한 곳만 바뀜.
 */
(function () {
  if (window.hadaBranch) return;
  var KEY = 'hada-v3-branch';
  function raw() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function has() { return raw() != null; }
  /* 저장된 값이 목록에 없거나 휴관 관이면 첫 운영 관(없으면 0)으로 되돌려 저장하고 알림 한 번 — 사라진 관 번호에 갇혀 빈 화면이 되지 않게. 'all'은 운영 관이 둘 이상일 때만 유효. 목록을 모르면(비어 있으면) 그대로 */
  function fix(r) {
    var L = list(); if (!L.length) return r;
    var open = L.filter(function (b) { return !b.closed; }), first = open.length ? open[0].i : 0;
    if (r === 'all') return open.length > 1 ? 'all' : String(first);
    var n = parseInt(r, 10);
    if (!isFinite(n) || n < 0) return String(first);
    return open.some(function (b) { return b.i === n; }) ? r : String(first);
  }
  var fixing = false;
  function cur() {
    var r = raw();
    if (r == null) { var L = list(), f0 = fix('0'); return L.length ? parseInt(f0, 10) : 0; }   /* 저장 없음: 기본 = 첫 운영 관(저장은 안 함 — 고른 적이 없으므로) */
    var f = fix(r);
    if (f !== r && !fixing) { fixing = true; try { localStorage.setItem(KEY, f); } catch (e) { /* 저장 못 해도 읽는 값은 고쳐서 */ } fire(); fixing = false; }
    if (f === 'all') return -1; var n = parseInt(f, 10); return isFinite(n) && n >= 0 ? n : 0;
  }
  function isAll() { return cur() === -1; }
  var lsRaw = null, lsOut = [];   /* 관 목록 해석 기억(다이어트 A 261219) — 저장 글이 같으면 다시 해석하지 않음(칸마다 불려 그리기 한 번에 수만 번) */
  /* 서버 길(입구 로그인 hadaMe.branches): 관 목록 = 서버가 준 관 순서 그대로 — 입구 관 카드 번호(build-app BRS) · 화면 틀 관 이름(frBrNames0) · 표 관 거르기(brOk)가 모두 이 한 목록. 입구는 이 창, 화면은 위 창(끼운 화면은 한 겹 더) */
  function srvList() { try { var m = window.hadaMe, p = window; for (var i = 0; i < 6 && !m && p.parent && p.parent !== p; i++) { p = p.parent; m = p.hadaMe; } var B = m && m.branches; if (!B || !B.length) return null; return B.map(function (b, i) { return { i: i, name: String(b.name), closed: false }; }); } catch (e) { return null; } }
  function list() {
    var sv = srvList(); if (sv) return sv;
    var raw = null; try { raw = localStorage.getItem('hada-v3-screen-brhomestd'); } catch (e) { raw = null; }
    if (raw !== lsRaw) {
      var out = [];
      try {
        var o = JSON.parse(raw || 'null'), s = (o || {}).s || {}, a = ((s.lx || {}).add) || s.add || [];
        (Array.isArray(a) ? a : []).forEach(function (x) { if (x && x.name) out.push({ i: out.length, name: String(x.c0 || x.name), closed: /휴관/.test(String(x.status || '')) }); });
      } catch (e) { /* 저장이 없으면 빈 목록 */ }
      lsRaw = raw; lsOut = out;
    }
    return lsOut.map(function (x) { return { i: x.i, name: x.name, closed: x.closed }; });   /* 부르는 쪽이 고쳐도 기억은 그대로(새 사본) */
  }
  function fire() { try { window.dispatchEvent(new Event('hada-branch')); } catch (e) { /* 알림 못 보내도 저장은 됨 */ } }
  function set(v) {
    var s = v === -1 || v === 'all' ? 'all' : String(parseInt(v, 10));
    if (s === 'NaN') return;
    if (raw() === s) return;
    try { localStorage.setItem(KEY, s); } catch (e) { /* 저장 못 하면 그대로 */ }
    fire();
  }
  function onChange(fn) { if (typeof fn !== 'function') return function () {}; var h = function () { fn(cur()); }; window.addEventListener('hada-branch', h); return function () { window.removeEventListener('hada-branch', h); }; }
  function go(i, g, n, id) {   /* 관 바꾸고 그 관의 큰 메뉴/메뉴(/줄)로 — 입구 주소와 같은 꼴 #/큰메뉴/메뉴?id= · id에 'sc=값' 같은 주소 글(= 포함)을 주면 그대로 ? 뒤에 붙임(예 'sc=' + encodeURIComponent('미납')) */
    set(i);
    if (!g) return;
    var w = window.parent && window.parent !== window ? window.parent : window;
    try { w.location.hash = '#/' + encodeURIComponent(g) + (n ? '/' + encodeURIComponent(n) : '') + (id ? (String(id).indexOf('=') >= 0 ? '?' + id : '?id=' + encodeURIComponent(id)) : ''); } catch (e) { /* 이동 못 하면 관만 바뀜 */ }
  }
  window.addEventListener('storage', function (e) { if (e.key === KEY) fire(); });
  window.hadaBranch = { cur: cur, isAll: isAll, has: has, list: list, set: set, onChange: onChange, go: go };
})();
