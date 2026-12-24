/* 지금 관 한 곳 — 원본 tools/branch.js 를 그대로 옮김. 모든 부품은 지금 관을 이 길로만 읽는다:
 *   BRANCH.cur() / isAll() / has() / list() / set(번호) / onChange(fn) / go(번호, 큰 메뉴, 메뉴, id)
 * 저장은 하나: 'hada-v3-branch' = '0' | '1' | …(관 번호) 또는 'all'(전체 관). 없으면 cur() = 첫 운영 관.
 * list() = 서버가 준 관 순서 그대로(로그인 답 me 의 관 목록 — window.hadaMe.branches) [{ i, name, closed }]. 전체 관 줄은 넣지 않음.
 * 바뀌면 'hada-branch' 알림. 지금 관은 창마다 따로 — 저장된 값은 처음 열 때만 읽음(다른 창에서 관을 바꿔도 이 창에서 적던 것이 다른 관에 저장되지 않게).
 * 걷은 것: 예시 길 관 목록(원본 list() 의 기기 저장 'hada-v3-screen-brhomestd' 읽기 · 그 기억 lsRaw/lsOut) · 끼운 화면이 위 창을 찾아 올라가던 고리(V4는 창 하나).
 */
const KEY = 'hada-v3-branch';
var mine;   /* 이 창의 관(고른 적 없으면 null) */
function raw() { if (mine === undefined) try { mine = localStorage.getItem(KEY); } catch (e) { mine = null; } return mine; }
function keep(v) { mine = v; try { localStorage.setItem(KEY, v); } catch (e) { /* 저장 못 해도 이 창에서는 바뀜 */ } }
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
  if (f !== r && !fixing) { fixing = true; keep(f); fire(); fixing = false; }
  if (f === 'all') return -1; var n = parseInt(f, 10); return isFinite(n) && n >= 0 ? n : 0;
}
function isAll() { return cur() === -1; }
function list() { try { var m = window.hadaMe, B = m && m.branches; if (!B || !B.length) return []; return B.map(function (b, i) { return { i: i, name: String(b.name), closed: false }; }); } catch (e) { return []; } }
function fire() { try { window.dispatchEvent(new Event('hada-branch')); } catch (e) { /* 알림 못 보내도 저장은 됨 */ } }
function set(v) {
  var s = v === -1 || v === 'all' ? 'all' : String(parseInt(v, 10));
  if (s === 'NaN') return;
  if (raw() === s) return;
  keep(s); fire();
}
function onChange(fn) { if (typeof fn !== 'function') return function () {}; var h = function () { fn(cur()); }; window.addEventListener('hada-branch', h); return function () { window.removeEventListener('hada-branch', h); }; }
function go(i, g, n, id) {   /* 관 바꾸고 그 관의 큰 메뉴/메뉴(/줄)로 — 주소와 같은 꼴 #/큰메뉴/메뉴?id= */
  set(i);
  if (!g) return;
  try { window.location.hash = '#/' + encodeURIComponent(g) + (n ? '/' + encodeURIComponent(n) : '') + (id ? (String(id).indexOf('=') >= 0 ? '?' + id : '?id=' + encodeURIComponent(id)) : ''); } catch (e) { /* 이동 못 하면 관만 바뀜 */ }
}
export const BRANCH = { cur: cur, isAll: isAll, has: has, list: list, set: set, onChange: onChange, go: go, fire: fire };
