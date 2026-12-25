// 지금 접속한 사람 — 상단바의 겹친 얼굴 단추와 누르면 나오는 목록. 나 혼자면 단추가 없다.
//   onlineBtn(사람들, open) · onlineMenu(사람들) → 글 · 사람 = server/online.mjs list()
//   눌림 이름(data-act): online(단추) · onlinex(닫기 바탕)
// 원본: project/Full.dc.html ▼틀:위 118줄(작업 중 단추) · 348~358줄(그 창) · frOnline
import { css, esc } from "../core/dom.js?v=8aa6d65f";
import { avatar } from "../icons/avatar.js?v=8aa6d65f";
import { shut, box } from "./popover.js?v=8aa6d65f";
export const onlineCss = css`
.on-b{flex:none;height:var(--크기-36);display:flex;align-items:center;padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);background:transparent;cursor:pointer}
.on-b:hover,.on-b[aria-expanded="true"]{background:var(--회색-2)}
.on-b .av,.on-n{box-sizing:content-box;border:var(--간격-2) solid var(--회색-1);margin-left:calc(-1 * var(--간격-6))}
.on-b>:first-child{margin-left:0}
.on-n{height:var(--크기-22);min-width:var(--크기-22);display:flex;align-items:center;justify-content:center;border-radius:var(--모서리-원);background:var(--회색-2);color:var(--회색-7);font-size:var(--글자-12);font-weight:var(--굵기-600)}
.on-n.all{display:none}
[data-vw="phone"] .on-b{padding:0 var(--간격-붙임)}
[data-vw="phone"] .on-b>:not(.all){display:none}
[data-vw="phone"] .on-n.all{display:flex;margin:0}
.on-menu{right:var(--간격-묶음);top:var(--틀-상단);width:var(--크기-300);max-height:calc(100vh / var(--hz,1) - var(--틀-상단) - var(--간격-틀));overflow:auto;color:var(--회색-9)}
.on-h{padding:var(--간격-기본) var(--간격-칸여백);font-size:var(--글자꼴-세부설명-강조-크기);font-weight:var(--글자꼴-세부설명-강조-굵기);color:var(--회색-6)}
.on-r{display:flex;align-items:center;gap:var(--간격-칸여백);padding:var(--간격-기본) var(--간격-칸여백);font-size:var(--글자꼴-본문-크기)}
.on-r>span:nth-child(2){flex:1;min-width:0;line-height:1.4}
.on-r small{display:block;font-size:var(--글자꼴-세부설명-크기);color:var(--회색-6)}
.on-r em{flex:none;font-style:normal;font-size:var(--글자꼴-세부설명-크기);color:var(--강조)}
`;
const SHOW = 3, others = (L) => L.filter((p) => !p.me);
export function onlineBtn(L, open) {
  const O = others(L); if (!O.length) return "";
  return '<button type="button" class="on-b" data-part="접속한 사람" data-act="online" aria-haspopup="menu" aria-expanded="' + !!open + '" aria-label="지금 접속한 사람 ' + O.length + '명" title="지금 접속한 사람">' + O.slice(0, SHOW).map((p) => avatar(p.name, true)).join("") + (O.length > SHOW ? '<span class="on-n">+' + (O.length - SHOW) + "</span>" : "") + '<span class="on-n all">' + O.length + "</span></button>";
}
export function onlineMenu(L) {
  if (!others(L).length) return ""; const mine = (L.find((p) => p.me) || {}).menu;
  return shut("onlinex") + box("지금 접속한 사람", '<div class="on-h">지금 접속 · ' + L.length + "명</div>" + L.map((p) => '<div class="on-r">' + avatar(p.name, true) + "<span>" + esc(p.name) + (p.me ? " (나)" : "") + "<small>" + esc([p.role, p.where].filter(Boolean).join(" · ")) + "</small></span>" + (!p.me && p.menu && p.menu === mine ? "<em>같은 화면</em>" : "") + "</div>").join(""), "on-menu", "접속한 사람 목록");
}
