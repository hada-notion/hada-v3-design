// 작업화면 · 시험화면(대표 261213 "작업판 = 예시 데이터, 시험판 = 서버 데이터, 셋 다 코드 동일") — 입구(docs/index.html)에만 들어감.
// 같은 코드, 주소로만 갈림: 작업화면 = ?srv=0(예시 데이터, tools/demo-seed.js) · 시험화면 = ?srv=1(서버, tools/server.js).
// 한 브라우저는 저장소(localStorage)를 하나만 가져서 두 화면을 동시에 쓰면 예시 데이터와 서버 화면이 섞인다.
//   → 다른 탭이 모드를 바꾸면 이 탭을 멈추고 "다시 열기"만 남긴다. 둘을 함께 보려면 시험화면을 시크릿 창(따로 저장소)에서 연다.
// 지금 모드 표지(누르면 다른 모드로 다시 열기). 261213: 왼쪽 아래는 사이드 '메뉴 편집'을, 휴대폰 오른쪽 위는 알림·새로고침을 가렸음 → 자리를 폭마다 정함.
//   768 이상: 상단 막대 오른쪽, 프로필 단추 · '○명 작업 중' 단추(서버 모드, 최대 약 170px) 자리를 비우고 그 왼쪽(right 340px) — 검색창 · 알림 벨은 틀에서 뗌(261213).
//     1280 이상 전체 글 · 768~1279 '예시'/'서버'(이동 경로 글과 안 겹치게 짧게) · 768~1023은 이동 경로 글이 닿아 프로필 바로 왼쪽(right 160px) —
//     이 폭에서 '○명 작업 중' 단추가 뜨면(서버 모드 · 다른 사람 있음) 표지가 그 위를 덮음.
//   768 미만(휴대폰): 앱 화면(#m)이 떠 있으면 맨 위 24px 띠(전체 글)로 두고 #m을 24px 내림 — 목록 줄을 덮지 않음(대표 검수 261213: 오른쪽 아래 표지가 '등록'·화살표를 덮음).
//     입구(로그인 · 관 선택, #m 없음)에서는 오른쪽 아래 '작업화면'/'시험화면'. 틀 단추 자리와 겹치면 여기 자리만 고친다.
(function () {
  try {
    var test = !!window.hadaSrv, me = test ? '1' : '0';
    var name = test ? '시험화면 · 서버 데이터' : '작업화면 · 예시 데이터';
    var other = test ? '작업화면' : '시험화면';
    function url(v) { var u = new URL(location.href); u.searchParams.set('srv', v); u.hash = ''; return u.toString(); }
    var css = '#hada-mode{position:fixed;right:340px;top:14px;z-index:2147483000;font-family:⟦값:글꼴-기본⟧;⟦값:글자꼴-세부설명-강조⟧;line-height:1;padding:⟦값:간격-기본⟧px ⟦값:간격-칸여백⟧px;border:0;background:transparent;color:⟦값:회색-8⟧;display:flex;align-items:center;gap:⟦값:간격-기본⟧px;cursor:pointer;opacity:.85}' +   /* 알약 배지 없음(대표 규칙): 점 + 글자 */
      '#hada-mode::before{content:"";width:8px;height:8px;flex:none;border-radius:⟦값:모서리-작은⟧px;background:⟦값:초록-6⟧}#hada-mode.t::before{background:⟦값:주황-7⟧}' +
      '#hada-mode:hover{opacity:1}' +
      '#hada-mode-stop{position:fixed;inset:0;z-index:2147483001;background:rgba(255,255,255,.92);display:flex;align-items:center;justify-content:center;font-family:⟦값:글꼴-기본⟧;⟦값:글자꼴-본문⟧;line-height:1.5;color:⟦값:회색-8⟧;text-align:center}' +
      '#hada-mode-stop button{margin-top:12px;font-family:⟦값:글꼴-기본⟧;⟦값:글자꼴-본문-강조⟧;padding:8px 16px;border-radius:⟦값:모서리-기본⟧px;border:⟦값:선-테두리⟧;background:⟦값:회색-1⟧;cursor:pointer}' +
      '#hada-mode .s,#hada-mode .t{display:none}' +
      '@media (max-width:⟦값:폭-태블릿-끝⟧px){#hada-mode .l{display:none}#hada-mode .t{display:inline}#hada-mode{right:160px}}' +   /* 폭 이름(값 파일 폭 묶음, 대표 261214) — 옛 1279 · 1023 두 끊기를 태블릿 하나로 */
      '@media (max-width:⟦값:폭-폰-끝⟧px){#hada-mode{top:auto;right:8px;bottom:72px}#hada-mode .t{display:none}#hada-mode .s{display:inline}' +
      'body:has(#m:not([hidden])) #hada-mode{top:0;left:0;right:0;bottom:auto;height:24px;padding:0;border:0;border-bottom:1px solid ⟦값:그림자-검정-08⟧ /*직접 그림(대표 허락)*/;border-radius:0;background:⟦값:회색-1⟧;justify-content:center;⟦값:글자꼴-세부설명-강조⟧;opacity:1}' +
      'body:has(#m:not([hidden])) #hada-mode .l{display:inline}body:has(#m:not([hidden])) #hada-mode .s{display:none}#m:not([hidden]){top:24px!important}}';
    function put() {
      var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
      var b = document.createElement('button'); b.id = 'hada-mode'; b.type = 'button'; b.className = test ? 't' : 'w';
      b.innerHTML = '<span class="l">' + name + '</span><span class="s">' + name.split(' · ')[0] + '</span><span class="t">' + (test ? '서버' : '예시') + '</span>'; b.setAttribute('aria-label', name); b.title = other + '으로 다시 열기';
      b.addEventListener('click', function () { if (confirm(other + '으로 다시 열까요?')) location.href = url(test ? '0' : '1'); });
      document.body.appendChild(b);
    }
    function stop() {
      if (document.getElementById('hada-mode-stop')) return;
      var d = document.createElement('div'); d.id = 'hada-mode-stop';
      d.innerHTML = '<div>다른 탭에서 ' + other + '을 열어 이 화면을 멈췄습니다.<br>두 화면을 함께 보려면 ' + (test ? '이 화면' : other) + '을 시크릿 창에서 여세요.<br><button type="button">' + name.split(' · ')[0] + ' 다시 열기</button></div>';
      d.querySelector('button').addEventListener('click', function () { location.href = url(me); });
      document.body.appendChild(d);
    }
    window.addEventListener('storage', function (e) { if (e.key === 'hada-v3-srv' && e.newValue != null && e.newValue !== me) stop(); });
    if (document.body) put(); else document.addEventListener('DOMContentLoaded', put);
  } catch (e) {}
})();
