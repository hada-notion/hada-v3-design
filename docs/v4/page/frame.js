// 페이지 틀 — 메뉴 페이지와 개별 페이지가 같이 쓰는 한 장: 머리(경로 줄 · 제목 줄 · 탭 줄 · 보기 설정 줄) + 본문 자리 + 보조창 자리. 어떤 페이지인지 모른다 — 다른 것은 넘겨받는 값뿐.
//   pageFrame() → 뼈대 글(머리 자리 · 본문 자리 · 보조창 자리) — 한 번만 놓는다(본문에 놓인 표 · 정보 줄은 머리가 다시 그려져도 그대로)
//   pageHead({ path [{ label, icon, go }], close, fold, icon, tone [바탕, 글자], badge 제목 옆 아이콘이 메뉴와 다르면 { icon, tone }, title, state 제목 옆 상태 배지(그린 글), sub, help, row, under }) → 머리 글
//     path = 경로 마디(마지막 = 지금 자리 = 글자만 · go = 누를 수 있는 마디 = 아이콘 + 이름 · tone 그 아이콘의 색) · close = 경로 줄 끝 닫기 X 를 둘지 · fold = 머리 접힘(제목 줄만 사라짐) · sub = 제목 둘째 줄(넘긴 글이 있을 때만)
//     row = 탭 줄에 놓을 글(탭 + 단추 — tabs.js · tools.js) · under = 그 아래 보기 설정 줄(있을 때만)
//   helpPop(단추, 글) = 이 화면 안내 판을 여닫음(help 가 있는 화면만 단추가 있음) · helpPop(자리, "", HTML) = 그 자리 아래에 새로 띄움
//   눌림 이름(data-pg): fold · close · crumb(data-i) · icon · help · 큰 메뉴 마디(up)는 data-up — 그 묶음의 첫 메뉴로(app.js 한 곳에서 받음, 대표 261224)
// 모양 원본: tools/menus/parts/title-row.html(화면 머리 — 이동경로 줄 높이 32 · 경로 접기 · 페이지 닫기 · 표지 40 · 제목 두 줄 · 이 화면 안내 · 탭 줄 높이)
// 자리 기준: 서버 저장소 docs/기준/화면/시안/개별페이지-단추-시안-2판.html(경로 줄 오른쪽 끝 ^ · X, 접어도 같은 자리) · docs/결정/화면/머리접기-보조창-단추.md
import { css, esc } from "../core/dom.js?v=e8b9687f";
import { place } from "../core/pop.js?v=e8b9687f";
import { avatar } from "../icons/avatar.js?v=e8b9687f";
import { icon } from "../icons/icon.js?v=e8b9687f";
import { picOf } from "../icons/rowicon.js?v=e8b9687f";
export const pageCss = css`
.pg{position:absolute;inset:0;display:flex;flex-direction:column;min-height:0;background:var(--회색-1);color:var(--회색-9);font-family:var(--글꼴-기본)}
.pg-slot{display:contents}
.pg-head{position:relative;flex:none;box-sizing:border-box;padding:var(--간격-기본) var(--간격-틀) 0;display:flex;flex-direction:column;gap:var(--간격-칸여백);border-bottom:var(--선-구분)}
.pg-path{display:flex;align-items:center;gap:var(--간격-기본);height:var(--크기-32);margin-bottom:calc(var(--간격-기본) * -1)}
.pg-nav{flex:1;min-width:0;display:flex;align-items:center;gap:var(--간격-붙임);font-size:var(--글자-12);color:var(--회색-6);overflow:hidden;white-space:nowrap}
.pg-cr{flex:none;height:var(--크기-24);box-sizing:border-box;padding:0 var(--간격-붙임);border:0;border-radius:var(--모서리-4);background:transparent;display:flex;align-items:center;gap:var(--간격-붙임);font:inherit;color:inherit}
button.pg-cr{cursor:pointer}
button.pg-cr:hover{background:var(--회색-2);color:var(--회색-9)}
.pg-cr.cur{font-weight:var(--굵기-600);color:var(--회색-9)}
.pg-ci{width:var(--크기-16);height:var(--크기-16);flex:none;border-radius:var(--모서리-4);background:var(--bg);color:var(--ink);display:flex;align-items:center;justify-content:center}
.pg-sep{padding:0 var(--간격-붙임);color:var(--회색-4)}
.pg-pb{width:var(--크기-32);height:var(--크기-32);flex:none;padding:0;border:0;border-radius:var(--모서리-4);background:transparent;color:var(--회색-6);display:flex;align-items:center;justify-content:center;cursor:pointer}
.pg-pb[aria-expanded="false"]{background:var(--회색-2)}
.pg-title{display:flex;align-items:center;gap:var(--간격-칸여백);min-height:var(--크기-40)}
.pg-ic{width:var(--크기-40);height:var(--크기-40);flex:none;padding:0;border:0;border-radius:var(--모서리-4);background:var(--bg);color:var(--ink);display:flex;align-items:center;justify-content:center;cursor:pointer}
.pg-tt{min-width:0;display:flex;flex-direction:column;justify-content:center}
.pg-tl{display:flex;align-items:center;gap:var(--간격-칸여백);min-width:0}
.pg-st{flex:none;font-size:var(--글자-14);line-height:var(--크기-22)}
.pg-h1{min-width:0;margin:0;font-size:var(--글자꼴-제목-크기);font-weight:var(--글자꼴-제목-굵기);line-height:var(--크기-22);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pg-tw{flex:none;padding:0;border:0;background:transparent;font-family:inherit;font-size:var(--글자-14);line-height:var(--크기-22);color:var(--회색-6);white-space:nowrap;cursor:pointer}
.pg-tw:is(:hover,:focus-visible){color:var(--강조);outline:none}
.pg-sub{font-size:var(--글자-14);line-height:var(--크기-18);color:var(--회색-7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pg-hp{box-sizing:border-box;max-width:var(--창폭-작은);padding:var(--간격-칸여백) var(--간격-묶음);border-radius:var(--모서리-4);background:var(--회색-1);box-shadow:var(--그림자-팝오버);font-size:var(--글자-14);line-height:1.6}
.pg-help{width:var(--크기-24);height:var(--크기-24);flex:none;padding:0;border:0;border-radius:var(--모서리-4);background:transparent;color:var(--회색-4);display:flex;align-items:center;justify-content:center;cursor:pointer}
.pg-head>:is(.pg-path,.pg-title):last-child{margin-bottom:var(--간격-칸여백)}   /* 탭 · 도구가 없는 화면은 그 줄이 없음 */
[data-vw="phone"] .pg-title:has(>.sg){flex-wrap:wrap}
.pg-row{container-type:inline-size;display:flex;align-items:flex-end;gap:var(--간격-기본);height:calc(var(--크기-44) - var(--선-1))}
/* 휴대폰: 도구 단추가 윗줄 · 탭이 아랫줄(머리 선에 붙음). 탭이 넘치면 옆으로 밀어 봄 */
html:not([data-vw="phone"]) .pg-row>.pt{flex-shrink:99;min-width:var(--크기-200)}   /* 자리가 모자라면 탭부터 줄어듦(옆으로 밀어 봄) — 칩 · 단추는 겹치지 않게 */
html:not([data-vw="phone"]) .one .pg-row>.pt{flex-shrink:0;min-width:0}   /* 하나로 접힌 탭 */
[data-vw="phone"] .pg-head{gap:var(--간격-기본);padding-top:var(--간격-붙임)}
[data-vw="phone"] .pg-title{min-height:var(--크기-32)}
[data-vw="phone"] .pg-ic{width:var(--크기-32);height:var(--크기-32)}
[data-vw="phone"] .pg-row{flex-wrap:wrap-reverse;height:auto}
[data-vw="phone"] .pg-row>:is(.pt,.pl){flex:1 1 100%}
[data-vw="phone"] .pg-row>:not(.pl){max-width:100%;overflow-x:auto;scrollbar-width:none}
.pg-main{position:relative;flex:1;min-height:0;display:flex}
.pg-body{position:relative;flex:1;min-width:0;min-height:0}
`;
const tone = (t) => ' style="--bg:var(--' + t[0] + ");--ink:var(--" + t[1] + ')"';
const crumb = (c, i, last, t) => (i ? '<span class="pg-sep" aria-hidden="true">›</span>' : "") +
  ((c.go || c.up) && !last ? '<button type="button" class="pg-cr" ' + (c.up ? 'data-up="" title="' + esc(c.label) + '의 첫 메뉴 열기"' : 'data-pg="crumb" data-i="' + i + '"') + ">" : '<span class="pg-cr' + (last ? ' cur" aria-current="page' : "") + '">') +
  (c.icon ? '<span class="pg-ci"' + tone(c.tone || t) + ">" + icon(c.icon, 11, 2.2) + "</span>" : "") + "<span>" + esc(c.label) + "</span>" + ((c.go || c.up) && !last ? "</button>" : "</span>");
/* 이 화면 안내: 단추 아래 작은 판(한 번 더 · 바깥 · Esc = 닫힘) */
export function helpPop(from, text, html) {
  const was = from.nextElementSibling; if (was) { was.remove(); if (!html) return; }
  const el = document.createElement("div"), off = (e) => { if (e.type === "keydown" ? e.key !== "Escape" : !html && from.contains(e.target)) return; if (e.type === "keydown") { e.preventDefault(); e.stopPropagation(); } stop.abort(); el.remove(); }, stop = new AbortController();
  el.className = "pg-hp"; el.setAttribute("role", "status"); if (html) el.innerHTML = html; else el.textContent = text; from.after(el); place(from, el); ["pointerdown", "keydown"].forEach((n) => window.addEventListener(n, off, { capture: true, signal: stop.signal }));
}
export const pageFrame = () => '<div class="pg" data-part="페이지 틀"><div class="pg-slot" data-pslot="head"></div><div class="pg-main"><div class="pg-body" data-part="페이지 본문"></div><div class="pg-slot" data-pslot="aside"></div></div></div>';
export const pageHead = (o) => '<div class="pg-head" aria-label="화면 머리(제목·탭·도구)">' +
  '<div class="pg-path" data-part="이동경로"><nav class="pg-nav" aria-label="이동경로">' + o.path.map((c, i) => crumb(c, i, i === o.path.length - 1, o.tone)).join("") + "</nav>" +
  '<button type="button" class="pg-pb" data-pg="fold" data-part="경로 접기" aria-expanded="' + (o.fold ? "false" : "true") + '" aria-label="' + (o.fold ? "머리 펴기" : "머리 접기") + '" title="' + (o.fold ? "머리 펴기" : "머리 접기") + '">' + icon(o.fold ? "down" : "chevup", 18, 2) + "</button>" +
  (o.close ? '<button type="button" class="pg-pb" data-pg="close" data-part="페이지 닫기" aria-label="닫기 (Esc)" title="닫기 (Esc)">' + icon("x", 18, 2) + "</button>" : "") + "</div>" +
  (o.fold ? "" : '<div class="pg-title">' + (o.badge && o.badge.face ? avatar(o.badge.face, false, "big") : '<button type="button" class="pg-ic" ' + (o.badge && o.badge.edit ? 'data-pg="face" aria-label="' + esc(o.badge.edit) + '" title="' + esc(o.badge.edit) + '"' : 'data-pg="icon" data-wait="아이콘 바꾸기" aria-label="아이콘 바꾸기" title="아이콘 바꾸기"') + (o.badge && o.badge.pic ? ' style="--bg:transparent">' + picOf(o.badge.pic) : tone((o.badge || o).tone) + ">" + icon((o.badge || o).icon, 22)) + "</button>") +
    '<div class="pg-tt" data-part="제목 두 줄"><div class="pg-tl"><h1 class="pg-h1">' + esc(o.title) + "</h1>" + (o.twin ? '<button type="button" class="pg-tw" data-pg="twin" title="' + esc(o.twin) + ' 열기"><span aria-hidden="true">/</span> ' + esc(o.twin) + "</button>" : "") + (o.state ? '<span class="pg-st">' + o.state + "</span>" : "") + "</div>" + (o.sub ? '<div class="pg-sub" data-part="제목 소속">' + esc(o.sub) + "</div>" : "") + "</div>" +
    (o.help ? '<button type="button" class="pg-help" data-pg="help" aria-label="이 화면 안내" title="이 화면 안내">' + icon("help", 15) + "</button>" : "") + "</div>") +
  (o.row ? '<div class="pg-row">' + o.row + "</div>" : "") + (o.under || "") + "</div>";
