// 캘린더 그리기 — 월간 · 주간 한 장씩. 값을 받아 글만 돌려준다(어느 메뉴인지 모른다). 계산 = logic.mjs
//   monthHtml({ day 보는 날짜, today, at 키로 옮긴 날짜(테), E 일정들, max 한 칸에 보일 줄 수, L 보기 설정(look.mjs — 보이는 요일 · 주 · 시간 표기 · 기간 날짜) }) · weekHtml({ day, today, at, now 지금 분, E, max 시각 없는 줄 수, cap 한 날에 나란히 보일 칸 수(capOf — 없으면 모두, 인쇄), L, join 겹치면 묶을 일정인가 · name 묶음 이름 · mix 색이 섞인 묶음의 tone }) → 글
//     일정 = logic.mjs 의 것 + { id, title, more 흐린 글, tone [바탕, 글자, 띠] 값 이름(inputs/pick-board/draw.js blockTone), off 휴강 } · listHtml(제목, 일정들) → '+n개 더보기' 판
//   stackHtml({ days, E, today }) 날마다 위아래로 쌓기(시간순, 줄을 맞추지 않음) · pile(일정들, 흐린 글도 적는가) 쌓은 카드들
//   yearHtml({ day, today, at, E, max 한 달에 보일 줄 수 }) 달마다 한 줄 · 가는 막대 · agendaHtml({ from, to 보는 기간, today, at, E, none }) 날짜마다 한 묶음 — 기간 앞에서 이어진 일정은 첫날에
//     none = 머리 아래 한 줄(목록의 빈 말 · 찾는 중의 안내 — 월간 · 주간은 빈 칸으로 알 수 있어 없음, 대표 261223) · 눌림 이름(data-pg): day(data-day) 날짜 숫자 → 그 날 하루(still = 단추 아님) · ev(data-id) 일정 · bundle(data-id) 묶음 · more(data-day) 더보기
// 모양 원본: tools/parts/tpl/cal-month.html · cal-week.html(왼쪽 띠 3 + 연한 바탕 · 제목 굵게 · 날짜 동그라미 24 · 시각 칸 64 · 이어지는 막대 ‹ ›) · tools/menus/parts/cal-lib.js
// 규칙: 겹침 = 주간 나란히(통합일정의 수업은 하나로 묶음 — 대표 261223) · 월간 넘침 = '+n개 더보기' · 타임라인 0~24시가 화면에 가득(서버 저장소 docs/결정/화면/캘린더-눈금-간격.md) · 띠 + 바탕, 점 없음
import { css, esc } from "../core/dom.js?v=c144a2f2";
import { N } from "../values/values.js?v=c144a2f2";
import { icon } from "../icons/icon.js?v=c144a2f2";
import { span, step, weekday } from "../core/span.mjs?v=c144a2f2";
import { HOUR, clock, fold, hourSpan, lanes, monthWeeks, onDay, split, weekOf } from "./logic.mjs?v=c144a2f2";

export const calCss = css`
.cx{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;overflow-y:auto}   /* 아래 끝까지 가득 */
.pv-tab>.cx,.pv-tab .pn>.cx{padding-right:var(--간격-틀)}   /* 메뉴의 캘린더는 왼쪽 띄움과 같은 만큼 오른쪽도(대표 261223). 스크롤 막대는 화면 끝 */
.cx-h,.cx-w,.cx-g{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr))}
.cx-s{flex:none;position:sticky;top:0;z-index:var(--층-고정);background:var(--회색-1)}
.cx-h{height:var(--크기-44);box-sizing:border-box;border-bottom:var(--선-구분)}   /* 표의 열 머리(table/draw.js .tb-hr)와 같은 높이 · 선 · 글자 */
.cx-d{display:flex;align-items:center;gap:var(--간격-붙임);padding:0 var(--간격-묶음);font-size:var(--글자-12);font-weight:var(--굵기-600);color:var(--회색-6)}
.cx-d+.cx-d,.cx-c+.cx-c,.cx.week .cx-d{border-left:var(--선-구분)}
.cx-n{flex:none;display:inline-flex;align-items:center;justify-content:center;width:var(--크기-24);height:var(--크기-24);border-radius:var(--모서리-4);font-size:var(--글자-14);font-weight:var(--굵기-500);color:var(--회색-9)}
.week .cx-d{gap:var(--간격-기본);font-size:var(--글자-14);color:var(--회색-8)}
.week .cx-n{font-weight:var(--굵기-600)}
button.cx-n{padding:0;border:0;background:transparent;font-family:inherit;cursor:pointer}
button.cx-n:hover{background:var(--회색-2)}
.cx .sun{font-weight:var(--굵기-700);color:var(--빨강-7)}
.cx .sat{font-weight:var(--굵기-700);color:var(--강조)}
.cx .at{box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.cx .now,.cx .now:hover{background:var(--강조);font-weight:var(--굵기-700);color:var(--회색-1)}
.cx-w{position:relative;flex:1;min-height:var(--크기-80);grid-template-rows:var(--크기-32);grid-auto-rows:auto;align-content:start;row-gap:var(--간격-붙임);border-bottom:var(--선-구분)}
.cx:not(.week) .cx-w:last-child{border-bottom:0}
.cx-g{position:absolute;inset:0}
.cx-c{padding:var(--간격-기본)}
.cx-c:is(.out,.we){background:var(--바탕-종이)}
.cx-c.out .cx-n{color:var(--회색-5)}
.cx-ev{position:relative;box-sizing:border-box;min-width:0;padding:0 var(--간격-기본) 0 var(--간격-칸여백);border:0;border-radius:var(--모서리-4);background:var(--bg);color:var(--회색-9);font-family:inherit;font-size:var(--글자꼴-세부설명-크기);text-align:left;overflow:hidden;cursor:pointer}
.cx-ev::before{content:"";position:absolute;left:0;top:0;bottom:0;width:var(--선-3);background:var(--ink)}
.cx-ev:hover{filter:brightness(.97)}
.cx-ev:focus-visible{outline:none}
.cx-ev:is(.on,:focus-visible)::after{content:"";position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 var(--선-1) var(--강조)}
.cx-ev b{font-weight:var(--굵기-600)}
.cx-ev i{font-style:normal;font-weight:var(--굵기-500);color:var(--회색-8)}
.cx-ev.off b{text-decoration:line-through;color:var(--회색-6)}
.cx-e{flex:none;padding:var(--간격-칸여백) var(--간격-묶음);border-bottom:var(--선-구분);font-size:var(--글자-14);color:var(--회색-6)}
.cx-b{grid-column:var(--c)/span var(--n);grid-row:var(--r);height:var(--크기-20);margin:0 var(--간격-기본);display:flex;align-items:center;gap:var(--간격-붙임);white-space:nowrap}
.cx-b>span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}
.cx-b.one{height:var(--크기-26)}
.cx-b i{margin-left:var(--간격-기본)}
.cx-b>svg{position:absolute;top:var(--간격-2);right:0;color:var(--ink)}
.cx-b>svg:first-child{right:auto;left:0}
.cx-b.prev::before{display:none}
.cx-b.prev{margin-left:0;padding-left:var(--간격-묶음);border-top-left-radius:0;border-bottom-left-radius:0}
.cx-b.next{margin-right:0;padding-right:var(--간격-묶음);border-top-right-radius:0;border-bottom-right-radius:0}
.cx-m{position:relative;grid-column:var(--c);grid-row:var(--r);justify-self:start;max-width:calc(100% - var(--간격-묶음));height:var(--크기-20);margin:0 var(--간격-기본);padding:0 var(--간격-붙임);border:0;border-radius:var(--모서리-4);background:transparent;font-family:inherit;font-size:var(--글자꼴-세부설명-크기);font-weight:var(--굵기-600);color:var(--회색-7);text-align:left;white-space:nowrap;overflow:hidden;cursor:pointer}
.cx-m>i{font-style:normal}
.cx-m:hover{background:var(--회색-2)}
.cx.week{--w:var(--크기-64)}
.cx.week .cx-h,.cx.week .cx-t{padding-left:var(--w)}
.cx.week .cx-w{--h:var(--크기-20);--lines:1;flex:none;box-sizing:border-box;min-height:var(--크기-20);grid-template-rows:none;align-content:center;padding:0}   /* 높이 = 눈금 한 칸(band) */
.week .cx-b.one{height:auto;min-height:min(var(--크기-26),calc(var(--h) - var(--선-1)));padding-top:0;padding-bottom:0;line-height:1.5;white-space:normal}
.week .cx-b.one>span{display:-webkit-box;-webkit-line-clamp:var(--lines);-webkit-box-orient:vertical;word-break:keep-all;overflow-wrap:anywhere}
.cx.week .cx-w::before{content:"시간 없음";position:absolute;right:100%;top:50%;transform:translateY(-50%);padding-right:var(--간격-기본);font-size:var(--글자꼴-세부설명-크기);color:var(--회색-6);white-space:nowrap}
.cx-a{flex:none;position:relative;margin-left:var(--w);border-left:var(--선-구분)}
.cx-t{position:relative;flex:1 0 calc(var(--크기-20) * var(--hours));display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr))}
.cx-o{position:absolute;left:0;right:0;top:calc(var(--s) * 100%);border-top:var(--선-구분);pointer-events:none}
.cx-o.sub{border-top-style:dashed}
.cx-o span{position:absolute;left:0;width:calc(var(--w) - var(--간격-기본));top:0;text-align:right;font-size:var(--글자-12);color:var(--회색-6)}
.cx-x{position:relative;border-left:var(--선-구분)}
.cx-l{position:absolute;left:0;right:0;top:calc(var(--s) * 100%);border-top:var(--선-1) solid var(--캘린더-지금선);pointer-events:none;z-index:var(--층-겹침)}
.cx-l::before{content:"";position:absolute;left:calc(var(--간격-붙임) * -1);top:calc(var(--간격-붙임) * -1);width:var(--크기-7);height:var(--크기-7);border-radius:var(--모서리-원);background:var(--캘린더-지금선)}
.cx-k{position:absolute;top:calc(var(--s) * 100%);height:calc((var(--e) - var(--s)) * 100% - var(--선-1));left:calc(var(--i) / var(--n) * 100% + min(var(--간격-3), 10% / var(--n)));width:calc(100% / var(--n) - min(var(--간격-6), 20% / var(--n)));padding:var(--간격-붙임) min(var(--간격-붙임), 10% / var(--n)) 0 min(var(--간격-칸여백), 30% / var(--n));line-height:1.4;word-break:break-all;display:flex;align-items:flex-start}   /* 많이 겹치면 여백부터 줄여 옆 날로 넘어가지 않게 */
.cx-k b{font-weight:var(--굵기-700)}
.cx-k>span{min-width:0;overflow:hidden;max-height:max(1lh,round(down,100cqh,1lh))}   /* 둘째 줄이 길어도 이름은 카드 너비에서 줄바꿈 · 낮은 칸은 줄이 반만 보이지 않게 아랫줄부터 통째로 뺌: 이름 > 담당 > 시각(대표 261224) */
.cx-k i{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.cx-k{container-type:size}
@container (height < 1.3em){.cx-k span{margin-top:calc(var(--간격-3) * -1)}}   /* 한 줄도 안 되게 낮으면 위 여백을 줄여 이름이 잘리지 않게 */
@container (height < 2.7em){.cx-k i{display:none}.cx-k span{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}}   /* 두 줄이 다 안 들어가는 낮은 칸 = 이름 한 줄만(대표 261223), 시각은 마우스를 올리면 */
.cs{flex:1 0 auto;display:grid;grid-template-columns:repeat(var(--n),minmax(var(--크기-120),1fr))}
.cs-d{display:flex;flex-direction:column}
.cs-d+.cs-d{border-left:var(--선-구분)}
.cs-d>.cx-d{flex:none;position:sticky;top:0;z-index:var(--층-고정);height:var(--크기-44);box-sizing:border-box;border-bottom:var(--선-구분);background:var(--회색-1)}
.cs-d>.cx-d small{margin-left:auto;font-weight:var(--굵기-400);color:var(--회색-6)}
.cs-l{flex:1;padding:var(--간격-붙임) var(--간격-붙임) var(--간격-틀)}
.cx-q{display:block;width:100%;padding:var(--간격-붙임) var(--간격-6) var(--간격-붙임) var(--간격-칸여백);line-height:1.4;word-break:keep-all;overflow-wrap:anywhere}   /* 글이 다 보이게 카드가 늘어남 */
.cx-q+.cx-q{margin-top:var(--간격-붙임)}
.cx-q :is(b,i){display:block}
[data-vw="phone"] .cs{grid-template-columns:minmax(0,1fr)}   /* 좁으면 요일로 묶은 목록 */
[data-vw="phone"] .cs-d+.cs-d{border-left:0}
[data-vw="phone"] .cs-l{padding:var(--간격-붙임) var(--간격-묶음) var(--간격-묶음) 0}
.cx-y{flex:1 0 auto;min-height:var(--크기-44);display:grid;grid-template-columns:var(--크기-56) minmax(0,1fr);border-bottom:var(--선-구분)}   /* 연간: 한 달이 한 줄, 일정이 많은 달은 늘어남 */
.cx-y>b{padding:var(--간격-기본) 0 0 var(--간격-칸여백);border-right:var(--선-구분);font-size:var(--글자-14);font-weight:var(--굵기-600);color:var(--회색-9)}
.cx[data-part="연간"]{overflow-x:auto}
.cx-y{min-width:calc(var(--크기-56) + var(--크기-20)*31);box-sizing:border-box}   /* 좁은 보조창 = 숫자가 겹치지 않는 폭을 지키고 옆으로 밀어 봄 */
.cx-y>b{position:sticky;left:0;z-index:var(--층-겹침);background:var(--회색-1)}
.cx-y .cx-w{border-bottom:0;min-height:0;grid-template-rows:var(--크기-24);row-gap:var(--간격-2);padding-bottom:var(--간격-붙임)}
.cx-y .cx-c{padding:var(--간격-2) 0 0;text-align:center}
.cx-y .cx-n{width:var(--크기-20);height:var(--크기-20);font-size:var(--글자-12)}
.cx-y .cx-b{height:var(--크기-8);margin:0 var(--간격-2);background:var(--ink)}
.cx-y .cx-b::before,.cx-y .cx-b>*{display:none}
.cx-y .cx-m{height:var(--크기-16);margin:0;padding:0;justify-self:center;max-width:none}
.cx-r{display:flex;align-items:flex-start;gap:var(--간격-틀);padding:var(--간격-칸여백) var(--간격-묶음);border-bottom:var(--선-구분)}   /* 목록: 왼쪽 날짜, 오른쪽 그날 일정 */
.cx-rd{flex:none;width:var(--크기-120);display:flex;flex-direction:column;gap:var(--간격-붙임);font-size:var(--글자-16);font-weight:var(--굵기-600);color:var(--회색-9)}
.cx-rd small{font-size:var(--글자꼴-세부설명-크기);font-weight:var(--굵기-400);color:var(--회색-6)}
.cx-rl{flex:1;min-width:0;display:grid;gap:var(--간격-붙임)}
.cx-rl .cx-ev{display:flex;align-items:center;gap:var(--간격-칸여백);min-height:var(--크기-28);background:transparent;font-size:var(--글자-14)}
.cx-rl .cx-ev:hover{background:var(--회색-2);filter:none}
.cx-rl .cx-ev::before{position:static;order:1;flex:none;width:var(--선-3);height:var(--크기-20)}
.cx-rl .cx-ev>i{flex:none;width:var(--크기-96);font-weight:var(--굵기-400);color:var(--회색-6);white-space:nowrap}
.cx-rl .cx-ev>span{order:2;flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.cx-rl .cx-ev>em{order:3;flex:none;padding:0 var(--간격-기본);border-radius:var(--모서리-4);background:var(--bg);font-style:normal;font-size:var(--글자꼴-세부설명-크기);font-weight:var(--굵기-600);line-height:var(--크기-20)}
[data-vw="phone"] .cx{overflow-x:auto}   /* 휴대폰: 모양은 그대로, 글이 읽히는 칸 폭을 지키고 옆으로 밀어 봄 */
[data-vw="phone"] .cx:is([data-part="월간"],.week)>*{min-width:calc(var(--크기-96)*var(--n) + var(--w,0rem));box-sizing:border-box}
[data-vw="phone"] .week .cx-b.one>span{-webkit-line-clamp:1;word-break:break-all}   /* 종일 일정이 많아도 시간표가 아래로 밀리지 않게 한 줄씩 */
[data-vw="phone"] button.cx-n{position:relative}
[data-vw="phone"] button.cx-n::after{content:"";position:absolute;inset:calc(var(--간격-기본) * -1)}   /* 누르는 자리만 넓게 */
.slim .cx-o,[data-vw="phone"] .cx-o{height:calc(100% / var(--hours))}
.slim .cx-o span,[data-vw="phone"] .cx-o span{display:block;position:sticky;top:auto;box-sizing:border-box;width:var(--w);height:100%;padding-right:var(--간격-기본);z-index:var(--층-겹침);background:var(--회색-1)}   /* 시각은 옆으로 밀어도 남음 — 한 시간 높이만큼 바탕을 두어 밀려온 블록이 글자 사이로 안 비침 · 선은 카드 밑 */
[data-vw="phone"] .cx-r{gap:var(--간격-칸여백);padding:var(--간격-칸여백) 0}
[data-vw="phone"] .cx-rd{width:var(--크기-80)}
.cx-p{width:var(--크기-280);box-sizing:border-box;max-height:var(--크기-340);display:flex;flex-direction:column;background:var(--회색-1);border-radius:var(--모서리-4);box-shadow:var(--그림자-팝오버)}
.cx-pt{flex:none;display:flex;align-items:center;justify-content:space-between;padding:var(--간격-칸여백) var(--간격-기본) var(--간격-기본) var(--간격-묶음);font-size:var(--글자-14);font-weight:var(--굵기-600)}
.cx-pt .pg-pb{width:var(--크기-28);height:var(--크기-28)}
.cx-pl{min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:var(--간격-붙임);padding:0 var(--간격-칸여백) var(--간격-칸여백)}
.cx-pl .cx-ev{flex:none;height:var(--크기-26);white-space:nowrap}
.cx-pl i{margin-left:var(--간격-기본)}
`;
export const DOW = ["일", "월", "화", "수", "목", "금", "토"], dow = weekday;
const hue = (n) => (n === 0 ? " sun" : n === 6 ? " sat" : ""), num = (d, o, go) => o.bare ? "" /* 날짜 없는 한 주 */ : (go ? '<button type="button" data-pg="day" data-day="' + d + '" title="하루 보기" aria-label="' + dayName(d) + ' 하루 보기"' : "<span") + ' class="cx-n' + (d === o.today ? " now" : hue(dow(d))) + (d === o.at ? " at" : "") + '">' + Number(d.slice(8)) + (go ? "</button>" : "</span>");
const none = (o) => (o.none ? '<div class="cx-e" role="status">' + esc(o.none) + "</div>" : "");   /* 판은 지우지 않고 머리 아래 한 줄 */
/* 주를 넘는 막대(대표 261223): 띠는 시작하는 주에만, 이어지는 쪽에 띠 색 화살표와 기간 — 시작 줄은 '~끝', 이어진 줄은 '시작 – 끝' */
const md = (d) => d.slice(5).replace("-", "."), term = (b, how) => (!how ? "" : b.e.open ? md(b.e.from) + " –" : how === 2 && !b.prev && !b.next && b.e.to > b.e.from ? md(b.e.from) + " – " + md(b.e.to) : b.prev ? md(b.e.from) + " – " + md(b.e.to) : b.next ? "~" + md(b.e.to) : "");
/* 막대 = 제목 + 시각 · 시간 칸 블록 = 제목 아래 시각 */
const hours = (e, how) => (!how || e.s == null ? "" : clock(e.s) + (how === 2 && e.e != null ? "–" + clock(e.e) : ""));
const bar = (e, t, how) => "<span><b>" + esc(e.title) + "</b>" + [hours(e, how), e.more, t].filter(Boolean).map((x) => "<i>" + esc(x) + "</i>").join("") + "</span>";
const face = (e, time) => "<span><b>" + esc(e.title) + "</b>" + [e.more, time].filter(Boolean).map((t) => " <i>" + esc(t) + "</i>").join("") + "</span>";
/* 끌어 늘리는 끝: 시간 칸의 블록 = 위 · 아래, 막대 = 첫 날 · 마지막 날(이어진 쪽은 없음) */
const end = (k, on) => (on ? '<i class="cx-z" data-z="' + k + '"></i>' : "");
const ends = (e, kind) => (kind === "cx-k" ? end("s", e.grab.time) + end("e", e.grab.stop) : e.grab.days ? end("s", !/ prev/.test(kind)) + end("e", !/ next/.test(kind)) : "");
const block = (e, kind, at, inner) => '<button type="button" class="cx-ev ' + kind + (e.off ? " off" : "") + (e.grab ? " grab" : "") + '" data-pg="' + (e.list ? 'bundle" data-day="' + e.from : "ev") + '" data-id="' + esc(e.id) + (e.card ? "" : '" title="' + esc([e.title, e.more, clock(e.s)].filter(Boolean).join(" · "))) + '" style="--bg:var(--' + e.tone[0] + ");--ink:var(--" + e.tone[2] + ");" + at + '">' + inner + (e.grab && !e.list ? ends(e, kind) : "") + "</button>";
/* 한 주의 막대 + 넘친 수. top = 막대가 시작하는 격자 줄 */
function bars(E, days, max, top, V, year) {
  const L = lanes(E, days, max);
  return L.bars.map((b) => block(b.e, "cx-b" + (b.prev ? " prev" : "") + (b.next ? " next" : "") + (b.n === 1 && !b.prev && !b.next && b.e.from === b.e.to ? " one" : ""), (year ? "--ink:var(--" + b.e.tone[1] + ");" : "") + "--c:" + (b.c + 1) + ";--n:" + b.n + ";--r:" + (b.r + top) + ";", (b.prev ? icon("left", 16, 2.6) : "") + bar(b.e, term(b, V.term), V.time) + (b.next ? icon("right", 16, 2.6) : ""))).join("")
    + L.more.map((n, i) => (n ? '<button type="button" class="cx-m" data-pg="more" data-day="' + days[i] + '" style="--c:' + (i + 1) + ";--r:" + (max + top - 1) + '">+' + n + (year ? "" : "개<i> 더보기</i>") + "</button>" : "")).join("");
}
const cells = (days, cls, inner) => '<div class="cx-g">' + days.map((d) => '<div class="cx-c' + cls(d) + '" data-day="' + d + '">' + inner(d) + "</div>").join("") + "</div>";
const grid = (n) => ' style="--n:' + n + '"';
export const monthHtml = (o) => '<div class="cx" data-part="월간"' + grid(o.L.md) + '><div class="cx-s cx-h">' + weekOf(o.day, o.L.md).map(dow).map((n) => '<div class="cx-d' + hue(n) + '">' + DOW[n] + "</div>").join("") + "</div>" + none(o) +
  monthWeeks(o.day, o.L.wk, o.L.md).map((days) => '<div class="cx-w">' + cells(days, (d) => (o.L.wk < 5 || d.slice(0, 7) === o.day.slice(0, 7) ? "" : " out"), (d) => num(d, o, !o.still)) + bars(o.E, days, o.max, 2, o.L) + "</div>").join("") + "</div>";
/* 주간에서 한 날에 나란히 읽히는 칸 수 = 하루 폭 ÷ 이름이 읽히는 폭(60). 휴대폰은 하루가 96부터라 그 폭으로 */
export const capOf = (box, days) => Math.max(1, Math.floor(Math.max((box.clientWidth - N["크기-64"]) / days, N[box.closest('[data-vw="phone"]') ? "크기-96" : "크기-60"]) / N["크기-60"]));
export function weekHtml(o) {
  const days = weekOf(o.day, o.L.wd), timed = (e) => e.s != null && e.from === e.to, [h0, h1] = hourSpan(o.E.filter((e) => timed(e) && days.includes(e.from))), at = (m) => ((m - h0) / (h1 - h0)).toFixed(4), loose = o.E.filter((e) => !timed(e) && days.some((d) => e.from <= d && e.to >= d));   /* 시각이 없는 일정 — 없으면 줄도 없음(대표 261224) */
  return '<div class="cx week" data-part="주간"' + grid(days.length) + '><div class="cx-s"><div class="cx-h">' + days.map((d) => '<div class="cx-d' + hue(dow(d)) + '">' + DOW[dow(d)] + num(d, o, !o.still && days.length > 1) + "</div>").join("") + "</div>" +
    (!loose.length ? "" : '<div class="cx-a"><div class="cx-w">' + cells(days, () => "", () => "") + bars(loose, days, o.max, 1, o.L) + "</div></div>") + none(o) + "</div>" +
    '<div class="cx-t" data-from="' + h0 + '" data-to="' + h1 + '" style="--hours:' + (h1 - h0) / HOUR + '">' + Array.from({ length: (h1 - h0) / o.L.gap }, (_, i) => h0 + i * o.L.gap).map((t) => '<div class="cx-o' + (t % HOUR ? ' sub" style="--s:' + at(t) + '">' : '" style="--s:' + at(t) + '"><span>' + t / HOUR + ":00</span>") + "</div>").join("") +
    days.map((d) => '<div class="cx-x"' + ' data-day="' + d + '"' + ">" + fold(split(onDay(o.E.filter(timed), d), o.L.sort.length > 0), o.cap).map((x) => block(x.e, "cx-k", "--s:" + at(x.top) + ";--e:" + at(x.bottom) + ";--i:" + x.i + ";--n:" + x.n + ";", face(x.e, x.e.over ? clock(x.e.s) : hours(x.e, o.L.time)))).join("") + (d === o.today && o.now >= h0 && o.now <= h1 ? '<div class="cx-l" style="--s:' + at(o.now) + '"></div>' : "") + "</div>").join("") + "</div></div>";
}
/* '시간 없음' 줄의 높이 = 눈금 한 칸(일정이 더 많으면 그만큼 늘어남). 시간 판은 남는 높이를 채우므로 둘을 합친 높이를 한 칸 더 나눔 */
export function band(week) { const w = week.querySelector(".cx-w"), t = week.lastChild, n = t.style.getPropertyValue("--hours"); if (!w) return; const h = t.offsetHeight > n * N["크기-20"] ? (t.offsetHeight + w.offsetHeight) / (+n + 1) : N["크기-20"]; w.style.minHeight = h + "px"; w.style.setProperty("--h", h + "px"); w.style.setProperty("--lines", h < N["크기-40"] ? 1 : 2); }   /* 칸이 낮으면 이름은 한 줄로 */
/* 눈금 사이 높이는 그대로 두고 단계만 바뀜 = 60분일 때의 높이(24시간이 화면에 가득)를 단계만큼 늘림 */
export function tall(week, gap) { const t = week.lastChild; t.style.minHeight = ""; if (gap < HOUR) t.style.minHeight = (t.offsetHeight * HOUR) / gap + "px"; }
export const pile = (E, more) => E.slice().sort((a, b) => a.s - b.s || a.e - b.e || a.title.localeCompare(b.title, "ko")).map((e) => block(e, "cx-q", "", "<span><i>" + esc(hours(e, 2)) + "</i><b>" + esc(e.title) + "</b>" + (more && e.more ? "<i>" + esc(e.more) + "</i>" : "") + "</span>")).join("");
export const stackHtml = (o) => '<div class="cs" data-part="요일별"' + grid(o.days.length) + ">" + o.days.map((d) => { const L = onDay(o.E, d); return '<div class="cs-d"><div class="cx-d' + hue(dow(d)) + '">' + DOW[dow(d)] + num(d, o) + "<small>" + L.length + '건</small></div><div class="cs-l">' + pile(L, true) + "</div></div>"; }).join("") + "</div>";
/* 주간에서 그 시각의 높이(0 ~ 1) · 높이의 시각: t = 시간 판(.cx-t) */
export const hourPos = (t, m) => (m - t.dataset.from) / (t.dataset.to - t.dataset.from);
export const hourIn = (t, y) => Number(t.dataset.from) + y * (t.dataset.to - t.dataset.from);
export const yearHtml = (o) => '<div class="cx" data-part="연간">' + Array.from({ length: 12 }, (_, i) => o.day.slice(0, 4) + "-" + String(i + 1).padStart(2, "0") + "-01").map((first, i) => {
  const { to } = span("month", first), days = Array.from({ length: +to.slice(8) }, (_, n) => step("day", first, n));
  return '<div class="cx-y"><b>' + (i + 1) + '월</b><div class="cx-w"' + grid(31) + ">" + cells(days, (d) => (dow(d) % 6 ? "" : " we"), (d) => num(d, o, !o.still)) + bars(o.E, days, o.max, 2, {}, true) + "</div></div>";
}).join("") + "</div>";
export function agendaHtml(o) {
  const M = new Map(); o.E.filter((e) => e.to >= o.from && e.from <= o.to).forEach((e) => { const d = e.from < o.from ? o.from : e.from; M.set(d, (M.get(d) || []).concat(e)); });
  return '<div class="cx" data-part="목록">' + none(o) + [...M].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([d, L]) => '<div class="cx-r"><div class="cx-rd' + (d === o.today ? " today" : hue(dow(d))) + '">' + Number(d.slice(5, 7)) + "월 " + Number(d.slice(8)) + "일<small>" + DOW[dow(d)] + "요일" + (d === o.today ? " · 오늘" : "") + '</small></div><div class="cx-rl">' + onDay(L, d).map((e) => block(e, "", "", "<i>" + esc(e.open ? md(e.from) + " –" : e.to > e.from ? md(e.from) + "–" + md(e.to) : hours(e, 2) || "시간 없음") + "</i>" + face(e, "") + (String(e.title).split(" · ").includes(e.sub) ? "" : "<em>" + esc(e.sub) + "</em>"))).join("") + "</div></div>").join("") + (o.tail || "") + "</div>";
}
export const listHtml = (title, E) => '<div class="cx-pt">' + esc(title) + '<button type="button" class="pg-pb" data-pg="popx" aria-label="닫기" title="닫기">' + icon("x", 16, 2) + '</button></div><div class="cx-pl">' + E.map((e) => block(Object.assign({}, e, { card: false }), "", "", bar(e, "", 2))).join("") + "</div>";
export const dayName = (d) => Number(d.slice(5, 7)) + "월 " + Number(d.slice(8)) + "일 (" + DOW[dow(d)] + ")";
