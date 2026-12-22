import { test } from "node:test";
import assert from "node:assert/strict";
import { openOf } from "./open.mjs";
test("값 옆 ↗: 전화 = 손끝 기기는 걸기 · PC는 복사, 이메일 = 메일 쓰기, URL = 새 탭", () => {
  assert.deepEqual(openOf("전화", "010-0000-0001", true), { href: "tel:01000000001" }); assert.deepEqual(openOf("전화", "010-0000-0001", false), { copy: "010-0000-0001" });
  assert.deepEqual(openOf("이메일", "a+b@example.com"), { href: "mailto:a%2Bb@example.com" }); assert.deepEqual(openOf("URL", "https://example.com"), { href: "https://example.com", tab: true });
});
test("열 것이 없음: 빈 값 · http(s) 가 아닌 옛 값 · 다른 유형", () => {
  for (const [k, v] of [["전화", ""], ["이메일", null], ["URL", "javascript:alert(1)"], ["URL", "example.com"], ["글", "https://example.com"], [undefined, "a"]]) assert.equal(openOf(k, v), null);
});
