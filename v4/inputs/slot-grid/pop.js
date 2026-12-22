// 닫힌 모습 + 판 껍데기 — 값 한 줄(요약 글)을 보이다가 누르면 아래에 판을 띄운다. 시간 격자(⑧) · 주간 시각 틀(⑨)이 같이 쓴다.
//   popFace(host, o, cb) → { body, open(), close(), isOpen(), face(글, 경고 글), destroy() }
//     host = 자리가 주는 상자(position:relative). o = { label 이름, ph 빈 값 안내, ro(true | 못 고치는 까닭 글), kind 판 폭을 가르는 이름(모양은 부르는 쪽 css) }
//     cb(효과) = open(판이 열림 — 부르는 쪽이 body 를 그리고 초점을 잡음) · close(판이 닫힘) · notice{text}(못 고치는 칸을 누름)
//   판 자리는 자리가 --pop-x · --pop-y 로 건넬 수 있다(없으면 닫힌 모습 바로 아래 왼쪽 맞춤).
//   닫기: Esc · 판 밖 누름. 못 고침(ro)이면 자물쇠가 보이고 판이 열리지 않는다.
import { css, style, esc } from "../../core/dom.js";
import { icon } from "../../icons/icon.js";

export const popCss = css`
.in-pf{box-sizing:border-box;display:flex;align-items:center;gap:var(--간격-기본);width:100%;min-width:0;height:var(--크기-36);margin:0;border:0;padding:0 var(--간격-칸여백) 0 var(--간격-묶음);border-radius:var(--모서리-8);background:transparent;font:inherit;color:var(--회색-9);text-align:left;cursor:pointer;outline:none}
.in-pf:hover{background:var(--회색-2)}
.in-pf:focus-visible,.in-pf.on{background:var(--회색-1);box-shadow:inset 0 0 0 var(--선-굵게) var(--강조)}
.in-pf.ro{cursor:default;color:var(--회색-7)}
.in-pf.ro:hover{background:transparent}
.in-pf-t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.in-pf-t.ph{color:var(--회색-5)}
.in-pf-t.warn{color:var(--주황-7)}
.in-pf-i{flex:none;display:flex;color:var(--회색-5)}
.in-pf-pop{position:absolute;left:var(--pop-x,0);top:var(--pop-y,calc(100% + var(--간격-4)));z-index:var(--층-팝오버);box-sizing:border-box;max-width:calc(100vw - var(--간격-24));padding:var(--간격-12);border-radius:var(--모서리-12);background:var(--회색-1);box-shadow:var(--그림자-팝오버)}
.in-pf-pop[hidden]{display:none}
`;

export function popFace(host, o, cb) {
  style(popCss);
  o = o || {};
  const ro = !!o.ro, why = typeof o.ro === "string" ? o.ro : "";
  const btn = document.createElement("button"), body = document.createElement("div");
  btn.type = "button"; btn.className = "in-pf" + (ro ? " ro" : ""); btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-expanded", "false");
  if (ro) btn.setAttribute("aria-readonly", "true");
  body.className = "in-pf-pop " + (o.kind || ""); body.hidden = true; body.setAttribute("role", "dialog"); if (o.label) body.setAttribute("aria-label", o.label);
  host.appendChild(btn); host.appendChild(body);
  let dead = false;
  const isOpen = () => !body.hidden;
  function face(text, warn) {
    btn.innerHTML = '<span class="in-pf-t' + (text ? (warn ? " warn" : "") : " ph") + '">' + esc(text || o.ph || "") + "</span>" + (ro ? '<span class="in-pf-i">' + icon("lock", 14) + "</span>" : "");
    btn.setAttribute("aria-label", (o.label ? o.label + " " : "") + (text || "비어 있음") + (warn ? " — " + warn : "")); btn.title = warn || "";
  }
  function open() { if (dead || ro || isOpen()) return; body.hidden = false; btn.classList.add("on"); btn.setAttribute("aria-expanded", "true"); cb({ t: "open" }); }
  function close(back) { if (dead || !isOpen()) return; body.hidden = true; btn.classList.remove("on"); btn.setAttribute("aria-expanded", "false"); if (back) btn.focus({ preventScroll: true }); cb({ t: "close" }); }
  const onBtn = () => { if (ro) { if (why) cb({ t: "notice", text: why }); return; } if (isOpen()) close(true); else open(); };
  const onKey = (e) => { if (e.key === "Escape" && isOpen()) { e.preventDefault(); e.stopPropagation(); close(true); } else if (isOpen()) e.stopPropagation(); };   /* 판이 열려 있는 동안의 키는 바깥(표 키 처리 등)으로 안 나감 */
  const onOut = (e) => { if (isOpen() && !host.contains(e.target)) close(false); };
  btn.addEventListener("click", onBtn); host.addEventListener("keydown", onKey); document.addEventListener("mousedown", onOut, true);
  face("");
  return { body, open, close, isOpen, face,
    destroy() { if (dead) return; dead = true; btn.removeEventListener("click", onBtn); host.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onOut, true); btn.remove(); body.remove(); } };
}
