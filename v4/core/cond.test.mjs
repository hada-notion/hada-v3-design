import test from 'node:test'; import assert from 'node:assert/strict';
import { cond, condOf } from './cond.mjs';
const get = (o) => (k) => o[k];
test('has: 값이 있음 · 비어 있음(없는 열도 빈 것)', () => { const y = cond({ col: '가', has: true }), n = cond({ col: '가', has: false }); assert.deepEqual([{ 가: 'x' }, { 가: '' }, {}, { 가: null }].map((o) => [y(get(o)), n(get(o))]), [[true, false], [false, true], [false, true], [false, true]]); });
test('condOf: 없으면 늘 맞음 · { 열: [값] } · 조건 목록은 모두', () => {
  assert.equal(condOf(null)(get({})), true); assert.deepEqual(['할증', '할인', ''].map((v) => condOf({ kind: ['할증'] })(get({ kind: v }))), [true, false, false]);
  const both = condOf([{ col: '구분', is: ['교습비'] }, { col: '사용', is: ['true'] }]); assert.deepEqual([both(get({ 구분: '교습비', 사용: 'true' })), both(get({ 구분: '교습비', 사용: 'false' }))], [true, false]);
});
