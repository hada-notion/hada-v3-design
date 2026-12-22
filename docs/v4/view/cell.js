// 표 칸의 닫힌 모습 한 곳 — 입력기가 보이는 꼴(inputs.js 의 cell)에 줄 아이콘 · 추정 값 · 칸 테두리를 얹어 표에 넘길 글(HTML)을 만든다. 표는 이 글을 그리기만 한다.
//   cellAlign(열 선언) → 표 열의 정렬(열 선언의 align 이 먼저, 없으면 입력기가 정한 것 — 숫자 · 금액 · 단위 = 오른쪽)
//   cellHtml(열 선언, 값, { text 글로 본 값, icon 줄 아이콘 { icon, tone }(이름 열에만), est 추정 값 글(있으면 값 대신 흐린 글 '…(추정)'), ok 저장됨 }) → 글(HTML) 또는 null(= 표가 글 그대로)
// 규칙: 서버 저장소 docs/기준/화면/상태.md 2장(추정 값 = 주황 점선 테두리 + 흐린 글 '(추정)' · 저장됨 = 초록 테두리) · docs/결정/화면/줄-아이콘.md
// 모양 원본: tools/parts/tpl/table-grid.html(이름 칸 = 아이콘 상자 + 간격-기본 + 이름) · tools/menus/parts/info-lib.js(ivDim 흐린 글 회색-5)
import { css, esc, style } from "../core/dom.js?v=a7788542";
import { ringCss, ring } from "../core/ring.js?v=a7788542";
import { rowIconCss, rowIcon } from "../icons/rowicon.js?v=a7788542";
import { inputOf } from "./inputs.js?v=a7788542";

export const cellCss = css`
.cl-lead{display:flex;align-items:center;gap:var(--간격-기본);min-width:0}
.cl-t{min-width:0;overflow:hidden;text-overflow:ellipsis}
.cl-dim{color:var(--회색-5)}
`;
export const EST = "(추정)";
export const cellAlign = (c) => { const I = inputOf(c); return c.align || (I.align ? I.align(c) : ""); };
export function cellHtml(c, v, x) {
  const I = inputOf(c), est = x.est || "";
  let h = I.cell ? I.cell(c, v) : null;
  if (!x.icon && !est && !x.ok) return h;
  [ringCss, rowIconCss, cellCss].forEach(style);
  if (est) h = '<span class="cl-t cl-dim">' + esc(est + EST) + "</span>";
  else { if (h == null) h = esc(x.text); if (!h.includes("<")) h = '<span class="cl-t">' + h + "</span>"; }
  if (x.icon) h = '<span class="cl-lead">' + rowIcon(x.icon) + h + "</span>";
  return h + (est || x.ok ? ring(est && "est", x.ok && "ok") : "");
}
