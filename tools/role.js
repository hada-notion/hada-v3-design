/* 역할 한 곳(대표 261211 총괄 지시 "역할 한 값 + 그 값에서 파생") — build-app이 화면마다 · 입구에 같이 넣음(motion.js와 같은 길).
 * 모든 화면 · 입구는 역할을 이 길로만 읽는다: window.hadaRole.role() / scope() / perm(큰 메뉴, 칸) / hides(큰 메뉴, 칸).
 * 저장은 하나: 'hada-v3-role' = 원장 | 실장 | 강사 | 조교 (없거나 모르는 값이면 원장). 임시 — 서버 연결 때는 아래 me() 한 곳만 서버 권한(parent.hadaMe.role)으로 읽음.
 * 갈래 값은 이 값에서 계산: 범위 scope() = 강사 · 조교만 'mine', 나머지 'all' · 메뉴 보임 = perm()(설정 › 권한 표가 쓴 'hada-v3-perm'이 있으면 그 값, 없으면 기본 P0) · 원장 · 실장은 모두 수정.
 * 바꾸기: hadaRole.set('강사') — 같은 창은 'hada-role' 알림, 다른 창은 storage 알림으로 화면이 다시 그려짐.
 */
(function () {
  if (window.hadaRole) return;
  var KEY = 'hada-v3-role', PERM = 'hada-v3-perm', ROLES = ['원장', '실장', '강사', '조교'];
  function me() { try { var m = window.hadaMe, p = window; for (var i = 0; i < 6 && !m && p.parent && p.parent !== p; i++) { p = p.parent; m = p.hadaMe; } return m && m.role ? String(m.role) : ''; } catch (e) { return ''; } }   /* 끼운 화면(한 겹 더 안쪽)도 입구를 찾게 위로 올라감 */
  var rMemo = null;   /* 역할 = 한 작업 안에서 한 번(다이어트 A 261219 — 칸마다 불림, 작업이 끝나면 다시 읽음) */
  function role() { if (rMemo != null) return rMemo; rMemo = role0(); Promise.resolve().then(function () { rMemo = null; }); return rMemo; }
  function role0() { var r = me(); if (!r) { try { r = (localStorage.getItem(KEY) || '').trim(); } catch (e) { r = ''; } } return ROLES.indexOf(r) >= 0 ? r : '원장'; }
  function boss() { var r = role(); return r === '원장' || r === '실장'; }
  function scope() { return role() === '강사' || role() === '조교' ? 'mine' : 'all'; }
  function P0(g, n) { if (g === '매뉴얼') return n === '직원 초대' || n === '설정' || n === '배포 · 업데이트' ? 0 : 1; return g === '재무' || g === '설정' ? 0 : g === '직원' ? 1 : 2; }   /* 매뉴얼 = 상위 메뉴(대표 261214) — 강사에게도 보이고 원장 전용 글 3편(직원 초대 · 설정 · 배포)만 숨김 */   /* 설정 › 권한 표의 기본(강사 열) */
  var pRaw = null, pObj = null;
  function perm(g, n) {   /* 0 안 보임 · 1 보기 · 2 수정 */
    if (boss()) return 2;
    try { var raw = localStorage.getItem(PERM) || 'null'; if (raw !== pRaw) { pRaw = raw; pObj = JSON.parse(raw); } var o = pObj, v = o && o[g + '|' + n]; if (v != null) return Number(v); } catch (e) { pRaw = null; pObj = null; }   /* 권한 표 해석은 글이 바뀔 때만 */
    return P0(g, n);
  }
  function hides(g, n) { return perm(g, n) === 0; }
  function fire() { try { window.dispatchEvent(new Event('hada-role')); } catch (e) { /* 알림 못 보내도 저장은 됨 */ } }
  function set(r) { if (ROLES.indexOf(r) < 0) return; rMemo = null; try { localStorage.setItem(KEY, r); } catch (e) { /* 저장 못 하면 그대로 */ } fire(); }
  function setPerm(o) { try { localStorage.setItem(PERM, JSON.stringify(o || {})); } catch (e) { /* 그대로 */ } fire(); }   /* 설정 › 권한 표가 부름 */
  window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === PERM) fire(); });
  window.hadaRole = { ROLES: ROLES, role: role, boss: boss, scope: scope, perm: perm, hides: hides, set: set, setPerm: setPerm };
})();
