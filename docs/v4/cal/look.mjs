// 캘린더의 보기 설정 — 고를 수 있는 값 · 보이는 기간 · 넘기기 계산. 무슨 일정인지, 어느 메뉴인지 모른다.
//   설정 = { cal 일정목록 · 주간 · 월간 · 연간 (목록 · 연간은 더 고를 것이 없음), wd 주간의 보이는 요일(1 · 5 · 7), gap 주간 눈금(분), md 월간의 보이는 요일(5 · 7), wk 월간의 보이는 주(5 = 한 달), way 주간의 모양(타임라인 · 표), row 표의 줄 기준(빈 값 = 요일별), time 시간 표기, term 기간 날짜, sort 겹칠 때 차례 [[속성, asc | desc]], group 겹치면 묶을 속성(없으면 ""), hide 미리보기에서 숨긴 속성들 }
//   DEF = 처음 값 · parts(설정) → 레이아웃 판의 칸 [{ k, title, note, list [[값, 이름]] }] · clean(저장된 값, 이 캘린더의 보기들, 처음 묶을 속성) → 아는 값만 · frame(설정, 날짜) → { from, to, label, unit } · turn(설정, 날짜, ±1) = ‹ › · walk(설정, 날짜, 키) → 옮긴 날짜 또는 ""(이 키가 아님) · zoom(설정, ±1) → 바뀐 { 칸: 값 } 또는 null · digit(설정, 숫자) → 같은 꼴
// 원본: tools/menus/parts/cal-lib.js calRES · calWheel · calSet · 키(기준 서버 저장소 docs/기준/화면/단축키.md · docs/결정/화면/캘린더-눈금-간격.md)
import { fromTo, span, step } from "../core/span.mjs?v=a6ba3613";
import { SORT_MAX } from "../table/logic.mjs?v=a6ba3613";
import { CARDS, GROUPS, ROWS, SORTS } from "./props.mjs?v=a6ba3613";

export const WEEK = "주간", MONTH = "월간", YEAR = "연간", AGENDA = "일정목록", TIMES = "타임라인", TABLE = "표", ROW_MAX = 99, YEAR_MAX = 5;   /* 끝 둘 = 주간 종일 자리 · 연간 한 달에 보일 줄 수 */
export const WAYS = [[TIMES, TIMES], [TABLE, TABLE]], isTable = (L) => L.cal === WEEK && L.way === TABLE;
/* 보기 고르기에 놓이는 차례와 글자(서버 저장소 docs/결정/화면/캘린더-보기-글자-한-벌.md) */
export const VIEWS = [[AGENDA, "목록"], [WEEK, WEEK], [MONTH, MONTH], [YEAR, YEAR]];
export const DEF = { cal: MONTH, wd: 7, gap: 60, way: TIMES, row: ROWS[1], md: 7, wk: 5, time: 2, term: 1, sort: [], group: "", hide: [] };
const TIME = [[0, "숨김"], [1, "시작만"], [2, "시작–끝"]], TERM = [[0, "숨김"], [1, "잘릴 때만"], [2, "항상"]], GAP = [60, 30, 20, 15, 10, 5].map((n) => [n, n + "분"]);
const DAYS = { wd: [[1, "1일"], [5, "5일(평일)"], [7, "7일"]], md: [[5, "5일(평일)"], [7, "7일"]] }, WEEKS = [[5, "한 달"], [4, "4주"], [3, "3주"], [2, "2주"]];
const dayKey = (L) => ({ [WEEK]: "wd", [MONTH]: "md" })[L.cal] || "";
/* 줄 기준의 글자 = 직원별 · 강사별 · 강의실별 …(대표 261224). who = 이 메뉴에서 담당을 부르는 말 */
export const rowName = (k, who) => (k === "담당" ? who : k);
export const parts = (L, who = "직원") => (!dayKey(L) ? [] : (L.cal === WEEK ? [{ k: "way", title: "주간의 모양", list: WAYS }] : []).concat(isTable(L) ? { k: "row", title: "줄 기준", list: ROWS.map((k) => [k, k ? rowName(k, who) + "별" : "요일별"]) } : [], { k: dayKey(L), title: "보이는 요일", note: "숫자 " + DAYS[dayKey(L)].map((x) => x[0]).join(" · "), list: DAYS[dayKey(L)] }, isTable(L) ? [] : [
  L.cal === WEEK ? { k: "gap", title: "눈금 간격", note: "Alt+휠", list: GAP } : { k: "wk", title: "보이는 주", note: "Alt+휠", list: WEEKS },
  { k: "time", title: "시간 표기", note: "일정 블록의 시각", list: TIME }, { k: "term", title: "기간 날짜", note: "여러 날 막대에 날짜", list: TERM }]));
/* 주간만 있는 화면(시간표)의 레이아웃 판 칸 — 캘린더와 같은 이름 · 같은 처음 값. axes = 줄 기준들, 시간 = 타임라인. slots(저장한 값) → 보기 설정 · 판의 칸 [{ title, note, k, list, cur, base }] */
export const weekLook = (S, axis) => { const v = S || {}; return Object.assign({}, DEF, { cal: WEEK, way: axis === "시간" ? TIMES : TABLE }, Object.fromEntries(["wd", "gap", "time"].filter((k) => ALL[k].some((x) => x[0] === +v[k] && v[k] != null)).map((k) => [k, +v[k]]))); };
export function weekParts(S, X, axis) {
  const L = weekLook(S, axis), table = axis !== "시간" ? axis : X.base !== "시간" ? X.base : X.list[0][0];
  return parts(L).filter((p) => p.k !== "term").map((p) => (p.k === "way" ? { title: p.title, k: "axis", list: [["시간", TIMES], [table, TABLE]], cur: axis, base: X.base } : p.k === "row" ? { title: p.title, k: "axis", list: X.list.filter((x) => x[0] !== "시간"), cur: axis, base: X.base } : { title: p.title, note: p.k === "wd" ? "" : p.note, k: p.k, list: p.k === "wd" ? p.list.filter((x) => x[0] > 1) : p.list, cur: L[p.k], base: DEF[p.k] }));   /* 하루만 보기는 주를 넘기는 화면이라 없음 */
}
const ALL = Object.assign({ gap: GAP, way: WAYS, row: ROWS.map((k) => [k]), wk: WEEKS, time: TIME, term: TERM }, DAYS);
const list = (v) => (Array.isArray(v) ? v : []);
const OWN = { sort: (v) => list(v).filter((x) => list(x).length === 2 && SORTS.includes(x[0]) && ["asc", "desc"].includes(x[1])).slice(0, SORT_MAX), group: (v, first) => (v === "" || GROUPS.includes(v) ? v : first), hide: (v) => CARDS.filter((k) => list(v).includes(k)) };
export const clean = (v, views, first = "") => Object.fromEntries(Object.keys(DEF).map((k) => { const x = (v || {})[k]; return [k, k === "cal" ? (views.includes(x) ? x : views[0]) : OWN[k] ? OWN[k](x, first) : ALL[k].some((y) => y[0] === x) ? x : DEF[k]]; }));
const part = (L) => L.cal === MONTH && L.wk < 5;
export function frame(L, day) {
  if (part(L)) { const from = span("week", day).from, to = span("week", step("week", from, L.wk - 1)).to; return { from, to, unit: "weeks", label: fromTo(from, to) }; }
  const unit = L.cal === YEAR ? "year" : L.cal !== WEEK ? "month" : L.wd === 1 ? "day" : "week"; return Object.assign({ unit }, span(unit, day));
}
export const turn = (L, day, n) => (part(L) ? step("week", day, n * L.wk) : step(frame(L, day).unit, day, n));
const WALK = { ArrowLeft: ["day", -1], ArrowRight: ["day", 1], ArrowUp: ["week", -1], ArrowDown: ["week", 1], PageUp: ["month", -1], PageDown: ["month", 1] };
export function walk(L, day, key) {
  const w = WALK[key]; if (!w) return "";
  if (w[0] === "month") { const m = step("month", day, w[1]), last = span("month", m).to; return m.slice(0, 8) + (day.slice(8) > last.slice(8) ? last : day).slice(8); }   /* 31일 → 없는 달이면 그 달 끝날 */
  let d = step(w[0], day, w[1]); const off = (x) => span("week", x).to <= step("day", x, 1);
  while (w[0] === "day" && L[dayKey(L)] === 5 && off(d)) d = step("day", d, w[1]);   /* 평일만 보이면 주말을 건너뜀 */
  return d;
}
export const digit = (L, n) => ((DAYS[dayKey(L)] || []).some((x) => x[0] === n) ? { [dayKey(L)]: n } : null);
export function zoom(L, n) { if (!dayKey(L) || isTable(L)) return null; const k = L.cal === WEEK ? "gap" : "wk", V = ALL[k].map((x) => x[0]), i = V.indexOf(L[k]) + n; return V[i] ? { [k]: V[i] } : null; }
