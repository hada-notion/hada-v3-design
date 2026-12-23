// 칸 격자 — 눌러서 켜고 끄는 칸들을 그리는 마스터 하나. 무엇의 칸인지 모른다(진도 칸 · 루틴 체크가 같이 씀).
//   cellBoard(host, D, { row 주인 줄, first 묶음의 첫 것인가, run 일을 메뉴 표의 되돌리기로 보냄(view/page.js runJob), notice }) → { editing(), destroy() }
//     D = { title, live(주인 줄) → { m, off() } }(server/side-rows.mjs shared) · m = { state(), load(), watch(fn), ways [표기 — 첫째가 한 번 눌러 켜는 것], cells() [{ k, t 번호 글, name 이름, state, tip, lock 고칠 수 없는 까닭 }], say() 위의 한 줄, none 칸이 없을 때의 글, set([{ k, was, v }], run) }
//   누름 = 켜고 끔 · 끌면 지나간 칸 모두(첫 칸을 따라감) · 우클릭 = 표기 고르기 · 화살표로 옮기고 Space · Enter 로 켜고 끔. 이름이 있는 칸이 하나라도 있으면 한 줄에 하나씩
// 표기는 칸을 칠하지 않고 표시로(서버 저장소 docs/결정/제품/진도-칸-체크.md): 첫째 = ✓, 다른 표기 = 가로줄
import { css, esc, put, style } from "../core/dom.js?v=21b3be4e";
import { popMenu } from "../core/menu.js?v=21b3be4e";
import { icon } from "../icons/icon.js?v=21b3be4e";
import { next, plan } from "./logic.mjs?v=21b3be4e";

const boardCss = css`
.ce-t,.ce-s{color:var(--회색-6)}
.ce-t{padding:var(--간격-칸여백) 0 var(--간격-기본)}
.ce-t.top{padding-top:0}
.ce-s{padding-bottom:var(--간격-기본);font-size:var(--글자-12)}
.ce{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--크기-44),1fr));border-top:var(--선-구분);border-left:var(--선-구분);user-select:none}
.ce.list{grid-template-columns:1fr;border-left:0}
.ce-b{height:var(--크기-40);margin:0;padding:0 var(--간격-붙임);border:0;border-right:var(--선-구분);border-bottom:var(--선-구분);background:transparent;font:inherit;font-size:var(--글자-12);color:var(--회색-6);display:flex;align-items:center;justify-content:center;gap:var(--간격-1);cursor:pointer;outline:none}
.ce.list .ce-b{justify-content:flex-start;gap:var(--간격-기본);border-right:0;padding:0}
.ce-b:hover,.ce-b:focus-visible{background:var(--바탕-종이)}
.ce-b.pick{background:var(--강조-연한바탕)}
.ce-n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left;font-size:var(--글자꼴-본문-크기);color:var(--회색-9)}
.ce-m{flex:none;display:inline-flex;align-items:center;justify-content:center;color:var(--초록-6);font-weight:var(--굵기-500)}
.ce.list .ce-m{width:var(--크기-20);height:var(--크기-20);border:var(--선-테두리);border-radius:var(--모서리-4)}
.ce-m.half{color:var(--강조)}
`;
export function cellBoard(host, D, o) {
  style(boardCss);
  const live = D.live(o.row), m = live.m, C = () => m.cells(); let drag = null, cur = 0, dead = false;   /* drag = { from, to 칸 차례, v 바꿀 표기 } */
  host.innerHTML = (D.title ? '<div class="ce-t' + (o.first ? " top" : "") + '">' + esc(D.title) + "</div>" : "") + '<div class="ce-s" role="status"></div><div data-part="칸 격자"></div>';
  const say = host.querySelector(".ce-s"), box = host.lastElementChild, part = (d) => [Math.min(d.from, d.to), Math.max(d.from, d.to)], at = (e) => { const b = e.target.closest && e.target.closest(".ce-b"); return b && box.contains(b) ? +b.dataset.i : -1; };
  function draw() {
    if (dead) return; const L = m.state() === "ok" ? C() : [], list = L.some((c) => c.name), [a, z] = drag ? part(drag) : [-1, -1], had = box.contains(document.activeElement); cur = Math.min(cur, Math.max(0, L.length - 1));
    say.textContent = m.state() === "no" ? "읽지 못했습니다" : m.state() !== "ok" ? "" : L.length ? m.say() : m.none(); box.className = L.length ? "ce" + (list ? " list" : "") : "";
    put(box, L.map((c, i) => '<button type="button" class="ce-b' + (i >= a && i <= z ? " pick" : "") + '" data-i="' + i + '" tabindex="' + (i === cur ? 0 : -1) + '" title="' + esc(c.tip) + '" aria-pressed="' + (c.state === m.ways[0]) + '" aria-label="' + esc([c.t, c.name, c.state || "빈 칸"].filter(Boolean).join(" ")) + '">' +
      (list ? '<span class="ce-m' + (c.state && c.state !== m.ways[0] ? " half" : "") + '">' + sign(c) + "</span>" : "") + (c.t ? "<span>" + esc(c.t) + "</span>" : "") + (list ? '<span class="ce-n">' + esc(c.name || "") + "</span>" : c.state ? '<span class="ce-m' + (c.state !== m.ways[0] ? " half" : "") + '">' + sign(c) + "</span>" : "") + "</button>").join(""));
    if (had && box.children[cur]) box.children[cur].focus({ preventScroll: true });
  }
  const sign = (c) => (c.state === m.ways[0] ? icon("check", 14, 2) : c.state ? "―" : "");
  function set(L, v) { const p = plan(L, v); if (p.locked) o.notice(p.locked); if (p.edits.length) m.set(p.edits, o.run); }
  const flip = (i) => { const c = C()[i]; if (c) set([c], next(c, m.ways[0])); };
  function menu(i, x, y) {
    const c = C()[i], [a, z] = drag ? part(drag) : [i, i], L = i >= a && i <= z ? C().slice(a, z + 1) : [c]; if (!c) return;
    popMenu({ label: c.t + " 칸 메뉴", x, y, items: m.ways.map((w) => ({ k: w, icon: w === m.ways[0] ? "check" : "edit", label: w, on: L.every((q) => q.state === w) })).concat({ k: "", icon: "x", label: "풀기", off: L.every((q) => !q.state), line: true }), pick: (v) => set(L, v) });
  }
  box.addEventListener("pointerdown", (e) => { const i = at(e); if (i < 0 || e.button) return; cur = i; if (e.pointerType === "mouse") drag = { from: i, to: i, v: next(C()[i], m.ways[0]) }; });
  const move = (e) => { if (!drag) return; const i = at(e); if (i >= 0 && i !== drag.to) { drag.to = i; draw(); } }, up = (e) => { if (!drag) return; const d = drag; drag = null; if (d.from === d.to && !box.querySelector(".pick")) return; /* 한 칸만 눌렀으면 click 이 함 — 여기서 다시 그리면 눌린 칸이 바뀌어 click 이 오지 않음 */ if (d.from !== d.to && e.type === "pointerup") { const [a, z] = part(d); set(C().slice(a, z + 1), d.v); } draw(); };
  document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
  box.addEventListener("click", (e) => { const i = at(e); if (i >= 0) { cur = i; flip(i); } });
  box.addEventListener("contextmenu", (e) => { const i = at(e); if (i < 0) return; e.preventDefault(); e.stopPropagation(); const r = box.children[i].getBoundingClientRect(); menu(i, e.clientX || r.left, e.clientY || r.bottom); });
  box.addEventListener("keydown", (e) => {
    if (at(e) >= 0) cur = at(e);
    const wide = Math.max(1, Math.round(box.clientWidth / (box.firstElementChild ? box.firstElementChild.offsetWidth : 1))), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -wide, ArrowDown: wide }[e.key]; if (!d || e.altKey || e.ctrlKey || e.metaKey) { if (/^( |Enter)$/.test(e.key)) e.stopPropagation(); return; }
    e.preventDefault(); e.stopPropagation(); if (box.children[cur + d]) { cur += d; draw(); box.children[cur].focus(); }
  });
  const off = m.watch(draw), t = setTimeout(() => m.load(), STAY); draw();
  return { editing: () => !!drag, destroy() { dead = true; clearTimeout(t); off(); live.off(); document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); } };
}
const STAY = 200;   /* 이만큼 머문 줄만 읽음(ms) — view/sub-list.js 와 같음 */
