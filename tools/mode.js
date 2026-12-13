// 작업화면 · 시험화면(대표 261213 "작업판 = 예시 데이터, 시험판 = 서버 데이터, 셋 다 코드 동일") — 입구(docs/index.html)에만 들어감.
// 같은 코드, 주소로만 갈림: 작업화면 = ?srv=0(예시 데이터, tools/demo-seed.js) · 시험화면 = ?srv=1(서버, tools/server.js).
// 한 브라우저는 저장소(localStorage)를 하나만 가져서 두 화면을 동시에 쓰면 예시 데이터와 서버 화면이 섞인다.
//   → 다른 탭이 모드를 바꾸면 이 탭을 멈추고 "다시 열기"만 남긴다. 둘을 함께 보려면 시험화면을 시크릿 창(따로 저장소)에서 연다.
// 지금 모드 표지(누르면 다른 모드로 다시 열기) — 상단 막대 검색창 바로 왼쪽(검색창은 오른쪽 끝에서 457px까지, 261213: 왼쪽 아래는 사이드 '메뉴 편집'을, 휴대폰 오른쪽 위는 알림·새로고침을 가렸음).
//   1024 미만은 짧은 글(작업화면/시험화면), 휴대폰 폭(<768)은 왼쪽 위. 틀 단추 자리와 겹치면 여기 자리만 고친다.
(function () {
  try {
    var test = !!window.hadaSrv, me = test ? '1' : '0';
    var name = test ? '시험화면 · 서버 데이터' : '작업화면 · 예시 데이터';
    var other = test ? '작업화면' : '시험화면';
    function url(v) { var u = new URL(location.href); u.searchParams.set('srv', v); u.hash = ''; return u.toString(); }
    var css = '#hada-mode{position:fixed;right:469px;top:14px;z-index:2147483000;font:600 12px/1 system-ui,sans-serif;padding:7px 10px;border-radius:999px;border:1px solid rgba(0,0,0,.12);cursor:pointer;opacity:.85}' +
      '#hada-mode:hover{opacity:1}#hada-mode.w{background:#fff;color:#37352f}#hada-mode.t{background:#37352f;color:#fff}' +
      '#hada-mode-stop{position:fixed;inset:0;z-index:2147483001;background:rgba(255,255,255,.92);display:flex;align-items:center;justify-content:center;font:14px/1.6 system-ui,sans-serif;color:#37352f;text-align:center}' +
      '#hada-mode-stop button{margin-top:12px;font:600 14px system-ui,sans-serif;padding:8px 16px;border-radius:8px;border:1px solid #d3d1cb;background:#fff;cursor:pointer}' +
      '#hada-mode .s{display:none}@media (max-width:1023px){#hada-mode .l{display:none}#hada-mode .s{display:inline}}@media (max-width:767px){#hada-mode{right:auto;left:8px}}';
    function put() {
      var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
      var b = document.createElement('button'); b.id = 'hada-mode'; b.type = 'button'; b.className = test ? 't' : 'w';
      b.innerHTML = '<span class="l">' + name + '</span><span class="s">' + name.split(' · ')[0] + '</span>'; b.setAttribute('aria-label', name); b.title = other + '으로 다시 열기';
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
