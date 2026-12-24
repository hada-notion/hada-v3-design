// 대시보드 — 격자 카드에 보기 여럿(그릇 하나). 표(table/draw.js) · 줄 보기(board/draw.js)와 같은 이음새라 페이지는 어느 쪽인지 몰라도 된다.
//   dash(box, o) → { send(ev), redraw(), focus(), show(줄), state(), chips(), destroy() } — 상태는 표의 작동 층(table/logic.mjs), 카드 목록은 그 slots.cards(보기 설정과 같이 저장)
//     o = { rows, cols(표에 넘기는 열 + by · num · won · time), noun, unit, hint, value(줄, 열), say(줄, 열), sayNum(열, 수) → 글, opts(열), icon 메뉴 아이콘 { icon, tone },
//       sift(줄들, 필터, 정렬) → 줄들, board(놓을 자리, 종류, 줄들, 고르면) → 줄 보기, slotsOf 자리 고르기 판 글(종류, 자리들, 고르는 자리), filters() 필터에 쓸 열, input(놓을 자리, 열, cb) 입력기, more() 데이터베이스로, none(), onSel, fx, pick({ label, when }, 카드의 필터) 그 줄만 표로 }
//   카드 하나 = 머리(이름 · 종류 · 설정 ⋯, 아래 한 줄) + 보기 하나 + 줄 보기는 "모두 보기 ›". 숫자 카드는 작은 이름 · 큰 수 · 아랫줄(num.js). 설정 단추 = 그 카드의 이름 · 종류 · 셈 · 필터 · 정렬 · 자리 · 크기 · 차례 · 삭제
//   칸 수 = 폭이 정함(넓으면 4 · 좁으면 2)
// 규칙: 서버 저장소 docs/결정/화면/레이아웃-이름.md · 격자-카드-최소-크기.md · 설정-단추-순서.md
import { css, style } from "../core/dom.js?v=89ed68c6";
import { icon } from "../icons/icon.js?v=89ed68c6";
import { ymd } from "../core/span.mjs?v=89ed68c6";
import { N } from "../values/values.js?v=89ed68c6";
import { boardCss } from "../board/draw.js?v=89ed68c6";
import { place as slotPut } from "../board/logic.mjs?v=89ed68c6";
import { slotLine, viewPopCss, vpPick } from "../page/viewpop.js?v=89ed68c6";
import { filterPop } from "../view/filter-pop.js?v=89ed68c6";
import * as T from "../table/logic.mjs?v=89ed68c6";
import { numCss } from "./num.js?v=89ed68c6";
import { faceCss, faces, pieceOf } from "./face.js?v=89ed68c6";
import { clean, firstCards, fits, HEIGHTS, COLS, isCal, isChart, isRows, RATIO, TYPES, YEAR } from "./logic.mjs?v=89ed68c6";

const dashCss = faceCss + css`
.ds-add{grid-column:1/-1;justify-self:start}
.vp.card{width:var(--크기-320);gap:var(--간격-6);cursor:default}
.vp.card .bd-sg{flex:1}
.vp.card .bd-sg>button{flex:1;padding:0}
.vp.card button:disabled{color:var(--회색-3);cursor:default}
.ds-nm{flex:1;height:var(--크기-32)}
`;
const TALL = { "보통": 3, "크게": 6 }, MANY = 12;   /* 카드에 보이는 줄 수: 목록은 높이대로, 나머지 줄 보기는 열둘 */
const AGG = ["합계", "평균"], SHARE = "전체에서의 비율", typeName = (t) => t + (isChart(t) ? " 차트" : isCal(t) ? " 캘린더" : "");

export function dash(box, o) {
  [viewPopCss, boardCss, numCss, dashCss].forEach(style);
  let s = T.init({ rows: o.rows, cols: o.cols, groupMax: 0 }), els = [], pop = null, FP = null, quiet = false, dead = false;
  const C = Object.fromEntries(o.cols.map((c) => [c.key, c])), label = (k) => C[k].label;
  const D = o.cols.map((c) => Object.assign({}, c, { opts: c.input === "고르기" ? o.opts(c.key) : null }));   /* 옵션까지 아는 열 */
  box.className += " ds"; box.tabIndex = 0; box.setAttribute("role", "group"); box.setAttribute("aria-label", o.noun + " 대시보드"); box.innerHTML = '<div class="ds-in"></div>'; const grid = box.firstChild;

  const cards = () => clean(s.slots && s.slots.cards, D);
  const save = (L) => send({ type: "slots", value: { cards: L } }), patch = (i, x) => save(cards().map((c, n) => (n === i ? fits(Object.assign({}, c, x)) : c)));
  const rowsOf = (c) => (c.filter || (c.sort && c.sort.length) ? o.sift(s.rows, c.filter, c.sort) : s.rows);
  const { nameOf, under, number, chart, none } = faces(o, D);

  // ── 그리기: 카드마다 바뀐 것만 ──
  function shell(c) {
    const el = document.createElement("div"); el.innerHTML = '<div class="ds-h"><span class="ds-t"></span><span class="ds-k"></span></div><div class="ds-u"></div><div class="ds-b"></div><button type="button" class="ds-m all" data-ds="more">모두 보기 ›</button><span class="ds-set"><button type="button" class="ds-m" data-ds="set" aria-label="카드 설정" title="카드 설정" aria-haspopup="dialog" aria-expanded="false">' + icon("more", 16) + "</button></span>";
    return { el, body: el.querySelector(".ds-b"), sig: "", inst: null };
  }
  const drop = (x) => { if (x.inst) x.inst.destroy(); x.el.remove(); };
  function draw() {
    if (dead) return; const L = cards(), small = box.clientWidth && box.clientWidth < N["대시보드-좁음"], cols = small ? 2 : COLS; box.classList.toggle("nar", !!small);
    while (els.length > L.length) drop(els.pop());
    L.forEach((c, i) => {
      if (!els[i]) { els[i] = shell(c); grid.insertBefore(els[i].el, grid.querySelector(".ds-add")); } const x = els[i], rows = rowsOf(c), put = isRows(c.t) || isCal(c.t), cut = put && (isCal(c.t) ? rows : rows.slice(0, c.t === "목록" ? TALL[c.h] : MANY));
      x.el.dataset.i = i; x.el.className = "ds-c h" + HEIGHTS.indexOf(c.h) + (c.t === "숫자" ? " num" : isCal(c.t) ? " cal" : ""); x.el.style.setProperty("--w", Math.min(cols, c.w)); x.el.querySelector(".ds-t").textContent = nameOf(c); x.el.querySelector(".ds-t").title = nameOf(c); x.el.querySelector(".ds-t").classList.toggle("nu-t", c.t === "숫자"); x.el.querySelector(".ds-k").textContent = c.t; x.el.querySelector(".ds-u").textContent = under(c, rows); x.body.className = "ds-b" + (put && cut.length ? " rows" : "");
      x.el.querySelector('[data-ds="more"]').hidden = !put || isCal(c.t) || !rows.length;
      if (put && (cut.length || isCal(c.t))) {
        const sig = c.t + JSON.stringify(c.slots || null);
        if (x.sig !== sig || !x.inst) { if (x.inst) x.inst.destroy(); x.body.innerHTML = "<div></div>"; x.sig = sig; x.inst = o.board(x.body.firstChild, c.t, cut, (sel) => { if (!quiet && sel) picked(sel, x); }); if (c.slots) x.inst.send({ type: "slots", value: c.slots }); }
        else x.inst.send({ type: "rowsChanged", rows: cut, heads: null, dim: new Set() });
        return x.inst.redraw();
      }
      if (x.inst) { x.inst.destroy(); x.inst = null; } const h = put ? none : c.t === "숫자" ? number(c, rows, i) : chart(c, rows); if (x.sig !== h) { x.sig = h; x.body.innerHTML = h; }
    });
    if (!grid.querySelector(".ds-add")) grid.insertAdjacentHTML("beforeend", '<button type="button" class="ds-m ds-add" data-ds="add">' + icon("plus", 16, 2) + "카드 추가</button>");
  }
  /* 한 카드에서 고른 줄 = 이 보기의 고른 줄. 다른 카드의 고름은 풂 */
  function mark(from) { quiet = true; els.forEach((x) => { if (x.inst && x !== from) x.inst.send(s.sel && x.inst.state().rows.includes(s.sel.row) ? { type: "pick", row: s.sel.row, col: s.sel.col } : { type: "away" }); }); quiet = false; }
  function picked(sel, from) { s = T.on(s, { type: "pick", row: sel.row, col: sel.col }).s; mark(from); o.onSel(s.sel); }

  function send(ev, e) {
    const a = s.sel, r = T.on(s, ev); s = r.s; draw(); for (const f of r.fx) { if (f.t === "eat") { if (e) e.preventDefault(); } else if (!["scrollTo", "open"].includes(f.t)) o.fx(f, e); }
    if (a ? !s.sel || a.row !== s.sel.row : !!s.sel) { mark(null); o.onSel(s.sel); } return r.fx;
  }

  // ── 카드 설정 판 ──
  function close() { if (!pop) return; if (FP) { FP.destroy(); FP = null; } if (pop.name) pop.name.destroy(); const b = pop.host.previousElementSibling; pop.host.parentNode.classList.remove("open"); b.setAttribute("aria-expanded", "false"); pop.host.remove(); pop = null; window.removeEventListener("pointerdown", away, true); window.removeEventListener("keydown", onKey, true); }
  const away = (e) => { if (FP) FP.leave(e.target); if (!e.target.closest || (!pop.host.contains(e.target) && !e.target.closest("[popover]"))) close(); };
  /* Esc = 한 겹씩: 입력 중인 칸 → 필터 조건 더하기 → 고르기 → 판 */
  const onKey = (e) => { if (e.key !== "Escape" || e.isComposing || (FP && FP.inner()) || (pop.name && pop.name.view().mode === "edit")) return; e.preventDefault(); e.stopPropagation(); if (FP && FP.back()) return; if (pop.at) back(); else { const b = pop.host.previousElementSibling; close(); b.focus(); } };
  function open(i) {
    const same = pop && pop.i === i; close(); if (same) return; const at = els[i].el.querySelector(".ds-set"), host = document.createElement("div"); at.append(host); at.classList.add("open"); at.firstChild.setAttribute("aria-expanded", "true");
    pop = { i, host, at: null, slot: null, name: null }; const b = at.getBoundingClientRect(), g = box.getBoundingClientRect(); host.style.setProperty("--pop-x", Math.min(0, Math.round(b.right - g.left - N["크기-320"])) + "px"); host.style.setProperty("--pop-y", Math.round(b.bottom) + "px"); window.addEventListener("pointerdown", away, true); window.addEventListener("keydown", onKey, true); panel(); inView();
  }
  const seg = (name, act, L, cur) => '<div class="vp-slot"><span>' + name + '</span><span class="bd-sg" role="group" aria-label="' + name + '">' + L.map(([k, t, off]) => '<button type="button" data-ds="' + act + '" data-k="' + k + '" aria-pressed="' + (k === cur) + '"' + (off ? " disabled" : "") + ' style="--bg:var(--강조-연한바탕);--ink:var(--강조)">' + t + "</button>").join("") + "</span></div>";
  const PICK = {   /* 판 안의 고르기: [안내, 고를 것들, 고르면 바뀌는 것] */
    kind: () => ["종류", Object.keys(TYPES).filter((t) => (isChart(t) ? D.some((c) => c.by) : !isCal(t) || o.dated)).map((k) => ({ key: k, label: typeName(k) })), (k) => ({ t: k, w: TYPES[k].w, h: TYPES[k].h, slots: undefined })],
    by: () => ["나눌 항목", D.filter((c) => c.by), (k) => ({ by: k })],
    agg: () => ["무엇을 셀까요", [{ key: "", label: o.noun + " 수" }].concat(D.filter((c) => c.num).flatMap((c) => AGG.map((a) => ({ key: a + "|" + c.key, label: c.label + " " + a })))).concat(cards()[pop.i].t === "숫자" ? { key: RATIO + "|", label: SHARE } : []), (k) => (k ? { agg: k.split("|")[0], num: k.slice(k.indexOf("|") + 1) || undefined } : { agg: undefined, num: undefined })],
    on: () => ["언제 것을 셀까요", [{ key: "", label: "전체" }].concat(D.filter((c) => c.time && c.by).flatMap((c) => [{ key: c.key, label: "이번 달 " + c.label }, { key: YEAR + "|" + c.key, label: YEAR + " " + c.label }])), (k) => ({ on: k.split("|").pop() || undefined, term: k.startsWith(YEAR + "|") ? YEAR : undefined })],
    sort: () => ["정렬할 항목", [{ key: "", label: "기본 순서" }].concat(D.filter((c) => c.input !== "파일")), (k) => ({ sort: k ? [[k, "asc"]] : undefined })],
  };
  function panel() {
    const c = cards()[pop.i], line = (name, act, t) => slotLine(name, t, act), R = (c.filter && c.filter.rules) || [], x = (c.sort || [])[0], host = pop.host; if (pop.name) { pop.name.destroy(); pop.name = null; }
    const vp = (h) => { host.innerHTML = '<div class="vp card" role="dialog" aria-label="카드 설정">' + h + "</div>"; };
    if (pop.at === "filter") { host.innerHTML = ""; FP = filterPop(host, { chips: false, cols: o.filters, note: () => "", get: () => cards()[pop.i].filter || { any: false, rules: [] }, set: (v) => { patch(pop.i, { filter: v && v.rules.length ? v : undefined }); }, close: back }); return; }
    if (pop.at === "slot") return vp(o.slotsPop(c.t, c.slots, pop.slot));
    if (pop.at) { const [t, L] = PICK[pop.at](); return vp(vpPick(t, t, L, "set")); }
    vp('<div class="vp-slot"><span>이름</span><span class="ds-nm"></span></div>' + line("종류", "kind", typeName(c.t)) + (isChart(c.t) ? line("나눌 항목", "by", label(c.by)) : "") + (isRows(c.t) || isCal(c.t) ? "" : line("세는 것", "agg", c.agg === RATIO ? SHARE : c.agg ? label(c.num) + " " + c.agg : o.noun + " 수")) + (c.t === "숫자" && c.agg !== RATIO && D.some((x) => x.time && x.by) ? line("기간", "on", c.on ? (c.term === YEAR ? YEAR : "이번 달") + " " + label(c.on) : "전체") : "") + line("필터", "filter", R.length ? R.length + "개" : "없음") +
      (isRows(c.t) ? line("정렬", "sort", x ? label(x[0]) : "기본 순서") + (x ? seg("차례", "dir", [["asc", "오름차순"], ["desc", "내림차순"]], x[1]) : "") + (c.t === "표" ? "" : line("표시할 정보", "slot", "고르기")) : "") +
      seg("폭", "wide", [1, 2, 3, 4].map((n) => [String(n), n + "칸", n < TYPES[c.t].w]), String(c.w)) + seg("높이", "tall", HEIGHTS.map((h) => [h, h, HEIGHTS.indexOf(h) < HEIGHTS.indexOf(TYPES[c.t].h)]), c.h) +
      '<div class="vp-foot"><button type="button" class="vp-fb" data-ds="move" data-k="-1"' + (pop.i ? "" : " disabled") + '>앞으로</button><button type="button" class="vp-fb" data-ds="move" data-k="1"' + (pop.i < cards().length - 1 ? "" : " disabled") + '>뒤로</button><button type="button" class="vp-fb clr" data-ds="del">카드 삭제</button></div>');
    pop.name = o.input(host.querySelector(".ds-nm"), { v: c.name || "", label: "카드 이름", ph: nameOf(Object.assign({}, c, { name: "" })) }, (f) => { if (f.t === "save") patch(pop.i, { name: f.v || undefined }); });
  }
  const inView = () => pop.host.firstChild.scrollIntoView({ block: "nearest" });
  function back() { if (FP) { FP.destroy(); FP = null; } if (pop.slot) pop.slot = null; else pop.at = null; panel(); inView(); }
  const set = (x) => { patch(pop.i, x); pop.at = null; panel(); inView(); };
  const ACT = {
    more: () => o.more(), set: (b) => open(+b.closest("[data-i]").dataset.i), add: () => { save(cards().concat(fits({ t: "숫자" }))); open(cards().length - 1); },
    dir: (b) => { const x = cards()[pop.i].sort[0]; set({ sort: [[x[0], b.dataset.k]] }); }, wide: (b) => set({ w: +b.dataset.k }), tall: (b) => set({ h: b.dataset.k }),
    move: (b) => { const L = cards(), i = pop.i, j = i + +b.dataset.k, c = L.splice(i, 1)[0]; L.splice(j, 0, c); close(); save(L); open(j); }, del: () => { const i = pop.i; close(); save(cards().filter((c, n) => n !== i)); },
  };
  const VP = {   /* 판 안의 줄: 고를 것 열기 · 고름 */
    set: (b) => set(PICK[pop.at]()[2](b.dataset.k)), slot: (b) => { pop.slot = b.dataset.k; panel(); },
    slotpick: (b) => { const c = cards()[pop.i], now = els[pop.i].inst.slots(true); patch(pop.i, { slots: Object.assign({}, c.slots, slotPut(now, pop.slot, b.dataset.k)) }); pop.slot = null; panel(); },
  };
  /* 원 조각 · 막대 · 점을 누름 = 그 값의 줄만(카드의 필터까지 걸러) */
  const piece = (el) => { const c = cards()[+el.closest("[data-i]").dataset.i], v = el.dataset.v; o.pick(pieceOf(C[c.by], v), c.filter); };
  const H = {
    click(e) { const v = e.target.closest(".vp.card [data-vp]"), b = e.target.closest("[data-ds]"); if (v) { e.stopPropagation(); return pop.at ? VP[v.dataset.vp](v) : ((pop.at = v.dataset.k), panel(), inView()); } if (b) return ACT[b.dataset.ds](b); const p = e.target.closest("[data-v]"); if (p) return piece(p); if (!e.target.closest("[data-row],.ds-set")) send({ type: "away" }); },
    keydown(e) { if (e.target === box && (e.ctrlKey || e.metaKey) && /^[zZyY]$/.test(e.key)) send({ type: "key", key: e.key, ctrl: true, shift: e.shiftKey }, e); },
  };
  Object.keys(H).forEach((k) => box.addEventListener(k, H[k]));
  const ro = new ResizeObserver(draw); ro.observe(box); draw();
  return { el: box, send, redraw: draw, focus: () => { if (!box.contains(document.activeElement)) box.focus({ preventScroll: true }); }, show() {}, state: () => s, slots: () => ({}), chips: () => [], first: () => ({ slots: { cards: firstCards(D, o.hint) } }),
    destroy() { dead = true; close(); ro.disconnect(); els.forEach(drop); Object.keys(H).forEach((k) => box.removeEventListener(k, H[k])); } };
}
