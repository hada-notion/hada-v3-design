// 여러 줄 붙여넣기 작동 층 시험 — 메뉴와 무관한 예시 칸 셋, 보내기는 가짜
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX, pasteModel } from './logic.mjs';

const COLS = [{ key: 'name', label: '이름', names: ['성명'] }, { key: 'phone', label: '연락처', kind: '전화' }, { key: 'memo', label: '메모' }];
function mk(o = {}) {
  const F = { sent: [], have: [], calls: 0 };
  F.m = pasteModel(Object.assign({ cols: COLS, need: ['name'], check: (c, t) => { F.calls++; return c.kind === '전화' && !/^\d{3}-?\d{4}-?\d{4}$/.test(t) ? { v: '', err: '번호 꼴이 틀림' } : { v: t, err: '' }; }, keys: (v) => (v.name && v.phone ? [{ k: v.name + v.phone, t: '이름 · 번호' }] : []), have: () => F.have,
    send: async (v) => { F.sent.push(v.name); await new Promise((ok) => setTimeout(ok, 1)); return F.how ? F.how(v) : { ok: true, row: 'r-' + v.name }; } }, o)); return F;
}
const kinds = (m) => m.rows().map((r) => m.line(r).kind), ph = (n) => '010-0000-000' + n;
const run = (F) => F.m.run(() => {});

test('첫 줄이 머리글이면 짝 지음(같은 이름 · 비슷한 이름) · 빈 열 · 빈 줄은 뺌 · 짝이 없는 열은 넣지 않음', () => {
  const { m } = mk(); assert.equal(m.take([['성 명', '', '연락처', '학년'], ['', '', '', ''], ['예시 하나', '', ph(1), '중1']]), ''); const v = m.view();
  assert.equal(v.head, true); assert.deepEqual(v.fields.map((f) => [f.name, f.key, f.how, f.first]), [['성 명', 'name', '비슷한 이름', '예시 하나'], ['연락처', 'phone', '이름이 같음', ph(1)], ['학년', '', '', '중1']]); assert.equal(v.total, 1); assert.deepEqual(m.lost(), []);
});
test('머리글이 없으면 사람이 고름 · 이미 쓰인 칸을 고르면 옮겨 감 · 머리글 켜고 끄기', () => {
  const { m } = mk(); m.take([['예시 하나', ph(1)], ['예시 둘', ph(2)]]); assert.equal(m.view().head, false); assert.deepEqual(m.lost(), ['name']); m.pair(1, 'name'); m.pair(0, 'name'); assert.deepEqual(m.view().fields.map((f) => f.key), ['name', '']); assert.equal(m.view().total, 2); m.head(true); assert.equal(m.view().total, 1); assert.deepEqual(m.lost(), ['name']);
});
test('받을 수 없는 것: 빈 글 · 머리글뿐 · 너무 많은 줄', () => {
  const { m } = mk(); assert.ok(m.take([['', '']])); assert.ok(m.take([['이름', '연락처']])); assert.ok(m.take(Array.from({ length: MAX + 1 }, () => ['가']))); assert.equal(m.take([['이름']].concat(Array.from({ length: MAX }, () => ['가']))), ''); assert.ok(m.fill(Array.from({ length: MAX + 1 }, () => ['가']), ['name']));
});
test('살피기: 빈 꼭 칸 · 틀린 꼴 = 고칠 칸 · 이미 있음과 위 줄과 같음 = 기본으로 뺌, 다시 넣을 수 있음 · 고치면 다시 살핌', () => {
  const F = mk({ rule: (v) => (v.memo === '금지' ? { memo: '안 되는 말' } : {}) }), { m } = F; F.have = ['예시 셋' + ph(3)]; m.fill([['예시 하나', ph(1), ''], ['', '12', '금지'], ['예시 셋', ph(3), ''], ['예시 하나', ph(1), '']], ['name', 'phone', 'memo']); const R = m.rows();
  assert.deepEqual(kinds(m), ['ok', 'bad', 'same', 'same']); assert.deepEqual(m.line(R[1]).bad, { name: '비어 있음', phone: '번호 꼴이 틀림', memo: '안 되는 말' }); assert.equal(m.value(R[1], 'phone'), '12'); assert.ok(m.line(R[3]).say.startsWith('위 줄과')); assert.equal(m.count().on, 1);
  assert.ok(m.pick(R[1], true)); assert.equal(m.pick(R[2], true), ''); assert.equal(m.count().on, 2); m.pick(R[0], false); assert.deepEqual(kinds(m), ['off', 'bad', 'same', 'ok'], '앞 줄을 빼면 뒤 줄이 넣을 줄'); m.pick(R[0], true); assert.equal(m.line(R[3]).kind, 'same');
  assert.equal(m.set([{ row: R[1], col: 'name', v: '예시 둘' }, { row: R[1], col: 'phone', v: ph(2) }, { row: R[1], col: 'memo', v: '' }, { row: R[0], col: 'name', v: '예시 하나' }]), 3); assert.equal(m.line(R[1]).kind, 'ok'); m.undo(); assert.equal(m.line(R[1]).kind, 'bad'); m.redo(); assert.equal(m.line(R[1]).kind, 'ok');
});
test('같은 글은 한 번만 살핌', () => { const F = mk(); F.m.fill(Array.from({ length: 300 }, () => ['예시', '', '같은 메모']), ['name', 'phone', 'memo']); F.m.count(); assert.equal(F.calls, 2); });
test('보내기: 한 줄의 거절이 다른 줄을 막지 않음 · 동시에 넷까지 · 못 넣은 줄만 남고 고쳐서 다시', async () => {
  const F = mk(); let now = 0, top = 0; F.m.fill(Array.from({ length: 30 }, (_, i) => ['예시 ' + i, i === 7 ? '틀림' : '', '']), ['name', 'phone', 'memo']);
  F.how = (v) => (v.name === '예시 3' ? { ok: false, why: '권한 없음' } : { ok: true, row: v.name }); const ticks = [];
  const m2 = pasteModel({ cols: COLS, need: ['name'], check: (c, t) => ({ v: t, err: '' }), keys: () => [], have: () => [], send: async () => { top = Math.max(top, ++now); await new Promise((ok) => setTimeout(ok, 1)); now--; return { ok: true, row: 'x' }; } }); m2.fill(Array.from({ length: 20 }, () => ['가']), ['name']); await m2.run(() => {}); assert.equal(top, 4);
  const r = await F.m.run((a, b) => ticks.push([a, b])); assert.equal(r.added.length, 28); assert.equal(r.halt, ''); assert.deepEqual(ticks.at(-1), [29, 29]); assert.deepEqual(kinds(F.m), ['refused', 'bad']); const s = F.m.sum(r); assert.equal(s.left, 2); assert.deepEqual(s.groups.map((g) => g.why).sort(), ['권한 없음', '연락처 번호 꼴이 틀림']);
  F.how = null; F.sent = []; F.m.set([{ row: F.m.rows()[1], col: 'phone', v: '' }]); const r2 = await run(F); assert.deepEqual(F.sent, ['예시 3', '예시 7']); assert.equal(r2.added.length, 2); assert.deepEqual(F.m.rows(), []);
});
test('끊김: 들어간 줄 · 알 수 없는 줄 · 보내지 않은 줄을 가름 · 알 수 없는 줄은 다음에도 저절로 가지 않음', async () => {
  const F = mk(); F.m.fill(Array.from({ length: 12 }, (_, i) => ['예시 ' + i]), ['name']); F.how = (v) => (+v.name.slice(3) >= 5 ? { ok: false, unsure: true, net: true, why: '끊김' } : { ok: true, row: v.name });
  const r = await run(F); assert.equal(r.halt, 'net'); assert.equal(r.added.length, 5); const c = F.m.count(); assert.equal(c.unsure, F.sent.length - 5); assert.equal(c.unsure + c.ok, 7); assert.ok(c.ok >= 3); const s = F.m.sum(r); assert.deepEqual(s.groups.map((g) => g.why).sort(), ['들어갔는지 확인 필요', '아직 보내지 않음']); assert.equal(s.left, 7);
  F.how = null; const was = new Set(F.sent); F.sent = []; const r2 = await run(F); assert.equal(r2.added.length, c.ok); assert.ok(F.sent.every((n) => !was.has(n)), '보냈던 줄은 다시 보내지 않음'); assert.deepEqual([...new Set(kinds(F.m))], ['unsure']);
  F.m.set([{ row: F.m.rows()[0], col: 'memo', v: '고침' }]); assert.equal(F.m.line(F.m.rows()[0]).kind, 'unsure', '고쳐도 알 수 없는 줄'); F.m.pick(F.m.rows()[0], true); F.sent = []; await run(F); assert.equal(F.sent.length, 1);
});
test('보내기 전에 막힌 것(net · unsure 아님) = 보내지 않은 줄 · 멈춤 = 보낸 것만 끝내고 나머지는 그대로', async () => {
  const F = mk(); F.m.fill([['예시 하나'], ['예시 둘']], ['name']); F.how = () => ({ ok: false, net: true, why: '끊김' }); await run(F); assert.deepEqual(kinds(F.m), ['ok', 'ok']);
  const G = mk(); G.m.fill(Array.from({ length: 20 }, (_, i) => ['예시 ' + i]), ['name']); const p = run(G); G.m.stop(); const r = await p; assert.equal(r.halt, 'stop'); assert.equal(r.added.length, 4); assert.equal(G.m.count().ok, 16);
});
test('보내기 직전 한 번 더 찾기: 있으면 보내지 않고 뺌 · 알고도 넣으면 다시 묻지 않음 · 못 물으면 보내지 않음', async () => {
  let asked = 0; const F = mk({ find: async (v) => { asked++; return v.name === '예시 둘' ? { ok: true, hit: '예시 2관에 이미 있음' } : { ok: true, hit: '' }; } }); F.m.fill([['예시 하나'], ['예시 둘']], ['name']); let r = await run(F); assert.deepEqual(F.sent, ['예시 하나']); assert.deepEqual(kinds(F.m), ['same']); assert.equal(F.m.sum(r).groups[0].why, '예시 2관에 이미 있음');
  F.m.pick(F.m.rows()[0], true); asked = 0; r = await run(F); assert.equal(asked, 0); assert.equal(r.added.length, 1);
  const G = mk({ find: async () => ({ ok: false, net: true }) }); G.m.fill([['예시 하나']], ['name']); r = await run(G); assert.equal(r.halt, 'net'); assert.deepEqual(G.sent, []); assert.deepEqual(kinds(G.m), ['ok']);
});
