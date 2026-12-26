// 근무 캘린더의 주간 「표」를 직원별로 볼 때 더하는 것 — 일정에 없는 직원의 줄과, 적힌 것이 없는 날의 정해 둔 근무 시각. 그리는 것은 cal/week-table.js.
//   CREW = 이 표의 줄이 사는 메뉴의 표 · STAFF = 같이 읽을 보기들 · rosterOf({ days [날], E 일정, staff · hours · leaves(STAFF 의 답 줄들) }) → { names [줄 이름 — 이름 차례], say { 이름: 흐린 글 }, plans [정해 둔 근무 일정] }
//   정해 둔 근무 = 적용 기간 안의 요일 시각. 그날 적힌 근무가 있거나 승인된 휴가(반차는 빼고)면 없음 · 줄 = 재직 · 휴직 직원(그 밖의 직원은 적힌 근무가 있으면 일정이 줄을 만듦)
// 정한 것: 서버 저장소 docs/결정/화면/캘린더-보기-글자-한-벌.md · 캘린더-주간-타임라인과-표.md
import { dayOf, weekday } from "../core/span.mjs?v=bb2e82f7";
import { plainText } from "../server/rows.mjs?v=bb2e82f7";
import { minutes } from "./logic.mjs?v=bb2e82f7";

export const CREW = "work_logs", STAFF = ["직원목록", "직원근무시각", "휴가신청"];
const DAYS = "일월화수목금토", at = (x, k) => plainText(x.cells[k]), inside = (x, a, b, d) => (!at(x, a) || dayOf(at(x, a)) <= d) && (!at(x, b) || dayOf(at(x, b)) >= d);
export function rosterOf(o) {
  const rows = o.staff.filter((x) => ["재직", "휴직"].includes(at(x, "재직상태"))).sort((a, b) => at(a, "이름").localeCompare(at(b, "이름"), "ko")), off = (id, d) => o.leaves.some((l) => at(l, "직원id") === id && at(l, "상태") === "승인" && !at(l, "반차구분") && at(l, "반차") !== "true" && dayOf(at(l, "시작일")) <= d && (dayOf(at(l, "끝일")) || dayOf(at(l, "시작일"))) >= d);
  const works = new Set(o.E.filter((e) => e.src.t === CREW).map((e) => e.cell("직원id") + e.from)), on = (h) => at(h, "요일").replace(/^\d$/, (n) => DAYS[n]);
  return { names: rows.map((x) => at(x, "이름")), say: Object.fromEntries(rows.map((x) => [at(x, "이름"), at(x, "재직상태") === "휴직" ? "휴직" : at(x, "역할")])),
    plans: rows.filter((x) => at(x, "재직상태") === "재직").flatMap((x) => o.days.filter((d) => !works.has(x.row + d) && !off(x.row, d)).flatMap((d) => o.hours.filter((h) => at(h, "직원id") === x.row && on(h) === DAYS[weekday(d)] && inside(h, "적용시작", "적용끝", d)).map((h) => ({ id: h.row + d, src: { t: "staff_hours", id: h.row }, top: "근무", sub: "근무", title: at(x, "이름"), more: "", from: d, to: d, s: minutes(at(h, "시작")), e: minutes(at(h, "끝")), plan: true, info: { 담당: at(x, "이름") }, cell: () => "" })))) };
}
