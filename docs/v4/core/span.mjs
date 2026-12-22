// 기간 한 토막(하루 · 한 주 · 한 달) — 날짜로 넘기는 화면이 지금 보는 기간의 처음 · 끝과 이름. 계산만. 날짜 글 = 'YYYY-MM-DD'
//   span(단위 day · week · month, 날짜) → { from, to, label } · step(단위, 날짜, ±1) → 옆 기간의 날짜 · dayOf(글) → 서버 · 화면 어느 꼴의 날짜 글이든 'YYYY-MM-DD'(달만 있으면 1일, 날짜가 아니면 "")
//   한 주 = 월요일 ~ 일요일
const p2 = (n) => String(n).padStart(2, "0"), at = (d) => { const [y, m, n] = d.split("-").map(Number); return new Date(y, m - 1, n); };
export const ymd = (d) => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
const plus = (d, n) => { const x = at(d); x.setDate(x.getDate() + n); return ymd(x); };
const kor = (d) => d.getFullYear() + "년 " + (d.getMonth() + 1) + "월 " + d.getDate() + "일";
export function span(unit, day) {
  const d = at(day);
  if (unit === "day") return { from: day, to: day, label: kor(d) + " (" + "일월화수목금토"[d.getDay()] + ")" };
  if (unit === "month") return { from: day.slice(0, 8) + "01", to: ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0)), label: d.getFullYear() + "년 " + (d.getMonth() + 1) + "월" };
  const from = plus(day, -((d.getDay() + 6) % 7)), to = plus(from, 6), a = at(from), b = at(to), same = a.getFullYear() === b.getFullYear();
  return { from, to, label: kor(a) + " ~ " + (same && a.getMonth() === b.getMonth() ? b.getDate() + "일" : same ? b.getMonth() + 1 + "월 " + b.getDate() + "일" : kor(b)) };
}
export const step = (unit, day, n) => (unit === "month" ? ((d) => ymd(new Date(d.getFullYear(), d.getMonth() + n, 1)))(at(day)) : plus(day, unit === "week" ? n * 7 : n));
export const dayOf = (t) => { const s = String(t == null ? "" : t); if (/^\d{4}-\d{2}-\d{2}[ T]\d/.test(s)) { const d = new Date(s.replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00")); return isNaN(d) ? "" : ymd(d); } const m = /^(\d{4})\D(\d{1,2})(?:\D(\d{1,2}))?/.exec(s); return m ? m[1] + "-" + p2(m[2]) + "-" + p2(m[3] || 1) : ""; };
export const daysAgo = (day, n) => plus(day, -n);
