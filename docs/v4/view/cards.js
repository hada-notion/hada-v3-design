// 요약 화면 — 메뉴 구성의 카드(cards)를 격자에 놓음. 카드마다 다른 메뉴의 줄을 읽어 세고(숫자 · 원 · 막대 · 선), 누르면 같은 조건으로 그 메뉴를 연다. 세는 법(cardIs)이 없는 카드는 준비 중. viewSet 과 같은 약속(show · left · editing · back · destroy)이라 앱은 구별하지 않는다.
//   cardsView(host, spec, env): spec = { group, cards { m 메뉴 구성, listOf(메뉴 key) → 그 메뉴의 명세(menus/server-list.js) 또는 null, now 보던 달 { day } } } · env = 보기 묶음(set.js)과 같음
//     cardIs { 카드: { menu, when 조건, sum 더할 열(없으면 줄 수), unit, t 종류(없으면 숫자), w 폭 1~4칸, h 높이, by 나눌 열(원 · 막대 · 선), on 보는 달만 셀 날짜 열, less [이 카드들의 수를 뺌](menu 대신 of 카드) } }
//     화면은 세기만 하고 숫자를 지어내지 않음. 그림 = 메뉴마다의 대시보드와 같은 것(dash/face.js · num.js)
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 판 160 · docs/기준/화면/명세-약속표.md 5장
import { condOf } from "../core/cond.mjs?v=226849c8";
import { css, esc, on, put, style } from "../core/dom.js?v=226849c8";
import { span, step, ymd } from "../core/span.mjs?v=226849c8";
import { faceCss, faces } from "../dash/face.js?v=226849c8";
import { calc, COLS, fits, HEIGHTS, isChart, TYPES } from "../dash/logic.mjs?v=226849c8";
import { numBody, numCss } from "../dash/num.js?v=226849c8";
import { helpPop, pageCss, pageFrame, pageHead } from "../page/frame.js?v=226849c8";
import { spanCss, spanNav } from "../page/span.js?v=226849c8";
import { SOON, loadingBox, stateBox, stateCss } from "../page/state.js?v=226849c8";
import { N } from "../values/values.js?v=226849c8";

const cardsCss = css`
.ds.sum .ds-in{padding:var(--간격-묶음) var(--간격-틀)}
.ds.sum button.ds-c{font:inherit;text-align:left;cursor:pointer}
.ds.sum button.ds-c:hover{background:var(--바탕-종이)}
.ds.sum :is(button.ds-c,[data-v]):focus-visible{outline:none;border-color:var(--강조)}
.ds.sum .ds-h{padding-right:0}
.ds.sum [data-v]{cursor:pointer}
.ds.sum .ds-l[data-v]:hover>span{text-decoration:underline}
.ds.sum .ds-b>span{margin:auto 0;color:var(--회색-6)}
`;
const val = (x) => (typeof x === "function" ? x() : x);
export function cardsView(host, spec, env) {
  [pageCss, spanCss, stateCss, faceCss, numCss, cardsCss].forEach(style);
  const { m, listOf, now } = spec.cards, IS = m.cardIs || {}, names = m.cards || Object.keys(IS), tone = m.tone || ["파랑-1", "파랑-7-2"]; let fold = false, dead = false, seq = 0; if (!now.day) now.day = ymd(new Date());
  host.innerHTML = '<div class="vs">' + pageFrame() + "</div>"; const headEl = host.querySelector('[data-pslot="head"]'), body = host.querySelector(".pg-body"), term = () => span("month", now.day);
  const head = () => put(headEl, pageHead({ path: [{ label: spec.group }, { label: m.name }], fold, icon: m.icon, tone, title: m.name, help: m.help, row: m.nav === "month" ? spanNav({ unit: "month", label: term().label }) : "" }));
  const cardOf = (k) => { const c = IS[k] || {}; return fits(Object.assign({}, c, { t: TYPES[c.t] ? c.t : "숫자", name: k, agg: c.sum ? "합계" : "", num: c.sum })); };
  /* 숫자 카드가 여는 조건 = 센 조건 그대로(그 달만 세면 그 달까지) */
  const whenOf = (c) => { const L = [].concat(c.when || [], c.on ? { col: c.on, from: term().from, to: term().to } : []); return L.length > 1 ? { and: L } : L[0]; };
  /* 카드 하나가 읽는 것: 그 메뉴의 줄 가운데 조건에 맞는 것과 그림에 넘길 열. 모르는 메뉴 · 열이면 null(준비 중). 한 달씩 읽는 메뉴는 그 달 줄만 있어 달끼리 견주는 그림도 null */
  function source(k, got) {
    const c = cardOf(k), x = got[c.menu], col = (key) => x.r.cols.find((q) => q.key === key); if (!x || (isChart(c.t) ? !col(c.by) || (x.L.span && col(c.by).input === "날짜") : c.t !== "숫자") || [c.sum, c.on].some((q) => q && !col(q))) return null;
    const hit = condOf(c.when, ymd(new Date())), rows = x.r.rows.filter((row) => hit((q) => x.L.value(row, q))), D = x.r.cols.map((q) => Object.assign({}, q, { opts: q.input === "고르기" ? val(q.opts) || [] : null, time: q.input === "날짜" }));
    return { c, rows, D, whole: !x.L.span, F: faces({ rows, noun: x.L.noun, unit: (!c.sum && c.unit) || x.L.unit || "건", hint: {}, value: x.L.value, sayNum: (q, n) => n.toLocaleString("ko-KR") + (c.unit || ""), day: () => now.day }, D), value: x.L.value };
  }
  /* 카드의 수 하나(보는 달) — less 가 있으면 다른 카드들의 수를 뺌 */
  function count(k, got) {
    const c = IS[k]; if (!c) return null; if (c.of) return (c.less || []).reduce((a, q) => { const b = count(q, got); return a == null || b == null ? null : a - b; }, count(c.of, got));
    const s = source(k, got); if (!s) return null; const month = condOf(c.on ? { col: c.on, from: term().from, to: term().to } : null); return calc(s.rows.filter((row) => month((q) => s.value(row, q))), s.c, s.value) || 0;
  }
  function face(k, i, got, cols) {
    const c = cardOf(k), s = source(k, got), n = c.t === "숫자" ? count(k, got) : null, chart = isChart(c.t), ok = chart ? !!s : n != null, num = c.t === "숫자", tag = num && ok && s ? "button" : "div", key = ' data-pg="card" data-k="' + esc(k) + '"';
    const inner = !ok ? "<span>" + SOON + "</span>" : chart ? s.F.chart(c, s.rows) : s && c.on && s.whole ? s.F.number(c, s.rows, i) : numBody(n.toLocaleString("ko-KR") + (c.unit || ""), s && c.sum ? { t: s.F.under(Object.assign({}, c, { t: "선" }), s.rows) } : null, !i);
    return "<" + tag + (tag === "button" ? ' type="button"' + key : "") + ' class="ds-c h' + HEIGHTS.indexOf(c.h) + (num ? " num" : "") + '" data-card="' + esc(k) + '" style="--w:' + Math.min(cols, c.w) + '"><div class="ds-h"><span class="ds-t' + (num ? " nu-t" : "") + '">' + esc(k) + "</span>" + (chart ? '<span class="ds-k">' + c.t + "</span>" : "") + "</div>" +
      (chart && ok ? '<div class="ds-u">' + esc(s.F.under(c, s.rows)) + "</div>" : "") + '<div class="ds-b">' + inner + "</div>" + (chart && ok ? '<button type="button" class="ds-m all"' + key + ">모두 보기 ›</button>" : "") + "</" + tag + ">";
  }
  let last = null; const draw = () => { if (!last) return; const small = body.clientWidth && body.clientWidth < N["대시보드-좁음"], cols = small ? 2 : COLS; put(body, '<div class="ds sum' + (small ? " nar" : "") + '"><div class="ds-in">' + names.map((k, i) => face(k, i, last, cols)).join("") + "</div></div>"); };
  async function load() {
    const n = ++seq, keys = [...new Set(Object.values(IS).map((c) => c.menu))].filter(Boolean), got = {}; if (!body.firstChild) body.innerHTML = loadingBox();
    await Promise.all(keys.map(async (key) => { const L = listOf(key); if (!L || !L.load) return; if (L.span) L.span.go(now.day); got[key] = { L, r: await L.load().catch(() => ({ ok: false })) }; })); if (dead || n !== seq) return;
    const bad = Object.values(got).find((x) => !x.r.ok); if (bad) { last = null; body.innerHTML = '<div role="status">' + stateBox({ icon: "info", title: "숫자를 읽지 못했습니다", sub: bad.r.why, act: { do: "again", label: "다시 읽기" } }) + "</div>"; return; }
    last = got; draw();
  }
  const move = (day) => { now.day = day; head(); load(); };
  const open = (c, label, when) => { const t = ymd(new Date()); env.go({ key: c.menu, row: null, tab: "", day: term().from <= t && t <= term().to ? t : now.day, only: when ? { label, when } : null }); };
  /* 원 조각 · 막대 하나를 누름 = 그 값의 줄만(날짜로 나눈 것이면 그 달) */
  const piece = (el) => { const k = el.closest("[data-card]").dataset.card, c = IS[k], v = el.dataset.v, time = source(k, last).D.find((q) => q.key === c.by).time, s = time && span("month", v.replace(".", "-") + "-01"), one = time ? { col: c.by, from: s.from, to: s.to } : v === "" ? { col: c.by, has: false } : { col: c.by, is: [v] };
    open(c, time ? s.label : v || c.by + " 없음", c.when ? { and: [].concat(c.when, one) } : one); };
  on(host.firstChild, "click", "data-pg", { fold: () => { fold = !fold; head(); }, help: (el) => helpPop(el, m.help), again: load, span: (el) => move(+el.dataset.d ? step("month", now.day, +el.dataset.d) : ymd(new Date())), card: (el) => { const k = el.dataset.k; open(IS[k], k, whenOf(IS[k])); } });
  body.addEventListener("click", (e) => { const el = e.target.closest("[data-v]"); if (el) piece(el); });
  const size = new ResizeObserver(draw); size.observe(body);
  head(); return { show() { load(); }, left: () => 0, editing: () => false, back() {}, destroy() { dead = true; size.disconnect(); host.innerHTML = ""; } };
}
