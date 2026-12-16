/* 하다 v3 앱 움직임 층 (tools/build-app.cjs가 화면마다·입구에 넣음)
 * 화면 코드는 건드리지 않고 바깥에서 붙인다: 들어오고 나가는 것(팝오버·서랍·창·토스트·목록 줄)에 짧은 움직임,
 * 누르기 눌림, 호버 색 부드럽게, 체크 톡, 화면 바꿀 때 페이드, 대시보드 숫자 오르기·막대 자라기.
 * 줄이기 설정(prefers-reduced-motion)이면 모두 끔. 끄기: localStorage 'hada-v3-motion' = 'off'.
 */
(function () {
  if (window.__hadaMotion) return; window.__hadaMotion = 1;
  let off = false;
  try { off = matchMedia('(prefers-reduced-motion: reduce)').matches || localStorage.getItem('hada-v3-motion') === 'off'; } catch (e) {}
  if (off || !Element.prototype.animate) return;
  const E_OUT = 'cubic-bezier(.16,1,.3,1)', E_IN = 'cubic-bezier(.4,0,1,1)', E_STD = 'cubic-bezier(.2,0,0,1)';
  const D = document, W = window;
  let FE = null; try { FE = W.frameElement; } catch (e) {}   // 화면 iframe(입구는 없음)
  const css = D.createElement('style'); css.id = 'hada-motion-css';
  css.textContent = `
button,a,input,select,textarea,label,summary,[role=tab],[role=menuitem],[role=menuitemcheckbox],[role=option],[role=row],[role=gridcell],[role=switch],[data-press]{transition:background-color ⟦값:시간-빠름⟧ ease,border-color ⟦값:시간-빠름⟧ ease,color ⟦값:시간-빠름⟧ ease,box-shadow .18s ease,opacity ⟦값:시간-빠름⟧ ease}
button svg,[role=tab] svg,[data-press]>svg{transition:color ⟦값:시간-빠름⟧ ease,stroke ⟦값:시간-빠름⟧ ease,fill ⟦값:시간-빠름⟧ ease,transform ⟦값:시간-보통⟧ ${E_OUT}}
input[type=checkbox],input[type=radio]{transition:background-color ⟦값:시간-빠름⟧,border-color ⟦값:시간-빠름⟧,box-shadow ⟦값:시간-빠름⟧}
:focus-visible{outline-color:⟦값:파랑-7⟧}
.g-aca,.g-btn,.g-pri,.g-card{transition:background-color ⟦값:시간-빠름⟧,border-color ⟦값:시간-빠름⟧,box-shadow ⟦값:시간-보통⟧,transform ⟦값:시간-보통⟧ ${E_OUT}}
.g-aca:hover{transform:translateY(-1px);box-shadow:0 6px 18px rgba(31,30,27,.08)}
.g-aca:active,.g-btn:active,.g-pri:active{transform:scale(.98)}
html[data-mo-grid] #out>div:first-child{transition:grid-template-columns ⟦값:시간-빠름⟧ ${E_STD}}
::view-transition-old(root),::view-transition-new(root){animation-duration:.1s}
`;
  (D.head || D.documentElement).appendChild(css);

  /* ── 누를 수 있는 것 = 의미 태그·role + 손가락 커서가 처음 시작되는 요소(계산된 값) — 인라인 스타일 글자로 찾지 않음(대표 261213 직접그린 24) ──
     손가락 커서 요소는 마우스가 올라올 때 data-press 이름표를 받아 위 CSS 전환을 탐 */
  const SEM = 'button,a,summary,label,[role=button],[role=tab],[role=menuitem],[role=menuitemcheckbox],[role=option],[role=switch]';
  const curP = (el) => { try { return getComputedStyle(el).cursor === 'pointer'; } catch (e) { return false; } };
  const pressOf = (t, sem) => { if (!t || t.nodeType !== 1) t = t && t.parentElement; if (!t || !t.closest) return null;
    const s = t.closest(sem || SEM); if (s) return s;
    let el = t; while (el && el !== D.body && !curP(el)) el = el.parentElement; if (!el || el === D.body) return null;
    while (el.parentElement && el.parentElement !== D.body && curP(el.parentElement)) el = el.parentElement;   // 커서는 물려받으므로 가장 바깥 주인까지
    return el; };
  D.addEventListener('pointerover', (e) => { const el = pressOf(e.target); if (el && !el.matches(SEM) && !el.hasAttribute('data-press')) el.setAttribute('data-press', '1'); }, true);

  /* ── 언제 움직일지: 사람이 방금 누르거나 쳤을 때만(배경 갱신·처음 그리기는 조용히) ── */
  let lastAct = 0, lastPt = { x: innerWidth / 2, y: innerHeight / 2 };
  const born = performance.now();
  let lastLab = '';   // 방금 누른 것의 이름(새 줄 반짝임은 추가·생성·저장 뒤에만)
  const act = (e) => { lastAct = performance.now(); if (e && e.clientX != null) lastPt = { x: e.clientX, y: e.clientY };
    const t = e && e.target ? pressOf(e.target, 'button,[role=button],[role=menuitem]') : null;
    lastLab = e && e.type === 'keydown' ? (e.key === 'Enter' ? '저장' : '') : t ? ((t.getAttribute('aria-label') || '') + ' ' + t.textContent).slice(0, 80) : ''; };
  D.addEventListener('pointerdown', act, true); D.addEventListener('keydown', act, true);
  /* 틀 칸 폭(서브 메뉴 · 채팅)은 사람이 그 단추를 눌렀을 때만 미끄러짐 — 보조창이 열리며 저절로 접힐 때는 보조창과 한 번에(대표 261209 "보조창 켜질 때마다 튐") */
  let gT = 0; const gridGo = (e) => { const t = e && e.target && e.target.closest && e.target.closest('[aria-label^="서브 메뉴"],[aria-label^="채팅"],[aria-label="전체 스레드 보기"],aside[aria-label*="채팅"]'); if (!t) return; D.documentElement.setAttribute('data-mo-grid', '1'); clearTimeout(gT); gT = setTimeout(() => D.documentElement.removeAttribute('data-mo-grid'), 600); };
  D.addEventListener('pointerdown', gridGo, true); D.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') gridGo(e); }, true);
  W.addEventListener('message', (e) => { if (e.data && e.data.hada && (e.data.goto || e.data.act)) lastAct = performance.now(); });
  const fresh = () => performance.now() - lastAct < 900 && performance.now() - born > 500;

  /* ── 누르기: 작은 버튼은 살짝 눌림 ── */
  const PRESS = 'button,[role=button],[role=tab],[role=menuitem],[role=option]';
  let pressed = null;
  D.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const el = pressOf(e.target, PRESS); if (!el || el.disabled) return;
    const r = el.getBoundingClientRect(); if (r.width > 320 || r.height > 72 || r.width < 12) return;
    const ec = getComputedStyle(el); if (ec.transform !== 'none' || /grab|move|resize/.test(ec.cursor) || el.draggable) return;   // 끌기 손잡이는 그대로
    const s = r.width > 160 ? 0.985 : 0.95;
    pressed = { el, a: el.animate([{ transform: 'scale(1)' }, { transform: `scale(${s})` }], { duration: 70, easing: E_STD, fill: 'forwards' }), s };
  }, true);
  const release = () => { if (!pressed) return; const { el, a, s } = pressed; pressed = null;
    const back = el.animate([{ transform: `scale(${s})` }, { transform: 'scale(1)' }], { duration: 160, easing: E_OUT });
    back.onfinish = () => a.cancel(); if (!el.isConnected) a.cancel(); };
  D.addEventListener('pointerup', release, true); D.addEventListener('pointercancel', release, true); W.addEventListener('blur', release);

  /* ── 무엇이 들어왔나 ── */
  const ZPOP = 5;
  const alpha = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return 0; const p = m[1].split(/[ ,/]+/).filter(Boolean); return p.length > 3 ? parseFloat(p[3]) : 1; };
  function kind(n, cs) {
    if (n.tagName === 'ASIDE' && /서랍|보조창|상세/.test(n.getAttribute('aria-label') || '')) return 'drawer';
    const role = n.getAttribute('role') || '';
    const pos = cs.position, abs = pos === 'absolute' || pos === 'fixed';
    if (role === 'status' || role === 'alert' || n.getAttribute('aria-live')) return abs || cs.boxShadow !== 'none' ? 'toast' : 'note';
    const r = n.getBoundingClientRect();
    if (abs && n.tagName === 'BUTTON' && alpha(cs.backgroundColor) === 0 && cs.boxShadow === 'none') return 'skip';   // 바깥 누르면 닫기용 투명 판
    if (abs && r.width >= innerWidth * 0.6 && r.height >= innerHeight * 0.6) {
      if (alpha(cs.backgroundColor) > 0.05 && alpha(cs.backgroundColor) < 0.9) return 'scrim';
      if (n.tagName === 'BUTTON' && alpha(cs.backgroundColor) === 0) return '';   // 바깥 누르면 닫기용 투명 판
    }
    if (role === 'dialog' && cs.position === 'fixed' && Math.abs(r.left + r.width / 2 - innerWidth / 2) < 40) return 'modal';
    if (/^(dialog|menu|listbox|tooltip)$/.test(role)) return r.width ? 'pop' : '';
    if (abs && cs.boxShadow !== 'none' && r.bottom > innerHeight - 140 && r.width < 700 && r.top > innerHeight * 0.5) return 'toast';   // 아래 토스트·선택 막대
    if (abs && (parseInt(cs.zIndex) || 0) >= ZPOP && cs.boxShadow !== 'none' && r.width > 40) return 'pop';
    return '';
  }
  const tracked = new Set();   // 나갈 때도 움직일 것(팝오버·서랍·창)
  function enter(n, k) {
    const r = n.getBoundingClientRect();
    const bt = getComputedStyle(n).transform, B = bt && bt !== 'none' ? bt + ' ' : '', N = B ? bt : 'none';
    const tf = (x) => B + x;
    if (k === 'pop') {
      const up = r.top + r.height / 2 < lastPt.y;   // 누른 곳보다 위에 뜨면 아래서 위로
      n.animate([{ opacity: 0, transform: tf(`translateY(${up ? 6 : -6}px) scale(.97)`) }, { opacity: 1, transform: N }],
        { duration: 120, easing: E_OUT });
      n.style.transformOrigin || (n.style.transformOrigin = up ? 'bottom' : 'top');
    } else if (k === 'modal') {
      n.animate([{ opacity: 0, transform: tf('translateY(8px) scale(.97)') }, { opacity: 1, transform: N }], { duration: 160, easing: E_OUT });
    } else if (k === 'scrim') {
      n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 130, easing: 'ease-out' });
      const dlg = [...n.children].find((c) => c.getBoundingClientRect().width < r.width * 0.95);
      if (dlg) dlg.animate([{ opacity: 0, transform: 'translateY(10px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 170, easing: E_OUT });
    } else if (k === 'drawer') {
      n.animate([{ opacity: 0, transform: tf('translateX(12px)') }, { opacity: 1, transform: N }], { duration: 150, easing: E_OUT });
    } else if (k === 'note') {
      n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 130, easing: 'ease-out' }); return;
    } else if (k === 'toast') {
      n.animate([{ opacity: 0, transform: tf('translateY(10px) scale(.98)') }, { opacity: 1, transform: N }], { duration: 170, easing: E_OUT });
    }
    if (k && k !== 'note') { n.__mk = k; tracked.add(n); }
  }
  // 목록 줄: 한두 줄이 새로 생기면 반짝, 여러 줄이 바뀌면(탭·필터) 위에서부터 차례로
  let listT = 0;
  function listEnter(items, fromUser) {
    const vis = items.filter((n) => { const r = n.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight; });
    if (!vis.length) return;
    const nav = vis[0].closest('aside[aria-label="사이드 메뉴"],nav,[role=menu],[role=listbox],[role=tablist]');   // 메뉴 줄은 반짝이지 않고 차례로만
    if (vis.length <= 2 && fromUser && !nav && /추가|생성|새로|새 |복제|붙여|업로드|저장|등록|발송|되돌리기/.test(lastLab)) {
      vis.forEach((n) => {
        n.animate([{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }], { duration: 150, easing: E_OUT });
        n.animate([{ boxShadow: 'inset 0 0 0 999px rgba(47,79,168,.10)' }, { boxShadow: 'inset 0 0 0 999px rgba(47,79,168,0)' }], { duration: 600, easing: 'ease-out' });
      });
    } else {
      listT = performance.now();
      vis.slice(0, 24).forEach((n, i) => n.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }],
        { duration: 130, delay: Math.min(i, 10) * 10, easing: E_OUT, fill: 'backwards' }));
    }
  }
  function blockEnter(n) {   // 탭 안 내용 바뀜(정보→기록 등)
    n.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 140, easing: E_OUT });
  }

  const mo = new MutationObserver((ms) => {
    const user = fresh();
    const groups = new Map();   // 부모+틀 → 새 줄들
    const seen = new Set();
    let fOn = null, fOff = null;
    for (const m of ms) {
      if (m.type === 'attributes') {
        if (m.attributeName === 'class' && m.target.tagName === 'IFRAME') {
          const was = /(^|\s)on(\s|$)/.test(m.oldValue || ''), is = m.target.classList.contains('on');
          if (is && !was) fOn = m.target; else if (was && !is) fOff = m.target;
          continue;
        }
        onAttr(m, user); continue;
      }
      for (const n of m.addedNodes) {
        if (n.nodeType !== 1 || seen.has(n) || !n.isConnected) continue; seen.add(n);
        consider(n, user, groups, true);
      }
    }
    groups.forEach((g) => listEnter(g.items, user && g.items.length < g.total));
    if (fOn) frameSwap(fOn, fOff);
    if (user && FE) setTimeout(() => { if (!FE.classList.contains('on')) D.getAnimations().forEach((a) => { try { a.finish(); } catch (e) { a.cancel(); } }); }, 40);   // 다른 화면으로 넘어가는 중이면 이 화면 움직임은 바로 끝
  });

  /* ── 입구: 화면(iframe)을 바꿀 때 하얀 빈 화면 대신, 새 화면이 다 그려질 때까지 앞 화면을 두고 겹쳐 바꿈 ── */
  const RDY = {}; let swapTok = 0;
  W.addEventListener('message', (e) => { const d = e.data; if (d && d.hada && d.ready && d.from) { RDY['f-' + d.from] = 1; const w = waitRdy['f-' + d.from]; if (w) { delete waitRdy['f-' + d.from]; w(); } } });
  const waitRdy = {};
  function frameSwap(on, off) {
    const tok = ++swapTok;
    const clear = (f) => { if (f) { f.style.display = ''; f.style.zIndex = ''; f.style.opacity = ''; } };
    D.querySelectorAll('#out iframe').forEach((f) => { if (f !== on && f !== off) clear(f); });
    if (off) { off.style.display = 'block'; off.style.zIndex = '0'; }
    on.style.zIndex = '1'; on.style.opacity = '0';   // 새 화면은 투명에서 시작(먼저 다 보였다가 0으로 돌아가며 앞 화면이 비치던 깜빡임 막음)
    const reveal = () => setTimeout(() => {   // rAF는 창이 가려지면 멈춰서 시간으로

      if (tok !== swapTok) return;
      on.style.opacity = '';
      const a = on.animate([{ opacity: 0 }, { opacity: 1 }], { duration: RDY[on.id] && !on.__first ? 100 : 150, easing: 'ease-out' });
      a.onfinish = () => { if (tok === swapTok) { clear(off); on.style.zIndex = ''; } };
    }, 34);
    if (RDY[on.id]) { reveal(); return; }
    on.__first = 1;
    let done = false; const go = () => { if (done) return; done = true; on.__first = 0; reveal(); };
    waitRdy[on.id] = go; setTimeout(go, 2500);
  }
  let bigT = 0;   // 서랍·창이 막 들어왔으면 그 안 내용은 따로 움직이지 않음
  function consider(n, user, groups, added) {
    if (n.closest('[data-nomotion],#gate') || n.id === 'hada-motion-css') return;
    const cs = getComputedStyle(n);
    if (cs.display === 'none') return;
    const k = kind(n, cs);
    if (k === 'skip') return;
    if (k) {
      if (user || k === 'toast') { enter(n, k); if (k !== 'pop') bigT = performance.now(); }
      else if (k !== 'note') { n.__mk = k; tracked.add(n); }
      return;
    }
    if (!user || !added || performance.now() - bigT < 300) return;
    const par = n.parentNode, src = n.__src;
    const sib = src && [...par.children].filter((c) => c !== n && c.__src === src).length;
    if (sib || (par.children.length > 3 && (n.tagName === 'TR' || n.getAttribute('role') === 'row'))) {
      if (!groups.has(par)) groups.set(par, { items: [], total: par.children.length }); groups.get(par).items.push(n);
    } else {
      const r = n.getBoundingClientRect();
      if (r.width > 220 && r.height > 80 && !n.closest('[data-tabl]')) blockEnter(n);
    }
  }
  const NONE = /(^|;)\s*display\s*:\s*none/;

  /* ── 나가는 것: 그리기 직전 자리를 재 두었다가, 사라지면 그 자리에서 흐려지며 빠짐 ── */
  function ghost(n, rect, k) {
    if (!rect || !rect.width) return;
    const g = n.cloneNode(true); g.setAttribute('aria-hidden', 'true'); g.dataset.nomotion = '1';
    g.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id')); g.removeAttribute('id');
    g.style.inset = 'auto';
    Object.assign(g.style, { position: 'fixed', left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: rect.height + 'px',
      margin: '0', boxSizing: 'border-box', pointerEvents: 'none', zIndex: '2147483000',
      fontFamily: n.__mf || '', color: n.__mc || '', transform: 'none', display: n.__md || 'block' });
    (D.body || D.documentElement).appendChild(g);
    let a;
    if (k === 'drawer') a = g.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(12px)' }], { duration: 130, easing: E_IN });
    else if (k === 'scrim') a = g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, easing: 'ease-in' });
    else if (k === 'toast') a = g.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(8px)' }], { duration: 120, easing: E_IN });
    else a = g.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.97)' }], { duration: 90, easing: E_IN });
    a.onfinish = () => g.remove(); setTimeout(() => g.remove(), 400);   // 창이 가려져 애니메이션이 멈춰도 남지 않게
  }
  const snap = () => { tracked.forEach((n) => { if (!n.isConnected) { tracked.delete(n); return; }
    n.__mr = n.getBoundingClientRect(); const cs = getComputedStyle(n); if (cs.display !== 'none') { n.__mf = cs.fontFamily; n.__mc = cs.color; n.__md = cs.display; } }); };
  const reap = () => { tracked.forEach((n) => { if (n.isConnected && getComputedStyle(n).display !== 'none') return; tracked.delete(n); if (n.__mk === 'toast') ghost(n, n.__mr, n.__mk); }); };   // 팝오버 · 서랍 · 창은 바로 닫음(노션) — 흐려지는 복제본이 새 창과 겹치고, 지운 뒤 다른 항목 내용이 비치던 잔상(사용성 시험 261209-13)
  function hookDraw() {
    if (typeof W.draw !== 'function' || W.draw.__mot) return false;
    const o = W.draw; W.draw = function () { snap(); const r = o.apply(this, arguments); reap(); return r; }; W.draw.__mot = 1; return true;
  }

  /* ── 체크·숫자 배지·속성 바뀜 ── */
  function onAttr(m, user) {
    const n = m.target;
    if (m.attributeName === 'class' && n.tagName === 'IFRAME') {   // 입구: 화면 변경
      if (n.classList.contains('on') && !m.oldValue?.includes('on')) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 110, easing: 'ease-out' });
      return;
    }
    if (m.attributeName === 'hidden' && n.id === 'gate') { if (!n.hidden) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 130 }); return; }
    if (m.attributeName === 'style') {   // display:none으로 숨겼다 보이는 것(서랍 등)
      if (NONE.test(m.oldValue || '') && !NONE.test(n.getAttribute('style') || '')) consider(n, user, new Map(), false);
      return;
    }
    if (!user) return;
    if (m.attributeName === 'aria-selected' && n.getAttribute('aria-selected') === 'true' && n.getAttribute('role') === 'tab') { tabSwap(n); return; }
    if (m.attributeName === 'data-on' || m.attributeName === 'aria-checked' || m.attributeName === 'checked') {
      const on = n.getAttribute(m.attributeName); if (on === 'true' || on === '1' || on === '') pop(n);
    }
  }
  // 탭을 바꾸면 그 탭 줄 아래 내용이 살짝 떠오름(줄이 그대로 재사용돼도 바뀐 게 보이게)
  let tabT = 0;
  function tabSwap(tab) {
    if (performance.now() - tabT < 120) return; tabT = performance.now();
    setTimeout(() => tabSlide(tab), 0);
  }
  function tabSlide(tab) {
    if (performance.now() - bigT < 300) return;   // 서랍이 막 열리며 탭이 변경된 것
    if (performance.now() - listT < 150) return;   // 줄이 이미 차례로 들어옴 — 겹쳐 흐리면 튐
    let el = tab.closest('[role=tablist]') || tab;
    for (let i = 0; el && el !== D.body && i < 6; i++, el = el.parentElement) {
      let s = el.nextElementSibling;
      while (s && s.getBoundingClientRect().height < 60) s = s.nextElementSibling;
      if (s) { s.animate([{ opacity: 0.25, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 150, easing: E_OUT }); return; }
    }
  }
  const pop = (n) => { const t = performance.now(); if (t - (n.__popT || 0) < 300) return; n.__popT = t; if (getComputedStyle(n).transform !== 'none') return; n.animate([{ transform: 'scale(.82)' }, { transform: 'scale(1.08)', offset: .55 }, { transform: 'scale(1)' }], { duration: 170, easing: 'ease-out' }); };
  D.addEventListener('change', (e) => { const t = e.target; if (t.type === 'checkbox' || t.type === 'radio') { if (t.checked) pop(t); } }, true);

  /* ── 입구(로그인·관 고르기) 다시 그릴 때 카드가 차례로 ── */
  function gateEnter(root) {
    root.querySelectorAll('.g-ph.on').forEach(n => n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: E_OUT }));   /* 파랑 바탕 → 사진이 딱 끊기지 않고 나타남(대표 261210 깜빡임) */
    const items = root.querySelectorAll('.g-col>*, .g-aca, .g-pitch>*, .g-stats>*');
    [...items].slice(0, 16).forEach((n, i) => n.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
      { duration: 180, delay: Math.min(i, 8) * 15, easing: E_OUT, fill: 'backwards' }));
  }

  /* ── 대시보드: 처음 보일 때 큰 숫자 오르기 · 막대 자라기 ── */
  function countUp(scope) {
    const tw = D.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
    const list = [];
    while (tw.nextNode()) {
      const t = tw.currentNode, s = t.nodeValue.trim(), el = t.parentElement;
      if (!/^[\d,]{1,9}(\.\d)?$/.test(s) || !el) continue;
      const fs = parseFloat(getComputedStyle(el).fontSize); if (fs < 22) continue;
      const r = el.getBoundingClientRect(); if (!r.height || r.top > innerHeight) continue;
      list.push([t, s]);
    }
    list.slice(0, 12).forEach(([t, s]) => {
      const end = parseFloat(s.replace(/,/g, '')); if (!(end > 1)) return;
      const dec = (s.split('.')[1] || '').length, comma = s.includes(',');
      const fmt = (v) => { const x = v.toFixed(dec); return comma ? Number(x).toLocaleString('en-US', { minimumFractionDigits: dec }) : x; };
      const t0 = performance.now(), dur = 350;
      let last = '';
      const put = (v) => { t.nodeValue = t.nodeValue.replace(/[\d,.]+/, v); last = t.nodeValue; };
      const step = (now) => { if (t.nodeValue !== last) return;   // 앱이 값을 변경 → 앱 값 그대로
        const p = Math.max(0, Math.min(1, (now - t0) / dur)), e = 1 - Math.pow(1 - p, 3);
        put(p < 1 ? fmt(end * e) : s); if (p < 1) requestAnimationFrame(step); };
      put(fmt(0)); requestAnimationFrame(step);
      setTimeout(() => { if (t.nodeValue === last) put(s); }, dur + 200);   /* 화면이 가려져 그리기 신호가 멈춰도 끝 값으로 맞춤(0 아래 · 중간 값으로 굳는 것 방지, 261212 눈검수) */
    });
  }
  function chartsGrow(scope) {
    scope.querySelectorAll('svg').forEach((svg) => {
      const r = svg.getBoundingClientRect(); if (r.width < 120 || r.height < 60 || r.top > innerHeight) return;
      const bars = [...svg.querySelectorAll('rect')].filter((x) => { const b = x.getBoundingClientRect(); return b.width > 2 && b.width < r.width * 0.5 && b.height > 2; });
      bars.forEach((b, i) => { if (b.getAttribute('transform') || b.closest('[transform*="rotate"]')) return;
        b.style.transformBox = 'fill-box'; b.style.transformOrigin = 'bottom';
        const a = b.animate([{ transform: 'scaleY(0)' }, { transform: 'none' }], { duration: 300, delay: Math.min(i, 12) * 12, easing: E_OUT, fill: 'backwards' });
        a.onfinish = a.oncancel = () => { b.style.transformBox = ''; b.style.transformOrigin = ''; }; });
      svg.querySelectorAll('polyline, path').forEach((p) => {
        const sw = parseFloat(getComputedStyle(p).strokeWidth) || 0, fill = getComputedStyle(p).fill;
        if (sw < 1.5 || (fill && fill !== 'none' && alpha(fill) > 0.5) || !p.getTotalLength) return;
        let L = 0; try { L = p.getTotalLength(); } catch (e) {} if (L < 60) return;
        p.animate([{ strokeDasharray: L, strokeDashoffset: L }, { strokeDasharray: L, strokeDashoffset: 0 }], { duration: 400, easing: E_STD });
      });
      svg.querySelectorAll('circle').forEach((c) => {
        const da = getComputedStyle(c).strokeDasharray; if (!da || da === 'none') return;   // 원 조각: 길이 0에서 제 길이로
        const parts = da.split(/[ ,]+/).map(parseFloat); if (parts.length < 2 || !(parts[0] >= 0)) return;
        const L = parts[0] + parts[1];
        c.animate([{ strokeDasharray: `0 ${L}` }, { strokeDasharray: da }], { duration: 380, easing: E_OUT });
      });
    });
  }
  let shown = false;
  let showT = 0;
  function onShow(swap) {
    const root = D.getElementById('out'); if (!root || D.body.dataset.built !== '1' || (FE && !FE.classList.contains('on'))) return;   // 이 화면이 맡은 메뉴일 때만(넘겨주는 앞 화면은 그대로)
    if (performance.now() - showT < 400) return; showT = performance.now();
    const main = root.querySelector('[data-pgwrap]') || root;
    lastMenu = menuKey(); countUp(main); chartsGrow(main);
    if (swap) return;   // 화면(iframe)을 바꾸는 중이면 입구가 화면째 흐려 변경 — 안쪽까지 또 흐리면 두 번 깜빡임
    main.animate([{ opacity: 0.001, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 150, easing: E_OUT });
  }
  // 이 화면이 보이게 되면(입구가 iframe을 켬) 한 번 + 메뉴를 옮길 때마다
  let lastMenu = '';
  let isAct = false;   // 이 화면이 지금 켜져 있나(꺼진 채 이동을 받으면 = 화면 변경)
  W.addEventListener('message', (e) => { const d = e.data; if (!d || !d.hada || d.from) return;
    if ('act' in d) { const was = isAct; isAct = !!d.act; if (d.act) setTimeout(() => { if (!shown || d.goto) onShow(!was); shown = true; }, 30); }
    else if (d.goto) { const sw = !isAct; setTimeout(() => onShow(sw), 30); } });
  // 이전·다음(날·주·달) 넘기기: 바뀐 목록이 그 방향에서 밀려 들어옴
  function navSlide(btn) {
    const lab = (btn.getAttribute('aria-label') || btn.title || btn.textContent || '').trim();
    const dir = /^(다음|next)/i.test(lab) ? 1 : /^(이전|prev)/i.test(lab) ? -1 : 0;
    if (!dir || btn.closest('[role=dialog],[role=menu],aside')) return;
    const main = D.querySelector('#out [data-pgwrap]'); if (!main) return;
    setTimeout(() => {
      let best = null, area = 0;
      main.querySelectorAll('*').forEach((el) => { if (el.closest('aside')) return; const o = getComputedStyle(el).overflowY; if (o !== 'auto' && o !== 'scroll') return;
        const r = el.getBoundingClientRect(), a = r.width * r.height; if (a > area && r.height > 160) { area = a; best = el; } });
      const t = best || main;
      t.animate([{ opacity: 0.2, transform: `translateX(${dir * 12}px)` }, { opacity: 1, transform: 'none' }], { duration: 160, easing: E_OUT });
    }, 20);
  }
  D.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button,[role=button]'); if (b) navSlide(b); }, true);
  const menuKey = () => { try { const s = typeof comp !== 'undefined' && comp && comp.state; return s ? s.rs + ',' + s.ss + ',' + JSON.stringify(s.tab ?? s.sTab ?? '') : ''; } catch (e) { return ''; } };

  function start() {
    mo.observe(D.body, { childList: true, subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['style', 'aria-selected', 'data-on', 'aria-checked', 'checked', 'class', 'hidden'] });
    if (!hookDraw()) { let n = 0; const t = setInterval(() => { if (hookDraw() || ++n > 40) clearInterval(t); }, 50); }
    const gate = D.getElementById('gate');
    if (gate) new MutationObserver(() => { if (!gate.hidden) gateEnter(gate); }).observe(gate, { childList: true });
    if (gate && !gate.hidden) gateEnter(gate);
    // 같은 화면 안에서 메뉴만 바뀔 때(설정 5개 등)
    lastMenu = menuKey();
    D.addEventListener('click', () => setTimeout(() => { const k = menuKey(); if (k && lastMenu && k.split(',').slice(0, 2).join() !== lastMenu.split(',').slice(0, 2).join()) onShow(); lastMenu = k; }, 40), true);
  }
  if (D.body) start(); else D.addEventListener('DOMContentLoaded', start);
})();
