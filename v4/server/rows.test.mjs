// 서버 줄 묶음 시험 — 창구는 가짜 답(expect 를 서버처럼 비교하고, 고친 값을 제 꼴로 바꿔 저장)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cellText, CODEC, serverRows } from './rows.mjs';

const COLS = { 이름: { c: 'name' }, 생일: { as: 'day', c: 'birth', also: '생년추정' }, 문의일: { as: 'stamp', c: 'inquired_at' }, 보류: { as: 'bool' }, 학년: {}, 학교: { at: '학교id', c: 'school_id', to: (t) => (t === '예시중' ? { v: 'sc1' } : { why: '없는 학교' }) } };
function mk(n = 3) {
  const F = { sent: [], how: null, gate: null, trash: {}, db: {} }; let made = n;
  const put = (id, o) => { F.db[id] = Object.assign({ 이름: null, 생일: null, 생년추정: 'false', 문의일: '2026-12-01 01:30:00+00', 보류: 'false', 학년: '중1', school_id: null }, o); };
  for (let i = 1; i <= n; i++) put('s' + i, { 이름: '예시 ' + i });
  const row = (id) => ({ row: id, cells: Object.fromEntries(Object.entries(F.db[id]).map(([k, v]) => [k, { v, src: { t: 'students', id, c: k } }]).concat([['학교', { v: F.db[id].school_id === 'sc1' ? '예시중' : null }], ['학교id', { v: F.db[id].school_id, src: F.db[id].school_id && { t: 'schools', id: F.db[id].school_id, c: 'id' } }]])) });
  F.S = serverRows(async (q) => {
    F.sent.push(structuredClone(q)); if (F.gate) await F.gate; const h = F.how && F.how(q); if (h === 'net') throw new Error('끊김'); if (h) return h;
    if (q.op === 'slice') return { ok: true, rows: Object.keys(F.db).filter((id) => !F.trash[id] && (!q.eq || q.eq.id === id)).map(row) };
    if (q.op === 'edits') { if (q.items.length > 20) return { ok: false, why: '많음' }; if (q.items.some((x) => F.db[x.src.id][x.src.c] !== x.expect)) return { ok: false, why: '다른 사람이 먼저 고침' };
      q.items.forEach((x) => { F.db[x.src.id][x.src.c] = x.src.c === '문의일' && x.value ? x.value.replace('T', ' ').replace('.000Z', '+00') : x.value; if (x.src.c === '생일') F.db[x.src.id].학년 = '중2'; }); return { ok: true }; }
    if (q.op === 'create') { const id = 's' + (++made); put(id, { 이름: q.items[0].values.name }); return { ok: true, made: [{ id }] }; }
    if (q.op === 'trash') { const id = q.items[0].id; if (id === 's2' && !q.confirm) return { ok: false, need_confirm: true, why: '되살릴 수 있습니다', rows: [{ label: '수강', n: 2 }] }; q.items.forEach((x) => { F.trash[x.id] = true; }); return { ok: true }; }
    q.items.forEach((x) => { delete F.trash[x.id]; }); return { ok: true };
  }, { view: '학생목록', eq: 'id', table: 'students', base: () => ({ branch_id: 'b1' }), cols: COLS });
  F.eds = () => F.sent.filter((q) => q.op === 'edits'); F.ops = () => F.sent.map((q) => q.op + (q.eq ? '1' : ''));
  return F;
}
const idle = () => new Promise((ok) => setTimeout(ok, 5));
const put = (row, col, v) => [{ row: 'srv:' + row, col, v }];

test('글 ↔ 서버 값: 날짜 · 때 · 체크', () => {
  assert.equal(CODEC.day.as('2012-12-15'), '2012.12.15'); assert.deepEqual(CODEC.day.to('2012.12.15'), { v: '2012-12-15' }); assert.ok(CODEC.day.to('언젠가').why);
  assert.equal(CODEC.stamp.as(CODEC.stamp.to('2026.12.01 10:30').v), '2026.12.01 10:30'); assert.equal(cellText({ many: true, items: [{ v: 'a' }, { v: null }, { v: 'b' }] }), 'a, b');
});
test('읽기: 줄 · 칸 이름 · 고칠 자리가 없는 칸', async () => {
  const F = mk(), r = await F.S.read(); assert.deepEqual(r.rows, ['srv:s1', 'srv:s2', 'srv:s3']); assert.deepEqual(r.locked, []); assert.equal(F.S.val('srv:s1', '이름'), '예시 1'); assert.equal(F.S.val('srv:s1', '보류'), false);
  F.how = (q) => ({ ok: true, rows: [{ row: 's1', cells: { 이름: { v: '예시', src: {} }, 보류: { hidden: true, src: {} }, 학교: { v: 'x', src: {} } } }] }); assert.deepEqual((await F.S.read()).locked, ['생일', '문의일', '보류', '학년', '학교']);
});
test('고치기: 화면 먼저 → edits 한 번 → 그 줄만 다시 읽어 서버가 바꾼 칸까지', async () => {
  const F = mk(); await F.S.read(); F.db.s1.생년추정 = 'true'; F.db.s1.생일 = '2012-01-01'; await F.S.read(); F.sent = []; const seen = []; F.S.watch((r) => seen.push(r));
  const p = F.S.save(put('s1', '생일', '2012.03.04')); assert.equal(F.S.val('srv:s1', '생일'), '2012.03.04'); assert.equal(F.S.busy('srv:s1', '생일'), true); assert.deepEqual(await p, { ok: true, saved: 1 }); await idle();
  assert.deepEqual(F.eds()[0].items.map((x) => [x.src.c, x.value, x.expect]), [['생일', '2012-03-04', '2012-01-01'], ['생년추정', 'false', 'true']]); assert.deepEqual(F.ops(), ['edits', 'slice1']); assert.equal(F.S.val('srv:s1', '학년'), '중2'); assert.deepEqual(seen, [['srv:s1']]);
  F.sent = []; await F.S.save(put('s1', '생일', '2012.01.01'), true); assert.deepEqual(F.eds()[0].items.map((x) => x.value), ['2012-01-01', 'true'], '되돌리면 추정도 돌아옴');
});
test('빈 값 = null · 학교는 이 학생의 school_id 로(서버의 학교id 칸은 학교 줄을 가리킴 · 비면 src 없음) · 서버 값과 같으면 안 보냄', async () => {
  const F = mk(); await F.S.read(); await F.S.save([...put('s1', '이름', ' '), ...put('s2', '학교', '예시중')]); assert.deepEqual(F.eds()[0].items.map((x) => [x.src.c, x.value]), [['이름', null], ['school_id', 'sc1']]);
  await idle(); assert.equal(F.S.val('srv:s2', '학교'), '예시중'); F.sent = []; await F.S.save(put('s2', '학교', '예시중')); assert.equal(F.eds().length, 0);
});
test('같은 칸을 이어 고침: 차례대로 · 앞 답이 나중 값을 덮지 않음 · expect 가 어긋나지 않음', async () => {
  const F = mk(); await F.S.read(); let open; F.gate = new Promise((ok) => { open = ok; });
  const a = F.S.save(put('s1', '문의일', '2026.12.02 09:00')), b = F.S.save(put('s1', '문의일', '2026.12.03 09:00')); await idle(); assert.equal(F.eds().length, 1); open(); F.gate = null;
  assert.equal((await a).ok, true); assert.equal(F.S.val('srv:s1', '문의일'), '2026.12.03 09:00'); assert.equal((await b).ok, true); await idle(); assert.equal(F.S.val('srv:s1', '문의일'), '2026.12.03 09:00');
});
test('거절 · 끊김 = 옛 값으로 · 까닭 글 · 뒤에 고친 값이 남아 있으면 그대로', async () => {
  const F = mk(); await F.S.read(); F.how = (q) => q.op === 'edits' && { ok: false, why: '실장 이상만' }; let r = await F.S.save([...put('s1', '이름', '가'), ...put('s2', '이름', '나')]);
  assert.deepEqual([r.ok, r.why, r.saved], [false, '실장 이상만', 0]); assert.equal(F.S.val('srv:s1', '이름'), '예시 1'); assert.equal(F.S.val('srv:s2', '이름'), '예시 2');
  F.how = (q) => q.op === 'edits' && 'net'; r = await F.S.save(put('s1', '이름', '가')); assert.equal(r.net, true); assert.match(r.why, /^연결에 문제/); assert.equal(F.S.val('srv:s1', '이름'), '예시 1');
  let n = 0; F.how = (q) => (q.op === 'edits' && !n++ ? { ok: false, why: 'x' } : null); const a = F.S.save(put('s1', '이름', '가')), b = F.S.save(put('s1', '이름', '나')); await a; assert.equal(F.S.val('srv:s1', '이름'), '나'); assert.equal((await b).ok, true);
  F.how = null; F.sent = []; r = await F.S.save(put('s1', '학교', '모름중')); assert.equal(r.why, '없는 학교'); assert.equal(F.eds().length, 0); assert.equal(F.S.val('srv:s1', '학교'), '');
});
test('20칸 넘으면 나눠 보냄 · 둘째 묶음이 거절되면 앞 20칸은 저장된 것 · 10줄 넘으면 전체를 한 번 읽음', async () => {
  const F = mk(45); await F.S.read(); F.sent = []; const L = Array.from({ length: 45 }, (_, i) => put('s' + (i + 1), '이름', '새 ' + i)[0]); let n = 0; F.how = (q) => (q.op === 'edits' && ++n === 2 ? { ok: false, why: '안 됨' } : null);
  const r = await F.S.save(L); assert.deepEqual([r.ok, r.saved], [false, 20]); assert.deepEqual(F.eds().map((q) => q.items.length), [20, 20]); assert.equal(F.S.val('srv:s20', '이름'), '새 19'); assert.equal(F.S.val('srv:s21', '이름'), '예시 21'); await idle(); assert.deepEqual(F.ops(), ['edits', 'edits', 'slice']);
});
test('더하기: 적은 값만 · 서버 id 로 줄 · 처음 값은 서버 것 / 거절 = 까닭', async () => {
  const F = mk(); await F.S.read(); F.sent = []; const r = await F.S.add({ 이름: '예시 새', 생일: '2013.02.03', 학교: '' }); assert.deepEqual(F.sent[0], { op: 'create', items: [{ t: 'students', values: { branch_id: 'b1', name: '예시 새', birth: '2013-02-03' } }] });
  assert.equal(r.row, 'srv:s4'); assert.equal(F.S.val(r.row, '학년'), '중1'); F.how = () => ({ ok: false, why: '권한 없음' }); assert.equal((await F.S.add({ 이름: '가' })).why, '권한 없음'); F.how = () => 'net'; assert.equal((await F.S.add({ 이름: '가' })).net, true);
});
test('휴지통: 바로 · 확인 필요 = 개수 · 확인하면 confirm · 되살리면 다시 읽음', async () => {
  const F = mk(); await F.S.read(); F.sent = []; assert.deepEqual(await F.S.trash(['srv:s1']), { ok: true, done: ['srv:s1'] }); assert.deepEqual(F.S.rows(), ['srv:s2', 'srv:s3']); const r = await F.S.trash(['srv:s2']); assert.deepEqual(r.ask.lines, ['수강 2개', '되살릴 수 있습니다']); assert.equal(r.why, undefined);
  assert.equal((await F.S.trash(['srv:s2'], true)).ok, true); assert.equal(F.sent.at(-1).confirm, true); assert.equal((await F.S.restore(['srv:s2'])).ok, true); await idle(); assert.deepEqual(F.ops(), ['trash', 'trash', 'trash', 'restore', 'slice1']);
});
test('새 줄 한 묶음(make): 묶는 함수에 서버 값 · 서버 칸이 없는 칸은 빠짐 · 다시 읽지 않음 · 거절 / 답 없음 / 보내기 전 끊김을 가름', async () => {
  const F = mk(); await F.S.read(); F.sent = []; const pack = (values, v) => [{ t: 'guardians', as: 'g', values: { memo: v.보호자 } }, { t: 'students', values }];
  assert.deepEqual(await F.S.make({ 이름: '예시 새', 생일: '2013.02.03', 보호자: '예시 모', 학교: '' }, pack), { ok: true, row: 'srv:s4' }); assert.deepEqual(F.sent, [{ op: 'create', items: [{ t: 'guardians', as: 'g', values: { memo: '예시 모' } }, { t: 'students', values: { name: '예시 새', birth: '2013-02-03' } }] }]);
  assert.equal((await F.S.make({ 학교: '모르는 학교' }, pack)).why, '없는 학교'); assert.equal(F.sent.length, 1, '바꿀 수 없는 값은 보내지 않음');
  F.how = () => ({ ok: false, why: '권한 없음' }); assert.deepEqual(await F.S.make({ 이름: '가' }, pack), { ok: false, why: '권한 없음', net: false });
  F.how = () => 'net'; let r = await F.S.make({ 이름: '가' }, pack); assert.equal(r.unsure, true); assert.equal(r.net, true); F.how = () => ({ ok: false, why: '확인하지 못함' }); assert.equal((await F.S.make({ 이름: '가' }, pack)).unsure, true);
  F.how = () => ({ ok: false, why: 'net' }); r = await F.S.make({ 이름: '가' }, pack); assert.equal(r.unsure, undefined); assert.equal(r.net, true); F.how = () => ({ ok: false, why: '로그인 정보 없음' }); assert.equal((await F.S.make({ 이름: '가' }, pack)).net, true);
});
test('답이 끝내 안 오면 기다리다 "알 수 없음"으로', async () => {
  const S = serverRows(() => new Promise(() => {}), { table: 'students', base: () => ({}), cols: COLS, wait: 5 }); assert.equal((await S.make({ 이름: '가' }, (values) => [{ t: 'students', values }])).unsure, true);
});
test('휴지통 여러 줄: 200줄씩 나눠 · 중간에 끊기면 거기까지(done)', async () => {
  const F = mk(450), all = Array.from({ length: 450 }, (_, i) => 'srv:s' + (i + 1)).filter((r) => r !== 'srv:s2'); await F.S.read(); F.sent = []; let n = 0; F.how = (q) => (q.op === 'trash' && ++n === 3 ? 'net' : null);
  const r = await F.S.trash(all); assert.equal(r.ok, false); assert.equal(r.net, true); assert.equal(r.done.length, 400); assert.deepEqual(F.sent.map((q) => q.items.length), [200, 200, 49]); assert.equal(F.S.rows().length, 50);
  F.how = null; assert.equal((await F.S.restore(r.done)).done.length, 400); assert.equal(F.S.rows().length, 450);
});
