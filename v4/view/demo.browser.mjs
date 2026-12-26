// 보기 묶음 시험판을 브라우저로 눌러 보는 시험(표 시험 + 묶음 시험). 돌리기: node v4/view/demo.browser.mjs   (캡처도 남기려면 SHOTS=<폴더>)
// 작은 정적 서버를 띄워 demo.html 을 열고, 단축키 문서의 줄을 실제 누름 · 키로 확인한다. 한글은 조합(IME)을 브라우저에 직접 넣어 흉내 낸다(실제 한글 자판은 아님).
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
const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
const page = await ctx.newPage();
const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
page.on('filechooser', () => {});

let pass = 0, fail = 0; const bad = [];
const eq = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((what || '값') + ': ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b)); };
const yes = (v, what) => { if (!v) throw new Error(what + ' 가 아님'); };
/* PART=0/3 = 시험을 셋으로 나눠 그 첫째 몫만(함께 돌려 빨리 끝내기) — 없으면 모두 */
const ONLY = process.env.ONLY || '';
const [PART, PARTS] = (process.env.PART || '0/1').split('/').map(Number); let turn = 0;
async function t(name, fn) {
  if (turn++ % PARTS !== PART || !name.includes(ONLY)) return;
  await page.goto('about:blank'); await page.goto(URL0); await page.waitForSelector('.tb-row'); await page.waitForFunction(() => !!window.hadaTable);
  try { eq(await mode(), false, '새로 들어오면 읽기 모드'); await fn(); pass++; console.log('  통과  ' + name); } catch (e) { fail++; bad.push(name); console.log('  실패  ' + name + '\n        ' + String(e.message).split('\n')[0]); }
}
/* 편집 모드 한 곳(info/mode.mjs) — 시험판은 틀 없이 묶음만 띄워 하단 바가 없다. 그래서 하단 바 단추(app.js 의 [data-bb] 누름 = 초점을 풀고 MODE.set · cancel · save)가 하는 일을 그대로 부른다.
   mode() 지금 편집 모드인가 · held() 모아 둔 값 수(하단 바의 「저장」/「완료」를 가름) · edit() 「편집」 · save() 「저장」(「완료」) · cancel() 「취소」 */
const bb = (k) => page.evaluate(async (k) => { const { MODE } = await import('/v4/info/mode.mjs'); if (k === 'on') return MODE.on(); if (k === 'n') return MODE.count();
  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); await new Promise((ok) => setTimeout(ok, 0));
  if (k === 'edit') MODE.set(true); else if (k === 'cancel') MODE.cancel(); else await MODE.save(); return MODE.on(); }, k);
const mode = () => bb('on'), held = () => bb('n');
const edit = async () => { eq(await mode(), false, '편집을 누르기 전 = 읽기 모드'); eq(await bb('edit'), true, '편집 모드'); await page.waitForTimeout(80); };
const save = async () => { eq(await mode(), true, '저장을 누르기 전 = 편집 모드'); eq(await bb('save'), false, '저장 뒤 = 읽기 모드'); await page.waitForTimeout(120); };
const cancel = async () => { eq(await mode(), true, '취소를 누르기 전 = 편집 모드'); eq(await bb('cancel'), false, '취소 뒤 = 읽기 모드'); await page.waitForTimeout(120); };
const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'table-try-' + n + '.png') }); };
const cell = (ri, ci) => page.locator('.tb-row[data-ri="' + ri + '"] [data-ci="' + ci + '"]');
const sel = () => page.evaluate(() => { const s = hadaTable.tbl.state(); return s.sel ? [s.rows.indexOf(s.sel.row), s.order.indexOf(s.sel.col)] : null; });
const range = () => page.evaluate(() => { const s = hadaTable.tbl.state(); return s.end ? [s.rows.indexOf(s.sel.row), s.rows.indexOf(s.end.row), s.order.indexOf(s.sel.col), s.order.indexOf(s.end.col)] : null; });
const val = (ri, col) => page.evaluate(([ri, col]) => hadaTable.data['s' + (ri + 1)][col], [ri, col]);
const editing = () => page.evaluate(() => { const a = document.activeElement; return !!a && a.classList.contains('in-t') && !a.classList.contains('idle'); });
const typed = () => page.evaluate(() => document.activeElement.value);
/* 보조창이 보이는 것: '그 줄 이름 · 고른 정보 줄 이름' — 닫혀 있으면 '아직 없음' */
const aside = () => page.evaluate(() => { const a = document.querySelector('[data-part="메뉴 페이지"] .as'); if (!a) return '아직 없음'; const on = a.querySelector('.if-r.on .if-l'); return a.querySelector('.as-t').textContent + ' · ' + (on ? on.textContent : ''); });
const note = () => page.evaluate(() => { const e = document.querySelector('.toast'); return e ? e.textContent : '없음'; });
const order = () => page.evaluate(() => hadaTable.tbl.state().order.join(','));
const width = (col) => page.evaluate((col) => hadaTable.tbl.state().cols[col].w, col);
const rowsDrawn = () => page.locator('.tb-row').count();
const key = (k) => page.keyboard.press(k);
const scrollX = async (x) => { await page.locator('[data-part="메뉴 페이지"] .tbx').evaluate((e, x) => { e.scrollLeft = x; }, x); await page.waitForTimeout(80); };   /* 열이 많아 보이는 열만 그림 — 창 밖 열을 보려면 옆으로 굴림 */
const keys = async (k, n) => { for (let i = 0; i < n; i++) await page.keyboard.press(k); };
const mid = async (loc) => { const b = await loc.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2, b]; };
async function drag(x0, y0, x1, y1, steps = 8) { await page.mouse.move(x0, y0); await page.mouse.down(); await page.mouse.move(x1, y1, { steps }); await page.mouse.up(); }

console.log('표 시험판 · ' + URL0);

// ── 1장: 한 번 = 고름 + 보조창 신호, 한 번 더 = 입력창 ──
await t('처음: 줄 200개인데 보이는 줄만 그림', async () => { yes(await rowsDrawn() < 60, '그린 줄 수 60 미만'); eq(await page.evaluate(() => hadaTable.tbl.state().rows.length), 200); await shot('1-first'); });
await t('누름 한 번 = 칸 고름 + 띠에 보조창 신호(입력창 아님)', async () => {
  await cell(2, 1).click(); eq(await sel(), [2, 1]); eq(await aside(), (await val(2, 'name')) + ' · 학년'); eq(await editing(), false);
  yes(await cell(2, 1).evaluate((e) => e.classList.contains('sel')), '고른 칸 바탕'); await shot('2-picked');
});
await t('고른 칸을 한 번 더 누름 = 입력창(값 그대로) · Esc = 버림', async () => {
  await cell(5, 1).click(); await page.waitForTimeout(700); await cell(5, 1).click(); eq(await editing(), false, '읽기 모드 = 한 번 더 눌러도 안 열림'); await edit();
  const g0 = await val(2, 'grade'); await cell(2, 1).click(); await page.waitForTimeout(700); await cell(2, 1).click();
  eq(await editing(), true); eq(await typed(), await val(2, 'grade'));
  await page.keyboard.type('zz'); await key('Escape'); eq(await editing(), false); eq(await val(2, 'grade'), g0); eq(await sel(), [2, 1]);
});
await t('두 번 누르기(더블클릭) = 입력창', async () => { await cell(3, 2).dblclick(); eq(await editing(), false, '읽기 모드 = 안 열림'); eq(await sel(), [3, 2]); await edit(); await cell(3, 2).dblclick(); eq(await editing(), true); eq(await sel(), [3, 2]); });
await t('방향키로 옮긴 칸에서 Enter 한 번 = 바로 입력창(글 · 고르기 판 · 날짜 판) · 고른 칸을 누름 = 입력창', async () => {
  await cell(2, 1).click(); await key('ArrowDown'); await key('Enter'); eq(await editing(), false, '읽기 모드 = Enter 로 안 열림'); await cell(3, 1).click(); eq(await editing(), false, '읽기 모드 = 고른 칸을 눌러도 안 열림'); await edit();
  await cell(2, 1).click(); const a0 = await aside(); await key('ArrowDown'); eq(await sel(), [3, 1]);
  await key('Enter'); eq(await editing(), true); eq(await typed(), await val(3, 'grade')); eq(await aside(), a0, '보조창은 그대로'); await key('Escape');
  await cell(2, 1).click(); await key('ArrowDown'); await cell(3, 1).click(); eq(await editing(), true); await key('Escape');
  await scrollX(1000); await cell(2, 12).click(); await key('ArrowDown'); await key('Enter'); await page.waitForTimeout(200); eq(await page.locator('.pk-pop').count(), 1, '고르기 판'); await key('Escape');
  await cell(2, 15).click(); await key('ArrowDown'); await key('Enter'); await page.waitForTimeout(300); eq(await page.locator('hada-range').count(), 1, '날짜 판'); await key('Escape');
});
await t('읽기 모드 예외: 체크 칸은 「편집」 없이 바로 바뀜', async () => {
  await scrollX(9999); const n = (await order()).split(',').indexOf('hold'), h0 = await val(1, 'hold'); await cell(1, n).click(); await key('Enter'); await page.waitForTimeout(150); eq(await mode(), false); eq(await val(1, 'hold'), !h0);
});
await t('F2 = 바로 입력창(보조창 신호 없이)', async () => {
  await cell(2, 1).click(); await key('ArrowDown'); await key('F2'); eq(await editing(), false, '읽기 모드 = F2 로 안 열림'); await edit();
  await cell(2, 1).click(); await key('ArrowDown'); const a0 = await aside();
  await key('F2'); eq(await editing(), true); eq(await aside(), a0);
});
await t('글자 = 덮어쓰기로 입력창 · 입력 뒤 Enter = 저장하고 그 칸에 머묾', async () => {
  const s0 = await val(3, 'subject'); await cell(2, 7).click(); await key('ArrowDown'); await page.keyboard.type('논술'); eq(await editing(), false, '읽기 모드 = 글자로 안 열림'); await key('Enter'); eq(await val(3, 'subject'), s0, '읽기 모드 = 안 바뀜'); await edit();
  await cell(2, 7).click(); await key('ArrowDown'); await page.keyboard.type('논술');
  eq(await editing(), true); eq(await typed(), '논술'); await shot('3-typing');
  await key('Enter'); eq(await editing(), false); eq(await val(3, 'subject'), '논술'); eq(await sel(), [3, 7]);
  eq(await cell(3, 7).innerText(), '논술');
});
await t('Tab = 저장하고 옆 칸 · 줄 끝 칸의 Tab = 그 줄 첫 칸 · Shift+Tab = 아무 일 없음', async () => {
  await edit(); await cell(1, 9).click(); await key('F2'); await page.keyboard.type(' 보강'); await key('Tab');
  eq(await editing(), false); yes((await val(1, 'memo')).endsWith('보강'), '저장'); eq(await sel(), [1, 10]);
  await key('Tab'); eq(await sel(), [1, 11]); await keys('Tab', 10); eq(await sel(), [1, 21]); await key('Tab'); eq(await sel(), [1, 0]);
  await key('ArrowRight'); await key('Shift+Tab'); eq(await sel(), [1, 1]);
  await key('F2'); await page.keyboard.type('9'); await key('Shift+Tab'); eq(await editing(), false); eq(await sel(), [1, 1]);
});
await t('Esc = 버림(값 그대로 · 칸 고른 채)', async () => {
  await edit(); await cell(4, 8).click(); const v0 = await val(4, 'cls'); await page.keyboard.type('없는반'); eq(await editing(), true); await key('Escape');
  eq(await editing(), false); eq(await val(4, 'cls'), v0); eq(await sel(), [4, 8]);
});
await t('금액 = 치는 중 쉼표 · 저장 값은 숫자 글', async () => {
  await edit(); await cell(0, 6).click(); await page.keyboard.type('250000'); eq(await typed(), '250,000'); await key('Enter');
  eq(await val(0, 'fee'), '250000'); eq(await cell(0, 6).innerText(), '250,000원'); await scrollX(600); eq(await cell(0, 11).innerText(), '750,000원');
});
await t('틀린 꼴(전화) = 붙잡고 오류 글 · 다른 칸을 눌러도 안 넘어감 · Esc 로 버림', async () => {
  await edit(); await cell(2, 3).click(); const v0 = await val(2, 'phone'); await page.keyboard.type('12'); await key('Enter');
  eq(await editing(), true); eq(await page.locator('.in-t-err').innerText(), '번호 꼴이 맞지 않습니다'); await shot('5-error-held');
  await cell(5, 1).click(); await page.waitForTimeout(50); eq(await editing(), true); eq(await sel(), [2, 3]); eq(await val(2, 'phone'), v0);
  await key('Escape'); eq(await editing(), false); eq(await page.locator('.in-t-err').count(), 0);
});
await t('틀린 꼴(번호) = 붙잡음 · 고치면 저장', async () => {
  await edit(); await cell(2, 5).click(); await page.keyboard.type('20가'); await key('Tab'); eq(await editing(), true); eq(await sel(), [2, 5]);
  await key('Backspace'); await page.keyboard.type('11'); await key('Enter'); eq(await editing(), false); eq(await val(2, 'birth'), '2011');
});
await t('입력 중 다른 칸 누름 = 저장하고 그 칸 고름', async () => {
  const c0 = await val(2, 'cls'); await cell(2, 8).click(); await page.keyboard.type('새반'); await cell(4, 2).click(); eq(await val(2, 'cls'), c0, '읽기 모드 = 안 바뀜'); await edit();
  await cell(2, 8).click(); await page.keyboard.type('새반'); await cell(4, 2).click();
  eq(await editing(), false); eq(await val(2, 'cls'), '새반'); eq(await sel(), [4, 2]);
});

// ── 2장: 이동 · 굴림 ──
await t('방향키 이동 · 표 끝에서 멈춤', async () => {
  await cell(0, 0).click(); await key('ArrowUp'); await key('ArrowLeft'); eq(await sel(), [0, 0]);
  await key('ArrowDown'); await key('ArrowRight'); eq(await sel(), [1, 1]);
  await keys('ArrowRight', 25); eq(await sel(), [1, 21]);
});
await t('아래로 끝까지 = 고른 칸이 보이게 굴림 · 보이는 줄만 그림 · 맨 끝에서 멈춤', async () => {
  await cell(0, 2).click(); await keys('ArrowDown', 60); eq(await sel(), [60, 2]);
  const inView = async (ri) => { const b = await cell(ri, 2).boundingBox(), g = await page.locator('[data-part="메뉴 페이지"] .tbx').boundingBox(); return b && b.y >= g.y + 40 && b.y + b.height <= g.y + g.height + 1; };
  yes(await inView(60), '60째 줄이 보임'); yes(await rowsDrawn() < 60, '그린 줄 수 60 미만'); eq(await cell(0, 2).count(), 0, '첫 줄은 안 그림');
  await keys('ArrowDown', 150); eq(await sel(), [199, 2]); yes(await inView(199), '끝 줄이 보임'); yes(await rowsDrawn() < 60, '그린 줄 수 60 미만'); await shot('6-scrolled');
  await key('F2'); eq(await editing(), false, '읽기 모드 = 안 열림'); await edit(); await cell(199, 2).click(); await key('F2'); eq(await editing(), true); await page.keyboard.type('끝'); await key('Enter'); yes((await val(199, 'school')).endsWith('끝'), '끝 줄 저장');
});
await t('마우스로 굴려 고른 줄이 멀어져도 키가 살아 있음', async () => {
  await cell(1, 1).click(); await page.mouse.wheel(0, 3000); await page.waitForTimeout(150);
  yes(await cell(1, 1).count() === 1, '고른 줄은 남겨 둠'); await key('ArrowDown'); eq(await sel(), [2, 1]);
  const b = await cell(2, 1).boundingBox(), g = await page.locator('[data-part="메뉴 페이지"] .tbx').boundingBox(); yes(b.y >= g.y && b.y < g.y + g.height, '고른 칸으로 다시 굴림');
});

// ── 범위 ──
await t('Shift+방향키 = 같은 열 범위(옆으로는 안 넓어짐) · Esc = 범위 풀기', async () => {
  await cell(1, 8).click(); await keys('Shift+ArrowDown', 2); await key('Shift+ArrowRight');
  eq(await range(), [1, 3, 8, 8]); eq(await page.locator('.tb-c.rg').count(), 3); await shot('4-range');
  const g = await page.locator('.tb-ring.many').boundingBox(), c = await cell(1, 8).boundingBox(); eq([Math.round(g.width), Math.round(g.height)], [Math.round(c.width), 45 * 3 - 1], '범위 테두리 크기');
  await key('Escape'); eq(await range(), null); eq(await sel(), [1, 8]);
});
await t('Shift+누름으로는 범위를 안 잡음', async () => { await cell(1, 8).click(); await cell(4, 8).click({ modifiers: ['Shift'] }); eq(await range(), null); eq(await sel(), [1, 8]); });
await t('끌기 = 같은 열 범위 · 끈 직후 누름은 무시', async () => {
  const [x0, y0] = await mid(cell(1, 7)), [x1, y1] = await mid(cell(4, 8));
  await drag(x0, y0, x1, y1); eq(await range(), [1, 4, 7, 7]); eq(await editing(), false); eq(await aside(), '아직 없음');
});
await t('범위에서 Enter = 한꺼번에 넣기', async () => {
  const b0 = [await val(1, 'cls'), await val(2, 'cls'), await val(3, 'cls'), await val(4, 'cls')]; await cell(1, 8).click(); await keys('Shift+ArrowDown', 2); await key('Enter'); eq(await editing(), false, '읽기 모드 = 안 열림'); await edit();
  await cell(7, 8).click(); await cell(1, 8).click(); await keys('Shift+ArrowDown', 2); await key('Enter'); eq(await editing(), true);
  await page.keyboard.press('Control+A'); await page.keyboard.type('특별반'); await key('Enter');
  eq([await val(1, 'cls'), await val(2, 'cls'), await val(3, 'cls'), await val(4, 'cls')], ['특별반', '특별반', '특별반', b0[3]]);
  await key('Control+z'); eq([await val(1, 'cls'), await val(2, 'cls'), await val(3, 'cls')], b0.slice(0, 3), '한 번에 되돌림');
});
await t('범위에서 글자 = 한꺼번에 넣기', async () => {
  const b0 = [await val(5, 'subject'), await val(6, 'subject')]; await cell(5, 7).click(); await key('Shift+ArrowDown'); await page.keyboard.type('코딩'); await key('Enter'); eq([await val(5, 'subject'), await val(6, 'subject')], b0, '읽기 모드 = 안 바뀜'); await edit();
  await cell(9, 7).click(); await cell(5, 7).click(); await key('Shift+ArrowDown'); await page.keyboard.type('코딩'); await key('Enter');
  eq([await val(5, 'subject'), await val(6, 'subject')], ['코딩', '코딩']);
});
await t('채우기 손잡이 끌기 = 아래 칸에 같은 값', async () => {
  await cell(0, 8).click(); const v0 = await val(0, 'cls'), b0 = [await val(1, 'cls'), await val(2, 'cls'), await val(3, 'cls')];
  const h = await page.locator('.tb-fh').boundingBox(), [, y1] = await mid(cell(3, 8));
  await drag(h.x + h.width / 2, h.y + h.height / 2, h.x + h.width / 2, y1); eq([await val(1, 'cls'), await val(2, 'cls'), await val(3, 'cls')], b0, '읽기 모드 = 채워지지 않음');
  await edit(); await cell(7, 8).click(); await cell(0, 8).click(); await drag(h.x + h.width / 2, h.y + h.height / 2, h.x + h.width / 2, y1);
  eq([await val(1, 'cls'), await val(2, 'cls'), await val(3, 'cls'), await val(4, 'cls')], [v0, v0, v0, await val(4, 'cls')]); eq(await range(), [0, 3, 8, 8]);
});
await t('Delete = 지움 · Ctrl+Z = 되돌림 · Ctrl+Y = 다시', async () => {
  await cell(2, 9).click(); await key('Shift+ArrowUp'); const a = [await val(1, 'memo'), await val(2, 'memo')];
  await cell(0, 9).click(); await key('Shift+ArrowDown'); const v0 = await val(0, 'memo'); yes(v0 !== '', '메모가 있는 줄');
  await key('Delete'); eq([await val(0, 'memo'), await val(1, 'memo')], [v0, a[0]], '읽기 모드 = 지워지지 않음'); await edit(); await cell(7, 9).click(); await cell(0, 9).click(); await key('Shift+ArrowDown');
  await key('Delete'); eq([await val(0, 'memo'), await val(1, 'memo')], ['', '']);
  await key('Control+z'); eq([await val(0, 'memo'), await val(1, 'memo')], [v0, a[0]]);
  await key('Control+y'); eq(await val(0, 'memo'), '');
});
await t('Ctrl+C → Ctrl+V(한 칸 · 여러 줄)', async () => {
  await edit(); await cell(0, 2).click(); await key('Control+c'); await scrollX(500); await cell(1, 9).click(); await key('Control+v'); await page.waitForFunction(() => /1칸 고침/.test((document.querySelector('.toast') || {}).textContent));
  eq(await val(1, 'memo'), await val(0, 'school'));
  await scrollX(0); await cell(0, 1).click(); await keys('Shift+ArrowDown', 2); await key('Control+c'); await scrollX(500); await cell(10, 9).click(); await key('Control+v'); await page.waitForFunction(() => /3칸 고침/.test((document.querySelector('.toast') || {}).textContent));
  eq([await val(10, 'memo'), await val(11, 'memo'), await val(12, 'memo')], [await val(0, 'grade'), await val(1, 'grade'), await val(2, 'grade')]); eq(await range(), [10, 12, 9, 9]);
});
await t('붙여넣기: 읽기 모드에서는 이미 있는 줄의 칸에 붙지 않음', async () => {
  const m0 = await val(1, 'memo'); await cell(0, 2).click(); await key('Control+c'); await scrollX(500); await cell(1, 9).click(); await key('Control+v'); await page.waitForTimeout(500); eq(await val(1, 'memo'), m0, '읽기 모드 = 붙지 않음');
});
await t('붙여넣기: 꼴이 안 맞는 칸은 적힌 글이 빨강으로 남고 저장되지 않음 · Esc = 원래 값', async () => {
  await edit(); await cell(0, 2).click(); await key('Control+c'); const p0 = await val(1, 'phone');
  await cell(1, 3).click(); await key('Control+v'); await page.waitForFunction(() => /고칠 칸 1개/.test((document.querySelector('.toast') || {}).textContent)); eq(await val(1, 'phone'), p0); eq((await cell(1, 3).locator('.cl-t').innerText()).trim(), await val(0, 'school')); await key('Escape'); await page.waitForFunction(() => !document.querySelector('.cl-bad'));
});
await t('Ctrl+D · Ctrl+R 은 표가 먹지 않음(값도 그대로)', async () => {
  await edit(); await cell(1, 8).click(); await key('Shift+ArrowDown'); const v = [await val(1, 'cls'), await val(2, 'cls')];
  await page.evaluate(() => { window.__kp = []; window.addEventListener('keydown', (e) => { e.preventDefault = ((f) => function () { window.__kp.push(e.key); return f.call(e); })(e.preventDefault); }, true); });
  await key('Control+d'); await key('Control+r'); eq(await page.evaluate(() => window.__kp), []); eq([await val(1, 'cls'), await val(2, 'cls')], v);
  await key('ArrowDown'); eq(await page.evaluate(() => window.__kp), ['ArrowDown'], '방향키는 표가 먹음');
});
await t('PageDown · End · Ctrl+A · Ctrl+방향키 는 표의 키가 아님', async () => {
  await cell(3, 3).click(); for (const k of ['PageDown', 'PageUp', 'Home', 'End', 'Control+a', 'Control+ArrowDown']) await key(k); eq(await sel(), [3, 3]); eq(await range(), null);
});

// ── 열 ──
await t('열 구분선 끌기 = 너비 · 내용보다 좁게는 안 됨', async () => {
  const g = page.locator('.tb-rs[data-rs="2"]'); const [x, y] = await mid(g);
  await drag(x, y, x + 60, y); eq(await width('school'), 210);
  const [x2, y2] = await mid(g); await drag(x2, y2, x2 - 400, y2); const w = await width('school'); yes(w >= 80 && w < 150, '내용 폭에서 멈춤(' + w + ')');
  yes(await cell(0, 2).evaluate((e) => { const t = e.querySelector('.tb-t'); return t.scrollWidth <= t.clientWidth; }), '글이 안 잘림');
});
await t('열 구분선 두 번 누르기 = 내용에 맞춤', async () => {
  const [x, y] = await mid(page.locator('.tb-rs[data-rs="2"]')); eq(await width('school'), 150);
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.up(); await page.mouse.down(); await page.mouse.up();
  const w = await width('school'); yes(w < 150 && w >= 80, '좁아짐(' + w + ')');
  yes(await cell(0, 2).evaluate((e) => { const t = e.querySelector('.tb-t'); return t.scrollWidth <= t.clientWidth; }), '글이 안 잘림');
});
await t('열 머리 끌어 옮기기 · 고정 열은 안 옮겨짐 · 고정 구역 안으로 못 들어감', async () => {
  const o0 = await order(); const [x, y] = await mid(page.locator('.tb-hc[data-ci="3"]'));
  await drag(x, y, x + 170, y, 12); await page.waitForTimeout(260);
  eq(await order(), 'name,grade,school,parent,phone,birth,fee,subject,cls,memo,state,total,gender,route,from,joined,hold,left,note,tag,doc,pic'); eq(await page.locator('.tb-hc[data-ci="4"] .tb-hl').innerText(), '전화');
  const [x0, y0] = await mid(page.locator('.tb-hc[data-ci="0"]')); await drag(x0, y0, x0 + 300, y0, 12); await page.waitForTimeout(260); yes((await order()).startsWith('name,grade'), '고정 열 그대로');
  const [x1, y1] = await mid(page.locator('.tb-hc[data-ci="2"]')); await drag(x1, y1, x1 - 400, y1, 12); await page.waitForTimeout(260); yes((await order()).startsWith('name,school,grade'), '고정 열 바로 뒤까지만');
  yes(o0 !== await order(), '순서 바뀜'); eq(await aside(), '아직 없음', '열 머리 누름은 칸 누름이 아님');
});
await t('가로로 굴려도 고정 열이 남음', async () => {
  await page.setViewportSize({ width: 900, height: 720 }); await page.waitForTimeout(100);
  await page.locator('[data-part="메뉴 페이지"] .tbx').evaluate((e) => { e.scrollLeft = 500; }); await page.waitForTimeout(100);
  const b = await cell(2, 0).boundingBox(), h = await page.locator('.tb-hc[data-ci="0"]').boundingBox(); const g0 = await page.locator('[data-part="메뉴 페이지"] .tbx').boundingBox(); eq([Math.round(b.x), Math.round(h.x)], [Math.round(g0.x), Math.round(g0.x)]);
  await cell(2, 4).click(); await key('Alt+BracketRight'); await page.waitForTimeout(150);   /* 보조창을 닫아 표 폭을 그대로(좁은 폭에서는 고정이 풀리는 규칙이라) */
  await keys('ArrowLeft', 3); eq(await sel(), [2, 1]); const c = await cell(2, 1).boundingBox(); yes(c.x >= b.x + b.width - 1, '고른 칸이 고정 열에 안 가려짐');
  await keys('ArrowRight', 20); const z = await cell(2, 21).boundingBox(); yes(z.x + z.width <= 901, '오른쪽 끝 칸이 다 보임');
  await page.setViewportSize({ width: 1280, height: 720 });
});

// ── 못 고치는 칸 ──
await t('못 고치는 칸: Enter · F2 · 글자 = 이유 한 줄(입력창 없음)', async () => {
  const why = '수강료로 자동 계산되는 값이라 바꿀 수 없습니다';
  await edit(); await cell(2, 10).click(); await key('ArrowRight'); await key('Enter');
  eq(await editing(), false); eq(await note(), why);
  eq(await sel(), [2, 11]);
  await key('F2'); eq(await note(), why); await key('ArrowUp');
  await page.keyboard.type('5'); eq(await editing(), false);
  await key('Delete'); eq(await cell(1, 11).innerText() !== '', true, '지워지지 않음');
});

// ── 한글(조합) ──
await t('한글 조합(브라우저 IME 길): 고른 칸에서 치면 첫 자모부터 들어감 · 조합 중 Enter 는 저장이 아님', async () => {
  const cdp = await ctx.newCDPSession(page);
  await edit(); await cell(3, 9).click(); eq(await editing(), false);
  await cdp.send('Input.imeSetComposition', { text: 'ㅎ', selectionStart: 1, selectionEnd: 1 });
  eq(await editing(), true); eq(await typed(), 'ㅎ', '첫 자모');
  await cdp.send('Input.imeSetComposition', { text: '하', selectionStart: 1, selectionEnd: 1 }); eq(await typed(), '하');
  await page.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true })));
  eq(await editing(), true); eq(await val(3, 'memo'), '', '조합 중 Enter 는 저장 아님');
  await cdp.send('Input.insertText', { text: '한' }); eq(await typed(), '한');
  await cdp.send('Input.imeSetComposition', { text: 'ㄱ', selectionStart: 1, selectionEnd: 1 }); await cdp.send('Input.insertText', { text: '글' }); eq(await typed(), '한글');
  await key('Enter'); eq(await editing(), false); eq(await val(3, 'memo'), '한글'); eq(await sel(), [3, 9]);
});
await t('한글 조합(이벤트 흉내): compositionstart → 입력창 · 원래 값을 덮어씀 · 조합이 끝난 뒤 Enter = 저장', async () => {
  await cell(0, 9).click(); yes((await val(0, 'memo')) !== '', '값이 있는 칸');
  await page.evaluate(() => document.activeElement.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }))); eq(await editing(), false, '읽기 모드 = 조합으로 안 열림'); await key('Escape'); await edit(); await cell(0, 9).click();
  await page.evaluate(() => { const a = document.activeElement; a.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true })); a.value = 'ㅁ'; a.dispatchEvent(new InputEvent('input', { isComposing: true, bubbles: true })); });
  eq(await editing(), true); eq(await typed(), 'ㅁ');
  await page.evaluate(() => { const a = document.activeElement; a.value = '메'; a.dispatchEvent(new InputEvent('input', { isComposing: true, bubbles: true })); a.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true })); });
  eq(await editing(), true);
  await page.evaluate(() => { const a = document.activeElement; a.dispatchEvent(new CompositionEvent('compositionend', { data: '메', bubbles: true })); });
  await key('Enter'); eq(await editing(), false); eq(await val(0, 'memo'), '메');
});
await t('한글 조합: 못 고치는 칸이면 이유 한 줄', async () => {
  await edit(); await cell(3, 10).click(); await key('ArrowRight');
  await page.evaluate(() => document.activeElement.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true })));
  eq(await editing(), false);
});

await t('올림: 고칠 수 있는 칸만 바탕이 바뀜(테두리 없음 · 세로선 그대로) · 못 고치는 칸(석 달 합계)은 그대로 · 고른 칸은 강조 바탕 그대로', async () => {
  const bg = (ri, ci) => cell(ri, ci).evaluate((e) => getComputedStyle(e).backgroundColor), paper = await page.evaluate(() => { const d = document.createElement('i'); d.style.background = 'var(--바탕-종이)'; document.body.appendChild(d); const c = getComputedStyle(d).backgroundColor; d.remove(); return c; });
  const b0 = await bg(4, 10), r0 = await bg(4, 11);
  await cell(4, 10).hover(); eq(await bg(4, 10), paper); yes(b0 !== paper, '올리기 전과 다름'); eq(await cell(4, 10).evaluate((e) => [getComputedStyle(e).boxShadow, getComputedStyle(e, '::before').display]), ['none', 'block']);
  await cell(4, 11).hover(); eq(await bg(4, 11), r0, '못 고치는 칸'); eq(await bg(4, 10), b0);
  await scrollX(0); await cell(2, 1).click(); const s0 = await bg(2, 1); await cell(3, 1).hover(); await cell(2, 1).hover(); eq(await bg(2, 1), s0, '고른 칸'); await shot('7-hover');
});
await t('머리: 높이 44 · 글자 12 · 굵기 500 · 바탕 없음 · 아래 선만(윗선은 자리가 그음, 대표 261223) · 열 구분 세로선이 머리 높이 전체 · 줄 높이 45 · 줄 아래 가로선', async () => {
  eq(await page.locator('.tb-hr').evaluate((e) => { const c = getComputedStyle(e); return [e.getBoundingClientRect().height, c.borderTopWidth, c.borderBottomWidth, c.backgroundColor === getComputedStyle(document.querySelector('.tb-hc.pin')).backgroundColor, c.borderBottomColor === getComputedStyle(document.querySelector('.tb-row')).borderBottomColor]; }), [44, '0px', '1px', true, true], '아래 선 = 줄 선');
  eq(await page.locator('.tb-hc[data-ci="2"]').evaluate((e) => { const c = getComputedStyle(e), b = getComputedStyle(e, '::before'); return [c.fontSize, c.fontWeight, e.getBoundingClientRect().height, b.height, b.width]; }), ['12px', '500', 43, '43px', '1px']);
  eq(await page.locator('.tb-row[data-ri="3"]').evaluate((e) => { const c = getComputedStyle(e); return [e.getBoundingClientRect().height, c.borderBottomWidth, c.borderTopWidth, e.offsetTop]; }), [45, '1px', '0px', 135]);
  eq(await cell(3, 2).evaluate((e) => getComputedStyle(e).fontSize), '14px');
});

// ── 묶음 시험: 메뉴 페이지 ↔ 보조창 ↔ 개별 페이지 ──
const M = '[data-part="메뉴 페이지"] ', I = '[data-part="개별 페이지"] ';
const hash = () => page.evaluate(() => decodeURIComponent(location.hash));
const setShot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'set-' + n + '.png') }); };
const line = (scope, label) => page.locator(scope + '.if-r', { has: page.locator('.if-l', { hasText: new RegExp('^' + label + '$') }) });
const lineOn = (scope) => page.evaluate((q) => { const e = document.querySelector(q + '.if-r.on .if-l'); return e ? e.textContent : ''; }, scope);
const lineEdit = (scope, label) => line(scope, label).locator('input.on').count();
const h1 = () => page.locator(I + '.pg-h1').innerText();
const wait = (ms = 120) => page.waitForTimeout(ms);
/* 정보 줄의 읽기 모드 · 편집 모드: 「편집」(맨 위 도우미 edit — 표와 같은 모드)을 눌러야 칸이 열리고, 고친 값은 모였다가(held) 「저장」(save)을 눌러야 감. 읽기 모드에서 눌러도 까닭 글은 안 나옴 */
const why = (scope) => page.locator(scope + '.if-why');

await t('인쇄: 보이는 열 · 줄 그대로 · 열 끄고 켬 · 연락처 알림 · 종이만 남음 · Esc = 닫힘 · 개별 페이지 = 한 장', async () => {
  await page.evaluate(() => { window.print = () => { window.PRINTED = (window.PRINTED || 0) + 1; }; hadaTable.tbl.send({ type: 'filter', value: { any: false, rules: [['grade', 'is', '초4']] } }); }); await wait();
  const n = await page.evaluate(() => hadaTable.tbl.state().rows.length), heads = () => page.locator('.pr-p th').allInnerTexts(), box = (k) => page.locator('.pr-c', { hasText: new RegExp('^' + k) });
  await page.click(M + '[data-pg="tool"][data-k="print"]'); eq(await page.locator('.pr-p tbody tr:not(.s)').count(), n); eq((await heads())[0], '이름'); yes((await page.innerText('.pr-t')).includes(n + '줄'), '몇 줄'); eq(await page.locator('.pr-n').isVisible(), true); yes(await page.evaluate(() => { const r = (q) => document.querySelector(q).getBoundingClientRect(); return r('.pr-p table').right <= r('.pr-t').right + 1 && r('.pr-p').right <= r('.pr-v').right; }), '종이 안'); if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'print.png') });
  await box('전화').click(); await box('보호자 전화').click(); eq((await heads()).includes('전화'), false); eq(await page.locator('.pr-n').isVisible(), false); await box('머리글').focus(); await key('Space'); eq(await page.locator('.pr-g').count(), 0);
  if (SHOTS) await page.pdf({ path: path.join(SHOTS, 'print.pdf'), preferCSSPageSize: true }); await page.emulateMedia({ media: 'print' }); eq(await page.evaluate(() => [...document.body.children].filter((e) => e.getClientRects().length).map((e) => e.className)), ['ak pr']); eq(await page.locator('.pr-o').isVisible(), false); await page.emulateMedia({ media: null });
  await page.locator('.pr .ak-b.ok').click(); eq(await page.evaluate(() => window.PRINTED), 1); await key('Escape'); eq(await page.locator('.pr').count(), 0); eq(hash.call ? (await hash()).split('/').length : 0, 3, '창만 닫힘');
  await page.evaluate(() => { location.hash += '/s1'; }); await page.waitForSelector(I + '.if-r'); await page.click(I + '[data-pg="tool"][data-k="print"]'); await page.waitForSelector('.pr-p.card'); yes((await page.innerText('.pr-p')).includes('수강료'), '정보'); await key('Escape');
});
await t('묶음: 처음 = 메뉴 페이지(경로 줄 · 제목 · 탭 · 도구 단추 5 · 닫기 없음 · 제목 둘째 줄 없음)', async () => {
  eq((await page.locator(M + '.pg-nav').innerText()).replace(/\s+/g, ' '), '학생 › 학생 목록'); eq(await page.locator(M + '.pg-h1').innerText(), '학생 목록');
  eq(await page.locator(M + '.pl button').evaluateAll((a) => a.map((b) => b.dataset.k || b.dataset.pg)), ['toolfold', 'search', 'settings', 'print', 'add', 'aside']);
  eq(await page.locator(M + '[data-pg="close"]').count(), 0); eq(await page.locator(M + '.pg-sub').count(), 0); eq(await page.locator(M + '.pt-b').allInnerTexts(), ['전체']);
  await setShot('1-menu');
});
await t('묶음: 칸 한 번 = 보조창(그 줄 모든 칸이 정보 줄 · 누른 칸의 줄이 고른 줄)', async () => {
  await cell(2, 3).click(); eq(await page.locator(M + '.as-t').innerText(), await val(2, 'name')); eq(await page.locator(M + '.as .if-r').count(), 22); eq(await lineOn(M + '.as '), '전화');
  eq(await page.locator(M + '.as-sub').innerText(), (await val(2, 'school')) + ' · ' + (await val(2, 'grade'))); await setShot('2-aside');
  await key('ArrowRight'); eq(await lineOn(M + '.as '), '보호자 전화'); await key('ArrowDown'); eq(await page.locator(M + '.as-t').innerText(), await val(2, 'name'), '방향키만으로는 보조창 줄이 안 바뀜');
});
await t('묶음: 보조창 정보 줄 — 누름 = 고름 · 읽기 모드는 안 열림 · 편집 뒤 Enter = 글 입력기 · 저장 단추 = 표 칸도 바뀜 · 그 줄에 머묾', async () => {
  await cell(2, 1).click(); const s0 = await val(2, 'school'); await line(M + '.as ', '학교').click(); eq(await lineOn(M + '.as '), '학교'); eq(await lineEdit(M + '.as ', '학교'), 0);
  await key('Enter'); eq(await lineEdit(M + '.as ', '학교'), 0, '읽기 모드 = 안 열림'); eq(await why(M + '.as ').count(), 0, '읽기 모드 = 까닭 글도 안 나옴'); eq(await mode(), false);
  await edit(); eq(await held(), 0, '바꾼 값이 없음(하단 바 = 완료)');
  await line(M + '.as ', '학교').click(); eq(await lineOn(M + '.as '), '학교'); await key('Enter'); eq(await lineEdit(M + '.as ', '학교'), 1);   /* 편집을 누른 뒤 고른 줄이 남는지는 바로 아래 시험이 따로 봄 */ await key('Control+a'); await page.keyboard.type('Hada School'); await setShot('3-aside-edit'); await key('Enter');
  eq(await val(2, 'school'), s0, '저장 전에는 안 보냄'); eq(await cell(2, 2).innerText(), s0); eq(await line(M + '.as ', '학교').locator('input').inputValue(), 'Hada School'); eq(await lineOn(M + '.as '), '학교'); eq(await lineEdit(M + '.as ', '학교'), 0); eq(await held(), 1, '모아 둔 값 1개(하단 바 = 저장)');
  await page.keyboard.type('x'); eq(await lineEdit(M + '.as ', '학교'), 1); eq(await typed(), 'x', '고른 줄에서 글자 = 덮어쓰기로 입력');
  await key('Escape'); eq(await line(M + '.as ', '학교').locator('input').inputValue(), 'Hada School'); eq(await lineOn(M + '.as '), '학교', 'Esc 한 번 = 버리고 고른 채');
  await key('Escape'); eq(await lineOn(M + '.as '), '', 'Esc 한 번 더 = 고름 풀기'); eq(await page.locator(M + '.as').count(), 1); await line(M + '.as ', '학교').click();
  await save(); eq(await val(2, 'school'), 'Hada School'); eq(await cell(2, 2).innerText(), 'Hada School'); eq(await mode(), false, '저장 뒤 = 읽기 모드'); eq(await held(), 0); eq(await lineEdit(M + '.as ', '학교'), 0);
  await line(M + '.as ', '학교').click(); await key('Enter'); eq(await lineEdit(M + '.as ', '학교'), 0, '저장 뒤 = 다시 안 열림');
});
await t('묶음: 「편집」 · 「저장」을 눌러도 보조창의 고른 줄 그대로(키로 이어서 고침)', async () => {
  await cell(2, 1).click(); await line(M + '.as ', '학교').click(); eq(await lineOn(M + '.as '), '학교');
  await edit(); eq(await lineOn(M + '.as '), '학교', '편집을 눌러도 고른 줄 그대로'); await key('Enter'); eq(await lineEdit(M + '.as ', '학교'), 1, '바로 Enter = 입력');
  await key('Control+a'); await page.keyboard.type('Hada School'); await key('Enter'); await save(); eq(await val(2, 'school'), 'Hada School'); eq(await lineOn(M + '.as '), '학교', '저장을 누른 뒤에도 그 줄에 머묾');
});
await t('묶음: 정보 줄 Tab = 값 모음 + 다음 줄(편집 모드) · 저장 단추 = 보냄 · ↑↓ = 줄 옮김 · F2 = 입력', async () => {
  await cell(4, 1).click(); const m0 = await val(4, 'memo'); await edit(); await line(M + '.as ', '메모').click(); await key('F2'); eq(await lineEdit(M + '.as ', '메모'), 1); await page.keyboard.type('memo 1'); await key('Tab');
  eq(await val(4, 'memo'), m0, '저장 전에는 안 보냄'); eq(await line(M + '.as ', '메모').locator('input').inputValue(), 'memo 1'); eq(await lineOn(M + '.as '), '상태'); eq(await held(), 1); await key('ArrowUp'); eq(await lineOn(M + '.as '), '메모'); await key('ArrowDown'); await key('ArrowDown'); eq(await lineOn(M + '.as '), '석 달 합계'); eq(await val(4, 'memo'), m0, '줄을 옮겨도 저장 전에는 안 보냄'); await save(); eq(await val(4, 'memo'), 'memo 1');   /* 저장 뒤 고른 줄이 남는지는 위 시험(「편집」 · 「저장」을 눌러도 …)이 봄 */
  await edit(); await line(M + '.as ', '메모').click(); await key('F2'); await key('Control+a'); await page.keyboard.type('memo 2'); await key('Enter'); eq(await held(), 1); eq(await line(M + '.as ', '메모').locator('input').inputValue(), 'memo 2');
  await cancel(); eq(await held(), 0); eq(await val(4, 'memo'), 'memo 1', '취소 = 안 보냄'); eq(await line(M + '.as ', '메모').locator('input').inputValue(), 'memo 1', '취소 = 서버 값으로');
});
await t('묶음: 정보 줄 — 틀린 꼴(전화)은 붙잡음(편집 모드 · 저장 단추 꺼짐) · 못 고치는 줄 = 이유 한 줄', async () => {
  await cell(3, 1).click(); const p0 = await val(3, 'phone');
  await edit(); await line(M + '.as ', '전화').click(); await key('Enter'); await key('Control+a'); await page.keyboard.type('12'); await key('Enter');
  eq(await val(3, 'phone'), p0, '저장 안 됨'); yes(await editing(), '입력 상태로 붙잡음'); yes(await line(M + '.as ', '전화').locator('input.err').count() === 1, '오류 꼴'); eq(await held(), 0, '틀린 꼴은 모이지 않음'); await setShot('4-aside-hold');
  await key('Escape'); await line(M + '.as ', '석 달 합계').click(); await key('Enter');
  eq(await lineEdit(M + '.as ', '석 달 합계'), 0); eq(await page.locator(M + '.as .if-why').innerText(), '수강료로 자동 계산되는 값이라 바꿀 수 없습니다'); await setShot('5-aside-ro');
  await line(M + '.as ', '이름').click(); eq(await page.locator(M + '.as .if-why').count(), 0);
});
await t('묶음: 표에서 고치면 보조창 정보 줄도 바뀜(값은 한 곳)', async () => {
  await edit(); await cell(2, 1).click(); await cell(2, 1).click(); await key('Control+a'); await page.keyboard.type('G9'); await key('Enter');
  eq(await line(M + '.as ', '학년').locator('input').inputValue(), 'G9'); eq(await page.locator(M + '.as-sub').innerText(), (await val(2, 'school')) + ' · G9');
  await cell(2, 6).click(); await cell(2, 6).click(); await key('Control+a'); await page.keyboard.type('100000'); await key('Enter');
  eq(await line(M + '.as ', '석 달 합계').locator('input').inputValue(), '300,000원', '계산 칸도 따라 바뀜');
});
await t('묶음: 보조창에서 PageDown · PageUp = 표의 아래 · 윗줄(보던 칸 줄 그대로 · 처음에서 멈춤 · 입력 중이면 안 넘김)', async () => {
  await cell(1, 3).click(); await key('PageDown'); eq(await page.locator(M + '.as-t').innerText(), await val(2, 'name')); eq(await lineOn(M + '.as '), '전화'); eq(await sel(), [2, 3]);
  await key('PageUp'); await key('PageUp'); await key('PageUp'); eq(await page.locator(M + '.as-t').innerText(), await val(0, 'name')); eq(await sel(), [0, 3]);
  await key('F2'); eq(await editing(), false, '읽기 모드 = 안 열림'); await edit(); await cell(0, 4).click(); await key('F2'); eq(await editing(), true); await key('PageDown'); eq(await page.locator(M + '.as-t').innerText(), await val(0, 'name')); await key('Escape');
});
await t('묶음: 보조창 단추 · Alt+] · Esc 로 여닫기 — 닫은 뒤 같은 칸을 누르면 다시 보조창부터', async () => {
  await cell(2, 1).click(); await page.locator(M + '[data-k="aside"]').click(); eq(await aside(), '아직 없음');
  await key('Alt+BracketRight'); eq(await page.locator(M + '.as-t').innerText(), await val(2, 'name')); eq(await page.locator(M + '[data-k="aside"]').getAttribute('aria-pressed'), 'true');
  await key('Escape'); await key('Escape'); eq(await aside(), '아직 없음'); await cell(2, 1).click(); eq(await editing(), false); eq(await page.locator(M + '.as').count(), 1);
  await page.locator(M + '[data-pg="asidex"]').click(); eq(await aside(), '아직 없음');
});
await t('묶음: 머리 접기(제목 줄만 사라지고 경로 · 탭 줄은 남음) · 설정 단추 = 보기 설정 줄', async () => {
  const hh = () => page.locator(M + '.pg-head').evaluate((e) => e.getBoundingClientRect().height); eq(await hh(), 140);
  await page.locator(M + '[data-pg="fold"]').click(); eq(await hh(), 88); eq(await page.locator(M + '.pg-title').count(), 0); eq(await page.locator(M + '.pg-path').count(), 1); eq(await page.locator(M + '.pt').count(), 1); await setShot('6-fold');
  await page.locator(M + '[data-pg="fold"]').click(); eq(await hh(), 140);
  await page.locator(M + '[data-k="settings"]').click(); eq(await hh(), 182); eq(await page.locator(M + '.ps button').evaluateAll((a) => a.map((b) => b.dataset.k)), ['filter', 'sort', 'group', 'hide', 'layout']); await setShot('7-tools');
  await page.locator(M + '[data-k="settings"]').click(); eq(await hh(), 140);
});
await t('묶음: 보조창 ⤢ = 개별 페이지(주소 바뀜 · 경로 두 마디 · X · 둘째 줄 · 첫 탭 정보 · 보던 칸 줄이 고른 줄)', async () => {
  await cell(2, 3).click(); await page.locator(M + '[data-pg="expand"]').click(); await wait();
  eq(await hash(), '#/학생/학생 목록/s3'); eq((await page.locator(I + '.pg-nav').innerText()).replace(/\s+/g, ' '), '학생 › ' + (await val(2, 'name')));
  eq(await h1(), await val(2, 'name')); eq(await page.locator(I + '.pg-sub').innerText(), (await val(2, 'school')) + ' · ' + (await val(2, 'grade')));
  eq(await page.locator(I + '[data-pg="close"]').count(), 1); eq(await page.locator(I + '.pt-b').allInnerTexts(), ['정보', '수강']);
  eq(await page.locator(I + '.pl button').evaluateAll((a) => a.map((b) => b.dataset.k || b.dataset.pg)), ['toolfold', 'print', 'more']); eq(await page.locator(I + '.if-r').count(), 22); eq(await lineOn(I), '전화'); await setShot('8-item');
});
await t('묶음: 개별 페이지 정보 탭에서 고치면(편집 · 저장) 돌아왔을 때 표 · 보조창에 반영 · 고른 줄 · 굴림 그대로', async () => {
  await page.locator(M + '.tbx').evaluate((e) => { e.scrollTop = 28 * 45; }); await wait(); await cell(30, 3).click(); const top = await page.locator(M + '.tbx').evaluate((e) => e.scrollTop); await page.locator(M + '[data-pg="expand"]').click(); await wait();
  const m0 = await val(30, 'memo'); await line(I, '메모').click(); await key('Enter'); eq(await lineEdit(I, '메모'), 0, '읽기 모드 = 안 열림');
  await edit(); await line(I, '메모').click(); await key('Enter'); await key('Control+a'); await page.keyboard.type('from item'); await key('Enter'); eq(await val(30, 'memo'), m0, '저장 전에는 안 보냄'); await save(); eq(await val(30, 'memo'), 'from item');
  await page.locator(I + '[data-pg="close"]').click(); await wait(); eq(await hash(), '#/학생/학생 목록'); eq(await page.locator(I + '.pg').count(), 0);
  eq(await page.locator(M + '.tbx').evaluate((e) => e.scrollTop), top); eq(await sel(), [30, 3]); await scrollX(500); eq(await cell(30, 9).innerText(), 'from item'); eq(await line(M + '.as ', '메모').locator('input').inputValue(), 'from item');
});
await t('묶음: 개별 페이지 PageDown · PageUp = 표 순서의 앞 · 뒤 항목(보던 탭 · 보던 줄 그대로 · 처음에서 멈춤 · 입력 중이면 안 넘김)', async () => {
  await cell(1, 3).click(); await page.locator(M + '[data-pg="expand"]').click(); await wait();
  await key('PageDown'); await wait(); eq(await h1(), await val(2, 'name')); eq(await hash(), '#/학생/학생 목록/s3'); eq(await lineOn(I), '전화');
  await key('PageUp'); await wait(); await key('PageUp'); await wait(); await key('PageUp'); await wait(); eq(await h1(), await val(0, 'name'));
  await edit(); await line(I, '학교').click(); await key('Enter'); eq(await lineEdit(I, '학교'), 1); await key('PageDown'); await wait(); eq(await h1(), await val(0, 'name')); await key('Escape');
  await key('PageDown'); await wait(); eq(await h1(), await val(1, 'name')); eq(await lineOn(I), '학교');
});
await t('묶음: 개별 페이지 탭 바꾸기(표가 있는 탭 = 도구 단추 · 보기 설정 줄 · 보조창) · PageDown 은 보던 탭 그대로', async () => {
  await cell(1, 3).click(); await page.locator(M + '[data-pg="expand"]').click(); await wait();
  await page.locator(I + '.pt-b').nth(1).click(); await wait(); eq(await hash(), '#/학생/학생 목록/s2?tab=수강'); eq(await page.locator(I + '.tb-row').count(), 3);
  eq(await page.locator(I + '.pl button').evaluateAll((a) => a.map((b) => b.dataset.k || b.dataset.pg)), ['toolfold', 'search', 'settings', 'print', 'add', 'more', 'aside']);
  await page.locator(I + '.tb-row[data-ri="1"] [data-ci="1"]').click(); eq(await page.locator(I + '.as .if-r').count(), 4); eq(await lineOn(I + '.as '), '과목'); await setShot('9-item-tab');
  await key('Escape'); eq(await page.locator(I + '.as').count(), 0); await key('PageDown'); await wait(); eq(await hash(), '#/학생/학생 목록/s3?tab=수강'); eq(await page.locator(I + '.pt-b[aria-selected="true"]').innerText(), '수강');
  await page.locator(I + '.pt-b').nth(0).click(); await wait(); eq(await hash(), '#/학생/학생 목록/s3'); eq(await page.locator(I + '.if-r').count(), 22);
});
await t('묶음: 뒤로 · 앞으로 · 경로(큰 메뉴 = 첫 메뉴로 가는 단추) · Esc · 주소로 바로 열기', async () => {
  await cell(2, 3).click(); await page.locator(M + '[data-pg="expand"]').click(); await wait(); eq(await hash(), '#/학생/학생 목록/s3');
  await page.goBack(); await wait(); eq(await hash(), '#/학생/학생 목록'); eq(await page.locator(I + '.pg').count(), 0); eq(await page.locator(M + '.as-t').innerText(), await val(2, 'name'));
  await page.goForward(); await wait(); eq(await h1(), await val(2, 'name'));
  eq(await page.locator(I + '.pg-cr').count(), 2); eq(await page.locator(I + 'button.pg-cr[data-up]').count(), 1); await page.click(I + '[data-pg="close"]'); await wait(); eq(await hash(), '#/학생/학생 목록');
  await page.goBack(); await wait(); eq(await h1(), await val(2, 'name')); await key('Escape'); await wait(); if (await page.locator(I + '.pg').count()) { await key('Escape'); await wait(); } eq(await hash(), '#/학생/학생 목록');
  await page.goto(URL0 + '#/' + encodeURIComponent('학생') + '/' + encodeURIComponent('학생 목록') + '/s7?tab=' + encodeURIComponent('수강')); await page.reload(); await page.waitForSelector(I + '.tb-row');
  eq(await h1(), await val(6, 'name')); eq(await page.locator(I + '.pt-b[aria-selected="true"]').innerText(), '수강');
});

// ── 고르기 판 · 날짜 판(표 칸 · 보조창 줄 · 개별 페이지 줄이 같은 입력기) ──
const popOn = () => page.locator('.pk-pop').count(), chip = (ri, ci) => cell(ri, ci).locator('.pk-chip,.pk-link').allInnerTexts();
await t('고르기 판: 표 칸 = 칩 · 한 번 더 누름 = 판 · ↑↓ Enter = 고르고 그 칸에 머묾 · Esc = 판만 닫음 · 보조창 줄도 같이 바뀜', async () => {
  await scrollX(9999); eq(await chip(1, 12), ['여학생']); eq(await cell(1, 14).locator('.pk-link').evaluate((e) => getComputedStyle(e).textDecorationLine), 'none');
  await cell(1, 12).click(); await wait(); eq(await popOn(), 0); await cell(1, 12).click(); await wait(); eq(await popOn(), 0, '읽기 모드 = 한 번 더 눌러도 판이 안 열림'); await key('Enter'); await wait(); eq(await popOn(), 0, '읽기 모드 = Enter 로도 안 열림');
  await edit(); await cell(3, 12).click(); await wait(); await cell(1, 12).click(); await wait(); eq(await popOn(), 0); await cell(1, 12).click(); await wait(); eq(await popOn(), 1); await setShot('9-pick-cell');
  await key('ArrowUp'); await key('Enter'); await wait(); eq(await popOn(), 0); eq(await val(1, 'gender'), '남학생'); eq(await chip(1, 12), ['남학생']); eq(await sel(), [1, 12]);
  eq(await line(M + '.as ', '성별').locator('.pk-chip').innerText(), '남학생');
  await key('Enter'); await wait(); eq(await popOn(), 1); await key('ArrowDown'); await key('Escape'); await wait(); eq(await popOn(), 0); eq(await val(1, 'gender'), '남학생'); eq(await sel(), [1, 12]);
  await key('Delete'); eq(await val(1, 'gender'), ''); await key('Control+z'); eq(await val(1, 'gender'), '남학생');
});
await t('고르기 판: 보조창 줄에서 찾기(편집 모드) · 없는 글 = 추가 · 저장 단추 = 표 칸도 바뀜 / 개별 페이지 줄에서도 열림', async () => {
  await scrollX(9999); await cell(2, 13).click(); await wait(); const r = line(M + '.as ', '문의 경로');
  await r.click(); await wait(); eq(await popOn(), 0, '읽기 모드 = 판이 안 열림'); await edit(); await r.click(); await wait(); eq(await popOn(), 1, '표에서 누른 칸의 줄은 이미 고른 줄 — 한 번 더 = 판');  await page.keyboard.type('소개 행사'); await wait(); eq(await page.locator('.pk-row').allInnerTexts(), ["'소개 행사' 추가"]);
  await key('Enter'); await wait(); eq(await popOn(), 0); const r0 = await val(2, 'route'); yes(r0 !== '소개 행사', '저장 전에는 안 보냄'); await save(); eq(await val(2, 'route'), '소개 행사'); eq(await chip(2, 13), ['소개 행사']);
  await page.locator(M + '[data-pg="expand"]').click(); await wait(); const q = line(I, '다니는 학교'); await edit();
  await q.click(); await wait(); await q.click(); await wait(); eq(await page.locator(I + '.pk-row').count(), 3); await page.locator(I + '.pk-row', { hasText: '하다고등학교' }).click(); await wait(); eq(await popOn(), 0); await save(); eq(await val(2, 'from'), '하다고등학교');
});
await t('날짜 판: 표 칸 F2 = 달력 · 숫자 + Enter = 저장하고 그 칸에 머묾 · 숫자로 열면 글로 넣기 · 보조창 줄은 편집 모드에서 열림', async () => {
  await scrollX(9999); await cell(1, 15).click(); await wait(); await key('F2'); await wait(300); eq(await page.locator('hada-range').count(), 0, '읽기 모드 = 달력이 안 열림'); const j0 = await val(1, 'joined'); await page.keyboard.type('20270315'); await key('Enter'); await wait(300); eq(await val(1, 'joined'), j0, '읽기 모드 = 숫자로도 안 바뀜');
  await edit(); await cell(3, 15).click(); await wait(); await cell(1, 15).click(); await wait(); await key('F2'); await wait(300); eq(await page.locator('hada-range').count(), 1);
  await page.keyboard.type('20270315'); await key('Enter'); await wait(300); eq(await val(1, 'joined'), '2027.03.15'); eq(await page.locator('hada-range').count(), 0); eq(await sel(), [1, 15]);
  await page.keyboard.type('20270401'); await key('Enter'); await wait(); eq(await val(1, 'joined'), '2027.04.01'); eq(await cell(1, 15).innerText(), '2027.04.01');
  await page.keyboard.type('20271340'); await key('Enter'); await wait(); eq(await val(1, 'joined'), '2027.04.01', '없는 날짜는 저장 안 됨'); await key('Escape'); await wait(); await save();
  const r = line(M + '.as ', '등록일'); await r.click(); await wait(); await r.click(); await wait(300); eq(await page.locator(M + '.as hada-range').count(), 0, '읽기 모드 = 달력이 안 열림');
  await edit(); await r.click(); await wait(); await r.click(); await wait(300); eq(await page.locator(M + '.as hada-range').count(), 1);
  await key('Escape'); await key('Escape'); await wait(300); eq(await page.locator('hada-range').count(), 0); eq(await val(1, 'joined'), '2027.04.01');
});

// ── 정렬 · 묶음(그룹화) · 열 숨기기 — 열 머리 메뉴와 보기 설정 줄이 같은 상태 ──
const vs = () => page.evaluate(() => { const s = hadaTable.tbl.state(); return { sort: s.sort, group: s.group, order: s.order, rows: s.rows, hidden: s.all.filter((k) => s.cols[k].hidden) }; });
const rowKey = (ri) => page.evaluate((ri) => hadaTable.tbl.state().rows[ri], ri);
const colVals = (col, n) => page.evaluate(([col, n]) => hadaTable.tbl.state().rows.slice(0, n).map((r) => hadaTable.data[r][col]), [col, n]);
const hc = (ci) => page.locator(M + '.tb-hc[data-ci="' + ci + '"] .tb-hl'), hm = (label) => page.locator(M + '.mn-b', { hasText: label });
const hmSub = (label) => hm(label).locator('.mn-s').innerText();
const tool = (k) => page.locator(M + '[data-pg="tool"][data-k="' + k + '"]'), vb = (k) => page.locator(M + '.ps-b[data-k="' + k + '"]');
const chips = () => page.locator(M + '.ps-chip .ps-ct').allInnerTexts(), chipX = (k) => page.locator(M + '.ps-chip[data-chip="' + k + '"] .ps-x');
const vp = (q) => page.locator(M + '.vp ' + (q || '')), vpOn = () => page.locator(M + '.vp').count();
const sortShot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'sort-' + n + '.png') }); };
await t('정렬: 열 머리를 누르면 메뉴 · 정렬 = 오름 → 내림 → 없음(메뉴는 열린 채) · 빈 값은 맨 아래 · 켜진 것 칩 × = 끔', async () => {
  await hc(6).click(); await wait(); eq(await page.locator(M + '.mn-b .mn-l').allInnerTexts(), ['정렬', '필터', '여기까지 고정', '이 열 숨기기', '그룹화']);
  await hm('정렬').click(); await wait(); eq((await vs()).sort, [['fee', 'asc']]); eq(await hmSub('정렬'), '오름차순'); eq([...new Set(await colVals('fee', 29))], ['180000']);
  await hm('정렬').click(); await wait(); eq((await vs()).sort, [['fee', 'desc']]); eq(await hmSub('정렬'), '내림차순'); eq((await colVals('fee', 3)), ['300000', '300000', '300000']);
  yes(await hm('정렬').evaluate((e) => e.classList.contains('on')), '켜진 줄 강조');
  await tool('settings').click(); await wait(); eq(await page.locator(M + '.mn').count(), 0, '바깥을 누르면 메뉴 닫힘'); eq(await chips(), ['정렬 · 수강료 ↓']);
  yes(await vb('sort').evaluate((e) => e.classList.contains('on')), '걸린 도구 강조'); await sortShot('sorted');
  await hc(9).click(); await wait(); await hm('정렬').click(); await wait(); eq((await vs()).sort, [['memo', 'asc'], ['fee', 'desc']]); eq(await chips(), ['정렬 · 메모 ↑ › 수강료 ↓']);
  eq([...new Set(await colVals('memo', 34))], ['상담 뒤 반 옮김']); eq((await colVals('memo', 35))[34], '', '빈 값은 맨 아래'); eq((await colVals('fee', 2)), ['300000', '300000']);
  await hm('정렬').click(); await hm('정렬').click(); await wait(); eq((await vs()).sort, [['fee', 'desc']]);
  await chipX('sort').click(); await wait(); eq((await vs()).sort, []); eq(await chips(), []); eq((await vs()).rows.slice(0, 3), ['s1', 's2', 's3']);
});
await t('정렬 뒤에도 키 이동 · 범위 · 지우기 · 채우기는 보이는 줄 차례대로 · 보조창 PageDown 도 표 차례', async () => {
  await edit(); await hc(6).click(); await hm('정렬').click(); await hm('정렬').click(); await wait(); const R = (await vs()).rows; yes(R[0] !== 's1', '줄 차례가 바뀜');
  await cell(0, 1).click(); await wait(); eq(await page.locator(M + '.mn').count(), 0); eq(await aside(), (await page.evaluate((k) => hadaTable.data[k].name, R[0])) + ' · 학년');
  await key('ArrowDown'); eq(await sel(), [1, 1]); await key('Shift+ArrowDown'); eq(await range(), [1, 2, 1, 1]);
  const was = await page.evaluate((K) => K.map((k) => hadaTable.data[k].grade), R.slice(0, 4));
  await key('Delete'); eq(await page.evaluate((K) => K.map((k) => hadaTable.data[k].grade), R.slice(0, 4)), [was[0], '', '', was[3]]); await key('Control+z');
  eq(await page.evaluate((K) => K.map((k) => hadaTable.data[k].grade), R.slice(0, 4)), was); eq((await vs()).rows.slice(0, 4), R.slice(0, 4), '정렬 열이 아닌 값을 고쳐도 차례 그대로');
  await cell(0, 1).click(); await wait(); const [, , b] = await mid(cell(0, 1)); await drag(b.x + b.width - 2, b.y + b.height - 2, b.x + b.width - 2, b.y + b.height * 2.5);
  eq(await page.evaluate((K) => K.map((k) => hadaTable.data[k].grade), R.slice(0, 4)), [was[0], was[0], was[0], was[3]]);
  await key('PageDown'); await wait(); eq(await aside(), (await page.evaluate((k) => hadaTable.data[k].name, R[1])) + ' · 학년');
});
await t('정렬: 고친 줄은 그 줄을 고르는 동안 그 자리 · 다른 줄로 옮기면 정렬 자리로', async () => {
  await edit(); await hc(6).click(); await hm('정렬').click(); await wait(); const k = await rowKey(0);
  await cell(0, 1).click(); await wait(); await cell(0, 6).click(); await wait(); await page.keyboard.type('999000'); await key('Enter'); await wait(); eq(await page.evaluate((k) => hadaTable.data[k].fee, k), '999000');
  eq(await rowKey(0), k, '고른 동안 그 자리'); eq(await sel(), [0, 6]);
  await key('ArrowDown'); await wait(); eq(await rowKey(199), k, '옮기면 정렬 자리(가장 큰 값 = 끝)'); eq(await sel(), [0, 6], '고른 칸은 옮겨 간 줄(둘째였던 줄)');
});
await t('보기 설정 줄: 정렬 판 — 칸 고르기 · 차례 바꾸기 · 정렬 추가(2단계까지) · 삭제 · Esc = 판만 닫음 · 초기화', async () => {
  await cell(3, 1).click(); await wait();
  await tool('settings').click(); await wait(); eq(await vb('sort').getAttribute('aria-pressed'), 'false'); await vb('sort').click(); await wait(); eq(await vpOn(), 1); eq(await vb('sort').getAttribute('aria-pressed'), 'true');
  eq(await vp('.vp-h').innerText(), '정렬 기준 (고른 순서대로 1~2단계)'); eq(await vp('.vp-pb').count(), 22);
  const pb = await vp().boundingBox(), bb = await vb('sort').boundingBox(); yes(Math.abs(pb.x + pb.width - (bb.x + bb.width)) < 2, '판 오른쪽 끝 = 단추 오른쪽 끝'); yes(pb.y >= bb.y + bb.height, '판은 단추 아래');
  await vp('.vp-pb', ).filter({ hasText: '학년' }).click(); await wait(); eq((await vs()).sort, [['grade', 'asc']]); eq(await vp('.vp-sr').count(), 1); eq(await vp('.vp-pb').count(), 0);
  await vp('[data-vp="sortdir"]').click(); await wait(); eq((await vs()).sort, [['grade', 'desc']]); eq(await vp('[data-vp="sortdir"]').innerText(), '내림차순'); eq((await colVals('grade', 1)), ['초4']);
  await vp('[data-vp="sortadd"]').click(); await wait(); eq(await vp('.vp-pb').count(), 21, '이미 건 열은 빠짐'); await key('Escape'); await wait(); eq(await vp('.vp-sr').count(), 1, 'Esc = 고르기만 그만둠'); await vp('[data-vp="sortadd"]').click(); await page.keyboard.type('이름'); await key('Enter'); await wait(); eq((await vs()).sort, [['grade', 'desc'], ['name', 'asc']]); eq(await vp('[data-vp="sortadd"]').count(), 0, '2단계면 추가 단추 없음'); await sortShot('view-row');
  await vp('[data-vp="sortcol"]').nth(1).click(); await wait(); await vp('.vp-pb[data-k="school"]').click(); await wait(); eq((await vs()).sort, [['grade', 'desc'], ['school', 'asc']], '그 단계의 열만 바뀜');
  await vp('[data-vp="sortdel"]').nth(0).click(); await wait(); eq((await vs()).sort, [['school', 'asc']]); eq(await chips(), ['정렬 · 학교 ↑']);
  await key('Escape'); await wait(); eq(await vpOn(), 0); eq(await sel(), [await page.evaluate(() => hadaTable.tbl.state().rows.indexOf('s4')), 1], 'Esc 는 판만 닫음 — 고른 칸 그대로'); eq(await page.locator(M + '.as').count(), 1, '보조창도 그대로');
  await vb('sort').click(); await wait(); await cell(0, 2).click(); await wait(); eq(await vpOn(), 0, '판 밖을 누르면 닫힘');
  await page.locator(M + '.ps-t[data-k="reset"]').click(); await wait(); eq((await vs()).sort, []); eq(await chips(), []); eq((await vs()).rows.slice(0, 2), ['s1', 's2']);
});
await t('보조창 폭: 왼쪽 끝을 끌어 기본 ~ 본문 절반 · ← → · 두 번 누르면 기본 · 다시 열어도 그대로 · 고른 칸 그대로', async () => {
  await cell(3, 1).click(); if (!(await page.locator(M + '.as').count())) await tool('aside').click(); await wait(); const w = () => page.locator(M + '.as').evaluate((e) => e.offsetWidth), half = await page.locator(M + '.pg-main').evaluate((e) => Math.floor(e.clientWidth / 2)), g = page.locator(M + '.as-rs');
  const pull = async (dx) => { const b = await g.boundingBox(), x = b.x + b.width / 2, y = b.y + 300; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx / 2, y); await page.mouse.move(x + dx, y); await page.mouse.up(); await wait(); };
  eq(await w(), 380); await pull(-120); eq(await w(), 500); await pull(-2000); yes(Math.abs((await w()) - half) <= 1, '본문의 절반까지 ' + (await w()) + ' / ' + half); await sortShot('aside-wide'); eq(await sel(), [3, 1]);
  await page.locator(M + '.as [data-pg="asidex"]').click(); await wait(); await tool('aside').click(); await wait(); yes(Math.abs((await w()) - half) <= 1, '다시 열어도 그대로');
  await g.focus(); await key('ArrowRight'); yes(Math.abs((await w()) - half + 16) <= 1); await pull(2000); eq(await w(), 380, '기본보다 좁아지지 않음'); await pull(-50); await g.dblclick({ position: { x: 4, y: 300 } }); await wait(); eq(await w(), 380);
});
await t('판의 속성 찾기: 네 판 모두 · 열면 바로 침 · 초성 · 띄어쓰기 없이 · Enter = 첫 줄 · 없으면 안내 · Esc = 글 지움 → 판 닫음', async () => {
  const seen = () => vp('[data-n]:visible').evaluateAll((a) => a.map((e) => e.dataset.n)), say = () => vp('.vp-say:visible').allInnerTexts(), type = (x) => page.keyboard.type(x);
  await cell(3, 2).click(); await tool('settings').click(); await vb('hide').click(); await wait(); await type('ㅎㄱ'); await wait(); yes((await seen()).includes('학교') && !(await seen()).includes('이름'), String(await seen())); eq(await vp('.vp-eh:visible').count(), 0); await sortShot('prop-find');
  await key('Backspace'); await key('Backspace'); await type('학년'); await key('Enter'); await wait(); eq((await vs()).hidden, ['grade']); eq(await seen(), ['학년'], '누른 뒤에도 찾은 그대로'); await key('Enter'); await wait(); eq((await vs()).hidden, []);
  await type('없는것'); await wait(); eq(await say(), ['찾는 속성이 없습니다.']); await key('Enter'); await key('Escape'); await wait(); eq((await seen()).length, 22); await key('Escape'); await wait(); eq(await vpOn(), 0); await key('ArrowDown'); eq(await sel(), [4, 2], '닫으면 표로');
  await vb('group').click(); await type('문의경로'); await wait(); eq(await seen(), ['문의 경로']); await key('Enter'); await wait(); eq((await vs()).group, ['route']); await key('Enter'); await wait(); eq((await vs()).group, []);
  await vb('sort').click(); await type('상태'); await key('Enter'); await wait(); eq((await vs()).sort, [['state', 'asc']]); await vb('filter').click(); await vp('[data-fp="adv"]').click(); await type('성별'); await key('Enter'); await wait(); eq(await vp('.fp-r').count(), 1); await vp('[data-fp="add"]').click(); await type('학년'); await wait(); eq(await seen(), ['학년']); await key('Escape'); await key('Escape'); await wait(); eq(await vp('.fp-r').count(), 1); await key('Escape'); await wait(); eq([await vp('.fp-r').count(), await vp('.pk-find').count()], [0, 1], '조건 줄 → 필터 칩 고르기'); await key('Escape'); await wait(); eq(await vpOn(), 0);
});
await t('그룹화: 이름 열 빼고 모두 · 다시 고르면 풂 · 묶은 열이 맨 앞 · 묶음 첫 줄에만 값 · 묶음 사이 진한 선 · 보조창에 연 줄의 묶음만 펼침', async () => {
  await tool('settings').click(); await vb('group').click(); await wait(); eq(await vp('.vp-h').innerText(), '그룹화 기준 (고른 순서대로 1~2단계)'); { const g = await vp('.vp-gb').allInnerTexts(); eq(g[0], '그룹화 없음'); yes(!g.includes('이름'), '이름 열은 못 묶음'); yes(['학년', '학교', '상태', '성별', '문의 경로'].every((x) => g.includes(x)), '같은 값끼리 모을 수 있는 열은 모두'); }
  await vp('.vp-gb').filter({ hasText: '학년' }).first().click(); await wait(); eq((await vs()).group, ['grade']); eq(new Set(await colVals('grade', 200)).size, 3, '학년 값마다 한 묶음'); await vp('.vp-gb').filter({ hasText: '학년' }).first().click(); await wait(); eq((await vs()).group, []);
  await vp('.vp-gb').filter({ hasText: '성별' }).click(); await wait(); const S = await vs(); eq(S.group, ['gender']); eq(S.order.slice(0, 3), ['gender', 'name', 'grade']); eq(await chips(), ['그룹화 · 성별']);
  eq(await vp('.vp-gb[aria-checked="true"]').evaluateAll((a) => a.map((e) => [e.dataset.k, e.querySelector('.vp-lv').textContent])), [['gender', '1단계']]); eq(await hc(0).innerText(), '성별');
  eq([...new Set(await colVals('gender', 200))], ['남학생', '여학생', ''], '옵션 순서대로 · 빈 값은 맨 뒤'); eq(S.rows.slice(0, 3), ['s1', 's3', 's7'], '묶음 안은 앞 차례 그대로');
  yes(await cell(0, 0).evaluate((e) => e.classList.contains('gf')), '묶음 첫 줄'); eq(await cell(0, 0).locator('.pk-chip').innerText(), '남학생');
  eq(await cell(1, 0).evaluate((e) => [e.classList.contains('gh'), getComputedStyle(e.querySelector('.tb-t')).visibility]), [true, 'hidden'], '다음 줄은 값을 비움');
  await cell(3, 2).click(); await wait(); eq(await vpOn(), 0);
  eq(await cell(3, 0).evaluate((e) => e.className.match(/\bg[afhx]\b/)[0]), 'ga'); eq(await cell(1, 0).evaluate((e) => [e.className.match(/\bg[afhx]\b/)[0], getComputedStyle(e.querySelector('.tb-t')).visibility]), ['gx', 'visible'], '연 줄의 묶음은 줄마다 펼침'); await sortShot('grouped-open');
  await keys('ArrowLeft', 3); eq(await sel(), [3, 0]); await key('ArrowUp'); eq(await sel(), [2, 0]);
  const n = await page.evaluate(() => hadaTable.tbl.state().rows.findIndex((r) => hadaTable.data[r].gender !== '남학생'));
  await page.locator(M + '.tbx').evaluate((e, y) => { e.scrollTop = y; }, (n - 4) * 45); await wait(150);
  eq(await page.locator(M + '.tb-row[data-ri="' + (n - 1) + '"]').evaluate((e) => [e.classList.contains('gl'), getComputedStyle(e).borderBottomColor === getComputedStyle(e.nextElementSibling || e).color]), [true, false]);
  yes(await cell(n, 0).evaluate((e) => e.classList.contains('gf')), '둘째 묶음 첫 줄'); eq(await cell(n, 0).locator('.pk-chip').innerText(), '여학생'); await sortShot('grouped');
  await cell(n, 0).click(); await wait(); const k = await rowKey(n); await key('Delete'); await wait(); eq(await rowKey(n), k, '읽기 모드 = 묶은 값이 안 지워짐'); await edit(); await cell(n + 1, 0).click(); await wait(); await cell(n, 0).click(); await wait(); await key('Delete'); await wait(); yes((await vs()).rows.indexOf(k) > 150, '묶은 값을 고치면 바로 그 묶음으로'); await key('Control+z'); await wait(); eq(await rowKey(n), k);
  await hc(0).click(); await wait(); eq(await hmSub('그룹화'), '1단계'); yes(await hm('이 열 숨기기').evaluate((e) => e.classList.contains('off')), '묶은 열은 못 숨김');
  await hm('그룹화').click(); await wait(); eq((await vs()).group, []); eq((await vs()).order.slice(0, 2), ['name', 'grade']); eq(await chips(), []); eq((await vs()).rows.slice(0, 3), ['s1', 's2', 's3']);
  eq(await page.locator(M + '.tb-row.gl').count(), 0);
});
const g2Shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'group2-' + n + '.png') }); };
const gc = (ri, ci) => cell(ri, ci).evaluate((e) => (e.className.match(/\bg[afhx]\b/) || [''])[0] + (e.classList.contains('gm') ? ' gm' : '') + (e.classList.contains('gn') ? ' gn' : ''));
const toRow = async (n) => { await page.locator(M + '.tbx').evaluate((e, y) => { e.scrollTop = y; }, Math.max(0, n - 4) * 45); await wait(150); };
await t('그룹화 2단계: 고른 순서대로 1 · 2단계 · 셋째는 알림 · 묶은 열 둘이 맨 앞 · 단계마다 첫 줄에만 값 · 선은 바뀌는 단계의 열부터 · 칩은 기준마다 하나', async () => {
  await tool('settings').click(); await wait(); await vb('group').click(); await wait(); await vp('.vp-gb').filter({ hasText: '학년' }).first().click(); await wait(); await vp('.vp-gb').filter({ hasText: '성별' }).click(); await wait();
  let S = await vs(); eq(S.group, ['grade', 'gender']); eq(S.order.slice(0, 3), ['grade', 'gender', 'name']); eq(await chips(), ['그룹화 · 학년', '그룹화 · 성별']);
  eq(await vp('.vp-gb[aria-checked="true"]').evaluateAll((a) => a.map((e) => [e.dataset.k, e.querySelector('.vp-lv').textContent])), [['grade', '1단계'], ['gender', '2단계']]); await g2Shot('pop');
  await vp('.vp-gb').filter({ hasText: '상태' }).first().click(); await page.waitForFunction(() => /그룹화는 2단계까지입니다/.test((document.querySelector('.toast') || {}).textContent)); eq((await vs()).group, ['grade', 'gender']);
  await key('Escape'); await wait(); eq(await vpOn(), 0); eq([await hc(0).innerText(), await hc(1).innerText()], ['학년', '성별']); await g2Shot('chips');
  const D = await page.evaluate(() => { const s = hadaTable.tbl.state(), d = hadaTable.data; return { n1: s.rows.findIndex((r) => d[r].gender !== d[s.rows[0]].gender), n0: s.rows.findIndex((r) => d[r].grade !== d[s.rows[0]].grade), pairs: s.rows.map((r) => d[r].grade + '/' + d[r].gender) }; });
  eq([...new Set(D.pairs)].length, 9, '학년 3 × 성별 3 묶음'); yes(D.pairs.every((x, i) => i === 0 || x === D.pairs[i - 1] || D.pairs.indexOf(x) === i), '같은 묶음은 한 자리에'); yes(D.n1 > 1 && D.n0 > D.n1 + 1);
  eq([await gc(0, 0), await gc(0, 1), await gc(1, 0), await gc(1, 1)], ['gf gm', 'gf gm', 'gh gm', 'gh gm'], '단계마다 묶음 첫 줄에만 값 · 묶음 안에는 선 없음');
  await toRow(D.n1); eq([await gc(D.n1 - 1, 0), await gc(D.n1 - 1, 1), await gc(D.n1, 0), await gc(D.n1, 1)], ['gh gm', 'gh', 'gh gm', 'gf gm'], '안쪽 묶음이 바뀜: 진한 선은 둘째 묶은 열부터');
  yes(await page.locator(M + '.tb-row[data-ri="' + (D.n1 - 1) + '"]').evaluate((e) => e.classList.contains('gl'))); await g2Shot('table');
  await toRow(D.n0); eq([await gc(D.n0 - 1, 0), await gc(D.n0 - 1, 1), await gc(D.n0, 0), await gc(D.n0, 1)], ['gh', 'gh', 'gf gm', 'gf gm'], '바깥 묶음이 바뀜: 진한 선이 처음부터');
  eq(await page.evaluate(([q, a, b]) => { const f = (i) => { const e = document.querySelector(q + '.tb-row[data-ri="' + i + '"]'); return [e.classList.contains('gl'), e.classList.contains('go'), getComputedStyle(e).borderBottomColor]; }; const A = f(a), B = f(b); return [A[0], A[1], B[0], B[1], A[2] !== B[2]]; }, [M, D.n0 - 1, D.n0 - 2]), [true, true, false, false, true]);
  { const lum = (i) => page.locator(M + '.tb-row[data-ri="' + i + '"]').evaluate((e) => getComputedStyle(e).borderBottomColor.match(/\d+/g).slice(0, 3).reduce((a, b) => a + Number(b), 0)); const o = await lum(D.n0 - 1), r = await lum(D.n0 - 2); await toRow(D.n1); const i = await lum(D.n1 - 1); yes(o < i && i < r, '바깥 묶음 선 > 안쪽 묶음 선 > 줄 가로선(진하기)'); await toRow(D.n0); } await g2Shot('table-outer');
  await hc(1).click(); await wait(); eq(await hmSub('그룹화'), '2단계'); yes(await hm('이 열 숨기기').evaluate((e) => e.classList.contains('off')), '묶은 열은 둘 다 못 숨김');
  await hm('그룹화').click(); await wait(); eq((await vs()).group, ['grade']);
  await toRow(0); await cell(0, 4).click(); await wait(); await key('Escape'); await wait(); const x2 = (await vs()).order[2]; await hc(2).click(); await wait(); await hm('그룹화').click(); await wait(); eq((await vs()).group, ['grade', x2], '열 머리 메뉴: 이미 묶여 있으면 둘째 기준'); eq((await vs()).order[1], x2);
  await cell(0, 4).click(); await wait(); await key('Escape'); await wait(); await hc(1).click(); await wait(); eq(await hmSub('그룹화'), '2단계'); await hm('그룹화').click(); await wait(); eq((await vs()).group, ['grade']); await vb('group').click(); await wait(); await vp('.vp-gb').filter({ hasText: '성별' }).click(); await wait(); eq((await vs()).group, ['grade', 'gender']); await key('Escape'); await wait();
  await vb('hide').click(); await wait(); await vp('[data-vp="hideall"]').click(); await wait(); eq((await vs()).order, ['grade', 'gender', 'name'], '모두 숨겨도 묶은 열 둘과 이름 열은 남음'); await vp('[data-vp="showall"]').click(); await wait(); await key('Escape'); await wait();
  await toRow(D.n1); await cell(D.n1 + 1, 3).click(); await wait();
  eq([await gc(D.n1 + 1, 0), await gc(D.n1 + 1, 1), await gc(D.n1, 0), await gc(D.n1, 1), await gc(D.n1 - 1, 0), await gc(D.n1 - 1, 1)], ['ga', 'ga', 'gx', 'gx', 'gx gm gn', 'gh'], '연 줄의 묶음만 단계마다 펼침(바깥은 앞 묶음 줄도 · 안쪽은 그 묶음만)'); await g2Shot('open');
  await key('PageDown'); await wait(); eq([await gc(D.n1 + 2, 1), await gc(D.n1 + 1, 1)], ['ga', 'gx'], '보조창 PageDown = 보이는 줄 차례의 다음 줄'); await key('PageUp'); await wait();
  await keys('ArrowLeft', 3); eq(await sel(), [D.n1 + 1, 0]); await key('ArrowUp'); eq(await sel(), [D.n1, 0]); await key('Shift+ArrowDown'); eq((await page.evaluate(() => { const s = hadaTable.tbl.state(); return [s.rows.indexOf(s.sel.row), s.rows.indexOf(s.end.row)]; })), [D.n1, D.n1 + 1], '범위는 보이는 줄 차례대로');
  await page.locator(M + '.ps-x[data-c="grade"]').click(); await wait(); S = await vs(); eq(S.group, ['gender'], '첫 기준을 끄면 둘째가 첫째로'); eq(S.order.slice(0, 3), ['gender', 'name', 'grade']); eq(await chips(), ['그룹화 · 성별']);
  await hc(0).click(); await wait(); eq(await hmSub('그룹화'), '1단계'); await toRow(0); await cell(2, 4).click(); await wait();
  await page.locator(M + '.ps-x[data-c="gender"]').click(); await wait(); S = await vs(); eq(S.group, []); eq(S.rows.slice(0, 3), ['s1', 's2', 's3']); eq(await chips(), []); eq(await page.locator(M + '.tb-row.gl').count(), 0); await key('Escape'); await wait();
});
await t('열 숨기기: 열 머리 메뉴 · 숨기기 판(눈 단추 · 모두 숨기기 · 모두 보이기) · 이름 열은 항상 표시 · 숨긴 열은 키 이동에서 빠짐', async () => {
  await hc(0).click(); await wait(); yes(await hm('이 열 숨기기').evaluate((e) => e.classList.contains('off')), '이름 열'); eq(await hmSub('이 열 숨기기'), '항상 표시'); await hm('이 열 숨기기').click({ force: true }); await wait(); eq((await vs()).hidden, []);
  await hc(2).click(); await wait(); await sortShot('hide-menu'); await hm('이 열 숨기기').click(); await wait(); eq((await vs()).hidden, ['school']); eq(await page.locator(M + '.mn').count(), 0); eq(await hc(2).innerText(), '전화');
  await cell(1, 1).click(); await key('ArrowRight'); eq(await sel(), [1, 2]); eq(await page.evaluate(() => hadaTable.tbl.state().sel.col), 'phone');
  eq(await page.locator(M + '.as .if-r').count(), 22, '보조창은 숨긴 칸도 그대로'); await key('Escape'); await wait();
  await tool('settings').click(); await wait(); eq(await chips(), ['숨김 열 1']); await vb('hide').click(); await wait(); eq(await vp('.vp-er').count(), 22); eq(await vp('.vp-er').nth(0).innerText(), '이름\n항상 표시');
  eq(await vp('.vp-er.off .vp-en').allInnerTexts(), ['학교']); await sortShot('hide-pop');
  await vp('[data-vp="eye"][data-k="school"]').click(); await wait(); eq((await vs()).hidden, []); eq((await vs()).order.slice(0, 3), ['name', 'grade', 'school'], '다시 보이면 제자리');
  await vp('[data-vp="hideall"]').click(); await wait(); eq((await vs()).order, ['name']); eq(await chips(), ['숨김 열 21']); eq(await page.locator(M + '.tb-hc').count(), 1);
  await vp('[data-vp="eye"][data-k="fee"]').click(); await wait(); eq((await vs()).order, ['name', 'fee']);
  await chipX('hide').click(); await wait(); eq((await vs()).order.length, 22); eq(await chips(), []); eq(await vpOn(), 1);
  await vp('[data-vp="hideall"]').click(); await vp('[data-vp="showall"]').click(); await wait(); eq((await vs()).hidden, []);
});
await t('열 머리 메뉴: 여기까지 고정 · 고정 풀기 / 열 머리를 끌면 메뉴 없이 순서만 바뀜', async () => {
  await hc(1).click(); await wait(); await hm('여기까지 고정').click(); await wait(); eq(await page.evaluate(() => { const s = hadaTable.tbl.state(); return s.order.filter((k) => s.cols[k].pinned); }), ['name', 'grade']);
  eq(await page.locator(M + '.mn-b .mn-l').allInnerTexts(), ['정렬', '필터', '고정 풀기', '이 열 숨기기', '그룹화']); await hm('고정 풀기').click(); await wait(); eq(await page.evaluate(() => { const s = hadaTable.tbl.state(); return s.order.filter((k) => s.cols[k].pinned); }), []);
  await cell(0, 0).click(); await wait(); eq(await page.locator(M + '.mn').count(), 0);
  const [x, y, b] = await mid(hc(2)); await drag(x, y, x + 320, y, 12); await wait(400); eq(await page.locator(M + '.mn').count(), 0); yes((await vs()).order.indexOf('school') > 2, '끌어 옮김');
});

// ── 보기 설정 저장 · 초기화(가짜 답 — demo.html FAKE. 서버를 부르지 않음) ──
const PLACE = '학생/학생 목록/전체', viewV = () => page.evaluate(() => { const s = hadaTable.tbl.state(); return { sort: s.sort, group: s.group, hidden: s.all.filter((k) => s.cols[k].hidden), all: s.all, order: s.order, pinned: s.order.filter((k) => s.cols[k].pinned), grade: s.cols.grade.w }; });
const again = async (b = '1') => { await page.evaluate((b) => hadaTable.open(b), b); await wait(); };   /* 관에 다시 들어온 것과 같음: 저장 값을 다시 읽고 화면을 새로 놓음 */
const barB = (k) => page.locator(M + '.ps-t[data-k="' + k + '"]'), says = (x) => page.waitForFunction((x) => { const e = document.querySelector('.toast.on'); return !!e && e.textContent === x; }, x, { timeout: 2000 });
const how = (x) => page.evaluate((x) => { hadaTable.FAKE.how = x; }, x), sent = () => page.evaluate(() => hadaTable.FAKE.sent.map((q) => q.op + ' ' + q.branch + (q.place ? ' ' + q.place : '')));
const saveShot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'save-' + n + '.png') }); };
/* 보기 바꾸기: 학년 묶음 · 수강료 내림 · 보호자 전화 숨김 · 학교를 뒤로 · 학년 너비 · 학년까지 고정 */
async function mess() { await page.evaluate(() => { const T = hadaTable.tbl; [{ type: 'colMove', col: 'school', to: 4 }, { type: 'colPin', col: 'grade' }, { type: 'colResize', col: 'grade', w: 133 }, { type: 'colHide', col: 'parent' }, { type: 'sort', list: [['fee', 'desc']] }, { type: 'group', col: 'gender' }].forEach((e) => T.send(e)); }); await wait(); }
await t('저장: 바꿈 → [저장] → 알림 → 더 바꿈 → 새로 엶 = 저장한 꼴(기본 꼴이 먼저 보이지 않음)', async () => {
  const v0 = await viewV(); await tool('settings').click(); await mess(); const v1 = await viewV(); yes(JSON.stringify(v0) !== JSON.stringify(v1), '바뀜'); const rows = (await vs()).rows.slice(0, 5);
  await barB('save').click(); await says('설정 저장'); await saveShot('1-saved'); eq(await sent(), ['viewPrefs 1', 'setViewPref 1 ' + PLACE]);
  eq(await page.evaluate((p) => { const v = hadaTable.FAKE.kept[1][p]; return [v.sort, v.group, v.hidden, v.pinned, v.width]; }, PLACE), [[['fee', 'desc']], ['gender'], ['parent'], 'grade', { grade: 133 }]);
  await page.evaluate(() => { hadaTable.tbl.send({ type: 'group', col: null }); hadaTable.tbl.send({ type: 'sort', list: [] }); hadaTable.tbl.send({ type: 'colHideAll' }); }); await wait(); yes(JSON.stringify(await viewV()) !== JSON.stringify(v1), '저장 뒤 더 바꿈');
  /* 새로 여는 동안 화면에 그려진 첫 열 이름을 프레임마다 적음 */
  await page.evaluate(() => { window.seen = []; const f = () => { const e = document.querySelector('.tb-hc .tb-hl'); const x = e ? e.textContent : ''; if (x && seen[seen.length - 1] !== x) seen.push(x); if (window.seen) requestAnimationFrame(f); }; hadaTable.open('1'); requestAnimationFrame(f); }); await wait(300);
  eq(await page.evaluate(() => seen), ['성별'], '기본 꼴이 먼저 보이지 않음'); eq(await viewV(), v1); eq((await vs()).rows.slice(0, 5), rows, '줄 차례도 같음'); await tool('settings').click(); await wait(); eq(await chips(), ['정렬 · 수강료 ↓', '그룹화 · 성별', '숨김 열 1']); await saveShot('2-reopened');
});
await t('초기화 · 저장 단추: 바뀐 것이 있을 때만 보임 · 되돌아오면 사라짐 · 저장하면 사라짐 · 초기화 = 마지막에 저장한 꼴(서버를 부르지 않음)', async () => {
  const n = () => page.locator(M + '.ps-t').count(), send = async (e) => { await page.evaluate((e) => hadaTable.tbl.send(e), e); await wait(); };
  const v0 = await viewV(); await tool('settings').click(); await wait(); eq(await n(), 0, '바꾼 것 없음');
  await send({ type: 'colResize', col: 'grade', w: 133 }); eq(await n(), 2, '너비'); await send({ type: 'colResize', col: 'grade', w: v0.grade }); eq(await n(), 0, '제 너비로');
  await send({ type: 'colMove', col: 'school', to: 4 }); eq(await n(), 2, '차례'); await barB('reset').click(); await says('설정 초기화'); await wait(); eq(await viewV(), v0); eq(await n(), 0);
  await mess(); const v1 = await viewV(); await barB('save').click(); await says('설정 저장'); await wait(); eq(await n(), 0, '저장하면 사라짐'); await saveShot('3-kept');
  await send({ type: 'group', col: null }); eq(await n(), 2); await barB('reset').click(); await says('설정 초기화'); await wait(); eq(await viewV(), v1, '저장한 꼴로'); eq(await n(), 0); eq((await sent()).filter((x) => !x.startsWith('viewPrefs')).length, 1, '초기화는 서버를 부르지 않음');
  await again(); eq(await viewV(), v1);
});
await t('저장 거절 = 서버 글 그대로 · 연결 끊김 = 정한 글 · 보기 상태와 두 단추는 그대로', async () => {
  await tool('settings').click(); await mess(); const v1 = await viewV();
  await how('이 관의 직원이 아님'); await barB('save').click(); await says('이 관의 직원이 아님'); eq(await viewV(), v1); await saveShot('4-refused');
  await how('net'); await barB('save').click(); await says('저장하지 못했어요 · 인터넷 연결을 확인해 주세요'); eq(await viewV(), v1); await saveShot('5-offline');
  await how(''); await barB('save').click(); await says('설정 저장');
});
await t('관 바꿈: 관마다 따로 · 바꿀 때마다 다시 읽음', async () => {
  const v0 = await viewV(); await tool('settings').click(); await mess(); const v1 = await viewV(); await barB('save').click(); await says('설정 저장');
  await again('2'); eq(await viewV(), v0, '다른 관 = 기본 꼴'); await again('1'); eq(await viewV(), v1); eq((await sent()).filter((x) => x.startsWith('viewPrefs')), ['viewPrefs 1', 'viewPrefs 2', 'viewPrefs 1']);
});
await t('읽기 실패 · 망가진 값 = 기본 꼴로 쓸 수 있음', async () => {
  const v0 = await viewV(); await how('net'); await again(); eq(await viewV(), v0); await cell(0, 1).click(); await wait(); eq(await sel(), [0, 1]);
  await how(''); await page.evaluate((p) => { hadaTable.FAKE.kept[1] = { [p]: { sort: 'x', group: [1], hidden: ['name', 'gone'], order: { a: 1 }, pinned: 9, width: [] } }; }, PLACE); await again(); eq(await viewV(), v0);
});
await t('개별 페이지의 표 탭도 같은 길(자리 = 메뉴 열쇠/탭 열쇠) · 어느 학생이든 같은 꼴', async () => {
  await cell(2, 3).click(); await page.locator(M + '[data-pg="expand"]').click(); await wait(); await page.locator(I + '.pt-b').nth(1).click(); await wait(); await page.locator(I + '[data-pg="tool"][data-k="settings"]').click(); await wait();
  await page.locator(I + '[data-pg="view"][data-k="hide"]').click(); await wait(); await page.locator(I + '[data-vp="eye"][data-k="memo"]').click(); await wait(); await key('Escape'); await page.locator(I + '.ps-t[data-k="save"]').click(); await says('설정 저장');
  eq((await sent()).slice(-1), ['setViewPref 1 학생/학생 목록/수강']); await key('PageDown'); await wait(); eq(await hash(), '#/학생/학생 목록/s4?tab=수강'); eq(await page.locator(I + '.tb-hc .tb-hl').allInnerTexts(), ['반', '과목', '수강료']);
});

// ── 추가: 머리 + 단추 · 표 끝 '+ 추가' · 마지막 줄 Shift+Enter → 표 맨 아래에 빈 줄 ──
const addShot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'add-' + n + '.png') }); };
const rowN = () => page.evaluate(() => hadaTable.tbl.state().rows.length);
const pickAt = () => page.evaluate(() => { const s = hadaTable.tbl.state(); return s.sel && [s.rows.indexOf(s.sel.row), s.sel.col]; });
const picked = () => page.evaluate(() => { const s = hadaTable.tbl.state(); return s.sel && (hadaTable.data[s.sel.row] || {}).name; });
const toCell = (ri, col) => page.evaluate(([ri, col]) => { const T = hadaTable.tbl; T.send({ type: 'pick', row: T.state().rows[ri], col }); T.focus(); }, [ri, col]);
const endAdd = () => page.locator(M + '[data-add]'), redN = () => page.locator(M + '.cl-bad').count();
const toEnd = () => page.locator(M + '.tbx').evaluate((e) => { e.scrollTop = e.scrollHeight; }).then(() => wait());
await t('추가: 표 끝 한 줄(높이 40 · 상자 없음) = 빈 줄이 바로 생기고 이름 칸이 골라짐 · 바로 치면 적히고 저절로 저장 · 되돌리기 · 다시 하기', async () => {
  await toEnd(); const h = await endAdd().evaluate((e) => [e.parentElement.offsetHeight, getComputedStyle(e).borderStyle, e.innerText.trim()]); eq(h, [40, 'none', '추가']); await addShot('1-end');
  await endAdd().click(); await wait(); eq(await rowN(), 201); eq(await pickAt(), [200, 'name']); eq(await editing(), true, '보조창 이름 칸에서 바로 적음'); eq(await redN(), 0, '빈 줄은 빨강 아님'); yes(await page.locator(M + '.tb-row[data-ri="200"]').isVisible(), '새 줄이 보임');
  await page.keyboard.type('예시 새학생'); await key('Enter'); await wait(); eq(await picked(), '예시 새학생'); eq(await redN(), 0); await addShot('2-saved');
  await key('Control+z'); await wait(); eq(await rowN(), 200); yes((await note()).startsWith('되돌림 · 1줄'), await note()); await key('Control+y'); await wait(); eq(await rowN(), 201);
});
await t('추가: 누른 만큼 늘어남 · 다른 칸 먼저 적으면 이름 칸이 빨강 · 이름을 적으면 같이 저장 · Ctrl+Z 는 행 하나씩', async () => {
  for (let n = 0; n < 3; n++) await tool('add').click(); await wait(); eq(await rowN(), 203); eq(await pickAt(), [202, 'name']);
  await toCell(202, 'memo'); await page.keyboard.type('예시 메모'); await key('Enter'); await wait(); await toCell(202, 'name'); await wait(); eq(await redN(), 1); await addShot('3-need');
  eq(await page.locator(M + '.cl-bad .in-t-err').innerText(), '이름을 적어야 저장됩니다'); await page.keyboard.type('예시 하나'); await key('Enter'); await wait(); eq(await redN(), 0); eq(await page.evaluate(() => { const D = hadaTable.data, s = hadaTable.tbl.state(); return D[s.sel.row].memo; }), '예시 메모');
  for (let n = 202; n >= 200; n--) { await key('Control+z'); await wait(); eq(await rowN(), n); }
});
await t('추가: 보조창에서 빈 행을 열어 보통 줄처럼 적음 · 확대 단추 없음 · 이름을 적으면 그 줄 그대로 저장', async () => {
  await tool('add').click(); await wait(); await page.locator(M + '.tb-row[data-ri="200"] [data-ci="0"]').click(); await wait(); yes((await aside()).startsWith('새 학생'), await aside()); eq(await page.locator(M + '.as [data-pg="expand"]').count(), 0); await line(M + '.as ', '메모').click(); await key('F2'); await page.keyboard.type('가 메모'); await key('Enter'); await wait(); eq(await redN(), 1);
  await line(M + '.as ', '이름').click(); await wait(); await key('F2'); await page.keyboard.type('예시 둘'); await key('Enter'); await wait(); eq(await redN(), 0); yes((await aside()).startsWith('예시 둘'), await aside()); eq(await page.locator(M + '.as [data-pg="expand"]').count(), 1); eq(await rowN(), 201);
});
await t('추가: 마지막 줄 Shift+Enter = 새 줄 · 정렬 · 2단계 그룹화 중이면 맨 아래에 있다가 다른 줄로 옮기면 제자리로', async () => {
  await page.evaluate(() => { const T = hadaTable.tbl; T.send({ type: 'group', col: 'grade' }); T.send({ type: 'group', col: 'state' }); T.send({ type: 'sort', list: [['name', 'asc']] }); }); await wait();
  await toEnd(); const last = page.locator(M + '.tb-row').last(); await last.locator('[data-ci="3"]').click(); await wait(); await page.keyboard.press('Control+ArrowDown'); await page.keyboard.press('Shift+Enter'); await wait(); eq(await rowN(), 201); eq(await pickAt(), [200, 'name']);
  await page.keyboard.type('가가 예시'); await key('Enter'); await wait(); eq(await picked(), '가가 예시'); eq((await pickAt())[0], 200, '저장돼도 맨 아래'); await addShot('4-group'); await key('ArrowUp'); await wait();
  const g = await page.evaluate(() => { const s = hadaTable.tbl.state(), D = hadaTable.data, k = (r) => D[r].grade + '|' + D[r].state, all = s.rows.map(k), run = all.filter((x, n) => n === 0 || all[n - 1] !== x); return [new Set(run).size === run.length, s.rows.findIndex((r) => D[r].name === '가가 예시')]; }); eq(g[0], true, '묶음이 갈라지지 않음'); yes(g[1] >= 0, '제자리');
});
await t('추가할 수 없는 표 = 두 입구 모두 없음 · 줄이 하나도 없는 표에서도 추가됨', async () => {
  await page.evaluate(() => { delete hadaTable.spec.make; hadaTable.open(1); }); await wait(300); eq([await tool('add').count(), await endAdd().count()], [0, 0]); await cell(0, 1).click(); await page.keyboard.press('Control+ArrowDown'); await page.keyboard.press('Shift+Enter'); await wait(); eq(await rowN(), 200);
  await page.goto('about:blank'); await page.goto(URL0); await page.waitForFunction(() => !!window.hadaTable);
  await page.evaluate(() => { hadaTable.spec.load = () => Promise.resolve({ ok: true, rows: [], cols: hadaTable.COLS }); hadaTable.open(1); }); await wait(300);
  eq(await page.locator(M + '.tb-end[role="status"]').isVisible(), false, '추가할 수 있는 빈 표 = 안내 없이 단추만(대표 261225)'); await addShot('5-empty'); await endAdd().click(); await wait(); await page.keyboard.type('예시 첫줄'); await key('Enter'); await wait();
  eq(await rowN(), 1); eq(await page.locator(M + '.tb-end[role="status"]').isVisible(), false); await page.keyboard.press('Control+z'); await wait(); eq(await rowN(), 0); await page.keyboard.press('Control+y'); await wait(); eq(await rowN(), 1);
});

// ── 줄 메뉴: 표 우클릭 · 보조창 머리 ⋯ ──
const menuShot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'menu-' + n + '.png') }); };
const rm = () => page.locator('.mn-pop'), rmItem = (label) => page.locator('.mn-pop .mn-b', { hasText: label }), rmL = () => page.locator('.mn-pop .mn-l').allInnerTexts();
const names = (n = 6) => page.evaluate((n) => hadaTable.tbl.state().rows.slice(0, n).map((r) => hadaTable.data[r].name), n);
await t('줄 메뉴: 우클릭 = 그 칸이 골라지고 메뉴(열기 · 삭제) · 바깥 누름 · Esc 로 닫힘 · ↑↓ Enter 로 고름 · 열기 = 보조창', async () => {
  await cell(2, 1).click({ button: 'right' }); eq(await rmL(), ['열기', '삭제']); eq(await sel(), [2, 1]); eq(await aside(), '아직 없음', '우클릭만으로 보조창이 열리지 않음'); await menuShot('1-row');
  await key('Escape'); eq(await rm().count(), 0); eq(await sel(), [2, 1]); await key('ArrowDown'); eq(await sel(), [3, 1], '키가 표로 돌아옴');
  await cell(4, 2).click({ button: 'right' }); eq(await rm().count(), 1); await tool('settings').click(); await wait(); eq(await rm().count(), 0);
  await cell(3, 1).click({ button: 'right' }); await key('ArrowDown'); await key('ArrowUp'); await key('Enter'); await wait(); eq(await rm().count(), 0); eq(await aside(), (await val(3, 'name')) + ' · 학년');
  await key('Shift+F10'); await wait(); eq(await rm().count(), 1, 'Shift+F10'); await key('Escape'); eq((await aside()).split(' · ')[0], await val(3, 'name'), 'Esc 는 메뉴만 닫음');
});
await t('줄 메뉴: 화면 끝에서 안 잘림 · 범위 안에서 누르면 범위 유지 · 밖이면 그 칸 · 열 머리와 입력 중인 칸에서는 안 뜸', async () => {
  const [bx, by] = await page.evaluate(() => { const q = [...document.querySelectorAll('[data-part="메뉴 페이지"] .tb-row')].map((r) => r.getBoundingClientRect()).filter((b) => b.bottom < innerHeight).pop(); return [innerWidth - 6, q.bottom - 6]; });
  await page.mouse.click(bx, by, { button: 'right' }); await wait(); const b = await rm().boundingBox(); yes(b.x >= 0 && b.x + b.width <= 1280 && b.y + b.height <= 720, JSON.stringify(b)); await menuShot('2-edge'); await key('Escape');
  await cell(1, 1).click(); await page.keyboard.press('Shift+ArrowDown'); await page.keyboard.press('Shift+ArrowDown'); const R = await range(); await cell(2, 1).click({ button: 'right' }); eq(await range(), R); await key('Escape'); await cell(6, 1).click({ button: 'right' }); eq(await range(), null); eq(await sel(), [6, 1]); await key('Escape');
  await page.locator(M + '.tb-hc[data-ci="1"]').click({ button: 'right' }); eq(await rm().count(), 0);
  await edit(); await cell(7, 1).click(); await cell(6, 1).click(); await key('F2'); eq(await editing(), true); const [x, y] = await mid(cell(6, 1)); await page.mouse.click(x, y, { button: 'right' }); eq(await rm().count(), 0); eq(await editing(), true);
});
await t('줄 메뉴 삭제: 줄이 빠지고 고름은 옆 줄 · 열려 있던 보조창은 닫힘 · 알림 띠 되돌리기 · Ctrl+Z / Ctrl+Y · 막힌 줄은 이유와 함께 흐림', async () => {
  const n0 = await names(); await cell(2, 1).click(); await wait(); await cell(2, 1).click({ button: 'right' }); await rmItem('삭제').click(); await wait();
  eq(await names(5), [n0[0], n0[1], n0[3], n0[4], n0[5]]); eq(await sel(), [2, 1]); eq(await page.locator(M + '.as').isVisible(), false); yes((await note()).startsWith("'" + n0[2] + "' · 휴지통으로 이동했습니다"), await note()); await menuShot('3-dropped');
  await page.locator('.toast-b').click(); await wait(); eq(await names(), n0); eq(await sel(), [2, 1]); await page.keyboard.press('Control+y'); await wait(); eq((await names())[2], n0[3]); await page.keyboard.press('Control+z'); await wait(); eq(await names(), n0);
  await cell(4, 0).click({ button: 'right' }); eq(await rmItem('삭제').getAttribute('aria-disabled'), 'true'); eq(await rmItem('삭제').locator('.mn-s').innerText(), '발송 기록이 있는 학생'); await menuShot('4-why'); await rmItem('삭제').click({ force: true }); eq(await names(), n0); await key('Escape');
  const g1 = await val(1, 'grade'); await cell(1, 1).click(); await key('Delete'); await wait(); eq(await rowN(), 200); eq(await val(1, 'grade'), g1, '읽기 모드 = Delete 키로 칸도 안 비움');
  await edit(); await cell(3, 1).click(); await cell(1, 1).click(); await key('Delete'); await wait(); eq(await rowN(), 200, 'Delete 키는 칸 비우기'); eq(await val(1, 'grade'), '');
});
await t('줄 메뉴 삭제: 정렬 · 2단계 그룹화 · 숨김 중에도 보이는 차례의 옆 줄로 · 되돌리면 제자리', async () => {
  await page.evaluate(() => { const T = hadaTable.tbl; T.send({ type: 'colHide', col: 'school', hide: true }); T.send({ type: 'group', col: 'grade' }); T.send({ type: 'group', col: 'state' }); T.send({ type: 'sort', list: [['name', 'desc']] }); }); await wait();
  const v0 = (await vs()).rows; await cell(3, 3).click({ button: 'right' }); await rmItem('삭제').click(); await wait(); eq((await vs()).rows, v0.filter((r) => r !== v0[3])); eq(await page.evaluate(() => hadaTable.tbl.state().sel.row), v0[4]);
  await page.keyboard.press('Control+z'); await wait(); eq((await vs()).rows, v0);
});
await t('줄 고름: 정렬 · 그룹화 중에도 보이는 차례대로 · 정렬을 바꿔도 고른 줄만 · 지우고 되돌리면 제자리 · 막힌 줄이 섞이면 하나도 안 지움', async () => {
  await page.evaluate(() => { const T = hadaTable.tbl; T.send({ type: 'group', col: 'grade' }); T.send({ type: 'sort', list: [['name', 'desc']] }); }); await wait(); const L = async () => page.evaluate(() => (hadaTable.tbl.state().line || { rows: [] }).rows), v0 = (await vs()).rows;
  await cell(2, 3).click(); await key('Escape'); await key('Escape'); for (let k = 0; k < 3; k++) await key('Shift+ArrowDown'); const got = await L(); eq(got, v0.slice(2, 6)); await page.evaluate(() => hadaTable.tbl.send({ type: 'sort', list: [['name', 'asc']] })); await wait(); eq((await L()).slice().sort(), got.slice().sort());
  await page.evaluate(() => hadaTable.tbl.send({ type: 'sort', list: [['name', 'desc']] })); await wait(); eq(await L(), got); if (got.includes('s5')) throw new Error('s5 가 섞임'); await key('Delete'); await wait(); await page.locator('.ak-b.ok').click(); await wait(); eq((await vs()).rows, v0.filter((r) => !got.includes(r))); await key('Control+z'); await wait(); eq((await vs()).rows, v0);
  await page.evaluate(() => { hadaTable.tbl.send({ type: 'pressOut' }); hadaTable.tbl.send({ type: 'pick', row: 's5', col: 'name' }); }); await key('Escape'); await key('Shift+ArrowDown'); await key('Delete'); await wait(); eq(await page.locator('.ak').count(), 0); yes((await note()).includes('발송 기록이 있는 학생'), await note()); eq((await vs()).rows, v0);
});
await t('입력 중인 줄이 사라져도 멈추지 않음: 저장 신호 안에서 · 열어 둔 채(글 · 고르기 · 날짜) — 칸이 닫히고 새 줄로 다시 그려짐', async () => {
  for (const [col, inSave] of [['memo', true], ['memo', false], ['route', false], ['joined', false]]) {
    await page.goto('about:blank'); await page.goto(URL0); await page.waitForSelector('.tb-row'); await page.waitForFunction(() => !!window.hadaTable); await edit();
    const c = await page.evaluate(([col, inSave]) => {
      const T = hadaTable.tbl, D = hadaTable.data, k = T.state().rows[2]; window.__out = [];
      window.__swap = () => { const L = T.state().rows.slice(); L[2] = 'zz'; D.zz = Object.assign({}, D.s1); try { T.send({ type: 'rowsChanged', rows: L, heads: null }); __out.push('됨'); } catch (e) { __out.push(e.message); } };
      if (inSave) { let v = D[k][col]; Object.defineProperty(D[k], col, { configurable: true, enumerable: true, get: () => v, set: (x) => { v = x; __swap(); } }); }
      return T.state().order.indexOf(col);
    }, [col, inSave]);
    await page.evaluate((col) => { const T = hadaTable.tbl; T.show(T.state().rows[2], col); }, col); await page.waitForTimeout(100);
    await page.locator('[data-part="메뉴 페이지"] .tb-row[data-ri="2"] [data-ci="' + c + '"]').click(); if (col === 'memo') await page.keyboard.type('예시'); else await page.keyboard.press('Enter'); await page.waitForTimeout(150);
    eq(await page.locator('.tb-c.ed').count(), 1, col + ' 열림');
    if (inSave) await page.keyboard.press('Enter'); else await page.evaluate(() => __swap()); await page.waitForTimeout(200);
    eq(await page.evaluate(() => { const T = hadaTable.tbl; return [__out, document.querySelectorAll('.tb-c.ed').length, (T.state().sel || {}).row, document.querySelectorAll('[data-part="메뉴 페이지"] .tb-row[data-ri="2"]').length]; }), [['됨'], 0, 'zz', 1], col + (inSave ? ' 저장 안' : ''));
  }
});
await t('줄 메뉴: 보조창 머리 ⋯ 도 같은 메뉴 · 한 번 더 누르면 닫힘 · 거기서 삭제 / 삭제를 안 주는 표(수강 탭)는 열기만', async () => {
  await cell(2, 1).click(); await wait(); const more = page.locator(M + '[data-pg="asidemore"]'); await more.click(); eq(await rmL(), ['열기', '삭제']); await menuShot('5-aside'); await more.click(); eq(await rm().count(), 0);
  const n = await val(2, 'name'); await more.click(); await rmItem('삭제').click(); await wait(); eq(await rowN(), 199); eq(await page.locator(M + '.as').isVisible(), false); yes((await note()).startsWith("'" + n + "'"), await note());
  await page.goto(URL0 + '#/' + encodeURIComponent('학생') + '/' + encodeURIComponent('학생 목록') + '/s7?tab=' + encodeURIComponent('수강')); await page.reload(); await page.waitForSelector(I + '.tb-row'); await page.locator(I + '.tb-row [data-ci="0"]').first().click({ button: 'right' }); eq(await rmL(), ['열기']);
});

// ── 표 칸 안의 긴 글 · 색 · 파일 · 사진 ──
const lastCols = async () => { await scrollX(9999); const o = (await order()).split(','); return (k) => o.indexOf(k); };
await t('긴 글 칸: 한 줄 말줄임 · 한글을 이어 치면 끝에 붙음(첫 글자부터) · Enter = 줄 바꿈 · Ctrl+Enter = 저장 뒤 그 칸 · Esc = 버림', async () => {
  const at = await lastCols(), c = cell(0, at('note')), was = await val(0, 'note'), ta = page.locator('textarea.in-lt-a.cell'); await c.click(); eq((await c.boundingBox()).height < 50, true, '한 줄 높이'); eq(await width('note') > 240, true, '너비를 정하지 않은 긴 글 열 = 글이 더 보이게');
  const cdp = await ctx.newCDPSession(page); for (const x of ['ㅎ', '하']) await cdp.send('Input.imeSetComposition', { text: x, selectionStart: 1, selectionEnd: 1 });
  eq(await ta.inputValue(), was + '하', '조합 중에도 이어짐'); eq(await ta.evaluate((e) => parseFloat(getComputedStyle(e).paddingLeft) >= 16), true, '글이 칸 글 자리에서 열림'); yes(await ta.evaluate((e) => e.getBoundingClientRect().right <= e.closest('.tbx').getBoundingClientRect().right), '오른쪽이 안 잘림'); await cdp.send('Input.insertText', { text: '한' }); await key('Enter'); await page.keyboard.type('zz'); eq(await val(0, 'note'), was, '아직 저장 아님'); await shot('9-long');
  yes((await ta.boundingBox()).height > (await c.boundingBox()).height, '칸 위로 펼쳐짐'); await key('Control+Enter'); eq(await val(0, 'note'), was + '한\nzz'); eq(await sel(), [0, at('note')]); eq(await ta.count(), 0);
  await key('Enter'); await page.keyboard.type('버림'); await key('Escape'); eq(await val(0, 'note'), was + '한\nzz'); await key('Control+z'); eq(await val(0, 'note'), was);
});
await t('긴 글 칸: 칸 밖을 누름 · Tab = 저장 · Delete = 비움', async () => {
  const at = await lastCols(), n = at('note'); await cell(1, n).dblclick(); await page.keyboard.type('메모'); await cell(3, n).click(); eq(await val(1, 'note'), '메모'); eq(await sel(), [3, n]);
  await key('Enter'); await page.keyboard.type('둘'); await key('Tab'); eq(await val(3, 'note'), '둘'); eq(await sel(), [3, n + 1]); await cell(1, n).click(); await key('Delete'); eq(await val(1, 'note'), '');
});
await t('색 칸: Enter = 색 판 · 방향키와 Enter 로 고름 · Esc = 그대로 · 글자를 쳐도(한글도) 안 열림 · 색 추가', async () => {
  const at = await lastCols(), n = at('tag'), pop = page.locator('.in-c-pop'); await cell(0, n).click(); eq(await cell(0, n).innerText(), '주황'); await key('Enter'); eq(await pop.count(), 0, '읽기 모드 = 색 판이 안 열림');
  await edit(); await cell(1, n).click(); await cell(0, n).click(); await page.keyboard.type('a'); eq(await pop.count(), 0);
  const cdp = await ctx.newCDPSession(page); await cdp.send('Input.imeSetComposition', { text: 'ㅎ', selectionStart: 1, selectionEnd: 1 }); await cdp.send('Input.insertText', { text: '하' }); eq(await pop.count(), 0); eq(await val(0, 'tag'), '주황');
  await key('Enter'); eq(await pop.count(), 1); await shot('9-color'); await key('ArrowRight'); await key('Enter'); eq(await val(0, 'tag'), '노랑'); eq(await pop.count(), 0); eq(await sel(), [0, n]); await key('Enter'); await key('ArrowRight'); await key('Escape'); eq(await val(0, 'tag'), '노랑'); eq(await sel(), [0, n]);
  await key('Enter'); await page.locator('.in-c-sw.add').click(); const b = await pop.boundingBox(); yes(b.x >= 0 && b.x + b.width <= 1280 && b.y >= 0 && b.y + b.height <= 720, '색 추가 판이 화면 안'); await shot('9-color-add');
  await page.locator('.in-c-in[data-in="n"]').fill('바다'); await page.locator('.in-c-in[data-in="hex"]').fill('#1a7f9c'); await key('Enter'); await page.locator('.in-c-sw[data-v="바다"]').click(); eq(await val(0, 'tag'), '바다'); eq(await cell(0, n).innerText(), '바다');
});
await t('색 칸: 복사한 색은 붙고 파일은 옮겨지지 않음 · Delete = 비움', async () => {
  await edit(); const at = await lastCols(), n = at('tag'); await cell(0, n).click(); await key('Control+c'); await cell(1, n).click(); await key('Control+v'); await page.waitForTimeout(200); eq(await val(1, 'tag'), '주황'); await key('Delete'); eq(await val(1, 'tag'), '');
  const d = at('doc'), was = await val(2, 'doc'); await cell(1, d).click(); await key('Control+c'); await cell(2, d).click(); await key('Control+v'); await page.waitForTimeout(200); eq(await val(2, 'doc'), was);
});
await t('파일 칸: 이름을 한 줄로 · Enter = 칸 아래 판 · 고른 파일이 올라감 · 판을 닫은 뒤에 끝나도 들어감 · Esc = 판만 닫음', async () => {
  const at = await lastCols(), n = at('doc'), pop = page.locator('.tb-c .in-f-drop'), names = (r) => page.evaluate((r) => hadaTable.data['s' + r].doc.map((f) => f.n).join(), r + 1), file = (n) => ({ name: n, mimeType: 'application/pdf', buffer: Buffer.alloc(2000) });
  yes((await cell(1, n).innerText()).includes('재학증명서.pdf'), '이름'); await cell(1, n).click(); await key('Enter'); eq(await pop.count(), 0, '읽기 모드 = 판이 안 열림'); await edit(); await cell(0, n).click(); await cell(1, n).click(); eq(await page.locator('.as .if-r.on').getAttribute('data-if'), String(n), '보조창도 그 줄'); yes(await page.evaluate(() => !document.activeElement.closest('.as')), '키는 표에 그대로'); await key('Enter'); eq(await pop.count(), 1); await shot('9-file'); await key('Escape'); eq(await pop.count(), 0); eq(await sel(), [1, n]);
  await key('Enter'); let [fc] = await Promise.all([page.waitForEvent('filechooser'), pop.click()]); await fc.setFiles(file('새글.pdf')); await page.waitForFunction(() => hadaTable.data.s2.doc.length === 3); eq(await names(1), '재학증명서.pdf,상담기록.hwp,새글.pdf');
  [fc] = await Promise.all([page.waitForEvent('filechooser'), pop.click()]); await fc.setFiles(file('늦은글.pdf')); await key('Escape'); eq(await pop.count(), 0); await page.waitForFunction(() => hadaTable.data.s2.doc.length === 4); await cell(0, n).click(); yes((await cell(1, n).innerText()).includes('재학증명서'), '다시 그려짐');
});
await t('사진 칸: 고른 그림이 칸에 보임 · Delete = 비움', async () => {
  const at = await lastCols(), n = at('pic'); await cell(0, n).click(); await key('Enter'); eq(await page.locator('.tb-c .in-f-btn').count(), 0, '읽기 모드 = 안 열림'); await edit(); await cell(1, n).click(); await cell(0, n).click(); await key('Enter'); const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.tb-c .in-f-btn').first().click()]);
  await fc.setFiles({ name: '새사진.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64') }); await page.waitForFunction(() => !!hadaTable.data.s1.pic); await shot('9-photo');
  await key('Escape'); eq(await cell(0, n).locator('img').count(), 1); eq(await sel(), [0, n]); await key('Delete'); eq(await val(0, 'pic'), '');
});

await t('판 자리: 표 · 보조창 · 낮은 창 어디서 열어도 창 끝에서 떨어져 다 보이고 맨 위에 있음 · 굴리면 따라감', async () => {
  const see = (q) => page.evaluate((q) => { const find = (r) => { for (const e of r.querySelectorAll('*')) { if (e.matches(q)) return e; const x = e.shadowRoot && find(e.shadowRoot); if (x) return x; } return null; }, e = find(document), b = e.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    const top = [[b.left + 3, b.top + 3], [b.right - 3, b.top + 3], [b.left + 3, b.bottom - 3], [b.right - 3, b.bottom - 3]].every(([x, y]) => { const h = e.getRootNode().elementFromPoint(x, y); return !!h && e.contains(h); }); return [b.left >= 11.5 && b.right <= W - 11.5, b.top >= 11.5 && b.bottom <= H - 11.5, top, Math.round(b.top)]; }, q);
  const all = async (q, what) => { await page.waitForTimeout(120); const r = await see(q); eq(r.slice(0, 3), [true, true, true], what + ' ' + JSON.stringify(r)); return r[3]; };
  try { for (const h of [720, 460]) { await page.setViewportSize({ width: 1280, height: h }); await page.reload(); await page.waitForSelector('.tb-row'); await page.waitForFunction(() => !!window.hadaTable); await edit(); await scrollX(9999); const o = (await order()).split(',');
    for (const [k, q] of [['joined', '.pop'], ['tag', '.in-c-pop'], ['doc', '.in-f.sz-cell']]) for (const r of [0, h > 500 ? 7 : 2]) { await cell(r, o.indexOf(k)).click(); await key('Enter'); await all(q, h + ' 표 ' + k + ' ' + r); if (h > 500 && k === 'joined') await shot('10-pop-' + r); await key('Escape'); await key('Escape'); }
    for (const [k, q] of [['joined', '.pop'], ['tag', '.in-c-pop'], ['gender', '.pk-pop']]) { await cell(0, o.indexOf('left')).click(); eq(await mode(), true, '표와 보조창이 같은 편집 모드'); const row = page.locator('.as .if-r[data-if="' + o.indexOf(k) + '"]'); await row.scrollIntoViewIfNeeded(); await row.click(); await page.waitForTimeout(700); if (!(await page.locator('.as hada-range, .as .in-c-pop, .as .pk-pop').count())) await row.click(); await all(q, h + ' 보조창 ' + k); await shot('10-aside-' + k + '-' + h); await key('Escape'); await key('Escape'); } }
  } finally { await page.setViewportSize({ width: 1280, height: 720 }); }
});
await t('정보 줄: 못 고치는 줄에 까닭을 알리는 동안 고른 바탕 없음', async () => {
  await cell(2, 1).click(); const row = page.locator('.as .if-r[data-if="' + (await order()).split(',').indexOf('total') + '"]'); await row.click(); await page.waitForTimeout(700); if (!(await page.locator('.as .if-why').count())) await row.click(); eq(await page.locator('.as .if-why').count(), 1);
  eq(await row.evaluate((e) => [e, ...e.querySelectorAll('*')].filter((x) => x.offsetWidth).map((x) => getComputedStyle(x).backgroundColor).filter((c) => c !== 'rgba(0, 0, 0, 0)')), []); await shot('10-why');
});

await t('기간 짝 열: 시작 칸에서 Tab = 저장하고 종료 칸의 판이 열림 · Shift+Tab · 짝 줄 누름 = 되돌아옴 · 보조창 줄도 같음', async () => {
  await page.goto(page.url().split(/[?#]/)[0] + '?pair'); await page.waitForSelector('.tb-row'); const at = await lastCols(), a = at('since'), b = at('until'), R = (q) => page.evaluate((q) => { const r = document.querySelector('.dt-r'); return r ? r.shadowRoot.querySelector(q).innerText : null; }, q), lbl = () => page.evaluate(() => { const r = document.querySelector('.dt-r'); return r && r.shadowRoot.activeElement ? r.shadowRoot.activeElement.getAttribute('aria-label') : null; });
  await cell(1, a).click(); await key('Enter'); await page.waitForTimeout(100); eq(await lbl(), null, '읽기 모드 = 판이 안 열림'); await edit(); await cell(2, a).click(); await cell(1, a).click(); await key('Enter'); await page.waitForTimeout(100); eq([await lbl(), await R('#mv')], ['시작일', '비어 있음']); await page.keyboard.type('20261105'); await shot('11-pair'); await key('Tab'); await page.waitForTimeout(100);
  eq([await val(1, 'since'), await sel(), await lbl(), await R('#mv')], ['2026.11.05', [1, b], '종료일', '2026.11.05']); await page.keyboard.type('20261130'); await shot('11-pair-to'); await key('Shift+Tab'); await page.waitForTimeout(100); eq([await val(1, 'until'), await sel(), await lbl(), await R('#pi')], ['2026.11.30', [1, a], '시작일', '26일간']);
  await page.locator('.dt-r #mt').click(); await page.waitForTimeout(100); eq([await sel(), await lbl()], [[1, b], '종료일']); await key('Escape'); eq(await sel(), [1, b]);
  const row = (n) => page.locator('.as .if-r', { hasText: n }); eq(await mode(), true, '보조창도 같은 편집 모드'); await row('시작일').scrollIntoViewIfNeeded(); await row('시작일').click(); await page.waitForTimeout(600); if (!(await lbl())) await row('시작일').click(); await page.waitForTimeout(100); eq(await lbl(), '시작일'); await key('Tab'); await page.waitForTimeout(100); eq([await lbl(), await row('종료일').locator('.dt-r').count(), await page.locator('.as .if-r.on').count()], ['종료일', 1, 0]); await key('Escape');
});

eq(errs, [], '쪽 오류');
console.log('\n통과 ' + pass + ' · 실패 ' + fail + (bad.length ? '\n실패: ' + bad.join(' / ') : ''));
await browser.close(); server.close();
process.exit(fail ? 1 : 0);
