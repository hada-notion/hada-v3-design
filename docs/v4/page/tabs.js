// 탭 줄 — 탭 이름 + 탭 아이콘(보조창은 아이콘도 없음) + 메뉴 위 탭에만 숫자. tabs({ tabs [{ label, icon?, num? 줄 수(0은 흐리게) }], cur }) → 글 · 눌림 이름(data-pg): tab(data-i)
// 원본: tools/menus/parts/title-row.html 보기 탭(role=tablist — 높이 44 · 사이 4 · 아이콘 16 · 고른 탭 굵게 + 아래 2 굵기 강조 줄) · 숫자 = 서버 저장소 docs/결정/화면/탭-숫자-없음.md
import { css, esc } from "../core/dom.js?v=c144a2f2";
import { icon } from "../icons/icon.js?v=c144a2f2";
export const tabsCss = css`
.pt{position:relative;display:flex;gap:var(--간격-붙임);min-width:0;overflow:hidden}
.pt-b{position:relative;flex:none;height:var(--크기-44);box-sizing:border-box;margin:0 0 calc(var(--선-1) * -1);padding:0 var(--간격-칸여백);border:0;border-bottom:var(--선-굵게) solid transparent;background:transparent;display:flex;align-items:center;gap:var(--간격-기본);font-family:inherit;font-size:var(--글자-14);font-weight:var(--굵기-500);color:var(--회색-6);white-space:nowrap;cursor:pointer}
.pt-b[aria-selected="true"]{font-weight:var(--굵기-700);color:var(--회색-9)}
.pt-b[aria-selected="true"]::after{content:"";position:absolute;left:0;right:0;bottom:calc(var(--선-1) - var(--선-굵게));height:var(--선-굵게);background:var(--강조)}
.pt-n{font-size:var(--글자-12);font-weight:var(--굵기-500);color:var(--회색-6)}
.pt-n.zero{color:var(--회색-4)}
/* 도구 줄이 다음 줄로 넘어갈 만큼 좁으면 고른 탭 하나만 남기고 누르면 나머지가 펼쳐짐(대표 261224) — 접을지는 페이지가 재서 머리에 one 을 붙임 */
.pt-dn{display:none}
.one .pg-row>.pt>.pt-b:not([aria-selected="true"]){display:none}
.one .pg-row>.pt .pt-dn{display:flex;color:var(--회색-6)}
.one .pg-row>.pt>.pt-b{height:var(--크기-36);margin:0 0 var(--간격-붙임);border:var(--선-테두리);border-radius:var(--모서리-4)}   /* 접힌 탭은 누르는 단추로 보이게 */
.one .pg-row>.pt>.pt-b::after{display:none}
.one .pg-row>.pt>.pt-b:hover{background:var(--회색-2)}
[data-vw="phone"] .pt-b{padding:0 var(--간격-붙임);gap:var(--간격-붙임)}   /* 휴대폰: 탭 다섯이 한 폭에 — 아이콘만 뺌 */
[data-vw="phone"] .pt-b>svg{display:none}
`;
const num = (n) => (n == null ? "" : '<span class="pt-n' + (n ? "" : " zero") + '">' + n.toLocaleString("ko-KR") + "</span>");
export const tabs = (o) => '<div class="pt" role="tablist" aria-label="보기 탭">' + o.tabs.map((t, i) => '<button type="button" class="pt-b" role="tab" data-pg="tab" data-i="' + i + '" aria-selected="' + (i === o.cur ? "true" : "false") + '">' + (t.icon ? icon(t.icon, 16, 2) : "") + esc(t.label) + num(t.num) + '<span class="pt-dn" aria-hidden="true">' + icon("down", 14, 2) + "</span></button>").join("") + "</div>";
