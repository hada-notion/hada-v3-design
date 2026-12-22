import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shared, sideRows } from './side-rows.mjs';

const make = () => { const Q = { srv: 1, S: null, D: null, no: false, reads: 0 }; Q.m = sideRows({ fetch: async () => { Q.reads++; return Q.no ? null : { v: Q.srv }; }, take: (x) => { Q.S = x.v; }, reset: () => { Q.D = Q.S; } }); return Q; };
test('처음 읽기는 한 번 · 못 읽으면 no, 다시 읽으면 ok', async () => {
  const q = make(); q.no = true; await Promise.all([q.m.load(), q.m.load()]); assert.equal(q.reads, 1); assert.equal(q.m.state(), 'no');
  q.no = false; let n = 0; const off = q.m.watch(() => n++); await q.m.again(); assert.deepEqual([q.m.state(), q.D, n], ['ok', 1, 1]); off(); await q.m.again(); assert.equal(n, 1);
});
test('하나씩 차례로 보내고 · 보내는 동안 화면 값은 그대로 · 다 끝나면 서버 값', async () => {
  const q = make(), log = []; await q.m.load();
  const job = (k) => async () => { log.push(k + '시작'); await 0; q.srv = k; await q.m.read(); log.push(k + '끝'); };
  q.D = 'A'; const a = q.m.commit((f) => f(), job('a')); q.D = 'B'; const b = q.m.commit((f) => f(), job('b')); assert.equal(q.m.busy(), true); await q.m.again(); assert.equal(q.D, 'B');
  await a; assert.equal(q.D, 'B'); await b; assert.deepEqual([q.D, q.m.busy()], ['b', false]); assert.deepEqual(log, ['a시작', 'a끝', 'b시작', 'b끝']);
});
test('늦게 온 옛 답은 버림', async () => {
  const R = []; let S = null; const m = sideRows({ fetch: () => new Promise((ok) => R.push(ok)), take: (x) => { S = x; }, reset() {} });
  const a = m.read(), b = m.read(); R[1]('새'); await b; R[0]('옛'); await a; assert.equal(S, '새');
});
test('같은 열쇠 = 같은 한 벌, 마지막이 그만 쓰면 놓음', () => {
  let made = 0, stop = 0; const S = shared(() => { made++; return { stop: () => stop++ }; }), a = S('k'), b = S('k'); assert.equal(a.m, b.m); a.off(); a.off(); assert.equal(stop, 0); b.off(); assert.equal(stop, 1); S('k'); assert.equal(made, 2);
});
