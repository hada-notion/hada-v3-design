// 회색 틀 묶음 — 보기 전환(주간 · 월간, 데이터베이스 · 대시보드). 고른 것만 흰 바탕 + 그림자(서버 저장소 docs/결정/화면/단추-크기와-종류.md)
//   seg({ label, list [[값, 이름]], cur 고른 값, act 눌림 이름(HTML 속성 — 예 data-pg="seg"), wide 폭을 고르게 다 씀 }) → 글(data-k = 값)
// 모양 원본: tools/parts/tpl/cal-bar.html 보기 묶음(틀 여백 2 · 안 28)
import { css, esc } from "../core/dom.js?v=1bb946b6";
export const segCss = css`
.sg{display:inline-flex;flex:none;align-items:center;gap:var(--간격-2);padding:var(--간격-2);border-radius:var(--모서리-4);background:var(--회색-2)}
.sg>button{height:var(--크기-28);min-width:var(--크기-40);padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);background:transparent;font-family:inherit;font-size:var(--글자-14);font-weight:var(--굵기-600);color:var(--회색-6);white-space:nowrap;cursor:pointer}
.sg>[aria-pressed="true"]{background:var(--회색-1);box-shadow:var(--그림자-작게);color:var(--회색-9)}
.sg.wide{display:flex}
.sg.wide>button{flex:1}
`;
export const seg = (o) => '<div class="sg' + (o.wide ? " wide" : "") + '" role="group" aria-label="' + esc(o.label) + '">' + o.list.map(([k, t]) => '<button type="button" ' + o.act + ' data-k="' + esc(k) + '" aria-pressed="' + (k === o.cur) + '">' + esc(t) + "</button>").join("") + "</div>";
