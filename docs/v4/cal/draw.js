// 캘린더 그리기 — 월간 · 주간 한 장씩. 값을 받아 글만 돌려준다(어느 메뉴인지 모른다). 계산 = logic.mjs
//   monthHtml({ day 보는 날짜, today, at 키로 옮긴 날짜(테), E 일정들, max 한 칸에 보일 줄 수, L 보기 설정(look.mjs — 보이는 요일 · 주 · 시간 표기 · 기간 날짜) }) · weekHtml({ day, today, at, now 지금 분, E, max 종일 줄 수, L, plain 날짜 없는 한 주(시간표 — 날짜 숫자 · 종일 줄 · 지금 선 없음), join 겹치면 묶을 일정인가 · name 묶음 이름 · mix 색이 섞인 묶음의 tone }) → 글
//     일정 = logic.mjs 의 것 + { id, title, more 흐린 글, tone [바탕, 글자, 띠] 값 이름, off 휴강, plan 예정, hit 같은 강의실 · 강사와 겹침(빨간 테두리) } · listHtml(제목, 일정들) → '+n개 더보기' 판
//     none = 일정이 없을 때 머리 아래 한 줄 · 눌림 이름(data-pg): day(data-day) 날짜 숫자 → 그 주 · ev(data-id) 일정 · bundle(data-id) 묶음 · more(data-day) 더보기
// 모양 원본: tools/parts/tpl/cal-month.html · cal-week.html(왼쪽 띠 3 + 연한 바탕 · 제목 굵게 · 날짜 동그라미 24 · 시각 칸 64 · 이어지는 막대 ‹ ›) · tools/menus/parts/cal-lib.js
// 규칙: 겹침 = 주간 나란히(통합일정의 수업은 하나로 묶음 — 대표 261223) · 월간 넘침 = '+n개 더보기' · 타임라인 0~24시가 화면에 가득(서버 저장소 docs/결정/화면/캘린더-눈금-간격.md) · 띠 + 바탕, 점 없음
import { css, esc } from "../core/dom.js?v=6bac2526";
import { icon } from "../icons/icon.js?v=6bac2526";
import { DAY, HOUR, bundle, clock, lanes, monthWeeks, onDay, split, weekOf } from "./logic.mjs?v=6bac2526";

export const calCss = css`
.cx{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;overflow-y:auto}   /* 표와 같음: 제목 시작선에서 오른쪽 · 아래 끝까지 가득(대표 261223) */
.cx-h,.cx-w,.cx-g{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr))}
.cx-s{flex:none;position:sticky;top:0;z-index:var(--층-고정);background:var(--회색-1)}
.cx-h{height:var(--크기-44);box-sizing:border-box;background:var(--바탕-종이);border-top:var(--선-테두리);border-bottom:var(--선-구분)}   /* 표의 열 머리(table/draw.js .tb-hr)와 같은 높이 · 채움 · 선 · 글자 */
.cx-d{display:flex;align-items:center;gap:var(--간격-붙임);padding:0 var(--간격-묶음);font-size:var(--글자-12);font-weight:var(--굵기-500);color:var(--회색-6)}
.cx-d+.cx-d,.cx-c+.cx-c,.cx.week .cx-d{border-left:var(--선-구분)}
.cx-n{display:inline-flex;align-items:center;justify-content:center;width:var(--크기-24);height:var(--크기-24);border-radius:var(--모서리-둥근);font-size:var(--글자-13);font-weight:var(--굵기-600)}
button.cx-n{padding:0;border:0;background:transparent;color:inherit;font-family:inherit;cursor:pointer}
button.cx-n:hover{background:var(--회색-2)}
.cx .sun{color:var(--빨강-7)}
.cx .sat{color:var(--강조)}
.cx .at{box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.cx .now,.cx .now:hover{background:var(--강조);color:var(--회색-1)}
.cx-w{position:relative;flex:1;min-height:var(--크기-80);grid-template-rows:var(--크기-32);grid-auto-rows:var(--크기-20);row-gap:var(--간격-2);border-bottom:var(--선-구분)}
.cx:not(.week) .cx-w:last-child{border-bottom:0}
.cx-g{position:absolute;inset:0}
.cx-c{padding:var(--간격-붙임) var(--간격-기본)}
.cx-c.out{background:var(--바탕-종이)}
.cx-c.out .cx-n{color:var(--회색-5)}
.cx-ev{position:relative;box-sizing:border-box;min-width:0;padding:0 var(--간격-기본) 0 var(--간격-칸여백);border:0;border-radius:var(--모서리-4);background:var(--bg);color:var(--회색-9);font-family:inherit;font-size:var(--글자꼴-세부설명-크기);text-align:left;overflow:hidden;cursor:pointer}
.cx-ev::before{content:"";position:absolute;left:0;top:0;bottom:0;width:var(--선-3);background:var(--ink)}
.cx-ev:hover{box-shadow:inset 0 0 0 var(--선-1) var(--ink)}
.cx-ev.on,.cx-ev:focus-visible{outline:none;box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.cx-ev b{font-weight:var(--굵기-600)}
.cx-ev i{font-style:normal;color:var(--회색-6)}
.cx-ev.off b{text-decoration:line-through;color:var(--회색-6)}
.cx-ev.plan{background:var(--회색-1);outline:var(--선-1) dashed var(--ink);outline-offset:calc(var(--선-1) * -1)}
.cx-e{flex:none;padding:var(--간격-칸여백) var(--간격-묶음);border-bottom:var(--선-구분);font-size:var(--글자-14);color:var(--회색-6)}
.cx-b{grid-column:var(--c)/span var(--n);grid-row:var(--r);height:var(--크기-20);margin:0 var(--간격-붙임);display:flex;align-items:center;gap:var(--간격-붙임);white-space:nowrap}
.cx-b>span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}
.cx-b svg{position:absolute;top:var(--간격-2);right:0;color:var(--ink)}
.cx-b svg:first-child{right:auto;left:0}
.cx-b.prev::before{display:none}
.cx-b.prev{margin-left:0;padding-left:var(--간격-묶음);border-top-left-radius:0;border-bottom-left-radius:0}
.cx-b.next{margin-right:0;padding-right:var(--간격-묶음);border-top-right-radius:0;border-bottom-right-radius:0}
.cx-ev.hit{box-shadow:inset 0 0 0 var(--선-1) var(--빨강-5)}
.cx-m{position:relative;grid-column:var(--c);grid-row:var(--r);height:var(--크기-20);margin:0 var(--간격-붙임);padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4);background:transparent;font-family:inherit;font-size:var(--글자꼴-세부설명-크기);color:var(--회색-6);text-align:left;white-space:nowrap;overflow:hidden;cursor:pointer}
.cx-m:hover{background:var(--회색-2)}
.cx.week{--w:var(--크기-64)}
.cx.week .cx-h,.cx.week .cx-t{padding-left:var(--w)}
.cx.week .cx-w{flex:none;min-height:var(--크기-28);grid-template-rows:var(--간격-1);padding-bottom:var(--간격-붙임)}
.cx.week .cx-w::before{content:"종일";position:absolute;right:100%;top:var(--간격-붙임);padding-right:var(--간격-기본);font-size:var(--글자꼴-세부설명-크기);color:var(--회색-6);white-space:nowrap}
.cx-a{flex:none;margin-left:var(--w);border-left:var(--선-구분)}
.cx-t{position:relative;flex:1 0 calc(var(--크기-20) * 24);display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr))}
.cx-o{position:absolute;left:0;right:0;top:calc(var(--s) * 100%);border-top:var(--선-구분);pointer-events:none}
.cx-o.sub{border-top-style:dashed}
.cx-o span{position:absolute;left:0;width:calc(var(--w) - var(--간격-기본));top:0;text-align:right;font-size:var(--글자-11);color:var(--회색-6)}
.cx-x{position:relative;border-left:var(--선-구분)}
.cx-l{position:absolute;left:0;right:0;top:calc(var(--s) * 100%);border-top:var(--선-굵게) solid var(--캘린더-지금선);pointer-events:none}
.cx-k{position:absolute;top:calc(var(--s) * 100%);height:calc((var(--e) - var(--s)) * 100% - var(--선-1));left:calc(var(--i) / var(--n) * 100% + var(--간격-2));width:calc(100% / var(--n) - var(--간격-붙임));padding:var(--간격-1) var(--간격-붙임) 0 var(--간격-7);line-height:1.4;word-break:break-all;display:flex;align-items:flex-start}
.cx-k i{display:block;white-space:nowrap}
.cx-k{container-type:size}
@container (height < 2.1em){.cx-k i{display:none}.cx-k span{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}}   /* 두 줄이 다 안 들어가는 낮은 칸 = 이름 한 줄만(대표 261223), 시각은 마우스를 올리면 */
.cx-p{width:var(--크기-280);box-sizing:border-box;max-height:var(--크기-340);display:flex;flex-direction:column;background:var(--회색-1);border-radius:var(--모서리-4);box-shadow:var(--그림자-팝오버)}
.cx-pt{flex:none;padding:var(--간격-칸여백) var(--간격-묶음) var(--간격-기본);font-size:var(--글자-14);font-weight:var(--굵기-700)}
.cx-pl{min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:var(--간격-붙임);padding:0 var(--간격-칸여백) var(--간격-칸여백)}
.cx-pl .cx-ev{flex:none;height:var(--크기-28)}
`;
const DOW = ["일", "월", "화", "수", "목", "금", "토"], dow = (d) => { const [y, m, n] = d.split("-").map(Number); return new Date(y, m - 1, n).getDay(); };
const hue = (n) => (n === 0 ? " sun" : n === 6 ? " sat" : ""), num = (d, o, go) => (go ? '<button type="button" data-pg="day" data-day="' + d + '" title="이 주 보기" aria-label="' + dayName(d) + ' 주간 보기"' : "<span") + ' class="cx-n' + (d === o.today ? " now" : hue(dow(d))) + (d === o.at ? " at" : "") + '">' + Number(d.slice(8)) + (go ? "</button>" : "</span>");
const none = (o) => (o.none ? '<div class="cx-e" role="status">' + esc(o.none) + "</div>" : "");   /* 판은 지우지 않고 머리 아래 한 줄 */
/* 주를 넘는 막대(대표 261223): 띠는 시작하는 주에만, 이어지는 쪽에 띠 색 화살표와 기간 — 시작 줄은 '~끝', 이어진 줄은 '시작 – 끝' */
const md = (d) => d.slice(5).replace("-", "."), term = (b, how) => (!how ? "" : how === 2 && !b.prev && !b.next && b.e.to > b.e.from ? md(b.e.from) + " – " + md(b.e.to) : b.prev ? md(b.e.from) + " – " + md(b.e.to) : b.next ? "~" + md(b.e.to) : "");
/* 막대 = 시각 + 제목(기획 §17) · 시간 칸 블록 = 제목 아래 시각 */
const hours = (e, how) => (!how || e.s == null ? "" : clock(e.s) + (how === 2 && e.e != null ? "–" + clock(e.e) : ""));
const bar = (e, t, how) => "<span>" + (hours(e, how) ? "<i>" + hours(e, how) + "</i> " : "") + "<b>" + esc(e.title) + "</b>" + (e.more ? " <i>" + esc(e.more) + "</i>" : "") + (t ? " <i>" + t + "</i>" : "") + "</span>";
const face = (e, time) => "<span><b>" + esc(e.title) + "</b>" + [e.more, time].filter(Boolean).map((t) => " <i>" + esc(t) + "</i>").join("") + "</span>";
const block = (e, kind, at, inner) => '<button type="button" class="cx-ev ' + kind + (e.off ? " off" : "") + (e.plan ? " plan" : "") + (e.hit ? " hit" : "") + '" data-pg="' + (e.list ? "bundle" : "ev") + '" data-id="' + esc(e.id) + '" title="' + esc([e.title, e.more, clock(e.s)].filter(Boolean).join(" · ")) + '" style="--bg:var(--' + e.tone[0] + ");--ink:var(--" + e.tone[2] + ");" + at + '">' + inner + "</button>";
/* 한 주의 막대 + 넘친 수. top = 막대가 시작하는 격자 줄 */
function bars(E, days, max, top, V) {
  const L = lanes(E, days, max);
  return L.bars.map((b) => block(b.e, "cx-b" + (b.prev ? " prev" : "") + (b.next ? " next" : ""), "--c:" + (b.c + 1) + ";--n:" + b.n + ";--r:" + (b.r + top) + ";", (b.prev ? icon("left", 16, 2.6) : "") + bar(b.e, term(b, V.term), V.time) + (b.next ? icon("right", 16, 2.6) : ""))).join("")
    + L.more.map((n, i) => (n ? '<button type="button" class="cx-m" data-pg="more" data-day="' + days[i] + '" style="--c:' + (i + 1) + ";--r:" + (max + top - 1) + '">+' + n + "개 더보기</button>" : "")).join("");
}
const cells = (days, cls, inner) => '<div class="cx-g">' + days.map((d) => '<div class="cx-c' + cls(d) + '">' + inner(d) + "</div>").join("") + "</div>";
const grid = (n) => ' style="--n:' + n + '"';
export const monthHtml = (o) => '<div class="cx" data-part="월간"' + grid(o.L.md) + '><div class="cx-s cx-h">' + [1, 2, 3, 4, 5, 6, 0].slice(0, o.L.md).map((n) => '<div class="cx-d' + hue(n) + '">' + DOW[n] + "</div>").join("") + "</div>" + none(o) +
  monthWeeks(o.day, o.L.wk, o.L.md).map((days) => '<div class="cx-w">' + cells(days, (d) => (o.L.wk < 5 || d.slice(0, 7) === o.day.slice(0, 7) ? "" : " out"), (d) => num(d, o, true)) + bars(o.E, days, o.max, 2, o.L) + "</div>").join("") + "</div>";
export function weekHtml(o) {
  const days = weekOf(o.day, o.L.wd), timed = (e) => e.s != null && e.from === e.to, at = (m) => (m / DAY).toFixed(4);
  return '<div class="cx week" data-part="주간"' + grid(days.length) + '><div class="cx-s"><div class="cx-h">' + days.map((d) => '<div class="cx-d' + hue(dow(d)) + '">' + DOW[dow(d)] + (o.plain ? "" : num(d, o)) + "</div>").join("") + "</div>" +
    (o.plain ? "" : '<div class="cx-a"><div class="cx-w">' + cells(days, () => "", () => "") + bars(o.E.filter((e) => !timed(e)), days, o.max, 2, o.L) + "</div></div>") + none(o) + "</div>" +
    '<div class="cx-t">' + Array.from({ length: DAY / o.L.gap }, (_, i) => i * o.L.gap).map((t) => '<div class="cx-o' + (t % HOUR ? ' sub" style="--s:' + at(t) + '">' : '" style="--s:' + at(t) + '"><span>' + t / HOUR + "시</span>") + "</div>").join("") +
    days.map((d) => '<div class="cx-x">' + split(o.join ? bundle(onDay(o.E.filter(timed), d), o.join, o.name, o.mix) : onDay(o.E.filter(timed), d)).map((x) => block(x.e, "cx-k", "--s:" + at(x.top) + ";--e:" + at(x.bottom) + ";--i:" + x.i + ";--n:" + x.n + ";", face(x.e, hours(x.e, o.L.time)))).join("") + (d === o.today ? '<div class="cx-l" style="--s:' + at(o.now) + '"></div>' : "") + "</div>").join("") + "</div></div>";
}
export const listHtml = (title, E) => '<div class="cx-pt">' + esc(title) + '</div><div class="cx-pl">' + E.map((e) => block(e, "", "", bar(e, "", 1))).join("") + "</div>";
export const dayName = (d) => Number(d.slice(5, 7)) + "월 " + Number(d.slice(8)) + "일 (" + DOW[dow(d)] + ")";
