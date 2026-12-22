// 보기 설정 저장 자리 시험 — 창구는 가짜 답
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { viewPrefs } from './view-prefs.mjs';

const P = '학생/학생 목록/전체';
function mk() { const F = { sent: [], kept: { b1: { [P]: { sort: [['a', 'asc']] } }, b2: {} }, how: '' };
  F.p = viewPrefs(async (q) => { F.sent.push(q); if (F.how) return { ok: false, why: F.how }; if (q.op === 'viewPrefs') return { ok: true, prefs: structuredClone(F.kept[q.branch]) }; if (q.op === 'setViewPref') F.kept[q.branch][q.place] = q.value; else delete F.kept[q.branch][q.place]; return { ok: true }; });
  return F; }
const ops = (F) => F.sent.map((q) => q.op + ' ' + q.branch);

test('관에 들어올 때 한 번 읽음 · 관을 바꾸면 다시 · 같은 관에 다시 들어와도 다시', async () => {
  const F = mk(); assert.equal(await F.p.get(P), undefined); assert.deepEqual(ops(F), [], '들어오기 전에는 묻지 않음'); F.p.enter('b1'); assert.deepEqual(await F.p.get(P), { sort: [['a', 'asc']] }); assert.equal(await F.p.get('다른 자리'), undefined); assert.deepEqual(ops(F), ['viewPrefs b1']);
  F.p.enter('b2'); assert.equal(await F.p.get(P), undefined); F.p.enter('b2'); await F.p.get(P); assert.deepEqual(ops(F), ['viewPrefs b1', 'viewPrefs b2', 'viewPrefs b2']);
});
test('저장 · 지움: 보내는 꼴 · 다음 읽기는 서버에 다시 묻지 않고 새 값', async () => {
  const F = mk(); F.p.enter('b1');
  assert.deepEqual(await F.p.set(P, { group: ['c'] }), { ok: true }); assert.deepEqual(await F.p.get(P), { group: ['c'] });
  assert.deepEqual(await F.p.clear(P), { ok: true }); assert.equal(await F.p.get(P), undefined);
  assert.deepEqual(F.sent, [{ op: 'viewPrefs', branch: 'b1' }, { op: 'setViewPref', branch: 'b1', place: P, value: { group: ['c'] } }, { op: 'clearViewPref', branch: 'b1', place: P }]);
});
test('거절이면 까닭 그대로 · 연결 끊김이면 거절된 Promise · 둘 다 읽어 둔 값은 그대로', async () => {
  const F = mk(); F.p.enter('b1'); await F.p.get(P);
  F.how = '보기 설정이 너무 큼(16KB까지)'; assert.deepEqual(await F.p.set(P, {}), { ok: false, why: F.how });
  F.how = 'net'; await assert.rejects(F.p.set(P, {})); await assert.rejects(F.p.clear(P)); assert.deepEqual(await F.p.get(P), { sort: [['a', 'asc']] });
});
test('읽기 실패: get 이 거절됨 · 다음 get 때 다시 읽음', async () => {
  const F = mk(); F.how = 'net'; F.p.enter('b1'); await assert.rejects(F.p.get(P)); F.how = ''; assert.deepEqual(await F.p.get(P), { sort: [['a', 'asc']] });
});
test('쓰기는 누른 차례대로 · 저장하는 사이 관을 바꿔도 누른 때의 관에', async () => {
  const F = mk(); F.p.enter('b1'); const a = F.p.set(P, { n: [1] }), b = F.p.clear(P); F.p.enter('b2'); await Promise.all([a, b]);
  assert.deepEqual(ops(F).filter((x) => !x.startsWith('viewPrefs')), ['setViewPref b1', 'clearViewPref b1']); assert.equal(await F.p.get(P), undefined); assert.deepEqual(F.kept, { b1: {}, b2: {} });
});
