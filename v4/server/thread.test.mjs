import { test } from 'node:test';
import assert from 'node:assert/strict';
import { threads, tree } from './thread.mjs';

const c = (id, reply_to) => ({ id, reply_to: reply_to || null });
test('답글은 첫 댓글 밑에 · 첫 댓글을 못 받은 답글은 홀로', () => {
  assert.deepEqual(tree([c('a'), c('b'), c('c', 'a'), c('d', '없음')]).map((q) => [q.x.id, q.re.map((x) => x.id)]), [['a', ['c']], ['b', []], ['d', []]]);
});
test('같은 줄 = 같은 방 · 읽기는 한 번 · 달면 다시 읽음 · 거절 글 그대로 · 끊기면 까닭', async () => {
  const sent = []; let no = null; const at = threads(async (q) => { sent.push(q); if (no) return no; return q.op === 'thread' ? { ok: true, rows: sent.filter((x) => x.op === 'threadPost').map((x, i) => c('n' + i, x.replyTo)) } : { ok: true }; });
  const a = at('records', 'r1'), b = at('records', 'r1'); assert.equal(a.m, b.m); await Promise.all([a.m.load(), b.m.load()]); assert.equal(sent.length, 1); let n = 0; b.m.watch(() => n++);
  assert.equal((await a.m.post('글', 'n9')).ok, true); assert.deepEqual(sent[1], { op: 'threadPost', room: { t: 'records', id: 'r1' }, body: '글', replyTo: 'n9' }); assert.deepEqual([b.m.rows().length, n], [1, 1]);
  no = { ok: false, why: '없는 댓글이에요' }; assert.equal((await a.m.drop('x')).why, '없는 댓글이에요'); no = { ok: false, why: 'net' }; assert.match((await a.m.react('x')).why, /인터넷/); assert.equal(a.m.state(), 'ok');
});
