/* 모바일 부품(261213, 대표 "막히는 지점은 부품으로") — 좁은 폭(767 이하) 모바일 층(tools/mobile.js)이 쓰는 마크업 한 곳.
 * 공용 부품(데스크톱 화면 iframe 안 엔진이 그림)은 맨 위 문서의 모바일 층에 닿지 않아, 이렇게 푼다:
 *   ① 모양 원본 = 공용 부품 CSS — 체크 부품 .ck-seg · .ck-pill 규칙은 빌드 때 엔진 조각(parts/core/01-markup.txt)에서 그대로 실어 옴(tools/mobile.cjs). 모바일은 터치 높이만 mobile.css에서 덧씀.
 *   ② 색 원본 = 엔진 옵션 팔레트(서버 10색, OPTPAL) — 실행 때 엔진에서 읽어 토큰 클래스(.m-c-<색> 바탕+글자 · .m-d-<색> 점 · .m-t-<색> 글자)를 만듦(MP.tokens). 부품은 색 이름(열쇠)만 받음.
 *   ③ 모바일 전용(하단 탭 · 시트 · 머리 줄 · 날짜 줄 등)은 mobile.css.
 * 규칙: 이 파일과 mobile.js에는 색 값(#…)과 style 글을 쓰지 않는다 — 클래스와 색 열쇠만. mobile.js는 마크업도 쓰지 않고 MP만 부름. 시험 = node tools/mobile-check.cjs
 * 부품 인자: c = 색 열쇠(팔레트 열쇠 'green' 등 · 'base' = 기본 회색 · 'plain' = 흰 바탕 · 'acc' = 강조 파랑), v = 꾸밈 이름(정해진 낱말만, 아래 각 부품 주석). */
const MP = (function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const attrs = (o) => Object.keys(o || {}).filter((k) => o[k] != null && o[k] !== false).map((k) => ' ' + k + (o[k] === true ? '' : '="' + esc(o[k]) + '"')).join('');
  const da = (a, v, x) => attrs(Object.assign({ 'data-a': a, 'data-v': v }, x || {}));
  const ck = (k) => String(k || 'base').replace(/[^a-z]/g, '') || 'base';   // 색 열쇠 → 클래스 조각
  const cls = (...a) => a.filter(Boolean).join(' ');
  /* 아이콘(Feather 선, 24 격자) */
  const icon = (d, s) => '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"></path></svg>';
  /* 아이콘 단추 44 (머리 줄 · 시트 닫기 · 날짜 넘기기) — o = { a, v, label, d, dot, size, disabled } */
  const ib = (o) => '<button type="button" class="m-ib"' + da(o.a, o.v, { 'aria-label': o.label, disabled: !!o.disabled }) + '>' + icon(o.d, o.size || 20) + (o.dot ? '<i class="m-dot"></i>' : '') + '</button>';
  /* 일반 단추 44(시트·확인 창 아래는 48) — kind: '' | 'pri'(주 동작) | 'tx'(글만) | 'kko'(알림톡 노랑) · chip = 고르기 칩 */
  const btn = (o) => '<button type="button" class="' + cls('m-btn', o.kind && 'm-' + o.kind, o.chip && 'm-chip') + '"' + da(o.a, o.v, Object.assign({ 'aria-pressed': o.pressed == null ? null : String(!!o.pressed), disabled: !!o.disabled }, o.attrs || {})) + '>' + (o.d ? icon(o.d, 18) : '') + esc(o.label) + '</button>';
  /* 알약(상태 글) — c = 색 열쇠, pre = 이름 앞에 붙는 작은 알약 */
  const pill = (t, c, pre) => '<span class="' + cls('m-pill', 'm-c-' + ck(c), pre && 'm-pill-pre') + '">' + esc(t) + '</span>';
  /* 체크 알약 = 공용 체크 부품 .ck-pill(모양 원본 그대로) + 색 열쇠 — b = 숫자(없으면 글만) */
  const cpill = (label, c, b) => '<span class="' + cls('ck-pill', 'm-cpill', 'm-c-' + ck(c)) + '">' + esc(label) + (b != null ? ' <b>' + esc(b) + '</b>' : '') + '</span>';
  /* 이름 칸 꾸밈 v: 'normal'(굵기 500) · 'num'(숫자 폭 고정) · 'wrap'(굵기 500 + 줄바꿈 허용) */
  const NV = { normal: 'm-n5', num: 'm-num', wrap: 'm-n5 m-wrap' };
  const MK = '<span class="m-ckmk m-c-purple">보강</span>';   // 보강 꼬리표(상태 아님, C-P18) — 색 = 엔진 팔레트 보라

  return {
    esc, icon, ib, btn, pill, cpill,
    /* 색 토큰 CSS — pal = 엔진 팔레트 [{ key, bg, ink, dot }](E.palette). 색 값은 엔진에서만 옴 */
    tokens: (pal) => pal.map((p) => { const k = ck(p.key); return '#m .m-c-' + k + '{background:' + p.bg + ';color:' + p.ink + '}#m .m-t-' + k + '{color:' + p.ink + '}#m .m-d-' + k + '{background:' + p.dot + '}'; }).join(''),
    /* 화면 한 장 = 머리 + (도구 줄) + 본문(#m-body) + 아래 동작 줄 또는 하단 탭 — o = { head, tool, body, act, tab }(모두 HTML) */
    frame: (o) => o.head + (o.tool ? '<div class="m-tool">' + o.tool + '</div>' : '') + '<main class="m-body' + (o.act ? ' m-noTab' : '') + '" id="m-body">' + o.body + '</main>' + (o.act ? '<div class="m-act">' + o.act + '</div>' : o.tab),
    /* M1 머리 줄 56 — o = { title, back, backD, icons:[{a,label,d,dot}] } */
    head: (o) => '<header class="m-head"><div class="m-hl">' + (o.back ? ib({ a: 'back', label: '뒤로', d: o.backD }) : '') + '</div><h1>' + esc(o.title) + '</h1><div class="m-hr">' + (o.icons || []).map(ib).join('') + '</div></header>',
    /* M5 하단 탭 64 — tabs = [[열쇠, 이름, 아이콘]], cur = 지금 열쇠, badge = { 열쇠: 수 } */
    tabbar: (tabs, cur, badge) => '<nav class="m-tab" aria-label="아래 탭">' + tabs.map(([k, l, d]) => '<button type="button"' + da('tab', k, { 'aria-current': cur === k ? 'page' : null }) + '><span class="m-ti">' + icon(d, 24) + (badge && badge[k] ? '<i class="m-nb">' + esc(badge[k]) + '</i>' : '') + '</span>' + esc(l) + '</button>').join('') + '</nav>',
    toolText: (t) => '<span class="m-tt">' + esc(t) + '</span>',
    /* 묶음 제목 줄(붙어 있음) — right = 오른쪽 작은 글, rightHtml = 오른쪽 단추 등, still = 붙지 않음 */
    sec: (t, right, rightHtml, still) => '<div class="' + cls('m-sec', still && 'm-sec0') + '">' + esc(t) + ((right != null || rightHtml) ? '<span class="m-sp"></span>' : '') + (right != null ? '<small>' + esc(right) + '</small>' : '') + (rightHtml || '') + '</div>',
    /* 목록 줄 56(one = 한 줄 44) — o = { a(없으면 div), v, attrs, left(HTML), leftSub(왼쪽 회색), name, namePre(이름 앞 알약 HTML), nameV(꾸밈), nameHtml, sub, subFirst(보조 글이 위), right(HTML), rightWide(사이 8), off, one } */
    row: (o) => { const t = o.a ? 'button' : 'div';
      const n = o.nameHtml != null ? o.nameHtml : '<span class="' + cls('m-n', NV[o.nameV]) + '">' + (o.namePre || '') + esc(o.name) + '</span>', s = o.sub != null && o.sub !== '' ? '<span class="m-s">' + esc(o.sub) + '</span>' : '';
      return '<' + t + (t === 'button' ? ' type="button"' : '') + ' class="' + cls('m-row', o.one && 'm-r1', o.off && 'm-off') + '"' + (o.a ? da(o.a, o.v, o.attrs) : '') + '>' + (o.left != null ? '<span class="' + cls('m-l', o.leftSub && 'm-l-sub') + '">' + o.left + '</span>' : '') +
        '<span class="m-m">' + (o.subFirst ? s + n : n + s) + '</span>' + (o.right != null ? '<span class="' + cls('m-r', o.rightWide && 'm-r8') + '">' + o.right + '</span>' : '') + '</' + t + '>'; },
    /* 왼쪽 색 점 — c = 색 열쇠, small = 8px */
    dot: (c, small) => '<span class="' + cls('m-cd', 'm-d-' + ck(c), small && 'm-dot8') + '"></span>',
    /* 숫자 카드 3개(홈 숫자 카드 C-P29 규격) — cards = [{ a, v, label, n, unit, c(숫자 글자 색 열쇠, 없으면 기본) }] */
    sum: (cards) => '<div class="m-sum">' + cards.map((x) => '<button type="button"' + da(x.a, x.v) + '><span>' + esc(x.label) + '</span><b' + (x.c ? ' class="m-t-' + ck(x.c) + '"' : '') + '>' + esc(x.n) + '<i>' + esc(x.unit) + '</i></b></button>').join('') + '</div>',
    /* 이름-값 줄 — 값이 비면 '비어 있음' */
    kv: (k, v) => '<div class="m-kv"><span>' + esc(k) + '</span><span>' + (v ? esc(v) : '<span class="m-nil">비어 있음</span>') + '</span></div>',
    /* 안내 글 — v: 'top'(아래 여백 0, 시트 위 안내) · 'body'(본문 크기) */
    note: (t, v) => '<div class="' + cls('m-note', v === 'top' && 'm-note0', v === 'body' && 'm-note-body') + '">' + esc(t) + '</div>',
    empty: (t) => '<div class="m-empty">' + esc(t) + '</div>',
    skel: (n) => '<div class="m-skel" aria-label="불러오는 중">' + '<i></i>'.repeat(n || 6) + '</div>',
    /* 찾기 칸 48(글자 16 — iOS 확대 막음) */
    find: (o) => '<label class="m-find">' + icon(o.d, 18) + '<input id="' + esc(o.id) + '" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" placeholder="' + esc(o.ph) + '" aria-label="' + esc(o.label) + '" value="' + esc(o.value) + '"></label>',
    /* 나눔 탭 [정보|출결|학습] — 열린 것 i */
    segTabs: (label, items, i) => '<div class="m-segt" role="tablist" aria-label="' + esc(label) + '">' + items.map((x, k) => '<button type="button" role="tab"' + da('dtab', k, { 'aria-selected': String(i === k) }) + '>' + esc(x) + '</button>').join('') + '</div>',
    /* 출결 나눔 단추 = 공용 체크 부품 .ck-seg(모양 원본) + 모바일 터치 44(.m-seg) — o = { label, btns:[{ a, v, attrs, on, can, c(고른 색 열쇠), text }] } */
    seg: (o) => '<span class="ck-seg m-seg" role="group" aria-label="' + esc(o.label) + '">' + o.btns.map((b) => '<button type="button"' + (b.on ? ' class="m-c-' + ck(b.c) + '"' : '') + da(b.a, b.v, Object.assign({ 'aria-pressed': String(!!b.on), disabled: !b.can }, b.attrs || {})) + '>' + esc(b.text) + '</button>').join('') + '</span>',
    /* 체크 묶음(체크 부품 묶음 제목 + 줄) — o = { now, title, count, chip:[글, 색 열쇠], sum, allBtn(HTML), rows(HTML) } */
    /* '지금' 묶음 모양 = 공용 체크 부품의 [data-ck] [data-cknow="1"] 규칙 그대로(엔진 조각에서 실어 옴) — 밖 상자가 data-ck, 묶음이 data-cknow */
    ckGroup: (o) => '<div data-ck="m"><div class="m-ckg"' + (o.now ? ' data-cknow="1"' : '') + '><div class="m-ckh"><div class="m-ckt"><b>' + esc(o.title) + '</b><span class="m-ckn">' + esc(o.count) + '</span>' + (o.chip ? '<span class="m-ckc m-c-' + ck(o.chip[1]) + '">' + esc(o.chip[0]) + '</span>' : '') + '</div>' +
      '<div class="m-cks"><span>' + esc(o.sum) + '</span>' + (o.allBtn || '') + '</div></div>' + o.rows + '</div></div>',
    /* 체크 줄 = 공용 체크 줄 .ck-r(모양 원본) + 모바일 두 줄 높이(.m-ckr) — o = { attrs(왼쪽 누르기), name, mk(보강 꼬리표 = 보라 토큰), school, extra, seg(HTML) } */
    ckRow: (o) => '<div class="ck-r m-ckr"><span class="m-m"' + attrs(o.attrs) + '><span class="m-ckl"><span class="m-n">' + esc(o.name) + '</span>' + (o.mk ? MK : '') + (o.school != null ? '<span class="m-cksc">' + esc(o.school) + '</span>' : '') + '</span>' + (o.extra ? '<span class="m-s">' + esc(o.extra) + '</span>' : '') + '</span>' + (o.seg || '') + '</div>',
    ckName: (name, mk) => '<span class="m-ckl"><span class="m-n">' + esc(name) + '</span>' + (mk ? MK : '') + '</span>',
    ckAll: (a, v, on, label) => '<button type="button" class="m-ckb"' + da(a, v, { disabled: !on }) + '>' + esc(label) + '</button>',
    /* 고르기 줄(라디오) 56 */
    opt: (o) => '<button type="button" class="m-opt"' + da(o.a, o.v, { 'aria-pressed': String(!!o.on) }) + '><span class="m-rad"></span><span class="m-m"><span class="m-n">' + esc(o.name) + '</span><span class="m-s">' + esc(o.sub) + '</span></span></button>',
    /* 기간 넘김 머리(공용 부품 parts/tpl/period-nav.html · pnMake과 같은 꼴 [‹] 기간 [›] [오늘]) — 모양은 mobile-core-css가 그 부품에서 잘라 옴(.m-pn*)
       o = { label, t, a(넘김 동작), prev:{ v, label, d, disabled }, next:{ … }, today:{ a, label, disabled } } */
    pnav: (o) => { const arr = (x) => '<button type="button" class="m-pna"' + da(o.a, x.v, { 'aria-label': x.label, title: x.label, disabled: !!x.disabled }) + '>' + icon(x.d, 20) + '</button>';
      return '<div class="m-pn" role="group" aria-label="' + esc(o.label) + '">' + arr(o.prev) + '<span class="m-pnt">' + esc(o.t) + '</span>' + arr(o.next) + '<button type="button" class="m-pnd"' + da(o.today.a, '', { disabled: !!o.today.disabled }) + '>' + esc(o.today.label) + '</button></div>'; },
    /* 날짜 한 주 줄(고르기만 — 주 넘김은 위 pnav) — o = { label, days:[{ v, on, off, label, top, n }] } */
    days: (o) => '<div class="m-days" role="group" aria-label="' + esc(o.label) + '">' + o.days.map((d) => '<button type="button"' + da('day', d.v, { 'aria-pressed': String(!!d.on), 'aria-label': d.label, disabled: !!d.off }) + '><span>' + esc(d.top) + '</span><b>' + esc(d.n) + '</b></button>').join('') + '</div>',
    chips: (label, html) => '<div class="m-chips" role="group" aria-label="' + esc(label) + '">' + html + '</div>',
    field: (o) => '<div class="m-fld"><input id="' + esc(o.id) + '" type="text" maxlength="' + (o.max || 40) + '" autocomplete="off" enterkeyhint="done" aria-label="' + esc(o.label) + '" placeholder="' + esc(o.ph) + '" value="' + esc(o.value) + '"></div>',
    /* 아래 시트 — o = { title, body(HTML), foot(HTML), closeD, loading } · 닫기 = data-a="shx" */
    sheet: (o) => '<div class="m-scrim" data-a="shx"></div><div class="m-sh" role="dialog" aria-modal="true" aria-label="' + esc(o.title) + '">' + (o.loading ? o.body : '<div class="m-shh"><b>' + esc(o.title) + '</b>' + ib({ a: 'shx', label: '닫기', d: o.closeD }) + '</div><div class="m-shb">' + o.body + '</div>' + (o.foot ? '<div class="m-shf">' + o.foot + '</div>' : '')) + '</div>',
    /* 확인 창 — o = { title, text, btns:[{ label, kind:'pri'|'tx' }] } · 단추 = data-a="dlb" data-v=순번, 바깥 = data-a="dlx" */
    dialog: (o) => '<div class="m-scrim" data-a="dlx"></div><div class="m-dl" role="alertdialog" aria-modal="true" aria-label="' + esc(o.title) + '"><b>' + esc(o.title) + '</b><p>' + esc(o.text) + '</p><div class="m-dlf">' + o.btns.map((b, i) => btn({ a: 'dlb', v: i, kind: b.kind, label: b.label })).join('') + '</div></div>',
    /* 알림(5초) 안쪽 — act = 단추 글(되돌리기 등) */
    toast: (msg, act) => '<span>' + esc(msg) + '</span>' + (act ? '<button type="button" data-a="undo">' + esc(act) + '</button>' : ''),
    /* 알림톡 미리보기 — head = 묶음 제목(예: 기본 정보), lines = ['학생: …', …] */
    kakao: (top, kind, head, lines) => '<div class="m-kk"><small>' + esc(top) + '</small><div class="m-kkc"><div>알림톡</div><div><b class="m-kkt">' + esc(kind) + '</b><div><b class="m-kkh">[' + esc(head) + ']</b>' + lines.map((x) => '<br>• ' + esc(x)).join('') + '</div></div></div></div>',
    small: (t) => '<span class="m-small">' + esc(t) + '</span>',
    /* 전화 · 문자 단추 44(테두리) — kind 'tel' | 'sms' */
    call: (kind, num, label, d) => '<a class="m-ib m-call" href="' + kind + ':' + esc(num) + '" aria-label="' + esc(label) + '">' + icon(d, 20) + '</a>',
    pills: (html) => '<div class="m-pills">' + html + '</div>',
    /* 머리 글자 동그라미 40(메뉴 사용자) */
    avatar: (t) => '<span class="m-av">' + esc(t) + '</span>'
  };
})();
