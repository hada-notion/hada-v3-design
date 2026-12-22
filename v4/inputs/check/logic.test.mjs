// 입력기 ⑤ 체크 시험 — 도면(시안 Inputs ⑤ · 결정표 B9 · B14 · 통일안 S9)의 규칙 한 줄 = 시험 한 개 이상.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { init, on, view, check } from './logic.mjs';

const key = (k, m = {}) => Object.assign({ type: 'key', key: k }, m);
const ATT = [{ v: '출석', bg: '초록-2', ink: '초록-6' }, { v: '지각', bg: '주황-2', ink: '주황-7' }, { v: '결석', bg: '빨강-2', ink: '빨강-7' }];
const ATT4 = ATT.concat([{ v: '', t: '미체크' }]);

test('예/아니오: 누르는 즉시 저장', () => {
  let r = on(init({ v: false, label: '사진 사용 동의' }), { type: 'press' });
  assert.deepEqual(r.fx, [{ t: 'save', v: true }]); assert.equal(view(r.s).on, true); assert.equal(view(r.s).mark, '체크');
  r = on(r.s, { type: 'press' });
  assert.deepEqual(r.fx, [{ t: 'save', v: false }]); assert.equal(view(r.s).on, false);
});

test('2–4개 상태: 목록을 열지 않고 칩을 바로 누름 = 즉시 저장', () => {
  const s = init({ v: '출석', opts: ATT });
  const v = view(s); assert.equal(v.shape, '칩-줄'); assert.deepEqual(v.chips.map((c) => [c.t, c.on]), [['출석', true], ['지각', false], ['결석', false]]);
  const r = on(s, { type: 'pick', v: '지각' });
  assert.deepEqual(r.fx, [{ t: 'save', v: '지각' }]);
  assert.ok(!r.fx.some((x) => x.t === 'open'));
  assert.deepEqual(view(r.s).chips.filter((c) => c.on).map((c) => c.v), ['지각']);
});

test('펼친 칩: 켜진 칩을 다시 눌러도 아무 일 없음(대표 261222) · 없는 값을 골라도 저장하지 않는다', () => {
  const s = init({ v: '출석', opts: ATT });
  const r = on(s, { type: 'pick', v: '출석' }); assert.deepEqual(r.fx, []); assert.equal(r.s, s); assert.equal(r.s.last, null);
  assert.deepEqual(on(s, { type: 'pick', v: '조퇴' }).fx, []);
});

test('옵션은 2~4개만(더 많으면 고르기 판 몫)', () => {
  assert.throws(() => init({ opts: [{ v: '가' }] }));
  assert.throws(() => init({ opts: ['가', '나', '다', '라', '마'].map((v) => ({ v })) }));
  assert.doesNotThrow(() => init({ opts: ATT4 }));
});

test('접힌 칩(표 칸의 출결): 누를 때마다 다음 값, 끝이면 처음으로 (S9)', () => {
  let s = init({ v: '출석', opts: ATT4, fold: true }); const seen = [];
  assert.equal(view(s).shape, '칩-하나'); assert.deepEqual(view(s).chips.map((c) => c.t), ['출석']);
  for (let i = 0; i < 4; i++) { const r = on(s, { type: 'press' }); s = r.s; seen.push(r.fx[0].v); }
  assert.deepEqual(seen, ['지각', '결석', '', '출석']);
  assert.deepEqual(view(on(s, { type: 'press' }).s).chips.map((c) => c.t), ['지각']);
});

test('접힌 칩: 값이 옵션에 없으면(빈 값) 첫 값부터', () => {
  const s = init({ opts: ATT, fold: true }); assert.equal(view(s).empty, true);
  assert.deepEqual(on(s, { type: 'press' }).fx, [{ t: 'save', v: '출석' }]);
});

test('Ctrl+Z: 방금 저장 되돌리기 — 효과만 내고 한 번뿐', () => {
  let r = on(init({ v: '출석', opts: ATT }), { type: 'pick', v: '결석' });
  r = on(r.s, key('z', { ctrl: true }));
  assert.deepEqual(r.fx.filter((x) => x.t === 'undo'), [{ t: 'undo', v: '출석' }]); assert.equal(r.s.v, '출석');
  assert.deepEqual(on(r.s, key('z', { ctrl: true })).fx, []);
  r = on(on(init({ v: true }), { type: 'press' }).s, key('Z', { ctrl: true }));
  assert.equal(view(r.s).on, true);
});

test('한글 입력 중(composing)의 키는 키로 보지 않는다', () => {
  const s = on(init({ v: false }), { type: 'press' }).s;
  const r = on(s, key('z', { ctrl: true, composing: true })); assert.equal(r.s, s); assert.deepEqual(r.fx, []);
});

test('못 고치는 칸: 눌러도 저장하지 않고 이유 한 줄 (B14)', () => {
  for (const o of [{ v: true, ro: '다른 선생님 반입니다' }, { v: '출석', opts: ATT, ro: '다른 선생님 반입니다' }, { v: '출석', opts: ATT, fold: true, ro: '다른 선생님 반입니다' }]) {
    for (const ev of [{ type: 'press' }, { type: 'pick', v: '결석' }]) {
      const r = on(init(o), ev); assert.ok(!r.fx.some((x) => x.t === 'save'));
      if (r.fx.length) assert.deepEqual(r.fx, [{ t: 'notice', text: '다른 선생님 반입니다' }]);
    }
    assert.equal(view(init(o)).readOnly, true);
  }
});

test('못 고치는 칸의 표지: 자동 = 계산 · 고정(기본) = 자물쇠 (B14 · 대표 261222)', () => {
  for (const o of [{ v: true }, { v: '출석', opts: ATT }, { v: '출석', opts: ATT, fold: true }]) {
    let v = view(init(Object.assign({ ro: '출결에서 계산한 값입니다', roKind: '자동' }, o)));
    assert.equal(v.icon, '계산'); assert.equal(v.roKind, '자동'); assert.equal(v.iconTitle, '출결에서 계산한 값입니다');
    v = view(init(Object.assign({ ro: true }, o))); assert.equal(v.icon, '자물쇠'); assert.equal(v.roKind, '고정');
    v = view(init(Object.assign({ ro: true, roKind: '모름' }, o))); assert.equal(v.icon, '자물쇠');
    v = view(init(Object.assign({ roKind: '자동' }, o))); assert.equal(v.icon, ''); assert.equal(v.roKind, ''); assert.equal(v.readOnly, false);
  }
});

test('밖에서 값이 바뀌면(set) 그 값이 보인다', () => {
  assert.equal(view(on(init({ v: false }), { type: 'set', v: true }).s).on, true);
  assert.deepEqual(view(on(init({ v: '출석', opts: ATT }), { type: 'set', v: '결석' }).s).chips.filter((c) => c.on).map((c) => c.v), ['결석']);
});

test('view 의 색 · 모서리 값은 값 이름표(values.json)에 있는 이름이다', () => {
  const V = JSON.parse(readFileSync(new URL('../../../tools/parts/values/values.json', import.meta.url), 'utf8'));
  const has = (n) => Object.keys(V).some((g) => V[g] && typeof V[g] === 'object' && n in V[g]);
  const all = [view(init({ v: true })), view(init({ v: false })), ...view(init({ v: '출석', opts: ATT4 })).chips];
  for (const v of all) for (const k of ['bg', 'ink', 'border', 'corner']) { if (v[k] === '없음') continue; assert.ok(has(v[k]), k + ' = ' + v[k]); }
});

// ── 표 칸(닫힌 모습은 그리기 층 checkCell · 누름은 표가 받아 open 으로 넘김) ──
test('표 칸에서 엶(한 번 더 · Enter · F2) = 누름과 같이 바뀌고 그 칸에 머묾(enter)', () => {
  let r = on(init({ v: false }), { type: 'open' });
  assert.equal(r.s.v, true); assert.deepEqual(r.fx, [{ t: 'save', v: true }, { t: 'enter' }]);
  r = on(r.s, { type: 'open' }); assert.equal(r.s.v, false);
  r = on(init({ v: '지각', opts: ATT }), { type: 'open' }); assert.deepEqual(r.fx, [{ t: 'save', v: '결석' }, { t: 'enter' }], '펼친 칩도 다음 값');
  r = on(init({ v: '', opts: ATT }), { type: 'open' }); assert.equal(r.s.v, '출석', '빈 값이면 첫 값');
});
test('표 칸에서 글자를 침 = 값이 아니라 버림 · 못 고치는 칸 = 이유만', () => {
  let r = on(init({ v: false }), { type: 'open', text: 'a' });
  assert.equal(r.s.v, false); assert.deepEqual(r.fx, [{ t: 'cancel' }]);
  r = on(init({ v: true, ro: '수강료 설정에서 바꿉니다' }), { type: 'open' });
  assert.equal(r.s.v, true); assert.deepEqual(r.fx, [{ t: 'notice', text: '수강료 설정에서 바꿉니다' }, { t: 'cancel' }]);
});
test('붙여 넣은 글 검사: 예/아니오 = true · false · 예 · 아니오 · 빈 글 / 상태 = 옵션 값 · 보이는 글', () => {
  assert.deepEqual(check({}, 'true'), { v: true, err: '' }); assert.deepEqual(check({}, ' 예 '), { v: true, err: '' });
  assert.deepEqual(check({}, 'false'), { v: false, err: '' }); assert.deepEqual(check({}, ''), { v: false, err: '' });
  assert.ok(check({}, '모름').err);
  assert.deepEqual(check({ opts: [{ v: 'on', t: '재원' }, { v: 'off', t: '퇴원' }] }, '퇴원'), { v: 'off', err: '' });
  assert.deepEqual(check({ opts: ATT }, '지각'), { v: '지각', err: '' }); assert.ok(check({ opts: ATT }, '조퇴').err);
});
