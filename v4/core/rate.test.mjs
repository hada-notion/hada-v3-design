import test from "node:test";
import assert from "node:assert/strict";
import { rateParts, rateTone } from "./rate.mjs";

test("구간: 90 이상 파랑 · 80대 초록 · 70대 노랑 · 60대 주황 · 60 미만 빨강", () => {
  assert.deepEqual([100, 90, 89, 80, 79, 70, 69, 60, 59, 0].map(rateTone), ["파랑", "파랑", "초록", "초록", "노랑", "노랑", "주황", "주황", "빨강", "빨강"]);
});
test("조각마다 첫 숫자로 색 · 숫자 없는 조각은 색 없음", () => {
  assert.deepEqual(rateParts("출석 75% · 과제 50% · 평균 82점"), [{ t: "출석 75%", c: "노랑" }, { t: "과제 50%", c: "빨강" }, { t: "평균 82점", c: "초록" }]);
  assert.deepEqual(rateParts("체크 전"), [{ t: "체크 전", c: "없음" }]);
  assert.deepEqual(rateParts(""), []);
});
