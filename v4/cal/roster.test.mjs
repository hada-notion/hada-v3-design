import assert from 'node:assert/strict'; import { test } from 'node:test'; import { rosterHtml } from './roster.mjs';
const row = (id, o) => ({ row: id, cells: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { v }])) }), ev = (id, who, from, s, e) => ({ id, src: { t: 'work_logs' }, title: who, from, to: from, s, e, tone: ['초록-2', '초록-6'], cell: (k) => (k === '직원id' ? who : '') });
const cells = (h) => h.split('<tr>').slice(2).map((r) => r.split('<td class="x">').slice(1).map((c) => c.replace(/<small>.*?<\/small>/g, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim())), draw = (o) => rosterHtml(Object.assign({ day: '2026-12-10', today: '2026-12-10', E: [], staff: [], hours: [], leaves: [], work: ['초록-2', '초록-6'], away: ['빨강-2', '빨강-6'] }, o));
const A = row('a', { 이름: '예시 가', 재직상태: '재직', 역할: '강사' }), hour = (요일, more) => row('h' + 요일, { 직원id: 'a', 요일, 시작: '14:00:00', 끝: '22:00:00', ...more }), off = (o) => row('l', { 직원id: 'a', 종류: '연차', 시작일: '2026-12-08', 끝일: '2026-12-08', 상태: '승인', ...o });
test('적힌 근무가 정해 둔 시각보다 먼저 · 적용 기간 밖은 뺌 · 일요일 = 끝 칸', () => {
  assert.deepEqual(cells(draw({ staff: [A], hours: [hour('1'), hour('2'), hour('0'), hour('4', { 적용끝: '2026-12-09' })], E: [ev('w1', 'a', '2026-12-08', 780, 1260)] })), [['14:00 – 22:00', '13:00 – 21:00', '', '', '', '', '14:00 – 22:00']]);
});
test('승인된 휴가만 · 하루면 근무를 가림 · 반차면 같이', () => {
  const at = (o) => cells(draw({ staff: [A], hours: [hour('2')], leaves: [off(o)] }))[0][1]; assert.equal(at({}), '연차'); assert.equal(at({ 상태: '신청' }), '14:00 – 22:00'); assert.equal(at({ 반차구분: '오전' }), '연차 · 오전 14:00 – 22:00');
});
test('퇴사한 직원은 이 주에 적힌 근무가 있을 때만 · 아무도 없으면 빈 글', () => {
  const Z = row('z', { 이름: '예시 나', 재직상태: '퇴사' }); assert.equal(draw({ staff: [Z] }), ''); assert.equal(cells(draw({ staff: [Z], E: [ev('w', 'z', '2026-12-11', null, null)] }))[0][4], '근무'); assert.equal(draw({ staff: [Z], E: [ev('w', 'z', '2026-12-20', null, null)] }), '');
});
