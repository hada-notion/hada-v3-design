// 아이콘 고르는 창(옛 화면의 「아이콘 찾기」 그대로, 대표 261224) — 찾기 칸 · 8칸 격자 · 맨 아래 '아이콘 없음'. 누르면 바로 저장.
//   iconBoard(담을 요소, { v 지금 이름, tone 색 값 이름, none 비웠을 때 글 }, (이름 | "") → 고름, 닫음()) → { el, focus() }
//   iconPop(누른 요소, 같은 o, 고름) → 그 옆에 띄움(고름 · 바깥 · Esc = 닫힘)
//   키: Enter = 첫 결과 · Esc = 찾기 글 비움 → 닫힘
// 그림 원본: icons/glyphs.mjs(이름만 저장). 어느 자료의 아이콘인지는 부르는 쪽이 안다
import { css, esc, style } from "../../core/dom.js?v=5666e7e4";
import { place } from "../../core/pop.js?v=5666e7e4";
import { icon } from "../../icons/icon.js?v=5666e7e4";
import { GLYPHS } from "../../icons/glyphs.mjs?v=5666e7e4";
const boardCss = css`
.ib{box-sizing:border-box;width:var(--크기-320);display:flex;flex-direction:column;gap:var(--간격-기본);padding:var(--간격-기본);border-radius:var(--모서리-4);background:var(--회색-1);box-shadow:var(--그림자-팝오버);font-family:var(--글꼴-기본);font-size:var(--글자-14);color:var(--회색-9)}
.ib-q{box-sizing:border-box;width:100%;height:var(--크기-36);margin:0;padding:0 var(--간격-칸여백);border:0;border-radius:var(--모서리-4);outline:none;background:var(--회색-2);font:inherit;color:inherit}
.ib-q:focus{box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.ib-n{padding:0 var(--간격-붙임);font-size:var(--글자-12);color:var(--회색-6)}
.ib-g{display:grid;grid-template-columns:repeat(8,1fr);gap:var(--간격-2);max-height:var(--크기-280);overflow-y:auto}
.ib-b{height:var(--크기-34);margin:0;padding:0;border:0;border-radius:var(--모서리-4);background:transparent;color:var(--회색-8);display:flex;align-items:center;justify-content:center;cursor:pointer}
.ib-b:hover{background:var(--회색-2)}
.ib-b[aria-pressed="true"]{background:var(--강조-연한바탕);color:var(--강조)}
.ib-0{height:var(--크기-32);margin:0;padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);background:transparent;font:inherit;color:var(--회색-7);text-align:left;cursor:pointer}
.ib-0:hover{background:var(--회색-2)}
.ib-0:disabled{color:var(--회색-5);cursor:default;background:transparent}
`;
const NAMES = Object.keys(GLYPHS), word = (k) => (k + " " + GLYPHS[k][1]).toLowerCase(), first = (k) => GLYPHS[k][1].split(" ")[0];
export function iconBoard(host, o, pick, close) {
  style(boardCss); const el = document.createElement("div"); el.className = "ib"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "아이콘 고르기");
  el.innerHTML = '<input class="ib-q" type="text" autocomplete="off" spellcheck="false" placeholder="아이콘 찾기 · 한글 · 영어" aria-label="아이콘 찾기"><div class="ib-n" role="status"></div><div class="ib-g"></div><button type="button" class="ib-0" data-ib=""' + (o.v ? "" : " disabled") + ">" + esc(o.none || "아이콘 없음") + "</button>";
  const q = el.firstChild, n = q.nextSibling, g = n.nextSibling; let hit = NAMES;
  function draw() {
    const W = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean); hit = NAMES.filter((k) => W.every((w) => word(k).includes(w))); n.textContent = hit.length ? "아이콘 " + hit.length + "개" : "찾는 아이콘이 없습니다"; g.scrollTop = 0;
    g.innerHTML = hit.map((k) => '<button type="button" class="ib-b" tabindex="-1" data-ib="' + k + '" aria-pressed="' + (k === o.v) + '" title="' + esc(first(k)) + '" aria-label="' + esc(first(k)) + '">' + icon(GLYPHS[k][0], 18, 2) + "</button>").join("");
  }
  const done = (k) => { close(); if (k !== (o.v || "")) pick(k); };
  q.addEventListener("input", (e) => { e.stopPropagation(); draw(); });
  el.addEventListener("click", (e) => { e.stopPropagation(); const b = e.target.closest("[data-ib]"); if (b) done(b.dataset.ib); });
  el.addEventListener("mousedown", (e) => { e.stopPropagation(); if (e.target !== q) e.preventDefault(); });   /* 초점은 찾기 칸에 남음 */
  el.addEventListener("keydown", (e) => {
    e.stopPropagation(); if (e.isComposing || e.keyCode === 229) return;
    if (e.key === "Enter") { e.preventDefault(); if (hit.length && q.value.trim()) done(hit[0]); } else if (e.key === "Escape") { e.preventDefault(); if (q.value) { q.value = ""; draw(); } else close(); }
  });
  draw(); host.appendChild(el); return { el, focus: () => q.focus({ preventScroll: true }) };
}
export function iconPop(from, o, pick) {
  const stop = new AbortController(), close = () => { stop.abort(); B.el.remove(); if (from.isConnected) from.focus({ preventScroll: true }); }, B = iconBoard(document.body, o, pick, close); place(from, B.el); B.focus();
  document.addEventListener("pointerdown", (e) => { if (!B.el.contains(e.target)) close(); }, { capture: true, signal: stop.signal });
}
