// 저장 안 된 줄 · 칸 작동 층 시험 — 보내기는 가짜
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unsaved, wrong } from './unsaved.mjs';

function mk(o = {}) {
  const F = { sent: [], made: [], how: {}, find: null, SRV: { s0: { name: '예시 영', memo: '' } } }; let n = 0;
  F.U = unsaved({ value: (r, c) => (F.SRV[r] || {})[c] || '', miss: (c) => c + ' 비었음', make: Object.assign({ need: ['name'], add: async (L) => { F.sent.push(L.map((v) => v.name).join('')); if (F.gate) await F.gate; const h = L.map((v) => F.how[v.name]).find(Boolean); if (h) return Object.assign({ ok: false }, h); return { ok: true, rows: L.map((v) => { const row = 's' + (++n); F.SRV[row] = v; return { row, left: [] }; }) }; } }, o) });
  F.go = (rows) => F.U.send(rows, (a, b, later) => F.made.push([a, b, later])); return F;
}
test('빈 새 줄은 빨강이 아님 · 다른 칸만 적으면 이름이 빨강 · 이름을 적으면 보낼 수 있음 · 남은 것 세기', () => {
  const { U } = mk(), a = U.add({}), b = U.add({}); assert.equal(U.bad(a, 'name'), null); assert.equal(U.left([a, b, 's0']), 0); U.put(a, 'memo', '가'); assert.deepEqual(U.bad(a, 'name'), { t: '', err: 'name 비었음' }); assert.equal(U.left([a, b]), 1); assert.equal(U.ready(a), false);
  U.put(a, 'name', '예시'); assert.equal(U.bad(a, 'name'), null); assert.equal(U.ready(a), true);
});
test('그 줄에 해당하지 않는 꼭 넣는 칸은 비워도 보낼 수 있음(정규 클래스의 시즌)', async () => {
  const made = [], U = unsaved({ value: () => '', miss: (c) => c + ' 비었음', make: { need: ['name', 'season'], free: (k, get) => k === 'season' && get('kind') !== '특강', add: async (L) => { made.push(...L); return { ok: true, rows: L.map((v, n) => ({ row: 's' + n, left: [] })) }; } } });
  const a = U.add({}, { kind: '정규' }), b = U.add({}, { kind: '특강' }); U.put(a, 'name', '가'); U.put(b, 'name', '나'); assert.equal(U.bad(a, 'season'), null); assert.equal(U.ready(a), true); assert.deepEqual(U.bad(b, 'season'), { t: '', err: 'season 비었음' }); assert.equal(U.ready(b), false);
  U.put(b, 'season', '겨울 특강'); assert.equal(U.ready(b), true); U.put(a, 'kind', '특강'); assert.equal(U.ready(a), false);
});
test('틀린 값: 적힌 글로 보이고 원래 값은 그대로 · 고치면 사라짐', () => {
  const { U } = mk(); assert.equal(U.put('s0', 'memo', wrong('틀림', '꼴', '')), true); assert.deepEqual(U.bad('s0', 'memo'), { t: '틀림', err: '꼴' }); assert.equal(U.value('s0', 'memo'), ''); assert.equal(U.left(['s0']), 1); U.put('s0', 'memo', '가'); assert.equal(U.bad('s0', 'memo'), null);
});
test('보내기: 열 줄씩 한 묶음 · 받은 차례대로 · 열쇠가 바뀌고 옛 열쇠도 통함 · 틀린 칸은 따라감 · 보내는 동안 고친 칸은 나중에', async () => {
  const F = mk(), R = [...'가나다라마바사아자차카타'].map((name) => F.U.add({ name })); F.U.put(R[0], 'memo', wrong('x', '꼴', '')); let open; F.gate = new Promise((ok) => { open = ok; });
  const p = F.go(R); await new Promise((ok) => setTimeout(ok, 1)); assert.deepEqual(F.sent, ['가나다라마바사아자차']); F.U.put(R[11], 'memo', '먼저'); F.U.put(R[0], 'age', '7'); open(); assert.deepEqual((await p).made, R.map((x, n) => 's' + (n + 1)));
  assert.deepEqual(F.sent, ['가나다라마바사아자차', '카타']); assert.equal(F.U.now(R[0]), 's1'); assert.equal(F.U.bad(R[0], 'memo').t, 'x'); assert.deepEqual(F.made[0][2], [{ row: 's1', col: 'age', v: '7' }]); assert.deepEqual(F.made[1][2], []); assert.equal(F.SRV.s12.memo, '먼저');
});
test('묶음 거절 = 한 줄씩 차례대로 다시 · 틀린 줄만 까닭과 함께 남음 · 고치면 다시 보낼 수 있음', async () => {
  const F = mk(), R = ['가', '나', '다'].map((name) => F.U.add({ name })); F.how = { 나: { why: '안 됨' } }; const r = await F.go(R); assert.deepEqual(F.sent, ['가나다', '가', '나', '다']); assert.deepEqual(r.fail, [{ row: R[1], why: '안 됨' }]); assert.deepEqual(r.made, ['s1', 's2']); assert.equal(F.U.bad(R[1], 'name').err, '안 됨'); assert.equal(F.U.ready(R[1]), false); F.U.put(R[1], 'name', '라'); assert.equal(F.U.ready(R[1]), true);
});
test('답이 없음 = 그 묶음 모두 들어갔는지 모름(다시 안 보냄) · 뒤의 묶음은 보내지 않고 남음 · 다시 = 남은 줄 모두 · 찾은 줄로 봄', async () => {
  const F = mk(), R = [...'가나다라마바사아자차카타'].map((name) => F.U.add({ name })); F.how = { 가: { net: true, unsure: true, why: '끊김' } }; const r = await F.go(R); assert.deepEqual([r.unsure.length, r.fail.length, F.sent.length], [10, 2, 1]);
  F.U.put(R[0], 'memo', 'x'); assert.equal(F.U.ready(R[0]), false); assert.deepEqual(F.U.again(R[10], R), [R[10], R[11]]); await F.go(R); assert.deepEqual(F.sent.slice(1), ['카타']); F.SRV.s9 = { name: '가', memo: 'x' }; assert.equal(F.U.same(R[0], 's9'), true); F.U.adopt(R[0], 's9'); assert.equal(F.U.isNew(R[0]), false);
});
test('같은 줄 찾기는 기다리는 줄까지 한 번에 물음 · 그 사이 고친 줄만 다시 물음 · 못 물으면 다음에 다시', async () => {
  const asked = []; let no = null, open; const F = mk({ find: async (L) => { asked.push(L.map((v) => v.name).join('')); return L.map((v) => no || { ok: true, hit: v.name === '타' ? '이미 있음' : '' }); } }), R = [...'가나다라마바사아자차카타'].map((name) => F.U.add({ name })); F.gate = new Promise((ok) => { open = ok; });
  const p = F.go(R); await new Promise((ok) => setTimeout(ok, 1)); F.U.put(R[10], 'name', '파'); open(); const r = await p; assert.deepEqual(asked, ['가나다라마바사아자차카타', '파']); assert.deepEqual(F.sent, ['가나다라마바사아자차', '파']); assert.deepEqual(r.fail, [{ row: R[11], why: '이미 있음' }]);
  no = { ok: false, net: true, why: '끊김' }; const a = F.U.add({ name: '하' }); assert.equal((await F.go([a])).fail.length, 1); no = null; assert.equal((await F.go(F.U.again(a, [a]))).made.length, 1); assert.deepEqual(asked.slice(2), ['하', '하']);
});
test('같은 줄을 찾으면 보내지 않음 · 알고도 넣으면 묻지 않고 보냄 · 되돌린 줄은 보내지 않고 둠', async () => {
  let asked = 0; const F = mk({ find: async () => { asked++; return [{ ok: true, hit: '이미 있음' }]; } }), a = F.U.add({ name: '가' }); await F.go([a]); assert.equal(F.sent.length, 0); assert.equal(F.U.hit(a), true); assert.deepEqual(F.U.again(a, [a]), [a]); await F.go([a]); assert.deepEqual([F.sent, asked], [['가'], 1]);
  const b = F.U.add({ name: '나' }); F.U.rest(b); assert.equal(F.U.ready(b), false); assert.ok(F.U.bad(b, 'name').err);
});

test('미리 넣어 준 값: 적은 것으로 치지 않음(빨강 · 남은 것 없음) · 보낼 때는 같이 감', async () => {
  const F = mk(), a = F.U.add({}, { memo: '방문' }); assert.equal(F.U.value(a, 'memo'), '방문'); assert.equal(F.U.bad(a, 'name'), null); assert.equal(F.U.left([a]), 0); F.U.put(a, 'memo', '전화'); assert.equal(F.U.left([a]), 1);
});
