// 색 입력기 작동 시험 — 브라우저 없이 돈다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { init, on, view, hex, dup, toHsv, fromHsv, soft, FIXED } from './logic.mjs';

const run = (s, ...evs) => { let fx = []; for (const ev of evs) { const r = on(s, ev); s = r.s; fx = r.fx; } return { s, fx }; };
const key = (k) => ({ type: 'key', key: k });
const MORE = [{ n: '연두', hex: '#8db83a' }, { n: '하늘', hex: '#3AA0D8', off: true }];
const O = { v: '주황', more: MORE, fixedHex: ['#FADEC9'], presets: [{ n: '연두', hex: '#8DB83A' }, { n: '민트', hex: '#3CBFA0' }] };

test('색 판 = 정해진 색 판 + 학원이 더한 색(사용 중지한 색은 빠짐)', () => {
  const V = view(init(O));
  assert.deepEqual(V.swatches.map((x) => x.v), FIXED.concat(['연두']));
  assert.deepEqual(V.swatches.filter((x) => x.on).map((x) => x.v), ['주황']);
  assert.deepEqual([V.swatches[3].tone, V.swatches[3].hex, V.swatches[10].tone, V.swatches[10].hex], ['주황', '', '', '#8DB83A']);
  assert.equal(V.text, '주황');
});

test('사용 중지한 색도 지금 값이면 보임', () => {
  assert.equal(view(init(Object.assign({}, O, { v: '하늘' }))).swatches.some((x) => x.v === '하늘' && x.on), true);
});

test('누르는 즉시 저장', () => {
  const { s, fx } = run(init(O), { type: 'pick', v: '초록' });
  assert.deepEqual(fx, [{ t: 'save', v: '초록' }]);
  assert.equal(view(s).text, '초록');
});

test('같은 색을 다시 누르면 저장 없음(대표 261222), 판에 없는 색은 받지 않음', () => {
  assert.deepEqual(run(init(O), { type: 'pick', v: '주황' }).fx, []);
  const r = run(init(O), { type: 'pick', v: '없는 색' });
  assert.deepEqual([r.fx, r.s.val], [[], '주황']);
});

test('방향키로 옮기고 Enter · Space로 고름(= 바로 저장), Esc = 닫기만(대표 261222)', () => {
  const a = run(init(O), key('ArrowRight'));
  assert.equal(view(a.s).swatches.find((x) => x.act).v, '노랑');
  assert.equal(a.s.val, '주황');
  assert.deepEqual(run(a.s, key('Enter')).fx, [{ t: 'save', v: '노랑' }]);
  assert.deepEqual(run(init(O), key('ArrowLeft'), key(' ')).fx, [{ t: 'save', v: '갈색' }]);
  assert.equal(view(run(init(Object.assign({}, O, { v: '기본' })), key('ArrowLeft')).s).swatches.find((x) => x.act).v, '연두');
  assert.deepEqual(run(init(O), key('Escape')).fx, [{ t: 'close' }]);
});

test('판이 닫힘 = 옮겨 둔 자리 · 색 추가를 걷음(다음에 열면 지금 색부터)', () => {
  const a = run(init(O), key('ArrowRight'), { type: 'close' });
  assert.equal(view(a.s).swatches.find((x) => x.act).v, '주황');
  assert.deepEqual(a.fx, []);
  assert.equal(view(run(init(O), { type: 'open' }, { type: 'close' }).s).form.on, false);
  const s0 = init(O); assert.equal(on(s0, { type: 'close' }).s, s0);
});

test('+ = 색 추가 열기(addable을 끄면 + 없음)', () => {
  const a = run(init(O), { type: 'open' });
  assert.equal(view(a.s).form.on, true);
  assert.equal(view(a.s).addOn, false);
  assert.deepEqual(a.fx, [{ t: 'focus', to: 'name' }]);
  assert.deepEqual(view(a.s).form.presets, [{ n: '민트', hex: '#3CBFA0' }]);
  const off = init(Object.assign({}, O, { addable: false }));
  assert.equal(view(off).addOn, false);
  assert.equal(run(off, { type: 'open' }).s.form, null);
});

test('색 추가: 이름 + 색코드 → Enter = 더함을 효과로 알리고 판에 바로 보임(고르지는 않음)', () => {
  const { s, fx } = run(init(O), { type: 'open' }, { type: 'input', field: 'n', text: ' 남색 ' }, { type: 'input', field: 'hex', text: '3a4fa8' }, key('Enter'));
  assert.deepEqual(fx, [{ t: 'addColor', n: '남색', hex: '#3A4FA8' }]);
  assert.equal(view(s).form.on, true); assert.deepEqual(run(s, key('Enter')).fx, []);   // 저장을 기다리는 동안 또 눌러도 한 번만
  const ok = run(s, { type: 'added', n: '남색', hex: '#3A4FA8' }).s; assert.equal(view(ok).form.on, false); assert.equal(view(ok).swatches.at(-1).v, '남색'); assert.equal(ok.val, '주황');
  const no = run(s, { type: 'refused', why: '같은 색코드가 이미 있음' }).s; assert.equal(view(no).form.err, '같은 색코드가 이미 있음'); assert.equal(run(no, key('Enter')).fx.length, 1);
});

test('색 추가: 추천 색을 누르면 이름 · 색코드가 채워짐', () => {
  const { s, fx } = run(init(O), { type: 'open' }, { type: 'preset', n: '민트' }, { type: 'add' });
  assert.deepEqual(fx, [{ t: 'addColor', n: '민트', hex: '#3CBFA0' }]);
  assert.deepEqual(view(run(s, { type: 'added', n: '민트', hex: '#3CBFA0' }, { type: 'open' }).s).form.presets, []);
});

test('색 추가: 틀리면 붙잡고 이유를 보임, 다시 치면 이유가 걷힘', () => {
  const F = (n, h) => view(run(init(O), { type: 'open' }, { type: 'input', field: 'n', text: n }, { type: 'input', field: 'hex', text: h }, { type: 'add' }).s).form;
  assert.equal(F('', '#112233').err, '색 이름을 입력합니다');
  assert.equal(F('가'.repeat(21), '#112233').err, '이름은 20자까지입니다');
  assert.equal(F('남색', '#12').err, '#과 16진수 6자리(예 #RRGGBB)로 입력합니다');
  assert.equal(F('주황', '#112233').err, '고정 색과 같은 이름은 쓸 수 없습니다');
  assert.equal(F('연두', '#112233').err, '같은 이름의 색이 이미 있습니다');
  assert.equal(F('남색', '#fadec9').err, '고정 색과 같은 색코드는 쓸 수 없습니다');
  assert.equal(F('남색', '#3aa0d8').err, '같은 색코드가 이미 있습니다');
  const a = run(init(O), { type: 'open' }, { type: 'add' });
  assert.equal(a.fx.length, 0);
  assert.equal(view(run(a.s, { type: 'input', field: 'n', text: '남' }).s).form.err, '');
});

test('색 추가 안에서 Esc = 더하기만 닫음(색 판은 그대로)', () => {
  const { s, fx } = run(init(O), { type: 'open' }, { type: 'input', field: 'n', text: '남색' }, key('Escape'));
  assert.deepEqual([view(s).form.on, fx], [false, []]);
  assert.equal(run(init(O), { type: 'open' }, { type: 'cancel' }).s.form, null);
});

test('색코드 꼴 · 겹침 판정', () => {
  assert.deepEqual([hex('#abcdef'), hex('ABCDEF'), hex('#abc'), hex('')], ['#ABCDEF', '#ABCDEF', '', '']);
  assert.equal(dup(init(O), '새 색', '#010203'), '');
  assert.equal(dup(init(O), '연두 ', ''), '같은 이름의 색이 이미 있습니다');
});

test('view는 정해진 색을 값 이름으로만 냄(색코드는 학원이 더한 색에만)', () => {
  const V = view(init({ v: '파랑' }));
  assert.equal(/#[0-9a-fA-F]{6}/.test(JSON.stringify(V)), false);
  assert.deepEqual([V.swatches[6].line, V.swatches[0].line], ['회색-9', '회색-2.2']);
});

test('못 고치는 칸(B14): 색을 누르거나 더하려 하면 이유 한 줄, 값은 그대로', () => {
  const s0 = init(Object.assign({}, O, { ro: '상태에서 정해지는 색입니다' }));
  for (const ev of [{ type: 'pick', v: '파랑' }, key('Enter'), key(' '), { type: 'open' }]) {
    const r = run(s0, ev);
    assert.deepEqual(r.fx, [{ t: 'notice', text: '상태에서 정해지는 색입니다' }]);
    assert.equal(r.s.val, '주황');
    assert.equal(r.s.form, null);
  }
  assert.deepEqual(run(s0, key('ArrowRight')), { s: s0, fx: [] });
  assert.deepEqual(run(init({ ro: true }), { type: 'pick', v: '파랑' }).fx, [{ t: 'notice', text: '바꿀 수 없는 값입니다' }]);
});

test('못 고치는 칸: view 아이콘 = 자동은 계산, 권한은 자물쇠, 고정(기본)은 없음, + 는 숨김', () => {
  const a = view(init({ ro: '이유', roKind: '자동' })), b = view(init({ ro: true })), c = view(init({}));
  assert.deepEqual([a.readOnly, a.icon, a.iconTitle, a.addOn], [true, '계산', '이유', false]);
  assert.deepEqual([b.readOnly, b.icon, b.iconTitle], [true, '', '바꿀 수 없는 값입니다']);
  assert.deepEqual([c.readOnly, c.icon, c.iconTitle, c.addOn], [false, '', '', true]);
});

test('view 의 색 값 이름은 값 이름표(values.json)에 있는 이름이다', () => {
  const V = JSON.parse(readFileSync(new URL('../../../tools/parts/values/values.json', import.meta.url), 'utf8'));
  const has = (n) => Object.keys(V).some((g) => V[g] && typeof V[g] === 'object' && n in V[g]) || n in V;
  const v = view(run(init(O), { type: 'open' }).s);
  for (const x of v.swatches) assert.ok(has(x.line), 'line = ' + x.line);
  assert.ok(has(v.form.errInk), 'errInk = ' + v.form.errInk);
});

test('직접 고르기: 값 = 색코드 · 열면 바로 색 영역 · 꼴이 틀리면 붙잡음 · 같은 색이면 저장 없이 닫음', () => {
  const s0 = init({ kind: '직접', v: '#2e8b57' }); assert.equal(view(s0).hex, '#2E8B57');
  const a = on(s0, { type: 'open' }).s; assert.deepEqual([view(a).form.on, view(a).form.direct, view(a).form.hex], [true, true, '#2E8B57']);
  assert.deepEqual(run(a, { type: 'add' }).fx, [{ t: 'done' }]);
  assert.deepEqual(run(a, { type: 'input', field: 'hex', text: '#12ab34' }, key('Enter')).fx, [{ t: 'save', v: '#12AB34' }, { t: 'done' }]);
  assert.equal(view(run(a, { type: 'input', field: 'hex', text: '12' }, { type: 'add' }).s).form.err, '#과 16진수 6자리(예 #RRGGBB)로 입력합니다');
  assert.deepEqual(run(a, key('Escape')).fx, [{ t: 'close' }]);
});

test('색코드 ↔ 색 영역이 서로 되돌아옴 · 더한 색의 바탕 · 글자는 원본 계산과 같음', () => {
  for (const h of ['#000000', '#FFFFFF', '#8DB83A', '#3AA0D8', '#B0368F', '#8F97A3', '#EFEEEB']) assert.equal(fromHsv(...toHsv(h)), h);
  assert.equal(toHsv('#FFFFFF', 200)[0], 200);
  assert.deepEqual(soft('#3CBFA0'), { bg: '#E2F5F1', ink: '#186251', calm: '#295148' });
});

test('직접 고르기의 이름: 저장은 색코드 · 보이기는 이름, 아는 이름을 적으면 그 색 · 새 이름은 학원 추가 색으로 · 겹치면 붙잡음(대표 261223)', () => {
  const O2 = { kind: '직접', v: '#3cbfa0', fixed: ['빨강'], fixedHex: ['#D23F31'], more: [{ n: '민트', hex: '#3CBFA0' }] }, s0 = init(O2), n = (text) => ({ type: 'input', field: 'n', text }), h = (text) => ({ type: 'input', field: 'hex', text });
  assert.deepEqual([view(s0).text, s0.val, view(init(Object.assign({}, O2, { v: '#111111' }))).text], ['민트', '#3CBFA0', '#111111']);
  const a = on(s0, { type: 'open' }).s; assert.equal(view(a).form.n, '민트'); assert.deepEqual([view(run(a, n('빨강')).s).form.hex, view(run(a, h('#D23F31')).s).form.n, view(run(a, h('#111111')).s).form.n], ['#D23F31', '빨강', '']);
  const b = run(a, h('#0E9AA7'), n('청록'), { type: 'add' }); assert.deepEqual(b.fx, [{ t: 'addColor', n: '청록', hex: '#0E9AA7' }, { t: 'save', v: '#0E9AA7' }, { t: 'done' }]); assert.deepEqual([view(b.s).text, b.s.val], ['청록', '#0E9AA7']);
  assert.equal(view(run(a, h('#0E9AA7'), n('청록'), h('#0E9AA8')).s).form.n, '청록'); assert.match(view(run(a, n('청록'), { type: 'add' }).s).form.err, /같은 색코드/); assert.deepEqual(run(a, n('빨강'), { type: 'add' }).fx, [{ t: 'save', v: '#D23F31' }, { t: 'done' }]);
});
