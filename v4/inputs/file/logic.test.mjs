// 파일 · 사진 입력기 작동 시험 — 브라우저 없이 돈다.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { init, on, view, files, sizeText, iconOf, sift } from './logic.mjs';

const run = (s, ...evs) => { let fx = []; for (const ev of evs) { const r = on(s, ev); s = r.s; fx = r.fx; } return { s, fx }; };
const F = (name, size, type) => ({ name, size: size || 1024, type: type || '' });
const PDF = F('재학증명서.pdf', 120000, 'application/pdf'), PNG = F('증명사진.png', 300000, 'image/png');

test('올라와 있는 값은 줄로 보임(이름 · 크기 · 아이콘)', () => {
  const V = view(init({ v: [{ n: '재학증명서.pdf', s: 120000 }, { n: '성적표.xlsx', s: 2 * 1048576 }] }));
  assert.deepEqual(V.rows.map((r) => [r.t, r.size, r.icon, r.upOn]), [['재학증명서.pdf', '117KB', 'file-text', false], ['성적표.xlsx', '2MB', 'file-text', false]]);
  assert.equal(V.drop.text, '끌어다 놓거나 눌러서 고르기');
  assert.equal(view(init({})).empty, true);
});

test('끌어다 놓기 = 올리는 중 줄이 생기고 올리기는 효과로 맡김', () => {
  const { s, fx } = run(init({ many: true }), { type: 'dragover' }, { type: 'drop', files: [PDF, PNG] });
  assert.equal(fx.length, 1);
  assert.deepEqual([fx[0].t, fx[0].files, fx[0].ids, fx[0].photo], ['upload', [PDF, PNG], ['f1', 'f2'], false]);
  assert.deepEqual(view(s).rows.map((r) => [r.t, r.upOn, r.up]), [['재학증명서.pdf', true, 0], ['증명사진.png', true, 0]]);
  assert.equal(view(s).drop.over, false);
});

test('고르기 = 자리를 누르거나 Enter · Space면 고르기 창을 열라는 효과, 고른 파일은 끌어 놓기와 같은 길', () => {
  const s0 = init({ accept: ['pdf', 'hwp'], many: true });
  const want = [{ t: 'browse', accept: ['pdf', 'hwp'], multiple: true }];
  assert.deepEqual(run(s0, { type: 'open' }).fx, want);
  assert.deepEqual(run(s0, { type: 'key', key: 'Enter' }).fx, want);
  assert.deepEqual(run(s0, { type: 'key', key: ' ' }).fx, want);
  assert.deepEqual(run(s0, { type: 'key', key: 'a' }).fx, []);
  assert.equal(run(s0, { type: 'choose', files: [PDF] }).fx[0].t, 'upload');
});

test('붙여넣기 = 끌어 놓기와 같은 길', () => {
  const { s, fx } = run(init({ kind: '사진' }), { type: 'paste', files: [PNG] });
  assert.deepEqual([fx[0].t, fx[0].photo, fx[0].shrink], ['upload', true, { max: 800 }]);
  assert.equal(view(s).pic.busy, true);
  assert.deepEqual(run(init({ kind: '사진', square: true }), { type: 'paste', files: [PNG] }).fx[0].shrink, { square: 96 });
});

test('끌고 있는 동안 자리 표시가 켜지고 나가면 꺼짐', () => {
  const a = run(init({}), { type: 'dragover' });
  assert.deepEqual([view(a.s).drop.over, view(a.s).drop.bg], [true, '강조-연한바탕']);
  assert.equal(view(run(a.s, { type: 'dragleave' }).s).drop.over, false);
});

test('꼴 · 크기가 안 맞는 파일은 빼고 개수를 알림', () => {
  const a = run(init({ accept: ['pdf'], many: true, maxMB: 1 }), { type: 'drop', files: [PDF, PNG, F('큰 파일.pdf', 3 * 1048576)] });
  assert.deepEqual(a.fx[0], { t: 'notice', text: '꼴이나 크기가 맞지 않는 파일 2개는 올리지 않았습니다' });
  assert.deepEqual(a.fx[1].files, [PDF]);
  const b = run(init({ kind: '사진' }), { type: 'drop', files: [PDF] });
  assert.deepEqual(b.fx, [{ t: 'notice', text: '그림 파일이 아니거나 너무 큰 파일 1개는 올리지 않았습니다' }]);
  assert.equal(view(b.s).empty, true);
});

test('여럿이 아닌 칸은 첫 파일 하나만 받음', () => {
  const { fx } = run(init({}), { type: 'drop', files: [PDF, F('둘째.pdf')] });
  assert.equal(fx[0].t, 'notice');
  assert.deepEqual(fx[1].files, [PDF]);
});

test('올리는 중 = 진행 값이 줄에 보임(0~100)', () => {
  const a = run(init({}), { type: 'drop', files: [PDF] }, { type: 'progress', id: 'f1', pct: 40 });
  assert.equal(view(a.s).rows[0].up, 40);
  assert.equal(view(run(a.s, { type: 'progress', id: 'f1', pct: 400 }).s).rows[0].up, 100);
});

test('올린 뒤 = 줄로 보이고 바로 저장(여럿이면 올라온 줄만)', () => {
  const a = run(init({ v: [{ n: '기존.pdf', s: 10 }], many: true }), { type: 'drop', files: [PDF, PNG] }, { type: 'uploaded', id: 'f2', file: { url: '/files/1' } });
  assert.deepEqual(a.fx, [{ t: 'save', v: [{ n: '기존.pdf', s: 10 }, { n: '재학증명서.pdf', s: 120000, url: '/files/1' }] }]);
  assert.deepEqual(view(a.s).rows.map((r) => r.upOn), [false, false, true]);
});

test('하나만 받는 칸: 새로 올리면 앞서 있던 줄을 바꿔 넣음', () => {
  const a = run(init({ v: '기존.pdf' }), { type: 'drop', files: [PDF] });
  assert.equal(view(a.s).rows.length, 2);
  const b = run(a.s, { type: 'uploaded', id: 'f2' });
  assert.deepEqual(b.fx, [{ t: 'save', v: [{ n: '재학증명서.pdf', s: 120000 }] }]);
  assert.deepEqual(view(b.s).rows.map((r) => r.t), ['재학증명서.pdf']);
});

test('사진: 올린 뒤 저장 값 = 그림 주소, 그림이 없으면 이름 첫 글자', () => {
  const s0 = init({ kind: '사진', name: '김하나' });
  assert.deepEqual([view(s0).pic.has, view(s0).pic.ini], [false, '김']);
  const a = run(s0, { type: 'choose', files: [PNG] }, { type: 'uploaded', id: 'f1', file: { src: 'data:image/jpeg;base64,AAAA' } });
  assert.deepEqual(a.fx, [{ t: 'save', v: 'data:image/jpeg;base64,AAAA' }]);
  assert.deepEqual([view(a.s).pic.has, view(a.s).pic.src, view(a.s).pic.busy], [true, 'data:image/jpeg;base64,AAAA', false]);
});

test('× = 줄을 빼고 바로 저장', () => {
  const a = run(init({ v: [{ n: '가.pdf', s: 1 }, { n: '나.pdf', s: 2 }], many: true }), { type: 'remove', id: 'f0' });
  assert.deepEqual(a.fx, [{ t: 'save', v: [{ n: '나.pdf', s: 2 }] }]);
  assert.deepEqual(view(a.s).rows.map((r) => r.t), ['나.pdf']);
  const p = run(init({ kind: '사진', v: '/img/1.jpg' }), { type: 'remove', id: 'f0' });
  assert.deepEqual(p.fx, [{ t: 'save', v: '' }]);
});

test('올리는 중인 줄의 × = 올리기만 멈춤(저장 없음), 뒤늦게 온 완료는 버림', () => {
  const a = run(init({}), { type: 'drop', files: [PDF] }, { type: 'remove', id: 'f1' });
  assert.deepEqual(a.fx, [{ t: 'cancelUpload', id: 'f1' }]);
  assert.deepEqual(run(a.s, { type: 'uploaded', id: 'f1' }).fx, []);
});

test('올리지 못함 = 줄을 빼고 알림', () => {
  const a = run(init({}), { type: 'drop', files: [PDF] }, { type: 'failed', id: 'f1' });
  assert.deepEqual(a.fx, [{ t: 'notice', text: '재학증명서.pdf 파일을 올리지 못했습니다' }]);
  assert.equal(view(a.s).empty, true);
});

test('값 풀이 · 크기 글 · 아이콘 · 거르기', () => {
  assert.deepEqual(files('가.pdf, 나.hwp').map((f) => [f.n, f.ext]), [['가.pdf', 'pdf'], ['나.hwp', 'hwp']]);
  assert.deepEqual(files([{ name: '다.PNG', size: 5 }]).map((f) => [f.n, f.ext, f.s]), [['다.PNG', 'png', 5]]);
  assert.deepEqual([sizeText(0), sizeText(500), sizeText(12 * 1024), sizeText(1.44 * 1048576)], ['', '1KB', '12KB', '1.4MB']);
  assert.deepEqual([iconOf('jpg'), iconOf('hwp'), iconOf('zip')], ['image', 'file-text', 'file']);
  assert.deepEqual(sift([PNG, PDF], { accept: 'image/*', many: true }), [[PNG], 1]);
});

test('view는 색을 값 이름으로만 냄', () => {
  const V = view(run(init({ v: '가.pdf' }), { type: 'drop', files: [PDF] }).s);
  assert.equal(/#[0-9a-fA-F]{3,6}\b|\dpx/.test(JSON.stringify(V)), false);
});
