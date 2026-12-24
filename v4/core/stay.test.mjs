import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stays } from './stay.mjs';

test('처음 연 줄은 바로 · 같은 때 연 여럿도 바로 · 빠르게 옮겨 다니면 멈춘 줄만', () => {
  let t = 1000, Q = []; const L = [], run = (n) => { t = n; const A = Q.filter((x) => x.at <= t); Q = Q.filter((x) => x.at > t); A.forEach((x) => x.f()); };
  const stay = stays(() => t, (f, ms) => { const x = { f, at: t + ms }; Q.push(x); return x; }, (x) => { Q = Q.filter((y) => y !== x); });
  stay(() => L.push('가1')); stay(() => L.push('가2')); assert.deepEqual(L, ['가1', '가2']); run(1000);
  run(1100); const off = stay(() => L.push('나')); run(1100); run(1200); off(); stay(() => L.push('다')); run(1200); assert.equal(L.length, 2); run(1400); assert.deepEqual(L.slice(2), ['다']);
  run(1700); stay(() => L.push('라')); assert.equal(L.at(-1), '라');
});
