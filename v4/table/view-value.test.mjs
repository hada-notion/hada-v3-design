// 보기 값(저장할 한 덩이) ↔ 보기 상태 시험
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chips, init, on, view, viewValue } from './logic.mjs';

const COLS = [{ key: 'name', pinned: true, lead: true, w: 160 }, { key: 'step', w: 100, group: true }, { key: 'fee', w: 120, group: true }, { key: 'day', w: 130 }, { key: 'memo', w: 200, group: true }];
const mk = (cols = COLS) => init({ rows: ['a', 'b'], cols });
const run = (s, ...evs) => evs.reduce((x, ev) => on(x, ev).s, s);
const load = (value, cols) => run(mk(cols), { type: 'viewLoad', value });
const BASE = { sort: [], filter: { any: false, rules: [] }, group: [], hidden: [], order: ['name', 'step', 'fee', 'day', 'memo'], pinned: 'name', width: {} };
const json = (x) => JSON.parse(JSON.stringify(x));

test('처음 꼴의 값', () => { assert.deepEqual(viewValue(mk()), BASE); });
test('바꾼 보기 → 값 → 새 표 = 같은 꼴(정렬 · 묶음 · 숨김 · 차례 · 고정 · 너비)', () => {
  const s = run(mk(), { type: 'colMove', col: 'memo', to: 1 }, { type: 'colPin', col: 'memo' }, { type: 'colHide', col: 'day' }, { type: 'group', col: 'fee' }, { type: 'sort', list: [['day', 'desc'], ['name', 'asc']] }, { type: 'colResize', col: 'step', w: 222 });
  const v = viewValue(s);
  assert.deepEqual(v, { sort: [['day', 'desc'], ['name', 'asc']], filter: BASE.filter, group: ['fee'], hidden: ['day'], order: ['name', 'memo', 'step', 'fee', 'day'], pinned: 'memo', width: { step: 222 } });
  const t = load(json(v)); assert.deepEqual(viewValue(t), v); assert.deepEqual(view(t).cols, view(s).cols); assert.deepEqual(t.order, ['fee', 'name', 'memo', 'step']);
});
test('고정을 다 푼 꼴도 그대로 돌아옴', () => {
  const v = viewValue(run(mk(), { type: 'colPin', col: null })); assert.equal(v.pinned, null); assert.equal(viewValue(load(json(v))).pinned, null);
});
test('지금 없는 열은 버림 · 새로 생긴 열은 선언 자리(앞 열 바로 뒤)에 보임', () => {
  const v = { sort: [['gone', 'asc'], ['fee', 'desc']], group: ['gone', 'memo'], hidden: ['gone', 'day'], order: ['name', 'gone', 'memo', 'day', 'fee', 'step'], pinned: 'name', width: { gone: 300, fee: 180 } };
  const s = load(v, [{ key: 'no', w: 90 }, ...COLS.slice(0, 3), { key: 'tel', w: 140 }, ...COLS.slice(3)]);
  assert.deepEqual(viewValue(s), { sort: [['fee', 'desc']], filter: BASE.filter, group: ['memo'], hidden: ['day'], order: ['name', 'no', 'memo', 'day', 'fee', 'tel', 'step'], pinned: 'name', width: { fee: 180 } });
  assert.equal(load({ pinned: 'gone' }).cols.name.pinned, true, '고정 끝 열이 없어졌으면 선언한 고정');
});
test('표의 규칙은 값보다 앞섬: 이름 열 · 묶은 열은 못 숨김 · 묶을 수 없는 열은 안 묶임 · 2단계까지 · 너비 하한 상한', () => {
  const s = load({ hidden: ['name', 'step', 'fee'], group: ['day', 'step', 'memo', 'fee'], sort: [['fee', 'asc'], ['fee', 'desc'], ['day', 'x'], ['memo', 'asc']], width: { step: 5, fee: 9999 } });
  assert.deepEqual(s.group, ['step', 'memo']); assert.deepEqual(viewValue(s).hidden, ['fee']); assert.deepEqual(s.sort, [['fee', 'asc'], ['day', 'asc']]); assert.equal(s.cols.step.w, 80); assert.equal(s.cols.fee.w, 420);
});
test('망가진 값이 와도 기본 꼴', () => {
  for (const v of [null, undefined, 'x', 7, [], {}, { sort: 'x', filter: 'x', group: 3, hidden: {}, order: 'name', pinned: 7, width: 'x' }, { sort: [null, 'day', [], [{}]], filter: { any: true, rules: [null, ['gone', 'is', 'x'], ['memo', 'gone', 1]] }, group: [null], hidden: [1, 'constructor'], order: [null, '__proto__', {}], pinned: {}, width: { step: 'x', fee: null, constructor: 3 } }])
    assert.deepEqual(viewValue(load(v)), BASE, JSON.stringify(v));
});
test('불러오기는 지금 꼴에 얹지 않고 처음 꼴에서', () => {
  const s = run(mk(), { type: 'colHide', col: 'day' }, { type: 'colResize', col: 'step', w: 222 }, { type: 'colPin', col: 'fee' }, { type: 'colMove', col: 'memo', to: 3 });
  assert.deepEqual(viewValue(run(s, { type: 'viewLoad', value: { sort: [['day', 'asc']] } })), Object.assign({}, BASE, { sort: [['day', 'asc']] }));
});
test('필터: 보기 값에 같이 실림 · 못 거르는 열은 버림 · 칩은 조건마다 하나(값이 빈 조건은 없음) · 흐린 줄은 표가 받은 그대로', () => {
  const C = COLS.map((c) => (c.key === 'fee' ? Object.assign({}, c, { filter: 'num' }) : c.key === 'memo' ? Object.assign({}, c, { filter: 'text' }) : c)), rules = [['fee', 'ge', '5'], ['memo', 'has', '']];
  const s = run(mk(C), { type: 'filter', value: { any: true, rules: rules.concat([['day', 'ge', '2026.12.01']]) } }, { type: 'colHide', col: 'fee' });
  assert.deepEqual(viewValue(s).filter, { any: true, rules }); assert.deepEqual(load(json(viewValue(s)), C).filter, { any: true, rules });
  assert.deepEqual(chips(s, (k) => k).map((c) => c.t), ['필터 · fee 5 이상 (숨김)', '숨김 열 1']);
  assert.equal(on(mk(C), { type: 'filter', value: null }).fx[0].t, 'view'); assert.deepEqual([...view(run(s, { type: 'rowsChanged', rows: ['a'], dim: new Set(['a']) })).dim], ['a']);
});
