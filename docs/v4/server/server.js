// 서버 연결 한 곳 — 로그인(구글) · 처음 설정 · me · 창구 부르기.
// 원본 tools/server.js 를 그대로 옮김(값 · 이름 · 순서 같음). 걷은 것: 예시 길 판정(V4는 서버 길 하나) · 옛 화면용 옵션 저장 거울 · 실시간 알림(live) — 그것을 쓰는 화면 부품을 붙일 때 원본에서 다시 가져옴.
// 칸 · 문구 원본 = 서버 저장소 docs/화면-창구-연결.md. 키는 공개용(publishable) — 비밀값 아님.
// 쓰는 법: import { SRV } from "./server.js?v=fabfdf4e" — SRV.login() · session() · call({op:…}) · logout() · keep() · check() · setupNeeded() · setup()
import { SERVER } from "./address.mjs?v=fabfdf4e";
import { reads } from "./reads.mjs?v=fabfdf4e";
export const SRV = (function () {
  var BASE = SERVER.url, REGION = SERVER.region, KEY = SERVER.key;
  /* REGION = 그 DB가 있는 지역(BASE · KEY 와 함께 바뀜). 창구를 DB 옆에서 돌림 — 비우면 부른 사람과 가까운 곳에서 돎. 머리글(x-region)은 CORS 에서 막혀 주소에 붙임 */
  function fn(name) { return BASE + '/functions/v1/' + name + (REGION ? '?forceFunctionRegion=' + REGION : ''); }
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
        // 세션이 완료(갱신 실패 · 다른 탭에서 로그아웃) → 입구가 로그인 화면으로
        sb.auth.onAuthStateChange(function (ev) { if (ev === 'SIGNED_OUT') lost(); });
        res(sb);
      };
      s.onerror = function () { ready = null; rej(new Error('net')); };
      document.head.appendChild(s);
    });
    return ready;
  }
  // 로그인이 끊김(261208 대표 "로그인 끊기면 로그인 화면으로") — 입구가 받아 로그인 화면을 띄움
  function lost() { try { window.dispatchEvent(new Event('hada-srv-lost')); } catch (e) {} }
  // 무엇이 바뀌었음(답의 seq = 알림 번호는 저장한 답에만 있음) — 왼쪽 메뉴의 숫자 배지가 받아 다시 셈
  function wrote() { try { window.dispatchEvent(new Event('hada-srv-wrote')); } catch (e) {} }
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

  /* 직원끼리 주고받는 통로: see(지금 모두 { 로그인 id: [값] }, 내 로그인 id) 접속한 사람 · hear(값 — by = 보낸 로그인 id, 들어가면 null) 지나가는 말. 같은 이름의 통로는 하나를 같이 씀 · 끊기면 세 번까지 다시 들어감(볼 권한이 없는 통로는 서버가 거절 — 조용히 빈 채로)
     say(값) = 내 접속 값(서버가 30초에 다섯 번까지만 받아 네 번이 넘으면 마지막 값을 모았다 보냄) · send(값) = 말 한 번(내 다른 창에는 안 들림) */
  var ROOMS = {}, SPAN = 30000, SAYS = 4;
  function open(topic) {
    var h = { users: [], last: null, on: false, off: false, ch: null, me: '', at: [], wait: 0 };
    function see(all) { h.users.forEach(function (u) { if (u.see) u.see(all, h.me); }); }
    h.say = function () {
      if (!h.on || !h.last || h.wait) return; var now = Date.now(); h.at = h.at.filter(function (t) { return t > now - SPAN; });
      if (h.at.length < SAYS) { h.at.push(now); h.ch.track(h.last); } else h.wait = setTimeout(function () { h.wait = 0; h.say(); }, h.at[0] + SPAN - now);
    };
    function join(tries) {
      load().then(function () { return sb.auth.getSession(); }).then(function (r) {
        var s = r.data.session; if (h.off || !s) return;
        sb.realtime.setAuth(s.access_token); h.me = s.user.id;
        var c = h.ch = sb.channel(topic, { config: { private: true, presence: { key: h.me } } });
        c.on('presence', { event: 'sync' }, function () { if (c === h.ch) see(c.presenceState()); });
        c.on('broadcast', { event: 'spot' }, function (m) { if (c === h.ch && m.payload && m.payload.by !== h.me) h.users.forEach(function (u) { if (u.hear) u.hear(m.payload); }); });
        c.subscribe(function (st) {
          if (h.off || c !== h.ch) return;
          if (st === 'SUBSCRIBED') { h.on = true; tries = 0; h.at = []; h.say(); h.users.forEach(function (u) { if (u.hear) u.hear(null); }); return; }
          h.on = false; h.ch = null; sb.removeChannel(c); see({}); if (tries < 3) setTimeout(function () { if (!h.off) join(tries + 1); }, 1500 * (tries + 1));
        });
      }).catch(function () {});
    }
    h.start = function () { join(0); };
    return h;
  }
  function room(topic, see, hear) {
    var h = ROOMS[topic], u = { see: see, hear: hear }, fresh = !h; if (fresh) h = ROOMS[topic] = open(topic); h.users.push(u);
    if (fresh) h.start(); else if (h.on) setTimeout(function () { if (h.on && h.users.indexOf(u) >= 0) { if (see) see(h.ch.presenceState(), h.me); if (hear) hear(null); } });
    return {
      say: function (o) { h.last = o; h.say(); },
      send: function (o) { if (h.on) h.ch.send({ type: 'broadcast', event: 'spot', payload: Object.assign({ by: h.me }, o) }); },
      stop: function () { h.users = h.users.filter(function (x) { return x !== u; }); if (h.users.length) return; delete ROOMS[topic]; h.off = true; h.on = false; clearTimeout(h.wait); if (h.ch) sb.removeChannel(h.ch); },
    };
  }
  // 창구에 한 번 보내기
  function post(op) {
    return load().then(function () { return sb.auth.getSession(); }).then(function (r) {
      var s = r.data.session; if (!s) { lost(); return { ok: false, why: '로그인 정보 없음' }; }
      return fetch(fn('academy-window'), { method: 'POST', headers: { authorization: 'Bearer ' + s.access_token, apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify(op) }).then(j).then(function (x) { if (x && x.ok && x.seq != null) wrote(); return x; });
    }, function () { return { ok: false, why: 'net' }; });
  }
  var READS = reads(post, function () { window.dispatchEvent(new Event('hada-fresh')); });   /* 뒤에서 다시 읽은 목록이 달라짐 → 보고 있는 화면이 다시 그림 */

  var API = {
    room: room,
    setupNeeded: function () { return fetch(fn('academy-setup'), { headers: { apikey: KEY } }).then(j).then(function (x) { return !!(x && x.ok && x.needed); }); },
    setup: function (body) { return fetch(fn('academy-setup'), { method: 'POST', headers: { apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify(body) }).then(j); },
    // 구글 계정 고르기 화면을 늘 띄움(prompt=select_account, 261208 대표 "로그아웃 후 로그인할 때 계정 인증 절차가 없네") — 학원 공용 PC에서 앞 사람 구글 계정으로 바로 들어가지 않게
    login: function () { return load().then(function () { return sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } }); }); },
    // 세션 준비(돌아온 주소의 code 교환 포함) → 세션 또는 null
    session: function () {
      var err = takeUrlError(['error', 'error_code', 'error_description']);
      return load().then(function () { return sb.auth.getSession(); }).then(function (r) { takeUrlError(['code']); return { s: r.data.session, err: err }; }, function () { return { s: null, err: err || 'net' }; });
    },
    call: function (op) { if (READS.is(op)) { if (API.seen) API.seen(op); return READS.read(op); } if (READS.quiet(op)) return post(op); READS.stir(op); return post(op).finally(function () { READS.stir(op); }); },   /* 읽기는 모아서(reads.mjs) · 저장은 바로 */
    // 탭으로 돌아올 때 세션 확인(만료면 supabase-js가 갱신, 못 하면 끊김)
    check: function () { return load().then(function () { return sb.auth.getSession(); }).then(function (r) { if (!r.data.session) lost(); }, function () {}); },
    keep: function (on) { if (on === undefined) return keepOn(); try { localStorage.setItem(KEEP, on ? '1' : '0'); } catch (e) {} return !!on; },
    logout: function () { READS.stir(); return load().then(function () { return sb.auth.signOut(); }).catch(function () {}); },
  };
  return API;
})();
