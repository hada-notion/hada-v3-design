// 끌어 놓은 자리 계산 시험
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { changes, moved, room } from './drag.mjs';

const A = { from: '2026-12-10', to: '2026-12-10', s: 600, e: 660 }, D = { from: '2026-12-30', to: '2027-01-01', s: null, e: null };
test('옮기기: 잡은 곳만큼 옮겨 눈금에 맞춤 · 길이 그대로 · 하루 안 · 시간 없음 줄이면 시각을 비움 · 월간은 날짜만', () => {
  assert.deepEqual(moved(A, { day: '2026-12-10', min: 630 }, { day: '2026-12-12', min: 698 }, '', 30), { from: '2026-12-12', to: '2026-12-12', s: 660, e: 720 });
  assert.deepEqual(moved(A, { day: '2026-12-10', min: 630 }, { day: '2026-12-10', min: 1439 }, '', 60), { from: '2026-12-10', to: '2026-12-10', s: 1375, e: 1435 });
  assert.deepEqual(moved(A, { day: '2026-12-10', min: 630 }, { day: '2026-12-11', min: null, band: true }, '', 60), { from: '2026-12-11', to: '2026-12-11', s: null, e: null });
  assert.deepEqual(moved(A, { day: '2026-12-10', min: null }, { day: '2026-12-01', min: null }, '', 60), { from: '2026-12-01', to: '2026-12-01', s: 600, e: 660 });
  assert.deepEqual(moved(Object.assign({}, A, { s: null, e: null }), { day: '2026-12-10', min: null }, { day: '2026-12-10', min: 545 }, '', 60), { from: '2026-12-10', to: '2026-12-10', s: 540, e: null });
});
test('늘리기: 시작 · 끝은 한 눈금 이상 · 여러 날은 첫 날 · 마지막 날이 서로 넘지 않음', () => {
  assert.equal(moved(A, {}, { day: '2026-12-10', min: 720 }, 'e', 30).e, 720); assert.equal(moved(A, {}, { day: '2026-12-10', min: 100 }, 'e', 30).e, 630); assert.equal(moved(A, {}, { day: '2026-12-10', min: 700 }, 's', 30).s, 630);
  assert.equal(moved(D, {}, { day: '2027-01-03' }, 'e', 60).to, '2027-01-03'); assert.equal(moved(D, {}, { day: '2026-12-01' }, 'e', 60).to, '2026-12-30'); assert.equal(moved(D, {}, { day: '2027-01-09' }, 's', 60).from, '2027-01-01'); assert.deepEqual([moved(D, { day: '2026-12-31' }, { day: '2027-01-01' }, '', 60)].map((x) => [x.from, x.to])[0], ['2026-12-31', '2027-01-02']);
});
test('빈 곳: 두 번 누름 = 한 시간 · 끌기 = 지나간 눈금 모두(거꾸로도)', () => {
  assert.deepEqual(room('2026-12-10', 605, 605, 30), { day: '2026-12-10', s: 600, e: 660 }); assert.deepEqual(room('2026-12-10', 700, 605, 30), { day: '2026-12-10', s: 600, e: 720 }); assert.deepEqual(room('2026-12-10', 1430, 1439, 60), { day: '2026-12-10', s: 1380, e: 1435 });
});
test('바뀐 칸만: 끝 날은 적혀 있거나 여러 날일 때만 · 칸이 없으면 뺌', () => {
  const C = { from: '날짜', to: '끝날짜', s: '시작', e: '' }, V = { 날짜: '2026.12.10', 끝날짜: '', 시작: '10:00' };
  assert.deepEqual(changes(C, (k) => V[k], { from: '2026-12-11', to: '2026-12-11', s: 600, e: 700 }), [{ col: '날짜', was: '2026.12.10', v: '2026.12.11' }]); assert.deepEqual(changes(C, (k) => V[k], { from: '2026-12-10', to: '2026-12-12', s: null }).map((x) => x.col + x.v), ['끝날짜2026.12.12', '시작']);
});
test('자정을 넘기는 일정: 끌면 길이 그대로 · 시작을 늘려도 끝은 그대로', () => {
  const at = { from: '2026-12-10', to: '2026-12-10' }, N = { ...at, s: 1320, e: 60 }, Z = { ...at, s: 1320, e: 0 };
  assert.deepEqual(moved(Z, { day: at.from, min: 1330 }, { day: at.from, min: 1270 }, '', 30), { ...at, s: 1260, e: 1380 }); assert.deepEqual(moved(N, { day: at.from, min: 1320 }, { day: at.from, min: 600 }, '', 30), { ...at, s: 600, e: 780 });
  assert.deepEqual(moved(N, {}, { day: at.from, min: 1260 }, 's', 30), { ...at, s: 1260, e: 60 });
});
