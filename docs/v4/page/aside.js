// 보조창 틀(오른쪽) — 머리(표지 · 제목 두 줄 · ⤢ 크게 보기 · ⋯ · 닫기 X) + 본문 자리. asideFrame() → 뼈대 글(머리 자리 + 본문 자리 .as-body — 본문은 부르는 쪽이 놓는다) · asideHead({ title, state 제목 옆 상태 배지(그린 글 — 제목이 길면 제목이 먼저 줄어듦), sub, icon, tone [바탕, 글자], expand, more }) → 머리 글
//   expand = 크게 보기(개별 페이지로) 단추를 둘지. more = ⋯ 단추를 둘지 · 눌림 이름(data-pg): expand · asidemore(줄 메뉴) · asidex
// 원본: tools/parts/tpl/aside-head.html(보조창 머리 — 여백 16 24 12 · 표지 32 · 제목 16 굵게 줄높이 18 · 소속 12 줄높이 14 · 단추 28 아이콘 16) · tools/menus/parts/aside-lib.js(폭 380 · 왼쪽 선 · 본문 여백 24)
// 자리 기준: 서버 저장소 docs/결정/화면/머리접기-보조창-단추.md(보조창 머리 = ⤢ · ⋯ · X 를 제목 줄 끝)
// 폭: 왼쪽 끝을 끌어 기본(380) ~ 본문의 절반(대표 261223). ← → = 한 칸씩 · 두 번 누르면 기본. 이 브라우저에 기억하고 모든 메뉴가 같은 폭을 씀. asideGrip(자리) = 손잡이를 받는 일(자리마다 한 번)
// 지금 없는 것: 보조창 안 탭 줄 · ⋯ 메뉴(단추만)
import { css, esc } from "../core/dom.js?v=bfe001a9";
import { icon } from "../icons/icon.js?v=bfe001a9";
export const asideCss = css`
.as{position:relative;width:clamp(var(--보조창-폭-최소),var(--as-w,var(--보조창-폭-기본)),max(var(--보조창-폭-최소),50%));flex:none;box-sizing:border-box;display:flex;flex-direction:column;min-height:0;background:var(--회색-1);border-left:var(--선-구분)}
.as-rs{position:absolute;z-index:var(--층-겹침);top:0;bottom:0;left:calc(var(--간격-9) / -2);width:var(--간격-9);cursor:col-resize;touch-action:none;outline:none}
.as-rs::after{content:"";position:absolute;top:0;bottom:0;left:calc(50% - var(--선-굵게) / 2);width:var(--선-굵게);background:var(--강조);opacity:0;transition:opacity var(--시간-빠름)}
.as-rs:hover::after,.as-rs:focus-visible::after,.as-rs.on::after{opacity:1}
.as-slot{display:contents}
.as-head{flex:none;padding:var(--간격-묶음) var(--간격-틀) var(--간격-칸여백);display:flex;align-items:center;gap:var(--간격-칸여백)}
.as-ic{width:var(--크기-32);height:var(--크기-32);flex:none;border-radius:var(--모서리-4);background:var(--bg);color:var(--ink);display:flex;align-items:center;justify-content:center}
.as-tt{flex:1;min-width:0;min-height:var(--크기-32);display:flex;flex-direction:column;justify-content:center}
.as-tl{min-width:0;display:flex;gap:var(--간격-기본);align-items:center}
.as-st{flex:none;font-size:var(--글자-13);line-height:var(--크기-18)}
.as-t{min-width:0;font-size:var(--글자-16);font-weight:var(--굵기-700);line-height:var(--크기-18);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.as-sub{font-size:var(--글자-12);line-height:var(--간격-14);color:var(--회색-7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.as-btns{flex:none;display:flex;align-items:center;margin-right:calc(var(--간격-기본) * -1)}
.as-b{width:var(--크기-28);height:var(--크기-28);flex:none;padding:0;border:0;border-radius:var(--모서리-4);background:transparent;color:var(--회색-6);display:flex;align-items:center;justify-content:center;cursor:pointer}
.as-body{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;scrollbar-gutter:stable;padding:var(--간격-틀)}
`;
const btn = (act, ic, label) => '<button type="button" class="as-b" data-pg="' + act + '" aria-label="' + label + '" title="' + label + '">' + icon(ic, 16, 2) + "</button>";
export const asideFrame = () => '<aside class="as" data-part="보조창" aria-label="보조창"><span class="as-rs" role="separator" aria-orientation="vertical" tabindex="0" aria-label="보조창 폭" title="끌어서 폭 바꾸기 · 두 번 누르면 기본"></span><div class="as-slot" data-pslot="ahead"></div><div class="as-body"></div></aside>';
export const asideHead = (o) => '<div class="as-head"><span class="as-ic" style="--bg:var(--' + o.tone[0] + ");--ink:var(--" + o.tone[1] + ')">' + icon(o.icon, 18) + "</span>" +
  '<div class="as-tt"><div class="as-tl"><div class="as-t">' + esc(o.title) + "</div>" + (o.state ? '<span class="as-st">' + o.state + "</span>" : "") + "</div>" + (o.sub ? '<div class="as-sub">' + esc(o.sub) + "</div>" : "") + "</div>" +
  '<div class="as-btns">' + (o.expand ? btn("expand", "expand", "확대 — 개별 페이지로 열기") : "") + (o.more ? btn("asidemore", "more", "더 보기") : "") + btn("asidex", "x", "보조창 닫기 (Esc)") + "</div></div>";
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
