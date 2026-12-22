// 입력기 ⑨ 주간 시각 틀 — 작동 시험(node --test)
import test from 'node:test';
import assert from 'node:assert/strict';
import { sumText, init, on, view, mergeRows, overlaps } from './logic.mjs';

const mk = (x) => init(Object.assign({ rows: [{ d: '월', s: '10:00', e: '12:00' }, { d: '수', s: '14:00', e: '15:30' }] }, x));
const run = (s, evs) => { let r = { s, fx: [] }; evs.forEach((e) => { r = on(r.s, e); }); return r; };

test('처음: 요일 7칸 · 9시~22시 · 구간이 시 단위 자리로', () => {
  const v = view(mk()); assert.equal(v.days.length, 7); assert.equal(v.hours, 13); assert.equal(v.lines.length, 14); assert.equal(v.lines[0].t, '09:00');
  assert.deepEqual(v.blocks.map((b) => [b.c, b.top, b.h, b.sT, b.eT]), [[0, 1, 2, '10:00', '12:00'], [2, 5, 1.5, '14:00', '15:30']]);
  assert.equal(v.days[5].ink, '요일-토'); assert.equal(v.days[6].ink, '빨강-7'); assert.equal(v.days[0].ink, '회색-7');
});
test('요일이 틀에 없거나 끝이 시작보다 앞인 줄은 그리지 않음 · 틀 밖으로 나간 부분은 잘림', () => {
  const v = view(init({ days: '월화수목금', rows: [{ d: '토', s: '10:00', e: '11:00' }, { d: '월', s: '11:00', e: '10:00' }, { d: '화', s: '08:00', e: '10:00' }] }));
  assert.deepEqual(v.blocks.map((b) => [b.d, b.top, b.h]), [['화', 0, 1]]);
});
test('빈 곳 끌기 = 새 구간(15분 단위로 맞춤)', () => {
  const r = run(mk(), [{ type: 'down', part: 'g', c: 1, h: 13.1 }, { type: 'move', c: 1, h: 14.6 }]);
  const b = view(r.s).blocks.find((x) => x.i === -1); assert.deepEqual([b.d, b.sT, b.eT, b.drag], ['화', '13:00', '14:30', true]); assert.deepEqual(r.fx, []);
  const u = on(r.s, { type: 'up' }); assert.deepEqual(u.fx[0].v, [{ d: '월', s: '10:00', e: '12:00' }, { d: '화', s: '13:00', e: '14:30' }, { d: '수', s: '14:00', e: '15:30' }]);
  assert.equal(view(u.s).dragging, false);
});
test('새 구간을 위로 끌면 시작이 올라감 · 다른 요일로 끌어도 처음 요일 그대로', () => {
  const r = run(mk(), [{ type: 'down', part: 'g', c: 1, h: 13 }, { type: 'move', c: 3, h: 11.5 }, { type: 'up' }]);
  assert.deepEqual(r.fx[0].v.find((x) => x.d === '화'), { d: '화', s: '11:30', e: '13:15' });
});
test('빈 곳을 끌지 않고 누르기만 = 한 시간짜리 구간', () => {
  const r = run(mk(), [{ type: 'down', part: 'g', c: 4, h: 9.9 }, { type: 'up' }]); assert.deepEqual(r.fx[0].v.find((x) => x.d === '금'), { d: '금', s: '09:45', e: '10:45' });
});
test('새 구간은 틀 끝을 넘지 않음', () => {
  const r = run(mk(), [{ type: 'down', part: 'g', c: 4, h: 21.95 }, { type: 'move', c: 4, h: 30 }, { type: 'up' }]); assert.deepEqual(r.fx[0].v.find((x) => x.d === '금'), { d: '금', s: '21:45', e: '22:00' });
});
test('구간 끌기 = 옮기기(길이 그대로 · 요일도 바뀜 · 틀 안에서만)', () => {
  let r = run(mk(), [{ type: 'down', part: 'b', i: 0, c: 0, h: 10.5 }, { type: 'move', c: 3, h: 13.5 }, { type: 'up' }]);
  assert.deepEqual(r.fx[0].v, [{ d: '수', s: '14:00', e: '15:30' }, { d: '목', s: '13:00', e: '15:00' }]);
  r = run(mk(), [{ type: 'down', part: 'b', i: 0, c: 0, h: 10.5 }, { type: 'move', c: 0, h: 40 }, { type: 'up' }]); assert.deepEqual(r.fx[0].v[0], { d: '월', s: '20:00', e: '22:00' });
});
test('위 끝 끌기 = 시작을 늘임(최소 길이 = 맞춤 단위)', () => {
  let r = run(mk(), [{ type: 'down', part: 't', i: 0, c: 0, h: 10 }, { type: 'move', c: 0, h: 9.26 }, { type: 'up' }]); assert.deepEqual(r.fx[0].v[0], { d: '월', s: '09:15', e: '12:00' });
  r = run(mk(), [{ type: 'down', part: 't', i: 0, c: 0, h: 10 }, { type: 'move', c: 0, h: 15 }, { type: 'up' }]); assert.deepEqual(r.fx[0].v[0], { d: '월', s: '11:45', e: '12:00' });
});
test('아래 끝 끌기 = 끝을 늘임(최소 길이 · 틀 끝까지만)', () => {
  let r = run(mk(), [{ type: 'down', part: 'u', i: 1, c: 2, h: 15.5 }, { type: 'move', c: 2, h: 17 }, { type: 'up' }]); assert.deepEqual(r.fx[0].v[1], { d: '수', s: '14:00', e: '17:00' });
  r = run(mk(), [{ type: 'down', part: 'u', i: 1, c: 2, h: 15.5 }, { type: 'move', c: 2, h: 3 }, { type: 'up' }]); assert.deepEqual(r.fx[0].v[1], { d: '수', s: '14:00', e: '14:15' });
  r = run(mk(), [{ type: 'down', part: 'u', i: 1, c: 2, h: 15.5 }, { type: 'move', c: 2, h: 99 }, { type: 'up' }]); assert.deepEqual(r.fx[0].v[1], { d: '수', s: '14:00', e: '22:00' });
});
test('구간 누르기 = 고름(× 가 보임) · 한 번 더 = 풂 · 저장 없음', () => {
  let r = run(mk(), [{ type: 'down', part: 'b', i: 1, c: 2, h: 14.5 }, { type: 'up' }]); assert.deepEqual(r.fx, []);
  const v = view(r.s); assert.equal(v.blocks[1].sel, true); assert.equal(v.blocks[1].xOn, true); assert.deepEqual(v.sel, { d: '수', s: '14:00', e: '15:30', i: 1 });
  r = run(r.s, [{ type: 'down', part: 'b', i: 1, c: 2, h: 14.5 }, { type: 'up' }]); assert.equal(view(r.s).sel, null);
});
test('× = 그 구간 지움', () => { const r = on(mk(), { type: 'down', part: 'x', i: 0 }); assert.deepEqual(r.fx, [{ t: 'save', v: [{ d: '수', s: '14:00', e: '15:30' }] }]); });
test('같은 요일에 겹치거나 맞닿으면 하나로 합쳐 저장', () => {
  let r = run(mk(), [{ type: 'down', part: 'g', c: 0, h: 12 }, { type: 'move', c: 0, h: 13 }, { type: 'up' }]); assert.deepEqual(r.fx[0].v[0], { d: '월', s: '10:00', e: '13:00' }); assert.equal(r.fx[0].v.length, 2);
  r = run(mk(), [{ type: 'down', part: 'b', i: 1, c: 2, h: 14 }, { type: 'move', c: 0, h: 11 }, { type: 'up' }]); assert.deepEqual(r.fx[0].v, [{ d: '월', s: '10:00', e: '12:30' }]);
});
test('merge:false = 합치지 않고 딸린 값도 그대로', () => {
  const s = init({ merge: false, rows: [{ d: '월', s: '10:00', e: '12:00', room: '예시실1' }, { d: '월', s: '13:00', e: '14:00', room: '예시실2' }] });
  const r = run(s, [{ type: 'down', part: 'b', i: 1, c: 0, h: 13 }, { type: 'move', c: 0, h: 11 }, { type: 'up' }]);
  assert.deepEqual(r.fx[0].v, [{ d: '월', s: '10:00', e: '12:00', room: '예시실1' }, { d: '월', s: '11:00', e: '12:00', room: '예시실2' }]);
  assert.deepEqual(overlaps(r.fx[0].v), [[0, 1]]);
});
test('겹침 판정: 맞닿기만 한 것 · 다른 요일은 겹침 아님', () => {
  assert.deepEqual(overlaps([{ d: '월', s: '10:00', e: '11:00' }, { d: '월', s: '11:00', e: '12:00' }, { d: '화', s: '10:30', e: '11:30' }]), []);
  assert.deepEqual(mergeRows(['월', '화'], [{ d: '화', s: 9, e: 10 }, { d: '월', s: 11, e: 12 }, { d: '월', s: 10, e: 11 }]), [{ d: '월', s: 10, e: 12 }, { d: '화', s: 9, e: 10 }]);
});
test('고른 구간의 딸린 값 바꾸기(patch) = 바로 저장 · 고름 유지', () => {
  const s = init({ merge: false, rows: [{ d: '월', s: '10:00', e: '12:00', room: '예시실1' }] });
  let r = run(s, [{ type: 'down', part: 'b', i: 0, c: 0, h: 10 }, { type: 'up' }]); r = on(r.s, { type: 'patch', patch: { room: '예시실2' } });
  assert.deepEqual(r.fx, [{ t: 'save', v: [{ d: '월', s: '10:00', e: '12:00', room: '예시실2' }] }]); assert.equal(view(r.s).sel.room, '예시실2');
  assert.deepEqual(on(mk(), { type: 'patch', patch: { room: 'x' } }).fx, []);
});
test('읽기 전용 배경(수업 등)은 그리기만 · 끌기 대상 아님', () => {
  const v = view(mk({ bg: [{ d: '월', s: '09:00', e: '10:00', t: '예시반' }, { d: '화', s: '20:00', e: '23:00', out: true }] }));
  assert.deepEqual(v.bg.map((b) => [b.c, b.top, b.h, b.t, b.out]), [[0, 0, 1, '예시반', false], [1, 11, 2, '', true]]); assert.equal(v.bg[0].tip, '예시반 · 09:00–10:00 (읽기 전용)');
});
test('끌기 없이 온 move · up, 없는 줄을 잡은 down = 아무 일 없음', () => {
  const s = mk(); assert.equal(on(s, { type: 'move', c: 0, h: 10 }).s, s); assert.equal(on(s, { type: 'up' }).s, s); assert.equal(on(s, { type: 'down', part: 'b', i: 9, c: 0, h: 10 }).s, s);
});
test('끄는 동안에는 고름 표시를 끔 · 제자리로 돌아온 끌기는 옮긴 것으로 침', () => {
  let r = run(mk(), [{ type: 'down', part: 'b', i: 0, c: 0, h: 10 }, { type: 'up' }, { type: 'down', part: 'b', i: 0, c: 0, h: 10 }, { type: 'move', c: 0, h: 11 }]);
  assert.equal(view(r.s).blocks[0].sel, false); r = run(r.s, [{ type: 'move', c: 0, h: 10 }, { type: 'up' }]); assert.equal(r.fx[0].t, 'save'); assert.equal(view(r.s).sel, null);
});

test('요약 한 줄: 시각이 같은 이어진 요일은 묶고, 떨어진 요일은 따로', () => {
  const D = '월화수목금토일'.split('');
  assert.equal(sumText(D, []), '');
  assert.equal(sumText(D, '월화수목금'.split('').map((d) => ({ d, s: '09:00', e: '18:00' }))), '월–금 09:00–18:00');
  assert.equal(sumText(D, [{ d: '수', s: '14:00', e: '16:00' }, { d: '월', s: '14:00', e: '16:00' }]), '월 14:00–16:00 · 수 14:00–16:00');
  assert.equal(sumText(D, [{ d: '월', s: '13:00', e: '15:00' }, { d: '월', s: '09:00', e: '12:00' }, { d: '화', s: '09:00', e: '12:00' }]), '월 09:00–12:00, 13:00–15:00 · 화 09:00–12:00');
  assert.equal(view(init({ rows: [{ d: '토', s: '10:00', e: '12:30' }] })).sumT, '토 10:00–12:30');
});
