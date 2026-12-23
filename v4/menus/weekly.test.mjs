import assert from 'node:assert/strict'; import { test } from 'node:test'; import { carried, daysOn, weekly } from './weekly.mjs';
const W = { period: ['적용시작', '적용끝'], twin: 'b', filters: ['시즌', '강사', { name: '수강학생', view: '블록학생', row: '시간표id', by: '학생id' }] }, F = { 시즌: { name: '시즌', pick: '시즌목록' }, 강사: { name: '강사', pick: '직원목록' } };
const DB = { 시즌목록: [{ 이름: '겨울', 시작: '2026-12-21', 끝: '2027-01-31' }, { 이름: '봄', 시작: '2027-03-02', 끝: '2027-06-30' }], 블록학생: [{ 학생: '예시 하나', 학생id: 's2', 시간표id: 't3', 연결시작: '2026-12-01', 연결끝: '' }, { 학생: '예시 하나', 학생id: 's1', 시간표id: 't1', 연결시작: '2026-12-01', 연결끝: '' }, { 학생: '예시 하나', 학생id: 's1', 시간표id: 't2', 연결시작: '2027-01-04', 연결끝: '' }] };
const wk = { from: '2026-12-21', to: '2026-12-27' }, h = { val: (r, k) => r[k] || '', id: (r) => r.id, at: (x, k) => x[k] || '', all: (v) => DB[v] || [], opts: () => [], field: (k) => F[k], week: () => wk, today: () => '2026-12-23' }, X = weekly(W, h);
test('그 주에 걸친 줄만 — 주 중간의 시작 · 끝은 그 요일의 날짜로', () => {
  const hit = X.test({}), row = (요일, 적용시작, 적용끝) => ({ 요일, 적용시작, 적용끝 });
  assert.deepEqual([row('월', '2026-12-23'), row('수', '2026-12-23'), row('금', '', '2026.12.24'), row('목', '', '2026.12.24'), row('월', '2027-01-04'), row('', '2026-12-27')].map(hit), [false, true, false, true, false, true]);
});
test('시즌: 저절로 = 그 주의 시즌과 시즌이 빈 줄 · 고르면 그 시즌만, 시즌 첫 주로', () => {
  const L = [{ 요일: '월' }, { 요일: '월', 시즌: '겨울' }, { 요일: '월', 시즌: '봄' }]; assert.deepEqual(X.chips[0].auto(), ['겨울']);
  assert.deepEqual(L.map(X.test({})), [true, true, false]); assert.deepEqual(L.map(X.test({ 시즌: ['봄'] })), [false, false, true]); assert.equal(X.chips[0].day(['봄']), '2027-03-02');
});
test('수강학생: 그 주에 이어진 시간표만 · 이름이 같은 다른 학생은 섞이지 않음', () => { assert.deepEqual([{ id: 't1' }, { id: 't2' }, { id: 't3' }].map(X.test({ 수강학생: ['s1'] })), [true, false, false]); assert.deepEqual(X.chips[2].opts().map((x) => [x.v, x.t]), [['s2', '예시 하나'], ['s1', '예시 하나']]); });
test('여럿이 든 칸은 하나라도 맞으면', () => assert.deepEqual(['가, 나', '나 · 다', '나라', ''].map((강사) => ({ 강사 })).map(X.test({ 강사: ['나'] })), [true, true, false, false]));
test('요일만 있는 줄 = 보는 기간의 그 요일마다 · 적용 기간 안에서만', () => { const on = (row, from, to) => daysOn(W, h.val, row, { from, to }); assert.deepEqual(on({ 요일: '월', 적용시작: '2026.12.10' }, '2026-12-01', '2026-12-31'), ['2026-12-14', '2026-12-21', '2026-12-28']); assert.deepEqual(on({ 요일: '일' }, '2026-12-21', '2026-12-27'), ['2026-12-27']); assert.deepEqual(on({}, '2026-12-21', '2026-12-27'), []); });
test('짝: 같은 것을 고르는 열로 · 없는 필터는 뺌', () => {
  const Y = carried(W, h, [{ key: '담당', pick: '직원목록' }]); assert.deepEqual(Y.chips.map((c) => [c.key, c.name]), [['강사', '담당강사']]); assert.equal(Y.test({ 시즌: ['봄'] }), null); assert.deepEqual([{ 담당: '가' }, { 담당: '나' }].map(Y.test({ 강사: ['나'] })), [false, true]);
});
