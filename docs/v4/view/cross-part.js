// 교차표 보기 — 줄 목록을 '줄 축 × 열 축'으로 모아 보고 칸에서 바로 고치는 보기 하나. 표(table/draw.js)와 같은 이음새(view/plain.js)이고 그림은 교차표 마스터(cross/draw.js), 계산은 cross/logic.mjs.
//   crossPart(box, o) → plain.js 와 같은 것 + { sheet() 인쇄할 글 } · o = plain.js 의 것 + { axes(보기 상태) → axesOf 의 답 또는 null, look(보기 상태) → { order 줄 차례, by 묶는 열, icon 아이콘으로 보임, icons { 옵션: 아이콘 }, off 감춘 합계 열 [열쇠] }, col(열) → 선언, opts(열) → [{ v, c }](거른 것은 뺀),
//     whole(열) 옵션을 비어 있어도 다 세우는가, day(줄, 열), vals(줄, 열) → [값], value(줄, 열), say(줄, 열) 보이는 글, dim() → 흐린 줄 Set, span() 메뉴가 보는 기간(없으면 스스로 넘김), event(줄) → 여럿 판의 한 줄(cal 일정 꼴),
//     edit(줄, 열, 자리, 끝남) 입력기를 엶, fill(칸 { y, x }) → 새 줄에 넣을 값 또는 null, blank(값들, 열, 자리, 끝남) 빈 칸의 입력기, set(줄, 열, 값), make(값들, 열, 값) 새 줄, head(열, 값, 누른 자리) 이 값만 보기 · 빼기, icons() 아이콘 고르는 판을 엶 }
//   한 번 누름 = 고름(하나면 보조창 · 여럿이면 목록 판) · 한 번 더 · Enter = 값 고치기(빈 칸은 새 기록) · 숫자 키 = n째 옵션 · 방향키 = 옆 칸 · Esc = 풂 · 머리 = 그 값만 보기 · 묶음 머리 = 접기
// 규칙: 서버 저장소 docs/기준/화면/보기-어긋남-261219.md 14장 · 14-1(시안 22판 = 시안/보기-시안-41판.html) · 휴대폰도 같은 표(대표 261224 PC 와 1:1)
import { css, esc, style } from "../core/dom.js?v=21685222";
import { step, weekday, ymd } from "../core/span.mjs?v=21685222";
import { icon } from "../icons/icon.js?v=21685222";
import { DOW, calCss } from "../cal/draw.js?v=21685222";
import { crossCss, crossHtml } from "../cross/draw.js?v=21685222";
import { ends, foot, isDay, ranked, short, solo, tally, term } from "../cross/logic.mjs?v=21685222";
import { pickCell, toneOf } from "../inputs/pick-board/draw.js?v=21685222";
import { spanCss, spanNav } from "../page/span.js?v=21685222";
import { morePop } from "./more-pop.js?v=21685222";
import { plain } from "./plain.js?v=21685222";
const partCss = css`
.pn.xp{overflow:hidden;padding-top:var(--간격-칸여백)}
.pv-tab .xp{padding-right:var(--간격-틀)}
.xp>.pd{padding:0 0 var(--간격-기본);margin:0}
.xp-b{align-self:flex-start;box-sizing:border-box;max-width:100%;min-height:0;overflow:auto;border:var(--선-구분)}   /* 둘레선은 굴리는 틀에 — 표가 좁으면 표만큼만 */
.xp-l{height:var(--크기-24);padding:0;border:0;background:none;font:inherit;color:var(--강조);text-decoration:underline;cursor:pointer}
.xp-in{position:fixed;z-index:var(--층-겹침-위);min-width:var(--크기-120);height:var(--크기-36);background:var(--회색-1)}
`;
const md = (d) => +d.slice(5, 7) + "." + +d.slice(8), today = () => ymd(new Date()), MOVE = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }, NONE = "비어 있음";
export const markOf = (v, opts, K) => (K.icon && K.icons[v] ? icon(K.icons[v], 14, 2) : esc(short(v, opts)));
export function crossPart(box, o) {
  [spanCss, calCss, crossCss, partCss].forEach(style); box.classList.add("xp"); const fold = new Set();
  let own = "", G = null, at = null, host = null, seen = "", was = null;
  const toneIn = (k, v) => toneOf((o.opts(k).find((x) => x.v === v) || {}).c || "없음"), chip = (k, v, t, wide, tip) => { const Z = toneIn(k, v); return '<span class="cr-m' + (wide ? " w" : "") + '" title="' + esc(tip || v) + '" style="--bg:var(--' + Z[0] + ");--ink:var(--" + Z[wide ? 3 : 1] + ')">' + t + "</span>"; };
  /* 모은 것 한 벌: 줄 · 열 · 칸의 줄들 · 합계 */
  function gather(rows, S) {
    const P = o.axes(S); if (!P) return null; const K = o.look(S), Y = o.col(P.y), X = o.col(P.x), V = P.v ? o.col(P.v) : null, D = isDay(Y) ? P.y : isDay(X) ? P.x : "", low = isDay(X) && P.unit === "일", opts = V ? o.opts(P.v).map((x) => x.v) : [];
    if (D && !o.span() && !own) { const L = rows.map((r) => o.day(r, D)).filter(Boolean).sort(), now = term(P.unit, today()); own = !L.length || L.some((d) => d >= now.from && d <= now.to) ? today() : L[L.length - 1]; }   /* 처음은 이번 기간, 거기 기록이 없으면 가장 늦은 기록의 기간 */
    const N = D && !o.span() ? term(P.unit, own) : null, span = o.span() || N, R = N ? rows.filter((r) => { const d = o.day(r, D); return d >= N.from && d <= N.to; }) : rows, get = V && ((r) => o.value(r, P.v));
    const T = tally(R, P, { isDay: (k) => isDay(o.col(k)), day: o.day, vals: o.vals, order: (k) => o.opts(k).map((x) => x.v), whole: o.whole, span }), rowOf = (y) => { const M = new Set(); T.xs.forEach((x) => T.at(y, x).forEach((r) => M.add(r))); return [...M]; }, all = new Map(T.ys.map((y) => [y, rowOf(y)])), E = ends(V, opts, P.sum), F = foot(V, P.sum);
    const ys = ranked(T.ys, K.order, (y, k) => { const e = E.find((x) => x.k === k); return e ? e.n(all.get(y), get) : 0; }), by = K.by && solo(R, (r) => (isDay(Y) ? [o.day(r, P.y)] : o.vals(r, P.y)), (r) => o.say(r, K.by));
    return { P, K, Y, X, V, D, N, R, T, E, F, ys, all, by, get, low, opts, letter: low && V && V.input === "고르기" };
  }
  const headOf = (c, k) => { const u = G.P.unit; if (!isDay(c) || !k) return { t: k || NONE }; const now = u === "일" ? today() : u === "달" ? today().slice(0, 7) : ""; return u === "달" ? { t: +k.slice(5) + "월", hue: k === now ? " now" : "" } : u === "주" ? { t: md(k) + "~", hue: k <= today() && step("day", k, 6) >= today() ? " now" : "" } : { t: String(+k.slice(8)), s: DOW[weekday(k)], hue: k === now ? " now" : weekday(k) === 0 ? " sun" : weekday(k) === 6 ? " sat" : "" }; };
  const nameOf = (c, k) => (isDay(c) && k && G.P.unit === "일" ? md(k) + "(" + DOW[weekday(k)] + ")" : headOf(c, k).t);
  function cell(y, x) {
    const L = y.group ? [] : G.T.at(y.k, x.k), n = L.length; if (!n) return ""; const { V, P } = G, more = n > 1 && V ? '<span class="cr-u">+' + (n - 1) + "</span>" : ""; if (!V) return '<span class="cr-m w" style="--bg:var(--회색-2);--ink:var(--회색-9)">' + n + "</span>";
    const row = L[0], v = o.say(row, P.v), tip = o.title(row) + " · " + (v || NONE); if (V.input === "체크") return (o.value(row, P.v) === true ? icon("check", 16, 2) : "–") + more; if (V.input !== "고르기") return esc(v || "–") + more;
    return (v ? chip(P.v, v, G.letter ? markOf(v, G.opts, G.K) : (G.K.icon && G.K.icons[v] ? icon(G.K.icons[v], 14, 2) : "") + esc(v), !G.letter, tip) : "–") + more;
  }
  function tableHtml(S) {
    const { P, K, Y, X, V, E, F, all, get } = G, dim = o.dim(), face = (k) => { const x = o.opts(P.y).find((q) => q.v === k); return k && x && x.c && !Y.link ? pickCell({ opts: [x], kind: Y.kind }, k) : ""; }, line = (k) => { const h = headOf(Y, k); return { k, t: h.t, s: h.s, face: face(k) }; };
    let L = G.ys.map(line); G.groups = new Map();
    if (G.by) { const O = o.opts(K.by).map((x) => x.v), M = new Map(); G.ys.forEach((y) => { const g = G.by.get(y) || ""; M.set(g, (M.get(g) || []).concat(y)); }); const names = [...M.keys()].sort((a, b) => (a === "") - (b === "") || (O.indexOf(a) + 1 || 999) - (O.indexOf(b) + 1 || 999) || a.localeCompare(b, "ko", { numeric: true })); L = names.flatMap((g) => { G.groups.set(g, M.get(g)); return [{ group: true, k: g, t: g || NONE, s: M.get(g).length + "줄", fold: fold.has(g) }].concat(fold.has(g) ? [] : M.get(g).map(line)); }); }
    G.lines = L; G.xs = G.T.xs.map((k) => Object.assign({ k }, headOf(X, k))); const many = (ys) => [...new Set(ys.flatMap((y) => all.get(y)))], inCol = (ys, x) => [...new Set(ys.flatMap((y) => G.T.at(y, x)))], R = many(G.ys), shownEnds = E.filter((e) => !K.off.includes(e.k));
    return crossHtml({ name: Y.label + " × " + X.label, live: true, low: G.low, corner: Y.label + " \\ " + X.label, ys: L, xs: G.xs, cell, mine: (y, x) => (at && at.y === y.k && at.x === x.k && !y.group ? " at" : "") + (G.T.at(y.k, x.k).some((r) => dim.has(r)) ? " off" : ""), total: (y, x) => (F ? F(inCol(G.groups.get(y.k), x.k), get) : ""),
      ends: shownEnds.map((e) => ({ k: e.k, t: e.t + (P.sum === "pct" && e.v ? " %" : ""), face: e.v ? chip(P.v, e.v, markOf(e.v, G.opts, K)) : "", at: (y) => e.of(y.group ? many(G.groups.get(y.k)) : all.get(y.k), get), all: e.of(R, get) })), foot: F ? [{ t: "합계", at: (x) => F(inCol(G.ys, x.k), get) }] : [] });
  }
  const legend = (act) => (!G.letter ? "" : '<div class="cr-k">' + G.opts.map((v) => "<span>" + chip(G.P.v, v, markOf(v, G.opts, G.K)) + esc(v) + "</span>").join("") + (act ? '<button type="button" class="xp-l" data-xp="icons">아이콘 바꾸기</button>' : "") + "</div>");
  function html(rows, S) {
    const w = box.querySelector(".xp-b"); if (w) was = [w.scrollLeft, w.scrollTop]; G = gather(rows, S); if (!G || (!rows.length)) return "";
    return (G.N ? spanNav({ unit: G.N.unit, label: G.N.label }) : "") + '<div class="xp-b">' + tableHtml(S) + "</div>" + legend(true);
  }
  /* 굴린 자리는 그대로. 다른 기간 · 다른 축이면 오늘 열이 가운데로 */
  function after() { const w = box.querySelector(".xp-b"); if (!w || !G) return; const key = [G.P.y, G.P.x, G.P.unit, G.N ? G.N.from : (o.span() || {}).from].join("|"), now = w.querySelector("thead .now"); if (key === seen && was) [w.scrollLeft, w.scrollTop] = was; else w.scrollLeft = now ? now.offsetLeft - w.clientWidth / 2 : 0; seen = key; }
  // ── 칸 ──
  const cellEl = () => box.querySelector(".x.at"), here = () => (at && G ? G.T.at(at.y, at.x) : []), off = () => { if (host) { host.remove(); host = null; } };
  function pickAt(y, x, quiet) { at = { y, x }; const L = here(); POP.off(); if (L.length === 1 && !quiet) { V1.send({ type: "pick", row: L[0], col: o.lead }); o.fx({ t: "aside", row: L[0], col: o.lead }); } else { V1.send({ type: "away" }); V1.redraw(); } const el = cellEl(); if (el && quiet) el.scrollIntoView({ block: "nearest", inline: "nearest" }); if (el && L.length > 1 && !quiet) list(el, L); }
  const list = (el, L) => POP.open(el, nameOf(G.Y, at.y) + " · " + nameOf(G.X, at.x) + " · " + L.length + o.unit, L.map(o.event));
  /* 입력기는 칸 위에 따로 얹음 — 값이 저장되며 표가 다시 그려져도 남음 */
  function seat() { off(); const r = cellEl().getBoundingClientRect(); host = document.createElement("div"); host.className = "xp-in"; Object.assign(host.style, { left: Math.min(r.left, innerWidth - 128) + "px", top: r.top + "px", width: r.width + "px" }); box.parentNode.append(host); return host; }
  const over = () => { off(); V1.redraw(); box.focus({ preventScroll: true }); };
  /* 값 고치기: key = 숫자 키로 고른 옵션 */
  function edit(v) {
    const L = here(), { V, P } = G; if (!cellEl()) return; if (L.length > 1) return list(cellEl(), L); const row = L[0];
    if (row != null) { if (!V || V.ro) return pickAt(at.y, at.x); if (V.input === "체크") return o.set(row, P.v, o.value(row, P.v) !== true); return v ? o.set(row, P.v, v) : o.edit(row, P.v, seat(), over); }
    const F = o.fill(at, P); if (!F) return; if (!V || V.input === "체크" || v) return o.make(F, V ? P.v : "", V ? v || true : ""); o.blank(F, P.v, seat(), over);
  }
  const H = {
    click(e) {
      const td = e.target.closest("[data-c]"), head = e.target.closest("[data-ax]"), b = e.target.closest("[data-pg],[data-xp]"), stop = () => { e.stopImmediatePropagation(); box.focus({ preventScroll: true }); };
      if (b) { stop(); if (b.dataset.xp) return o.icons(); if (b.dataset.pg === "span") { const n = +b.dataset.d; own = n ? term(G.P.unit, own, n).from : today(); at = null; POP.off(); V1.redraw(); } return; }
      if (head) { const { ax, k } = head.dataset; stop(); if (ax === "g") { if (!fold.delete(k)) fold.add(k); V1.redraw(); } else if (ax !== "e" && k) o.head(ax === "y" ? G.Y : G.X, k, head, G.P.unit); return; }
      if (!td) return; stop(); const [i, j] = td.dataset.c.split(",").map(Number), y = G.lines[i].k, x = G.xs[j].k; if (at && at.y === y && at.x === x) edit(); else pickAt(y, x);
    },
    keydown(e) {
      if (!at || !G || e.ctrlKey || e.metaKey || e.altKey) return; const eat = () => { e.preventDefault(); e.stopImmediatePropagation(); }, m = MOVE[e.key] || (e.key === "Tab" ? [0, e.shiftKey ? -1 : 1] : null);
      if (m) { const L = G.lines.filter((y) => !y.group), i = L.findIndex((y) => y.k === at.y) + m[0], j = G.xs.findIndex((x) => x.k === at.x) + m[1]; if (L[i] && G.xs[j]) { eat(); pickAt(L[i].k, G.xs[j].k, true); } else if (e.key !== "Tab") eat(); return; }
      if (e.key === "Enter" || e.key === "F2") { eat(); edit(); } else if (e.key === " ") { eat(); if (here().length) pickAt(at.y, at.x); } else if (e.key === "Escape") { eat(); at = null; POP.off(); V1.send({ type: "away" }); V1.redraw(); }
      else if (/^[1-9]$/.test(e.key) && G.V && G.V.input === "고르기" && G.opts[e.key - 1]) { eat(); edit(G.opts[e.key - 1]); }
    },
  };
  const POP = morePop(box, (row) => { V1.send({ type: "pick", row, col: o.lead }); o.fx({ t: "aside", row, col: o.lead }); });
  Object.keys(H).forEach((k) => box.addEventListener(k, H[k], true));
  const V1 = plain(box, Object.assign({}, o, { draw: (rows, S) => html(rows, S) || o.none(), after }));
  return Object.assign({}, V1, { sheet: () => '<div class="xp-s">' + tableHtml(V1.state()) + legend() + "</div>", ends: () => (G ? G.E : []), can: (k) => !!G && !!solo(G.R, (r) => (isDay(G.Y) ? [o.day(r, G.P.y)] : o.vals(r, G.P.y)), (r) => o.say(r, k)), destroy() { off(); POP.destroy(); Object.keys(H).forEach((k) => box.removeEventListener(k, H[k], true)); V1.destroy(); } });
}
