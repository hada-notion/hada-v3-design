// 미리 읽기 시험 — 창구 · 기기 저장은 가짜
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ahead } from './ahead.mjs';

const mk = (had) => { const F = { sent: [], t: 0, box: had || {} }; F.store = { getItem: (k) => (k in F.box ? F.box[k] : null), setItem: (k, v) => { F.box[k] = v; } }; F.a = ahead({ call: (op) => { F.sent.push(JSON.stringify(op)); F.a.note(op); return Promise.resolve({ ok: true }); }, store: F.store, now: () => F.t }); return F; };

test('들어와 읽은 목록 물음만 적고, 손을 올리면 지금 관으로 바꿔 먼저 물음', () => {
  const F = mk(); F.a.enter('학생/학생 목록', false, 'b1');
  [{ op: 'slice', name: '학생목록', branch: 'b1' }, { op: 'slice', name: '옵션항목' }, { op: 'slice', name: '출석목록', branch: 'b1', range: { from: 'a', to: 'b' } }, { op: 'slice', name: '학적목록', eq: { 학생id: '1' } }, { op: 'menuSpec' }, { op: 'slice', name: '학생목록', branch: 'b1' }].forEach(F.a.note);
  F.t = 9000; F.a.note({ op: 'slice', name: '뒤늦은것' });   /* 들어온 지 오래 뒤 = 보조창 따위가 읽은 것 */
  assert.equal(F.a.warm('학생/학생 목록', 'b2', false), 0);   /* 지금 있는 메뉴는 미리 읽지 않음 */
  F.a.enter('클래스/수강학생', false, 'b1');
  assert.equal(F.a.warm('학생/학생 목록', 'b2', false), 2);
  assert.deepEqual(F.sent, ['{"op":"slice","name":"학생목록","branch":"b2"}', '{"op":"slice","name":"옵션항목"}']);   /* 칸 차례 그대로 = reads.mjs의 기억 열쇠와 같은 글 */
  assert.equal(JSON.parse(F.box['hada-ahead-1'])['클래스/수강학생'], undefined);   /* 미리 읽기가 보낸 것은 지금 메뉴의 것으로 적지 않음 */
  assert.equal(F.a.warm('학생/학생 목록', '', false), 1);   /* 관을 모르면 관이 든 물음은 건너뜀 */
  assert.equal(F.a.warm('재무/수강료', 'b2', false), 0);   /* 가 본 적 없는 메뉴 */
});
test('전체 관은 자리가 따로 · 다시 들어와 읽으면 새로 적음 · 열 개까지 · 기기에 남은 것을 이어 씀', () => {
  const F = mk(); F.a.enter('학생/학생 목록', true, ''); F.a.note({ op: 'slice', name: '학생목록', branch: 'all' }); F.a.enter('홈/학원현황', false);
  assert.equal(F.a.warm('학생/학생 목록', 'b1', false), 0); assert.equal(F.a.warm('학생/학생 목록', '', true), 1); assert.equal(F.sent[0], '{"op":"slice","name":"학생목록","branch":"all"}');   /* 지금 관 id가 아닌 값은 그대로 */
  F.a.enter('학생/학생 목록', true); assert.equal(JSON.parse(F.box['hada-ahead-1'])['학생/학생 목록|all'].length, 1);   /* 들어오기만 하고 읽지 않으면 적어 둔 것은 그대로 */
  for (let i = 0; i < 14; i++) F.a.note({ op: 'slice', name: 'v' + i }); F.a.enter('홈/학원현황', false);
  const G = mk(F.box); G.a.enter('홈/학원현황', false); assert.equal(G.a.warm('학생/학생 목록', '', true), 10); assert.equal(G.sent[0], '{"op":"slice","name":"v0"}');
  const H = mk({ 'hada-ahead-1': '깨진 글' }); H.a.enter('a', false); assert.equal(H.a.warm('b', 'b1', false), 0);
});
