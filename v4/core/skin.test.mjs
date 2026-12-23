import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { contrast, skinOf } from './skin.mjs';
const SKIN = createRequire(import.meta.url)('../../tools/parts/values/skin-lib.js'), h = (x) => '#' + x, B = { 강조: h('2F4FA8'), 진함: h('2349A3'), 중간: h('8DABE8'), 연함: h('E1EAFB') };
test('학원 색: 이전 셈과 같은 묶음 · 기본 색은 그대로 · 늘 읽히는 대비', () => {
  for (const x of ['2F4FA8', '1F6B3A', 'B3261E', 'FFD700', '00FFAA', '000000', 'FFFFFF', '808080'].map(h)) {
    const a = skinOf(x, '', B), b = SKIN.make(x); ['강조', '연한바탕', '누름', '진함', '중간'].forEach((k) => assert.equal(a[k], b[k], x + ' ' + k));
    assert.ok(contrast(h('FFFFFF'), a.강조) >= 4.5 && contrast(a.강조, a.연한바탕) >= 4.5, x); assert.equal(a.was, a.강조 === x ? '' : x);
  }
  const d = skinOf(B.강조, '', B); assert.deepEqual([d.강조, d.진함, d.중간, d.was], [B.강조, B.진함, B.중간, '']);
  assert.equal(skinOf(h('1F6B3A'), h('DDEFE1'), B).연한바탕, h('DDEFE1'));
});
