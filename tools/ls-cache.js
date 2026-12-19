/* 저장소 읽기 캐시(코드 다이어트 A, 261219): 한 번의 그리기(지금 도는 작업) 동안 같은 열쇠를 여러 번 읽으면 처음 한 번만 실제로 읽음.
   점검: 통합일정 다시 그리기 2번에 localStorage 읽기 12만 번 · 8MB 해석(관 목록 · 내 이름 · 보기 설정이 칸마다 읽음).
   안전: 기억은 지금 작업이 끝나면(마이크로태스크) 비움 — 다른 화면(프레임)이 쓴 값을 다음 작업에서 늘 새로 읽음. 이 문서가 쓰거나 지우면 그 열쇠를 바로 잊음.
   화면 · 입구 · 껍데기 head 맨 앞에 실림(build-app LS_CACHE) — 그 뒤의 모든 getItem · setItem이 이 길을 지남. */
(function () {
  if (typeof Storage === 'undefined' || window.__hadaLsCache) return; window.__hadaLsCache = 1;
  var P = Storage.prototype, G = P.getItem, S = P.setItem, R = P.removeItem, C = P.clear, M = typeof WeakMap === 'function' ? new WeakMap() : null, due = false;
  var all = []; function memo(s) { var x = M.get(s); if (!x) { x = new Map(); M.set(s, x); all.push(x); } return x; }
  function later() { if (due) return; due = true; (typeof queueMicrotask === 'function' ? queueMicrotask : function (f) { Promise.resolve().then(f); })(function () { due = false; for (var i = 0; i < all.length; i++) all[i].clear(); }); }
  if (!M) return;
  P.getItem = function (k) { var x = memo(this), key = String(k); if (x.has(key)) return x.get(key); var v = G.call(this, key); x.set(key, v); later(); return v; };
  P.setItem = function (k, v) { var x = memo(this), key = String(k); x.delete(key); try { return S.call(this, key, v); } finally { x.delete(key); } };
  P.removeItem = function (k) { var x = memo(this), key = String(k); x.delete(key); try { return R.call(this, key); } finally { x.delete(key); } };
  P.clear = function () { memo(this).clear(); return C.call(this); };
})();
