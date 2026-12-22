// 같은 학생 찾기 시험 — 창구는 가짜 답
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findStudents } from './students.mjs';

const one = (name, ...phones) => ({ name, phones });
test('같은 학생 찾기: 번호를 모아 한 번에 숫자로 물음 · 같은 번호는 한 번 · 4자리가 안 되면 뺌 · 이름까지 같아야 · 다른 관이면 관 이름', async () => {
  const sent = [], call = async (q) => { sent.push(q); return { ok: true, found: q.qs.map((p) => ({ q: p, rows: p === '01000000002' ? [{ name: '예시 둘', linked: false, branches: ['예시 2관'] }] : [{ name: '예시 다른', linked: true }] })) }; };
  assert.deepEqual(await findStudents(call, [one('예시둘', '010-0000-0001', '010-0000-0002'), one('예시 셋', '010-0000-0001'), one('예시 넷', '010'), one('예시 다른', '010-0000-0001')]), [{ ok: true, hit: '예시 2관에 이미 있는 학생(이름 · 번호 같음)' }, { ok: true, hit: '' }, { ok: true, hit: '' }, { ok: true, hit: '이미 있는 학생(이름 · 번호 같음)' }]);
  assert.deepEqual(sent, [{ op: 'findSame', qs: ['01000000001', '01000000002'] }]); assert.deepEqual(await findStudents(call, [one('예시 셋')]), [{ ok: true, hit: '' }]); assert.equal(sent.length, 1);
});
test('같은 학생 찾기: 100개씩 나눔 · 끊김 · 거절', async () => {
  const sent = [], many = Array.from({ length: 230 }, (_, i) => one('가', String(1000 + i))); await findStudents(async (q) => { sent.push(q.qs.length); return { ok: true, found: [] }; }, many); assert.deepEqual(sent, [100, 100, 30]);
  assert.equal((await findStudents(async () => { throw new Error('끊김'); }, [one('가', '010-0000-0001')]))[0].net, true);
  const no = await findStudents(async () => ({ ok: false, why: '안 됩니다' }), [one('가', '010-0000-0001'), one('나')]); assert.deepEqual(no.map((x) => [x.ok, x.why, x.net]), [[false, '안 됩니다', false], [false, '안 됩니다', false]]);
});
