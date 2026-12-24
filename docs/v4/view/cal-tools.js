// 캘린더의 보기 설정 판 — 필터 · 정렬 · 그룹화 · 보이기 숨기기 · 레이아웃. 판 하나하나는 표와 같은 부품이고, 여기서는 캘린더의 속성(cal/props.mjs)을 잇기만 한다.
//   calTools({ root 눌림을 듣는 곳, layer 판이 놓이는 머리 아래 층, anchor() 눌린 단추, look() · set(바뀐 설정) 보기 설정, filter() · sift(필터 값), cols() 거를 열, layout() 레이아웃 판 글, group 묶을 수 있는 보기인가(), tints 띠색 · 바탕색으로 고를 속성(cal/source.mjs tints), head() 머리 다시 그리기 })
//     → { at() 열린 판 이름, open(이름 | null), draw() 머리를 다시 그린 뒤 판의 자리 · 글, clear(칩 이름, 몇째) 켜진 것 칩의 ×, destroy() }
import { on, put, style } from "../core/dom.js?v=3c264d58";
import { TINT_SLOTS, groupPop, hidePop, slotPop, sortPop, tintRows, viewPopCss } from "../page/viewpop.js?v=3c264d58";
import { SORT_MAX } from "../table/logic.mjs?v=3c264d58";
import { CARDS, SORTS, groupKeys, propName } from "../cal/props.mjs?v=3c264d58";
import { filterPop } from "./filter-pop.js?v=3c264d58";
import { propFind } from "./prop-find.js?v=3c264d58";

const NAME = { sort: "정렬", group: "그룹화", hide: "보이는 정보", layout: "레이아웃" }, one = (k) => ({ key: k, label: propName(k) });
export function calTools(o) {
  style(viewPopCss); let at = null, P = null, F = null; const box = document.createElement("div");   /* P = 판 { el, body, find, n 정렬에서 열을 고르는 단계 · 숨기기에서 색을 고르는 자리 } · F = 필터 판 */
  function draw() {
    if (F) F.sync(); if (!at) return; const L = o.look(), S = L.sort, pick = at === "sort" && (!S.length || P.n != null);
    if (P) {
      put(P.body, at === "sort" ? sortPop({ pick, rows: S.map(([k, dir]) => ({ label: propName(k), dir })), cols: SORTS.filter((k) => !S.some((x, i) => x[0] === k && i !== P.n)).map(one), max: SORT_MAX })
        : at === "group" ? groupPop({ none: "주간 · 월간에서만 묶습니다", cur: [L.group].filter(Boolean), max: +o.group(), cols: groupKeys(o.tints.lesson).map((k) => ({ key: k, label: o.tints.name(k) })) })
        : at === "hide" && P.n != null ? slotPop({ slots: TINT_SLOTS, now: L, name: o.tints.name, group: [], at: P.n, cols: o.tints.keys.map((k) => ({ key: k, label: o.tints.name(k) })) })
        : at === "hide" ? (o.tints.keys.length ? tintRows(L, o.tints.name) : "") + hidePop({ rows: [{ key: "제목", label: propName("제목"), on: true, fixed: true }].concat(CARDS.map((k) => Object.assign(one(k), { on: !L.hide.includes(k) }))) }) : o.layout());
      P.find.show(at === "sort" ? pick : at === "hide");
    }
    const b = o.anchor().getBoundingClientRect(), h = o.layer.getBoundingClientRect(), s = o.layer.querySelector(".vp").style; s.setProperty("--pop-x", Math.round(h.right - b.right) + "px"); s.setProperty("--pop-y", Math.round(h.bottom) + "px");
  }
  const step = (n) => { P.n = n; draw(); if (n != null) P.find.focus(); }, sort = (f) => { const L = o.look().sort.map((x) => x.slice()); P.n = null; o.set({ sort: f(L) || L }); };
  /* 안쪽 겹(열 고르기 · 치던 글)부터 닫음 */
  const back = () => { if (F ? F.back() : P.n != null) { if (P) step(null); } else open(null); }, shut = () => open(null);
  const key = (e) => { if (e.key !== "Escape" || (F && F.inner()) || (e.target.closest(".vp-f") && (e.isComposing || (F || P.find).typed()))) return; e.preventDefault(); e.stopPropagation(); back(); };
  const away = (e) => { if (F) F.leave(e.target); if (!e.target.closest || !e.target.closest(".vp,.ps")) open(null); };
  function open(k) {
    if (!at !== !k) { const f = k ? "addEventListener" : "removeEventListener"; window[f]("keydown", key, true); window[f]("pointerdown", away, true); }
    if (F) { F.destroy(); F = null; box.remove(); } if (P) { P.el.remove(); P = null; } at = k;
    if (NAME[k]) { const el = document.createElement("div"), body = document.createElement("div"); el.className = "vp " + k; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", NAME[k]); body.className = "vp-b"; el.append(body); o.layer.append(el); P = { el, body, n: null, find: propFind(el, back) }; }
    if (k === "filter") { o.layer.append(box); F = filterPop(box, { cols: o.cols, note: () => "", get: o.filter, set: o.sift, close: shut }); }
    o.head(); if (P) P.find.focus();
  }
  const hide = (k) => { const H = o.look().hide; o.set({ hide: CARDS.filter((x) => H.includes(x) !== (x === k)) }); };
  on(o.root, "click", "data-vp", {
    sortcol: (el) => step(+el.dataset.i), sortadd: () => step(o.look().sort.length), sortclear: () => sort(() => []),
    sortdir: (el) => sort((L) => { const x = L[+el.dataset.i]; x[1] = x[1] === "asc" ? "desc" : "asc"; }), sortdel: (el) => sort((L) => L.filter((_, i) => i !== +el.dataset.i)),
    sortpick: (el) => { const n = P.n ?? 0; sort((L) => { L[n] = [el.dataset.k, L[n] ? L[n][1] : "asc"]; }); },
    group: (el) => o.set({ group: el.dataset.k === o.look().group ? "" : el.dataset.k }),
    slot: (el) => step(el.dataset.k), slotpick: (el) => { const k = P.n; P.n = null; o.set({ [k]: el.dataset.k }); },
    eye: (el) => hide(el.dataset.k), showall: () => o.set({ hide: [] }), hideall: () => o.set({ hide: CARDS }),
    opt: (el) => { const { g, k } = el.dataset; o.set({ [g]: ["cal", "way", "row"].includes(g) ? k : +k }); },
  });
  return {
    at: () => at, open, draw, destroy() { if (at) open(null); },
    clear(k, i) { if (k === "filter") { const f = o.filter(); o.sift({ any: f.any, rules: f.rules.filter((_, n) => n !== i) }); } else o.set({ [k]: k === "group" ? "" : [] }); },
  };
}
