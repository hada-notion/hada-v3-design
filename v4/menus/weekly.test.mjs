import assert from 'node:assert/strict'; import { test } from 'node:test'; import { carried, daysOn, linked, weekly } from './weekly.mjs';
const W = { period: ['적용시작', '적용끝'], twin: 'b', filters: ['시즌', '강사', { name: '수강학생', view: '블록학생', row: '시간표id', by: '학생id' }] }, F = { 시즌: { name: '시즌', pick: '시즌목록' }, 강사: { name: '강사', pick: '직원목록' } };
const DB = { 시즌목록: [{ 이름: '겨울', 시작: '2026-12-21', 끝: '2027-01-31' }, { 이름: '봄', 시작: '2027-03-02', 끝: '2027-06-30' }], 블록학생: [{ 학생: '예시 하나', 학생id: 's2', 시간표id: 't3', 연결시작: '2026-12-01', 연결끝: '' }, { 학생: '예시 하나', 학생id: 's1', 시간표id: 't1', 연결시작: '2026-12-01', 연결끝: '' }, { 학생: '예시 하나', 학생id: 's1', 시간표id: 't2', 연결시작: '2027-01-04', 연결끝: '' }] };
const wk = { from: '2026-12-21', to: '2026-12-27' }, h = { val: (r, k) => r[k] || '', id: (r) => r.id, at: (x, k) => x[k] || '', all: (v) => DB[v] || [], field: (k) => F[k], week: () => wk }, X = weekly(W, h);
test('그 주에 걸친 줄만 — 주 중간의 시작 · 끝은 그 요일의 날짜로', () => {
  const hit = X.test, row = (요일, 적용시작, 적용끝) => ({ 요일, 적용시작, 적용끝 });
  assert.deepEqual([row('월', '2026-12-23'), row('수', '2026-12-23'), row('금', '', '2026.12.24'), row('목', '', '2026.12.24'), row('월', '2027-01-04'), row('', '2026-12-27')].map(hit), [false, true, false, true, false, true]);
});
test('시즌을 고르면 그 시즌 첫날로, 그 밖은 그대로', () => { assert.deepEqual([X.day('시즌', ['봄']), X.day('시즌', []), X.day('강사', ['봄'])], ['2027-03-02', '', '']); });
test('수강학생: 그 주에 이어진 시간표만 · 이름이 같은 다른 학생은 섞이지 않음', () => { const S = linked(h, W.filters[2]); assert.deepEqual([{ id: 't1' }, { id: 't2' }, { id: 't3' }].map((r) => [S.ids(r), S.names(r)]), [['s1', '예시 하나'], ['', ''], ['s2', '예시 하나']]); assert.deepEqual(S.opts().map((x) => [x.v, x.t]), [['s2', '예시 하나'], ['s1', '예시 하나']]); });
test('요일만 있는 줄 = 보는 기간의 그 요일마다 · 적용 기간 안에서만', () => { const on = (row, from, to) => daysOn(W, h.val, row, { from, to }); assert.deepEqual(on({ 요일: '월', 적용시작: '2026.12.10' }, '2026-12-01', '2026-12-31'), ['2026-12-14', '2026-12-21', '2026-12-28']); assert.deepEqual(on({ 요일: '일' }, '2026-12-21', '2026-12-27'), ['2026-12-27']); assert.deepEqual(on({}, '2026-12-21', '2026-12-27'), []); });
test('짝: 같은 것을 고르는 열로 · 이어진 것은 그대로 · 없는 열은 뺌', () => assert.deepEqual(carried(W, h.field, [{ key: '담당', pick: '직원목록' }]).map((c) => [c.key, c.col, c.name]), [['강사', '담당', '강사'], ['수강학생', '수강학생', '수강학생']]));
test('날짜 없는 한 주(dated: false): 적용 기간과 상관없이 모두 제 요일에 · 끝난 것은 그 열을 필터에서 켤 때만', () => {
  const end = { 요일: '월', 상태: '종료' };
  const Z = Object.assign({}, W, { dated: false, past: { 상태: ['종료'] } }), Y = weekly(Z, h), row = { 요일: '월', 적용시작: '2027-03-02', 적용끝: '2027-06-30' };
  assert.deepEqual([Y.free, Y.test(row), X.test(row), !!X.free], [true, true, false, false]); assert.deepEqual([daysOn(Z, h.val, row, wk), daysOn(W, h.val, row, wk)], [['2026-12-21'], []]);
  assert.deepEqual([Y.test(end), Y.test(end, ['시즌']), Y.test(end, ['상태'])], [false, false, true]);
});
