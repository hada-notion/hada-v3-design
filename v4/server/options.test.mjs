import { test } from 'node:test';
import assert from 'node:assert/strict';
import { optionLists } from './options.mjs';
import { adder, own, takeOwn } from '../inputs/color/own.mjs';

const row = (id, key, v, ord, c, on = 'true', src = true) => ({ row: id, cells: { 목록: { v: key }, 값: { v }, 순서: { v: String(ord) }, 사용: { v: on }, 색: { v: c, src: src ? { t: 'option_items', id, c: 'color' } : null } } });
const ROWS = () => [row('b', 'route', '방문', 2, null), row('a', 'route', '전화', 1, '파랑'), row('z', 'route', '옛 길', 3, null, 'false'), row('m', 'gender', '남', 1, '파랑')];
const make = (how) => { const sent = [], O = optionLists(async (q) => { sent.push(q); return (how && how(q)) || (q.op === 'create' ? { ok: true, made: [{ t: 'option_items', id: 'n1' }] } : q.op === 'slice' ? { ok: true, rows: ROWS() } : { ok: true }); }); O.take(ROWS()); return { O, sent }; };
const names = (O) => O.of('route').map((x) => x.v);

test('쓰는 값만 순서대로 · 서버가 정한 목록은 색 · 순서만 · 권한이 없으면 고칠 자리 없음', () => {
  const { O } = make(); assert.deepEqual(O.of('route'), [{ v: '전화', t: '전화', c: '파랑', id: 'a' }, { v: '방문', t: '방문', c: '', id: 'b' }]);
  assert.deepEqual(Object.keys(O.edit('gender', true, () => {})), ['order', 'color']); assert.deepEqual(Object.keys(O.edit('route', false, () => {})), ['order', 'color', 'add', 'off', 'remove', 'shift', 'check', 'name']);
  O.take([row('a', 'route', '전화', 1, '파랑', 'true', false)]); assert.equal(O.edit('route', false, () => {}), null);
});
test('순서 · 색 · 이름: 바로 바뀌고 달라진 칸만 차례로 보냄 · 들어간 뒤 알림', async () => {
  const { O, sent } = make(), said = [], E = O.edit('route', false, (...a) => said.push(a));
  const p = E.order(['방문', '전화']); assert.deepEqual(names(O), ['방문', '전화']); assert.deepEqual(said, []); E.color('방문', '초록'); await p; await E.name('방문', '찾아옴');
  assert.deepEqual(names(O), ['찾아옴', '전화']); assert.deepEqual(said, [[], ['방문', '방문'], ['방문', '찾아옴']]);
  const it = (id, c, value, expect) => ({ src: { t: 'option_items', id, c }, value, expect });
  assert.deepEqual(sent.map((q) => q.items), [[it('b', 'ord', '1', '2'), it('a', 'ord', '2', '1')], [it('b', 'color', '초록', null)], [it('b', 'name', '찾아옴', '방문')]]);
});
test('짝이 되는 목록으로 옮김: 먼저 옮겨 보이고 그 자리를 보냄 · 거절이면 제자리와 까닭', async () => {
  const { O, sent } = make((q) => (q.op === 'moveOption' && q.id === 'a' ? { ok: false, why: '1건의 상담에 쓰여 다른 목록으로 변경할 수 없습니다' } : null)), E = O.edit('route', false, () => {});
  const p = E.shift('방문', 'gender', 1); assert.deepEqual(O.of('gender').map((x) => x.v), ['방문', '남']); assert.deepEqual(names(O), ['전화']); assert.deepEqual(await p, { ok: true }); assert.deepEqual(sent[0], { op: 'moveOption', id: 'b', to: 'gender', ord: 1 }); assert.equal(sent[1].op, 'slice');
  assert.deepEqual(await E.shift('전화', 'gender', 2), { ok: false, why: '1건의 상담에 쓰여 다른 목록으로 변경할 수 없습니다' }); assert.deepEqual(names(O), ['전화', '방문']);
});
test('새 값: 맨 뒤에 만들고 이어서 고칠 수 있음 · 쓰지 않던 값이면 다시 켬 · 사용 중지', async () => {
  const { O, sent } = make(), E = O.edit('route', false, () => {}); E.add('소개'); assert.deepEqual(names(O), ['전화', '방문', '소개']); await E.color('소개', '보라');
  assert.deepEqual(sent[0], { op: 'create', items: [{ t: 'option_items', values: { list_key: 'route', name: '소개', ord: '4' } }] }); assert.equal(sent[1].items[0].src.id, 'n1');
  await E.add('옛 길'); assert.deepEqual(sent[2].items, [{ src: { t: 'option_items', id: 'z', c: 'in_use' }, value: 'true', expect: 'false' }]); assert.ok(names(O).includes('옛 길'));
  await E.off('방문'); assert.deepEqual(sent[3].items, [{ src: { t: 'option_items', id: 'b', c: 'in_use' }, value: 'false', expect: 'true' }]); assert.ok(!names(O).includes('방문'));
});
test('삭제: 사용 중지한 값도 됨 · 묻기 전에 지울 수 있는지 봄 · 쓰는 값이면 제자리로 돌아오고 까닭을 줌', async () => {
  const { O, sent } = make((q) => (q.op === 'dropOption' && q.id === 'b' ? { ok: false, why: '3곳에서 쓰고 있어' } : null)), said = [], E = O.edit('route', false, (...a) => said.push(a));
  assert.deepEqual(await E.check('옛 길'), { ok: true }); const p = E.remove('옛 길'); assert.deepEqual(O.off('route'), []); assert.deepEqual(await p, { ok: true }); assert.deepEqual(sent, [{ op: 'dropOption', id: 'z', check: true }, { op: 'dropOption', id: 'z' }]); assert.deepEqual(said, [['옛 길', '옛 길']]);
  assert.deepEqual(await E.check('방문'), { ok: false, why: '3곳에서 쓰고 있어' }); assert.deepEqual(await E.remove('방문'), { ok: false, why: '3곳에서 쓰고 있어' }); assert.deepEqual(names(O), ['전화', '방문']); assert.equal((await E.remove('없는 값')).ok, false);
});
test('거절이면 되돌리고 까닭을 줌', async () => {
  const { O } = make((q) => (q.op === 'edits' || q.op === 'create' ? { ok: false, why: '잠긴 항목' } : null)), said = [], E = O.edit('route', false, () => said.push(1));
  assert.deepEqual(await E.name('전화', '통화'), { ok: false, why: '잠긴 항목' }); assert.deepEqual(names(O), ['전화', '방문']); assert.equal((await E.add('소개')).ok, false); assert.deepEqual(names(O), ['전화', '방문']); assert.deepEqual(said, []);
});
test('학원 추가 색: 받은 목록이 색을 고르는 자리의 목록이 되고, 옵션의 색은 번호로 저장 · 이름으로 보임 · 새 색은 이름과 색코드로', async () => {
  const C = (id, n, hex, on) => { const r = row(id, 'color', n, 1, null, on); r.cells.색값 = { v: hex }; return r; }, sent = [], O = optionLists(async (q) => { sent.push(q); return q.op === 'create' ? { ok: true, made: [{ id: 'c9' }] } : { ok: true }; });
  O.take([row('a', 'route', '전화', 1, 'c1'), C('c1', '남색', '#3A4FA8'), C('c2', '민트', '#3CBFA0', 'false')]); assert.deepEqual(own().map((x) => [x.id, x.n, x.off]), [['c1', '남색', false], ['c2', '민트', true]]); assert.equal(O.of('route')[0].c, '남색'); assert.equal(O.edit('color', false, () => {}).color, undefined);
  assert.deepEqual(await adder()('하늘', '#1A9BD7'), { ok: true }); assert.deepEqual(sent[0].items, [{ t: 'option_items', values: { list_key: 'color', name: '하늘', ord: '2', hex: '#1A9BD7' } }]); await O.edit('route', false, () => {}).color('전화', '하늘'); assert.equal(sent[1].items[0].value, 'c9'); assert.equal(O.of('route')[0].c, '하늘'); takeOwn([]);
});
test("일정 세부를 추가하면 안 쓴 색을 같이 저장 · 바로 색을 바꿔도 서버 값과 맞음 · 다른 세부의 색은 그대로(대표 261224)", async () => {
  const sent = [], O = optionLists(async (q) => { sent.push(q); return q.op === "create" ? { ok: true, made: [{ id: "n1" }] } : { ok: true }; }), c = (v) => ({ v, src: { t: "option_items" } });
  O.take([["학원 행사", "파랑"], ["학원 휴원", "빨강"]].map(([v, t], i) => ({ row: "o" + i, cells: { 목록: { v: "event_kind_academy" }, 값: c(v), 색: c(t), 순서: { v: String(i + 1) }, 사용: { v: "true" } } })));
  const E = O.edit("event_kind_academy", false, () => {}); E.add("설명회"); const p = E.color("설명회", "보라"); await p; assert.equal(sent[0].items[0].values.color, "초록");
  assert.deepEqual([sent[1].items[0].value, sent[1].items[0].expect], ["보라", "초록"]); assert.deepEqual(O.of("event_kind_academy").map((o) => o.c), ["파랑", "빨강", "보라"]);
});
