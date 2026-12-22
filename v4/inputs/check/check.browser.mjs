// 입력기 ⑤ 체크 — 그리기 층을 브라우저로 눌러 보는 시험. 돌리기: node v4/inputs/check/check.browser.mjs
// 작은 시험 쪽(keys/demo.html)을 열어 꼴마다(체크 상자 · 상태 칩 줄 · 접힌 칩 · 빈 값 · 틀린 값 · 못 고침 · 표 칸) 누름 · Space · Ctrl+Z · 이유 한 줄을 확인한다. v4 폴더를 뿌리로 연다.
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
const KEYS = ['yes', 'no', 'lock', 'auto', 'chips', 'chips0', 'bad', 'chipsro', 'fold', 'fold0'];
const H = (page, key) => {
  const root = key[1] === '-' ? '#' + key : '#rows [data-if="' + KEYS.indexOf(key) + '"]';
  const all = (sel, fn) => page.evaluate(([r, s, f]) => [...document.querySelectorAll(r + ' ' + s)].map(new Function('el', 'return (' + f + ')(el)')), [root, sel, fn.toString()]);
  return {
    btn: (i) => page.locator(root + ' button').nth(i || 0),
    label: () => page.locator(root + ' .if-l'),
    checked: () => all('button:not(.if-x)', (el) => el.getAttribute('aria-checked')).then((x) => x[0]),
    mark: () => all('.in-k-b svg', () => 1).then((x) => x.length),
    chips: () => all('button:not(.if-x)', (el) => el.textContent + (el.getAttribute('aria-pressed') === 'true' ? '*' : '')).then((x) => x.join(' ')),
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
  const d = await p.evaluate(() => [...document.querySelectorAll('#rows .in-k-ro svg path')].map((x) => x.getAttribute('d'))); eq(d.length, 3); assert.notEqual(d[0], d[1]); eq(d[0], d[2]); });
await T('상태 칩 줄: 목록을 열지 않고 칩을 바로 누름 = 저장 · 켜진 칩을 다시 눌러도 아무 일 없음', async (p) => { const h = H(p, 'chips'); eq(await h.chips(), '재원* 휴원 퇴원'); await click(p, h.btn(1)); eq(await h.chips(), '재원 휴원* 퇴원'); eq(await h.saved(), 'rest'); eq(await h.focused(), 1); await click(p, h.btn(1)); eq(await h.log(), 'save:rest');
  await h.btn(2).focus(); await K(p, 'Space'); eq(await h.saved(), 'off'); eq(await h.focused(), 2); await K(p, 'Control+z'); eq(await h.chips(), '재원 휴원* 퇴원'); eq(await h.saved(), 'rest'); });
await T('상태 칩 줄: 빈 값 · 틀린 값(옵션에 없는 값) = 켜진 칩 없음, 누르면 그 값으로 · 못 고침 = 그대로', async (p) => { eq(await H(p, 'chips0').chips(), '재원 휴원 퇴원'); const h = H(p, 'bad'); eq(await h.chips(), '재원 휴원 퇴원'); eq(await h.saved(), '졸업'); await click(p, h.btn(0)); eq(await h.chips(), '재원* 휴원 퇴원'); eq(await h.saved(), 'on');
  const r = H(p, 'chipsro'); await click(p, r.btn(0)); eq(await r.chips(), '재원 휴원* 퇴원'); eq(await r.saved(), 'rest'); eq(await r.why(), '바꿀 수 없는 값입니다'); });
await T('접힌 칩: 누를 때마다 다음 값 · 끝이면 처음으로 · 빈 값이면 첫 값부터', async (p) => { const h = H(p, 'fold'); eq(await h.chips(), '출석*'); await click(p, h.btn()); eq(await h.chips(), '지각*'); await K(p, 'Space'); eq(await h.chips(), '결석*'); await K(p, 'Space'); eq(await h.chips(), '출석*'); eq(await h.log(), 'save:지각,save:결석,save:출석');
  const e = H(p, 'fold0'); eq(await e.chips(), ''); await click(p, e.btn()); eq(await e.chips(), '출석*'); eq(await e.saved(), '출석'); });
await T('칩 색은 옵션이 준 값 이름 · 꺼진 칩은 바탕 없음', async (p) => { const c = await p.evaluate(() => { const g = (s) => getComputedStyle(document.querySelector(s)), v = (n) => getComputedStyle(document.documentElement).getPropertyValue('--' + n).trim(); const on = g('#rows [data-if="8"] button'), off = g('#rows [data-if="4"] button:nth-child(2)'); const t = document.createElement('i'); t.style.color = v('초록-6'); document.body.appendChild(t); const ink = getComputedStyle(t).color; t.style.color = v('초록-2'); return [on.color === ink, on.backgroundColor === getComputedStyle(t).color, off.backgroundColor, on.height]; }); assert.deepEqual(c, [true, true, 'rgba(0, 0, 0, 0)', '24px']); });
await T('표 칸: 칸을 꽉 채움 · 누름 = 저장', async (p) => { const h = H(p, 'c-box'); const m = await p.evaluate(() => { const b = document.querySelector('#c-box .in-k'), c = document.getElementById('c-box'); return [b.offsetHeight === c.clientHeight, b.offsetWidth === c.clientWidth, document.querySelector('#c-box button').offsetWidth]; }); assert.deepEqual(m, [true, true, 20]);
  await click(p, h.btn()); eq(await h.saved(), true); const a = H(p, 'c-att'); eq(await a.chips(), '지각*'); await click(p, a.btn()); eq(await a.saved(), '결석'); await K(p, 'Control+z'); eq(await a.saved(), '지각'); eq(await a.chips(), '지각*'); });

await browser.close();
const bad = results.filter((r) => !r[0]);
for (const r of results) console.log((r[0] ? '○ ' : '✗ ') + r[1] + (r[0] ? '' : '\n    ' + String(r[2] && r[2].message).split('\n').slice(0, 6).join('\n    ')));
console.log('\n' + (bad.length ? '✗ ' + bad.length + '개 실패' : '모두 통과') + ' · 시험 ' + results.length + '개 · ' + ((Date.now() - t0) / 1000).toFixed(1) + '초');
process.exit(bad.length ? 1 : 0);
