// 입력기 ② 긴 글 시험 — 도면(시안 Inputs ② · 결정표 B1 · B8 · B9)의 키 규칙 한 줄 = 시험 한 개 이상.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { init, on, view, clip, marks } from './logic.mjs';

function run(s, evs) { let fx = []; for (const ev of evs) { const r = on(s, ev); s = r.s; fx = fx.concat(r.fx); } return { s, fx, names: fx.map((x) => x.t) }; }
const key = (k, m = {}) => Object.assign({ type: 'key', key: k }, m);
const typed = (text) => ({ type: 'input', text });
const sel = (o) => on(init(o), { type: 'press' }).s;
const saves = (fx) => fx.filter((x) => x.t === 'save').map((x) => x.v);
const MEMO = '수학은 선행 중, 국어 지문 읽기가 느림.';

test('글자: 고른 채 치면 끝에 이어 씀', () => {
  const r = on(sel({ v: MEMO }), key('a'));
  assert.equal(r.s.mode, 'edit'); assert.equal(view(r.s).text, MEMO + 'a');
});

test('글자(한글): 고른 채 조합이 시작되면 커서를 끝에 둔다(덮어쓰지 않음)', () => {
  const r = on(sel({ v: MEMO }), { type: 'compose' });
  assert.deepEqual(r.fx, [{ t: 'select', how: 'end' }]); assert.equal(view(r.s).text, MEMO);
});

test('Enter: 줄 바꿈 — 저장하지 않고 글자 그대로 둔다(Shift+Enter 도)', () => {
  const s = on(sel({ v: MEMO }), { type: 'press' }).s;
  for (const m of [{}, { shift: true }]) { const r = on(s, key('Enter', m)); assert.equal(r.s, s); assert.deepEqual(r.fx, []); }
  const r = on(s, typed(MEMO + '\n토요일은 대회 준비로 자주 빠짐'));
  assert.equal(view(r.s).text.split('\n').length, 2);
});

test('Ctrl+Enter: 저장(줄 바꿈 그대로, 끝 빈 줄만 뗌) · 저장 뒤 고른 채(대표 261222)', () => {
  const r = run(sel({ v: '' }), [{ type: 'press' }, typed('첫 줄\n둘째 줄\n\n'), key('Enter', { ctrl: true })]);
  assert.deepEqual(saves(r.fx), ['첫 줄\n둘째 줄']); assert.equal(r.s.mode, 'sel'); assert.ok(r.names.includes('enter')); assert.ok(!r.names.includes('drop'));
});

test('고른 채 Delete · Backspace: 값 비우기 — ① 글과 같음(대표 261222)', () => {
  for (const K of ['Delete', 'Backspace']) {
    const r = on(sel({ v: MEMO }), key(K));
    assert.deepEqual(r.fx, [{ t: 'eat' }, { t: 'save', v: '' }]); assert.equal(r.s.mode, 'sel'); assert.equal(view(r.s).text, '');
  }
  const ro = sel({ v: MEMO, ro: '지난 달 기록은 바꿀 수 없습니다' });
  assert.deepEqual(on(ro, key('Delete')).fx, [{ t: 'eat' }, { t: 'notice', text: '지난 달 기록은 바꿀 수 없습니다' }]);
  const q = on(sel({ v: '사유', req: '사유를 적어 주세요' }), key('Delete'));
  assert.equal(q.s.mode, 'edit'); assert.equal(view(q.s).err, '사유를 적어 주세요'); assert.deepEqual(saves(q.fx), []);
  const e = on(on(sel({ v: MEMO }), { type: 'press' }).s, key('Backspace')); assert.deepEqual(e.fx, []);   /* 입력 중에는 글자 지우기 그대로 */
});

test('못 고치는 칸의 표지: 자동 = 계산 · 권한 = 자물쇠 · 고정(기본) = 없음 (B14)', () => {
  assert.equal(view(sel({ v: MEMO, ro: true, roKind: '자동' })).icon, '계산'); assert.equal(view(sel({ v: MEMO, ro: true })).icon, '');
});

test('칸 밖: 저장하고 풀림', () => {
  const r = run(sel({ v: '' }), [{ type: 'press' }, typed('메모'), { type: 'blur' }]);
  assert.deepEqual(saves(r.fx), ['메모']); assert.equal(r.s.mode, ''); assert.ok(r.names.includes('drop'));
});

test('Esc: 버리고 고른 채 · 한 번 더 = 풀기 (B1)', () => {
  let r = run(sel({ v: MEMO }), [{ type: 'press' }, typed('다른 글')]);
  r = on(r.s, key('Escape')); assert.equal(r.s.mode, 'sel'); assert.equal(view(r.s).text, MEMO); assert.deepEqual(saves(r.fx), []);
  r = on(r.s, key('Escape')); assert.equal(r.s.mode, ''); assert.ok(r.fx.some((x) => x.t === 'drop'));
});

test('한글 입력 중(composing)에는 Ctrl+Enter · Esc 를 키로 보지 않는다', () => {
  const s = run(sel({ v: '' }), [{ type: 'compose' }, { type: 'input', text: '메', composing: true }]).s;
  for (const ev of [key('Enter', { ctrl: true, composing: true }), key('Escape', { composing: true }), key('Process')]) {
    const r = on(s, ev); assert.equal(r.s, s); assert.deepEqual(r.fx, []);
  }
  assert.deepEqual(saves(on(s, key('Enter', { ctrl: true })).fx), ['메']);
});

test('비울 수 없는 칸: 비운 채 칸 밖을 눌러도 붙잡음 (B8)', () => {
  const r = run(sel({ v: '사유', req: '사유를 적어 주세요' }), [{ type: 'press' }, typed('  '), { type: 'blur' }]);
  assert.equal(r.s.mode, 'edit'); assert.equal(view(r.s).err, '사유를 적어 주세요'); assert.deepEqual(r.names, ['focus', 'hold', 'focus']);
});

test('손잡이: 오른쪽 아래 모서리 · 입력 중에만 보임 · 끈 높이를 효과로 알림', () => {
  const s = on(sel({ v: MEMO }), { type: 'press' }).s;
  let v = view(s); assert.equal(v.gripOn, true); assert.equal(v.grip, '오른쪽-아래'); assert.equal(v.height, '높이-입력-긴글'); assert.equal(v.multiline, true);
  assert.equal(view(sel({ v: MEMO })).gripOn, false);
  const r = on(s, { type: 'grip', h: 160.4 });
  assert.deepEqual(r.fx, [{ t: 'height', h: 160 }]); assert.equal(view(r.s).userHeight, 160);
  assert.equal(view(init({ v: MEMO, h: 200 })).userHeight, 200);
});

test('보기: 3줄까지만 보이고 넘으면 더 보기 · 접기', () => {
  const s = init({ v: '1\n2\n3\n4\n5' });
  let v = view(s); assert.equal(v.text, '1\n2\n3'); assert.equal(v.moreOn, true); assert.equal(v.moreT, '더 보기');
  v = view(on(s, { type: 'more' }).s); assert.equal(v.text, '1\n2\n3\n4\n5'); assert.equal(v.moreT, '접기');
  assert.equal(clip('한 줄').moreOn, false); assert.equal(clip('').empty, true);
  /* 입력 중에는 자르지 않는다 */
  assert.equal(view(run(s, [{ type: 'press' }, { type: 'press' }]).s).text, '1\n2\n3\n4\n5');
});

test('단위 · 정렬은 긴 글에 없다', () => {
  const v = view(init({ v: MEMO, unit: '원', align: '오른쪽' })); assert.equal(v.unitOn, false); assert.equal(v.align, '왼쪽');
});

test('글자 수: 한도가 있는 칸의 입력 중에만 친 수/한도', () => {
  const s = run(sel({ v: '안내', max: 50 }), [{ type: 'press' }, typed('안내 메모')]).s;
  let v = view(s); assert.equal(v.countOn, true); assert.equal(v.countT, '5/50'); assert.equal(v.max, 50);
  assert.equal(view(sel({ v: '안내', max: 50 })).countOn, false);
  assert.equal(view(on(sel({ v: '안내' }), { type: 'press' }).s).countOn, false);
});

test('채움 칸: 목록을 받아 입력 중에만 넣기 단추 줄 · 글 안의 #{이름} 자리를 조각으로 표시', () => {
  const o = { v: '#{학생이름} 학생 #{없는칸} 안내', fills: ['학생이름', { k: '수업일정', t: '수업 일정' }] };
  let v = view(init(o)); assert.equal(v.fillOn, false); assert.deepEqual(v.fills, [{ k: '학생이름', t: '학생이름' }, { k: '수업일정', t: '수업 일정' }]);
  assert.deepEqual(v.parts.map((p) => [p.t, p.fill, p.known]), [['#{학생이름}', '학생이름', true], [' 학생 ', '', false], ['#{없는칸}', '없는칸', false], [' 안내', '', false]]);
  assert.deepEqual(v.parts.map((p) => p.bg), ['강조-연한바탕', '없음', '빨강-2', '없음']); assert.equal(v.parts[0].ink, '강조-진함'); assert.equal(v.parts[2].ink, '빨강-7');
  assert.equal(view(on(sel(o), { type: 'press' }).s).fillOn, true);
  assert.equal(view(on(sel({ v: '글' }), { type: 'press' }).s).fillOn, false);
  assert.deepEqual(marks('글만', []).map((p) => p.t), ['글만']); assert.deepEqual(marks('', []), []);
  assert.deepEqual(marks('#{} #{줄\n바꿈}', []).map((p) => p.fill), ['']);
});

test('채움 칸 넣기: 커서 자리에 #{이름} · 고른 글은 바꿈 · 커서는 넣은 글 뒤', () => {
  const o = { v: '안녕하세요 학생', fills: ['학생이름'] }, s = on(sel(o), { type: 'press' }).s;
  let r = on(s, { type: 'fill', k: '학생이름', at: 6 });
  assert.equal(r.s.t, '안녕하세요 #{학생이름}학생'); assert.deepEqual(r.fx, [{ t: 'focus' }, { t: 'caret', at: 13 }]); assert.equal(r.s.v, o.v);
  r = on(s, { type: 'fill', k: '학생이름', at: 6, end: 8 }); assert.equal(r.s.t, '안녕하세요 #{학생이름}');
  r = on(s, { type: 'fill', k: '학생이름' }); assert.equal(r.s.t, '안녕하세요 학생#{학생이름}');
  assert.deepEqual(saves(on(r.s, key('Enter', { ctrl: true })).fx), ['안녕하세요 학생#{학생이름}']);
  /* 목록에 없는 이름 · 고르지 않은 칸은 아무 일 없음 */
  assert.equal(on(s, { type: 'fill', k: '다른칸' }).s, s); const idle = init(o); assert.equal(on(idle, { type: 'fill', k: '학생이름' }).s, idle);
});

test('채움 칸 넣기: 고른 채 = 입력을 열고 끝에 · 못 고치는 칸 = 이유 알림 · 한도를 넘으면 넣지 않고 알림', () => {
  let r = on(sel({ v: '안내', fills: ['학생이름'] }), { type: 'fill', k: '학생이름' });
  assert.equal(r.s.mode, 'edit'); assert.equal(r.s.t, '안내#{학생이름}');
  r = on(sel({ v: '안내', fills: ['학생이름'], ro: '발송한 글은 바꿀 수 없습니다' }), { type: 'fill', k: '학생이름' });
  assert.equal(r.s.mode, 'sel'); assert.deepEqual(r.fx, [{ t: 'notice', text: '발송한 글은 바꿀 수 없습니다' }]);
  const s = on(sel({ v: '12345', max: 10, fills: ['학생이름'] }), { type: 'press' }).s; r = on(s, { type: 'fill', k: '학생이름' });
  assert.equal(r.s.t, '12345'); assert.deepEqual(r.fx.map((f) => f.t), ['focus', 'notice']);
});

/* 화면처럼: 글을 바꾸는 효과(put)를 그 자리에서 넣음. | = 커서 */
function pad(start) {
  let s = on(sel({ v: '' }), { type: 'press' }).s, t = '', at = 0; const fx = [];
  const eat = (r) => { s = r.s; fx.push(...r.fx); for (const f of r.fx.filter((x) => x.t === 'put')) { t = t.slice(0, f.a) + f.ins + t.slice(f.b); eat(on(s, { type: 'input', text: t, caret: f.a + f.ins.length, how: f.ins ? 'insertText' : 'deleteContentForward' })); at = f.at; } };
  const ins = (x, how) => { t = t.slice(0, at) + x + t.slice(at); at += x.length; eat(on(s, { type: 'input', text: t, caret: at, how })); };
  const me = { type(x) { for (const c of x) ins(c, c === '\n' ? 'insertLineBreak' : 'insertText'); return me; }, paste(x) { ins(x, 'insertFromPaste'); return me; }, to(n) { at = n; return me; },
    back() { const r = on(s, key('Backspace', { at, end: at })); if (r.fx.some((f) => f.t === 'eat')) eat(r); else { t = t.slice(0, at - 1) + t.slice(at); at--; eat(on(s, { type: 'input', text: t, caret: at, how: 'deleteContentBackward' })); } return me; },
    show: () => t.slice(0, at) + '|' + t.slice(at), save: () => saves(on(s, { type: 'blur' }).fx)[0] };
  return start ? me.paste(start) : me;
}
test('리스트: "* " = 점, Enter = 이어짐, 빈 줄 Enter = 끝', () => {
  assert.equal(pad().type('* 교재\n필기구').show(), '• 교재\n• 필기구|'); assert.equal(pad().type('* 교재\n\n끝').show(), '• 교재\n끝|');
  assert.equal(pad().type('값 * 2').show(), '값 * 2|', '줄 머리가 아니면 그대로'); assert.equal(pad().paste('* 가').show(), '* 가|', '붙여넣은 글은 그대로');
});
test('리스트: "1. " = 숫자가 이어짐 · 중간에 넣으면 아래 숫자가 밀림 · 다른 숫자로 시작하는 줄은 리스트가 아님', () => {
  assert.equal(pad().type('1. 가\n나\n다').show(), '1. 가\n2. 나\n3. 다|'); assert.equal(pad('1. 가\n2. 나\n3. 다\n끝').to(4).type('\n새').show(), '1. 가\n2. 새|\n3. 나\n4. 다\n끝');
  assert.equal(pad().type('12. 23 상담\n통화').show(), '12. 23 상담\n통화|'); assert.equal(pad().type('1. 가나').to(4).type('\n').show(), '1. 가\n2. |나', '줄 가운데서 나눔');
});
test('리스트: 표시 바로 뒤 Backspace = 표시만 지움 · 저장할 때 끝의 빈 표시는 뺌', () => {
  assert.equal(pad().type('* 가\n').back().show(), '• 가\n|'); assert.equal(pad().type('* 가').to(2).back().show(), '|가'); assert.equal(pad().type('* 가').back().show(), '• |');
  assert.equal(pad().type('* 가\n').save(), '• 가'); assert.equal(pad().type('1. 가\n').save(), '1. 가');
});
