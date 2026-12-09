/* 하다 v3 관리 앱 · 모바일 1차 (tools/mobile.cjs가 docs/index.html에 덧붙임 — 과제 261208-v3모바일1차, 대표 261208 "1안으로 시작해")
 * 좁은 폭(767 이하)일 때만 켜지는 층: 하단 탭 1안(오늘 · 수업 · 학생 · 보강 · 메뉴) + 알림(오늘 머리 줄 종).
 * 데이터·규칙은 새로 만들지 않는다 — 데스크톱 화면(iframe)의 comp를 그대로 읽고, 바꿀 때도 그 화면의 단추 함수를 부른다:
 *   출결 = 출결 화면(att) selBtns·clsAllA·mkCands·askYes … · 보강 = 보강 표(makeup) edBuild·edCommit · 학생 = 학생 표(stu) stuData ·
 *   시간표·담당 강사 = 클래스 화면(cls) ttL·stuData · 확인할 것 = 홈(dash) homeVals · 알림(종) = 학생 표(stu) bellList(홈·출결 화면 comp에는 읽음 표시에 쓰는 flash가 없어 학생 표 것을 씀) · 발송 = 연락처·발송 이력(sends).
 * 바뀐 값은 그 화면 저장(브라우저)으로 들어가 데스크톱 폭에서도 같은 값이 보인다. 데스크톱(768 이상)에서는 아무것도 하지 않음.
 */
(function () {
  const MQ = matchMedia('(max-width: 767px)'), MENU = __MENU__;
  const D = document, root = D.getElementById('m'), gate = D.getElementById('gate');
  if (!root) return;
  root.innerHTML = '<div id="m-v"></div><div id="m-sheet" hidden></div><div id="m-dlg" hidden></div><div id="m-toast" role="status" hidden></div>';
  const V = D.getElementById('m-v'), SH = D.getElementById('m-sheet'), DL = D.getElementById('m-dlg'), TO = D.getElementById('m-toast');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const IC = (d, s) => '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"></path></svg>';
  const P = {
    home: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10',
    att: 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM16 2v4M8 2v4M3 10h18M9 16l2 2 4-4',
    user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
    mk: 'M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3',
    menu: 'M3 12h18M3 6h18M3 18h18',
    bell: 'M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0',
    ref: 'M23 4v6h-6M20.49 15a9 9 0 1 1-2.12-9.36L23 10',
    back: 'M15 18l-6-6 6-6', x: 'M18 6 6 18M6 6l12 12', right: 'M9 18l6-6-6-6', left: 'M15 18l-6-6 6-6',
    find: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35',
    phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8.1 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
    sms: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
    copy: 'M9 9h11v11H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1',
    out: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9', send: 'M22 2 11 13M22 2l-7 20-4-9-9-4z'
  };
  const SM = { A: ['출석', '#DDF1E3', '#1E6B3A'], L: ['지각', '#FDEBD9', '#8A4A0B'], X: ['결석', '#FBE4E1', '#9B2C20'] };   // 출결 화면 SM과 같은 색
  const ST = { '재원': ['#DDF1E3', '#1E6B3A'], '신규문의': ['#E1EAFB', '#2349A3'], '수강 예정': ['#E1EAFB', '#2349A3'], '수강 보류': ['#FDEBD9', '#8A4A0B'], '등록 보류': ['#FDEBD9', '#8A4A0B'], '퇴원': ['#EFEEEB', '#6B6962'],
    '배정 전': ['#FDEBD9', '#8A4A0B'], '배정됨': ['#E1EAFB', '#2349A3'], '끝남': ['#EFEEEB', '#6B6962'], '실패': ['#FBE4E1', '#9B2C20'], '성공': ['#DDF1E3', '#1E6B3A'] };
  const pill = (t, c) => '<span class="m-pill"' + (c ? ' style="background:' + c[0] + ';color:' + c[1] + '"' : '') + '>' + esc(t) + '</span>';
  const DK = ['일', '월', '화', '수', '목', '금', '토'], p2 = (x) => String(x).padStart(2, '0');
  const TODAY = '2026-12-09', NOW = 17 + 50 / 60;   // 시제품 '오늘'·'지금' = 홈 today()·출결 NOW와 같은 값
  const dOf = (iso) => new Date(iso + 'T00:00:00'), isoOf = (d) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const addD = (iso, n) => { const d = dOf(iso); d.setDate(d.getDate() + n); return isoOf(d); };
  const lab = (iso) => { const d = dOf(iso); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + DK[d.getDay()] + ')'; };
  const hm = (h) => { const H = Math.floor(h + 1e-6), N = Math.round((h - H) * 60); return H + ':' + p2(N); };

  /* ── 데스크톱 화면(iframe) 붙잡기 — 안 불러온 화면은 불러옴(입구 load와 같은 방법) ── */
  const fr = (id) => D.getElementById('f-' + id);
  function C(id) {
    const f = fr(id); if (!f) return null;
    if (!f.getAttribute('src') && f.dataset.src) f.setAttribute('src', f.dataset.src);
    try { const w = f.contentWindow; if (!w || !w.document || w.document.readyState !== 'complete') return null; const c = w.eval('typeof comp!=="undefined"?comp:null'); return c && c.state ? c : null; } catch (e) { return null; }
  }
  let waitT = null;
  function need(ids) { const out = {}; let ok = true; ids.forEach((id) => { out[id] = C(id); if (!out[id]) ok = false; }); if (!ok) { clearTimeout(waitT); waitT = setTimeout(render, 200); } return ok ? out : null; }
  const SKEL = '<div class="m-skel" aria-label="불러오는 중">' + '<i></i>'.repeat(6) + '</div>';

  /* 출결 화면 값 — 오늘(dayOff 0) 기준으로 renderVals를 빌려 씀(그 화면 상태는 그대로 둠) */
  function attV(c, extra) { const s0 = c.state; c.state = Object.assign({}, s0, { dayOff: 0, clsSel: null }, extra || {}); let v; try { v = c.renderVals(); } finally { c.state = s0; } return v; }
  function attDay(c) {
    const LS = c.attDay(Object.assign({}, c.state, { dayOff: 0 })), v = attV(c), G = v.listGroups || [], marks = c.state.marks || {}, mk = c.state.mk || {};
    return LS.map((l, li) => { const g = G[li] || {}, keys = l.who.map((_, si) => l.id + '-' + l.sis[si]);
      const done = keys.filter((k) => marks[k]).length;
      return { li, id: l.id, name: l.name, t: l.t, s: l.s, e: l.e, n: l.who.length, ghost: !!l.ghost, moved: !!l.moved, teacher: g.teacher || '', kind: g.kind || '', color: l.ink, done, ghostText: g.ghostText || '',
        who: l.who.map((w, si) => ({ si, name: w[0], grade: w[1], mkFrom: w[3] || '', k: keys[si], m: marks[keys[si]] || '', mk: mk[keys[si]] || null, rs: (c.state.reason || {})[keys[si]] || '', note: (g.rows && g.rows[si] && g.rows[si].note) || '' })) }; });
  }
  const mkRows = (c) => c.stuData().filter((r) => !r.draft);
  const fv = (r, a) => (r && r.f && r.f[a] != null ? String(r.f[a]) : '');

  /* ── 상태 ── */
  const RKEY = 'hada-v3-m';
  let M = { tab: 'today', stack: [], q: '' };
  try { const o = JSON.parse(sessionStorage.getItem(RKEY) || 'null'); if (o && o.tab) M.tab = o.tab; } catch (e) {}
  const keep = () => { try { sessionStorage.setItem(RKEY, JSON.stringify({ tab: M.tab })); } catch (e) {} };
  const top = () => M.stack[M.stack.length - 1] || null;
  const scrolls = {};
  let SHEET = null, DLG = null;
  const on = () => MQ.matches && gate && gate.hidden;

  /* 뒤로가기: 대화상자 → 시트 → 상세 → 탭 홈(가이드 4장). 열 때마다 기록 한 칸, 닫기 단추는 history.back() */
  let depth = 0, skip = 0;   // depth = 이 층이 넣은 기록 칸 수, skip = 단추로 닫아서 생기는 popstate는 건너뜀
  function pushH() { depth++; try { history.pushState({ hadaM: depth }, '', location.href); } catch (e) {} }
  function back() { if (!closeTop()) return; if (depth > 0) { depth--; skip++; history.back(); } }
  function closeTop() { if (DLG) { DLG = null; paintDlg(); return true; } if (SHEET) { const rs = SHEET.k === 'rs'; SHEET = null; paintSheet(); if (rs) render(); return true; } if (M.stack.length) { M.stack.pop(); render(); return true; } return false; }
  window.addEventListener('popstate', () => { if (skip > 0) { skip--; return; } if (!on()) return; if (depth > 0) { depth--; closeTop(); } });
  function go(view) { M.stack.push(view); pushH(); render(true); }
  function sheet(s) { SHEET = s; pushH(); paintSheet(); }
  function dialog(d) { DLG = d; pushH(); paintDlg(); }
  function setTab(t) {
    if (M.tab === t && !M.stack.length) { const b = D.getElementById('m-body'); if (b) b.scrollTo({ top: 0, behavior: 'smooth' }); return; }   // 지금 탭을 다시 누르면 맨 위로
    const n = M.stack.length + (SHEET ? 1 : 0) + (DLG ? 1 : 0); M.stack = []; SHEET = null; DLG = null; paintSheet(); paintDlg();
    if (n && depth >= n) { depth -= n; skip++; try { history.go(-n); } catch (e) { skip--; } }
    toastOff(); M.tab = t; M.q = ''; M.qDone = 0; keep(); render(true);
  }

  /* ── 알림(아래, 탭 바로 위) — 표시 시간은 데스크톱 알림 부품과 같은 5초 ── */
  let toT = null, toUndo = null;
  function toastOff() { clearTimeout(toT); TO.hidden = true; toUndo = null; }
  function toast(msg, undo, act) {
    toUndo = undo || act || null; TO.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button type="button" data-a="undo">되돌리기</button>' : act ? '<button type="button" data-a="undo">' + esc(act.label) + '</button>' : '');
    TO.hidden = false; TO.classList.toggle('m-up', !!(V.querySelector('.m-act'))); TO.classList.toggle('m-top', !!SHEET); clearTimeout(toT); toT = setTimeout(() => { TO.hidden = true; toUndo = null; }, 5000);
  }

  /* ── 화면 그리기 ── */
  function head(o) {
    const L = o.back ? '<button type="button" class="m-ib" data-a="back" aria-label="뒤로">' + IC(P.back, 20) + '</button>' : '';
    const R = (o.icons || []).map((b) => '<button type="button" class="m-ib" data-a="' + b.a + '" aria-label="' + esc(b.label) + '">' + IC(b.d, 20) + (b.dot ? '<i class="m-dot"></i>' : '') + '</button>').join('');
    return '<header class="m-head"><div class="m-hl">' + L + '</div><h1>' + esc(o.title) + '</h1><div class="m-hr">' + R + '</div></header>';
  }
  function tabbar(badge) {
    const T = [['today', '오늘', P.home], ['cls', '수업', P.att], ['stu', '학생', P.user], ['mk', '보강', P.mk], ['menu', '메뉴', P.menu]];
    return '<nav class="m-tab" aria-label="아래 탭">' + T.map(([k, l, d]) => '<button type="button" data-a="tab" data-v="' + k + '"' + (M.tab === k ? ' aria-current="page"' : '') + '><span class="m-ti">' + IC(d, 24) + (badge[k] ? '<i class="m-nb">' + badge[k] + '</i>' : '') + '</span>' + l + '</button>').join('') + '</nav>';
  }
  let lastKey = '';
  function render(fresh) {
    if (!on()) return;
    const b0 = D.getElementById('m-body'); if (b0 && lastKey) scrolls[lastKey] = b0.scrollTop;
    const t = top(), key = t ? t.v + ':' + (t.id || '') : M.tab;
    let o; try { o = t ? VIEWS[t.v](t) : VIEWS[M.tab](); } catch (e) { console.error(e); o = { title: '하다', body: '<div class="m-empty">화면을 그리지 못했어요. 새로고침해 주세요.</div>' }; }
    const badge = {}; try { const c = C('makeup'); if (c) { const a = C('att'), n = mkRows(c).filter((r) => r.status === '배정 전').length + (a ? absentNeed(a).filter((x) => !x.w.mk).length : 0); if (n) badge.mk = n; } } catch (e) {}
    const hasAct = !!o.act;
    V.innerHTML = head(o) + (o.tool ? '<div class="m-tool">' + o.tool + '</div>' : '') + '<main class="m-body' + (hasAct ? ' m-noTab' : '') + '" id="m-body">' + o.body + '</main>' + (hasAct ? '<div class="m-act">' + o.act + '</div>' : tabbar(badge));
    const b = D.getElementById('m-body'); if (b) b.scrollTop = fresh && key !== lastKey && top() ? 0 : (scrolls[key] || 0);
    lastKey = key;
    if (o.after) o.after();
  }

  /* ── 오늘(홈) — 가이드 8-1: 요약 칸 3개 · 지금·다음 수업 · 확인할 것 · 주 동작 없음 ── */
  function lessonRow(l, opts) {
    const now = l.s <= NOW && NOW < l.e, past = l.e <= NOW, left = l.n - l.done;
    const R = l.ghost ? pill('옮김') : left ? pill('미체크 ' + left + '명', ['#FDEBD9', '#8A4A0B']) : pill('체크 완료', ['#DDF1E3', '#1E6B3A']);
    return '<button type="button" class="m-row' + (l.ghost ? ' m-off' : '') + '" data-a="lesson" data-v="' + l.li + '"><span class="m-l">' + esc(l.t.split('–')[0]) + '</span><span class="m-m"><span class="m-n">' + (now ? '<span class="m-pill" style="height:20px;margin-right:6px;background:#E1EAFB;color:#2349A3">지금</span>' : '') + esc(l.name) + '</span><span class="m-s">' + esc(l.ghost ? l.ghostText : l.t + ' · ' + l.teacher + ' · 출결 ' + l.done + '/' + l.n) + '</span></span><span class="m-r">' + R + IC(P.right, 16) + '</span></button>';
  }
  const VIEWS = {};
  VIEWS.today = function () {
    const d = dOf(TODAY), title = p2(d.getMonth() + 1) + '.' + p2(d.getDate()) + ' (' + DK[d.getDay()] + ')';
    const H = need(['att', 'makeup', 'dash', 'stu']), icons = [{ a: 'alim', label: '알림', d: P.bell }, { a: 'reload', label: '새로고침', d: P.ref }];
    if (!H) return { title, icons, body: SKEL };
    const L = attDay(H.att).filter((l) => !l.ghost), MK = mkRows(H.makeup), hv = H.dash.homeVals();
    const fv0 = H.stu.renderVals(), bells = (fv0.bellList || []).length; if (bells) icons[0].dot = true;
    const todo = L.reduce((a, l) => a + (l.n - l.done), 0), wait = MK.filter((r) => r.status === '배정 전').length + absentNeed(H.att).filter((x) => !x.w.mk).length;
    let body = '<div class="m-sum">' +
      '<button type="button" data-a="tab" data-v="cls"><b>' + L.length + '</b><span>오늘 수업</span></button>' +
      '<button type="button" data-a="tab" data-v="cls"><b style="color:' + (todo ? '#8A4A0B' : '#1E6B3A') + '">' + todo + '</b><span>출결 안 찍음</span></button>' +
      '<button type="button" data-a="tab" data-v="mk"><b style="color:' + (wait ? '#8A4A0B' : '#1F1E1B') + '">' + wait + '</b><span>보강 대기</span></button></div>';
    body += '<div class="m-sec">오늘 수업<span class="m-sp"></span><small>지금 ' + hm(NOW) + '</small></div>' + attDay(H.att).map((l) => lessonRow(l)).join('');
    const ck = hv.checks || [];
    body += '<div class="m-sec">확인할 것<span class="m-sp"></span><small>' + ck.length + '건</small></div>' + (ck.length ? ck.map((r, i) => '<button type="button" class="m-row" data-a="check" data-v="' + i + '"><span class="m-l"><span class="m-cd" style="background:' + esc(r.dot) + '"></span></span><span class="m-m"><span class="m-n">' + esc(r.title) + '</span><span class="m-s">' + esc(r.sub) + '</span></span><span class="m-r">' + pill(r.tag, [r.tagBg, r.tagInk]) + '</span></button>').join('') : '<div class="m-note">확인할 것이 없어요.</div>');
    return { title, icons, body };
  };

  /* ── 수업 → 출결 — 가이드 8-2 ── */
  VIEWS.cls = function () {
    const H = need(['att']); if (!H) return { title: '수업', body: SKEL };
    const L = attDay(H.att);
    return { title: '수업', tool: '<span class="m-tt">' + esc(lab(TODAY)) + ' · 오늘</span>', body: L.length ? L.map((l) => lessonRow(l)).join('') : '<div class="m-empty">오늘 수업이 없어요.</div>' };
  };
  VIEWS.att = function (t) {
    const H = need(['att']); if (!H) return { title: '출결', back: true, body: SKEL };
    const l = attDay(H.att)[t.li]; if (!l) return { title: '출결', back: true, body: '<div class="m-empty">이 수업을 찾지 못했어요.</div>' };
    const left = l.who.filter((w) => !w.m).length;
    const tool = '<span class="m-tt">' + esc(l.t + ' · ' + l.teacher + ' · ' + l.done + '/' + l.n + '명 체크') + '</span><button type="button" class="m-btn" data-a="allA" data-v="' + l.li + '"' + (left ? '' : ' disabled') + '>전체 출석</button>';
    const rows = l.who.map((w) => {
      const sub = [w.grade, w.mkFrom ? '보강 · ' + w.mkFrom : '', w.m === 'X' ? (w.mk ? (w.mk.s === 'plan' ? '보강 ' + w.mk.when : '보강 안 함 · ' + w.mk.why) : '보강 필요') : '', w.m === 'L' || w.m === 'X' ? '사유 ' + (w.rs || '없음') : '', w.note].filter(Boolean).join(' · ');
      return '<div class="m-row m-att"><span class="m-m"' + (w.m === 'L' || w.m === 'X' ? ' role="button" tabindex="0" data-a="rs" data-li="' + l.li + '" data-si="' + w.si + '" aria-label="' + esc(w.name + ' 사유 쓰기') + '"' : '') + '><span class="m-n">' + esc(w.name) + '</span><span class="m-s">' + esc(sub) + '</span></span><span class="m-seg" role="group" aria-label="' + esc(w.name) + ' 출결">' +
        ['A', 'L', 'X'].map((c) => { const onn = w.m === c, S = SM[c]; return '<button type="button" data-a="mark" data-li="' + l.li + '" data-si="' + w.si + '" data-v="' + c + '" aria-pressed="' + onn + '"' + (onn ? ' style="background:' + S[1] + ';color:' + S[2] + ';border-color:' + S[2] + '"' : '') + '>' + S[0] + '</button>'; }).join('') + '</span></div>';
    }).join('');
    return { title: l.name, back: true, tool, body: l.ghost ? '<div class="m-empty">' + esc(l.ghostText) + '</div>' : rows + '<div class="m-note">누르면 바로 저장돼요. 같은 단추를 다시 누르면 체크를 지웁니다.</div>' };
  };

  /* ── 학생 찾기 → 학생 상세 — 가이드 8-3 ── */
  const RECENT = 'hada-v3-m-recent';
  const recent = () => { try { return JSON.parse(localStorage.getItem(RECENT) || '[]'); } catch (e) { return []; } };
  function stuRow(c, r) {
    const cls = (r.enr || []).filter((e) => c.enrSt ? c.enrSt(e) !== '종료' : true).map((e) => e[0]), cl = cls.length ? cls[0] + (cls.length > 1 ? ' 외 ' + (cls.length - 1) : '') : (r.reg || '');
    return '<button type="button" class="m-row" data-a="stu" data-v="' + esc(c.rowKey(r)) + '"><span class="m-m"><span class="m-n">' + esc(r.name) + '</span><span class="m-s">' + esc([r.school, r.grade].filter(Boolean).join(' ') + (cl ? ' · ' + cl : '')) + '</span></span><span class="m-r">' + pill(r.status, ST[r.status]) + IC(P.right, 16) + '</span></button>';
  }
  function stuList(c) {
    const q = M.q.trim(), all = mkRows(c);
    if (q) { const L = all.filter((r) => r.name.includes(q) || String(r.school || '').includes(q) || (r.enr || []).some((e) => e[0].includes(q))); return '<div class="m-sec">찾은 학생<span class="m-sp"></span><small>' + L.length + '명</small></div>' + (L.length ? L.map((r) => stuRow(c, r)).join('') : '<div class="m-empty">‘' + esc(q) + '’에 맞는 학생이 없어요.</div>'); }
    const R = recent().map((k) => all.find((r) => c.rowKey(r) === k)).filter(Boolean).slice(0, 5);
    return (R.length ? '<div class="m-sec">최근 본 학생</div>' + R.map((r) => stuRow(c, r)).join('') : '') + '<div class="m-sec">전체<span class="m-sp"></span><small>' + all.length + '명</small></div>' + all.map((r) => stuRow(c, r)).join('');
  }
  VIEWS.stu = function () {
    const H = need(['stu']); const box = '<label class="m-find">' + IC(P.find, 18) + '<input id="m-q" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" placeholder="이름 · 학교 · 클래스로 찾기" aria-label="학생 찾기" value="' + esc(M.q) + '"></label>';
    return { title: '학생', body: box + '<div id="m-list">' + (H ? stuList(H.stu) : SKEL) + '</div>', after: () => { const q = D.getElementById('m-q'); if (q && !M.qDone) { M.qDone = 1; try { q.focus({ preventScroll: true }); } catch (e) {} } } };
  };
  VIEWS.stuD = function (t) {
    const H = need(['stu', 'att']); if (!H) return { title: '학생', back: true, body: SKEL };
    const c = H.stu, r = mkRows(c).find((x) => c.rowKey(x) === t.id); if (!r) return { title: '학생', back: true, body: '<div class="m-empty">이 학생을 찾지 못했어요.</div>' };
    const AT = c.AT ? c.AT() : [], tx = (a) => c.attrText(r, a) || '';
    const rel = tx('우선 연락 대상') || '보호자', ph = tx('보호자 연락처'), sp = tx('학생 연락처'), tab = t.tab || 0;
    const tel = (n) => String(n).replace(/[^0-9+]/g, '');
    const crow = (who, n) => n ? '<div class="m-row"><span class="m-m"><span class="m-s">' + esc(who) + '</span><span class="m-n" style="font-variant-numeric:tabular-nums">' + esc(n) + '</span></span><span class="m-r" style="gap:8px"><a class="m-ib" style="border:1px solid #CFCCC5" href="tel:' + esc(tel(n)) + '" aria-label="' + esc(who) + ' 전화">' + IC(P.phone, 20) + '</a><a class="m-ib" style="border:1px solid #CFCCC5" href="sms:' + esc(tel(n)) + '" aria-label="' + esc(who) + ' 문자">' + IC(P.sms, 20) + '</a></span></div>' : '';
    let body = crow(rel, ph) + crow('학생', sp);
    body += '<div class="m-segt" role="tablist" aria-label="학생 상세">' + ['정보', '출결', '학습'].map((x, i) => '<button type="button" role="tab" data-a="dtab" data-v="' + i + '" aria-selected="' + (tab === i) + '">' + x + '</button>').join('') + '</div>';
    if (tab === 0) body += AT.filter((a) => !/연락처|우선 연락/.test(a)).map((a) => '<div class="m-kv"><span>' + esc(a) + '</span><span>' + (tx(a) ? esc(tx(a)) : '<span style="color:#9A978F">비어 있음</span>') + '</span></div>').join('') + '<div class="m-kv"><span>수강</span><span>' + esc((r.enr || []).map((e) => e[0] + (e[2] ? ' (~' + e[2] + ')' : '')).join(', ') || '없음') + '</span></div><div class="m-note">고치기는 PC 학생 화면에서 해요.</div>';
    if (tab === 1) { const L = attDay(H.att), mine = []; L.forEach((l) => l.who.forEach((w) => { if (w.name === r.name) mine.push({ l, w }); }));
      body += '<div class="m-kv"><span>이번 달</span><span>' + esc(r.att || '-') + '</span></div><div class="m-sec">오늘</div>' + (mine.length ? mine.map(({ l, w }) => '<button type="button" class="m-row" data-a="lesson" data-v="' + l.li + '"><span class="m-l">' + esc(l.t.split('–')[0]) + '</span><span class="m-m"><span class="m-n">' + esc(l.name) + '</span><span class="m-s">' + esc(l.t) + '</span></span><span class="m-r">' + (w.m ? pill(SM[w.m][0], [SM[w.m][1], SM[w.m][2]]) : pill('미체크')) + '</span></button>').join('') : '<div class="m-note">오늘 수업이 없어요.</div>'); }
    if (tab === 2) { const S = C('slog'); if (!S) { clearTimeout(waitT); waitT = setTimeout(render, 200); body += SKEL; } else { const L = mkRows(S).filter((x) => fv(x, '학생') === r.name);
      body += L.length ? L.map((x) => '<div class="m-row"><span class="m-m"><span class="m-n">' + esc(fv(x, '수업')) + '</span><span class="m-s">' + esc(['과제 ' + (fv(x, '과제') || '-'), fv(x, '평가') ? '평가 ' + fv(x, '평가') : ''].filter(Boolean).join(' · ')) + '</span></span><span class="m-r">' + esc(fv(x, '날짜').slice(5).replace('-', '/')) + '</span></div>').join('') : '<div class="m-empty">학습기록이 아직 없어요.</div>'; } }
    return { title: r.name, back: true, body };
  };

  /* ── 보강 대기 → 배정 — 가이드 8-4 ── */
  function absentNeed(c) { const out = []; attDay(c).forEach((l) => l.who.forEach((w) => { if (w.m === 'X' && !w.mkFrom) out.push({ l, w }); })); return out; }
  VIEWS.mk = function () {
    const H = need(['makeup', 'att']); if (!H) return { title: '보강', body: SKEL };
    const R = mkRows(H.makeup), A = absentNeed(H.att);
    const need0 = A.filter((x) => !x.w.mk), wait = R.filter((r) => r.status === '배정 전'), plan = R.filter((r) => r.status === '배정됨');
    const aRow = ({ l, w }) => '<div class="m-row"><span class="m-m"><span class="m-n">' + esc(w.name) + '</span><span class="m-s">' + esc(l.name + ' · 오늘 결석' + (w.mk ? (w.mk.s === 'plan' ? ' · ' + w.mk.when : ' · 보강 안 함(' + w.mk.why + ')') : '')) + '</span></span><span class="m-r">' + (w.mk ? pill(w.mk.s === 'plan' ? '배정됨' : '안 함', w.mk.s === 'plan' ? ST['배정됨'] : ST['끝남']) : '<button type="button" class="m-btn m-pri" data-a="mkA" data-li="' + l.li + '" data-si="' + w.si + '">배정</button>') + '</span></div>';
    const dRow = (r, act) => '<div class="m-row"><span class="m-m"><span class="m-n">' + esc(fv(r, '학생') || r.name) + '</span><span class="m-s">' + esc([fv(r, '원래 수업'), fv(r, '사유')].filter(Boolean).join(' · ') + (fv(r, '보강 날짜') ? ' → ' + fv(r, '보강 날짜').slice(5).replace('-', '/') + ' ' + fv(r, '시간') : '')) + '</span></span><span class="m-r">' + (act ? '<button type="button" class="m-btn m-pri" data-a="mkB" data-v="' + esc(H.makeup.rowKey(r)) + '">배정</button>' : pill(r.status, ST[r.status])) + '</span></div>';
    let body = '';
    if (A.length) body += '<div class="m-sec">오늘 결석<span class="m-sp"></span><small>보강 필요 ' + need0.length + '명</small></div>' + A.map(aRow).join('');
    body += '<div class="m-sec">보강 배정 전<span class="m-sp"></span><small>' + wait.length + '건</small></div>' + (wait.length ? wait.map((r) => dRow(r, true)).join('') : '<div class="m-note">배정할 보강이 없어요.</div>');
    body += '<div class="m-sec">배정됨<span class="m-sp"></span><small>' + plan.length + '건</small></div>' + (plan.length ? plan.map((r) => dRow(r, false)).join('') : '<div class="m-note">배정된 보강이 없어요.</div>');
    return { title: '보강', body };
  };
  /* 보강 표 줄 배정 시트: 날짜(주 한 줄, 칸 44+) → 그날 같은 교과 수업 시간(클래스 시간표) → [배정] */
  function subjOf(cls, name) { const r = mkRows(cls).find((x) => x.name === name); return r ? fv(r, '교과') : (/영어/.test(name) ? '영어' : /수학/.test(name) ? '수학' : ''); }
  function slots(cls, subj, iso) {
    const wd = DK[dOf(iso).getDay()], C2 = mkRows(cls);
    return cls.ttL().filter((x) => x.day === wd && (!x.from || x.from <= iso) && (!x.to || x.to >= iso)).map((x) => { const r = C2.find((c) => c.name === x.cls || c.k0 === x.cls); return { cls: r ? r.name : x.cls, s: x.s, e: x.e, room: x.room, subj: r ? fv(r, '교과') : '', tch: r ? fv(r, '담당 강사') : '' }; })
      .filter((x) => !subj || x.subj === subj).sort((a, b) => a.s.localeCompare(b.s));
  }
  const RSN = ['병원', '학교 행사', '개인 사정', '연락 없음'];   // 데스크톱 출결 사유 목록과 같음(Attendance.dc.html RS)
  function setRs(c, k, t) { const r = Object.assign({}, c.state.reason || {}); if (t) r[k] = t; else delete r[k]; c.setState({ reason: r }); }
  function paintSheet() {
    TO.classList.toggle('m-top', !!SHEET);   // 시트가 열려 있으면 알림을 위(머리 아래)로 — 시트의 칩·단추를 가리지 않게
    if (!SHEET) { SH.hidden = true; SH.innerHTML = ''; return; }
    const s = SHEET; let h = '', f = '', title = s.title;
    if (s.k === 'mkB') {
      const H = need(['makeup', 'cls']); if (!H) { SH.hidden = false; SH.innerHTML = '<div class="m-scrim" data-a="shx"></div><div class="m-sh" role="dialog" aria-modal="true" aria-label="보강 배정">' + SKEL + '</div>'; clearTimeout(waitT); waitT = setTimeout(paintSheet, 200); return; }
      const r = mkRows(H.makeup).find((x) => H.makeup.rowKey(x) === s.key); if (!r) { SHEET = null; paintSheet(); return; }
      const orig = fv(r, '원래 수업'), oc = orig.replace(/\s+\S+$/, ''), subj = subjOf(H.cls, oc);
      title = (fv(r, '학생') || r.name) + ' 보강 배정';
      const days = [0, 1, 2, 3, 4, 5, 6].map((k) => addD(s.w0, k));
      h += '<div class="m-note" style="padding-bottom:0">' + esc(orig + (subj ? ' · 같은 교과(' + subj + ') 수업' : '')) + '</div>';
      h += '<div class="m-days" role="group" aria-label="날짜 고르기"><button type="button" class="m-ib" data-a="wk" data-v="-7" aria-label="지난주"' + (s.w0 <= TODAY ? ' disabled style="opacity:.3"' : '') + '>' + IC(P.left, 18) + '</button>' +
        days.map((iso) => { const d = dOf(iso); return '<button type="button" data-a="day" data-v="' + iso + '" aria-pressed="' + (s.day === iso) + '" aria-label="' + lab(iso) + '"' + (iso < TODAY ? ' disabled style="opacity:.35"' : '') + '><span>' + DK[d.getDay()] + '</span><b>' + d.getDate() + '</b></button>'; }).join('') +
        '<button type="button" class="m-ib" data-a="wk" data-v="7" aria-label="다음 주">' + IC(P.right, 18) + '</button></div>';
      const L = slots(H.cls, subj, s.day);
      h += '<div class="m-sec" style="position:static">' + esc(lab(s.day)) + '<span class="m-sp"></span><small>' + L.length + '개</small></div>';
      h += L.length ? L.map((x, i) => '<button type="button" class="m-opt" data-a="slot" data-v="' + i + '" aria-pressed="' + (s.slot === i) + '"><span class="m-rad"></span><span class="m-m"><span class="m-n">' + esc(x.s + '–' + x.e + ' · ' + x.cls) + '</span><span class="m-s">' + esc([x.room, x.tch].filter(Boolean).join(' · ')) + '</span></span></button>').join('') : '<div class="m-note">이 날은 같은 교과 수업이 없어요. 다른 날을 골라 주세요.</div>';
      s.L = L; f = '<button type="button" class="m-btn m-tx" data-a="shx">닫기</button><button type="button" class="m-btn m-pri" data-a="mkBgo"' + (s.slot == null || !L[s.slot] ? ' disabled' : '') + '>배정</button>';
    }
    if (s.k === 'mkA') {
      const H = need(['att']); if (!H) return;
      const l = attDay(H.att)[s.li], w = l && l.who[s.si]; if (!w) { SHEET = null; paintSheet(); return; }
      const v = attV(H.att, { sel: [s.li, s.si] });
      title = w.name + ' 보강 배정';
      h += '<div class="m-note" style="padding-bottom:0">' + esc(l.name + ' ' + lab(TODAY) + ' 결석분 · 다가오는 같은 교과 수업') + '</div>';
      h += (v.mkCands || []).map((x, i) => '<button type="button" class="m-opt" data-a="cand" data-v="' + i + '"><span class="m-m"><span class="m-n">' + esc(x.when) + '</span><span class="m-s">' + esc(x.what) + '</span></span>' + IC(P.right, 16) + '</button>').join('');
      h += '<div class="m-sec" style="position:static">보강 안 함 · 사유</div><div style="display:flex;flex-wrap:wrap;gap:8px;padding:4px 16px 12px">' + (v.mkWhy || []).map((x, i) => '<button type="button" class="m-btn" data-a="why" data-v="' + i + '">' + esc(x.why) + '</button>').join('') + '</div>';
    }
    if (s.k === 'rs') {
      const H = need(['att']); if (!H) return;
      const l = attDay(H.att)[s.li], w = l && l.who[s.si]; if (!w || (w.m !== 'L' && w.m !== 'X')) { SHEET = null; paintSheet(); return; }
      const own = !!s.own || (!!w.rs && !RSN.includes(w.rs));
      title = w.name + ' · ' + SM[w.m][0] + ' 사유';
      h = '<div class="m-chips" role="group" aria-label="사유 고르기">' + RSN.map((x, i) => '<button type="button" class="m-btn m-chip" data-a="rsc" data-v="' + i + '" aria-pressed="' + (w.rs === x) + '">' + esc(x) + '</button>').join('') + '<button type="button" class="m-btn m-chip" data-a="rsc" data-v="own" aria-pressed="' + own + '">직접 입력</button></div>' + (own ? '<div class="m-fld"><input id="m-rs-t" type="text" maxlength="40" autocomplete="off" enterkeyhint="done" aria-label="사유 직접 입력" placeholder="직접 입력" value="' + esc(w.rs) + '"></div>' : '');
      f = (w.m === 'X' && !w.mk && !w.mkFrom ? '<button type="button" class="m-btn" data-a="rsMk">보강 배정</button>' : '') + '<button type="button" class="m-btn m-pri" data-a="shx">완료</button>';
    }
    if (s.k === 'pc') { title = s.title; h = '<div class="m-note" style="font-size:14px;color:#2E2D29">' + esc(s.text) + '</div>'; f = '<button type="button" class="m-btn m-tx" data-a="shx">닫기</button><button type="button" class="m-btn" data-a="copy" data-v="' + esc(s.url) + '">' + IC(P.copy, 18) + 'PC 주소 복사</button>'; }
    SH.hidden = false;
    SH.innerHTML = '<div class="m-scrim" data-a="shx"></div><div class="m-sh" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="m-shh"><b>' + esc(title) + '</b><button type="button" class="m-ib" data-a="shx" aria-label="닫기">' + IC(P.x, 20) + '</button></div><div class="m-shb">' + h + '</div>' + (f ? '<div class="m-shf">' + f + '</div>' : '') + '</div>';
  }
  function paintDlg() {
    if (!DLG) { DL.hidden = true; DL.innerHTML = ''; return; }
    DL.hidden = false;
    DL.innerHTML = '<div class="m-scrim" data-a="dlx"></div><div class="m-dl" role="alertdialog" aria-modal="true" aria-label="' + esc(DLG.title) + '"><b>' + esc(DLG.title) + '</b><p>' + esc(DLG.text) + '</p><div class="m-dlf">' + DLG.btns.map((b, i) => '<button type="button" class="m-btn' + (b.cls ? ' ' + b.cls : '') + '" data-a="dlb" data-v="' + i + '">' + esc(b.label) + '</button>').join('') + '</div></div>';
    const f = DL.querySelector('.m-pri,.m-kko') || DL.querySelector('button.m-btn'); if (f) try { f.focus(); } catch (e) {}
  }

  /* ── 알림 — 가이드 8-5: 알림(종) + 다시 보낼 알림톡 → 미리보기 → 노랑 단추(관리 앱은 보내지 않음, 확인 창까지) ── */
  VIEWS.alim = function () {
    const H = need(['stu', 'sends']); if (!H) return { title: '알림', back: true, body: SKEL };
    const v = H.stu.renderVals(), B = v.bellList || [], F = mkRows(H.sends).filter((r) => r.status === '실패');
    let body = '<div class="m-sec">보낼 알림톡<span class="m-sp"></span><small>발송 실패 ' + F.length + '건</small></div>' + (F.length ? F.map((r) => '<button type="button" class="m-row" data-a="kk" data-v="' + esc(H.sends.rowKey(r)) + '"><span class="m-l"><span class="m-cd" style="background:#9B2C20"></span></span><span class="m-m"><span class="m-n">' + esc(r.name) + '</span><span class="m-s">' + esc(fv(r, '종류') + ' · 받는 사람 1명 · ' + fv(r, '받는 사람')) + '</span></span><span class="m-r">' + pill('다시 보내기', ST['실패']) + IC(P.right, 16) + '</span></button>').join('') : '<div class="m-note">다시 보낼 알림톡이 없어요.</div>');
    body += '<div class="m-sec">알림<span class="m-sp"></span>' + (B.length ? '<button type="button" class="m-btn m-tx" style="height:44px" data-a="bellAll">모두 읽음</button>' : '') + '</div>' + (B.length ? B.map((n, i) => '<button type="button" class="m-row" data-a="bell" data-v="' + i + '"><span class="m-l"><span class="m-cd" style="background:#2F4FA8;width:8px;height:8px"></span></span><span class="m-m"><span class="m-n" style="font-weight:500;white-space:normal">' + esc(n.text) + '</span><span class="m-s">' + esc(n.at) + '</span></span></button>').join('') : '<div class="m-note">새 알림이 없어요.</div>');
    return { title: '알림', back: true, body };
  };
  VIEWS.kk = function (t) {
    const H = need(['sends', 'stu']); if (!H) return { title: '알림톡', back: true, body: SKEL };
    const r = mkRows(H.sends).find((x) => H.sends.rowKey(x) === t.id); if (!r) return { title: '알림톡', back: true, body: '<div class="m-empty">이 발송 기록을 찾지 못했어요.</div>' };
    const s = mkRows(H.stu).find((x) => x.name === fv(r, '학생')), cls = s ? (s.enr || []).map((e) => e[0]).join(', ') : '';
    const body = '<div class="m-kv"><span>받는 사람</span><span>' + esc(fv(r, '받는 사람')) + '</span></div><div class="m-kv"><span>종류</span><span>' + esc(fv(r, '종류')) + ' · ' + esc(fv(r, '보낸 날')) + ' 실패</span></div><div class="m-kv"><span>보낸 사람</span><span>' + esc(fv(r, '보낸 사람')) + '</span></div>' +
      '<div class="m-kk"><small>알림톡 도착 · 하다학원</small><div class="m-kkc"><div>알림톡</div><div><b style="font-size:15px">' + esc(r.name.replace(/ 알림$/, '')) + '</b><div><b style="font-size:12px;color:#4A4842">[기본 정보]</b><br>• 학생: ' + esc(fv(r, '학생')) + (cls ? '<br>• 클래스: ' + esc(cls) : '') + '</div></div></div></div>';
    return { title: '알림톡 미리보기', back: true, body, act: '<button type="button" class="m-btn m-kko" data-a="kkGo" data-v="' + esc(t.id) + '">' + IC(P.send, 18) + '다시 보내기</button>' };
  };

  /* ── 메뉴 — PC 사이드 메뉴와 같은 순서·이름. 폰에 있는 화면은 그 탭으로, 나머지는 PC 안내 ── */
  const MOB = { '운영/홈': ['tab', 'today'], '수업/출결': ['tab', 'cls'], '수업/수업': ['tab', 'cls'], '수업/보강': ['tab', 'mk'], '학생/학생': ['tab', 'stu'], '학생/연락처·발송 이력': ['alim'] };
  VIEWS.menu = function () {
    let G = {}; try { G = JSON.parse(localStorage.getItem('hada-v3-app') || '{}') || {}; } catch (e) {}
    const isT = (() => { try { return localStorage.getItem('hada-v3-role') === '강사'; } catch (e) { return false; } })();
    const BR = { 0: '본관', 1: '2관', '-1': '전체 관' };
    let body = '<div class="m-row"><span class="m-l"><span style="width:40px;height:40px;border-radius:20px;background:#2F4FA8;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700">' + esc((G.name || '사용자').slice(0, 1)) + '</span></span><span class="m-m"><span class="m-n">' + esc(G.name || '사용자') + ' · ' + (isT ? '강사' : '관리자') + '</span><span class="m-s">하다학원 · ' + esc(BR[G.br] || '본관') + '</span></span></div>';
    MENU.forEach(([g, items]) => {
      body += '<div class="m-sec">' + esc(g) + '</div>' + items.filter(([n]) => !(isT && g === '매뉴얼' && n === '관리자')).map(([n, d]) => { const k = g + '/' + n, mob = MOB[k];
        return '<button type="button" class="m-row m-r1" data-a="mn" data-v="' + esc(k) + '"><span class="m-l" style="color:#4A4842">' + IC(d, 18) + '</span><span class="m-m"><span class="m-n" style="font-weight:500">' + esc(n) + '</span></span><span class="m-r">' + (mob ? '' : '<span style="font-size:12px">PC</span>') + IC(P.right, 16) + '</span></button>'; }).join('');
    });
    body += '<div class="m-sec"></div><button type="button" class="m-row m-r1" data-a="logout"><span class="m-l" style="color:#4A4842">' + IC(P.out, 18) + '</span><span class="m-m"><span class="m-n" style="font-weight:500">로그아웃</span></span></button>';
    return { title: '메뉴', body };
  };

  /* ── 누르기 ── */
  const snapAtt = (c) => ({ marks: Object.assign({}, c.state.marks || {}), mk: Object.assign({}, c.state.mk || {}) });
  function markGo(li, si, val) {
    const c = C('att'); if (!c) return; const l = attDay(c)[li], w = l && l.who[si]; if (!w) return;
    const prev = snapAtt(c), v = attV(c, { sel: [li, si] }), i = ['A', 'L', 'X'].indexOf(val), b = (v.selBtns || [])[i]; if (!b) return;
    b.pick();
    const ask = c.state.mkAsk;
    if (ask && ask.k === w.k) {   // 잡아 둔 보강이 있는 결석을 바꿀 때 — 출결 화면과 같은 물음
      const sv = () => attV(c, { sel: [li, si] });
      dialog({ title: '잡아 둔 보강도 취소할까요?', text: w.name + ' · 결석이 아니게 되면 보강할 일이 없어집니다.', btns: [
        { label: '바꾸지 않음', cls: 'm-tx', go: () => sv().askCancel() },
        { label: '보강은 둠', go: () => { sv().askNo(); after(prev); } },
        { label: '보강도 취소', cls: 'm-pri', go: () => { sv().askYes(); after(prev); } }] });
      return;
    }
    after(prev);
    function after(p) {
      render(); const m = c.state.marks[w.k];
      if (m === 'L' || m === 'X') setTimeout(() => sheet({ k: 'rs', li, si }), 0);
      const msg = w.name + ' · ' + (m ? SM[m][0] : '체크 지움') + ' 저장됨';
      if (m === 'X' && !(c.state.mk || {})[w.k] && !w.mkFrom) toast(msg + ' · 보강 필요', null, { label: '보강 배정', go: () => sheet({ k: 'mkA', li, si }) });
      else toast(msg, () => { c.setState({ marks: p.marks, mk: p.mk }); render(); toast(w.name + ' · 되돌렸습니다'); });
    }
  }
  function allA(li) {
    const c = C('att'); if (!c) return; const l = attDay(c)[li]; const left = l.who.filter((w) => !w.m).length; if (!left) return;
    dialog({ title: '전체 출석', text: l.name + ' · 아직 안 찍은 ' + left + '명을 출석으로 체크할까요? 이미 찍은 학생은 그대로 둡니다.', btns: [{ label: '닫기', cls: 'm-tx' }, { label: left + '명 출석', cls: 'm-pri', go: () => {
      const prev = snapAtt(c); attV(c, { clsSel: li }).clsAllA(); render(); toast('미체크 ' + left + '명을 출석으로 체크했습니다', () => { c.setState({ marks: prev.marks, mk: prev.mk }); render(); toast('되돌렸습니다'); }); } }] });
  }
  function mkBgo() {
    const s = SHEET, H = need(['makeup']); if (!s || !H || s.slot == null || !s.L[s.slot]) return;
    const c = H.makeup, r = mkRows(c).find((x) => c.rowKey(x) === s.key); if (!r) return;
    const x = s.L[s.slot], before = JSON.parse(JSON.stringify(c.state.lx || {})), AT = c.axAT(r), ed = c.edBuild(r);
    const put = (a, val) => { const i = AT.indexOf(a); if (i >= 0) ed['c' + i] = val; };
    put('보강 날짜', s.day.replace(/-/g, '.')); put('시간', x.s + '–' + x.e); if (x.tch) put('강사', x.tch); put('상태', '배정됨');
    c.setState({ ed, nwu: null }); c.edCommit();   // 보강 표 보조창 저장과 같은 길(lx.ed + 되돌리기 판)
    const nm = fv(r, '학생') || r.name; back();
    setTimeout(() => { render(); toast(nm + ' · ' + lab(s.day).replace(/ \(.\)$/, '') + ' ' + x.s + ' 보강 배정', () => { c.setState({ lx: before, nt: null }); render(); toast(nm + ' · 되돌렸습니다'); }); }, 0);
  }
  function copy(t) { const ok = () => toast('PC 주소를 복사했어요'); try { navigator.clipboard.writeText(t).then(ok, () => toast(t)); } catch (e) { toast(t); } }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, v = b.dataset.v;
    if (a === 'tab') return setTab(v);
    if (a === 'back') return back();
    if (a === 'reload') { render(); toast('새로 불러왔어요'); return; }
    if (a === 'alim') return go({ v: 'alim' });
    if (a === 'lesson') return go({ v: 'att', li: +v, id: v });
    if (a === 'mark') return markGo(+b.dataset.li, +b.dataset.si, v);
    if (a === 'allA') return allA(+v);
    if (a === 'rs') return sheet({ k: 'rs', li: +b.dataset.li, si: +b.dataset.si });
    if (a === 'rsMk') { const s = SHEET; if (!s) return; SHEET = { k: 'mkA', li: s.li, si: s.si }; return paintSheet(); }
    if (a === 'rsc') { const c = C('att'), s = SHEET; if (!c || !s) return; const w = attDay(c)[s.li].who[s.si]; if (v === 'own') { const was = !!s.own || (!!w.rs && !RSN.includes(w.rs)); s.own = !was; if (was && w.rs && !RSN.includes(w.rs)) setRs(c, w.k, ''); paintSheet(); render(); const t = D.getElementById('m-rs-t'); if (t) try { t.focus(); } catch (x) {} return; } const x = RSN[+v]; s.own = false; setRs(c, w.k, w.rs === x ? '' : x); paintSheet(); render(); return; }
    if (a === 'stu') { const R = recent().filter((k) => k !== v); R.unshift(v); try { localStorage.setItem(RECENT, JSON.stringify(R.slice(0, 5))); } catch (x) {} return go({ v: 'stuD', id: v, tab: 0 }); }
    if (a === 'dtab') { const t = top(); if (t) { t.tab = +v; render(); } return; }
    if (a === 'mkA') return sheet({ k: 'mkA', li: +b.dataset.li, si: +b.dataset.si });
    if (a === 'mkB') return sheet({ k: 'mkB', key: v, w0: TODAY, day: TODAY, slot: null });
    if (a === 'wk') { const n = +v, w = addD(SHEET.w0, n); if (w < TODAY) return; SHEET.w0 = w; SHEET.day = w; SHEET.slot = null; return paintSheet(); }
    if (a === 'day') { SHEET.day = v; SHEET.slot = null; return paintSheet(); }
    if (a === 'slot') { SHEET.slot = +v; return paintSheet(); }
    if (a === 'mkBgo') return mkBgo();
    if (a === 'cand' || a === 'why') { const c = C('att'), s = SHEET; if (!c || !s) return; const w = attDay(c)[s.li].who[s.si], vv = attV(c, { sel: [s.li, s.si] }), it = (a === 'cand' ? vv.mkCands : vv.mkWhy)[+v]; if (!it) return; const prev = snapAtt(c); it.pick(); back();
      setTimeout(() => { render(); toast(w.name + ' · ' + (a === 'cand' ? '보강 ' + it.when : '보강 안 함 · ' + it.why), () => { c.setState({ marks: prev.marks, mk: prev.mk }); render(); toast(w.name + ' · 되돌렸습니다'); }); }, 0); return; }
    if (a === 'shx') return back();
    if (a === 'dlx') return back();
    if (a === 'dlb') { const d = DLG, x = d && d.btns[+v]; back(); if (x && x.go) setTimeout(x.go, 0); return; }
    if (a === 'undo') { const u = toUndo; TO.hidden = true; toUndo = null; if (typeof u === 'function') u(); else if (u && u.go) u.go(); return; }
    if (a === 'check') { const H = need(['dash']); if (!H) return; const r = (H.dash.homeVals().checks || [])[+v]; if (!r) return; if (/발송 실패/.test(r.title)) return go({ v: 'alim' }); return sheet({ k: 'pc', title: r.title, text: '이 일은 PC에서 해요. PC 주소를 복사해 두고 PC에서 여세요.', url: pcUrl(r.title) }); }
    if (a === 'bell') { const H = need(['stu']); if (!H) return; const n = (H.stu.renderVals().bellList || [])[+v]; if (n) { n.pick(); render(); toast('알림 읽음'); } return; }
    if (a === 'bellAll') { const H = need(['stu']); if (!H) return; H.stu.renderVals().bellRead(); render(); return; }
    if (a === 'kk') return go({ v: 'kk', id: v });
    if (a === 'kkGo') { const H = need(['sends']); const r = H && mkRows(H.sends).find((x) => H.sends.rowKey(x) === v);
      return dialog({ title: '알림톡을 다시 보낼까요?', text: (r ? fv(r, '받는 사람') + ' · ' + r.name + '. ' : '') + '관리 앱에서는 알림톡을 보내지 않아요(지금 규칙). 노션 [연락처·발송 이력]에서 담당자가 확인하고 보냅니다.', btns: [{ label: '닫기', cls: 'm-tx' }, { label: 'PC 주소 복사', go: () => copy(location.origin + location.pathname + '#/' + encodeURIComponent('학생') + '/' + encodeURIComponent('연락처·발송 이력')) }] }); }
    if (a === 'mn') { const mob = MOB[v]; if (mob) { if (mob[0] === 'tab') return setTab(mob[1]); return go({ v: mob[0] }); } const [g, n] = v.split('/'); return sheet({ k: 'pc', title: n, text: '‘' + g + ' › ' + n + '’은 PC에서 써요. 폰에는 오늘·출결·학생 찾기·보강 배정·알림만 있어요.', url: location.origin + location.pathname + '#/' + encodeURIComponent(g) + '/' + encodeURIComponent(n) }); }
    if (a === 'copy') { copy(v); return; }
    if (a === 'logout') { if (window.hadaLogout) window.hadaLogout(); return; }
  });
  function pcUrl(title) { const m = { '보고서': ['학생', '보고·안내'], '휴가': ['직원', '근무·휴가'], '채점': ['학습', '시험·성적'] }; const k = Object.keys(m).find((x) => title.includes(x)); const p = k ? m[k] : ['운영', '홈']; return location.origin + location.pathname + '#/' + encodeURIComponent(p[0]) + '/' + encodeURIComponent(p[1]); }
  root.addEventListener('input', (e) => { if (e.target.id === 'm-rs-t' && SHEET && SHEET.k === 'rs') { const c = C('att'); if (c) { const w = attDay(c)[SHEET.li].who[SHEET.si]; setRs(c, w.k, e.target.value.trim()); } return; } if (e.target.id !== 'm-q') return; M.q = e.target.value; const H = need(['stu']), L = D.getElementById('m-list'); if (L) L.innerHTML = H ? stuList(H.stu) : SKEL; });
  D.addEventListener('keydown', (e) => { if (e.key === 'Escape' && on() && (DLG || SHEET)) { e.preventDefault(); back(); } });

  /* ── 켜고 끄기: 좁은 폭 + 로그인·관 선택을 지난 뒤에만 ── */
  function sync() { const x = on(); root.hidden = !x; if (x) { render(); } }
  if (MQ.addEventListener) MQ.addEventListener('change', sync); else MQ.addListener(sync);
  if (gate) new MutationObserver(sync).observe(gate, { attributes: true, attributeFilter: ['hidden'] });

  sync();
})();
