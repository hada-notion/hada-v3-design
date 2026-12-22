// 입력기 ② 긴 글 — 그리기 층을 브라우저로 눌러 보는 시험. 돌리기: node v4/inputs/long-text/long.browser.mjs
// 작은 시험 쪽(keys/demo.html)을 열어 꼴마다(긴 글 · 빈 값 · 못 고침 · 비울 수 없음 · 글자 수 한도 · 채움 칸 · 표 칸) 보기 · 열기 · 키 · 저장 · 붙잡기를 확인한다. v4 폴더를 뿌리로 연다.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url), HERE = path.dirname(fileURLToPath(import.meta.url)), V4 = path.resolve(HERE, '../..');
const fs = require('node:fs');
const { chromium } = require('playwright');
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const readV4 = (rel) => { const f = path.join(V4, rel); return f.startsWith(V4 + path.sep) && fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null; };

const t0 = Date.now(), browser = await chromium.launch(), results = [];
const fresh = async () => {
  const page = await browser.newPage({ viewport: { width: 700, height: 1000 } });
  await page.route('http://v4.test/**', (route) => { const rel = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/+/, ''), b = /(^|\/)\.\.(\/|$)/.test(rel) ? null : readV4(rel); if (b == null) return route.fulfill({ status: 404, body: '' }); route.fulfill({ status: 200, contentType: TYPE[path.extname(rel)] || 'text/plain', body: b }); });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto('http://v4.test/inputs/' + path.basename(HERE) + '/keys/demo.html'); await page.waitForFunction(() => window.READY);
  page.errs = errs; return page;
};
const tick = (page) => page.waitForTimeout(30);
const T = async (name, fn) => { const page = await fresh(); try { await fn(page); assert.deepEqual(page.errs, [], '쪽 오류'); results.push([true, name]); } catch (e) { results.push([false, name, e]); } await page.close(); };
const K = async (page, ...keys) => { for (const k of keys) { await page.keyboard.press(k); await tick(page); } };
const eq = assert.equal;
// 줄(정보 줄 i 번째) · 칸을 들여다보는 도우미
const KEYS = ['memo', 'short', 'empty', 'lock', 'req', 'max', 'fill'];
const H = (page, key) => {
  const root = key === 'cell' ? '#cell' : '#rows [data-if="' + KEYS.indexOf(key) + '"]';
  const q = (sel, fn, arg) => page.evaluate(([r, s, f, a]) => { const el = document.querySelector(r + ' ' + s); return el ? new Function('el', 'a', 'return (' + f + ')(el, a)')(el, a) : null; }, [root, sel, fn.toString(), arg]);
  return {
    press: () => page.locator(key === 'cell' ? root : root + ' .if-l').click(),
    open: async function () { await this.press(); await tick(page); await this.press(); await tick(page); },
    mode: () => page.evaluate((k) => window.H[k].view().mode, key),
    shown: () => q('.in-lt-t', (el) => el.textContent),
    viewOn: () => q('.in-lt-v', (el) => getComputedStyle(el).display !== 'none'),
    more: () => q('.in-lt-more', (el) => el.textContent),
    clickMore: () => page.locator(root + ' .in-lt-more').click(),
    ta: (fn) => q('.in-lt-a', fn || ((el) => el.value)),
    focused: () => q('.in-lt-a', (el) => document.activeElement === el),
    count: () => q('.in-lt-n', (el) => (getComputedStyle(el.parentNode).display === 'none' ? null : el.textContent)),
    err: () => q('.in-t-err', (el) => el.textContent),
    fills: () => page.evaluate((r) => [...document.querySelectorAll(r + ' .in-lt-f')].filter((b) => b.getClientRects().length).map((b) => b.textContent), root),
    fill: (i) => page.locator(root + ' .in-lt-f').nth(i).click(),
    marks: () => page.evaluate((r) => [...document.querySelectorAll(r + ' .in-lt-fill')].map((b) => b.textContent + '|' + getComputedStyle(b).backgroundColor), root),
    saved: () => page.evaluate((k) => window.SAVED[k], key),
    log: () => page.evaluate((k) => window.LOG[k].map((f) => f.t).join(','), key),
    why: () => page.evaluate(() => { const w = document.querySelector('.if-why'); return w ? w.textContent : null; }),
  };
};
const ty = async (page, t) => { await page.keyboard.type(t); await tick(page); };
const MEMO3 = '수학은 선행 중, 국어 지문 읽기가 느림.\n숙제는 주 2회 확인.\n상담은 달마다 첫 주.', MEMO = MEMO3 + '\n보강은 토요일 오전만 됨.\n교재는 2권째.';

await T('보기: 3줄까지만 보이고 더 보기 → 모두 보임 · 접기, 한 줄 글은 더 보기 없음, 빈 값 = 흐린 글', async (p) => { const h = H(p, 'memo'); eq(await h.shown(), MEMO3); eq(await h.more(), '더 보기'); await h.clickMore(); await tick(p); eq(await h.shown(), MEMO); eq(await h.more(), '접기'); eq(await h.mode(), ''); await h.clickMore(); await tick(p); eq(await h.shown(), MEMO3);
  eq(await H(p, 'short').more(), null); eq(await H(p, 'empty').shown(), '비어 있음'); });
await T('한 번 누름 = 고름(입력칸은 안 보임) · 한 번 더 = 여러 줄 입력칸이 열림(글 전체 · 글 높이만큼)', async (p) => { const h = H(p, 'memo'); await h.press(); await tick(p); eq(await h.mode(), 'sel'); eq(await h.viewOn(), true); eq(await h.focused(), true);
  await h.press(); await tick(p); eq(await h.mode(), 'edit'); eq(await h.viewOn(), false); eq(await h.ta(), MEMO); eq(await h.focused(), true);
  const m = await h.ta((el) => [el.offsetHeight, el.scrollHeight, el.selectionStart, el.value.length]); assert.ok(m[0] >= m[1], '높이 ' + m); eq(m[2], m[3]); });
await T('그 자리에서 열림: 글의 왼쪽 위 자리 · 줄 너비가 보기 글과 같고, 한 줄 글은 줄 높이도 그대로(정보 줄 · 표 칸 · 빈 값)', async (p) => {
  for (const key of ['memo', 'short', 'empty', 'cell']) { const h = H(p, key), root = key === 'cell' ? '#cell' : '#rows [data-if="' + KEYS.indexOf(key) + '"]'; await h.press(); await tick(p);
    const was = await p.evaluate((r) => { const t = document.querySelector(r + ' .in-lt-t').getBoundingClientRect(), v = document.querySelector(r + ' .in-lt-v'), s = getComputedStyle(v); return [t.left, t.top, v.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), document.querySelector(r).offsetHeight]; }, root);
    await h.press(); await tick(p); const now = await p.evaluate((r) => { const a = document.querySelector(r + ' .in-lt-a'), b = a.getBoundingClientRect(), s = getComputedStyle(a); return [b.left + parseFloat(s.paddingLeft), b.top + parseFloat(s.paddingTop), a.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), document.querySelector(r).offsetHeight, s.wordBreak, a.scrollTop]; }, root);
    for (const i of key === 'cell' ? [0, 1, 3] : key === 'memo' ? [0, 1, 2] : [0, 1, 2, 3]) assert.ok(Math.abs(was[i] - now[i]) < 0.6, key + ' ' + i + ': ' + was + ' → ' + now); eq(now[4], 'break-all'); eq(now[5], 0); await K(p, 'Escape', 'Escape'); } });
await T('Enter · Shift+Enter = 줄 바꿈(저장 없음), 치는 만큼 높이가 자람, Ctrl+Enter = 저장 뒤 고른 채', async (p) => { const h = H(p, 'short'); await h.open(); const h0 = await h.ta((el) => el.offsetHeight); eq(h0, 36);
  await K(p, 'Enter'); await ty(p, '둘째'); await K(p, 'Shift+Enter'); await ty(p, '셋째'); await K(p, 'Enter', 'Enter', 'Enter'); await ty(p, '끝'); eq(await h.saved(), '한 줄짜리 글'); eq(await h.mode(), 'edit');
  assert.ok(await h.ta((el) => el.offsetHeight) > h0, '높이가 자람'); await K(p, 'Control+Enter'); eq(await h.saved(), '한 줄짜리 글\n둘째\n셋째\n\n\n끝'); eq(await h.mode(), 'sel'); eq(await h.log(), 'save,enter'); eq(await h.more(), '더 보기'); });
await T('Esc = 버리고 고른 채 · 한 번 더 = 풀림', async (p) => { const h = H(p, 'short'); await h.open(); await ty(p, ' 덧붙임'); await K(p, 'Escape'); eq(await h.mode(), 'sel'); eq(await h.saved(), '한 줄짜리 글'); eq(await h.shown(), '한 줄짜리 글'); await K(p, 'Escape'); eq(await h.mode(), ''); eq(await h.log(), 'cancel,drop'); });
await T('칸 밖을 누름 = 저장하고 풀림', async (p) => { const h = H(p, 'empty'); await h.open(); await ty(p, '알레르기 있음'); await p.mouse.click(650, 20); await tick(p); eq(await h.saved(), '알레르기 있음'); eq(await h.mode(), ''); eq(await h.shown(), '알레르기 있음'); });
await T('고른 채 글자를 침 = 끝에 이어 씀 · 고른 채 Delete = 값 비우기', async (p) => { const h = H(p, 'short'); await h.press(); await tick(p); await ty(p, '!'); eq(await h.mode(), 'edit'); eq(await h.ta(), '한 줄짜리 글!'); await K(p, 'Control+Enter'); eq(await h.saved(), '한 줄짜리 글!'); await K(p, 'Delete'); eq(await h.saved(), ''); eq(await h.shown(), '비어 있음'); });
await T('못 고치는 칸: 두 번 눌러도 열리지 않고 이유 한 줄', async (p) => { const h = H(p, 'lock'); await h.open(); eq(await h.mode(), 'sel'); eq(await h.viewOn(), true); eq(await h.why(), '담당 선생님만 바꿀 수 있습니다'); await ty(p, '가'); eq(await h.mode(), 'sel'); eq(await h.saved(), '담당 선생님만 바꿀 수 있는 글'); });
await T('비울 수 없는 칸(틀린 값): 비우고 밖을 눌러도 붙잡음 · 오류 한 줄 · 고쳐 치면 저장', async (p) => { const h = H(p, 'req'); await h.open(); await K(p, 'Control+a', 'Backspace'); await p.mouse.click(650, 20); await tick(p); await tick(p); eq(await h.mode(), 'edit'); eq(await h.err(), '사유를 적어 주세요'); eq(await h.focused(), true); eq(await h.saved(), '이사'); eq(await h.ta((el) => el.getAttribute('aria-invalid')), 'true');
  await ty(p, '전학'); eq(await h.err(), null); await K(p, 'Control+Enter'); eq(await h.saved(), '전학'); });
await T('글자 수 한도: 입력 중에만 친 수/한도 · 한도를 넘겨 칠 수 없음', async (p) => { const h = H(p, 'max'); eq(await h.count(), null); await h.open(); eq(await h.count(), '31/50'); await ty(p, ' 준비물은 교재와 필기구, 그리고 지난 숙제입니다.'); eq(await h.count(), '50/50'); eq((await h.ta()).length, 50); });
await T('채움 칸: 보기에서 #{이름} 자리 표시(목록에 없는 이름은 다른 색) · 입력 중에 넣기 단추 줄', async (p) => { const h = H(p, 'fill'); const m = await h.marks(); assert.deepEqual(m.map((x) => x.split('|')[0]), ['#{학생이름}', '#{수업일정}', '#{없는칸}']); eq(m[0].split('|')[1], m[1].split('|')[1]); assert.notEqual(m[0].split('|')[1], m[2].split('|')[1]);
  assert.deepEqual(await h.fills(), []); await h.open(); assert.deepEqual(await h.fills(), ['학생이름', '수업 일정', '전달사항']); eq(await H(p, 'memo').fills().then((x) => x.length), 0); });
await T('채움 칸 넣기: 단추를 누르면 커서 자리에 #{이름} · 포커스는 입력칸에 그대로 · Ctrl+Enter 저장', async (p) => { const h = H(p, 'fill'); await h.open(); await K(p, 'Control+a', 'Backspace'); await ty(p, '안녕하세요  학생'); await K(p, 'ArrowLeft', 'ArrowLeft', 'ArrowLeft'); await h.fill(0); await tick(p);
  eq(await h.ta(), '안녕하세요 #{학생이름} 학생'); eq(await h.focused(), true); eq(await h.mode(), 'edit'); eq(await h.ta((el) => el.selectionStart), 13); eq(await h.count(), '16/120'); await ty(p, '!'); await K(p, 'End'); await h.fill(2); await tick(p);
  await K(p, 'Control+Enter'); eq(await h.saved(), '안녕하세요 #{학생이름}! 학생#{전달사항}'); assert.deepEqual((await h.marks()).map((x) => x.split('|')[0]), ['#{학생이름}', '#{전달사항}']); });
await T('손잡이: 글 높이보다 크게 끌어 둔 높이를 효과로 알림(기억은 자리 몫) · 다시 열면 그 높이', async (p) => { const h = H(p, 'short'); await h.open(); await p.evaluate(() => { const el = document.querySelector('#rows [data-if="1"] .in-lt-a'); el.style.height = '180px'; el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true })); }); await tick(p);
  eq(await h.log(), 'height'); eq(await p.evaluate(() => sessionStorage.getItem('h:short')), '180'); await ty(p, '!'); eq(await h.ta((el) => el.offsetHeight), 180); await K(p, 'Escape'); await h.press(); await tick(p); eq(await h.ta((el) => el.offsetHeight), 180); });
await T('표 칸: 한 줄 말줄임 · 두 번 누르면 칸 위에 떠서 여러 줄 입력 · Ctrl+Enter 저장 뒤 다시 한 줄', async (p) => { const h = H(p, 'cell'); const m = await p.evaluate(() => { const t = document.querySelector('#cell .in-lt-t'), s = getComputedStyle(t); return [s.whiteSpace, s.textOverflow, t.scrollWidth > t.clientWidth, document.querySelector('#cell .in-lt').offsetHeight]; }); assert.deepEqual(m, ['nowrap', 'ellipsis', true, 45]); eq(await h.more(), null);
  await h.open(); eq(await h.mode(), 'edit'); const e = await p.evaluate(() => { const b = document.querySelector('#cell .in-lt-e'), c = document.getElementById('cell').getBoundingClientRect(), r = b.getBoundingClientRect(); return [getComputedStyle(b).position, r.height >= 45, Math.round(r.top - c.top) <= 1, document.getElementById('cell').offsetHeight]; }); assert.deepEqual(e, ['absolute', true, true, 47]);
  assert.match(await h.ta(), /\n둘째 줄은 열어야 보입니다\.$/); await K(p, 'Enter'); await ty(p, '셋째 줄'); await K(p, 'Control+Enter'); assert.match(await h.saved(), /\n셋째 줄$/); eq(await h.mode(), 'sel'); eq(await h.viewOn(), true); eq(await h.log(), 'save,enter'); });

await browser.close();
const bad = results.filter((r) => !r[0]);
for (const r of results) console.log((r[0] ? '○ ' : '✗ ') + r[1] + (r[0] ? '' : '\n    ' + String(r[2] && r[2].message).split('\n').slice(0, 6).join('\n    ')));
console.log('\n' + (bad.length ? '✗ ' + bad.length + '개 실패' : '모두 통과') + ' · 시험 ' + results.length + '개 · ' + ((Date.now() - t0) / 1000).toFixed(1) + '초');
process.exit(bad.length ? 1 : 0);
