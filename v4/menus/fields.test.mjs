import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { columns, cuts, groups, pages } from './fields.mjs';
import { menuSpec } from '../server/menu-spec.mjs';
import { CODEC, listCodec } from '../server/rows.mjs';
const raw = readFileSync(new URL('./menu-spec.sample.json', import.meta.url), 'utf8'), at = (key) => JSON.parse(raw).flatMap((g) => g.menus).find((m) => m.key === key);
const make = (m, more) => columns(m, { opts: (list) => ({ list }), pick: (view, key, many) => ({ view, many }), more });
test('학생 목록의 열: 서버 차례 · 이름 열은 고정 · 읽기만의 표지 · 날짜와 시각', () => {
  const C = make(at('학생/학생 목록'), { 이름: { names: ['성명'] } }); assert.equal(Object.keys(C).length, 18); assert.equal(Object.keys(C)[0], '이름');
  assert.deepEqual([C.이름.lead, C.이름.pinned, C.이름.lock, C.이름.names], [true, true, true, ['성명']]); assert.equal(C.상태.roKind, '자동'); assert.equal(C.보호자이름.roKind, undefined); assert.match(C.보호자이름.ro, /보호자/);
  assert.deepEqual([C.문의일.as, C.문의일.w, C.생년월일.as, C.보류.as, C.보류.c], ['stamp', 180, 'day', 'bool', 'on_hold']); assert.deepEqual([C.학교.view, C.학교.at, C.학교.c, C.성별.list], ['학교목록', '학교id', 'school_id', 'gender']);
});
test('클래스 목록의 열: 단위 · 여럿 · 처음 숨김', () => { const C = make(at('클래스/클래스 목록')); assert.deepEqual([C.정원.kind, C.정원.unit, C.학년ids.multi, C.리포트숨김.as, C.교습과정.hidden, C.영역.hidden], ['단위', '명', true, 'list', true, undefined]); });
test('모르는 입력기 · 종류 · 부품과 hide 는 그것만 빠짐', () => {
  const m = at('학생/학생 목록'), f = (k) => m.fields.find((x) => x.key === k); f('주소').input = '지도'; f('학생번호').kind = '무전'; f('문의일').kind = '분기'; f('성별').hide = true; m.sections[2].part.push('없는 것'); m.sections[3].hide = true; m.tabs[0].hide = true;
  const C = make(m); assert.deepEqual(['주소', '학생번호', '문의일', '성별'].map((k) => k in C), [false, false, false, false]); assert.equal(Object.keys(C).length, 14); assert.equal(cuts(m).length, 4);
  const g = groups(m, 'page', { 학적: 'a', 보호자: 'b', 형제자매: 'c' }); assert.deepEqual(g.groups.map((x) => x.subs), [[], ['a'], ['b', 'c', { key: '없는 것', wait: '없는 것' }]]); assert.ok(g.hide.includes('메모'));
});
test('정보 묶음: seq 차례 · 묶음 없는 항목은 안 보임 · 자리마다', () => {
  const m = at('학생/학생 목록'); assert.deepEqual(groups(m, 'panel', {}).groups.map((g) => [g.title, g.cols.length]), [['기본', 9], ['학적', 0], ['가족', 0], ['문의', 4]]); assert.deepEqual(groups(m, 'panel', {}).groups[0].cols.slice(0, 3), ['이름', '수강생번호', '학교']);
  m.fields.find((f) => f.key === '주소').place = 'page'; assert.ok(groups(m, 'panel', {}).hide.includes('주소')); assert.ok(!groups(m, 'page', {}).hide.includes('주소')); assert.deepEqual(pages(m), [{ key: 'page:정보', label: '정보' }]);
});
test('여럿을 담는 칸: 서버 글 ↔ 쉼표 글 · id ↔ 이름', () => {
  assert.equal(CODEC.list.as('{출결,"가 나"}'), '출결, 가 나'); assert.equal(CODEC.list.as('{}'), ''); assert.equal(CODEC.list.to('출결, 가 나').v, '{출결,"가 나"}');
  const c = listCodec((id) => ({ g1: '중1', g2: '중2' })[id], (t) => (t === '중1' ? { v: 'g1' } : { why: '없음' })); assert.equal(c.as('{g1,g2}'), '중1, 중2'); assert.equal(c.to('중1').v, '{g1}'); assert.equal(c.to('중1, 고9').why, '없음');
});
test('구성 받기: ready 만 · 기기에 둔 것 먼저 · 다르면 부르는 쪽이 바꿀 때까지 그대로 · 못 받으면 마지막 것', async () => {
  const box = {}, disk = { getItem: (k) => box[k] || null, setItem: (k, v) => { box[k] = v; } }; let menus = JSON.parse(raw), ok = true; const call = async () => (ok ? { ok, menus: JSON.parse(JSON.stringify(menus)) } : { ok, why: '안 됨' });
  const a = menuSpec(call, disk); assert.deepEqual(a.menus(), []); assert.deepEqual(await a.read(), { ok: true, fresh: false }); assert.deepEqual(a.menus().map((g) => g.menus.map((m) => m.key)), [['학생/학생 목록']]);
  const b = menuSpec(call, disk); assert.equal(b.at('학생/학생 목록').name, '학생 목록'); menus.find((g) => g.key === '학생').menus[0].name = '원생'; assert.equal((await b.read()).fresh, true); assert.equal(b.at('학생/학생 목록').name, '학생 목록'); assert.deepEqual(b.take(), ['학생/학생 목록']); assert.equal(b.at('학생/학생 목록').name, '원생'); assert.deepEqual(b.take(), []);
  ok = false; const c = menuSpec(call, disk); assert.deepEqual(await c.read(), { ok: false, why: '안 됨' }); assert.equal(c.at('학생/학생 목록').name, '원생'); box['hada-v4-menu'] = '{망가짐'; assert.deepEqual(menuSpec(call, disk).menus(), []); assert.deepEqual(menuSpec(call, { getItem() { throw 1; }, setItem() { throw 1; } }).menus(), []);
});
