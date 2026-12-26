// 끼우는 달력 — 줄 목록을 달력으로 보는 보기 하나. 메뉴의 목록 · 개별 페이지의 탭 · 대시보드 카드가 같이 쓴다. 표(table/draw.js)와 같은 이음새(view/plain.js)이고, 그림은 캘린더 메뉴와 같은 것(cal/draw.js).
//   calPart(box, o) → plain.js 와 같은 것 · o = plain.js 의 것 + { kind 월간 · 주간 · 연간 · 일정목록, week(보기 상태) → 주간을 「표」로 볼 때 weekTable 의 { corner, of, names, face }(타임라인이면 null), day() 보는 기간의 날짜(없으면 달력이 제 머리에서 넘김), event(줄, 보기 상태, 보이는 기간) → cal/logic.mjs 의 일정({ id 줄 열쇠, tone … }) · 여럿이면 배열(요일마다 되풀이) · null(날짜가 없는 줄), value(줄, 열) → 그룹화로 견줄 값 }
//   보기 설정(보이는 요일 · 눈금 · 보이는 주 · 시간 표기 · 기간 날짜)은 보기 상태의 slots 에서 읽음 · o.shape(바뀐 설정) 이 있으면 캘린더 메뉴와 같은 단축키(숫자 · Alt+휠)를 받음 · o.now() 오늘로(T — 없으면 달력이 제 머리에서), o.toDay(날짜) 그 날짜의 주간 하루만으로(없으면 날짜를 눌러도 아무 일 없음), o.start 처음 볼 날짜 · o.busy() 판이 열려 있으면 숫자를 받지 않음
//   o.free = 날짜 없는 한 주(시간표): 머리에 요일만 — 날짜 · 오늘 · 지금 시각 줄 · 기간 넘기기가 없음. 하루만 보기도 없음
//   o.drag(있으면 주간 타임라인 · 월간에서 끌기를 받음) = { makes() 빈 곳에 더할 수 있는가, move(일정, 새 자리), make(자리, 누른 점, 놓아줌) } · o.add() 자리 없이 추가 — 옮길 수 있는 일정은 event 가 grab { time, stop } 을 줌
//   그룹화(주간 · 월간) = 같은 날 · 같은 값 · 시작과 끝이 똑같은 일정을 한 블록으로, 누르면 목록 판 · '+n개 더보기' = 그날 전체 판 · 일정을 누름 = 그 줄을 고르고 보조창(plain.js) · 마우스를 올림 = 캘린더 메뉴와 같은 미리보기(일정에 속성 info 가 있을 때)
// 규칙: 서버 저장소 docs/결정/화면/메인-캘린더.md(개별 페이지 일정 탭 = 메인 캘린더를 그 항목으로 거른 것) · 격자-카드-최소-크기.md(작은 전용 그림은 만들지 않음)
import { css, style } from "../core/dom.js";
import { ymd } from "../core/span.mjs";
import { HOUR, bundle, monthWeeks, onDay, weekOf } from "../cal/logic.mjs";
import { AGENDA, MONTH, WEEK, YEAR, YEAR_MAX, frame, lookOf, turn } from "../cal/look.mjs";
import { card } from "../cal/props.mjs";
import { dragOn } from "../cal/drag.js";
import { tipOn } from "../cal/tip.js";
import { DOW, agendaHtml, band, calCss, capOf, dayName, dow, hourPos, monthHtml, tall, weekHtml, yearHtml } from "../cal/draw.js";
import { weekTable } from "../cal/week-table.js";
import { icon } from "../icons/icon.js";
import { spanCss, spanNav } from "../page/span.js";
import { N } from "../values/values.js";
import { blockTone } from "../inputs/pick-board/draw.js";
import { dayClick } from "./day-click.js";
import { isToday, lookDigit, lookWheel } from "./look-keys.js";
import { morePop } from "./more-pop.js";
import { plain } from "./plain.js";
import { MODE } from "../info/mode.mjs";

const partCss = css`
.pn.cp{overflow:hidden}
.cp>.pd{padding:0 0 var(--간격-기본);margin:0}
.cp .cx-c>.cx-n{cursor:inherit}
.cp.low .cx>.cx-w{min-height:var(--크기-60);grid-template-rows:var(--크기-24);row-gap:var(--간격-2)}
.cp.low .cx-w>.cx-b{height:var(--크기-20)}
.cp.low .cx-c{padding-top:var(--간격-2)}
.cp-add{flex:none;align-self:flex-start;height:var(--크기-32);margin:var(--간격-기본) 0 0;padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);background:transparent;color:var(--회색-6);display:flex;align-items:center;gap:var(--간격-기본);font:inherit;cursor:pointer}   /* 표 끝의 「+ 추가」와 같은 모양 */
.cp-add:hover{background:var(--회색-2)}
.cp{container-type:inline-size}
@container (width < 38em){.cp .cx-m i{display:none}}
@container (width < 38em){.cp .cx-r{flex-direction:column;align-items:stretch;gap:var(--간격-붙임);padding:var(--간격-칸여백) 0}.cp .cx-rd{width:auto;padding:0 var(--간격-칸여백);flex-direction:row;align-items:baseline;gap:var(--간격-기본)}.cp .cx-rl .cx-ev{gap:var(--간격-기본)}}   /* 좁은 목록 = 날짜를 일정 위에 놓아 일정 이름 자리를 남김 */
/* 좁은 자리의 주간: 이름이 읽히는 칸 폭을 지키고 옆으로 밀어 봄(시각은 남음) */
.slim .cx.week{overflow-x:auto}
.slim .cx.week>*{min-width:calc(var(--크기-60)*var(--n) + var(--w));box-sizing:border-box}
.slim .cx-k{padding-top:var(--간격-2)}   /* 한 시간 칸에 이름 두 줄이 다 들어가게 */
`;
export function calPart(box, o) {
  [spanCss, calCss, partCss].forEach(style); box.classList.add("cp");
  let L = lookOf(o.kind), was = null, flat = false; const GROUP = [WEEK, MONTH].includes(o.kind), today = () => ymd(new Date()); let own = o.start || today(), E = [];
  const day = () => (o.day ? o.day() : own), nav = () => { if (o.day) return ""; const s = frame(L, own), h = spanNav({ unit: s.unit, label: s.label }); if (o.navTo) { o.navTo(h); return ""; } return h; };   /* navTo = 기간 넘기기를 본문이 아니라 부르는 쪽(머리의 도구 자리)에 놓음 */
  /* 한 칸에 들어가는 줄 수 = 남은 높이를 주로 나눔(마지막 줄은 낮은 '+n개'). 칸이 낮으면 날짜 줄도 낮춤(low) */
  function fit() {
    const h = (box.clientHeight - (o.day || o.navTo ? 0 : N["크기-44"]) - N["크기-36"]) / monthWeeks(day(), L.wk, L.md).length, low = h < N["크기-80"], gap = N[low ? "간격-2" : "간격-붙임"], one = N[low ? "크기-20" : "크기-26"]; box.classList.toggle("low", low);
    return Math.max(1, Math.floor((h - N[low ? "크기-24" : "크기-32"] + one - N["크기-20"] + gap) / (one + gap)));
  }
  /* 빈 칸이 없는 보기(일정목록 · 연간 · 주간 「표」)는 끝에 「+ 추가」. 빈 칸이 있는 보기는 그 칸에서 */
  const more = () => (o.drag && o.drag.makes() ? '<button type="button" class="cp-add" data-pg="add">' + icon("plus", 16, 2) + "추가</button>" : "");
  function html(rows, S) {
    const c0 = box.querySelector(".cx"); side = c0 && c0.at ? { key: c0.at, x: c0.scrollLeft } : null; const w = box.querySelector(".cx.week,.cw-b"); was = w ? { top: w.scrollTop, mid: (w.scrollTop + w.clientHeight / 2) / w.scrollHeight, gap: L.gap } : null; L = lookOf(o.kind, S.slots); if (o.free && L.wd === 1) L.wd = 7; box.classList.toggle("slim", o.kind === WEEK && box.clientWidth < L.wd * N["크기-60"] + N["크기-64"]);
    const s = frame(L, day()), W = o.kind === MONTH ? monthWeeks(day(), L.wk, L.md).flat() : [], w0 = W.length ? { from: W[0], to: W[W.length - 1] } : s, t = new Date(); TIP.off(); E = rows.flatMap((row) => o.event(row, S, w0)).filter(Boolean).map((e) => Object.assign(e, { card: !!e.info }));
    const x = { day: day(), L, still: !o.toDay, bare: !!o.free, today: o.free ? "" : today(), now: t.getHours() * HOUR + t.getMinutes(), E, none: o.kind !== AGENDA || E.some((e) => e.to >= s.from && e.from <= s.to) ? "" : s.label + " " + o.noun + " 없음", from: s.from, to: s.to };
    const g = S.group[0], join = (Q) => (g ? bundle(Q, (e) => o.value(e.id, g), blockTone("기본"), E.every((e) => e.s == null)) : Q), T = o.kind === WEEK && o.week && o.week(S); flat = !!T; if (T) return nav() + weekTable(Object.assign({ name: "주간 표", days: weekOf(day(), L.wd), E, bare: x.bare, today: x.today, more: true, join }, T)) + more();
    if (GROUP) x.E = join(E);
    return nav() + (o.kind === WEEK ? weekHtml(Object.assign(x, { max: 99, cap: capOf(box, L.wd) })) : o.kind === AGENDA ? agendaHtml(Object.assign(x, { tail: more() })) : o.kind === YEAR ? yearHtml(Object.assign(x, { max: YEAR_MAX })) + more() : monthHtml(Object.assign(x, { max: fit() })));
  }
  const top = () => { const w = box.querySelector(".cx.week"), S = E.filter((e) => e.s != null).map((e) => e.s); if (w && S.length) w.scrollTop = hourPos(w.lastChild, Math.min(...S)) * w.lastChild.offsetHeight - N["크기-20"]; };   /* 주간은 첫 일정이 보이게 */
  /* 옆으로 넘치면 오늘이 보이는 자리부터 · 날짜 없는 시간표는 첫 수업부터. 같은 기간을 다시 그리면 밀어 둔 자리 그대로 */
  let side = null; const sideKey = () => (E.length ? "" : "-") + frame(L, day()).from;
  const sideTo = () => { const c = box.querySelector(".cx"); if (!c) return; c.at = sideKey(); if (side && side.key === c.at) { c.scrollLeft = side.x; return; } if (c.scrollWidth <= c.clientWidth) return; const first = o.free && E.filter((e) => e.from).sort((a, b) => (a.from < b.from ? -1 : 1))[0], d = first ? c.querySelector('.cx-x[data-day="' + first.from + '"]') : c.querySelector(".cx-n.now"); if (d) c.scrollLeft = d.getBoundingClientRect().right - c.getBoundingClientRect().right + c.clientWidth / 2; };
  const after = () => { sideTo(); if (DRAG) DRAG.again(); const w = box.querySelector(".cx.week,.cw-b"); if (!w) return; const wide = w.matches(".cx"); if (wide) { band(w); tall(w, L.gap); } if (was) w.scrollTop = wide && was.gap !== L.gap ? Math.round(was.mid * w.scrollHeight - w.clientHeight / 2) : was.top; };   /* 다시 그려도, 눈금을 바꿔도 보던 시각 그대로 */
  let DRAG = null; const TIP = tipOn(box, (id) => { const e = E.find((x) => x.id === id); return e && e.card ? card(e, []) : null; });
  const nameOf = (d) => (o.free ? DOW[dow(d)] + "요일" : dayName(d));
  const toDay = (d) => { own = d; o.toDay(d); }, undayed = o.toDay && dayClick(box, { quiet: () => POP.on() || (o.busy && o.busy()), twice: () => !!DRAG && o.drag.makes(), go: toDay });   /* 더보기 판(POP)보다 먼저 들어야 판을 닫는 누름인지 앎 */
  const PG = { add: () => o.add(), day: (b) => toDay(b.dataset.day), bundle: (b) => { const L = b.dataset.id.split(",").map((id) => E.find((e) => e.id === id && e.from === b.dataset.day)); POP.open(b, nameOf(L[0].from), L); }, more: (b) => POP.open(b, nameOf(b.dataset.day), onDay(E, b.dataset.day)), span: (b) => { const n = +b.dataset.d; own = n ? turn(L, own, n) : today(); POP.off(); V.redraw(); } };
  /* 달력만의 단추는 먼저 받고, 그 밖(일정)은 plain 이 받음 */
  const first = (e) => { const b = e.target.closest("[data-pg]"), f = b && PG[b.dataset.pg]; if (f) { e.stopPropagation(); f(b); } };
  const POP = morePop(box, (row) => { V.send({ type: "pick", row, col: o.lead }); o.fx({ t: "aside", row, col: o.lead }); });
  box.addEventListener("click", first, true);
  /* 캘린더 메뉴(view/cal.js)와 같은 단축키 — 보는 화면이면 달력을 먼저 누르지 않아도 됨 */
  const digits = (e) => {
    if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !box.getClientRects().length || document.querySelector(".ak,.sw") || (o.busy && o.busy()) || e.target.closest("input,textarea,[contenteditable],.as")) return;
    if (!o.free && isToday(e)) { e.preventDefault(); if (o.day) return o.now(); own = today(); POP.off(); return V.redraw(); }
    const v = lookDigit(e, L); if (v && !(o.free && v.wd === 1)) { e.preventDefault(); o.shape(v); }
  };
  const unwheel = o.shape && lookWheel(box, () => L, o.shape); if (o.shape) window.addEventListener("keydown", digits);
  DRAG = o.drag && GROUP ? dragOn(box, { find: (id, day) => (flat || !MODE.on() ? null : E.find((e) => e.id === id && e.from === day && e.grab)) || null, gap: () => L.gap, makes: () => !flat && o.drag.makes(), move: o.drag.move, make: o.drag.make, over() {} }) : null;
  const V = plain(box, Object.assign({}, o, { name: o.kind, groupMax: +GROUP, draw: html, top, after })), size = new ResizeObserver(() => V.redraw()); size.observe(box);
  return Object.assign({}, V, { span: (n) => PG.span({ dataset: { d: n } }), destroy() { if (DRAG) DRAG.destroy(); size.disconnect(); TIP.off(); POP.destroy(); if (undayed) undayed(); if (unwheel) unwheel(); window.removeEventListener("keydown", digits); box.removeEventListener("click", first, true); V.destroy(); } });
}
