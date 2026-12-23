// 앱 — 입구(로그인 → 관 고르기)를 띄우고, 들어오면 공용 틀을 그린다. 틀의 상태는 여기 한 곳, 부품은 값을 받아 그리기만 한다.
// 작동 원본: project/Full.dc.html ▼틀:코드(frSide · frFit · 메뉴 누름 · 프로필 · 학원 칸 · 채팅 여닫기) · tools/build-app.cjs(주소 ↔ 메뉴 · Alt 키 · 관 바꾸기)
import { css, style, put, on } from "./core/dom.js?v=9db1bbca";
import { iconBtnCss } from "./core/iconbtn.js?v=9db1bbca";
import { N } from "./values/values.js?v=9db1bbca";
import { BRANCH } from "./server/branch.js?v=9db1bbca";
import { SRV } from "./server/server.js?v=9db1bbca";
import { say } from "./server/rows.mjs?v=9db1bbca";
import { viewPrefs } from "./server/view-prefs.mjs?v=9db1bbca";
import { menuSpec } from "./server/menu-spec.mjs?v=9db1bbca";
import { ROLE } from "./server/role.js?v=9db1bbca";
import { startGate, logout, reBranch, switchBr, inApp, G } from "./entry/gate.js?v=9db1bbca";
import { routes } from "./route.js?v=9db1bbca";
import { layout, place, layoutCss, fit } from "./frame/layout.js?v=9db1bbca";
import { academy, academyMenu, academyCss } from "./frame/academy.js?v=9db1bbca";
import { topbar, topbarCss } from "./frame/topbar.js?v=9db1bbca";
import { profileMenu, profileCss } from "./frame/profile.js?v=9db1bbca";
import { popoverCss } from "./frame/popover.js?v=9db1bbca";
import { sidebar, sidebarCss } from "./frame/sidebar.js?v=9db1bbca";
import { chat, chatCss } from "./frame/chat.js?v=9db1bbca";
import { bottombar, bottombarCss, BASE_KEYS } from "./frame/bottombar.js?v=9db1bbca";
import { toast } from "./frame/toast.js?v=9db1bbca";
import { skin } from "./frame/skin.js?v=9db1bbca";
import { ask } from "./core/ask.js?v=9db1bbca";
import { loadingBox, stateBox, stateCss } from "./page/state.js?v=9db1bbca";
import { viewSet } from "./view/set.js?v=9db1bbca";
import { calView } from "./view/cal.js?v=9db1bbca";
import { cardsView } from "./view/cards.js?v=9db1bbca";
import { docView } from "./view/doc.js?v=9db1bbca";
import { skinView } from "./view/skin.js?v=9db1bbca";
import { soonView } from "./view/soon.js?v=9db1bbca";
import { screenOf } from "./menus/index.js?v=9db1bbca";
import { badges } from "./menus/badges.mjs?v=9db1bbca";

// 주소에 ?menus=all 이면 아직 켜지 않은 메뉴도 보임(대표 검토용 — 서버 저장소 넘김 뒤 47)
// 메뉴 구성 = 서버가 주는 것 하나(이름 · 차례 · 탭 · 항목). 기기에 둔 마지막 구성으로 먼저 그리고, 새로 받은 것이 다르면 바꾼다(syncMenus)
const disk = { getItem: (k) => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) };
const SPEC = menuSpec(SRV.call, disk, new URLSearchParams(location.search).get("menus") === "all"), M = () => (BRANCH.isAll() ? SPEC.across() : SPEC.menus()), R = routes(M);   /* 전체 관 = 여러 관을 한 번에 보는 메뉴만(대표 261223) */

const PREFS = viewPrefs(SRV.call);   /* 보기 설정 저장 자리 — 관에 들어올 때마다 새로 읽음 */

const NUM = badges({ call: SRV.call, menus: () => SPEC.menus(), branch: () => (BRANCH.isAll() ? "" : (((window.hadaMe || {}).branches || [])[BRANCH.cur()] || {}).id), paint: () => paint() });   /* 왼쪽 메뉴의 숫자 배지 */
let later = 0; addEventListener("hada-srv-wrote", () => { clearTimeout(later); later = setTimeout(() => NUM.read(true), 600); });   /* 잇달아 저장하면 끝난 뒤 한 번 */

const appEl = document.getElementById("app"), gateEl = document.getElementById("gate");
// 틀 상태: 지금 메뉴 key(m) · 서브 메뉴 펼침(wide, suser = 직접 폄) · 채팅 펼침(chat, cuser) · 채팅 폭 · 창 폭 · 서랍 · 열린 메뉴
const S = { m: "", miss: "", row: null, tab: "", wide: true, suser: false, chat: false, cuser: false, cw: N["틀-채팅-펼침"], vw: window.innerWidth, drawer: false, aca: false, prof: false, hist: {} };
function vwTag() { const w = window.innerWidth; document.documentElement.dataset.vw = w <= N["폭-폰-끝"] ? "phone" : w <= N["폭-태블릿-끝"] ? "tablet" : "pc"; }
function who() { const m = window.hadaMe || {}, n = G.name || "사용자", rl = ROLE.role() === "강사" ? "강사" : "관리자", cur = BRANCH.cur(), b = BRANCH.list().find((x) => x.i === cur);
  return { name: n, init: n.slice(0, 1), img: m.avatar || "", mail: G.user || "", role: rl, tone: rl === "강사" ? ["초록-2", "초록-6"] : ["강조-연함", "강조-진함"], where: cur === -1 ? "전체 관" : b ? b.name : "", open: S.prof }; }
function paint() {
  if (!inApp()) return;
  const f = fit(S), wide = S.wide && !f.side, chatOn = S.chat && !f.chat, G0 = R.group(S.m), now = SPEC.at(S.m) || { name: "", icon: "" }, g = G0 ? G0.name : "", me = who(), sideLabel = f.nar ? "메뉴 열기" : wide ? "사이드 메뉴 접기" : "사이드 메뉴 펴기";
  place(appEl, { side: wide, chat: chatOn, nar: f.nar, drawer: S.drawer, chatW: chatOn ? S.cw : N["틀-채팅-접힘"], parts: {
    academy: academy({ name: me.where, open: S.aca }),
    topbar: topbar({ sideOn: f.nar ? S.drawer : wide, sideLabel, prof: me, hist: S.hist }),
    sidebar: sidebar({ head: g, base: false, prog: null,
      rail: M().map((x, i) => ({ i, label: x.name, icon: x.icon, cur: x === G0, dot: x.menus.some((m) => NUM.num(m.key)) })),
      subs: R.subs(G0).map((x, j) => ({ j, label: x.name, icon: x.icon, cur: x.key === S.m, grp: "", num: NUM.num(x.key) ? (NUM.num(x.key) > 99 ? "99+" : String(NUM.num(x.key))) : "", markIcon: "", mark: "", tip: NUM.num(x.key) ? "챙길 것 " + NUM.num(x.key) + "건" : "" })) }),
    chat: chat({ open: chatOn || (f.nar && S.chat), nar: f.nar, name: now.name, path: g + " › " + now.name, icon: now.icon }),
    bottombar: bottombar(((view && view.keys) || []).concat(BASE_KEYS)),
    over: (S.aca ? academyMenu({ list: BRANCH.list(), cur: BRANCH.cur(), all: BRANCH.isAll() }) : "") + (S.prof ? profileMenu(me) : ""),
  } });
}
// 본문 자리의 화면: 메뉴가 바뀌면(또는 다시 들어오면) 새로 놓고, 같은 메뉴 안에서는 자리(줄 · 탭)만 알린다
let view = null, viewKey = "";
const hist = (h) => { if (!h.undo !== !S.hist.undo || !h.redo !== !S.hist.redo) { S.hist = h; paint(); } };   /* 상단 바의 되돌리기 · 다시 실행 단추 */
/* 화면을 떠나기 전: 저장 안 된 줄 · 칸이 있을 때만 한 번 되물음 → Promise(떠나도 됨) */
const leave = () => { const n = view ? view.left() : 0; return n ? ask({ title: "저장 안 된 것이 " + n + "개 있습니다", sub: "이 화면을 떠나면 사라집니다", ok: "떠나기" }) : Promise.resolve(true); };
function screen(fresh) {
  const key = S.m, body = appEl.querySelector(".fr-body");
  if (!key) { if (view) view.destroy(); view = null; viewKey = ""; hist({}); body.innerHTML = '<div class="app-wait" role="status">' + (S.miss ? stateBox({ icon: "info", title: "메뉴를 읽지 못했습니다", sub: S.miss, act: { do: "menus", label: "다시 읽기" } }) : loadingBox()) + "</div>"; return; }
  const spec = screenOf(SPEC.at(key), R.group(key).name, SPEC);
  if (fresh || key !== viewKey) { if (view) view.destroy(); viewKey = key; hist({}); body.innerHTML = "";
    view = !spec ? soonView(body, SPEC.at(key), R.group(key).name) : (spec.cal ? calView : spec.cards ? cardsView : spec.doc ? docView : spec.skin ? skinView : viewSet)(body, spec, { hist, sign: () => ({ place: who().where, name: who().name }), notice: toast, prefs: BRANCH.isAll() ? null : PREFS, go: (loc, swap) => {   /* 전체 관은 보기 설정을 둘 관이 없음 */
      const u = R.url(loc.key || S.m, loc.row, loc.tab), day = loc.day || (swap && loc.row ? (history.state || {}).day : null), to = { open: loc.open, day, only: loc.only }, br = loc.branch ? numOf(loc.branch) : BRANCH.cur();
      if (swap) { history.replaceState(to, "", u); return fromHash(); } if (location.hash === u && br === BRANCH.cur()) return;
      history.replaceState(Object.assign({}, history.state, { spot: view.spot ? view.spot() : null }), ""); history.pushState(Object.assign(to, { br: loc.branch || idNow() }), "", u); moved();   /* 뒤로 돌아오면 보던 줄 그대로 */
    } }); }
  const to = history.state || {}; if (view) view.show({ row: S.row, tab: S.tab, open: to.open, day: to.day, spot: to.spot, only: to.only }); if (to.open || to.spot) history.replaceState({ day: S.row ? to.day : null, only: to.only, br: to.br }, ""); paint();   /* 펼 줄 · 고를 줄은 한 번만. 날짜는 새로 고침해도 그 줄을 찾게 남김 */
}
/* 주소마다 그때의 관(id · 전체 관 "all")을 적어 둠 — 뒤로 가서 다른 관의 자리에 닿으면 그 관으로 바꿈. 안 적힌 주소 = 지금 관(전체 관의 메뉴면 전체 관) */
const brOf = () => window.hadaMe.branches, idNow = () => (BRANCH.isAll() ? "all" : (brOf()[BRANCH.cur()] || {}).id), numOf = (id) => (id === "all" ? -1 : brOf().findIndex((b) => b.id === id));
function brWant() {
  const key = SPEC.across().flatMap((g) => g.menus).map((m) => m.key).find((k) => location.hash.startsWith(R.url(k))), n = key ? -1 : numOf((history.state || {}).br || idNow());
  return (n < 0 && brOf().length < 2) || (n < 0 && !key && !BRANCH.isAll()) ? BRANCH.cur() : n;
}
// 주소 → 지금 메뉴. 잘못된 주소 · 못 보는 칸이면 첫 화면(첫 메뉴의 첫 칸). 받은 구성이 아직 없으면 기다리는 자리
function fromHash(fresh) { let to = R.of(location.hash); if (!to || !R.see(to.key)) { to = { key: R.home() }; if (to.key) history.replaceState(null, "", R.url(to.key)); } S.m = to.key; S.row = to.row || null; S.tab = to.tab || ""; paint(); screen(fresh); NUM.read(); if (S.m) history.replaceState(Object.assign({}, history.state, { br: idNow() }), ""); }
/* 새로 받은 구성으로 바꿈: 지금 화면의 메뉴가 달라졌으면 그 화면도 새로 놓음. 적는 중 · 저장 안 된 것이 있으면 다음에 메뉴를 옮길 때 */
function swapMenus() { if (view && (view.left() || view.editing())) return; const D = SPEC.take(); if (D.length) fromHash(D.includes(S.m)); }
function syncMenus() { S.miss = ""; SPEC.read().then((r) => { if (!inApp()) return; if (r.fresh) return swapMenus(); if (S.m) return; if (!r.ok) S.miss = say(r.why); else if (!R.home()) S.miss = "볼 수 있는 메뉴가 없습니다"; fromHash(true); }); }
function go(key) { S.drawer = false; S.aca = false; S.prof = false; const u = R.url(key); if (location.hash === u) fromHash(); else location.hash = u; }
const sideTog = () => { const f = fit(S); if (f.nar) { S.drawer = !S.drawer; return paint(); } const wide = S.wide && !f.side; S.wide = !wide; S.suser = S.wide; paint(); };
const chatTog = () => { const f = fit(S), onNow = f.nar ? S.chat : S.chat && !f.chat; S.chat = !onNow; S.cuser = S.chat; paint(); };

style(css`.app-wait{padding:var(--간격-틀)}`); style(stateCss); style(iconBtnCss); style(layoutCss); style(popoverCss); style(academyCss); style(topbarCss); style(profileCss); style(sidebarCss); style(chatCss); style(bottombarCss);
vwTag(); skin.start(); put(appEl, layout());
on(appEl, "click", "data-act", {
  side: sideTog, chat: chatTog, drawerx: () => { S.drawer = false; paint(); },
  undo: () => { if (S.hist.undo) view.back("was"); }, redo: () => { if (S.hist.redo) view.back("now"); },
  back: () => history.back(), fwd: () => history.forward(),
  rail: (t) => { const i = +t.dataset.i, f = fit(S); if (!S.wide || f.side) { S.wide = true; S.suser = true; } go(R.first(M()[i])); },
  sub: (t) => go(R.subs(R.group(S.m))[+t.dataset.j].key),
  aca: () => { S.aca = !S.aca; S.prof = false; paint(); }, acax: () => { S.aca = false; paint(); },
  addbr: () => { const L = SPEC.across().flatMap((g) => g.menus).filter((m) => m.make).map((m) => screenOf(m, "", SPEC)).find((x) => x && x.adder); S.aca = false; paint(); if (L) L.adder.open({ home: document.body, at: appEl.querySelector('[data-act="aca"]'), notice: toast, done: () => toast(L.noun + "을 추가했습니다") }); },
  br: (t) => { S.aca = false; S.drawer = false; leave().then((ok) => { if (ok) switchBr(+t.dataset.v); else paint(); }); },
  prof: () => { S.prof = !S.prof; S.aca = false; paint(); }, profx: () => { S.prof = false; paint(); },
  logout: () => { S.prof = false; leave().then((ok) => { if (ok) logout(); else paint(); }); },
});
on(appEl, "click", "data-pg", { menus: () => { syncMenus(); fromHash(true); } });
/* 주소가 바뀜(누른 링크 · 뒤로 · 앞으로) */
function moved() {
  if (!inApp()) return; const br = brWant(); if (br !== BRANCH.cur()) return void leave().then((ok) => { if (ok) switchBr(br, true); else history.pushState(null, "", R.url(S.m, S.row, S.tab)); });
  const to = R.of(location.hash), was = R.url(S.m, S.row, S.tab), move = () => { if (S.m && SPEC.take().length) fromHash(true); else fromHash(); }; if (to && to.key === viewKey) return fromHash(); if (!view || !view.left()) return move();
  leave().then((ok) => { if (ok) move(); else history.pushState(null, "", was); });
}
window.addEventListener("hashchange", moved);
window.addEventListener("resize", () => { vwTag(); S.vw = window.innerWidth; if (S.vw > N["폭-폰-끝"]) S.drawer = false; paint(); });
window.addEventListener("hada-branch", paint); window.addEventListener("hada-branches", reBranch); window.addEventListener("hada-role", () => { if (inApp()) fromHash(); });
// Alt+[ 사이드 메뉴 · Alt+\ 채팅 · Esc = 열린 메뉴 · 서랍 닫기
window.addEventListener("keydown", (e) => { if (!inApp()) return;
  if (e.key === "Escape" && (S.aca || S.prof || S.drawer)) { e.preventDefault(); S.aca = false; S.prof = false; S.drawer = false; return paint(); }
  if (!e.altKey || e.ctrlKey || e.metaKey || e.isComposing || e.defaultPrevented) return;
  const fn = e.code === "BracketLeft" ? sideTog : (e.code === "Backslash" || e.code === "IntlBackslash") ? chatTog : null;
  if (fn) { e.preventDefault(); fn(); } });
startGate(gateEl, {
  onShow: (app) => { appEl.hidden = !app; },
  // 관을 고르면(fresh) 늘 첫 화면, 같은 탭 새로고침이면 주소 그대로
  onEnter: (v, fresh) => { if (!fresh && brWant() !== v) return switchBr(brWant(), true); PREFS.enter((window.hadaMe.branches[v] || {}).id); if (fresh) { history.replaceState(null, "", R.home() ? R.url(R.home()) : "#"); S.aca = false; S.prof = false; S.drawer = false; } S.miss = ""; fromHash(true); syncMenus(); skin.read(SRV.call); },
});
