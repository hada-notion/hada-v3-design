import test from 'node:test';
import assert from 'node:assert/strict';
import { KEYS, whereOf } from './keys.mjs';
/* 작은 흉내: 초점 하나와 그 위 자리들 · 화면에 고른 표시 */
const el = (tag, cls = '', ups = {}, x = {}) => ({ tagName: tag, type: x.type || '', classList: { contains: (c) => cls.split(' ').includes(c) }, hasAttribute: (k) => k === x.attr, closest: (q) => Object.entries(ups).filter(([k]) => q.split(',').includes(k)).map(([, v]) => v)[0] || null, querySelectorAll: () => [] });
const box = (hits, cls = '') => ({ classList: { contains: (c) => cls.split(' ').includes(c) }, querySelectorAll: (q) => hits[q] || [] }), see = (x = {}) => Object.assign({ getClientRects: () => [1], querySelector: () => null }, x);
const doc = (a, hits = {}) => ({ activeElement: a, body: {}, querySelectorAll: (q) => hits[q] || [] });
test('평소 = 일반 · 표의 칸 · 줄 · 카드 · 체크 · 일정 · 날짜를 고르면 그 키', () => {
  const B = el('BODY'); assert.equal(whereOf(doc(B)), '일반');
  const cell = box({ '.tb-c.sel': [see()] }), line = box({ '.tb-c.sel': [see()], '.tb-row[aria-selected="true"]': [see()] }); assert.equal(whereOf(doc(el('TEXTAREA', 'in-t idle', { '.tbx': cell }))), '표'); assert.equal(whereOf(doc(el('TEXTAREA', 'in-t idle', { '.tbx': line }))), '줄'); assert.equal(whereOf(doc(el('DIV', '', { '.tbx': box({}) }))), '일반');
  assert.equal(whereOf(doc(el('DIV', '', { '.bd': box({ '.bd-r.on': [see()] }) }))), '목록'); assert.equal(whereOf(doc(el('DIV', '', { '.bd': box({ '.bd-r.on': [see({ querySelector: () => ({}) })] }) }))), '체크');
  assert.equal(whereOf(doc(B, { '.cx-ev.on': [see()] })), '일정'); assert.equal(whereOf(doc(B, { '.cx .at': [see()] })), '날짜'); assert.equal(whereOf(doc(B, { '.cx-ev.on': [see({ getClientRects: () => [] })] })), '일반');
});
test('글을 쓰는 자리 = 편집기의 키 · 피드는 게시 · 보기만이면 일반 · 입력창은 저장과 취소', () => {
  assert.equal(whereOf(doc(el('HADA-DOC'))), '기록'); assert.equal(whereOf(doc(el('HADA-DOC', '', { '.bw': {} }))), '피드'); assert.equal(whereOf(doc(el('HADA-DOC', '', {}, { attr: 'readonly' }))), '일반');
  assert.equal(whereOf(doc(el('INPUT', '', { '.if-r': box({}, 'on') }))), '입력'); assert.equal(whereOf(doc(el('DIV', '', { '.if-r': box({}, 'on') }))), '정보');
  assert.ok(KEYS.기록.some(([k]) => k === '/')); assert.deepEqual([KEYS.기록.at(-1)[1], KEYS.피드.at(-1)[1]], ['저장', '게시']); assert.ok(Object.values(KEYS).every((L) => L.length <= 8 && new Set(L.map((k) => k[0])).size === L.length));
});
