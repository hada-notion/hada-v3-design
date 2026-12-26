// 여러 메뉴의 일정이 모이는 캘린더(통합일정)의 추가 — 분류 → 세부를 차례로 고르면 그 메뉴의 추가 창이 이어짐(대표 261225). 어느 메뉴인지 모른다.
//   kindsOf(X, 옵션) → 그 분류의 세부들 [{ v 이름, c 색, art 아이콘, menu, at0 처음 값, side 갈리는 목록의 차례, seat 날짜를 적는 칸 }]. X = 메뉴 구성 adds 의 한 줄(서버 저장소 supabase/functions/_shared/menu-base.mjs)
//   addSteps(host, { rows 고를 것들 [{ v, c, art, note }], label, pick(v), more { name, edit, opts } 세부를 추가 · 편집하는 단추(없으면 없음), again() 바뀐 뒤 }) → { destroy() }
import { css, esc } from "../core/dom.js?v=bb2e82f7";
import { icon } from "../icons/icon.js?v=bb2e82f7";
import { pickInput, toneOf } from "../inputs/pick-board/draw.js?v=bb2e82f7";
export const calAddCss = css`
.ad{display:flex;flex-direction:column;gap:var(--간격-기본)}
.ad-b{width:100%;min-height:var(--크기-56);box-sizing:border-box;padding:var(--간격-기본) var(--간격-칸여백);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);display:flex;align-items:center;gap:var(--간격-칸여백);font-family:inherit;text-align:left;color:var(--회색-9);cursor:pointer}
.ad-b:hover{background:var(--회색-2)}
.ad-i{width:var(--크기-36);height:var(--크기-36);flex:none;border-radius:var(--모서리-4);background:var(--bg);color:var(--ink);display:flex;align-items:center;justify-content:center}
.ad-t{flex:1;min-width:0;display:flex;flex-direction:column}
.ad-t b{font-size:var(--글자-14);font-weight:var(--굵기-600)}
.ad-t span{font-size:var(--글자-13);color:var(--회색-7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ad-b>svg{flex:none;color:var(--회색-6)}
.ad-m{align-self:flex-start;margin-left:0}
.ad-e{position:relative;height:var(--크기-36)}   /* 고르기 칸이 이 자리에만 꼭 맞게 */
`;
export function kindsOf(X, O) {
  if (X.of) return X.of.map((k) => Object.assign({ v: k.name, menu: X.menu }, k, look(O, k.look || X.list, k.name)));
  return O.of(X.list).filter((o) => !(X.not || []).includes(o.v)).map((o) => ({ v: o.v, c: o.c, art: o.art, menu: X.menu, seat: X.seat, at0: { [X.col]: o.v } }));
}
const look = (O, list, v) => { const o = O.of(list).find((x) => x.v === v) || {}; return { c: o.c, art: o.art }; };
export function addSteps(host, o) {
  let inp = null; host.innerHTML = '<div class="ad" role="group" aria-label="' + esc(o.label) + '">' + o.rows.map((r, n) => { const t = toneOf(r.c || "회색"); return '<button type="button" class="ad-b" data-n="' + n + '"><span class="ad-i" style="--bg:var(--' + t[0] + ");--ink:var(--" + t[1] + ')">' + icon(r.art || o.icon, 18) + '</span><span class="ad-t"><b>' + esc(r.v) + "</b>" + (r.note ? "<span>" + esc(r.note) + "</span>" : "") + "</span>" + icon("right", 16, 2) + "</button>"; }).join("") + (o.more ? '<button type="button" class="st-b ad-m" data-more>' + esc(o.more.name) + "</button>" : "") + "</div>";
  const box = host.firstChild, all = () => [...box.querySelectorAll("button")];
  box.addEventListener("click", (e) => { const b = e.target.closest(".ad-b"), m = e.target.closest("[data-more]"); if (b) return o.pick(o.rows[+b.dataset.n].v); if (m) edit(m); });
  box.addEventListener("keydown", (e) => { const n = { ArrowUp: -1, ArrowDown: 1 }[e.key], L = all(), i = L.indexOf(document.activeElement); if (!n || i < 0) return; e.preventDefault(); e.stopPropagation(); (L[i + n] || L[i]).focus(); });
  /* 고르기 창을 그 자리에 펼침 — 다른 자리의 고르기 창과 같은 추가 · 이름 · 색 · 순서. 값을 고르면 그 세부로 넘어감 */
  function edit(from) {
    const el = document.createElement("div"); el.className = "ad-e"; from.replaceWith(el); let v = "";
    inp = pickInput(el, { v: "", opts: o.more.opts, edit: o.more.edit, find: true, size: "칸", ph: o.more.name, label: o.more.name }, (f) => { if (f.t === "save") v = f.v; else if (f.t !== "notice") setTimeout(() => { if (!inp) return; if (v) o.pick(v); else o.again(); }, 0); });
    inp.send({ type: "focus" }); inp.el.focus({ preventScroll: true }); inp.send({ type: "open" });
  }
  if (all()[0]) all()[0].focus({ preventScroll: true });
  return { editing: () => !!inp, destroy() { const x = inp; inp = null; if (x) x.destroy(); } };
}
