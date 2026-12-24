// 입력기 ⑤ 체크 시험 — 도면(시안 Inputs ⑤ · 결정표 B9 · B14 · 통일안 S9)의 규칙 한 줄 = 시험 한 개 이상.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { init, on, view } from './logic.mjs';

const key = (k, m = {}) => Object.assign({ type: 'key', key: k }, m);

test('예/아니오: 누르는 즉시 저장', () => {
  let r = on(init({ v: false, label: '사진 사용 동의' }), { type: 'press' });
  assert.deepEqual(r.fx, [{ t: 'save', v: true }]); assert.equal(view(r.s).on, true); assert.equal(view(r.s).mark, '체크');
  r = on(r.s, { type: 'press' });
  assert.deepEqual(r.fx, [{ t: 'save', v: false }]); assert.equal(view(r.s).on, false);
});

test('Ctrl+Z: 방금 저장 되돌리기 — 효과만 내고 한 번뿐', () => {
  let r = on(init({ v: false }), { type: 'press' });
  r = on(r.s, key('z', { ctrl: true }));
  assert.deepEqual(r.fx.filter((x) => x.t === 'undo'), [{ t: 'undo', v: false }]); assert.equal(r.s.v, false);
  assert.deepEqual(on(r.s, key('z', { ctrl: true })).fx, []);
  r = on(on(init({ v: true }), { type: 'press' }).s, key('Z', { ctrl: true }));
  assert.equal(view(r.s).on, true);
});

test('한글 입력 중(composing)의 키는 키로 보지 않는다', () => {
  const s = on(init({ v: false }), { type: 'press' }).s;
  const r = on(s, key('z', { ctrl: true, composing: true })); assert.equal(r.s, s); assert.deepEqual(r.fx, []);
});

test('못 고치는 칸: 눌러도 저장하지 않고 이유 한 줄 (B14)', () => {
  for (const o of [{ v: true, ro: '다른 선생님 반입니다' }, { v: false, ro: '다른 선생님 반입니다' }]) {
    assert.deepEqual(on(init(o), { type: 'press' }).fx, [{ t: 'notice', text: '다른 선생님 반입니다' }]);
    assert.equal(view(init(o)).readOnly, true);
  }
});

test('못 고치는 칸의 표지: 자동 = 계산 · 권한 = 자물쇠 · 고정(기본) = 없음 (B14 · 대표 261222)', () => {
  for (const o of [{ v: true }, { v: false }]) {
    let v = view(init(Object.assign({ ro: '출결에서 계산한 값입니다', roKind: '자동' }, o)));
    assert.equal(v.icon, '계산'); assert.equal(v.roKind, '자동'); assert.equal(v.iconTitle, '출결에서 계산한 값입니다');
    v = view(init(Object.assign({ ro: true }, o))); assert.equal(v.icon, ''); assert.equal(v.roKind, '고정');
    v = view(init(Object.assign({ ro: true, roKind: '모름' }, o))); assert.equal(v.icon, '');
    v = view(init(Object.assign({ roKind: '자동' }, o))); assert.equal(v.icon, ''); assert.equal(v.roKind, ''); assert.equal(v.readOnly, false);
  }
});

test('밖에서 값이 바뀌면(set) 그 값이 보인다', () => {
  assert.equal(view(on(init({ v: false }), { type: 'set', v: true }).s).on, true);
});

test('view 의 색 · 모서리 값은 값 이름표(values.json)에 있는 이름이다', () => {
  const V = JSON.parse(readFileSync(new URL('../../../tools/parts/values/values.json', import.meta.url), 'utf8'));
  const has = (n) => Object.keys(V).some((g) => V[g] && typeof V[g] === 'object' && n in V[g]);
  const all = [view(init({ v: true })), view(init({ v: false }))];
  for (const v of all) for (const k of ['bg', 'ink', 'border', 'corner']) { if (v[k] === '없음') continue; assert.ok(has(v[k]), k + ' = ' + v[k]); }
});

// ── 표 칸(닫힌 모습은 그리기 층 checkCell · 누름은 표가 받아 open 으로 넘김) ──
test('표 칸에서 엶(한 번 더 · Enter · F2) = 누름과 같이 바뀌고 그 칸에 머묾(enter)', () => {
  let r = on(init({ v: false }), { type: 'open' });
  assert.equal(r.s.v, true); assert.deepEqual(r.fx, [{ t: 'save', v: true }, { t: 'enter' }]);
  r = on(r.s, { type: 'open' }); assert.equal(r.s.v, false);
});
test('못 고치는 칸을 표에서 엶 = 이유만', () => {
  const r = on(init({ v: true, ro: '수강료 설정에서 바꿉니다' }), { type: 'open' });
  assert.equal(r.s.v, true); assert.deepEqual(r.fx, [{ t: 'notice', text: '수강료 설정에서 바꿉니다' }, { t: 'cancel' }]);
});
