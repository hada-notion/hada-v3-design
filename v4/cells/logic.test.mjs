import test from 'node:test'; import assert from 'node:assert/strict'; import { next, plan, runs } from './logic.mjs';
test('한 번 누름: 빈 칸 · 진행 중 → 체크, 체크 → 풀기', () => { assert.deepEqual(['', '진행 중', '체크'].map((state) => next({ state }, '체크')), ['체크', '체크', '']); });
test('바뀌는 칸만 보냄 · 고칠 수 없는 칸은 빼고 까닭', () => {
  const C = [{ k: 1, state: '체크', lock: '학습활동' }, { k: 2, state: '체크' }, { k: 3, state: '' }];
  assert.deepEqual(plan(C, ''), { edits: [{ k: 2, was: '체크', v: '' }], locked: '학습활동' }); assert.deepEqual(plan(C, '체크'), { edits: [{ k: 3, was: '', v: '체크' }], locked: '' });
});
test('이어진 번호는 한 묶음 · 표기가 다르거나 끊기면 나눔', () => { assert.deepEqual(runs([{ k: 4, v: 'a' }, { k: 1, v: 'a' }, { k: 2, v: 'a' }, { k: 5, v: '' }]), [{ from: 1, to: 2, v: 'a' }, { from: 4, to: 4, v: 'a' }, { from: 5, to: 5, v: '' }]); });
