// 보드 보기 — 줄 목록을 '열(그룹화 1) × 줄 띠(그룹화 2)'의 칸에 카드로 놓고, 카드를 끌어 다른 칸에 놓으면 그 두 속성 값이 바뀐다. 어느 메뉴 · 어떤 속성인지 모른다.
//   kanbanHtml(o) → 글 · o = { xs [{ v 값, t 머리 글 }] 열, ys [{ v, t }] | null 줄 띠(없으면 한 줄), x · y 축 이름(머리 모서리), at(줄) → { x, y }, card(줄) → { title, sub, img 표지 주소, tone 표지가 없을 때의 색 이름 }, rows, dim(줄) 흐리게, none 열이 없을 때의 글, tray 아직 칸에 놓지 않은 줄(값이 빈 줄) 묶음의 이름, noY 줄 띠 값이 하나도 없을 때의 글 }
//   kanbanDrag(box, { can() 끌 수 있는가, move(줄, { x, y }) }) → { destroy } — 카드(data-id)를 칸(data-kx · data-ky)에 놓음
//   갤러리 묶음의 보기 하나(page/viewpop.js GROUPS) · 이음새는 view/plain.js(누름 = 보조창 · 방향키 · 줄 메뉴)
// 정한 것: 서버 저장소 docs/결정/화면/커리큘럼은-진행-라인.md(대표 261226 — 그룹화 1 = 열 · 그룹화 2 = 줄, 표지 카드, 끌어 놓기)
import { css, esc, style } from "../core/dom.js?v=309ca3db";

export const kanbanCss = css`
.kb{align-self:flex-start;max-width:100%;box-sizing:border-box;overflow:auto;border:var(--선-구분);border-radius:var(--모서리-4);font-family:var(--글꼴-기본);font-size:var(--글자-13);color:var(--회색-9)}
.kb table{border-collapse:separate;border-spacing:0}
.kb th,.kb td{border-right:var(--선-구분);border-bottom:var(--선-구분);vertical-align:top;text-align:left}
.kb tr>:last-child{border-right:0}
.kb tbody tr:last-child>*{border-bottom:0}
.kb thead th{position:sticky;top:0;z-index:var(--층-겹침);height:var(--크기-44);padding:0 var(--간격-칸여백);background:var(--회색-1);font-weight:var(--굵기-600);white-space:nowrap}
.kb-w small{margin-left:var(--간격-붙임);font-weight:var(--굵기-400);color:var(--회색-6)}
.kb tbody th{position:sticky;left:0;min-width:var(--크기-120);padding:var(--간격-칸여백);background:var(--바탕-종이);font-weight:var(--굵기-600)}
.kb td{min-width:var(--크기-220);padding:var(--간격-기본);background:var(--회색-1)}
.kb td.over{background:var(--강조-연한바탕)}
.kb-c{display:flex;flex-wrap:wrap;align-content:flex-start;gap:var(--간격-기본);min-height:var(--크기-160)}
.kb-k{width:var(--크기-96);cursor:pointer;user-select:none;border-radius:var(--모서리-4)}
.kb-k[draggable="true"]{cursor:grab}
.kb-k.drag,.kb-k.dm{opacity:.4}
.kb-k.on .kb-v{outline:var(--선-선택);outline-offset:var(--크기-1)}
.kb-v{display:flex;align-items:flex-end;height:var(--크기-130);box-sizing:border-box;padding:var(--간격-기본);border-radius:var(--모서리-4);background:var(--bg,var(--회색-2));color:var(--ink,var(--회색-8));font-size:var(--글자-12);font-weight:var(--굵기-700);line-height:1.3;overflow:hidden}
.kb-k.pic .kb-v{background-image:var(--img);background-size:cover;background-position:center}
.kb-k b{display:block;margin-top:var(--간격-붙임);font-size:var(--글자-12);font-weight:var(--굵기-500);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kb-k i{display:block;font-style:normal;font-size:var(--글자-11);color:var(--회색-6);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kb-n{padding:var(--간격-틀);color:var(--회색-6)}
.kb-w{display:flex;flex-direction:column;gap:var(--간격-틀);min-width:0}
.kb-t{padding:var(--간격-칸여백);border:var(--선-점선);border-radius:var(--모서리-4)}
.kb-t.over{background:var(--강조-연한바탕)}
.kb-t>strong{display:block;margin-bottom:var(--간격-기본);font-size:var(--글자-13);font-weight:var(--굵기-600)}
.kb-t .kb-c{min-height:var(--크기-56)}
`;
const tone = (t) => (t && t[0] ? ' style="--bg:var(--' + t[0] + ");--ink:var(--" + t[1] + ')"' : "");
const cardHtml = (o, row) => { const c = o.card(row), img = c.img ? ' style="--img:url(&quot;' + esc(encodeURI(c.img)) + '&quot;)"' : ""; return '<div class="kb-k' + (c.img ? " pic" : "") + (o.dim && o.dim(row) ? " dm" : "") + '" data-id="' + esc(row) + '" draggable="' + !!o.drag + '"' + img + '><div class="kb-v"' + (c.img ? "" : tone(c.tone)) + ">" + (c.img ? "" : esc(c.title)) + "</div><b>" + esc(c.title) + "</b>" + (c.sub ? "<i>" + esc(c.sub) + "</i>" : "") + "</div>"; };
export function kanbanHtml(o) {
  style(kanbanCss); if (!o.xs.length) return '<div class="kb-n">' + esc(o.none) + "</div>";
  const P = new Map(o.rows.map((r) => [r, o.at(r)])), out = (r) => P.get(r).x === "" || (!!o.ys && P.get(r).y === ""), IN = o.rows.filter((r) => !out(r)), OUT = o.rows.filter(out), of = (x, y) => IN.filter((r) => P.get(r).x === x && (y === null || P.get(r).y === y)), n = (L) => "<small>" + L.length + "</small>";
  const ys = o.ys || [{ v: null, t: "" }], cell = (x, y) => '<td data-kx="' + esc(x) + '"' + (y === null ? "" : ' data-ky="' + esc(y) + '"') + '><div class="kb-c">' + of(x, y).map((r) => cardHtml(o, r)).join("") + "</div></td>";
  return '<div class="kb-w"><div class="kb"><table><thead><tr>' + (o.ys ? "<th>" + esc(o.y + " \\ " + o.x) + "</th>" : "") + o.xs.map((x) => '<th scope="col">' + esc(x.t) + n(of(x.v, null)) + "</th>").join("") + "</tr></thead><tbody>" +
    ys.map((y) => "<tr>" + (o.ys ? '<th scope="row">' + esc(y.t) + n(IN.filter((r) => P.get(r).y === y.v)) + "</th>" : "") + o.xs.map((x) => cell(x.v, y.v)).join("") + "</tr>").join("") + (ys.length ? "" : '<tr><td class="kb-n" colspan="' + (o.xs.length + 1) + '">' + esc(o.noY) + "</td></tr>") + "</tbody></table></div>" +
    '<div class="kb-t" data-kx=""' + (o.ys ? ' data-ky=""' : "") + "><strong>" + esc(o.tray) + n(OUT) + '</strong><div class="kb-c">' + OUT.map((r) => cardHtml(o, r)).join("") + "</div></div></div>";
}
/* 끌기: 카드를 집어 칸 위에 놓음. 놓는 곳이 제자리면 아무 일도 없음 */
export function kanbanDrag(box, o) {
  let id = null; const zone = (e) => e.target.closest && e.target.closest("[data-kx]"), clear = () => box.querySelectorAll(".over").forEach((x) => x.classList.remove("over"));
  const H = {
    dragstart(e) { const c = e.target.closest && e.target.closest(".kb-k"); if (!c || !o.can()) { e.preventDefault(); return; } id = c.dataset.id; c.classList.add("drag"); e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", id); },
    dragover(e) { const z = id && zone(e); if (!z) return; e.preventDefault(); if (!z.classList.contains("over")) { clear(); z.classList.add("over"); } },
    drop(e) { const z = id && zone(e); if (!z) return; e.preventDefault(); const row = id; id = null; clear(); o.move(row, { x: z.dataset.kx, y: z.dataset.ky }); },
    dragend() { id = null; clear(); box.querySelectorAll(".kb-k.drag").forEach((x) => x.classList.remove("drag")); },
  };
  Object.keys(H).forEach((k) => box.addEventListener(k, H[k]));
  return { destroy: () => Object.keys(H).forEach((k) => box.removeEventListener(k, H[k])) };
}
