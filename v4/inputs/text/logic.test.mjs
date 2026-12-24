// 입력기 ① 글 시험 — 도면(시안 Inputs ① · 결정표 B1 · B8 · B9 · B14)의 키 규칙 한 줄 = 시험 한 개 이상.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { init, on, view, check, show, live, phone, comma } from './logic.mjs';

/* 이벤트를 차례로 넣고 마지막 상태 · 모은 효과를 돌려준다 */
export function run(s, evs, onFn = on) { let fx = []; for (const ev of evs) { const r = onFn(s, ev); s = r.s; fx = fx.concat(r.fx); } return { s, fx, names: fx.map((x) => x.t) }; }
const key = (k, m = {}) => Object.assign({ type: 'key', key: k }, m);
const typed = (text) => ({ type: 'input', text });
const sel = (o) => on(init(o), { type: 'press' }).s;
const saves = (fx) => fx.filter((x) => x.t === 'save').map((x) => x.v);

test('누름: 한 번 = 고름, 고른 채 한 번 더 = 입력', () => {
  let r = on(init({ v: '봄내시 새솔로 12' }), { type: 'press' });
  assert.equal(r.s.mode, 'sel'); assert.equal(view(r.s).icon, '연필');
  r = on(r.s, { type: 'press' });
  assert.equal(r.s.mode, 'edit'); assert.equal(view(r.s).text, '봄내시 새솔로 12');
});

test('글자: 고른 채 치면 덮어쓰기', () => {
  const r = on(sel({ v: '봄내시 새솔로 12' }), key('a'));
  assert.equal(r.s.mode, 'edit'); assert.equal(view(r.s).text, 'a');
  assert.ok(r.fx.some((x) => x.t === 'eat'));
});

test('글자(한글): 고른 채 조합이 시작되면 전체를 골라 덮어쓰게 한다', () => {
  const r = on(sel({ v: '봄내시' }), { type: 'compose' });
  assert.equal(r.s.mode, 'edit'); assert.deepEqual(r.fx, [{ t: 'select', how: 'all' }]);
  const r2 = on(r.s, { type: 'input', text: '새', composing: true });
  assert.equal(view(r2.s).text, '새');
});

test('Enter: 저장, 같은 줄 고른 채', () => {
  const r = run(sel({ v: '봄내시 새솔로 12' }), [key('Enter'), typed('봄내시 새솔로 14'), key('Enter')]);
  assert.deepEqual(saves(r.fx), ['봄내시 새솔로 14']);
  assert.equal(r.s.mode, 'sel'); assert.equal(view(r.s).text, '봄내시 새솔로 14');
  assert.ok(r.names.includes('enter'));
});

test('Enter: 값이 그대로면 저장 효과가 없다', () => {
  const r = run(sel({ v: '가나' }), [key('Enter'), key('Enter')]);
  assert.deepEqual(saves(r.fx), []); assert.equal(r.s.mode, 'sel');
});

test('Tab: 저장하고 다음 줄 · Shift+Tab = 앞 줄', () => {
  let r = run(sel({ v: '' }), [key('x'), key('Tab')]);
  assert.deepEqual(saves(r.fx), ['x']); assert.ok(r.names.includes('next')); assert.equal(r.s.mode, '');
  r = run(sel({ v: '' }), [key('x'), key('Tab', { shift: true })]);
  assert.ok(r.names.includes('prev'));
  r = run(sel({ v: 'x' }), [key('Tab')]);   /* 고른 채 Tab = 저장 없이 다음 줄 */
  assert.deepEqual(r.names, ['eat', 'next']);
});

test('Esc: 버리고 고른 채 · 한 번 더 = 풀기 (B1)', () => {
  let r = run(sel({ v: '가나' }), [key('Enter'), typed('다라')]);
  r = on(r.s, key('Escape'));
  assert.equal(r.s.mode, 'sel'); assert.equal(view(r.s).text, '가나');
  assert.ok(r.fx.some((x) => x.t === 'cancel')); assert.deepEqual(saves(r.fx), []);
  r = on(r.s, key('Escape'));
  assert.equal(r.s.mode, ''); assert.ok(r.fx.some((x) => x.t === 'drop'));
});

test('틀린 꼴: Enter 로 저장되지 않고 오류 글이 뜬다', () => {
  const r = run(sel({ kind: '번호', v: '' }), [key('Enter'), typed('가-12'), key('Enter')]);
  assert.deepEqual(saves(r.fx), []); assert.equal(r.s.mode, 'edit');
  const v = view(r.s); assert.equal(v.err, '번호 꼴이 맞지 않습니다'); assert.equal(v.border, '빨강-7'); assert.equal(v.errIcon, '경고');
});

test('틀린 꼴: 다른 줄을 눌러도(칸 밖) 입력을 붙잡음 · Tab 도 붙잡음 · Esc 로만 버림 (B8)', () => {
  let r = run(sel({ kind: '전화', v: '010-0000-0008' }), [key('Enter'), typed('010-00')]);
  const b = on(r.s, { type: 'blur' });
  assert.equal(b.s.mode, 'edit'); assert.deepEqual(b.fx.map((x) => x.t), ['hold', 'focus']); assert.equal(view(b.s).text, '010-00');
  const t = on(b.s, key('Tab'));
  assert.equal(t.s.mode, 'edit'); assert.ok(!t.fx.some((x) => x.t === 'next'));
  const e = on(t.s, key('Escape'));
  assert.equal(e.s.mode, 'sel'); assert.equal(view(e.s).err, ''); assert.equal(view(e.s).text, '010-0000-0008');
});

test('틀린 꼴: 오류가 뜬 뒤 고쳐 치면 오류 글이 사라진다', () => {
  let r = run(sel({ kind: '이메일', v: '' }), [key('Enter'), typed('a@b'), key('Enter')]);
  assert.equal(view(r.s).err, '이메일 꼴이 맞지 않습니다');
  r = on(r.s, typed('a@b.kr')); assert.equal(view(r.s).err, '');
});

test('칸 밖: 맞는 꼴이면 저장하고 풀림 (B9)', () => {
  const r = run(sel({ v: '' }), [key('k'), { type: 'blur' }]);
  assert.deepEqual(saves(r.fx), ['k']); assert.equal(r.s.mode, ''); assert.ok(r.names.includes('drop'));
});

test('Ctrl+Z: 방금 저장 되돌리기 — 효과만 내고 한 번뿐', () => {
  let r = run(sel({ v: '가' }), [key('Enter'), typed('나'), key('Enter')]);
  r = on(r.s, key('z', { ctrl: true }));
  assert.deepEqual(r.fx.filter((x) => x.t === 'undo'), [{ t: 'undo', v: '가' }]); assert.equal(view(r.s).text, '가');
  r = on(r.s, key('z', { ctrl: true })); assert.deepEqual(r.fx, []);
});

test('Ctrl+Z: 저장한 적이 없으면 아무 효과도 없다(자리의 되돌리기가 받는다)', () => {
  assert.deepEqual(on(sel({ v: '가' }), key('z', { ctrl: true })).fx, []);
});

test('한글 입력 중(composing)에는 Enter · Esc · Tab 을 키로 보지 않는다', () => {
  const s = run(sel({ v: '가' }), [{ type: 'compose' }, { type: 'input', text: '한', composing: true }]).s;
  for (const k of ['Enter', 'Escape', 'Tab']) {
    const r = on(s, key(k, { composing: true }));
    assert.equal(r.s, s); assert.deepEqual(r.fx, []);
  }
  assert.deepEqual(on(s, key('Process')).fx, []);
  /* 조합이 끝난 뒤의 Enter 는 저장 */
  assert.deepEqual(saves(on(s, key('Enter')).fx), ['한']);
  /* 고른 채(입력 전)에도 같다 */
  const s0 = sel({ v: '가' }); assert.equal(on(s0, key('Escape', { composing: true })).s, s0);
});

test('금액: 쉼표 · 단위 원 · 오른쪽 정렬, 저장 값은 쉼표 없는 수', () => {
  let s = sel({ kind: '금액', v: '120000', size: '칸' });
  let v = view(s); assert.equal(v.text, '120,000원'); assert.deepEqual(v.unit, ['', '원']); assert.equal(v.unitOn, true); assert.equal(v.align, '오른쪽');
  let r = on(on(s, key('Enter')).s, { type: 'input', text: '1250000', caret: 7 });
  assert.equal(view(r.s).text, '1,250,000'); assert.deepEqual(r.fx, [{ t: 'caret', at: 9 }]);
  r = on(r.s, key('Enter')); assert.deepEqual(saves(r.fx), ['1250000']);
  r = run(sel({ kind: '금액', v: '' }), [key('Enter'), typed('만원'), key('Enter')]);
  assert.equal(view(r.s).err, '금액은 숫자로 적어 주세요');
});

test('금액: 고른 채 숫자를 치면 덮어쓰고 꼴을 맞춘다', () => {
  const r = run(sel({ kind: '금액', v: '120000' }), [key('5'), typed('5000')]);
  assert.equal(view(r.s).text, '5,000');
});

test('전화: 하이픈 꼴로 맞추고 하이픈 꼴로 저장', () => {
  assert.equal(phone('01000000008'), '010-0000-0008'); assert.equal(phone('0200000001'), '02-0000-0001'); assert.equal(phone('15880000'), '1588-0000');
  assert.equal(show('전화', '01000000008'), '010-0000-0008');
  const r = run(sel({ kind: '전화', v: '' }), [key('Enter'), typed('01000000008')]);
  assert.equal(view(r.s).text, '010-0000-0008');
  assert.deepEqual(saves(on(r.s, key('Enter')).fx), ['010-0000-0008']);
  assert.equal(check({ kind: '전화' }, '+82 10-0000-0008').v, '010-0000-0008');
  assert.equal(check({ kind: '전화' }, '010-00').err, '번호 꼴이 맞지 않습니다');
});

test('숫자 · 번호 · 이메일 · 글 꼴 검사', () => {
  assert.deepEqual(check({ kind: '숫자' }, ' 1,234.5 '), { v: '1234.5', err: '' });
  assert.equal(check({ kind: '숫자' }, '열둘').err, '숫자로 적어 주세요');
  assert.deepEqual(check({ kind: '번호' }, ' A 12-3 '), { v: 'A12-3', err: '' });
  assert.equal(check({ kind: '이메일' }, 'sample@example.com').err, '');
  assert.deepEqual(check({ kind: '글' }, '  가 나  '), { v: '가 나', err: '' });
  assert.equal(check({ kind: '글', req: true }, '  ').err, '비울 수 없습니다');
  assert.deepEqual([check({ req: () => '이름을 적어 주세요' }, '').err, check({ req: () => false }, '').err], ['이름을 적어 주세요', '']);
  assert.equal(check({ kind: '글', check: (v) => (v === '가' ? '이미 있는 이름입니다' : '') }, '가').err, '이미 있는 이름입니다');
  assert.equal(comma('-1234567'), '-1,234,567'); assert.deepEqual(live('글', '1234', 4), ['1234', 4]);
  assert.throws(() => init({ kind: '날짜' }));
});

test('못 고치는 칸: 고르기는 됨, 한 번 더 누름 · Enter · 글자 = 이유 한 줄 (B14)', () => {
  const s = sel({ v: '자동 값', ro: '수강료에서 계산한 값입니다' });
  assert.equal(s.mode, 'sel'); assert.equal(view(s).icon, '');
  for (const ev of [{ type: 'press' }, key('Enter'), key('a'), { type: 'compose' }]) {
    const r = on(s, ev); assert.equal(r.s.mode, 'sel');
    assert.deepEqual(r.fx.filter((x) => x.t === 'notice'), [{ t: 'notice', text: '수강료에서 계산한 값입니다' }]);
  }
});

test('못 고치는 칸의 표지: 자동 = 계산 · 권한 = 자물쇠 · 고정(기본) = 없음 (B14 · 대표 261222)', () => {
  let v = view(sel({ v: '360000', kind: '금액', ro: '수강료에서 계산한 값입니다', roKind: '자동' }));
  assert.equal(v.icon, '계산'); assert.equal(v.roKind, '자동'); assert.equal(v.iconTitle, '수강료에서 계산한 값입니다');
  v = view(sel({ v: '가', ro: true })); assert.equal(v.icon, ''); assert.equal(v.roKind, '고정');
  assert.equal(view(sel({ v: '가', ro: true, roKind: '권한' })).icon, '자물쇠'); assert.equal(view(sel({ v: '가', ro: true, roKind: '모름' })).icon, '');
  v = view(sel({ v: '가', roKind: '자동' })); assert.equal(v.icon, '연필'); assert.equal(v.roKind, '');   /* 고칠 수 있는 칸에는 표지가 없다 */
  assert.equal(view(init({ v: '가', ro: true, roKind: '자동' })).icon, '');   /* 고르기 전에는 안 보임 */
});

test('고른 채 Delete · Backspace: 값 비우기 — 저장 효과 하나 · 고른 채 (대표 261222)', () => {
  for (const K of ['Delete', 'Backspace']) {
    const r = on(sel({ v: '봄내시 새솔로 12' }), key(K));
    assert.deepEqual(r.fx, [{ t: 'eat' }, { t: 'save', v: '' }]); assert.equal(r.s.mode, 'sel'); assert.equal(view(r.s).text, ''); assert.equal(view(r.s).empty, true);
    const z = on(r.s, key('z', { ctrl: true }));   /* 다른 저장과 같은 길: 방금 저장 되돌리기 */
    assert.deepEqual(z.fx.filter((x) => x.t === 'undo'), [{ t: 'undo', v: '봄내시 새솔로 12' }]);
  }
  assert.deepEqual(saves(on(sel({ v: '360000', kind: '금액' }), key('Delete')).fx), ['']);
});

test('고른 채 Delete: 이미 빈 값 · 고르지 않은 채 · 보조키와 함께면 저장하지 않는다', () => {
  assert.deepEqual(on(sel({ v: '' }), key('Delete')).fx, [{ t: 'eat' }]);
  const s0 = init({ v: '가' }); assert.deepEqual(on(s0, key('Delete')), { s: s0, fx: [] });
  const s = sel({ v: '가' });
  for (const m of [{ ctrl: true }, { shift: true }, { alt: true }, { composing: true }]) { const r = on(s, key('Delete', m)); assert.equal(r.s, s); assert.deepEqual(r.fx, []); }
});

test('고른 채 Delete: 못 고치는 칸은 비우지 않고 이유 한 줄 (B14)', () => {
  const s = sel({ v: '자동 값', ro: '수강료에서 계산한 값입니다', roKind: '자동' });
  for (const K of ['Delete', 'Backspace']) { const r = on(s, key(K)); assert.equal(r.s, s); assert.deepEqual(r.fx, [{ t: 'eat' }, { t: 'notice', text: '수강료에서 계산한 값입니다' }]); }
});

test('고른 채 Delete: 비울 수 없는 칸은 저장하지 않고 오류 글로 붙잡음 — 입력 중 비운 것과 같은 길 (B8)', () => {
  const r = on(sel({ v: '사유', req: '사유를 적어 주세요' }), key('Delete'));
  assert.deepEqual(r.fx, [{ t: 'eat' }, { t: 'focus' }]); assert.equal(r.s.mode, 'edit'); assert.equal(r.s.v, '사유');
  const v = view(r.s); assert.equal(v.err, '사유를 적어 주세요'); assert.equal(v.text, '');
  const b = on(r.s, { type: 'blur' }); assert.equal(b.s.mode, 'edit'); assert.ok(b.fx.some((x) => x.t === 'hold'));   /* 칸 밖도 붙잡음 */
  const e = on(r.s, key('Escape')); assert.equal(e.s.mode, 'sel'); assert.equal(view(e.s).text, '사유');   /* Esc 로만 버림 */
});

test('입력 중의 Delete · Backspace 는 글자 지우기 그대로(키로 보지 않는다)', () => {
  const s = on(sel({ v: '가나' }), { type: 'press' }).s;
  for (const K of ['Delete', 'Backspace']) { const r = on(s, key(K)); assert.equal(r.s, s); assert.deepEqual(r.fx, []); }
});

test('자리별 갈래 없음: 크기 · 늘 테두리는 o 값으로만 바뀐다', () => {
  assert.equal(view(init({})).height, '높이-입력-기본');
  assert.equal(view(init({ size: '작게' })).height, '높이-입력-작게');
  assert.equal(view(init({ size: '크게' })).height, '높이-입력-크게');
  assert.equal(view(init({ size: '칸' })).height, '칸-높이');
  assert.equal(view(init({})).border, '없음'); assert.equal(view(init({ frame: true })).border, '회색-3');
  const e = view(on(sel({}), key('Enter')).s); assert.equal(e.border, '강조');
});

test('밖에서 값이 바뀌면(set) 보이는 글이 바뀌고 되돌리기 기억은 지워진다', () => {
  const r = on(sel({ v: '가' }), { type: 'set', v: '나' });
  assert.equal(view(r.s).text, '나'); assert.equal(r.s.last, null);
});

test('상태는 고치지 않는다(늘 새 상태)', () => {
  const s = Object.freeze(sel({ v: '가' }));
  assert.doesNotThrow(() => run(s, [key('Enter'), typed('나'), key('Enter'), key('z', { ctrl: true }), { type: 'blur' }]));
});

test('view 의 색 · 모서리 값은 값 이름표(values.json)에 있는 이름이다', () => {
  const V = JSON.parse(readFileSync(new URL('../../../tools/parts/values/values.json', import.meta.url), 'utf8'));
  const has = (n) => Object.keys(V).some((g) => V[g] && typeof V[g] === 'object' && n in V[g]) || n in V;
  const states = [init({}), sel({}), sel({ ro: true }), on(sel({ frame: true }), key('Enter')).s, run(sel({ kind: '번호' }), [key('Enter'), typed('가'), key('Enter')]).s];
  const later = ['초점-고리', '초점-고리-오류'];   /* 값 표에 아직 없는 이름(높이 묶음과 함께 들어올 것) */
  for (const s of states) { const v = view(s); for (const k of ['border', 'bg', 'ink', 'caret']) { const n = v[k]; if (n === '없음' || later.includes(n)) continue; assert.ok(has(n), k + ' = ' + n); } }
});

test('F2: 고른 채 = 입력(Enter 와 같음 · 값 그대로) · 못 고치는 칸이면 이유', () => {
  const r = on(sel({ v: '봄내시 새솔로 12' }), key('F2'));
  assert.equal(r.s.mode, 'edit'); assert.equal(view(r.s).text, '봄내시 새솔로 12');
  const q = on(sel({ v: '1', ro: '자동 계산되는 값입니다' }), key('F2'));
  assert.equal(q.s.mode, 'sel'); assert.ok(q.fx.some((x) => x.t === 'notice'));
});

test('유형마다 빈 값 예시: 숫자 1,234 · 금액 10,000원 · 전화 · 이메일 — 글 · 번호는 자리가 건넨 글, 명세(hint)가 앞섬', () => {
  const ph = (o) => view(init(Object.assign({ v: '', ph: '비어 있음' }, o))).ph;
  assert.equal(ph({ kind: '글' }), '비어 있음'); assert.equal(ph({ kind: '번호' }), '비어 있음');
  assert.equal(ph({ kind: '숫자' }), '1,234'); assert.equal(ph({ kind: '금액' }), '10,000원');
  assert.equal(ph({ kind: '단위', unit: '쪽' }), '1,234쪽'); assert.equal(ph({ kind: '전화' }), '010-0000-0000'); assert.equal(ph({ kind: '이메일' }), 'hada@example.com');
  assert.equal(ph({ kind: '숫자', hint: '정원' }), '정원');
});
test('표 칸의 빈 값은 비워 둔다 — 고르면 예시가 보인다', () => {
  const s = init({ kind: '전화', v: '', size: '칸' });
  assert.equal(view(s).ph, ''); assert.equal(view(on(s, { type: 'press' }).s).ph, '010-0000-0000');
});
test('단위: 숫자 뒤에 단위가 붙어 보임 · 쉼표 · 오른쪽 정렬 · 저장 값은 수만', () => {
  let s = sel({ kind: '단위', unit: '분', v: '1200', size: '칸' });
  let v = view(s); assert.equal(v.text, '1,200분'); assert.equal(v.align, '오른쪽');
  let r = run(s, [key('Enter'), typed('90분'), key('Enter')]); assert.deepEqual(saves(r.fx), ['90']); assert.equal(view(r.s).text, '90분');
  assert.equal(view(sel({ kind: '단위', unit: '쪽', v: '' })).text, '');
});
test('단위를 함수로 주면 그때그때 물음: 보이는 글 · 붙여 적은 단위 떼기', () => {
  let u = '쪽'; const s = sel({ kind: '단위', unit: () => u, v: '120' }); assert.equal(view(s).text, '120쪽');
  u = '문제'; assert.equal(view(s).text, '120문제'); assert.deepEqual(view(s).unit, ['', '문제']);
  assert.deepEqual(saves(run(s, [key('Enter'), typed('30문제'), key('Enter')]).fx), ['30']);
});
test('단위 글 속의 n = 숫자 자리: 앞 · 뒤 · 가운데 · n 이 없으면 뒤 · 영어 낱말 속 n 은 아님', () => {
  const of = (unit, v = '1200') => view(sel({ kind: '단위', unit, v })).text;
  assert.deepEqual(['P.n', 'n쪽', '제n회', '쪽', 'Pn', 'nth', 'min', 'n min', 'n'].map((u) => of(u)), ['P.1,200', '1,200쪽', '제1,200회', '1,200쪽', 'P1,200', '1,200th', '1,200min', '1,200 min', '1,200']);
  assert.equal(of('P.n', ''), ''); assert.equal(view(sel({ kind: '단위', unit: 'P.n', v: '' })).ph, 'P.1,234');
  ['P.35', '35', 'P. 35', 'p.35'].forEach((t) => assert.deepEqual(saves(run(sel({ kind: '단위', unit: 'P.n', v: '' }), [key('Enter'), typed(t), key('Enter')]).fx), ['35']));
});
test('숫자: 오른쪽 정렬 · 치는 중 쉼표 · 소수 · 음수는 받고 명세로 막음', () => {
  assert.equal(view(init({ kind: '숫자', v: '1250', size: '칸' })).align, '오른쪽');
  let r = on(on(sel({ kind: '숫자', v: '' }), key('Enter')).s, { type: 'input', text: '12500', caret: 5 }); assert.equal(view(r.s).text, '12,500');
  assert.deepEqual(saves(run(sel({ kind: '숫자', v: '' }), [key('Enter'), typed('-1.5'), key('Enter')]).fx), ['-1.5']);
  assert.equal(view(run(sel({ kind: '숫자', v: '', int: true }), [key('Enter'), typed('1.5'), key('Enter')]).s).err, '소수 없이 적어 주세요');
  assert.equal(view(run(sel({ kind: '숫자', v: '', neg: false }), [key('Enter'), typed('-3'), key('Enter')]).s).err, '0보다 작을 수 없습니다');
});
test('번호: 앞자리 0 · 글자가 그대로 남고 쉼표가 없음', () => {
  assert.equal(view(init({ kind: '번호', v: '0012' })).text, '0012');
  assert.deepEqual(saves(run(sel({ kind: '번호', v: '' }), [key('Enter'), typed('A-0012'), key('Enter')]).fx), ['A-0012']);
});

test('표 칸의 닫힌 모습(size 칸): 쉼표 · 금액 원 · 단위 글 · 전화 하이픈 · 빈 값은 빈 글 · 숫자 꼴만 오른쪽', () => {
  const cell = (o) => view(init(Object.assign({ size: '칸' }, o))).text;
  assert.equal(cell({ kind: '금액', v: '180000' }), '180,000원'); assert.equal(cell({ kind: '단위', unit: '회', v: '1200' }), '1,200회');
  assert.equal(cell({ kind: '숫자', v: '1234.5' }), '1,234.5'); assert.equal(cell({ kind: '전화', v: '01000000001' }), '010-0000-0001');
  assert.equal(cell({ kind: '금액', v: '' }), ''); assert.equal(cell({ kind: '단위', unit: '회', v: '' }), '');
  const al = (size) => ['글', '숫자', '금액', '단위', '전화', '이메일', '번호', 'URL'].map((kind) => init({ kind, size }).align);
  assert.deepEqual(al('칸'), ['왼쪽', '오른쪽', '오른쪽', '오른쪽', '왼쪽', '왼쪽', '왼쪽', '왼쪽']);
  ['작게', '기본', '크게'].forEach((z) => assert.ok(al(z).every((a) => a === '왼쪽')));   /* 정보 줄은 숫자도 왼쪽(대표 261223) */
});

test('URL: https:// 를 붙여 저장 · http:// 는 그대로 · 꼴이 아니면 오류 · 500자까지', () => {
  const c = (t) => { const r = check({ kind: 'URL' }, t); return r.err || r.v; }, bad = '주소 꼴이 맞지 않습니다';
  assert.deepEqual([' example.com/a?b=1 ', 'http://example.com', 'HTTPS://example.com', 'example.com:8080', ''].map(c), ['https://example.com/a?b=1', 'http://example.com', 'HTTPS://example.com', 'https://example.com:8080', '']);
  assert.deepEqual(['하다', 'a b.com', 'ftp://example.com', 'javascript:alert(1.2)', 'http://', 'example.com/<b>'].map(c), Array(6).fill(bad));
  assert.equal(c('https://example.com/' + 'a'.repeat(481)), '주소는 500자까지 적을 수 있습니다'); assert.equal(c('https://example.com/' + 'a'.repeat(480)).length, 500);
  assert.equal(view(init({ kind: 'URL', v: '' })).inputMode, 'url');
});
