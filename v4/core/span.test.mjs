import test from 'node:test';
import assert from 'node:assert/strict';
import { dayOf, span, step } from './span.mjs';
import { cond, whereOf } from './cond.mjs';
const of = (o) => (k) => o[k] == null ? '' : o[k];
test('기간: 한 주는 월요일부터 · 해와 달이 걸친 주 · 달 끝날 · 옆 기간', () => {
  assert.deepEqual(span('week', '2026-12-27'), { from: '2026-12-21', to: '2026-12-27', label: '2026년 12월 21일 ~ 27일' }); assert.equal(span('week', '2027-01-01').label, '2026년 12월 28일 ~ 2027년 1월 3일'); assert.equal(span('week', '2026-10-01').label, '2026년 9월 28일 ~ 10월 4일');
  assert.deepEqual(span('month', '2028-02-10'), { from: '2028-02-01', to: '2028-02-29', label: '2028년 2월' }); assert.equal(span('day', '2026-12-22').label, '2026년 12월 22일 (화)');
  assert.deepEqual([step('month', '2026-12-31', 1), step('month', '2027-01-31', -1), step('week', '2026-12-28', 1), step('day', '2026-12-31', 1)], ['2027-01-01', '2026-12-01', '2027-01-04', '2027-01-01']);
});
test('날짜 글: 서버 꼴 · 화면 꼴 · 달 · 날짜 아님', () => { assert.deepEqual(['2026-12-22', '2026.12.07 01:00', '2026-12', '2026.12.7', '', null, '예시'].map(dayOf), ['2026-12-22', '2026-12-07', '2026-12-01', '2026-12-07', '', '', '']); });
test('탭 조건: 값 · 여럿 · 함께 거는 조건 · 요즘과 지난 · 적용 기간', () => {
  const T = '2026-12-22', on = (c, o) => cond(c, T)(of(o));
  assert.deepEqual([on({ col: '상태', is: ['가', '나'] }, { 상태: '나' }), on({ col: '학년', is: ['중1'] }, { 학년: '초6, 중1' }), on({ col: '켜기', is: ['true'] }, { 켜기: true })], [true, true, true]);
  const todo = { col: '보류', is: ['false'], and: [{ col: '달성', not: ['달성'] }] }; assert.deepEqual([on(todo, { 보류: false }), on(todo, { 보류: false, 달성: '달성' }), on(todo, { 보류: true })], [true, false, false]);
  assert.deepEqual(['2026-11-22', '2026-11-21', ''].map((일시) => [on({ col: '일시', days: 30 }, { 일시 }), on({ col: '일시', older: 30 }, { 일시 })]), [[true, false], [false, true], [false, false]]);
  const span3 = (o) => ['now', 'next', 'past'].map((when) => on({ period: ['시작', '끝'], when }, o)); assert.deepEqual([span3({ 시작: '2026.09.01' }), span3({ 시작: '2027.01.01' }), span3({ 시작: '2026.01.01', 끝: '2026.12.21' }), span3({ 시작: '2026.01.01', 끝: '2026.12.22' })], [[true, false, false], [false, true, false], [false, false, true], [true, false, false]]);
  const w = cond(whereOf({ 구분: '할일', not: { 종류: '메모' } }), T); assert.deepEqual([w(of({ 구분: '할일' })), w(of({ 구분: '행사' })), w(of({ 구분: '할일', 종류: '메모' }))], [true, false, false]);
});
