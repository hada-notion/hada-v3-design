// 입력기 ⑤ 체크 — 그리기 층. 작동 층(logic.mjs)의 그릴 값을 체크 상자 하나로 그리고, 누름 · 키를 이벤트로 넣고, 효과를 처리한다.
//   checkInput(host, o, cb) → { send(ev), value(), view(), el, destroy() }
//     host = 자리가 주는 상자(position:relative 인 상자). o = 작동 층 init 에 넘기는 값 그대로 + size '칸'(표 칸을 꽉 채움) | 그 밖(줄 높이 36)
//     cb(효과) = 자리가 받을 것: save · undo · notice · enter · cancel(표 칸에서 열었을 때). eat 는 여기서 바로 처리한다
//   checkCell(o, 값) → 표 칸의 닫힌 모습 글(HTML). 표 칸에서 열면({ type:'open' }) 누름과 같이 바뀌고 효과 enter 로 끝난다
//     view() = 작동 층의 그릴 값 + mode(포커스가 안에 있으면 'sel' — 정보 줄이 고른 줄을 아는 값)
//   누름 · Space · Enter(단추의 기본 동작) = 바뀜. 못 고치는 칸은 누르면 이유(notice)만 알리고 표지(ro.mjs — 계산 = 자동 · 자물쇠 = 권한 · 고정은 없음)를 옆에 둔다.
// 자리가 무엇인지 모른다. 자리마다 다른 것은 넘겨받는 값(size · 상자)뿐이다.
// 모양 원본: tools/parts/tpl/print-dialog.html 체크 상자(20 · 모서리 5 · 테두리 1.5 · 체크 13 굵기 3.2)
//   · tools/parts/tpl/aside-cols.html 못 고침 표지(13 · 아이콘-흐림)
import { css, esc, style } from "../../core/dom.js?v=70982e8b";
import { icon } from "../../icons/icon.js?v=70982e8b";
import * as L from "./logic.mjs?v=70982e8b";

export const checkCss = css`
.in-k{box-sizing:border-box;display:flex;align-items:center;gap:var(--간격-붙임);min-width:0;min-height:var(--크기-36);padding:0 var(--간격-칸여백) 0 var(--간격-묶음)}
.in-k.sz-cell{padding-left:var(--칸-왼,var(--간격-묶음));position:absolute;left:0;top:0;width:100%;height:100%;min-height:0}
.in-k button,.in-k-cell button{margin:0;font-family:inherit;cursor:pointer;outline:none}
.in-k.ro button{cursor:default}
.in-k-b{flex:none;box-sizing:border-box;width:var(--크기-20);height:var(--크기-20);display:flex;align-items:center;justify-content:center;padding:0;border:var(--선-1-5) solid var(--회색-4);border-radius:var(--모서리-4);background:transparent;color:var(--강조-위글자)}
.in-k-b.on{border-color:var(--강조);background:var(--강조)}
.in-k button:focus-visible{box-shadow:0 0 0 var(--선-굵게) var(--회색-1),0 0 0 calc(var(--선-굵게) * 2) var(--강조)}
.in-k-cell{display:flex;align-items:center;gap:var(--간격-붙임)}
.in-k-ro{flex:none;display:flex;align-items:center;margin-left:var(--간격-붙임);color:var(--아이콘-흐림)}
`;
const ICON = { "자물쇠": "lock", "계산": "calc" };

/* 얼굴 글 한 곳 — 입력기도 표 칸의 닫힌 모습도 이것을 그린다 */
function html(v) {
  const lab = v.label ? ' aria-label="' + esc(v.label) + '"' : "", dis = v.readOnly ? ' aria-disabled="true"' : "";
  const ro = v.readOnly && v.icon ? '<span class="in-k-ro" title="' + esc(v.iconTitle) + '">' + icon(ICON[v.icon], 13, 2.2) + "</span>" : "";
  return '<button type="button" class="in-k-b' + (v.on ? " on" : "") + '" role="checkbox" aria-checked="' + v.on + '"' + lab + dis + ">" + (v.on ? icon("check", 13, 3.2) : "") + "</button>" + ro;
}
/* 표 칸의 닫힌 모습 = 이 입력기가 보이는 꼴 그대로. 누름 · 키는 표가 받는다(한 번 = 고름 · 한 번 더 · Enter = 바뀜) — 그래서 안의 단추는 눌리지 않게 둔다(inert). 못 고침 표지는 칸마다 두지 않는다 */
export function checkCell(o, v) { style(checkCss); return '<span class="in-k-cell" inert>' + html(L.view(L.init(Object.assign({}, o, { v, label: "", ro: false })))) + "</span>"; }

export function checkInput(host, o, cb) {
  style(checkCss);
  o = o || {};
  const box = document.createElement("div");
  let s = L.init(o), dead = false, sig = "";
  host.appendChild(box);

  function paint() {
    const v = L.view(s), h = html(v);
    if (h === sig) return;
    const had = box.contains(document.activeElement);   /* 다시 그려도 포커스는 그대로 */
    sig = h; box.className = "in-k" + (o.size === "칸" ? " sz-cell" : "") + (v.readOnly ? " ro" : "");
    box.innerHTML = h;
    if (had) box.querySelector("button").focus({ preventScroll: true });
  }
  function send(ev, e) {
    if (dead || !ev) return;
    const r = L.on(s, ev); s = r.s; paint();
    for (const f of r.fx) { if (f.t === "eat") { if (e && e.preventDefault) e.preventDefault(); } else if (cb) cb(f); }
  }
  const H = {
    click: (e) => { const b = e.target.closest("button"); if (!b) return;
      e.stopPropagation();   /* 자리(줄 · 칸)의 누름과 겹쳐 두 번 바뀌지 않게 */
      b.focus({ preventScroll: true });
      send({ type: "press" }, e); },
    keydown: (e) => send({ type: "key", key: e.key, ctrl: e.ctrlKey || e.metaKey, shift: e.shiftKey, composing: !!e.isComposing }, e),
  };
  Object.keys(H).forEach((k) => box.addEventListener(k, H[k]));
  paint();

  return {
    get el() { return box.querySelector("button"); },
    send, value: () => s.v,
    view: () => Object.assign(L.view(s), { mode: box.contains(document.activeElement) ? "sel" : "" }),
    destroy() { if (dead) return; dead = true; Object.keys(H).forEach((k) => box.removeEventListener(k, H[k])); box.remove(); },
  };
}
