// 틀의 뼈대 — 격자(학원 칸 · 상단바 · 사이드 메뉴 · 본문 · 채팅)와 좁은 폭 규칙. 부품 글을 받아 한 화면으로 묶는다.
//   layout({ side, nar, drawer, chatW, parts: { academy, topbar, sidebar, chat, bottombar, over } }) → 글
//   fit({ vw, wide, suser, chat, cuser }) → { nar, side(서브 메뉴 저절로 접힘), chat(채팅 저절로 접힘) }
// 원본: project/Full.dc.html ▼틀:위 104줄(격자) · ▼틀:본문 204~209줄(본문 · 하단바 자리) · ▼틀:css 21~22 · 34 · 69~80줄 · ▼틀:코드 frNar(845줄) · frFit(1050~1055줄)
// 좁은 꼴 서랍: class="drawer" 를 단 칸(학원 칸 · 사이드 칸)이 왼쪽에서 밀려 나온다 — 서랍 규칙은 여기 한 곳
// 본문 자리(.fr-body)는 비어 있다 — 화면 머리(제목 · 탭)와 보기(표 · 캘린더 …)는 메뉴 화면을 붙이는 판에서 이 자리에 놓는다.
import { css } from "../core/dom.js";
import { N } from "../values/values.js";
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
[data-root]{width:100%;max-width:var(--틀-최대폭);height:100vh;box-sizing:border-box;display:grid;grid-template-columns:var(--틀-사이드-펼침) minmax(0,1fr) var(--chat-w);grid-template-rows:var(--틀-상단) minmax(0,1fr);position:relative;background:var(--회색-1);color:var(--회색-9);font-family:var(--글꼴-기본);overflow:hidden;transition:grid-template-columns var(--시간-빠름) cubic-bezier(.2,.7,.3,1)}
[data-root][data-side="fold"]{grid-template-columns:var(--틀-사이드-접힘) minmax(0,1fr) var(--chat-w)}
[data-root][data-nar="1"]{grid-template-columns:0 minmax(0,1fr) 0}
@media (prefers-reduced-motion:reduce){[data-root]{transition:none}}
.fr-wrap{grid-column:2;grid-row:2;min-width:0;min-height:0;display:flex}
.fr-main{position:relative;flex:1;min-width:0;display:flex;flex-direction:column;padding:var(--간격-묶음) var(--간격-틀) 0;gap:var(--간격-묶음)}
.fr-body{flex:1;min-height:0}
.fr-main .bb{margin:calc(var(--간격-묶음) * -1) calc(var(--간격-틀) * -1) 0}
[data-root][data-nar="1"] .drawer{position:fixed;left:0;width:min(88vw,var(--크기-320));z-index:var(--층-서랍);transform:translateX(-100%);visibility:hidden;transition:transform var(--시간-서랍) ease,visibility 0s linear var(--시간-서랍)}
[data-root][data-nar="1"][data-drawer="1"] .drawer{transform:none;visibility:visible;transition:transform var(--시간-서랍) ease,visibility 0s}
[data-root][data-nar="1"] .ac{top:0;height:var(--틀-상단)}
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
export const layout = (o) => '<div data-root="1" data-side="' + (o.side ? "open" : "fold") + '" data-chat="' + (o.chat ? "open" : "fold") + '" data-nar="' + (o.nar ? "1" : "0") + '" data-drawer="' + (o.drawer ? "1" : "0") + '" style="--chat-w:' + o.chatW + 'px">' +
  o.parts.academy + o.parts.topbar + o.parts.sidebar +
  '<div class="fr-wrap"><main class="fr-main"><div class="fr-body" data-part="본문 자리"></div>' + o.parts.bottombar + "</main></div>" +
  o.parts.chat + o.parts.over + "</div>";
