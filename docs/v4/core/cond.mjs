// 서버가 준 조건 한 덩이 → (열 → 값 글) 을 받아 맞는지 답하는 함수. 목록의 탭 조건과 메뉴가 늘 거는 조건이 같이 쓴다. 계산만
//   cond(c, 오늘) — c = { col, is [값] | not [값] | days n | older n, period [시작 열, 끝 열] + when now · next · past, and [조건 …] }. 여럿을 담은 칸(쉼표 글)은 하나라도 맞으면 맞음
//   whereOf({ 열: 값, not: { 열: 값 } }) → 같은 꼴의 조건
// 약속 원본: 서버 저장소 docs/화면-창구-연결.md 판 145 · 146
import { dayOf, daysAgo } from "./span.mjs?v=db6a5360";
export function cond(c, today) {
  const all = (c.and || []).map((x) => cond(x, today));
  if (c.col) all.push((get) => {
    const t = String(get(c.col)), L = t.split(", ");
    if (c.is && !L.some((v) => c.is.includes(v))) return false;
    if (c.not && L.some((v) => c.not.includes(v))) return false;
    if (c.days == null && c.older == null) return true;
    const d = dayOf(t); return !!d && (c.days != null ? d >= daysAgo(today, c.days) : d < daysAgo(today, c.older));
  });
  if (c.period) all.push((get) => { const [a, b] = c.period.map((k) => dayOf(get(k))); return c.when === "next" ? a > today : c.when === "past" ? !!b && b < today : a <= today && (!b || b >= today); });
  return (get) => all.every((f) => f(get));
}
const each = (o, k) => Object.entries(o || {}).filter(([col]) => col !== "not").map(([col, v]) => ({ col, [k]: [].concat(v) }));
export const whereOf = (w) => ({ and: each(w, "is").concat(each(w && w.not, "not")) });
