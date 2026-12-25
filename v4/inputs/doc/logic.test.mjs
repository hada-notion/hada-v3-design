// 공용 편집기 작동 층 시험 — node --test v4/inputs/doc/logic.test.mjs (브라우저 없이)
// 도면: 서버 저장소 docs/기준/화면/편집기-261219.md 3장(단축키 · 줄임) · 4장(마크다운) · 7장(채움 칸)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from './logic.mjs';
const K = (key, code, o = {}) => ({ key, code, ctrl: !!o.ctrl, shift: !!o.shift, alt: !!o.alt });
const chip = L.chipHtml;

test('줄임: 본문 줄 맨 앞 글자가 블록으로', () => {
  assert.equal(L.shortcut('# '), 'h1'); assert.equal(L.shortcut('## '), 'h2'); assert.equal(L.shortcut('- '), 'ul'); assert.equal(L.shortcut('* '), 'ul');
  assert.equal(L.shortcut('1. '), 'ol'); assert.equal(L.shortcut('1) '), 'ol'); assert.equal(L.shortcut('[] '), 'todo'); assert.equal(L.shortcut('[ ] '), 'todo');
  assert.equal(L.shortcut('> '), 'quote'); assert.equal(L.shortcut('---'), 'hr');
});
test('줄임: 줄 바꿈 없는 빈칸(nbsp)도 빈칸으로 · 다른 글은 그대로', () => {
  assert.equal(L.shortcut('#\u00a0'), 'h1'); assert.equal(L.shortcut('-\u00a0'), 'ul');
  for (const x of ['#', '# 제목', '2. ', '--', '-- ', 'a- ', '']) assert.equal(L.shortcut(x), null, x);
});
test("'/' · '{' 메뉴: 커서 앞 글에서 거를 글자를 찾음", () => {
  assert.equal(L.trigger('안녕 /', 'block'), ''); assert.equal(L.trigger('/제목', 'block'), '제목'); assert.equal(L.trigger('/a b', 'block'), null); assert.equal(L.trigger('글', 'block'), null);
  assert.equal(L.trigger('https://example.com/a', 'block'), null); assert.equal(L.trigger('보기 https:/', 'block'), null); assert.equal(L.trigger('https://example.com /', 'block'), '');
  assert.equal(L.trigger('{학생', 'fill'), '학생'); assert.equal(L.trigger('{a}', 'fill'), null); assert.equal(L.trigger('{a b', 'fill'), null); assert.equal(L.trigger('/1234567890123', 'block'), null);
});
test('블록 메뉴: 아홉 종류 · 한글 · 영어로 거름 · 칸 목록이 있으면 채움 칸 줄', () => {
  assert.deepEqual(L.menuItems('block', '', []).map((x) => x.k), ['p', 'h1', 'h2', 'ul', 'ol', 'todo', 'quote', 'call', 'hr']);
  assert.deepEqual(L.menuItems('block', '제목', []).map((x) => x.k), ['h1', 'h2']); assert.deepEqual(L.menuItems('block', 'quo', []).map((x) => x.k), ['quote']);
  assert.equal(L.menuItems('block', '', ['학생이름']).at(-1).k, '#fill'); assert.deepEqual(L.menuItems('block', '채움', ['학생이름']).map((x) => x.k), ['#fill']); assert.deepEqual(L.menuItems('block', '없는것', ['a']), []);
});
test('채움 칸 메뉴: 글자로 거름 · 받은 값이 있으면 옆에 보임', () => {
  const F = ['학생이름', '클래스', '안내월'];
  assert.deepEqual(L.menuItems('fill', '', F).map((x) => x.k), F); assert.deepEqual(L.menuItems('fill', '학생', F).map((x) => x.k), ['학생이름']);
  assert.equal(L.menuItems('fill', '클', F, { 클래스: '중2 수학 A반' })[0].s, '견본: 중2 수학 A반'); assert.equal(L.menuItems('fill', '클', F)[0].s, '');
});
test('메뉴 ↑↓: 끝에서 처음으로 돎', () => { assert.equal(L.menuStep(0, 3, 1), 1); assert.equal(L.menuStep(2, 3, 1), 0); assert.equal(L.menuStep(0, 3, -1), 2); assert.equal(L.menuStep(0, 0, 1), 0); });

test('단축키(쓰는 중): 굵게 · 기울임 · 밑줄 · 취소선 · 링크', () => {
  assert.deepEqual(L.keyCmd(K('b', 'KeyB', { ctrl: 1 })), { cmd: 'mark', mark: 'bold' }); assert.deepEqual(L.keyCmd(K('i', 'KeyI', { ctrl: 1 })), { cmd: 'mark', mark: 'italic' }); assert.deepEqual(L.keyCmd(K('u', 'KeyU', { ctrl: 1 })), { cmd: 'mark', mark: 'underline' });
  assert.deepEqual(L.keyCmd(K('S', 'KeyS', { ctrl: 1, shift: 1 })), { cmd: 'mark', mark: 'strikeThrough' }); assert.deepEqual(L.keyCmd(K('k', 'KeyK', { ctrl: 1 })), { cmd: 'link' });
  assert.deepEqual(L.keyCmd(K('ㅠ', 'KeyB', { ctrl: 1 })), { cmd: 'mark', mark: 'bold' }, '한글 자판에서도(code 로)');
  assert.equal(L.keyCmd(K('b', 'KeyB')), null);
});
test('단축키: Ctrl+Shift+0~8 = 블록 종류', () => {
  const want = { 0: 'p', 1: 'h1', 2: 'h2', 4: 'todo', 5: 'ul', 6: 'ol', 7: 'quote', 8: 'call' };
  for (const n in want) assert.deepEqual(L.keyCmd(K(n, 'Digit' + n, { ctrl: 1, shift: 1 })), { cmd: 'turn', t: want[n] });
  assert.equal(L.typeKey(K('1', 'Numpad1', { ctrl: 1, shift: 1 })), 'h1'); assert.equal(L.typeKey(K('9', 'Digit9', { ctrl: 1, shift: 1 })), null); assert.equal(L.typeKey(K('1', 'Digit1', { ctrl: 1 })), null); assert.equal(L.typeKey(K('1', 'Digit1', { ctrl: 1, shift: 1, alt: 1 })), null);
});
test('단축키: Esc 고름 · Ctrl+Shift+↑↓ 옮기기 · Ctrl+D 복제 · Ctrl+Enter 저장 · Ctrl+/ 안내 · Ctrl+A · Ctrl+Shift+H', () => {
  assert.deepEqual(L.keyCmd(K('Escape', 'Escape')), { cmd: 'select' });
  assert.deepEqual(L.keyCmd(K('ArrowUp', 'ArrowUp', { ctrl: 1, shift: 1 })), { cmd: 'move', d: -1 }); assert.deepEqual(L.keyCmd(K('ArrowDown', 'ArrowDown', { ctrl: 1, shift: 1 })), { cmd: 'move', d: 1 });
  assert.deepEqual(L.keyCmd(K('d', 'KeyD', { ctrl: 1 })), { cmd: 'dup' }); assert.deepEqual(L.keyCmd(K('Enter', 'Enter', { ctrl: 1 })), { cmd: 'submit' });
  assert.deepEqual(L.keyCmd(K('/', 'Slash', { ctrl: 1 })), { cmd: 'help' }); assert.deepEqual(L.keyCmd(K('a', 'KeyA', { ctrl: 1 })), { cmd: 'all' }); assert.deepEqual(L.keyCmd(K('H', 'KeyH', { ctrl: 1, shift: 1 })), { cmd: 'lastColor' });
  assert.deepEqual(L.keyCmd(K('Enter', 'Enter')), { cmd: 'enter' }); assert.equal(L.keyCmd(K('Enter', 'Enter', { shift: 1 })), null); assert.deepEqual(L.keyCmd(K('Backspace', 'Backspace')), { cmd: 'back' }); assert.equal(L.keyCmd(K('a', 'KeyA')), null);
});
test('단축키(블록을 고른 채): ↑↓ · Shift+↑↓ · Enter · Del · Ctrl+D · Ctrl+A · Ctrl+C/X · 종류 · 글자', () => {
  assert.deepEqual(L.selCmd(K('ArrowUp', 'ArrowUp')), { cmd: 'go', d: -1 }); assert.deepEqual(L.selCmd(K('ArrowDown', 'ArrowDown', { shift: 1 })), { cmd: 'extend', d: 1 }); assert.deepEqual(L.selCmd(K('ArrowDown', 'ArrowDown', { ctrl: 1, shift: 1 })), { cmd: 'move', d: 1 });
  assert.deepEqual(L.selCmd(K('Enter', 'Enter')), { cmd: 'edit' }); assert.deepEqual(L.selCmd(K('Delete', 'Delete')), { cmd: 'remove' }); assert.deepEqual(L.selCmd(K('Backspace', 'Backspace')), { cmd: 'remove' }); assert.deepEqual(L.selCmd(K('Escape', 'Escape')), { cmd: 'clear' });
  assert.deepEqual(L.selCmd(K('d', 'KeyD', { ctrl: 1 })), { cmd: 'dup' }); assert.deepEqual(L.selCmd(K('a', 'KeyA', { ctrl: 1 })), { cmd: 'all' }); assert.deepEqual(L.selCmd(K('c', 'KeyC', { ctrl: 1 })), { cmd: 'copy' }); assert.deepEqual(L.selCmd(K('x', 'KeyX', { ctrl: 1 })), { cmd: 'cut' });
  assert.deepEqual(L.selCmd(K('5', 'Digit5', { ctrl: 1, shift: 1 })), { cmd: 'turn', t: 'ul' }); assert.deepEqual(L.selCmd(K('가', 'KeyR')), { cmd: 'type' }); assert.equal(L.selCmd(K('Shift', 'ShiftLeft', { shift: 1 })), null);
});

// 옮기기 걸음을 목록에 적용해 보는 도우미(부품은 같은 걸음을 화면 블록에 적용)
const apply = (list, st) => { const a = list.slice(), x = a[st.from]; if (st.after != null) { a.splice(st.after + 1, 0, x); a.splice(st.from, 1); } else { a.splice(st.from, 1); a.splice(st.before, 0, x); } return a; };
test('블록 옮기기: 한 칸 위 · 아래 · 여러 블록 덩이 · 끝에서는 안 움직임', () => {
  const B = ['a', 'b', 'c', 'd'];
  assert.deepEqual(apply(B, L.moveStep(4, 2, 2, -1)), ['a', 'c', 'b', 'd']); assert.deepEqual(apply(B, L.moveStep(4, 1, 1, 1)), ['a', 'c', 'b', 'd']);
  assert.deepEqual(apply(B, L.moveStep(4, 1, 2, -1)), ['b', 'c', 'a', 'd']); assert.deepEqual(apply(B, L.moveStep(4, 1, 2, 1)), ['a', 'd', 'b', 'c']);
  assert.equal(L.moveStep(4, 0, 1, -1), null); assert.equal(L.moveStep(4, 2, 3, 1), null);
});
test('블록 고름: 범위 · 넘어가지 않음 · ↑↓ · Shift 넓히기 · 복제 · 지운 뒤', () => {
  assert.deepEqual(L.selSet(3, -1, 9), { a: 0, f: 2 }); assert.equal(L.selSet(0, 0, 0), null); assert.deepEqual(L.selRange(3, 1), { lo: 1, hi: 3 });
  assert.deepEqual(L.selGo(5, 1, 3, 1), { a: 4, f: 4 }); assert.deepEqual(L.selGo(5, 1, 3, -1), { a: 0, f: 0 }); assert.deepEqual(L.selGo(5, 0, 0, -1), { a: 0, f: 0 });
  assert.deepEqual(L.selExtend(5, 2, 2, 1), { a: 2, f: 3 }); assert.deepEqual(L.selExtend(5, 2, 4, 1), { a: 2, f: 4 });
  assert.deepEqual(L.dupSel(1, 2), { a: 3, f: 4 }); assert.equal(L.afterRemove(0), 0); assert.equal(L.afterRemove(3), 2);
});
test('블록 종류 바꾸기 · 번호 매김 · 끌어 놓을 자리', () => {
  assert.equal(L.turnTo('p', 'h1'), 'h1'); assert.equal(L.turnTo('hr', 'h1'), 'hr'); assert.equal(L.turnTo('p', 'hr'), 'p');
  assert.deepEqual(L.numbers(['ol', 'ol', 'p', 'ol', 'ul', 'ol', 'ol']), [1, 2, 0, 1, 0, 1, 2]);
  assert.equal(L.dropAt([10, 30, 50], 5), 0); assert.equal(L.dropAt([10, 30, 50], 31), 2); assert.equal(L.dropAt([10, 30, 50], 99), 3);
  assert.equal(L.dropMoves(1, 1), false); assert.equal(L.dropMoves(1, 2), false); assert.equal(L.dropMoves(1, 0), true); assert.equal(L.dropMoves(1, 3), true);
});
test('Enter · 줄 맨 앞 지우기 · 체크 칸 · 알림 상자 아이콘 누름', () => {
  for (const t of ['ul', 'ol', 'todo', 'quote', 'call']) assert.deepEqual(L.enterRule(t, true), { exit: true }, t);
  assert.deepEqual(L.enterRule('h1', false), { split: true }); assert.deepEqual(L.enterRule('h2', true), { split: true });
  assert.deepEqual(L.enterRule('ul', false), { next: 'ul' }); assert.deepEqual(L.enterRule('todo', false), { next: 'todo' }); assert.deepEqual(L.enterRule('quote', false), { next: 'p' }); assert.deepEqual(L.enterRule('p', true), { next: 'p' });
  assert.equal(L.backToText('ul', ''), true); assert.equal(L.backToText('p', ''), false); assert.equal(L.backToText('ul', '가'), false);
  assert.equal(L.todoHit(20), true); assert.equal(L.todoHit(27), false); assert.equal(L.callHit(30, 10, false), true); assert.equal(L.callHit(30, 10, true), false); assert.equal(L.callHit(10, 40, true), false);
});

test('채움 칸: 칩 글 · 글 안의 칩 찾기(한 번씩) · 미리 보기 값으로 그림', () => {
  const B = [{ t: 'p', h: chip('학생이름') + ' 학생 ' + chip('클래스') }, { t: 'ul', h: '<b>' + chip('학생이름') + '</b>' }, { t: 'hr' }];
  assert.deepEqual(L.chips(B), ['학생이름', '클래스']); assert.deepEqual(L.chips([]), []);
  assert.equal(L.previewHtml(B[0].h, { 학생이름: '하다솜' }), '<span class="fv">하다솜</span> 학생 <span class="fv">{클래스}</span>');
  assert.equal(L.previewHtml(chip('a'), { a: '<b>' }), '<span class="fv">&lt;b&gt;</span>');
});
test('마크다운 → 블록: 줄 머리 아홉 꼴', () => {
  const B = L.fromMd('# 큰\n## 중간\n### 작은\n- 점\n* 별\n1. 하나\n2) 둘\n[] 할 일\n[x] 끝\n> 인용\n> [!blue|] 알림\n---\n그냥 글');
  assert.deepEqual(B.map((b) => b.t), ['h1', 'h2', 'h2', 'ul', 'ul', 'ol', 'ol', 'todo', 'todo', 'quote', 'call', 'hr', 'p']);
  assert.equal(B[7].c, false); assert.equal(B[8].c, true); assert.equal(B[10].k, 'blue'); assert.equal(B[10].i, ''); assert.equal(B[10].h, '알림'); assert.deepEqual(L.fromMd(''), [{ t: 'p', h: '' }]);
});
test('마크다운 ↔ 블록: 굵게 · 기울임 · 밑줄 · 취소선 · 색 꼬리표가 오가도 남음', () => {
  const md = '# 제목\n**굵게** 와 <i>기울임</i> <u>밑줄</u> <s>취소</s>\n- <span data-fc="red">빨강</span> <span data-bc="yellow">노랑</span>\n[x] 끝\n> [!green|] 알림\n---\n1 < 2 & 3';
  assert.equal(L.toMd(L.fromMd(md)), md);
  assert.equal(L.fromMd('**굵게**')[0].h, '<b>굵게</b>'); assert.equal(L.fromMd('1 < 2')[0].h, '1 &lt; 2'); assert.equal(L.fromMd('<script>x</script>')[0].h, '&lt;script&gt;x&lt;/script&gt;', '모르는 꼬리표는 글자로');
});
test('마크다운 ↔ 채움 칸: {이름} 은 자리가 준 칸 이름만 칩으로 · 굵게 안의 칩도 그대로', () => {
  const F = ['학생이름', '클래스'];
  assert.equal(L.fromMd('{학생이름} 학생', F)[0].h, chip('학생이름') + ' 학생'); assert.equal(L.fromMd('{없는칸} {학생이름', F)[0].h, '{없는칸} {학생이름'); assert.equal(L.fromMd('{학생이름}')[0].h, '{학생이름}', '칸 목록이 없으면 글자 그대로');
  for (const md of ['**꼭 {학생이름}**이에요', '**{학생이름}**요', '<i><s>{클래스}</s></i>반']) assert.equal(L.toMd(L.fromMd(md, F)), md);
  assert.equal(L.fromMd('**{학생이름}**요', F)[0].h, '<b>' + chip('학생이름') + '</b>요');
});
test('붙여넣기: 한 줄 본문 = 안쪽 글 · 여러 줄 · 블록 줄 = 블록', () => {
  assert.deepEqual(L.pasteParts('그냥 **굵게**'), { inline: '그냥 <b>굵게</b>' }); assert.deepEqual(L.pasteParts('한 줄\n'), { inline: '한 줄' });
  assert.deepEqual(L.pasteParts('# 제목').blocks.map((b) => b.t), ['h1']); assert.deepEqual(L.pasteParts('# 제목\r\n- 하나\r\n- 둘\r\n').blocks.map((b) => b.t), ['h1', 'ul', 'ul']);
  assert.equal(L.pasteParts('{클래스}', ['클래스']).inline, chip('클래스'));
});
test('값 읽기 · 링크 주소 · 색 이름 · 안내 표', () => {
  assert.deepEqual(L.parseValue(''), [{ t: 'p', h: '' }]); assert.deepEqual(L.parseValue('[]'), [{ t: 'p', h: '' }]); assert.deepEqual(L.parseValue('{"a":1}'), [{ t: 'p', h: '' }]);
  assert.deepEqual(L.parseValue('그냥 <글>'), [{ t: 'p', h: '그냥 &lt;글&gt;' }]); assert.deepEqual(L.parseValue('[{"t":"h1","h":"가"}]'), [{ t: 'h1', h: '가' }]);
  assert.equal(L.linkOk('https://example.test'), true); assert.equal(L.linkOk('mailto:a@example.test'), true); assert.equal(L.linkOk('javascript:alert(1)'), false);
  assert.equal(L.colorOk('red'), true); assert.equal(L.colorOk('black'), false); assert.equal(L.blockName('todo'), '체크 목록');
  const keys = L.HELP.flatMap((g) => g[1].map((r) => r[1])).join(' '); for (const k of ['Ctrl+B', 'Ctrl+K', 'Ctrl+Shift+0', 'Esc', 'Ctrl+D', 'Ctrl+Enter', 'Ctrl+/']) assert.ok(keys.includes(k), k);
});
test('링크는 저장했다 열어도 남음 · 위험한 주소는 글자 그대로', () => {
  const h = '보기 <a href="https://example.test/a?b=1&amp;c=2" target="_blank" rel="noopener">안내문</a> 끝', md = L.toMd([{ t: 'p', h }]);
  assert.equal(md.trim(), '보기 [안내문](https://example.test/a?b=1&c=2) 끝'); assert.equal(L.toMd(L.fromMd(md)), md); assert.ok(/<a href="https:\/\/example\.test/.test(L.fromMd(md)[0].h));
  assert.ok(!/<a/.test(L.fromMd('[누름](javascript:alert(1))')[0].h));
});
test('꾸밈을 뺀 글(표 · 목록 · 캘린더): 기호와 색 꼬리표가 안 보임', () => {
  assert.equal(L.plain('# 제목\n- **굵게** 하나\n[ ] <span data-fc="blue">할 일</span>'), '제목\n굵게 하나\n할 일'); assert.equal(L.plain(''), ''); assert.equal(L.plain(null), ''); assert.equal(L.plain('그냥 글\n둘째 줄'), '그냥 글\n둘째 줄');
});
test('카드: 사진 · 파일 · 링크 카드는 한 줄로 저장했다 그대로 열림 · 올리는 중인 것은 저장 안 됨 · 한 줄 글에는 이름', () => {
  const id = '0f0e0d0c-0b0a-4908-8706-050403020100', B = [{ t: 'img', f: id, n: '칠판 [1].jpg' }, { t: 'file', f: id, n: '교안.hwp' }, { t: 'embed', u: 'https://example.test/a_(b)?x=1', n: '겨울 특강', d: '1월 | 안내', g: 'https://example.test/a.png' }, { t: 'embed', u: 'https://example.test/', n: '' }], md = L.toMd(B), back = L.fromMd(md);
  assert.deepEqual(back.map((b) => b.t), ['img', 'file', 'embed', 'embed']); assert.equal(back[0].f, id); assert.equal(back[0].n, '칠판 1 .jpg'); assert.equal(back[2].g, B[2].g); assert.equal(back[2].d, '1월 안내'); assert.equal(back[2].u, 'https://example.test/a_%28b%29?x=1'); assert.equal(L.toMd(back), md);
  assert.equal(L.toMd([{ t: 'img', n: 'a' }, { t: 'p', h: '글' }]), '글'); assert.equal(L.plain(md), '칠판 1 .jpg\n교안.hwp\n겨울 특강\n링크 카드'); assert.equal(L.fromMd('![x](javascript:alert(1))')[0].t, 'p'); assert.equal(L.fromMd('앞 ![x](https://example.test) 뒤')[0].t, 'p');
});
test('주소 하나만 적은 글 · 유튜브 주소 여러 꼴 · 넣기 메뉴는 서버와 이어졌을 때만', () => {
  assert.equal(L.onlyUrl(' https://example.test/a '), 'https://example.test/a'); assert.equal(L.onlyUrl('보기 https://example.test'), ''); assert.equal(L.onlyUrl('https://'), '');
  for (const u of ['https://www.youtube.com/watch?v=abcDEF12_-3&t=1m5s', 'https://youtu.be/abcDEF12_-3?t=65', 'https://m.youtube.com/shorts/abcDEF12_-3', 'https://www.youtube.com/live/abcDEF12_-3']) assert.equal((L.ytOf(u) || {}).id, 'abcDEF12_-3', u);
  assert.equal(L.ytOf('https://youtu.be/abcDEF12_-3?t=1m5s').at, 65); assert.equal(L.ytOf('https://example.test/watch?v=abcDEF12_-3'), null);
  assert.deepEqual(L.menuItems('block', '사진', [], null, true).map((x) => x.k), ['#img']); assert.equal(L.menuItems('block', '사진', []).length, 0); assert.equal(L.turnTo('img', 'p'), 'img');
});
