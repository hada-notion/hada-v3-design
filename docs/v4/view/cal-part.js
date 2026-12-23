// 끼우는 달력 — 줄 목록을 달력으로 보는 보기 하나. 개별 페이지의 탭 · 대시보드 카드가 같이 쓴다. 표(table/draw.js)와 같은 이음새(view/plain.js)이고, 그림은 캘린더 메뉴와 같은 것(cal/draw.js).
//   calPart(box, o) → plain.js 와 같은 것 · o = plain.js 의 것 + { kind 월간 · 주간 · 일정목록, day() 보는 기간의 날짜(없으면 달력이 제 머리에서 넘김), event(줄) → cal/logic.mjs 의 일정({ id 줄 열쇠, tone … }) 또는 null(날짜가 없는 줄) }
//   '+n개 더보기' = 그날 전체 판 · 일정을 누름 = 그 줄을 고르고 보조창(plain.js) · 마우스를 올림 = 캘린더 메뉴와 같은 미리보기(일정에 속성 info 가 있을 때)
// 규칙: 서버 저장소 docs/결정/화면/메인-캘린더.md(개별 페이지 일정 탭 = 메인 캘린더를 그 항목으로 거른 것) · 격자-카드-최소-크기.md(작은 전용 그림은 만들지 않음)
import { css, style } from "../core/dom.js?v=a485a5b7";
import { place, unplace } from "../core/pop.js?v=a485a5b7";
import { step, ymd } from "../core/span.mjs?v=a485a5b7";
import { HOUR, monthWeeks, onDay } from "../cal/logic.mjs?v=a485a5b7";
import { AGENDA, DEF, WEEK, frame } from "../cal/look.mjs?v=a485a5b7";
import { card } from "../cal/props.mjs?v=a485a5b7";
import { tipOn } from "../cal/tip.js?v=a485a5b7";
import { agendaHtml, calCss, dayName, hourPos, listHtml, monthHtml, weekHtml } from "../cal/draw.js?v=a485a5b7";
import { spanCss, spanNav } from "../page/span.js?v=a485a5b7";
import { N } from "../values/values.js?v=a485a5b7";
import { plain } from "./plain.js?v=a485a5b7";

const partCss = css`
.pn.cp{overflow:hidden}
.cp>.pd{padding:0 0 var(--간격-기본);margin:0}
.cp .cx-c>.cx-n{cursor:inherit}
.cp.low .cx>.cx-w{min-height:var(--크기-60);grid-template-rows:var(--크기-24);row-gap:var(--간격-2)}
.cp.low .cx-w>.cx-b{height:var(--크기-20)}
.cp.low .cx-c{padding-top:var(--간격-2)}
.cp{container-type:inline-size}
@container (width < 38em){.cp .cx-m i{display:none}}
`;
export function calPart(box, o) {
  [spanCss, calCss, partCss].forEach(style); box.classList.add("cp");
  const L = Object.assign({}, DEF, { cal: o.kind }), today = () => ymd(new Date()); let own = today(), pop = null, E = [], at = 0;
  const day = () => (o.day ? o.day() : own), nav = () => { const s = frame(L, own); return o.day ? "" : spanNav({ unit: s.unit, label: s.label }); };
  /* 한 칸에 들어가는 줄 수 = 남은 높이를 주로 나눔(마지막 줄은 낮은 '+n개'). 칸이 낮으면 날짜 줄도 낮춤(low) */
  function fit() {
    const h = (box.clientHeight - (o.day ? 0 : N["크기-44"]) - N["크기-36"]) / monthWeeks(day()).length, low = h < N["크기-80"], gap = N[low ? "간격-2" : "간격-붙임"], one = N[low ? "크기-20" : "크기-26"]; box.classList.toggle("low", low);
    return Math.max(1, Math.floor((h - N[low ? "크기-24" : "크기-32"] + one - N["크기-20"] + gap) / (one + gap)));
  }
  function html(rows) {
    const s = frame(L, day()), t = new Date(), w = box.querySelector(".cx.week"); at = w ? w.scrollTop : 0; TIP.off(); E = rows.map(o.event).filter(Boolean).map((e) => Object.assign(e, { card: !!e.info }));
    const x = { day: day(), L, still: true, today: today(), now: t.getHours() * HOUR + t.getMinutes(), E, none: o.kind !== AGENDA || E.some((e) => e.to >= s.from && e.from <= s.to) ? "" : s.label + " " + o.noun + " 없음", from: s.from, to: s.to };
    return nav() + (o.kind === WEEK ? weekHtml(Object.assign(x, { max: 99 })) : o.kind === AGENDA ? agendaHtml(x) : monthHtml(Object.assign(x, { max: fit() })));
  }
  const top = () => { const w = box.querySelector(".cx.week"), S = E.filter((e) => e.s != null).map((e) => e.s); if (w && S.length) w.scrollTop = hourPos(w.lastChild, Math.min(...S)) * w.lastChild.offsetHeight - N["크기-20"]; };   /* 주간은 첫 일정이 보이게 */
  const after = () => { const w = box.querySelector(".cx.week"); if (w && at) w.scrollTop = at; };   /* 다시 그려도 보던 시각 그대로 */
  function popOff() { if (!pop) return; unplace(pop); pop.remove(); pop = null; }
  function more(b) { const again = pop && pop.from === b; popOff(); if (again) return; const d = b.dataset.day; pop = document.createElement("div"); pop.from = b; pop.className = "cx-p"; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", dayName(d)); pop.innerHTML = listHtml(dayName(d), onDay(E, d)); box.parentNode.append(pop); place(b, pop); }
  const TIP = tipOn(box, (id) => { const e = E.find((x) => x.id === id); return e && e.card ? card(e, []) : null; });
  const PG = { more, popx: popOff, span: (b) => { const n = +b.dataset.d; own = n ? step(frame(L, own).unit, own, n) : today(); popOff(); V.redraw(); } };
  /* 달력만의 단추는 먼저 받고, 그 밖(일정)은 plain 이 받음 */
  const first = (e) => { const b = e.target.closest("[data-pg]"), f = b && PG[b.dataset.pg]; if (f) { e.stopPropagation(); f(b); } }, away = (e) => { if (pop && !pop.contains(e.target) && !pop.from.contains(e.target)) popOff(); };
  const inPop = (e) => { const b = pop && pop.contains(e.target) && e.target.closest("[data-pg]"); if (!b) return; e.stopPropagation(); if (b.dataset.pg === "popx") return popOff(); const row = b.dataset.id; popOff(); V.send({ type: "pick", row, col: o.lead }); o.fx({ t: "aside", row, col: o.lead }); };
  const seat = box.parentNode; box.addEventListener("click", first, true); seat.addEventListener("click", inPop, true); window.addEventListener("pointerdown", away, true);
  const V = plain(box, Object.assign({}, o, { name: o.kind, draw: html, top, after })), size = new ResizeObserver(() => V.redraw()); size.observe(box);
  return Object.assign({}, V, { destroy() { size.disconnect(); TIP.off(); popOff(); box.removeEventListener("click", first, true); seat.removeEventListener("click", inPop, true); window.removeEventListener("pointerdown", away, true); V.destroy(); } });
}
