import { test } from "node:test";
import assert from "node:assert/strict";
import { rowValues } from "./row-values.mjs";

const cell = (id, c, v) => ({ v, src: { t: "subjects", id, c } });
const row = (id, name, up, ord, use = "true") => ({ row: id, cells: { 이름: cell(id, "name", name), 순서: cell(id, "ord", String(ord)), 사용: cell(id, "in_use", use), 색: cell(id, "color", null), 영역색: { v: "초록" }, 영역id: { v: up } } });
const P = { view: "과목목록", table: "subjects", up: { col: "영역id", c: "area_id" } };
const make = async (how) => { let D = [row("a", "가", "A", 1), row("b", "나", "A", 2), row("c", "다", "B", 3), row("z", "옛것", "A", 4, "false")]; const sent = [], R = rowValues(async (q) => { sent.push(q); const x = how && how(q); if (x) return x; if (q.op === "slice") return { ok: true, rows: D.map((r) => ({ row: r.row, cells: { ...r.cells } })) }; if (q.op === "create") { const v = q.items[0].values; D = D.concat(row("n", v.name, v.area_id, v.ord)); } return { ok: true }; }, P); await R.load(); sent.length = 0; return { R, sent }; };
const names = (R, up) => R.of(up).map((x) => x.v);

test("위 목록을 고르면 그 아래 값만 · 색이 비면 위의 색 · 사용 중지한 값은 따로", async () => {
  const { R } = await make(); assert.deepEqual(names(R, "A"), ["가", "나"]); assert.deepEqual(names(R), ["가", "나", "다"]); assert.equal(R.of("A")[0].c, "초록"); assert.deepEqual(R.off("A").map((x) => x.v), ["옛것"]);
});
test("추가는 고른 위 목록 아래로 맨 뒤에 · 사용 중지한 이름이면 다시 켬 · 다른 곳에 있는 이름은 까닭을 줌", async () => {
  const { R, sent } = await make(); let told = 0; const E = R.edit("A", () => told++), p = E.add("새것"); assert.deepEqual(names(R, "A"), ["가", "나", "새것"]); assert.ok((await p).ok);
  assert.deepEqual(sent[0].items, [{ t: "subjects", values: { name: "새것", ord: "5", area_id: "A" } }]); assert.ok((await E.add("옛것")).ok); assert.equal(sent.at(-1).items[0].value, "true"); assert.equal(told, 2); assert.match((await E.add("다")).why, /이미/);
});
test("이름 · 사용 중지는 바로 바뀌고 거절이면 서버 값으로 · 삭제는 표 이름과 함께", async () => {
  const { R, sent } = await make((q) => (q.op === "edits" ? { ok: false, why: "안 됨" } : null)), E = R.edit("A", () => {}), p = E.name("가", "가나"); assert.deepEqual(names(R, "A"), ["가나", "나"]); assert.equal((await p).ok, false); assert.deepEqual(names(R, "A"), ["가", "나"]);
  await E.check("나"); assert.deepEqual(sent.at(-1), { op: "dropOption", t: "subjects", id: "b", check: true }); const gone = E.remove("나"); assert.deepEqual(names(R, "A"), ["가"]); await gone; assert.deepEqual(sent.find((q) => q.op === "dropOption" && !q.check), { op: "dropOption", t: "subjects", id: "b" });
});
test("고칠 권한이 없으면 null · 줄이 하나도 없으면 추가만 열어 둠", async () => {
  const R = rowValues(async () => ({ ok: true, rows: [] }), P); await R.load(); assert.equal(R.edit("A", () => {}), null); assert.ok(R.edit("A", () => {}, true).add);
});
