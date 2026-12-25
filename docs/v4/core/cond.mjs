// 서버가 준 조건 한 덩이 → (열 → 값 글) 을 받아 맞는지 답하는 함수. 목록의 탭 조건과 메뉴가 늘 거는 조건이 같이 쓴다. 계산만
//   cond(c, 오늘) — c = { col, is [값] | not [값] | has 값이 있음(true) · 비어 있음(false) | days n 지난 n일 안 | older n 그보다 앞 | soon n 오늘부터 n일 안 | over 열(숫자가 그 열보다 큼) | from · to 그 사이의 날(양 끝 포함), period [시작 열, 끝 열] + when now · next · past, and [조건 …] 모두 · any [조건 …] 하나라도 }. 여럿을 담은 칸(쉼표 글)은 하나라도 맞으면 맞음
//   condOf(조건 · [조건] 모두 · { 열: [값] }) → (열 → 값 글) 을 받아 답하는 함수. 없으면 늘 맞음(항목의 when · need · where). 이미 만든 함수면 그대로
//   whereOf({ 열: 값, not: { 열: 값 } }) → 같은 꼴의 조건
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 판 145 · 146 · 160
import { dayOf, daysAgo } from "./span.mjs?v=c144a2f2";
const num = (v) => (v == null || String(v).trim() === "" ? NaN : Number(String(v).replace(/,/g, "")));
export function cond(c, today) {
  const all = (c.and || []).map((x) => cond(x, today));
  if (c.col) all.push((get) => {
    const v = get(c.col), t = v == null ? "" : String(v), L = t.split(", ");
    if (c.has != null && (t !== "") !== c.has) return false;
    if (c.is && !L.some((v) => c.is.includes(v))) return false;
    if (c.not && L.some((v) => c.not.includes(v))) return false;
    if (c.over && !(num(t) > num(get(c.over)))) return false;
    if (c.soon != null) { const s = dayOf(t); return !!s && s >= today && s <= daysAgo(today, -c.soon); }
    if (c.days == null && c.older == null && !c.from) return true;
    const d = dayOf(t); if (c.from) return !!d && d >= c.from && d <= c.to;
    return !!d && (c.days != null ? d >= daysAgo(today, c.days) : d < daysAgo(today, c.older));
  });
  if (c.any) { const L = c.any.map((x) => cond(x, today)); all.push((get) => L.some((f) => f(get))); }
  if (c.period) all.push((get) => { const [a, b] = c.period.map((k) => dayOf(get(k))); return c.when === "next" ? a > today : c.when === "past" ? !!b && b < today : a <= today && (!b || b >= today); });
  return (get) => all.every((f) => f(get));
}
const each = (o, k) => Object.entries(o || {}).filter(([col]) => col !== "not").map(([col, v]) => ({ col, [k]: [].concat(v) }));
export const condOf = (w, today) => (!w ? () => true : typeof w === "function" ? w : cond(Array.isArray(w) ? { and: w } : w.col || w.and || w.any || w.period ? w : { and: each(w, "is") }, today));
export const whereOf = (w) => ({ and: each(w, "is").concat(each(w && w.not, "not")) });
