// 빈 표 시험 — 단축키 문서(서버 저장소 docs/기준/화면/단축키.md) 1 · 2장의 표 줄 하나 = 시험 하나 이상.
// 시험 이름 앞의 [1-n] · [2-n] = 그 문서 1장 · 2장 표의 n번째 줄.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { init, on, view, cellAt, rowWindow, colWindow, rowScroll, arrange, headMenu, chips } from './logic.mjs';

const ROWS = ['r1', 'r2', 'r3', 'r4'];
const COLS = [
  { key: 'name', kind: '글', pinned: true, w: 160, minW: 100, bulk: false },
  { key: 'grade', kind: '고르기', w: 120 },
  { key: 'school', kind: '이어진 값', w: 140, link: true },
  { key: 'total', kind: '숫자', w: 100, ro: '자동으로 계산되는 값이에요' },
  { key: 'memo', kind: '긴 글', w: 200 },
];
const mk = (sel, more = {}) => init(Object.assign({ rows: ROWS, cols: COLS, sel: sel ? { row: sel[0], col: sel[1] } : undefined }, more));
const key = (k, m = {}) => Object.assign({ type: 'key', key: k }, m);
const press = (row, col, m = {}) => Object.assign({ type: 'press', row, col, detail: 1, t: 1000 }, m);
const run = (s, ...evs) => { let fx = []; for (const ev of evs) { const r = on(s, ev); s = r.s; fx = r.fx; } return { s, fx }; };
const ts = (fx) => fx.map((x) => x.t);
const pick = (fx, t) => fx.find((x) => x.t === t);
const at = (s) => (s.sel ? [s.sel.row, s.sel.col] : null);

// ── 1장: 입력 칸(표 칸에 해당하는 줄) ──
test('[1-1] 한 번 누름 = 칸 고름 + 그 줄 보조창(결정 칸-한번-보조창-두번-입력) · 입력창은 안 엶', () => {
  const r = on(mk(), press('r2', 'grade'));
  assert.deepEqual(at(r.s), ['r2', 'grade']);
  assert.deepEqual(r.fx, [{ t: 'aside', row: 'r2', col: 'grade' }]);
});

test('[1-2] 한 번 더 누름(이미 고른 칸) = 입력창(how again)', () => {
  const r = run(mk(), press('r2', 'grade'), press('r2', 'grade', { t: 5000 }));
  assert.deepEqual(pick(r.fx, 'open'), { t: 'open', row: 'r2', col: 'grade', how: 'again' });
});

test('[1-2] 더블클릭 = 입력창 · 0.6초 안의 둘째 누름이 옆 칸에 떨어져도 첫 누름의 칸', () => {
  const r = run(mk(), press('r2', 'grade', { t: 1000 }), press('r3', 'memo', { detail: 2, t: 1300 }));
  assert.deepEqual(at(r.s), ['r2', 'grade']);
  assert.deepEqual(pick(r.fx, 'open'), { t: 'open', row: 'r2', col: 'grade', how: 'again' });
  assert.deepEqual(pick(r.fx, 'aside'), { t: 'aside', row: 'r2', col: 'grade' });
  const late = run(mk(), press('r2', 'grade', { t: 1000 }), press('r3', 'memo', { detail: 2, t: 1700 }));   /* 0.6초가 지난 둘째 누름은 누른 그 칸 */
  assert.deepEqual(at(late.s), ['r3', 'memo']);
});

test('[1-2] Enter · F2 · 글자 치기 = 입력창(글자 = 값 덮어쓰기)', () => {
  const s = mk(['r1', 'grade']);
  assert.deepEqual(on(s, key('Enter')).fx, [{ t: 'eat' }, { t: 'open', row: 'r1', col: 'grade', how: 'enter' }]);
  assert.deepEqual(on(s, key('F2')).fx, [{ t: 'eat' }, { t: 'open', row: 'r1', col: 'grade', how: 'f2' }]);
  assert.deepEqual(on(s, key('가')).fx, [{ t: 'eat' }, { t: 'open', row: 'r1', col: 'grade', how: 'type', text: '가' }]);
  assert.deepEqual(pick(on(s, key('A', { shift: true })).fx, 'open').text, 'A');
});

test('[1-2] 터치는 첫 탭에 바로 입력', () => {
  const r = on(mk(), press('r1', 'memo', { touch: true }));
  assert.deepEqual(ts(r.fx), ['aside', 'open']);
});

test('[1-2] 체크 상자를 누름(box) = 한 번에 바뀜 · 닫힌 보조창은 안 열고, 열려 있으면 그 줄로', () => {
  const r = on(mk(), press('r2', 'grade', { box: true }));
  assert.deepEqual(at(r.s), ['r2', 'grade']); assert.deepEqual(ts(r.fx), ['open']); assert.equal(pick(r.fx, 'open').how, 'again');
  const q = run(mk(), press('r1', 'grade'), press('r2', 'grade', { box: true, t: 5000 })); assert.deepEqual(ts(q.fx).slice(-2), ['aside', 'open']);
  assert.deepEqual(ts(on(mk(), press('r1', 'total', { box: true })).fx), ['notice']);
});

test('[1-2] 한글 조합 중(composing · Process)의 Enter · Esc · 글자는 키로 보지 않음', () => {
  const s = mk(['r1', 'grade']);
  for (const ev of [key('Enter', { composing: true }), key('Escape', { composing: true }), key('Process'), key('ㄱ', { composing: true })]) {
    const r = on(s, ev); assert.deepEqual(r.fx, []); assert.equal(r.s, s);
  }
});

test('[1-3] 편집 중 Enter(입력창이 enter 로 닫힘) = 그 칸에 머묾(아래 칸으로 내려가지 않음 — 대표 261222)', () => {
  const r = run(mk(['r1', 'grade']), key('F2'), { type: 'closed', how: 'enter' });
  assert.deepEqual(at(r.s), ['r1', 'grade']);
  assert.deepEqual(ts(on(r.s, key('Enter')).fx), ['eat', 'open']);   /* Enter = 같은 칸을 다시 엶 */
});

test('[1-3] 저장 뒤 줄이 정렬로 옮겨 가도 Enter = 그 줄 그 칸을 따라감', () => {
  const a = run(mk(['r1', 'grade']), key('F2'), { type: 'rowsChanged', rows: ['r2', 'r3', 'r1', 'r4'] }, { type: 'closed', how: 'enter' });
  assert.deepEqual(at(a.s), ['r1', 'grade']);
  const b = run(mk(['r1', 'grade']), key('F2'), { type: 'closed', how: 'enter' }, { type: 'rowsChanged', rows: ['r2', 'r3', 'r1', 'r4'] });   /* 닫힘이 먼저 와도 같음 */
  assert.deepEqual(at(b.s), ['r1', 'grade']);
  const c = run(mk(['r2', 'name']), key('F2'), { type: 'rowsChanged', rows: ['r1', 'r2b', 'r3', 'r4'] }, { type: 'closed', how: 'enter' });   /* 줄 열쇠가 바뀌어도 그 줄 */
  assert.deepEqual(at(c.s), ['r2b', 'name']);
});

test('[1-3] 저장으로 줄 열쇠가 바뀌어도(이름 고침) Tab = 같은 줄 옆 칸 · 맨 아래 줄 Enter = 그 줄 그대로', () => {
  const a = run(mk(['r2', 'name']), key('F2'), { type: 'rowsChanged', rows: ['r1', 'r2b', 'r3', 'r4'] }, { type: 'closed', how: 'tab' });
  assert.deepEqual(at(a.s), ['r2b', 'grade']);
  const b = run(mk(['r4', 'grade']), key('F2'), { type: 'closed', how: 'enter' });
  assert.deepEqual(at(b.s), ['r4', 'grade']);
});

test('[1-4] 편집 중 Tab = 오른쪽 칸(줄 끝 칸이면 그 줄 첫 칸) · Shift+Tab 으로 닫혀도 그 칸 그대로', () => {
  assert.deepEqual(at(run(mk(['r1', 'grade']), key('F2'), { type: 'closed', how: 'tab' }).s), ['r1', 'school']);
  assert.deepEqual(at(run(mk(['r1', 'memo']), key('F2'), { type: 'closed', how: 'tab' }).s), ['r1', 'name']);
  assert.deepEqual(at(run(mk(['r2', 'name']), key('F2'), { type: 'closed', how: 'shift-tab' }).s), ['r2', 'name']);
});

test('[1-5] 칸 밖 누름으로 닫힘 = 표는 칸을 옮기지 않음(저장 · 붙잡기는 입력기 몫)', () => {
  const r = run(mk(['r1', 'grade']), key('F2'), { type: 'closed', how: 'blur' });
  assert.deepEqual(at(r.s), ['r1', 'grade']); assert.deepEqual(r.fx, []);
});

test('[1-6] Esc 한 번(입력창이 esc 로 닫힘) = 고른 채', () => {
  const r = run(mk(['r1', 'grade']), key('F2'), { type: 'closed', how: 'esc' });
  assert.deepEqual(at(r.s), ['r1', 'grade']);
});

test('[1-7] Esc 한 번 더 = 그 줄을 고름 · 또 한 번 = 고름 풀기 · 고른 것이 없으면 먹지 않음(다음 겹)', () => {
  let r = on(mk(['r1', 'grade']), key('Escape')); assert.deepEqual(at(r.s), ['r1', 'grade']); assert.deepEqual(r.s.line.rows, ['r1']); assert.equal(r.fx[0].t, 'eat');
  r = on(r.s, key('Escape')); assert.equal(r.s.sel, null); assert.equal(r.s.line, null); assert.deepEqual(r.fx, [{ t: 'eat' }]);
  assert.deepEqual(on(r.s, key('Escape')).fx, []); assert.deepEqual(on(r.s, key('Delete')).fx, [], '고름 표시 없이 지워지지 않음');
});

test('[1-7] Esc 는 한 겹씩: 범위 → 칸 하나', () => {
  let r = run(mk(['r1', 'grade']), key('ArrowDown', { shift: true }), key('Escape'));
  assert.deepEqual(r.fx, [{ t: 'eat' }]); assert.equal(view(r.s).range.single, true); assert.deepEqual(at(r.s), ['r1', 'grade']);
});

test('[1-9] 못 고치는 칸: 고르기 · 복사는 됨, Enter · F2 · 글자 · 한 번 더 누름 = 이유 알림(B14 — 표 안에는 따로 그리지 않음, 대표 261222)', () => {
  const s = on(mk(), press('r1', 'total')).s;
  assert.deepEqual(at(s), ['r1', 'total']);
  for (const ev of [key('Enter'), key('F2'), key('5'), key('Backspace'), press('r1', 'total', { t: 9000 })]) {
    const r = on(s, ev);
    assert.equal(pick(r.fx, 'open'), undefined);
    assert.deepEqual(pick(r.fx, 'notice'), { t: 'notice', text: '자동으로 계산되는 값이에요', row: 'r1', col: 'total' });
  }
  assert.equal(pick(on(s, { type: 'copy' }).fx, 'copy').n, 1);
});

test('[1-11] Ctrl+Z · Ctrl+Y(Ctrl+Shift+Z) = 되돌리기 · 다시 신호(맥 ⌘ 같음)', () => {
  const s = mk(['r1', 'grade']);
  assert.deepEqual(ts(on(s, key('z', { ctrl: true })).fx), ['eat', 'undo']);
  assert.deepEqual(ts(on(s, key('y', { ctrl: true })).fx), ['eat', 'redo']);
  assert.deepEqual(ts(on(s, key('Z', { ctrl: true, shift: true })).fx), ['eat', 'redo']);
  assert.deepEqual(ts(on(s, key('z', { meta: true })).fx), ['eat', 'undo']);
});

// ── 2장: 표 ──
test('[2-1] 방향키 = 칸 이동 + 그 칸이 보이게 굴림', () => {
  let r = on(mk(['r2', 'grade']), key('ArrowRight')); assert.deepEqual(at(r.s), ['r2', 'school']);
  assert.deepEqual(r.fx, [{ t: 'eat' }, { t: 'scrollTo', row: 'r2', col: 'school' }]);
  assert.deepEqual(at(on(mk(['r2', 'grade']), key('ArrowLeft')).s), ['r2', 'name']);
  assert.deepEqual(at(on(mk(['r2', 'grade']), key('ArrowUp')).s), ['r1', 'grade']);
  assert.deepEqual(at(on(mk(['r2', 'grade']), key('ArrowDown')).s), ['r3', 'grade']);
});

test('[2-1] 표 가장자리(끝 줄 · 끝 칸)에서는 그 자리 · Tab = 줄 끝 칸이면 그 줄 첫 칸(어느 줄이든) · Shift+Tab 은 없음(대표 261222)', () => {
  assert.deepEqual(at(on(mk(['r1', 'name']), key('ArrowUp')).s), ['r1', 'name']);
  assert.deepEqual(at(on(mk(['r1', 'name']), key('ArrowLeft')).s), ['r1', 'name']);
  assert.deepEqual(at(on(mk(['r4', 'memo']), key('ArrowDown')).s), ['r4', 'memo']);
  assert.deepEqual(at(on(mk(['r4', 'memo']), key('ArrowRight')).s), ['r4', 'memo']);
  assert.deepEqual(at(on(mk(['r1', 'memo']), key('Tab')).s), ['r1', 'name']);
  assert.deepEqual(at(on(mk(['r4', 'memo']), key('Tab')).s), ['r4', 'name']);
  for (const c of [['r2', 'name'], ['r2', 'grade']]) { const x = on(mk(c), key('Tab', { shift: true })); assert.deepEqual(at(x.s), c); assert.deepEqual(x.fx, [{ t: 'eat' }]); }
});

test('[2-2] Shift+방향키 = 고른 칸은 두고 범위 넓히기 · 줄이기(같은 열 안에서만)', () => {
  let r = run(mk(['r2', 'grade']), key('ArrowDown', { shift: true }), key('ArrowDown', { shift: true }));
  let v = view(r.s); assert.deepEqual([v.range.r0, v.range.r1, v.range.c0, v.range.c1], [1, 3, 1, 1]); assert.deepEqual(at(r.s), ['r2', 'grade']);
  assert.deepEqual(pick(r.fx, 'scrollTo'), { t: 'scrollTo', row: 'r4', col: 'grade' });
  r = on(r.s, key('ArrowUp', { shift: true })); assert.equal(view(r.s).range.r1, 2);   /* 줄이기 */
  r = on(r.s, key('ArrowRight', { shift: true })); v = view(r.s); assert.deepEqual([v.range.c0, v.range.c1], [1, 1]);   /* 옆 열로는 안 넓어짐 */
  r = on(r.s, key('ArrowDown')); assert.equal(view(r.s).range.single, true);   /* 방향키는 범위를 풀고 한 칸 */
});

test('[2-2] 끌기로 범위 · 범위 표시(바깥 테두리 · 기준 칸) · 빈 곳을 누르면 시작 칸 하나로', () => {
  let r = on(mk(), { type: 'drag', from: { row: 'r1', col: 'grade' }, to: { row: 'r3', col: 'memo' } });
  let v = view(r.s); assert.deepEqual([v.range.r0, v.range.r1, v.range.c0, v.range.c1], [0, 2, 1, 1]);   /* 같은 열에 묶임 */
  assert.equal(v.rangeLine, '선-초점'); assert.equal(v.selBg, '');
  assert.deepEqual(cellAt(v, 0, 1), { sel: true, inRange: true, edge: { t: true, b: false, l: true, r: true }, handle: false });
  assert.deepEqual(cellAt(v, 2, 1).edge, { t: false, b: true, l: true, r: true }); assert.equal(cellAt(v, 2, 1).handle, true);
  assert.equal(cellAt(v, 3, 1).inRange, false);
  r = on(r.s, { type: 'pressOut' }); assert.equal(view(r.s).range.single, true); assert.deepEqual(at(r.s), ['r1', 'grade']);
});

test('[2-2] o.multiCol 을 켜면 범위가 여러 열에 걸침(끌기 · Shift+방향키)', () => {
  let r = on(mk(null, { multiCol: true }), { type: 'drag', from: { row: 'r1', col: 'grade' }, to: { row: 'r3', col: 'memo' } });
  let v = view(r.s); assert.deepEqual([v.range.r0, v.range.r1, v.range.c0, v.range.c1], [0, 2, 1, 4]);
  r = on(mk(['r1', 'grade'], { multiCol: true }), key('ArrowRight', { shift: true })); v = view(r.s); assert.deepEqual([v.range.c0, v.range.c1], [1, 2]);
});

test('[2-3] 범위에서 Enter · 글자 = 범위 안 그 열 칸에 한꺼번에 넣기(open 에 rows)', () => {
  const s = run(mk(['r1', 'grade']), key('ArrowDown', { shift: true }), key('ArrowDown', { shift: true })).s;
  assert.deepEqual(pick(on(s, key('Enter')).fx, 'open'), { t: 'open', row: 'r1', col: 'grade', how: 'enter', rows: ['r1', 'r2', 'r3'] });
  assert.deepEqual(pick(on(s, key('3')).fx, 'open'), { t: 'open', row: 'r1', col: 'grade', how: 'type', text: '3', rows: ['r1', 'r2', 'r3'] });
  const r = run(s, key('Enter'), { type: 'closed', how: 'enter' }); assert.deepEqual(at(r.s), ['r1', 'grade']); assert.equal(view(r.s).range.single, true);
});

test('[2-3] 한꺼번에 넣기는 같은 열 범위만 · bulk false 열(이름)은 뺌', () => {
  const m = run(mk(['r1', 'grade'], { multiCol: true }), key('ArrowDown', { shift: true }), key('ArrowRight', { shift: true })).s;
  assert.equal(pick(on(m, key('F2')).fx, 'open').rows, undefined);
  const n = run(mk(['r1', 'name']), key('ArrowDown', { shift: true })).s;
  assert.equal(pick(on(n, key('F2')).fx, 'open').rows, undefined);
});

test('[2-4] Ctrl+C = 복사 신호(범위의 줄 · 열 — 값은 자리가 채움)', () => {
  const one = on(mk(['r2', 'memo']), { type: 'copy' });
  assert.deepEqual(one.fx, [{ t: 'eat' }, { t: 'copy', n: 1, rows: ['r2'], cols: ['memo'] }]);
  const s = run(mk(['r1', 'grade'], { multiCol: true }), key('ArrowDown', { shift: true }), key('ArrowRight', { shift: true })).s;
  assert.deepEqual(pick(on(s, { type: 'copy' }).fx, 'copy'), { t: 'copy', n: 4, rows: ['r1', 'r2'], cols: ['grade', 'school'] });
});

test('[2-4] Ctrl+V = 붙여넣기 신호(범위 왼쪽 위부터) · 여러 칸을 붙여넣은 뒤에는 그 자리가 범위(표 밖은 버림)', () => {
  const s = mk(['r3', 'school'], { multiCol: true });
  let r = on(s, { type: 'paste' });
  assert.deepEqual(r.fx, [{ t: 'eat' }, { t: 'paste', row: 'r3', col: 'school', rows: ['r3'], cols: ['school'] }]);
  r = on(r.s, { type: 'pasted', rows: 5, cols: 2 });
  const v = view(r.s); assert.deepEqual([v.range.r0, v.range.r1, v.range.c0, v.range.c1], [2, 3, 2, 3]);
  assert.equal(view(on(s, { type: 'pasted', rows: 1, cols: 1 }).s).range.single, true);
});

test('[2-4] Ctrl+D · Ctrl+R 채우기 지름길은 없음(채우기는 손잡이 · 한꺼번에 넣기로)', () => {
  for (const k of ['d', 'D', 'r', 'R']) {
    const fx = on(mk(['r2', 'grade']), key(k, { ctrl: true })).fx;
    assert.equal(pick(fx, 'fill'), undefined); assert.equal(pick(fx, 'open'), undefined); assert.equal(pick(fx, 'eat'), undefined);
  }
});

test('[2-4] 채우기 손잡이: 아래로 끌면 채우기 신호 · 안쪽으로 끌면 범위만 줄임 · 못 고치는 열에는 손잡이 없음', () => {
  const s = run(mk(['r1', 'grade']), key('ArrowDown', { shift: true })).s;
  let r = on(s, { type: 'fillDrag', row: 'r4' }); assert.equal(view(r.s).filling, true); assert.equal(view(r.s).range.r1, 3);
  r = on(r.s, { type: 'fillDrop' });
  assert.deepEqual(r.fx, [{ t: 'fill', dir: 'down', from: { rows: ['r1', 'r2'], cols: ['grade'] }, to: { rows: ['r3', 'r4'], cols: ['grade'] } }]);
  assert.equal(view(r.s).range.r1, 3); assert.equal(view(r.s).filling, false);
  const up2 = run(mk(['r3', 'grade']), { type: 'fillDrag', row: 'r1' }, { type: 'fillDrop' });
  assert.deepEqual(up2.fx, [{ t: 'fill', dir: 'up', from: { rows: ['r3'], cols: ['grade'] }, to: { rows: ['r1', 'r2'], cols: ['grade'] } }]);
  const sh = run(run(mk(['r1', 'grade']), key('ArrowDown', { shift: true }), key('ArrowDown', { shift: true })).s, { type: 'fillDrag', row: 'r2' }, { type: 'fillDrop' });
  assert.deepEqual(sh.fx, []); assert.equal(view(sh.s).range.r1, 1);
  assert.equal(view(mk(['r1', 'total'])).handle, null); assert.deepEqual(view(mk(['r1', 'grade'])).handle, { ri: 0, ci: 1 });
});

test('[2-5] Delete = 범위 비우기 신호(표가 값을 직접 지우지 않음) · 줄 체크는 없음(결정 표-체크-없음)', () => {
  assert.deepEqual(on(mk(['r2', 'memo']), key('Delete')).fx, [{ t: 'eat' }, { t: 'clear', rows: ['r2'], cols: ['memo'] }]);
  const s = run(mk(['r1', 'grade']), key('ArrowDown', { shift: true })).s;
  assert.deepEqual(pick(on(s, key('Delete')).fx, 'clear'), { t: 'clear', rows: ['r1', 'r2'], cols: ['grade'] });
  assert.deepEqual(at(on(s, key('Delete')).s), ['r1', 'grade']);
});

const lines = (r) => r.s.line && r.s.line.rows;
test('줄 고름: Shift+↑↓ = 이어서 더 고름 · 줄임 · 시작 줄 너머로 · ↑↓ = 한 줄로 옮김 · 가장자리 · 화면을 따라 굴림', () => {
  const S = on(mk(['r2', 'grade']), key('Escape')).s, sh = { shift: true };
  let r = on(S, key('ArrowDown', sh)); assert.deepEqual(lines(r), ['r2', 'r3']); assert.deepEqual(pick(r.fx, 'scrollTo'), { t: 'scrollTo', row: 'r3', col: 'grade' });
  r = on(r.s, key('ArrowUp', sh)); assert.deepEqual(lines(r), ['r2']); r = on(r.s, key('ArrowUp', sh)); assert.deepEqual(lines(r), ['r1', 'r2']); r = on(r.s, key('ArrowUp', sh)); assert.deepEqual(lines(r), ['r1', 'r2'], '맨 위');
  r = on(r.s, key('ArrowDown')); assert.deepEqual(lines(r), ['r2']); assert.deepEqual(at(r.s), ['r2', 'grade']);
});
test('줄 고름: Delete = 고른 줄 모두 지우기 신호 · 칸에 하는 키와 붙여넣기는 하는 일 없음 · 복사 = 보이는 칸 모두 · 칸 범위와 손잡이는 없음', () => {
  const S = run(mk(['r1', 'grade']), key('Escape'), key('ArrowDown', { shift: true })).s, v = view(S);
  assert.deepEqual(on(S, key('Delete')).fx, [{ t: 'eat' }, { t: 'rowDelete', rows: ['r1', 'r2'] }]); assert.equal(v.range, null); assert.equal(v.handle, null); assert.deepEqual([...v.lines], ['r1', 'r2']);
  for (const k of ['a', 'Enter', 'F2', 'Backspace', 'ArrowLeft', 'Tab']) { const r = on(S, key(k)); assert.equal(r.s, S, k); assert.deepEqual(r.fx.filter((f) => f.t !== 'eat'), [], k); }
  assert.deepEqual(on(S, { type: 'compose' }).fx, []); assert.equal(pick(on(S, { type: 'paste' }).fx, 'paste'), undefined);
  const c = pick(on(S, { type: 'copy' }).fx, 'copy'); assert.deepEqual([c.rows, c.cols, c.n], [['r1', 'r2'], S.order, 2 * S.order.length]);
});
test('줄 고름: Shift+누름 = 거기까지 · 그냥 누름 = 칸 고름(입력창 아님) · 고른 줄 우클릭은 그대로 · 다른 줄 우클릭 · 빈 곳 누름은 풀림', () => {
  const S = on(mk(['r1', 'grade']), key('Escape')).s, r = on(S, press('r3', 'memo', { shift: true })); assert.deepEqual(lines(r), ['r1', 'r2', 'r3']);
  const q = on(S, press('r1', 'grade')); assert.equal(q.s.line, null); assert.equal(pick(q.fx, 'open'), undefined); assert.deepEqual(at(q.s), ['r1', 'grade']);
  assert.equal(on(r.s, { type: 'pick', row: 'r2', col: 'memo' }).s, r.s); assert.equal(on(S, { type: 'pick', row: 'r3', col: 'memo' }).s.line, null); assert.equal(on(r.s, { type: 'pressOut' }).s.line, null);
  assert.deepEqual(on(mk(['r1', 'grade']), press('r3', 'memo', { shift: true })).fx, [], '칸 고름에서는 하는 일 없음');
});
test('줄 고름: 줄 차례가 바뀌어도 고른 줄만 · 사라진 줄은 빠짐 · 다 사라지면 옆 줄의 칸 고름 · 열쇠가 바뀌면 이어짐', () => {
  const S = run(mk(['r1', 'grade']), key('Escape'), key('ArrowDown', { shift: true })).s, ch = (rows, o) => on(S, Object.assign({ type: 'rowsChanged', rows }, o));
  assert.deepEqual(lines(ch(['r2', 'r3', 'r1'])), ['r2', 'r1'], '사이에 낀 줄은 안 고름'); let r = ch(['r1', 'r3']); assert.deepEqual(lines(r), ['r1']); assert.deepEqual(at(r.s), ['r1', 'grade']);
  r = ch(['r3'], { near: true }); assert.equal(lines(r), null); assert.deepEqual(at(r.s), ['r3', 'grade']); assert.deepEqual(lines(ch(['n1', 'r2', 'r3'], { was: { r1: 'n1' } })), ['n1', 'r2']);
});

test('[2-6] Backspace = 비우고 입력(빈 글로 입력창)', () => {
  assert.deepEqual(on(mk(['r1', 'memo']), key('Backspace')).fx, [{ t: 'eat' }, { t: 'open', row: 'r1', col: 'memo', how: 'type', text: '' }]);
});

test('[2-7] F2 = 입력', () => {
  assert.deepEqual(pick(on(mk(['r3', 'memo']), key('F2')).fx, 'open'), { t: 'open', row: 'r3', col: 'memo', how: 'f2' });
});

test('[2-8] Ctrl+F(검색)와 그 밖의 Ctrl · Alt 조합은 표가 먹지 않음', () => {
  const s = mk(['r1', 'grade']);
  for (const ev of [key('f', { ctrl: true }), key('a', { ctrl: true }), key('x', { ctrl: true }), key('[', { alt: true }), key('ArrowDown', { ctrl: true })]) {
    const r = on(s, ev); assert.deepEqual(r.fx, []); assert.equal(r.s, s);
  }
});

test('[2-9] 칸을 고른 채 Space = 그 줄 보조창(칸 고름은 그대로 · 입력창 안 엶)', () => {
  const r = on(mk(['r3', 'grade']), key(' '));
  assert.deepEqual(r.fx, [{ t: 'eat' }, { t: 'aside', row: 'r3', col: 'grade' }]); assert.deepEqual(at(r.s), ['r3', 'grade']);
});

test('[2-9] 이름 칸 누름도 다른 칸과 같음(한 번 = 고름 + 보조창) — 칸마다 반응이 다르지 않음', () => {
  assert.deepEqual(on(mk(), press('r1', 'name')).fx, on(mk(), press('r1', 'memo')).fx.map((x) => Object.assign({}, x, { col: 'name' })));
});

test('[2-10] Enter = 고른 칸에서 한 번에 입력창(방향키로 옮겨 온 칸도 · 보조창은 열지 않음) · Space = 그 줄 보조창(대표 261222)', () => {
  const r = run(mk(['r1', 'memo']), key('ArrowDown'), key('Enter')); assert.deepEqual(r.fx, [{ t: 'eat' }, { t: 'open', row: 'r2', col: 'memo', how: 'enter' }]);
  assert.deepEqual(ts(on(on(mk(), press('r1', 'memo')).s, key('Enter')).fx), ['eat', 'open']);
  assert.deepEqual(ts(run(r.s, { type: 'closed', how: 'enter' }, key('ArrowDown'), key('Enter')).fx), ['eat', 'open']);   /* 저장하고 아래 칸으로 옮겨 또 입력 */
  assert.deepEqual(on(mk(['r1', 'memo']), key(' ')).fx, [{ t: 'eat' }, { t: 'aside', row: 'r1', col: 'memo' }]);
});

test('[2-10] 이어진 값 칸: linkGo 를 켜도 Enter · F2 = 입력창', () => {
  const s = mk(['r1', 'school'], { linkGo: true });
  assert.deepEqual(ts(on(s, key('Enter')).fx), ['eat', 'open']);
  assert.deepEqual(ts(on(s, key('F2')).fx), ['eat', 'open']);
});

test('[2-11] 방향키 · Tab 으로 칸을 옮겨도 보조창 신호는 없음(열린 보조창은 그 줄 그대로)', () => {
  for (const k of ['ArrowDown', 'ArrowRight', 'Tab']) assert.equal(pick(on(mk(['r1', 'grade']), key(k)).fx, 'aside'), undefined);
});

// ── 결정: 칸-한번-보조창-두번-입력 ──
test('Shift · Ctrl(⌘) 누름으로 하는 일 없음(이동 지름길 없음) · Alt 누름 = 그냥 누름', () => {
  const s = mk(['r1', 'grade']);
  for (const m of [{ shift: true }, { ctrl: true }, { meta: true }]) { const r = on(s, press('r2', 'school', m)); assert.equal(r.s, s); assert.deepEqual(r.fx, []); }
  assert.deepEqual(at(on(s, press('r2', 'school', { alt: true })).s), ['r2', 'school']);
});

test('이어진 값 칸의 "한 번 더": 기본(끔) = 입력창 · o.linkGo 를 켜면 그 페이지로(go) · Enter 는 켜도 입력창', () => {
  const two = [press('r1', 'school'), press('r1', 'school', { t: 5000 })];
  assert.deepEqual(ts(run(mk(), ...two).fx), ['aside', 'open']);
  const r = run(mk(null, { linkGo: true }), ...two);
  assert.deepEqual(r.fx, [{ t: 'aside', row: 'r1', col: 'school' }, { t: 'go', row: 'r1', col: 'school' }]);
  assert.deepEqual(ts(on(r.s, key('F2')).fx), ['eat', 'open']);
  assert.deepEqual(ts(run(mk(null, { linkGo: true }), press('r1', 'memo'), press('r1', 'memo', { t: 5000 })).fx), ['aside', 'open']);
});

test('고른 칸 표시: 한 칸 = 연한 강조 바탕(값 이름)', () => {
  const v = view(mk(['r2', 'grade'])); assert.equal(v.selBg, '강조-연한바탕'); assert.equal(v.rangeLine, '');
  assert.deepEqual(cellAt(v, 1, 1), { sel: true, inRange: true, edge: null, handle: true });
  const src = readFileSync(new URL('./logic.mjs', import.meta.url), 'utf8');
  assert.equal(/#[0-9a-fA-F]{6}\b/.test(src), false);   /* 날 색 없음 */
  assert.equal(/\b(document|window|localStorage)\b/.test(src), false);   /* DOM 을 만지지 않음 */
});

// ── 마지막 줄 · 줄 바뀜 ──
test('Shift+Enter: 마지막 줄 = 새 줄 신호 · 다른 줄은 아무 일 없음', () => {
  assert.deepEqual(on(mk(['r4', 'grade']), key('Enter', { shift: true })).fx, [{ t: 'eat' }, { t: 'addRow', after: 'r4' }]);
  assert.deepEqual(on(mk(['r2', 'grade']), key('Enter', { shift: true })).fx, [{ t: 'eat' }]);
});

test('줄이 바뀜(rowsChanged): 고른 칸은 줄 열쇠로 따라감 · 고른 줄이 없어지면 고름 풀림 · 범위 끝 줄이 없어지면 한 칸', () => {
  let r = on(mk(['r3', 'grade']), { type: 'rowsChanged', rows: ['r3', 'r1', 'r2', 'r4', 'r5'] });
  assert.deepEqual(at(r.s), ['r3', 'grade']); assert.deepEqual(view(r.s).anchor, { ri: 0, ci: 1 });
  assert.deepEqual(at(on(r.s, key('ArrowDown')).s), ['r1', 'grade']);
  r = on(mk(['r3', 'grade']), { type: 'rowsChanged', rows: ['r1', 'r2'] }); assert.equal(r.s.sel, null); assert.equal(view(r.s).range, null);
  r = run(mk(['r1', 'grade']), key('ArrowDown', { shift: true }), { type: 'rowsChanged', rows: ['r1', 'r3'] }); assert.equal(view(r.s).range.single, true);
});

test('고른 칸이 없으면 키는 아무 일 없음 · 없는 줄 · 열 누름도 아무 일 없음', () => {
  const s = mk();
  for (const k of ['ArrowDown', 'Enter', 'F2', 'a', 'Delete', ' ', 'Escape', 'Tab']) assert.deepEqual(on(s, key(k)).fx, []);
  assert.equal(on(s, press('zz', 'grade')).s, s); assert.equal(on(s, press('r1', 'zz')).s, s);
});

// ── 열 너비 · 옮기기 · 고정 ──
test('열 너비: 끌어 바꿈(최소 너비 · 내용 맞춤 폭 밑으로는 안 줄고 상한 420에서 끊음)', () => {
  const s = mk();
  assert.deepEqual(on(s, { type: 'colResize', col: 'grade', w: 180.4 }).fx, [{ t: 'colWidth', col: 'grade', w: 180 }]);
  assert.equal(on(s, { type: 'colResize', col: 'grade', w: 180, drag: 7 }).fx[0].drag, 7, '한 번 끈 것의 이름');
  assert.equal(on(s, { type: 'colResize', col: 'name', w: 30 }).fx[0].w, 100);   /* 최소 열 너비 */
  assert.equal(on(s, { type: 'colResize', col: 'grade', w: 30 }).fx[0].w, 80);
  assert.equal(on(s, { type: 'colResize', col: 'grade', w: 90, fit: 133.2 }).fx[0].w, 134);   /* 줄일 때 하한 = 내용 맞춤 폭 */
  assert.equal(on(s, { type: 'colResize', col: 'memo', w: 999 }).fx[0].w, 420);
  assert.deepEqual(on(s, { type: 'colResize', col: 'grade', w: 120 }).fx, []);   /* 그대로면 신호 없음 */
  assert.equal(view(on(s, { type: 'colResize', col: 'grade', w: 200 }).s).cols[1].w, 200);
});

test('열 구분선 두 번 누르기(colAutoFit) = 내용에 맞춤 · 최소 열 너비보다 좁지 않게 · 상한에서 끊음', () => {
  const s = mk();
  assert.deepEqual(on(s, { type: 'colAutoFit', col: 'memo', fit: 151 }).fx, [{ t: 'colWidth', col: 'memo', w: 151 }]);
  assert.equal(on(s, { type: 'colAutoFit', col: 'name', fit: 40 }).fx[0].w, 100);
  assert.equal(on(s, { type: 'colAutoFit', col: 'memo', fit: 900 }).fx[0].w, 420);
});

test('열 옮기기: 끌어 순서 바꿈 · 고정된 열은 못 옮김 · 다른 열도 고정 구역 안으로 못 들어감', () => {
  const s = mk(['r1', 'memo']);
  let r = on(s, { type: 'colMove', col: 'memo', to: 1 });
  assert.deepEqual(r.fx, [{ t: 'colOrder', order: ['name', 'memo', 'grade', 'school', 'total'] }]);
  assert.deepEqual(at(r.s), ['r1', 'memo']); assert.deepEqual(view(r.s).anchor, { ri: 0, ci: 1 });   /* 고른 칸은 열 열쇠로 따라감 */
  assert.deepEqual(on(s, { type: 'colMove', col: 'name', to: 3 }).fx, []);
  assert.deepEqual(on(s, { type: 'colMove', col: 'memo', to: 0 }).fx[0].order, ['name', 'memo', 'grade', 'school', 'total']);
  assert.deepEqual(on(s, { type: 'colMove', col: 'grade', to: 99 }).fx[0].order, ['name', 'school', 'total', 'memo', 'grade']);
  assert.deepEqual(view(s).cols.map((c) => c.movable), [false, true, true, true, true]);
});

test('열 고정: 왼쪽부터 붙는 자리(left) · 여기까지 고정 · 고정 풀기 · 표 상자가 600보다 좁으면 잠시 풂', () => {
  const s = mk();
  let v = view(s); assert.deepEqual(v.cols.map((c) => [c.pinned, c.left, c.lastPinned]), [[true, 0, true], [false, null, false], [false, null, false], [false, null, false], [false, null, false]]);
  assert.equal(v.pinnedLayer, '층-고정');
  let r = on(s, { type: 'colPin', col: 'school' }); assert.deepEqual(r.fx, [{ t: 'colPin', cols: ['name', 'grade', 'school'] }]);
  v = view(r.s); assert.deepEqual(v.cols.slice(0, 3).map((c) => c.left), [0, 160, 280]); assert.equal(v.cols[2].lastPinned, true);
  const nar = view(on(r.s, { type: 'viewport', top: 0, left: 0, h: 500, w: 480 }).s); assert.equal(nar.pinnedOn, false);
  assert.deepEqual(on(on(r.s, { type: 'viewport', w: 480 }).s, { type: 'colMove', col: 'grade', to: 4 }).fx, []);   /* 잠시 풀려도 설정은 그대로 */
  r = on(r.s, { type: 'colPin', col: null }); assert.deepEqual(r.fx, [{ t: 'colPin', cols: [] }]); assert.equal(view(r.s).pinnedOn, false);
  const hid = [{ type: 'colPin', col: 'school' }, { type: 'colHide', col: 'school' }, { type: 'colPin', col: null }].reduce((x, ev) => on(x, ev).s, mk()); assert.equal(hid.cols.school.pinned, false);   /* 숨긴 열도 풂 */
  const mixed = init({ rows: ROWS, cols: [{ key: 'a' }, { key: 'b', pinned: true }] }); assert.deepEqual(view(mixed).cols.map((c) => c.key), ['b', 'a']);   /* 고정 열은 왼쪽에 모임 */
});

// ── 줄이 많을 때(나눠 그리기) · 굴리기 ──
test('보이는 줄: 40줄 미만이면 전부 · 이상이면 보이는 줄 ± 12줄 + 위아래 빈 칸 높이', () => {
  assert.deepEqual(rowWindow(39, 45, { top: 0, h: 450, hh: 41 }), { on: false, from: 0, to: 39, top: 0, bottom: 0 });
  assert.deepEqual(rowWindow(1000, 45, { top: 0, h: 450, hh: 41 }), { on: true, from: 0, to: 22, top: 0, bottom: 978 * 45 });
  assert.deepEqual(rowWindow(1000, 45, { top: 4541, h: 450, hh: 41 }), { on: true, from: 88, to: 122, top: 88 * 45, bottom: 878 * 45 });
  const many = Array.from({ length: 300 }, (x, i) => 'k' + i);
  const s = on(init({ rows: many, cols: COLS, rowH: 45 }), { type: 'viewport', top: 4541, left: 0, h: 450, w: 1200, hh: 41 }).s;
  assert.deepEqual(view(s).win.rows, { on: true, from: 88, to: 122, top: 3960, bottom: 178 * 45 });
  assert.equal(view(mk()).win.rows.on, false);
});

test('보이는 열: 12개를 넘을 때만 · 좌우 2칸 여유', () => {
  const W = Array(20).fill(100);
  assert.deepEqual(colWindow(W.slice(0, 12), { left: 0, w: 500 }), { on: false, a: 0, b: 12 });
  assert.deepEqual(colWindow(W, { left: 0, w: 500 }), { on: true, a: 0, b: 7 });
  assert.deepEqual(colWindow(W, { left: 850, w: 500 }), { on: true, a: 6, b: 16 });
});

test('굴리기 계산: 안 그린 줄로 굴리기(rowScroll)', () => {
  assert.equal(rowScroll(5, 45, { top: 0, h: 450, hh: 41 }), null);
  assert.equal(rowScroll(50, 45, { top: 0, h: 450, hh: 41 }), 41 + 50 * 45 + 45 - 450);
  assert.equal(rowScroll(2, 45, { top: 900, h: 450, hh: 41 }), 90);
});

test('[1-2] 한글 조합이 시작되면(compose) 덮어쓰기로 입력창 — 조합 중의 키는 키로 오지 않아 따로 받음', () => {
  const s = mk(['r1', 'grade']);
  assert.deepEqual(on(s, key('Process')).fx, []);
  assert.deepEqual(on(s, { type: 'compose' }).fx, [{ t: 'eat' }, { t: 'open', row: 'r1', col: 'grade', how: 'compose' }]);
  assert.deepEqual(on(mk(), { type: 'compose' }).fx, []);   /* 고른 칸이 없으면 아무 일 없음 */
  const ro = COLS.find((c) => c.ro);
  if (ro) assert.equal(pick(on(mk(['r1', ro.key]), { type: 'compose' }).fx, 'notice').row, 'r1');   /* 못 고치는 칸 = 이유 한 줄 */
});

test('Alt+글자 키는 글자로 받지 않음(틀 · 페이지 지름길 몫)', () => {
  const r = on(mk(['r1', 'grade']), key(']', { alt: true })); assert.deepEqual(r.fx, []); assert.equal(pick(r.fx, 'open'), undefined);
});

// ── 정렬 · 묶음(그룹화) · 열 숨기기 — 서버 저장소 docs/기준/화면/공통틀표-규칙.md 5(고르기 칸 정렬) · 보기-어긋남-261219.md 7 · 8장 · 결정 옵션-순서와-색-어디서나-같게.md ──
const VCOLS = [
  { key: 'name', kind: '글', pinned: true, lead: true, w: 160 },
  { key: 'step', kind: '고르기', group: true, w: 120 },
  { key: 'fee', kind: '금액', w: 120 },
  { key: 'day', kind: '날짜', group: true, w: 120 },
  { key: 'memo', kind: '글', group: true, w: 200 },
];
const VROWS = ['a', 'b', 'c', 'd', 'e', 'f'];
const VAL = {
  a: { name: '10반', step: '완료', fee: '90000', day: '2026.03.02', memo: '' },
  b: { name: '2반', step: '예정', fee: '1,200,000', day: '2026.11.20', memo: '나' },
  c: { name: '가람', step: '', fee: '', day: '2025.12.31', memo: '가' },
  d: { name: '나래', step: '취소', fee: '300000', day: '', memo: '' },
  e: { name: '다온', step: '예정', fee: '50000', day: '2026.03.01', memo: '다' },
  f: { name: '라온', step: '옛값', fee: '70000', day: '2026.01.05', memo: '' },
};
const vtext = (r, c) => VAL[r][c];
const INFO = { step: { opts: ['예정', '완료', '취소'] }, fee: { num: true }, day: { date: true } };
const arr = (o) => arrange(VROWS, Object.assign({ text: vtext, cols: INFO }, o));
const vm = (sel) => init({ rows: VROWS, cols: VCOLS, sel: sel ? { row: sel[0], col: sel[1] } : undefined });

test('정렬: 글자 = 자연 순서(2반 < 10반) · 내림은 거꾸로 · 정렬이 없으면 받은 차례 그대로', () => {
  assert.deepEqual(arr({}).rows, VROWS);
  assert.deepEqual(arr({ sort: [['name', 'asc']] }).rows, ['b', 'a', 'c', 'd', 'e', 'f']);
  assert.deepEqual(arr({ sort: [['name', 'desc']] }).rows, ['f', 'e', 'd', 'c', 'a', 'b']);
});
test('정렬: 빈 값은 오름 · 내림 모두 맨 아래 · 숫자 칸은 수로(쉼표 · 단위를 뗌) · 날짜 칸은 값으로', () => {
  assert.deepEqual(arr({ sort: [['fee', 'asc']] }).rows, ['e', 'f', 'a', 'd', 'b', 'c']);
  assert.deepEqual(arr({ sort: [['fee', 'desc']] }).rows, ['b', 'd', 'a', 'f', 'e', 'c']);
  assert.deepEqual(arr({ sort: [['day', 'asc']] }).rows, ['c', 'f', 'e', 'a', 'b', 'd']);
  assert.deepEqual(arr({ sort: [['memo', 'desc']] }).rows, ['e', 'b', 'c', 'a', 'd', 'f']);   /* 빈 값끼리는 받은 차례 */
});
test('정렬: 선택 칸은 가나다가 아니라 옵션 순번 · 목록에 없는 값은 맨 뒤 · 둘째 기준은 첫 기준이 같은 줄 안에서', () => {
  assert.deepEqual(arr({ sort: [['step', 'asc']] }).rows, ['b', 'e', 'a', 'd', 'f', 'c']);
  assert.deepEqual(arr({ sort: [['step', 'desc']] }).rows, ['f', 'd', 'a', 'b', 'e', 'c']);
  assert.deepEqual(arr({ sort: [['step', 'asc'], ['fee', 'asc']] }).rows, ['e', 'b', 'a', 'd', 'f', 'c']);
});
test('묶음: 옵션 순번대로 모으고 묶음 안은 정렬 차례 그대로 · heads = 묶음마다 첫 줄', () => {
  const r = arr({ group: ['step'] });
  assert.deepEqual(r.rows, ['b', 'e', 'a', 'd', 'f', 'c']);   /* 묶음 차례 = 옵션 순번 → 목록에 없는 값 → 빈 값(늘 맨 아래) */
  assert.deepEqual(r.heads, [['b', 'a', 'd', 'f', 'c']]);
  assert.deepEqual(arr({ group: ['step'], sort: [['fee', 'asc']] }).rows, ['e', 'b', 'a', 'd', 'f', 'c']);
  assert.deepEqual(arr({ group: ['memo'] }).rows, ['c', 'b', 'e', 'a', 'd', 'f']);   /* 글 칸도 빈 값 묶음은 맨 아래 */
  const E = { a: ['', '가'], b: ['예정', ''], c: ['예정', '가'], d: ['', ''] };   /* 2단계: 안쪽 빈 값은 바깥 묶음 안의 맨 아래 */
  assert.deepEqual(arrange(['a', 'b', 'c', 'd'], { group: ['step', 'memo'], cols: INFO, text: (x, k) => E[x][k === 'step' ? 0 : 1] }).rows, ['c', 'b', 'a', 'd']);
});
test('고친 줄은 그 줄을 고르는 동안 그 자리(keep) — 묶음이 있으면 바로 제자리로', () => {
  assert.deepEqual(arr({ sort: [['name', 'asc']], keep: { row: 'f', at: 0 } }).rows, ['f', 'b', 'a', 'c', 'd', 'e']);
  assert.deepEqual(arr({ sort: [['name', 'asc']], group: ['step'], keep: { row: 'f', at: 0 } }).rows, ['b', 'e', 'a', 'd', 'f', 'c']);
});
test('열 머리 정렬: 없음 → 오름 → 내림 → 없음 · 새로 건 열이 첫 기준 · 2단계까지 · 효과 view', () => {
  let r = on(vm(), { type: 'sortCol', col: 'name' });
  assert.deepEqual(r.fx, [{ t: 'view', sort: [['name', 'asc']], group: [], hidden: [] }]);
  r = on(r.s, { type: 'sortCol', col: 'fee' }); assert.deepEqual(r.s.sort, [['fee', 'asc'], ['name', 'asc']]);
  r = on(r.s, { type: 'sortCol', col: 'day' }); assert.deepEqual(r.s.sort, [['day', 'asc'], ['fee', 'asc']]);
  r = on(r.s, { type: 'sortCol', col: 'day' }); assert.deepEqual(r.s.sort, [['day', 'desc'], ['fee', 'asc']]);
  r = on(r.s, { type: 'sortCol', col: 'day' }); assert.deepEqual(r.s.sort, [['fee', 'asc']]);
  assert.deepEqual(on(r.s, { type: 'sortCol', col: 'none' }).fx, []);
  r = on(r.s, { type: 'sort', list: [['memo', 'desc'], ['memo', 'asc'], ['zz', 'asc'], ['name', 'x'], ['fee', 'asc']] });
  assert.deepEqual(r.s.sort, [['memo', 'desc'], ['name', 'asc']]);
});
test('묶음: 묶을 수 있는 열만 · 다시 고르면 풂 · 묶은 열이 맨 앞으로 · 풀면 제자리', () => {
  let r = on(vm(), { type: 'group', col: 'fee' }); assert.deepEqual(r.fx, []);   /* 선택 칸이 아님 */
  r = on(vm(['a', 'memo']), { type: 'group', col: 'step' });
  assert.deepEqual(r.s.order, ['step', 'name', 'fee', 'day', 'memo']); assert.deepEqual(r.s.all, ['name', 'step', 'fee', 'day', 'memo']);
  assert.deepEqual(pick(r.fx, 'view').group, ['step']); assert.deepEqual(at(r.s), ['a', 'memo']);
  const v = view(r.s); assert.deepEqual(v.cols.map((c) => c.pinned), [true, true, false, false, false]);   /* 고정 열이 있으면 묶은 열도 같이 붙음 */
  assert.equal(v.cols[0].movable, false); assert.equal(v.cols[1].lastPinned, true);
  assert.deepEqual(on(r.s, { type: 'colMove', col: 'step', to: 3 }).fx, []);   /* 묶은 열은 못 옮김 */
  assert.deepEqual(on(r.s, { type: 'colMove', col: 'memo', to: 0 }).s.order, ['step', 'name', 'memo', 'fee', 'day']);   /* 다른 열도 묶은 열 · 고정 열 앞으로 못 감 */
  r = on(r.s, { type: 'group', col: 'step' });   /* 묶은 열을 다시 고르면 풂 */ assert.deepEqual(r.s.order, ['name', 'step', 'fee', 'day', 'memo']);
});
test('묶음 표시: 묶은 열 칸은 묶음 첫 줄에만 값 · 보조창에 연 줄의 묶음만 줄마다 펼침 · 묶음 끝 줄', () => {
  let r = on(vm(), { type: 'group', col: 'step' });
  const A = arr({ group: ['step'] });
  r = on(r.s, { type: 'rowsChanged', rows: A.rows, heads: A.heads });
  let v = view(r.s); assert.deepEqual(v.group.start, [[0, 0, 2, 3, 4, 5]]); assert.deepEqual(v.group.open, [-1]); assert.equal(v.groupLine, '회색-3');
  assert.deepEqual(cellAt(v, 0, 0).g, { first: true, open: false, act: false, line: 'none' });
  assert.deepEqual(cellAt(v, 1, 0).g, { first: false, open: false, act: false, line: 'row' });
  assert.equal(cellAt(v, 1, 1).g, undefined);
  r = on(r.s, press('e', 'name')); v = view(r.s);   /* e = 첫 묶음의 둘째 줄 */
  assert.deepEqual(cellAt(v, 0, 0).g, { first: true, open: true, act: false, line: 'row' });
  assert.deepEqual(cellAt(v, 1, 0).g, { first: false, open: true, act: true, line: 'row' });
  assert.equal(cellAt(v, 2, 0).g.open, false);
  r = on(r.s, { type: 'asideClosed' }); assert.deepEqual(view(r.s).group.open, [-1]);
  r = on(r.s, { type: 'group', col: null }); r = on(r.s, { type: 'rowsChanged', rows: VROWS }); assert.equal(view(r.s).group, null);
});
test('열 숨기기: 이름 열 · 묶은 열은 못 숨김 · 숨긴 열은 키 이동 · 범위에서 빠짐 · 고른 칸의 열을 숨기면 고름이 풀림', () => {
  let r = on(vm(['a', 'fee']), { type: 'colHide', col: 'name' }); assert.deepEqual(r.fx, []);
  r = on(r.s, { type: 'colHide', col: 'day' });
  assert.deepEqual(r.s.order, ['name', 'step', 'fee', 'memo']); assert.deepEqual(pick(r.fx, 'view').hidden, ['day']); assert.deepEqual(at(r.s), ['a', 'fee']);
  r = on(r.s, key('ArrowRight')); assert.deepEqual(at(r.s), ['a', 'memo']);   /* 숨긴 day 를 건너뜀 */
  r = on(r.s, key('ArrowLeft')); r = on(r.s, { type: 'copy' }); assert.deepEqual(pick(r.fx, 'copy').cols, ['fee']);
  const m = init({ rows: VROWS, cols: VCOLS, sel: { row: 'a', col: 'fee' }, multiCol: true });
  let q = on(m, { type: 'colHide', col: 'day' }); q = on(q.s, { type: 'drag', from: { row: 'a', col: 'fee' }, to: { row: 'b', col: 'memo' } });
  assert.deepEqual(pick(on(q.s, key('Delete')).fx, 'clear').cols, ['fee', 'memo']);
  r = on(r.s, { type: 'colHide', col: 'fee' }); assert.equal(r.s.sel, null); assert.deepEqual(r.s.order, ['name', 'step', 'memo']);
  r = on(r.s, { type: 'colHide', col: 'fee', hide: false }); assert.deepEqual(r.s.order, ['name', 'step', 'fee', 'memo']);   /* 다시 보이면 제 차례 자리로 */
  r = on(r.s, { type: 'colMove', col: 'memo', to: 1 }); assert.deepEqual(r.s.order, ['name', 'memo', 'step', 'fee']); assert.deepEqual(r.s.all, ['name', 'memo', 'step', 'day', 'fee']);
});
test('모두 숨기기 · 모두 보이기: 모두 숨기기도 이름 열과 묶은 열은 남김', () => {
  let r = on(vm(), { type: 'group', col: 'step' }); r = on(r.s, { type: 'sortCol', col: 'fee' });
  r = on(r.s, { type: 'colHideAll' }); assert.deepEqual(r.s.order, ['step', 'name']); assert.deepEqual(pick(r.fx, 'view').hidden, ['fee', 'day', 'memo']);
  assert.deepEqual(on(r.s, { type: 'colHide', col: 'step' }).fx, []);
  assert.deepEqual(on(r.s, { type: 'colHideAll', hide: false }).s.order, ['step', 'name', 'fee', 'day', 'memo']);
});
test('열 머리 메뉴: 정렬 · 필터 · 여기까지 고정 · 이 열 숨기기 · 그룹화(선택 칸만) — 켜진 것 표시', () => {
  let s = vm();
  assert.deepEqual(headMenu(s, 'name'), [{ k: 'sort', label: '정렬', sub: '', on: false }, { k: 'pin', label: '고정 풀기', sub: '', on: true }, { k: 'hide', label: '이 열 숨기기', sub: '항상 표시', on: false, off: true }]);
  assert.deepEqual(headMenu(s, 'fee').map((x) => x.k), ['sort', 'pin', 'hide']); assert.equal(headMenu(s, 'fee')[1].label, '여기까지 고정');
  assert.deepEqual(headMenu(s, 'step')[3], { k: 'group', label: '그룹화', sub: '', on: false });
  { let f = init({ rows: ['a'], cols: [{ key: 'name', lead: true }, { key: 'fee', filter: 'num' }] }); assert.deepEqual(headMenu(f, 'fee')[1], { k: 'filter', label: '필터', sub: '', on: false }); f = on(f, { type: 'filter', value: { any: false, rules: [['fee', 'ge', '1']] } }).s; assert.equal(headMenu(f, 'fee')[1].sub, '적용 중'); }
  s = on(on(on(s, { type: 'sortCol', col: 'step' }).s, { type: 'sortCol', col: 'step' }).s, { type: 'group', col: 'step' }).s;
  const M = headMenu(s, 'step'); assert.equal(M[0].sub, '내림차순'); assert.equal(M[0].on, true); assert.equal(M[2].off, true); assert.deepEqual(M[3], { k: 'group', label: '그룹화', sub: '1단계', on: true });
  assert.deepEqual(headMenu(on(s, { type: 'colHide', col: 'fee' }).s, 'fee'), []);
});
// ── 그룹화 2단계 — 서버 저장소 결정 목록-그룹화-한-단계.md(표는 2단계까지) · 원본 tools/menus/parts/grid-lib.js 줄 세우기 · 줄 선 ──
const V2 = { p: ['예정', '가'], q: ['완료', '가'], r: ['예정', '나'], s: ['예정', '가'], t: ['완료', '가'], u: ['예정', '나'] };
const R2 = Object.keys(V2), t2 = (r, c) => (c === 'step' ? V2[r][0] : c === 'memo' ? V2[r][1] : r);
const arr2 = (o) => arrange(R2, Object.assign({ text: t2, cols: INFO }, o));
const vm2 = () => init({ rows: R2, cols: VCOLS });
test('2단계 묶음: 첫 기준 안에서 둘째 기준으로 모음 · heads[단계] = 그 단계 묶음 첫 줄(바깥이 바뀌면 안쪽도 바뀜) · 묶음 안은 정렬 차례', () => {
  const A = arr2({ group: ['step', 'memo'] });
  assert.deepEqual(A.rows, ['p', 's', 'r', 'u', 'q', 't']); assert.deepEqual(A.heads, [['p', 'q'], ['p', 'r', 'q']]);
  assert.deepEqual(arr2({ group: ['memo', 'step'] }).heads, [['p', 'r'], ['p', 'q', 'r']]);   /* 가: 예정 p s · 완료 q t / 나: 예정 r u */
  assert.deepEqual(arr2({ group: ['step', 'memo'], sort: [['name', 'desc']] }).rows, ['s', 'p', 'u', 'r', 't', 'q']);
});
test('2단계 묶음: 고른 순서대로 1 · 2단계 · 셋째는 알림 · 묶은 열 둘이 맨 앞 · 둘 다 못 숨김 · 못 옮김 · 첫 기준을 풀면 둘째가 첫째로', () => {
  let r = on(vm2(), { type: 'group', col: 'memo' }); r = on(r.s, { type: 'group', col: 'step' });
  assert.deepEqual(r.s.group, ['memo', 'step']); assert.deepEqual(r.s.order, ['memo', 'step', 'name', 'fee', 'day']); assert.deepEqual(pick(r.fx, 'view').group, ['memo', 'step']);
  const x = on(r.s, { type: 'group', col: 'day' }); assert.deepEqual(x.fx, [{ t: 'notice', text: '그룹화는 2단계까지입니다' }]); assert.equal(x.s, r.s);
  const v = view(r.s); assert.deepEqual(v.cols.map((c) => c.pinned), [true, true, true, false, false]); assert.deepEqual(v.cols.map((c) => c.movable), [false, false, false, true, true]);
  assert.deepEqual(on(r.s, { type: 'colHide', col: 'step' }).fx, []); assert.deepEqual(on(r.s, { type: 'colHide', col: 'memo' }).fx, []);
  assert.deepEqual(on(r.s, { type: 'colMove', col: 'step', to: 0 }).fx, []);
  assert.deepEqual(on(r.s, { type: 'colMove', col: 'day', to: 0 }).s.order, ['memo', 'step', 'name', 'day', 'fee']);
  assert.deepEqual(on(r.s, { type: 'colHideAll', hide: true }).s.order, ['memo', 'step', 'name']);
  assert.deepEqual(headMenu(r.s, 'memo')[3], { k: 'group', label: '그룹화', sub: '1단계', on: true }); assert.equal(headMenu(r.s, 'step')[3].sub, '2단계'); assert.equal(headMenu(r.s, 'step')[2].off, true);
  const nm = (k) => ({ step: '단계', memo: '메모' }[k]);
  assert.deepEqual(chips(r.s, nm), [{ k: 'group', col: 'memo', t: '그룹화 · 메모' }, { k: 'group', col: 'step', t: '그룹화 · 단계' }]);
  r = on(r.s, { type: 'group', col: 'memo' }); assert.deepEqual(r.s.group, ['step']); assert.deepEqual(r.s.order, ['step', 'name', 'fee', 'day', 'memo']); assert.equal(headMenu(r.s, 'step')[3].sub, '1단계');
  r = on(on(r.s, { type: 'group', col: 'day' }).s, { type: 'group', col: null }); assert.deepEqual(r.s.group, []); assert.deepEqual(r.s.order, ['name', 'step', 'fee', 'day', 'memo']);
});
test('2단계 묶음 표시: 단계마다 묶음 첫 줄에만 값 · 선은 바뀌는 단계의 열부터 · 보조창에 연 줄의 묶음만 단계마다 펼침', () => {
  let r = on(on(vm2(), { type: 'group', col: 'step' }).s, { type: 'group', col: 'memo' }); const A = arr2({ group: r.s.group });
  r = on(r.s, { type: 'rowsChanged', rows: A.rows, heads: A.heads });   /* p s | r u ‖ q t */
  let v = view(r.s); assert.deepEqual(v.group.start, [[0, 0, 0, 0, 4, 4], [0, 0, 2, 2, 4, 4]]); assert.deepEqual(v.group.open, [-1, -1]); assert.deepEqual([v.groupLine, v.groupOuterLine], ['회색-3', '회색-4']);
  const g = (ri, ci) => { const q = cellAt(v, ri, ci).g; return q && [q.first, q.open, q.act, q.line]; };
  assert.deepEqual([g(0, 0), g(0, 1)], [[true, false, false, 'none'], [true, false, false, 'none']]);
  assert.deepEqual([g(1, 0), g(1, 1)], [[false, false, false, 'none'], [false, false, false, 'row']]);   /* 안쪽 묶음이 바뀜: 첫 묶은 열은 선 없음 */
  assert.deepEqual([g(2, 0), g(2, 1)], [[false, false, false, 'none'], [true, false, false, 'none']]);
  assert.deepEqual([g(3, 0), g(3, 1)], [[false, false, false, 'row'], [false, false, false, 'row']]);   /* 바깥 묶음이 바뀜: 처음부터 */
  assert.deepEqual([g(4, 0), g(4, 1)], [[true, false, false, 'none'], [true, false, false, 'none']]); assert.equal(g(5, 0)[3], 'row'); assert.equal(g(0, 2), undefined);
  r = on(r.s, press('s', 'name')); v = view(r.s); assert.deepEqual(v.group.open, [0, 0]);   /* s = 예정 › 가 의 둘째 줄 */
  assert.deepEqual([g(0, 0), g(0, 1)], [[true, true, false, 'row'], [true, true, false, 'row']]);
  assert.deepEqual([g(1, 0), g(1, 1)], [[false, true, true, 'thin'], [false, true, true, 'row']]);
  assert.deepEqual([g(2, 0), g(2, 1)], [[false, true, false, 'row'], [true, false, false, 'row']]);   /* 바깥 묶음은 펼침 · 안쪽 '나' 묶음은 그대로 */
  assert.deepEqual([g(4, 0), g(4, 1)], [[true, false, false, 'none'], [true, false, false, 'none']]);
  r = on(r.s, press('r', 'name')); assert.equal(r.s.as.row, 'r'); assert.deepEqual(view(r.s).group.open, [0, 2]);
});
test('켜진 것 칩: 정렬 → 그룹화 → 숨김 차례 · 숨긴 열에 건 정렬은 (숨김)', () => {
  const nm = (k) => ({ name: '이름', step: '단계', fee: '수강료', day: '날짜', memo: '메모' }[k]);
  let s = vm(); assert.deepEqual(chips(s, nm), []);
  s = on(s, { type: 'sort', list: [['fee', 'desc'], ['name', 'asc']] }).s; s = on(s, { type: 'group', col: 'step' }).s;
  s = on(s, { type: 'colHide', col: 'fee' }).s; s = on(s, { type: 'colHide', col: 'memo' }).s;
  assert.deepEqual(chips(s, nm), [{ k: 'sort', t: '정렬 · 수강료 ↓ (숨김) › 이름 ↑' }, { k: 'group', col: 'step', t: '그룹화 · 단계' }, { k: 'hide', t: '숨김 열 2' }]);
});
test('정렬 · 묶음 뒤에도 키 이동 · 범위 · 채우기는 보이는 줄 차례대로', () => {
  let r = on(vm(['b', 'fee']), { type: 'sortCol', col: 'name' });
  r = on(r.s, { type: 'rowsChanged', rows: arr({ sort: r.s.sort }).rows });   /* b a c d e f */
  assert.deepEqual(at(r.s), ['b', 'fee']);
  r = on(r.s, key('ArrowDown')); assert.deepEqual(at(r.s), ['a', 'fee']);
  r = on(r.s, key('ArrowDown', { shift: true })); assert.deepEqual(pick(on(r.s, key('Delete')).fx, 'clear').rows, ['a', 'c']);
  r = on(r.s, { type: 'fillDrag', row: 'e' }); r = on(r.s, { type: 'fillDrop' });
  assert.deepEqual(pick(r.fx, 'fill').to.rows, ['d', 'e']); assert.deepEqual(pick(r.fx, 'fill').from.rows, ['a', 'c']);
  r = on(r.s, { type: 'group', col: 'step' }); const A = arr({ sort: r.s.sort, group: ['step'] });
  r = on(r.s, { type: 'rowsChanged', rows: A.rows, heads: A.heads });   /* b e a d c f */
  r = on(r.s, press('e', 'step')); r = on(r.s, key('ArrowUp')); assert.deepEqual(at(r.s), ['b', 'step']);
  r = on(r.s, key('ArrowLeft')); assert.deepEqual(at(r.s), ['b', 'step']);   /* 묶은 열이 맨 앞 */
});
test('줄이 지워짐(rowsChanged near): 고름은 옆 줄(다음 줄, 없으면 앞 줄)로 · 하나도 안 남으면 고름 없음', () => {
  let r = on(mk(['r3', 'grade']), { type: 'rowsChanged', rows: ['r1', 'r2', 'r4'], near: true }); assert.deepEqual(r.s.sel, { row: 'r4', col: 'grade' });
  r = on(mk(['r4', 'grade']), { type: 'rowsChanged', rows: ['r1', 'r2', 'r3'], near: true }); assert.deepEqual(r.s.sel, { row: 'r3', col: 'grade' });
  r = on(mk(['r3', 'grade']), { type: 'rowsChanged', rows: [], near: true }); assert.equal(r.s.sel, null);
  assert.deepEqual(ts(on(r.s, key('z', { ctrl: true })).fx), ['eat', 'undo']);   /* 고른 칸이 없어도 되돌리기 */
});
test('고르기만(pick): 보조창 신호 없음 · 고른 범위 안이면 범위 그대로 · 밖이면 그 칸 하나', () => {
  let r = on(mk(['r2', 'name']), { type: 'pick', row: 'r4', col: 'grade' }); assert.deepEqual(r.s.sel, { row: 'r4', col: 'grade' }); assert.ok(!ts(r.fx).includes('aside'));
  const s = run(mk(['r1', 'grade']), key('ArrowDown', { shift: true })).s;
  assert.deepEqual(view(on(s, { type: 'pick', row: 'r2', col: 'grade' }).s).range, view(s).range);
  assert.equal(view(on(s, { type: 'pick', row: 'r4', col: 'grade' }).s).range.single, true);
  assert.equal(on(s, { type: 'pick', row: 'zz', col: 'grade' }).s, s);
});
test('줄 열쇠가 바뀜(새 줄이 저장됨): 고른 칸 · 범위 · 입력 중인 자리가 그대로 이어짐', () => {
  const s0 = on(run(mk(['r1', 'grade']), key('F2')).s, { type: 'rowsChanged', rows: ['z1'].concat(mk().rows.slice(1)), was: { r1: 'z1' } }).s; assert.deepEqual(s0.sel, { row: 'z1', col: 'grade' }); assert.equal(on(s0, { type: 'closed', how: 'enter' }).s.sel.row, 'z1');
});
test('고른 칸이 없어도 Ctrl+V 는 붙여넣기 신호(줄이 없는 표)', () => { assert.deepEqual(on(mk(), { type: 'paste' }).fx.filter((f) => f.t === 'paste'), [{ t: 'paste', rows: [], cols: [] }]); });

test('처음에 숨긴 열 · 못 숨기는 열: 저장한 보기가 없으면 숨김 · 저장한 뒤 생긴 숨김 열도 숨김 · lock 은 늘 보임', () => {
  const s = init({ rows: ['a'], cols: [{ key: 'n', lead: true }, { key: 'x', hidden: true }, { key: 'y', lock: true }, { key: 'z' }] }), go = (v) => on(s, { type: 'viewLoad', value: v }).s.order;
  assert.deepEqual(s.order, ['n', 'y', 'z']); assert.deepEqual(go(null), ['n', 'y', 'z']); assert.deepEqual(go({ order: ['n', 'z'], hidden: ['y', 'z'] }), ['n', 'y']); assert.deepEqual(go({ order: ['n', 'x', 'y', 'z'], hidden: [] }), ['n', 'x', 'y', 'z']);
  assert.deepEqual(on(s, { type: 'colHide', col: 'y' }).s.order, ['n', 'y', 'z']);
});
test('정렬: 값이 여럿인 선택 칸도 옵션 순서(오름 · 내림 모두 가나다 아님 — 대표 261223)', () => {
  const V = { a: '가', b: '다, 나', c: '나', d: '', e: '모름' }, go = (dir) => arrange(Object.keys(V), { sort: [['k', dir]], text: (r) => V[r], cols: { k: { opts: ['다', '나', '가'] } } }).rows;
  assert.deepEqual(go('asc'), ['b', 'c', 'a', 'e', 'd']); assert.deepEqual(go('desc'), ['e', 'a', 'c', 'b', 'd']);
});

test('보조창 안의 표(leadAside): 보조창은 첫 열(이름)에서만 · 값 칸은 한 번에 입력 · 이어진 값 칸은 고르기만', () => {
  const s = init({ rows: ROWS, cols: COLS, leadAside: true, linkGo: true });
  assert.deepEqual(on(s, press('r1', 'name')).fx.filter((x) => x.t === 'aside'), [{ t: 'aside', row: 'r1', col: 'name' }]);
  const g = on(s, press('r1', 'grade'));
  assert.equal(g.fx.some((x) => x.t === 'aside'), false);
  assert.equal(g.fx.some((x) => x.t === 'open' || x.t === 'edit') || !!g.s.hold || !!g.s.ed, true);
  const k = on(s, press('r1', 'school'));
  assert.deepEqual(k.fx, []);
  assert.deepEqual(k.s.sel, { row: 'r1', col: 'school' });
});
