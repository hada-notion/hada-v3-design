// 앱 — 입구(로그인 → 관 고르기)를 띄우고, 들어오면 공용 틀을 그린다. 틀의 상태는 여기 한 곳, 부품은 값을 받아 그리기만 한다.
// 작동 원본: project/Full.dc.html ▼틀:코드(frSide · frFit · 메뉴 누름 · 프로필 · 학원 칸 · 채팅 여닫기) · tools/build-app.cjs(주소 ↔ 메뉴 · Alt 키 · 관 바꾸기)
import { style, put, on } from "./core/dom.js?v=bfe001a9";
import { iconBtnCss } from "./core/iconbtn.js?v=bfe001a9";
import { RAIL, MENU } from "./values/menu.js?v=bfe001a9";
import { N } from "./values/values.js?v=bfe001a9";
import { BRANCH } from "./server/branch.js?v=bfe001a9";
import { SRV } from "./server/server.js?v=bfe001a9";
import { viewPrefs } from "./server/view-prefs.mjs?v=bfe001a9";
import { ROLE } from "./server/role.js?v=bfe001a9";
import { startGate, logout, switchBr, inApp, G } from "./entry/gate.js?v=bfe001a9";
import { routeOf, urlOf, home, see, subOrder, firstSub } from "./route.js?v=bfe001a9";
import { layout, place, layoutCss, fit } from "./frame/layout.js?v=bfe001a9";
import { academy, academyMenu, academyCss } from "./frame/academy.js?v=bfe001a9";
import { topbar, topbarCss } from "./frame/topbar.js?v=bfe001a9";
import { profileMenu, profileCss } from "./frame/profile.js?v=bfe001a9";
import { popoverCss } from "./frame/popover.js?v=bfe001a9";
import { sidebar, sidebarCss } from "./frame/sidebar.js?v=bfe001a9";
import { chat, chatCss } from "./frame/chat.js?v=bfe001a9";
import { bottombar, bottombarCss, BASE_KEYS } from "./frame/bottombar.js?v=bfe001a9";
import { toast } from "./frame/toast.js?v=bfe001a9";
import { ask } from "./core/ask.js?v=bfe001a9";
import { viewSet } from "./view/set.js?v=bfe001a9";
import { studentList } from "./menus/student-list.js?v=bfe001a9";

// 메뉴 자리 → 그 화면의 명세(보기 묶음에 넘김). 화면은 메뉴가 바뀔 때 한 번 놓고, 틀이 다시 그려져도 그대로 둔다.
const SCREEN = { "학생/학생 목록": studentList };

const PREFS = viewPrefs(SRV.call);   /* 보기 설정 저장 자리 — 관에 들어올 때마다 새로 읽음 */

const appEl = document.getElementById("app"), gateEl = document.getElementById("gate");
// 틀 상태: 지금 메뉴(rs · ss) · 서브 메뉴 펼침(wide, suser = 직접 폄) · 채팅 펼침(chat, cuser) · 채팅 폭 · 창 폭 · 서랍 · 열린 메뉴
const S = { rs: 0, ss: 0, row: null, tab: "", wide: true, suser: false, chat: false, cuser: false, cw: N["틀-채팅-펼침"], vw: window.innerWidth, drawer: false, aca: false, prof: false, hist: {} };
function vwTag() { const w = window.innerWidth; document.documentElement.dataset.vw = w <= N["폭-폰-끝"] ? "phone" : w <= N["폭-태블릿-끝"] ? "tablet" : "pc"; }
function who() { const m = window.hadaMe || {}, n = G.name || "사용자", rl = ROLE.role() === "강사" ? "강사" : "관리자", cur = BRANCH.cur(), b = BRANCH.list().find((x) => x.i === cur);
  return { name: n, init: n.slice(0, 1), img: m.avatar || "", mail: G.user || "", role: rl, tone: rl === "강사" ? ["초록-2", "초록-6"] : ["파랑-1", "파랑-7-2"], where: cur === -1 ? "전체 관" : b ? b.name : "", open: S.prof }; }
function paint() {
  if (!inApp()) return;
  const f = fit(S), wide = S.wide && !f.side, chatOn = S.chat && !f.chat, g = MENU[S.rs][0], subs = MENU[S.rs][1], me = who(), sideLabel = f.nar ? "메뉴 열기" : wide ? "사이드 메뉴 접기" : "사이드 메뉴 펴기";
  place(appEl, { side: wide, chat: chatOn, nar: f.nar, drawer: S.drawer, chatW: chatOn ? S.cw : N["틀-채팅-접힘"], parts: {
    academy: academy({ name: me.where, open: S.aca }),
    topbar: topbar({ sideOn: f.nar ? S.drawer : wide, sideLabel, prof: me, hist: S.hist }),
    sidebar: sidebar({ head: g, base: false, prog: null,
      rail: MENU.map(([label], i) => ({ i, label, icon: RAIL[i], cur: i === S.rs, dot: false })),
      subs: subOrder(S.rs).map(({ it, j }) => ({ j, label: it[0], icon: it[1], cur: j === S.ss, grp: it[2] && it[2].grp ? it[2].grp : "", num: "", markIcon: "", mark: "", tip: "" })) }),
    chat: chat({ open: chatOn || (f.nar && S.chat), nar: f.nar, name: subs[S.ss][0], path: g + " › " + subs[S.ss][0], icon: subs[S.ss][1] }),
    bottombar: bottombar(BASE_KEYS),
    over: (S.aca ? academyMenu({ list: BRANCH.list(), cur: BRANCH.cur(), all: BRANCH.isAll() }) : "") + (S.prof ? profileMenu(me) : ""),
  } });
}
// 본문 자리의 화면: 메뉴가 바뀌면(또는 다시 들어오면) 새로 놓고, 같은 메뉴 안에서는 자리(줄 · 탭)만 알린다
let view = null, viewKey = "";
const hist = (h) => { if (!h.undo !== !S.hist.undo || !h.redo !== !S.hist.redo) { S.hist = h; paint(); } };   /* 상단 바의 되돌리기 · 다시 실행 단추 */
const keyOf = (rs, ss) => MENU[rs][0] + "/" + MENU[rs][1][ss][0];
/* 화면을 떠나기 전: 저장 안 된 줄 · 칸이 있을 때만 한 번 되물음 → Promise(떠나도 됨) */
const leave = () => { const n = view ? view.left() : 0; return n ? ask({ title: "저장 안 된 것이 " + n + "개 있습니다", sub: "이 화면을 떠나면 사라집니다", ok: "떠나기" }) : Promise.resolve(true); };
function screen(fresh) {
  const key = keyOf(S.rs, S.ss), spec = SCREEN[key], body = appEl.querySelector(".fr-body");
  if (fresh || key !== viewKey) { if (view) view.destroy(); viewKey = key; hist({});
    view = spec ? viewSet(body, spec, { hist, sign: () => ({ place: who().where, name: who().name }), notice: toast, prefs: PREFS, go: (loc, swap) => { const u = urlOf(S.rs, S.ss, loc.row, loc.tab); if (swap) { history.replaceState(null, "", u); fromHash(); } else location.hash = u; } }) : null; }
  if (view) view.show({ row: S.row, tab: S.tab });
}
// 주소 → 지금 메뉴. 잘못된 주소 · 못 보는 칸이면 첫 화면(첫 메뉴의 첫 칸)
function fromHash(fresh) { let R = routeOf(location.hash); if (!R || !see(R)) { R = home(); if (!see(R)) R = { rs: R.rs, ss: firstSub(R.rs) }; history.replaceState(null, "", urlOf(R.rs, R.ss)); } S.rs = R.rs; S.ss = R.ss; S.row = R.row || null; S.tab = R.tab || ""; paint(); screen(fresh); }
function go(rs, ss) { S.drawer = false; S.aca = false; S.prof = false; const u = urlOf(rs, ss); if (location.hash === u) fromHash(); else location.hash = u; }
const sideTog = () => { const f = fit(S); if (f.nar) { S.drawer = !S.drawer; return paint(); } const wide = S.wide && !f.side; S.wide = !wide; S.suser = S.wide; paint(); };
const chatTog = () => { const f = fit(S), onNow = f.nar ? S.chat : S.chat && !f.chat; S.chat = !onNow; S.cuser = S.chat; paint(); };

style(iconBtnCss); style(layoutCss); style(popoverCss); style(academyCss); style(topbarCss); style(profileCss); style(sidebarCss); style(chatCss); style(bottombarCss);
vwTag(); put(appEl, layout());
on(appEl, "click", "data-act", {
  side: sideTog, chat: chatTog, drawerx: () => { S.drawer = false; paint(); },
  undo: () => { if (S.hist.undo) view.back("was"); }, redo: () => { if (S.hist.redo) view.back("now"); },
  back: () => history.back(), fwd: () => history.forward(),
  rail: (t) => { const i = +t.dataset.i, f = fit(S); if (!S.wide || f.side) { S.wide = true; S.suser = true; } go(i, firstSub(i)); },
  sub: (t) => go(S.rs, +t.dataset.j),
  aca: () => { S.aca = !S.aca; S.prof = false; paint(); }, acax: () => { S.aca = false; paint(); },
  br: (t) => { S.aca = false; S.drawer = false; leave().then((ok) => { if (ok) switchBr(+t.dataset.v); else paint(); }); },
  prof: () => { S.prof = !S.prof; S.aca = false; paint(); }, profx: () => { S.prof = false; paint(); },
  logout: () => { S.prof = false; leave().then((ok) => { if (ok) logout(); else paint(); }); },
});
window.addEventListener("hashchange", () => {
  if (!inApp()) return; const R = routeOf(location.hash), was = urlOf(S.rs, S.ss, S.row, S.tab); if (!view || !view.left() || (R && keyOf(R.rs, R.ss) === viewKey)) return fromHash();
  leave().then((ok) => { if (ok) fromHash(); else history.pushState(null, "", was); });
});
window.addEventListener("resize", () => { vwTag(); S.vw = window.innerWidth; if (S.vw > N["폭-폰-끝"]) S.drawer = false; paint(); });
window.addEventListener("hada-branch", paint); window.addEventListener("hada-role", () => { if (inApp()) fromHash(); });
// Alt+[ 사이드 메뉴 · Alt+\ 채팅 · Esc = 열린 메뉴 · 서랍 닫기
window.addEventListener("keydown", (e) => { if (!inApp()) return;
  if (e.key === "Escape" && (S.aca || S.prof || S.drawer)) { e.preventDefault(); S.aca = false; S.prof = false; S.drawer = false; return paint(); }
  if (!e.altKey || e.ctrlKey || e.metaKey || e.isComposing || e.defaultPrevented) return;
  const fn = e.code === "BracketLeft" ? sideTog : (e.code === "Backslash" || e.code === "IntlBackslash") ? chatTog : null;
  if (fn) { e.preventDefault(); fn(); } });
startGate(gateEl, {
  onShow: (app) => { appEl.hidden = !app; },
  // 관을 고르면(fresh) 늘 첫 화면, 같은 탭 새로고침이면 주소 그대로
  onEnter: (v, fresh) => { PREFS.enter((window.hadaMe.branches[v] || {}).id); if (fresh) { const R = home(); history.replaceState(null, "", urlOf(R.rs, R.ss)); S.aca = false; S.prof = false; S.drawer = false; } fromHash(true); },
});
