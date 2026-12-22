// 알림 띠(토스트) — 화면 아래 가운데에 한 줄. toast(글, 되돌리는 함수, 누르는 글) → { again(), rest() 앞 글과 [되돌리기]를 빼고 누르는 글만 남김, close() }. 3초 뒤 사라짐 · 되돌리는 함수가 있으면 [되돌리기] 단추가 붙고 5초
//   누르는 글 = { text() → 글(다 끝났으면 ""), go() 누르면 할 일 }: 글이 남아 있는 동안 저절로 사라지지 않고, 닫거나 again() 때 글이 비면 사라짐(결과 한 줄의 '고칠 칸 4개')
// 원본: 띠 모양 = tools/menus/parts/core/02-markup.txt 560줄(알림 띠 ntOn) · 띠의 자리 · 떠오름 = tools/build-app.cjs TOAST_CSS · 속 글 = tools/app/gate-parts.js GP.toast
import { css, esc, style } from "../core/dom.js?v=e8fa373f";
import { icon } from "../icons/icon.js?v=e8fa373f";
const toastCss = css`
.toast{position:fixed;left:50%;bottom:var(--간격-28);z-index:var(--층-알림);transform:translate(-50%,var(--간격-칸여백));display:flex;align-items:center;gap:var(--간격-칸여백);height:var(--크기-40);box-sizing:border-box;padding:0 var(--간격-기본) 0 var(--간격-묶음);border-radius:var(--모서리-기본);background:var(--회색-9);color:var(--회색-1);font-size:var(--글자꼴-본문-크기);font-weight:var(--글자꼴-본문-굵기);font-family:var(--글꼴-기본);white-space:nowrap;opacity:0;pointer-events:none;transition:opacity var(--시간-보통),transform var(--시간-보통)}
.toast>span{padding-right:var(--간격-칸여백)}
.toast-b{height:var(--크기-28);padding:0 var(--간격-칸여백);border:0;border-radius:var(--모서리-기본);background:var(--판위-상자바탕);color:var(--회색-1);font-family:inherit;font-size:var(--글자꼴-본문-강조-크기);font-weight:var(--글자꼴-본문-강조-굵기);cursor:pointer}
.toast-x{padding:0 var(--간격-6);display:flex;align-items:center}
.toast-l{padding:0;border:0;background:none;color:inherit;font:inherit;text-decoration:underline;cursor:pointer}
.toast.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
`;
/* now = 지금 떠 있는 띠 · stay = 남아 있어야 하는 띠(그 사이 다른 알림이 떴다 사라지면 다시 보임) */
let el = null, tm = null, now = null, stay = null;
const btn = (cls, text, label) => '<button type="button" class="' + cls + '"' + (label ? ' aria-label="' + label + '"' : "") + ">" + text + "</button>";
function hide() { clearTimeout(tm); now = null; el.classList.remove("on"); }
function show(x) {
  style(toastCss);
  if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
  const link = x.link ? x.link.text() : ""; now = x; clearTimeout(tm);
  el.innerHTML = "<span>" + esc(x.msg) + (link ? (x.msg ? " · " : "") + btn("toast-l", esc(link)) : "") + "</span>" + (x.undo ? btn("toast-b", "되돌리기") : "") + (x === stay ? btn("toast-b toast-x", icon("x", 16, 2), "알림 닫기") : "");
  const at = (cls, fn) => { const b = el.querySelector(cls); if (b) b.onclick = fn; };
  at(".toast-l", () => x.link.go()); at(".toast-b", () => { if (x !== stay) x.end(); x.undo(); }); at(".toast-x", x.end);
  el.classList.add("on"); if (x !== stay) tm = setTimeout(() => (stay ? show(stay) : hide()), x.undo ? 5000 : 3000);
}
export function toast(msg, undo, link) {
  const x = { msg, undo, link, end() { if (stay === x) stay = null; if (now === x) hide(); } };
  if (link && link.text()) stay = x; show(x);
  return { close: x.end, rest() { if (stay !== x) return; Object.assign(x, { msg: "", undo: null }); if (now === x) show(x); }, again() { if (stay !== x) return; const t = link.text(); if (!t) x.end(); else if (now === x) el.querySelector(".toast-l").textContent = t; } };
}
