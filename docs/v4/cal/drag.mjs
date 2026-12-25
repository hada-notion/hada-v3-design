// 끌어서 놓은 자리 → 일정의 새 날짜 · 시각(계산만). 눈금에 맞추고 하루를 넘지 않게 자른다.
//   moved(e { from, to, s, e }, g 잡은 자리, h 놓을 자리 { day, min 시간 칸이면 분, band 주간의 '시간 없음' 줄 }, kind "" 옮기기 | "s" 시작 쪽 늘리기 | "e" 끝 쪽 늘리기, gap 눈금 분) → { from, to, s, e }
//   room(day, a, b, gap) 빈 시간 칸을 끈 자리 → { day, s, e } · changes(칸 이름 { from, to, s, e }, 값(칸), 새 자리) → [{ col, was, v }] 바뀐 칸만
import { step } from "../core/span.mjs?v=e8b9687f";
import { DAY, HOUR, clock } from "./logic.mjs?v=e8b9687f";

const LAST = DAY - 5, MS = 24 * 3600 * 1000;   /* 끝 시각은 그날 안(23:55까지) */
const snap = (m, gap) => Math.round(m / gap) * gap, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), far = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / MS), dot = (d) => d.replace(/-/g, ".");
export function moved(e, g, h, kind, gap) {
  const at = { from: e.from, to: e.to, s: e.s, e: e.e }, over = e.s != null && e.e != null && e.e <= e.s ? DAY : 0, end = e.e != null ? e.e + over : (e.s || 0) + gap;   /* over = 자정을 넘기는 일정(22:00–01:00) */
  if (kind) {
    if (e.s != null && h.min != null) return Object.assign(at, kind === "s" ? { s: clamp(snap(h.min, gap), 0, Math.min(end, DAY) - gap), e: over ? e.e : end } : { e: clamp(snap(h.min, gap), e.s + gap, LAST) });
    return Object.assign(at, kind === "s" ? { from: h.day > e.to ? e.to : h.day } : { to: h.day < e.from ? e.from : h.day });
  }
  const n = far(g.day, h.day); Object.assign(at, { from: step("day", e.from, n), to: step("day", e.to, n) }); if (e.from !== e.to) return at;
  if (h.band) return Object.assign(at, { s: null, e: null });
  if (h.min == null) return at;
  const long = e.s != null && e.e != null ? end - e.s : null, s = clamp(e.s != null && g.min != null ? e.s + snap(h.min - g.min, gap) : snap(h.min, gap), 0, long != null && !over ? LAST - long : DAY - gap);
  return Object.assign(at, { s, e: long != null ? (s + long) % DAY : null });
}
export function room(day, a, b, gap) {
  const s = Math.floor(Math.min(a, b) / gap) * gap; return { day, s: Math.min(s, DAY - gap), e: a === b ? Math.min(s + HOUR, LAST) : clamp(Math.ceil(Math.max(a, b) / gap) * gap, s + gap, LAST) };
}
export function changes(C, value, z) {
  const L = [[C.from, dot(z.from)], [C.to, C.to && (z.to > z.from || value(C.to)) ? dot(z.to) : ""], [C.s, clock(z.s)], [C.e, clock(z.e)]];
  return L.filter(([col]) => col).map(([col, v]) => ({ col, was: value(col), v })).filter((x) => x.was !== x.v);
}
