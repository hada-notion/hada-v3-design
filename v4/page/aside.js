// 보조창 틀(오른쪽) — 머리(단추 줄: 돌아가기 · ⤢ 크게 보기 · ⋯ · 닫기 X / 표지 · 제목 두 줄 · 오른쪽 끝 상태 배지 / 탭 줄 — 대표 261223) + 본문 자리. asideFrame() → 뼈대 글(머리 자리 + 본문 자리 .as-body — 본문은 부르는 쪽이 놓는다) · asideHead({ title, state 상태 배지(그린 글 — 제목이 길면 제목이 줄어듦), sub 정보 두 가지, icon, tone [바탕, 글자], back, expand, more, tab }) → 머리 글
//   back = 한 단계 들어왔을 때만 돌아가기. expand = 크게 보기(개별 페이지로) 단추를 둘지. more = ⋯ 단추를 둘지. tab = 탭 이름 하나 또는 여럿(서버 구성의 탭 panel) · cur 고른 차례 · 눌림 이름(data-pg): asideback · expand · asidemore(줄 메뉴) · asidex
// 원본: tools/parts/tpl/aside-head.html(보조창 머리 — 단추 28 아이콘 16 · 제목 16 굵게), 배치는 대표가 고른 시안 261223 · tools/menus/parts/aside-lib.js(폭 380 · 왼쪽 선 · 본문 여백 24)
// 자리 기준: 서버 저장소 docs/결정/화면/머리접기-보조창-단추.md(보조창 머리 = ⤢ · ⋯ · X 를 제목 줄 끝)
// 폭: 왼쪽 끝을 끌어 기본(380) ~ 본문의 절반(대표 261223). ← → = 한 칸씩 · 두 번 누르면 기본. 이 브라우저에 기억하고 모든 메뉴가 같은 폭을 씀. asideGrip(자리) = 손잡이를 받는 일(자리마다 한 번)
import { css, esc } from "../core/dom.js";
import { slideIn, slideOut, still } from "../core/move.js";
import { avatar } from "../icons/avatar.js";
import { icon } from "../icons/icon.js";
import { picOf } from "../icons/rowicon.js";
import { tabs } from "./tabs.js";
export const asideCss = css`
.as{position:relative;width:clamp(var(--보조창-폭-최소),var(--as-w,var(--보조창-폭-기본)),max(var(--보조창-폭-최소),50%));flex:none;box-sizing:border-box;display:flex;flex-direction:column;min-height:0;background:var(--회색-1);border-left:var(--선-구분)}
.as-rs{position:absolute;z-index:var(--층-겹침);top:0;bottom:0;left:calc(var(--간격-9) / -2);width:var(--간격-9);cursor:col-resize;touch-action:none;outline:none}
.as-rs::after{content:"";position:absolute;top:0;bottom:0;left:calc(50% - var(--선-굵게) / 2);width:var(--선-굵게);background:var(--강조);opacity:0;transition:opacity var(--시간-빠름)}
.as-rs:hover::after,.as-rs:focus-visible::after,.as-rs.on::after{opacity:1}
.as.go .as-id,.as.go .as-body>*{animation:as-turn var(--시간-서랍) var(--시간-곡선)}
@keyframes as-turn{from{transform:translateX(var(--as-from));opacity:0}}
@media (prefers-reduced-motion:reduce){.as.go .as-id,.as.go .as-body>*{animation:none}}
.as-slot{display:contents}
.as-head .pt{margin-left:calc(var(--간격-칸여백) * -1)}
.as-tabs{display:flex;align-items:center;gap:var(--간격-붙임)}   /* 탭 줄 오른쪽 끝 = 그 탭의 돋보기 · 보기 설정 — 한 번에 열림(대표 261227) */
.as-tabs>.pt{flex:1;min-width:0}
.as-gear[aria-pressed="true"],.as-gear[aria-pressed="true"]:hover{background:var(--강조-연한바탕);color:var(--강조)}
.as-head .pt:has(>:nth-child(7)){gap:0}
.as-head .pt:has(>:nth-child(7))>.pt-b{padding:0 var(--간격-기본)}   /* 탭이 일곱 이상(학생)이면 사이를 좁혀 다 보이게 */
.as-head{flex:none;padding:var(--간격-기본) var(--간격-틀) 0;border-bottom:var(--선-구분)}
.as-bar{height:var(--크기-32);display:flex;align-items:center}
.as-id{padding:var(--간격-기본) 0;display:flex;align-items:center;gap:var(--간격-칸여백)}
.as-ic{width:var(--크기-40);height:var(--크기-40);flex:none;border-radius:var(--모서리-4);background:var(--bg);color:var(--ink);display:flex;align-items:center;justify-content:center}
button.as-ic{padding:0;border:0;cursor:pointer}
.as-tt{flex:1;min-width:0;min-height:var(--크기-40);display:flex;flex-direction:column;justify-content:center}
.as-st{flex:none;font-size:var(--글자-14);line-height:var(--크기-18)}
.as-n{margin-left:var(--간격-6);font-size:var(--글자꼴-세부설명-크기);font-weight:var(--글자꼴-세부설명-굵기);color:var(--회색-7)}
.as-t{font-size:var(--글자-16);font-weight:var(--굵기-700);line-height:var(--크기-22);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.as-sub{font-size:var(--글자-13);line-height:var(--크기-18);color:var(--회색-7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.as-btns{flex:none;display:flex;align-items:center;margin:0 calc(var(--간격-기본) * -1) 0 auto}
.as-go{padding:0;border:0;background:transparent;font:inherit;color:inherit;text-decoration:underline;text-underline-offset:var(--간격-붙임);cursor:pointer}
.as-go:hover{color:var(--강조)}
.as-b{width:var(--크기-28);height:var(--크기-28);flex:none;padding:0;border:0;border-radius:var(--모서리-4);background:transparent;color:var(--회색-6);display:flex;align-items:center;justify-content:center;cursor:pointer}
.as-back{width:auto;gap:var(--간격-붙임);margin-left:calc(var(--간격-붙임) * -1);padding:0 var(--간격-기본) 0 0;font-family:inherit;font-size:var(--글자-13);color:var(--회색-7)}
.as-fix{width:auto;padding:0 var(--간격-기본);font-family:inherit;font-size:var(--글자-13);font-weight:var(--굵기-500);color:var(--강조)}   /* 보기만 하는 보조창에서 고치는 곳으로 */
.as-b:hover{background:var(--회색-2);color:var(--회색-9)}
.as-body:has(>.as-in){padding:0;overflow:hidden}
.as-in{position:relative;height:100%}
.as-in .pg-head{display:none}
.as-body{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;scrollbar-gutter:stable;padding:var(--간격-틀)}
`;
const btn = (act, ic, label) => '<button type="button" class="as-b" data-pg="' + act + '" aria-label="' + label + '" title="' + label + '">' + icon(ic, 16, 2) + "</button>";
export const asideFrame = () => '<aside class="as" data-part="보조창" aria-label="보조창"><span class="as-rs" role="separator" aria-orientation="vertical" tabindex="0" aria-label="보조창 폭" title="끌어서 폭 바꾸기 · 두 번 누르면 기본"></span><div class="as-slot" data-pslot="ahead"></div><div class="as-body"></div></aside>';
export const asideHead = (o) => '<div class="as-head"><div class="as-bar">' + (o.back ? '<button type="button" class="as-b as-back" data-pg="asideback">' + icon("left", 16, 2) + "돌아가기</button>" : "") +
  '<div class="as-btns">' + (o.fix ? '<button type="button" class="as-b as-fix" data-pg="expand">' + esc(o.fix) + "</button>" : "") + (o.expand ? btn("expand", "expand", "확대 — 개별 페이지로 열기") : "") + (o.more ? btn("asidemore", "more", "더 보기") : "") + btn("asidex", "x", "보조창 닫기 (Esc)") + "</div></div>" +
  '<div class="as-id">' + (o.face ? avatar(o.face, false, "big") : (o.edit ? '<button type="button" class="as-ic" data-pg="face" title="' + esc(o.edit) + '" aria-label="' + esc(o.edit) + '"' : '<span class="as-ic"') + (o.pic ? ' style="--bg:transparent">' + picOf(o.pic) : ' style="--bg:var(--' + o.tone[0] + ");--ink:var(--" + o.tone[1] + ')">' + icon(o.art || o.icon, 22)) + (o.edit ? "</button>" : "</span>")) +
  '<div class="as-tt"><div class="as-t">' + esc(o.title) + (o.note ? '<span class="as-n">' + esc(o.note) + "</span>" : "") + "</div>" + (o.sub.length ? '<div class="as-sub">' + o.sub.map((x, i) => (x.go ? '<button type="button" class="as-go" data-pg="owner" data-i="' + i + '">' + esc(x.label) + "</button>" : esc(x.label))).join(" · ") + "</div>" : "") + "</div>" + (o.state ? '<span class="as-st">' + o.state + "</span>" : "") + "</div>" +
  (o.tab ? '<div class="as-tabs">' + tabs({ tabs: [].concat(o.tab).map((label) => ({ label })), cur: o.cur || 0 }) + (o.gear ? '<button type="button" class="as-b as-gear" data-pg="asidefind" data-k="search" aria-pressed="' + !!o.gear.find + '" aria-label="검색" title="검색">' + icon("search", 16, 2) + '</button><button type="button" class="as-b as-gear" data-pg="asidebar" aria-pressed="' + !!o.gear.on + '" aria-label="보기 설정" title="보기 설정">' + icon("sliders", 16, 2) + "</button>" : "") + "</div>" : "") + "</div>";
/* 움직임(대표 261223): asideMove(보조창 자리, 'in' 열 때 | 'out' 지우기 직전 | 'deep' 한 단계 들어감 | 'back' 돌아옴) */
export function asideMove(slot, how) {
  const el = slot.querySelector(".as"); if (how === "in") return slideIn(el, "r"); if (how === "out") return slideOut(el, slot.parentElement, "r");
  if (!el || still()) return;
  el.style.setProperty("--as-from", how === "back" ? "calc(var(--간격-틀) * -1)" : "var(--간격-틀)"); el.classList.remove("go"); void el.offsetWidth; el.classList.add("go"); el.addEventListener("animationend", () => el.classList.remove("go"), { once: true });
}
const KEY = "hada-v4-aside-w", STEP = 16, root = document.documentElement.style;
const wide = (w) => { if (w) root.setProperty("--as-w", Math.round(w) + "px"); else root.removeProperty("--as-w"); };
const keep = (w) => { try { if (w) localStorage.setItem(KEY, Math.round(w)); else localStorage.removeItem(KEY); } catch (e) { /* 기억만 못 함 */ } };
try { wide(Number(localStorage.getItem(KEY)) || 0); } catch (e) { /* 기본 폭 */ }
export function asideGrip(host) {
  const at = (e) => e.target.closest(".as-rs"), of = (g) => g.parentElement.offsetWidth;   /* 끝에서 더 끌어도 보이는 폭만 기억함 */
  host.addEventListener("mousedown", (e) => { if (at(e)) e.preventDefault(); });   /* 입력 중이던 칸의 초점을 뺏지 않음 */
  host.addEventListener("dblclick", (e) => { if (at(e)) { wide(0); keep(0); } });
  host.addEventListener("keydown", (e) => { const g = at(e), d = { ArrowLeft: STEP, ArrowRight: -STEP }[e.key]; if (!g || !d) return; e.preventDefault(); e.stopPropagation(); wide(of(g) + d); wide(of(g)); keep(of(g)); });
  host.addEventListener("pointerdown", (e) => {
    const g = at(e); if (!g || e.button) return; const w0 = of(g), x0 = e.clientX; let moved = false; g.setPointerCapture(e.pointerId); g.classList.add("on");
    const move = (q) => { if (q.clientX !== x0) moved = true; if (moved) wide(w0 + x0 - q.clientX); };
    const end = () => { g.classList.remove("on"); g.removeEventListener("pointermove", move); g.removeEventListener("lostpointercapture", end); if (moved) { wide(of(g)); keep(of(g)); } };
    g.addEventListener("pointermove", move); g.addEventListener("lostpointercapture", end);
  });
}
