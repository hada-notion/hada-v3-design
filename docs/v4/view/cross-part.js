// 교차표 보기 — 줄 목록을 '줄 축 × 열 축'으로 모아 보는 보기 하나. 표(table/draw.js)와 같은 이음새(view/plain.js)이고 그림은 교차표 마스터(cross/draw.js), 계산은 cross/logic.mjs.
//   crossPart(box, o) → plain.js 와 같은 것 · o = plain.js 의 것 + { axes(보기 상태) → { y, x, v, unit, blank } 또는 null, col(열) → 선언, opts(열) → [{ v, c }], whole(열) 옵션을 비어 있어도 다 세우는가, day(줄, 열), vals(줄, 열) → [값], value(줄, 열), say(줄, 열) 보이는 글, span() 보는 기간, today(), event(줄) → 여럿 판의 한 줄(cal 일정 꼴) }
//   칸에 하나 = 누르면 그 줄의 보조창 · 여럿 = 누르면 목록 판. 칸 값이 없으면 개수. 날짜(일) 열은 좁은 칸에 첫 글자 + 색
// 규칙: 서버 저장소 docs/기준/화면/보기-어긋남-261219.md 14장(교차표) — 칸에서 바로 고치기 · 빈 칸에서 추가 · 칸 아이콘은 아직 없음(보조창에서 고침)
import { css, esc, style } from "../core/dom.js?v=94ff9348";
import { step, weekday } from "../core/span.mjs?v=94ff9348";
import { DOW, calCss } from "../cal/draw.js?v=94ff9348";
import { crossCss, crossHtml } from "../cross/draw.js?v=94ff9348";
import { ends, isDay, short, tally } from "../cross/logic.mjs?v=94ff9348";
import { pickCell, toneOf } from "../inputs/pick-board/draw.js?v=94ff9348";
import { morePop } from "./more-pop.js?v=94ff9348";
import { plain } from "./plain.js?v=94ff9348";
const partCss = css`
.cv{display:inline-flex;align-items:center;justify-content:center;gap:var(--간격-2);min-width:var(--크기-20);max-width:100%;height:var(--크기-24);margin:var(--간격-1);padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);background:var(--bg);color:var(--ink);font-family:inherit;font-size:var(--글자-13);cursor:pointer}
.cv.low{height:var(--크기-20);padding:0 var(--간격-붙임);font-size:var(--글자-12);font-weight:var(--굵기-500)}
.cv>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cv.on,.cv:focus-visible{outline:none;box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.cv small{flex:none;color:inherit}
`;
const md = (d) => d.slice(5).replace("-", ".");
export function crossPart(box, o) {
  [calCss, crossCss, partCss].forEach(style); let cell = new Map();
  const none = "없음", tone = (k, v) => toneOf((o.opts(k).find((x) => x.v === v) || {}).c || "없음"), dayHead = (unit, long) => (d) => (!d ? { t: none } : unit === "달" ? { t: d.replace("-", ".") } : unit === "주" ? { t: md(d) + "–" + md(step("day", d, 6)) } : { t: long ? md(d) : String(+d.slice(8)), s: DOW[weekday(d)], hue: d === o.today() ? " now" : weekday(d) === 0 ? " sun" : weekday(d) === 6 ? " sat" : "" });
  function html(rows, S) {
    const P = o.axes(S); cell = new Map(); if (!P || !rows.length) return "";
    const Y = o.col(P.y), X = o.col(P.x), V = P.v && o.col(P.v), T = tally(rows, P, { isDay: (k) => isDay(o.col(k)), day: o.day, vals: o.vals, order: (k) => o.opts(k).map((x) => x.v), whole: o.whole, span: o.span() }), low = isDay(X) && P.unit === "일", sum = ends(V, V ? o.opts(P.v).map((x) => x.v) : []), get = V && ((row) => o.value(row, P.v)), n = (R) => (e) => e.of(R, get);
    const head = (c, k) => { if (isDay(c)) return dayHead(P.unit, c === Y || !o.span())(k); const x = o.opts(c.key).find((q) => q.v === k); return { t: k || none, face: k && x && x.c && !c.link ? pickCell({ opts: [x] }, k) : "" }; }, name = (c, k) => head(c, k).t, all = (a, k) => rows.filter((row) => a.has(row) && a.get(row).has(k)), side = (K, L, of) => { const M = new Map(); L.forEach((k) => of(k).forEach((row) => { if (!M.has(row)) M.set(row, new Set()); M.get(row).add(k); })); return M; };
    const inY = side("y", T.ys, (y) => T.xs.flatMap((x) => T.at(y, x))), inX = side("x", T.xs, (x) => T.ys.flatMap((y) => T.at(y, x)));
    const draw = (y, x) => {
      const R = T.at(y.k, x.k); if (!R.length) return ""; const one = R.length === 1, v = V ? R.map((r) => o.say(r, P.v)).find(Boolean) || "" : "", t = V ? (V.input === "체크" ? (R.some((r) => o.value(r, P.v) === true) ? "✓" : "–") : v || "–") : String(R.length), Z = V && V.input === "고르기" ? tone(P.v, v) : toneOf("없음"), key = y.k + "\n" + x.k, tip = one ? o.title(R[0]) + (v ? " · " + v : "") : R.length + o.unit; if (!one) cell.set(key, { R, t: name(Y, y.k) + " · " + name(X, x.k) });
      return '<button type="button" tabindex="-1" class="cv' + (low ? " low" : "") + '"' + (one ? ' data-id="' + esc(R[0]) + '"' : ' data-cell="' + esc(key) + '"') + ' title="' + esc(tip) + '" style="--bg:var(--' + Z[0] + ");--ink:var(--" + Z[1] + ')"><span>' + esc(low && V && V.input === "고르기" && v ? short(v, o.opts(P.v).map((q) => q.v)) : t) + "</span>" + (V && !one ? "<small>+" + (R.length - 1) + "</small>" : "") + "</button>";
    };
    const line = (c, k) => Object.assign({ k }, head(c, k));
    return crossHtml({ name: Y.label + " × " + X.label, full: !low, corner: Y.label, ys: T.ys.map((k) => line(Y, k)), xs: T.xs.map((k) => line(X, k)), cell: draw, ends: sum.map((e) => ({ t: e.t, at: (y) => n(all(inY, y.k))(e) })), foot: sum.map((e) => ({ t: e.t, at: (x) => n(all(inX, x.k))(e) })) });
  }
  const POP = morePop(box, (row) => { V1.send({ type: "pick", row, col: o.lead }); o.fx({ t: "aside", row, col: o.lead }); });
  const first = (e) => { const b = e.target.closest("[data-cell]"), c = b && cell.get(b.dataset.cell); if (!c) return; e.stopPropagation(); POP.open(b, c.t + " · " + c.R.length + o.unit, c.R.map(o.event)); };
  box.addEventListener("click", first, true);
  const V1 = plain(box, Object.assign({}, o, { draw: (rows, S) => html(rows, S) || o.none() }));
  return Object.assign({}, V1, { destroy() { POP.destroy(); box.removeEventListener("click", first, true); V1.destroy(); } });
}
