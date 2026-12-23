// 대시보드 — 격자 카드에 보기 여럿(그릇 하나). 표(table/draw.js) · 줄 보기(board/draw.js)와 같은 이음새라 페이지는 어느 쪽인지 몰라도 된다.
//   dash(box, o) → { send(ev), redraw(), focus(), show(줄), state(), chips(), destroy() } — 상태는 표의 작동 층(table/logic.mjs), 카드 목록은 그 slots.cards(보기 설정과 같이 저장)
//     o = { rows, cols(표에 넘기는 열 + by · num · won · time), noun, unit, hint, value(줄, 열), say(줄, 열), sayNum(열, 수) → 글, opts(열), icon 메뉴 아이콘 { icon, tone },
//       sift(줄들, 필터, 정렬) → 줄들, board(놓을 자리, 종류, 줄들, 고르면) → 줄 보기, slotsOf 자리 고르기 판 글(종류, 자리들, 고르는 자리), filters() 필터에 쓸 열, input(놓을 자리, 열, cb) 입력기, more() 데이터베이스로, none(), onSel, fx }
//   카드 하나 = 머리(이름 · 종류 · 설정 ⋯, 아래 한 줄) + 보기 하나 + 줄 보기는 "모두 보기 ›". 숫자 카드는 작은 이름 · 큰 수 · 아랫줄(num.js). 설정 단추 = 그 카드의 이름 · 종류 · 셈 · 필터 · 정렬 · 자리 · 크기 · 차례 · 삭제
//   칸 수 = 폭이 정함(넓으면 4 · 좁으면 2)
// 규칙: 서버 저장소 docs/결정/화면/레이아웃-이름.md · 격자-카드-최소-크기.md · 설정-단추-순서.md
import { css, esc, style } from "../core/dom.js?v=336f5da9";
import { icon, line } from "../icons/icon.js?v=336f5da9";
import { ymd } from "../core/span.mjs?v=336f5da9";
import { N } from "../values/values.js?v=336f5da9";
import { toneOf } from "../inputs/pick-board/draw.js?v=336f5da9";
import { boardCss } from "../board/draw.js?v=336f5da9";
import { place as slotPut } from "../board/logic.mjs?v=336f5da9";
import { slotLine, viewPopCss, vpPick } from "../page/viewpop.js?v=336f5da9";
import { filterPop } from "../view/filter-pop.js?v=336f5da9";
import * as T from "../table/logic.mjs?v=336f5da9";
import { numBody, numCss } from "./num.js?v=336f5da9";
import { calc, clean, firstCards, fits, HEIGHTS, COLS, isCal, isChart, isRows, monthly, REST, scale, slices, tally, tones, TYPES } from "./logic.mjs?v=336f5da9";

const dashCss = css`
.ds{height:100%;overflow-y:auto;outline:none;font-family:var(--글꼴-기본);font-size:var(--글자-14);color:var(--회색-9)}
.ds-in{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--간격-묶음);align-items:start;padding:var(--간격-묶음) var(--간격-틀) var(--간격-틀) 0}
.ds.nar .ds-in{grid-template-columns:repeat(2,minmax(0,1fr))}
.ds-c{position:relative;box-sizing:border-box;grid-column:span var(--w);height:var(--크기-130);display:flex;flex-direction:column;padding:var(--간격-묶음) var(--간격-틀);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1)}
.ds-c.h1{height:var(--크기-300)}
.ds-c.h2{height:var(--크기-420)}
.ds-c.cal{height:var(--크기-520)}
.ds-c.cal>.ds-u{display:none}   /* 캘린더 = 여섯 주가 다 보이는 높이 */
.ds-h{flex:none;display:flex;align-items:baseline;height:var(--크기-24);padding-right:var(--크기-28);font-size:var(--글자-16);line-height:1.5;white-space:nowrap}
.ds-t,.ds-l>span,.ds-u,.ds-x>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.ds-l>span,.ds-x>span{flex:1}
.ds-m[hidden],.ds-c.num .ds-k,.ds-c.num .ds-u{display:none}
.ds-t{font-weight:var(--굵기-700)}
.ds-k{flex:none;color:var(--회색-6)}
.ds-k::before{content:"·";margin:0 var(--간격-6)}
.ds-u{flex:none;height:var(--크기-18);margin:var(--간격-붙임) 0 var(--간격-칸여백);font-size:var(--글자-12);line-height:1.5;color:var(--회색-6)}
.ds-c.num .ds-h{height:auto}
.ds-c.num .ds-t{font-weight:var(--굵기-400)}
.ds-m{flex:none;height:var(--크기-28);display:flex;align-items:center;gap:var(--간격-2);padding:0 var(--간격-6);border:0;border-radius:var(--모서리-4);background:transparent;font-family:inherit;font-size:var(--글자-13);color:var(--회색-6);cursor:pointer}
.ds-m:hover,.ds-m[aria-expanded="true"]{background:var(--회색-2)}
.ds-m.all{align-self:flex-end;height:var(--크기-26);margin:var(--간격-칸여백) calc(-1 * var(--간격-기본)) 0;padding:0 var(--간격-기본);font-size:var(--글자-12);font-weight:var(--굵기-600);color:var(--강조)}
.ds-set{position:absolute;top:var(--간격-묶음);right:var(--간격-묶음)}
.ds-set>.ds-m{width:var(--크기-28);justify-content:center;padding:0;color:var(--회색-8)}
.ds-b{flex:1;min-height:0;display:flex;flex-direction:column;overflow:auto}
.ds-b.rows{display:block;overflow:hidden;margin:0 calc(-1 * var(--간격-기본))}
.ds .bd-in{padding-bottom:0}
.ds .bd.list .bd-in{padding-right:0}
.ds .bd.list .bd-r{height:var(--크기-44);min-height:0;padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4)}
.ds .bd.list .ri{width:var(--크기-28);height:var(--크기-28)}
.ds .bd.list .ri>svg{width:var(--크기-16);height:var(--크기-16)}
.ds .bd.list .bd-m{flex-direction:row;align-items:baseline;gap:var(--간격-기본)}
.ds .bd.list .bd-t{flex:0 1 auto;font-size:var(--글자-14)}
.ds .bd.list .bd-i{flex:1 1 0;min-width:0}
.ds .bd.list .bd-bk{flex-direction:row-reverse}
.ds .bd.list .bd-bk:has(.bd-ck),.ds .bd.list .bd-v:has(>.bd-ck){display:contents}
.ds .bd.list .bd-ck{order:-1;flex:none;width:var(--크기-28);height:var(--크기-28);overflow:hidden;font-size:0}
.ds .bd.list .bd-fr{order:1;width:auto;height:var(--크기-20);padding:0 var(--간격-기본);border-radius:var(--모서리-4);background:var(--회색-2);font-size:var(--글자-12);font-weight:var(--굵기-600);line-height:var(--크기-20);color:var(--회색-8)}
.ds .bd.list .bd-fr.now{background:var(--파랑-1);color:var(--파랑-7-2)}
.ds .bd.list .bd-fr>small{display:inline;margin-left:var(--간격-붙임);color:inherit}
.ds .bd.list.t5 .bd-fr>small,.ds .bd.list.t5 .bd-fr~.bd-bk:not(:has(.bd-ck)){display:none}
.ds-no{margin:auto;color:var(--회색-6)}
.ds-pie{margin:auto 0;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:var(--간격-칸여백) var(--크기-32)}
.ds-ls{flex:1 1 var(--크기-160)}
.ds-o{flex:none;width:var(--크기-112);height:var(--크기-112);border-radius:var(--모서리-원);background:var(--img);display:flex;align-items:center;justify-content:center}
.ds-o>span{width:var(--크기-72);height:var(--크기-72);border-radius:var(--모서리-원);background:var(--회색-1);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:var(--글자-16);font-weight:var(--굵기-700)}
.ds-o small{font-size:var(--글자-12);font-weight:var(--굵기-400);color:var(--회색-6)}
.ds-l{display:flex;align-items:center;gap:var(--간격-기본);min-height:var(--크기-24)}
.ds-l>i{flex:none;width:var(--크기-10);height:var(--크기-10);border-radius:var(--모서리-원);background:var(--c)}
.ds-l>small{font-size:var(--글자-12);color:var(--회색-6)}
.ds-l.bar{gap:var(--간격-칸여백);min-height:var(--크기-36)}
.ds-l>.ds-w{flex:0 0 20%}
.ds-l>b,.ds-cs b{font-weight:var(--굵기-600)}
.ds-br{flex:1;height:var(--크기-12);border-radius:var(--모서리-4);background:var(--회색-2);overflow:hidden}
.ds-br>i{display:block;width:var(--w);height:100%;border-radius:var(--모서리-4);background:var(--파랑-4)}
.ds-ar{position:relative;flex:1;margin:var(--크기-18) 0 0 var(--크기-40);color:var(--파랑-4)}
.ds-ar>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.ds-g{position:absolute;left:0;right:0;bottom:var(--h);border-bottom:var(--선-구분);font-size:var(--글자-12);color:var(--회색-6)}
.ds-g:first-child{border-color:var(--회색-3)}
.ds-g>span{position:absolute;right:100%;bottom:0;padding-right:var(--간격-기본);transform:translateY(50%);white-space:nowrap}
.ds-cs{position:absolute;inset:0;display:flex}
.ds-cs>div{position:relative;flex:1;min-width:0}
.ds-cs i{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:var(--크기-24);max-width:70%;height:var(--h);border-radius:var(--모서리-4) var(--모서리-4) 0 0;background:var(--회색-3)}
.ds-cs.mon i{background:var(--파랑-4);opacity:.45}
.ds-cs i.hot{background:var(--파랑-4);opacity:1}
.ds-cs b{position:absolute;left:50%;bottom:calc(var(--h) + var(--간격-붙임));transform:translateX(-50%);font-size:var(--글자-12);color:var(--회색-9);white-space:nowrap}
.ds-cs.dot i{bottom:var(--h);width:var(--크기-10);height:var(--크기-10);transform:translate(-50%,50%);box-sizing:border-box;border:var(--선-굵게) solid var(--회색-1);border-radius:var(--모서리-원);background:var(--파랑-4);opacity:1}
.ds-cs.dot i.hot{width:var(--크기-14);height:var(--크기-14)}
.ds-cs.dot b{bottom:calc(var(--h) + var(--간격-기본))}
.ds-x{flex:none;display:flex;margin-left:var(--크기-40);padding-top:var(--간격-붙임);font-size:var(--글자-12);line-height:1.5;text-align:center;color:var(--회색-6)}
.ds-add{grid-column:1/-1;justify-self:start}
.vp.card{width:var(--크기-320);gap:var(--간격-6);cursor:default}
.vp.card .bd-sg{flex:1}
.vp.card .bd-sg>button{flex:1;padding:0}
.vp.card button:disabled{color:var(--회색-3);cursor:default}
.ds-nm{flex:1;height:var(--크기-32)}
`;
const TALL = { "보통": 3, "크게": 6 }, MANY = 12, WIDE = 8;   /* 카드에 보이는 줄 수: 목록은 높이대로, 나머지 줄 보기는 열둘 · 막대는 여덟까지 세로, 넘으면 가로 줄 */
const short = (n) => (n >= 1e4 ? (n / 1e4).toLocaleString("ko-KR", { maximumFractionDigits: 1 }) + "만" : n.toLocaleString("ko-KR"));
const AGG = ["합계", "평균"], typeName = (t) => t + (isChart(t) ? " 차트" : isCal(t) ? " 캘린더" : "");

export function dash(box, o) {
  [viewPopCss, boardCss, numCss, dashCss].forEach(style);
  let s = T.init({ rows: o.rows, cols: o.cols, groupMax: 0 }), els = [], pop = null, FP = null, quiet = false, dead = false;
  const C = Object.fromEntries(o.cols.map((c) => [c.key, c])), label = (k) => C[k].label;
  const D = o.cols.map((c) => Object.assign({}, c, { opts: c.input === "고르기" ? o.opts(c.key) : null }));   /* 옵션까지 아는 열 */
  box.className += " ds"; box.tabIndex = 0; box.setAttribute("role", "group"); box.setAttribute("aria-label", o.noun + " 대시보드"); box.innerHTML = '<div class="ds-in"></div>'; const grid = box.firstChild;

  const cards = () => clean(s.slots && s.slots.cards, D);
  const save = (L) => send({ type: "slots", value: { cards: L } }), patch = (i, x) => save(cards().map((c, n) => (n === i ? fits(Object.assign({}, c, x)) : c)));
  const rowsOf = (c) => (c.filter || (c.sort && c.sort.length) ? o.sift(s.rows, c.filter, c.sort) : s.rows);
  /* 적은 이름이 없으면 카드가 하는 일 그대로: 거른 값 + 나눈 열 + 세는 것 */
  function nameOf(c) {
    const R = (c.filter && c.filter.rules) || [], cut = R.length === 1 && R[0][1] === "is" && Array.isArray(R[0][2]) ? R[0][2].join(" · ") + " " : "", what = c.agg ? label(c.num) + " " + c.agg : o.noun + (c.t === "숫자" ? " 수" : "");
    return c.name || (c.on ? "이번 달 " : "") + cut + (isChart(c.t) ? (C[c.by].time ? "달" : label(c.by)) + "별 " : "") + what;
  }
  const say = (c, n) => (n == null ? "–" : c.agg ? o.sayNum(c.num, n) : n.toLocaleString("ko-KR") + o.unit);
  /* 머리 아래 한 줄: 몇 개인지 · 어느 차례인지 */
  const under = (c, rows) => { const x = (c.sort || [])[0]; return isChart(c.t) ? o.noun + (c.agg ? " " + rows.length.toLocaleString("ko-KR") + o.unit : " " + say(c, rows.length)) : rows.length.toLocaleString("ko-KR") + o.unit + (x ? " · " + (C[x[0]].time ? (x[1] === "desc" ? "최근 순" : "빠른 순") : label(x[0]) + " 순") : ""); };
  function number(c, rows, i) {
    if (c.on) { const m = monthly(rows, c, o.value, ymd(new Date())), d = Math.round((m.now - m.was) * 100) / 100; return numBody(say(c, m.now), { t: (d > 0 ? "▲ " : d < 0 ? "▼ " : "- ") + "전월 대비 " + (d > 0 ? "+" : "") + say(c, d), up: d }, !i); }
    const st = !c.agg && D.find((x) => x.key === o.hint.state && x.by), S = st ? tally(rows, { by: st.key }, o.value, st).filter((x) => x.k) : [];   /* 줄 수 = 상태마다 몇, 합계 · 평균 = 몇 줄에서 */
    return numBody(say(c, calc(rows, c, o.value)), { t: c.agg ? o.noun + " " + rows.length.toLocaleString("ko-KR") + o.unit : S.length > 1 ? S.slice(0, 3).map((x) => x.k + " " + x.n).join(" · ") : "" }, !i);
  }
  const none = '<div class="ds-no">보일 것이 없습니다</div>', keyName = (c, k) => (k === null ? "그 밖" : k === "" ? label(c.by) + " 없음" : k);
  function chart(c, rows) {
    const col = D.find((x) => x.key === c.by), L = tally(rows, c, o.value, col), max = Math.max(...L.map((x) => x.n)); if (!L.length || max <= 0) return none;
    if (c.t === "원") {
      const S = slices(L), all = S.reduce((a, x) => a + x.n, 0), ink = tones(tally(o.rows, c, o.value, col).map((x) => x.k), col.opts, (n) => toneOf(n)[2]), tone = (k) => "var(--" + (ink[k] || REST) + ")", GAP = S.length > 1 ? 0.6 : 0; let at = 0;
      const arc = S.map((x) => { const a = at, b = (at += (x.n / all) * 100); return tone(x.k) + " " + a + "% " + (b - GAP) + "%,var(--회색-1) " + (b - GAP) + "% " + b + "%"; }).join(",");
      return '<div class="ds-pie"><div class="ds-o" aria-hidden="true" style="--img:conic-gradient(' + arc + ')"><span><small>합계</small>' + short(all) + '</span></div><div class="ds-ls">' + S.map((x) => { const t = keyName(c, x.k); return '<div class="ds-l" title="' + esc(t) + '"><i style="--c:' + tone(x.k) + '"></i><span>' + esc(t) + "</span>" + esc(say(c, x.n)) + "<small>" + Math.round((x.n / all) * 100) + "%</small></div>"; }).join("") + "</div></div>";
    }
    const T4 = scale(max, !c.agg), pct = (n) => ((Math.max(0, n) / T4[T4.length - 1]) * 100).toFixed(1), hot = col.time ? L.length - 1 : L.findIndex((x) => x.n === max), dot = c.t === "선", name = (x) => (col.time ? Number(x.k.slice(5)) + "월" : keyName(c, x.k)), full = (x) => esc((col.time ? x.k : name(x)) + " · " + say(c, x.n));
    if (!dot && L.length > WIDE && !col.time) return L.map((x) => '<div class="ds-l bar" title="' + full(x) + '"><span class="ds-w">' + esc(name(x)) + '</span><div class="ds-br"><i style="--w:' + ((Math.max(0, x.n) / max) * 100).toFixed(1) + '%"></i></div><b>' + short(x.n) + "</b></div>").join("");
    return '<div class="ds-ar">' + T4.map((n) => '<div class="ds-g" style="--h:' + pct(n) + '%"><span>' + short(n) + "</span></div>").join("") + (dot ? line(L.map((x, i) => [(((i + 0.5) / L.length) * 100).toFixed(2), 100 - pct(x.n)])) : "") +
      '<div class="ds-cs' + (dot ? " dot" : col.time ? " mon" : "") + '">' + L.map((x, i) => '<div title="' + full(x) + '" style="--h:' + pct(x.n) + '%"><i' + (i === hot ? ' class="hot"' : "") + "></i>" + (i === hot || (!dot && x.n) ? "<b>" + short(x.n) + "</b>" : "") + "</div>").join("") + '</div></div><div class="ds-x">' + L.map((x) => "<span>" + esc(name(x)) + "</span>").join("") + "</div>";
  }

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
    agg: () => ["무엇을 셀까요", [{ key: "", label: o.noun + " 수" }].concat(D.filter((c) => c.num).flatMap((c) => AGG.map((a) => ({ key: a + "|" + c.key, label: c.label + " " + a })))), (k) => (k ? { agg: k.split("|")[0], num: k.slice(k.indexOf("|") + 1) } : { agg: undefined, num: undefined })],
    on: () => ["언제 것을 셀까요", [{ key: "", label: "전체" }].concat(D.filter((c) => c.time && c.by).map((c) => ({ key: c.key, label: "이번 달 " + c.label }))), (k) => ({ on: k || undefined })],
    sort: () => ["정렬할 항목", [{ key: "", label: "기본 순서" }].concat(D.filter((c) => c.input !== "파일")), (k) => ({ sort: k ? [[k, "asc"]] : undefined })],
  };
  function panel() {
    const c = cards()[pop.i], line = (name, act, t) => slotLine(name, t, act), R = (c.filter && c.filter.rules) || [], x = (c.sort || [])[0], host = pop.host; if (pop.name) { pop.name.destroy(); pop.name = null; }
    const vp = (h) => { host.innerHTML = '<div class="vp card" role="dialog" aria-label="카드 설정">' + h + "</div>"; };
    if (pop.at === "filter") { host.innerHTML = ""; FP = filterPop(host, { cols: o.filters, note: () => "", get: () => cards()[pop.i].filter || { any: false, rules: [] }, set: (v) => { patch(pop.i, { filter: v && v.rules.length ? v : undefined }); }, close: back }); return; }
    if (pop.at === "slot") return vp(o.slotsPop(c.t, c.slots, pop.slot));
    if (pop.at) { const [t, L] = PICK[pop.at](); return vp(vpPick(t, t, L, "set")); }
    vp('<div class="vp-slot"><span>이름</span><span class="ds-nm"></span></div>' + line("종류", "kind", typeName(c.t)) + (isChart(c.t) ? line("나눌 항목", "by", label(c.by)) : "") + (isRows(c.t) || isCal(c.t) ? "" : line("세는 것", "agg", c.agg ? label(c.num) + " " + c.agg : o.noun + " 수")) + (c.t === "숫자" && D.some((x) => x.time && x.by) ? line("기간", "on", c.on ? "이번 달 " + label(c.on) : "전체") : "") + line("필터", "filter", R.length ? R.length + "개" : "없음") +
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
  const H = {
    click(e) { const v = e.target.closest(".vp.card [data-vp]"), b = e.target.closest("[data-ds]"); if (v) { e.stopPropagation(); return pop.at ? VP[v.dataset.vp](v) : ((pop.at = v.dataset.k), panel(), inView()); } if (b) ACT[b.dataset.ds](b); else if (!e.target.closest("[data-row],.ds-set")) send({ type: "away" }); },
    keydown(e) { if (e.target === box && (e.ctrlKey || e.metaKey) && /^[zZyY]$/.test(e.key)) send({ type: "key", key: e.key, ctrl: true, shift: e.shiftKey }, e); },
  };
  Object.keys(H).forEach((k) => box.addEventListener(k, H[k]));
  const ro = new ResizeObserver(draw); ro.observe(box); draw();
  return { el: box, send, redraw: draw, focus: () => { if (!box.contains(document.activeElement)) box.focus({ preventScroll: true }); }, show() {}, state: () => s, slots: () => ({}), chips: () => [], first: () => ({ slots: { cards: firstCards(D, o.hint) } }),
    destroy() { dead = true; close(); ro.disconnect(); els.forEach(drop); Object.keys(H).forEach((k) => box.removeEventListener(k, H[k])); } };
}
