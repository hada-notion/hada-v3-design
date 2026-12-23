import { test } from "node:test";
import assert from "node:assert/strict";
import { columns } from "./fields.mjs";
import { optionLists } from "../server/options.mjs";
import { tones } from "../cal/source.mjs";

test("상태 = 명세가 준 값 · 색으로 점 + 글자, 못 고쳐도 열어 봄(peek) · 표시가 없는 칸은 그대로", () => {
  const m = { key: "직원/휴가", title: "종류", fields: [{ key: "종류", name: "종류", input: "글" }, { key: "상태", name: "상태", input: "고르기", opts: ["신청", "반려"], tone: ["노랑", "빨강"], dot: true, ro: "자동으로 정해집니다" }, { key: "사유", name: "사유", input: "글" }] }, C = columns(m, {});
  assert.deepEqual(C.상태.opts, [{ v: "신청", t: "신청", c: "노랑", dot: true }, { v: "반려", t: "반려", c: "빨강", dot: true }]); assert.ok(C.상태.ro && C.상태.peek); assert.equal(C.사유.input, "글"); assert.equal(C.사유.peek, undefined);
});
test("일정 세부: 색을 비워 둔 값도 고르기 판과 캘린더가 같은 색", () => {
  const cell = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { v }])), rows = [["직원 회의", "노랑"], ["할일", ""], ["청소", ""]].map(([v, c], i) => ({ row: "o" + i, cells: cell({ 목록: "event_kind_work", 값: v, 순서: String(i), 사용: "true", 색: c }) }));
  const O = optionLists(async () => ({ ok: true })); O.take(rows); const L = O.of("event_kind_work"), of = tones(O, []);
  assert.deepEqual(L.map((x) => x.c), ["노랑", "파랑", "초록"]); L.forEach((x) => assert.equal(of({ top: "업무", sub: x.v }), x.c));
});
