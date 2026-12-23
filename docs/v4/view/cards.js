// 숫자 카드 화면 — 메뉴 구성의 카드(cards) 가운데 세는 법(cardIs)이 있는 것은 그 메뉴의 줄을 읽어 세고, 누르면 같은 조건으로 그 메뉴를 연다. 세는 법이 없는 카드는 준비 중. viewSet 과 같은 약속(show · left · editing · back · destroy)이라 앱은 구별하지 않는다.
//   cardsView(host, spec, env): spec = { group, cards { m 메뉴 구성, listOf(메뉴 key) → 그 메뉴의 명세(menus/server-list.js) 또는 null, now 보던 달 { day } } } · env = 보기 묶음(set.js)과 같음
//     cardIs { 카드: { menu, when 조건, sum 더할 열(없으면 줄 수), unit } } — 화면은 세기만 하고 숫자를 지어내지 않음
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 판 160
import { condOf } from "../core/cond.mjs?v=f0f780f0";
import { css, esc, on, put, style } from "../core/dom.js?v=f0f780f0";
import { span, step, ymd } from "../core/span.mjs?v=f0f780f0";
import { numBody, numCss } from "../dash/num.js?v=f0f780f0";
import { helpPop, pageCss, pageFrame, pageHead } from "../page/frame.js?v=f0f780f0";
import { spanCss, spanNav } from "../page/span.js?v=f0f780f0";
import { SOON, loadingBox, stateBox, stateCss } from "../page/state.js?v=f0f780f0";

const cardsCss = css`
.nc{padding:var(--간격-틀);display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--크기-220),1fr));gap:var(--간격-묶음)}
.nc-c{box-sizing:border-box;height:var(--크기-130);padding:var(--간격-묶음) var(--간격-틀);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1);color:var(--회색-6);display:flex;flex-direction:column;align-items:flex-start;font:inherit;font-size:var(--글자-14);text-align:left}
button.nc-c{cursor:pointer}
button.nc-c:hover{background:var(--바탕-종이)}
button.nc-c:focus-visible{outline:none;border-color:var(--강조)}
.nc-c>:last-child:not(.nu-s){margin-top:auto}
`;
export function cardsView(host, spec, env) {
  [pageCss, spanCss, stateCss, numCss, cardsCss].forEach(style);
  const { m, listOf, now } = spec.cards, IS = m.cardIs, tone = m.tone || ["파랑-1", "파랑-7-2"]; let fold = false, dead = false, seq = 0; if (!now.day) now.day = ymd(new Date());
  host.innerHTML = '<div class="vs">' + pageFrame() + "</div>"; const headEl = host.querySelector('[data-pslot="head"]'), body = host.querySelector(".pg-body"), term = () => span("month", now.day);
  const head = () => put(headEl, pageHead({ path: [{ label: spec.group }, { label: m.name }], fold, icon: m.icon, tone, title: m.name, help: m.help, row: m.nav === "month" ? spanNav({ unit: "month", label: term().label }) : "" }));
  const face = (k, n, i) => { const c = IS[k]; return !c || n == null ? '<div class="nc-c"><span class="nu-t">' + esc(k) + "</span><span>" + SOON + "</span></div>" : '<button type="button" class="nc-c" data-pg="card" data-k="' + esc(k) + '"><span class="nu-t">' + esc(k) + "</span>" + numBody(n.toLocaleString("ko-KR") + (c.unit || ""), null, !i) + "</button>"; };
  async function load() {
    const n = ++seq, keys = [...new Set(Object.values(IS).map((c) => c.menu))], got = {}; if (!body.firstChild) body.innerHTML = loadingBox();
    await Promise.all(keys.map(async (key) => { const L = listOf(key); if (!L || !L.load) return; if (L.span) L.span.go(now.day); got[key] = { L, r: await L.load().catch(() => ({ ok: false })) }; })); if (dead || n !== seq) return;
    const bad = Object.values(got).find((x) => !x.r.ok); if (bad) { body.innerHTML = '<div role="status">' + stateBox({ icon: "info", title: "숫자를 읽지 못했습니다", sub: bad.r.why, act: { do: "again", label: "다시 읽기" } }) + "</div>"; return; }
    const count = (c) => { const x = c && got[c.menu]; if (!x) return null; const hit = condOf(c.when, ymd(new Date())), R = x.r.rows.filter((row) => hit((k) => x.L.value(row, k))); return c.sum ? R.reduce((a, row) => a + (Number(x.L.value(row, c.sum)) || 0), 0) : R.length; };
    put(body, '<div class="nc" data-part="숫자 카드">' + (m.cards || Object.keys(IS)).map((k, i) => face(k, count(IS[k]), i)).join("") + "</div>");
  }
  const move = (day) => { now.day = day; head(); load(); };
  on(host.firstChild, "click", "data-pg", { fold: () => { fold = !fold; head(); }, help: (el) => helpPop(el, m.help), again: load, span: (el) => move(+el.dataset.d ? step("month", now.day, +el.dataset.d) : ymd(new Date())),
    card: (el) => { const k = el.dataset.k, c = IS[k]; env.go({ key: c.menu, row: null, tab: "", day: term().from <= ymd(new Date()) && ymd(new Date()) <= term().to ? ymd(new Date()) : now.day, only: { label: k, when: c.when } }); } });
  head(); return { show() { load(); }, left: () => 0, editing: () => false, back() {}, destroy() { dead = true; host.innerHTML = ""; } };
}
