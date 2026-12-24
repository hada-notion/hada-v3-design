import test from 'node:test';
import assert from 'node:assert/strict';
import { once, together } from './once.mjs';
test('그리는 동안은 한 번만 만들고, 끝나면(오류로 끝나도) 잊음 · 밖에서는 늘 새로', () => {
  let n = 0; const A = {}, B = {}, get = (h = A) => once(h, 'k', () => ++n);
  assert.deepEqual([get(), get()], [1, 2]); assert.deepEqual(together(() => [get(), together(get), get(B), get()]), [3, 3, 4, 3]); assert.equal(get(), 5);
  assert.throws(() => together(() => { get(); throw new Error('x'); })); assert.equal(get(), 7);
});
