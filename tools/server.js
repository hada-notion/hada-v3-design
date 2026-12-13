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
    if (!window.__HADA_SRV_FORCE && (f === '0' || (f !== '1' && !dep))) return null;   // __HADA_SRV_FORCE = 서버 연결 확인 페이지(docs/server-check.html)가 기억 없이 켬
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
        sb = window.supabase.createClient(BASE, KEY, { auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: true, storageKey: 'hada-v3-auth', storage: store }, realtime: { heartbeatIntervalMs: 20000 } });   // 실시간 연결은 1분 안에 끊기므로 heartbeat 20초(서버 15~25초 요구)
        // 세션이 완료(갱신 실패 · 다른 탭에서 로그아웃) → 입구가 로그인 화면으로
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

  // ── 실시간(읽기 전용): 비공개 통로 slice:<관 id>:<로그인 id> 를 관마다 구독 → 바뀜 알림이 오면 window 'hada-srv-change'(detail = {t,id,c,by,by_user,seq}) ──
  // 알림에는 값이 없음(refetch:true) → 받은 화면이 그 표를 다시 읽는다. 첫 입장 MissingPartition 같은 일시 오류는 잠시 뒤 다시 입장(최대 6번). 같은 알림은 seq로 한 번만.
  // 상태는 window 'hada-srv-live'(detail = {state:'off'|'connecting'|'on'|'retry'|'fail', n:입장한 통로 수, of:전체})로 알림. 서버는 바꾸지 않음 — 구독만.
  var L = { ch: {}, seen: {}, on: 0, of: 0, state: 'off', gen: 0, tm: {}, log: [] };
  function lstate(st) { L.state = st; try { window.dispatchEvent(new CustomEvent('hada-srv-live', { detail: { state: st, n: L.on, of: L.of, err: L.err || '' } })); } catch (e) {} }
  function lstop() {
    L.gen++; Object.keys(L.tm).forEach(function (k) { clearTimeout(L.tm[k]); }); L.tm = {};
    Object.keys(L.ch).forEach(function (k) { try { sb.removeChannel(L.ch[k]); } catch (e) {} }); L.ch = {}; L.seen = {}; L.on = 0; L.of = 0; lstate('off');
  }
  function lopen(topic, gen, tries) {
    if (gen !== L.gen) return;
    var ch = sb.channel(topic, { config: { private: true } }), done = false, dead = false;
    ch.on('broadcast', { event: 'change' }, function (m) {
      var p = (m && m.payload) || {}, k = topic + '|' + p.seq;
      if (p.seq != null) { if (L.seen[k]) return; L.seen[k] = 1; }
      try { window.dispatchEvent(new CustomEvent('hada-srv-change', { detail: p })); } catch (e) {}
    });
    L.ch[topic] = ch;
    ch.subscribe(function (st, err) {
      if (gen !== L.gen || dead) return;   // 이 시도가 이미 끝났으면(removeChannel이 부르는 CLOSED 포함) 무시 — 재입장이 겹쳐 도는 것을 막음
      if (st === 'SUBSCRIBED') { if (!done) { done = true; L.on++; } L.err = ''; lstate(L.on >= L.of ? 'on' : 'connecting'); return; }
      if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') {
        dead = true; if (done) { done = false; L.on = Math.max(0, L.on - 1); }
        L.err = st + (err && err.message ? ' · ' + err.message : '');
        try { sb.removeChannel(ch); } catch (e) {} if (L.ch[topic] === ch) delete L.ch[topic];
        if (tries >= 6) { lstate('fail'); return; }
        lstate('retry'); clearTimeout(L.tm[topic]);
        L.tm[topic] = setTimeout(function () { lopen(topic, gen, tries + 1); }, Math.min(1500 * (tries + 1), 10000));
      }
    });
  }
  function lstart(me) {
    return load().then(function () { return sb.auth.getSession(); }).then(function (r) {
      var s = r.data.session; if (!s || !me || !(me.branchIds || []).length) return false;
      lstop(); var gen = L.gen; L.of = me.branchIds.length; lstate('connecting');
      try { sb.realtime.setAuth(s.access_token); } catch (e) {}   // 비공개 통로는 로그인 토큰이 필요 — 명시로 설정
      me.branchIds.forEach(function (b) { lopen('slice:' + b + ':' + s.user.id, gen, 0); });
      return true;
    }, function () { lstate('fail'); return false; });
  }
  // ── 접속자 표시(프레즌스, 판 66): 통로 presence:<관 id>:<표 이름>(비공개). 표시용 — 저장·권한 판단에는 쓰지 않음(저장은 edit 기대값 비교).
  // join(관id, 표, 나{name,color}) → 입장 · set(표,{row,col,mode:'select'|'edit'}) → 내 위치 알림(track) · clear(표) → untrack · leave(표) · stop().
  // 바뀌면 window 'hada-srv-presence'(detail = {table, branch, state, peers:[{key,name,color,mode,row,col,at,me}]}). 읽기 권한 없는 표는 서버가 거절 → state 'denied'.
  var P = { ch: {}, who: {}, pos: {}, gen: 0 };
  function pkey(b, t) { return b + '|' + t; }
  function pfire(b, t, st, ch) {
    var peers = [];
    try { var ps = ch ? ch.presenceState() : {}; Object.keys(ps).forEach(function (k) { var v = (ps[k] || [])[0] || {}; peers.push({ key: k, name: v.name || '', role: v.role || '', where: v.where || '', color: v.color || '', mode: v.mode || 'select', row: v.row == null ? '' : v.row, col: v.col || '', at: v.at || 0, me: k === P.me }); }); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('hada-srv-presence', { detail: { table: t, branch: b, state: st, peers: peers } })); } catch (e) {}
  }
  function pjoin(b, t, who, tries) {
    var k = pkey(b, t), gen = P.gen; tries = tries || 0; if (who) P.who[k] = Object.assign(P.who[k] || {}, who);
    if (P.ch[k]) return;
    sb.auth.getSession().then(function (r) {
      var s = r.data.session; if (!s || gen !== P.gen || P.ch[k]) return;
      P.me = s.user.id; try { sb.realtime.setAuth(s.access_token); } catch (e) {}
      var ch = sb.channel('presence:' + b + ':' + t, { config: { private: true, presence: { key: s.user.id } } }), dead = false;
      ch.on('presence', { event: 'sync' }, function () { pfire(b, t, 'on', ch); });
      P.ch[k] = ch;
      ch.subscribe(function (st, err) {
        if (gen !== P.gen || dead) return;
        if (st === 'SUBSCRIBED') { var w = P.who[k] || {}, o = P.pos[k] || {}; ch.track({ name: w.name || '', role: w.role || '', where: P.where || '', color: w.color || '', mode: o.mode || 'select', row: o.row == null ? '' : o.row, col: o.col || '', at: Date.now() }); pfire(b, t, 'on', ch); return; }
        if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') {
          dead = true; try { sb.removeChannel(ch); } catch (e) {} if (P.ch[k] === ch) delete P.ch[k];
          if (tries >= 3) { pfire(b, t, 'denied', null); return; }
          pfire(b, t, 'retry', null); setTimeout(function () { pjoin(b, t, null, tries + 1); }, 1500 * (tries + 1));
        }
      });
    });
  }
  function pset(b, t, o) { var k = pkey(b, t), ch = P.ch[k]; P.pos[k] = o || {}; if (!ch) return; var w = P.who[k] || {}; try { ch.track({ name: w.name || '', role: w.role || '', where: P.where || '', color: w.color || '', mode: (o && o.mode) || 'select', row: o && o.row != null ? o.row : '', col: (o && o.col) || '', at: Date.now() }); } catch (e) {} }
  function pclear(b, t) { var k = pkey(b, t); delete P.pos[k]; if (P.ch[k]) { try { P.ch[k].untrack(); } catch (e) {} } }
  function pleave(b, t) { var k = pkey(b, t); delete P.pos[k]; delete P.who[k]; if (P.ch[k]) { try { P.ch[k].untrack(); sb.removeChannel(P.ch[k]); } catch (e) {} delete P.ch[k]; } }
  function pwhere(w) { P.where = String(w || ''); Object.keys(P.ch).forEach(function (k) { var i = k.indexOf('|'); pset(k.slice(0, i), k.slice(i + 1), P.pos[k]); }); }
  function pstop() { P.gen++; Object.keys(P.ch).forEach(function (k) { try { sb.removeChannel(P.ch[k]); } catch (e) {} }); P.ch = {}; P.pos = {}; P.who = {}; }
  return {
    on: true,
    presence: { join: function (b, t, who) { return load().then(function () { pjoin(b, t, who); }); }, set: pset, clear: pclear, leave: pleave, where: pwhere, stop: pstop },
    live: { start: lstart, stop: lstop, state: function () { return { state: L.state, n: L.on, of: L.of, err: L.err || '' }; } },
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
