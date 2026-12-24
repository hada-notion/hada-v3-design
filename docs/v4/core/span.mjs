// 기간 한 토막(하루 · 한 주 · 한 달 · 한 해) — 날짜로 넘기는 화면이 지금 보는 기간의 처음 · 끝과 이름. 계산만. 날짜 글 = 'YYYY-MM-DD'
//   span(단위 day · week · month · year, 날짜) → { from, to, label } · fromTo(처음, 끝) → 기간 글 · step(단위, 날짜, ±1) → 옆 기간의 날짜 · dayOf(글) → 서버 · 화면 어느 꼴의 날짜 글이든 'YYYY-MM-DD'(달만 있으면 1일, 날짜가 아니면 "")
//   한 주 = 월요일부터 — 환경 설정의 한 주 시작 요일이 일요일이면 일요일부터: weekFrom(0 일요일 · 1 월요일) → 바뀌었나 · weekday(날짜) → 0 일요일 … 6 토요일
const p2 = (n) => String(n).padStart(2, "0"), at = (d) => { const [y, m, n] = d.split("-").map(Number); return new Date(y, m - 1, n); };
export const ymd = (d) => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
const plus = (d, n) => { const x = at(d); x.setDate(x.getDate() + n); return ymd(x); };
/* 두 날짜 글: 2026.12.21 – 12.27(해가 다르면 뒤에도 해) */
export const fromTo = (a, b) => a.replace(/-/g, ".") + " – " + (a.slice(0, 4) === b.slice(0, 4) ? b.slice(5) : b).replace(/-/g, ".");
const kor = (d) => d.getFullYear() + "년 " + (d.getMonth() + 1) + "월 " + d.getDate() + "일";
export const weekday = (d) => at(d).getDay();
let first = 1; export const weekFrom = (n) => { const was = first; first = n; return was !== n; };
export function span(unit, day) {
  const d = at(day);
  if (unit === "day") return { from: day, to: day, label: kor(d) + " (" + "일월화수목금토"[d.getDay()] + ")" };
  if (unit === "month") return { from: day.slice(0, 8) + "01", to: ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0)), label: d.getFullYear() + "년 " + (d.getMonth() + 1) + "월" };
  if (unit === "year") return { from: day.slice(0, 4) + "-01-01", to: day.slice(0, 4) + "-12-31", label: d.getFullYear() + "년" };
  const from = plus(day, -((d.getDay() - first + 7) % 7)), to = plus(from, 6);
  return { from, to, label: fromTo(from, to) };
}
export const step = (unit, day, n) => (unit === "month" || unit === "year" ? ((d) => ymd(new Date(d.getFullYear(), d.getMonth() + n * (unit === "year" ? 12 : 1), 1)))(at(day)) : plus(day, unit === "week" ? n * 7 : n));
export const dayOf = (t) => { const s = String(t == null ? "" : t); if (/^\d{4}-\d{2}-\d{2}[ T]\d/.test(s)) { const d = new Date(s.replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00")); return isNaN(d) ? "" : ymd(d); } const m = /^(\d{4})\D(\d{1,2})(?:\D(\d{1,2}))?/.exec(s); return m ? m[1] + "-" + p2(m[2]) + "-" + p2(m[3] || 1) : ""; };
/* 그 주 월요일 · 그 달 1일로 맞춘 날짜 글(주나 달 하나를 가리키는 칸 — 구성의 snap). 날짜가 아니면 그대로 */
export const snapDay = (unit, t) => { const d = dayOf(t); return !d ? t : (unit === "month" ? d.slice(0, 8) + "01" : plus(d, -((weekday(d) + 6) % 7))).replace(/-/g, "."); };
export const daysAgo = (day, n) => plus(day, -n);
/* 서버는 한 번에 92일까지라 긴 기간은 나눠 읽음 → [{ from, to }] */
const READ_DAYS = 92;
/* 나눠 읽은 일정을 이음 — 두 조각에 걸친 것은 한 번만 */
export const once = (rows) => [...new Map(rows.map((x) => [JSON.stringify([x.row, x.src, x.date, x.kind]), x])).values()];
export const pieces = (r) => { const L = []; for (let from = r.from; from <= r.to; from = step("day", from, READ_DAYS)) { const to = step("day", from, READ_DAYS - 1); L.push({ from, to: to < r.to ? to : r.to }); } return L; };
