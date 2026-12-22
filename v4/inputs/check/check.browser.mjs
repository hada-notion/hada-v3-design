// 입력기 ⑤ 체크 — 그리기 층을 브라우저로 눌러 보는 시험. 돌리기: node v4/inputs/check/check.browser.mjs
// 작은 시험 쪽(keys/demo.html)을 열어 꼴마다(체크 상자 · 못 고침 · 표 칸) 누름 · Space · Ctrl+Z · 이유 한 줄을 확인한다. v4 폴더를 뿌리로 연다.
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
const KEYS = ['yes', 'no', 'lock', 'auto'];
const H = (page, key) => {
  const root = key[1] === '-' ? '#' + key : '#rows [data-if="' + KEYS.indexOf(key) + '"]';
  const all = (sel, fn) => page.evaluate(([r, s, f]) => [...document.querySelectorAll(r + ' ' + s)].map(new Function('el', 'return (' + f + ')(el)')), [root, sel, fn.toString()]);
  return {
    btn: (i) => page.locator(root + ' button').nth(i || 0),
    label: () => page.locator(root + ' .if-l'),
    checked: () => all('button:not(.if-x)', (el) => el.getAttribute('aria-checked')).then((x) => x[0]),
    mark: () => all('.in-k-b svg', () => 1).then((x) => x.length),
    ro: () => all('.in-k-ro', (el) => el.title).then((x) => x[0] || null),
    disabled: () => all('button:not(.if-x)', (el) => el.getAttribute('aria-disabled')).then((x) => x.join()),
    focused: () => all('button:not(.if-x)', (el) => document.activeElement === el).then((x) => x.indexOf(true)),
    saved: () => page.evaluate((k) => window.SAVED[k], key),
    log: () => page.evaluate((k) => window.LOG[k].map((f) => f.t + (f.v != null ? ':' + f.v : '')).join(','), key),
    why: () => page.evaluate(() => { const w = document.querySelector('.if-why'); return w ? w.textContent : null; }),
    rowOn: () => page.evaluate((r) => document.querySelector(r).classList.contains('on'), root),
  };
};
const click = async (page, loc) => { await loc.click({ force: true }); await tick(page); };   // force = 못 고치는 칸(aria-disabled)도 그대로 누름

await T('체크 상자: 누르는 즉시 바뀜(한 번 누름 = 한 번만) · 체크 표시 · 다시 누르면 돌아옴', async (p) => { const h = H(p, 'no'); eq(await h.checked(), 'false'); eq(await h.mark(), 0); await click(p, h.btn()); eq(await h.checked(), 'true'); eq(await h.mark(), 1); eq(await h.saved(), true); eq(await h.log(), 'save:true'); eq(await h.focused(), 0); eq(await h.rowOn(), true);
  await click(p, h.btn()); eq(await h.checked(), 'false'); eq(await h.saved(), false); eq(await h.log(), 'save:true,save:false'); });
await T('체크 상자: Space 로 바뀜(포커스는 그대로) · Ctrl+Z = 방금 저장 되돌리기', async (p) => { const h = H(p, 'yes'); await h.btn().focus(); await K(p, 'Space'); eq(await h.checked(), 'false'); eq(await h.saved(), false); eq(await h.focused(), 0); await K(p, 'Space'); eq(await h.saved(), true); await K(p, 'Space'); eq(await h.saved(), false);
  await K(p, 'Control+z'); eq(await h.checked(), 'true'); eq(await h.saved(), true); eq(await h.log(), 'save:false,save:true,save:false,undo:true'); await K(p, 'Control+z'); eq(await h.saved(), true); });
await T('체크 상자: 줄 이름 쪽을 눌러도 바뀜', async (p) => { const h = H(p, 'no'); await click(p, h.label()); eq(await h.checked(), 'true'); eq(await h.log(), 'save:true'); });
await T('못 고치는 칸: 눌러도 · Space 로도 그대로 + 이유 한 줄 + 표지(고정 = 자물쇠 · 자동 = 계산)', async (p) => { const h = H(p, 'lock'); eq(await h.ro(), '수강료 설정에서 바꿉니다'); eq(await h.disabled(), 'true'); await click(p, h.btn()); eq(await h.checked(), 'true'); eq(await h.saved(), true); eq(await h.log(), 'notice'); eq(await h.why(), '수강료 설정에서 바꿉니다');
  const a = H(p, 'auto'); eq(await a.ro(), '수납 기록으로 계산한 값입니다'); await a.btn().focus(); await K(p, 'Space'); eq(await a.checked(), 'false'); eq(await a.why(), '수납 기록으로 계산한 값입니다'); eq(await H(p, 'yes').ro(), null);
  const d = await p.evaluate(() => [...document.querySelectorAll('#rows .in-k-ro svg path')].map((x) => x.getAttribute('d'))); eq(d.length, 2); assert.notEqual(d[0], d[1]); });
await T('표 칸: 칸을 꽉 채움 · 누름 = 저장', async (p) => { const h = H(p, 'c-box'); const m = await p.evaluate(() => { const b = document.querySelector('#c-box .in-k'), c = document.getElementById('c-box'); return [b.offsetHeight === c.clientHeight, b.offsetWidth === c.clientWidth, document.querySelector('#c-box button').offsetWidth]; }); assert.deepEqual(m, [true, true, 20]);
  await click(p, h.btn()); eq(await h.saved(), true); await K(p, 'Control+z'); eq(await h.saved(), false); });

await browser.close();
const bad = results.filter((r) => !r[0]);
for (const r of results) console.log((r[0] ? '○ ' : '✗ ') + r[1] + (r[0] ? '' : '\n    ' + String(r[2] && r[2].message).split('\n').slice(0, 6).join('\n    ')));
console.log('\n' + (bad.length ? '✗ ' + bad.length + '개 실패' : '모두 통과') + ' · 시험 ' + results.length + '개 · ' + ((Date.now() - t0) / 1000).toFixed(1) + '초');
process.exit(bad.length ? 1 : 0);
