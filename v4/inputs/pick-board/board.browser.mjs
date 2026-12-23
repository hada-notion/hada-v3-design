// 입력기 ③ 고르기 판 — 그리기 층을 브라우저로 눌러 보는 시험. 돌리기: node v4/inputs/pick-board/board.browser.mjs   (캡처도 남기려면 SHOTS=<폴더>)
// 작은 시험 쪽(keys/demo.html)을 열어 닫힌 모습(칩 · 밑줄 글) · 열기 · 키(↑↓ Enter Esc Tab) · 찾기 · 여럿 · 새 값 더하기 · 흐린 줄 · 못 고치는 칸 · 판 자리를 확인한다. v4 폴더를 뿌리로 연다(값 한 장 · 아이콘 부품을 읽음).
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url), HERE = path.dirname(fileURLToPath(import.meta.url)), V4 = path.resolve(HERE, '../..');
const fs = require('node:fs');
const { chromium } = require('playwright');
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const readV4 = (rel) => { const f = path.join(V4, rel); return f.startsWith(V4 + path.sep) && fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null; };
const SHOTS = process.env.SHOTS || '';

const t0 = Date.now(), browser = await chromium.launch(), results = [];
const fresh = async () => {
  const ctx = await browser.newContext({ viewport: { width: 900, height: 1000 }, deviceScaleFactor: 2 }), page = await ctx.newPage();
  await page.route('http://v4.test/**', (route) => { const rel = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/+/, ''), b = /(^|\/)\.\.(\/|$)/.test(rel) ? null : readV4(rel); if (b == null) return route.fulfill({ status: 404, body: '' }); route.fulfill({ status: 200, contentType: TYPE[path.extname(rel)] || 'text/plain', body: b }); });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto('http://v4.test/inputs/pick-board/keys/demo.html'); await page.waitForFunction(() => window.IN && window.IN.low);
  page.errs = errs; return page;
};
const H = (page, id) => ({
  press: () => page.locator('#' + id + ' .pk').click(),
  mode: () => page.evaluate((i) => window.IN[i].view().mode, id),
  open: () => page.evaluate((i) => !!document.querySelector('#' + i + ' .pk-pop'), id),
  up: () => page.evaluate((i) => document.querySelector('#' + i + ' .pk-pop').classList.contains('up'), id),
  saved: () => page.evaluate((i) => window.SAVED[i], id),
  note: () => page.evaluate((i) => { const e = document.querySelector('#' + i + ' .pk-cnt'); return e && !e.hidden ? e.textContent : ''; }, id),
  log: () => page.evaluate((i) => window.LOG[i].map((f) => f.t).join(','), id),
  chips: () => page.evaluate((i) => [...document.querySelectorAll('#' + i + ' .pk-vals > *')].map((e) => e.className.replace('pk-', '') + ':' + e.textContent), id),
  rows: () => page.evaluate((i) => [...document.querySelectorAll('#' + i + ' .pk-row')].map((e) => e.textContent), id),
  act: () => page.evaluate((i) => { const e = [...document.querySelectorAll('#' + i + ' .pk-row')].find((x) => getComputedStyle(x).backgroundColor !== 'rgba(0, 0, 0, 0)'); return e ? e.textContent : ''; }, id),
  checked: () => page.evaluate((i) => [...document.querySelectorAll('#' + i + ' .pk-row[aria-selected="true"]')].map((e) => e.textContent), id),
  find: () => page.evaluate((i) => { const e = document.querySelector('#' + i + ' .pk-find'); return !!e && !e.hidden; }, id),
  focus: () => page.evaluate(() => { const a = document.activeElement; return a ? a.className.split(' ')[0] : ''; }),
  row: (t) => page.locator('#' + id + ' .pk-row', { hasText: t }).first().click(),
  css: (sel, k) => page.evaluate(([i, s, k]) => getComputedStyle(document.querySelector('#' + i + ' ' + s))[k], [id, sel, k]),
});
const tick = (page) => page.waitForTimeout(30);
const T = async (name, fn) => { const page = await fresh(); try { await fn(page); assert.deepEqual(page.errs, [], '쪽 오류'); results.push([true, name]); } catch (e) { results.push([false, name, e]); } await page.context().close(); };
const K = async (page, ...keys) => { for (const k of keys) { await page.keyboard.press(k); await tick(page); } };
const eq = assert.equal, same = assert.deepEqual;
const shot = async (page, name, clip) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png'), clip }); };

await T('닫힌 모습: 옵션 = 색 칩 · 이어진 값 = 글(밑줄은 열리는 곳이 있을 때만) · 빈 값 = 흐린 글', async (p) => {
  same(await H(p, 'one').chips(), ['chip:여학생']); same(await H(p, 'many').chips(), ['chip:주황', 'chip:초록']); same(await H(p, 'link').chips(), ['link:하다중학교']); same(await H(p, 'links').chips(), ['link:하다초등학교', 'link:하다중학교']); same(await H(p, 'open').chips(), ['ph:비어 있음']);
  eq(await H(p, 'one').css('.pk-chip', 'backgroundColor'), 'rgb(248, 225, 236)'); eq(await H(p, 'one').css('.pk-chip', 'color'), 'rgb(138, 45, 92)'); eq(await H(p, 'one').css('.pk-chip', 'height'), '24px');
  eq((await H(p, 'link').css('.pk-link', 'textDecorationLine')), 'none', '열리는 곳이 없으면 밑줄 없음');
  await shot(p, 'pick-closed', { x: 0, y: 0, width: 460, height: 520 });
});
await T('고정 10색 칩이 모두 값 이름으로 칠해짐', async (p) => {
  const h = H(p, 'many'); await h.press(); await h.press(); await tick(p);
  const c = await p.evaluate(() => [...document.querySelectorAll('#many .pk-row .pk-chip')].map((e) => getComputedStyle(e).backgroundColor + '|' + getComputedStyle(e).color));
  eq(c.length, 10); eq(new Set(c).size, 10); eq(c[0], 'rgb(239, 238, 235)|rgb(74, 72, 66)'); eq(c[9], 'rgb(251, 227, 225)|rgb(180, 35, 31)');
});
await T('한 번 누름 = 고름 · 한 번 더 = 판 열림(지금 값에 ✓ · 방향키 자리)', async (p) => {
  const h = H(p, 'one'); await h.press(); eq(await h.mode(), 'sel'); eq(await h.open(), false); await h.press(); await tick(p); eq(await h.mode(), 'edit'); eq(await h.open(), true);
  same(await h.rows(), ['남학생', '여학생']); same(await h.checked(), ['여학생']); eq(await h.act(), '여학생'); eq(await h.find(), false);
  await shot(p, 'pick-open-option', { x: 0, y: 0, width: 460, height: 260 });
});
await T('↑↓ 옮김 · Enter = 고르는 즉시 저장 + 닫힘(칸은 고른 채)', async (p) => {
  const h = H(p, 'one'); await h.press(); await K(p, 'Enter'); eq(await h.open(), true); await K(p, 'ArrowUp'); eq(await h.act(), '남학생'); await K(p, 'Enter');
  eq(await h.saved(), '남학생'); eq(await h.open(), false); eq(await h.mode(), 'sel'); eq(await h.log(), 'save,enter'); same(await h.chips(), ['chip:남학생']); eq(await h.focus(), 'pk');
});
await T('같은 값을 고르면 저장 없이 닫힘 · Esc = 판만 닫음 · 한 번 더 = 고름 풀림', async (p) => {
  const h = H(p, 'one'); await h.press(); await K(p, 'Enter', 'Enter'); eq(await h.log(), 'enter'); eq(await h.saved(), '여학생');
  await K(p, 'Enter', 'ArrowUp', 'Escape'); eq(await h.open(), false); eq(await h.mode(), 'sel'); eq(await h.saved(), '여학생'); eq(await h.log(), 'enter,cancel'); await K(p, 'Escape'); eq(await h.mode(), ''); eq(await h.log(), 'enter,cancel,drop');
});
await T('줄을 눌러 고름 · 열린 칸을 다시 누름 = 판만 닫음 · 밖을 누름 = 닫히고 고름 풀림', async (p) => {
  const h = H(p, 'one'); await h.press(); await h.press(); await h.row('남학생'); await tick(p); eq(await h.saved(), '남학생'); eq(await h.open(), false); eq(await h.mode(), 'sel');
  await h.press(); eq(await h.open(), true); await h.press(); eq(await h.open(), false); eq(await h.mode(), 'sel');
  await h.press(); eq(await h.open(), true); await p.mouse.click(700, 900); await tick(p); eq(await h.open(), false); eq(await h.mode(), ''); eq(await h.log(), 'save,enter,cancel,drop');
});
await T('여럿: 넣고 뺄 때마다 저장 · 열린 채 · 고른 수 · Esc 로 닫음', async (p) => {
  const h = H(p, 'many'); await h.press(); await h.press(); eq(await h.find(), true); same(await h.checked(), ['주황', '초록']);
  await h.row('파랑'); await tick(p); eq(await h.saved(), '주황, 초록, 파랑'); eq(await h.open(), true); await h.row('주황'); await tick(p); eq(await h.saved(), '초록, 파랑'); same(await h.chips(), ['chip:초록', 'chip:파랑']);
  eq(await p.locator('#many .pk-cnt').textContent(), '2개 고름'); await K(p, 'Escape'); eq(await h.open(), false); eq(await h.mode(), 'sel');
});
await T('상태: 흐린 줄은 방향키가 건너뛰고, 누르면 이유만 알림', async (p) => {
  const h = H(p, 'state'); await h.press(); await K(p, 'Enter', 'ArrowUp'); eq(await h.act(), '문의'); await h.row('퇴원'); await tick(p); eq(await h.open(), true); eq(await h.saved(), '재원'); eq(await h.note(), '퇴원은 수강을 끝내면 바뀝니다'); eq(await h.log(), '');
});
await T('상태 = 점 + 글자 · ⋯ 를 누르거나 손잡이를 끌면 까닭만 알리고 색 · 순서는 그대로', async (p) => {
  const h = H(p, 'state'), q = (x) => p.locator('#state ' + x); same(await h.chips(), ['st:재원']); eq(await h.css('.pk-dot', 'backgroundColor'), 'rgb(46, 158, 87)'); await h.press(); await h.press(); await tick(p);
  const n0 = await h.rows(); eq(await q('.pk-row .pk-chip').count(), 0); eq(await q('.pk-row .pk-dot').count(), 4); eq(await q('.pk-more').count(), 4); eq(await h.find(), false);
  await q('.pk-more').nth(1).click(); await tick(p); eq(await q('.pk-menu').count(), 0); eq(await h.note(), '색은 시스템이 정한 대로 따릅니다'); await shot(p, 'pick-state', { x: 0, y: 0, width: 460, height: 560 });
  const a = await q('.pk-grip').nth(0).boundingBox(), c = await q('.pk-row').nth(2).boundingBox(); await p.mouse.move(a.x + 5, a.y + 5); await p.mouse.down(); await p.mouse.move(a.x + 5, c.y + 10, { steps: 4 }); await p.mouse.up(); await tick(p);
  same(await h.rows(), n0); eq(await q('.pk-row.mv, .pk-row.to-a').count(), 0); eq(await h.note(), '순서는 시스템이 정한 대로 따릅니다'); eq(await h.saved(), '재원'); await K(p, 'ArrowDown'); eq(await h.note(), '', '다음 동작에 사라짐'); eq(await h.open(), true);
});
await T('이어진 값: 긴 이름은 자르지 않고 줄바꿈(닫힌 칸 · 목록)', async (p) => {
  const h = H(p, 'long'); await h.press(); await h.press(); await tick(p);
  const cut = await p.evaluate(() => [...document.querySelectorAll('#long .pk-link')].map((e) => e.scrollWidth > e.clientWidth && getComputedStyle(e).display !== 'inline')); eq(cut.includes(true), false);
  eq((await p.locator('#long .pk-vals .pk-link').first().boundingBox()).height > 30, true); eq((await p.locator('#long .pk-row', { hasText: '별관' }).boundingBox()).height > 40, true); await shot(p, 'pick-long');
});
await T('이어진 값: 찾기 칸에 초점 · 글로 거름 · 없으면 빈 글 · Enter 로 고름', async (p) => {
  const h = H(p, 'link'); await h.press(); await h.press(); await tick(p); eq(await h.find(), true); eq(await h.focus(), 'pk-find');
  await shot(p, 'pick-open-linked', { x: 0, y: 300, width: 460, height: 300 });
  await p.keyboard.type('고등'); await tick(p); same(await h.rows(), ['하다고등학교고']); await K(p, 'Enter'); eq(await h.saved(), '하다고등학교'); same(await h.chips(), ['link:하다고등학교']); eq(await h.focus(), 'pk');
  await K(p, 'Enter'); await p.keyboard.type('없는'); await tick(p); same(await h.rows(), []); eq(await p.locator('#link .pk-none').textContent(), "'없는' 찾는 결과가 없습니다");
});
await T('고른 채 글자 = 그 글자로 열림 · Tab = 옮겨 둔 줄을 고르고 옆 칸으로', async (p) => {
  const h = H(p, 'open'); await h.press(); await p.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: '방', bubbles: true, cancelable: true }))); await tick(p); eq(await h.focus(), 'pk-find'); eq(await h.open(), true); same(await h.rows(), ['방문', "'방' 추가"]); await K(p, 'ArrowDown', 'ArrowUp', 'Tab'); eq(await h.saved(), '방문'); eq(await h.open(), false); eq(await h.mode(), ''); eq(await h.log(), 'save,next');
});
await T('열린 목록: 없는 글 = 추가 줄 → Enter 로 새 값을 더하고 고름(다시 열면 목록에 있음)', async (p) => {
  const h = H(p, 'open'); await h.press(); await K(p, 'Enter'); await p.keyboard.type('소개 행사'); await tick(p); same(await h.rows(), ["'소개 행사' 추가"]); await K(p, 'Enter');
  eq(await h.saved(), '소개 행사'); eq(await h.log(), 'save,enter'); same(await h.chips(), ['chip:소개 행사']); await K(p, 'Enter'); eq((await h.rows()).includes('소개 행사'), true); same(await h.checked(), ['소개 행사']);
});
await T('옵션 고치기: 입력창 · 검색창 · 줄(손잡이 · 이름 · ✓ · ⋯) · 손잡이를 끌면 순서 · ⋯ = 색 · 이름', async (p) => {
  const h = H(p, 'open'); await h.press(); await h.press(); await tick(p); eq(await h.find(), true); const q = (x) => p.locator('#open ' + x), n0 = await h.rows(); eq(await q('.pk-grip').count(), n0.length); eq(await q('.pk-more').count(), n0.length); await shot(p, 'pick-edit');
  const a = await q('.pk-grip').nth(0).boundingBox(), c = await q('.pk-row').nth(2).boundingBox(); await p.mouse.move(a.x + 5, a.y + 5); await p.mouse.down(); await p.mouse.move(a.x + 5, c.y + 10, { steps: 4 }); await p.waitForTimeout(250); await shot(p, 'pick-drag');
  const tops = () => q('.pk-row').evaluateAll((L) => L.map((x) => x.getBoundingClientRect().top)), T0 = await tops(), pitch = c.y - (await q('.pk-row').nth(1).evaluate((x) => x.offsetTop + x.parentNode.getBoundingClientRect().top - x.parentNode.offsetTop)); eq(Math.round(T0[2]), Math.round(c.y - pitch), '셋째 줄이 한 칸 위로 비켜남'); eq(T0[0] > T0[2], true, '잡은 줄은 손을 따라감');
  await p.mouse.up(); await tick(p); const T1 = await tops(); await p.waitForTimeout(250); const T2 = await tops(); eq(T1[2] !== T2[2], true, '놓으면 미끄러져 들어감'); eq(Math.round(T2[2]), Math.round(c.y), '끝나면 제자리');
  same((await h.rows()).slice(0, 3), [n0[1], n0[2], n0[0]]); eq(await h.saved() || '', '', '값은 그대로'); eq(await h.open(), true);
  await q('.pk-more').nth(0).click(); await tick(p); eq(await h.focus(), 'pk-name'); await shot(p, 'pick-menu'); await q('.pk-menu [data-v="빨강"]').click(); await tick(p); eq(await q('.pk-menu [data-v="빨강"]').getAttribute('aria-checked'), 'true');
  await p.keyboard.press('Control+a'); await p.keyboard.type(n0[2]); await K(p, 'Enter'); eq(await q('.pk-menu').count(), 1, '겹친 이름은 그대로 열어 둠'); eq(await h.note(), '같은 이름이 이미 있습니다');
  await p.keyboard.press('Control+a'); await p.keyboard.type('찾아옴'); await K(p, 'Enter'); eq(await q('.pk-menu').count(), 0); eq((await h.rows())[0], '찾아옴'); eq(await h.focus(), 'pk-find');
  await q('.pk-more').nth(1).click(); await tick(p); await p.keyboard.type('버림'); await K(p, 'Escape'); eq((await h.rows())[1], n0[2]); eq(await h.open(), true, '⋯ 판만 닫힘');
  await q('.pk-more').nth(2).click(); await tick(p); await q('.pk-del').click(); await tick(p); eq(await q('.pk-menu').count(), 0); eq((await h.rows()).length, n0.length - 1, '삭제');
  await h.row('찾아옴'); eq(await h.saved(), '찾아옴'); eq(await h.open(), false);
});
await T('고른 채 Delete = 값 비우기 · 못 고치는 칸 = 열리지 않고 이유', async (p) => {
  const h = H(p, 'one'); await h.press(); await K(p, 'Delete'); eq(await h.saved(), ''); same(await h.chips(), ['ph:비어 있음']);
  const k = H(p, 'lock'); await k.press(); await k.press(); eq(await k.open(), false); await K(p, 'Enter', 'Delete'); eq(await k.saved(), '남학생'); eq(await k.log(), 'drop,notice,notice,notice'.slice(5));
});
await T('아래쪽 칸: 판이 위로 열림', async (p) => { const h = H(p, 'low'); await p.setViewportSize({ width: 900, height: 760 }); await h.press(); await h.press(); await tick(p); eq(await h.up(), true); });

await browser.close();
let bad = 0; for (const r of results) { console.log((r[0] ? 'ok   ' : 'FAIL ') + r[1]); if (!r[0]) { bad++; console.log('     ' + String(r[2] && r[2].message).split('\n').slice(0, 6).join('\n     ')); } }
console.log('\n시험 ' + results.length + '개 · 통과 ' + (results.length - bad) + ' · 실패 ' + bad + ' · ' + ((Date.now() - t0) / 1000).toFixed(1) + '초');
process.exit(bad ? 1 : 0);
