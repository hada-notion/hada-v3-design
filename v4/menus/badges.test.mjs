import assert from 'node:assert/strict'; import { test } from 'node:test'; import { badges, countIn } from './badges.mjs';
const T = '2026-12-23', row = (o) => ({ cells: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { v }])) }), rows = (...L) => L.map(row);
test('탭 · 칩과 같은 조건 · 늘 거는 조건 · 기간 · 더 거르기 · 구성에 없는 탭이면 0', () => {
  const todo = { where: { 구분: '할일' }, tabs: [{ name: '할 일', col: '보류', is: ['false'] }] }, L = rows({ 구분: '할일', 보류: 'false', 날짜: '2026-12-23' }, { 구분: '일정', 보류: 'false', 날짜: '2026-12-23' }, { 구분: '할일', 보류: 'true', 날짜: '2026-12-23' }, { 구분: '할일', 보류: 'false', 날짜: '2026-12-24' });
  const due = (today) => (get) => get('날짜') <= today; assert.equal(countIn(todo, { is: '할 일', hit: due }, L, T, ''), 1); assert.equal(countIn(todo, { is: '없음' }, L, T, ''), 0);
  assert.equal(countIn({ date: '발송일시', chipIs: { 실패: { col: '접수', is: ['false'] } } }, { is: '실패', unit: 'month' }, rows({ 접수: 'false', 발송일시: '2026-12-01' }, { 접수: 'false', 발송일시: '2026-11-30' }, { 접수: 'true', 발송일시: '2026-12-02' }), T, ''), 1);
});
test('볼 수 있는 메뉴만 읽음 · 짧은 사이에는 다시 안 읽음 · 관이 바뀌면 새로 · 전체 관이면 안 읽음 · 못 읽으면 앞 숫자 그대로', async () => {
  let br = 'b1', n = 0, asked = [], ok = true; const B = badges({ call: async (q) => { asked.push(q.name); return ok ? { ok: true, rows: rows({ 상태: '신청' }) } : { ok: false }; }, menus: () => [{ menus: [{ key: '직원/휴가', view: '휴가신청', tabs: [{ name: '신청', col: '상태', is: ['신청'] }] }, { key: '학생/상담', view: '학생기록' }] }], branch: () => br, paint: () => { n++; } });
  await B.read(); assert.deepEqual([asked, B.num('직원/휴가'), B.num('학생/상담'), n], [['휴가신청'], 1, 0, 1]); await B.read(); assert.equal(asked.length, 1); br = 'b2'; assert.equal(B.num('직원/휴가'), 0); await B.read(); assert.equal(asked.length, 2); br = ''; await B.read(true); assert.equal(asked.length, 2); br = 'b2'; ok = false; await B.read(true); assert.equal(B.num('직원/휴가'), 1); const k = asked.length; await B.read('soon'); assert.equal(asked.length, k);   /* 목록이 달라졌다는 알림뿐이면 짧은 사이에는 다시 안 셈 */
});
