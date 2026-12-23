import { test } from "node:test";
import assert from "node:assert/strict";
import { states } from "./states.mjs";
import { columns } from "./fields.mjs";
import { optionLists } from "../server/options.mjs";
import { tones } from "../cal/source.mjs";

test("상태 색은 한 곳: 같은 뜻 = 같은 색 · 글로 온 칸도 점 + 글자 · 모르는 칸은 그대로", () => {
  assert.equal(states("없는 메뉴", "상태"), null); assert.deepEqual(states("수업/출결", "결과").map((x) => [x.v, x.c, x.dot]), [["출석", "초록", true], ["지각", "주황", true], ["결석", "빨강", true]]);
  const m = { key: "직원/휴가", title: "종류", fields: [{ key: "종류", name: "종류", input: "글" }, { key: "상태", name: "상태", input: "글", ro: "자동으로 정해집니다" }, { key: "사유", name: "사유", input: "글" }] }, C = columns(m, {});
  assert.equal(C.상태.input, "고르기"); assert.equal(C.상태.opts.find((x) => x.v === "반려").c, "빨강"); assert.ok(C.상태.ro); assert.equal(C.사유.input, "글");
});
test("일정 세부: 색을 비워 둔 값도 고르기 판과 캘린더가 같은 색", () => {
  const cell = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { v }])), rows = [["직원 회의", "노랑"], ["할일", ""], ["청소", ""]].map(([v, c], i) => ({ row: "o" + i, cells: cell({ 목록: "event_kind_work", 값: v, 순서: String(i), 사용: "true", 색: c }) }));
  const O = optionLists(async () => ({ ok: true })); O.take(rows); const L = O.of("event_kind_work"), of = tones({ "옵션항목": { ok: true, rows } }, []);
  assert.deepEqual(L.map((x) => x.c), ["노랑", "파랑", "초록"]); L.forEach((x) => assert.equal(of({ top: "업무", sub: x.v }), x.c));
});
