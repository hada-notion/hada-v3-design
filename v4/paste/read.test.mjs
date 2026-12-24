// 붙여 넣은 글 읽기 · 값 다듬기 시험
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { textRows } from './read.mjs';
import { tidy } from './values.mjs';

test('붙여 넣은 글: 탭 · 줄 · 따옴표로 묶은 칸 · 맨 끝 빈 줄', () => {
  assert.deepEqual(textRows('가\t나\r\n다\t\r\n'), [['가', '나'], ['다', '']]); assert.deepEqual(textRows('"한 줄\n두 줄"\t"따옴 ""표"""\n끝'), [['한 줄\n두 줄', '따옴 "표"'], ['끝']]);
  assert.deepEqual(textRows('"열린 채\t나'), [['"열린 채', '나']]); assert.deepEqual(textRows(''), []); assert.deepEqual(textRows('가\n\n나'), [['가'], [''], ['나']]); assert.deepEqual(textRows('값\t'), [['값', '']]);
});
const D = { input: '날짜', kind: '날짜', past: true }, W = { input: '날짜', kind: '날짜시각' }, NOW = new Date(2026, 11, 22);
test('날짜: 연도 네 자리가 앞에 있는 꼴만 받고 나머지는 적힌 글 그대로 + 까닭', () => {
  ['2012-05-20', '2012.5.20', '2012/5/20', '2012년 5월 20일', '20120520', ' 2012. 5. 20. '].forEach((t) => assert.deepEqual(tidy(D, t, NOW), { t: '2012.05.20', err: '' }, t));
  ['12.05.20', '05/20/12', '05/20/2012', '120520', '5월 20일', '41049', '#####', '2012.05', '2012-05/20', '2012-05-20 14:30', '언젠가', '2012(추정)'].forEach((t) => assert.deepEqual(tidy(D, t, NOW), { t, err: '2012-05-20처럼 적어 주세요' }, t));
  ['2012-02-30', '2013.2.29', '20121301', '2012-00-10'].forEach((t) => assert.match(tidy(D, t, NOW).err, /^없는 날짜/, t)); assert.equal(tidy(D, '2012-02-29', NOW).err, '');
  assert.equal(tidy(D, '2026-12-23', NOW).err, '오늘보다 뒤의 날짜입니다'); assert.equal(tidy(D, '2026-12-22', NOW).err, '');
});
test('날짜시각: 시각까지 적힌 것만 · 초 · 오전/오후는 받음 · 날짜만이면 까닭', () => {
  [['2012-05-20 14:30', '14:30'], ['2012.5.20 14:30:59', '14:30'], ['2012-05-20 오후 2:30', '14:30'], ['2012년 5월 20일 오전 12:05', '00:05'], ['20120520 2:30 PM', '14:30'], ['2012/5/20 9:05', '09:05']].forEach(([t, h]) => assert.deepEqual(tidy(W, t, NOW), { t: '2012.05.20 ' + h, err: '' }, t));
  ['2012-05-20', '12.05.20 14:30', '41049.5', '14:30', '2012-05-20 오후 14:30', '2012-05-20 14시'].forEach((t) => assert.deepEqual(tidy(W, t, NOW), { t, err: '2012-05-20 14:30처럼 적어 주세요' }, t)); assert.match(tidy(W, '2012-02-30 10:00', NOW).err, /^없는/); assert.match(tidy(W, '2012-02-20 25:00', NOW).err, /^없는/);
});
test('전화 다듬기: 앞 0 이 빠진 휴대폰만 · 자릿수가 틀린 휴대폰 = 까닭 · 지역 번호는 그대로', () => {
  const P = { kind: '전화' }, z = ['10', '0000', '0001'].join(''); assert.equal(tidy(P, z).t, '0' + z); assert.equal(tidy(P, '10-0000-0001').t, '0' + z); assert.ok(tidy(P, '10-000-0001').err); assert.ok(tidy(P, '010-000-0001').err); assert.equal(tidy(P, '010-0000-0001').t, '010-0000-0001'); assert.equal(tidy(P, '212345678').t, '212345678');
});
test('칸 속 줄 바꿈 · 엑셀 빈칸은 빈칸 하나로', () => { assert.equal(tidy({ input: '글' }, ' 하다시\n1길\u00a0').t, '하다시 1길'); });
test('시각 · 달 열: 그 꼴만 받음(날짜로 읽지 않음)', () => {
  const T = { input: '날짜', kind: '시각' }, M = { input: '날짜', kind: '달' }; assert.deepEqual([tidy(T, '14:30').t, tidy(T, '오후 2:30').t, tidy(M, '2026.12').t, tidy(M, '2026-12').t], ['14:30', '14:30', '2026.12', '2026.12']); assert.deepEqual([tidy(T, '14:30').err, tidy(M, '2026.12').err], ['', '']); assert.ok(tidy(T, '2026-12-24').err); assert.ok(tidy(M, '2026-12-24').err);
});
