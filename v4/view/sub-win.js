// 작은 창 — 목록의 한 줄을 더하거나 고치는 창. 화면 가운데에 뜨고 뒤를 가린다(대표 261226 — 서버 저장소 docs/결정/화면/작은-창은-가운데-두-칸.md).
//   높이는 하나, 폭 = 왼쪽(적는 칸, 보조창 폭) + 오른쪽(side 가 있을 때 — 보통은 왼쪽과 같은 폭, wide 면 넓게). 열린 뒤에는 크기가 바뀌지 않는다.
//   side = { title, note 흐린 글, wide, plain 상자 · 바탕 없이, draw(자리, { value(칸), refresh() 왼쪽 줄을 다시 }) → { refresh() 왼쪽 값이 바뀜, destroy() } } 왼쪽에서 고른 것의 결과(주간 캘린더 · 알림톡 미리 보기 · 더하는 목록의 지금 모습)
// 안은 정보 줄(info/rows.js, 좁은 꼴) 그대로라 칸마다 바로 저장되고 저장 단추가 없다. 무엇의 줄인지 모른다.
//   subWin(home, { title, note 제목 아래 흐린 글, shows(열 선언) 지금 보일 칸인가(info/rows.js), rows [열 선언](또는 body(자리) → { focus, editing, refresh, destroy } 안을 직접 그림), value(칸), save(칸, 값), notice(글) 알림, drop 지울 수 있으면 함수, link { label, run } 맨 아래 단추(다른 페이지로), over() 닫힌 뒤, stay 바깥을 눌러도 닫지 않음, twice() 창을 연 누름에 이어 막을 또 누름(두 번 누름), subs [딸린 목록 선언(draw)] 정보 줄 아래에 놓을 것, done { label, run } 맨 아래 단추(적던 칸을 받은 뒤 부름 — 닫는 것은 부르는 쪽) }) → { at(요소) 그 요소 아래(모자라면 위)에 놓음, refresh(), editing(), close() }
//     처음 고르는 칸 = start(칸) — 없으면 고칠 수 있는 첫 칸(대표 261224) · enter(칸) = 그 칸에서 Enter로 저장한 뒤
//     flat = 뜨지 않고 home 안에 그대로 놓음(보조창에서 적는 추가 — 제목 · 닫기는 보조창 머리 것)
//     home = 창이 딸릴 자리(목록 상자). 닫기 = X · Esc(입력 중이면 그 칸의 Esc가 먼저) · 바깥 누름(입력 중이던 값은 저장하고 닫음 · 틀린 글이면 그대로)
// 모양 원본: 서버 저장소 test/screen/aside-window.html(대표 261223 — 결정 정보-탭-학적-가족은-목록과-작은창)
import { css, esc, style } from "../core/dom.js";
import { icon } from "../icons/icon.js";
import { infoRows } from "../info/rows.js";
import { inputOf } from "./inputs.js";

const winCss = css`
.sw{box-sizing:border-box;width:calc(var(--보조창-폭-기본) - 2 * var(--간격-틀));padding:var(--간격-칸여백) var(--간격-묶음);background:var(--회색-1);border-radius:var(--모서리-4);box-shadow:var(--그림자-팝오버);overflow:visible;font-family:var(--글꼴-기본);font-size:var(--글자-14)}
.sw-v{position:fixed;inset:0;width:auto;height:auto;margin:0;padding:0;border:0;background:var(--그림자-회색9-32);align-items:center;justify-content:center;color:var(--회색-9)}
.sw-v:popover-open{display:flex}
.sw:not(.flat){display:flex;flex-direction:column;width:auto;max-width:calc(100vw - 2 * var(--간격-묶음));height:min(var(--창높이),calc(100dvh - 2 * var(--간격-묶음)));padding:0;box-shadow:var(--그림자-창);overflow:hidden}
.sw:not(.flat)>.sw-h{padding:var(--간격-칸여백) var(--간격-칸여백) var(--간격-칸여백) var(--간격-묶음);border-bottom:var(--선-테두리)}
.sw-m{flex:1 1 auto!important;min-height:0;display:flex}
.sw-l{flex:none;box-sizing:border-box;width:var(--보조창-폭-기본);max-width:100%;display:flex;flex-direction:column;padding:var(--간격-칸여백) var(--간격-묶음) var(--간격-묶음)}
.sw-l>*{flex:none}
.sw-l>.sw-in{flex:1 1 auto;min-height:0;overflow-y:auto;margin-inline:calc(-1 * var(--간격-묶음));padding-inline:var(--간격-묶음)}
.sw-r{flex:none;box-sizing:border-box;width:var(--보조창-폭-기본);min-width:0;display:flex;flex-direction:column;border-left:var(--선-테두리);background:var(--바탕-종이)}
.sw-r.wide{width:var(--창폭-옆넓은)}
.sw-rh{flex:none;display:flex;align-items:baseline;gap:var(--간격-기본);padding:var(--간격-칸여백) var(--간격-묶음)}
.sw-rh b{font-weight:var(--굵기-600)}
.sw-rh span{font-size:var(--글자-12);color:var(--회색-6)}
.sw-rb{flex:1;min-height:0;display:flex;flex-direction:column;margin:0 var(--간격-묶음) var(--간격-묶음);background:var(--회색-1);border:var(--선-테두리);border-radius:var(--모서리-4);overflow:hidden}
.sw-rb>*{flex:1;min-height:0}
.sw-r.plain{background:transparent}
.sw-r.plain .sw-rb{display:block;overflow-y:auto;margin:0;padding:0 var(--간격-묶음) var(--간격-묶음);background:transparent;border:0;border-radius:0}   /* plain = 상자 없이 칸을 그대로 채움(체크 목록 — 대표 261227) */
@media (max-width:51em){.sw-m{flex-direction:column;overflow-y:auto}.sw-l,.sw-r,.sw-r.wide{width:100%}.sw-l>.sw-in{flex:none;overflow:visible}.sw-r{border-left:0;border-top:var(--선-테두리);min-height:var(--크기-420)}.sw-l>.sw-go{position:sticky;bottom:0}}   /* 칸이 많으면 가운데만 밀림 — 제목과 단추는 늘 보임 */
.sw:not(.flat)>*{flex:none}
.sw:not(.flat)>.sw-in{flex:0 1 auto;min-height:0;overflow-y:auto;margin-inline:calc(-1 * var(--간격-묶음));padding-inline:var(--간격-묶음)}
.sw.flat{width:auto;padding:0;background:transparent;box-shadow:none}
.sw.flat .sw-h{display:none}
.sw-h{display:flex;align-items:center;gap:var(--간격-붙임);padding-bottom:var(--간격-기본)}
.sw-t{flex:1;min-width:0;font-weight:var(--굵기-600)}
.sw-n{padding-bottom:var(--간격-기본);font-size:var(--글자-12);color:var(--회색-6)}
.sw-b{height:var(--크기-28);padding:0 var(--간격-6);border:0;border-radius:var(--모서리-4);background:transparent;color:var(--회색-6);display:flex;align-items:center;gap:var(--간격-붙임);font:inherit;cursor:pointer}
.sw-b:hover,.sw-b:focus-visible{background:var(--회색-2);color:var(--회색-9);outline:none}
.sw-go{box-sizing:border-box;width:100%;height:var(--크기-36);margin-top:var(--간격-칸여백);padding:0 var(--간격-칸여백);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);color:var(--회색-9);display:flex;align-items:center;justify-content:center;gap:var(--간격-붙임);font:inherit;font-weight:var(--굵기-500);cursor:pointer}
.sw-go:hover{background:var(--회색-2)}
.sw-go:focus-visible{border-color:var(--강조);outline:none}
.as-body:has(>.sl-step){display:flex;flex-direction:column;padding:0;overflow:hidden}   /* 보조창 안에서 한 단계 들어감 — 앞 단계는 숨고 [돌아가기]로 나옴(대표 261227) */
.as-body:has(>.sl-step)>:not(.sl-step),.sl-step:has(~.sl-step){display:none}
.as-body.as-body>.sl-step:not(:has(~.sl-step)){display:flex}
.sl-step{flex:1;min-height:0;flex-direction:column}
.sl-sh{flex:none;display:flex;align-items:center;gap:var(--간격-붙임);padding:var(--간격-기본) var(--간격-틀);border-bottom:var(--선-구분)}
.sl-sb{flex:1;min-height:0;overflow-y:auto;padding:var(--간격-틀)}
`;
const TWICE = 600;   /* 창이 뜬 뒤 이 안의 두 번째 누름은 창을 연 두 번 누름(ms) */
export const LATE = 90;   /* 입력 중이던 칸이 저장될 틈(ms) */
/* 보조창 안에서 한 단계 들어감: stepIn(그 안의 요소, { title, back() 돌아가기, edit() · drop() 있으면 단추 }) → { home 안을 놓을 자리, close() } · 보조창 밖이면 null(가운데 창으로).
   줄을 열거나 더할 때 가운데 창 대신 이것 — 보조창에서는 계속 보조창(대표 261227). 단계 안에서 또 열면 그 위에 쌓임 */
export function stepIn(from, o) {
  const body = from && from.closest && from.closest(".as-body"); if (!body) return null; style(winCss);
  const el = document.createElement("div"); el.className = "sl-step"; el.dataset.part = "보조창 단계";
  el.innerHTML = '<div class="sl-sh"><button type="button" class="sw-b" data-st="back">' + icon("left", 16, 2) + '돌아가기</button><span class="sw-t">' + esc(o.title) + "</span>" + (o.edit ? '<button type="button" class="sw-b" data-st="edit">' + icon("edit", 16, 2) + "편집</button>" : "") + (o.drop ? '<button type="button" class="sw-b" data-st="drop" title="휴지통으로">' + icon("trash", 16, 2) + "삭제</button>" : "") + '</div><div class="sl-sb"></div>';
  el.stepGo = o.go || null;   /* 보조창 머리의 「확대」가 이 단계의 줄이 가진 개별 페이지로 가는 길 */ body.append(el); el.addEventListener("click", (e) => { const b = e.target.closest("[data-st]"); if (!b) return; e.stopPropagation(); o[b.dataset.st](); });
  return { home: el.lastChild, close() { el.remove(); } };
}
export function subWin(home, o) {
  style(winCss);
  const el = document.createElement("div"); el.className = "sw" + (o.flat ? " flat" : ""); el.setAttribute("role", "dialog"); el.setAttribute("aria-label", o.title); el.dataset.part = "작은 창";
  const head = '<div class="sw-h"><span class="sw-t">' + esc(o.title) + "</span>" + (o.edit ? '<button type="button" class="sw-b" data-sw="edit">' + icon("edit", 16, 2) + "편집</button>" : "") + (o.drop ? '<button type="button" class="sw-b" data-sw="drop" title="휴지통으로">' + icon("trash", 16, 2) + "삭제</button>" : "") + '<button type="button" class="sw-b" data-sw="x" aria-label="닫기" title="닫기 (Esc)">' + icon("x", 16, 2) + "</button></div>";
  const left = (o.note ? '<div class="sw-n">' + esc(o.note) + "</div>" : "") + '<div class="sw-in"></div>' + (o.link ? '<button type="button" class="sw-go" data-sw="go">' + esc(o.link.label) + icon("right", 16, 2) + "</button>" : o.done ? '<button type="button" class="sw-go" data-sw="done">' + esc(o.done.label) + "</button>" : "");
  el.innerHTML = o.flat ? head + left : head + '<div class="sw-m"><div class="sw-l">' + left + "</div>" + (o.side ? '<div class="sw-r' + (o.side.wide ? " wide" : "") + (o.side.plain ? " plain" : "") + '"><div class="sw-rh"><b>' + esc(o.side.title || "") + "</b><span>" + esc(o.side.note || "") + '</span></div><div class="sw-rb"></div></div>' : "") + "</div>";
  const veil = o.flat ? null : Object.assign(document.createElement("div"), { className: "sw-v" });   /* 가운데 창의 가림 막 — 뒤 화면은 눌리지 않고, 막을 누르면 닫힘 */
  if (veil) { veil.append(el); home.append(veil); } else home.append(el);
  if (veil && o.twice) { const born = performance.now(); veil.addEventListener("click", (e) => { if (e.detail > 1 && performance.now() - born < TWICE) { e.stopPropagation(); o.twice(); } }, true); }   /* 창을 연 누름에 바로 이은 두 번째 누름(막이나 창에 닿음) = 부른 쪽의 두 번 누름 */
  let shut = false, side = null;
  const box = el.querySelector(".sw-in"), saved = (k, v) => { const r = o.save(k, v), re = () => { if (side && side.refresh && !shut) side.refresh(); }; if (r && r.then) r.then(re, () => {}); else re(); return r; };
  const info = o.body ? o.body(box) : infoRows(box, { nar: true, quick: true, enter: o.enter, shows: o.shows, groups: [{ title: "", rows: o.rows, subs: o.subs || [] }], sub: (host, D, first) => D.draw(host, { row: "", first, notice: o.notice }), value: o.value, save: saved, notice: o.notice, input: (h, io, cb) => inputOf(io).open(h, io, cb) });
  const soon = () => setTimeout(() => { if (!info.editing()) close(); }, LATE);   /* 입력 중이던 칸이 저장된 다음에 · 틀린 글로 붙잡혀 있으면 닫지 않음 */
  const out = (e) => { if (o.step && e.target.closest && e.target.closest(".sl-step")) return;   /* 단계 안(위에 쌓인 단계 포함)을 누른 것은 바깥이 아님 */ if (!o.stay && !el.contains(e.target) && !e.target.closest(".ak")) soon(); };   /* 확인 창(core/ask.js)은 바깥이 아님 */
  const esc1 = (e) => { if (e.key !== "Escape" || e.isComposing || info.editing() || document.querySelector(".ak") || el.querySelector(".sw") || (o.step && el.closest(".sl-step") && el.closest(".sl-step").nextElementSibling)) return;   /* 안에 연 작은 창이 있으면 그것부터 */ e.preventDefault(); e.stopPropagation(); close(); };
  function close() { if (shut) return; shut = true; window.removeEventListener("pointerdown", out, true); window.removeEventListener("keydown", esc1, true); if (side && side.destroy) side.destroy(); info.destroy(); if (veil) { if (veil.matches(":popover-open")) veil.hidePopover(); veil.remove(); } else el.remove(); o.over(); }
  window.addEventListener("pointerdown", out, true); window.addEventListener("keydown", esc1, true);
  el.addEventListener("click", (e) => { e.stopPropagation(); const b = e.target.closest("[data-sw]"); if (!b) return; if (b.dataset.sw === "go") { close(); o.link.run(); } else if (b.dataset.sw === "edit") o.edit(); else if (b.dataset.sw === "drop") { o.drop(); close(); } else if (b.dataset.sw === "done") setTimeout(() => { if (!shut && !info.editing()) o.done.run(); }, LATE); else if (o.stay) close(); else soon(); });
  return {
    at() { const first = !el.dataset.up; el.dataset.up = "1"; if (!first) return; if (veil) { veil.setAttribute("popover", "manual"); veil.showPopover(); if (o.side) side = o.side.draw(el.querySelector(".sw-rb"), { value: o.value, refresh: () => info.refresh() }) || null; } if (o.body) return info.focus(); if (o.link) return el.querySelector('[data-sw="go"]').focus({ preventScroll: true }); const n = Math.max(0, o.rows.findIndex((r) => (o.start ? r.key === o.start : !r.ro))); info.mark(o.rows[n].key); const f = el.querySelector('[data-if="' + n + '"] input,[data-if="' + n + '"] [tabindex]') || el.querySelector(".if-r input,.if-r [tabindex]"); if (f) f.focus({ preventScroll: true }); },
    refresh: info.refresh, editing: info.editing, close,
  };
}
