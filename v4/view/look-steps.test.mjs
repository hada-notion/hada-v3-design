import assert from "node:assert/strict";
import test from "node:test";
import { differ, join, opening, typing, word } from "./look-steps.mjs";
const f = (...rules) => ({ any: false, rules });
test("달라진 도구의 이름", () => { assert.deepEqual(differ({ filter: "a", sort: "b" }, { filter: "a", sort: "c" }), ["sort"]); assert.equal(word(["filter", "layout"]), "필터 · 레이아웃"); });
test("같은 조건에 글자를 이어 치면 한 걸음 · 조건이 다르거나 고른 값이면 따로", () => {
  assert.equal(typing(f(["이름", "has", "김"]), f(["이름", "has", "김도"])), true);
  assert.equal(typing(f(["이름", "has", "김"]), f(["이름", "not", "김"])), false);
  assert.equal(typing(f(["영역", "is", ["영어"]]), f(["영역", "is", ["수학"]])), false);
  assert.equal(typing(f(), f(["이름", "has", "김"])), false);
});
test("빈 조건을 더하고 글을 침 = 한 걸음 — 앞서 친 조건과는 따로", () => {
  const a = f(["이름", "has", "김"]), b = f(["이름", "has", "김"], ["학교", "has", ""]); assert.equal(opening(a, b), true); assert.equal(opening(f(), f(["영역", "is", ["영어"]])), false); assert.equal(opening(b, b), false);
  const L = []; join(L, { was: 1, now: 2 }, "글"); join(L, { was: 2, now: 3 }, "글", true); join(L, { was: 3, now: 4 }, "글"); assert.deepEqual(L.map((x) => [x[0].look.was, x[0].look.now]), [[1, 2], [2, 4]]);
});
test("이어 친 것만 앞 걸음에 합침 — 사이에 값을 고쳤으면 새 걸음", () => {
  const L = []; join(L, { was: 1, now: 2 }, "이름"); join(L, { was: 2, now: 3 }, "이름"); assert.deepEqual(L, [[{ look: { on: "이름", was: 1, now: 3 } }]]);
  L.push([{ row: "a", col: "b" }]); join(L, { was: 3, now: 4 }, "이름"); join(L, { was: 4, now: 5 }, ""); join(L, { was: 5, now: 6 }, ""); assert.equal(L.length, 5);
});
