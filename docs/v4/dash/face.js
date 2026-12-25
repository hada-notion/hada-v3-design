// 카드 한 장의 얼굴 — 숫자 · 원 · 막대 · 선의 그림과 이름 · 아래 한 줄. 한 메뉴의 대시보드(dash/draw.js)와 여러 메뉴를 세는 요약 화면(view/cards.js)이 같이 쓴다.
//   faces(o, D, all() 지금 모든 줄) → { nameOf(카드), under(카드, 줄들), number(카드, 줄들, 차례), chart(카드, 줄들), none } — 모두 글(HTML)을 돌려줌. 카드 = dash/logic.mjs 의 것
//     o = { rows, noun, unit, hint, value(줄, 열), sayNum(열, 수) → 글, day() 보는 날(없으면 오늘) } · D = 열들(옵션까지 아는 것)
//   조각 · 막대 · 점에는 data-v(그 값, 날짜면 'YYYY.MM')가 붙음 — 누르면 그 줄들을 여는 것은 쓰는 쪽의 일(pieceOf 로 조건을 얻어)
//   lines(달들, [{ name, n, say }]) → 선 여럿 · percent(몫) → "12.5%"
// 규칙: 서버 저장소 docs/기준/화면/조립/레이아웃-확정-261215.md 5장
import { css, esc } from "../core/dom.js?v=4afc802b";
import { line } from "../icons/icon.js?v=4afc802b";
import { span, ymd } from "../core/span.mjs?v=4afc802b";
import { toneOf } from "../inputs/pick-board/draw.js?v=4afc802b";
import { numBody } from "./num.js?v=4afc802b";
import { calc, isChart, monthly, ORDER, RATIO, REST, scale, slices, tally, tones, YEAR } from "./logic.mjs?v=4afc802b";

export const faceCss = css`
.ds{height:100%;overflow-y:auto;outline:none;font-family:var(--글꼴-기본);font-size:var(--글자-14);color:var(--회색-9)}
.ds-in{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--간격-묶음);align-items:start;padding:var(--간격-묶음) var(--간격-틀) var(--간격-틀) 0}
.ds.nar .ds-in{grid-template-columns:repeat(2,minmax(0,1fr))}
.ds-c{position:relative;box-sizing:border-box;grid-column:span var(--w);height:var(--크기-130);display:flex;flex-direction:column;padding:var(--간격-묶음) var(--간격-틀);border:var(--선-테두리);border-radius:var(--모서리-4);background:var(--회색-1)}
[data-vw="phone"] .ds-c:is(:not(.num),:not(.num+.num,:has(+.num))){grid-column:1/-1}   /* 휴대폰: 반쪽 폭에는 글이 잘려 한 줄에 하나, 숫자 카드만 둘씩 */
.ds-c.h1{height:var(--크기-300)}
.ds-c.h2{height:var(--크기-420)}
.ds-c.cal{height:var(--크기-520)}
.ds-c.cal>.ds-u{display:none}   /* 캘린더 = 여섯 주가 다 보이는 높이 */
.ds-h{flex:none;display:flex;align-items:baseline;height:var(--크기-24);padding-right:var(--크기-28);font-size:var(--글자-16);line-height:1.5;white-space:nowrap}
.ds-t,.ds-l>span,.ds-u,.ds-x>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.ds-l>span,.ds-x>span{flex:1}
.ds-m[hidden],.ds-c.num .ds-k,.ds-c.num .ds-u{display:none}
.ds-t{font-weight:var(--굵기-700)}
.ds-k{flex:none;color:var(--회색-6)}
.ds-k::before{content:"·";margin:0 var(--간격-6)}
.ds-u{flex:none;height:var(--크기-18);margin:var(--간격-붙임) 0 var(--간격-칸여백);font-size:var(--글자-12);line-height:1.5;color:var(--회색-6)}
.ds-c.num .ds-h{height:auto}
.ds-c.num .ds-t{font-weight:var(--굵기-400)}
.ds-m{flex:none;height:var(--크기-28);display:flex;align-items:center;gap:var(--간격-2);padding:0 var(--간격-6);border:0;border-radius:var(--모서리-4);background:transparent;font-family:inherit;font-size:var(--글자-13);color:var(--회색-6);cursor:pointer}
.ds-m:hover,.ds-m[aria-expanded="true"]{background:var(--회색-2)}
.ds-m.all{align-self:flex-end;height:var(--크기-26);margin:var(--간격-칸여백) calc(-1 * var(--간격-기본)) 0;padding:0 var(--간격-기본);font-size:var(--글자-12);font-weight:var(--굵기-600);color:var(--강조)}
.ds-set{position:absolute;top:var(--간격-묶음);right:var(--간격-묶음)}
.ds-set>.ds-m{width:var(--크기-28);justify-content:center;padding:0;color:var(--회색-8)}
.ds-b{flex:1;min-height:0;display:flex;flex-direction:column;overflow:auto}
.ds-b.rows{display:block;overflow:hidden;margin:0 calc(-1 * var(--간격-기본))}
.ds .bd-in{padding-bottom:0}
.ds .bd.list .bd-in{padding-right:0}
.ds .bd.list .bd-r{height:var(--크기-44);min-height:0;padding:0 var(--간격-기본);border:0;border-radius:var(--모서리-4)}
.ds .bd.list .ri.pic{width:var(--크기-28);height:var(--크기-28)}
.ds .bd.list .ri>svg{width:var(--크기-16);height:var(--크기-16)}
.ds .bd.list .bd-m{flex-direction:row;align-items:baseline;gap:var(--간격-기본)}
.ds .bd.list .bd-t{flex:0 1 auto;font-size:var(--글자-14)}
.ds .bd.list .bd-i{flex:1 1 0;min-width:0}
.ds .bd.list .bd-bk{flex-direction:row-reverse}
.ds .bd.list .bd-bk:has(.bd-ck),.ds .bd.list .bd-v:has(>.bd-ck){display:contents}
.ds .bd.list .bd-ck{order:-1;flex:none;width:var(--크기-28);height:var(--크기-28);overflow:hidden;font-size:0}
.ds .bd.list .bd-fr{order:1;width:auto;height:var(--크기-20);padding:0 var(--간격-기본);border-radius:var(--모서리-4);background:var(--회색-2);font-size:var(--글자-12);font-weight:var(--굵기-600);line-height:var(--크기-20);color:var(--회색-8)}
.ds .bd.list .bd-fr.now{background:var(--강조-연함);color:var(--강조-진함)}
.ds .bd.list .bd-fr>small{display:inline;margin-left:var(--간격-붙임);color:inherit}
.ds .bd.list.t5 .bd-fr>small,.ds .bd.list.t5 .bd-fr~.bd-bk:not(:has(.bd-ck)){display:none}
.ds-no{margin:auto;color:var(--회색-6)}
.ds-pie{margin:auto 0;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:var(--간격-기본) var(--크기-32)}
.ds-ls{flex:1 1 var(--크기-160);min-width:0;max-width:100%}
.ds.nar .ds-l>small{display:none}
.ds-o{flex:none;width:var(--크기-80);height:var(--크기-80);border-radius:var(--모서리-원);background:var(--img);display:flex;align-items:center;justify-content:center}
.ds-o>span{width:var(--크기-56);height:var(--크기-56);border-radius:var(--모서리-원);background:var(--회색-1);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:var(--글자-16);font-weight:var(--굵기-700)}
.ds-o>.long{font-size:var(--글자-13);white-space:nowrap}
.ds-ar.far,.ds-x.far{margin-left:var(--크기-64)}   /* 눈금 글이 긴 그림(1,500만) */
.ds-o small{font-size:var(--글자-12);font-weight:var(--굵기-400);color:var(--회색-6)}
.ds-l{display:flex;align-items:center;gap:var(--간격-기본);min-height:var(--크기-24)}
.ds-l>i{flex:none;width:var(--크기-10);height:var(--크기-10);border-radius:var(--모서리-원);background:var(--c)}
.ds [data-v]{cursor:pointer}
.ds .ds-l[data-v]:hover>span{text-decoration:underline}
.ds-l>small{font-size:var(--글자-12);color:var(--회색-6)}
.ds-l.bar{gap:var(--간격-칸여백);min-height:var(--크기-36)}
.ds-l>.ds-w{flex:0 0 20%}
.ds-l>b,.ds-cs b{font-weight:var(--굵기-600)}
.ds-br{flex:1;height:var(--크기-12);border-radius:var(--모서리-4);background:var(--회색-2);overflow:hidden}
.ds-br>i{display:block;width:var(--w);height:100%;border-radius:var(--모서리-4);background:var(--파랑-4)}
.ds-ar{position:relative;flex:1;margin:var(--크기-24) 0 0 var(--크기-40);color:var(--파랑-4)}
.ds-ar>svg{color:var(--c,var(--파랑-4));position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.ds-g{position:absolute;left:0;right:0;bottom:var(--h);border-bottom:var(--선-구분);font-size:var(--글자-12);color:var(--회색-6)}
.ds-g.zero{border-color:var(--회색-3)}
.ds-g>span{position:absolute;right:100%;bottom:0;padding-right:var(--간격-기본);transform:translateY(50%);white-space:nowrap}
.ds-cs{position:absolute;inset:0;display:flex}
.ds-cs>div{position:relative;flex:1;min-width:0}
.ds-cs i{position:absolute;left:50%;bottom:var(--s);transform:translateX(-50%);width:var(--크기-24);max-width:70%;height:var(--h);border-radius:var(--모서리-4) var(--모서리-4) 0 0;background:var(--회색-3)}
.ds-cs.mon i{background:var(--파랑-4);opacity:.45}
.ds-cs i.hot{background:var(--파랑-4);opacity:1}
.ds-cs .neg i{border-radius:0 0 var(--모서리-4) var(--모서리-4)}
.ds-cs b{position:absolute;left:50%;bottom:calc(var(--n) + var(--간격-붙임));transform:translateX(-50%);font-size:var(--글자-12);color:var(--회색-9);white-space:nowrap}
.ds-cs .neg b{bottom:auto;top:calc(100% - var(--n) + var(--간격-붙임))}
.ds-cs.dot i{bottom:var(--n);width:var(--크기-10);height:var(--크기-10);transform:translate(-50%,50%);box-sizing:border-box;border:var(--선-굵게) solid var(--회색-1);border-radius:var(--모서리-원);background:var(--c,var(--파랑-4));opacity:1}
.ds-cs.dot i.hot{width:var(--크기-14);height:var(--크기-14)}
.ds-cs.dot b{bottom:calc(var(--n) + var(--간격-기본))}
.ds-cs.dot .neg b{bottom:auto;top:calc(100% - var(--n) + var(--간격-기본))}
.ds-lg{flex:none;display:flex;flex-wrap:wrap;gap:0 var(--간격-묶음)}
.ds-lg>.ds-l>span{flex:none}
.ds-x{flex:none;display:flex;margin-left:var(--크기-40);padding-top:var(--간격-붙임);font-size:var(--글자-12);line-height:1.5;text-align:center;color:var(--회색-6)}
`;
const WIDE = 8;   /* 막대는 여덟까지 세로, 넘으면 가로 줄 */
const short = (n) => (Math.abs(n) >= 1e4 ? (n / 1e4).toLocaleString("ko-KR", { maximumFractionDigits: 1 }) + "만" : n.toLocaleString("ko-KR"));
/* 누른 값(data-v)의 줄 → { label, when 조건(core/cond.mjs) } · 날짜로 나눈 것이면 그 달 */
export function pieceOf(col, v) {
  const s = col.time && span("month", v.replace(".", "-") + "-01"); return s ? { label: s.label, when: { col: col.key, from: s.from, to: s.to } } : { label: v || col.label + " 없음", when: v === "" ? { col: col.key, has: false } : { col: col.key, is: [v] } };
}
export const percent = (x) => (Math.round(x * 1000) / 10).toLocaleString("ko-KR") + "%";
const pale = (k) => "color-mix(in srgb,var(--" + (k || REST) + ") 58%,var(--회색-1))";   /* 막대의 파랑-4 와 같은 옅기 */
/* 세로 그림 하나: X = [{ t 아래 글, tip, mark 누를 값 }] · S = [{ n [수], c 색(없으면 파랑-4) }] · dot 선(점) · mon 달 막대 · whole 1 아래로 안 나눔 · hot 짙은 자리. 음수면 0 줄 아래로 */
function plot(X, S, { dot, mon, whole, hot }) {
  const all = S.flatMap((s) => s.n), T = scale(Math.max(...all), whole, Math.min(...all)), lo = T[0], pct = (n) => (((n - lo) / (T[T.length - 1] - lo)) * 100).toFixed(1), zero = +pct(0);
  const at = (n, c) => ' style="--n:' + pct(n) + "%;--s:" + Math.min(zero, pct(n)) + "%;--h:" + Math.abs(pct(n) - zero).toFixed(1) + "%" + (c ? ";--c:" + c : "") + '"', solo = S.length === 1, far = T.some((n) => short(n).length > 4) ? " far" : "";
  return '<div class="ds-ar' + far + '">' + T.map((n) => '<div class="ds-g' + (n ? "" : " zero") + '" style="--h:' + pct(n) + '%"><span>' + short(n) + "</span></div>").join("") + (dot ? S.map((s) => line(s.n.map((n, i) => [(((i + 0.5) / X.length) * 100).toFixed(2), 100 - pct(n)]), s.c)).join("") : "") +
    '<div class="ds-cs' + (dot ? " dot" : mon ? " mon" : "") + '">' + X.map((x, i) => "<div" + x.mark + ' title="' + esc(x.tip) + '"' + (solo ? (S[0].n[i] < 0 ? ' class="neg"' : "") + at(S[0].n[i]) : "") + ">" + S.map((s) => "<i" + (i === hot ? ' class="hot"' : "") + (solo ? "" : at(s.n[i], s.c)) + "></i>").join("") + (solo && (i === hot || (!dot && S[0].n[i])) ? "<b>" + short(S[0].n[i]) + "</b>" : "") + "</div>").join("") +
    '</div></div><div class="ds-x' + far + '">' + X.map((x) => "<span>" + esc(x.t) + "</span>").join("") + "</div>";
}
/* 선 여럿 — 달마다 견줌: months ['YYYY.MM'] · L = [{ name, n [달마다의 수], say(수) → 글 }]. 이름과 이 달의 수는 위 한 줄에 */
export function lines(months, L) {
  if (!L.some((x) => x.n.some((n) => n))) return none; const S = L.map((x, i) => ({ n: x.n, c: pale(ORDER[i]) })), last = months.length - 1;
  return '<div class="ds-lg">' + L.map((x, i) => '<div class="ds-l"><i style="--c:' + S[i].c + '"></i><span>' + esc(x.name) + "</span><b>" + esc(x.say(x.n[last])) + "</b></div>").join("") + "</div>" + plot(months.map((m, i) => ({ t: Number(m.slice(5)) + "월", mark: "", tip: [m].concat(L.map((x) => x.name + " " + x.say(x.n[i]))).join(" · ") })), S, { dot: true, hot: last });
}
const none = '<div class="ds-no">보일 것이 없습니다</div>';
export function faces(o, D, all = () => o.rows) {
  const C = Object.fromEntries(D.map((c) => [c.key, c])), label = (k) => C[k].label, today = () => (o.day ? o.day() : ymd(new Date())), mark = (k) => (k === null ? "" : ' data-v="' + esc(k) + '"');
  /* 적은 이름이 없으면 카드가 하는 일 그대로: 거른 값 + 나눈 열 + 세는 것 */
  function nameOf(c) {
    const R = (c.filter && c.filter.rules) || [], cut = R.length === 1 && R[0][1] === "is" && Array.isArray(R[0][2]) ? R[0][2].join(" · ") + " " : "", what = c.agg === RATIO ? RATIO : c.agg ? label(c.num) + " " + c.agg : o.noun + (c.t === "숫자" ? " 수" : "");
    return c.name || (c.on ? (c.term === YEAR ? YEAR : "이번 달") + " " : "") + cut + (isChart(c.t) ? (C[c.by].time ? "달" : label(c.by)) + "별 " : "") + what;
  }
  const say = (c, n) => (n == null ? "–" : c.agg ? o.sayNum(c.num, n) : n.toLocaleString("ko-KR") + o.unit);
  /* 머리 아래 한 줄: 몇 개인지 · 어느 차례인지 */
  const under = (c, rows) => { const x = (c.sort || [])[0]; return isChart(c.t) ? o.noun + (c.agg ? " " + rows.length.toLocaleString("ko-KR") + o.unit : " " + say(c, rows.length)) : rows.length.toLocaleString("ko-KR") + o.unit + (x ? " · " + (C[x[0]].time ? (x[1] === "desc" ? "최근 순" : "빠른 순") : label(x[0]) + " 순") : ""); };
  function number(c, rows, i) {
    if (c.agg === RATIO) return numBody(all().length ? percent(rows.length / all().length) : "–", { t: o.noun + " " + all().length.toLocaleString("ko-KR") + o.unit + " 중 " + rows.length.toLocaleString("ko-KR") + o.unit }, !i);
    if (c.on) { const m = monthly(rows, c, o.value, today()), d = Math.round((m.now - m.was) * 100) / 100; return numBody(say(c, m.now), { t: (d > 0 ? "▲ " : d < 0 ? "▼ " : "- ") + (c.term === YEAR ? "전년" : "전월") + " 대비 " + (d > 0 ? "+" : "") + say(c, d), up: d }, !i); }
    const st = !c.agg && D.find((x) => x.key === o.hint.state && x.by), S = st ? tally(rows, { by: st.key }, o.value, st).filter((x) => x.k) : [];   /* 줄 수 = 상태마다 몇, 합계 · 평균 = 몇 줄에서 */
    return numBody(say(c, calc(rows, c, o.value)), { t: c.agg ? o.noun + " " + rows.length.toLocaleString("ko-KR") + o.unit : S.length > 1 ? S.slice(0, 3).map((x) => x.k + " " + x.n).join(" · ") : "" }, !i);
  }
  const keyName = (c, k) => (k === null ? "그 밖" : k === "" ? label(c.by) + " 없음" : k);
  function chart(c, rows) {
    const col = D.find((x) => x.key === c.by), L = tally(rows, c, o.value, col, o.day && o.day()), max = Math.max(...L.map((x) => Math.abs(x.n))); if (!L.length || !max) return none;
    if (c.t === "원") {
      const S = slices(L); if (!S.length) return none; const sum = S.reduce((a, x) => a + x.n, 0), ink = tones(tally(all(), c, o.value, col).map((x) => x.k), col.opts, (n) => toneOf(n)[2]), tone = (k) => pale(ink[k]), GAP = S.length > 1 ? 0.6 : 0; let at = 0;
      const arc = S.map((x) => { const a = at, b = (at += (x.n / sum) * 100); return tone(x.k) + " " + a + "% " + (b - GAP) + "%,var(--회색-1) " + (b - GAP) + "% " + b + "%"; }).join(",");
      return '<div class="ds-pie"><div class="ds-o" aria-hidden="true" style="--img:conic-gradient(' + arc + ')"><span' + (short(sum).length > 5 ? ' class="long"' : "") + "><small>합계</small>" + short(sum) + '</span></div><div class="ds-ls">' + S.map((x) => { const t = keyName(c, x.k); return '<div class="ds-l"' + mark(x.k) + ' title="' + esc(t) + '"><i style="--c:' + tone(x.k) + '"></i><span>' + esc(t) + "</span>" + esc(say(c, x.n)) + "<small>" + Math.round((x.n / sum) * 100) + "%</small></div>"; }).join("") + "</div></div>";
    }
    const hot = col.time ? L.length - 1 : L.findIndex((x) => Math.abs(x.n) === max), dot = c.t === "선", name = (x) => (col.time ? Number(x.k.slice(5)) + "월" : keyName(c, x.k)), full = (x) => ((col.time ? x.k : name(x)) + " · " + say(c, x.n));
    if (!dot && L.length > WIDE && !col.time) return L.map((x) => '<div class="ds-l bar"' + mark(x.k) + ' title="' + esc(full(x)) + '"><span class="ds-w">' + esc(name(x)) + '</span><div class="ds-br"><i style="--w:' + ((Math.abs(x.n) / max) * 100).toFixed(1) + '%"></i></div><b>' + short(x.n) + "</b></div>").join("");
    return plot(L.map((x) => ({ t: name(x), tip: full(x), mark: mark(x.k) })), [{ n: L.map((x) => x.n) }], { dot, mon: col.time, whole: !c.agg, hot });
  }
  return { nameOf, under, number, chart, none };
}
