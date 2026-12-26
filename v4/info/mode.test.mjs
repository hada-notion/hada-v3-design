import test from "node:test";
import assert from "node:assert/strict";
import { MODE } from "./mode.mjs";

test("켜고 끔을 알림 · 모아 둔 값 수 · 저장은 모두 저장하고 읽기 모드로 · 취소는 모두 버림", async () => {
  let n = 0, saved = 0, dropped = 0, left = 2; const off = MODE.watch(() => n++), out = MODE.join({ count: () => left, save: async () => { saved++; left = 0; }, drop: () => { dropped++; left = 0; } });
  MODE.set(true); MODE.set(true); assert.equal(MODE.on(), true); assert.equal(n, 1); assert.equal(MODE.count(), 2);
  await MODE.save(); assert.equal(saved, 1); assert.equal(MODE.on(), false); assert.equal(MODE.count(), 0);
  MODE.set(true); left = 3; MODE.cancel(); assert.equal(dropped, 1); assert.equal(MODE.on(), false);
  out(); off(); assert.equal(MODE.count(), 0);
});
