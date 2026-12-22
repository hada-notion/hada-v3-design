// 서버 모드(입구 전용) — 로그인 · 처음 설정 · me · 창구 부르기를 실제 서버(academy-management)에 붙임.
// 켜기: 주소에 ?srv=1 (이 브라우저에 기억), 끄기: ?srv=0(기억) — 판정은 window.hadaMode(tools/demo-seed.js 머리) 한 곳. 꺼져 있으면 window.hadaSrv = null → 입구는 시제품 그대로.
// 배포 주소(hada-notion.github.io)는 기본 켬(261208 대표 "깃허브에 배포한 것과 서버 일치") — 로컬 · 시험 도구는 기본 끔 그대로.
// 칸 · 문구 원본 = academy-management-v3 docs/화면-창구-연결.md. 키는 공개용(publishable) — 비밀값 아님.
// 화면(iframe, 같은 주소)은 parent.hadaSrv.call({op:…})로 부름.
window.hadaSrv = (function () {
  // 켤지 말지는 데이터 길 한 곳(tools/demo-seed.js 머리 window.hadaMode)이 정함 — 여기서는 주소 · 저장을 다시 읽지 않음
  if (!window.__HADA_SRV_FORCE && !(window.hadaMode && window.hadaMode.srv)) {
    // 서버 길에서 받아 둔 옵션 사본(hada-v3-opt 의 srv 표지 — 아래 '옵션' 구역)이 남아 있으면 걷음 → 예시 길은 예시 처음 값 · 자기 저장으로
    try { var o0 = JSON.parse(localStorage.getItem('hada-v3-opt') || 'null'); if (o0 && o0.srv) { delete o0.srv; delete o0.opt; localStorage.setItem('hada-v3-opt', JSON.stringify(o0)); } } catch (e) {}
    return null;
  }   // __HADA_SRV_FORCE = 서버 연결 확인 페이지(docs/server-check.html)가 기억 없이 켬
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
  var API = {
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
  // ── 옵션(서버 길 고침 판 2): 서버 옵션 항목(보기 '옵션항목' — 표 option_items: 목록 · 값 · 순서 · 사용 · 색)이 화면 옵션의 원본 ──
  //   읽기: 로그인(me) 바로 뒤 · 옵션 줄 바뀜 알림 · 저장 뒤에 읽어, 화면들이 읽는 공용 옵션 저장 hada-v3-opt.opt[화면 목록 이름] 에 같은 꼴 [{ n, c, on, p, id }] 로 놓음(순서 = 서버 순서, srv 표지)
  //     → 고르기 목록 · 필터 · 칩 색 · 정렬(코어 optRows · optRank · optColOf)이 화면 코드 그대로 서버 값을 읽음. 서버에 색이 빈 값 = 화면 처음 값 색으로 보이기만(서버에 쓰지 않음)
  //   쓰기: API.opt.save(목록 이름, [{ id, n, c, on }…]) — 서버 줄과 견줘 이름(edit name) · 새 값(create) · 사용(edit in_use) · 색(edit color) · 순서(edit ord)만 보냄. 지우기는 창구가 받지 않음(사용 중지)
  //     다른 화면이 공용 저장에 바로 쓴 것(고르기 줄 끌기 · 칩 색 바꾸기 — 코어 optPut)은 storage 알림으로 받아 같은 save 로 보냄
  //   목록 코드 ↔ 화면 목록 이름 · 처음 값 색 = 아래 생성 구역(원본 tools/menus/settings/opt-meta.cjs ITEMS · opt-spec.cjs — gen-optd.cjs 가 덮음, 손으로 고치지 않음)
  /* ▼생성:optsrv */
  var OPT_SRV = {"inquiry_source":{"n":"문의 경로","c":{"전화":"파랑","방문":"초록","신청서":"주황","지인소개":"보라","블로그":"분홍","인스타그램":"빨강","간판·전단":"노랑","기타":"회색"}},"consult_method":{"n":"상담 방식","c":{"방문":"파랑","전화":"초록","문자":"주황"}},"consult_step":{"n":"상담 단계","c":{"전화상담":"노랑","방문상담":"초록","오리엔테이션":"보라"}},"consult_regular":{"n":"정규상담 세부","c":{"학생 상담":"파랑","학부모 상담":"주황"}},"memo_kind":{"n":"학생 메모 구분","c":{"학습":"파랑","생활":"초록","연락":"주황","행정":"보라"}},"makeup_reason":{"n":"보강 사유","c":{"결석":"파랑","병결":"초록","가족 행사":"주황","학교 행사":"보라","기타":"분홍"}},"publisher":{"n":"출판사","c":{}},"withdraw_reason":{"n":"수강 종료 사유","c":{"이사":"파랑","학교 · 학원 변경":"초록","진학 · 졸업":"보라","비용":"주황","학습 성과 만족":"분홍","시간 · 일정":"노랑","기타":"회색"}},"book_type":{"n":"교재 유형","c":{"교과서":"파랑","내신":"초록","문제집":"주황","개념서":"보라","모의고사":"분홍"}},"log_kind":{"n":"운영 기록 종류","c":{"공지":"주황","인수인계":"파랑","회의록":"보라","홍보":"초록","기타":"회색"}},"event_kind_academy":{"n":"학원 일정 종류","c":{"학원 행사":"파랑","학원 휴원":"빨강","테스트":"보라"}},"event_kind_work":{"n":"업무 일정 종류","c":{"직원 회의":"노랑"}},"school_level":{"n":"학교 구분","c":{"초등학교":"초록","중학교":"파랑","고등학교":"보라"}},"material_kind":{"n":"자료 구분","c":{"운영 자료":"파랑","학습 자료":"초록"}},"school_event_kind":{"n":"학사일정 구분","c":{"시험":"빨강","방학":"초록","학교 행사":"파랑","학교 휴업":"회색"}},"exam_round":{"n":"시험 회차","c":{"1학기 중간고사":"파랑","1학기 기말고사":"초록","2학기 중간고사":"주황","2학기 기말고사":"보라","3월 모의고사":"분홍","6월 모의고사":"노랑","9월 모의고사":"빨강","수능":"갈색"}},"send_kind":{"n":"발송 종류","c":{"수강료 안내":"보라","보고서 계열":"파랑","월간 일정 안내":"주황","기타":"회색"}},"report_kind":{"n":"보고서 종류","c":{"일일":"파랑","주간":"초록","월간":"주황","수료":"보라"}}};
  /* ▲생성:optsrv */
  var O = { rows: null, view: {}, q: 0, chain: null, busy: 0 }, OK = 'hada-v3-opt';
  function oKey(name) { for (var k in OPT_SRV) if (OPT_SRV[k].n === name) return k; return ''; }
  function oCell(x, k) { var c = (x.cells || {})[k]; return c ? c : { v: null }; }
  function oNorm(s) { return String(s == null ? '' : s).replace(/\s+/g, ''); }
  // 학원 추가 색: 서버 색 칸 값 = 그 색 줄 id → 화면 색 이름(목록 color 의 값)
  function oClrName(v) { if (!v || !/^[0-9a-f-]{36}$/.test(v)) return v || ''; var m = (O.rows || []).filter(function (x) { return x.row === v; })[0]; return m ? String(oCell(m, '값').v || '') : ''; }
  function oClrCode(n) { if (!n) return null; var m = (O.rows || []).filter(function (x) { return oCell(x, '목록').v === 'color' && oCell(x, '값').v === n; })[0]; return m ? m.row : n; }
  // 서버 줄 → 그 목록의 화면 줄(순서 · 이름 순). c = 보이는 색(서버 색, 비면 화면 처음 값 색) · c0 = 서버 색 그대로
  function oList(key) {
    var D = OPT_SRV[key] || { c: {} }, dc = {}; Object.keys(D.c || {}).forEach(function (n) { dc[oNorm(n)] = D.c[n]; });
    return (O.rows || []).filter(function (x) { return oCell(x, '목록').v === key; }).map(function (x) {
      var n = String(oCell(x, '값').v || ''), c0 = oClrName(oCell(x, '색').v);
      return { id: x.row, n: n, c: c0 || dc[oNorm(n)] || '', c0: c0, on: String(oCell(x, '사용').v) !== 'false', o: Number(oCell(x, '순서').v) || 0, x: x };
    }).sort(function (a, b) { return a.o - b.o || (a.n < b.n ? -1 : a.n > b.n ? 1 : 0); });
  }
  function oPub(L) { return L.map(function (r) { return { n: r.n, c: r.c || '', on: r.on !== false, p: '', id: r.id || '' }; }); }
  function oSig(L) { return JSON.stringify((L || []).map(function (r) { return [String(r.n), String(r.c || ''), r.on !== false]; })); }
  function oMirror() {
    try { var st = JSON.parse(localStorage.getItem(OK) || 'null') || {}; st.opt = st.opt || {}; st.srv = 1;
      Object.keys(OPT_SRV).forEach(function (k) { var nm = OPT_SRV[k].n; O.view[nm] = oPub(oList(k)); st.opt[nm] = O.view[nm]; });
      var s = JSON.stringify(st); if (localStorage.getItem(OK) !== s) localStorage.setItem(OK, s);
    } catch (e) {}
    try { window.dispatchEvent(new Event('hada-opt')); } catch (e) {}
  }
  function oLoad() {
    var q = ++O.q;
    return API.call({ op: 'slice', name: '옵션항목' }).then(function (r) { if (q !== O.q) return r; if (r && r.ok) { O.rows = r.rows || []; oMirror(); } return r; }, function () { return { ok: false, why: 'net' }; });
  }
  function oSave(name, lines) {
    var key = oKey(name); if (!key) return Promise.resolve({ ok: false, why: '이 목록은 아직 서버에 저장하지 않습니다' });
    if (!O.rows) return oLoad().then(function (r) { return r && r.ok ? oSave(name, lines) : r; });
    var cur = oList(key), by = {}, steps = [], ed = function (x, col, v, old) { steps.push(function () { return API.call({ op: 'edit', src: oCell(x, col).src, value: v, expect: old }); }); };
    cur.forEach(function (r) { by[r.id] = r; });
    var L = (lines || []).filter(function (r) { return r && String(r.n || '').trim(); }).map(function (r) { var m = (r.id && by[r.id]) || cur.filter(function (c) { return !r.id && c.n === String(r.n); })[0]; return { m: m, n: String(r.n).trim(), c: String(r.c || ''), on: r.on !== false }; });
    L.forEach(function (r, i) { var m = r.m, ord = String(i + 1);
      if (!m) { var v = { list_key: key, name: r.n, ord: ord }; if (r.c) v.color = oClrCode(r.c); steps.push(function () { return API.call({ op: 'create', items: [{ t: 'option_items', values: v }] }).then(function (res) { return res && res.ok && !r.on ? { ok: false, why: '새 값은 사용 중으로 추가됩니다' } : res; }); }); return; }
      if (m.on !== r.on && r.on) ed(m.x, '사용', 'true', 'false');   // 켠 뒤에 이름을 바꿈(꺼진 값은 이름을 못 바꿈)
      if (m.n !== r.n) ed(m.x, '값', r.n, m.n);
      if (m.c !== r.c) ed(m.x, '색', oClrCode(r.c), oCell(m.x, '색').v == null ? null : String(oCell(m.x, '색').v));   // 보이는 색이 바뀐 때만 — 처음 값 색으로 보이던 것은 그대로면 쓰지 않음
      if (m.on !== r.on && !r.on) ed(m.x, '사용', 'false', 'true');
      if (String(oCell(m.x, '순서').v) !== ord) ed(m.x, '순서', ord, oCell(m.x, '순서').v == null ? null : String(oCell(m.x, '순서').v));
    });
    if (!steps.length) return Promise.resolve({ ok: true, same: true });
    O.view[name] = oPub(L.map(function (r) { return { n: r.n, c: r.c, on: r.on, id: r.m ? r.m.id : '' }; }));   // 먼저 그림 — 서버는 뒤에서, 끝나면 다시 읽어 맞춤
    try { var st = JSON.parse(localStorage.getItem(OK) || 'null') || {}; st.opt = st.opt || {}; st.srv = 1; st.opt[name] = O.view[name]; localStorage.setItem(OK, JSON.stringify(st)); } catch (e) {}
    O.busy++; O.q++;
    var go = function (i) { return i >= steps.length ? Promise.resolve({ ok: true }) : Promise.resolve(steps[i]()).then(function (r) { return r && r.ok ? go(i + 1) : (r || { ok: false }); }); };
    var run = function () { return go(0).then(function (r) { return r; }, function () { return { ok: false, why: 'net' }; }).then(function (r) { O.busy--; return oLoad().then(function () { return r; }); }); };
    O.chain = (O.chain || Promise.resolve()).then(run, run);
    return O.chain;
  }
  // 한 번에 보이는 화면 줄(옵션 화면이 읽음): [{ id, n, c, on }] — 저장이 가는 동안은 먼저 그린 값
  function oView(name) { var key = oKey(name); if (!key || !O.rows) return null; return O.busy && O.view[name] ? O.view[name].map(function (r) { return { id: r.id, n: r.n, c: r.c, on: r.on }; }) : oList(key).map(function (r) { return { id: r.id, n: r.n, c: r.c, on: r.on }; }); }
  // 입구 알림 띠(.g-toast — 입구가 쓰는 띠와 같은 모양 값)로 한 줄 알림: 다른 화면에서 바꾼 옵션이 서버에서 거절됐을 때
  function oSay(msg) { try { var el = document.getElementById('hada-opt-say'); if (!el) { el = document.createElement('div'); el.id = 'hada-opt-say'; el.className = 'g-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = ''; var s = document.createElement('span'); s.textContent = msg; el.appendChild(s); el.classList.add('on'); clearTimeout(O.st); O.st = setTimeout(function () { el.classList.remove('on'); }, 5000); } catch (e) {} }
  // 다른 화면(iframe)이 공용 저장에 쓴 옵션(순서 · 색 · 사용)을 서버로 — 내가 놓은 값과 같으면 아무 일도 안 함
  window.addEventListener('storage', function (e) {
    if (e.key !== OK || !window.hadaMe || !O.rows) return; var st = null; try { st = JSON.parse(e.newValue || 'null'); } catch (x) { st = null; }
    var P = (st && st.opt) || {}, todo = Object.keys(OPT_SRV).map(function (k) { return OPT_SRV[k].n; }).filter(function (nm) { return Array.isArray(P[nm]) && O.view[nm] && oSig(P[nm]) !== oSig(O.view[nm]); });
    if (!todo.length) return;
    todo.reduce(function (p, nm) { return p.then(function (a) { return oSave(nm, P[nm]).then(function (r) { return a.ok === false ? a : r; }); }); }, Promise.resolve({ ok: true })).then(function (r) {
      if (r && r.ok === false) { oMirror(); oSay('옵션을 저장하지 못했습니다 · ' + (r.why === 'net' ? '연결에 문제가 있습니다. 잠시 뒤 다시 시도해 주세요.' : (r.why || '다시 시도해 주세요.'))); }
    });
  });
  window.addEventListener('hada-srv-change', function (e) { var t = String(((e && e.detail) || {}).t || ''); if (t !== 'option_items' || O.busy) return; clearTimeout(O.tm); O.tm = setTimeout(function () { if (!O.busy && window.hadaMe) oLoad(); }, 400); });
  // 로그인(me) 답이 오면 옵션부터 읽어 둠 — 첫 화면이 뜨기 전에 서버 값이 놓임(못 읽어도 로그인은 그대로)
  var call0 = API.call;
  API.call = function (op) { var p = call0(op); if (!op || op.op !== 'me') return p; return p.then(function (m) { if (!m || !m.ok) return m; return oLoad().then(function () { return m; }, function () { return m; }); }); };
  API.opt = { has: function (name) { return !!oKey(name); }, ready: function () { return !!O.rows; }, list: oView, save: oSave, load: oLoad };
  return API;
})();
