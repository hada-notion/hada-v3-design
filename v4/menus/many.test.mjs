// 많이 고르기의 계산 — 시간표의 학생(묶음 있음)과 다른 자료(묶음 없음)를 같은 함수로
import assert from "node:assert/strict"; import { test } from "node:test"; import { adds, apply, cells, edits, picked, pool, regrow, took } from "./many.mjs";
const at = (x, k) => String(x[k] ?? ""), face = (view, x) => ({ c: x.색 || "", mark: view });
const BLOCK = { name: "학생", unit: "명", from: { view: "수강목록", id: "수강id", name: "학생", end: "끝", tag: { 시간없음: "시간 없음" } }, group: { by: "클래스id", view: "클래스목록", name: "클래스" } };
const E = [["e1", "예시 하나", "c1"], ["e2", "예시 둘", "c1", "", "true"], ["e3", "예시 하나", "c2"], ["e4", "예시 넷", "c1", "2026-12-01"], ["e9", "예시 아홉", "c9"]].map(([수강id, 학생, 클래스id, 끝, 시간없음]) => ({ 수강id, 학생, 클래스id, 끝, 시간없음 }));
const groups = () => new Map([["c1", { v: "c1", t: "예시 수학 A", c: "초록", mark: "ㄱ" }], ["c2", { v: "c2", t: "예시 영어 B", c: "파랑", mark: "ㄴ" }]]);
const block = (on, more) => ({ groups: groups(), list: pool(BLOCK, E, { groups: groups(), at, day: "2026-12-24", branch: "b1", face }), on: new Set(on), seen: new Set(on), ...more });
test("고를 것 = 그 관 묶음의 것 · 끝난 것은 빠짐 / 처음에는 고른 것만", () => {
  const R = block(["e1"]); assert.deepEqual(R.list.map((x) => x.k), ["e1", "e2", "e3"]); assert.deepEqual(cells(R).map((c) => [c.k, c.g, c.all, c.state]), [["e1", "c1", 2, "체크"]]);
});
test("찾기: 묶음(남은 수) 다음 하나씩, 이름이 같으면 묶음의 색 · 이름으로 가름", () => {
  const R = block(["e1"]), L = adds(BLOCK, R, cells(R)); assert.deepEqual(L.map((x) => [x.v, x.group, x.meta, x.c]), [["c1", "클래스", "1명", "초록"], ["c2", "클래스", "1명", "파랑"], ["e2", "학생", "예시 수학 A", "초록"], ["e3", "학생", "예시 영어 B", "파랑"]]);
});
test("묶음을 고르면 그 묶음 모두 · 켠 것과 끈 것은 그대로 · 끈 것은 빈 칸으로 남음", () => {
  const R = block(["e3"], { own: new Set(["c2"]) }); let D = apply(cells(R), [{ k: "e3", v: "" }]); const ks = took(R, "c1"); D = regrow(R, D); assert.deepEqual(D.map((c) => [c.k, c.state]), [["e3", ""], ["e2", ""], ["e1", ""]]);
  D = apply(D, edits(D, ks)); assert.deepEqual(picked(D).sort(), ["e1", "e2"]); assert.equal(D.find((c) => c.k === "e2").name, "예시 둘 · 시간 없음");
});
test("묶음 없는 다른 자료: 관으로 거르고 · 자기 표지 · 머리 없이 한 줄씩", () => {
  const P = { name: "받는 학생", unit: "명", from: { view: "학생목록", id: "학생id", name: "이름", branch: "관ids" } }, S = [{ 학생id: "s1", 이름: "예시 둘", 관ids: "{b1,b2}" }, { 학생id: "s2", 이름: "예시 하나", 관ids: "{b2}" }, { 학생id: "s3", 이름: "예시 셋", 관ids: "{b1}", 색: "주황" }];
  const R = { groups: new Map(), list: pool(P, S, { groups: new Map(), at, day: "2026-12-24", branch: "b1", face }), on: new Set(["s1"]), seen: new Set(["s1"]) }, D = cells(R);
  assert.deepEqual(D.map((c) => [c.k, "g" in c]), [["s1", false]]); assert.deepEqual(adds(P, R, D), [{ v: "s3", t: "예시 셋", c: "주황", mark: "학생목록", group: "받는 학생", meta: "" }]); assert.deepEqual(took(R, "s3"), ["s3"]); assert.equal(regrow(R, D).length, 2);
});
