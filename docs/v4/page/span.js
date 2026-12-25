// 기간 전환 — ‹ 기간 › 오늘. 탭이 없는 날짜 메뉴에서 탭 줄 왼쪽(탭 자리)에 놓인다.
//   spanNav({ label 지금 기간, unit day · week · month · year · weeks(여러 주), seg 보기 고르기 { list [[값, 이름]], cur }(캘린더 메뉴만) }) → 글 · 눌림 이름(data-pg): span(data-d = -1 앞 · 1 다음 · 0 오늘) · spanpick(기간 글 — 날짜 고르기) · seg(data-k = 보기 이름)
// 원본: tools/menus/parts/title-row.html data-pernav(단추 32 · 글 가운데 굵게 · 오늘 단추) · 자리 = 서버 저장소 docs/결정/화면/머리줄-본문전환.md
import { css, esc } from "../core/dom.js?v=19bb1c68";
import { icon } from "../icons/icon.js?v=19bb1c68";
import { seg, segCss } from "./seg.js?v=19bb1c68";
export const spanCss = segCss + css`
.pd{flex:none;margin-left:calc(var(--간격-기본) * -1);display:flex;align-items:center;gap:var(--간격-붙임);padding-bottom:var(--간격-붙임)}
.pd-t{min-width:var(--크기-160);height:var(--크기-36);padding:0 var(--간격-칸여백);border:0;border-radius:var(--모서리-4);background:transparent;font-family:inherit;text-align:center;font-size:var(--글자-16);font-weight:var(--굵기-700);color:var(--회색-9);white-space:nowrap;cursor:pointer}
[data-vw="phone"] .pd{gap:0}
[data-vw="phone"] .pd-t{min-width:var(--크기-120);padding:0;font-size:var(--글자-14)}
[data-vw="phone"] .pd .pg-pb{width:var(--크기-32)}
.pd .pg-pb{width:var(--크기-36);height:var(--크기-36);color:var(--회색-8)}
.pl>.pd{padding:0;margin:0 var(--간격-기본) 0 0}
.pl>.sg{margin-right:var(--간격-기본)}
.pl:has(>.pd){flex-shrink:0}
@container (width < 72em){.pd:has(~.pl .pl-c~.pl-c~.pl-c) .pd-t{min-width:0;padding:0}.pd:has(~.pl .pl-c~.pl-c~.pl-c) .st-b{padding:0 var(--간격-기본)}}   /* 칩이 많은 줄은 날짜 여백을 줄여 자리를 냄 */
.pd>.sg{margin-left:var(--간격-붙임)}
.pd .st-b{margin-left:var(--간격-붙임);font-size:var(--글자-14);font-weight:var(--굵기-600)}
`;
const NAME = { day: ["전날", "다음 날"], week: ["지난주", "다음 주"], month: ["지난달", "다음 달"], weeks: ["앞 기간", "다음 기간"], year: ["지난해", "다음 해"] };
const step = (d, tip) => '<button type="button" class="pg-pb" data-pg="span" data-d="' + d + '" aria-label="' + tip + '" title="' + tip + '">' + icon(d < 0 ? "left" : "right", 20, 1.8) + "</button>";
export const spanNav = (o) => '<div class="pd" role="group" aria-label="기간" data-part="기간 전환">' + step(-1, NAME[o.unit][0]) + '<button type="button" class="pd-t" data-pg="spanpick" aria-haspopup="dialog" title="날짜 고르기"><span aria-live="polite">' + esc(o.label) + "</span></button>" + step(1, NAME[o.unit][1]) + '<button type="button" class="st-b" data-pg="span" data-d="0">오늘</button>' + (o.seg ? seg({ label: "보기", list: o.seg.list, cur: o.seg.cur, act: 'data-pg="seg"' }) : "") + "</div>";
