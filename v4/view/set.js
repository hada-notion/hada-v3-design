// 보기 묶음 — 메뉴 페이지 ↔ 보조창 ↔ 개별 페이지를 한 벌로 엮는 조립 규칙. 명세 하나를 받아 두 페이지(같은 페이지 틀)와 그 사이의 이동을 모두 맡는다. 어느 메뉴인지 모른다.
//   viewSet(host, spec, env) → { show(자리), spot() 지금 고른 줄(떠나기 전에 적어 둘 것), back("was" 되돌리기 | "now" 다시 하기), asideToggle(), left() 저장 안 된 줄 · 칸 수(0 이 아니면 떠나기 전에 되물을 것), menu, destroy() }
//     spec(명세) = { key 메뉴 열쇠(보기 설정 자리 — 없으면 '큰 메뉴/메뉴'), group 큰 메뉴 이름, title 메뉴 이름, cuts 나눔 탭(page.js — 있으면 tabs 는 하나), span 기간 전환(page.js — 탭 대신), expand(줄) → ⤢ 를 둘지 · goTo(줄) → 갈 자리(없으면 이 메뉴의 개별 페이지), icon, tone [바탕, 글자], noun 줄 이름, tabs [{ key, label, icon, spec 그 탭만의 명세, wait }] 보기 탭,
//                   load() → Promise{ ok, why, rows [줄 열쇠], cols [열 선언] }, text(줄, 열), value(줄, 열), save(묶음), rowTitle(줄), rowSub(줄), rowIcon(줄) → 줄 아이콘 { icon, tone [바탕, 글자] }, rowState(줄) → 이름 옆 상태 배지 { t 글, c 색 이름 } | null(없음 — 보조창 · 개별 페이지 머리, 읽기만), est(줄, 열) → 추정 값 글, make 추가할 수 있으면 { need, add, why } · drop 지울 수 있으면 · trash · restore · watch · renamed · sum · jobs · adder · chips · sort · empty(모두 page.js list), help 이 화면 안내 글,
//                   aside { groups, hide, acts } 보조창의 정보 줄(없으면 item 것), item { tabs [{ key, label, icon, list(줄) → 표 탭 명세(page.js list) | spec(줄) → 이 명세와 같은 꼴 | wait 아직 못 그림 }] } — 첫 탭은 늘 정보(list 없음 = 그 줄의 모든 칸을 정보 줄로), groups [{ title, cols [열 열쇠] | subs [딸린 목록 선언 — sub-list.js] }] 정보 줄의 묶음과 차례 · hide [거기에 정보 줄로 두지 않는 열], acts { 열: 일 } 정보 줄의 단추(page.js 의 일 + tip 풍선말) — 개별 페이지 · 보조창(표 칸에는 없음) }
//     env = { peer(줄, 열) → 그 칸에 있는 다른 직원 표시(HTML), hist({ undo, redo }) 되돌릴 것 · 다시 할 것이 있는지 알림, go({ key 다른 메뉴, row, tab, open 거기서 보조창으로 펼 줄, day 기간을 맞출 날짜, branch 먼저 바꿀 관 id }, 바꿔치기) 주소를 바꿔 달라는 부탁, sign() 인쇄물 머리글(page.js hk), notice(글, 되돌리는 함수), prefs 보기 설정 저장 길(page.js prefs — 화면 자리 = 메뉴 key/탭 key) }. 자리(loc) = { row 줄 열쇠 또는 없음, tab 개별 페이지 탭 key · 줄이 없으면 나눔 탭 key, spot 돌아온 자리의 고른 줄, only 그것만 보일 조건 { label, when }(학원현황의 숫자를 누름) }
//   이동은 한 방향: 묶음은 env.go 로 주소만 바꾸고, 부르는 쪽이 주소가 바뀔 때마다 show(자리)를 부른다 — 그래서 뒤로 · 앞으로가 그대로 돈다.
//   메뉴 페이지는 개별 페이지가 떠 있는 동안에도 그대로 있다(가려 둘 뿐) — 닫고 돌아오면 고른 줄 · 굴림 자리 · 보조창이 그대로.
// 규칙: 표 칸 한 번 = 보조창(그 줄) · 보조창 ⤢ = 개별 페이지 · 개별 페이지 X · Esc · 경로 앞 마디 = 메뉴 페이지 · Alt+] = 보조창 · Ctrl+F = 찾기 칸 · PageUp · PageDown = 앞 · 뒤 항목(표의 순서 · 보던 탭 · 보던 줄 그대로 · 처음과 끝에서 멈춤 · 입력 중이면 넘기지 않음)
// 근거: 서버 저장소 docs/결정/화면/칸-한번-보조창-두번-입력.md · 머리접기-보조창-단추.md · 메뉴-채팅-단축키.md · 개별페이지-주인만.md · docs/기준/화면/단축키.md 3장(Esc = 가장 안쪽 겹 하나)
import { css, style } from "../core/dom.js";
import { condOf } from "../core/cond.mjs";
import { groupsOf } from "../info/logic.mjs";
import { page } from "./page.js";
import { subList } from "./sub-list.js";

export const viewSetCss = css`
.vs{position:absolute;inset:0}
.vs-pg{position:absolute;inset:0}
.vs-pg.off{visibility:hidden}
`;
const MENU_KEYS = ["search", "settings", "print", "add", "aside"], ITEM_INFO_KEYS = ["print", "more"], ITEM_LIST_KEYS = ["search", "settings", "print", "add", "more", "aside"];

/* 메뉴 페이지 없이 보조창에 끼울 것만(캘린더의 보조창) — spec { key, title, group, peek(menus/server-list.js boxes) } → (놓을 자리, 줄, 갈 자리, 이음새) → 끼운 것 */
export const boxOf = (spec, env) => viewSet(document.createElement("div"), spec, Object.assign({}, env, { only: "box" }));
export function viewSet(host, spec, env) {
  style(viewSetCss);
  host.innerHTML = '<div class="vs"><div class="vs-pg" data-part="메뉴 페이지"></div><div class="vs-pg off" data-part="개별 페이지"></div></div>';
  const menuEl = host.firstChild.firstChild, itemEl = host.firstChild.lastChild;
  let item = null, at = { row: null, tab: "" }, carry = null, dead = false;
  const changed = () => { menu.refresh(); if (item) item.refresh(); hist(); };
  /* 되돌리기 목록의 주인: 개별 페이지의 표 탭이면 그 표, 그 밖(메뉴 페이지 · 정보 탭)은 메뉴의 표 */
  const owner = () => (item && item.hist() ? [item] : [menu, item ? 0 : undefined]);
  const hist = () => { if (dead) return; const [pg, i] = owner(); env.hist(pg.hist(i) || {}); };
  const back = (k) => { const [pg, i] = owner(); pg.back(k, i); };
  const place = spec.key || spec.group + "/" + spec.title, CUT = spec.cuts || [], tabKey = (t) => t.key || t.label;
  const toMenu = (swap) => env.go({ row: null, tab: CUT.length && menu.cut() ? CUT[menu.cut()].key : "" }, swap);
  /* 여러 관을 보는 목록의 보조창: 그 관의 메뉴를 줄 하나만 펼쳐 끼움 → { head() 보조창 머리, go 크게 보기가 갈 자리, menu(단추) ⋯, … viewSet }. to = 그 안에서 누른 다른 자료 */
  const insideOf = (open) => (host, row, to, hk) => {
    const n = open(row, to || undefined); if (!n) return null;
    let on = false; const s = n.spec, v = viewSet(host, s, { hist: () => { hk.hist(); if (on && !v.menu.has(0, n.row)) hk.saved(); }, sign: env.sign, notice: env.notice, prefs: null, back: hk.back, go: (g) => { if (g.out) env.go(g); else if (g.key) hk.go(Object.assign({ branch: n.to.branch }, g)); } });
    v.show({ row: n.row }); v.menu.ready(0).then(() => { on = v.menu.has(0, n.row); hk.ready(on); }); const off = s.watch(() => { if (on) hk.saved(); });
    return Object.assign({}, v, { panel: panelOf(s).map((p) => Object.assign({}, p, { row: n.row })), to: n.to, fix: n.fix, paged: s.panels.length > 0, stale: n.stale, head: () => (on ? Object.assign({ title: s.rowTitle(n.row), state: s.rowState && s.rowState(n.row), sub: (n.to.why ? [{ label: n.to.why }] : []).concat(s.rowSubs(n.row)) }, s.rowIcon(n.row)) : null), more: (from) => v.rowMenu(n.row, from), destroy() { off(); v.destroy(); } });
  };
  /* 보조창의 탭 = 개별 페이지의 탭 그대로(이름 · 차례 · 보기 · 저장한 설정, 대표 261224) + 보조창에만 두는 탭(side — 부품 하나 part).
     open(줄, 처음 볼 날) → (놓을 자리, hk) → { pg 그 탭 하나만 그린 좁은 페이지, off() 그만 지켜봄, day() 보던 날 } */
  const asTab = (t, x) => (row, day0, name) => (host, hk) => {
    const X = t.spec ? t.spec(row) : null; if (day0 && X && X.span) X.span.go(day0); let busy = false; const saved = () => { if (busy) return; busy = true; setTimeout(() => { busy = false; hk.saved(); }, 0); };
    const pg = page(host, { nar: true, bar: true, under: { who: name || x.rowTitle(row), saved: () => hk.saved(), shut: () => hk.shut(), back: hk.back }, path: [], close: false, icon: x.icon, tone: x.tone, title: "", place: x.key || place, prefs: env.prefs, tabs: [t.list ? { key: t.key, label: t.label, icon: t.icon, keys: [], list: t.list(row) } : tabOf(t, X, [])] },
      { close() {}, crumb() {}, front() {}, tab() {}, hist: hk.hist, sign: env.sign, peer: null, notice: env.notice, changed: () => { pg.refresh(); hk.hist(); }, go: hk.go, expand: (r, col) => { const to = X && (X.goTo ? X.goTo(r) : null); if (to) hk.go(to); } });
    return { pg, off: X && X.watch ? X.watch(saved) || (() => {}) : () => {}, day: () => (X && X.span ? X.span.day() : "") };
  };
  const panelOf = (x) => (x.panels || (x.item || {}).tabs || []).filter((t) => !t.alone && (t.spec || t.wait || t.list)).map((t) => ({ key: tabKey(t), label: t.label, open: asTab(t, x) })).concat((x.side || []).map((t) => ({ key: tabKey(t), label: t.label, part: t.panel, doc: t.doc })));
  /* 이어진 값을 누르면 그 자료를 보조창에 — 끼워진 페이지(nar)는 바깥 보조창이 맡음 */
  const peekOf = (x) => x.peek && !spec.nar && Object.assign(insideOf(x.peek), x.peek);
  /* 명세 하나 → 표 탭 하나(page.js list) */
  const listOf = (x) => ({ form: x, tag: x.tag, noun: x.noun, blank: typeof x.icon === "string" ? x.icon : "" /* 빈 화면 그림 = 그 목록의 메뉴 아이콘 */, load: x.load, text: x.text, value: x.value, save: x.save, show: x.show, unshow: x.unshow, title: x.rowTitle, titleNote: x.titleNote, sub: x.rowSub, subs: x.rowSubs, icon: x.rowIcon, faceEdit: x.faceEdit, leadIcon: x.leadIcon, markOf: x.markOf, notes: x.notesOf, split: x.split, follow: x.follow, links: x.linksOf || (() => []), est: x.est, make: x.make, pull: x.pull, drop: x.drop, adder: x.adder, chips: x.chips, sort: x.sort, empty: x.empty, bare: x.bare, draw: x.draw, todo: x.todo, jobs: x.jobs, photo: x.photo, newOf: x.newOf, fix: x.fix, narrow: x.narrow, panel: panelOf(x), inside: x.inside && Object.assign(insideOf(x.inside), { base: x.goTo }), peek: peekOf(x), preview: x.preview, trash: x.trash, pool: x.pool, first: x.first, restore: x.restore, watch: x.watch, renamed: x.renamed, sum: x.sum, groupBy: x.groupBy, views: x.views, every: x.every, viewFrom: x.viewFrom, weekly: x.weekly, fills: x.fills, free: x.free, daysOn: x.daysOn, about: x.about, paint: x.paint, grid: x.grid, face: x.face, gridTool: x.gridTool, axes: x.axes, axisTool: x.axisTool, gridLink: x.gridLink, dash: !!x.views, hint: x.hint || {}, talk: x.talk, loose: x.loose || [], owner: !!x.owner, cover: x.cover, unit: x.unit, expand: x.expand || (() => true), groups: (x.aside || x.item).groups, hide: (x.aside || x.item).hide, acts: (x.aside || x.item).acts, state: x.rowState });
  const tabOf = (t, x, keys) => (t.wait ? { key: t.key, label: t.label, icon: t.icon, keys: [], wait: true } : { key: t.key, label: t.label, icon: t.icon, keys, span: x.span, list: listOf(x) });
  if (env.only === "box") return insideOf(spec.peek);
  /* ⤢ = 그 줄의 개별 페이지 또는 주인 페이지의 탭 */
  const goRow = (x, row, col) => { const to = x.goTo ? x.goTo(row) : { row, tab: "" }; if (!to) return; if (to.row === row && !to.branch) carry = col; env.go(to); };
  const SELF = spec.self;   /* 목록 없이 줄 하나를 바로 펼치는 메뉴(지금 관) — 메뉴 페이지는 읽는 동안 · 줄이 없을 때만 보임 */
  const MT = spec.tabs.map((t) => t.spec || spec);
  const menu = page(menuEl, { path: [{ label: spec.group, up: true }, { label: spec.title }], close: false, icon: spec.icon, tone: spec.tone, title: spec.title, help: spec.help,
    place, prefs: env.prefs, cuts: CUT, span: spec.span, tabs: spec.tabs.map((t, i) => tabOf(t, MT[i], SELF ? [] : MENU_KEYS)) },
    { close() {}, crumb() {}, front: () => { if (item) toMenu(); }, tab: (k) => { hist(); if (CUT.length) env.go({ row: null, tab: CUT[k].key }, true); else if (spec.tabs.length > 1) env.go({ row: null, tab: spec.tabs[k].key }, true); }, hist: () => hist(), sign: env.sign, peer: env.peer, notice: env.notice, back: env.back, changed, go: env.go, expand: (row, col, i) => goRow(MT[i], row, col) });

  const trail = (row) => (SELF ? [{ label: spec.group, up: true }, { label: spec.title }] : spec.trail ? spec.trail(row) : [{ label: spec.group, up: true }, { label: spec.rowTitle(row) }]);
  function closeItem() { if (item) { item.destroy(); item = null; } itemEl.classList.add("off"); menuEl.classList.remove("off"); }
  function openItem(row, tab, open, day) {
    if (item) item.destroy();
    const T = spec.item.tabs, LS = T.map((t) => (t.spec ? t.spec(row) : null)), i = Math.max(0, T.findIndex((t) => tabKey(t) === tab));
    if (day && LS[i] && LS[i].span) LS[i].span.go(day);
    item = page(itemEl, { nar: spec.nar, path: () => trail(row), close: !SELF, icon: spec.icon, tone: spec.tone, badge: !SELF && spec.rowIcon && (() => spec.rowIcon(row)), faceEdit: (el) => spec.faceEdit(row, el, env.notice),
      title: () => (SELF ? spec.title : spec.rowTitle(row)), help: SELF && spec.help, state: spec.rowState && (() => spec.rowState(row)), sub: () => (SELF ? spec.rowTitle(row) : spec.rowSub(row)), tab: i, open, mark: carry, place, prefs: env.prefs,
      tabs: T.map((t, n) => (LS[n] || t.wait ? tabOf(t, LS[n], ITEM_LIST_KEYS) : t.list ? { key: t.key, label: t.label, icon: t.icon, keys: ITEM_LIST_KEYS, list: t.list(row) }
        : { label: t.label, icon: t.icon, keys: SELF ? ["print"] : ITEM_INFO_KEYS, info: { row, peek: peekOf(spec), narrow: spec.narrow && ((k) => spec.narrow(row, k)), make: spec.newOf && ((k, name) => menu.newOne(0, row, k, name)), up: spec.photo && ((k, file) => spec.photo.up(row, k, file)), groups: t.panel ? [{ title: "", rows: [], subs: [t.panel] }] /* 부품 하나짜리 탭(구성의 side) */ : groupsOf(menu.cols(0).map((c) => { const no = menu.shutAt(0, row, c); return no ? Object.assign({}, c, { ro: no, edit: null }) : c; }), spec.item.groups, spec.item.hide, t.label),
          sub: (el, D, first, go, pane) => subList(el, D, { row, pane /* 그 메뉴의 본문(관 정보)에서 추가 = 보조창 · 개별 페이지 「정보」의 딸린 목록은 작은 창(대표 261223) */, first, me: env.sign().name, notice: env.notice, run: (job) => menu.runJob(0, job, [row]), go: (to) => (to.key ? go(to) : spec.nar || menu.has(0, to) ? go({ key: spec.key, row: to, tab: "" }) : env.notice("이 목록에 없는 " + spec.noun + "입니다")) }), value: (c) => menu.value(0, row, c), bad: (c) => menu.bad(0, row, c), fix: (c, blank) => menu.fix(0, row, c, blank), est: spec.est && ((c) => spec.est(row, c)), shows: (c) => condOf(c.when)((k) => menu.value(0, row, k)), mark: spec.markOf && ((c) => spec.markOf(row, c)), notes: spec.notesOf && ((c) => spec.notesOf(row, c)), links: spec.linksOf && ((c) => spec.linksOf(row, c)), go: env.go, save: (c, v) => menu.change(0, [{ row, col: c, v }]), acts: spec.item.acts, act: (c, el) => menu.pressAct(0, spec.item.acts[c], row, el), actNow: (c) => spec.item.acts[c].list.find((j) => j.fits(row)) } })) },
      { close: () => toMenu(), crumb: (i) => env.go(trail(row)[i].go), front() {}, hist: () => hist(), sign: env.sign, peer: env.peer, notice: env.notice, back: env.back, changed, go: env.go, expand: (r, col, n) => { if (LS[n]) goRow(LS[n], r, col); }, tab: (k) => env.go({ row, tab: k ? tabKey(T[k]) : "" }, true) });
    carry = null; menuEl.classList.add("off"); itemEl.classList.remove("off");
  }
  /* 다른 자료로 떠나기 전의 자리(앱이 그 주소에 적어 둠) — 뒤로 돌아오면 show 의 spot 으로 받음 */
  const spot = () => (item || menu).spot();
  /* 짝이 있는 메뉴(제목 스위치)는 보던 주와 필터도 — 뒤로 돌아오면 그대로 */
  const keep = () => (item ? null : menu.keep());
  const seat = (pg, p) => pg.ready(pg.tab()).then(() => { if (!dead) pg.seat(p); });
  const toDay = (day) => { if (spec.span && (day < spec.span.now().from || day > spec.span.now().to)) menu.setSpan(day); };
  /* 주소가 가리키는 자리를 보여 줌. 줄 목록을 읽은 뒤에 그 줄을 찾고, 없는 줄이면 메뉴 페이지로 */
  let turn = 0;
  function show(loc) {
    const my = ++turn;   /* 기다리는 사이 다른 자리로 갔으면 늦은 답은 버림 */
    if (SELF) { menu.ready(0).then(() => { const row = menu.rows(0)[0]; if (!dead && row && !item) { at = { row, tab: "" }; openItem(row, ""); hist(); } }); return; }
    const row = loc && loc.row != null ? loc.row : null, tab = (loc && loc.tab) || "";
    if (row == null) { at = { row: null, tab: "" }; closeItem(); const n = (CUT.length ? CUT : spec.tabs).findIndex((t) => t.key === tab); if (n >= 0) { if (CUT.length) menu.setCut(n); else if (spec.tabs.length > 1) menu.setTab(n); } else menu.setView(tab); hist(); if (loc && loc.five) menu.setFive(loc.five); if (loc && loc.day) toDay(loc.day); if (loc && loc.only) menu.only(loc.only); if (loc && loc.spot) seat(menu, loc.spot); menu.focus(); return; }
    if (loc.day) toDay(loc.day); if (spec.hold && spec.hold(row)) menu.setSpan(spec.span.day());
    menu.ready(0).then(() => {
      if (dead || my !== turn) return;
      if (!menu.has(0, row) || !spec.item.tabs.length) { const on = menu.has(0, row); toMenu(true); if (on) seat(menu, { row, aside: true }); return; }   /* 개별 페이지가 없는 메뉴 = 그 줄의 보조창 */
      if (item && at.row === row) { if (at.tab !== tab) { at.tab = tab; item.setTab(Math.max(0, spec.item.tabs.findIndex((t) => tabKey(t) === tab))); hist(); } return; }
      at = { row, tab }; openItem(row, tab, loc.open, loc.day); if (loc.spot) seat(item, loc.spot); hist();
    });
  }
  /* 개별 페이지를 표의 순서대로 앞 · 뒤 항목으로(보던 탭 · 보던 정보 줄 그대로) */
  function stepItem(d) {
    const R = menu.rows(0), i = R.indexOf(at.row), n = i < 0 ? 0 : i + d;   /* 보던 줄이 걸러졌으면 첫 줄로 */ if (n < 0 || n >= R.length) return;
    carry = item.infoCur(); env.go({ row: R[n], tab: at.tab }, true);
  }
  function key(e) {
    if (e.defaultPrevented || e.isComposing || !host.getClientRects().length) return;
    const pg = item || menu, plain = !e.ctrlKey && !e.metaKey && !e.shiftKey;
    if (e.altKey && plain && e.code === "BracketRight") { e.preventDefault(); pg.asideToggle(); return; }
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.code === "KeyF" && pg.find()) { e.preventDefault(); return; }
    if (e.altKey || !plain) return;
    if (e.key === "PageDown" || e.key === "PageUp") {
      if (pg.editing()) return; const d = e.key === "PageDown" ? 1 : -1;
      if (pg.asideOpen()) { e.preventDefault(); pg.asideStep(d); } else if (item) { e.preventDefault(); stepItem(d); }
    } else if (e.key === "Escape") {
      if (pg.editing()) return;
      if (pg.asideOpen()) { e.preventDefault(); pg.asideEsc(); } else if (pg.unpick()) e.preventDefault(); else if (item && !SELF) { e.preventDefault(); toMenu(); }
    }
  }
  /* Ctrl+Z · Ctrl+Y(Ctrl+Shift+Z): 초점이 어디에 있든 같은 되돌리기. 표는 제가 하고 · 글을 쓰는 중 · 화면 밖 입력창이면 그 입력창 몫 */
  function backKey(e) {
    if (!(e.ctrlKey || e.metaKey) || e.defaultPrevented || e.altKey || e.isComposing || !/^[zy]$/i.test(e.key) || !host.getClientRects().length) return;
    const el = e.target, pg = item || menu; if (el.closest(".pv-grid,.ak") || pg.editing() || (!host.contains(el) && el.matches("input,textarea,[contenteditable]"))) return;
    e.preventDefault(); e.stopPropagation(); (env.back || back)(/y/i.test(e.key) || e.shiftKey ? "now" : "was");   /* env.back = 캘린더의 보조창: 닫은 창에서 고친 것까지 캘린더가 한 차례로 */
  }
  /* 붙여넣기: 초점이 표도 입력창도 아닌 빈 곳에 있어도 지금 표에 붙임 */
  function pasteAt(e) {
    const el = e.target, pg = item || menu; if (!host.getClientRects().length || el.closest(".pv-grid,.ak,input,textarea,[contenteditable]") || pg.editing()) return;
    pg.paste(e);
  }
  const left = () => menu.left() + (item ? item.left() : 0), leaving = (e) => { if (left()) e.preventDefault(); };   /* 새로 고침 · 창 닫기 = 브라우저가 되물음 */
  window.addEventListener("paste", pasteAt); window.addEventListener("beforeunload", leaving);
  window.addEventListener("keydown", key); window.addEventListener("keydown", backKey, true);
  /* 떼어 두었던 화면을 메뉴를 눌러 다시 봄 = 처음 모습부터(되돌리기만 남음) */
  const rest = () => { menu.asideClose(); if (CUT.length) menu.setCut(0); else if (spec.tabs.length > 1) menu.setTab(0); };
  return { show, spot, keep, rest, step: () => (item || menu).step(), save: () => (item || menu).saveView(), menu, left, here: () => (item || menu).here(), peers() { menu.peers(); if (item) item.peers(); }, hist: () => { const [pg, i] = owner(); return pg.hist(i); }, rowMenu: (row, from) => item && menu.rowMenu(0, row, { from, home: item.floor }), editing: () => (item || menu).editing(), back: (k) => { back(k); (item || menu).focus(); }, asideToggle: () => (item || menu).asideToggle(), pane: (H, open) => { const p = (item || menu).pane; return p ? (p(H, open), true) : false; }, destroy() { dead = true; window.removeEventListener("paste", pasteAt); window.removeEventListener("beforeunload", leaving); window.removeEventListener("keydown", key); window.removeEventListener("keydown", backKey, true); if (item) item.destroy(); menu.destroy(); host.innerHTML = ""; } };
}
