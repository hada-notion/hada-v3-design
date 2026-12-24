import test from "node:test";
import assert from "node:assert/strict";
import { spots } from "./spots.mjs";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function fake(alive = () => true) { const F = { R: {}, sent: [], gone: [], n: 0 }; F.S = spots((t, see, hear) => { F.R[t] = hear; return { send: (v) => F.sent.push([t, v]), stop: () => F.gone.push(t) }; }, () => F.n++, alive); return F; }
test("들어가면 묻고 · 물은 사람에게 내 칸을 알림 · 줄마다 · 열마다", () => {
  const F = fake(); F.S.enter("a", "가"); F.R.a(null); assert.deepEqual(F.sent.pop()[1], { name: "가", row: null, ask: true });
  F.R.a({ by: "k1", name: "나", row: "r1", col: "학교", edit: true }); F.R.a({ by: "k2", name: "다", row: "r1", col: "학교" }); assert.deepEqual(F.S.of("r1", "학교"), [{ name: "나", edit: true }, { name: "다", edit: false }]); assert.deepEqual(F.S.of("r1", "학년"), []);
  F.R.a({ by: "k1", name: "나", row: "r2", col: "학교" }); F.R.a({ by: "k2", name: "다", row: null }); assert.deepEqual(F.S.of("r1", "학교"), []); assert.equal(F.S.of("r2", "학교").length, 1);
});
test("빨리 옮기면 마지막 칸만 · 같은 칸은 다시 알리지 않음", async () => {
  const F = fake(); F.S.enter("a", "가"); for (let i = 0; i < 9; i++) F.S.at({ row: "r" + i, col: "c", edit: false }); await wait(20); for (let i = 0; i < 9; i++) F.S.at({ row: "q" + i, col: "c", edit: false }); await wait(350); F.S.at({ row: "q8", col: "c", edit: false }); await wait(350);
  assert.deepEqual(F.sent.map((x) => x[1].row), ["r8", "q8"]); F.R.a({ by: "k", name: "나", row: null, ask: true }); assert.equal(F.sent.pop()[1].row, "q8");
});
test("표를 옮기면 나간다고 알리고 앞 표의 것은 버림 · 접속이 끊긴 사람은 안 보임", async () => {
  let on = true; const F = fake(() => on); F.S.enter("a", "가"); F.S.at({ row: "r", col: "c", edit: false }); await wait(20); const old = F.R.a; F.S.enter("b", "가"); assert.deepEqual(F.sent.pop(), ["a", { name: "가", row: null }]); assert.deepEqual(F.gone, ["a"]);
  old({ by: "k", name: "나", row: "r", col: "c" }); assert.deepEqual(F.S.of("r", "c"), []); F.R.b({ by: "k", name: "나", row: "r", col: "c" }); assert.equal(F.S.of("r", "c").length, 1); on = false; assert.equal(F.S.of("r", "c").length, 0); F.S.enter(""); F.S.at({ row: "r", col: "c" }); await wait(20); assert.equal(F.sent.length, 1);
});
