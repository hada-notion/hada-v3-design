// 입력기 ⑧ 시간 격자 — 작동 시험(node --test)
import test from 'node:test';
import assert from 'node:assert/strict';
import { init, on, view } from './logic.mjs';

const WHO = ['예시강사1', '예시강사2'];
const base = (x) => init(Object.assign({ whoList: WHO, day0: '2027-01-04', today: '2027-01-04',
  busy: (day, w) => (w === '예시강사1' ? [{ s: '10:00', e: '11:00', kind: 'class' }, { s: '14:00', e: '15:00', kind: 'leave' }, { s: '16:00', e: '16:30', kind: 'consult', t: '예시 상담' }] : []),
  work: (w) => (w === '예시강사2' ? [{ s: '13:00', e: '18:00' }] : null) }, x));

test('처음: 9시~21시 30분 칸 24개 · 줄 = 직원 · 보는 날 = day0', () => {
  const v = view(base()); assert.equal(v.nCols, 24); assert.equal(v.rows.length, 2); assert.equal(v.dayT, '2027.01.04 (월)'); assert.equal(v.sumOn, false); assert.equal(v.noneOn, false);
  assert.deepEqual(v.hd.slice(0, 2), [{ t: '9', span: 2 }, { t: '10', span: 2 }]);
});
test('값에 날짜가 있으면 그 날부터 보임 · 직원이 없으면 빈 안내', () => {
  assert.equal(view(init({ at: '2027-02-01T10:00', whoList: WHO, day0: '2027-01-04' })).day, '2027-02-01');
  assert.equal(view(init({ whoList: [], today: '2027-01-04' })).noneOn, true);
});
test('바쁜 칸 · 휴가 칸 · 근무 밖 칸이 배경으로 보임(값 이름)', () => {
  const v = view(base()), a = v.rows[0].cells, b = v.rows[1].cells;
  assert.equal(a[0].bg, '회색-1'); assert.equal(a[2].bg, '회색-3'); assert.equal(a[2].tip, '10:00 · 수업 있음'); assert.equal(a[10].bg, '주황-2'); assert.equal(a[10].tip, '14:00 · 휴가');
  assert.equal(a[14].tip, '16:00 · 예시 상담');
  assert.equal(b[0].bg, '회색-2'); assert.equal(b[0].hatch, true); assert.equal(b[0].tip, '09:00 · 근무 시간 아님'); assert.equal(b[8].bg, '회색-1'); assert.equal(b[8].hatch, false);
});
test('빈 칸 한 번 누름 = 일시 · 길이 · 담당을 함께 정함', () => {
  const r = on(base(), { type: 'pick', wi: 1, mi: 8 });
  assert.deepEqual(r.fx, [{ t: 'save', v: { at: '2027-01-04T13:00', len: 40, who: '예시강사2' } }]);
  const v = view(r.s); assert.equal(v.sumOn, true); assert.equal(v.sumT, '예시강사2 · 2027.01.04 13:00~13:40'); assert.equal(v.warnOn, false);
  assert.deepEqual(v.rows[1].cells.filter((c) => c.sel).map((c) => c.t), ['13:00', '13:30']); assert.equal(v.rows[1].cells[8].bg, '강조');
});
test('바쁜 칸도 막지 않고 경고 줄만', () => {
  const r = on(base(), { type: 'pick', wi: 0, mi: 2 }); assert.equal(r.fx[0].t, 'save');
  assert.equal(view(r.s).warnT, '예시강사1 10:00~11:00 수업와 겹칩니다');
  assert.equal(view(on(base(), { type: 'pick', wi: 0, mi: 14 }).s).warnT, '예시강사1 16:00~16:30 예시 상담와 겹칩니다');
});
test('근무 밖 칸도 막지 않고 경고 줄만', () => {
  const r = on(base(), { type: 'pick', wi: 1, mi: 0 }); assert.equal(r.fx[0].v.at, '2027-01-04T09:00'); assert.equal(view(r.s).warnT, '예시강사2 근무 시간이 아닙니다');
});
test('길이 단추 = 구간 길이를 바꿔 저장 · 고른 단추가 켜짐', () => {
  let r = on(base(), { type: 'pick', wi: 1, mi: 8 }); r = on(r.s, { type: 'len', n: 90 });
  assert.deepEqual(r.fx, [{ t: 'save', v: { at: '2027-01-04T13:00', len: 90, who: '예시강사2' } }]);
  const v = view(r.s); assert.deepEqual(v.lens.map((x) => x.on), [false, false, false, true]); assert.equal(v.lens[3].bg, '강조-연한바탕'); assert.equal(v.sumT, '예시강사2 · 2027.01.04 13:00~14:30');
});
test('길이는 한 칸(맞춤 단위)보다 짧아지지 않음', () => { assert.equal(init({ whoList: WHO, len: 10 }).len, 30); });
test('‹ › = 보는 날만 옮김(고른 것이 없을 때는 저장 없음)', () => {
  const r = on(base(), { type: 'day', d: 1 }); assert.deepEqual(r.fx, []); assert.equal(view(r.s).dayT, '2027.01.05 (화)');
  assert.equal(view(on(base(), { type: 'day', d: -1 }).s).day, '2027-01-03');
});
test('‹ › = 이미 고른 시각이 있으면 같은 시각으로 날만 바꿔 저장', () => {
  let r = on(base(), { type: 'pick', wi: 1, mi: 8 }); r = on(r.s, { type: 'day', d: 1 });
  assert.deepEqual(r.fx, [{ t: 'save', v: { at: '2027-01-05T13:00', len: 40, who: '예시강사2' } }]);
});
test('방향키 = 칸 옮기기(끝에서 멈춤) · Enter = 그 칸 고름', () => {
  let r = on(base(), { type: 'key', key: 'ArrowRight' }); assert.deepEqual([r.s.hw, r.s.hm], [0, 1]);
  r = on(r.s, { type: 'key', key: 'ArrowDown' }); r = on(r.s, { type: 'key', key: 'ArrowDown' }); assert.deepEqual([r.s.hw, r.s.hm], [1, 1]);
  assert.equal(view(r.s).rows[1].cells[1].hover, true); assert.equal(view(r.s).rows[1].cells[1].ring, '강조');
  r = on(r.s, { type: 'key', key: 'ArrowLeft' }); r = on(r.s, { type: 'key', key: 'ArrowLeft' }); r = on(r.s, { type: 'key', key: 'ArrowUp' }); assert.deepEqual([r.s.hw, r.s.hm], [0, 0]);
  r = on(r.s, { type: 'key', key: 'Enter' }); assert.deepEqual(r.fx, [{ t: 'save', v: { at: '2027-01-04T09:00', len: 40, who: '예시강사1' } }]);
});
test('옮긴 적 없는 채 Enter · 글자 조합 중 키 · 직원 없음 = 아무 일 없음', () => {
  assert.deepEqual(on(base(), { type: 'key', key: 'Enter' }).fx, []);
  const s = base(); assert.equal(on(s, { type: 'key', key: 'ArrowRight', composing: true }).s, s);
  const e = init({ whoList: [] }); assert.equal(on(e, { type: 'key', key: 'ArrowRight' }).s, e);
});
test('칸 단위 · 시간 범위를 바꿀 수 있음', () => { const v = view(init({ whoList: WHO, from: 10, to: 12, snap: 15, today: '2027-01-04' })); assert.equal(v.nCols, 8); assert.equal(v.rows[0].cells[1].t, '10:15'); });
