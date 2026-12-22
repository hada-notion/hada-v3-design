import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rowTone, tableRules } from './row-tone.mjs';

const RULE = { 칸: 'status', 목록: 'student_status', 끝맞춤: { ' 등록': '등록' }, 먼저: [{ 칸: '수강.paused', 열: '휴원중', 값: 'true', 색: '회색' }] };
const OPTS = [{ v: '신규문의', c: '노랑' }, { v: '등록', c: '파랑' }, { v: '퇴원', c: '빨강' }];
const of = (st, off = []) => rowTone(RULE, (k) => (k === '휴원중' ? off : [st]), '상태', OPTS);

test('차례: 먼저 → 목록 → 끝맞춤 → 회색', () => {
  assert.equal(of('퇴원'), '빨강'); assert.equal(of('등록'), '파랑'); assert.equal(of('2관·3관 등록'), '파랑'); assert.equal(of('처음 보는 값'), '회색');
  assert.equal(of('등록', ['false', 'true']), '회색'); assert.equal(of('등록', ['false']), '파랑');
});
test('규칙이 없으면 · 목록을 못 받았으면 회색', () => { assert.equal(rowTone(null, () => ['등록'], '상태', OPTS), '회색'); assert.equal(rowTone(RULE, () => ['등록'], '상태', []), '회색'); });
test('규칙은 한 번만 받음 · 못 받았으면 다음에 다시', async () => {
  let n = 0; const f = tableRules(async () => { if (++n === 1) throw new Error('끊김'); return { ok: true, optionLists: { gender: { closed: true } }, tables: { students: { icon: { 색: RULE } }, schools: { icon: { 색: null } }, x: { icon: null } } }; });
  assert.deepEqual(await f(), { tone: {}, lists: {} }); assert.deepEqual(await f(), { tone: { students: RULE, schools: null, x: null }, lists: { gender: { closed: true } } }); await f(); assert.equal(n, 2);
});
