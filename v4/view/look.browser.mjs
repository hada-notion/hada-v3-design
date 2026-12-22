// 보기 묶음 시험판에서 표 칸의 보이는 꼴 · 줄 아이콘 · 칸 테두리 색을 브라우저로 눌러 보는 시험. 돌리기: node v4/view/look.browser.mjs   (캡처도 남기려면 SHOTS=<폴더> → look-*.png)
// 규칙: 서버 저장소 docs/기준/화면/상태.md 2 · 3장(저장됨 초록 · 추정 값 주황 점선 · 여기 있음 · 성격 색) · docs/결정/화면/줄-아이콘.md
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = http.createServer(async (q, r) => {
  try { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT)) throw 0; const b = await readFile(f); r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); }
  catch (e) { r.writeHead(404); r.end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const URL0 = 'http://127.0.0.1:' + server.address().port + '/v4/view/demo.html';
const SHOTS = process.env.SHOTS || '';
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })).newPage();
const errs = []; page.on('pageerror', (e) => errs.push(String(e)));

let pass = 0, fail = 0; const bad = [];
const eq = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((what || '값') + ': ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b)); };
const yes = (v, what) => { if (!v) throw new Error(what + ' 가 아님'); };
async function t(name, fn) {
  await page.goto('about:blank'); await page.goto(URL0); await page.waitForSelector('.tb-row'); await page.waitForFunction(() => !!window.hadaTable);
  try { await fn(); pass++; console.log('  통과  ' + name); } catch (e) { fail++; bad.push(name); console.log('  실패  ' + name + '\n        ' + String(e.message).split('\n')[0]); }
}
const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'look-' + n + '.png') }); };
const M = '[data-part="메뉴 페이지"] ', I = '[data-part="개별 페이지"] ';
const ci = (col) => page.evaluate((col) => hadaTable.tbl.state().order.indexOf(col), col);
const cell = async (ri, col) => page.locator(M + '.tb-row[data-ri="' + ri + '"] [data-ci="' + (await ci(col)) + '"]');
const val = (ri, col) => page.evaluate(([ri, col]) => hadaTable.data['s' + (ri + 1)][col], [ri, col]);
const key = (k) => page.keyboard.press(k);
const wait = (ms = 120) => page.waitForTimeout(ms);
const scrollX = async (x) => { await page.locator(M + '.tbx').evaluate((e, x) => { e.scrollLeft = x; }, x); await wait(); };
const line = (root, label) => page.locator(root + '.if-r').filter({ has: page.locator('.if-l', { hasText: new RegExp('^' + label + '$') }) });
const css = (loc, prop) => loc.evaluate((e, prop) => getComputedStyle(e)[prop], prop);
/* 글이 칸 오른쪽 끝(칸 여백)에 붙었는가 */
const right = (loc) => loc.evaluate((e) => { const c = e.getBoundingClientRect(), t = e.querySelector('.tb-t').getBoundingClientRect(); return c.right - t.right < t.left - c.left; });
const GREEN = await (async () => { await page.goto(URL0); return page.evaluate(() => { const d = document.createElement('i'); d.style.color = 'var(--초록-6)'; document.body.appendChild(d); const c = getComputedStyle(d).color; d.remove(); return c; }); })();

console.log('표 칸의 보이는 꼴 · 줄 아이콘 · 칸 테두리 · ' + URL0);

await t('표 칸 = 입력기의 보이는 꼴: 금액 쉼표 + 원 · 단위 글 · 오른쪽 정렬 · 전화 하이픈 · 빈 칸은 비움', async () => {
  eq(await (await cell(0, 'fee')).innerText(), '180,000원'); yes(await right(await cell(0, 'fee')), '금액 오른쪽 정렬'); yes(!(await right(await cell(0, 'phone'))), '전화 왼쪽 정렬');
  eq(await (await cell(0, 'phone')).innerText(), '010-0000-0000');
  await scrollX(9999);
  eq(await (await cell(2, 'left')).innerText(), '2회'); yes(await right(await cell(2, 'left')), '단위 오른쪽 정렬'); eq(await (await cell(1, 'left')).innerText(), '', '빈 칸');
  await (await cell(1, 'left')).click(); await page.keyboard.type('12'); await key('Enter'); await wait(); eq(await val(1, 'left'), '12'); eq(await (await cell(1, 'left')).innerText(), '12회');
  await shot('cells');
});
await t('체크 칸: 체크 모양으로 보임 · 한 번 = 고름 · 한 번 더 · Enter = 바뀜 · 글자는 아무 일 없음 · 보조창 줄과 같은 값', async () => {
  await scrollX(9999); const c = await cell(4, 'hold'), d = await cell(0, 'hold');
  eq(await c.innerText(), '', '글자 없음'); eq(await c.locator('.in-k-b.on').count(), 1); eq(await d.locator('.in-k-b').count(), 1); eq(await d.locator('.in-k-b.on').count(), 0);
  await d.click(); await wait(); eq(await val(0, 'hold'), false, '한 번 = 고르기만'); yes(await d.evaluate((e) => e.classList.contains('sel')), '고른 칸');
  await d.click(); await wait(); eq(await val(0, 'hold'), true, '한 번 더'); eq(await d.locator('.in-k-b.on').count(), 1);
  await key('Enter'); await wait(); eq(await val(0, 'hold'), false, 'Enter'); await page.keyboard.type('a'); await wait(); eq(await val(0, 'hold'), false, '글자');
  eq(await page.evaluate(() => { const s = hadaTable.tbl.state(); return s.sel.col; }), 'hold', '그 칸에 머묾');
  await line(M + '.as ', '등록 보류').locator('.in-k-b').click(); await wait(); eq(await val(0, 'hold'), true, '보조창 줄'); eq(await d.locator('.in-k-b.on').count(), 1);
  await key('Control+z'); await wait(); eq(await val(0, 'hold'), false, '되돌리기');
});
await t('줄 아이콘: 이름 칸 앞 둥근 사각(20) · 메뉴 모양 · 색은 명세가 건넨 상태 색', async () => {
  const a = (await cell(0, 'name')).locator('.ri'), b = (await cell(6, 'name')).locator('.ri');   /* 첫 줄 = 재원 · 일곱째 줄 = 휴원 */
  const bx = await a.boundingBox(), tx = await (await cell(0, 'name')).locator('.cl-t').boundingBox(); eq([bx.width, bx.height], [20, 20]); eq(await a.locator('svg').count(), 1);
  yes(Math.abs(bx.y + bx.height / 2 - (tx.y + tx.height / 2)) <= 1, '아이콘과 이름이 세로 가운데');
  eq(await (await cell(0, 'name')).innerText(), await val(0, 'name'));
  yes((await css(a, 'backgroundColor')) !== (await css(b, 'backgroundColor')), '상태마다 다른 색');
});
await t('저장됨: 값이 바뀌면 그 칸 · 보조창 줄에 초록 테두리가 떴다 사라짐 · 되돌리기도 같음', async () => {
  const c = await cell(1, 'fee'); await c.click(); await page.keyboard.type('250000'); await key('Enter'); await wait(60);
  eq(await c.locator('.kr.ok').count(), 1); yes((await css(c.locator('.kr.ok'), 'boxShadow')).includes(GREEN), '초록 테두리');
  const r = line(M + '.as ', '수강료').locator('.if-v > .kr'); yes(await r.evaluate((e) => e.classList.contains('ok')), '보조창 줄'); await shot('saved');
  await wait(1200); eq(await c.locator('.kr').count(), 0, '사라짐'); yes(!(await r.evaluate((e) => e.classList.contains('ok'))), '보조창 줄도 사라짐');
  await key('Control+z'); await wait(60); eq(await c.locator('.kr.ok').count(), 1, '되돌리기'); eq(await (await cell(0, 'fee')).locator('.kr').count(), 0, '다른 칸은 그대로');
});
await t('추정 값: 주황 점선 테두리 + 흐린 글 (추정) — 표 칸 · 보조창 줄 · 값을 넣으면 사라짐', async () => {
  const c = await cell(5, 'birth'); eq(await c.innerText(), '2008(추정)'); eq(await css(c.locator('.kr.est'), 'outlineStyle'), 'dashed'); eq(await (await cell(4, 'birth')).locator('.kr').count(), 0);
  await c.click(); await wait(); const r = line(M + '.as ', '생년').locator('.if-v > .kr');
  await (await cell(5, 'grade')).click(); await wait(); eq(await r.innerText(), '2008(추정)'); eq(await css(r, 'outlineStyle'), 'dashed'); await shot('est');
  await c.click(); await page.keyboard.type('2009'); await key('Enter'); await wait(); eq(await c.innerText(), '2009'); eq(await c.locator('.kr.est').count(), 0);
});
await t('여기 있음: 보조창에서 개별 페이지로 가면 보던 줄에 파랑 테두리 · 누르면 꺼짐 / 이어진 값 판 열림 = 진한 회색 테두리', async () => {
  await (await cell(2, 'phone')).click(); await wait(); await page.locator(M + '.as [data-pg="expand"]').click(); await page.waitForSelector(I + '.if-r');
  const r = line(I, '전화').locator('.if-v > .kr'); yes(await r.evaluate((e) => e.classList.contains('here')), '여기 있음'); eq(await page.locator(I + '.kr.here').count(), 1);
  await line(I, '다니는 학교').click(); await wait(); eq(await page.locator(I + '.kr.here').count(), 0, '누르면 꺼짐');
  await line(I, '다니는 학교').click(); await wait(); eq(await page.locator(I + '.pk.on.link').count(), 1); await key('Escape');
  await line(I, '성별').click(); await line(I, '성별').click(); await wait(); eq(await page.locator(I + '.pk.on').count(), 1); eq(await page.locator(I + '.pk.on.link').count(), 0, '옵션 칸은 파랑');
});

if (errs.length) { fail++; console.log('  쪽 오류: ' + errs.join(' | ')); }
console.log('\n통과 ' + pass + ' · 실패 ' + fail + (bad.length ? '\n실패: ' + bad.join(' / ') : ''));
await browser.close(); server.close();
process.exit(fail ? 1 : 0);
