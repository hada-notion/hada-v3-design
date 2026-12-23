// 근무표 — 한 주를 직원(줄) × 요일(열)로 그리는 캘린더의 보기 하나. 모양은 교차표 마스터(cross/draw.js).
//   STAFF = 같이 읽을 보기들 · rosterHtml({ day, today, E 일정, staff · hours · leaves(STAFF 의 답 줄들), work · away [바탕, 글자] 정해 둔 근무와 쉼의 색 }) → 글(보일 직원이 없으면 "")
//   칸 = 승인된 휴가(반차면 근무도 같이) → 그날 적힌 근무 → 정해 둔 근무 시각(적용 기간 안) → 빈 칸. 적힌 것(작은 글 = 근무 기록)만 누르면 그 일정
//   줄 = 재직 · 휴직 직원, 차례는 이름. 그 밖의 직원도 이 주에 적힌 근무가 있으면 보임
// 정한 것: 서버 저장소 docs/결정/화면/캘린더-보기-글자-한-벌.md('근무일정의 근무표만 덧붙인다'). 원본: tools/menus/parts/cal-lib.js calRoster
import { css, esc } from "../core/dom.js?v=0ed956f4";
import { dayOf, span, step, weekday } from "../core/span.mjs?v=0ed956f4";
import { block, crossCss, crossHtml } from "../cross/draw.js?v=0ed956f4";
import { plainText } from "../server/rows.mjs?v=0ed956f4";
import { clock } from "./logic.mjs?v=0ed956f4";

export const STAFF = ["직원목록", "직원근무시각", "휴가신청"], rosterCss = crossCss + css`
.cw-r{flex:1;min-height:0;overflow:auto}
.pv-tab>.cw-r{padding-right:var(--간격-틀)}
`;
const DAYS = ["월", "화", "수", "목", "금", "토", "일"], at = (x, k) => plainText(x.cells[k]), until = (s, e) => [s, e].filter(Boolean).join(" – "), five = (t) => (t || "").slice(0, 5);
export function rosterHtml(o) {
  const from = span("week", o.day).from, days = DAYS.map((_, i) => step("day", from, i)).map((d) => ({ d, i: (weekday(d) + 6) % 7 })).map((x) => Object.assign(x, { t: DAYS[x.i] })), to = days[6].d, E = o.E.filter((e) => e.src.t === "work_logs" && e.from >= from && e.from <= to), here = new Set(E.map((e) => e.cell("직원id"))), rows = o.staff.filter((x) => ["재직", "휴직"].includes(at(x, "재직상태")) || here.has(x.row)).sort((a, b) => at(a, "이름").localeCompare(at(b, "이름"), "ko")); if (!rows.length) return "";
  const plan = (id, i, d) => o.hours.filter((h) => at(h, "직원id") === id && at(h, "요일").replace(/^\d$/, (n) => DAYS[(+n + 6) % 7]) === DAYS[i] && (!at(h, "적용시작") || dayOf(at(h, "적용시작")) <= d) && (!at(h, "적용끝") || dayOf(at(h, "적용끝")) >= d)).map((h) => until(five(at(h, "시작")), five(at(h, "끝")))).sort();
  return '<div class="cw-r">' + crossHtml({ name: "근무표", full: true, corner: "직원", ys: rows.map((x) => ({ k: x.row, t: at(x, "이름"), s: at(x, "재직상태") === "휴직" ? "휴직" : at(x, "역할") })), xs: days.map(({ t, d, i }) => ({ k: d, i, t, s: d.slice(5).replace("-", "."), hue: d === o.today ? " now" : i === 6 ? " sun" : i === 5 ? " sat" : "" })),
    cell(y, x) {
      const off = o.leaves.filter((l) => at(l, "직원id") === y.k && at(l, "상태") === "승인" && dayOf(at(l, "시작일")) <= x.k && (dayOf(at(l, "끝일")) || dayOf(at(l, "시작일"))) >= x.k);
      const rest = off.map((l) => block([at(l, "종류") || "휴가", at(l, "반차구분")].filter(Boolean).join(" · "), "휴가", o.away)).join(""); if (off.some((l) => !at(l, "반차구분") && at(l, "반차") !== "true")) return rest;
      if (at(o.staff.find((q) => q.row === y.k), "재직상태") === "휴직") return rest + block("휴직", "휴직", o.away);
      const S = E.filter((e) => e.cell("직원id") === y.k && e.from === x.k).sort((a, b) => (a.s || 0) - (b.s || 0));
      if (S.length) return rest + S.map((e) => { const c = e.tone, t = until(e.s == null ? "" : clock(e.s), e.e == null ? "" : clock(e.e)) || "근무"; return block(t, "근무 기록", c, 'data-pg="ev" data-id="' + esc(e.id) + '" aria-label="' + esc(y.t + " " + x.t + " " + t) + '"'); }).join("");
      return rest + plan(y.k, x.i, x.k).map((t) => block(t, "근무", o.work)).join("");
    } }) + "</div>";
}
