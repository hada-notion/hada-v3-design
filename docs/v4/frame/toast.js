// 알림 띠(토스트) — 화면 아래 가운데에 한 줄. toast(글) 로 부른다(3초 뒤 사라짐). 되돌리기 단추는 되돌릴 일이 생기는 화면을 붙일 때 원본에서 가져옴.
// 원본: 띠 모양 = tools/menus/parts/core/02-markup.txt 560줄(알림 띠 ntOn) · 띠의 자리 · 떠오름 = tools/build-app.cjs TOAST_CSS · 속 글 = tools/app/gate-parts.js GP.toast
import { css, esc, style } from "../core/dom.js?v=e97b1cc5";
const toastCss = css`
.toast{position:fixed;left:50%;bottom:var(--간격-28);z-index:var(--층-알림);transform:translate(-50%,var(--간격-칸여백));display:flex;align-items:center;gap:var(--간격-칸여백);height:var(--크기-40);box-sizing:border-box;padding:0 var(--간격-기본) 0 var(--간격-묶음);border-radius:var(--모서리-기본);background:var(--회색-9);color:var(--회색-1);font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);font-family:var(--글꼴-기본);white-space:nowrap;opacity:0;pointer-events:none;transition:opacity var(--시간-보통),transform var(--시간-보통)}
.toast>span{padding-right:var(--간격-칸여백)}
.toast.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
`;
let el = null, tm = null;
export function toast(msg) {
  style(toastCss);
  if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
  el.innerHTML = "<span>" + esc(msg) + "</span>";
  el.classList.add("on"); clearTimeout(tm); tm = setTimeout(() => el.classList.remove("on"), 3000);
}
