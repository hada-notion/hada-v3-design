// 묶어서 적기의 후보 · 저장할 값(menus/mates.js)
import test from "node:test";
import assert from "node:assert/strict";
import { matesOf } from "./mates.js";

const row = (id, c) => ({ row: id, cells: Object.fromEntries(Object.entries(c).map(([k, v]) => [k, { v }])) });
const M = { ask: "묶어서 적기", name: "함께 적을 학생", view: "출석", day: "날짜", label: "학생", same: ["반id", "날짜"], where: { col: "결과", not: ["결석"] }, own: { field: "progress_id", view: "진도", same: "책", mine: ["수강id"], where: { col: "상태", is: ["진행 중"] } }, done: { view: "기록", by: "출석id", id: "진도id" } };
const kid = (id, 반id, 결과 = "") => row(id, { 학생: id, 반id, 날짜: "2026-12-24", 결과, 수강id: "e" + id });
const DB = { 출석: [kid("a", "1"), kid("d", "1", "지각"), kid("c", "1", "결석"), kid("b", "1"), kid("x", "2"), kid("z", "")], 진도: [["pa", "ea", "책1"], ["pb", "eb", "책1"], ["pd", "ed", "책1"], ["qa", "ea", "책2"], ["qb", "eb", "책2"]].map(([id, 수강id, 책]) => row(id, { 수강id, 책, 상태: "진행 중" })), 기록: [row("r", { 출석id: "d", 진도id: "pd" })] };
const open = (id) => matesOf(M, { id, by: "attendance_id", day: "2026-12-24", read: async (v) => ({ ok: true, rows: DB[v] }) });
const names = (m, pick) => m.fields[1].rows((k) => (k === "progress_id" ? pick : "")).map((x) => x.row).join();

test("후보 = 같은 클래스의 다른 학생 · 결석은 빠지고 지각은 남음", async () => { assert.equal(names(await open("a"), ""), "b,d"); });
test("교재를 고르면 그 교재를 하고 아직 안 적은 학생만", async () => { const m = await open("a"); assert.equal(names(m, "pa"), "b"); assert.equal(names(m, "qa"), "b"); });
test("함께 적을 학생이 없거나 클래스가 없으면 묻지 않음", async () => { assert.equal((await open("x")).fields.length, 0); assert.equal((await open("z")).fields.length, 0); });
test("혼자면 한 줄 · 묶으면 학생마다 제 교재로", async () => {
  const m = await open("a"); assert.deepEqual(m.items({ topic: "낱말", mates: "b, d" }), [{ attendance_id: "a", topic: "낱말" }]);
  assert.deepEqual(m.items({ together: "true", mates: "b", progress_id: "pa", unit: "1" }), [{ attendance_id: "a", progress_id: "pa", unit: "1" }, { attendance_id: "b", progress_id: "pb", unit: "1" }]);
});
test("읽지 못하면 null", async () => { assert.equal(await matesOf(M, { id: "a", by: "x", day: "2026-12-24", read: async () => ({ ok: false }) }), null); });
