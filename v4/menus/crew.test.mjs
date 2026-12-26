// 수업에서 여럿에게 한 번에 적기(crew.js) — 교재를 고르면 그 교재를 쓰는 학생이 모두 나오고, 저장할 값은 저마다 제 진도로
import test from "node:test";
import assert from "node:assert/strict";
import { crewOf } from "./crew.js";

const row = (id, cells) => ({ row: id, cells: Object.fromEntries(Object.entries(cells).map(([k, v]) => [k, { v }])) });
const C = { name: "학생", view: "출석목록", day: "날짜", label: "학생", of: "수업id", to: "attendance_id", where: { col: "결과", not: ["결석"] },
  own: { field: "progress_id", view: "진도목록", same: "라이브러리id", mine: ["수강id", "학생id"], where: { col: "진행상태", is: ["진행 중", "다음"] } }, done: { view: "학습기록목록", by: "출석id", id: "진도id" } };
const DB = {
  출석목록: [row("a1", { 학생: "가람", 수강id: "e1", 수업id: "L", 결과: "출석" }), row("a2", { 학생: "누리", 수강id: "e2", 수업id: "L", 결과: "" }), row("a3", { 학생: "다온", 수강id: "e3", 수업id: "L", 결과: "결석" }), row("a4", { 학생: "라온", 수강id: "e4", 수업id: "X", 결과: "출석" })],
  진도목록: [row("p1", { 수강id: "e1", 라이브러리id: "k1", 진행상태: "진행 중" }), row("p2", { 수강id: "e2", 라이브러리id: "k1", 진행상태: "다음" }), row("p3", { 수강id: "e2", 라이브러리id: "k2", 진행상태: "다음" }), row("p4", { 수강id: "e4", 라이브러리id: "k9", 진행상태: "진행 중" }), row("p5", { 수강id: "e3", 라이브러리id: "k1", 진행상태: "진행 중" })],
  학습기록목록: [],
};
const read = (db) => (view) => Promise.resolve({ ok: true, rows: db[view] });

test("교재를 안 고르면 결석 아닌 이 수업 학생 모두 · 고르면 그 교재를 쓰는 학생만", async () => {
  const M = await crewOf(C, { id: "L", day: "2026-12-07", read: read(DB) }), rows = M.fields[0].rows;
  assert.deepEqual(rows(() => "").map((x) => x.row), ["a1", "a2"]);
  assert.deepEqual(rows(() => "p3").map((x) => x.row), ["a2"]);
  assert.equal(M.after, "progress_id");
});
test("고를 교재 = 이 수업 학생들의 것, 같은 교재는 하나만", async () => {
  const M = await crewOf(C, { id: "L", day: "2026-12-07", read: read(DB) });
  assert.deepEqual(M.out.sort(), ["p2", "p4", "p5"]);
});
test("저장할 값 = 고른 학생마다 한 줄, 저마다 제 진도로", async () => {
  const M = await crewOf(C, { id: "L", day: "2026-12-07", read: read(DB) });
  assert.deepEqual(M.items({ crew: "a1, a2", progress_id: "p1", range: "1~3" }), [{ attendance_id: "a1", progress_id: "p1", range: "1~3" }, { attendance_id: "a2", progress_id: "p2", range: "1~3" }]);
  assert.deepEqual(M.items({ crew: "a2", topic: "복습" }), [{ attendance_id: "a2", topic: "복습" }]);
});
test("이미 적은 학생은 빠짐 · 못 읽으면 null", async () => {
  const M = await crewOf(C, { id: "L", day: "2026-12-07", read: read(Object.assign({}, DB, { 학습기록목록: [row("r1", { 출석id: "a1", 진도id: "p1" })] })) });
  assert.deepEqual(M.fields[0].rows(() => "p1").map((x) => x.row), ["a2"]);
  assert.equal(await crewOf(C, { id: "L", day: "2026-12-07", read: () => Promise.resolve({ ok: false }) }), null);
});
test("지난 기록: 그 학생의 가장 가까운 앞 기록 한 줄 · 교재를 골랐으면 그 교재 것만 · 없으면 빈 글", async () => {
  const L = Object.assign({}, C, { last: { view: "지난", days: 60, who: "수강id", same: "라이브러리id", day: "날짜", show: ["범위", "주제"] } });
  const db = Object.assign({}, DB, { 지난: [row("r1", { 수강id: "e1", 라이브러리id: "k1", 날짜: "2026-12-01", 범위: "10~12쪽" }), row("r2", { 수강id: "e1", 라이브러리id: "k7", 날짜: "2026.12.05", 주제: "모의고사" }), row("r3", { 수강id: "e9", 라이브러리id: "k1", 날짜: "2026-12-06", 범위: "1쪽" })] });
  const M = await crewOf(L, { id: "L", day: "2026-12-07", read: read(db) }), tail = M.fields[0].tail;
  assert.equal(tail("a1", () => ""), "지난 12/5 모의고사");
  assert.equal(tail("a1", () => "p1"), "지난 12/1 10~12쪽");
  assert.equal(tail("a2", () => ""), "");
});
