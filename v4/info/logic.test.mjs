// 정보 줄 묶음 작동 층 시험 — node --test. 이름 앞 [1-n] = 서버 저장소 docs/기준/화면/단축키.md 1장 표의 몇째 줄
import test from 'node:test';
import assert from 'node:assert/strict';
import { groupsOf, init, on, view } from './logic.mjs';

const ROWS = ['name', 'grade', 'phone', 'total'];
const mk = (cur) => init({ rows: ROWS, cur });
const fx = (s, row, f) => on(s, { type: 'fx', row, f });
const pick = (list, t) => list.find((x) => x.t === t);

test('처음: 고른 줄 없음 · 모르는 줄은 받지 않음', () => {
  assert.equal(mk().cur, null); assert.equal(init({ rows: ROWS, cur: 'x' }).cur, null);
  assert.deepEqual(on(mk(), { type: 'mark', row: 'x' }), { s: mk(), fx: [] });
});
test('[1-1] 한 번 누름(입력기가 고름 상태) = 그 줄 고름 · 앞서 고른 줄은 풀림', () => {
  let r = on(mk(), { type: 'in', row: 'grade' }); assert.equal(r.s.cur, 'grade'); assert.deepEqual(r.fx, []);
  r = on(r.s, { type: 'in', row: 'phone' }); assert.equal(r.s.cur, 'phone'); assert.deepEqual(r.fx, [{ t: 'unmark', row: 'grade' }]);
  assert.deepEqual(on(r.s, { type: 'in', row: 'phone' }).fx, []);
});
test('밖에서 고름(표 칸 → 그 칸의 줄): 고른 꼴만(포커스는 그대로) + 보이게 굴림', () => {
  const r = on(mk('name'), { type: 'mark', row: 'phone' });
  assert.equal(r.s.cur, 'phone');
  assert.deepEqual(r.fx, [{ t: 'unmark', row: 'name' }, { t: 'focus', row: 'phone', soft: true }, { t: 'show', row: 'phone' }]);
});
test('표의 고름이 풀리면 고른 줄도 풀림', () => { const r = on(mk('phone'), { type: 'mark', row: null }); assert.equal(r.s.cur, null); assert.deepEqual(r.fx, [{ t: 'unmark', row: 'phone' }]); assert.deepEqual(on(r.s, { type: 'mark', row: null }).fx, []); });
test('[1-3] Enter(입력 중) = 저장하고 같은 줄 고른 채', () => {
  let r = fx(mk('grade'), 'grade', { t: 'save', v: '중2' }); assert.deepEqual(r.fx, [{ t: 'save', row: 'grade', v: '중2' }]);
  r = fx(r.s, 'grade', { t: 'enter' }); assert.equal(r.s.cur, 'grade'); assert.deepEqual(r.fx, []);
});
test('[1-4] Tab(입력 중) = 저장 + 다음 줄 · Shift+Tab = 앞 줄 · 끝 줄에서는 그 줄에 머묾', () => {
  let r = fx(mk('grade'), 'grade', { t: 'next' }); assert.equal(r.s.cur, 'phone');
  assert.deepEqual(r.fx, [{ t: 'unmark', row: 'grade' }, { t: 'focus', row: 'phone' }, { t: 'show', row: 'phone' }]);
  r = fx(mk('grade'), 'grade', { t: 'prev' }); assert.equal(r.s.cur, 'name');
  r = fx(mk('total'), 'total', { t: 'next' }); assert.equal(r.s.cur, 'total'); assert.deepEqual(r.fx, [{ t: 'focus', row: 'total' }]);
  r = fx(mk('name'), 'name', { t: 'prev' }); assert.equal(r.s.cur, 'name');
});
test('짝 칸으로: 넘어간 줄이 고른 줄이 되고 입력창이 열림', () => {
  const r = on(mk('phone'), { type: 'fx', row: 'phone', f: { t: 'mate' }, to: 'grade' }); assert.equal(r.s.cur, 'grade');
  assert.deepEqual(r.fx, [{ t: 'unmark', row: 'phone' }, { t: 'show', row: 'grade' }, { t: 'open', row: 'grade' }]);
});
test('[1-6] Esc 한 번 = 버리고 고른 채 · [1-7] 한 번 더 = 고름 풀기', () => {
  let r = fx(mk('grade'), 'grade', { t: 'cancel' }); assert.equal(r.s.cur, 'grade'); assert.deepEqual(r.fx, []);
  r = fx(r.s, 'grade', { t: 'drop' }); assert.equal(r.s.cur, null);
  assert.equal(fx(mk('grade'), 'name', { t: 'drop' }).s.cur, 'grade');   /* 다른 줄의 풀림은 고른 줄을 건드리지 않음 */
});
test('[1-9] 못 고치는 줄에서 Enter · 글자 = 이유 한 줄(그 줄 아래) · 다른 줄을 고르면 사라짐', () => {
  let r = fx(mk('total'), 'total', { t: 'notice', text: '자동 계산되는 값입니다' });
  assert.equal(view(r.s).rows[3].why, '자동 계산되는 값입니다'); assert.deepEqual(r.fx, []);
  r = on(r.s, { type: 'in', row: 'name' }); assert.equal(view(r.s).rows[3].why, '');
});
test('[1-11] 되돌리기(undo) = 그 값으로 저장', () => {
  assert.deepEqual(fx(mk('grade'), 'grade', { t: 'undo', v: '중1' }).fx, [{ t: 'save', row: 'grade', v: '중1' }]);
});
test('고른 채 ↑↓ = 줄 옮김(처음 · 끝에서는 그 자리) · 다른 키는 입력기 몫', () => {
  let r = on(mk('grade'), { type: 'key', row: 'grade', key: 'ArrowDown' }); assert.equal(r.s.cur, 'phone'); assert.equal(r.fx[0].t, 'eat'); assert.equal(pick(r.fx, 'focus').row, 'phone');
  r = on(mk('name'), { type: 'key', row: 'name', key: 'ArrowUp' }); assert.equal(r.s.cur, 'name');
  assert.deepEqual(on(mk('grade'), { type: 'key', row: 'grade', key: 'Enter' }).fx, []);
});
test('틀린 꼴 붙잡음(hold) = 줄은 그대로(입력기가 포커스를 되찾음) · 줄 목록이 바뀌면 없는 줄의 고름은 풀림', () => {
  const r = fx(mk('phone'), 'phone', { t: 'hold' }); assert.equal(r.s.cur, 'phone'); assert.deepEqual(r.fx, []);
  assert.equal(on(mk('phone'), { type: 'rows', rows: ['name', 'grade'] }).s.cur, null);
  assert.equal(on(mk('grade'), { type: 'rows', rows: ['name', 'grade'] }).s.cur, 'grade');
});
test('그릴 값: 줄마다 고름 · 이유 글, 색은 값 이름', () => {
  const v = view(mk('grade'));
  assert.deepEqual(v.rows.map((x) => x.cur), [false, true, false, false]); assert.equal(v.bg, '강조-연한바탕');
});

test('묶음: 적힌 차례 · 적히지 않은 열은 맨 끝 묶음 뒤 · 숨긴 열은 뺌 · 빈 묶음은 없음 · 명세가 없으면 한 묶음', () => {
  const C = ['a', 'b', 'c', 'd', 'e'].map((key) => ({ key })), k = (L) => L.map((g) => [g.title, g.rows.map((c) => c.key), g.subs]);
  assert.deepEqual(k(groupsOf(C, [{ title: '가', cols: ['c', 'a'] }, { title: '나', subs: ['표'] }, { title: '빈', cols: ['없음'] }, { title: '다', cols: ['e'] }], ['b'])), [['가', ['c', 'a'], []], ['나', [], ['표']], ['다', ['e', 'd'], []]]);
  assert.deepEqual(k(groupsOf(C, null, null, '정보')), [['정보', ['a', 'b', 'c', 'd', 'e'], []]]);
});
