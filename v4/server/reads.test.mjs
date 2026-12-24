// 읽기 모아 보내기 시험 — 보내기는 가짜
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reads } from './reads.mjs';

const S = (name) => ({ op: 'slice', name }), wait = () => new Promise((r) => setTimeout(r, 5));
function mk(old) { const F = { sent: [], now: 0, top: 0, hold: [] };
  F.r = reads(async (q) => { F.sent.push(q); F.top = Math.max(F.top, ++F.now); await new Promise((r) => F.hold.push(r)); F.now--; if (F.down) throw new Error('net'); if (F.no) return { ok: false, why: F.no }; if (q.op !== 'reads') return { ok: true, of: q.name }; return old ? { ok: false, why: '없는 요청(op)' } : { ok: true, answers: q.asks.map((x) => ({ ok: true, of: x.name })) }; });
  F.flow = async () => { for (let i = 0; i < 40; i++) { await new Promise((r) => setTimeout(r, 1)); F.hold.splice(0).forEach((f) => f()); } }; return F; }
const names = (n) => Array.from({ length: n }, (_, i) => S('v' + i));

test('같은 때 부른 읽기는 세 묶음까지 · 답은 저마다 자기 것', async () => {
  const F = mk(), P = Promise.all(names(19).map(F.r.read)); await F.flow(); assert.deepEqual((await P).map((x) => x.of), names(19).map((x) => x.name)); assert.equal(F.top, 3); assert.equal(F.sent.length, 3); assert.ok(F.sent.every((q) => q.asks.length <= 8));
});
test('똑같은 물음은 한 번만 · 답은 서로 다른 것(한쪽이 고쳐도 다른 쪽은 그대로)', async () => {
  const F = mk(), P = Promise.all([F.r.read(S('a')), F.r.read(S('a'))]); await F.flow(); const [a, b] = await P; assert.equal(F.sent.length, 1); assert.deepEqual(a, b); assert.notEqual(a, b);
});
test('저장이 끼면 앞에 보낸 읽기의 답을 나누지 않음 · 답이 온 뒤에는 새로 물음', async () => {
  const F = mk(), a = F.r.read(S('a')); await wait(); const b = F.r.read(S('a')); F.r.stir(); const c = F.r.read(S('a')); await F.flow(); await Promise.all([a, b, c]); assert.equal(F.sent.length, 2); const d = F.r.read(S('a')); await F.flow(); await d; assert.equal(F.sent.length, 3);
});
test('묶음을 모르는 서버: 하나씩, 셋까지만 나란히', async () => {
  const F = mk(true), P = Promise.all(names(10).map(F.r.read)); await F.flow(); assert.deepEqual((await P).map((x) => x.of), names(10).map((x) => x.name)); assert.equal(F.top, 3);
});
test('거절은 모두에게 같은 까닭 · 연결 끊김은 거절된 Promise · 그 뒤에도 다시 물을 수 있음', async () => {
  const F = mk(); F.no = '로그인 정보 없음'; let P = Promise.all(names(4).map(F.r.read)); await F.flow(); assert.ok((await P).every((x) => x.why === F.no));
  F.no = ''; F.down = true; P = Promise.allSettled(names(4).map(F.r.read)); await F.flow(); assert.ok((await P).every((x) => x.status === 'rejected')); F.down = false; const p = F.r.read(S('v0')); await F.flow(); assert.equal((await p).of, 'v0');
});
test('메뉴 구성은 혼자 감: 늦어도 같이 부른 표는 먼저 옴 · 나란히 셋은 그대로', async () => {
  const F = mk(), Q = names(12); Q.splice(2, 0, { op: 'menuSpec' }); const P = Promise.all(Q.map(F.r.read)); await F.flow(); await P; assert.equal(F.top, 3); assert.equal(F.sent.filter((q) => q.op === 'menuSpec').length, 1); assert.ok(F.sent.every((q) => q.op !== 'reads' || q.asks.every((x) => x.op !== 'menuSpec')));
});
test('저장 · me 는 모으지 않음', () => { const F = mk(); assert.deepEqual([S('a'), { op: 'edits' }, { op: 'me' }, null].map(F.r.is), [true, false, false, false]); });
