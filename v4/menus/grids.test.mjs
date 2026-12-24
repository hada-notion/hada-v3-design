import { test } from "node:test";
import assert from "node:assert/strict";
test("출석부: 이름이 같은 다른 학생은 줄도 합계도 따로 · 이름 옆에 학년 · 하나뿐이면 이름만", async () => {
  const old = globalThis.document; globalThis.document = { createElement: () => ({}), head: { appendChild() {} } };
  const { GRIDS } = await import("./grids.js"), R = [["s1", "예시 하나", "초3", "2026-12-01", "출석"], ["s1", "예시 하나", "초3", "2026-12-02", "결석"], ["s2", "예시 하나", "초6", "2026-12-01", "출석"], ["s3", "예시 둘", "초6", "2026-12-01", "출석"]].map(([학생id, 학생, 학년, 날짜, 결과]) => ({ 학생id, 학생, 학년, 날짜, 결과, 수업: "수학" }));
  const at = (r, k) => r[k] || "", draw = (L) => GRIDS["출석부"]({ val: at, id: at, opts: () => ["출석", "결석"], tone: () => ["", "", ""] })(L), rows = (html) => [...html.split("<tbody>")[1].matchAll(/<tr><th scope="row"[^>]*>(.*?)<\/th>(.*?)<\/tr>/g)].map((x) => [x[1].replace(/<[^>]+>/g, ""), [...x[2].matchAll(/<td[^>]*>(.*?)<\/td>/g)].slice(-2).map((y) => y[1].replace(/<[^>]+>/g, ""))]);
  assert.deepEqual(rows(draw(R)).slice(0, 3), [["예시 둘", ["1", ""]], ["예시 하나 · 초3", ["1", "1"]], ["예시 하나 · 초6", ["1", ""]]]);
  assert.deepEqual(rows(draw(R.map((r) => Object.assign({}, r, { 학생id: "" })))).slice(0, 2).map((x) => x[0]), ["예시 둘", "예시 하나"]);   /* id를 안 주는 서버면 이름으로 */
  /* 클래스마다 한 부(대표 261225) · 칸은 아이콘 또는 첫 글자 · 아이콘 없음으로 둔 값은 글자 */
  const G = GRIDS["출석부"]({ val: at, id: at, opts: () => ["출석", "결석"], tone: () => ["", "", ""] }), two = R.concat([{ 학생id: "s1", 학생: "예시 하나", 날짜: "2026-12-03", 결과: "출석", 수업: "영어", 클래스id: "c2" }, { 학생id: "s1", 학생: "예시 하나", 날짜: "2026-12-04", 결과: "출석", 수업: "영어", 클래스id: "c3" }, { 학생id: "s2", 학생: "예시 하나", 날짜: "2026-12-04", 결과: "", 수업: "" }]), P = G.parts(two, { icon: true, icons: { "출석": "check", "결석": null } });
  assert.deepEqual(P.map((x) => [x.t, x.s, [...x.html.matchAll(/<th class="x/g)].length]), [["수학", "학생 3명", 2], ["영어", "학생 1명", 1], ["영어", "학생 1명", 1], ["클래스 없음", "학생 1명", 1]]);
  assert.ok(/<svg/.test(P[0].html) && />결<\/span>/.test(P[0].html) && !/>출<\/span>/.test(P[0].html)); assert.ok(!/cr-m[^>]*><svg/.test(G.parts(two, { icon: false, icons: { "출석": "check" } })[0].html)); assert.equal(G([]), "");
  globalThis.document = old;
});
