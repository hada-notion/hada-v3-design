import test from 'node:test'; import assert from 'node:assert/strict';
import { cond, condOf } from './cond.mjs';
const get = (o) => (k) => o[k];
test('has: 값이 있음 · 비어 있음(없는 열도 빈 것)', () => { const y = cond({ col: '가', has: true }), n = cond({ col: '가', has: false }); assert.deepEqual([{ 가: 'x' }, { 가: '' }, {}, { 가: null }].map((o) => [y(get(o)), n(get(o))]), [[true, false], [false, true], [false, true], [false, true]]); });
test('condOf: 없으면 늘 맞음 · { 열: [값] } · 조건 목록은 모두', () => {
  assert.equal(condOf(null)(get({})), true); assert.deepEqual(['할증', '할인', ''].map((v) => condOf({ kind: ['할증'] })(get({ kind: v }))), [true, false, false]);
  const both = condOf([{ col: '구분', is: ['교습비'] }, { col: '사용', is: ['true'] }]); assert.deepEqual([both(get({ 구분: '교습비', 사용: 'true' })), both(get({ 구분: '교습비', 사용: 'false' }))], [true, false]);
});
test('from · to: 그 사이의 날(양 끝 포함) · 점으로 적은 날도 · 빈 값은 아님', () => {
  const m = cond({ col: '날', from: '2026-12-01', to: '2026-12-31' }); assert.deepEqual(['2026.12.01', '2026-12-31', '2026.11.30', '2027-01-01', ''].map((날) => m(get({ 날 }))), [true, true, false, false, false]);
});
test('soon: 오늘부터 n일 안(양 끝 포함) · over: 다른 열보다 큰 수(빈 값은 아님)', () => {
  const m = cond({ col: '날', soon: 14 }, '2026-12-23'); assert.deepEqual(['2026.12.23', '2027-01-06', '2027-01-07', '2026-12-22', ''].map((날) => m(get({ 날 }))), [true, true, false, false, false]);
  const o = cond({ col: '가', over: '나' }); assert.deepEqual([['12', '10'], ['10', '10'], ['1,200', '300'], ['5', ''], ['', '3']].map(([가, 나]) => o(get({ 가, 나 }))), [true, false, true, false, false]);
});
test('any: 하나라도 맞으면 맞음(정리 필요 = 과목 · 분량 · 단위 중 빈 것)', () => {
  const m = condOf({ any: [{ col: '과목', has: false }, { col: '분량', has: false }] }); assert.deepEqual([['수학', '12'], ['', '12'], ['수학', ''], ['', '']].map(([과목, 분량]) => m(get({ 과목, 분량 }))), [false, true, true, true]);
});
