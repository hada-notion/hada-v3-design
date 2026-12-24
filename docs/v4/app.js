// 앱 — 입구(로그인 → 관 고르기)를 띄우고, 들어오면 공용 틀을 그린다. 틀의 상태는 여기 한 곳, 부품은 값을 받아 그리기만 한다.
// 작동 원본: project/Full.dc.html ▼틀:코드(frSide · frFit · 메뉴 누름 · 프로필 · 학원 칸 · 채팅 여닫기) · tools/build-app.cjs(주소 ↔ 메뉴 · Alt 키 · 관 바꾸기)
import { FACES } from "./icons/faces.js?v=58abedc9";
import { css, style, put, on } from "./core/dom.js?v=58abedc9";
import { iconBtnCss } from "./core/iconbtn.js?v=58abedc9";
import { N } from "./values/values.js?v=58abedc9";
import { BRANCH } from "./server/branch.js?v=58abedc9";
import { SRV } from "./server/server.js?v=58abedc9";
import { idsOf, plainText, say } from "./server/rows.mjs?v=58abedc9";
import { viewPrefs } from "./server/view-prefs.mjs?v=58abedc9";
import { menuSpec } from "./server/menu-spec.mjs?v=58abedc9";
import { found, hallsOf, menusFor } from "./server/search.mjs?v=58abedc9";
import { online } from "./server/online.mjs?v=58abedc9";
import { spots } from "./server/spots.mjs?v=58abedc9";
import { peerHtml } from "./icons/peer.js?v=58abedc9";
import { ROLE } from "./server/role.js?v=58abedc9";
import { LOGOS } from "./icons/logos.js?v=58abedc9";
import { startGate, logout, reBranch, switchBr, inApp, G, ACA } from "./entry/gate.js?v=58abedc9";
import { routes } from "./route.js?v=58abedc9";
import { layout, place, layoutCss, fit } from "./frame/layout.js?v=58abedc9";
import { academy, academyMenu, academyCss } from "./frame/academy.js?v=58abedc9";
import { topbar, topbarCss } from "./frame/topbar.js?v=58abedc9";
import { findBtnCss, finder } from "./frame/find.js?v=58abedc9";
import { onlineCss, onlineMenu } from "./frame/online.js?v=58abedc9";
import { profileMenu, profileCss } from "./frame/profile.js?v=58abedc9";
import { popoverCss } from "./frame/popover.js?v=58abedc9";
import { sidebar, sidebarCss } from "./frame/sidebar.js?v=58abedc9";
import { chat, chatCss } from "./frame/chat.js?v=58abedc9";
import { bottombar, bottombarCss, BASE_KEYS } from "./frame/bottombar.js?v=58abedc9";
import { toast } from "./frame/toast.js?v=58abedc9";
import { josa } from "./core/josa.mjs?v=58abedc9";
import { env } from "./frame/env.js?v=58abedc9";
import { skin } from "./frame/skin.js?v=58abedc9";
import { ask } from "./core/ask.js?v=58abedc9";
import { SOON, loadingBox, stateBox, stateCss } from "./page/state.js?v=58abedc9";
import { viewSet } from "./view/set.js?v=58abedc9";
import { calView } from "./view/cal.js?v=58abedc9";
import { cardsView } from "./view/cards.js?v=58abedc9";
import { docView } from "./view/doc.js?v=58abedc9";
import { skinView } from "./view/skin.js?v=58abedc9";
import { soonView } from "./view/soon.js?v=58abedc9";
import { screenOf } from "./menus/index.js?v=58abedc9";
import { badges } from "./menus/badges.mjs?v=58abedc9";

// 만드는 동안은 주소 하나로 모든 메뉴가 보임(대표 261224). ?menus=ready = 켠 메뉴만 — 납품 때는 이것이 기본
// 메뉴 구성 = 서버가 주는 것 하나(이름 · 차례 · 탭 · 항목). 기기에 둔 마지막 구성으로 먼저 그리고, 새로 받은 것이 다르면 바꾼다(syncMenus)
const disk = { getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) };
const SPEC = menuSpec(SRV.call, disk, new URLSearchParams(location.search).get("menus") !== "ready"), M = () => (BRANCH.isAll() ? SPEC.across() : SPEC.menus()), R = routes(M);   /* 전체 관 = 여러 관을 한 번에 보는 메뉴만(대표 261223) */
const HOME0 = R.home; R.home = () => { const m = !BRANCH.list().length && SPEC.across().flatMap((g) => g.menus).find((x) => x.table === "branches"); return m ? m.key : HOME0(); };   /* 관이 하나도 없으면 첫 화면은 「관」 — 첫 관을 추가하는 자리 */

const PREFS = viewPrefs(SRV.call);   /* 보기 설정 저장 자리 — 관에 들어올 때마다 새로 읽음 */

LOGOS.watch(() => { if (S.aca) paint(); });   /* 관마다 올린 로고 — 들어올 때 · 관 전환 메뉴를 열 때 읽음 */
const NUM = badges({ call: SRV.call, menus: () => SPEC.menus(), branch: () => (BRANCH.isAll() ? "" : (((window.hadaMe || {}).branches || [])[BRANCH.cur()] || {}).id), paint: () => paint() });   /* 왼쪽 메뉴의 숫자 배지 */
let later = 0; ["hada-srv-wrote", "hada-fresh"].forEach((n) => addEventListener(n, () => { clearTimeout(later); later = setTimeout(() => NUM.read(true), 600); }));   /* 저장했거나 목록이 바깥에서 달라짐 · 잇달아 오면 끝난 뒤 한 번 */

/* 지금 접속한 사람 */
const peers = () => { if (view && view.peers) view.peers(); }, SPOTS = spots(SRV.room, peers, (by) => ONLINE.list().some((p) => p.key === by && !p.me));   /* 같은 표를 보는 직원이 있는 칸 */
const ONLINE = online(SRV.room, () => { peers(); if (S.on && ONLINE.list().length < 2) S.on = false; paint(); });
/* 전체 검색은 지금 관의 것만(대표 261225) — 거르기는 서버(branch), 전체 관은 모두. 연 것(가장 최근 다섯 · 어느 관에서 = at — 이 탭에서만 기억하고 로그아웃하면 지움) */
const RECENT = { KEY: "hada-v4-found", list() { try { return JSON.parse(sessionStorage.getItem(this.KEY)) || []; } catch (e) { return []; } }, add(x) { const k = JSON.stringify(x.to); sessionStorage.setItem(this.KEY, JSON.stringify([x].concat(this.list().filter((y) => JSON.stringify(y.to) !== k)).slice(0, 5))); }, clear() { sessionStorage.removeItem(this.KEY); } };
const FIND = finder({
  start: () => { const L = RECENT.list().filter((x) => (BRANCH.isAll() ? x.to.branch || R.see(x.to.key) : R.see(x.to.key) && (!x.to.row || x.at === idNow()))); return (L.length ? [{ label: "최근 찾은 것", rows: L }] : []).concat(menusFor("", seenGroups()).map((g) => ({ label: g.label, rows: g.rows }))); },
  async ask(q, kind, limit) {
    const r = await SRV.call(Object.assign({ op: "search", q, limit }, BRANCH.isAll() ? {} : { branch: idNow() }, kind ? { kinds: [kind] } : {})).catch(() => null), M0 = kind ? [] : menusFor(q, seenGroups()).map((g) => ({ label: g.label, rows: g.rows })); if (!r || !r.ok) return { why: say(r ? r.why : "net"), groups: M0 };
    return { groups: found(r, { menuOf: (t) => SPEC.menus().flatMap((g) => g.menus).find((m) => m.table === t && (m.pages || []).length && !ROLE.hides(...m.key.split("/"))), menu: (key) => (ROLE.hides(...key.split("/")) ? null : SPEC.menus().flatMap((g) => g.menus).find((m) => m.key === key)), hall: (id) => (id && id !== idNow() ? (brOf().find((b) => b.id === id) || {}).name || "" : "") }).concat(M0) };
  },
  async go(x) {
    const to = Object.assign({}, x.to), h = BRANCH.isAll() && !to.branch && to.row && hallsOf(to.table, to.id);
    if (h) { const r = await SRV.call(h.op).catch(() => null); to.branch = (r && r.ok && r.rows[0] ? idsOf(plainText(r.rows[0].cells[h.col])) : []).find((id) => numOf(id) >= 0); }   /* 전체 관에는 개별 페이지가 없어 그 자료의 관으로 */
    if (BRANCH.isAll() && to.row && !to.branch) to.branch = brOf()[0].id;
    RECENT.add(Object.assign({}, x, { to, at: to.branch || idNow() })); S.drawer = false; jump(to);
  },
});
const seenGroups = () => M().map((g) => ({ name: g.name, menus: R.subs(g) }));
const appEl = document.getElementById("app"), gateEl = document.getElementById("gate");
// 틀 상태: 지금 메뉴 key(m) · 서브 메뉴 펼침(wide, suser = 직접 폄) · 채팅 펼침(chat, cuser) · 채팅 폭 · 창 폭 · 서랍 · 열린 메뉴
const S = { m: "", miss: "", row: null, tab: "", wide: true, suser: false, chat: false, cuser: false, cw: N["틀-채팅-펼침"], vw: window.innerWidth, drawer: false, aca: false, prof: false, on: false, hist: {} };
function vwTag() { const w = window.innerWidth; document.documentElement.dataset.vw = w <= N["폭-폰-끝"] ? "phone" : w <= N["폭-태블릿-끝"] ? "tablet" : "pc"; }
function who() { const m = window.hadaMe || {}, n = G.name || "사용자", rl = ROLE.role() === "강사" ? "강사" : "관리자", cur = BRANCH.cur(), b = BRANCH.list().find((x) => x.i === cur);
  return { aca: ACA.name(), name: n, init: n.slice(0, 1), img: FACES.of([].concat(m.staff || [])[0]) || m.avatar || "", mail: G.user || "", role: rl, tone: rl === "강사" ? ["초록-2", "초록-6"] : ["강조-연함", "강조-진함"], where: cur === -1 ? "전체 관" : b ? b.name : "", open: S.prof }; }
function paint() {
  if (!inApp()) return;
  const f = fit(S), wide = S.wide && !f.side, chatOn = S.chat && !f.chat, G0 = R.group(S.m), now = SPEC.at(S.m) || { name: "", icon: "" }, g = G0 ? G0.name : "", me = who(), sideLabel = f.nar ? "메뉴 열기" : wide ? "사이드 메뉴 접기" : "사이드 메뉴 펴기";
  place(appEl, { side: wide, chat: chatOn, nar: f.nar, drawer: S.drawer, chatW: chatOn ? S.cw : N["틀-채팅-접힘"], parts: {
    academy: academy({ aca: ACA.name(), logo: ACA.logo(), none: ACA.none(), name: me.where, open: S.aca }),
    topbar: topbar({ sideOn: f.nar ? S.drawer : wide, sideLabel, prof: me, on: { list: ONLINE.list(), open: S.on }, hist: S.hist }),
    sidebar: sidebar({ head: g, base: false, prog: null,
      rail: M().map((x, i) => ({ i, label: x.name, icon: x.icon, cur: x === G0, dot: x.menus.some((m) => NUM.num(m.key)) })),
      subs: R.subs(G0).map((x, j) => ({ j, label: x.name, icon: x.icon, cur: x.key === S.m, grp: "", num: NUM.num(x.key) ? (NUM.num(x.key) > 99 ? "99+" : String(NUM.num(x.key))) : "", markIcon: "", mark: "", tip: NUM.num(x.key) ? "챙길 것 " + NUM.num(x.key) + "건" : "" })) }),
    chat: chat({ open: chatOn || (f.nar && S.chat), nar: f.nar, name: now.name, path: g + " › " + now.name, icon: now.icon }),
    bottombar: bottombar(((view && view.keys) || []).concat(BASE_KEYS)),
    over: (S.aca ? academyMenu({ aca: ACA.name(), logo: ACA.logo(), none: ACA.none(), admin: !!(window.hadaMe || {}).admin, list: BRANCH.list().map((b) => Object.assign(b, { logo: LOGOS.of(((window.hadaMe || {}).branches || [])[b.i].id) })), cur: BRANCH.cur(), all: BRANCH.isAll(), noInfo: !R.see("설정/학원정보") }) : "") + (S.prof ? profileMenu(me) : "") + (S.on ? onlineMenu(ONLINE.list()) : ""),
  } });
}
// 본문 자리의 화면: 메뉴가 바뀌면(또는 다시 들어오면) 새로 놓고, 같은 메뉴 안에서는 자리(줄 · 탭)만 알린다
let view = null, viewKey = "";
const hist = (h) => { if (!h.undo !== !S.hist.undo || !h.redo !== !S.hist.redo) { S.hist = h; paint(); } };   /* 상단 바의 되돌리기 · 다시 실행 단추 */
/* 화면을 떠나기 전: 저장 안 된 줄 · 칸이 있을 때만 한 번 되물음 → Promise(떠나도 됨) */
const leave = () => { const n = view ? view.left() : 0; return n ? ask({ title: "저장 안 된 것이 " + n + "개 있습니다", sub: "이 화면을 떠나면 사라집니다", ok: "떠나기" }) : Promise.resolve(true); };
/* 주소를 옮김(화면 안의 링크 · 전체 검색). 자리(loc)의 꼴 = view/set.js env.go */
function jump(loc, swap) {
  const u = R.url(loc.key || S.m, loc.row, loc.tab), day = loc.day || (swap && loc.row ? (history.state || {}).day : null), to = { open: loc.open, day, only: loc.only, five: loc.five, spot: loc.spot }, br = loc.branch ? numOf(loc.branch) : BRANCH.cur();
  if (swap) { history.replaceState(to, "", u); return fromHash(); } if (location.hash === u && br === BRANCH.cur()) return;
  history.replaceState(Object.assign({}, history.state, { spot: view && view.spot ? view.spot() : null }, view && view.keep && view.keep()), ""); history.pushState(Object.assign(to, { br: loc.branch || idNow() }), "", u); moved();   /* 뒤로 돌아오면 보던 줄 그대로 */
}
function screen(fresh) {
  const key = S.m, body = appEl.querySelector(".fr-body");
  if (!key) { if (view) view.destroy(); view = null; viewKey = ""; hist({}); body.innerHTML = '<div class="app-wait" role="status">' + (S.miss ? stateBox({ icon: "info", title: "메뉴를 읽지 못했습니다", sub: S.miss, act: { do: "menus", label: "다시 읽기" } }) : loadingBox()) + "</div>"; return; }
  const spec = screenOf(SPEC.at(key), R.group(key).name, SPEC);
  if (picked === key && key !== viewKey && spec && spec.span && spec.span.unit === "day") spec.span.go(0); picked = "";
  if (fresh || key !== viewKey) { if (view) view.destroy(); viewKey = key; hist({}); body.innerHTML = "";
    view = !spec ? soonView(body, SPEC.at(key), R.group(key).name) : (spec.cal ? calView : spec.cards ? cardsView : spec.doc ? docView : spec.skin ? skinView : viewSet)(body, spec, { hist, sign: () => ({ place: who().where, name: who().name }), peer: (row, col) => peerHtml(SPOTS.of(row, col)), notice: toast, prefs: PREFS, go: jump }); }
  const to = history.state || {}; if (view) view.show({ row: S.row, tab: S.tab, open: to.open, day: to.day, spot: to.spot, only: to.only, five: to.five }); if (to.open || to.spot) history.replaceState({ day: S.row || to.five ? to.day : null, only: to.only, five: to.five, br: to.br }, ""); paint();   /* 펼 줄 · 고를 줄은 한 번만. 날짜는 새로 고침해도 그 줄을 찾게 남김 */
}
/* 주소마다 그때의 관(id · 전체 관 "all")을 적어 둠 — 뒤로 가서 다른 관의 자리에 닿으면 그 관으로 바꿈. 안 적힌 주소 = 지금 관(전체 관의 메뉴면 전체 관) */
const brOf = () => window.hadaMe.branches, idNow = () => (BRANCH.isAll() ? "all" : (brOf()[BRANCH.cur()] || {}).id), numOf = (id) => (id === "all" ? -1 : brOf().findIndex((b) => b.id === id));
function brWant() {
  const key = SPEC.across().flatMap((g) => g.menus).map((m) => m.key).find((k) => location.hash.startsWith(R.url(k))), n = key ? -1 : numOf((history.state || {}).br || idNow());
  return (n < 0 && brOf().length < 2) || (n < 0 && !key && !BRANCH.isAll()) ? BRANCH.cur() : n;
}
// 주소 → 지금 메뉴. 잘못된 주소 · 못 보는 칸이면 첫 화면(첫 메뉴의 첫 칸). 받은 구성이 아직 없으면 기다리는 자리
function fromHash(fresh) { let to = R.of(location.hash); if (!to || !R.see(to.key)) { to = { key: R.home() }; if (to.key) history.replaceState(null, "", R.url(to.key)); } S.m = to.key; S.row = to.row || null; S.tab = to.tab || ""; ONLINE.look({ menu: S.m, where: (SPEC.at(S.m) || {}).name || "" }); SPOTS.enter(!BRANCH.isAll() && (SPEC.at(S.m) || {}).table && idNow() ? "presence:" + idNow() + ":" + SPEC.at(S.m).table : "", who().name); paint(); screen(fresh); NUM.read(); if (S.m) history.replaceState(Object.assign({}, history.state, { br: idNow() }), ""); }
/* 새로 받은 구성으로 바꿈: 지금 화면의 메뉴가 달라졌으면 그 화면도 새로 놓음. 적는 중 · 저장 안 된 것이 있으면 다음에 메뉴를 옮길 때 */
function swapMenus() { if (view && (view.left() || view.editing())) return; const D = SPEC.take(); if (D.length) fromHash(D.includes(S.m)); }
function syncMenus() { S.miss = ""; SPEC.read().then((r) => { if (!inApp()) return; if (r.fresh) return swapMenus(); if (S.m) return; if (!r.ok) S.miss = say(r.why); else if (!R.home()) S.miss = "볼 수 있는 메뉴가 없습니다"; fromHash(true); }); }
let picked = "";   /* 메뉴를 눌러 온 것 — 하루씩 보는 메뉴(출결)는 오늘부터. 뒤로 · 링크는 보던 날 그대로 */
function go(key, stay) { picked = key; if (!stay) S.drawer = false; S.aca = S.prof = S.on = false; const u = R.url(key); if (location.hash === u) fromHash(); else location.hash = u; }
const sideTog = () => { const f = fit(S); if (f.nar) { S.drawer = !S.drawer; return paint(); } const wide = S.wide && !f.side; S.wide = !wide; S.suser = S.wide; paint(); };
const chatTog = () => { const f = fit(S), onNow = f.nar ? S.chat : S.chat && !f.chat; S.chat = !onNow; S.cuser = S.chat; paint(); };

style(css`.app-wait{padding:var(--간격-틀)}`); style(stateCss); style(iconBtnCss); style(layoutCss); style(popoverCss); style(academyCss); style(topbarCss); style(findBtnCss); style(onlineCss); style(profileCss); style(sidebarCss); style(chatCss); style(bottombarCss);
env.start(); vwTag(); skin.start(); put(appEl, layout());
on(appEl, "click", "data-act", {
  side: sideTog, chat: chatTog, drawerx: () => { S.drawer = false; paint(); },
  undo: () => { if (S.hist.undo) view.back("was"); }, redo: () => { if (S.hist.redo) view.back("now"); },
  back: () => history.back(), fwd: () => history.forward(),
  rail: (t) => { const i = +t.dataset.i, f = fit(S); if (!S.wide || f.side) { S.wide = true; S.suser = true; } go(R.first(M()[i]), f.nar); },   /* 휴대폰 서랍은 열린 채 — PC처럼 하위 메뉴가 이어서 보임 */
  sub: (t) => go(R.subs(R.group(S.m))[+t.dataset.j].key),
  aca: () => { S.aca = !S.aca; if (S.aca) LOGOS.load(SRV.call); S.prof = S.on = false; paint(); }, acax: () => { S.aca = false; paint(); },
  addbr: () => { const L = SPEC.across().flatMap((g) => g.menus).filter((m) => m.make).map((m) => screenOf(m, "", SPEC)).find((x) => x && x.adder); S.aca = false; paint(); if (L) L.adder.open({ home: document.body, at: appEl.querySelector('[data-act="aca"]'), notice: toast, done: () => toast(L.noun + "을 추가했습니다") }); },
  brinfo: () => go("설정/학원정보"),
  acainfo: () => { S.aca = false; paint(); ACA.open({ home: document.body, at: appEl.querySelector('[data-act="aca"]'), notice: toast }); },
  br: (t) => { S.aca = false; S.drawer = false; leave().then((ok) => { if (ok) switchBr(+t.dataset.v); else paint(); }); },
  find: () => { S.aca = S.prof = S.on = false; paint(); FIND.open(); }, online: () => { S.on = !S.on; S.aca = S.prof = false; paint(); }, onlinex: () => { S.on = false; paint(); },
  prof: () => { S.prof = !S.prof; S.aca = S.on = false; paint(); }, profx: () => { S.prof = false; paint(); },
  logout: () => { S.prof = false; leave().then((ok) => { if (ok) logout(); else paint(); }); },
});
/* 아직 없는 기능의 단추: 조용히 있지 않고 준비 중이라고 알림(처음 쓰는 눈 검수 261224) */
appEl.addEventListener("click", (e) => { const b = e.target.closest("[data-wait]"); if (b) toast(b.dataset.wait + josa(b.dataset.wait, "은", "는") + " " + SOON + "입니다"); });
appEl.addEventListener("click", (e) => { if (e.target.closest("[data-up]")) go(R.first(R.group(S.m))); });   /* 이동경로의 큰 메뉴(대표 261224) */
on(appEl, "click", "data-pg", { menus: () => { syncMenus(); fromHash(true); } });
/* 주소가 바뀜(누른 링크 · 뒤로 · 앞으로) */
function moved() {
  if (!inApp()) return; const br = brWant(); if (br !== BRANCH.cur()) return void leave().then((ok) => { if (ok) switchBr(br, true); else history.pushState(null, "", R.url(S.m, S.row, S.tab)); });
  const to = R.of(location.hash), was = R.url(S.m, S.row, S.tab), move = () => { if (S.m && SPEC.take().length) fromHash(true); else fromHash(); }; if (to && to.key === viewKey) return fromHash(); if (!view || !view.left()) return move();
  leave().then((ok) => { if (ok) move(); else history.pushState(null, "", was); });
}
window.addEventListener("hashchange", moved);
["focusin", "focusout", "click", "keyup"].forEach((k) => window.addEventListener(k, () => setTimeout(() => SPOTS.at(view && view.here ? view.here() : null))));   /* 내 칸을 알림 — 같은 칸이면 아무 일 없음 */
window.addEventListener("resize", () => { vwTag(); S.vw = window.innerWidth; if (S.vw > N["폭-폰-끝"]) S.drawer = false; paint(); });
FACES.watch(() => { if (inApp()) paint(); });   /* 직원 사진을 읽음 = 오른쪽 위 내 얼굴도 */
window.addEventListener("hada-branch", paint);
/* 관을 추가함: 관 목록을 다시 읽고 그 관의 관 정보로(나머지를 이어서 채움 — 대표 261223) */
const brInfo = (id) => { const n = numOf(id); if (n < 0) return; history.pushState({ br: id }, "", R.url("설정/학원정보")); switchBr(n, true); };
window.addEventListener("hada-branches", (e) => reBranch().then(() => { if (e.detail) brInfo(e.detail); })); window.addEventListener("hada-role", () => { if (inApp()) fromHash(); });
// Ctrl+K 전체 검색 · Ctrl+S 보기 설정 저장 · Alt+[ 사이드 메뉴 · Alt+\ 채팅 · Esc = 열린 메뉴 · 서랍 닫기
window.addEventListener("keydown", (e) => { if (!inApp()) return;
  if (e.key === "Escape" && (S.aca || S.prof || S.on || S.drawer)) { e.preventDefault(); S.aca = S.prof = S.on = false; S.drawer = false; return paint(); }
  if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && !e.isComposing && !e.defaultPrevented && e.code === "KeyK") { e.preventDefault(); if (FIND.on()) return FIND.close(); return appEl.querySelector('[data-act="find"]').click(); }   /* 글 편집기의 Ctrl+K(링크)는 편집기가 먼저 받음 */
  if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.code === "KeyS") { e.preventDefault(); if (!e.repeat && view && view.save) view.save(); return; }   /* 브라우저의 저장 창 대신 — 저장 안 한 보기 설정이 있으면 [저장](대표 261224) */
  if (!e.altKey || e.ctrlKey || e.metaKey || e.isComposing || e.defaultPrevented) return;
  const fn = e.code === "BracketLeft" ? sideTog : (e.code === "Backslash" || e.code === "IntlBackslash") ? chatTog : null;
  if (fn) { e.preventDefault(); fn(); } });
startGate(gateEl, {
  onShow: (app) => { appEl.hidden = !app; if (!app) { ONLINE.enter([]); SPOTS.enter(""); FIND.close(); if (!G.user) RECENT.clear(); } },
  // 관을 고르면(fresh) 늘 첫 화면, 같은 탭 새로고침이면 주소 그대로
  onEnter: (v, fresh) => { if (!fresh && brWant() !== v) return switchBr(brWant(), true); PREFS.enter(v < 0 ? "all" : (window.hadaMe.branches[v] || {}).id);   /* 전체 관도 자기 자리(all) */ if (fresh) { history.replaceState(null, "", R.home() ? R.url(R.home()) : "#"); S.aca = false; S.prof = false; S.drawer = false; } S.miss = ""; ONLINE.enter(v < 0 ? brOf().map((b) => b.id) : brOf()[v] ? [brOf()[v].id] : [], { name: who().name, role: (window.hadaMe || {}).role || "" }); fromHash(true); syncMenus(); FACES.load(SRV.call); LOGOS.load(SRV.call); skin.read(SRV.call); env.read(SRV.call).then((r) => { if (r.moved && view && !view.left() && !view.editing()) fromHash(true); }); },
});
