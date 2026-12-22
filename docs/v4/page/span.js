// 기간 전환 — ‹ 기간 › 오늘. 탭이 없는 날짜 메뉴에서 탭 줄 왼쪽(탭 자리)에 놓인다.
//   spanNav({ label 지금 기간, unit day · week · month }) → 글 · 눌림 이름(data-pg): span(data-d = -1 앞 · 1 다음 · 0 오늘)
// 원본: tools/menus/parts/title-row.html data-pernav(단추 32 · 글 가운데 굵게 · 오늘 단추) · 자리 = 서버 저장소 docs/결정/화면/머리줄-본문전환.md
import { css, esc } from "../core/dom.js?v=b60fa7ef";
import { icon } from "../icons/icon.js?v=b60fa7ef";
export const spanCss = css`
.pd{flex:none;margin-left:calc(var(--간격-기본) * -1);display:flex;align-items:center;gap:var(--간격-붙임);padding-bottom:var(--간격-6)}
.pd-t{min-width:var(--크기-120);padding:0 var(--간격-기본);text-align:center;font-size:var(--글자-14);font-weight:var(--굵기-700);white-space:nowrap}
.pd .pg-pb{color:var(--회색-8)}
.pd .pg-pb:hover{background:var(--회색-2)}
.pl>.pd{padding:0;margin:0 var(--간격-기본) 0 0}
.pd .st-b{background:var(--회색-1);font-size:var(--글자-13)}
`;
const NAME = { day: ["전날", "다음 날"], week: ["지난주", "다음 주"], month: ["지난달", "다음 달"] };
const step = (d, tip) => '<button type="button" class="pg-pb" data-pg="span" data-d="' + d + '" aria-label="' + tip + '" title="' + tip + '">' + icon(d < 0 ? "left" : "right", 18, 2) + "</button>";
export const spanNav = (o) => '<div class="pd" role="group" aria-label="기간" data-part="기간 전환">' + step(-1, NAME[o.unit][0]) + '<span class="pd-t" aria-live="polite">' + esc(o.label) + "</span>" + step(1, NAME[o.unit][1]) + '<button type="button" class="st-b" data-pg="span" data-d="0">오늘</button></div>';
