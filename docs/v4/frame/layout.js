// 틀의 뼈대 — 격자(학원 칸 · 상단바 · 사이드 메뉴 · 본문 · 채팅)와 좁은 폭 규칙. 부품 글을 받아 한 화면으로 묶는다.
//   layout() → 뼈대 글(부품 자리 · 본문 자리) — 한 번만 놓는다 · place(자리, { side, chat, nar, drawer, chatW, parts: { academy, topbar, sidebar, chat, bottombar, over } }) → 값과 부품 글을 제자리에
//   부품은 자리(.fr-slot)마다 따로 바뀐다 — 본문 자리(.fr-body)에 놓인 화면은 틀이 다시 그려져도 그대로 남는다(굴림 · 포커스 · 입력 중인 칸)
//   fit({ vw, wide, suser, chat, cuser }) → { nar, side(서브 메뉴 저절로 접힘), chat(채팅 저절로 접힘) }
// 원본: project/Full.dc.html ▼틀:위 104줄(격자) · ▼틀:본문 204~209줄(본문 · 하단바 자리) · ▼틀:css 21~22 · 34 · 69~80줄 · ▼틀:코드 frNar(845줄) · frFit(1050~1055줄)
// 좁은 꼴 서랍: class="drawer" 를 단 칸(학원 칸 · 사이드 칸)이 왼쪽에서 밀려 나온다 — 서랍 규칙은 여기 한 곳
// 본문 자리(.fr-body)에는 부르는 쪽(app.js)이 메뉴 화면을 놓는다. 본문 자리는 여백 없이 가득(머리 · 표의 여백은 화면 부품 몫 — 원본 화면 머리 · 표가 틀 가장자리까지 닿음)
import { css, put } from "../core/dom.js?v=70982e8b";
import { slideIn, slideOut } from "../core/move.js?v=70982e8b";
import { N } from "../values/values.js?v=70982e8b";
export const layoutCss = css`
html,body{margin:0;height:100%}
body{overflow-x:hidden;background:var(--회색-1)}
html,body,*{scrollbar-width:thin;scrollbar-color:transparent transparent}
*:hover{scrollbar-color:var(--회색-3) transparent}
*::-webkit-scrollbar{width:var(--크기-8);height:var(--크기-8);background:transparent}
*::-webkit-scrollbar-track,*::-webkit-scrollbar-corner{background:transparent}
*::-webkit-scrollbar-thumb{background:transparent;border-radius:var(--모서리-작은)}
*:hover::-webkit-scrollbar-thumb{background:var(--회색-3)}
button{font-family:inherit}
[data-root]{width:100%;max-width:var(--틀-최대폭);height:calc(100vh / var(--hz,1));box-sizing:border-box;display:grid;grid-template-columns:var(--틀-사이드-펼침) minmax(0,1fr) var(--chat-w);grid-template-rows:var(--틀-상단) minmax(0,1fr);position:relative;background:var(--회색-1);color:var(--회색-9);font-family:var(--글꼴-기본);overflow:hidden}
[data-root][data-side="fold"]{grid-template-columns:var(--틀-사이드-접힘) minmax(0,1fr) var(--chat-w)}
[data-root][data-nar="1"]{grid-template-columns:0 minmax(0,1fr) 0}
.fr-wrap{grid-column:2;grid-row:2;min-width:0;min-height:0;display:flex}
.fr-main{position:relative;flex:1;min-width:0;display:flex;flex-direction:column}
.fr-body{position:relative;flex:1;min-height:0}
.fr-view{position:absolute;inset:0}
.fr-slot{display:contents}
[data-root][data-nar="1"] .drawer{position:fixed;left:0;width:min(calc(88vw / var(--hz,1)),var(--크기-320));z-index:var(--층-서랍);transform:translateX(-100%);visibility:hidden;transition:transform var(--시간-서랍) var(--시간-곡선),visibility 0s linear var(--시간-서랍)}
[data-root][data-nar="1"][data-drawer="1"] .drawer{transform:none;visibility:visible;transition:transform var(--시간-서랍) var(--시간-곡선),visibility 0s}
[data-root][data-nar="1"] .ac{top:0;height:var(--틀-상단)}
[data-root][data-nar="1"] :is(.as,.ch-open){position:fixed;inset:0;width:auto;border-left:0;z-index:var(--층-시트)}   /* 좁은 꼴: 나란히 놓을 폭이 없는 보조창 · 채팅은 전체 화면 */
[data-root][data-nar="1"] .as-rs{display:none}
html[data-vw="phone"]{--간격-틀:var(--간격-묶음)}   /* 휴대폰: 양옆 여백을 한 곳에서 줄임 — 머리 · 표 · 달력 · 보조창이 같은 시작선 */
[data-root][data-nar="1"]{height:100dvh}   /* 휴대폰 주소 줄이 나오고 들어가도 맞게 */
@media (prefers-reduced-motion:reduce){[data-root][data-nar="1"] .drawer{transition:none}}
`;
// 좁은 꼴(휴대폰 폭)은 저절로 접힘 규칙을 안 씀 — 서랍 · 시트가 맡음. 넓은 꼴: 본문이 좁아지면 채팅을 아이콘 줄로, 그래도 좁으면 서브 메뉴를 접음(사용자가 직접 연 것은 그대로)
export function fit(s) {
  const W = Math.min(s.vw, N["틀-최대폭"]), o = { nar: W <= N["폭-폰-끝"], side: false, chat: false };
  if (o.nar) return o;
  const MIN = N["본문폭-좁은-끝"] + 1, side = s.wide ? N["틀-사이드-펼침"] : N["틀-사이드-접힘"];
  let chat = s.chat ? Math.min(s.cw, N["틀-채팅-펼침"]) : N["틀-채팅-접힘"];
  if (s.chat && !s.cuser && W - side - chat < MIN) { chat = N["틀-채팅-접힘"]; o.chat = true; }
  if (s.wide && !s.suser && W - side - chat < MIN) o.side = true;
  return o;
}
const SLOTS = ["academy", "topbar", "sidebar", "bottombar", "chat", "over"];
const slot = (k) => '<div class="fr-slot" data-slot="' + k + '"></div>';
export const layout = () => '<div data-root="1">' + slot("academy") + slot("topbar") + slot("sidebar") +
  '<div class="fr-wrap"><main class="fr-main"><div class="fr-body" data-part="본문 자리"></div>' + slot("bottombar") + "</main></div>" + slot("chat") + slot("over") + "</div>";
export function place(el, o) {
  const r = el.firstElementChild, d = r.dataset, side = o.side ? "open" : "fold", chat = o.chat ? "open" : "fold", nar = o.nar ? "1" : "0";
  /* 펴고 접을 때: 바탕은 바로 넓어지거나 좁아지고 칸만 밀려 나오거나 들어감(대표 261223 — 보조창과 같게). 좁은 꼴의 메뉴는 서랍이 맡음 */
  const same = d.nar === nar, chatMove = same && d.chat !== chat, sideMove = same && !o.nar && d.side !== side;
  if (chatMove && !o.chat) slideOut(r.querySelector(".ch-open"), r, "r");
  if (sideMove && !o.side) { slideOut(r.querySelector(".sd-sub"), r, "l"); slideOut(r.querySelector(".ac"), r, "w"); }
  d.side = side; d.chat = chat; d.nar = nar; d.drawer = o.drawer ? "1" : "0";
  r.style.setProperty("--chat-w", o.chatW + "px");
  SLOTS.forEach((k) => put(r.querySelector('[data-slot="' + k + '"]'), o.parts[k]));
  if (chatMove && o.chat) slideIn(r.querySelector(".ch-open"), "r");
  if (sideMove && o.side) { slideIn(r.querySelector(".sd-sub"), "l"); slideIn(r.querySelector(".ac"), "w"); }
}
