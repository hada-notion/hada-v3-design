// 주간의 「표」 — 한 주를 열 = 요일로 놓고, 칸 안에 일정을 시간순으로 쌓는 보기. 줄 기준이 있으면 그 값마다 한 줄(교차표 마스터), 없으면 요일마다 한 칸. 시간표 · 캘린더 메뉴 · 목록의 캘린더가 같이 쓴다.
//   weekTable({ name 표 이름, corner 줄 기준의 이름(없으면 "" = 요일별), days [날], E 일정, of(일정) → [줄 값], names [먼저 놓을 줄 값 — 차례], face(값) → 글, say(값) → 이름 아래 흐린 글, unit 요일별에서 세는 말, dates 날짜를 적는가, today, join(일정들) → 묶은 일정들(없으면 그대로), add(날, 줄 값) → 빈 곳을 누를 때의 열쇠 }) → 글(줄이 없으면 "")
// 규칙: 서버 저장소 docs/결정/화면/시간표-한-주-캘린더.md · 캘린더-주간-타임라인과-표.md
import { css, style } from "../core/dom.js?v=a6ba3613";
import { weekday } from "../core/span.mjs?v=a6ba3613";
import { crossCss, crossHtml } from "../cross/draw.js?v=a6ba3613";
import { DOW, calCss, pile, stackHtml } from "./draw.js?v=a6ba3613";
import { onDay } from "./logic.mjs?v=a6ba3613";
const boxCss = css`
.cw-b{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column}
.cw-b>.cr{flex:none}
.cw-b>.cr .cx-ev{display:block;width:100%;height:auto;margin:0;padding:var(--간격-기본);text-align:center}
.cw-b>.cr .cx-ev+.cx-ev{margin-top:var(--간격-붙임)}
`;
export function weekTable(o) {
  [calCss, crossCss, boxCss].forEach(style); const E = o.E.map((e) => Object.assign({}, e, { grab: null }, o.corner && e.sub && o.of(e).includes(e.title) ? { title: e.sub, more: e.more === e.sub ? "" : e.more } : {})), add = o.add || (() => ""), join = o.join || ((L) => L), /* 제목이 줄 이름과 같으면 무슨 일정인지 */ wrap = (h) => '<div class="cw-b">' + h + "</div>";
  if (!o.corner) return wrap(stackHtml({ days: o.days, E: join(E), dates: o.dates, today: o.today, unit: o.unit, add: (d) => add(d, "") }));
  const who = new Map(E.map((e) => [e.id, o.of(e).filter(Boolean)])), names = [...new Set((o.names || []).concat(E.flatMap((e) => who.get(e.id))))].concat(E.some((e) => !who.get(e.id).length) ? "" : []), mine = (y) => E.filter((e) => (y.k ? who.get(e.id).includes(y.k) : !who.get(e.id).length));
  return !names.length ? "" : wrap(crossHtml({ name: o.name, full: true, corner: o.corner, ys: names.map((k) => ({ k, t: k || "미정", s: k && o.say ? o.say(k) : "", face: k && o.face ? o.face(k) : "" })), xs: o.days.map((d) => ({ k: d, t: DOW[weekday(d)], s: o.dates ? d.slice(5).replace("-", ".") : "", hue: d === o.today ? " now" : [" sun", , , , , , " sat"][weekday(d)] })),
    cell: (y, x) => pile(join(onDay(mine(y), x.k)), o.more), add: (y, x) => add(x.k, y.k) }));   /* 빈 것은 맨 아래 */
}
