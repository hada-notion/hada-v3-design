/* 하다 v3 관리 앱 · 모바일 1차 (tools/mobile.cjs가 docs/index.html에 덧붙임 — 과제 261208-v3모바일1차, 대표 261208 "1안으로 시작해")
 * 좁은 폭(679 이하)일 때만 켜지는 층: 하단 탭 1안(오늘 · 수업 · 학생 · 보강 · 메뉴). 알림(오늘 머리 줄 종)은 데스크톱 알림 벨과 함께 뗌(대표 261213).
 * 데이터·규칙은 새로 만들지 않는다 — 데스크톱 화면(iframe)의 엔진(comp)을 그대로 읽고, 바꿀 때도 그 엔진 함수를 부른다. 바뀐 값은 그 화면 저장으로 들어가 데스크톱 폭에서도 같은 값.
 * 규칙(공통틀표-규칙 5-14, 261213): 엔진은 E로만 · 마크업은 모바일 부품 MP(tools/app/mobile-parts.js)로만 · 모양은 공용 원본(체크 부품 CSS · 엔진 팔레트 색 토큰)과 mobile.css 클래스로만.
 *   이 파일에는 색 값과 style 글을 쓰지 않는다(색은 E가 돌려준 색 열쇠). 시험 = node tools/mobile-check.cjs
 * 데스크톱(680 이상)에서는 아무것도 하지 않음.
 */
(function () {
  const MQ = matchMedia('(max-width: ⟦값:폭-폰-끝⟧px)'), MENU = __MENU__, ENTRY = __ENTRY__;   /* ENTRY = 시작하기 입구 칸 → 실제 자리(tools/base-links.cjs LINKS — PC 레일·주소와 같은 원본) */
  const D = document, root = D.getElementById('m'), gate = D.getElementById('gate');
  if (!root) return;
  root.innerHTML = '<div id="m-v"></div><div id="m-sheet" hidden></div><div id="m-dlg" hidden></div><div id="m-toast" role="status" hidden></div>';
  const V = D.getElementById('m-v'), SH = D.getElementById('m-sheet'), DL = D.getElementById('m-dlg'), TO = D.getElementById('m-toast');
  const TOK = D.createElement('style'); TOK.id = 'm-tok'; D.head.appendChild(TOK);   // 색 토큰(엔진 팔레트에서 만듦, MP.tokens)
  const IC = MP.icon, pill = MP.pill;
  const P = {
    chat: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',   /* 채팅(4-06: 폰은 동그라미 대신 상단 아이콘) */
    home: 'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10',
    att: 'M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM16 2v4M8 2v4M3 10h18M9 16l2 2 4-4',
    user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
    mk: 'M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3',
    menu: 'M3 12h18M3 6h18M3 18h18',
    ref: 'M23 4v6h-6M20.49 15a9 9 0 1 1-2.12-9.36L23 10',
    back: 'M15 18l-6-6 6-6', x: 'M18 6 6 18M6 6l12 12', right: 'M9 18l6-6-6-6', left: 'M15 18l-6-6 6-6',
    find: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.35-4.35',
    phone: 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8.1 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
    sms: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
    copy: 'M9 9h11v11H9zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1',
    out: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9', send: 'M22 2 11 13M22 2l-7 20-4-9-9-4z'
  };
  const DK = ['일', '월', '화', '수', '목', '금', '토'], p2 = (x) => String(x).padStart(2, '0');
  const _n = new Date(), TODAY = _n.getFullYear() + '-' + p2(_n.getMonth() + 1) + '-' + p2(_n.getDate()), NOW = _n.getHours() + _n.getMinutes() / 60;   // '오늘'·'지금' = 출결 표(attck)가 줄을 만드는 실제 오늘·지금과 같은 값
  const dOf = (iso) => new Date(iso + 'T00:00:00'), isoOf = (d) => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const addD = (iso, n) => { const d = dOf(iso); d.setDate(d.getDate() + n); return isoOf(d); };
  const lab = (iso) => { const d = dOf(iso); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + DK[d.getDay()] + ')'; };
  const hm = (h) => { const H = Math.floor(h + 1e-6), N = Math.round((h - H) * 60); return H + ':' + p2(N); };

  /* ── 엔진 접근 한 곳(E) — 모바일이 데스크톱 화면 엔진에 기대는 것은 전부 여기: 메서드 이름 · 줄 모양(칸 이름) · 저장 열쇠 · 색.
   * E 바깥은 E가 돌려준 모바일 모양만 씀. 코어에 '공개 메서드 이름표'가 생기면(분담표 19번, 표 세션) E만 고친다. tools/mobile-check.cjs가 여기 이름들을 켜서 확인.
   *   출결 = 출결 표(attck) attData · attCkSet(체크 · 메모 = 사유) · attSt(상태 3개 · 색) / 보강 = 보강 표(makeupstd) rows + 보강 저장 hada-v3-screen-att 의 mk(보강 캘린더와 같은 저장)
   *   학생 = 학생 표(stu) stuData · AT · attrText · enrState · ENR / 시간표 = 클래스 표(clsstd) ttL · rows / 학습기록 = slogstd rows / 확인할 것 = 홈(dash) homeChecks
   *   발송 = 발송 기록 표(snstd) rows / 색 = 엔진 옵션 팔레트 OPTPAL(서버 10색) · 옵션 칩 색 optChip */
  const E = (function () {
    let PAL = [];
    const hexRgb = (s) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(s || '').trim()); if (!m) return null; const n = parseInt(m[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
    const near = (col, f) => { const q = hexRgb(col); if (!q || !PAL.length) return 'base'; let best = 'base', bd = 1e9; PAL.forEach((p) => { const x = hexRgb(p[f]); if (!x) return; const d = (x[0] - q[0]) ** 2 + (x[1] - q[1]) ** 2 + (x[2] - q[2]) ** 2; if (d < bd) { bd = d; best = p.key; } }); return best; };
    const live = (rows) => (rows || []).filter((r) => r && !r.draft);
    const spec = (c) => (c.PS ? c.PS() : c.SPEC ? c.SPEC() : {});
    const field = (c, r, name) => { if (r.f && r.f[name] != null) return String(r.f[name]); const k = ((spec(c).cols || []).find((x) => x.name === name) || {}).key; return k && r[k] != null ? String(r[k]) : ''; };
    /* 상태 칩 색 = 그 표의 배지 칸 옵션 색(optChip) → 없으면 상태 점 색(stC) → 기본 */
    const statusC = (c, v) => { try { const col = (c.COLS ? c.COLS() : []).find((x) => x.badge); const ch = col && c.optChip ? c.optChip(col.name, v) : null; if (ch && ch[0]) return near(ch[0], 'bg'); const s = c.stC ? c.stC()[v] : null; if (s) return near(s, 'ink'); } catch (e) {} return 'base'; };
    const IDS = ['A', 'L', 'X'];
    const states = (c) => (c.attSt ? c.attSt() : []).map((s, i) => ({ id: IDS[i], label: s.v, sym: s.sym || '', c: near(s.c && s.c[0], 'bg') }));
    const MKS = 'hada-v3-screen-att';   // 보강 저장(보강 캘린더 mkup-cal.js · 보강 잡기 mkup-assign.js와 같은 곳 — 엔진에 쓰기 함수가 생기면 그것으로)
    return {
      /* 화면 창(iframe window) → 엔진. 아직 안 뜨면 null */
      /* 메뉴 칸 보이기 · 순서 = PC 레일과 같은 원본(틀 frSubOrder — p21-menu.json 숨김 · 순서 + 역할 숨김 + 관 보기). [[이름, 아이콘, 덧값]] 그대로 */
      menuItems: (c, items, g) => c.frSubOrder(items, g).map((x) => x.it),
      /* 조사(공용 josa — 끝 따옴표 · 괄호는 건너뜀): 받침 있을 때 a, 없을 때 b */
      josa: (c, w, a, b) => c.josa(w, a, b),
      grab: (w) => { try { if (!w || !w.document || w.document.readyState !== 'complete') return null; const c = w.Function('return typeof comp!=="undefined"?comp:null')(); return c && c.state ? c : null; } catch (e) { return null; } },
      /* 엔진 팔레트 → [{ key, bg, ink, dot }] (색 토큰 원본) */
      palette: (c) => { const R = c && c.OPTPAL ? c.OPTPAL() : []; PAL = R.map((p) => ({ key: p[0] || 'base', bg: p[2], ink: p[3], dot: p[5] || p[3] })); return PAL; },
      /* 출결 상태 3개 [{ id:'A'|'L'|'X', label, sym, c(색 열쇠) }] */
      attStates: states,
      /* 그날 출결 줄(모바일 모양, n = 오늘에서 며칠 — 출결 표 attDay와 같은 날) — { lesson, s, e, tch, name, school, grade, key, mark('A'|'L'|'X'|''), memo, makeup, mine, ref } */
      attOn: (c, n) => { const T = c.attDay(n || 0), S = states(c);
        return c.attData().filter((r) => r.date === T).map((r) => ({ lesson: r.lesson, s: r.s, e: r.e, tch: r.tch || '', name: r.name, school: r.school || '', grade: r.grade || '', key: r.k0, mark: (S.find((x) => x.label === r.att) || {}).id || '', memo: r.memo || '', makeup: !!r.mk, mine: r.mine !== false, ref: r })); },
      attMark: (c, refs, id) => { const s = states(c).find((x) => x.id === id); c.attCkSet(refs, { '출결': s ? s.label : '' }); },
      attMemo: (c, ref, t) => c.attCkSet([ref], { '메모': t || '' }),
      snap: (c) => JSON.parse(JSON.stringify(c.state.lx || {})), restore: (c, lx) => c.setState({ lx }),
      /* 학생 [{ id, name, school, grade, status, statusC, active:[반], enrolls:[{ cls, end }], reg, month(이번 달 출결 글) }]
       *   수강 한 건 상태 = 학생 화면 공용 판정 stuEnrSt(e)(enrState + 휴원 기간 stuPz — 사본 없음). active = 종료가 아닌 줄(예정 · 수강 중 · 휴원) */
      students: (c) => { const END = c.ENR().end;
        return live(c.stuData()).map((r) => ({ id: c.rowKey(r), name: r.name, school: r.school || '', grade: r.grade || '', status: r.status, statusC: statusC(c, r.status), enrolls: (r.enr || []).map((e) => ({ cls: e[0], end: e[2] || '' })), active: (r.enr || []).filter((e) => c.stuEnrSt(e) !== END).map((e) => e[0]), reg: r.reg || '', month: r.att || '' })); },
      /* 학생 한 명 속성 — 연락처 3칸(서버 칸 이름)은 따로 */
      stuInfo: (c, id) => { const r = live(c.stuData()).find((x) => c.rowKey(x) === id); if (!r) return null; const tx = (a) => c.attrText(r, a) || '', sh = (a, v, r0) => { try { const col = (c.COLS ? c.COLS() : []).find((x) => x.name === a), k = c.propLinkKind ? c.propLinkKind(col || { name: a }) : ''; return k ? c.propShort(k, v, r0) : v; } catch (e) { return v; } };   /* 폰 = 속성 모듈 짧은 꼴(propShort) */
        return { attrs: (c.AT ? c.AT() : []).filter((a) => !/연락처|우선 연락/.test(a)).map((a) => ({ name: a, text: sh(a, tx(a), r) })), rel: tx('우선 연락 대상'), parent: tx('보호자 연락처'), self: tx('학생 연락처') }; },
      /* 수업 기록(수업 표 lessonstd) [{ id, status, statusC, cls, date('YYYY-MM-DD'), time, tch, cnt, note }] — 출결 줄이 없는 날도 같은 기록에 닿게 */
      lessons: (c) => live(c.rows()).map((r) => ({ id: c.rowKey(r), status: r.status, statusC: statusC(c, r.status), cls: field(c, r, '클래스'), date: field(c, r, '날짜').replace(/\./g, '-').slice(0, 10), time: field(c, r, '시간'), tch: field(c, r, '강사'), cnt: field(c, r, '출석 수'), note: field(c, r, '기록') })),
      /* 보강 [{ id, absKey(결석 출결 줄 열쇠), status, statusC, student, orig, date, time, reason }] */
      makeups: (c) => live(c.rows()).map((r) => ({ id: c.rowKey(r), absKey: r.k0, status: r.status, statusC: statusC(c, r.status), student: (c.propShort ? c.propShort('학생', field(c, r, '학생') || r.name || '', r) : field(c, r, '학생') || r.name || ''), orig: field(c, r, '원래 수업'), date: field(c, r, '보강 날짜'), time: field(c, r, '시간'), reason: field(c, r, '사유') })),
      /* 보강 잡기 권한(원장 · 실장 · 관리자) — 보강 화면 mkCanAssign 그대로, 못 부르면 막음 */
      canMakeup: (c) => !!(c && typeof c.mkCanAssign === 'function' && c.mkCanAssign()),
      /* 보강 저장 한 칸 — rec = { s:'plan', date, s0, e0, who, room, n, g, note, when, what } | { s:'skip', why } | null(지움). mc = 보강 표 엔진(다시 그리기) */
      mkWrite: (k, rec, mc) => { let st = {}; try { st = JSON.parse(localStorage.getItem(MKS) || '{}') || {}; } catch (e) { st = {}; } const S = st.s || {}, mk = Object.assign({}, S.mk || {}); if (rec) mk[k] = rec; else delete mk[k];
        try { localStorage.setItem(MKS, JSON.stringify(Object.assign({ v: 2 }, st, { s: Object.assign({}, S, { mk }) }))); } catch (e) {} if (mc) mc.setState({ ttRev: (mc.state.ttRev || 0) + 1 }); },
      /* 클래스 [{ name, subj, tch, key }] · 시간표 [{ day, cls, s, e, room, from, to }] */
      classes: (c) => live(c.rows()).map((r) => ({ name: r.name, subj: r.subj || '', tch: r.tch || '', key: r.k0 })),
      timetable: (c) => c.ttL().map((x) => ({ day: x.day, cls: x.cls, s: x.s, e: x.e, room: x.room || '', from: x.from || '', to: x.to || '' })),
      /* 학습기록 [{ student, lesson, hw, eval, date }] */
      slogs: (c) => live(c.rows()).map((r) => ({ student: field(c, r, '학생'), lesson: field(c, r, '수업'), hw: field(c, r, '과제'), eval: field(c, r, '평가'), date: field(c, r, '날짜') })),
      /* 발송 기록 [{ id, student, to, kind, status, statusC, day, by }] */
      sends: (c) => live(c.rows()).map((r) => ({ id: c.rowKey(r), student: (c.propShort ? c.propShort('학생', r.stuT || r.name || '', r) : r.stuT || r.name || ''), to: r.to || '', kind: r.kind || '', status: r.status, statusC: statusC(c, r.status), day: r.day || '', by: r.by || '' })),
      /* 확인할 것 [{ title, sub, tag, tagC, dotC }] */
      checks: (d) => (d.homeChecks ? d.homeChecks() : []).map((r) => ({ title: r.t || '', sub: r.s || '', tag: r.b || '', tagC: r.bBg ? near(r.bBg, 'bg') : 'base', dotC: r.dot ? near(r.dot, 'dot') : 'orange' }))
    };
  })();

  /* ── 데스크톱 화면(iframe) 붙잡기 — 안 불러온 화면은 불러옴(입구 load와 같은 방법) ── */
  const fr = (id) => D.getElementById('f-' + id);
  function C(id) { const f = fr(id); if (!f) return null; if (!f.getAttribute('src') && f.dataset.src) f.setAttribute('src', f.dataset.src); const c = E.grab(f.contentWindow); if (c) tokens(c); return c; }
  let tokSrc = '';
  function tokens(c) { if (tokSrc) return; const css = MP.tokens(E.palette(c)); if (css) { tokSrc = css; TOK.textContent = css; } }
  let waitT = null;
  function need(ids) { const out = {}; let ok = true; ids.forEach((id) => { out[id] = C(id); if (!out[id]) ok = false; }); if (!ok) { clearTimeout(waitT); waitT = setTimeout(render, 200); } return ok ? out : null; }
  const SKEL = MP.skel(6);

  /* 출결 — 그날 줄을 수업별로 묶음(n 없으면 수업 탭에서 고른 날 M.off). 사유 = 출결 표 메모 칸(지각 · 결석 줄), 보강 필요 = 결석 줄(보강 표가 같은 줄에서 만듦) */
  function attDay(c, n) {
    const by = {}, out = [];
    E.attOn(c, n == null ? M.off : n).sort((a, b) => (a.s - b.s) || (a.lesson < b.lesson ? -1 : 1)).forEach((r) => {
      let l = by[r.lesson]; if (!l) { l = by[r.lesson] = { li: out.length, id: r.lesson, name: String(r.lesson).replace(/^\S+\s\S+\s·\s/, ''), t: hm(r.s) + '–' + hm(r.e), s: r.s, e: r.e, n: 0, ghost: false, teacher: r.tch, done: 0, ghostText: '', who: [] }; out.push(l); }
      const m = r.mark;
      l.who.push({ si: l.who.length, name: r.name, school: r.school, grade: r.grade, mkFrom: r.makeup ? (r.memo || '보강') : '', k: r.key, row: r.ref, can: r.mine, m, rs: m === 'L' || m === 'X' ? r.memo : '', note: m === 'A' || m === '' ? (r.makeup ? '' : r.memo) : '' });
      l.n++; if (m) l.done++;
    });
    return out;
  }
  const stOf = (c) => { const o = {}; E.attStates(c).forEach((s) => { o[s.id] = s; }); return o; };   // { A:{label,sym,c}, L, X }
  /* 출결 상태 칩 = 체크 알약(MP.cpill) + 상태 색 · 기호 — 미체크는 기본 */
  function ckChip(c, m) { const s = stOf(c)[m]; return s ? MP.cpill(s.sym + ' ' + s.label, s.c) : MP.cpill('미체크', 'base'); }
  const snT = (r) => (r.kind || '알림톡') + ' · ' + r.student;
  const mkFind = (ak) => { const m = C('makeupstd'); return m ? E.makeups(m).find((x) => x.absKey === ak) : null; };
  /* 결석 줄의 보강 상태 글 */
  function mkNote(k) { if (!C('makeupstd')) return ''; const r = mkFind(k); if (!r || r.status === '배정 전') return '보강 필요'; if (r.status === '배정됨') return '보강 ' + (r.date ? r.date.slice(5).replace('-', '/') + ' ' + r.time : '배정됨'); return /보강 안 함/.test(r.reason) ? r.reason : '보강 완료'; }
  function mkKey(k) { const r = mkFind(k); return r ? r.id : null; }

  /* ── 상태 ── */
  const RKEY = 'hada-v3-m';
  let M = { tab: 'today', stack: [], q: '', off: 0 };   /* off = 수업 탭에서 보는 날(오늘에서 며칠) */
  try { const o = JSON.parse(sessionStorage.getItem(RKEY) || 'null'); if (o && o.tab) M.tab = o.tab; } catch (e) {}
  const keep = () => { try { sessionStorage.setItem(RKEY, JSON.stringify({ tab: M.tab })); } catch (e) {} };
  const top = () => M.stack[M.stack.length - 1] || null;
  const scrolls = {};
  let SHEET = null, DLG = null;
  const on = () => MQ.matches && gate && gate.hidden;

  /* 뒤로가기: 대화상자 → 시트 → 상세 → 탭 홈(가이드 4장). 열 때마다 기록 한 칸, 닫기 단추는 history.back() */
  let depth = 0, skip = 0;
  function pushH() { depth++; try { history.pushState({ hadaM: depth }, '', location.href); } catch (e) {} }
  function back() { if (!closeTop()) return; if (depth > 0) { depth--; skip++; history.back(); } }
  function closeTop() { if (DLG) { DLG = null; paintDlg(); return true; } if (SHEET) { const rs = SHEET.k === 'rs'; SHEET = null; paintSheet(); if (rs) render(); return true; } if (M.stack.length) { M.stack.pop(); render(); return true; } return false; }
  window.addEventListener('popstate', () => { if (skip > 0) { skip--; return; } if (!on()) return; if (depth > 0) { depth--; closeTop(); } });
  function go(view) { M.stack.push(view); pushH(); render(true); }
  function sheet(s) { SHEET = s; pushH(); paintSheet(); }
  function dialog(d) { DLG = d; pushH(); paintDlg(); }
  function setTab(t) {
    if (M.tab === t && !M.stack.length) { const b = D.getElementById('m-body'); if (b) b.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const n = M.stack.length + (SHEET ? 1 : 0) + (DLG ? 1 : 0); M.stack = []; SHEET = null; DLG = null; paintSheet(); paintDlg();
    if (n && depth >= n) { depth -= n; skip++; try { history.go(-n); } catch (e) { skip--; } }
    toastOff(); M.tab = t; M.q = ''; M.qDone = 0; keep(); render(true);
  }

  /* ── 알림(아래, 탭 바로 위) — 표시 시간은 데스크톱 알림 부품과 같은 5초 ── */
  let toT = null, toUndo = null;
  function toastOff() { clearTimeout(toT); TO.hidden = true; toUndo = null; }
  function toast(msg, undo, act) {
    toUndo = undo || act || null; TO.innerHTML = MP.toast(msg, undo ? '되돌리기' : act ? act.label : '');
    TO.hidden = false; TO.classList.toggle('m-up', !!(V.querySelector('.m-act'))); TO.classList.toggle('m-top', !!SHEET); clearTimeout(toT); toT = setTimeout(() => { TO.hidden = true; toUndo = null; }, 5000);
  }

  /* ── 화면 그리기 ── */
  const TABS = [['today', '오늘', P.home], ['cls', '수업', P.att], ['stu', '학생', P.user], ['mk', '보강', P.mk], ['menu', '메뉴', P.menu]];
  let lastKey = '';
  function render(fresh) {
    if (!on()) return;
    const b0 = D.getElementById('m-body'); if (b0 && lastKey) scrolls[lastKey] = b0.scrollTop;
    const t = top(), key = t ? t.v + ':' + (t.id || '') : M.tab;
    let o; try { o = t ? VIEWS[t.v](t) : VIEWS[M.tab](); } catch (e) { console.error(e); o = { title: '하다', body: MP.empty('화면을 그리지 못했습니다. 새로고침하세요.') }; }
    const badge = {}; try { const c = C('makeupstd'); if (c) { const n = E.makeups(c).filter((r) => r.status === '배정 전').length; if (n) badge.mk = n; } } catch (e) {}
    V.innerHTML = MP.frame({ head: MP.head({ title: o.title, back: o.back, backD: P.back, icons: (o.icons || []).concat(t && t.v === 'chat' ? [] : [{ a: 'chat', label: chatN() ? '채팅 · 안 읽은 글 ' + chatN() + '개' : '채팅', d: P.chat, dot: chatN() > 0 }]) }), tool: o.tool, body: o.body, act: o.act, tab: o.act ? '' : MP.tabbar(TABS, M.tab, badge) });
    const b = D.getElementById('m-body'); if (b) b.scrollTop = fresh && key !== lastKey && top() ? 0 : (scrolls[key] || 0);
    lastKey = key;
    if (o.after) o.after();
  }

  /* ── 오늘(홈) — 가이드 8-1: 요약 칸 3개 · 지금·다음 수업 · 확인할 것 ── */
  function lessonRow(l, S, off) {   /* off = 그 줄의 날(오늘에서 며칠) — 누르면 그날 출결로 */
    const now = !off && l.s <= NOW && NOW < l.e, left = l.n - l.done;
    const R = l.ghost ? pill('옮김') : left ? pill('미체크 ' + left + '명', S.L.c) : pill('체크 완료', S.A.c);
    return MP.row({ a: 'lesson', v: (off || 0) + ':' + l.li, off: l.ghost, left: MP.esc(l.t.split('–')[0]), name: l.name, namePre: now ? pill('지금', 'blue', true) : '', sub: l.ghost ? l.ghostText : [l.t, l.teacher, '출결 ' + l.done + '/' + l.n].filter(Boolean).join(' · '), right: R + IC(P.right, 16) });
  }
  const VIEWS = {};
  VIEWS.today = function () {
    const d = dOf(TODAY), title = p2(d.getMonth() + 1) + '.' + p2(d.getDate()) + ' (' + DK[d.getDay()] + ')';
    const H = need(['attck', 'makeupstd', 'dash']), icons = [{ a: 'reload', label: '새로고침', d: P.ref }];
    if (!H) return { title, icons, body: SKEL };
    const S = stOf(H.attck), all = attDay(H.attck, 0), L = all.filter((l) => !l.ghost), ck = E.checks(H.dash);
    const todo = L.reduce((a, l) => a + (l.n - l.done), 0), wait = E.makeups(H.makeupstd).filter((r) => r.status === '배정 전').length;
    let body = MP.sum([{ a: 'tab', v: 'cls', label: '오늘 수업', n: L.length, unit: '회' }, { a: 'tab', v: 'cls', label: '출결 안 찍음', n: todo, unit: '명', c: todo ? S.L.c : S.A.c }, { a: 'tab', v: 'mk', label: '보강 대기', n: wait, unit: '건', c: wait ? S.L.c : '' }]);
    body += MP.sec('오늘 수업', '지금 ' + hm(NOW)) + (all.length ? all.map((l) => lessonRow(l, S, 0)).join('') : MP.note('오늘 수업이 없습니다.'));   /* 빈 구역 = 확인할 것과 같은 안내 부품 */
    body += MP.sec('확인할 것', ck.length + '건') + (ck.length ? ck.map((r, i) => MP.row({ a: 'check', v: i, left: MP.dot(r.dotC), name: r.title, sub: r.sub, right: pill(r.tag, r.tagC) })).join('') : MP.note(H.dash && H.dash.dashSrv && H.dash.dashSrv() ? '서버 연결 전' : '확인할 것이 없습니다.'));   /* 서버 모드 = 홈 확인할 것 원천이 서버가 아직 아님(체험 값 안 섞음) */
    return { title, icons, body };
  };

  /* ── 수업 → 출결 — 가이드 8-2 ── */
  VIEWS.cls = function () {
    const o = M.off, day = addD(TODAY, o), nm = o === 0 ? '오늘' : o === -1 ? '어제' : o === 1 ? '내일' : '이날';
    /* 날 넘김 = 공용 기간 넘김 부품 꼴(MP.pnav · 보강 시트 주 넘김과 같음) — 표의 다른 날 수업에도 닿게(대표 작업 교차 검수 261213) */
    const nav = MP.pnav({ label: '날 넘김', t: lab(day) + (o === 0 ? ' · 오늘' : ''), a: 'dy', prev: { v: '-1', label: '이전 날', d: P.left }, next: { v: '1', label: '다음 날', d: P.right }, today: { a: 'dy0', label: '오늘', disabled: o === 0 } });
    const H = need(['attck', 'lessonstd']); if (!H) return { title: '수업', tool: nav, body: SKEL };
    /* 그날 = 출결 줄이 있는 수업(출결 체크) + 출결 줄이 아직 없는 수업 표 기록(같은 기록 열기) */
    const L = attDay(H.attck), S = stOf(H.attck), have = L.map((l) => l.name);
    const R = E.lessons(H.lessonstd).filter((r) => r.date === day && have.indexOf(r.cls) < 0).sort((a, b) => (a.time < b.time ? -1 : 1));
    const body = L.map((l) => lessonRow(l, S, o)).join('') + R.map((r) => MP.row({ a: 'lsn', v: r.id, left: MP.esc(String(r.time).split(/[–~-]/)[0].trim()), name: r.cls || '수업', sub: [r.time, r.tch].filter(Boolean).join(' · '), right: pill(r.status, r.statusC) + IC(P.right, 16) })).join('');
    return { title: '수업', tool: nav, body: body || MP.empty(nm + ' 수업이 없습니다.') };
  };
  /* 수업 기록 상세(수업 표 한 줄) — 출결 줄이 생기기 전 날의 수업도 같은 기록으로 */
  VIEWS.lsn = function (t) {
    const H = need(['lessonstd']); if (!H) return { title: '수업', back: true, body: SKEL };
    const r = E.lessons(H.lessonstd).find((x) => x.id === t.id); if (!r) return { title: '수업', back: true, body: MP.empty('이 수업을 찾지 못했습니다.') };
    const body = MP.kv('상태', r.status) + MP.kv('날짜', lab(r.date)) + MP.kv('시간', r.time || '-') + MP.kv('강사', r.tch || '-') + MP.kv('출석 수', r.cnt || '-') + MP.kv('기록', r.note || '-') +
      MP.note(r.date > TODAY ? '출결은 수업 날에 수업 탭에서 체크합니다.' : '이 수업의 출결 줄은 PC 출결 표에서 확인합니다.');
    return { title: r.cls || '수업', back: true, body };
  };
  VIEWS.att = function (t) {
    const H = need(['attck']); if (!H) return { title: '출결', back: true, body: SKEL };
    const l = attDay(H.attck)[t.li]; if (!l) return { title: '출결', back: true, body: MP.empty('이 수업을 찾지 못했습니다.') };
    /* 모양 = 체크 부품(AttStd 체크 보기 · C-P37 체크 카드) — 합계 알약 · 묶음 제목 · 나눔 단추(고른 것 = 상태 색 + 기호) · 보강 꼬리표. 모바일은 터치 높이(44)와 두 줄 제목만 다름 */
    const S = stOf(H.attck), cn = { A: 0, L: 0, X: 0, '': 0 };
    l.who.forEach((w) => { cn[w.m || '']++; });
    const gt = l.who.filter((w) => !w.m && w.can).length, now = l.s <= NOW && NOW < l.e, past = l.e <= NOW;
    const chip = now ? null : past ? (cn[''] ? ['놓침 ' + cn[''] + '명', S.X.c] : ['완료', 'base']) : ['예정 · ' + hm(l.s), 'plain'];
    const pills = ['A', 'L', 'X'].map((k) => MP.cpill(S[k].label, S[k].c, cn[k])).join('') + MP.cpill('미체크', 'base', cn['']);
    const rows = l.who.map((w) => {
      const extra = [w.mkFrom && w.mkFrom !== '보강' ? w.mkFrom : '', w.m === 'X' && !w.mkFrom ? mkNote(w.k) : '', w.m === 'L' || w.m === 'X' ? '사유 ' + (w.rs || '없음') : '', w.note, w.can ? '' : '다른 선생님 반 · 읽기만'].filter(Boolean).join(' · ');
      const seg = MP.seg({ label: w.name + ' 출결', btns: ['A', 'L', 'X'].map((k) => ({ a: 'mark', v: k, attrs: { 'data-li': l.li, 'data-si': w.si }, on: w.m === k, can: w.can, c: S[k].c, text: (w.m === k ? S[k].sym + ' ' : '') + S[k].label })) });
      return MP.ckRow({ attrs: w.can && (w.m === 'L' || w.m === 'X') ? { role: 'button', tabindex: '0', 'data-a': 'rs', 'data-li': l.li, 'data-si': w.si, 'aria-label': w.name + ' 사유 쓰기' } : null, name: w.name, mk: !!w.mkFrom, school: [w.school, w.grade].filter(Boolean).join(' '), extra, seg });
    }).join('');
    const grp = MP.ckGroup({ now, title: TODAY.slice(5).replace('-', '.') + ' ' + hm(l.s) + ' · ' + l.name, count: l.who.length + '명', chip, sum: S.A.label + ' ' + cn.A + ' · ' + S.L.label + ' ' + cn.L + ' · ' + S.X.label + ' ' + cn.X + ' · 미체크 ' + cn[''], allBtn: MP.ckAll('allA', l.li, !!gt, '전원 ' + S.A.label), rows });
    return { title: l.name, back: true, body: l.ghost ? MP.empty(l.ghostText) : MP.pills(pills) + grp + MP.note('누르면 바로 저장됩니다 ·고른 것을 다시 누르면 미체크') };
  };

  /* ── 학생 찾기 → 학생 상세 — 가이드 8-3 ── */
  const RECENT = 'hada-v3-m-recent';
  const recent = () => { try { return JSON.parse(localStorage.getItem(RECENT) || '[]'); } catch (e) { return []; } };
  function stuRow(r) {
    const cl = r.active.length ? r.active[0] + (r.active.length > 1 ? ' 외 ' + (r.active.length - 1) : '') : r.reg;
    return MP.row({ a: 'stu', v: r.id, name: r.name, sub: [r.school, r.grade].filter(Boolean).join(' ') + (cl ? ' · ' + cl : ''), right: pill(r.status, r.statusC) + IC(P.right, 16) });
  }
  function stuList(c) {
    const q = M.q.trim(), all = E.students(c);
    if (q) { const L = all.filter((r) => r.name.includes(q) || r.school.includes(q) || r.enrolls.some((e) => e.cls.includes(q))); return MP.sec('찾은 학생', L.length + '명') + (L.length ? L.map(stuRow).join('') : MP.empty('‘' + q + '’에 맞는 학생이 없습니다.')); }
    const R = recent().map((k) => all.find((r) => r.id === k)).filter(Boolean).slice(0, 5);
    return (R.length ? MP.sec('최근 본 학생') + R.map(stuRow).join('') : '') + MP.sec('전체', all.length + '명') + all.map(stuRow).join('');
  }
  VIEWS.stu = function () {
    const H = need(['stu']); const box = MP.find({ id: 'm-q', d: P.find, ph: '이름 · 학교 · 클래스로 찾기', label: '학생 찾기', value: M.q });
    return { title: '학생', body: box + '<div id="m-list">' + (H ? stuList(H.stu) : SKEL) + '</div>', after: () => { const q = D.getElementById('m-q'); if (q && !M.qDone) { M.qDone = 1; try { q.focus({ preventScroll: true }); } catch (e) {} } } };
  };
  VIEWS.stuD = function (t) {
    const H = need(['stu', 'attck']); if (!H) return { title: '학생', back: true, body: SKEL };
    const r = E.students(H.stu).find((x) => x.id === t.id), I = r && E.stuInfo(H.stu, t.id); if (!r || !I) return { title: '학생', back: true, body: MP.empty('이 학생을 찾지 못했습니다.') };
    const tab = t.tab || 0, tel = (n) => String(n).replace(/[^0-9+]/g, '');
    const crow = (who, n) => n ? MP.row({ subFirst: true, sub: who, name: n, nameV: 'num', right: MP.call('tel', tel(n), who + ' 전화', P.phone) + MP.call('sms', tel(n), who + ' 문자', P.sms), rightWide: true }) : '';
    let body = crow(I.rel || '보호자', I.parent) + crow('학생', I.self);
    body += MP.segTabs('학생 상세', ['정보', '출결', '학습'], tab);
    if (tab === 0) body += I.attrs.map((a) => MP.kv(a.name, a.text)).join('') + MP.kv('수강', r.enrolls.map((e) => e.cls + (e.end ? ' (~' + e.end + ')' : '')).join(', ') || '없음') + MP.note('수정은 PC 학생 화면에서 합니다.');
    if (tab === 1) { const mine = []; attDay(H.attck, 0).forEach((l) => l.who.forEach((w) => { if (w.name === r.name) mine.push({ l, w }); }));
      body += MP.kv('이번 달', r.month || '-') + MP.sec('오늘') + (mine.length ? mine.map(({ l, w }) => MP.row({ a: 'lesson', v: l.li, left: MP.esc(l.t.split('–')[0]), nameHtml: MP.ckName(l.name, w.mkFrom), sub: l.t, right: ckChip(H.attck, w.m) })).join('') : MP.note('오늘 수업이 없습니다.')); }
    if (tab === 2) { const S = C('slogstd'); if (!S) { clearTimeout(waitT); waitT = setTimeout(render, 200); body += SKEL; } else { const L = E.slogs(S).filter((x) => x.student === r.name).sort((a, b) => (a.date < b.date ? 1 : -1));
      body += L.length ? L.map((x) => MP.row({ name: x.lesson, sub: ['과제 ' + (x.hw || '-'), x.eval ? '평가 ' + x.eval : ''].filter(Boolean).join(' · '), right: MP.esc(x.date.replace(/\./g, '-').slice(5).replace('-', '/')) })).join('') : MP.empty('학습기록이 아직 없습니다.'); } }
    return { title: r.name, back: true, body };
  };

  /* ── 보강 대기 → 배정 — 가이드 8-4 ── */
  VIEWS.mk = function () {
    const H = need(['makeupstd']); if (!H) return { title: '보강', body: SKEL };
    const R = E.makeups(H.makeupstd), wait = R.filter((r) => r.status === '배정 전'), plan = R.filter((r) => r.status === '배정됨');
    const dRow = (r, act) => MP.row({ name: r.student, sub: [r.orig, r.reason].filter(Boolean).join(' · ') + (r.date ? ' → ' + r.date.slice(5).replace('-', '/') + ' ' + r.time : ''), right: act ? (canMk() ? MP.btn({ a: 'mkS', v: r.absKey, label: '안 함' }) + MP.btn({ a: 'mkB', v: r.id, kind: 'pri', label: '배정' }) : pill('원장·실장만', 'base')) : pill(r.status, r.statusC) });
    let body = MP.sec('보강 배정 전', wait.length + '건') + (wait.length ? wait.map((r) => dRow(r, true)).join('') : MP.note('배정할 보강이 없습니다.'));
    body += MP.sec('배정됨', plan.length + '건') + (plan.length ? plan.map((r) => dRow(r, false)).join('') : MP.note('배정된 보강이 없습니다.'));
    return { title: '보강', body };
  };
  /* 보강 배정 시트: 날짜(주 한 줄) → 그날 같은 영역 수업 시간(클래스 시간표) → [배정] */
  function subjOf(cls, name) { const r = E.classes(cls).find((x) => x.name === name); return r ? r.subj : (/영어/.test(name) ? '영어' : /수학/.test(name) ? '수학' : ''); }
  function slots(cls, subj, iso) {
    const wd = DK[dOf(iso).getDay()], C2 = E.classes(cls);
    return E.timetable(cls).filter((x) => x.day === wd && (!x.from || x.from <= iso) && (!x.to || x.to >= iso)).map((x) => { const r = C2.find((c) => c.name === x.cls || c.key === x.cls); return { cls: r ? r.name : x.cls, s: x.s, e: x.e, room: x.room, subj: r ? r.subj : '', tch: r ? r.tch : '' }; })
      .filter((x) => !subj || x.subj === subj).sort((a, b) => a.s.localeCompare(b.s));
  }
  const RSN = ['병원', '학교 행사', '개인 사정', '연락 없음'];   // 사유 고르기 목록 — 고른 글은 출결 표 메모 칸에 저장
  const SKIP_WHY = ['개인 사정', '진도 따라옴', '환불·이월'];   // 보강 안 함 사유
  const setRs = (c, w, t) => E.attMemo(c, w.row, t);
  function canMk() { return E.canMakeup(C('makeupstd')); }   /* 보강 잡기 · 안 함 = 원장 · 실장 · 관리자만 — 데스크톱 mkup-assign mkCanAssign을 E 어댑터로 부름 */
  const NOMK = '보강을 잡는 일은 원장·실장만 합니다';
  const setMk = (k, rec) => (canMk() ? E.mkWrite(k, rec, C('makeupstd')) : toast(NOMK));
  const setSkip = (k, why) => setMk(k, why ? { s: 'skip', why } : null);
  function paintSheet() {
    TO.classList.toggle('m-top', !!SHEET);   // 시트가 열려 있으면 알림을 위(머리 아래)로
    if (!SHEET) { SH.hidden = true; SH.innerHTML = ''; return; }
    const s = SHEET; let h = '', f = '', title = s.title;
    if (s.k === 'mkB') {
      const H = need(['makeupstd', 'clsstd']); if (!H) { SH.hidden = false; SH.innerHTML = MP.sheet({ title: '보강 배정', loading: true, body: SKEL }); clearTimeout(waitT); waitT = setTimeout(paintSheet, 200); return; }
      const r = E.makeups(H.makeupstd).find((x) => x.id === s.key); if (!r) { SHEET = null; paintSheet(); return; }
      const oc = r.orig.replace(/\s+\S+$/, ''), subj = subjOf(H.clsstd, oc);
      title = r.student + ' 보강 배정';
      h += MP.note(r.orig + (subj ? ' · 같은 영역(' + subj + ') 수업' : ''), 'top');
      h += MP.pnav({ label: '주 넘김', t: (dOf(s.w0).getMonth() + 1) + '월 ' + dOf(s.w0).getDate() + '일 – ' + dOf(addD(s.w0, 6)).getDate() + '일', a: 'wk',
        prev: { v: '-7', label: '지난주', d: P.left, disabled: s.w0 <= TODAY }, next: { v: '7', label: '다음 주', d: P.right }, today: { a: 'wk0', label: '이번 주', disabled: s.w0 === TODAY } });
      h += MP.days({ label: '날짜 고르기', days: [0, 1, 2, 3, 4, 5, 6].map((k) => { const iso = addD(s.w0, k), d = dOf(iso); return { v: iso, on: s.day === iso, off: iso < TODAY, label: lab(iso), top: DK[d.getDay()], n: d.getDate() }; }) });
      const L = slots(H.clsstd, subj, s.day);
      h += MP.sec(lab(s.day), L.length + '개', '', true);
      h += L.length ? L.map((x, i) => MP.opt({ a: 'slot', v: i, on: s.slot === i, name: x.s + '–' + x.e + ' · ' + x.cls, sub: [x.room, x.tch].filter(Boolean).join(' · ') })).join('') : MP.note('이 날은 같은 영역 수업이 없습니다. 다른 날을 골라 주세요.');
      s.L = L; f = MP.btn({ a: 'shx', kind: 'tx', label: '닫기' }) + MP.btn({ a: 'mkBgo', kind: 'pri', label: '배정', disabled: s.slot == null || !L[s.slot] });
    }
    if (s.k === 'mkS') {   // 보강 안 함 — 사유를 고르면 보강 저장 mk[결석 열쇠] = { s:'skip', why }
      const r0 = mkFind(s.absKey);
      title = (r0 ? r0.student : '') + ' 보강 안 함';
      h += MP.note(r0 ? r0.orig + ' 결석분' : '', 'top') + MP.sec('사유', null, '', true) + MP.chips('보강 안 함 사유', SKIP_WHY.map((x, i) => MP.btn({ a: 'why', v: i, label: x })).join(''));
    }
    if (s.k === 'rs') {
      const H = need(['attck']); if (!H) return;
      const l = attDay(H.attck)[s.li], w = l && l.who[s.si]; if (!w || (w.m !== 'L' && w.m !== 'X')) { SHEET = null; paintSheet(); return; }
      const own = !!s.own || (!!w.rs && !RSN.includes(w.rs));
      title = w.name + ' · ' + stOf(H.attck)[w.m].label + ' 사유';
      h = MP.chips('사유 고르기', RSN.map((x, i) => MP.btn({ a: 'rsc', v: i, chip: true, pressed: w.rs === x, label: x })).join('') + MP.btn({ a: 'rsc', v: 'own', chip: true, pressed: own, label: '직접 입력' })) + (own ? MP.field({ id: 'm-rs-t', label: '사유 직접 입력', ph: '직접 입력', value: w.rs }) : '');
      f = (w.m === 'X' && !w.mkFrom && mkNote(w.k) === '보강 필요' && mkKey(w.k) ? MP.btn({ a: 'rsMk', label: '보강 배정' }) : '') + MP.btn({ a: 'shx', kind: 'pri', label: '완료' });
    }
    if (s.k === 'pc') { title = s.title; h = MP.note(s.text, 'body'); f = MP.btn({ a: 'shx', kind: 'tx', label: '닫기' }) + MP.btn({ a: 'copy', v: s.url, d: P.copy, label: 'PC 주소 복사' }); }
    SH.hidden = false;
    SH.innerHTML = MP.sheet({ title, body: h, foot: f, closeD: P.x });
  }
  function paintDlg() {
    if (!DLG) { DL.hidden = true; DL.innerHTML = ''; return; }
    DL.hidden = false;
    DL.innerHTML = MP.dialog(DLG);
    const f = DL.querySelector('.m-pri,.m-kko') || DL.querySelector('button.m-btn'); if (f) try { f.focus(); } catch (e) {}
  }

  /* ── 알림 — 가이드 8-5: 알림(종) + 다시 보낼 알림톡 → 미리보기 → 노랑 단추(관리 앱은 보내지 않음, 확인 창까지) ── */
  const chatN = () => { try { return window.hadaChat && window.hadaChat.unread ? (+window.hadaChat.unread() || 0) : 0; } catch (e) { return 0; } };   /* 안 읽은 글 수(틀 채팅 버튼과 같은 원본) */
  VIEWS.chat = function () { return { title: '채팅', back: true, body: MP.empty('아직 대화가 없습니다') }; };   /* 채팅(4-06) — 대화 목록 · 보내기는 서버 채팅 연결 때 */
  VIEWS.alim = function () {
    const H = need(['snstd']); if (!H) return { title: '알림', back: true, body: SKEL };
    const F = E.sends(H.snstd).filter((r) => r.status === '실패');
    let body = MP.sec('보낼 알림톡', '발송 실패 ' + F.length + '건') + (F.length ? F.map((r) => MP.row({ a: 'kk', v: r.id, left: MP.dot(r.statusC), name: snT(r), sub: r.kind + ' · 받는 사람 1명 · ' + r.to, right: pill('재발송', r.statusC) + IC(P.right, 16) })).join('') : MP.note('다시 보낼 알림톡이 없습니다.'));
    return { title: '알림', back: true, body };
  };
  VIEWS.kk = function (t) {
    const H = need(['snstd', 'stu']); if (!H) return { title: '알림톡', back: true, body: SKEL };
    const r = E.sends(H.snstd).find((x) => x.id === t.id); if (!r) return { title: '알림톡', back: true, body: MP.empty('이 발송 기록을 찾지 못했습니다.') };
    const s = E.students(H.stu).find((x) => x.name === r.student), cls = s ? s.enrolls.map((e) => e.cls).join(', ') : '';
    const body = MP.kv('받는 사람', r.to) + MP.kv('종류', r.kind + ' · ' + r.day + ' 실패') + MP.kv('발송자', r.by) +
      MP.kakao('알림톡 도착 · 하다학원', r.kind || '알림톡', '기본 정보', ['학생: ' + r.student].concat(cls ? ['클래스: ' + cls] : []));
    return { title: '알림톡 미리보기', back: true, body, act: MP.btn({ a: 'kkGo', v: t.id, kind: 'kko', d: P.send, label: '재발송' }) };
  };

  /* ── 메뉴 — PC 사이드 메뉴와 같은 순서·이름. 폰에 있는 화면은 그 탭으로, 나머지는 PC 안내 ── */
  const MOB = { '홈/오늘 수업': ['tab', 'today'], '수업/출결': ['tab', 'cls'], '수업/수업일정': ['tab', 'cls'], '수업/보강': ['tab', 'mk'], '학생/학생현황': ['tab', 'stu'], '보고안내/발송 기록': ['alim'] };   /* 메뉴 이름 = 지금 메뉴(p21-menu.json) */
  VIEWS.menu = function () {
    const H = need(['dash']); if (!H) return { title: '메뉴', body: SKEL };   /* 칸 보이기 · 순서는 화면 틀(PC 레일)에서 — 설정 › 메뉴 숨김 · 순서 그대로 */
    let G = {}; try { G = JSON.parse(localStorage.getItem('hada-v3-app') || '{}') || {}; } catch (e) {}
    const isT = (() => { try { return !!window.hadaRole && window.hadaRole.role() === '강사'; } catch (e) { return false; } })();
    const BR = { 0: '본관', 1: '2관', '-1': '전체 관' };
    let body = MP.row({ left: MP.avatar((G.name || '사용자').slice(0, 1)), name: (G.name || '사용자') + ' · ' + (isT ? '강사' : '관리자'), sub: '하다학원 · ' + (BR[G.br] || '본관') });
    MENU.forEach(([g, items]) => { const show = E.menuItems(H.dash, items, g); if (!show.length) return;
      body += MP.sec(g) + show.map(([n, d]) => { const k = g + '/' + n, mob = MOB[k];
        return MP.row({ a: 'mn', v: k, one: true, left: IC(d, 18), leftSub: true, name: n, nameV: 'normal', right: (mob ? '' : MP.small('PC')) + IC(P.right, 16) }); }).join('');
    });
    body += MP.sec('') + MP.row({ a: 'logout', one: true, left: IC(P.out, 18), leftSub: true, name: '로그아웃', nameV: 'normal' });
    return { title: '메뉴', body };
  };

  /* ── 누르기 ── */
  function markGo(li, si, val) {
    const c = C('attck'); if (!c) return; const l = attDay(c)[li], w = l && l.who[si]; if (!w || !w.can) return;
    const S = stOf(c), prev = E.snap(c), m = w.m === val ? '' : val;   // 같은 단추를 다시 누르면 체크 삭제
    E.attMark(c, [w.row], m);
    render();
    if (m === 'L' || m === 'X') setTimeout(() => sheet({ k: 'rs', li, si }), 0);
    const msg = w.name + ' · ' + (m ? S[m].label : '체크 삭제') + ' 저장됨', undo = () => { E.restore(c, prev); render(); toast(w.name + ' · 되돌렸습니다'); };
    if (m === 'X' && !w.mkFrom && mkKey(w.k)) toast(msg + ' · 보강 필요', undo, { label: '보강 배정', go: () => (canMk() ? sheet({ k: 'mkB', key: mkKey(w.k), w0: TODAY, day: TODAY, slot: null }) : toast(NOMK)) });
    else toast(msg, undo);
  }
  function allA(li) {
    const c = C('attck'); if (!c) return; const S = stOf(c), l = attDay(c)[li], list = l.who.filter((w) => !w.m && w.can), left = list.length; if (!left) return;
    dialog({ title: '전체 ' + S.A.label, text: l.name + ' · 아직 안 찍은 ' + left + '명을 ' + S.A.label + E.josa(c, S.A.label, '으로', '로') + ' 체크하시겠습니까? 이미 찍은 학생은 그대로 둡니다.', btns: [{ label: '닫기', kind: 'tx' }, { label: left + '명 ' + S.A.label, kind: 'pri', go: () => {
      const prev = E.snap(c); E.attMark(c, list.map((w) => w.row), 'A'); render(); toast('미체크 ' + left + '명을 ' + S.A.label + E.josa(c, S.A.label, '으로', '로') + ' 체크했습니다', () => { E.restore(c, prev); render(); toast('되돌렸습니다'); }); } }] });
  }
  function mkBgo() {
    const s = SHEET, H = need(['makeupstd']); if (!s || !H || s.slot == null || !s.L[s.slot]) return;
    const r = E.makeups(H.makeupstd).find((x) => x.id === s.key); if (!r) return;
    const x = s.L[s.slot], d = dOf(s.day), nm = r.student;
    setMk(r.absKey, { s: 'plan', date: s.day, s0: x.s, e0: x.e, who: x.tch || '', room: x.room || '', n: nm, g: '', note: r.orig + ' 결석분', when: (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + x.s, what: '보강 시간 ' + x.s + '–' + x.e });   // 보강 캘린더 배정과 같은 저장
    back();
    setTimeout(() => { render(); toast(nm + ' · ' + lab(s.day).replace(/ \(.\)$/, '') + ' ' + x.s + ' 보강 배정', () => { setMk(r.absKey, null); render(); toast(nm + ' · 되돌렸습니다'); }); }, 0);
  }
  function copy(t) { const ok = () => toast('PC 주소를 복사했습니다'); try { navigator.clipboard.writeText(t).then(ok, () => toast(t)); } catch (e) { toast(t); } }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, v = b.dataset.v;
    if (a === 'tab') return setTab(v);
    if (a === 'back') return back();
    if (a === 'reload') { render(); toast('새로 불러왔습니다'); return; }
    if (a === 'alim') return go({ v: 'alim' });
    if (a === 'chat') return go({ v: 'chat' });
    if (a === 'lesson') { const [o, li] = String(v).split(':').map(Number); M.off = o || 0; return go({ v: 'att', li, id: v }); }   /* 그날 출결(출결 상세 · 사유 · 보강 시트는 M.off 날을 봄) */
    if (a === 'dy') { M.off += +v; return render(); }
    if (a === 'lsn') return go({ v: 'lsn', id: v });
    if (a === 'dy0') { M.off = 0; return render(); }
    if (a === 'mark') return markGo(+b.dataset.li, +b.dataset.si, v);
    if (a === 'allA') return allA(+v);
    if (a === 'rs') return sheet({ k: 'rs', li: +b.dataset.li, si: +b.dataset.si });
    if (a === 'rsMk' && !canMk()) return toast(NOMK);
    if (a === 'rsMk') { const s = SHEET, c = C('attck'), w = s && c && attDay(c)[s.li].who[s.si], key = w && mkKey(w.k); if (!key) return; SHEET = { k: 'mkB', key, w0: TODAY, day: TODAY, slot: null }; return paintSheet(); }
    if (a === 'rsc') { const c = C('attck'), s = SHEET; if (!c || !s) return; const w = attDay(c)[s.li].who[s.si]; if (v === 'own') { const was = !!s.own || (!!w.rs && !RSN.includes(w.rs)); s.own = !was; if (was && w.rs && !RSN.includes(w.rs)) setRs(c, w, ''); paintSheet(); render(); const t = D.getElementById('m-rs-t'); if (t) try { t.focus(); } catch (x) {} return; } const x = RSN[+v]; s.own = false; setRs(c, w, w.rs === x ? '' : x); paintSheet(); render(); return; }
    if (a === 'stu') { const R = recent().filter((k) => k !== v); R.unshift(v); try { localStorage.setItem(RECENT, JSON.stringify(R.slice(0, 5))); } catch (x) {} return go({ v: 'stuD', id: v, tab: 0 }); }
    if (a === 'dtab') { const t = top(); if (t) { t.tab = +v; render(); } return; }
    if ((a === 'mkS' || a === 'mkB') && !canMk()) return toast(NOMK);   /* 보강 잡기 · 안 함 = 원장 · 실장 · 관리자만(데스크톱 mkCanAssign과 같은 규칙, 폰도 같게) */
    if (a === 'mkS') return sheet({ k: 'mkS', absKey: v });
    if (a === 'mkB') return sheet({ k: 'mkB', key: v, w0: TODAY, day: TODAY, slot: null });
    if (a === 'wk') { const n = +v, w = addD(SHEET.w0, n); if (w < TODAY) return; SHEET.w0 = w; SHEET.day = w; SHEET.slot = null; return paintSheet(); }
    if (a === 'wk0') { SHEET.w0 = TODAY; SHEET.day = TODAY; SHEET.slot = null; return paintSheet(); }
    if (a === 'day') { SHEET.day = v; SHEET.slot = null; return paintSheet(); }
    if (a === 'slot') { SHEET.slot = +v; return paintSheet(); }
    if (a === 'mkBgo') return mkBgo();
    if (a === 'why') { const s = SHEET, why = SKIP_WHY[+v], r = s && mkFind(s.absKey); if (!r || !why) return; const nm = r.student; setSkip(s.absKey, why); back();
      setTimeout(() => { render(); toast(nm + ' · 보강 안 함 · ' + why, () => { setSkip(s.absKey, ''); render(); toast(nm + ' · 되돌렸습니다'); }); }, 0); return; }
    if (a === 'shx') return back();
    if (a === 'dlx') return back();
    if (a === 'dlb') { const d = DLG, x = d && d.btns[+v]; back(); if (x && x.go) setTimeout(x.go, 0); return; }
    if (a === 'undo') { const u = toUndo; TO.hidden = true; toUndo = null; if (typeof u === 'function') u(); else if (u && u.go) u.go(); return; }
    if (a === 'check') { const H = need(['dash']); if (!H) return; const r = E.checks(H.dash)[+v]; if (!r) return; if (/발송 실패/.test(r.title)) return go({ v: 'alim' }); return sheet({ k: 'pc', title: r.title, text: '이 일은 PC에서 합니다. PC 주소를 복사해 두고 PC에서 여세요.', url: pcUrl(r.title) }); }
    if (a === 'kk') return go({ v: 'kk', id: v });
    if (a === 'kkGo') { const H = need(['snstd']); const r = H && E.sends(H.snstd).find((x) => x.id === v);
      return dialog({ title: '알림톡을 다시 발송하시겠습니까?', text: (r ? r.to + ' · ' + snT(r) + '. ' : '') + '관리 앱에서는 알림톡을 발송하지 않습니다(지금 규칙). PC [보고안내 › 발송 기록]에서 담당자가 확인하고 발송합니다.', btns: [{ label: '닫기', kind: 'tx' }, { label: 'PC 주소 복사', go: () => copy(menuUrl('보고안내', '발송 기록')) }] }); }
    if (a === 'mn') { const [g0, n0] = v.split('/'); return openMenu(g0, n0); }
    if (a === 'copy') { copy(v); return; }
    if (a === 'logout') { if (window.hadaLogout) window.hadaLogout(); return; }
  });
  const menuUrl = (g, n) => location.origin + location.pathname + '#/' + encodeURIComponent(g) + '/' + encodeURIComponent(n);
  /* 메뉴 칸 열기(메뉴 줄 · 주소 #/큰 메뉴/칸 같은 길): 시작하기 입구 칸 = 실제 자리로(PC 레일과 같은 경로) → 폰에 있는 화면은 그 탭, 나머지는 PC 안내 시트 */
  function openMenu(g0, n0, k) { const L = g0 === ENTRY.group && ENTRY.links[n0], [g, n] = L || [g0, n0], mob = MOB[g + '/' + n];
    if (mob) { if (mob[0] === 'tab') return setTab(mob[1]); return go({ v: mob[0] }); }
    const c = C('dash'); if (!c) { if ((k || 0) < 50) setTimeout(() => openMenu(g0, n0, (k || 0) + 1), 200); return; }   /* 조사 = 공용 josa(화면 엔진) — 엔진이 뜬 뒤에 */
    const w = '‘' + g + ' › ' + n + '’';
    return sheet({ k: 'pc', title: n, text: w + E.josa(c, w, '은', '는') + ' PC에서 사용합니다. 폰에는 오늘·출결·학생 찾기·보강 배정·알림만 있습니다.', url: menuUrl(g, n) }); }
  /* 확인할 것 → PC 자리(메뉴 이름 = p21-menu.json, mobile-rules가 이름을 대조) */
  function pcUrl(title) { const m = { '보고서': ['보고안내', '학습보고서'], '휴가': ['직원', '휴가'], '채점': ['학교', '시험성적'] }; const k = Object.keys(m).find((x) => title.includes(x)); const p = k ? m[k] : ['홈', '학원 현황']; return menuUrl(p[0], p[1]); }
  root.addEventListener('input', (e) => { if (e.target.id === 'm-rs-t' && SHEET && SHEET.k === 'rs') { const c = C('attck'); if (c) { const w = attDay(c)[SHEET.li].who[SHEET.si]; setRs(c, w, e.target.value.trim()); } return; } if (e.target.id !== 'm-q') return; M.q = e.target.value; const H = need(['stu']), L = D.getElementById('m-list'); if (L) L.innerHTML = H ? stuList(H.stu) : SKEL; });
  D.addEventListener('keydown', (e) => { if (e.key === 'Escape' && on() && (DLG || SHEET)) { e.preventDefault(); back(); } });

  /* ── 켜고 끄기: 좁은 폭 + 로그인·관 선택을 지난 뒤에만 ── */
  /* 처음 연 주소가 메뉴 칸(#/큰 메뉴/칸)이면 그 칸으로 — 폰에 없는 메뉴는 PC 안내 시트(대표 작업 교차 검수 261213) */
  /*   주소를 바꿔 넣을 때(hashchange — 앱 안 이동은 replaceState라 이 일이 나지 않음)도 같은 길 */
  const hashMenu = () => { try { const p = location.hash.replace(/^#\/?/, '').split('?')[0].split('/').filter(Boolean).map(decodeURIComponent); return p.length >= 2 && MENU.some(([g, it]) => g === p[0] && it.some((x) => x[0] === p[1])) ? p : null; } catch (e) { return null; } };
  const H0 = hashMenu();
  let h0done = false;
  window.addEventListener('hashchange', () => { if (!on()) return; const p = hashMenu(); if (p) { h0done = true; if (SHEET) { SHEET = null; paintSheet(); } openMenu(p[0], p[1]); } });
  function sync() { const x = on(); root.hidden = !x; if (x) { render(); if (H0 && !h0done) { h0done = true; openMenu(H0[0], H0[1]); } } }
  if (MQ.addEventListener) MQ.addEventListener('change', sync); else MQ.addListener(sync);
  if (gate) new MutationObserver(sync).observe(gate, { attributes: true, attributeFilter: ['hidden'] });

  sync();
})();
