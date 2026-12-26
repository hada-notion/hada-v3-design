// 보드 보기 — 줄 목록을 '열(그룹화 1) × 줄 띠(그룹화 2)'의 칸에 카드로 놓고, 카드를 끌어 다른 칸에 놓으면 그 두 속성 값이 바뀐다. 어느 메뉴 · 어떤 속성인지 모른다.
//   kanbanHtml(o) → 글 · o = { more { x, y } 머리에서 바로 더할 수 있는 축의 말(「+ 단계」 — 머리에 data-ax · data-k, 더하기에 data-more: menus/map-edit.js 가 받음), xs [{ v 값, t 머리 글, id }] 열, ys [{ v, t }] | null 줄 띠(없으면 한 줄), x · y 축 이름(머리 모서리), at(줄) → { x, y }, card(줄) → { title, sub, img 표지 주소, tone 표지가 없을 때의 색 이름 }, rows, dim(줄) 흐리게, none 열이 없을 때의 글, tray 아직 칸에 놓지 않은 줄(값이 빈 줄) 묶음의 이름, noY 줄 띠 값이 하나도 없을 때의 글 }
//   nest = 줄 띠를 표 전체가 아니라 열마다 따로 세움(그 열에 있는 2단 묶음만 그 열 안에 차례로 — 대표 261226 "영어는 영어대로 수학은 수학대로"). 축을 고치는 지도(코스 × 단계)가 아닌 보드에 씀
//   아직 칸에 놓지 않은 줄은 보드에 그리지 않음 — 부르는 쪽(view/page.js)이 칸을 누르면 보조창에 같은 목록의 갤러리 보기로 펼침(.kb-z = 그 자리 · 놓으면 비움, 대표 261226)
//   kanbanDrag(box, { can() 끌 수 있는가, move(줄, { x, y }) }) → { destroy, add(다른 자리) → 떼기 } — 카드(data-id)를 칸(data-kx · data-ky)에 놓음. add = 보조창의 묶음에서도 끌고 놓음
//   갤러리 묶음의 보기 하나(page/viewpop.js GROUPS) · 이음새는 view/plain.js(누름 = 보조창 · 방향키 · 줄 메뉴)
// 정한 것: 서버 저장소 docs/결정/화면/커리큘럼은-진행-라인.md(대표 261226 — 그룹화 1 = 열 · 그룹화 2 = 줄, 표지 카드, 끌어 놓기)
import { css, esc, style } from "../core/dom.js?v=bb2e82f7";

export const kanbanCss = css`
.kb{align-self:flex-start;max-width:100%;box-sizing:border-box;overflow:auto;font-family:var(--글꼴-기본);font-size:var(--글자-13);color:var(--회색-9)}
.kb table{border-collapse:separate;border-spacing:0}
.kb th,.kb td{border-bottom:var(--선-구분);vertical-align:top;text-align:left}
.kb tbody tr:last-child>*,.kb tbody .kb-a,.kb .kb-e{border-bottom:0}
/* 열 머리 = 표 머리(table/draw.js .tb-hr · .tb-hc)와 같은 높이 · 선 · 글씨(대표 261226) */
.kb thead th{vertical-align:middle;position:sticky;top:0;z-index:var(--층-겹침-위);height:var(--크기-44);padding:0 var(--간격-묶음);background:var(--회색-1);font-size:var(--글자-12);font-weight:var(--굵기-500);color:var(--회색-6);white-space:nowrap}
.kb-w small{margin-left:var(--간격-붙임);font-weight:var(--굵기-400);color:var(--회색-6)}
.kb tbody th{position:sticky;left:0;min-width:var(--크기-120);padding:var(--간격-칸여백) var(--간격-묶음);background:var(--회색-1);font-weight:var(--굵기-600)}
.kb td{min-width:var(--크기-120);padding:var(--간격-칸여백) var(--간격-묶음)}
.kb td.over{background:var(--강조-연한바탕)}
.kb-c{display:flex;flex-wrap:wrap;align-content:flex-start;gap:var(--간격-기본);min-height:var(--크기-160)}
.kb-k{width:var(--크기-96);cursor:pointer;user-select:none;border-radius:var(--모서리-4)}
.kb-k[draggable="true"]{cursor:grab}
.kb-k.drag,.kb-k.dm{opacity:.4}
/* 움직임: 집을 수 있는 표지는 올리면 살짝 뜨고 · 놓일 자리와 방금 놓은 표지는 작게 나타남 · 칸 바탕은 부드럽게(대표 261226) */
.kb td{transition:background var(--시간-빠름)}
.kb-k{transition:opacity var(--시간-빠름)}
.kb-k[draggable="true"] .kb-v{transition:transform var(--시간-빠름) var(--시간-곡선)}
.kb-k[draggable="true"]:hover .kb-v{transform:translateY(calc(var(--크기-1) * -2))}
.kb-k.drag .kb-v{transform:scale(.96)}
.kb-g,.kb-k.in{animation:kb-in var(--시간-서랍) var(--시간-곡선)}
@keyframes kb-in{from{opacity:0;transform:scale(.85)}}
.kb-k.on .kb-v{outline:var(--선-선택);outline-offset:var(--크기-1)}
.kb-v{display:flex;align-items:flex-end;aspect-ratio:3/4;box-sizing:border-box;padding:var(--간격-기본);border-radius:var(--모서리-4);background:var(--bg,var(--회색-2));color:var(--ink,var(--회색-8));font-size:var(--글자-12);font-weight:var(--굵기-700);line-height:1.3;overflow:hidden;box-shadow:var(--그림자-작게)}
.kb-k.pic .kb-v{background-image:var(--img);background-size:cover;background-position:center}
.kb-k b{display:block;margin-top:var(--간격-붙임);font-size:var(--글자-12);font-weight:var(--굵기-500);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kb-k i{display:block;font-style:normal;font-size:var(--글자-11);color:var(--회색-6);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* 갤러리와 같은 설정(대표 261226): 크기 작게 · 보통 · 크게 = 세로형 96 · 120 · 160, 가로형 120 · 160 · 200 · 표지 비율 · 제목 자리(표지 아래 | 표지 위) */
.kb.m :is(.kb-k,.kb-g,.kb-p){width:var(--크기-120)}
.kb.l :is(.kb-k,.kb-g,.kb-p){width:var(--크기-160)}
.kb.wide :is(.kb-k,.kb-g,.kb-p){width:var(--크기-120)}
.kb.wide.m :is(.kb-k,.kb-g,.kb-p){width:var(--크기-160)}
.kb.wide.l :is(.kb-k,.kb-g,.kb-p){width:var(--크기-200)}
.kb.wide :is(.kb-v,.kb-g,.kb-p){aspect-ratio:16/9}
.kb.ov .kb-k.pic .kb-v{background-image:var(--그늘-사진-아래),var(--img);color:var(--회색-1)}
.kb.ov .kb-v{word-break:keep-all;overflow-wrap:anywhere}
.kb.ov .kb-k b{display:none}
/* 표지 위 배지(왼쪽 위 · 오른쪽 위) — 갤러리와 같은 자리 */
.kb-v{position:relative}
.kb-b{position:absolute;top:var(--간격-붙임);max-width:45%;padding:0 var(--간격-붙임);border-radius:var(--모서리-4);background:var(--회색-1);font-size:var(--글자-11);font-weight:var(--굵기-500);color:var(--회색-9);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kb-b.tl{left:var(--간격-붙임)}
.kb-b.tr{right:var(--간격-붙임)}
/* 끄는 동안 놓일 자리 */
.kb-g{width:var(--크기-96);aspect-ratio:3/4;box-sizing:border-box;border:var(--선-점선);border-radius:var(--모서리-4);pointer-events:none}
.kb-n{padding:var(--간격-틀);color:var(--회색-6)}
/* 열마다 따로 세운 2단 묶음 */
.kb-col{display:flex;flex-direction:column;gap:var(--간격-묶음);min-height:var(--크기-160)}
.kb-s .kb-c{min-height:0}
.kb-sh{padding-bottom:var(--간격-기본);font-size:var(--글자-12);font-weight:var(--굵기-600);color:var(--회색-8);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;width:0;min-width:100%;box-sizing:border-box}   /* 묶음 이름은 한 줄(열 너비는 표지가 정함) — 열마다 줄 수가 달라 표지 높이가 어긋나지 않게(대표 261226) */
.kb-s.over,.kb-col.over{background:var(--강조-연한바탕)}
.kb .kb-a{position:relative;min-width:var(--크기-120);font-weight:var(--굵기-500);color:var(--회색-6);cursor:pointer;white-space:nowrap}
.kb .kb-a:hover,.kb .kb-a:focus-visible{color:var(--강조);outline:none}
/* 줄 띠 이름을 적는 동안에도 다른 줄과 같은 높이 — 안 적으면 그만둠(대표 261226) */
.kb .kb-a[data-on][data-more="y"]{height:calc(var(--크기-160) + var(--간격-칸여백) * 2)}
.kb tbody th[data-on] .in-t{height:var(--크기-44)}
/* 열 이름을 적는 동안에도 그 열이 다른 열처럼 — 줄 사이 선이 이어짐 */
.kb thead .kb-a[data-on][data-more="x"],.kb table:has(.kb-a[data-on][data-more="x"]) tbody tr:not(:last-child) .kb-e{border-bottom:var(--선-구분)}
.kb th[data-on] .in-t{padding:0 var(--간격-칸여백);box-shadow:none;background:var(--회색-1);font-weight:var(--굵기-600);color:var(--회색-9)}
/* 열 머리 · 첫 열 고정(대표 261226): 보드가 제 틀 안에서 위아래 · 좌우로 굴러야 머리가 붙음 — 틀은 남은 높이만큼 */
.kb-w{display:flex;flex-direction:column;gap:var(--간격-틀);min-width:0;flex:1 1 auto;min-height:0;max-height:100%}
.kb thead th:first-child{left:0;z-index:var(--층-고정)}
.kb tbody th{z-index:var(--층-겹침)}
/* 빈 보드의 추가 단추 — 표 끝의 「+ 추가」와 같은 말 */
.kb-new{height:var(--크기-32);padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);background:transparent;color:var(--회색-6);font:inherit;font-size:var(--글자-13);cursor:pointer}
.kb-new:hover,.kb-new:focus-visible{color:var(--강조);outline:none}
/* 등록 중(대표 261226): 띠 한 줄 · 넣은 것은 진하게 — 안 넣은 것은 흐리게(.dm) */
.kb-pm{display:flex;align-items:center;gap:var(--간격-묶음);padding:var(--간격-기본) var(--간격-묶음);border-radius:var(--모서리-4);background:var(--강조-연한바탕);font-size:var(--글자-13);color:var(--회색-8)}
.kb-done{margin-left:auto;flex:none;white-space:nowrap;height:var(--크기-28);padding:0 var(--간격-묶음);border:0;border-radius:var(--모서리-4);background:var(--강조);color:var(--회색-1);font:inherit;font-weight:var(--굵기-600);cursor:pointer}
/* 넣을 자리(대표 261226): 칸에 올리면 표지 크기의 자리 표시가 서고 — 그것을 눌러야 넣을 것을 고르는 보조창이 열림(칸의 다른 빈 곳은 아무 일 없음) */
.kb-p{display:none;align-self:flex-start;align-items:center;justify-content:center;width:var(--크기-96);aspect-ratio:3/4;box-sizing:border-box;padding:0;border:var(--선-점선);border-radius:var(--모서리-4);background:transparent;color:var(--회색-6);font:inherit;cursor:pointer}
.kb td[data-kx]:hover:not(.over) .kb-p{display:flex}
.kb-p:hover,.kb-p:focus-visible{color:var(--강조);outline:none}
/* 보조창에 끼운 같은 목록의 갤러리: 경로 · 제목 줄 없이 탭 · 도구만, 표지는 좁은 자리에 맞게 작게(크기를 고르면 그대로) */
/* 보조창 본문의 둘레 여백을 되가져감 — 끼운 페이지가 제 여백을 따로 가져서 겹치면 안이 덜 차 보임(대표 261226) */
.kb-z{position:relative;height:calc(100% + var(--간격-틀) * 2);min-height:var(--크기-200);margin:calc(var(--간격-틀) * -1)}
.kb-z :is(.pg-path,.pg-title){display:none}
/* 표지 크기는 고정 — 보조창을 넓히면 칸 수만 늘어남(대표 261226) */
.kb-z .bd.gal:not(.kb-z):not(.kb) .bd-gr{grid-template-columns:repeat(auto-fill,var(--크기-120));justify-content:start}
.kb-z.over{background:var(--강조-연한바탕)}
`;
const tone = (t) => (t && t[0] ? ' style="--bg:var(--' + t[0] + ");--ink:var(--" + t[1] + ')"' : "");
const cardHtml = (o, row) => { const c = o.card(row), img = c.img ? ' style="--img:url(&quot;' + esc(encodeURI(c.img)) + '&quot;)"' : ""; return '<div class="kb-k' + (c.img ? " pic" : "") + (o.dim && o.dim(row) ? " dm" : "") + (o.just === row ? " in" : "") + '" data-id="' + esc(row) + '" draggable="' + !!o.drag + '"' + img + '><div class="kb-v"' + (c.img ? "" : tone(c.tone)) + ">" + ["tl", "tr"].map((k) => (c[k] ? '<span class="kb-b ' + k + '">' + esc(c[k]) + "</span>" : "")).join("") + (c.img && !o.over ? "" : esc(c.title)) + "</div><b>" + esc(c.title) + "</b>" + [c.sub].concat(c.ps || []).filter(Boolean).map((t) => "<i>" + esc(t) + "</i>").join("") + "</div>"; };
const outOf = (o) => { const P = new Map(o.rows.map((r) => [r, o.at(r)])); return { P, out: (r) => P.get(r).x === "" || (!!o.ys && P.get(r).y === "") }; };
export const kanbanNew = (word) => { style(kanbanCss); return '<button type="button" class="kb-new">+ ' + esc(word || "추가") + "</button>"; };
/* 등록 중 띠: 무엇을 하는 중인지 한 줄 + 끝내는 단추 */
export const kanbanPick = (word) => '<div class="kb-pm"><span>' + esc(word) + ' 중 · 표지를 누르면 넣고, 다시 누르면 뺍니다</span><button type="button" class="kb-done">완료</button></div>';
export function kanbanHtml(o) {
  style(kanbanCss); const M = o.more || {}, ax = (a, h) => (M[a] && h.id ? ' data-ax="' + a + '" data-k="' + esc(h.id) + '" tabindex="0"' : ""), plus = (a) => '<th class="kb-a" role="button" tabindex="0" data-more="' + a + '">+ ' + esc(M[a]) + "</th>";
  if (!o.xs.length && !M.x) return '<div class="kb-n">' + esc(o.none) + "</div>";
  const kb = '<div class="kb' + (o.size === "보통" ? " m" : o.size === "크게" ? " l" : "") + (o.ratio === "가로" ? " wide" : "") + (o.over ? " ov" : "") + '">'; const { P, out } = outOf(o), IN = o.rows.filter((r) => !out(r)), OUT = o.rows.filter(out), of = (x, y) => IN.filter((r) => P.get(r).x === x && (y === null || P.get(r).y === y)), n = (L) => "<small>" + L.length + "</small>";
  const ys = o.ys || [{ v: null, t: "" }], cell = (x, y) => '<td data-kx="' + esc(x) + '"' + (y === null ? "" : ' data-ky="' + esc(y) + '"') + '><div class="kb-c">' + of(x, y).map((r) => cardHtml(o, r)).join("") + (o.pick ? "" : '<button type="button" class="kb-p" aria-label="' + esc(o.tray || "") + '">+</button>') + "</div></td>";
  if (o.nest && o.ys) return '<div class="kb-w">' + kb + '<table><thead><tr>' + o.xs.map((x) => '<th scope="col">' + esc(x.t) + n(of(x.v, null)) + "</th>").join("") + "</tr></thead><tbody><tr>" +
    o.xs.map((x) => '<td><div class="kb-col" data-kx="' + esc(x.v) + '">' + o.ys.map((y) => [y, of(x.v, y.v)]).filter((p) => p[1].length).map(([y, L]) => '<div class="kb-s" data-kx="' + esc(x.v) + '" data-ky="' + esc(y.v) + '"><div class="kb-sh" title="' + esc(y.t) + '">' + esc(y.t) + n(L) + '</div><div class="kb-c">' + L.map((r) => cardHtml(o, r)).join("") + "</div></div>").join("") + "</div></td>").join("") + "</tr></tbody></table></div></div>";
  return '<div class="kb-w">' + kb + '<table><thead><tr>' + (o.ys ? '<th aria-label="' + esc(o.y + " \\ " + o.x) + '"></th>' : "") + o.xs.map((x) => '<th scope="col"' + ax("x", x) + ">" + esc(x.t) + n(of(x.v, null)) + "</th>").join("") + (M.x ? plus("x") : "") + "</tr></thead><tbody>" +
    ys.map((y) => "<tr>" + (o.ys ? '<th scope="row"' + ax("y", y) + ">" + esc(y.t) + n(IN.filter((r) => P.get(r).y === y.v)) + "</th>" : "") + o.xs.map((x) => cell(x.v, y.v)).join("") + (M.x ? '<td class="kb-e"></td>' : "") + "</tr>").join("") + (ys.length || (o.ys && M.y) ? "" : '<tr><td class="kb-n" colspan="' + (o.xs.length + 2) + '">' + esc(o.noY) + "</td></tr>") + (o.ys && M.y ? "<tr>" + plus("y") + '<td colspan="' + (o.xs.length + 1) + '"></td></tr>' : "") + "</tbody></table></div>" +
    "</div>";
}
/* 끌기: 카드를 집어 칸 위에 놓음. 놓는 곳이 제자리면 아무 일도 없음 */
export function kanbanDrag(box, o) {
  let id = null; const ALL = [box], zone = (e) => e.target.closest && e.target.closest("[data-kx]"), clear = () => ALL.forEach((b) => { b.querySelectorAll(".over").forEach((x) => x.classList.remove("over")); b.querySelectorAll(".kb-g").forEach((x) => x.remove()); });
  /* 놓은 표지가 놓은 곳에서 제자리로 날아감 — 다시 그려진 뒤의 그 칸에서 찾음(몇 장면 기다림) */
  const fly = (row, to, x, y, n = 30) => { if (to.x === "") return; const c = [...box.querySelectorAll(".kb-k")].find((k) => { const td = k.dataset.id === row && k.closest("[data-kx]"); return td && td.dataset.kx === to.x && (to.y == null || td.dataset.ky === to.y); });
    if (!c) { if (n) requestAnimationFrame(() => fly(row, to, x, y, n - 1)); return; } const r = c.getBoundingClientRect(); c.animate([{ transform: "translate(" + (x - r.left - r.width / 2) + "px," + (y - r.top - r.height / 2) + "px) scale(1.08)", opacity: 0.7 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" }); };
  const H = {
    dragstart(e) { const c = e.target.closest && e.target.closest(".kb-k,[data-row][draggable=true]"); if (!c || !o.can()) { e.preventDefault(); return; } id = c.dataset.id || c.dataset.row; c.classList.add("drag"); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", id); },
    dragover(e) { const z = id && zone(e); if (!z) return; e.preventDefault(); if (!z.classList.contains("over")) { clear(); z.classList.add("over"); const c = z.tagName === "TD" ? z.querySelector(".kb-c") : z.classList.contains("kb-s") ? z.querySelector(".kb-c") : null; if (c && !c.querySelector('.kb-k[data-id="' + CSS.escape(id) + '"]')) c.insertAdjacentHTML("beforeend", '<div class="kb-g"></div>'); } },
    drop(e) { const z = id && zone(e); if (!z) return; e.preventDefault(); const row = id, to = { x: z.dataset.kx, y: z.dataset.ky }; id = null; clear(); o.move(row, to); fly(row, to, e.clientX, e.clientY); },
    dragend() { id = null; clear(); ALL.forEach((b) => b.querySelectorAll(".drag").forEach((x) => x.classList.remove("drag"))); },
  };
  const on = (b) => Object.keys(H).forEach((k) => b.addEventListener(k, H[k])), off = (b) => { Object.keys(H).forEach((k) => b.removeEventListener(k, H[k])); ALL.splice(ALL.indexOf(b), 1); }; on(box);
  return { destroy: () => ALL.slice().forEach(off), add: (b) => { ALL.push(b); on(b); return () => off(b); } };
}
