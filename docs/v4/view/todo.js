// 할 일 도우미 — 줄을 고르지 않은 보조창에 뜨는 '지금 손볼 것' 묶음. 어느 메뉴인지 모른다.
//   todoHtml([{ name, rows [{ id, t 첫 줄, s 둘째 줄 }] }]) → 글(줄 하나 = data-k). 빈 묶음은 뺌 · 모두 비면 그렇다고 적음
// 정한 것: 서버 저장소 docs/결정/화면/빈-보조창-도우미.md(대표 261221) — 묶음은 메뉴 구성의 todo, 줄을 누르면 그 줄의 보조창
import { css, esc, style } from "../core/dom.js?v=2bd8ca22";
import { listCss, rowHtml } from "./sub-list.js?v=2bd8ca22";
const todoCss = css`
.td-h{padding:var(--간격-칸여백) 0 var(--간격-기본);font-weight:var(--굵기-600);color:var(--강조)}
.td-h:first-child{padding-top:0}
.td-h i{padding-left:var(--간격-붙임);font-style:normal;font-weight:var(--굵기-400);color:var(--회색-6)}
`;
export function todoHtml(G) {
  style(listCss); style(todoCss); const L = G.filter((g) => g.rows.length);
  return L.length ? L.map((g) => '<div class="td-h">' + esc(g.name) + "<i>" + g.rows.length + '</i></div><div data-part="할 일 묶음">' + g.rows.map((x) => rowHtml(x.id, x)).join("") + "</div>").join("") : '<div class="sl-no">지금 손볼 것이 없습니다</div>';
}
