// 체험 데이터(대표 261210 "공개 웹 ?srv=0으로 들어오면 예시 학원 데이터가 채워져 있게") — build-app이 입구(docs/index.html) 머리에서 DATA_RESET 바로 뒤에 넣음.
// 이 파일 = 틀(켜는 때 · 날짜 도구 · 이름 확인 자리 · 저장 도구)만. 데이터는 각 메뉴 폴더의 조각 tools/menus/<메뉴>/seed*.js 가 가지고,
// tools/menus/seed.cjs 가 아래 '조각 자리' 표지 줄에 조각을 `// @order N` 순서(규칙 1장 쌓는 순서)로 붙임. 조각 쓰는 법 = 그 파일 머리 글.
// 켜지는 때(판정 = 아래 window.hadaMode 한 곳) = 체험 모드: 공개 웹(hada-notion.github.io) + 서버 연결 끔(주소 ?srv=0 또는 저장 hada-v3-srv=0). 로컬 시험은 주소 ?demo=1(이 브라우저에 기억, ?demo=0으로 끔).
//   서버 연결이 켜져 있으면(?srv=1 · 공개 웹 기본) 체험 모드가 아님. 로컬 기본(스위치 없음)도 아님 → 빈 데이터 그대로(작업 · 회귀 도구 기준).
// 채우는 때 = 체험 모드에서 표지 hada-v3-demo가 DEMO_V와 다를 때 한 번(처음 · 체험 데이터 판이 바뀜). 같으면 손대지 않음 → 사용자가 고친 것은 남음.
//   DEMO_V = 조각 글 전체의 지문(build 때 자동) → 조각을 고치면 판이 저절로 올라 한 번 다시 채워짐.
//   DATA_RESET이 hada-v3* 를 비우면 표지도 같이 지워지므로 그 뒤 다시 채움.
// 체험 모드가 아닌데 표지가 남아 있으면(체험하다가 서버 연결을 켬 · 로컬 ?demo=0) 체험 데이터를 비움(DATA_RESET과 같은 범위) → 서버 모드 · 로컬 작업은 빈 데이터로.
// 이름은 모두 지어낸 예시, 연락처는 010-0000-000n. 날짜는 채우는 날 기준 상대 날짜.
// ── 데이터 길 한 곳(대표 261213 "세 판 코드 동일"): 예시냐 서버냐를 여기서만 정한다 ──
//   window.hadaMode = { srv: 서버 연결(?srv=1 · 공개 웹 기본), demo: 예시 데이터 채움(공개 웹 ?srv=0 · 로컬 ?demo=1) }
//   입구 머리에서 가장 먼저 돈다(DATA_RESET 바로 뒤). 서버 연결(tools/server.js)은 이 값만 본다. 화면(iframe)은 출처를 묻지 않고
//   tools/srv-rows.js 의 srvWrap · dataCan 으로만 갈린다(서버 모드일 때 바꿔 끼움).
var hadaMode = (function () {   /* 맨 위 var = window.hadaMode(입구) — 검사 도구(seed-check)의 window 없는 실행에서도 돎 */
  try {
    var LS = localStorage, q = new URLSearchParams(location.search), F = 'hada-v3-srv', ON = 'hada-v3-demo-on';
    if (q.get('srv') === '1' || q.get('srv') === '0') LS.setItem(F, q.get('srv'));   /* 주소로 고르면 이 브라우저에 기억 */
    if (q.get('demo') === '1') LS.setItem(ON, '1');
    if (q.get('demo') === '0') LS.removeItem(ON);
    var f = LS.getItem(F), dep = /(^|\.)hada-notion\.github\.io$/.test(location.hostname);
    var srv = f === '1' || (f !== '0' && dep);   /* 공개 웹은 기본 켬(261208 대표) · 로컬은 기본 끔 */
    return { srv: srv, demo: !srv && ((dep && f === '0') || LS.getItem(ON) === '1') };
  } catch (e) { return { srv: false, demo: false }; }
})();
(function () {
  try {
    var DEMO_V = '/*@@DEMO_V@@*/', MK = 'hada-v3-demo', LS = localStorage;
    var demo = hadaMode.demo;
    if (!demo) {
      if (LS.getItem(MK) == null) return;
      Object.keys(LS).forEach(function (k) { if (k.indexOf('hada-v3') === 0 && k !== 'hada-v3-auth' && k !== 'hada-v3-srv' && k !== 'hada-v3-keep' && k !== 'hada-v3-data') LS.removeItem(k); });
      Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf('hada-v3') === 0) sessionStorage.removeItem(k); });
      return;
    }
    if (new URLSearchParams(location.search).get('demo') === 'reset') {   /* 예시 데이터 다시 채우기(대표 261220 '예시 데이터가 다 빠졌다'): 주소 ?srv=0&demo=reset — 이 브라우저의 체험 저장을 비우고 처음 예시로 */
      Object.keys(LS).forEach(function (k) { if (k.indexOf('hada-v3') === 0 && k !== 'hada-v3-auth' && k !== 'hada-v3-srv' && k !== 'hada-v3-keep' && k !== 'hada-v3-data' && k !== 'hada-v3-demo-on') LS.removeItem(k); });
      Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf('hada-v3') === 0) sessionStorage.removeItem(k); });
    }
    if (LS.getItem(MK) === DEMO_V) return;

    // ── 조각이 같이 쓰는 도구 ──
    var T = new Date(); T.setHours(0, 0, 0, 0);
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var day = function (o) { var x = new Date(T.getFullYear(), T.getMonth(), T.getDate() + o); return x; };
    var ymd = function (x) { return x.getFullYear() + '-' + p2(x.getMonth() + 1) + '-' + p2(x.getDate()); };
    var dot = function (x) { return ymd(x).replace(/-/g, '.'); };
    var D = function (o) { return ymd(day(o)); }, Dd = function (o) { return dot(day(o)); };   /* 오늘부터 o일 뒤: D = 2026-12-11 · Dd = 2026.12.11 */
    var mon1 = function (o) { return new Date(T.getFullYear(), T.getMonth() + o, 1); };
    var nextDow = function (w, after) { var x = day(after || 1); while (x.getDay() !== w) x.setDate(x.getDate() + 1); return x; };   /* w: 0 일 … 6 토 */
    var SY = T.getFullYear() - (T.getMonth() < 2 ? 1 : 0);   /* 학년도 */
    var ph = function (n) { return '010-0000-000' + (((n - 1) % 9) + 1); };   /* 연락처는 이 함수로만(010-0000-000n) */
    var scr = function (id, lx) { LS.setItem('hada-v3-screen-' + id, JSON.stringify({ v: 2, s: { lx: lx } })); };   /* 화면 저장(.s.lx) 한 번에 */
    // 이름 표 확인(tools/seed-names.json): 화면에서는 이름을 그대로 돌려줌. tools/seed-check.cjs 가 표 · 앞 단계를 검사.
    //   NM('학생', 이름) = 이름 표에서 고른 이름(표에 없으면 검사 오류) · NM('학생', 이름, 1) = 이 조각이 그 이름을 만듦(뒤 단계는 만든 뒤에만 고를 수 있음)
    var NM = typeof __SEED_NM === 'function' ? __SEED_NM : function (kind, name) { return name; };
    var X = {};   /* 조각끼리 넘기는 상자: 앞 단계가 X.xxx 에 두면 뒤 단계가 읽음(예: X.sd0 = 정규반 개강일) */

/*@@PIECES@@*/

    LS.setItem(MK, DEMO_V);
  } catch (e) { if (typeof __SEED_STRICT !== 'undefined') throw e; }
})();
