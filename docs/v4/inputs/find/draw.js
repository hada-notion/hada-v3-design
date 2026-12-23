// 찾기 칸 — 치는 대로 알리는 한 줄 입력(저장하는 값이 아니라 입력기 ①~④ 와 달리 확정이 없다). 무엇을 찾는지는 모른다.
//   findInput(host, { v 처음 글, label, ph, bar 돋보기를 앞에 두고 ×를 늘 보임(머리의 찾기 칸 — × = 글을 지우고 닫음) }, cb) → { focus() 글을 모두 고른 채 초점, set(글) }
//     host = 자리가 주는 상자(가로로 놓는 상자 — 남는 폭을 다 씀). cb = { t: "text", v 지금 글, typing 한글 조합 중 } · { t: "close" } 빈 칸에서 Esc
//   Esc = 글 지움 → 한 번 더 = close(서버 저장소 docs/기준/화면/단축키.md 검색 줄). × = 글 지움
// 모양 원본: tools/menus/parts/title-row.html 찾기 칸(크기 36 · 안쪽 여백 · 아이콘 16)
import { css, esc, style } from "../../core/dom.js?v=b6a31507";
import { icon } from "../../icons/icon.js?v=b6a31507";
export const findCss = css`
.in-fd{flex:1;min-width:0;height:100%;box-sizing:border-box;padding:0 var(--간격-기본);border:0;outline:none;background:transparent;font:inherit;color:var(--회색-9);caret-color:var(--강조)}
svg:has(+.in-fd){flex:none;margin-left:var(--간격-칸여백);color:var(--회색-6)}
.in-fd-x{flex:none;width:var(--크기-28);height:100%;padding:0;border:0;background:transparent;color:var(--회색-6);display:flex;align-items:center;justify-content:center;cursor:pointer}
.in-fd-x[hidden]{display:none}
`;
export function findInput(host, o, cb) {
  style(findCss);
  host.insertAdjacentHTML("beforeend", (o.bar ? icon("search", 16, 2) : "") + '<input type="text" class="in-fd" autocomplete="off" spellcheck="false" aria-label="' + esc(o.label) + '" placeholder="' + esc(o.ph) + '"><button type="button" class="in-fd-x" aria-label="찾는 글 지우기" title="찾는 글 지우기">' + icon("x", 14, 2) + "</button>");
  const x = host.lastChild, el = x.previousSibling; let last = "";
  const set = (v) => { el.value = v; last = v; x.hidden = !v && !o.bar; };
  const say = (typing) => { const v = el.value, k = v + (typing ? "\n" : ""); x.hidden = !v && !o.bar; if (k !== last) { last = k; cb({ t: "text", v, typing }); } };
  const clear = () => { el.value = ""; say(false); };
  el.addEventListener("input", (e) => say(e.isComposing));
  el.addEventListener("compositionend", () => say(false));
  el.addEventListener("keydown", (e) => { if (e.key !== "Escape" || e.isComposing || e.keyCode === 229) return; e.preventDefault(); if (el.value) clear(); else cb({ t: "close" }); });
  x.addEventListener("click", () => { clear(); if (o.bar) cb({ t: "close" }); else el.focus(); });
  set(o.v);
  return { set, focus() { el.focus({ preventScroll: true }); el.select(); } };
}
