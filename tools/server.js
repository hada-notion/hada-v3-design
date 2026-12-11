// 서버 모드(입구 전용) — 로그인 · 처음 설정 · me · 창구 부르기를 실제 서버(academy-management)에 붙임.
// 켜기: 주소에 ?srv=1 (이 브라우저에 기억), 끄기: ?srv=0(기억). 꺼져 있으면 window.hadaSrv = null → 입구는 시제품 그대로.
// 배포 주소(hada-notion.github.io)는 기본 켬(261208 대표 "깃허브에 배포한 것과 서버 일치") — 로컬 · 시험 도구는 기본 끔 그대로.
// 칸 · 문구 원본 = academy-management-v3 docs/화면-창구-연결.md. 키는 공개용(publishable) — 비밀값 아님.
// 화면(iframe, 같은 주소)은 parent.hadaSrv.call({op:…})로 부름.
window.hadaSrv = (function () {
  var FLAG = 'hada-v3-srv';
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('srv') === '1') localStorage.setItem(FLAG, '1');
    if (q.get('srv') === '0') localStorage.setItem(FLAG, '0');
    var f = localStorage.getItem(FLAG), dep = /(^|\.)hada-notion\.github\.io$/.test(location.hostname);
    if (f === '0' || (f !== '1' && !dep)) return null;
  } catch (e) { return null; }
  var BASE = 'https://twczhsxybkcvjkdfdxvs.supabase.co', KEY = 'sb_publishable_Ha19iV4Th5SNRkKZSNtLdw_QBjIHU49';
  var sb = null, ready = null;
  // 로그인 유지(261208 대표): 켜면 이 브라우저에 기억(localStorage), 끄면 브라우저를 닫으면 사라짐(sessionStorage). 기본 켬
  var KEEP = 'hada-v3-keep';
  function keepOn() { try { return localStorage.getItem(KEEP) !== '0'; } catch (e) { return true; } }
  var store = {
    getItem: function (k) { try { return sessionStorage.getItem(k) || localStorage.getItem(k); } catch (e) { return null; } },
    setItem: function (k, v) { try { var a = keepOn() ? localStorage : sessionStorage, b = a === localStorage ? sessionStorage : localStorage; a.setItem(k, v); b.removeItem(k); } catch (e) {} },
    removeItem: function (k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) {} },
  };
  function load() {
    if (!ready) ready = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js';
      s.onload = function () {
        sb = window.supabase.createClient(BASE, KEY, { auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: true, storageKey: 'hada-v3-auth', storage: store } });
        // 세션이 끝남(갱신 실패 · 다른 탭에서 로그아웃) → 입구가 로그인 화면으로
        sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_OUT') lost(); });
        res(sb);
      };
      s.onerror = function () { ready = null; rej(new Error('net')); };
      document.head.appendChild(s);
    });
    return ready;
  }
  // 로그인이 끊김(261208 대표 "로그인 끊기면 로그인 화면으로") — 입구(build-app)가 받아 로그인 화면을 띄움
  function lost() { try { window.dispatchEvent(new Event('hada-srv-lost')); } catch (e) {} }
  function j(r) { if (r.status === 401) lost(); return r.json().catch(function () { return { ok: false, why: '확인하지 못함' }; }); }
  // 구글에서 돌아온 주소의 거절 문구(초대 안 된 계정 등) — 읽고 주소에서 지움
  // keys: 지울 칸(code는 supabase-js가 세션으로 바꾼 뒤에만 지움)
  function takeUrlError(keys) {
    var h = new URLSearchParams(String(location.hash).replace(/^#/, '')), q = new URLSearchParams(location.search);
    var msg = q.get('error_description') || h.get('error_description');
    if (keys.some(function (k) { return q.has(k); }) || h.get('error_description')) {
      keys.forEach(function (k) { q.delete(k); });
      var qs = q.toString();
      history.replaceState(history.state, '', location.pathname + (qs ? '?' + qs : '') + (h.get('error_description') ? '' : location.hash));
    }
    return msg ? msg.replace(/\+/g, ' ') : '';
  }
  return {
    on: true,
    setupNeeded: function () { return fetch(BASE + '/functions/v1/academy-setup', { headers: { apikey: KEY } }).then(j).then(function (x) { return !!(x && x.ok && x.needed); }); },
    setup: function (body) { return fetch(BASE + '/functions/v1/academy-setup', { method: 'POST', headers: { apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(j); },
    // 구글 계정 고르기 화면을 늘 띄움(prompt=select_account, 261208 대표 "로그아웃 후 로그인할 때 계정 인증 절차가 없네") — 학원 공용 PC에서 앞 사람 구글 계정으로 바로 들어가지 않게
    login: function () { return load().then(function () { return sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } }); }); },
    // 세션 준비(돌아온 주소의 code 교환 포함) → 세션 또는 null
    session: function () {
      var err = takeUrlError(['error', 'error_code', 'error_description']);
      return load().then(function () { return sb.auth.getSession(); }).then(function (r) { takeUrlError(['code']); return { s: r.data.session, err: err }; }, function () { return { s: null, err: err || 'net' }; });
    },
    call: function (op) {
      return load().then(function () { return sb.auth.getSession(); }).then(function (r) {
        var s = r.data.session; if (!s) { lost(); return { ok: false, why: '로그인 정보 없음' }; }
        return fetch(BASE + '/functions/v1/academy-window', { method: 'POST', headers: { authorization: 'Bearer ' + s.access_token, apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify(op) }).then(j);
      }, function () { return { ok: false, why: 'net' }; });
    },
    // 탭으로 돌아올 때 세션 확인(만료면 supabase-js가 갱신, 못 하면 끊김)
    check: function () { return load().then(function () { return sb.auth.getSession(); }).then(function (r) { if (!r.data.session) lost(); }, function () {}); },
    keep: function (on) { if (on === undefined) return keepOn(); try { localStorage.setItem(KEEP, on ? '1' : '0'); } catch (e) {} return !!on; },
    logout: function () { return load().then(function () { return sb.auth.signOut(); }).catch(function () {}); },
  };
})();
