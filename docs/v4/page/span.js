// 기간 전환 — ‹ 기간 › 오늘. 탭이 없는 날짜 메뉴에서 탭 줄 왼쪽(탭 자리)에 놓인다.
//   spanNav({ label 지금 기간, unit day · week · month · weeks(여러 주), seg 보기 고르기 { list [이름], cur }(캘린더 메뉴만) }) → 글 · 눌림 이름(data-pg): span(data-d = -1 앞 · 1 다음 · 0 오늘) · seg(data-k = 보기 이름)
// 원본: tools/menus/parts/title-row.html data-pernav(단추 32 · 글 가운데 굵게 · 오늘 단추) · 자리 = 서버 저장소 docs/결정/화면/머리줄-본문전환.md
import { css, esc } from "../core/dom.js?v=6bac2526";
import { icon } from "../icons/icon.js?v=6bac2526";
export const spanCss = css`
.pd{flex:none;margin-left:calc(var(--간격-기본) * -1);display:flex;align-items:center;gap:var(--간격-붙임);padding-bottom:var(--간격-6)}
.pd-t{min-width:var(--크기-120);padding:0 var(--간격-기본);text-align:center;font-size:var(--글자-14);font-weight:var(--굵기-700);white-space:nowrap}
.pd .pg-pb{color:var(--회색-8)}
.pd .pg-pb:hover{background:var(--회색-2)}
.pl>.pd{padding:0;margin:0 var(--간격-기본) 0 0}
.pd-s{display:flex;margin-left:var(--간격-붙임);border:var(--선-테두리);border-radius:var(--모서리-4);overflow:hidden}
.pd-s button{height:var(--크기-30);padding:0 var(--간격-칸여백);border:0;background:var(--회색-1);font-family:inherit;font-size:var(--글자-13);color:var(--회색-6);cursor:pointer}
.pd-s button+button{border-left:var(--선-테두리)}
.pd-s [aria-pressed="true"]{background:var(--강조-연한바탕);font-weight:var(--굵기-600);color:var(--강조)}
.pd .st-b{background:var(--회색-1);font-size:var(--글자-13)}
`;
const NAME = { day: ["전날", "다음 날"], week: ["지난주", "다음 주"], month: ["지난달", "다음 달"], weeks: ["앞 기간", "다음 기간"] };
const step = (d, tip) => '<button type="button" class="pg-pb" data-pg="span" data-d="' + d + '" aria-label="' + tip + '" title="' + tip + '">' + icon(d < 0 ? "left" : "right", 18, 2) + "</button>";
export const spanNav = (o) => '<div class="pd" role="group" aria-label="기간" data-part="기간 전환">' + step(-1, NAME[o.unit][0]) + '<span class="pd-t" aria-live="polite">' + esc(o.label) + "</span>" + step(1, NAME[o.unit][1]) + '<button type="button" class="st-b" data-pg="span" data-d="0">오늘</button>' + (o.seg ? '<div class="pd-s" role="group" aria-label="보기">' + o.seg.list.map((k) => '<button type="button" data-pg="seg" data-k="' + k + '" aria-pressed="' + (k === o.seg.cur) + '">' + k + "</button>").join("") + "</div>" : "") + "</div>";
