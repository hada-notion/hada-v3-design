import { test } from 'node:test';
import assert from 'node:assert/strict';
import { start, move, zoom, box, out, MAX } from './crop.mjs';
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' ≠ ' + b);
test('처음 = 가운데에 꽉 참 · 틀에 빈 곳이 생기지 않게 끎', () => {
  const s = start(600, 800); near(s.x, 0); near(s.y, (1 - 800 / 600) / 2); near(move(s, 0.5, 9).x, 0); near(move(s, 0, 9).y, 0); near(move(s, 0, -9).y, 1 - 800 / 600);
});
test('크기는 틀 가운데를 붙잡고 바뀜 · 한도 안에서만', () => {
  const s = start(500, 500), z = zoom(s, 2); near(z.x, -0.5); near(z.y, -0.5); assert.equal(zoom(s, 99).k, MAX); assert.equal(zoom(s, 0.1).k, 1); near(zoom(z, 1).x, 0);
});
test('로고(whole)는 그림이 다 들어올 때까지 줄어들고 가운데에 놓임', () => {
  const s = zoom(start(400, 200, true), 0), b = box(s); assert.equal(s.k, 0.5); near(b.w, 1); near(b.x, 0); near(b.h, 0.5); near(b.y, 0.25); near(move(s, 1, 1).y, 0.25);
});
test('잘라 낸 크기 = 원래 점보다 키우지 않음 · 한도 800', () => { assert.equal(out(start(300, 400), 800), 300); assert.equal(out(zoom(start(300, 400), 2), 800), 150); assert.equal(out(start(3000, 4000), 800), 800); });
