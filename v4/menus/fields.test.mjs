import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { headKey, columns, cuts, groups, pages, sheets } from './fields.mjs';
import { menuSpec } from '../server/menu-spec.mjs';
import { CODEC, listCodec } from '../server/rows.mjs';
const raw = readFileSync(new URL('./menu-spec.sample.json', import.meta.url), 'utf8'), at = (key) => JSON.parse(raw).flatMap((g) => g.menus).find((m) => m.key === key);
const make = (m, more) => columns(m, { opts: (list) => ({ list }), pick: (view, key, many) => ({ view, many }), more });
test('학생 목록의 열: 서버 차례 · 이름 열은 고정 · 읽기만의 표지 · 날짜와 시각', () => {
  const C = make(at('학생/학생 목록'), { 이름: { names: ['성명'] } }); assert.equal(Object.keys(C).length, 19); assert.equal(Object.keys(C)[0], '이름');
  assert.deepEqual([C.이름.lead, C.이름.pinned, C.이름.lock, C.이름.names], [true, true, true, ['성명']]); assert.equal(C.상태.roKind, '자동'); assert.equal(C.보호자번호.roKind, undefined); assert.match(C.보호자번호.ro, /보호자/);
  assert.deepEqual([C.문의일.as, C.문의일.w, C.생년월일.as, C.보류.as, C.보류.c], ['stamp', 180, 'day', 'bool', 'on_hold']); assert.deepEqual([C.학교.view, C.학교.at, C.학교.c, C.성별.list], ['학교목록', '학교id', 'school_id', 'gender']);
});
test('첫 열로 묶기: 다른 자료를 고르는 칸은 어느 표에서나 됨 · 글로 적는 제목은 안 됨', () => {
  const m = { key: '가/나', title: '제목', fields: [{ key: '학생', name: '학생', input: '고르기', pick: '학생목록', at: '학생id', lock: true }, { key: '메모', name: '메모', input: '글' }], sections: [] }, C = make(m); assert.deepEqual([C.학생.lead, C.학생.groups, C.학생.at], [true, true, '학생id']);
  assert.equal(make(at('학생/학생 목록')).이름.groups, undefined);
});
test('클래스 목록의 열: 단위 · 여럿 · 처음 숨김', () => { const C = make(at('클래스/클래스 목록')); assert.deepEqual([C.정원.kind, C.정원.unit, C.학년ids.multi, C.리포트숨김.as, C.교습과정.hidden, C.영역.hidden], ['단위', '명', true, 'list', true, undefined]); });
test('여러 요일: 월~일 차례로 · 겹치면 한 번 · 비면 정해 둔 글(필터에서도 고름)', () => {
  const m = { key: '가/나', fields: [{ key: '시간', name: '수업 요일', input: '고르기', opts: [...'일월화수목금토'], many: true, ro: '자동', blank: '시간 없음' }], sections: [] }, C = columns(m, { opts: () => ({}), pick: () => ({}) }).시간;
  assert.equal(C.as.as('금, 화, 일, 목, 화'), '화, 목, 금, 일'); assert.equal(C.as.as('{5,1,0}'), '월, 금, 일'); assert.equal(C.blank, '시간 없음'); assert.deepEqual(C.opts.map((x) => x.v).join(), '월,화,수,목,금,토,일,시간 없음'); assert.deepEqual(C.as.to('월, 일'), { v: '{1,0}' });
});
test('모르는 입력기 · 종류 · 부품과 hide 는 그것만 빠짐', () => {
  const m = at('학생/학생 목록'), f = (k) => m.fields.find((x) => x.key === k); f('주소').input = '지도'; f('학생번호').kind = '무전'; f('문의일').kind = '분기'; f('성별').hide = true; m.sections[2].part.push('없는 것'); m.sections[3].hide = true; m.tabs[0].hide = true;
  const C = make(m); assert.deepEqual(['주소', '학생번호', '문의일', '성별'].map((k) => k in C), [false, false, false, false]); assert.equal(Object.keys(C).length, 15); assert.equal(cuts(m).length, 4);
  const g = groups(m, 'page', { 학적: 'a', 보호자: 'b', 형제자매: 'c' }); assert.deepEqual(g.groups.map((x) => x.subs), [[], ['a'], ['b', 'c', { key: '없는 것', wait: '없는 것' }]]); assert.ok(g.hide.includes('메모'));
});
test('정보 묶음: seq 차례 · 묶음 없는 항목은 안 보임 · 자리마다', () => {
  const m = at('학생/학생 목록'); assert.deepEqual(groups(m, 'panel', {}).groups.map((g) => [g.title, g.cols.length]), [['기본', 9], ['학적', 0], ['가족', 0], ['문의', 4]]); assert.deepEqual(groups(m, 'panel', {}).groups[0].cols.slice(0, 3), ['이름', '수강생번호', '학교']);
  m.fields.find((f) => f.key === '주소').place = 'page'; assert.ok(groups(m, 'panel', {}).hide.includes('주소')); assert.ok(!groups(m, 'page', {}).hide.includes('주소')); assert.deepEqual(pages(m, () => null).filter((p) => p.info), [{ key: 'page:정보', label: '정보', info: true }]);
});
test('개별 페이지의 탭: 다른 메뉴를 주인 하나의 것으로(주인 열은 빠짐 · 날짜 메뉴는 한 달씩) · 메뉴 없는 자료의 표 · 못 보는 메뉴는 없음 · 못 그리면 준비 중', () => {
  const x = (o) => Object.assign({ key: '재무/수강료', name: '수강료', nav: 'day', view: '수강료', views: ['표'], date: '달', title: '학생', sub: ['학생', '클래스'], need: ['학생', '클래스'], sections: [], tabs: [{ key: 'a', col: '상태', is: ['가'] }], fields: [{ key: '학생', name: '학생', input: '고르기', at: '학생id', c: 'student_id' }, { key: '클래스', name: '클래스', input: '글' }] }, o);
  const m = { key: '가/나', nav: 'tab', pages: [{ key: 'page:정보', name: '정보' }, { key: 'page:재무', name: '재무', open: '재무/수강료', by: '학생id' }, { key: 'page:휴원', name: '휴원', view: '휴원목록', by: '학생id', cols: ['시작', '끝'], names: { 끝: '복귀' } }, { key: 'page:메모', name: '메모', view: '기록', by: '학생id', cols: ['본문'], views: ['피드'] }, { key: 'page:없음', name: '없음', open: '없는/메뉴', by: '학생id' }] };
  const P = pages(m, (k) => (k === '재무/수강료' ? x() : null)); assert.deepEqual(P.map((p) => [p.label, !!p.info, !!p.menu, !!p.wait]), [['정보', true, false, false], ['재무', false, true, false], ['휴원', false, true, false], ['메모', false, true, false]]);
  const y = P[1].menu; assert.deepEqual([y.nav, y.title, y.sub, y.need, y.own, y.tabs, y.fields.map((f) => f.key)], ['month', '클래스', ['클래스'], ['클래스'], 'student_id', [], ['클래스']]); assert.deepEqual(P[2].menu.fields.map((f) => [f.key, f.name, !!f.ro]), [['시작', '시작', true], ['끝', '복귀', true]]);
  assert.equal(pages(Object.assign({}, m, { nav: 'week' }), () => x())[1].menu.nav, 'tab');
  const add = pages(Object.assign({}, m, { pages: [{ key: 'page:재무', name: '재무', open: '재무/수강료', by: '학생id', need: ['학생', '클래스'], make: { ask: ['클래스'] } }] }), () => x({ need: undefined }))[0].menu; assert.deepEqual([add.need, add.make], [['클래스'], { ask: ['클래스'] }]);   /* 추가는 이 탭에서만 */
});
test('켜 둔 탭: 여는 메뉴가 아직 꺼져 있어도 ready 가 있는 탭은 나옴 · 없으면 빠짐', async () => {
  const day = { key: '학생/학생일정', name: '학생일정', nav: 'month', view: '통합캘린더', views: ['월간', '주간'], chips: ['상담'], fields: [], tabs: [], pages: [] }, tab = (o) => Object.assign({ key: 'page:일정', name: '일정', open: '학생/학생일정', by: 'student', views: ['월간', '일정목록'] }, o);
  const at = (on) => { const S = menuSpec(async () => ({ ok: true, menus: [{ key: '학생', menus: [{ key: '학생/학생 목록', ready: true }, day] }] }), { getItem: () => '{', setItem() {} }, on); return S.read().then(() => S.at); }, tabs = (p, f) => pages({ key: '학생/학생 목록', nav: 'tab', pages: [p] }, f).map((x) => [x.label, x.by, !!x.days]);
  const f = await at(false); assert.equal(f('학생/학생일정'), undefined); assert.deepEqual(tabs(tab(), f), []); assert.deepEqual(tabs(tab({ ready: true }), f), [['일정', 'student', true]]);
  const talk = { key: '학생/상담', name: '상담', nav: 'tab', view: '상담목록', table: 'counsels', title: '제목', sections: [], tabs: [], fields: [{ key: '학생', name: '학생', input: '고르기', link: '학생/학생 목록', at: '학생id', c: 'student_id' }, { key: '제목', name: '제목', input: '글', c: 'title' }] }, g = (k, ...r) => (k === '학생/상담' ? talk : f(k, ...r));
  assert.deepEqual([undefined, false, ['학생/상담', '없는/메뉴']].map((add) => pages({ key: '학생/학생 목록', nav: 'tab', pages: [tab({ ready: true, add })] }, g)[0].adds.map((a) => [a.menu.key, a.by])), [[], [], [['학생/상담', '학생id']]]);   /* add = 이 탭에서 추가할 수 있는 메뉴, 주인은 저절로 */
});
test('탭마다 표가 따로인 메뉴', () => { const T = [{ key: 'a', name: '원부', view: '원부', cols: ['가'] }, { key: 'b', name: '출석부', view: '출석부', views: ['교차표'], part: '출석부' }]; assert.deepEqual(sheets({ key: 'k', nav: 'tab', tabs: T, fields: [] }).map((t) => [t.label, !!t.menu, !!t.wait]), [['원부', true, false], ['출석부', true, false]]); assert.equal(sheets({ key: 'k', nav: 'tab', view: 'x', tabs: T }), null); });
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

test('표의 첫 열: 고정한 주인 먼저 · 제목이 항목에 없으면 머리에만 · 개별 페이지 탭의 제목이 앞섬 · 탭 열의 입력기', () => {
  const F = [{ key: '학생', name: '학생', input: '글', lock: true, at: '학생id' }, { key: '클래스', name: '클래스', input: '글' }]; assert.equal(headKey({ title: '수강', fields: F }), '학생'); assert.equal(headKey({ title: '클래스', fields: [F[1]] }), '클래스'); assert.equal(headKey({ title: '없음', fields: [F[1]] }), '클래스');
  const x = { key: '가/수강', view: '수강', nav: 'tab', title: '수강', sub: ['영역'], tabs: [], fields: F }, [p, q] = pages({ key: '가/나', nav: 'tab', pages: [{ key: 'page:수강', name: '수강', open: '가/수강', by: '학생id', title: '클래스', sub: ['시작'] }, { key: 'page:시간', name: '시간', view: '블록', by: 'id', cols: ['시작'], inputs: { 시작: ['시각'] } }] }, () => x);
  assert.deepEqual([p.menu.title, p.menu.sub, headKey(p.menu)], ['클래스', ['시작'], '클래스']); assert.equal(q.menu.fields[0].input, '시각');
});
test('비율 칸: 0 ~ 1 을 퍼센트로 보임', () => { const c = columns({ key: 'x', fields: [{ key: 'a', name: '진도율', input: '글', kind: '비율', ro: '자동으로 셈' }] }, {}).a; assert.deepEqual([c.kind, c.as], ['숫자', 'rate']); assert.equal(CODEC.rate.as('0.1522'), '15%'); });
test('본문 칸(doc)은 정보 묶음에 없음 · 개별 페이지에만 있는 탭(only page)은 표시가 붙음', () => {
  const m = { key: '가/나', nav: 'tab', sections: [{ key: '기본', name: '기본' }], fields: [{ key: '이름', name: '이름', input: '글', section: '기본' }, { key: '메모', name: '기록', input: '긴글', section: '기본', doc: true }], pages: [], solo: [{ key: 'page:변경이력', name: '변경이력', only: 'page', view: '변경이력', by: '학생id', eq: true, views: ['표'], cols: ['일시'], why: '보기만' }] };
  const G = groups(m, 'panel', {}); assert.deepEqual([G.groups[0].cols, G.hide], [['이름'], ['메모']]); const [p] = pages(m, () => null); assert.deepEqual([p.alone, p.menu.eqBy, p.menu.fields[0].ro], [true, '학생id', '보기만']);
});
