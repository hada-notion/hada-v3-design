// 학생 새 줄의 서버 말 시험 — 창구는 가짜 답
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findStudent, studentItems } from './students.mjs';

test('보호자 값이 없으면 학생만 · 있으면 보호자 + 연락처 + 학생 한 묶음', () => {
  assert.deepEqual(studentItems({ name: '예시 하나' }, { relation: '', name: '', phone: '' }, 'b1'), [{ t: 'students', values: { branch_id: 'b1', name: '예시 하나' } }]);
  assert.deepEqual(studentItems({ name: '예시 하나' }, { relation: '어머니', name: '예시 모', phone: '010-0000-0001' }, 'b1'), [{ t: 'guardians', as: 'g', values: { branch_id: 'b1' } },
    { t: 'guardian_contacts', values: { guardian_id: '$g', relation: '어머니', is_primary: 'true', name: '예시 모', phone: '010-0000-0001' } }, { t: 'students', values: { branch_id: 'b1', name: '예시 하나', guardian_id: '$g' } }]);
  assert.deepEqual(studentItems({}, { phone: '010-0000-0001' }, 'b1')[1].values, { guardian_id: '$g', relation: '기타', is_primary: 'true', phone: '010-0000-0001' });
});
test('같은 학생 찾기: 번호마다 숫자로 물음 · 이름까지 같아야 · 다른 관이면 관 이름 · 못 물으면 까닭', async () => {
  const sent = [], call = async (q) => { sent.push(q); return { ok: true, rows: q.q === '01000000002' ? [{ name: '예시 둘', linked: false, branches: ['예시 2관'] }] : [{ name: '예시 다른', linked: true }] }; };
  assert.deepEqual(await findStudent(call, '예시둘', ['010-0000-0001', '010-0000-0002']), { ok: true, hit: '예시 2관에 이미 있는 학생(이름 · 번호 같음)' }); assert.deepEqual(sent.map((q) => q.q), ['01000000001', '01000000002']);
  assert.deepEqual(await findStudent(call, '예시 셋', []), { ok: true, hit: '' }); assert.equal((await findStudent(async () => { throw new Error('끊김'); }, '가', ['010-0000-0001'])).net, true);
  const no = await findStudent(async () => ({ ok: false, why: '안 됩니다' }), '가', ['010-0000-0001']); assert.equal(no.why, '안 됩니다'); assert.equal(no.net, false);
});
