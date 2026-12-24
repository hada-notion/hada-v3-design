// 필터 · 찾기 계산 시험
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chipSort, bare, chipOff, chipOn, chipVals, isChip, withVals, byIds, clean, filterTest, findIn, findTest, first, given, pinIds, renamed, FILTER_MAX, kindOf, live, sayRule, withOp } from './filter.mjs';

const K = { name: 'text', tel: 'text', fee: 'num', day: 'date', cls: 'sel', hold: 'check' }, kind = (k) => (Object.prototype.hasOwnProperty.call(K, k) ? K[k] : '');
const D = {
  a: { name: '김하다', tel: '010-0000-0001', fee: '180000', day: '2026.12.21', cls: '기초반', hold: true },
  b: { name: '이하루', tel: '010-0000-0002', fee: '250000', day: '2026.12.27 14:30', cls: '정규반', hold: false },
  c: { name: '박나래', tel: '', fee: '', day: '', cls: '', hold: false },
  d: { name: '최한결', tel: '010-0000-0004', fee: '0', day: '2026.11.30', cls: '기초반, 심화반', hold: false },
};
const got = (rules, any) => { const f = filterTest({ any: !!any, rules }, kind, (r, c) => D[r][c], '20261222'); return f ? Object.keys(D).filter(f).join('') : null; };

test('열 성격: 거를 수 없는 입력기는 빈 글 · 선택지가 있는 글 칸은 고르기', () => {
  assert.deepEqual([{}, { kind: '전화' }, { kind: '금액' }, { input: '날짜', kind: '날짜' }, { input: '날짜', kind: '시각' }, { input: '체크' }, { input: '고르기' }, { opts: [] }, { input: '긴글' }, { input: '파일' }].map(kindOf), ['text', 'text', 'num', 'date', '', 'check', 'sel', 'sel', 'text', '']);
});
test('글: 포함(줄표 빼고 쳐도) · 이다 · 아님 · 비어 있음 · 비어 있지 않음', () => {
  assert.equal(got([['tel', 'has', '00000002']]), 'b'); assert.equal(got([['name', 'has', '하']]), 'ab'); assert.equal(got([['tel', 'is', '01000000001']]), 'a');
  assert.equal(got([['name', 'not', '김하다']]), 'bcd'); assert.equal(got([['tel', 'empty', '']]), 'c'); assert.equal(got([['tel', 'some', '']]), 'abd');
});
test('숫자: 이상 · 이하 · 같음 · 사이(한쪽만도) · 빈 칸은 어디에도 안 맞음 · 0 은 값', () => {
  assert.equal(got([['fee', 'ge', '180000']]), 'ab'); assert.equal(got([['fee', 'le', '180,000']]), 'ad'); assert.equal(got([['fee', 'eq', '0']]), 'd');
  assert.equal(got([['fee', 'mid', ['1', '200000']]]), 'a'); assert.equal(got([['fee', 'mid', ['', '200000']]]), 'ad');
});
test('날짜: 이후 · 이전(그날도) · 기간 · 오늘 · 이번 주(월~일) · 이번 달', () => {
  assert.equal(got([['day', 'ge', '2026.12.21']]), 'ab'); assert.equal(got([['day', 'le', '2026.12.21']]), 'ad'); assert.equal(got([['day', 'mid', ['2026.12.01', '2026.12.26']]]), 'a');
  assert.equal(got([['day', 'today', '']]), ''); assert.equal(got([['day', 'week', '']]), 'ab'); assert.equal(got([['day', 'month', '']]), 'ab');
});
test('고르기: 이다(여러 값) · 아님(빈 칸도 남음) · 여럿 고른 칸 · 체크', () => {
  assert.equal(got([['cls', 'is', ['기초반', '정규반']]]), 'abd'); assert.equal(got([['cls', 'not', ['기초반']]]), 'bc'); assert.equal(got([['hold', 'on', '']]), 'a'); assert.equal(got([['hold', 'off', '']]), 'bcd');
});
test('여러 조건: 모두 · 하나라도 · 값이 빈 조건은 거르지 않음', () => {
  const R = [['cls', 'is', ['기초반']], ['fee', 'ge', '1']];
  assert.equal(got(R), 'a'); assert.equal(got(R, true), 'abd'); assert.equal(got(R.concat([['name', 'has', '']]), true), 'abd'); assert.equal(got([['name', 'has', ''], ['cls', 'is', []], ['fee', 'mid', ['', '']]]), null);
});
test('처음 조건 · 조건 바꾸기(같은 꼴이면 값 그대로)', () => {
  assert.deepEqual(Object.keys(K).map((k) => first(k, K[k])[1]), ['has', 'has', 'ge', 'ge', 'is', 'on']); assert.equal(live(first('name', 'text')), false); assert.equal(live(first('hold', 'check')), true);
  assert.deepEqual(withOp(['fee', 'ge', '5'], 'num', 'le'), ['fee', 'le', '5']); assert.deepEqual(withOp(['fee', 'ge', '5'], 'num', 'mid'), ['fee', 'mid', ['', '']]);
});
test('저장값 다듬기: 망가진 값 · 없는 열 · 모르는 조건은 버림 · 개수 상한', () => {
  const none = { any: false, rules: [] };
  for (const v of [null, undefined, 3, 'x', [], {}, { rules: 'x' }, { any: true, rules: [null, 7, [], ['gone', 'is', 'x'], ['constructor', 'is', 'x'], ['name', 'ge', 1], [{}, 'is', 1]] }]) assert.deepEqual(clean(v, kind), none, JSON.stringify(v));
  assert.deepEqual(clean({ any: 1, rules: [['name', 'has', { x: 1 }], ['cls', 'is', '기초반'], ['fee', 'mid', [3]], ['hold', 'on', 'x']] }, kind), { any: true, rules: [['name', 'has', ''], ['cls', 'is', []], ['fee', 'mid', ['3', '']], ['hold', 'on', '']] });
  assert.equal(clean({ rules: Array(FILTER_MAX + 5).fill(['name', 'has', 'a']) }, kind).rules.length, FILTER_MAX);
});
test('필터 칩: 더하고 뺌 · 값만 비움 · 값을 들고 옴', () => {
  const K = (k) => ({ cls: 'sel', who: 'sel', name: 'text' })[k] || '', f = { any: false, rules: [['cls', 'is', ['가']], ['name', 'has', '하'], ['cls', 'not', ['나']]] };
  assert.deepEqual(f.rules.map((r) => isChip(r, K)), [true, false, false]); assert.deepEqual(chipOn(f, 'who').rules.at(-1), ['who', 'is', []]); assert.deepEqual(chipOff(f, 'cls').rules.map((r) => r[1]), ['has', 'not']);
  assert.deepEqual(bare(f, K), { any: false, rules: [['cls', 'is', []]] }); assert.deepEqual(chipVals(f, K), { cls: ['가'] });
  assert.deepEqual(withVals(f, K, { cls: [], who: ['예시'], gone: ['x'] }).rules, [['cls', 'is', []], ['name', 'has', '하'], ['cls', 'not', ['나']], ['who', 'is', ['예시']]]);
  assert.equal(filterTest({ any: false, rules: [['cls', 'is', ['나']]] }, K, (r) => r, '20261224')('가 · 나'), true); assert.equal(filterTest({ any: false, rules: [['cls', 'is', ['나']]] }, K, (r) => r, '20261224')('나라'), false);
});
test('칩 글', () => {
  assert.deepEqual([[['cls', 'is', ['기초반', '정규반']], 'sel'], [['cls', 'not', ['기초반']], 'sel'], [['fee', 'mid', ['1', '200000']], 'num'], [['fee', 'ge', '5000'], 'num'], [['day', 'mid', ['', '2026.12.01']], 'date'], [['name', 'has', '하'], 'text'], [['day', 'week', ''], 'date']].map(([r, k]) => sayRule(r, k, '열')), ['열 기초반 · 정규반', '열 기초반 아님', '열 1 ~ 200,000', '열 5,000 이상', '열  ~ 2026.12.01', '열 하 포함', '열 이번 주']);
});

const find = (q, typing) => { const f = findTest(q, typing); return f ? Object.keys(D).filter((r) => f([{ t: D[r].name, name: true }, { t: D[r].tel }, { t: D[r].fee && Number(D[r].fee).toLocaleString('ko') + '원' }, { t: D[r].day, date: true }])).join('') : null; };
test('찾기: 보이는 글 · 줄표 · 쉼표 없이 · 낱말 여럿 · 달 이름 · 초성은 이름 열 · 빈 글 = 거르지 않음', () => {
  assert.equal(find('  '), null); assert.equal(find('01000000002'), 'b'); assert.equal(find('250,000원'), 'b'); assert.equal(find('250000'), 'b');
  assert.equal(find('하 0001'), 'a'); assert.equal(find('2026.12'), 'ab'); assert.equal(find('11월'), 'd'); assert.equal(find('ㅎㄷ'), 'a'); assert.equal(find('1월'), 'd', '11월에 든 글'); assert.equal(find('-'), 'abd');
});
test('찾기: 띄어 쓴 글이 한 칸에 그대로 든 줄이 있으면 그 줄만 · 없으면 낱말마다', () => {
  const L = [['예시 학생 01', '010-0000-0002'], ['예시 학생 02', '010-0000-0011'], ['예시 학생 03', '']], go = (q) => { const f = findIn(q, false, L, (r) => r.map((t) => ({ t }))); return f && L.filter(f).map((r) => r[0].slice(-2)).join(); };
  assert.equal(go('학생 02'), '02'); assert.equal(go('02'), '01,02'); assert.equal(go('학생 0011'), '02'); assert.equal(go(' '), null);
});
test('찾기 조합 중: 다 치지 않은 글자도 앞까지 맞으면 남음 · 조합이 끝나면 보이는 글 그대로', () => {
  assert.equal(find('김핟', true), 'a'); assert.equal(find('김ㅎ', true), 'a'); assert.equal(find('김핟'), ''); assert.equal(find('하'), 'ab');
});

test('옵션 이름이 바뀌어도 따라감: 번호와 같이 저장 → 읽을 때 지금 이름 · 번호가 없는 옛 저장 값은 글 그대로', () => {
  const f = { any: false, rules: [['cls', 'is', ['기초반', '심화반']], ['name', 'has', '김']] }, A = [{ v: '기초반', id: 'o1' }, { v: '심화반', id: null }], B = [{ v: '입문반', id: 'o1' }, { v: '심화반', id: 'o2' }], at = (L) => (k) => (k === 'cls' ? L : null);
  const kept = pinIds(f, at(A)); assert.deepEqual(kept.rules, [['cls', 'is', ['기초반', '심화반'], ['o1', '']], ['name', 'has', '김']]); assert.deepEqual(byIds(kept, at(B)).rules, [['cls', 'is', ['입문반', '심화반']], ['name', 'has', '김']]); assert.deepEqual(byIds(kept, at([])).rules, f.rules);
  assert.deepEqual(byIds(f, at(B)), f); for (const x of [undefined, 'x', { rules: [null, 3] }]) assert.ok(Array.isArray(byIds(x, at(B)).rules)); assert.deepEqual(renamed(f, 'cls', '심화반', '고급반').rules[0][2], ['기초반', '고급반']);
});
test('새 줄에 미리 넣을 값: 하나로 정해지는 조건만', () => {
  const g = (any, ...rules) => given({ any, rules }, kind);
  assert.deepEqual(g(false, ['cls', 'is', ['기초반']], ['hold', 'on', ''], ['fee', 'eq', '1000'], ['name', 'has', '김'], ['day', 'today', '']), { cls: '기초반', hold: true, fee: '1000' });
  assert.deepEqual(g(false, ['cls', 'is', ['기초반', '심화반']], ['hold', 'off', '']), {}); assert.deepEqual(g(true, ['cls', 'is', ['기초반']], ['hold', 'on', '']), {}, '하나라도 = 정할 수 없음');
});

test('필터 칩의 차례: 목록 차례대로 · 칩이 아닌 조건은 제자리(대표 261224)', () => {
  const kind = (k) => (k === '날' ? 'date' : 'sel'), R = [['가', 'is', []], ['날', 'on', '2026-12-01'], ['나', 'is', ['1']], ['다', 'not', ['2']], ['라', 'is', []]];
  assert.deepEqual(chipSort(R, kind, ['라', '나', '가']).map((r) => r[0]), ['라', '날', '나', '다', '가']);
});
