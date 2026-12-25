// 캘린더 계산 — 달의 주, 주마다 막대가 놓일 줄, 겹치는 시간 나누기. 무슨 일정인지는 모른다.
//   일정 하나 = { from, to 'YYYY-MM-DD', s, e 분(시각이 없으면 null), pri 우선순위(작을수록 위), title … }
//   monthWeeks(날짜, 주 수(5 = 그 달이 걸친 주 모두), 요일 수) → [[날짜]] · weekOf(날짜, 요일 수(1 = 그날만 · 5 = 평일)) → [날짜]
//   lanes(일정들, 날짜들, 줄 수) → { bars [{ e, c 시작 칸, n 칸 수, r 줄, prev · next 앞뒤 주로 이어짐 }], more [날마다 못 보인 수] } — 우선순위 → 여러 날 → 시각 → 이름 차례. 넘치는 날은 마지막 줄을 비움
//   split(그날 시각 있는 일정들, 차례대로인가) → [{ e, i 몇째 칸, n 칸 수 }] 겹치면 나란히 — 보통은 먼저 시작한 것이 왼쪽, 차례대로면 우선순위가 앞선 것이 왼쪽 · fold(split 의 것, 한 날에 읽히는 칸 수) → 넘치는 것은 '+n개'({ over, list }) · bundle(일정들, (일정) → 묶을 값, 섞임, 시각이 없는 자료인가 = 날짜만 견줌) → 같은 날 · 같은 값이고 시작 · 끝이 똑같은 것끼리 하나(대표 261224)({ list 묶인 것 }, 제목 = 값 n개). 값이 없으면 그대로. 바탕 · 띠마다 색이 여럿 섞이면(휴강은 빼고 봄) 섞임 색(대표 261223)
import { span, step, weekday } from "../core/span.mjs?v=19bb1c68";

export const HOUR = 60, DAY = 24 * HOUR;
/* 주간에 보이는 시각(환경 설정의 시간 표시 시작 · 끝): hoursAt(시작 시, 끝 시) → 바뀌었나 · hourSpan(그 주의 시각 있는 일정) → [시작 분, 끝 분] 그 밖의 일정이 있으면 그 시각까지 넓힘 */
let open = [0, DAY]; export const hoursAt = (a, b) => { const was = open; open = [a * HOUR, b * HOUR]; return was[0] !== open[0] || was[1] !== open[1]; };
export const hourSpan = (E) => [Math.min(open[0], ...E.map((e) => Math.floor(e.s / HOUR) * HOUR)), Math.max(open[1], ...E.map((e) => Math.ceil(end(e) / HOUR) * HOUR))];
export const weekOf = (day, n = 7) => { if (n === 1) return [day]; const { from } = span("week", day), W = Array.from({ length: 7 }, (_, i) => step("day", from, i)); return n === 7 ? W : W.filter((d) => weekday(d) % 6); };
export function monthWeeks(day, n = 5, d = 7) {
  if (n < 5) return Array.from({ length: n }, (_, i) => weekOf(step("week", day, i), d));
  const m = span("month", day), out = [];
  for (let at = span("week", m.from).from; at <= m.to; at = step("week", at, 1)) { const w = weekOf(at, d); if (w[d - 1] >= m.from && w[0] <= m.to) out.push(w); }   /* 평일만 보이면 주말뿐인 첫 주는 뺌 */
  return out;
}
const long = (e) => (e.to > e.from ? 0 : 1);
export const order = (a, b) => a.pri - b.pri || long(a) - long(b) || (a.s ?? -1) - (b.s ?? -1) || (a.from < b.from ? -1 : a.from > b.from ? 1 : 0) || a.title.localeCompare(b.title, "ko");
export const onDay = (E, day) => E.filter((e) => e.from <= day && e.to >= day).sort(order);
export function lanes(E, days, max) {
  const used = [], all = [], D = days.length;
  E.filter((e) => e.from <= days[D - 1] && e.to >= days[0]).sort(order).forEach((e) => {
    const c = Math.max(0, days.indexOf(e.from)), z = e.to > days[D - 1] ? D - 1 : days.indexOf(e.to); let r = 0;
    while (used[r] && used[r].slice(c, z + 1).some(Boolean)) r++;
    (used[r] = used[r] || Array(D).fill(false)).fill(true, c, z + 1);
    all.push({ e, c, n: z - c + 1, r, prev: e.from < days[0], next: e.to > days[D - 1] });
  });
  const over = days.map((_, i) => used.some((u, r) => r >= max && u[i])), fits = (b) => { for (let i = b.c; i < b.c + b.n; i++) if (b.r >= max - (over[i] ? 1 : 0)) return false; return true; };
  const bars = all.filter(fits), more = days.map((_, i) => all.filter((b) => !bars.includes(b) && b.c <= i && b.c + b.n > i).length);
  return { bars, more };
}
/* 이어서 겹치는 무리 */
const end = (e) => (e.e == null ? Math.min(DAY, e.s + HOUR) : e.e <= e.s ? DAY : e.e);   /* 끝이 없으면 한 시간으로 그림 · 자정을 넘으면 그날 끝까지 */
function groups(E) {
  const out = []; let to = -1;
  E.slice().sort((a, b) => a.s - b.s || end(b) - end(a) || order(a, b)).forEach((e) => { if (e.s >= to) { out.push([]); to = -1; } out[out.length - 1].push(e); to = Math.max(to, end(e)); });
  return out;
}
export const split = (E, ranked) => groups(E).flatMap((g) => {
  if (ranked) { const C = [], P = g.sort(order).map((e) => { let i = C.findIndex((c) => c.every((x) => end(x) <= e.s || x.s >= end(e))); if (i < 0) i = C.push([]) - 1; C[i].push(e); return { e, i, top: e.s, bottom: end(e) }; }); return P.map((x) => Object.assign(x, { n: C.length })); }
  const ends = [], L = g.map((e) => { let i = ends.findIndex((x) => x <= e.s); if (i < 0) i = ends.length; ends[i] = end(e); return { e, i, top: e.s, bottom: end(e) }; });
  return L.map((x) => Object.assign(x, { n: ends.length }));
});
/* 한 날 폭에 이름이 읽히는 칸이 cap 개일 때: 넘치는 무리는 앞의 cap - 1 개만 나란히, 나머지는 시작이 같은 것끼리(한 시간 안이면 함께 — 더 촘촘하면 글이 서로 덮임) 마지막 칸의 '+n개' 하나로(대표 261224). 하나뿐이면 그대로 */
const NEAR = 60;
export function fold(L, cap) {
  if (!cap) return L; const G = []; let to = -1;
  L.slice().sort((a, b) => a.top - b.top || b.bottom - a.bottom).forEach((x) => { if (x.top >= to) { G.push([]); to = -1; } G[G.length - 1].push(x); to = Math.max(to, x.bottom); });
  return G.flatMap((g) => {
    if (g[0].n <= cap) return g; const last = cap - 1, B = [];
    g.filter((x) => x.i >= last).forEach((x) => { const b = B[B.length - 1]; if (b && x.top < b.top + NEAR) { b.L.push(x); b.bottom = Math.max(b.bottom, x.bottom); } else B.push({ top: x.top, bottom: x.bottom, L: [x] }); });
    return g.filter((x) => x.i < last).map((x) => Object.assign({}, x, { n: cap })).concat(B.map((b, j) => {
      const at = { i: last, n: cap, top: b.top, bottom: B[j + 1] ? Math.min(b.bottom, B[j + 1].top) : b.bottom }; if (b.L.length === 1) return Object.assign({}, b.L[0], at);
      const list = b.L.flatMap((x) => x.e.list || [x.e]); return Object.assign(at, { e: { id: list.map((e) => e.id).join(","), from: list[0].from, to: list[0].to, s: b.top, e: b.bottom, title: (last ? "+" : "") + list.length + "개", more: "", tone: ["회색-2", "회색-7", "회색-5"], list, over: true } });
    }));
  });
}
const blend = (g, mix) => { const L = g.filter((e) => !e.off), t = (L[0] || g[0]).tone; return t.map((c, i) => (L.some((e) => e.tone[i] !== c) ? mix[i] : c)); };
export function bundle(E, by, mix, dayOnly) {
  const M = new Map(), rest = []; E.forEach((e) => { const v = (e.s == null && !dayOnly) || e.from !== e.to ? "" : by(e), k = [e.from, e.s, e.e, v].join("|"); if (!v) rest.push(e); else M.set(k, (M.get(k) || []).concat(e)); });
  return rest.concat([...M.values()].map((g) => (g.length === 1 ? g[0] : Object.assign({}, g[0], { id: g.map((e) => e.id).join(","), title: by(g[0]) + " " + g.length + "개", more: "", ...(g[0].grab && { grab: null }) /* 묶인 블록은 안 끌림 */, pri: Math.min(...g.map((e) => e.pri)), list: g, tone: blend(g, mix), off: g.every((e) => e.off) }))));
}
const p2 = (n) => String(n).padStart(2, "0");
export const clock = (m) => (m == null ? "" : p2(Math.floor(m / HOUR)) + ":" + p2(m % HOUR));
export const minutes = (t) => { const m = /(?:^|[ T])(\d{1,2}):(\d{2})/.exec(t || ""); return m ? +m[1] * HOUR + +m[2] : null; };
