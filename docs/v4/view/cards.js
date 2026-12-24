// 요약 화면 — 메뉴 구성의 카드(cards)를 격자에 놓음. 카드마다 다른 메뉴의 줄을 읽어 세고(숫자 · 원 · 막대 · 선), 누르면 같은 조건으로 그 메뉴를 연다. 세는 법(cardIs)이 없는 카드는 준비 중. viewSet 과 같은 약속(show · left · editing · back · destroy)이라 앱은 구별하지 않는다.
//   cardsView(host, spec, env): spec = { group, cards { m 메뉴 구성, listOf(메뉴 key) → 그 메뉴의 명세(menus/server-list.js) 또는 null, now 보던 달 { day } } } · env = 보기 묶음(set.js)과 같음
//     cardIs { 카드: { menu, when 조건, sum 더할 열(없으면 줄 수), unit, t 종류(없으면 숫자), w 폭 1~4칸, h 높이, by 나눌 열(원 · 막대 · 선), on 보는 달만 셀 날짜 열, less [이 카드들의 수를 뺌](menu 대신 of 카드), per 이 카드의 수에서 차지하는 비율(%), term "올해" = 보는 달 대신 그 해(on 과 같이),
//       lines [카드] 달마다 견주는 선 여럿(menu 대신 — 모두 on 이 있는 카드), months 몇 달(없으면 여섯) · 목록 카드: sort [열, "asc" | "desc"] · show [오른쪽에 보일 열] } }
//     화면은 세기만 하고 숫자를 지어내지 않음. 그림 = 메뉴마다의 대시보드와 같은 것(dash/face.js · num.js)
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 판 160 · docs/기준/화면/명세-약속표.md 5장
import { inputOf } from "./inputs.js?v=f8ca6404";
import { condOf } from "../core/cond.mjs?v=f8ca6404";
import { css, esc, on, put, style } from "../core/dom.js?v=f8ca6404";
import { span, step, ymd } from "../core/span.mjs?v=f8ca6404";
import { faceCss, faces, lines, percent, pieceOf } from "../dash/face.js?v=f8ca6404";
import { calc, COLS, fits, HALF, HEIGHTS, isChart, TYPES, YEAR } from "../dash/logic.mjs?v=f8ca6404";
import { numBody, numCss } from "../dash/num.js?v=f8ca6404";
import { helpPop, pageCss, pageFrame, pageHead } from "../page/frame.js?v=f8ca6404";
import { spanCss, spanNav } from "../page/span.js?v=f8ca6404";
import { SOON, loadingBox, stateBox, stateCss } from "../page/state.js?v=f8ca6404";
import { N } from "../values/values.js?v=f8ca6404";

const cardsCss = css`
.ds.sum .ds-in{padding:var(--간격-묶음) var(--간격-틀)}
.ds.sum button.ds-c{font:inherit;text-align:left;cursor:pointer}
.ds.sum button.ds-c:hover{background:var(--바탕-종이)}
.ds.sum :is(button.ds-c,[data-open]):focus-visible{outline:none;border-color:var(--강조)}
.ds.sum .ds-h{padding-right:0}
.ds.sum [data-open]{cursor:pointer}
.ds.sum [data-open]:hover>span{text-decoration:underline}
.ds.sum .ds-b>span{margin:auto 0;color:var(--회색-6)}
`;
const ROWS = { "작게": 2, "보통": 7, "크게": 12 };
const val = (x) => (typeof x === "function" ? x() : x);
export function cardsView(host, spec, env) {
  [pageCss, spanCss, stateCss, faceCss, numCss, cardsCss].forEach(style);
  const { m, listOf, now } = spec.cards, IS = m.cardIs || {}, names = m.cards || Object.keys(IS), tone = m.tone || ["강조-연함", "강조-진함"]; let fold = false, dead = false, seq = 0; if (!now.day) now.day = ymd(new Date());
  host.innerHTML = '<div class="vs">' + pageFrame() + "</div>"; const headEl = host.querySelector('[data-pslot="head"]'), body = host.querySelector(".pg-body"), term = () => span("month", now.day), year = () => span("year", now.day);
  const head = () => put(headEl, pageHead({ path: [{ label: spec.group, up: true }, { label: m.name }], fold, icon: m.icon, tone, title: m.name, help: m.help, row: m.nav === "month" ? spanNav({ unit: "month", label: term().label }) : "" }));
  const cardOf = (k) => { const c = IS[k] || {}; return fits(Object.assign({}, c, { t: TYPES[c.t] ? c.t : "숫자", name: k, agg: c.sum ? "합계" : "", num: c.sum })); }, back = (c) => (c.months || HALF) - 1, dates = (c) => (c.term === YEAR ? year() : term());
  /* 숫자 카드가 여는 조건 = 센 조건 그대로(그 달만 세면 그 달까지) */
  const whenOf = (c) => { const L = [].concat(c.when || [], c.on ? { col: c.on, from: dates(c).from, to: dates(c).to } : []); return L.length > 1 ? { and: L } : L[0]; };
  /* 카드 하나가 읽는 것: 그 메뉴의 줄 가운데 조건에 맞는 것과 그림에 넘길 열. 모르는 메뉴 · 열이면 null(준비 중). 한 달씩 읽는 메뉴는 그 달 줄만 있어 달끼리 견주는 그림도 null */
  function source(k, got) {
    const c = cardOf(k), x = got[c.menu], col = (key) => x.r.cols.find((q) => q.key === key); if (!x || (isChart(c.t) ? !col(c.by) || (x.L.span && col(c.by).input === "날짜") : !["숫자", "목록"].includes(c.t)) || [c.sum, c.on, (c.sort || [])[0]].concat(c.show || []).some((q) => q && !col(q))) return null;
    const hit = condOf(c.when, ymd(new Date())), rows = x.r.rows.filter((row) => hit((q) => x.L.value(row, q))), D = x.r.cols.map((q) => Object.assign({}, q, { opts: q.input === "고르기" ? val(q.opts) || [] : null, time: q.input === "날짜" }));
    return { c, rows, D, whole: !x.L.span, F: faces({ rows, noun: x.L.noun, unit: (!c.sum && c.unit) || x.L.unit || "건", hint: {}, value: x.L.value, sayNum: (q, n) => n.toLocaleString("ko-KR") + (c.unit || ""), day: () => now.day }, D), value: x.L.value };
  }
  /* 카드의 수 하나(보는 달, r 을 주면 그 기간) — less 가 있으면 다른 카드들의 수를 뺌 */
  function count(k, got, r) {
    const c = IS[k]; if (!c || (r && !c.on && !c.of)) return null; if (c.of) return (c.less || []).reduce((a, q) => { const b = count(q, got, r); return a == null || b == null ? null : a - b; }, count(c.of, got, r));
    const s = source(k, got); if (!s) return null; const month = condOf(c.on ? { col: c.on, from: (r || dates(c)).from, to: (r || dates(c)).to } : null); return calc(s.rows.filter((row) => month((q) => s.value(row, q))), s.c, s.value) || 0;
  }
  /* 그림 · 목록 머리에 넣을 줄: on 이 있으면 보는 달만(날짜로 나눈 그림은 달끼리 견주므로 모두) */
  const drawn = (c, s) => { const by = s.D.find((q) => q.key === c.by); if (!c.on || (by && by.time)) return s.rows; const hit = condOf({ col: c.on, ...dates(c) }); return s.rows.filter((row) => hit((q) => s.value(row, q))); };
  /* 달마다 견주는 선 여럿 */
  function trend(c, got) {
    const M = Array.from({ length: back(c) + 1 }, (_, i) => span("month", step("month", term().from, i - back(c)))), L = c.lines.map((name) => ({ name, n: M.map((r) => count(name, got, r)), say: (n) => n.toLocaleString("ko-KR") + ((IS[name] || {}).unit || "") }));
    return L.some((x) => x.n.includes(null)) ? null : lines(M.map((r) => r.from.slice(0, 7).replace("-", ".")), L);
  }
  const sayIn = (L, col, row) => { const say = inputOf(col).say; return say ? say(col, L.value(row, col.key)) : L.text(row, col.key); };   /* 표의 글과 같게(금액의 쉼표 · 원) */
  /* 목록 카드 — 카드 높이에 드는 만큼 */
  function listing(k, c, s) {
    const hit = condOf(whenOf(IS[k]), ymd(new Date())), { L, r } = last[c.menu], [by, way] = c.sort || [], R = r.rows.filter((row) => hit((q) => L.value(row, q))); if (by) R.sort((a, b) => String(L.value(a, by) || "").localeCompare(String(L.value(b, by) || ""), "ko", { numeric: true }) * (way === "desc" ? -1 : 1));
    return R.length ? R.slice(0, ROWS[c.h]).map((row) => '<div class="ds-l" tabindex="0" role="button" data-open="' + esc(row) + '"><span>' + esc(L.rowTitle(row)) + "</span><small>" + esc((c.show || []).map((q) => sayIn(L, r.cols.find((x) => x.key === q), row)).filter(Boolean).join(" · ")) + "</small></div>").join("") : s.F.none;
  }
  function face(k, i, got, cols) {
    const c = cardOf(k), s = source(k, got), n = c.t === "숫자" ? count(k, got) : null, all = c.per && count(c.per, got), many = c.lines && trend(c, got), chart = isChart(c.t) || c.t === "목록", ok = c.lines ? !!many : chart ? !!s : n != null && all !== null, num = c.t === "숫자", tag = num && ok && s ? "button" : "div", key = ' data-pg="card" data-k="' + esc(k) + '"';
    const inner = !ok ? "<span>" + SOON + "</span>" : many || (c.t === "목록" ? listing(k, c, s) : chart ? s.F.chart(c, drawn(c, s)) : c.per ? numBody(all ? percent(n / all) : "–", { t: c.per + " " + all.toLocaleString("ko-KR") + (c.unit || "") + " 중 " + n.toLocaleString("ko-KR") + (c.unit || "") }, !i) : s && c.on && s.whole ? s.F.number(c, s.rows, i) : numBody(n.toLocaleString("ko-KR") + (c.unit || ""), s && c.sum ? { t: s.F.under(Object.assign({}, c, { t: "선" }), s.rows) } : null, !i));
    return "<" + tag + (tag === "button" ? ' type="button"' + key : "") + ' class="ds-c h' + HEIGHTS.indexOf(c.h) + (num ? " num" : "") + '" data-card="' + esc(k) + '" style="--w:' + Math.min(cols, c.w) + '"><div class="ds-h"><span class="ds-t' + (num ? " nu-t" : "") + '">' + esc(k) + "</span>" + (chart ? '<span class="ds-k">' + c.t + "</span>" : "") + "</div>" +
      (chart && ok ? '<div class="ds-u">' + esc(many ? "최근 " + (back(c) + 1) + "달" : s.F.under(Object.assign({}, c, { sort: null }), chart ? drawn(c, s) : s.rows)) + "</div>" : "") + '<div class="ds-b">' + inner + "</div>" + (chart && ok && !many ? '<button type="button" class="ds-m all"' + key + ">모두 보기 ›</button>" : "") + "</" + tag + ">";
  }
  /* 그 메뉴를 어느 달부터 읽을까: 선 여럿 = 그 몇 달 · 올해 = 1월 · 그 밖 = 보는 달. 카드가 가리키는 카드(of · less · per · lines)까지 따라감 */
  const reach = (k) => { const c = IS[k] || {}; return [k].concat(...[c.of, c.per].concat(c.less || [], c.lines || []).filter((q) => q && q !== k).map(reach)); };
  const first = (key) => names.reduce((a, k) => { const c = IS[k] || {}, mine = reach(k).filter((q) => (IS[q] || {}).menu === key), from = c.lines ? step("month", term().from, -back(c)) : mine.some((q) => IS[q].term === YEAR) ? year().from : a; return mine.length && from < a ? from : a; }, term().from);
  let last = null; const draw = () => { if (!last) return; const small = body.clientWidth && body.clientWidth < N["대시보드-좁음"], cols = small ? 2 : COLS; put(body, '<div class="ds sum' + (small ? " nar" : "") + '"><div class="ds-in">' + names.map((k, i) => face(k, i, last, cols)).join("") + "</div></div>"); };
  async function load() {
    const n = ++seq, keys = [...new Set(Object.values(IS).map((c) => c.menu))].filter(Boolean), got = {}; if (!body.firstChild) body.innerHTML = loadingBox();
    await Promise.all(keys.map(async (key) => { const L = listOf(key); if (!L || !L.load) return; if (L.span) { L.span.go(now.day); const from = first(key); if (from < term().from) L.span.wide(from, term().to); }
      const r = await L.load().catch(() => ({ ok: false })); if (L.span && n === seq) L.span.go(now.day); got[key] = { L, r }; })); if (dead || n !== seq) return;
    const bad = Object.values(got).find((x) => !x.r.ok); if (bad) { last = null; body.innerHTML = '<div role="status">' + stateBox({ icon: "info", title: "숫자를 읽지 못했습니다", sub: bad.r.why, act: { do: "again", label: "다시 읽기" } }) + "</div>"; return; }
    last = got; draw();
  }
  const move = (day) => { now.day = day; head(); load(); };
  const open = (c, label, when) => { const t = ymd(new Date()); env.go({ key: c.menu, row: null, tab: "", day: term().from <= t && t <= term().to ? t : now.day, only: when ? { label, when } : null }); };
  /* 원 조각 · 막대 하나를 누름 = 그 값의 줄만(날짜로 나눈 것이면 그 달) */
  const piece = (el) => { const k = el.closest("[data-card]").dataset.card, c = IS[k], p = pieceOf(source(k, last).D.find((q) => q.key === c.by), el.dataset.v); open(c, p.label, c.when ? { and: [].concat(c.when, p.when) } : p.when); };
  const row = (el) => env.go({ key: IS[el.closest("[data-card]").dataset.card].menu, row: null, tab: "", day: now.day, spot: { row: el.dataset.open, aside: true } });   /* 이어진 값을 누른 것과 같음 — 그 메뉴에서 그 줄의 보조창 */
  on(host.firstChild, "click", "data-pg", { fold: () => { fold = !fold; head(); }, help: (el) => helpPop(el, m.help), again: load, span: (el) => move(+el.dataset.d ? step("month", now.day, +el.dataset.d) : ymd(new Date())), card: (el) => { const k = el.dataset.k; open(IS[k], k, whenOf(IS[k])); } });
  body.addEventListener("click", (e) => { const el = e.target.closest("[data-v],[data-open]"); if (el) (el.dataset.open ? row : piece)(el); });
  body.addEventListener("keydown", (e) => { const el = e.key === "Enter" && e.target.closest("[data-open]"); if (el) row(el); });
  const size = new ResizeObserver(draw); size.observe(body);
  head(); return { show() { load(); }, left: () => 0, editing: () => false, back() {}, destroy() { dead = true; size.disconnect(); host.innerHTML = ""; } };
}
