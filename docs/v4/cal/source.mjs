// 서버 줄 → 캘린더 일정. 보기마다 어느 칸이 무엇인지 여기 표 하나로 정하고, 그 밖은 메뉴 구성(server/menu-spec.mjs)이 준 것만 쓴다.
//   needs(메뉴 구성) → 읽을 보기 이름들 · events(메뉴 구성, { 보기: 답 }) → [{ id, top 분류, sub 세부, title, more 이름 뒤 흐린 글, from, to, s, e, off 휴강, plan 예정 회차, sum 요약, src { t, id }, cell(칸), pri }]
//   tones({ 보기: 답 }, 일정들) → (일정, 분류의 색인가) → 색 이름 · subsOf(메뉴 구성, { 보기: 답 }, 일정들) → 세부 이름들(칩 차례 → 옵션 차례)
//   통합캘린더 줄에는 분류가 없어 줄이 온 표로 나눈다(8분류의 뜻 = 서버 저장소 docs/결정/제품/일정-분류-8가지.md). 세부 · 시각은 메뉴 목록(TWIN)을 같이 읽어 맞춤
//   색 = 옵션 한 곳(docs/결정/화면/일정-세부-색-한-곳.md). 옵션에 색이 없는 세부 = 그 분류에서 안 쓴 색을 옵션 차례 → REST 차례로(보이는 일정과 상관없이 늘 같음)
import { cellText } from "../server/rows.mjs?v=200f79ba";
import { dayOf } from "../core/span.mjs?v=200f79ba";
import { minutes } from "./logic.mjs?v=200f79ba";

const ALL = "통합캘린더", OPTS = "옵션항목";
export const TOPS = { "학원": "파랑", "업무": "갈색", "근무": "빨강", "학생": "초록", "학사": "보라", "수업": "주황", "재무": "노랑", "발송": "분홍" };
export const FIRST = ["학원", "업무", "학사"];   /* 통합일정에서 처음 켜진 분류(대표 261219) */
const FROM = { students: "학생", enrollments: "학생", enrollment_pauses: "학생", student_schools: "학생", school_events: "학사", exam_notes: "학사", lessons: "수업", timetables: "수업", work_logs: "근무", leave_requests: "근무", class_charges: "재무", enrollment_adjusts: "재무", month_adjusts: "재무", payments: "재무", cash_entries: "재무" };
/* 날짜 꼬리표 이름 → 메뉴 구성의 칩 이름(다른 것만) */
const NAME = { "students:문의": "신규문의", "enrollments:수강 종료": "종료", "class_charges:청구 달": "청구", "month_adjusts:청구 달": "청구", "cash_entries:결제": "비용", "exam_notes:학교 시험": "시험" };
/* 보기마다: 분류 · 세부 · 시각 · 요약에 쓸 칸 */
const LIST = {
  "일정목록": { sub: (at) => at("구분"), s: "시작시각", e: "끝시각", sum: ["장소", "기록"] },
  "학사일정목록": { top: "학사", sub: (at) => at("구분"), more: "학교", sum: ["학교", "메모"] },
  "수업목록": { top: "수업", sub: (at) => (at("휴강") === "true" ? "휴강" : at("클래스id") ? "정규" : "보강"), s: "시작", e: "끝", sum: ["담당", "강의실"] },   /* 보강 = 시간표 없는 수업 */
  "근무목록": { top: "근무", sub: () => "근무", s: "출근", e: "퇴근", sum: ["메모"] },
};
/* 통합일정이 같이 읽어 맞추는 메뉴 목록 → 그 메뉴 캘린더와 같은 구분 · 시각 · 요약(못 읽으면 통합캘린더 줄 그대로) */
const TWIN = { "일정목록": { table: "events", title: "제목" }, "학사일정목록": { table: "school_events", title: "이름" }, "수업목록": { table: "lessons", title: "이름" }, "근무목록": { table: "work_logs", title: "직원" } };
/* 옵션 목록에 없는 세부의 차례 — 색을 여기 차례대로 정해, 그 달에 무슨 일정이 있든 · 어느 캘린더든 같은 색 */
const REST = { "학생": ["상담", "신규문의", "수강 시작", "종료", "휴원", "문의 종료", "다시 연락", "복귀", "생일", "입학 · 전학", "졸업 · 전학"], "수업": ["정규", "보강"], "재무": ["청구", "결제", "비용", "조정 시작"], "근무": ["근무", "휴가"], "발송": ["수강료 안내", "보고서", "가정통신문"] };
const TAG = { "학원": "event_kind_academy", "업무": "event_kind_work", "학사": "school_event_kind", "학생": "student_event_kind" };   /* 분류 → 세부가 담긴 옵션 목록 */
export const byTop = (m) => !!m.chips && m.chips.length > 1 && m.chips.every((c) => TOPS[c]);   /* 칩이 분류인 캘린더 */
export const whole = (m) => m.view === ALL && byTop(m);
export const needs = (m) => [OPTS, m.view].concat(whole(m) ? Object.keys(TWIN) : m.view === "수업목록" ? [ALL] : []);   /* 수업목록에는 저장된 수업만 있어, 시간표로 계산한 예정 회차는 통합캘린더에서 */
const rowsOf = (r) => (r && r.ok ? r.rows : []), get = (x) => (k) => cellText(x.cells[k]);
const options = (got) => rowsOf(got[OPTS]).map((x) => { const at = get(x); return { list: at("목록"), v: at("값"), c: at("색"), n: +at("순서") }; }).sort((a, b) => a.n - b.n);

function fromList(view, m, x, work) {
  const D = LIST[view], at = get(x), from = dayOf(at("날짜")), sub = D.sub(at);
  return { id: x.row, src: { t: m.table, id: x.row }, top: D.top || (work.has(sub) ? "업무" : "학원"), sub, title: at(m.title) || at("클래스") || sub, more: D.more ? at(D.more) : "", from, to: dayOf(at("끝날짜")) || from,
    s: D.s ? minutes(at(D.s)) : null, e: D.e ? minutes(at(D.e)) : null, off: at("휴강") === "true", sum: D.sum.map(at).filter(Boolean).join(" · "), cell: at };
}
function fromAll(x, twin) {
  const t = x.src.t, stamp = /\d:\d\d/.test(x.date), day = dayOf(x.date), y = twin[x.src.id]; if (y) return y;
  const d = stamp ? new Date(x.date.replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00")) : null, extra = x.extra || {}, top = FROM[t]; if (!top) return null;
  return { id: [t, x.src.id, x.src.c || "", day].join(":"), src: { t, id: x.src.id }, top, sub: extra.cancelled === "true" ? "휴강" : NAME[t + ":" + x.kind] || (top === "수업" ? "정규" : x.kind), title: x.title || x.kind, more: ["학생", "재무", "근무"].includes(top) ? NAME[t + ":" + x.kind] || x.kind : "",   /* 제목이 사람 이름이라 무슨 일정인지 같이 */
    from: day, to: dayOf(x.end) || day,
    s: d ? d.getHours() * 60 + d.getMinutes() : minutes(extra.start_time), e: minutes(extra.end_time), off: extra.cancelled === "true", plan: !!x.planned, sum: "", cell: () => "" };
}
export function events(m, got) {
  const work = new Set(options(got).filter((o) => o.list === TAG["업무"]).map((o) => o.v)), pri = m.chips || [];
  const list = (view, y) => rowsOf(got[view]).map((x) => fromList(view, y, x, work)); let E;
  if (m.view === ALL) {
    const twin = whole(m) ? Object.fromEntries(Object.keys(TWIN).flatMap((v) => list(v, TWIN[v])).map((e) => [e.id, e])) : {};
    E = rowsOf(got[ALL]).map((x) => fromAll(x, twin)).filter((e) => e && (whole(m) ? pri.includes(e.top) : pri.includes(e.sub)));
  } else {
    const no = Object.entries((m.where || {}).not || {}), yes = Object.entries(m.where || {}).filter(([k]) => k !== "not");
    E = list(m.view, m).filter((e) => e.from && e.cell("숨김") !== "true" && no.every(([k, v]) => ![].concat(v).includes(e.cell(k))) && yes.every(([k, v]) => [].concat(v).includes(e.cell(k))));
    if (m.view === "수업목록") E = E.concat(rowsOf(got[ALL]).filter((x) => x.planned).map((x) => fromAll(x, {})));
  }
  const by = byTop(m) ? "top" : "sub";
  return E.map((e) => { const n = pri.indexOf(e[by]); return Object.assign({}, e, { pri: n < 0 ? pri.length : n }); });
}
export function subsOf(m, got, E) {
  const have = [...new Set(E.map((e) => e.sub))], O = options(got).filter((o) => E.some((e) => o.list === TAG[e.top])).map((o) => o.v), L = (byTop(m) ? [] : m.chips || []).concat(O, have);
  return [...new Set(L)].filter((x) => have.includes(x) || (!byTop(m) && (m.chips || []).includes(x)));
}
const SPARE = ["파랑", "초록", "주황", "보라", "분홍", "노랑", "빨강", "갈색", "회색"];
export function tones(got, E) {
  const O = options(got), map = {};
  const plan = (top) => {
    const L = O.filter((o) => o.list === TAG[top]), used = L.map((o) => o.c).filter(Boolean), out = {}, late = [...new Set(E.filter((e) => e.top === top).map((e) => e.sub))].sort();
    const next = () => { const c = SPARE.find((x) => !used.includes(x)) || "회색"; used.push(c); return c; };
    L.forEach((o) => { const c = o.c || next(); [o.v, ...o.v.split(" · ")].forEach((v) => { out[v] ||= c; }); });
    (REST[top] || []).concat(late).forEach((v) => { out[v] ||= next(); }); return out;
  };
  return (e, top) => (e.off ? "회색" : top ? TOPS[e.top] : (map[e.top] ||= plan(e.top))[e.sub]);
}
