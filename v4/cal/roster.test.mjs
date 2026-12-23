import assert from 'node:assert/strict'; import { test } from 'node:test'; import { rosterOf } from './roster.mjs';
const row = (id, o) => ({ row: id, cells: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { v }])) }), ev = (id, from) => ({ src: { t: 'work_logs' }, from, cell: () => id });
const days = [7, 8, 9, 10, 11, 12, 13].map((n) => '2026-12-' + String(n).padStart(2, '0')), run = (o) => { const R = rosterOf(Object.assign({ days, E: [], staff: [], hours: [], leaves: [] }, o)); return [R.names, R.plans.map((e) => [e.info.담당, +e.from.slice(8), e.s, e.e])]; };
const A = row('a', { 이름: '예시 가', 재직상태: '재직', 역할: '강사' }), hour = (요일, more) => row('h' + 요일, { 직원id: 'a', 요일, 시작: '14:00:00', 끝: '22:00:00', ...more }), off = (o) => row('l', { 직원id: 'a', 종류: '연차', 시작일: '2026-12-08', 끝일: '2026-12-08', 상태: '승인', ...o });
test('적힌 근무가 정해 둔 시각보다 먼저 · 적용 기간 밖은 뺌 · 0 = 일요일', () => {
  assert.deepEqual(run({ staff: [A], hours: [hour('1'), hour('2'), hour('0'), hour('4', { 적용끝: '2026-12-09' })], E: [ev('a', '2026-12-08')] }), [['예시 가'], [['예시 가', 7, 840, 1320], ['예시 가', 13, 840, 1320]]]);
});
test('승인된 휴가만 근무를 가림 · 반차면 같이', () => {
  const n = (o) => run({ staff: [A], hours: [hour('2')], leaves: [off(o)] })[1].length; assert.deepEqual([n({}), n({ 상태: '신청' }), n({ 반차구분: '오전' })], [0, 1, 1]);
});
test('줄 = 재직 · 휴직(근무 없음) — 퇴사한 직원은 뺌', () => {
  assert.deepEqual(run({ staff: [row('z', { 이름: '예시 나', 재직상태: '퇴사' }), row('a', { 이름: '예시 다', 재직상태: '휴직' }), A].slice(0, 2), hours: [hour('1')] }), [['예시 다'], []]);
});
