// 정보 줄 묶음 — 그리기 층. "이름 | 값" 줄을 그리고, 줄마다 입력기 하나를 값 자리에 놓는다(대표 261223). 작동 층(logic.mjs)의 효과를 처리한다.
//   infoRows(box, o) → { mark(줄 열쇠), cur() 고른 줄, refresh(), peers() 다른 직원 표시를 다시, editing(), destroy() }
//     box = 줄들이 들어갈 상자(굴림 · 여백은 자리 몫). o = { nar 좁은 꼴(보조창),
//       groups [{ title 묶음 제목(빈 글이면 없음), rows [{ key, label, … 입력기에 그대로 넘길 값(kind · ro · roKind …) }], subs [딸린 목록 선언] }](logic.mjs groupsOf), sub(놓을 자리, 딸린 목록 선언, 묶음의 첫 것인가) → { editing(), destroy() } 딸린 목록을 놓는 함수,
//       value(줄 열쇠) → 저장된 값, input(값 자리, 넘길 값, 효과 받는 함수) → { send, view, el, destroy } 입력기 여는 함수, save(줄 열쇠, 값), est(줄 열쇠) → 추정 값 글(흐린 글 '…(추정)' — 빈 글이면 추정 아님),
//       links(줄 열쇠) → 그 값이 가리키는 자료로 가는 자리들(이름 차례), go(자리) 그리로 감,
//       bad(줄 열쇠) → 저장 못 한 틀린 값 { t 적힌 글, err 까닭 } 또는 null(적힌 글 그대로 + 빨간 테두리 · 고르면 아래에 까닭), fix(줄 열쇠, 비움) = 그 칸을 고른 채 Delete(비움) · Esc(원래 값으로),
//       enter(줄 열쇠) = 입력 중 Enter로 저장한 뒤(없으면 그 줄에 머묾), acts { 줄 열쇠: { icon, tip 풍선말 = 이름 } } 그 줄의 단추, act(줄 열쇠) = 눌림, notice(글) 알림, peer(줄 열쇠) → 그 줄에 있는 다른 직원 표시(HTML), shows(줄) → 지금 보일 줄인가(항목의 when — 값이 바뀔 때마다 다시 물음. 없으면 늘 보임) }
//   값 칸 테두리는 입력 중 파랑 · 오류 빨강 둘뿐이고 입력기가 그린다(대표 261222). 줄의 연한 바탕은 고른 동안만 — 입력창이 열리면 빠짐(대표 261223, 표 칸과 같음)
//   정보 줄은 어떤 입력기인지 모른다 — input 으로 받은 것에 이벤트(press · focus · blur · set)를 넣고 효과만 받는다.
//   값 지우기 × = 값 칸 바로 밖, 마우스를 올린 줄 · 고른 줄에만(대표 261223). 고른 채 Delete 와 같은 일(틀린 값도 비움). 빈 값 · 못 고치는 줄 · 꼭 넣는 줄 · 제목 줄(lead — 이름은 비우지 않음) · 추정 값 · 입력 중 · 비울 것이 없는 입력기(view().clearOn === false)에는 없음
//   단추 자리(대표 261223): 값 → × → 단추, 단추는 줄마다 하나. 늘 흐리게 보이고 값이 비었거나 틀린 값이면 못 누름. acts 가 있으면 모든 줄이 자리를 비워 값 칸 · ×가 세로로 맞음(없으면 자리 없음). 입력 중에 누르면 그 값이 저장된 뒤에 눌림(틀린 꼴로 붙잡혀 있으면 안 눌림)
//     acts 에 없는 전화 · 이메일 · URL 줄은 그 자리에 ↗ 열기(open.mjs) — 열 것이 있을 때만 보임. 보조창 · 개별 페이지 · 작은 창 모두 같음(대표 261223)
//     이어진 값의 ↗ = 그 자료로(여럿이면 이름을 고름) · 못 고치는 줄은 값을 눌러도 감(대표 261223, 서버 저장소 docs/결정/화면/모든-관계는-링크.md)
//     키: 고른 줄에서 Tab = 단추로 · 단추에서 Tab = 다음 줄 · Shift+Tab · Esc = 값으로(입력 중 Tab 은 그대로 다음 줄)
//   mark = 밖에서 그 줄을 고른 꼴로(표 칸을 누르면 그 칸의 줄) · refresh = 밖에서 값이 바뀜(표 · 다른 자리에서 고침)
// 모양 원본: tools/parts/tpl/info-rows.html(.ifr 줄 높이 36 · 이름 칸 108 / 좁은 꼴 88 · 값 칸 292 · 줄 고른 바탕 · 구역 제목) · tools/menus/parts/info-lib.js(빈 값 '비어 있음')
import { SOON } from "../page/state.js";
import { EST } from "../paste/own.mjs";
import { css, esc, style } from "../core/dom.js";
import { linkAt } from "../core/links.js";
import { popMenu } from "../core/menu.js";
import { icon } from "../icons/icon.js";
import { avatar } from "../icons/avatar.js";
import { linkMark } from "../icons/rowicon.js";
import { mateOf } from "../inputs/date-board/logic.mjs";
import { OPENS, openOf } from "./open.mjs";
import * as L from "./logic.mjs";

export const infoCss = css`
.if{display:flex;flex-direction:column;font-family:var(--글꼴-기본);font-size:var(--글자-14);color:var(--회색-9)}
.if-h{padding:var(--간격-붙임) 0 var(--간격-기본);font-weight:var(--굵기-600);color:var(--강조)}
.if-sub{max-width:calc(var(--정보-이름-폭) + var(--간격-칸여백) + var(--정보-값-폭) + var(--간격-틀))}
.if-g:not([hidden])~.if-g{margin-top:var(--간격-틀);padding-top:var(--간격-묶음);border-top:var(--선-구분)}
.if-r{display:flex;align-items:flex-start;column-gap:var(--간격-붙임);box-sizing:content-box;min-height:var(--크기-36);max-width:calc(var(--정보-이름-폭) + var(--간격-칸여백) + var(--정보-값-폭) + var(--간격-틀));padding:0 var(--간격-기본);margin:0 calc(var(--간격-기본) * -1);border-radius:var(--모서리-4);cursor:pointer}
.if-r:has(>.pr){position:relative}
.if-r[hidden],.if-g[hidden],.if-est[hidden]{display:none}
.if-n{position:absolute;inset:0;box-sizing:border-box;pointer-events:none;display:flex;align-items:center;white-space:nowrap;overflow:hidden;padding:0 var(--간격-칸여백) 0 var(--간격-묶음);font-size:var(--글자꼴-본문-크기)}
.if-v.mk .if-n{padding-left:calc(var(--간격-묶음) + var(--크기-16) + var(--간격-붙임))}
.if-n i{font-style:normal;visibility:hidden}
.if-n b{font-weight:inherit;color:var(--회색-7);margin-left:var(--간격-6)}
.if-est.bad{color:var(--회색-9);box-shadow:inset 0 0 0 var(--선-1) var(--빨강-7)}
.if-why.bad{color:var(--빨강-7)}
.if-r.on{background:var(--강조-연한바탕)}
.if-r{cursor:default}.if-r.can,.if-r.via,.if-r [data-ln]{cursor:pointer}.if-r.can.tx{cursor:text}   /* 커서 = 그 줄에서 지금 할 수 있는 일 — 화살표: 아무것도 안 됨 · 글 커서: 글을 적음 · 손가락: 고르기(드롭다운 · 체크 · 날짜)와 누르면 다른 곳으로 가는 것(대표 261227 "텍스트면 I모양 · 링크면 손가락 · 드롭다운도 손가락 · 아무것도 안되면 화살표") */
.if-l{width:var(--정보-이름-폭);flex:none;min-height:var(--크기-36);display:flex;align-items:center;color:var(--회색-6);word-break:keep-all}   /* 긴 이름은 자르지 않고 띄어쓰기에서 다음 줄로 */
.if-v{position:relative;flex:0 1 calc(var(--정보-값-폭) + var(--간격-기본));min-width:0}
.if-est{border-radius:var(--모서리-4);position:absolute;inset:0;box-sizing:border-box;pointer-events:none;display:flex;align-items:center;padding:0 var(--간격-칸여백) 0 var(--간격-묶음);background:var(--회색-1);color:var(--회색-5);white-space:nowrap;overflow:hidden}
.if-x{position:absolute;left:100%;top:var(--간격-기본);margin-left:var(--간격-붙임);width:var(--크기-20);height:var(--크기-20);padding:0;border:0;border-radius:var(--모서리-원);background:transparent;color:var(--회색-7);display:none;align-items:center;justify-content:center;cursor:pointer}
.if-r:hover .if-x:not([hidden]),.if-r.on .if-x:not([hidden]){display:flex}
.if-x:hover{background:var(--회색-2);color:var(--회색-9)}
.if.act .if-r{position:relative;padding-right:calc(var(--간격-기본) + var(--크기-28) + var(--간격-붙임))}
.if.act .if-sub{max-width:calc(var(--정보-이름-폭) + var(--간격-칸여백) + var(--정보-값-폭) + var(--간격-틀) + var(--크기-28) + var(--간격-붙임))}
.if.act .if-v{margin-right:var(--간격-틀)}
.if-a{position:absolute;right:var(--간격-기본);top:var(--간격-붙임);width:var(--크기-28);height:var(--크기-28);padding:0;border:0;border-radius:var(--모서리-4);background:transparent;color:var(--회색-5);display:flex;align-items:center;justify-content:center;cursor:pointer}
.if-a:hover:enabled,.if-a:focus-visible{background:var(--회색-2);color:var(--회색-9)}
.if-a.word{width:auto;padding:0 var(--간격-칸여백);box-shadow:var(--고리-안쪽);color:var(--회색-9);font-family:inherit;font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기)}
.if-a[hidden]{display:none}
.if-a:disabled{color:var(--회색-3);cursor:default}
.if.nar .if-r,.if.nar .if-sub{max-width:none}
.if.nar .if-l{width:var(--정보-이름-폭-좁은)}
.if.nar .if-v{flex:1 1 0;margin-right:var(--간격-틀)}
.if-why{padding:0 0 var(--간격-붙임) calc(var(--정보-이름-폭) + var(--간격-칸여백));font-size:var(--글자꼴-세부설명-크기);line-height:var(--글자꼴-세부설명-줄높이);color:var(--회색-6)}
.if-v>.in-f{padding-left:var(--간격-묶음)}
.if-v.ln .in-t:not(:placeholder-shown){text-decoration:underline;text-underline-offset:var(--간격-2)}
.if-v>.lk-m{position:absolute;left:var(--간격-묶음);top:var(--간격-10);z-index:var(--층-겹침);pointer-events:none}
.if-v.mw>.lk-m{top:var(--간격-8)}
.if-v.mw .in-t{padding-left:calc(var(--간격-묶음) + var(--크기-20) + var(--간격-붙임))}
.if-v.mk .in-t{padding-left:calc(var(--간격-묶음) + var(--크기-16) + var(--간격-붙임))}
.if-wait{height:var(--크기-40);display:flex;align-items:center;color:var(--회색-6)}
.if.nar .if-why{padding-left:calc(var(--정보-이름-폭-좁은) + var(--간격-칸여백))}
`;

export function infoRows(box, o) {
  style(infoCss);
  const R = new Map();   /* 줄 열쇠 → { r 줄 선언, el, inp, v, dim 추정 값의 흐린 글, clr 값 지우기 ×, act 단추(없으면 null) } */
  const estOf = (key) => (o.est && o.est(key)) || "", badOf = (key) => (o.bad && o.bad(key)) || null;
  const touch = matchMedia("(pointer: coarse)").matches, own = (r) => (o.acts && o.acts[r.key]) || null, actOf = (r) => own(r) || (OPENS[r.kind] ? { icon: "go", tip: OPENS[r.kind](touch) } : r.link && o.links ? { icon: "go", tip: r.label + " 열기" } : null);
  const linksOf = (r) => (r.link && o.links ? o.links(r.key) : []);
  const rows = o.groups.flatMap((g) => g.rows), subs = [];   /* subs = 놓은 딸린 목록 */
  let s = L.init({ rows: rows.map((r) => r.key) }), whyEl = null, dead = false;
  box.innerHTML = '<section class="if' + (o.nar ? " nar" : "") + (rows.some(actOf) ? " act" : "") + '" aria-label="정보">' + o.groups.map((g) => '<div class="if-g">' + (g.title ? '<div class="if-h">' + esc(g.title) + "</div>" : "") +
    g.rows.map((r) => '<div class="if-r' + (r.ro ? (r.via || r.sub ? " via" : "") : " can" + (r.input === "글" || r.input === "긴글" ? " tx" : "")) + '" data-if="' + rows.indexOf(r) + '"><span class="if-l" title="' + esc(r.label) + '">' + esc(r.label) + '</span><div class="if-v"></div></div>').join("") + g.subs.map((D) => (D.wait ? '<div class="if-wait">' + esc(D.wait) + ' · ' + SOON + '</div>' : '<div class="if-sub" data-sub="' + esc(D.key) + '"></div>')).join("") + "</div>").join("") + "</section>";
  const sec = box.firstChild, G = [...sec.querySelectorAll(".if-g")];
  const markAt = (r, host) => { host.querySelectorAll(":scope>.lk-m,:scope>.if-n").forEach((e) => e.remove()); const N = r.link && o.notes ? Object.values(o.notes(r.key) || {}) : []; if (N.length) host.insertAdjacentHTML("beforeend", '<span class="if-n" aria-hidden="true"><i>' + esc(String(o.value(r.key) ?? "")) + "</i><b>" + esc(N.join(", ")) + "</b></span>"); host.classList.remove("mw", "mk"); const v = r.ro && r.input === "글" ? String(o.value(r.key) ?? "") : "", m = v && (r.who ? (v.includes(", ") ? "" : '<span class="lk-m">' + avatar(v) + "</span>") : r.link && o.mark && o.mark(r.key)); if (m) { host.classList.add(r.who || m.logo ? "mw" : "mk"); host.insertAdjacentHTML("beforeend", r.who ? m : linkMark(m)); } };   /* 여기서 못 고치는 이어진 값의 표지 · 직원은 사람 동그라미 */
  const modeOf = (x) => x.inp.view().mode;
  const clears = (x) => !x.r.ro && !x.r.req && !x.r.lead && modeOf(x) !== "edit" && (!!badOf(x.r.key) || (x.v != null && String(x.v) !== "" && x.inp.view().clearOn !== false));

  const idle = (x) => !!badOf(x.r.key) || x.v == null || String(x.v) === "" || (!own(x.r) && !linksOf(x.r).length && !openOf(x.r.kind, x.v, touch));   /* 단추가 할 일이 없음 */

  /* when 이 안 맞는 줄은 감춤(입력 중인 줄은 끝난 뒤에) · 남은 줄이 없는 묶음은 제목까지 */
  function sift() {
    const on = rows.filter((r) => !r.when || o.shows(r) || modeOf(R.get(r.key)) === "edit").map((r) => r.key); if (on.join() !== s.rows.join()) s = L.on(s, { type: "rows", rows: on }).s;
    R.forEach((x, key) => { x.el.hidden = !on.includes(key); }); G.forEach((el, i) => { const g = o.groups[i]; el.hidden = !g.subs.length && g.rows.length > 0 && g.rows.every((r) => !on.includes(r.key)); });
  }
  function paint() {
    if (o.shows && rows.some((r) => r.when)) sift();
    const v = L.view(s);
    R.forEach((x) => { if (x.r.link && !x.r.who) x.host.classList.toggle("ln", linksOf(x.r).length > 0); });
    R.forEach((x, key) => x.el.classList.toggle("on", (modeOf(x) === "sel" && !(s.why && s.why.row === key)) || (!!x.act && x.act === document.activeElement)));   /* 못 고치는 줄에 까닭을 알리는 동안은 고른 바탕 없음(대표 261223) */
    R.forEach((x, key) => { const b = modeOf(x) === "edit" ? null : badOf(key), t = b || modeOf(x) ? "" : estOf(key); x.dim.hidden = !b && !t; x.dim.classList.toggle("bad", !!b); x.dim.textContent = b ? b.t : t ? t + EST : ""; });   /* 추정 값: 흐린 글 '…(추정)'이 값 자리를 덮음 · 고르거나 입력하는 동안은 입력기가 제 값을 보임 */
    R.forEach((x) => { x.clr.hidden = !clears(x); const W = x.act && own(x.r) && own(x.r).list; if (W) { const j = o.actNow(x.r.key); x.act.hidden = !j; if (j && x.act.textContent !== j.label) x.act.textContent = j.label; } else if (x.act) { x.act.disabled = modeOf(x) !== "edit" && idle(x); if (!own(x.r)) x.act.hidden = idle(x); } });
    const b = s.cur != null && modeOf(R.get(s.cur)) !== "edit" ? badOf(s.cur) : null, w = b ? { key: s.cur, why: b.err } : v.rows.find((q) => q.why);
    if (w) { if (!whyEl) { whyEl = document.createElement("div"); whyEl.className = "if-why"; whyEl.setAttribute("role", "status"); } whyEl.classList.toggle("bad", !!b); whyEl.textContent = w.why; R.get(w.key).el.after(whyEl); }
    else if (whyEl) { whyEl.remove(); whyEl = null; }
  }
  /* 위아래로만 보이게: 보조창이 옆에서 나오는 동안 화면이 옆으로 끌려가지 않음(대표 261224 직원 추가에서 봄) */
  function upDown(el) { const L = []; for (let p = el.parentElement; p; p = p.parentElement) L.push([p, p.scrollLeft]); el.scrollIntoView({ block: "nearest" }); L.forEach(([p, x]) => { if (p.scrollLeft !== x) p.scrollLeft = x; }); }
  function apply(fx, e) {
    for (const f of fx) {
      const x = f.row != null ? R.get(f.row) : null;
      if (f.t === "eat") { if (e && e.preventDefault) e.preventDefault(); }
      else if (f.t === "save") { x.v = f.v; o.save(f.row, f.v); }
      else if (f.t === "unmark") { if (modeOf(x) && document.activeElement !== x.inp.el) x.inp.send({ type: "blur" }); }   /* 포커스 없이 고른 꼴이던 줄 */
      else if (f.t === "focus") { if (!modeOf(x)) x.inp.send({ type: "focus" }); if (!f.soft) x.inp.el.focus({ preventScroll: true }); }
      else if (f.t === "open") x.inp.send({ type: "open" });
      else if (f.t === "show") upDown(x.el);
    }
  }
  /* 지금 값으로 다시(고르는 칸은 값이 같아도 — 색 · 아이콘이 바뀌었을 수 있음). 적는 중인 줄은 그대로 두었다가 버리면(Esc) 그때 */
  function renew(x) { if (modeOf(x) === "edit") return; const v = o.value(x.r.key); if (v === x.v && typeof x.r.opts !== "function") return; x.v = v; x.inp.send({ type: "set", v }); markAt(x.r, x.host); }
  function send(ev, e) {
    if (dead) { if (ev.type === "fx" && ev.f.t === "save") o.save(ev.row, ev.f.v); return; }   /* 걷힌 뒤에 다 올라온 파일도 그 줄에 저장 */
    const r = L.on(s, ev); s = r.s; apply(r.fx, e); paint(); }

  /* 이어진 값: 이름이 여럿이면 어느 것인지 고름(누른 이름을 알면 바로) */
  function linkGo(x, from, n) {
    const G = linksOf(x.r); if (G.length < 2 || G[n]) return o.go(G[G.length < 2 ? 0 : n]);
    const names = String(x.v).split(/ · |, /); popMenu({ label: x.r.label, from, items: G.map((g, i) => ({ k: String(i), icon: "go", label: names[i] || "" })), pick: (k) => o.go(G[+k]) });
  }
  function openGo(x) {
    if (linksOf(x.r).length) return linkGo(x, x.act, -1);
    const g = openOf(x.r.kind, x.v, touch);
    if (g.copy) return navigator.clipboard.writeText(g.copy).then(() => o.notice("번호를 복사했습니다"), () => o.notice("번호를 복사하지 못했습니다"));
    const a = document.createElement("a"); a.href = g.href; if (g.tab) { a.target = "_blank"; a.rel = "noopener"; } a.click();
  }
  /* 딸린 목록에서 고치는 값(입사일 = 소속의 시작일): 누르면 같은 자리의 그 목록 첫 줄로 */
  const toSub = (key) => { const b = sec.querySelector('[data-sub="' + key + '"] button'); if (!b) return false; b.scrollIntoView({ block: "nearest", inline: "nearest" }); b.focus({ preventScroll: true }); return true; };
  function actBtn(x, a) {
    x.el.insertAdjacentHTML("beforeend", a.list ? '<button type="button" class="if-a word" tabindex="-1"></button>' : '<button type="button" class="if-a" tabindex="-1" aria-label="' + esc(a.tip) + '" title="' + esc(a.tip) + '">' + icon(a.icon, 16, 2) + "</button>");
    const b = x.el.lastElementChild, row = x.r.key;
    /* 초점을 가져와 입력 중이던 줄을 먼저 저장시킴(날짜 칸은 한 박자 뒤에 저장) */
    b.addEventListener("click", (e) => { e.stopPropagation(); b.focus({ preventScroll: true }); setTimeout(() => { if (!dead && !idle(x) && ![...R.values()].some((q) => modeOf(q) === "edit")) { if (own(x.r)) o.act(row, b); else openGo(x); } }, 0); });
    b.addEventListener("keydown", (e) => {
      const to = e.key === "Escape" || (e.key === "Tab" && e.shiftKey) ? "" : e.key === "Tab" ? "ArrowDown" : /^Arrow(Up|Down)$/.test(e.key) ? e.key : null; if (to == null) return;
      e.preventDefault(); e.stopPropagation(); if (to) send({ type: "key", row, key: to }); else apply([{ t: "focus", row }]);
    });
    b.addEventListener("focus", () => send({ type: "in", row })); b.addEventListener("blur", () => setTimeout(paint, 0));
    return b;
  }

  rows.forEach((r, i) => {
    const el = sec.querySelector('[data-if="' + i + '"]'), host = el.querySelector(".if-v"), v0 = o.value(r.key), x = { r, el, host, v: v0, inp: null, dim: null, clr: null, act: null };
    R.set(r.key, x);
    x.inp = o.input(host, Object.assign({}, r, mateOf(r, o.value, (k) => R.has(k) && !R.get(k).r.ro), { v: v0, label: r.label, ph: "비어 있음", size: "기본" }, !r.ro && typeof r.ex === "string" ? { ph: r.ex, hint: r.ex } : {}), (f) => { if (f.t === "notice" && r.hush) return;   /* hush = 못 고치는 까닭을 줄 아래에 적지 않음(읽기 모드) */ send({ type: "fx", row: r.key, f, to: r.pair && r.pair.key }); if (f.t === "enter" && o.enter) o.enter(r.key); if (f.t === "cancel") Promise.resolve().then(() => { if (!dead) renew(x); }); });
    /* 누름: 한 번 = 고름 · 고른 줄을 한 번 더 = 입력. 입력 중이 아니면 브라우저가 먼저 포커스를 주지 않게(포커스 = 고름이라 첫 누름이 바로 입력이 됨) */
    el.addEventListener("mousedown", (e) => { if (e.button === 0 && modeOf(x) !== "edit") e.preventDefault(); });
    el.addEventListener("click", (e) => { if (modeOf(x) === "edit") return; if (r.ro && host.contains(e.target) && linksOf(r).length) return linkGo(x, x.act, linkAt(e.target)); if (r.ro && r.via && o.links) { const G = o.links(r.via); if (G.length) return o.go(G[0]); }   /* 내려온 값 = 그 값을 고치는 자료로 */ if (r.ro && r.sub && toSub(r.sub)) return; x.inp.send({ type: "press" }); if (modeOf(x)) send({ type: "in", row: r.key }); if (o.quick && !r.ro && modeOf(x) === "sel") x.inp.send({ type: "press" }); });   /* quick = 적으려고 연 작은 창 — 한 번에 바로 입력 */
    host.addEventListener("keydown", (e) => { if (modeOf(x) === "sel" && !e.defaultPrevented && !e.isComposing) send({ type: "key", row: r.key, key: e.key }, e); else paint(); });
    host.addEventListener("keydown", (e) => { if (modeOf(x) !== "sel" || !/^(Delete|Backspace|Escape)$/.test(e.key) || !badOf(r.key)) return; e.preventDefault(); e.stopPropagation(); o.fix(r.key, e.key !== "Escape"); }, true);
    host.addEventListener("keydown", (e) => { if (modeOf(x) !== "sel" || e.key !== "Tab" || e.shiftKey || !x.act || x.act.disabled) return; e.preventDefault(); e.stopPropagation(); x.act.focus({ preventScroll: true }); }, true);
    host.addEventListener("focusin", () => send({ type: "in", row: r.key }));
    host.addEventListener("focusout", () => setTimeout(paint, 0));
    host.addEventListener("input", paint);
    x.dim = document.createElement("span"); x.dim.className = "if-est"; host.append(x.dim);
    host.insertAdjacentHTML("beforeend", '<button type="button" class="if-x" tabindex="-1" aria-label="' + esc(r.label) + ' 지우기" title="값 지우기" hidden>' + icon("x", 12, 2) + "</button>"); x.clr = host.lastElementChild;
    x.clr.addEventListener("click", (e) => { e.stopPropagation(); send({ type: "mark", row: r.key }); x.inp.el.focus({ preventScroll: true }); x.inp.el.dispatchEvent(new KeyboardEvent("keydown", { key: "Delete", bubbles: true, cancelable: true })); });
    markAt(r, host);
    if (actOf(r)) x.act = actBtn(x, actOf(r));
  });
  const peers = () => { if (o.peer) R.forEach((x, key) => { const h = o.peer(key); if (h === x.peer) return; x.peer = h; const was = x.el.querySelector(":scope>.pr"); if (was) was.remove(); x.el.insertAdjacentHTML("beforeend", h); }); };
  paint(); peers();
  o.groups.forEach((g) => g.subs.filter((D) => !D.wait).forEach((D, i) => subs.push(o.sub(sec.querySelector('[data-sub="' + D.key + '"]'), D, i === 0 && !g.rows.length))));

  return {
    mark(key) { if (key == null || s.rows.includes(key)) send({ type: "mark", row: key }); },
    refresh() { R.forEach(renew); paint(); },
    cur: () => s.cur, peers,
    editing: () => [...R.values()].some((x) => modeOf(x) === "edit") || subs.some((x) => x.editing()),
    destroy() { dead = true; subs.forEach((x) => x.destroy()); R.forEach((x) => x.inp.destroy()); box.innerHTML = ""; },
  };
}
