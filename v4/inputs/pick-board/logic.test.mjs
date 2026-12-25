// 고르기 판 작동 시험 — 도면의 키 규칙 한 줄 = 시험 한 개 이상. 브라우저 없이 돈다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { init, on, view } from './logic.mjs';

const run = (s, ...evs) => { let fx = []; for (const ev of evs) { const r = on(s, ev); s = r.s; fx = r.fx; } return { s, fx }; };
const key = (k, x) => Object.assign({ type: 'key', key: k }, x || {});
const ts = (fx) => fx.map((f) => f.t);
const FIVE = ['학원', '업무', '근무', '학생', '학사'];
const MANY = ['가람반', '나래반', '다솜반', '라온반', '마루반', '바른반', '새솔반', '아름반', '자람반', '초롱반'];

test('닫힌 칸에서 Enter = 목록 열기, 처음 자리는 지금 값', () => {
  const { s } = run(init({ v: '근무', opts: FIVE }), key('Enter'));
  const V = view(s);
  assert.equal(V.open, true);
  assert.equal(V.act, 'o:근무');
  assert.deepEqual(V.rows.map((r) => r.t), FIVE);
});

test('닫힌 칸에서 글자 = 그 글자로 시작하는 값으로 열림(짧은 목록)', () => {
  const { s } = run(init({ v: '', opts: FIVE }), key('근'));
  assert.equal(view(s).act, 'o:근무');
  assert.equal(view(s).find.on, false);
});

test('닫힌 칸에서 글자 = 찾기가 켜진 긴 목록은 찾는 글로 열리고 그 글자로 시작하는 줄에 섬', () => {
  const { s, fx } = run(init({ v: '', opts: MANY.concat(['큰 나래반']) }), key('나'));
  const V = view(s);
  assert.equal(V.find.on, true);
  assert.equal(V.find.text, '나');
  assert.deepEqual(V.rows.map((r) => r.t), ['나래반', '큰 나래반']);
  assert.equal(V.act, 'o:나래반');
  assert.deepEqual(fx, [{ t: 'focus', to: 'find' }]);
});

test('한글 조합 중인 키는 넘기고, 닫힌 칸에 온 조합 글(input)로 열림', () => {
  const a = run(init({ opts: MANY }), key('ㄴ', { composing: true }));
  assert.equal(a.s.open, false);
  const b = run(a.s, { type: 'input', text: '나' });
  assert.equal(b.s.open, true);
  assert.equal(view(b.s).find.text, '나');
});

test('↑↓ = 옮김(끝에서 처음으로 돎), Enter = 고름 = 바로 저장하고 닫힘', () => {
  const a = run(init({ v: '학원', opts: FIVE }), key('Enter'), key('ArrowDown'));
  assert.equal(view(a.s).act, 'o:업무');
  const up = run(init({ v: '학원', opts: FIVE }), key('Enter'), key('ArrowUp'));
  assert.equal(view(up.s).act, 'o:학사');
  const b = run(a.s, key('Enter'));
  assert.deepEqual(b.fx, [{ t: 'save', v: '업무' }, { t: 'close' }, { t: 'focus', to: 'trigger' }]);
  assert.equal(b.s.open, false);
  assert.equal(view(b.s).text, '업무');
});

test('지금 값과 같은 줄을 고르면 저장 없이 닫힘', () => {
  const { fx } = run(init({ v: '학원', opts: FIVE }), key('Enter'), key('Enter'));
  assert.deepEqual(ts(fx), ['close', 'focus']);
});

test('Esc = 목록만 닫음(값은 그대로, 저장 · 취소 효과 없음)', () => {
  const { s, fx } = run(init({ v: '학원', opts: FIVE }), key('Enter'), key('ArrowDown'), key('Escape'));
  assert.equal(s.open, false);
  assert.equal(s.val, '학원');
  assert.deepEqual(ts(fx), ['close', 'focus']);
});

test('Tab = 옮겨 둔 줄을 고르고 저장한 뒤 다음 칸(대표 261222)', () => {
  const a = run(init({ v: '학원', opts: FIVE }), key('Enter'), key('ArrowDown'), key('Tab'));
  assert.deepEqual(a.fx, [{ t: 'save', v: '업무' }, { t: 'close' }, { t: 'next' }]);
  assert.equal(a.s.val, '업무');
  assert.equal(a.s.open, false);
});

test('Tab: 옮긴 적이 없으면(열기만 함) 고르지 않고 닫은 뒤 다음 칸', () => {
  const a = run(init({ v: '학원', opts: FIVE }), key('Enter'), key('Tab'));
  assert.deepEqual(a.fx, [{ t: 'close' }, { t: 'next' }]);
  assert.equal(a.s.val, '학원');
  const b = run(init({ opts: FIVE }), key('Enter'), key('Tab'));   // 빈 값 칸도 첫 줄을 고르지 않음
  assert.deepEqual(b.fx, [{ t: 'close' }, { t: 'next' }]);
  assert.equal(b.s.val, '');
});

test('Tab: 찾기 결과가 0줄이면 고르지 않고 닫은 뒤 다음 칸', () => {
  const a = run(init({ v: '가람반', opts: MANY }), key('Enter'), key('ArrowDown'), { type: 'input', text: '없는 글' }, key('Tab'));
  assert.deepEqual(a.fx, [{ t: 'close' }, { t: 'next' }]);
  assert.equal(a.s.val, '가람반');
});

test('Tab: 같은 값을 가리킨 채면 저장 없이 닫고 다음 칸(대표 261222 — 같은 값을 고르면 저장 없이 닫음)', () => {
  const a = run(init({ v: '학원', opts: FIVE }), key('Enter'), key('ArrowDown'), key('ArrowUp'), key('Tab'));
  assert.deepEqual(a.fx, [{ t: 'close' }, { t: 'next' }]);
  const b = run(init({ v: '학원', opts: FIVE }), key('Enter'), key('ArrowDown'), key('ArrowUp'), key('Enter'));
  assert.deepEqual(ts(b.fx), ['close', 'focus']);
});

test('Tab: 흐린 줄(못 고름)을 가리킨 채면 고르지 않고 이유 알림, 닫지 않음', () => {
  const s0 = run(init({ v: '학원', opts: ['학원', { v: '업무', off: true, tip: '정원이 찼습니다' }] }), key('Enter')).s;
  const a = run(Object.assign({}, s0, { act: 'o:업무' }), key('Tab'));
  assert.deepEqual(a.fx, [{ t: 'notice', text: '정원이 찼습니다' }]);
  assert.equal(a.s.open, true);
  assert.equal(a.s.val, '학원');
});

test('Tab: 여럿 고르기는 가리킨 줄을 넣고 빼지 않고 그대로 닫은 뒤 다음 칸', () => {
  const a = run(init({ v: ['학원'], opts: FIVE, multi: true }), key('Enter'), key('ArrowDown'), key('Tab'));
  assert.deepEqual(a.fx, [{ t: 'close' }, { t: 'next' }]);
  assert.deepEqual(a.s.val, ['학원']);
});

test('Tab: 추가 · 새로 만들기 줄을 가리킨 채면 Enter와 같은 효과 뒤 다음 칸', () => {
  const a = run(init({ opts: FIVE, add: true, find: true }), key('Enter'), { type: 'input', text: '새 값' }, key('ArrowDown'), key('Tab'));
  assert.deepEqual(a.fx, [{ t: 'add', text: '새 값' }, { t: 'save', v: '새 값' }, { t: 'close' }, { t: 'next' }]);
  const m = run(init({ v: ['학원'], opts: FIVE, add: true, find: true, multi: true }), key('Enter'), { type: 'input', text: '새 값' }, key('ArrowDown'), key('Tab'));
  assert.deepEqual(m.fx, [{ t: 'add', text: '새 값' }, { t: 'save', v: ['학원', '새 값'] }, { t: 'close' }, { t: 'next' }]);
  assert.equal(m.s.open, false);
  const b = run(init({ opts: FIVE, make: { kind: '학교' }, find: true }), key('Enter'), { type: 'input', text: '하다중' }, key('ArrowDown'), key('Tab'));
  assert.deepEqual(b.fx, [{ t: 'make', kind: '학교', text: '하다중' }, { t: 'close' }, { t: 'next' }]);
});

test('Shift+Tab = Tab과 같은 고르기 규칙, 가는 곳만 앞 칸', () => {
  const a = run(init({ v: '학원', opts: FIVE }), key('Enter'), key('ArrowDown'), key('Tab', { shift: true }));
  assert.deepEqual(a.fx, [{ t: 'save', v: '업무' }, { t: 'close' }, { t: 'prev' }]);
  const b = run(init({ opts: FIVE }), key('Enter'), key('Tab', { shift: true }));
  assert.deepEqual(ts(b.fx), ['close', 'prev']);
});

test('Tab: 최근 값을 기억하는 칸은 고른 값이 최근에도 실림', () => {
  const a = run(init({ v: '학원', opts: FIVE, recent: [] }), key('Enter'), key('ArrowDown'), key('Tab'));
  assert.deepEqual(ts(a.fx), ['save', 'recent', 'close', 'next']);
});

test('필터: 하나씩 다 고르면 = 전체(빈 목록) · 전체에서 하나 = 그것만 · 전체 줄이 없는 목록은 그대로 다 담음', () => {
  const o = { opts: [{ v: '가', t: '가' }, { v: '나', t: '나' }], multi: true, v: ['가'] }, go = (x, k) => on(x, { type: 'pick', key: 'o:' + k }), open = (y) => on(init(y), { type: 'open' }).s;
  let r = go(open({ ...o, all: true }), '나'); assert.deepEqual(r.s.val, []); assert.deepEqual(r.fx[0], { t: 'save', v: [] }); r = go(r.s, '나'); assert.deepEqual(r.s.val, ['나']);
  assert.deepEqual(go(open(o), '나').s.val, ['가', '나']);
  assert.deepEqual(go(open({ opts: o.opts.slice(0, 1), multi: true, all: true, v: [] }), '가').s.val, ['가'], '고를 것이 하나뿐');
});
test('필터: 전체 줄 = 빈 목록 저장(대표 261222)', () => {
  const a = run(init({ v: ['학원', '업무'], opts: FIVE, multi: true, all: true }), { type: 'open' }, { type: 'pick', key: 'all' });
  assert.deepEqual(a.fx, [{ t: 'save', v: [], all: true }]);
  assert.deepEqual(a.s.val, []);
});

test('추가 줄 자리 = 걸러진 줄 맨 아래, 새로 만들기 줄은 그 아래(대표 261222)', () => {
  const s = run(init({ opts: ['가람반', '가람 심화반'], add: true, make: { kind: '클래스' }, find: true }), { type: 'open' }, { type: 'input', text: '가람' }).s;
  assert.deepEqual(view(s).rows.map((r) => r.type), ['opt', 'opt', 'add', 'make']);
});

test('못 고치는 상태 칸(peek): 열어서 값은 보이고, 다른 값은 이유만 알리고 열린 채 · 저장 없음 · 지금 값을 누르면 닫힘', () => {
  const o = run(init({ v: '학원', opts: FIVE, ro: '자동으로 정해집니다', peek: true, add: true }), { type: 'open' }); assert.equal(o.s.open, true);
  const n = run(o.s, { type: 'pick', v: '업무' }); assert.deepEqual([n.fx, n.s.open, n.s.val], [[{ t: 'notice', text: '자동으로 정해집니다' }], true, '학원']);
  assert.deepEqual(run(o.s, { type: 'pick', v: '학원' }).fx.map((f) => f.t), ['close', 'focus']);
  const t = run(run(o.s, key('ArrowDown')).s, key('Tab')); assert.equal(t.s.open, false); assert.ok(!t.fx.some((f) => f.t === 'save'));
});
test('못 고치는 칸(B14): 열려고 하면 열지 않고 이유 한 줄, 값은 그대로', () => {
  const s0 = init({ v: '학원', opts: FIVE, ro: '반 배정에서 정해지는 값입니다' });
  for (const ev of [key('Enter'), key('ArrowDown'), key('근'), { type: 'open' }, { type: 'toggle' }, { type: 'input', text: '근' }]) {
    const r = run(s0, ev);
    assert.deepEqual(r.fx, [{ t: 'notice', text: '반 배정에서 정해지는 값입니다' }]);
    assert.equal(r.s.open, false);
    assert.equal(r.s.val, '학원');
  }
  assert.deepEqual(run(init({ opts: FIVE, ro: true }), key('Enter')).fx, [{ t: 'notice', text: '바꿀 수 없는 값입니다' }]);
  assert.deepEqual(run(s0, { type: 'pick', v: '업무' }).fx, []);
});

test('못 고치는 칸: view 아이콘 = 자동은 계산, 권한은 자물쇠, 고정(기본)은 없음', () => {
  const a = view(init({ opts: FIVE, ro: '이유', roKind: '자동' })), b = view(init({ opts: FIVE, ro: true })), c = view(init({ opts: FIVE }));
  assert.deepEqual([a.readOnly, a.icon, a.iconTitle], [true, '계산', '이유']);
  assert.deepEqual([b.readOnly, b.icon, b.iconTitle], [true, '', '바꿀 수 없는 값입니다']);
  assert.deepEqual([c.readOnly, c.icon, c.iconTitle], [false, '', '']);
});

test('판 밖으로 나가면(blur) 목록만 닫음', () => {
  const { s, fx } = run(init({ opts: FIVE }), { type: 'open' }, { type: 'blur' });
  assert.equal(s.open, false);
  assert.deepEqual(fx, [{ t: 'close' }]);
});

test('찾기 칸은 후보가 8개를 넘을 때만 켜짐(find로 켜고 끌 수 있음)', () => {
  assert.equal(view(run(init({ opts: MANY.slice(0, 8) }), { type: 'open' }).s).find.on, false);
  assert.equal(view(run(init({ opts: MANY.slice(0, 9) }), { type: 'open' }).s).find.on, true);
  assert.equal(view(run(init({ opts: FIVE, find: true }), { type: 'open' }).s).find.on, true);
  assert.equal(view(run(init({ opts: MANY, find: false }), { type: 'open' }).s).find.on, false);
});

test('찾기 = 이름 · 꼬리 글에 든 글자로 거름, 없으면 안내 글', () => {
  const opts = MANY.map((t, i) => ({ v: 'c' + i, t, meta: i === 3 ? '수학 · 나래' : '' }));
  const a = run(init({ opts }), { type: 'open' }, { type: 'input', text: '나래' });
  assert.deepEqual(view(a.s).rows.map((r) => r.t), ['나래반', '라온반']);
  const b = run(a.s, { type: 'input', text: '없는반' });
  assert.equal(view(b.s).none.on, true);
  assert.equal(view(b.s).none.text, "'없는반' 찾는 결과가 없습니다");
});

test('열린 채 찾기 칸 밖에서 친 글자: 짧은 목록은 그 글자로 시작하는 다음 줄로', () => {
  const a = run(init({ v: '학원', opts: FIVE }), key('Enter'), key('학'));
  assert.equal(view(a.s).act, 'o:학생');
  assert.equal(view(run(a.s, key('학')).s).act, 'o:학사');
});

test('여럿 고르기 = 넣고 빼며 열린 채, 누를 때마다 저장', () => {
  const a = run(init({ v: ['학원'], opts: FIVE, multi: true }), { type: 'open' }, { type: 'pick', v: '근무' });
  assert.deepEqual(a.fx, [{ t: 'save', v: ['학원', '근무'] }]);
  assert.equal(a.s.open, true);
  const b = run(a.s, { type: 'pick', v: '학원' });
  assert.deepEqual(b.fx, [{ t: 'save', v: ['근무'] }]);
  assert.equal(view(b.s).count, '1개 고름');
  assert.deepEqual(view(b.s).rows.filter((r) => r.on).map((r) => r.t), ['근무']);
});

test('여럿 고르기: 찾아서 고르면 찾던 글은 비우고 초점은 찾기 칸에', () => {
  const { s, fx } = run(init({ v: 'a, b', opts: MANY, multi: true }), { type: 'open' }, { type: 'input', text: '다솜' }, key('Enter'));
  assert.deepEqual(fx, [{ t: 'save', v: ['a', 'b', '다솜반'] }, { t: 'focus', to: 'find' }]);
  assert.equal(view(s).find.text, '');
});

test('최근 3 = 찾는 글이 없을 때 맨 위에, 고르면 최근 목록을 효과로 알림', () => {
  const a = run(init({ opts: MANY, recent: ['마루반', '없어진반', '가람반'] }), { type: 'open' });
  const V = view(a.s);
  assert.deepEqual(V.rows.slice(0, 3).map((r) => [r.t, r.head]), [['마루반', '최근'], ['가람반', ''], ['가람반', '전체']]);
  const b = run(a.s, { type: 'pick', v: '초롱반' });
  assert.deepEqual(b.fx[1], { t: 'recent', list: ['초롱반', '마루반', '없어진반'] });
  assert.equal(view(run(a.s, { type: 'input', text: '가' }).s).rows.length, 1);
  assert.equal(ts(run(init({ opts: FIVE }), { type: 'open' }, { type: 'pick', v: '업무' }).fx).includes('recent'), false);
});

test('묶음 머리 = 묶음이 바뀌는 줄에만, 찾는 중에는 없음', () => {
  const opts = [{ v: '수학 가', group: '수학' }, { v: '수학 나', group: '수학' }, { v: '영어 가', group: '영어' }];
  const a = run(init({ opts }), { type: 'open' });
  assert.deepEqual(view(a.s).rows.map((r) => r.head), ['수학', '', '영어']);
  assert.deepEqual(view(run(a.s, { type: 'input', text: '가' }).s).rows.map((r) => r.head), ['수학', ''].map(() => ''));
});

test('흐린 줄 = 방향키는 건너뛰고, 누르면 고르지 않고 이유를 알림', () => {
  const opts = ['가람반', { v: '나래반', off: true, tip: '이미 수강 중입니다' }, '다솜반'];
  const a = run(init({ v: '가람반', opts }), key('Enter'), key('ArrowDown'));
  assert.equal(view(a.s).act, 'o:다솜반');
  const b = run(a.s, { type: 'pick', v: '나래반' });
  assert.deepEqual(b.fx, [{ t: 'notice', text: '이미 수강 중입니다' }]);
  assert.equal(b.s.open, true);
  const row = view(a.s).rows[1];
  assert.deepEqual([row.off, row.ink, row.tip], [true, '회색-4', '이미 수강 중입니다']);
});

test('옵션 칸: 찾기 · 없으면 Enter로 추가(새 값을 더하고 바로 저장)', () => {
  const a = run(init({ v: '', opts: FIVE, add: true, find: true }), { type: 'open' }, { type: 'input', text: '행사' });
  const V = view(a.s);
  assert.equal(V.find.ph, '찾기 · 없으면 Enter로 추가');
  assert.deepEqual(V.rows.map((r) => [r.type, r.t]), [['add', "'행사' 추가"]]);
  const b = run(a.s, key('Enter'));
  assert.deepEqual(b.fx, [{ t: 'add', text: '행사' }, { t: 'save', v: '행사' }, { t: 'close' }, { t: 'focus', to: 'trigger' }]);
  assert.equal(view(b.s).text, '행사');
});

test('옵션 칸: 같은 이름이 이미 있으면 추가 줄이 없고, 일부만 맞으면 맞는 줄이 먼저', () => {
  const s0 = init({ opts: ['학원', '학원 행사'], add: true, find: true });
  assert.deepEqual(view(run(s0, { type: 'open' }, { type: 'input', text: '학원' }).s).rows.map((r) => r.type), ['opt', 'opt']);
  const a = run(s0, { type: 'open' }, { type: 'input', text: '행사' });
  assert.deepEqual(view(a.s).rows.map((r) => r.type), ['opt', 'add']);
  assert.equal(view(a.s).act, 'o:학원 행사');
});

test('이어진 값 칸: 목록 밖 글은 저장하지 않고 "○○ 새로 만들기" 한 줄(make로 켬)', () => {
  const opts = MANY.map((t) => ({ v: t, kind: '클래스' }));
  const a = run(init({ opts, kind: '클래스', make: true }), { type: 'open' }, { type: 'input', text: '하늘반' });
  assert.deepEqual(view(a.s).rows.map((r) => [r.type, r.t]), [['make', '클래스 새로 만들기']]);
  const b = run(a.s, key('Enter'));
  assert.deepEqual(b.fx, [{ t: 'make', kind: '클래스', text: '하늘반' }, { t: 'close' }, { t: 'focus', to: 'trigger' }]);
  assert.equal(b.s.val, '');
});

test('이어진 값 칸: make를 끄면 목록 밖 글에서 Enter는 아무것도 저장하지 않음', () => {
  const { s, fx } = run(init({ opts: MANY, kind: '학생' }), { type: 'open' }, { type: 'input', text: '없는 이름' }, key('Enter'));
  assert.deepEqual(fx, []);
  assert.equal(s.val, '');
  assert.equal(view(s).none.on, true);
});

test('줄 값은 이어진 값 종류와 꼬리를 그대로 실음', () => {
  const opts = [{ v: 's1', t: '김하나', kind: '학생', meta: '새솔중2' }, { v: 't1', t: '이두리', kind: '직원' }, { v: 'x', t: '기타', c: '옵션-주황' }];
  const V = view(run(init({ v: 's1', opts }), { type: 'open' }).s);
  assert.deepEqual(V.rows.map((r) => [r.kind, r.meta, r.c]), [['학생', '새솔중2', ''], ['직원', '', ''], ['', '', '옵션-주황']]);
  assert.deepEqual(V.picked, [{ v: 's1', t: '김하나', kind: '학생', c: '', dot: false, mark: '' }]);
  assert.equal(view(run(init({ opts: ['가'], kind: '학교' }), { type: 'open' }).s).rows[0].kind, '학교');
});

test('필터 = 맨 위 "전체" 줄만 더함: 고르면 값을 비워 저장, 찾는 중에는 없음', () => {
  const a = run(init({ v: '업무', opts: FIVE, all: true, find: true }), { type: 'open' });
  assert.deepEqual(view(a.s).rows.map((r) => r.t), ['전체'].concat(FIVE));
  assert.equal(view(a.s).rows[0].on, false);
  const b = run(a.s, { type: 'pick', key: 'all' });
  assert.deepEqual(b.fx[0], { t: 'save', v: '', all: true });
  assert.equal(b.s.open, false);
  assert.equal(view(run(a.s, { type: 'input', text: '업' }).s).rows.some((r) => r.type === 'all'), false);
  const m = run(init({ v: ['업무'], opts: FIVE, all: true, multi: true }), { type: 'open' }, { type: 'pick', key: 'all' });
  assert.deepEqual(m.fx, [{ t: 'save', v: [], all: true }]);
  assert.equal(view(m.s).rows[0].on, true);
});

test('순서 = 옵션 원본 순서 그대로, 고정 첫 값(lead)은 옵션에 늦게 있어도 맨 앞', () => {
  const s = run(init({ opts: ['1차 상담', '등록', '상담 전'], lead: ['상담 전'] }), { type: 'open' }).s;
  assert.deepEqual(view(s).rows.map((r) => r.t), ['상담 전', '1차 상담', '등록']);
});

test('묶음 머리 너머로 끌어 놓음: 그 묶음으로 옮기고 몇 번째인지 알림 · 제 묶음이면 순서만', () => {
  const O = [{ v: '가', group: '위' }, { v: '나', group: '위' }, { v: '다', group: '아래' }, { v: '라', group: '아래' }], s0 = run(init({ opts: O, edit: true }), { type: 'open' }).s, heads = (s) => view(s).rows.map((r) => (r.head ? '[' + r.head + ']' : '') + r.t);
  const up = run(s0, { type: 'move', v: '라', to: '다', group: '위' }); assert.deepEqual(up.fx, [{ t: 'shift', v: '라', group: '위', at: 3 }]); assert.deepEqual(heads(up.s), ['[위]가', '나', '라', '[아래]다']);
  const down = run(s0, { type: 'move', v: '가', to: '가', group: '아래' }); assert.deepEqual(down.fx, [{ t: 'shift', v: '가', group: '아래', at: 1 }]);
  assert.deepEqual(ts(run(s0, { type: 'move', v: '라', to: '다', group: '아래' }).fx), ['reorder']); assert.deepEqual(run(s0, { type: 'move', v: '라', to: '라', group: '아래' }).fx, []);
});
test('손잡이 = 끌어 순서: 새 순서를 효과로 알리고 목록도 바로 그 순서', () => {
  const s0 = run(init({ opts: FIVE, edit: true }), { type: 'open' }).s;
  assert.equal(view(s0).rows.every((r) => r.drag), true);
  const { s, fx } = run(s0, { type: 'move', v: '학사', to: '업무' });
  assert.deepEqual(fx, [{ t: 'reorder', v: '학사', to: '업무', order: ['학원', '학사', '업무', '근무', '학생'] }]);
  assert.deepEqual(view(s).rows.map((r) => r.t), ['학원', '학사', '업무', '근무', '학생']);
});

test('손잡이: 고정 첫 값 · 순서를 못 바꾸는 목록은 알림만, 찾는 중에는 손잡이 없음', () => {
  const s0 = run(init({ opts: ['상담 전', '1차 상담', '등록'], lead: ['상담 전'], edit: true }), { type: 'open' }).s;
  assert.deepEqual(view(s0).rows.map((r) => r.drag), [false, true, true]);
  assert.deepEqual(run(s0, { type: 'move', v: '등록', to: '상담 전' }).fx, [{ t: 'notice', text: '이 목록의 순서는 여기서 바꿀 수 없습니다' }]);
  assert.deepEqual(ts(run(init({ opts: FIVE }), { type: 'move', v: '학사', to: '업무' }).fx), ['notice']);
  assert.equal(view(run(s0, { type: 'input', text: '상담' }).s).rows.some((r) => r.drag), false);
  const r = run(s0, { type: 'move', v: '등록', to: '1차 상담' });
  assert.deepEqual(r.fx[0].order, ['등록', '1차 상담']);
});

test('⋯ 판: 옵션을 고치는 자리만 · 여닫기 · 색은 바로 · 이름은 달라졌을 때만 고침 · 겹친 이름은 알리고 그대로', () => {
  assert.equal(view(run(init({ opts: FIVE }), { type: 'open' }).s).rows.some((r) => r.more || r.drag), false);
  const s = run(init({ v: '학원', opts: FIVE, edit: true, named: true }), { type: 'open' }, { type: 'menu', v: '학원' }).s, V = view(s);
  assert.equal(V.find.on, true); assert.equal(V.rows.every((r) => r.more), true); assert.deepEqual(V.menu, { v: '학원', t: '학원', c: V.rows[0].c || '기본', named: true });
  assert.deepEqual(run(s, { type: 'color', c: '보라' }).fx, [{ t: 'edit', v: '학원', c: '보라' }]);
  const n = run(s, { type: 'menu', text: ' 우리 학원 ' }); assert.deepEqual(n.fx, [{ t: 'edit', v: '학원', name: '우리 학원' }]); assert.equal(view(n.s).menu, null);
  assert.deepEqual(run(s, { type: 'menu', text: '학원' }).fx, []); assert.deepEqual(run(s, { type: 'menu', text: ' ' }).fx, []);
  for (const text of ['업무', '가'.repeat(31)]) { const d = run(s, { type: 'menu', text }); assert.deepEqual(ts(d.fx), ['notice']); assert.equal(view(d.s).menu.v, '학원'); }
  assert.deepEqual(run(Object.assign({}, s, { named: false }), { type: 'menu', text: '우리 학원' }).fx, []);
  assert.deepEqual(run(s, { type: 'off' }).fx, [{ t: 'off', v: '학원' }]);
  const d = run(s, { type: 'remove' }); assert.deepEqual(d.fx, [{ t: 'remove', v: '학원' }]); assert.equal(view(d.s).menu, null); assert.deepEqual(run(Object.assign({}, s, { named: false }), { type: 'remove' }).fx, []);
  assert.equal(view(run(s, { type: 'menu', v: '학원' }).s).menu, null); assert.equal(view(run(s, { type: 'menu', v: '업무' }).s).menu.v, '업무');
});

test('선택지가 바뀌면: 이름이 바뀐 값은 고른 값 · 자리 · ⋯ 판이 새 이름을 따라감(저장 효과 없음)', () => {
  const s = run(init({ v: '학원', opts: FIVE, edit: true, named: true }), { type: 'open' }, { type: 'menu', v: '학원' }).s, r = run(s, { type: 'opts', opts: ['우리 학원', '업무'], from: '학원', to: '우리 학원' });
  assert.deepEqual(r.fx, []); assert.equal(r.s.val, '우리 학원'); assert.equal(view(r.s).menu.v, '우리 학원'); assert.equal(view(r.s).act, 'o:우리 학원');
  assert.deepEqual(run(init({ v: ['학원', '업무'], opts: FIVE, multi: true }), { type: 'opts', opts: ['갑', '업무'], from: '학원', to: '갑' }).s.val, ['갑', '업무']);
});

test('칸 누름(toggle) = 여닫기, 목록에 없는 지금 값도 글로 보임', () => {
  const a = run(init({ v: '옛 값', opts: FIVE }), { type: 'toggle' });
  assert.equal(a.s.open, true);
  assert.equal(view(a.s).text, '옛 값');
  assert.equal(view(a.s).act, 'o:학원');
  assert.equal(run(a.s, { type: 'toggle' }).s.open, false);
});

test('view는 색을 값 이름으로만 냄(날 색 값 없음)', () => {
  const V = view(run(init({ v: '학원', opts: FIVE }), { type: 'open' }).s);
  assert.equal(/#[0-9a-fA-F]{3,6}|\dpx/.test(JSON.stringify(V)), false);
  assert.deepEqual([V.rows[0].bg, V.rows[1].bg, V.rows[0].ink], ['회색-2', '없음', '회색-9']);
});

test('view 의 색 값 이름은 값 이름표(values.json)에 있는 이름이다', () => {
  const V = JSON.parse(readFileSync(new URL('../../../tools/parts/values/values.json', import.meta.url), 'utf8'));
  const has = (n) => Object.keys(V).some((g) => V[g] && typeof V[g] === 'object' && n in V[g]) || n in V;
  const s = run(init({ v: '학원', opts: ['학원', { v: '업무', off: true }, '근무'] }), { type: 'open' }).s;
  for (const r of view(s).rows) for (const k of ['ink', 'bg']) { if (r[k] === '없음') continue; assert.ok(has(r[k]), k + ' = ' + r[k]); }
});

test('시스템이 정한 목록(상태): 손잡이 · ⋯ 는 보이되 끌거나 누르면 까닭만 알리고 그대로', () => {
  const S = run(init({ v: '등록', sys: true, opts: [{ v: '신규', c: '노랑', dot: true }, { v: '등록', c: '파랑', dot: true }] }), { type: 'open' }).s, V = view(S);
  assert.deepEqual(V.rows.map((r) => [r.v, r.dot, r.drag, r.more]), [['신규', true, true, true], ['등록', true, true, true]]); assert.equal(V.find.on, true); assert.equal(V.picked[0].dot, true);
  for (const [ev, text] of [[{ type: 'move', v: '신규', to: '등록' }, '순서는 시스템이 정한 대로 따릅니다'], [{ type: 'menu', v: '신규' }, '색은 시스템이 정한 대로 따릅니다']]) { const r = on(S, ev); assert.deepEqual(r.fx, [{ t: 'notice', text }]); assert.equal(r.s, S); }
});

test('위쪽의 값 누름 = 그 값만 빠지고 판은 열린 채 · 하나 고르기 · 못 고치는 칸 · 닫힌 칸 · 흐린 값은 그대로(대표 261224)', () => {
  const o = { v: ['학원', '없어진 값', '업무'], opts: FIVE, multi: true }, a = run(init(o), { type: 'open' }, { type: 'drop', i: 1 });
  assert.deepEqual([a.s.val, a.s.open, a.fx.at(-1) && a.fx.find((f) => f.t === 'save').v], [['학원', '업무'], true, ['학원', '업무']]);
  assert.deepEqual(on(init(o), { type: 'drop', i: 0 }).fx, []); assert.deepEqual(on(on(init(o), { type: 'open' }).s, { type: 'drop', i: 9 }).fx, []);
  assert.deepEqual(on(on(init({ ...o, ro: true, peek: true }), { type: 'open' }).s, { type: 'drop', i: 0 }).s.val, o.v);
  assert.equal(on(on(init({ v: '학원', opts: FIVE }), { type: 'open' }).s, { type: 'drop', i: 0 }).s.val, '학원');
  const f = on(on(init({ v: ['가'], opts: [{ v: '가', off: true, tip: '까닭' }], multi: true }), { type: 'open' }).s, { type: 'drop', i: 0 }); assert.deepEqual([f.s.val, f.fx], [['가'], [{ t: 'notice', text: '까닭' }]]);
});
