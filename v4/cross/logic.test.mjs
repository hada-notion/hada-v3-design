import test from 'node:test';
import assert from 'node:assert/strict';
import { axesOf, ends, foot, put, ranked, short, solo, sums, tally, term } from './logic.mjs';
const C = [{ key: '이름', lead: true }, { key: '학년', input: '고르기' }, { key: '상태', input: '고르기' }, { key: '문의일', input: '날짜' }, { key: '점수', kind: '숫자' }, { key: '메모', input: '긴글' }], H = { state: '상태', cal: { date: '문의일' } };
test('처음 자리: 제목은 빼고 고르기 × 상태, 기간이 있으면 사람 × 날짜 · 값 = 상태', () => {
  assert.deepEqual(axesOf(C, H, null, false), { y: '학년', x: '상태', v: '', unit: '일', blank: true, sum: 'cnt' });
  const D = C.map((c) => (c.lead ? { ...c, owner: true } : c)); assert.deepEqual(axesOf(D, H, null, true), { y: '이름', x: '문의일', v: '상태', unit: '일', blank: true, sum: 'opt' });
  assert.equal(axesOf(C.concat({ key: '학교', input: '고르기' }), { ...H, cut: '상태' }, null, false).x, '학교');
  assert.equal(axesOf(C.slice(0, 2), H, null, false), null); assert.equal(axesOf(C, H, { y: '없는 열', x: '문의일' }, false).y, '학년');
});
test('자리 고르기: 줄과 열은 맞바꿈, 축에 놓은 값은 칸에서 빠짐', () => {
  assert.deepEqual(put({ y: 'a', x: 'b', v: '' }, 'y', 'b'), { y: 'b', x: 'a', v: '' }); assert.deepEqual(put({ y: 'a', x: 'b', v: 'c' }, 'x', 'c'), { y: 'a', x: 'c', v: '' });
});
const R = { 1: ['중1', '등록', '2026-12-01'], 2: ['중1', '등록', '2026-12-03'], 3: ['', '퇴원', ''] }, K = ['학년', '상태', '문의일'];
const O = (more) => ({ isDay: (k) => k === '문의일', day: (r) => R[r][2], vals: (r, k) => [R[r][K.indexOf(k)]].filter(Boolean), order: (k) => (k === '상태' ? ['등록', '휴원', '퇴원'] : ['중1', '중2']), whole: (k) => k === '상태', ...more });
test('모으기: 옵션 차례 그대로 · 비어 있음은 맨 끝 · 같은 칸에 여럿', () => {
  const T = tally(['1', '2', '3'], { y: '학년', x: '상태', unit: '달' }, O()); assert.deepEqual(T.ys, ['중1', '']); assert.deepEqual(T.xs, ['등록', '휴원', '퇴원']); assert.deepEqual(T.at('중1', '등록'), ['1', '2']); assert.deepEqual(T.at('', '퇴원'), ['3']);
});
test('날짜 축: 일 · 주 · 달, 기간의 빈 날을 채우거나 뺌', () => {
  const go = (unit, blank, span) => tally(['1', '2'], { y: '학년', x: '문의일', unit, blank }, O({ span })).xs, S = { from: '2026-12-01', to: '2026-12-04' };
  assert.deepEqual(go('일', true, S), ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04']); assert.deepEqual(go('일', false, S), ['2026-12-01', '2026-12-03']); assert.deepEqual(go('달', true, null), ['2026-12']); assert.deepEqual(go('주', true, null), ['2026-11-30']);
});
test('합계: 개수 · 옵션마다 · % · 합과 평균 · 없음', () => {
  const g = (r) => R[r][1], n = (r) => (r === 1 ? '1,000' : '2000');
  assert.equal(ends(null, [])[0].of([1, 2]), '2'); assert.deepEqual(ends(C[2], ['등록', '퇴원'], 'opt').map((e) => e.of(['1', '2', '3'], g)), ['2', '1']); assert.deepEqual(ends(C[2], ['등록', '퇴원'], 'pct').map((e) => e.of(['1', '2', '3'], g)), ['67%', '33%']);
  assert.deepEqual(['sum', 'avg'].map((k) => ends(C[4], [], k)[0].of([1, 2], n)), ['3,000', '1,500']); assert.deepEqual(ends(C[2], ['등록'], 'none'), []); assert.equal(foot(C[2], 'opt')([1, 2], g), '2'); assert.equal(foot(C[4], 'avg')([1, 2], n), '1,500'); assert.equal(foot(C[2], 'none'), null);
  assert.deepEqual(sums(C[2]).map((x) => x[0]), ['opt', 'pct', 'cnt', 'none']);
});
test('줄 차례와 묶기: 합계로 줄 세움 · 비어 있음은 맨 끝 · 값이 둘이면 못 묶음', () => {
  const n = (y) => ({ 가: 2, 나: 5, 다: 2 })[y]; assert.deepEqual(ranked(['가', '나', '다', ''], [['s', 'desc']], n), ['나', '가', '다', '']); assert.deepEqual(ranked(['가', '나', '다'], [['s', 'asc'], ['', 'desc']], n), ['다', '가', '나']);
  assert.deepEqual([...solo(['1', '2'], (r) => [R[r][0]], () => 'A')], [['중1', 'A']]); assert.equal(solo(['1', '2'], (r) => [R[r][0]], (r) => r), null);
});
test('스스로 넘기는 기간: 일 = 한 달 · 주 = 한 분기 · 달 = 한 해', () => {
  assert.equal(term('일', '2026-12-23').label, '2026년 12월'); assert.equal(term('일', '2026-12-23', 1).from, '2027-01-01'); const q = term('주', '2026-05-09'); assert.deepEqual([q.from, q.to, q.label], ['2026-04-01', '2026-06-30', '2026년 2분기']); assert.equal(term('주', '2026-12-23', 1).label, '2027년 1분기'); assert.equal(term('달', '2026-12-23', -1).label, '2025년');
});
test('좁은 칸의 글', () => {
  assert.equal(short('결석', ['결석', '결제']), '결석'); assert.deepEqual(['등록', '등록보류', '등록예정'].map((v, i, L) => short(v, L)), ['등록', '보', '예']); assert.equal(short('출석', ['출석', '결석']), '출');
});
