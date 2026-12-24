// 서버 줄 묶음 시험 — 창구는 가짜 답(expect 를 서버처럼 비교하고, 고친 값을 제 꼴로 바꿔 저장)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contactsOf } from '../menus/contacts.mjs';
import { cellText, CODEC, serverRows } from './rows.mjs';

const COLS = { 이름: { c: 'name' }, 생일: { as: 'day', c: 'birth', also: '생년추정', alsoC: 'birth_estimated' }, 문의일: { as: 'stamp', c: 'inquired_at' }, 보류: { as: 'bool' }, 학년: {}, 학교: { at: '학교id', c: 'school_id', to: (t) => (t === '예시중' ? { v: 'sc1' } : { why: '없는 학교' }) } };
function mk(n = 3) {
  const F = { sent: [], how: null, gate: null, trash: {}, db: {} }; let made = n;
  const put = (id, o) => { F.db[id] = Object.assign({ 이름: null, 생일: null, 생년추정: 'false', 문의일: '2026-12-01 01:30:00+00', 보류: 'false', 학년: '중1', school_id: null }, o); };
  for (let i = 1; i <= n; i++) put('s' + i, { 이름: '예시 ' + i });
  const row = (id) => ({ row: id, cells: Object.fromEntries(Object.entries(F.db[id]).map(([k, v]) => [k, { v, src: { t: 'students', id, c: k } }]).concat([['학교', { v: F.db[id].school_id === 'sc1' ? '예시중' : null }], ['학교id', { v: F.db[id].school_id, src: F.db[id].school_id && { t: 'schools', id: F.db[id].school_id, c: 'id' } }]])) });
  F.S = serverRows(async (q) => {
    F.sent.push(structuredClone(q)); if (F.gate) await F.gate; const h = F.how && F.how(q); if (h === 'net') throw new Error('끊김'); if (h) return h;
    if (q.op === 'slice') return { ok: true, rows: Object.keys(F.db).filter((id) => !F.trash[id] && (!q.eq || q.eq.id.includes(id))).map(row) };
    if (q.op === 'edits') { if (q.items.length > 20) return { ok: false, why: '많음' }; if (q.items.some((x) => F.db[x.src.id][x.src.c] !== x.expect)) return { ok: false, why: '다른 사람이 먼저 고침' };
      q.items.forEach((x) => { F.db[x.src.id][x.src.c] = x.src.c === '문의일' && x.value ? x.value.replace('T', ' ').replace('.000Z', '+00') : x.value; if (x.src.c === '생일') F.db[x.src.id].학년 = '중2'; }); return { ok: true }; }
    if (q.op === 'create') return { ok: true, made: q.items.map((x) => { const id = 's' + (++made); put(id, { 이름: x.values.name }); return { id }; }) };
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
test('지우기 미리 보기: 같이 갈 것만 글로 · 막힘 · 거절 · 200줄까지(넘으면 보내지 않음)', async () => {
  const F = mk(); await F.S.read(); F.sent = []; F.how = () => ({ ok: true, rows: [{ t: 'students', label: '학생', n: 2 }, { t: 'records', label: '학습기록', n: 3 }] });
  assert.deepEqual(await F.S.preview(['srv:s1', 'srv:s2']), { ok: true, lines: ['학습기록 3개'] }); assert.deepEqual(F.sent, [{ op: 'trashPreview', items: [{ t: 'students', id: 's1' }, { t: 'students', id: 's2' }] }]); assert.equal(F.S.rows().length, 3);
  F.how = () => ({ ok: true, rows: [], blocked: '고정 기록' }); assert.deepEqual(await F.S.preview(['srv:s1']), { ok: false, why: '고정 기록' }); F.how = () => 'net'; assert.equal((await F.S.preview(['srv:s1'])).ok, false);
  F.sent = []; const r = await F.S.preview(Array(201).fill('srv:s1')); assert.equal(r.ok, false); assert.match(r.why, /200줄까지/); assert.equal(F.sent.length, 0);
});
test('고치기: 화면 먼저 → edits 한 번 → 그 줄만 다시 읽어 서버가 바꾼 칸까지', async () => {
  const F = mk(); await F.S.read(); F.db.s1.생년추정 = 'true'; F.db.s1.생일 = '2012-01-01'; await F.S.read(); F.sent = []; const seen = []; F.S.watch((r) => seen.push(r));
  const p = F.S.save(put('s1', '생일', '2012.03.04')); assert.equal(F.S.val('srv:s1', '생일'), '2012.03.04'); assert.equal(F.S.busy('srv:s1', '생일'), true); assert.deepEqual(await p, { ok: true, lost: [] }); await idle();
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
  assert.deepEqual([r.ok, r.why, r.lost], [false, '실장 이상만', [0, 1]]); assert.equal(F.S.val('srv:s1', '이름'), '예시 1'); assert.equal(F.S.val('srv:s2', '이름'), '예시 2');
  F.how = (q) => q.op === 'edits' && 'net'; r = await F.S.save(put('s1', '이름', '가')); assert.equal(r.net, true); assert.match(r.why, /^연결에 문제/); assert.equal(F.S.val('srv:s1', '이름'), '예시 1');
  let n = 0; F.how = (q) => (q.op === 'edits' && !n++ ? { ok: false, why: 'x' } : null); const a = F.S.save(put('s1', '이름', '가')), b = F.S.save(put('s1', '이름', '나')); await a; assert.equal(F.S.val('srv:s1', '이름'), '나'); assert.equal((await b).ok, true);
  F.how = null; F.sent = []; r = await F.S.save(put('s1', '학교', '모름중')); assert.equal(r.why, '없는 학교'); assert.equal(F.eds().length, 0); assert.equal(F.S.val('srv:s1', '학교'), '');
});
test('20칸씩 나눠 보냄 · 거절된 묶음은 한 줄씩 다시 → 틀린 줄만 옛 값 · 뒤의 묶음도 감 · 고친 줄들은 목록 하나로 한 번에 읽음(200줄까지)', async () => {
  const F = mk(45); await F.S.read(); F.sent = []; const L = Array.from({ length: 45 }, (_, i) => put('s' + (i + 1), '이름', '새 ' + i)[0]); F.how = (q) => (q.op === 'edits' && q.items.some((x) => x.value === '새 25') ? { ok: false, why: '안 됨' } : null);
  const r = await F.S.save(L); assert.deepEqual([r.ok, r.why, r.net, r.lost], [false, '안 됨', false, [25]]); assert.deepEqual(F.eds().map((q) => q.items.length), [20, 20].concat(Array(20).fill(1), 5)); assert.equal(F.S.val('srv:s26', '이름'), '예시 26'); assert.equal(F.S.val('srv:s45', '이름'), '새 44'); await idle(); const R = F.sent.filter((q) => q.op === 'slice'); assert.deepEqual(R.map((q) => q.eq.id.length), [45]);
  F.sent = []; await F.S.sync(Array.from({ length: 201 }, (_, i) => 'srv:x' + i)); assert.deepEqual(F.sent.map((q) => q.eq.id.length), [200, 1]);
});
test('고치기가 끊기면 뒤의 묶음은 보내지 않음', async () => {
  const F = mk(45); await F.S.read(); F.sent = []; let n = 0; F.how = (q) => (q.op === 'edits' && ++n === 2 ? 'net' : null); const r = await F.S.save(Array.from({ length: 45 }, (_, i) => put('s' + (i + 1), '이름', '새 ' + i)[0])); assert.deepEqual([r.net, r.lost.length, r.lost[0], F.eds().length], [true, 25, 20, 2]);
});
test('추정 날짜를 옮김: 그 해 1월 1일 + 추정 표시를 켬 · 새 줄도 같음', async () => {
  const F = mk(); await F.S.read(); F.sent = []; assert.equal((await F.S.save(put('s1', '생일', '2012(추정)'))).ok, true); assert.deepEqual(F.eds()[0].items.map((x) => [x.src.c, x.value]), [['생일', '2012-01-01'], ['생년추정', 'true']]); await F.S.add([{ 이름: '가', 생일: '2012(추정)' }]); assert.deepEqual(F.sent.find((q) => q.op === 'create').items[0].values, { branch_id: 'b1', name: '가', birth: '2012-01-01', birth_estimated: 'true' });
});
test('더하기: 여러 줄을 한 묶음으로 · 적은 값만 · 적은 값으로 보이다 sync 한 번에 서버 값 · 새 줄에 못 넣는 칸은 left · 읽기 전에 고쳐도 먼저 읽고 보냄', async () => {
  const F = mk(); await F.S.read(); F.sent = []; const r = await F.S.add([{ 이름: '예시 새', 생일: '2013.02.03', 학교: '', 보류: true }, { 이름: '예시 둘째' }]); assert.deepEqual(F.sent, [{ op: 'create', items: [{ t: 'students', values: { branch_id: 'b1', name: '예시 새', birth: '2013-02-03' } }, { t: 'students', values: { branch_id: 'b1', name: '예시 둘째' } }] }]);
  assert.deepEqual(r, { ok: true, rows: [{ row: 'srv:s4', left: ['보류'] }, { row: 'srv:s5', left: [] }] }); assert.equal(F.S.val('srv:s4', '생일'), '2013.02.03'); assert.equal(F.S.val('srv:s4', '학년'), ''); await F.S.sync(['srv:s4']); assert.equal(F.S.val('srv:s4', '학년'), '중1'); assert.deepEqual(F.ops(), ['create', 'slice1']);
  F.sent = []; assert.equal((await F.S.save(put('s5', '이름', '예시 고침'))).ok, true); assert.deepEqual(F.ops().slice(0, 2), ['slice1', 'edits']);
});
test('더하기: 거절 / 답 없음 / 보내기 전 끊김을 가름 · 바꿀 수 없는 값은 보내지 않음', async () => {
  const F = mk(), A = [{ 이름: '가' }]; await F.S.read(); F.sent = []; assert.equal((await F.S.add([{ 학교: '모르는 학교' }])).why, '없는 학교'); assert.equal(F.sent.length, 0);
  F.how = () => ({ ok: false, why: '값이 틀림' }); assert.deepEqual(await F.S.add(A), { ok: false, why: '값이 틀림', net: false });
  F.how = () => 'net'; let r = await F.S.add(A); assert.equal(r.unsure, true); assert.equal(r.net, true); F.how = () => ({ ok: false, why: '확인하지 못함' }); assert.equal((await F.S.add(A)).unsure, true); F.how = () => ({ ok: true, made: [] }); assert.equal((await F.S.add(A)).unsure, true);
  F.how = () => ({ ok: false, why: 'net' }); r = await F.S.add(A); assert.equal(r.unsure, undefined); assert.equal(r.net, true); F.how = () => ({ ok: false, why: '로그인 정보 없음' }); assert.equal((await F.S.add(A)).net, true);
});
test('목록을 읽는 동안 만들어진 줄은 그 답에 없어도 남음', async () => {
  const F = mk(); await F.S.read(); let open; F.how = (q) => (q.op === 'slice' ? { ok: true, rows: [] } : null); F.gate = new Promise((ok) => { open = ok; }); const p = F.S.read(); await idle(); F.gate = null; const r = await F.S.add([{ 이름: '예시 새' }]); open(); assert.deepEqual((await p).rows, []); assert.equal(F.S.val(r.rows[0].row, '이름'), '예시 새');
});
test('휴지통: 바로 · 확인 필요 = 개수 · 확인하면 confirm · 되살리면 다시 읽음', async () => {
  const F = mk(); await F.S.read(); F.sent = []; assert.deepEqual(await F.S.trash(['srv:s1']), { ok: true, done: ['srv:s1'] }); assert.deepEqual(F.S.rows(), ['srv:s2', 'srv:s3']); const r = await F.S.trash(['srv:s2']); assert.deepEqual(r.ask.lines, ['수강 2개', '되살릴 수 있습니다']); assert.equal(r.why, undefined);
  assert.equal((await F.S.trash(['srv:s2'], true)).ok, true); assert.equal(F.sent.at(-1).confirm, true); assert.equal((await F.S.restore(['srv:s2'])).ok, true); await idle(); assert.deepEqual(F.ops(), ['trash', 'trash', 'trash', 'restore', 'slice1']);
});
test('답이 끝내 안 오면 기다리다 "알 수 없음"으로', async () => {
  const S = serverRows(() => new Promise(() => {}), { table: 'students', base: () => ({}), cols: COLS, wait: 5 }); assert.equal((await S.add([{ 이름: '가' }])).unsure, true);
});
test('휴지통 여러 줄: 200줄씩 나눠 · 중간에 끊기면 거기까지(done)', async () => {
  const F = mk(450), all = Array.from({ length: 450 }, (_, i) => 'srv:s' + (i + 1)).filter((r) => r !== 'srv:s2'); await F.S.read(); F.sent = []; let n = 0; F.how = (q) => (q.op === 'trash' && ++n === 3 ? 'net' : null);
  const r = await F.S.trash(all); assert.equal(r.ok, false); assert.equal(r.net, true); assert.equal(r.done.length, 400); assert.deepEqual(F.sent.filter((q) => q.op === 'trash').map((q) => q.items.length), [200, 200, 49]); assert.equal(F.S.rows().length, 50);
  F.how = null; assert.equal((await F.S.restore(r.done)).done.length, 400); assert.equal(F.S.rows().length, 450);
});
test('휴지통 · 되살리기의 답이 끊김: 목록을 읽어 모두 옮겨졌으면 된 것으로', async () => {
  const F = mk(); await F.S.read(); F.how = (q) => { if (q.op === 'slice') return null; q.items.forEach((x) => { if (q.op === 'trash') F.trash[x.id] = true; else delete F.trash[x.id]; }); return 'net'; };
  assert.deepEqual(await F.S.trash(['srv:s1', 'srv:s3']), { ok: true, done: ['srv:s1', 'srv:s3'] }); assert.deepEqual(await F.S.restore(['srv:s1']), { ok: true, done: ['srv:s1'] }); F.how = () => 'net'; assert.equal((await F.S.trash(['srv:s1'])).net, true);
});
test('그 밖의 창구 말(run): 앞서 고친 칸의 답 뒤에 · 줄 id 로 · 끝나면 그 줄을 다시 읽음 · 되물음이면 읽지 않음 · 거절 · 끊김', async () => {
  const F = mk(); await F.S.read(); F.sent.length = 0; let how = { ok: true, items: [1] }; F.how = (q) => (q.op === 'schoolSync' ? how : null); const go = () => F.S.run((ids) => ({ op: 'schoolSync', ids }), ['srv:s1', 'srv:s2']);
  F.S.save(put('s1', '이름', '예시 새')); assert.deepEqual(await go(), { ok: true, items: [1] }); await idle(); assert.deepEqual(F.ops(), ['edits', 'schoolSync', 'slice1']); assert.deepEqual(F.sent[1].ids, ['s1', 's2']); assert.equal(F.S.rowOf('s1'), 'srv:s1');
  F.sent.length = 0; how = { ok: false, need_over: true, why: '물음', ask: [] }; assert.deepEqual(await go(), how); await idle(); assert.deepEqual(F.ops(), ['schoolSync']);
  how = { ok: false, why: '안 됨' }; assert.deepEqual(await go(), { ok: false, why: '안 됨', net: false }); await idle(); assert.deepEqual(F.ops(), ['schoolSync', 'schoolSync', 'slice1']); how = 'net'; assert.equal((await go()).net, true);
});
test('줄을 읽을 때 지금 관을 같이 보냄 — 관을 바꾸면 새 관으로, 전체 관이면 빈 값', async () => {
  const sent = []; let b = 'b1'; const S = serverRows(async (q) => { sent.push(q); return { ok: true, rows: [] }; }, { view: '직원목록', eq: '직원id', table: 'staff', branch: () => b, cols: {} });
  await S.read(); b = 'b2'; await S.read(); b = undefined; await S.read(); assert.deepEqual(sent.map((q) => [q.op, q.name, q.branch]), [['slice', '직원목록', 'b1'], ['slice', '직원목록', 'b2'], ['slice', '직원목록', undefined]]);
});

/* 이음 표에 저장하는 칸: 기록 ↔ 학생 */
const WHO = { 가: "a", 나: "b", 다: "c" }, TIE = { t: "record_students", own: "record_id", to: "student_id", name: (id) => Object.keys(WHO).find((k) => WHO[k] === id) || "", id: (n) => (WHO[n] ? { v: WHO[n] } : { why: "없는 학생" }) };
function tied(src, tie) {
  const F = { sent: [], on: { r1: [["a", "L1"], ["z", "L9"]] } }; let n = 1;
  F.S = serverRows(async (q) => {
    F.sent.push(structuredClone(q)); if (q.op === "slice") return { ok: true, rows: Object.keys(F.on).map((id) => ({ row: id, cells: { 제목: { v: "예시" }, 학생: { many: true, items: F.on[id].map(([s]) => ({ v: TIE.name(s) })) }, 학생id: { many: true, items: F.on[id].map(([s, l]) => ({ v: s, src: src ? { t: "record_students", id: l } : { t: "students", id: s } })) } } })) };
    if (q.op === "create") return { ok: true, made: q.items.map((x) => { if (x.t === "records") { F.on["r" + ++n] = []; return { t: x.t, id: "r" + n }; } F.on[x.values.record_id[0] === "$" ? Object.keys(F.on).pop() : x.values.record_id].push([x.values.student_id, "L" + ++n]); return { t: x.t, id: "L" + n }; }) };
    q.items.forEach((x) => Object.values(F.on).forEach((L) => { const i = L.findIndex((y) => y[1] === x.id); if (i >= 0) L.splice(i, 1); })); return { ok: true };
  }, { view: "학생기록", table: "records", base: () => ({}), tie, cols: { 제목: { c: "title" }, 학생: { at: "학생id", multi: true, tie: TIE } } });
  F.ops = () => F.sent.splice(0).filter((q) => q.op !== "slice"); return F;
}
test('이음 칸: 새 줄 = 기록과 이음을 한 묶음으로 · 주인 하나의 표면 그 주인을 이음 · 열 줄을 넘으면 보내지 않음', async () => {
  const F = tied(true), G = tied(true, Object.assign({}, TIE, { id: "c" })); assert.equal((await F.S.add([{ 제목: "새", 학생: "가, 나" }])).ok, true);
  assert.deepEqual(F.ops(), [{ op: "create", items: [{ t: "records", values: { title: "새" }, as: "r0" }, ...["a", "b"].map((s) => ({ t: "record_students", values: { record_id: "$r0", student_id: s } }))] }]);
  await G.S.add([{ 제목: "새" }]); assert.equal(G.ops()[0].items[1].values.student_id, "c"); assert.equal((await F.S.add(Array(6).fill({ 제목: "새", 학생: "가" }))).ok, false); assert.equal((await F.S.add([{ 제목: "새", 학생: "없음" }])).why, "없는 학생"); assert.deepEqual(F.ops(), []);
});
test('이음 칸: 바꾸기 = 새 이음 먼저, 옛 이음은 그다음 휴지통 · 이름을 모르는 이음은 그대로 · 이음 id 를 모르면 뺄 수 없다고 알림', async () => {
  const F = tied(true); await F.S.read(); F.ops(); assert.equal((await F.S.save(put("r1", "학생", "나"))).ok, true);
  assert.deepEqual(F.ops(), [{ op: "create", items: [{ t: "record_students", values: { record_id: "r1", student_id: "b" } }] }, { op: "trash", items: [{ t: "record_students", id: "L1" }] }]); assert.deepEqual(F.on.r1.map((x) => x[0]), ["z", "b"]);
  const G = tied(false); await G.S.read(); G.ops(); const r = await G.S.save(put("r1", "학생", "나")); assert.equal(r.ok, false); assert.match(r.why, /뺄 수 없/); assert.deepEqual(G.ops(), []); assert.equal((await G.S.save(put("r1", "학생", "가, 나"))).ok, true); assert.equal(G.ops().length, 1);
});
test('우선연락처: 고른 보호자의 우선 칸만 켬 · 이미 우선이면 안 보냄 · 비움과 없는 값은 거절 · 같은 관계는 번호 끝자리로 나눔', async () => {
  const many = (L, c) => ({ many: true, items: L.map((x, i) => ({ v: x, src: { t: 'guardian_contacts', id: 'g' + i, c } })) }), sent = [];
  const cells = { 보호자관계: many(['어머니', '기타', '기타'], 'relation'), 보호자이름: many([null, null, '홍길동'], 'name'), 보호자번호들: many(['010-0000-0001', '010-0000-0002', '010-0000-0003'], 'phone'), 보호자우선: many(['true', 'false', 'false'], 'is_primary'), 우선연락: many(['어머니'], 'relation') };
  let S; const L = (row) => contactsOf((k) => S.cell(row, k)), cols = { 우선연락: { mark: (row, v) => { const x = L(row).find((y) => y.v === v); return x ? { cell: x.on ? null : x.cell } : { why: '없는 값' }; } } };
  S = serverRows(async (q) => { sent.push(structuredClone(q)); return q.op === 'slice' ? { ok: true, rows: [{ row: 's1', cells: structuredClone(cells) }] } : { ok: true }; }, { view: '학생목록', eq: 'id', table: 'students', base: () => ({}), cols });
  assert.deepEqual((await S.read()).locked, []); assert.equal(S.val('srv:s1', '우선연락'), '어머니'); assert.deepEqual(L('srv:s1').map((x) => x.v), ['어머니', '기타 0002', '기타 0003']);
  sent.length = 0; assert.equal((await S.save(put('s1', '우선연락', '기타 0003'))).ok, true); assert.deepEqual(sent.filter((q) => q.op === 'edits').map((q) => q.items), [[{ src: { t: 'guardian_contacts', id: 'g2', c: 'is_primary' }, value: 'true', expect: 'false' }]]);
  await idle(); sent.length = 0; assert.equal((await S.save(put('s1', '우선연락', '어머니'))).ok, true); assert.equal(sent.filter((q) => q.op === 'edits').length, 0); assert.equal((await S.save(put('s1', '우선연락', ''))).ok, false);
});
test('저장 전 줄(plans)은 id로 물을 때만 · 목록 밖의 줄(hold)은 한 번 더 물어 같이 · 있으면 묻지 않음', async () => {
  const sent = []; let held = 'l9'; const R = (id) => ({ row: id, cells: { 날짜: { v: '2027-01-05' } } });
  const S = serverRows(async (q) => { sent.push([q.eq ? q.eq.수업id : '목록', !!q.plans]); return { ok: true, rows: q.eq ? [R(q.eq.수업id)] : [Object.assign(R('l1'), { cells: { 날짜: { v: '2026-12-22' } } })] }; }, { view: '수업목록', plans: 'one', hold: () => (held ? { 수업id: held } : null), date: '날짜', span: { from: '2026-12-21', to: '2026-12-27' }, cols: { 날짜: {} } });
  assert.deepEqual((await S.read()).rows, ['srv:l1', 'srv:l9']); held = 'l1'; assert.deepEqual((await S.read()).rows, ['srv:l1']); assert.deepEqual(sent, [['목록', false], ['l9', true], ['목록', false]]);
});
