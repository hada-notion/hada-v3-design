// 추가 창의 구분(kinds.mjs) — 구분마다 제 칸만 보이고, 저장할 값은 그 구분의 표에 맞게
import test from "node:test";
import assert from "node:assert/strict";
import { condOf } from "../core/cond.mjs";
import { kindsOf } from "./kinds.mjs";

const K = { key: "kind_of", name: "구분", first: "학습", of: { 과제: { t: "homeworks", by: "lesson_id", fields: [{ key: "title", name: "과제", need: true }, { key: "range", name: "범위" }] }, 테스트: { t: "tests", by: "lesson_id", fields: [{ key: "name", name: "테스트명" }] } } };
const base = [{ key: "progress_id", name: "교재" }, { key: "range", name: "범위", when: { col: "progress_id", has: true } }];

test("맨 위에 구분 칸 · 처음 값은 처음 구분", () => {
  const F = kindsOf(K).fields(base);
  assert.deepEqual([F[0].key, F[0].opts, F[0].start], ["kind_of", ["학습", "과제", "테스트"], { is: "학습" }]);
  assert.deepEqual(F.map((f) => f.key), ["kind_of", "progress_id", "range", "과제__title", "과제__range", "테스트__name"]);
});
test("구분마다 제 칸만 보임 · 원래 조건은 그대로", () => {
  const F = kindsOf(K).fields(base), seen = (V) => F.filter((f) => condOf(f.when)((k) => V[k] || "")).map((f) => f.key);
  assert.deepEqual(seen({ kind_of: "학습" }), ["kind_of", "progress_id"]);
  assert.deepEqual(seen({ kind_of: "학습", progress_id: "p1" }), ["kind_of", "progress_id", "range"]);
  assert.deepEqual(seen({ kind_of: "과제" }), ["kind_of", "과제__title", "과제__range"]);
});
test("own 이 있는 구분은 주인 줄에 그 값이 있을 때만 · 남은 구분이 없으면 구분 칸도 없음", () => {
  const K2 = { key: "kind_of", name: "구분", first: "새 기록", of: { "놓친 기록": { own: "놓친수업id", t: "learning_records", by: "attendance_id", fields: [{ key: "set_id", name: "놓친 기록" }] } } };
  assert.deepEqual(kindsOf(K2, () => false).fields(base).map((f) => f.key), ["progress_id", "range"]);
  assert.deepEqual(kindsOf(K2, () => true).fields(base).map((f) => f.key), ["kind_of", "progress_id", "range", "놓친 기록__set_id"]);
  assert.deepEqual(kindsOf(K2, () => false).pick({ content: "x" }), { v: { content: "x" } });
});
test("저장할 값 = 그 구분의 칸 이름으로 · 처음 구분은 구분 칸만 뺌", () => {
  const P = kindsOf(K);
  assert.deepEqual(P.pick({ kind_of: "과제", 과제__title: "워크북", 과제__range: "1~2" }), { kind: K.of.과제, v: { title: "워크북", range: "1~2" } });
  assert.deepEqual(P.pick({ kind_of: "학습", crew: "a1", content: "x" }), { v: { crew: "a1", content: "x" } });
});
