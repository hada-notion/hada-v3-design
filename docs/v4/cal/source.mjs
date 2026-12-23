// 서버 줄 → 캘린더 일정. 보기마다 어느 칸이 무엇인지 여기 표 하나로 정하고, 그 밖은 메뉴 구성(server/menu-spec.mjs)이 준 것만 쓴다.
//   needs() → 읽을 보기 이름들 · homes(메뉴 구성) → 처음 켜 둘 분류들 · events(메뉴 구성, { 보기: 답 }, 옵션, at(메뉴 key) → 구성) → [{ id, top 분류, sub 세부, title, more 이름 뒤 흐린 글, from, to, s, e, off 휴강, plan 아직 줄이 없는 회차(고치는 길만 다름), sum 요약, info { 속성 이름: 값 }(props.mjs), src { t, id }, cell(칸), who [매인 학생 id], pri 옵션 순서(분류 → 세부) }]
//   옵션 = server/options.mjs optionLists 가 준 것 · tones(옵션, 일정들) → (일정, 분류의 색인가) → 색 이름
//   tops(옵션) · subsOf(옵션, 일정들, 고른 분류들) → 필터 칩의 선택지 [{ v, t, c, group }] 옵션 순서대로
//   editor(옵션, 목록들, 바뀜) → 고르기 판의 edit(색 · 순서) 또는 null — 목록이 여럿이면 바뀐 값이 든 목록만 고침. TOP = 분류의 목록, TAG = 분류마다 세부의 목록
//   통합캘린더 줄에는 분류가 없어 줄이 온 표로 나눈다(8분류의 뜻 = 서버 저장소 docs/결정/제품/일정-분류-8가지.md). 세부 · 시각은 메뉴 목록(TWIN)을 같이 읽어 맞춤
//   색 = 옵션 한 곳(docs/결정/화면/일정-세부-색-한-곳.md). 옵션에 색이 없는 세부 = 그 분류에서 안 쓴 색을 옵션 차례 → REST 차례로(보이는 일정과 상관없이 늘 같음)
import { plainText } from "../server/rows.mjs?v=a6ba3613";
import { spare } from "../server/options.mjs?v=a6ba3613";
import { LESSON } from "../menus/states.mjs?v=a6ba3613";
import { dayOf } from "../core/span.mjs?v=a6ba3613";
import { minutes } from "./logic.mjs?v=a6ba3613";

const ALL = "통합캘린더", OPTS = "옵션항목", SLOTS = "시간표목록"; export const ONCE = [SLOTS];   /* 기간으로 나누지 않고 통째로 읽는 보기 */
const TOPS = { "학원": "파랑", "업무": "갈색", "근무": "빨강", "학생": "초록", "학사": "보라", "수업": "주황", "재무": "노랑", "발송": "분홍" };
const FIRST = ["학원", "업무", "학사"];   /* 통합일정에서 처음 켜진 분류(대표 261219) */
const FROM = { students: "학생", records: "학생", enrollments: "학생", enrollment_pauses: "학생", student_schools: "학생", school_events: "학사", exam_notes: "학사", lessons: "수업", timetables: "수업", work_logs: "근무", leave_requests: "근무", staff_leaves: "근무", class_charges: "재무", enrollment_adjusts: "재무", month_adjusts: "재무", payments: "재무", cash_entries: "재무" };
/* 날짜 꼬리표 이름 → 메뉴 구성의 칩 이름(다른 것만) */
const NAME = { "students:문의": "신규문의", "enrollments:수강 종료": "종료", "class_charges:청구 달": "청구", "month_adjusts:청구 달": "청구", "cash_entries:결제": "비용", "exam_notes:학교 시험": "시험" };
/* 보기마다: 분류 · 세부 · 시각 · 요약에 쓸 칸 · info = 필터 · 정렬 · 미리보기의 속성 이름 → 칸 */
const LIST = {
  "일정목록": { sub: (at) => at("구분"), s: "시작시각", e: "끝시각", sum: ["장소", "기록"], info: { 장소: "장소", 메모: "기록" } },
  "학사일정목록": { top: "학사", sub: (at) => at("구분"), more: "학교", sum: ["학교", "메모"], info: { 학교: "학교", 메모: "메모" } },
  "수업목록": { top: "수업", sub: (at) => (at("휴강") === "true" ? "휴강" : at("클래스id") ? "정규" : "보강"), s: "시작", e: "끝", sum: ["담당", "강의실"], info: { 담당: "담당", 클래스: "클래스", 강의실: "강의실" } },   /* 보강 = 시간표 없는 수업 */
  "근무목록": { top: "근무", sub: () => "근무", s: "출근", e: "퇴근", sum: ["메모"], info: { 담당: "직원", 메모: "메모" } },
};
/* 같이 읽어 맞추는 메뉴 목록 → 그 메뉴 표와 같은 구분 · 시각 · 요약(못 읽으면 통합캘린더 줄 그대로) */
const TWIN = { "일정목록": { table: "events", title: "제목", home: "운영/운영일정" }, "학사일정목록": { table: "school_events", title: "이름", home: "학교/학사일정" }, "수업목록": { table: "lessons", title: "이름", home: "수업/수업일정" }, "근무목록": { table: "work_logs", title: "직원", home: "직원/근무일정" } };
/* 옵션 목록에 없는 세부의 차례 — 색을 여기 차례대로 정해, 그 달에 무슨 일정이 있든 · 어느 캘린더든 같은 색 */
const REST = { "학생": ["상담", "신규문의", "수강 시작", "종료", "휴원", "문의 종료", "복귀", "생일", "입학 · 전학", "졸업 · 전학"], "수업": ["정규", "보강", "휴강"], "재무": ["청구", "결제", "비용", "조정 시작"], "근무": ["근무", "휴가", "휴직"], "발송": ["수강료 안내", "보고서", "가정통신문"] };
export const TAG = { "학원": "event_kind_academy", "업무": "event_kind_work", "학사": "school_event_kind", "학생": "student_event_kind", "발송": "send_kind", "수업": "lesson_event_kind", "재무": "bill_event_kind", "근무": "staff_event_kind" };   /* 분류 → 세부가 담긴 옵션 목록. 서버에 아직 없는 목록(event_top · 뒤 셋)은 비어 있어 여기 차례 · 색을 씀 */
export const TOP = "event_top";
const byTop = (m) => !!m.chips && m.chips.length > 1 && m.chips.every((c) => TOPS[c]);   /* 칩이 분류인 캘린더 */
export const WHOLE = "홈/통합일정";   /* 다른 분류의 원본 메뉴를 아는 곳 */
/* 이 메뉴의 표에서 날짜 · 시각을 적는 칸 { from, to, s, e }(고칠 수 없으면 빈 이름) */
export const seats = (m) => { const L = LIST[m.view] || {}, F = m.fields || [], can = (k) => { const f = F.find((x) => x.key === k); return f && f.c && !f.ro ? k : ""; }; return { from: can(m.date), to: can("끝날짜"), s: can(L.s), e: can(L.e) }; };
/* 이 캘린더의 분류 = 처음 켜 둘 것(대표 261223: 어느 캘린더든 분류를 풀면 전체 일정) */
export const homes = (m) => (m.key === WHOLE ? FIRST : byTop(m) ? m.chips : [(LIST[m.view] || {}).top || Object.keys(TOPS).find((t) => m.chips.every((c) => REST[t] && REST[t].includes(c)))].filter(Boolean));
export const needs = () => [OPTS, ALL, SLOTS].concat(Object.keys(TWIN));
const rowsOf = (r) => (r && r.ok ? r.rows : []), get = (x) => (k) => plainText(x.cells[k]);
export const tops = (O) => { const L = O.of(TOP).filter((o) => TOPS[o.v]), c = Object.fromEntries(L.map((o) => [o.v, o.c])); return [...new Set(L.map((o) => o.v).concat(Object.keys(TOPS)))].map((v) => ({ v, t: v, c: c[v] || TOPS[v] })); };
/* 분류 하나의 세부들 — 옵션 순서 → REST 차례 → 그 밖(이름 차례): Map(이름 → { v, t, c, on 늘 고를 수 있는가 — 쓰는 옵션, 목록이 없는 분류면 REST 모두 }) */
const kinds = (O, E) => { const memo = {}; return (top) => memo[top] ||= (() => {
  const on = O.of(TAG[top]), used = on.map((o) => o.c).filter(Boolean), M = new Map(), add = (v, c, live) => M.has(v) || M.set(v, { v, t: v, c: c || LESSON[v] || spare(used), on: !!live });
  on.forEach((o) => add(o.v, o.c, true)); O.off(TAG[top]).forEach((o) => o.c && add(o.v, o.c));
  (REST[top] || []).forEach((v) => add(v, "", !on.length)); [...new Set(E.filter((e) => e.top === top).map((e) => e.sub))].sort().forEach((v) => add(v)); return M;
})(); };

/* 막대의 글 = 그 자료가 사는 메뉴(home) 구성의 처음 자리(look.캘린더 — title · more · sum)가 있으면 그것 */
function fromList(view, m, x, work, look) {
  const D = Object.assign({}, LIST[view], look), at = get(x), from = dayOf(at("날짜")), sub = D.sub(at);
  return { id: x.row, src: { t: m.table, id: x.row }, top: D.top || (work.has(sub) ? "업무" : "학원"), sub, title: at(D.title || m.title) || at("클래스") || sub, more: D.more ? at(D.more) : "", from, to: dayOf(at("끝날짜")) || from,
    s: D.s ? minutes(at(D.s)) : null, e: D.e ? minutes(at(D.e)) : null, off: at("휴강") === "true", sum: D.sum.map(at).filter(Boolean).join(" · "), info: Object.fromEntries(Object.entries(D.info).map(([k, c]) => [k, at(c)])), cell: at };
}
/* 아직 줄이 없는 수업(시간표에서 나온 회차)도 저장된 수업과 똑같이 보임(대표 261224) — 정규 · 보강 · 담당 · 강의실은 그 시간표 줄의 것 */
function fromSlot(x) { if (!x) return {}; const at = get(x), who = { 담당: at("강사"), 클래스: at("클래스"), 강의실: at("강의실") }; return { sub: at("보강시간") === "true" ? "보강" : "정규", sum: [who.담당, who.강의실].filter(Boolean).join(" · "), info: who, cell: (k) => (k in who ? who[k] : at(k)) }; }
function fromAll(x, twin, slots) {
  const t = x.src.t, stamp = /\d:\d\d/.test(x.date), day = dayOf(x.date), y = twin[x.src.id], who = [].concat(x.student || []); if (y) return Object.assign({}, y, { who });
  const d = stamp ? new Date(x.date.replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00")) : null, extra = x.extra || {}, top = FROM[t]; if (!top) return null;
  return { who, id: [t, x.src.id, x.src.c || "", day].join(":"), src: { t, id: x.src.id }, top, sub: extra.cancelled === "true" ? "휴강" : NAME[t + ":" + x.kind] || (top === "수업" ? "정규" : x.kind), title: x.title || x.kind, more: ["학생", "재무", "근무"].includes(top) ? NAME[t + ":" + x.kind] || x.kind : "",   /* 제목이 사람 이름이라 무슨 일정인지 같이 */
    from: day, to: x.open ? "9999-12-31" : dayOf(x.end) || day, open: !!x.open,   /* open = 끝나는 날이 없는 일정(휴직) */
    s: d ? d.getHours() * 60 + d.getMinutes() : minutes(extra.start_time), e: minutes(extra.end_time), off: extra.cancelled === "true", plan: !!x.planned, sum: "", info: top === "근무" ? { 담당: x.title || "" } : {}, cell: () => "", ...(t === "timetables" ? fromSlot(slots.get(x.src.id)) : {}) };
}
/* 어느 캘린더든 전체 일정 하나(통합캘린더 + 자기 목록에만 있는 줄). 메뉴에 늘 거는 조건은 자기 목록의 줄에만 */
export function events(m, got, O, at = () => null) {
  const work = new Set(O.of(TAG["업무"]).concat(O.off(TAG["업무"])).map((o) => o.v)), list = (view) => rowsOf(got[view]).map((x) => fromList(view, TWIN[view], x, work, ((at(TWIN[view].home) || {}).look || {})["캘린더"])).filter((e) => e.from);
  const twin = Object.fromEntries(Object.keys(TWIN).flatMap(list).map((e) => [e.id, e])), slots = new Map(rowsOf(got[SLOTS]).map((x) => [x.row, x])), all = rowsOf(got[ALL]).map((x) => fromAll(x, twin, slots)).filter(Boolean), has = new Set(all.map((e) => e.id));
  const { not = {}, ...is } = m.where || {}, hit = (e) => ([k, v]) => [].concat(v).includes(e.cell(k)), mine = (e) => e.src.t !== m.table || (e.cell("숨김") !== "true" && !Object.entries(not).some(hit(e)) && Object.entries(is).every(hit(e)));
  const E = all.concat(TWIN[m.view] ? list(m.view).filter((e) => !has.has(e.id)) : []).filter(mine), T = tops(O).map((o) => o.v), of = kinds(O, E);
  return E.map((e) => Object.assign({}, e, { pri: T.indexOf(e.top) * 1000 + [...of(e.top).keys()].indexOf(e.sub) }));
}
/* 고른 분류의 쓰는 세부 모두 + 지금 있는 것 */
export function subsOf(O, E, picked) {
  const of = kinds(O, E), have = new Set(E.map((e) => e.top + e.sub)), T = tops(O).map((o) => o.v).filter((t) => picked.includes(t));
  return T.flatMap((t) => [...of(t).values()].filter((x) => x.on || have.has(t + x.v)).map((x) => Object.assign({}, x, { group: T.length > 1 ? t : "" })));
}
export function tones(O, E) {
  const of = kinds(O, E), T = Object.fromEntries(tops(O).map((o) => [o.v, o.c]));
  return (e, top) => (e.off ? "회색" : top ? T[e.top] : of(e.top).get(e.sub).c);
}
const no = () => Promise.resolve({ ok: false, why: "순서와 색을 바꿀 수 없는 값입니다" });
export function editor(O, keys, done) {
  const L = keys.map((k) => ({ E: O.edit(k, true, done), all: () => O.of(k).map((o) => o.v) })).filter((x) => x.E); if (!L.length) return null;
  return {
    /* 판에 안 보이는 값은 제자리에 둠 */
    order(vs) {
      const W = L.map((x) => { const to = vs.filter((v) => x.all().includes(v)); let n = 0; return { x, to: x.all().map((v) => (to.includes(v) ? to[n++] : v)) }; }).filter(({ x, to }) => to.some((v, i) => v !== x.all()[i]));
      return W.length ? Promise.all(W.map(({ x, to }) => x.E.order(to))).then((R) => R.find((r) => !r.ok) || R[0]) : no();
    },
    color: (v, c) => { const x = L.find((y) => y.all().includes(v)); return x ? x.E.color(v, c) : no(); },
  };
}
