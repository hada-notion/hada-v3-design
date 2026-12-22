// 캘린더 그리기 — 월간 · 주간 한 장씩. 값을 받아 글만 돌려준다(어느 메뉴인지 모른다). 계산 = logic.mjs
//   monthHtml({ day 보는 달의 날짜, today, E 일정들, max 한 칸에 보일 줄 수 }) · weekHtml({ day, today, now 지금 분, E, max 종일 줄 수, join 겹치면 묶을 일정인가 · name 묶음 이름 }) → 글
//     일정 = logic.mjs 의 것 + { id, title, more 흐린 글, tone [바탕, 글자, 띠] 값 이름, off 휴강, plan 예정 } · listHtml(제목, 일정들) → '+n개 더보기' 판
//     none = 일정이 없을 때 머리 아래 한 줄 · 눌림 이름(data-pg): day(data-day) 날짜 숫자 → 그 주 · ev(data-id) 일정 · bundle(data-id) 묶음 · more(data-day) 더보기
// 모양 원본: tools/parts/tpl/cal-month.html · cal-week.html(왼쪽 띠 3 + 연한 바탕 · 제목 굵게 · 날짜 동그라미 24 · 시각 칸 64 · 이어지는 막대 ‹ ›) · tools/menus/parts/cal-lib.js
// 규칙: 겹침 = 주간 나란히(통합일정의 수업은 하나로 묶음 — 대표 261223) · 월간 넘침 = '+n개 더보기' · 타임라인 0~24시가 화면에 가득(서버 저장소 docs/결정/화면/캘린더-눈금-간격.md) · 띠 + 바탕, 점 없음
import { css, esc } from "../core/dom.js?v=8a2ef09a";
import { icon } from "../icons/icon.js?v=8a2ef09a";
import { DAY, HOUR, bundle, clock, lanes, monthWeeks, onDay, split, weekOf } from "./logic.mjs?v=8a2ef09a";

export const calCss = css`
.ca{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;overflow-y:auto}   /* 표와 같음: 제목 시작선에서 오른쪽 · 아래 끝까지 가득(대표 261223) */
.ca-h,.ca-w,.ca-g{display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}
.ca-s{flex:none;position:sticky;top:0;z-index:var(--층-고정);background:var(--회색-1)}
.ca-h{height:var(--크기-44);box-sizing:border-box;background:var(--바탕-종이);border-top:var(--선-테두리);border-bottom:var(--선-구분)}   /* 표의 열 머리(table/draw.js .tb-hr)와 같은 높이 · 채움 · 선 · 글자 */
.ca-d{display:flex;align-items:center;gap:var(--간격-붙임);padding:0 var(--간격-묶음);font-size:var(--글자-12);font-weight:var(--굵기-500);color:var(--회색-6)}
.ca-d+.ca-d,.ca-c+.ca-c,.ca.week .ca-d{border-left:var(--선-구분)}
.ca-n{display:inline-flex;align-items:center;justify-content:center;width:var(--크기-24);height:var(--크기-24);border-radius:var(--모서리-둥근);font-size:var(--글자-13);font-weight:var(--굵기-600)}
button.ca-n{padding:0;border:0;background:transparent;color:inherit;font-family:inherit;cursor:pointer}
button.ca-n:hover{background:var(--회색-2)}
.ca .sun{color:var(--빨강-7)}
.ca .sat{color:var(--강조)}
.ca .now,.ca .now:hover{background:var(--강조);color:var(--회색-1)}
.ca-w{position:relative;flex:1;min-height:var(--크기-80);grid-template-rows:var(--크기-32);grid-auto-rows:var(--크기-20);row-gap:var(--간격-2);border-bottom:var(--선-구분)}
.ca:not(.week) .ca-w:last-child{border-bottom:0}
.ca-g{position:absolute;inset:0}
.ca-c{padding:var(--간격-붙임) var(--간격-기본)}
.ca-c.out{background:var(--바탕-종이)}
.ca-c.out .ca-n{color:var(--회색-5)}
.ca-ev{position:relative;box-sizing:border-box;min-width:0;padding:0 var(--간격-기본) 0 var(--간격-칸여백);border:0;border-radius:var(--모서리-4);background:var(--bg);color:var(--회색-9);font-family:inherit;font-size:var(--글자꼴-세부설명-크기);text-align:left;overflow:hidden;cursor:pointer}
.ca-ev::before{content:"";position:absolute;left:0;top:0;bottom:0;width:var(--선-3);background:var(--ink)}
.ca-ev:hover{box-shadow:inset 0 0 0 var(--선-1) var(--ink)}
.ca-ev.on,.ca-ev:focus-visible{outline:none;box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.ca-ev b{font-weight:var(--굵기-600)}
.ca-ev i{font-style:normal;color:var(--회색-6)}
.ca-ev.off b{text-decoration:line-through;color:var(--회색-6)}
.ca-ev.plan{background:var(--회색-1);outline:var(--선-1) dashed var(--ink);outline-offset:calc(var(--선-1) * -1)}
.ca-e{flex:none;padding:var(--간격-칸여백) var(--간격-묶음);border-bottom:var(--선-구분);font-size:var(--글자-14);color:var(--회색-6)}
.ca-b{grid-column:var(--c)/span var(--n);grid-row:var(--r);height:var(--크기-20);margin:0 var(--간격-붙임);display:flex;align-items:center;gap:var(--간격-붙임);white-space:nowrap}
.ca-b>span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}
.ca-b.prev{margin-left:0;border-top-left-radius:0;border-bottom-left-radius:0}
.ca-b.next{margin-right:0;border-top-right-radius:0;border-bottom-right-radius:0}
.ca-m{position:relative;grid-column:var(--c);grid-row:var(--r);height:var(--크기-20);margin:0 var(--간격-붙임);padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);background:transparent;font-family:inherit;font-size:var(--글자꼴-세부설명-크기);color:var(--회색-6);text-align:left;white-space:nowrap;overflow:hidden;cursor:pointer}
.ca-m:hover{background:var(--회색-2)}
.ca.week{--w:var(--크기-64)}
.ca.week .ca-h,.ca.week .ca-t{padding-left:var(--w)}
.ca.week .ca-w{flex:none;min-height:var(--크기-28);grid-template-rows:var(--간격-1);padding-bottom:var(--간격-붙임)}
.ca.week .ca-w::before{content:"종일";position:absolute;right:100%;top:var(--간격-붙임);padding-right:var(--간격-기본);font-size:var(--글자꼴-세부설명-크기);color:var(--회색-6);white-space:nowrap}
.ca-a{flex:none;margin-left:var(--w);border-left:var(--선-구분)}
.ca-t{position:relative;flex:1 0 calc(var(--크기-20) * 24);display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}
.ca-o{position:absolute;left:0;right:0;top:calc(var(--s) * 100%);border-top:var(--선-구분);pointer-events:none}
.ca-o span{position:absolute;left:0;width:calc(var(--w) - var(--간격-기본));top:0;text-align:right;font-size:var(--글자-11);color:var(--회색-6)}
.ca-x{position:relative;border-left:var(--선-구분)}
.ca-l{position:absolute;left:0;right:0;top:calc(var(--s) * 100%);border-top:var(--선-굵게) solid var(--캘린더-지금선);pointer-events:none}
.ca-k{position:absolute;top:calc(var(--s) * 100%);height:calc((var(--e) - var(--s)) * 100% - var(--선-1));left:calc(var(--i) / var(--n) * 100% + var(--간격-2));width:calc(100% / var(--n) - var(--간격-붙임));padding:var(--간격-1) var(--간격-붙임) 0 var(--간격-7);line-height:1.4;word-break:break-all;display:flex;align-items:flex-start}
.ca-k i{display:block;white-space:nowrap}
.ca-p{width:var(--크기-280);box-sizing:border-box;max-height:var(--크기-340);display:flex;flex-direction:column;background:var(--회색-1);border-radius:var(--모서리-4);box-shadow:var(--그림자-팝오버)}
.ca-pt{flex:none;padding:var(--간격-칸여백) var(--간격-묶음) var(--간격-기본);font-size:var(--글자-14);font-weight:var(--굵기-700)}
.ca-pl{min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:var(--간격-붙임);padding:0 var(--간격-칸여백) var(--간격-칸여백)}
.ca-pl .ca-ev{flex:none;height:var(--크기-28)}
`;
const DOW = ["일", "월", "화", "수", "목", "금", "토"], dow = (d) => { const [y, m, n] = d.split("-").map(Number); return new Date(y, m - 1, n).getDay(); };
const hue = (n) => (n === 0 ? " sun" : n === 6 ? " sat" : ""), num = (d, today, go) => (go ? '<button type="button" data-pg="day" data-day="' + d + '" title="이 주 보기" aria-label="' + dayName(d) + ' 주간 보기"' : "<span") + ' class="ca-n' + (d === today ? " now" : hue(dow(d))) + '">' + Number(d.slice(8)) + (go ? "</button>" : "</span>");
const none = (o) => (o.none ? '<div class="ca-e" role="status">' + esc(o.none) + "</div>" : "");   /* 판은 지우지 않고 머리 아래 한 줄 */
/* 막대 = 시각 + 제목(기획 §17) · 시간 칸 블록 = 제목 아래 시각 */
const bar = (e) => "<span>" + (e.s != null ? "<i>" + clock(e.s) + "</i> " : "") + "<b>" + esc(e.title) + "</b>" + (e.more ? " <i>" + esc(e.more) + "</i>" : "") + "</span>";
const face = (e, time) => "<span><b>" + esc(e.title) + "</b>" + [e.more, time].filter(Boolean).map((t) => " <i>" + esc(t) + "</i>").join("") + "</span>";
const block = (e, kind, at, inner) => '<button type="button" class="ca-ev ' + kind + (e.off ? " off" : "") + (e.plan ? " plan" : "") + '" data-pg="' + (e.list ? "bundle" : "ev") + '" data-id="' + esc(e.id) + '" title="' + esc([e.title, e.more, clock(e.s)].filter(Boolean).join(" · ")) + '" style="--bg:var(--' + e.tone[0] + ");--ink:var(--" + e.tone[2] + ");" + at + '">' + inner + "</button>";
/* 한 주의 막대 + 넘친 수. top = 막대가 시작하는 격자 줄 */
function bars(E, days, max, top) {
  const L = lanes(E, days, max);
  return L.bars.map((b) => block(b.e, "ca-b" + (b.prev ? " prev" : "") + (b.next ? " next" : ""), "--c:" + (b.c + 1) + ";--n:" + b.n + ";--r:" + (b.r + top) + ";", (b.prev ? icon("left", 12, 3) : "") + bar(b.e) + (b.next ? icon("right", 12, 3) : ""))).join("")
    + L.more.map((n, i) => (n ? '<button type="button" class="ca-m" data-pg="more" data-day="' + days[i] + '" style="--c:' + (i + 1) + ";--r:" + (max + top - 1) + '">+' + n + "개 더보기</button>" : "")).join("");
}
const cells = (days, cls, inner) => '<div class="ca-g">' + days.map((d) => '<div class="ca-c' + cls(d) + '">' + inner(d) + "</div>").join("") + "</div>";
export const monthHtml = (o) => '<div class="ca" data-part="월간"><div class="ca-s ca-h">' + [1, 2, 3, 4, 5, 6, 0].map((n) => '<div class="ca-d' + hue(n) + '">' + DOW[n] + "</div>").join("") + "</div>" + none(o) +
  monthWeeks(o.day).map((days) => '<div class="ca-w">' + cells(days, (d) => (d.slice(0, 7) === o.day.slice(0, 7) ? "" : " out"), (d) => num(d, o.today, true)) + bars(o.E, days, o.max, 2) + "</div>").join("") + "</div>";
export function weekHtml(o) {
  const days = weekOf(o.day), timed = (e) => e.s != null && e.from === e.to, at = (m) => (m / DAY).toFixed(4);
  return '<div class="ca week" data-part="주간"><div class="ca-s"><div class="ca-h">' + days.map((d) => '<div class="ca-d' + hue(dow(d)) + '">' + DOW[dow(d)] + num(d, o.today) + "</div>").join("") + "</div>" +
    '<div class="ca-a"><div class="ca-w">' + cells(days, () => "", () => "") + bars(o.E.filter((e) => !timed(e)), days, o.max, 2) + "</div></div>" + none(o) + "</div>" +
    '<div class="ca-t">' + Array.from({ length: 24 }, (_, h) => '<div class="ca-o" style="--s:' + at(h * HOUR) + '"><span>' + h + "시</span></div>").join("") +
    days.map((d) => '<div class="ca-x">' + split(bundle(onDay(o.E.filter(timed), d), o.join, o.name)).map((x) => block(x.e, "ca-k", "--s:" + at(x.top) + ";--e:" + at(x.bottom) + ";--i:" + x.i + ";--n:" + x.n + ";", face(x.e, clock(x.e.s)))).join("") + (d === o.today ? '<div class="ca-l" style="--s:' + at(o.now) + '"></div>' : "") + "</div>").join("") + "</div></div>";
}
export const listHtml = (title, E) => '<div class="ca-pt">' + esc(title) + '</div><div class="ca-pl">' + E.map((e) => block(e, "", "", bar(e))).join("") + "</div>";
export const dayName = (d) => Number(d.slice(5, 7)) + "월 " + Number(d.slice(8)) + "일 (" + DOW[dow(d)] + ")";
