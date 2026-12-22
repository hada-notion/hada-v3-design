// 공용 편집기 — 부품을 브라우저로 눌러 보는 시험. 돌리기: node v4/inputs/doc/doc.browser.mjs
// 시험 쪽(keys/demo.html)을 v4 폴더 뿌리로 열어 자리별 겉 · 줄임 · 블록 메뉴 · 단축키 · 블록 고름 · 마크다운 붙여넣기 · 채움 칸 · 미리 보기를 확인한다.
// 도면: 서버 저장소 docs/기준/화면/편집기-261219.md 3장 · 4장 · 6장 · 단축키.md 5장
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url), HERE = path.dirname(fileURLToPath(import.meta.url)), V4 = path.resolve(HERE, '../..');
const fs = require('node:fs');
const { chromium } = require('playwright');
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };

const t0 = Date.now(), browser = await chromium.launch(), results = [];
const fresh = async () => {
  const page = await browser.newPage({ viewport: { width: 1000, height: 900 } });
  await page.route('http://v4.test/**', (route) => { const rel = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/+/, ''), f = path.join(V4, rel);
    if (/(^|\/)\.\.(\/|$)/.test(rel) || !fs.existsSync(f)) return route.fulfill({ status: 404, body: '' }); route.fulfill({ status: 200, contentType: TYPE[path.extname(rel)] || 'text/plain', body: fs.readFileSync(f, 'utf8') }); });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto('http://v4.test/inputs/doc/keys/demo.html'); await page.waitForFunction(() => window.LOG && window.LOG.sent && document.getElementById('sent')._ready);
  page.errs = errs; return page;
};
// 편집기 하나를 들여다보는 도우미
const H = (page, id) => {
  const inEl = (fn, arg) => page.evaluate(([i, f, a]) => new Function('el', 'a', 'return (' + f + ')(el, a)')(document.getElementById(i), a), [id, fn.toString(), arg]);
  const ed = page.locator('#' + id + ' .ed');
  return {
    ed, inEl, key: (k) => page.keyboard.press(k), type: (t) => page.keyboard.type(t),
    blocks: () => inEl((el) => { el.flush(); return el.value; }),
    types: () => inEl((el) => [...el.shadowRoot.querySelector('.ed').children].map((x) => x.dataset.t)),
    texts: () => inEl((el) => [...el.shadowRoot.querySelector('.ed').children].map((x) => x.textContent)),
    picked: () => inEl((el) => [...el.shadowRoot.querySelector('.ed').children].map((x) => (x.dataset.bs === '1' ? 1 : 0)).join('')),
    pop: () => inEl((el) => { const p = el.shadowRoot.querySelector('.pop'); return p ? p.dataset.kind : ''; }),
    items: () => inEl((el) => [...el.shadowRoot.querySelectorAll('.pop.menu button')].map((b) => b.querySelector('span').firstChild.nodeValue)),
    log: () => page.evaluate((i) => window.LOG[i], id),
    out: () => page.locator('#o-' + id).textContent(),
    set: (v) => inEl((el, v) => { el.value = v; }, v),
    endOf: (i) => inEl((el, i) => { el._caret(el.shadowRoot.querySelector('.ed').children[i], true); }, i),
    selectBlockText: (i) => inEl((el, i) => { const b = el.shadowRoot.querySelector('.ed').children[i], s = el.shadowRoot.getSelection ? el.shadowRoot.getSelection() : getSelection(), r = document.createRange(); r.selectNodeContents(b); s.removeAllRanges(); s.addRange(r); el.shadowRoot.querySelector('.ed').focus(); }, i),
    paste: (t) => inEl((el, t) => { const dt = new DataTransfer(); dt.setData('text/plain', t); el.shadowRoot.querySelector('.ed').dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }, t),
  };
};
const T = async (name, fn) => { const page = await fresh(); try { await fn(page); assert.deepEqual(page.errs, [], '쪽 오류'); results.push(['○', name]); } catch (e) { results.push(['✗', name + ' — ' + String(e.message).split('\n').slice(0, 6).join(' / ')]); } await page.close(); };
const P = (bs) => bs.map((b) => b.t + (b.h ? ':' + b.h : '')).join('|');

await T('자리별 겉 네 꼴: 피드 · 보조창 · 모바일 = 위 줄 없음, 개별 페이지 = 위 줄 + 미리 보기 단추, 폭 720 · 380 · 780 · 360', async (page) => {
  const look = (id) => page.evaluate((i) => { const el = document.getElementById(i), sr = el.shadowRoot; return { bar: getComputedStyle(sr.querySelector('.bar')).display, w: el.parentNode.getBoundingClientRect().width, pad: getComputedStyle(sr.querySelector('.ed')).paddingLeft, pv: !!sr.querySelector('[data-pv]'), edit: sr.querySelector('.ed').contentEditable }; }, id);
  assert.deepEqual(await look('feed'), { bar: 'none', w: 720, pad: '0px', pv: false, edit: 'true' }); assert.deepEqual(await look('aside'), { bar: 'none', w: 380, pad: '12px', pv: false, edit: 'true' });
  assert.deepEqual(await look('page'), { bar: 'flex', w: 780, pad: '12px', pv: true, edit: 'true' }); assert.deepEqual(await look('phone'), { bar: 'none', w: 360, pad: '0px', pv: false, edit: 'true' });
  assert.equal((await look('sent')).edit, 'false', '읽기 전용');
  const svg = await page.evaluate(() => document.getElementById('aside').shadowRoot.querySelectorAll('.grip svg path').length); assert.equal(svg, 1, '손잡이 아이콘은 아이콘 부품이 그림');
});
await T("줄임: '# ' · '## ' · '- ' · '1. ' · '[] ' · '> ' · '---' 가 블록으로 · 빈 목록 줄 Enter = 목록 끝 · 인용 Enter = 본문 · 줄 맨 앞 지우기 = 본문", async (page) => {
  const h = H(page, 'feed'); await h.ed.click();
  await h.type('# 큰 제목'); await h.key('Enter'); await h.type('## 중간'); await h.key('Enter'); await h.type('- 하나'); await h.key('Enter'); await h.type('둘'); await h.key('Enter'); await h.key('Enter');
  await h.type('1. 첫째'); await h.key('Enter'); await h.type('둘째'); await h.key('Enter'); await h.key('Enter'); await h.type('[] 할 일'); await h.key('Enter'); await h.key('Enter'); await h.type('> 인용'); await h.key('Enter'); await h.type('---'); await h.type('끝');
  assert.equal(P(await h.blocks()), 'h1:큰 제목|h2:중간|ul:하나|ul:둘|ol:첫째|ol:둘째|todo:할 일|quote:인용|hr|p:끝');
  assert.deepEqual(await h.inEl((el) => [...el.shadowRoot.querySelectorAll('.ed li[data-t="ol"]')].map((x) => x.dataset.n)), ['1', '2'], '번호');
  await h.endOf(2); await h.key('Home'); await h.key('Backspace'); assert.equal((await h.types())[2], 'p');
});
await T("'/' 블록 메뉴: 아홉 줄 · 글자로 거름 · ↑↓ · Enter 로 바꿈 · Esc 닫음", async (page) => {
  const h = H(page, 'feed'); await h.ed.click(); await h.type('/');
  assert.equal(await h.pop(), 'block'); assert.deepEqual(await h.items(), ['본문', '제목 1', '제목 2', '글머리 목록', '번호 목록', '체크 목록', '인용', '알림 상자', '구분선']);
  await h.type('제목'); assert.deepEqual(await h.items(), ['제목 1', '제목 2']); await h.key('ArrowDown'); await h.key('Enter');
  assert.equal(await h.pop(), ''); assert.deepEqual(await h.types(), ['h2']); assert.deepEqual(await h.texts(), [''], "'/제목' 글자는 지워짐");
  await h.type('가 /'); assert.equal(await h.pop(), 'block'); await h.key('Escape'); assert.equal(await h.pop(), ''); await h.type('quo'); assert.equal(await h.pop(), 'block', '영어로도 거름'); assert.deepEqual(await h.items(), ['인용']);
});
await T('Ctrl+B · I · U · Ctrl+Shift+S: 고른 글자에 굵게 · 기울임 · 밑줄 · 취소선 · 글자를 고르면 서식 막대', async (page) => {
  const h = H(page, 'feed'); await h.ed.click(); await h.type('가나다'); await h.key('Shift+Home');
  await page.waitForFunction(() => document.getElementById('feed').shadowRoot.querySelector('.pop.fmt')); assert.equal(await h.pop(), 'fmt');
  await h.key('Control+b'); assert.equal(P(await h.blocks()), 'p:<b>가나다</b>'); await h.key('Control+b'); await h.key('Control+i'); assert.equal(P(await h.blocks()), 'p:<i>가나다</i>');
  await h.key('Control+i'); await h.key('Control+u'); assert.equal(P(await h.blocks()), 'p:<u>가나다</u>'); await h.key('Control+u'); await h.key('Control+Shift+S'); assert.equal(P(await h.blocks()), 'p:<s>가나다</s>');
  await page.locator('#feed .fmt [data-c="bold"]').click(); assert.match(P(await h.blocks()), /^p:<(b><s|s><b)>가나다</, '서식 막대 단추');
});
await T('Ctrl+K 링크: 서식 막대 아래 주소 칸 · Enter 걸기(https:// 붙임) · 빈 칸 = 풀기 · Esc 그만', async (page) => {
  const h = H(page, 'feed'); await h.ed.click(); await h.type('학원 누리집'); await h.key('Shift+Home'); await h.key('Control+k');
  const inp = page.locator('#feed .fmt .lk input'); await inp.waitFor({ state: 'visible' }); assert.equal(await page.evaluate(() => document.getElementById('feed').shadowRoot.activeElement.tagName), 'INPUT');
  await h.type('example.test/a'); await h.key('Enter'); assert.equal(P(await h.blocks()), 'p:<a href="https://example.test/a" target="_blank" rel="noopener">학원 누리집</a>');
  await h.selectBlockText(0); await h.key('Control+k'); assert.equal(await inp.inputValue(), 'https://example.test/a', '걸린 주소가 보임'); await h.key('Escape'); assert.equal(await inp.isVisible(), false); assert.match(P(await h.blocks()), /<a href/);
  await h.key('Control+k'); await inp.fill(''); await h.key('Enter'); assert.equal(P(await h.blocks()), 'p:학원 누리집', '빈 칸 = 풀기');
});
await T('글자색 · 배경색: 색 판에서 고름 · Ctrl+Shift+H = 마지막 색 다시', async (page) => {
  const h = H(page, 'feed'); await h.set([{ t: 'p', h: '빨강 글' }, { t: 'p', h: '둘째 줄' }]); await h.selectBlockText(0);
  await page.locator('#feed .fmt [data-c="color"]').click(); await page.locator('#feed .fmt [data-fc="red"]').click(); await page.locator('#feed .fmt [data-bc="yellow"]').click();
  assert.equal((await h.blocks())[0].h, '<span data-fc="red" data-bc="yellow">빨강 글</span>');
  await h.selectBlockText(1); await h.key('Control+Shift+H'); assert.equal((await h.blocks())[1].h, '<span data-bc="yellow">둘째 줄</span>');
});
await T('Ctrl+Shift+0–8: 블록 종류(본문 · 제목 1 · 제목 2 · 체크 · 글머리 · 번호 · 인용 · 알림 상자)', async (page) => {
  const h = H(page, 'feed'); await h.ed.click(); await h.type('글');
  for (const [n, t] of [[1, 'h1'], [2, 'h2'], [4, 'todo'], [5, 'ul'], [6, 'ol'], [7, 'quote'], [8, 'call'], [0, 'p']]) { await h.key('Control+Shift+Digit' + n); assert.deepEqual(await h.types(), [t], 'Ctrl+Shift+' + n); }
  assert.deepEqual(await h.texts(), ['글']);
});
await T('Esc 블록 고름: ↑↓ 다른 블록 · Shift+↓ 여러 블록 · Enter 다시 쓰기(끝에 이어 씀) · Del 지우기 · 고른 채 종류 바꾸기', async (page) => {
  const h = H(page, 'aside'); await h.endOf(1); await h.key('Escape'); assert.equal(await h.picked(), '010000');
  await h.key('ArrowDown'); assert.equal(await h.picked(), '001000'); await h.key('Shift+ArrowDown'); assert.equal(await h.picked(), '001100'); await h.key('ArrowUp'); assert.equal(await h.picked(), '010000');
  await h.key('Control+Shift+Digit7'); assert.equal((await h.types())[1], 'quote'); assert.equal(await h.picked(), '010000');
  await h.key('Enter'); assert.equal(await h.picked(), '000000'); await h.type(' 끝'); assert.match((await h.texts())[1], /배웠습니다\. 끝$/);
  await h.key('Escape'); await h.key('Delete'); assert.equal((await h.types()).length, 5); assert.equal(await h.picked(), '10000');
  await h.key('Escape'); assert.equal(await h.picked(), '00000', 'Esc 한 번 더 = 고름 풂');
});
await T('Ctrl+Shift+↑↓ 옮기기(쓰는 중 · 고른 채) · Ctrl+D 복제(쓰는 중 · 고른 채)', async (page) => {
  const h = H(page, 'aside'), first = async () => (await h.texts()).map((x) => x.slice(0, 2)).join(',');
  assert.equal(await first(), '오늘,일차,거리,농도,오답,워크'); await h.endOf(2);
  await h.key('Control+Shift+ArrowUp'); assert.equal(await first(), '오늘,거리,일차,농도,오답,워크'); await h.type('!'); assert.match((await h.texts())[1], /풀이!$/, '옮긴 뒤에도 커서가 그 블록에');
  await h.key('Control+Shift+ArrowDown'); await h.key('Control+Shift+ArrowDown'); assert.equal(await first(), '오늘,일차,농도,거리,오답,워크');
  await h.key('Control+d'); assert.equal(await first(), '오늘,일차,농도,거리,거리,오답,워크');
  await h.key('Escape'); await h.key('Shift+ArrowUp'); assert.equal(await h.picked(), '0001100'); await h.key('Control+Shift+ArrowUp'); assert.equal(await first(), '오늘,일차,거리,거리,농도,오답,워크'); assert.equal(await h.picked(), '0011000');
  await h.key('Control+d'); assert.equal((await h.types()).length, 9); assert.equal(await h.picked(), '000011000', '사본을 고름');
  await h.key('Control+a'); assert.equal(await h.picked(), '111111111');
});
await T('Ctrl+Enter = doc-submit 사건(저장 · 게시는 자리가) · 쓰다 멈추면 doc-change + 저장됨', async (page) => {
  const h = H(page, 'page'); await h.endOf(1); await h.type(' 추가'); assert.equal(await page.locator('#page .saved').textContent(), '작성 중…');
  await page.waitForFunction(() => window.LOG.page.includes('doc-change')); assert.equal(await page.locator('#page .saved').textContent(), '저장됨');
  await h.type(' 더'); await h.key('Control+Enter'); assert.deepEqual(await h.log(), ['doc-change', 'doc-change', 'doc-submit'], '기다리던 바뀜을 먼저 알리고 submit'); assert.match(await h.out(), /^doc-submit · 채움 칸 5개\n# \{안내월\} 가정통신문/);
});
await T('Ctrl+/ 단축키 안내 창: 열림 · 다시 누르면 닫힘 · Esc 닫힘 · 블록을 고른 채로도', async (page) => {
  const h = H(page, 'feed'); await h.ed.click(); await h.key('Control+/'); assert.equal(await h.pop(), 'help');
  const tx = await page.locator('#feed .pop.help').textContent(); for (const k of ['Ctrl+B · I · U', 'Ctrl+Shift+↑ ↓', 'Ctrl+Enter', 'Ctrl+/']) assert.ok(tx.includes(k), k);
  await h.key('Control+/'); assert.equal(await h.pop(), ''); await h.key('Control+/'); await h.key('Escape'); assert.equal(await h.pop(), ''); assert.equal(await h.picked(), '0', 'Esc 는 안내만 닫음');
  await h.key('Escape'); assert.equal(await h.picked(), '1'); await h.key('Control+/'); assert.equal(await h.pop(), 'help'); await h.key('Escape'); assert.equal(await h.pop(), ''); assert.equal(await h.picked(), '1');
});
await T('마크다운 붙여넣기: 여러 줄 = 블록으로(제목 · 목록 · 체크 · 인용 · 구분선 · 굵게) · 한 줄 = 커서 자리에 · 내보내기 = 같은 마크다운', async (page) => {
  const h = H(page, 'feed'), md = '# 주간 보고\n**출석** 은 좋았습니다\n- 단어 30개\n- 문법 2장\n[x] 숙제 검사\n[] 오답 정리\n> 다음 주 시험\n---\n끝'; await h.ed.click(); await h.paste(md);
  assert.deepEqual(await h.types(), ['h1', 'p', 'ul', 'ul', 'todo', 'todo', 'quote', 'hr', 'p']); assert.equal((await h.blocks())[4].c, true);
  await h.inEl((el) => el.flush()); assert.equal((await h.out()).split('\n').slice(1).join('\n'), md, '내보내기');
  await h.type(' '); await h.paste('한 **줄**'); assert.equal((await h.blocks())[8].h, '끝 한 <b>줄</b>'); assert.equal((await h.types()).length, 9);
});
await T("채움 칸: '{' 메뉴 다섯 칸 + 받은 값 · 글자로 거름 · Enter 로 칩 · '/채움' 으로도 · 마크다운 {이름} 붙여넣기 = 칩 · 내보내기 {이름}", async (page) => {
  const h = H(page, 'page'); await h.endOf(1); await h.type(' {');
  assert.equal(await h.pop(), 'fill'); assert.deepEqual(await h.items(), ['학생이름', '클래스', '안내월', '이번달출석', '다음상담일']); assert.equal(await page.locator('#page .pop.menu button small').first().textContent(), '견본: 하다솜');
  await h.type('다음'); assert.deepEqual(await h.items(), ['다음상담일']); await h.key('Enter');
  assert.equal(await h.inEl((el) => el.shadowRoot.querySelectorAll('.ed > p .fill').length), 3); assert.match((await h.blocks())[1].h, /있습니다\.<span class="fill" contenteditable="false" data-k="다음상담일">다음상담일<\/span>/);
  await h.type('/채움'); assert.deepEqual(await h.items(), ['채움 칸']); await h.key('Enter'); assert.equal(await h.pop(), 'fill'); await h.key('Escape');
  await h.endOf(6); await h.paste('**{학생이름}** 보호자님께\n{없는칸} 은 글자로');
  const B = await h.blocks(); assert.equal(B[7].h, '<b><span class="fill" contenteditable="false" data-k="학생이름">학생이름</span></b> 보호자님께'); assert.equal(B[8].h, '{없는칸} 은 글자로');
  assert.match(await h.out(), /\n\*\*\{학생이름\}\*\* 보호자님께\n/);
  assert.equal(await H(page, 'feed').pop(), ''); await H(page, 'feed').ed.click(); await page.keyboard.type('{'); assert.equal(await H(page, 'feed').pop(), '', '칸 목록이 없는 자리에서는 메뉴 없음');
});
await T('미리 보기: 받은 값으로 칩 자리를 바꿔 그림 · 쓰기 막음 · 다른 값 고르기 · 끄면 칩 그대로(값을 채워 저장하지 않음)', async (page) => {
  const h = H(page, 'page'), before = await h.blocks(); await page.locator('#page [data-pv]').click();
  const fv = () => h.inEl((el) => [...el.shadowRoot.querySelectorAll('.ed .fv')].map((x) => x.textContent));
  assert.deepEqual(await fv(), ['1월', '하다솜', '중2 수학 A반', '8회 중 8회', '1월 15일']); assert.equal(await h.inEl((el) => el.shadowRoot.querySelector('.ed').contentEditable), 'false');
  await page.locator('#page .pv select').selectOption('1'); assert.deepEqual((await fv()).slice(1, 3), ['하다온', '중1 영어 B반']);
  await page.locator('#page [data-pv]').click(); assert.deepEqual(await fv(), []); assert.deepEqual(await h.blocks(), before); assert.equal(await h.inEl((el) => el.shadowRoot.querySelector('.ed').contentEditable), 'true');
});
await T('체크 칸 누르기 · 알림 상자 색 고르기(아이콘 목록을 안 받으면 색만)', async (page) => {
  const h = H(page, 'aside'); await page.locator('#aside .ed div[data-t="todo"]').nth(1).click({ position: { x: 8, y: 12 } }); assert.equal((await h.blocks())[5].c, true);
  const p = H(page, 'page'); await page.locator('#page .ed div[data-t="call"]').click({ position: { x: 4, y: 12 } }); assert.equal(await p.pop(), 'call');
  assert.equal(await page.locator('#page .cm .ic').count(), 0); assert.equal(await page.locator('#page .cm .sw').count(), 9); await page.locator('#page .cm .sw[data-k="blue"]').click(); assert.equal((await p.blocks())[4].k, 'blue');
  await p.inEl((el) => el.setAttribute('icons', '["가","나"]')); await page.locator('#page .ed div[data-t="call"]').click({ position: { x: 4, y: 12 } }); await page.locator('#page .cm .ic').nth(1).click(); assert.equal((await p.blocks())[4].i, '나');
});
await T('손잡이: 블록에 올리면 보임 · 끌어 놓으면 그 자리로 · 손잡이 없는 겉(피드)에서는 안 보임', async (page) => {
  const h = H(page, 'aside'), box = (i) => page.evaluate((i) => { const r = document.getElementById('aside').shadowRoot.querySelector('.ed').children[i].getBoundingClientRect(); return { x: r.left, y: r.top, h: r.height, w: r.width }; }, i);
  const b3 = await box(3), b0 = await box(0); await page.mouse.move(b3.x + 40, b3.y + b3.h / 2); assert.equal(await h.inEl((el) => el.shadowRoot.querySelector('.grip').dataset.on), '1');
  const g = await page.locator('#aside .grip').boundingBox(); await page.mouse.move(g.x + 10, g.y + 12); await page.mouse.down(); await page.mouse.move(g.x + 10, b0.y + b0.h + 4, { steps: 4 });
  assert.equal(await h.inEl((el) => el.shadowRoot.querySelector('.dropl').style.display), 'block', '놓을 자리 줄'); await page.mouse.up();
  assert.deepEqual((await h.texts()).map((x) => x.slice(0, 2)), ['오늘', '농도', '일차', '거리', '오답', '워크']);
  await page.locator('#feed .ed').hover(); assert.notEqual(await H(page, 'feed').inEl((el) => el.shadowRoot.querySelector('.grip').dataset.on), '1');
});
await T('읽기 전용 · 값 넣기 · 비우기 · 글 끝에 커서(focusEnd)', async (page) => {
  const s = H(page, 'sent'); assert.equal(await page.locator('#sent .ed .fill').count(), 5); await page.locator('#sent .ed').click({ force: true }); await page.keyboard.type('x'); assert.equal((await s.blocks())[1].h.includes('x'), false);
  const h = H(page, 'feed'); await h.set('[{"t":"ul","h":"하나"}]'); assert.deepEqual(await h.types(), ['ul']); await h.inEl((el) => el.focusEnd()); await h.type('둘'); assert.deepEqual(await h.texts(), ['하나둘']);
  await h.inEl((el) => el.clear()); assert.deepEqual(await h.blocks(), [{ t: 'p', h: '' }]); assert.equal(await h.inEl((el) => el.shadowRoot.querySelector('.ed > p').getAttribute('data-ph')), '무슨 일이 있었나요?');
});
await T('한글 조합(PC 크롬 흉내 — 조합 사건을 직접 보냄): 문장 · 줄임 뒤 목록 줄에서 조합(낱자 안 남음) · 줄 바꿈 뒤 조합 · 조합 중 키는 단축키로 안 읽음', async (page) => {
  const h = H(page, 'feed'), cdp = await page.context().newCDPSession(page); await h.ed.click();
  const ime = async (steps) => { for (const s of steps) await cdp.send('Input.imeSetComposition', { text: s, selectionStart: s.length, selectionEnd: s.length }); await cdp.send('Input.insertText', { text: steps.at(-1) }); };
  await ime(['ㅅ', '수', '숳', '수하', '수학']); await h.key('Enter'); await h.type('- '); await ime(['ㅅ', '수', '숳', '수하', '수학']); await h.key('Enter'); await ime(['ㅇ', '여', '영', '영ㅇ', '영어']);
  assert.equal(P(await h.blocks()), 'p:수학|ul:수학|ul:영어'); await h.key('Backspace'); assert.deepEqual(await h.texts(), ['수학', '수학', '영']);
  await h.inEl((el) => el.shadowRoot.querySelector('.ed').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true }))); assert.equal(await h.picked(), '000', '조합 중 Esc 는 블록을 고르지 않음');
});

await browser.close();
const bad = results.filter((r) => r[0] === '✗');
console.log(results.map((r) => r.join(' ')).join('\n'));
console.log((bad.length ? '\n✗ ' + bad.length + '개 실패' : '\n모두 통과') + ' · 시험 ' + results.length + '개 · ' + ((Date.now() - t0) / 1000).toFixed(1) + '초');
process.exit(bad.length ? 1 : 0);
