// 알림 띠(토스트) — 화면 아래 가운데에 한 줄. toast(글, 되돌리는 함수) 로 부른다(3초 뒤 사라짐). 되돌리는 함수가 있으면 [되돌리기] 단추가 붙고 5초 떠 있다.
// 원본: 띠 모양 = tools/menus/parts/core/02-markup.txt 560줄(알림 띠 ntOn) · 띠의 자리 · 떠오름 = tools/build-app.cjs TOAST_CSS · 속 글 = tools/app/gate-parts.js GP.toast
import { css, esc, style } from "../core/dom.js?v=4de473e8";
const toastCss = css`
.toast{position:fixed;left:50%;bottom:var(--간격-28);z-index:var(--층-알림);transform:translate(-50%,var(--간격-칸여백));display:flex;align-items:center;gap:var(--간격-칸여백);height:var(--크기-40);box-sizing:border-box;padding:0 var(--간격-기본) 0 var(--간격-묶음);border-radius:var(--모서리-기본);background:var(--회색-9);color:var(--회색-1);font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);font-family:var(--글꼴-기본);white-space:nowrap;opacity:0;pointer-events:none;transition:opacity var(--시간-보통),transform var(--시간-보통)}
.toast>span{padding-right:var(--간격-칸여백)}
.toast-b{height:var(--크기-28);padding:0 var(--간격-칸여백);border:0;border-radius:var(--모서리-기본);background:var(--판위-상자바탕);color:var(--회색-1);font-family:inherit;font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기);cursor:pointer}
.toast.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
`;
let el = null, tm = null;
export function toast(msg, undo) {
  style(toastCss);
  if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
  el.innerHTML = "<span>" + esc(msg) + "</span>" + (undo ? '<button type="button" class="toast-b">되돌리기</button>' : "");
  if (undo) el.lastChild.onclick = () => { el.classList.remove("on"); undo(); };
  el.classList.add("on"); clearTimeout(tm); tm = setTimeout(() => el.classList.remove("on"), undo ? 5000 : 3000);
}
