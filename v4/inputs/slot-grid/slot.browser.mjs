// 입력기 ⑧ 시간 격자 — 부품을 브라우저로 눌러 보는 시험. 돌리기: node v4/inputs/slot-grid/slot.browser.mjs
// 시험판(demo.html)을 열어 닫힌 모습 · 판 열기 · 칸 누름 · 키보드 · 길이 · 날 넘기기 · 경고 줄 · 못 고침 · 닫기를 확인한다. v4 폴더를 뿌리로 연다.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url), V4 = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const fs = require('node:fs'), { chromium } = require('playwright');
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const t0 = Date.now(), browser = await chromium.launch(), results = [];
const fresh = async () => {
  const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
  await page.route('http://v4.test/**', (route) => { const rel = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/+/, ''), f = path.join(V4, rel);
    if (/(^|\/)\.\.(\/|$)/.test(rel) || !fs.existsSync(f)) return route.fulfill({ status: 404, body: '' }); route.fulfill({ status: 200, contentType: TYPE[path.extname(rel)] || 'text/plain', body: fs.readFileSync(f) }); });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto('http://v4.test/inputs/slot-grid/demo.html'); await page.waitForFunction(() => window.IN && window.IN.none);
  page.errs = errs; return page;
};
const T = async (name, fn) => { const page = await fresh(); try { await fn(page); assert.deepEqual(page.errs, [], '쪽 오류'); results.push([true, name]); } catch (e) { results.push([false, name, e]); } await page.close(); };
const eq = assert.equal;
const H = (p, id) => ({
  face: () => p.locator('#' + id + ' .in-pf'), faceT: () => p.locator('#' + id + ' .in-pf-t').textContent(),
  open: () => p.locator('#' + id + ' .in-pf-pop').isVisible(), pop: () => p.locator('#' + id + ' .in-pf-pop'),
  cell: (wi, mi) => p.locator('#' + id + ' .in-sg-c[data-wi="' + wi + '"][data-mi="' + mi + '"]'),
  log: () => p.evaluate((i) => window.LOG[i].map((f) => f.t + (f.v ? ':' + f.v.who + '@' + f.v.at + '+' + f.v.len : f.text ? ':' + f.text : '')).join(','), id),
  val: () => p.evaluate((i) => window.IN[i].value(), id),
  bg: (wi, mi) => p.evaluate(([i, w, m]) => getComputedStyle(document.querySelector('#' + i + ' .in-sg-c[data-wi="' + w + '"][data-mi="' + m + '"]')).backgroundColor, [id, wi, mi]),
  tone: (name) => p.evaluate((n) => { const d = document.createElement('div'); d.style.color = 'var(--' + n + ')'; document.body.appendChild(d); const c = getComputedStyle(d).color; d.remove(); return c; }, name),
});

await T('닫힌 모습: 빈 값 = 안내 글 · 채운 값 = 담당 · 날 · 시각 한 줄 · 판은 닫혀 있음', async (p) => {
  eq(await H(p, 'empty').faceT(), '일시 · 담당 고르기'); eq(await H(p, 'full').faceT(), '예시강사2 · 2027.01.04 13:00~14:00'); eq(await H(p, 'full').open(), false);
  eq(await p.locator('#empty .in-pf-t.ph').count(), 1); eq(await p.locator('#bad .in-pf-t.warn').count(), 1);
});
await T('판 열기: 누르면 열리고 격자에 초점 · 9시~21시 30분 칸 24개 × 직원 2줄 · 날 글', async (p) => { const h = H(p, 'empty');
  await h.face().click(); eq(await h.open(), true); eq(await h.log(), 'open'); eq(await p.locator('#empty .in-sg-c').count(), 48);
  eq(await p.locator('#empty .in-sg-day').textContent(), '2027.01.04 (월)'); eq(await p.evaluate(() => document.activeElement.className), 'in-sg-grid'); eq(await h.face().getAttribute('aria-expanded'), 'true');
});
await T('칸 누름 = 시작 · 담당을 바로 저장, 고른 구간이 강조 색 · 요약 줄 · 닫힌 모습 글도 바뀜', async (p) => { const h = H(p, 'empty');
  await h.face().click(); await h.cell(1, 8).click(); eq(await h.log(), 'open,save:예시강사2@2027-01-04T13:00+40');
  eq(await h.bg(1, 8), await h.tone('강조')); eq(await h.bg(1, 9), await h.tone('강조')); eq(await h.bg(1, 10), await h.tone('회색-1'));
  eq(await p.locator('#empty .in-sg-sum').textContent(), '예시강사2 · 2027.01.04 13:00~13:40'); eq(await h.faceT(), '예시강사2 · 2027.01.04 13:00~13:40'); eq(await h.open(), true);
  eq(await p.locator('#empty .in-sg-warn').count(), 0);
});
await T('배경: 수업 = 회색-3 · 휴가 = 주황-2 · 근무 밖 = 회색-2 + 빗금 · 말풍선 글', async (p) => { const h = H(p, 'empty'); await h.face().click();
  eq(await h.bg(0, 2), await h.tone('회색-3')); eq(await h.bg(0, 10), await h.tone('주황-2')); eq(await h.bg(1, 0), await h.tone('회색-2')); eq(await h.bg(0, 0), await h.tone('회색-1'));
  eq(await h.cell(1, 0).evaluate((el) => el.classList.contains('hatch')), true); eq(await h.cell(0, 14).getAttribute('title'), '16:00 · 예시 상담'); eq(await h.cell(1, 0).getAttribute('title'), '09:00 · 근무 시간 아님');
});
await T('키보드: ← → ↑ ↓ 로 칸 옮기고(테두리) Enter 로 고름 · 끝에서 멈춤', async (p) => { const h = H(p, 'empty'); await h.face().click();
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown');
  eq(await h.cell(1, 2).evaluate((el) => el.classList.contains('hv')), true); eq(await p.locator('#empty .in-sg-c.hv').count(), 1);
  await p.keyboard.press('Enter'); eq(await h.log(), 'open,save:예시강사2@2027-01-04T10:00+40'); eq(await p.evaluate(() => document.activeElement.className), 'in-sg-grid');
  await p.keyboard.press('ArrowUp'); await p.keyboard.press('Enter'); assert.deepEqual(await h.val(), { at: '2027-01-04T10:00', len: 40, who: '예시강사1' });
});
await T('길이 단추 = 구간 길이를 바꿔 저장 · 고른 단추 표시', async (p) => { const h = H(p, 'full'); await h.face().click();
  eq(await p.locator('#full .in-sg-b.len[aria-pressed="true"]').textContent(), '60분');
  await p.locator('#full .in-sg-b.len[data-n="90"]').click(); eq(await h.log(), 'open,save:예시강사2@2027-01-04T13:00+90'); eq(await h.faceT(), '예시강사2 · 2027.01.04 13:00~14:30');
  eq(await p.locator('#full .in-sg-b.len[aria-pressed="true"]').textContent(), '90분'); eq(await h.bg(1, 10), await h.tone('강조')); eq(await h.bg(1, 11), await h.tone('회색-1'));
});
await T('날 넘기기: 고른 시작이 있으면 같은 시각으로 날만 바뀌어 저장 · 없으면 보는 날만', async (p) => { const h = H(p, 'full'), e = H(p, 'empty');
  await h.face().click(); await p.locator('#full [data-sg="next"]').click(); eq(await p.locator('#full .in-sg-day').textContent(), '2027.01.05 (화)'); eq(await h.log(), 'open,save:예시강사2@2027-01-05T13:00+60');
  await p.keyboard.press('Escape'); await e.face().click(); await p.locator('#empty [data-sg="prev"]').click(); eq(await p.locator('#empty .in-sg-day').textContent(), '2027.01.03 (일)'); eq(await e.log(), 'open');
});
await T('틀린 값: 바쁜 시간과 겹치면 막지 않고 경고 줄 · 닫힌 모습에도 표시', async (p) => { const h = H(p, 'bad');
  eq(await h.face().getAttribute('title'), '예시강사1 10:00~11:00 수업와 겹칩니다'); await h.face().click();
  eq(await p.locator('#bad .in-sg-warn').textContent(), '예시강사1 10:00~11:00 수업와 겹칩니다');
  await h.cell(1, 0).click(); eq(await p.locator('#bad .in-sg-warn').textContent(), '예시강사2 근무 시간이 아닙니다'); eq(await h.log(), 'open,save:예시강사2@2027-01-04T09:00+40');
  await h.cell(1, 8).click(); eq(await p.locator('#bad .in-sg-warn').count(), 0); eq(await p.locator('#bad .in-pf-t.warn').count(), 0);
});
await T('못 고침: 자물쇠가 보이고 눌러도 판이 안 열림 — 까닭 알림만', async (p) => { const h = H(p, 'ro');
  eq(await p.locator('#ro .in-pf-i svg').count(), 1); await h.face().click(); eq(await h.open(), false); eq(await h.log(), 'notice:끝난 상담은 일시를 바꿀 수 없습니다');
  await h.face().focus(); await p.keyboard.press('Enter'); eq(await h.open(), false); eq(await h.faceT(), '예시강사2 · 2027.01.04 13:00~14:00');
});
await T('닫기: Esc = 닫고 닫힌 모습으로 초점 · 판 밖 누름 = 닫힘 · 다른 칸을 열면 앞 판은 닫힘', async (p) => { const h = H(p, 'empty'), f = H(p, 'full');
  await h.face().click(); await p.keyboard.press('Escape'); eq(await h.open(), false); eq(await p.evaluate(() => document.activeElement.className), 'in-pf'); eq(await h.log(), 'open,close');
  await p.keyboard.press('Enter'); eq(await h.open(), true); await p.mouse.click(880, 880); eq(await h.open(), false);
  await f.face().click(); await p.locator('h3').first().click(); eq(await f.open(), false);
});
await T('직원이 없으면 빈 안내 줄', async (p) => { const h = H(p, 'none'); await h.face().click(); eq(await p.locator('#none .in-sg-none').textContent(), '고를 수 있는 직원이 없습니다'); eq(await p.locator('#none .in-sg-c').count(), 0); });
await T('걷어 내기: destroy 뒤에는 자리에 아무것도 남지 않음', async (p) => { await H(p, 'full').face().click(); eq(await p.evaluate(() => { window.IN.full.destroy(); return document.getElementById('full').childElementCount; }), 0); });

await browser.close();
for (const [ok, name, e] of results) console.log((ok ? '○ ' : '✗ ') + name + (ok ? '' : '\n    ' + String(e && e.message).split('\n').slice(0, 6).join('\n    ')));
const bad = results.filter((r) => !r[0]).length;
console.log('\n' + (bad ? '✗ ' + bad + '개 실패' : '모두 통과') + ' · ' + results.length + '개 · ' + ((Date.now() - t0) / 1000).toFixed(1) + '초');
process.exit(bad ? 1 : 0);
