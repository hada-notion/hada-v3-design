// 서버 줄 → 캘린더 일정. 보기마다 어느 칸이 무엇인지 여기 표 하나로 정하고, 그 밖은 메뉴 구성(server/menu-spec.mjs)이 준 것만 쓴다.
//   needs(고른 분류들 — 없으면 모두) → 읽을 보기 이름들 · homes(메뉴 구성) → 처음 켜 둘 분류들 · events(메뉴 구성, { 보기: 답 }, 옵션, at(메뉴 key) → 구성) → [{ id, top 분류, sub 세부(수업 = 클래스, 여럿이면 subs 에 하나씩), made 수업의 정규 · 보강 · 휴강, title, more 이름 뒤 흐린 글, from, to, s, e, off 휴강, plan 아직 줄이 없는 회차(고치는 길만 다름), sum 요약, info { 속성 이름: 값 }(props.mjs), src { t, id }, door { menu, id, why } 누르면 열 자료(서버가 정함), cell(칸), who [매인 학생 id], pri 옵션 순서(분류 → 세부) }]
//   옵션 = server/options.mjs optionLists 가 준 것 · tones(옵션, 일정들) → (일정, 분류의 색인가) → 색 이름
//   tops(옵션) · subsOf(옵션, 일정들, 고른 분류들) → 필터 칩의 선택지 [{ v, t, c, group }] 옵션 순서대로
//   editor(옵션, 목록들, 바뀜) → 고르기 판의 edit(색 · 순서) 또는 null — 목록이 여럿이면 바뀐 값이 든 목록만 고침. TOP = 분류의 목록, TAG = 분류마다 세부의 목록
//   통합캘린더 줄에는 분류가 없어 줄이 온 표로 나눈다(8분류의 뜻 = 서버 저장소 docs/결정/제품/일정-분류-8가지.md). 세부 · 시각은 메뉴 목록(TWIN)을 같이 읽어 맞춤
//   색 = 옵션 한 곳(docs/결정/화면/일정-세부-색-한-곳.md). 옵션에 색이 없는 세부 = 그 분류에서 안 쓴 색을 옵션 차례 → REST 차례로(보이는 일정과 상관없이 늘 같음)
import { idsOf, plainText } from "../server/rows.mjs?v=1d6f6522";
import { plain } from "../inputs/doc/logic.mjs?v=1d6f6522";
import { spare } from "../server/options.mjs?v=1d6f6522";
import { hues } from "../menus/hues.mjs?v=1d6f6522";
import { dayOf } from "../core/span.mjs?v=1d6f6522";
import { rowLooks } from "../server/row-looks.mjs?v=1d6f6522";
import { minutes } from "./logic.mjs?v=1d6f6522";
import { propName } from "./props.mjs?v=1d6f6522";

const ALL = "통합캘린더", OPTS = "옵션항목", SLOTS = "시간표목록", SLOT_HOME = "클래스/시간표", CLASS = "클래스목록", LINKS = "블록학생", NONE = "클래스 없음", MIXED = "회색", MADE = "lesson_event_kind", SEASON = "시즌목록"; export const ONCE = [SLOTS, CLASS, "영역목록", SEASON], STUDENTS = [LINKS];   /* 기간으로 나누지 않고 통째로 읽는 보기 */
const TOPS = { "학원": "파랑", "업무": "갈색", "근무": "빨강", "학생": "초록", "학사": "보라", "수업": "주황", "재무": "노랑", "발송": "분홍" };
const FIRST = [];   /* 통합일정은 처음에 분류 전체(대표 261225) */
const FROM = { students: "학생", records: "학생", enrollments: "학생", enrollment_pauses: "학생", student_schools: "학생", school_events: "학사", exam_notes: "학사", lessons: "수업", timetables: "수업", work_logs: "근무", leave_requests: "근무", staff_leaves: "근무", class_charges: "재무", enrollment_adjusts: "재무", month_adjusts: "재무", payments: "재무", cash_entries: "재무" };
/* 날짜 꼬리표 이름 → 메뉴 구성의 칩 이름(다른 것만) */
const NAME = { "students:문의": "신규문의", "enrollments:수강 종료": "종료", "class_charges:청구 달": "청구", "month_adjusts:청구 달": "청구", "cash_entries:결제": "비용", "exam_notes:학교 시험": "시험" };
/* 보기마다: 분류 · 세부 · 시각 · 요약에 쓸 칸 · info = 필터 · 정렬 · 미리보기의 속성 이름 → 칸 */
const LIST = {
  "일정목록": { sub: (at) => at("구분"), s: "시작시각", e: "끝시각", sum: ["장소", "기록"], info: { 담당: "담당자", 장소: "장소", 메모: "기록" } },
  "학사일정목록": { top: "학사", sub: (at) => at("구분"), more: "학교", sum: ["학교", "메모"], info: { 학교: "학교", 메모: "메모" } },
  "수업목록": { top: "수업", made: (at) => (at("휴강") === "true" ? "휴강" : at("클래스id") && at("보강시간") !== "true" ? "정규" : "보강"), s: "시작", e: "끝", sum: ["담당", "강의실"], info: { 담당: "담당", 클래스: "클래스", 영역: "영역", 수업종류: "시간표구분", 강의실: "강의실" } },   /* 보강 = 시간표 없는 수업 · 보강 체크한 시간표의 수업 */
  "근무목록": { top: "근무", sub: () => "근무", s: "출근", e: "퇴근", sum: ["메모"], info: { 담당: "직원", 메모: "메모" } },
};
/* 같이 읽어 맞추는 메뉴 목록 → 그 메뉴 표와 같은 구분 · 시각 · 요약(못 읽으면 통합캘린더 줄 그대로) */
const TWIN = { "일정목록": { table: "events", title: "제목", home: "운영/운영일정" }, "학사일정목록": { table: "school_events", title: "이름", home: "학교/학사일정" }, "수업목록": { table: "lessons", title: "이름", home: "수업/수업일정" }, "근무목록": { table: "work_logs", title: "직원", home: "직원/근무일정" } };
/* 옵션 목록에 없는 세부의 차례 — 색을 여기 차례대로 정해, 그 달에 무슨 일정이 있든 · 어느 캘린더든 같은 색 */
const REST = { "학생": ["상담", "신규문의", "수강 시작", "종료", "휴원", "복귀", "생일", "입학 · 전학", "졸업 · 전학"], "수업": [NONE], "재무": ["청구", "결제", "비용", "조정 시작"], "근무": ["근무", "휴가", "휴직"], "발송": ["수강료 안내", "보고서", "가정통신문"] };
export const TAG = { "학원": "event_kind_academy", "업무": "event_kind_work", "학사": "school_event_kind", "학생": "student_event_kind", "발송": "send_kind", "수업": CLASS, "재무": "bill_event_kind", "근무": "staff_event_kind" };   /* 분류 → 세부가 담긴 옵션 목록. 서버에 아직 없는 목록(event_top · 뒤 셋)은 비어 있어 여기 차례 · 색을 씀 */
/* 수업의 세부 = 클래스(대표 261224) — 색은 클래스의 것(비면 회색). 여기서 색을 바꾸면 그 클래스의 색이 바뀜 */
export function withClasses(O, call, icon = "") {   /* icon = 클래스 메뉴의 아이콘 — 세부의 클래스도 다른 자리의 이어진 값과 같은 꼴 */
  let on = [], off = [], last = {};
  function learn(got) { last = got; const at = (x, k) => plainText(x.cells[k]), H = hues({ all: (v) => rowsOf(got[v]), at }), L = rowsOf(got[CLASS]).map((x) => ({ v: at(x, "이름"), t: at(x, "이름"), c: H.by(CLASS, x.row) || MIXED, mark: H.artBy(CLASS, x.row) || icon, icon: at(x, "아이콘"), art: H.artBy(CLASS, x.row), id: x.row, end: at(x, "종강") === "true" })); on = L.filter((x) => !x.end); off = L.filter((x) => x.end); }
  return Object.assign({}, O, {
    learn, mark: (top, v) => (top === "수업" && v !== NONE ? (on.concat(off).find((x) => x.v === v) || { mark: icon }).mark : ""), art: (top, v) => ((top === "수업" ? on.concat(off) : O.of(TAG[top]).concat(O.off(TAG[top]))).find((x) => x.v === v) || {}).art || "",
    of: (k) => (k === CLASS ? on : O.of(k)), off: (k) => (k === CLASS ? off : O.off(k)), edit: (k, closed, done) => (k === CLASS ? rowLooks(call, rowsOf(last[CLASS]), () => { learn(last); done(); }) : O.edit(k, closed, done)),
  });
}
export const TOP = "event_top";
const byTop = (m) => !!m.chips && m.chips.length > 1 && m.chips.every((c) => TOPS[c]);   /* 칩이 분류인 캘린더 */
export const WHOLE = "홈/통합일정";   /* 다른 분류의 원본 메뉴를 아는 곳 */
/* 이 메뉴의 표에서 날짜 · 시각을 적는 칸 { from, to, s, e }(고칠 수 없으면 빈 이름) */
export const seats = (m) => { const L = LIST[m.view] || {}, F = m.fields || [], can = (k) => { const f = F.find((x) => x.key === k); return f && f.c && !f.ro ? k : ""; }; return { from: can(m.date), to: can("끝날짜"), s: can(L.s), e: can(L.e) }; };
/* 이 캘린더의 분류 = 처음 켜 둘 것(대표 261223: 어느 캘린더든 분류를 풀면 전체 일정) */
export const homes = (m) => (m.key === WHOLE ? FIRST : byTop(m) ? m.chips : [(LIST[m.view] || {}).top || Object.keys(TOPS).find((t) => m.chips.every((c) => REST[t] && REST[t].includes(c)))].filter(Boolean));
const LESSON = [SLOTS, "수업목록"];   /* 수업 일정만 쓰는 보기 — 무거워서 수업이 보일 때만 읽음 */
/* 분류마다만 쓰는 보기 — 그 분류가 보일 때만 읽음(분류를 다 풀었으면 모두). own = 이 메뉴의 목록은 늘 읽음 */
const ONLY = { "일정목록": ["학원", "업무"], "학사일정목록": ["학사"], "근무목록": ["근무"] }, NAMED = ["학생", "재무"];   /* NAMED = 제목이 학생 이름인 분류 */
const whole = (tops) => !tops || !tops.length;
export const lessonIn = (tops) => whole(tops) || tops.includes("수업"), namedIn = (tops) => whole(tops) || NAMED.some((t) => tops.includes(t));
export const needs = (tops, own) => [OPTS, ALL].concat(ONCE, Object.keys(TWIN)).filter((v) => v === own || ((lessonIn(tops) || !LESSON.includes(v)) && (whole(tops) || !ONLY[v] || ONLY[v].some((t) => tops.includes(t)))));
const rowsOf = (r) => (r && r.ok ? r.rows : []), get = (x) => (k) => plainText(x.cells[k]);
export const tops = (O) => { const L = O.of(TOP).filter((o) => TOPS[o.v]), c = Object.fromEntries(L.map((o) => [o.v, o.c])); return [...new Set(L.map((o) => o.v).concat(Object.keys(TOPS)))].map((v) => ({ v, t: v, c: c[v] || TOPS[v] })); };
/* 분류 하나의 세부들 — 옵션 순서 → REST 차례 → 그 밖(이름 차례): Map(이름 → { v, t, c, on 늘 고를 수 있는가 — 쓰는 옵션, 목록이 없는 분류면 REST 모두 }) */
const kinds = (O, E) => { const memo = {}; return (top) => memo[top] ||= (() => {
  const on = O.of(TAG[top]), used = on.map((o) => o.c).filter(Boolean), M = new Map(), add = (v, c, live) => { const mark = O.mark && O.mark(top, v), art = !mark && O.art && O.art(top, v), pic = art && O.of(TAG[top]).find((o) => o.v === v); M.has(v) || M.set(v, Object.assign({ v, t: v, c: c || (top === "수업" ? MIXED : spare(used)), on: !!live }, mark && { mark }, art && { art }, pic && { icon: pic.icon })); };
  on.forEach((o) => add(o.v, o.c, true)); O.off(TAG[top]).forEach((o) => o.c && add(o.v, o.c));
  (REST[top] || []).forEach((v) => add(v, "", !on.length)); [...new Set(E.filter((e) => e.top === top).flatMap(subList))].sort().forEach((v) => add(v)); return M;
})(); };

/* 세부 이름들 — 클래스가 여럿인 수업만 둘 이상 */
export const subList = (e) => e.subs || [e.sub];
/* 수업 한 줄의 클래스들과 정규 · 보강 · 휴강(made) — 보강은 요약 앞에도 적음 */
function classed(at, names, made, sum, many) {
  const L = idsOf(at("클래스ids") || at("클래스id")).map((id) => names[id]).filter(Boolean), subs = L.length ? L : at("클래스") ? [at("클래스")] : [NONE];
  const lab = at("시간표구분") || at("구분") || (L.length > 1 && many);   /* 시간표와 같은 이름: 그 시간표의 구분(클리닉 · 자기주도) → 클래스가 여럿이면 「세션」(시간표 구성의 named.many), 클래스명은 뒤에 */
  const own = lab || (L.length === 1 && L[0]);   /* 저장된 수업의 서버 제목은 날짜 · 시각이라 블록에서는 클래스명 */
  return { ...(own && !at("이름") && { title: own }), sub: subs.join(", "), subs, made, sum: [made === "보강" ? made : "", lab && L.join(" · "), ...sum].filter(Boolean).join(" · ") };
}
/* 막대의 글 = 그 자료가 사는 메뉴(home) 구성의 처음 자리(look.캘린더 — title · more · sum)가 있으면 그것 */
function fromList(view, m, x, work, look, names, many) {
  const D = Object.assign({}, LIST[view], look), raw = get(x), at = (k) => (k === "메모" || k === "기록" ? plain(raw(k)).replace(/\s*\n\s*/g, " ") : raw(k)) /* 본문은 꾸밈 기호를 뺀 글 */, from = dayOf(at("날짜")), C = D.made && classed(at, names, D.made(at), D.sum.map(at), many), sub = C ? C.sub : D.sub(at);
  return { id: x.row, src: { t: m.table, id: x.row }, top: D.top || (work.has(sub) ? "업무" : "학원"), sub, title: at(D.title || m.title) || at("클래스") || sub, more: D.more ? at(D.more) : "", from, to: dayOf(at("끝날짜")) || from,
    s: D.s ? minutes(at(D.s)) : null, e: D.e ? minutes(at(D.e)) : null, off: at("휴강") === "true", sum: D.sum.map(at).filter(Boolean).join(" · "), info: Object.fromEntries(Object.entries(D.info).map(([k, c]) => [k, at(c)])), cell: at, ...C };
}
/* 직원목록을 읽었으면 직원 번호 → 이름. 이 관에 없는 직원의 번호는 뺌 */
export const CREW_LIST = "직원목록"; const crewNames = (got) => { const N = new Map(rowsOf(got[CREW_LIST]).map((x) => [x.row, get(x)("이름")])); return (v) => idsOf(v).map((id) => N.get(id)).filter(Boolean).join(", "); };
/* 필터에서 고를 직원 = 이 관에서 일하는 사람(퇴사 · 입사 예정은 그 기간에 일정이 있을 때만) */
export const crewOf = (got) => rowsOf(got[CREW_LIST]).filter((x) => ["재직", "휴직"].includes(get(x)("재직상태"))).map((x) => get(x)("이름"));
/* 아직 줄이 없는 수업(시간표에서 나온 회차)도 저장된 수업과 똑같이 보임(대표 261224) — 정규 · 보강 · 담당 · 강의실은 그 시간표 줄의 것 */
function fromSlot(x, names, many) { if (!x) return {}; const at = get(x), who = { 담당: at("강사"), 클래스: at("클래스"), 영역: at("영역"), 수업종류: at("구분"), 강의실: at("강의실") }; return { ...classed(at, names, at("보강시간") === "true" ? "보강" : "정규", [who.담당, who.강의실], many), info: who, cell: (k) => (k in who ? who[k] : at(k)) }; }
function fromAll(x, twin, slots, names, linked, many, crew) {
  const t = x.src.t, stamp = /\d:\d\d/.test(x.date), day = dayOf(x.date), y = twin[x.src.id], who = [].concat(x.student || []), door = x.planned && x.row ? { menu: TWIN["수업목록"].home, id: x.row } : x.door; if (y) return Object.assign({}, y, { who, door });   /* 저장 전 수업의 row = 저장되면 가질 id */
  const d = stamp ? new Date(x.date.replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00")) : null, extra = x.extra || {}, top = FROM[t]; if (!top) return null;
  return { who, door, id: x.planned && x.row ? x.row : [t, x.src.id, x.src.c || "", day].join(":"), src: { t, id: x.src.id }, top, sub: NAME[t + ":" + x.kind] || (top === "수업" ? NONE : x.kind), title: (t === "leave_requests" ? String(x.title || "").replace(/ \d{4}-\d\d-\d\d$/, "") : x.title) || x.kind, more: ["학생", "재무", "근무"].includes(top) ? NAME[t + ":" + x.kind] || x.kind : "",   /* 제목이 사람 이름이라 무슨 일정인지 같이 */
    from: day, to: x.open ? "9999-12-31" : dayOf(x.end) || day, open: !!x.open,   /* open = 끝나는 날이 없는 일정(휴직) */
    s: d ? d.getHours() * 60 + d.getMinutes() : minutes(extra.start_time), e: minutes(extra.end_time), off: extra.cancelled === "true", plan: !!x.planned, sum: "", info: top === "근무" ? { 담당: x.title || "" } : x.staff ? { 담당: crew(x.staff) } : {}, cell: () => "", ...(t === "timetables" ? Object.assign(fromSlot(slots.get(x.src.id), names, many), { who: linked(x.src.id, day) }) : {}) };
}
/* 시간표에 이어진 학생들(읽은 때만) — 아직 줄이 없는 회차의 학생과 필터의 이름 */
export const studentsOf = (got) => rowsOf(got[LINKS]).map((x) => { const at = get(x); return { slot: at("시간표id"), id: at("학생id"), name: at("학생"), from: dayOf(at("연결시작")), to: dayOf(at("연결끝")) }; }).filter((l) => l.id);
/* 어느 캘린더든 전체 일정 하나(통합캘린더 + 자기 목록에만 있는 줄). 메뉴에 늘 거는 조건은 자기 목록의 줄에만 */
export const PEOPLE = "학생목록";   /* 일정 제목 옆 학교 학년을 읽는 곳 */
export function events(m, got, O, at = () => null) {
  const crew = crewNames(got), names = Object.fromEntries(rowsOf(got[CLASS]).map((x) => [x.row, plainText(x.cells["이름"])])), many = ((at(SLOT_HOME, true) || {}).named || {}).many, work = new Set(O.of(TAG["업무"]).concat(O.off(TAG["업무"])).map((o) => o.v)), list = (view) => rowsOf(got[view]).map((x) => fromList(view, TWIN[view], x, work, ((at(TWIN[view].home) || {}).look || {})["캘린더"], names, many)).filter((e) => e.from).map((e) => (view === "일정목록" ? Object.assign(e, { info: Object.assign({}, e.info, { 담당: crew(e.info.담당) }) }) : e));
  const twin = Object.fromEntries(Object.keys(TWIN).flatMap(list).map((e) => [e.id, e])), slots = new Map(rowsOf(got[SLOTS]).map((x) => [x.row, x])), links = studentsOf(got), linked = (id, day) => links.filter((l) => l.slot === id && (!l.from || l.from <= day) && (!l.to || l.to >= day)).map((l) => l.id), all = rowsOf(got[ALL]).map((x) => fromAll(x, twin, slots, names, linked, many, crew)).filter(Boolean), has = new Set(all.map((e) => e.id));
  const { not = {}, ...is } = m.where || {}, hit = (e) => ([k, v]) => [].concat(v).includes(e.cell(k)), mine = (e) => e.src.t !== m.table || (e.cell("숨김") !== "true" && !Object.entries(not).some(hit(e)) && Object.entries(is).every(hit(e)));
  const E = all.concat(TWIN[m.view] ? list(m.view).filter((e) => !has.has(e.id)) : []).filter(mine), T = tops(O).map((o) => o.v), of = kinds(O, E);
  /* 수업의 season = 그 시간표의 시즌 색 — 시즌이 없으면 회색 */
  const hue = Object.fromEntries(rowsOf(got[SEASON]).map((x) => [x.row, get(x)("색")])), season = (e) => hue[e.src.t === "timetables" ? slots.has(e.src.id) && get(slots.get(e.src.id))("시즌id") : e.cell("시즌id")] || MIXED;
  /* 제목이 학생 이름인 일정 = 흐린 글 앞에 학교 학년(대표 261225 "어디든 학생이 나올 때는 … 학교학년 같이") — 학생 목록을 읽은 때만 */
  const who = new Map(rowsOf(got[PEOPLE]).map((x) => [x.row, { name: get(x)("이름"), say: [get(x)("학교"), get(x)("학년")].filter(Boolean).join(" ") }])), noted = (e) => { const w = e.who && e.who.length === 1 && who.get(e.who[0]); return w && w.say && w.name === e.title ? { more: [w.say, e.more].filter(Boolean).join(" · ") } : null; };
  return E.map((e) => Object.assign({}, e, noted(e), e.top === "수업" && { season: season(e) }, { pri: T.indexOf(e.top) * 1000 + [...of(e.top).keys()].indexOf(subList(e)[0]) }));
}
/* 고른 분류의 쓰는 세부 모두 + 지금 있는 것 */
export function subsOf(O, E, picked) {
  const of = kinds(O, E), have = new Set(E.flatMap((e) => subList(e).map((v) => e.top + v))), T = tops(O).map((o) => o.v).filter((t) => picked.includes(t));
  return T.flatMap((t) => [...of(t).values()].filter((x) => x.on || have.has(t + x.v)).map((x) => Object.assign({}, x, { group: T.length > 1 ? t : "" })));
}
/* 보조창 머리의 그림(블록에는 없음 — 대표 261224): 세부의 아이콘 · 수업은 그 클래스의 것(여럿이면 없음) */
export const artOf = (O, e) => (!O.art || subList(e).length > 1 ? "" : O.art(e.top, e.sub));
/* 블록의 띠색 · 바탕색(대표 261224): 캘린더마다 고른 속성의 색 — 처음 값은 메뉴 구성(look.캘린더 band · fill), 통합일정은 늘 분류 · 세부. 그 속성이 없는 일정은 띠 = 분류, 바탕 = 세부, 고르지 않으면 회색 */
export const TINT = { band: "분류", fill: "세부" };
export function tints(m) {
  const L = homes(m), keys = m.key === WHOLE ? [] : Object.values(TINT).concat(L.includes("수업") ? ["시즌", "구분"] : []), first = (m.look || {})["캘린더"] || {};
  return { keys, name: (k) => (k === TINT.fill && L.join() === "수업" ? "클래스" : propName(k)), lesson: m.key === WHOLE || L.includes("수업"), ...Object.fromEntries(Object.entries(TINT).map(([k, v]) => [k, keys.includes(first[k]) ? first[k] : v])) };
}
export function painter(O, E) {
  const color = tones(O, E), made = (v) => (O.of(MADE).concat(O.off(MADE)).find((o) => o.v === v) || {}).c, by = (e, k) => (k === "" ? MIXED : { 분류: color(e, true), 세부: color(e), 시즌: e.season, 구분: e.made && made(e.made) }[k]);
  return (e, L) => [e.off ? color(e) : by(e, L.fill) || color(e), by(e, L.band) || color(e, true)];   /* [바탕, 띠] — 휴강의 바탕은 늘 휴강 색 */
}
/* tones(…)(일정) = 세부의 색 · (일정, true) = 분류의 색 */
export function tones(O, E) {
  const off = (O.of(MADE).find((o) => o.v === "휴강") || {}).c || MIXED, of = kinds(O, E), T = Object.fromEntries(tops(O).map((o) => [o.v, o.c]));
  return (e, top) => (top ? T[e.top] : e.off ? off : subList(e).length > 1 ? MIXED : of(e.top).get(e.sub).c);   /* 휴강 = 수업 구분 목록의 휴강 색(처음 값 회색) · 클래스가 섞이면 회색(대표 261224) */
}
const no = () => Promise.resolve({ ok: false, why: "순서와 색을 바꿀 수 없는 값입니다" });
/* grow = 값도 추가 · 이름 바꾸기 · 사용 중지 · 삭제(새 값은 목록이 하나로 정해졌을 때만 — 어느 목록의 것인지 알 수 있어야 함) */
export function editor(O, keys, done, grow) {
  const L = keys.map((k) => ({ E: O.edit(k, !grow, done), all: () => O.of(k).map((o) => o.v) })).filter((x) => x.E); if (!L.length) return null;
  const on = (v) => L.find((y) => y.all().includes(v)), pass = (k) => (v, ...a) => { const x = on(v); return x ? x.E[k](v, ...a) : no(); };
  return {
    ...(grow && { name: pass("name"), off: pass("off"), remove: pass("remove"), shift: pass("shift"), check: pass("check"), ...(L.length === 1 && { add: L[0].E.add }) }),
    /* 판에 안 보이는 값은 제자리에 둠 */
    order(vs) {
      const W = L.map((x) => { const to = vs.filter((v) => x.all().includes(v)); let n = 0; return { x, to: x.all().map((v) => (to.includes(v) ? to[n++] : v)) }; }).filter(({ x, to }) => to.some((v, i) => v !== x.all()[i]));
      return W.length ? Promise.all(W.map(({ x, to }) => x.E.order(to))).then((R) => R.find((r) => !r.ok) || R[0]) : no();
    },
    color: (v, c) => { const x = L.find((y) => y.all().includes(v)); return x ? x.E.color(v, c) : no(); },
    ...(L.some((x) => x.E.icon) && { icon: (v, k) => { const x = L.find((y) => y.all().includes(v)); return x && x.E.icon ? x.E.icon(v, k) : no(); } }),
  };
}
