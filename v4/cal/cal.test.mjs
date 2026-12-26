import test from "node:test";
import assert from "node:assert/strict";
import { fold, bundle, clock, hourSpan, hoursAt, lanes, minutes, monthWeeks, onDay, split, weekOf } from "./logic.mjs";
import { clean, digit, frame, turn, walk, zoom } from "./look.mjs";
import { card, columns, groupKeys, propName, ranked, sift, toolChips, valueOf } from "./props.mjs";
import { WHOLE, crewOf, painter, tints, editor, events, homes, namedIn, needs, subsOf, tones, tops, withClasses } from "./source.mjs";
import { optionLists } from "../server/options.mjs";
import { homeOf } from "../menus/fields.mjs";

const D = weekOf("2026-12-23"), e = (title, from, o) => Object.assign({ id: title, title, from, to: from, s: null, e: null, pri: 0, tone: [] }, o), H = (h) => h * 60;
test("한 주 = 월요일부터 · 달 = 그 달이 걸친 주만", () => {
  assert.deepEqual([D[0], D[6]], ["2026-12-21", "2026-12-27"]);
  const M = monthWeeks("2026-12-23"); assert.deepEqual([M.length, M[0][0], M[4][6]], [5, "2026-11-30", "2027-01-03"]); assert.equal(monthWeeks("2027-02-10").length, 4);
});
test("줄 나누기: 여러 날 먼저 · 우선순위 먼저 · 넘치면 마지막 줄을 비우고 수를 셈 · 앞뒤 주로 이어짐", () => {
  const E = [e("다", D[2]), e("가", D[1]), e("긴", "2026-12-18", { to: D[2] }), e("뒤", D[1], { pri: 1, s: H(9) })];
  const L = lanes(E, D, 5); assert.deepEqual(L.bars.map((b) => [b.e.title, b.c, b.n, b.r, b.prev]), [["긴", 0, 3, 0, true], ["가", 1, 1, 1, false], ["다", 2, 1, 1, false], ["뒤", 1, 1, 2, false]]); assert.deepEqual(L.more, [0, 0, 0, 0, 0, 0, 0]);
  const S = lanes(E, D, 2); assert.deepEqual(S.bars.map((b) => b.e.title), ["긴", "다"]); assert.deepEqual(S.more, [0, 2, 0, 0, 0, 0, 0]);
});
test("겹치는 시각은 나란히 · 끝이 없으면 한 시간 · 묶음은 시작 · 끝이 똑같은 것끼리(대표 261224)", () => {
  const E = [e("가", D[0], { s: H(16), e: H(18) }), e("나", D[0], { s: H(17) }), e("다", D[0], { s: H(18), e: H(19) })];
  assert.deepEqual(split(E).map((x) => [x.e.title, x.i, x.n, x.bottom]), [["가", 0, 2, H(18)], ["나", 1, 2, H(18)], ["다", 0, 1, H(19)]]);
  const B = bundle(E.concat(e("회의", D[0], { s: H(16), k: 1 }), e("라", D[0], { s: H(16), e: H(18) })), (x) => (x.k ? "" : "수업")); assert.deepEqual(B.map((x) => [x.title, x.s, x.e]), [["회의", H(16), null], ["수업 2개", H(16), H(18)], ["나", H(17), null], ["다", H(18), H(19)]]);
  const Q = [e("가", D[0]), e("나", D[0]), e("다", D[1])]; assert.deepEqual([bundle(Q, () => "등록", []).length, bundle(Q, () => "등록", [], true).map((x) => x.title)], [3, ["등록 2개", "다"]]);
  assert.deepEqual([clock(H(9) + 5), minutes("2026-12-22 17:10:00"), minutes("08:30:00"), minutes("")], ["09:05", 1030, 510, null]);
});
test("보기 설정: 기간 · 넘기기 · 키 · 확대 · 모르는 값은 처음 값", () => {
  const L = clean(null, ["월간", "주간"]), W = clean({ cal: "주간", wd: 5, gap: 3 }, ["월간", "주간"]); assert.deepEqual([L.cal, L.wk, W.wd, W.gap], ["월간", 5, 5, 60]);
  assert.equal(frame(L, "2026-12-23").label, "2026년 12월"); const T = Object.assign({}, L, { wk: 2 }); assert.deepEqual([frame(T, "2026-12-23").from, frame(T, "2026-12-23").to, turn(T, "2026-12-23", 1)], ["2026-12-21", "2027-01-03", "2027-01-06"]);
  assert.deepEqual([walk(L, "2026-12-31", "PageDown"), walk(L, "2027-01-31", "PageDown"), walk(W, "2026-12-25", "ArrowRight"), walk(W, "2026-12-28", "ArrowLeft"), walk(L, "2026-12-25", "ArrowRight"), walk(L, "2026-12-25", "a")], ["2027-01-31", "2027-02-28", "2026-12-28", "2026-12-25", "2026-12-26", ""]);
  assert.deepEqual([zoom(W, 1), zoom(W, -1), zoom(L, 1), digit(W, 1), digit(L, 1)], [{ gap: 30 }, null, { wk: 4 }, { wd: 1 }, null]);
  assert.deepEqual(monthWeeks("2026-12-23", 2, 5).map((w) => [w[0], w.length]), [["2026-12-21", 5], ["2026-12-28", 5]]); assert.equal(monthWeeks("2026-08-10", 5, 5)[0][0], "2026-08-03");
});
const rows = (L) => ({ ok: true, rows: L.map(({ row, ...c }) => ({ row, cells: Object.fromEntries(Object.entries(c).map(([k, v]) => [k, { v }])) })) });
const OPT = rows([["event_kind_academy", "학원 행사", "파랑"], ["event_kind_work", "청소", null], ["event_kind_work", "직원 회의", "노랑"], ["school_event_kind", "시험", "빨강"], ["student_event_kind", "수강 시작", "주황"], ["student_event_kind", "종료", "주황"]].map((x, i) => ({ row: "o" + i, 목록: x[0], 값: x[1], 색: x[2], 순서: String(i), 사용: "true" })));
const opt = (r, how) => { const O = optionLists(how || (async () => ({ ok: true }))); O.take(r.rows); return O; }, O = opt(OPT), subs = (...a) => subsOf(...a).map((x) => x.v), order = (E) => E.slice().sort((a, b) => a.pri - b.pri);
const all = (kind, t, id, o) => Object.assign({ kind, date: "2026-12-22", end: null, title: kind, extra: {}, src: { t, id, c: "c" } }, o);
test("통합일정: 분류는 줄이 온 표로 · 학원 · 업무와 세부 · 시각은 같이 읽은 목록으로 · 아직 줄이 없는 회차", () => {
  const m = { key: WHOLE, view: "통합캘린더", chips: ["학원", "업무", "근무", "학생", "학사", "수업", "재무", "발송"] }; assert.deepEqual(homes(m), []);
  assert.deepEqual(needs(), ["옵션항목", "통합캘린더", "시간표목록", "클래스목록", "영역목록", "시즌목록", "일정목록", "학사일정목록", "수업목록", "근무목록"]);
  assert.deepEqual([needs(["학원", "업무", "학사"]), needs(["수업"]), needs([])].map((L) => ["시간표목록", "수업목록"].filter((v) => L.includes(v)).length), [0, 2, 2]);
  /* 분류마다만 쓰는 목록은 그 분류가 보일 때만 · 이 메뉴의 목록은 늘 */
  const only = (tops, own) => ["일정목록", "학사일정목록", "근무목록"].filter((v) => needs(tops, own).includes(v)); assert.deepEqual([only(["수업"]), only(["업무"]), only(["학사", "근무"]), only(["수업"], "근무목록"), only([]).length], [[], ["일정목록"], ["학사일정목록", "근무목록"], ["근무목록"], 3]);
  assert.deepEqual([namedIn(["수업"]), namedIn(["학생"]), namedIn(["재무", "수업"]), namedIn([])], [false, true, true, true]);   /* 수업이 안 보이면 무거운 둘은 읽지 않음 */
  const got = { "옵션항목": OPT, "일정목록": rows([{ row: "e1", 제목: "회의", 구분: "직원 회의", 날짜: "2026-12-22", 시작시각: "10:00:00", 끝시각: "11:00:00" }]), "학사일정목록": { ok: false }, "통합캘린더": { ok: true, rows: [all("일정", "events", "e1"), all("학사일정", "school_events", "k1", { end: "2026-12-24" }), all("수강 종료", "enrollments", "n1"), all("결제", "cash_entries", "c1"), all("수업", "timetables", "t1", { planned: true, extra: { start_time: "16:00:00", end_time: "19:00:00" } }), all("모름", "nowhere", "z")] } };
  const slot = (v) => events(m, Object.assign({}, got, { "시간표목록": rows([{ row: "t1", 보강시간: v, 강사: "예시 강사 가", 강의실: "예시 1강의실", 클래스: "예시 A" }]) }), O).find((e) => e.src.id === "t1"); assert.deepEqual([slot("true").made, slot("false").made, slot("true").sub, slot("true").sum, slot("false").sum, slot("true").info.담당], ["보강", "정규", "예시 A", "보강 · 예시 강사 가 · 예시 1강의실", "예시 강사 가 · 예시 1강의실", "예시 강사 가"]);   /* 앞으로의 수업도 정규 · 보강(대표 261224) */
  /* 제목이 학생 이름인 일정 = 흐린 글 앞에 학교 학년(학생 목록을 읽은 때만 · 제목이 이름과 다르면 그대로) */
  const named = (title, list) => events(m, Object.assign({}, got, { "통합캘린더": { ok: true, rows: [Object.assign(all("수강 종료", "enrollments", "n1"), { title, student: ["s1"] })] } }, list && { "학생목록": rows([{ row: "s1", 이름: "예시 학생 가", 학교: "예시초", 학년: "초3" }]) }), O)[0].more;
  assert.deepEqual([named("예시 학생 가", true), named("예시 학생 가", false), named("예시 학생 가 상담", true)], ["예시초 초3 · 종료", "종료", "종료"]);
  const E = events(m, got, O); assert.deepEqual(E.map((x) => [x.top, x.sub, x.s, x.plan || false, x.to]), [["업무", "직원 회의", 600, false, "2026-12-22"], ["학사", "학사일정", null, false, "2026-12-24"], ["학생", "종료", null, false, "2026-12-22"], ["재무", "비용", null, false, "2026-12-22"], ["수업", "클래스 없음", 960, true, "2026-12-22"]].map((x) => x));
  const c = tones(O, E); assert.deepEqual(E.map((x) => c(x)), ["노랑", "파랑", "주황", "주황", "회색"]); assert.equal(c(E[0], true), "갈색"); assert.deepEqual(subs(O, E, ["수업", "업무"]), ["청소", "직원 회의", "클래스 없음"]);
  assert.deepEqual(order(E).map((x) => x.top), ["업무", "학생", "학사", "수업", "재무"]);
});
test("수업의 세부 = 클래스(대표 261224): 바탕은 클래스 색(비면 회색) · 클래스가 없거나 섞이면 회색 · 휴강도 회색 · 끝난 클래스는 그 수업이 있을 때만 · 여기서 색을 바꾸면 그 클래스의 색", async () => {
  const sent = [], P = withClasses(opt(OPT), async (q) => { sent.push(q); return { ok: true }; }), x = (row, o) => ({ row, 날짜: "2026-12-22", 휴강: "false", ...o }), got = { "옵션항목": OPT, "통합캘린더": { ok: true, rows: [] }, "영역목록": rows([{ row: "a1", 색: "보라" }]),
    "클래스목록": rows([{ row: "c1", 이름: "예시 A", 색: "분홍" }, { row: "c2", 이름: "예시 B", 색: null, 영역id: "a1" }, { row: "c3", 이름: "예시 C", 색: "갈색", 종강: "true" }, { row: "c4", 이름: "예시 D", 색: "갈색", 종강: "true" }]),
    "수업목록": rows([x("l1", { 클래스id: "c1", 클래스ids: "{c1}" }), x("l2", { 클래스id: "c2", 클래스ids: "{c2}" }), x("l3", { 클래스id: "c1", 클래스ids: "{c1,c2}" }), x("l4", { 이름: "보충", 담당: "예시 강사" }), x("l5", { 클래스id: "c1", 클래스ids: "{c1}", 휴강: "true" }), x("l6", { 클래스id: "c3", 클래스ids: "{c3}" })]) };
  P.learn(got); const E = events({ view: "수업목록", table: "lessons", chips: ["정규", "보강", "휴강"] }, got, P), c = tones(P, E);
  assert.deepEqual(E.map((y) => [y.sub, y.made, c(y), c(y, true)]), [["예시 A", "정규", "분홍", "주황"], ["예시 B", "정규", "회색", "주황"], ["예시 A, 예시 B", "정규", "회색", "주황"], ["클래스 없음", "보강", "회색", "주황"], ["예시 A", "휴강", "회색", "주황"], ["예시 C", "정규", "갈색", "주황"]]);
  assert.equal(E[3].sum, "보강 · 예시 강사"); assert.deepEqual(subsOf(P, E, ["수업"]).map((y) => [y.v, y.c]), [["예시 A", "분홍"], ["예시 B", "회색"], ["예시 C", "갈색"], ["클래스 없음", "회색"]]); assert.equal(editor(P, ["클래스목록"], () => {}), null);
  got["클래스목록"].rows[0].cells["색"].src = { t: "classes", id: "c1", c: "color" }; const D = editor(P, ["클래스목록"], () => {}); assert.deepEqual(await D.color("예시 A", "초록"), { ok: true }); assert.deepEqual(sent.map((q) => [q.op, q.items[0].src.id, q.items[0].expect]), [["edits", "c1", "분홍"]]); assert.equal(tones(P, E)(E[0]), "초록"); assert.equal((await D.order(["예시 B", "예시 A"])).ok, false);
});
test("메뉴 캘린더: 전체 일정에서 처음 켜 둘 분류만 다름(대표 261223) · 늘 거는 조건은 자기 목록에만 · 자기 목록에만 있는 줄도", () => {
  const got = { "옵션항목": OPT, "통합캘린더": { ok: true, rows: [all("문의", "students", "s1", { date: "2026-12-22 01:30:00+00" }), all("일정", "events", "e1"), all("수업", "timetables", "t1", { planned: true })] },
    "일정목록": rows([{ row: "e1", 제목: "가", 구분: "할일", 날짜: "2026-12-22" }, { row: "e2", 제목: "나", 구분: "학원 행사", 날짜: "2026-12-22" }]), "수업목록": rows([{ row: "l1", 이름: null, 클래스: "예시 A", 클래스id: "c1", 날짜: "2026-12-22", 시작: "17:00:00", 휴강: "true" }, { row: "l2", 이름: "보충", 클래스: null, 클래스id: null, 날짜: "2026-12-22", 휴강: "false" }]) };
  const M = [{ view: "통합캘린더", chips: ["상담", "신규문의", "수강 시작", "종료", "휴원"] }, { view: "일정목록", table: "events", chips: ["학원", "업무"], where: { not: { 구분: "할일" } } }, { view: "수업목록", table: "lessons", chips: ["정규", "보강", "휴강"] }, { view: "통합캘린더", chips: ["청구", "결제", "비용"] }, { view: "통합캘린더", chips: ["수강료 안내", "보고서", "가정통신문"] }, { view: "근무목록", table: "work_logs", chips: ["근무", "휴가"] }];
  assert.deepEqual(M.map(homes), [["학생"], ["학원", "업무"], ["수업"], ["재무"], ["발송"], ["근무"]]);
  assert.deepEqual(M.slice(0, 3).map((m) => order(events(m, got, O)).map((x) => [x.title, x.sub].join(" "))), [["가 할일", "문의 신규문의", "수업 클래스 없음"], ["나 학원 행사", "문의 신규문의", "수업 클래스 없음"], ["가 할일", "문의 신규문의", "수업 클래스 없음", "보충 클래스 없음", "예시 A 예시 A"]]);
  assert.deepEqual(subs(O, events(M[0], got, O), ["학생"]), ["수강 시작", "종료", "신규문의"]);
});
test("같은 일정 = 어느 캘린더에서나 같은 구분 · 같은 색(대표 261223): 통합일정 ↔ 메뉴 캘린더 · 그 달에 무엇이 있든 그대로", () => {
  const day = "2026-12-22", got = { "옵션항목": OPT, "일정목록": rows([{ row: "e1", 제목: "가", 구분: "학원 행사", 날짜: day }, { row: "e2", 제목: "나", 구분: "청소", 날짜: day }]), "학사일정목록": rows([{ row: "k1", 이름: "다", 구분: "시험", 날짜: day }]), "근무목록": rows([{ row: "w1", 직원: "예시 강사", 날짜: day, 출근: "13:00:00", 퇴근: "22:00:00" }]),
    "수업목록": rows([{ row: "l1", 이름: null, 클래스: "예시 A", 클래스id: "c1", 날짜: day, 시작: "16:00:00", 끝: "18:00:00", 휴강: "false" }, { row: "l2", 이름: "보충", 클래스: null, 클래스id: null, 날짜: day, 시작: "13:00:00", 끝: "14:00:00", 휴강: "false" }, { row: "l3", 이름: null, 클래스: "예시 B", 클래스id: "c2", 날짜: day, 휴강: "true" }]),
    "통합캘린더": { ok: true, rows: [["일정", "events", "e1"], ["일정", "events", "e2"], ["학사일정", "school_events", "k1"], ["근무", "work_logs", "w1"], ["수업", "lessons", "l1"], ["수업", "lessons", "l2"], ["수업", "lessons", "l3"], ["문의", "students", "s1"], ["수강 시작", "enrollments", "n1"], ["수강 종료", "enrollments", "n2"], ["휴원", "enrollment_pauses", "p1"], ["청구 달", "class_charges", "g1"], ["결제", "payments", "g2"], ["결제", "cash_entries", "g3"]].map((x) => all(...x)) } };
  const TOP = ["학원", "업무", "근무", "학생", "학사", "수업", "재무", "발송"], A = events({ view: "통합캘린더", chips: TOP }, got, O), face = (E, c) => (e) => [e.id, e.top, e.sub, e.title, e.s, e.e, c(e)], whole = new Map(A.map((e) => [e.src.id, face(A, tones(O, A))(e).slice(1)])); assert.equal(A.length, 14);
  const MENUS = [["일정목록", "events", "제목", ["학원", "업무"]], ["학사일정목록", "school_events", "이름", ["시험"]], ["근무목록", "work_logs", "직원", ["근무", "휴가"]], ["수업목록", "lessons", "이름", ["정규", "보강", "휴강"]], ["통합캘린더", "", "", ["상담", "신규문의", "수강 시작", "종료", "휴원"]], ["통합캘린더", "", "", ["청구", "결제", "비용"]]]; let n = 0;
  MENUS.forEach(([view, table, title, chips]) => { const E = events({ view, table, title, chips }, got, O).filter((e) => homes({ view, chips }).includes(e.top)); E.forEach((e) => { n++; assert.deepEqual(face(E, tones(O, [e]))(e).slice(1), whole.get(e.src.id), view + " " + e.sub); }); }); assert.equal(n, 14);
});
test("담당(대표 261225): 운영일정 · 상담도 담당이 붙고 · 고를 이름은 보이는 일정에 없어도 이 관의 직원 모두", () => {
  const crew = rows([{ row: "p1", 이름: "예시 나", 재직상태: "재직" }, { row: "p2", 이름: "예시 가", 재직상태: "휴직" }, { row: "p3", 이름: "예시 다", 재직상태: "퇴사" }]), m = { key: WHOLE, view: "통합캘린더", chips: ["학원", "업무", "학생"] };
  const got = { "옵션항목": OPT, "직원목록": crew, "일정목록": rows([{ row: "e1", 제목: "회의", 구분: "직원 회의", 날짜: "2026-12-22", 담당자: "{p1,p2}" }, { row: "e2", 제목: "행사", 구분: "학원 행사", 날짜: "2026-12-22", 담당자: "{}" }]), "통합캘린더": { ok: true, rows: [all("일정", "events", "e1"), all("일정", "events", "e2"), all("상담", "records", "r1", { staff: "p2" }), all("상담", "records", "r2", { staff: null })] } }, E = events(m, got, O);
  assert.deepEqual(E.map((x) => valueOf(x, "담당")), ["예시 나, 예시 가", "", "예시 가", ""]); const who = (L) => columns(L, { 담당: crewOf(got) }).find((c) => c.key === "담당").opts.map((x) => x.v);
  assert.deepEqual([who([]), who(E)], [["예시 가", "예시 나"], ["예시 가", "예시 나"]]); assert.deepEqual(sift({ any: false, rules: [["담당", "is", ["예시 가"]]] }, "20261222")(E).map((x) => x.src.id), ["e1", "r1"]); assert.equal(sift({ any: false, rules: [["담당", "is", []]] }, "20261222")(E).length, 4);
});
test("도구: 고른 정렬이 겹칠 때 차례 · 필터 · 묶을 값이 없으면 그대로 · 미리보기 · 저장한 값 다듬기(대표 261223)", () => {
  const x = (n, s, who, o) => e(n, D[0], Object.assign({ s: H(s), e: H(s) + 90, top: "수업", sub: "정규", pri: 5000, info: { 담당: who } }, o)), L = [x("가", 16, "예시 다"), x("나", 17, "예시 가"), x("다", 17, "")], opts = { 분류: ["수업"], 세부: ["정규"] };
  assert.equal(ranked(L, [], opts), L); const R = ranked(L, [["담당", "asc"]], opts); assert.deepEqual(onDay(R, D[0]).map((y) => y.title), ["나", "가", "다"]); assert.deepEqual(split(R, true).map((y) => [y.e.title, y.i, y.n]), [["나", 0, 3], ["가", 1, 3], ["다", 2, 3]]);
  assert.deepEqual(ranked(L, [["제목", "desc"]], opts).map((y) => y.title), ["다", "나", "가"]);
  assert.deepEqual(sift({ any: false, rules: [["담당", "is", ["예시 가"]]] }, "20261221")(L).map((y) => y.title), ["나"]); assert.equal(sift({ any: false, rules: [] }, "")(L), L); assert.deepEqual(columns(L)[0].opts.map((o) => o.v), ["예시 가", "예시 다"]);
  assert.deepEqual(bundle(L.concat(x("라", 16, "예시 다"), x("마", 16, "예시 다", { from: D[1], to: D[1] })), (y) => valueOf(y, "담당"), []).map((y) => y.title), ["다", "예시 다 2개", "나", "마"]);
  assert.deepEqual(card(L[1], ["분류", "세부"]), { title: "나", rows: [["날짜", D[0].replace(/-/g, ".") + " · 17:00–18:30"], ["담당", "예시 가"]] });
  const V = ["월간"], C = clean({ sort: [["담당", "desc"], ["없음", "asc"]], group: "없는 것", hide: ["메모", "없음"] }, V, "분류"); assert.deepEqual([C.sort, C.group, C.hide, clean(null, V, "분류").group, clean({ group: "" }, V, "분류").group], [[["담당", "desc"]], "분류", ["메모"], "분류", ""]);
  assert.deepEqual(toolChips(C, { any: false, rules: [["담당", "is", ["예시 가"]]] }).map((c) => c.t), ["정렬 · 담당 ↓", "필터 · 담당 예시 가", "그룹화 · 분류", "숨김 1"]);
  assert.deepEqual(toolChips(Object.assign({}, C, { sort: [["제목", "asc"]], group: "", hide: [] }), { any: false, rules: [["제목", "has", "회의"]] }).map((c) => c.t.includes("일정명") && !c.t.includes("제목")), [true, true]);   /* 보이는 이름만 일정명 */
});
test("묶음의 색: 모두 같으면 그 색 · 섞이면 기본색 · 휴강은 빼고 봄(대표 261223)", () => {
  const x = (n, tone, off) => e(n, D[0], { s: H(16), tone: [tone], off }), of = (...L) => bundle(L, () => "수업", ["기본"])[0].tone[0];
  assert.deepEqual([of(x("가", "초록"), x("나", "초록")), of(x("가", "초록"), x("나", "파랑")), of(x("가", "회색", true), x("나", "초록")), of(x("가", "회색", true), x("나", "회색", true))], ["초록", "기본", "초록", "회색"]);
});
test("분류 · 세부의 순서 = 보이는 차례: 옵션 순서를 바꾸면 그대로 · 안 보이는 값은 제자리 · 목록에 없는 값은 까닭(대표 261223)", async () => {
  const sent = [], L = (key, vs) => vs.map((v, i) => ({ row: key + i, cells: Object.fromEntries(Object.entries({ 목록: key, 값: v, 순서: String(i + 1), 사용: "true", 색: "파랑" }).map(([k, x]) => [k, { v: x, src: {} }])) }));
  const P = opt({ rows: [...L("event_top", ["수업", "학생"]), ...L("student_event_kind", ["상담", "신규문의", "수강 시작", "종료", "휴원"]), ...L("send_kind", ["기타"])] }, async (q) => { sent.push(q); return { ok: true }; });
  const m = { view: "통합캘린더", chips: ["학원", "학생", "수업"] }, got = { "통합캘린더": { ok: true, rows: [all("수강 종료", "enrollments", "n1"), all("문의", "students", "s1"), all("생일", "students", "s2"), all("수업", "timetables", "t1")] } }, seen = () => order(events(m, got, P)).map((e) => e.sub);
  assert.deepEqual(tops(P).slice(0, 3).map((x) => [x.v, x.c]), [["수업", "파랑"], ["학생", "파랑"], ["학원", "파랑"]]); assert.deepEqual(seen(), ["클래스 없음", "신규문의", "종료", "생일"]);
  let n = 0; const E = editor(P, ["student_event_kind", "lesson_event_kind"], () => n++); assert.equal(E.add, undefined);
  assert.deepEqual(await E.order(["종료", "수강 시작", "신규문의", "상담", "생일"]), { ok: true }); assert.equal(n, 1); assert.deepEqual(P.of("student_event_kind").map((o) => o.v), ["종료", "수강 시작", "신규문의", "상담", "휴원"]); assert.deepEqual(seen(), ["클래스 없음", "종료", "신규문의", "생일"]);
  await E.color("종료", "빨강"); assert.equal(P.of("student_event_kind")[0].c, "빨강"); assert.equal(sent.length, 2); assert.equal((await E.color("생일", "빨강")).ok, false); assert.equal((await E.order(["생일", "종료", "수강 시작", "신규문의", "상담"])).ok, false); assert.equal(sent.length, 2);
  assert.equal(editor(P, ["lesson_event_kind"], () => {}), null);
});

test("주간에 보이는 시각: 처음은 하루 전부 · 정한 시각만 · 밖의 일정이 있으면 그 시각까지 넓힘 · 끝 없는 일정은 한 시간 · 자정을 넘으면 24시까지", () => {
  assert.deepEqual(hourSpan([]), [0, 1440]); assert.equal(hoursAt(9, 21), true); assert.equal(hoursAt(9, 21), false);
  try { assert.deepEqual(hourSpan([]), [540, 1260]); assert.deepEqual(hourSpan([{ s: 600, e: 700 }]), [540, 1260]); assert.deepEqual(hourSpan([{ s: 450, e: 500 }, { s: 1250, e: null }]), [420, 1320]); assert.deepEqual(hourSpan([{ s: 1380, e: 60 }]), [540, 1440]); } finally { hoursAt(0, 24); }
});
test("예정 회차의 학생: 블록학생을 읽었으면 그날 이어진 학생, 안 읽었어도 회차는 그대로 있음", () => {
  const O = optionLists(OPT, async () => ({ ok: true })), day = "2026-12-22", m = { view: "통합캘린더", chips: ["학생", "수업"] }, got = { "옵션항목": OPT, "통합캘린더": { ok: true, rows: [all("수업", "timetables", "t1", { date: day, planned: true }), all("수업", "lessons", "l1", { date: day, student: ["s9"] })] } }, who = (x) => events(m, x, O).map((e) => [e.src.id, e.who]);
  assert.deepEqual(who(got), [["t1", []], ["l1", ["s9"]]]);
  const link = (row, 학생id, 연결시작, 연결끝) => ({ row, 시간표id: "t1", 학생id, 학생: "예시 " + 학생id, 연결시작, 연결끝 }); assert.deepEqual(who({ ...got, "블록학생": rows([link("b1", "s1", "2026-12-01", null), link("b2", "s2", "2026-12-01", "2026-12-10")]) }), [["t1", ["s1"]], ["l1", ["s9"]]]);
});
test("수업의 이름 = 시간표와 같은 말: 구분 → 클래스 하나 → 여럿이면 시간표 구성의 named.many(적은 이름이 있으면 그것), 클래스명은 요약에", () => {
  const cls = rows([{ row: "c1", 이름: "예시 가반" }, { row: "c2", 이름: "예시 나반" }]), L = (row, o) => ({ row, 날짜: "2026-12-22", 시작: "16:00:00", 끝: "17:00:00", 휴강: "false", 제목: "예시 가반 · 예시 나반", 클래스ids: "{c1,c2}", ...o }), day = "2026-12-22";
  const got = { "옵션항목": OPT, "클래스목록": cls, "수업목록": rows([L("l1"), L("l2", { 클래스ids: "{c1}", 제목: "2026.12.22(화) 16:00 수업" }), L("l3", { 시간표구분: "예시 집중" }), L("l4", { 이름: "예시 보충", 제목: "예시 보충" })]), "시간표목록": rows([{ row: "t1", 클래스ids: "{c1,c2}", 클래스: "예시 가반 · 예시 나반" }]), "통합캘린더": { ok: true, rows: [all("수업", "timetables", "t1", { date: day, planned: true, title: "예시 가반 · 예시 나반" })] } };
  const name = (at) => Object.fromEntries(events({ view: "수업목록", table: "lessons", chips: ["정규"] }, got, O, at).map((e) => [e.src.id, [e.title, /예시 가반 · 예시 나반/.test(e.sum)]])), menu = { "클래스/시간표": { named: { many: "세션" } }, "수업/수업일정": { look: { 캘린더: { title: "제목", sum: ["담당"] } } } };
  assert.deepEqual(name((k) => menu[k]), { t1: ["세션", true], l1: ["세션", true], l2: ["예시 가반", false], l3: ["예시 집중", true], l4: ["예시 보충", true] });
  assert.equal(name((k) => (k === "클래스/시간표" ? null : menu[k])).l1[0], "예시 가반 · 예시 나반");
});
test("수업일정의 그룹화: 영역 · 수업종류 · 수업구분 — 저장된 수업과 예정 회차가 같은 값, 수업 없는 캘린더에는 안 나옴 · 보강 체크한 시간표의 수업은 보강", () => {
  const day = "2026-12-22", L = (row, o) => ({ row, 날짜: day, 시작: "16:00:00", 끝: "17:00:00", 휴강: "false", 클래스: "예시 가반", 클래스id: "c1", 영역: "{영어}", 시간표구분: "예시 집중", 보강시간: "false", ...o });
  const got = { "옵션항목": OPT, "수업목록": rows([L("l1"), L("l2", { 영역: "{수학}", 보강시간: "true" }), L("l3", { 휴강: "true" }), L("l4", { 클래스id: "", 영역: "", 시간표구분: "" })]), "시간표목록": rows([{ row: "t1", 클래스: "예시 나반", 영역: "{영어}", 구분: "예시 집중", 보강시간: "false" }]), "통합캘린더": { ok: true, rows: [all("수업", "timetables", "t1", { date: day, planned: true, extra: { start_time: "16:00", end_time: "17:00" } })] } };
  const E = events({ view: "수업목록", table: "lessons", chips: ["정규"] }, got, O), v = (k) => Object.fromEntries(E.map((e) => [e.src.id, valueOf(e, k)])), titles = (k) => bundle(E.map((e) => Object.assign({}, e, { tone: ["회색", "회색"] })), (e) => valueOf(e, k), ["회색", "회색"]).filter((e) => e.list).map((e) => e.title).sort();
  assert.deepEqual([v("영역"), v("수업종류"), v("구분")], [{ t1: "영어", l1: "영어", l2: "수학", l3: "영어", l4: "" }, { t1: "예시 집중", l1: "예시 집중", l2: "예시 집중", l3: "예시 집중", l4: "" }, { t1: "정규", l1: "정규", l2: "보강", l3: "휴강", l4: "보강" }]);
  assert.deepEqual([titles("영역"), titles("수업종류")], [["영어 3개"], ["예시 집중 4개"]]);
  assert.deepEqual(card({ title: "예시 집중 2개", list: [{ s: 600, title: "예시 집중", sub: "예시 가반", subs: ["예시 가반"] }, { s: 600, title: "예시 나반", sub: "예시 나반", subs: ["예시 나반"] }, { s: 600, title: "회의", sub: "직원 회의" }] }, []).rows.map((x) => x[1]), ["예시 집중 · 예시 가반", "예시 나반", "회의"]);
  assert.deepEqual([groupKeys(true).map(propName), groupKeys(false), tints({ key: "직원/근무일정", view: "근무목록", chips: ["근무"] }).lesson], [["분류", "세부", "담당", "수업구분", "수업종류", "영역"], ["분류", "세부", "담당"], false]);
});
test("블록 색: 메뉴 구성이 처음 값(수업일정 = 띠 시즌 · 바탕 클래스) · 고른 속성의 색 · 그 속성이 없는 일정은 분류 · 세부 · 통합일정은 고정", () => {
  const cell = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { v }])), row = (id, o) => ({ row: id, cells: cell(o) }), O = { of: (k) => (k === "lesson_event_kind" ? [{ v: "정규", c: "파랑" }] : []), off: () => [], edit: () => null }, P = withClasses(O, () => {});
  const got = { "클래스목록": { ok: true, rows: [row("c1", { 이름: "예시 A", 색: "분홍" })] }, "시즌목록": { ok: true, rows: [row("s1", { 이름: "겨울", 색: "보라" })] }, "시간표목록": { ok: true, rows: [row("t1", { 클래스: "예시 A", 클래스id: "c1", 시즌id: "s1" })] },
    "수업목록": { ok: true, rows: [row("l1", { 날짜: "2026-12-24", 클래스: "예시 A", 클래스id: "c1", 시즌id: "s1" }), row("l2", { 날짜: "2026-12-24", 클래스: "예시 A", 클래스id: "c1" })] },
    "통합캘린더": { ok: true, rows: [{ kind: "수업 예정", date: "2026-12-31", title: "예시 A", planned: true, src: { t: "timetables", id: "t1" } }, { kind: "생일", date: "2026-12-24", title: "예시 하나", src: { t: "students", id: "x1" } }] } };
  P.learn(got); const E = events({ view: "수업목록", table: "lessons", chips: ["정규"] }, got, P), p = painter(P, E), of = (id, L) => p(E.find((x) => x.src.id === id), L), m = { key: "수업/수업일정", view: "수업목록", chips: ["정규", "보강", "휴강"], look: { 캘린더: { band: "시즌", fill: "세부" } } }, T = tints(m), W = tints({ key: WHOLE, view: "통합캘린더", chips: ["수업"], look: m.look });
  assert.deepEqual(["l1", "l2", "t1"].map((id) => of(id, T)).concat([of("x1", T)[1]]), [["분홍", "보라"], ["분홍", "회색"], ["분홍", "보라"], "초록"]);
  assert.deepEqual([of("l1", { band: "구분", fill: "시즌" }), of("l1", { band: "", fill: "" })], [["보라", "파랑"], ["회색", "회색"]]); assert.deepEqual([W.keys, W.band, W.fill, of("l1", W)], [[], "분류", "세부", ["분홍", "주황"]]);
  assert.deepEqual([clean(null, ["월간"], "", T), clean({ band: "구분", fill: "없는 것" }, ["월간"], "", T), clean({ band: "시즌" }, ["월간"], "", W)].map((L) => [L.band, L.fill]), [["시즌", "세부"], ["구분", "세부"], ["분류", "세부"]]);
});
test('겹친 수업: 읽히는 칸만 나란히, 넘치면 시작이 같은 것끼리 +n개 · 하나뿐이면 그대로 · 인쇄(cap 없음)는 모두', () => {
  const e = (id, s, t) => ({ id, title: id, from: '2027-01-04', to: '2027-01-04', s, e: t, pri: 0 }), L = split([e('a', 900, 1000), e('b', 900, 1000), e('c', 900, 1000), e('d', 960, 1060), e('f', 1200, 1260)]);
  assert.equal(fold(L), L); assert.deepEqual(fold(L, 3).map((x) => x.e.title).sort(), ['a', 'b', 'c', 'd', 'f']);
  const F = fold(L, 2); assert.deepEqual(F.map((x) => [x.e.title, x.i, x.n, x.top, x.bottom]), [['a', 0, 2, 900, 1000], ['+2개', 1, 2, 900, 960], ['d', 1, 2, 960, 1060], ['f', 0, 1, 1200, 1260]]);
  const M = fold(split([[960, 1050], [960, 1050], [960, 1020], [990, 1080], [1020, 1110]].map(([s, e], i) => ({ id: 'm' + i, title: 'm' + i, s, e })), false), 2).filter((x) => x.i === 1).sort((a, b) => a.top - b.top); M.forEach((x, i) => assert.ok(!M[i + 1] || x.bottom <= M[i + 1].top));   /* 마지막 칸끼리 서로 덮지 않음 */
  assert.equal(F[1].e.id, 'b,c'); assert.equal(F[1].e.list.length, 2);
});
test("일정을 누르면 열 자료는 서버가 정한 것(대표 261225 일정 바로 열기): 저장 전 수업도 저장될 때의 그 수업 · 날짜가 그 자료의 속성이면 까닭과 날짜 · 볼 수 없는 메뉴면 없음", () => {
  const M = Object.fromEntries(["수업/수업일정", "학생/학생 목록", "직원/직원 목록"].map((key) => [key, { key, view: "보기", fields: [{ key: "이름" }] }])), at = (k) => M[k] || null, m = { key: WHOLE, view: "통합캘린더", chips: ["학원", "수업"] };
  const door = (menu, id, why) => ({ door: Object.assign({ menu, id }, why && { why: true }) }), run = (at2) => events(m, { "옵션항목": OPT, "수업목록": rows([{ row: "l1", 이름: null, 날짜: "2026-12-22" }]), "통합캘린더": { ok: true, rows: [all("수업", "timetables", "t1", { planned: true, row: "l9" }), all("수업", "lessons", "l1", door("수업/수업일정", "l1")), all("생일", "students", "s1", door("학생/학생 목록", "s1", true)), all("휴직", "staff_leaves", "v1", { open: true, ...door("직원/직원 목록", "p1", true) }), all("휴원", "enrollment_pauses", "z1", { end: "2026-12-24", ...door("클래스/수강학생", "n1", true) }), all("결제", "cash_entries", "c1")] } }, O).map((e) => { const h = homeOf(m, at2, e); return [e.id === "l9" || e.id === "l1" ? e.id : "", h && [h.key, h.row, h.day, h.why || ""].join(" | ")]; });
  assert.deepEqual(run(at), [["l9", "수업/수업일정 | srv:l9 | 2026-12-22 | "], ["l1", "수업/수업일정 | srv:l1 | 2026-12-22 | "], ["", "학생/학생 목록 | srv:s1 | 2026-12-22 | 생일 · 12월 22일(화)"], ["", "직원/직원 목록 | srv:p1 | 2026-12-22 | 휴직 · 12월 22일(화) ~"], ["", null], ["", null]]);
  assert.equal(homeOf({ key: "운영/운영일정", table: "events", view: "일정목록", fields: [{ key: "제목" }] }, at, { src: { t: "events", id: "e2" }, from: "2026-12-22", to: "2026-12-22" }).row, "srv:e2");   /* 자기 목록에만 있는 줄 */
});
