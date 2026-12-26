// 학부모 보고서의 셈 — 서버 답(academy-guardian reportView · letterView)을 화면이 그릴 꼴로. 계산만, 그리기 없음.
//   날짜 글: day('2026.11.04(수)') · period(보고서 줄) · monthName · sentAt(받은 때, 서울 시각)
//   보고서: newest · classes(list → 반마다 받은 종류) · feed(그 반의 소식 차례) · near(앞 · 뒤 줄) · rate(분모 0 이면 null) · delta(앞 보고서와의 차이) · byDate(기간 기록을 날짜로 묶음)
//   교재: books(진도 줄 + 수료 보고서) · logs(일간 보고서에서 그 교재의 줄) · units(단원마다 2 마침 · 1 배우는 중 · 0) · trendOf(달별 6칸)
// 서버 값 꼴: 서버 저장소 docs/화면-창구-연결.md 5-22. 옛 보고서에는 없는 키가 있다 — 없으면 그 자리를 비운다(지어내지 않음)
import { withUnit } from "../inputs/text/logic.mjs?v=5666e7e4";
import { fromTo, span, step, weekday } from "../core/span.mjs?v=5666e7e4";
export const KIND = { 일일: "일간", 주간: "주간", 월간: "월간", 수료: "수료" };
export const num = (v) => (v == null || v === "" || isNaN(+v) ? null : +v);
const WD = "일월화수목금토", dots = (d) => d.replace(/-/g, "."), wd = (d) => "(" + WD[weekday(d)] + ")", r1 = (v) => Math.round(v * 10) / 10;
export const day = (d) => (d ? dots(d.slice(0, 10)) + wd(d.slice(0, 10)) : "");
export const range = (a, b) => { if (!b || a === b) return day(a); const [x, y] = fromTo(a, b).split(" – "); return x + wd(a) + " – " + y + wd(b); };
export const monthName = (m) => span("month", m.slice(0, 7) + "-01").label;
export const period = (r) => (r.cycle === "월간" ? monthName(r.from) : range(r.from, r.to));
export function sentAt(t) { const d = new Date(t || ""); if (isNaN(d)) return ""; const k = new Date(d.getTime() + 9 * 36e5).toISOString(); return day(k) + " " + k.slice(11, 16); }
export const today = () => new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);

export const rows = (list, cycle, cls) => list.filter((x) => (!cycle || x.cycle === cycle) && (!cls || x.class === cls)).sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0));
export const newest = (list, cls) => { const L = rows(list, "", cls), now = L.filter((x) => x.cycle !== "수료"); return (now.length ? now : L).at(-1) || null; };
export const classes = (list) => [...new Set(list.map((x) => x.class))].sort((a, b) => a.localeCompare(b, "ko")).map((name) => ({ name, cycles: Object.keys(KIND).filter((k) => list.some((x) => x.class === name && x.cycle === k)) }));
/* 소식의 차례 — 받은 때가 늦은 것부터(옛 답에는 받은 때가 없어 기간 끝으로) */
export const feed = (list, cls) => { const at = (x) => x.sent_at || x.to; return list.filter((x) => x.class === cls).sort((a, b) => (at(a) < at(b) ? 1 : at(a) > at(b) ? -1 : 0)); };
export const near = (list, r) => { const L = rows(list, r.cycle, r.class), i = L.findIndex((x) => x.id === r.id); return { prev: i > 0 ? L[i - 1] : null, next: (i >= 0 && L[i + 1]) || null }; };
export const hides = (r, part) => ((r.summary || {}).숨김 || []).includes(part);
/* 비율: 서버는 분모가 0 이면 null(옛 보고서는 0 과 '0/0') */
export const rate = (v, frac) => (/^0\/0$/.test(frac || "") ? null : num(v));
/* 앞 보고서가 바로 앞 기간이면 '지난주보다', 아니면 '앞 보고서보다' */
export function delta(r, prev, now, was, unit) {
  if (!prev || now == null || was == null) return null; const d = r1(now - was), side = r.cycle === "주간" ? step("week", r.from, -1) === prev.from : r.cycle === "월간" && step("month", r.from, -1) === prev.from, than = !side ? "앞 보고서" : r.cycle === "주간" ? "지난주" : "지난달";
  return { up: Math.sign(d), t: d ? than + "보다 " + (d > 0 ? "+" : "−") + Math.abs(d) + unit : than + (than === "지난달" ? "과" : "와") + " 같아요" };
}
export const homework = (s, next) => (s.학습준비 || []).filter((x) => x.kind === "과제" && (x.when === "다음") === !!next);
export const routines = (s) => (s.학습준비 || []).filter((x) => x.kind === "루틴");
export function byDate(r) {
  const s = r.summary || {}, D = {}, at = (d) => (D[d] = D[d] || { day: d, state: null, study: [], tests: [] });
  if (!hides(r, "학습")) (s.학습기록 || []).forEach((x) => at(x.date).study.push(x));
  if (!hides(r, "평가")) (s.평가 || []).forEach((x) => at(x.date).tests.push(x));
  if (!hides(r, "출결")) (s.출결 || []).forEach((x) => { at(x.date).state = x.결과; });
  return Object.values(D).sort((a, b) => (a.day < b.day ? -1 : 1));
}
/* 출결 결과 글 → 넷 중 하나(보강 출석 = '출석(보강)') */
export const state = (v) => (/보강/.test(v || "") ? "보강" : ["출석", "지각", "결석"].find((k) => String(v || "").startsWith(k)) || "");
/* 그 달까지 여섯 달 — 서버 trend.월 이 있으면 그대로, 없으면(옛 답) 비움 */
export const trendOf = (t) => (t && t.월 ? t.월.map((z) => ({ label: Number(z.from.slice(5, 7)) + "월", me: num(z.avg), all: num(z.class_avg) })) : []);
export const sixMonths = (from) => Array.from({ length: 6 }, (_, i) => step("month", from, i - 5));

export function books(last, done) {
  const ends = new Map(done.map((r) => [r.summary.과정, r])), P = (last && last.summary.진도) || [];
  const at = (x, r) => ({ title: x.title, kind: x.kind || "교재", unit: x.unit || "단원", pct: r ? 100 : num(x.진도), all: num(x.units), cur: num(x.current), cover: x.cover, names: x.unit_names || null, end: r ? r.to : x.completed_on || (num(x.진도) === 100 ? last.to : ""), report: r || null });
  return P.filter((x) => !ends.has(x.title)).map((x) => at(x)).concat(done.map((r) => at(Object.assign({}, r.summary, { title: r.summary.과정 }), r))).sort((a, b) => (a.end === b.end ? 0 : !a.end ? -1 : !b.end ? 1 : a.end < b.end ? 1 : -1));
}
/* 그 클래스가 하는 것의 이름 — 받은 보고서(진도 · 학습기록 · 수료)에 적힌 종류로. 비교과는 프로그램만 하므로 「프로그램」(대표 261224) */
export const bookKinds = (r) => { const s = r.summary || {}; return [...(s.진도 || []), ...(s.학습기록 || []), s].filter((x) => x.kind); };
export const isProg = (x) => /프로그램$/.test(x.kind || "");   /* 예전에 보낸 보고서에는 옛 값 「진도 프로그램」이 남아 있음 */
export const bookWord = (B) => { const p = B.some(isProg), b = B.some((x) => !isProg(x)); return p && b ? "교재 · 프로그램" : p ? "프로그램" : "교재"; };
/* 그 교재의 기록 — 일간 보고서들(최근 것부터)에서 이어진 이름(title)이 같은 줄 */
export function logs(title, reports) {
  return reports.flatMap((r) => { const s = r.summary || {}; return (s.학습기록 || []).filter((x) => x.title === title).map((x) => ({ t: "학습", r, x }))
    .concat(homework(s).filter((x) => x.title === title).map((x) => ({ t: "과제", r, x })), (s.학습결과 || []).filter((x) => x.title === title).map((x) => ({ t: "테스트", r, x }))); });
}
/* 단원 줄 — 이름 목록이 있으면 전체(지금 단원까지 마침, 기록에 나온 것은 배우는 중), 없으면 기록에 나온 단원 */
export function units(b, L) {
  const seen = [...new Set(L.filter((e) => e.t === "학습" && e.x.content).map((e) => e.x.content).reverse())];
  if (!b.names || !b.names.length) return { all: 0, list: seen.map((name) => ({ name, at: 2 })) };
  return { all: b.names.length, list: b.names.map((n, i) => ({ name: n || withUnit(i + 1, b.unit), at: b.report || (b.cur != null && i < b.cur) ? 2 : seen.some((s) => n && (s === n || s.includes(n) || n.includes(s))) ? 1 : 0 })) };
}
/* 다음 과제의 마감까지 — '오늘' = 그 보고서의 날 */
export const dday = (from, due) => { const n = Math.round((Date.parse(due) - Date.parse(from)) / 864e5); return n < 0 ? "마감 지남" : n === 0 ? "오늘까지" : n === 1 ? "내일까지" : "D-" + n; };
/* 학습계획의 주 칸 — 그 주 목요일이 속한 달의 주(서버 판 56). 서버가 안 보낸 주는 빈 칸 */
export function planWeeks(weeks, month, now) {
  const by = new Map(weeks.map((w) => [w.from, w])), out = [];
  for (let thu = step("day", month + "-01", (4 - weekday(month + "-01") + 7) % 7); thu.slice(0, 7) === month; thu = step("week", thu, 1)) {
    const from = step("day", thu, -3), to = step("day", from, 6), w = by.get(from) || {}; out.push({ no: out.length + 1, from, to, topic: (w.topic || "").trim(), items: (w.items || []).filter((x) => String(x || "").trim()), at: now > to ? "past" : now >= from ? "now" : "" });
  }
  return out;
}
