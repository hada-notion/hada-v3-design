// 주간의 「표」 — 한 주를 열 = 요일로 놓고, 칸 안에 일정을 시간순으로 쌓는 보기. 줄 기준이 있으면 그 값마다 한 줄(교차표 마스터), 없으면 요일마다 한 칸. 시간표 · 캘린더 메뉴 · 목록의 캘린더가 같이 쓴다.
//   weekTable({ name 표 이름, corner 줄 기준의 이름(없으면 "" = 요일별), days [날], E 일정, of(일정) → [줄 값], names [먼저 놓을 줄 값 — 차례], face(값) → 글, unit 요일별에서 세는 말, dates 날짜를 적는가, today, add(날, 줄 값) → 빈 곳을 누를 때의 열쇠 }) → 글(줄이 없으면 "")
// 규칙: 서버 저장소 docs/결정/화면/시간표-한-주-캘린더.md · 캘린더-주간-타임라인과-표.md
import { css, style } from "../core/dom.js?v=94ff9348";
import { weekday } from "../core/span.mjs?v=94ff9348";
import { crossCss, crossHtml } from "../cross/draw.js?v=94ff9348";
import { DOW, calCss, pile, stackHtml } from "./draw.js?v=94ff9348";
import { onDay } from "./logic.mjs?v=94ff9348";
const boxCss = css`
.cw-b{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column}
.cw-b>.cr{flex:none}
`;
export function weekTable(o) {
  [calCss, crossCss, boxCss].forEach(style); const E = o.E.map((e) => Object.assign({}, e, { grab: null })), add = o.add || (() => ""), wrap = (h) => '<div class="cw-b">' + h + "</div>";
  if (!o.corner) return wrap(stackHtml({ days: o.days, E, dates: o.dates, today: o.today, unit: o.unit, add: (d) => add(d, "") }));
  const who = new Map(E.map((e) => [e.id, o.of(e).filter(Boolean)])), names = [...new Set((o.names || []).concat(E.flatMap((e) => who.get(e.id))))].concat(E.some((e) => !who.get(e.id).length) ? "" : []), mine = (y) => E.filter((e) => (y.k ? who.get(e.id).includes(y.k) : !who.get(e.id).length)), n = (L) => L.length || "", here = (L) => L.filter((e) => o.days.some((d) => e.from <= d && e.to >= d));
  return !names.length ? "" : wrap(crossHtml({ name: o.name, full: true, corner: o.corner, ys: names.map((k) => ({ k, t: k || "미정", face: k && o.face ? o.face(k) : "" })), xs: o.days.map((d) => ({ k: d, t: DOW[weekday(d)], s: o.dates ? d.slice(5).replace("-", ".") : "", hue: d === o.today ? " now" : [" sun", , , , , , " sat"][weekday(d)] })),
    cell: (y, x) => pile(onDay(mine(y), x.k), o.more), add: (y, x) => add(x.k, y.k), ends: [{ t: "합계", at: (y) => n(here(mine(y))) }], foot: [{ t: "합계", at: (x) => n(onDay(E, x.k)) }] }));   /* 빈 것은 맨 아래 */
}
