// 보기 묶음 시험판에서 표 칸의 보이는 꼴 · 줄 아이콘 · 칸 테두리를 브라우저로 눌러 보는 시험. 돌리기: node v4/view/look.browser.mjs   (캡처도 남기려면 SHOTS=<폴더> → look-*.png)
// 규칙: 서버 저장소 docs/기준/화면/상태.md 2 · 3장(추정 값) · docs/결정/화면/줄-아이콘.md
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
const page = await (await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })).newPage();
const errs = []; page.on('pageerror', (e) => errs.push(String(e)));

let pass = 0, fail = 0; const bad = [];
const eq = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((what || '값') + ': ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b)); };
const yes = (v, what) => { if (!v) throw new Error(what + ' 가 아님'); };
async function t(name, fn) {
  await page.goto('about:blank'); await page.goto(URL0); await page.waitForSelector('.tb-row'); await page.waitForFunction(() => !!window.hadaTable); await bar(); eq([await mode(), await held()], ['read', 0], '새로 들어가면 읽기 모드');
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
/* 편집 모드 한 곳(대표 261227): 표 · 보조창 · 개별 페이지가 같은 모드이고 단추는 화면 하단 바(frame/bottombar.js)에만 있다.
   시험판(demo.html)은 틀 없이 묶음만 여는 쪽이라 하단 바가 없다 — 틀(app.js)이 하는 그대로(하단 바를 그리고 · 단추를 받아 MODE 를 바꾸고 · <html data-mode>를 적음) 본문 아래에 붙여 그 단추로 모드를 바꾼다 */
const bar = () => page.evaluate(async () => {
  const [{ MODE }, { bottombar, bottombarCss }, { style }, { askCss }] = await Promise.all([import('/v4/info/mode.mjs'), import('/v4/frame/bottombar.js'), import('/v4/core/dom.js'), import('/v4/core/ask.js')]);
  style(askCss); style(bottombarCss); const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:0;right:0;bottom:0'; document.body.appendChild(box); document.getElementById('set').style.bottom = 'var(--크기-48)';
  const paint = () => { document.documentElement.dataset.mode = MODE.on() ? 'edit' : 'read'; box.innerHTML = bottombar([], { on: MODE.on(), n: MODE.count() }); }; paint(); MODE.watch(paint);
  document.addEventListener('mousedown', (e) => { if (e.target.closest && e.target.closest('[data-bb]')) e.preventDefault(); });
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-bb]'); if (!b) return; if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); setTimeout(() => { const k = b.dataset.bb; if (k === 'edit') MODE.set(true); else if (k === 'cancel') MODE.cancel(); else MODE.save(); }, 0); });
  window.hadaMode = MODE;
});
const bb = (k) => page.locator('.bb [data-bb="' + k + '"]');
const mode = () => page.evaluate(() => (hadaMode.on() ? 'edit' : 'read'));   /* 지금 모드 */
const held = () => page.evaluate(() => hadaMode.count());   /* 모아 둔 값 수 */
const editOn = async () => { if ((await mode()) === 'read') { await bb('edit').click(); await wait(); } eq([await mode(), await bb('edit').count(), await bb('save').count()], ['edit', 0, 1], '편집 모드'); };
const save = async () => { await bb('save').click(); await page.waitForFunction(() => !hadaMode.on()); await wait(); eq(await bb('edit').count(), 1, '저장 뒤 읽기 모드'); };   /* 「저장」(모아 둔 값이 없으면 「완료」) */
const cancel = async () => { await bb('cancel').click(); await wait(); eq([await mode(), await bb('edit').count()], ['read', 1], '취소 뒤 읽기 모드'); };   /* 「취소」는 모아 둔 값이 있을 때만 있음 */
const css = (loc, prop) => loc.evaluate((e, prop) => getComputedStyle(e)[prop], prop);
/* 글이 칸 오른쪽 끝(칸 여백)에 붙었는가 */
const right = (loc) => loc.evaluate((e) => { const c = e.getBoundingClientRect(), t = e.querySelector('.tb-t').getBoundingClientRect(); return c.right - t.right < t.left - c.left; });

console.log('표 칸의 보이는 꼴 · 줄 아이콘 · 칸 테두리 · ' + URL0);

await t('표 칸 = 입력기의 보이는 꼴: 금액 쉼표 + 원 · 단위 글 · 오른쪽 정렬 · 전화 하이픈 · 빈 칸은 비움', async () => {
  eq(await (await cell(0, 'fee')).innerText(), '180,000원'); yes(await right(await cell(0, 'fee')), '금액 오른쪽 정렬'); yes(!(await right(await cell(0, 'phone'))), '전화 왼쪽 정렬');
  eq(await (await cell(0, 'phone')).innerText(), '010-0000-0000');
  await scrollX(9999);
  eq(await (await cell(2, 'left')).innerText(), '2회'); yes(await right(await cell(2, 'left')), '단위 오른쪽 정렬'); eq(await (await cell(1, 'left')).innerText(), '', '빈 칸');
  await (await cell(1, 'left')).click(); await page.keyboard.type('12'); await key('Enter'); await wait(); eq([await val(1, 'left'), await (await cell(1, 'left')).innerText()], ['', ''], '읽기 모드: 글자를 쳐도 안 바뀜'); await key('Escape');
  await editOn(); await (await cell(1, 'left')).click(); await page.keyboard.type('12'); await key('Enter'); await wait(); eq(await val(1, 'left'), '12'); eq(await (await cell(1, 'left')).innerText(), '12회');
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
await t('줄 아이콘: 이름 칸 앞 바탕 없는 선(16) · 메뉴 모양 · 색은 명세가 건넨 상태 색', async () => {
  const a = (await cell(0, 'name')).locator('.ri'), b = (await cell(6, 'name')).locator('.ri');   /* 첫 줄 = 재원 · 일곱째 줄 = 퇴원 */
  const bx = await a.boundingBox(), tx = await (await cell(0, 'name')).locator('.cl-t').boundingBox(); eq([bx.width, bx.height], [16, 16]); eq(await css(a, 'backgroundColor'), 'rgba(0, 0, 0, 0)'); eq(await a.locator('svg').count(), 1);
  yes(Math.abs(bx.y + bx.height / 2 - (tx.y + tx.height / 2)) <= 1, '아이콘과 이름이 세로 가운데');
  eq(await (await cell(0, 'name')).innerText(), await val(0, 'name'));
  yes((await css(a, 'color')) !== (await css(b, 'color')), '상태마다 다른 색');
});
const flat = async (l) => { eq(await css(l, 'boxShadow'), 'none'); eq(await css(l, 'outlineStyle'), 'none'); };
await t('정상 저장 = 아무 표시 없음(표 칸 · 보조창 줄 · 되돌리기)', async () => {
  const c = await cell(1, 'fee'), was = await val(1, 'fee'); await c.click(); await page.keyboard.type('250000'); await key('Enter'); await wait(60); eq(await val(1, 'fee'), was, '읽기 모드: 안 바뀜'); await key('Escape');
  await editOn(); await c.click(); await page.keyboard.type('250000'); await key('Enter'); await wait(60); eq(await val(1, 'fee'), '250000');
  await flat(c); await flat(line(M + '.as ', '수강료').locator('.if-v')); await key('Control+z'); await wait(60); eq(await val(1, 'fee'), was, '되돌리기'); await flat(c);
});
await t('추정 값: 흐린 글 (추정)만, 테두리 없음 — 표 칸 · 보조창 줄 · 값을 넣으면 사라짐', async () => {
  const c = await cell(5, 'birth'); eq(await c.innerText(), '2008(추정)'); await flat(c); await flat(c.locator('.cl-dim'));
  await c.click(); await wait(); const r = line(M + '.as ', '생년').locator('.if-est');
  await (await cell(5, 'grade')).click(); await wait(); eq(await r.innerText(), '2008(추정)'); await flat(r); await shot('est');
  await c.click(); await page.keyboard.type('2009'); await key('Enter'); await wait(); eq(await c.innerText(), '2008(추정)', '읽기 모드: 안 바뀜'); await key('Escape');
  await editOn(); await c.click(); await page.keyboard.type('2009'); await key('Enter'); await wait(); eq(await c.innerText(), '2009');
});
await t('개별 페이지로 가면 보던 줄을 고른 채(테두리 없음) · 읽기 모드에서는 판이 안 열림 · 편집 모드의 고르기 판 열림 = 입력 중 파랑(옵션 · 이어진 값 같음)', async () => {
  await (await cell(2, 'phone')).click(); await wait(); await page.locator(M + '.as [data-pg="expand"]').click(); await page.waitForSelector(I + '.if-r');
  yes(await line(I, '전화').evaluate((e) => e.classList.contains('on')), '보던 줄 고름'); await flat(line(I, '전화').locator('.if-v'));
  const open = async (n) => { await line(I, n).click(); await line(I, n).click(); await wait(300); const c = await css(page.locator(I + '.pk.on'), 'boxShadow'); await key('Escape'); return c; };
  await editOn(); yes(await line(I, '전화').evaluate((e) => e.classList.contains('on')), '편집으로 바꿔도 보던 줄 고름'); eq(await bb('cancel').count(), 0, '바꾼 값이 없으면 취소 없음'); await save(); yes(await line(I, '전화').evaluate((e) => e.classList.contains('on')), '완료해도 보던 줄 고름');
  await line(I, '성별').click(); await line(I, '성별').click(); await wait(300); eq(await page.locator(I + '.pk.on').count(), 0, '읽기 모드에서는 판이 안 열림'); await editOn();
  const a = await open('다니는 학교'); yes(a !== 'none', '파랑'); eq(a, await open('성별'));
});
await t('값 지우기 ×(편집 모드에만): 값 칸 바로 밖 · 올린 줄과 고른 줄에만 · 누르고 저장하면 비워지고 되돌리기 됨 · 빈 값 · 꼭 넣는 줄 · 체크 줄 · 입력 중에는 없음', async () => {
  await (await cell(2, 'grade')).click(); await wait(); const A = M + '.as ', x = (n) => line(A, n).locator('.if-x');
  const p = line(A, '전화'); await p.hover(); yes(!(await x('전화').isVisible()), '읽기 모드: 올려도 없음'); await p.click(); await wait(); yes(!(await x('전화').isVisible()), '읽기 모드: 골라도 없음');
  await (await cell(2, 'grade')).click(); await wait(); await editOn(); await page.mouse.move(5, 5); yes(!(await x('전화').isVisible()), '올리기 전 없음'); await p.hover(); yes(await x('전화').isVisible(), '올리면 보임');
  const v = await p.locator('.if-v').boundingBox(), b = await x('전화').boundingBox(), r = await p.boundingBox(); yes(b.x >= v.x + v.width && b.x + b.width <= r.x + r.width, '값 칸 밖 · 줄 안'); yes(Math.abs(b.y + b.height / 2 - (v.y + v.height / 2)) <= 1, '세로 가운데'); await shot('clear');
  const was = await val(2, 'phone'); yes(was !== '', '값 있음'); await x('전화').click(); await wait(); eq(await val(2, 'phone'), was, '저장 전에는 안 보냄'); yes(!(await x('전화').isVisible()), '비면 없음');
  eq([await held(), await bb('save').innerText(), await bb('cancel').count()], [1, '저장', 1], '모아 둔 값 하나');
  await save(); eq(await val(2, 'phone'), '', '저장하면 비워짐'); eq(await mode(), 'read', '저장 뒤 읽기 모드');
  await key('Control+z'); await wait(); eq(await val(2, 'phone'), was, '되돌리기');
  await editOn(); const g = await val(2, 'gender'); await line(A, '성별').hover(); await x('성별').click(); await wait(); await cancel(); eq(await val(2, 'gender'), g, '취소 = 안 감');
  await editOn(); await line(A, '성별').hover(); await x('성별').click(); await wait(); await save(); eq(await val(2, 'gender'), '', '고르기 줄');
  await editOn();
  for (const n of ['이름', '등록 보류']) { await line(A, n).hover(); yes(!(await x(n).isVisible()), n + ' 없음'); }
  await p.click(); await p.click(); await wait(); yes(!(await x('전화').isVisible()), '입력 중 없음'); await key('Escape'); await wait(); yes(await x('전화').isVisible(), '고른 줄에 보임');
});

await t('입력 중 파랑 · 틀림 빨강 = 1px, 바탕 없음(대표 261223): 표는 칸 선 위 같은 자리 · 직각 / 정보 줄은 글 · 고르기 · 날짜 모두 4px', async () => {
  const LINE = '0px 0px 0px 1px inset', a = await cell(2, 'phone'), ring = () => a.evaluate((e) => { const s = getComputedStyle(e, '::after'); return [s.boxShadow.replace(/^.*?\) /, ''), s.boxShadow, s.borderRadius, s.left, s.top, s.right, s.bottom]; });
  await editOn(); await a.click(); await page.keyboard.type('010'); await wait(); const blue = await ring(); await shot('line-edit'); await key('Enter'); await wait(); const red = await ring(); await shot('line-bad'); await key('Escape'); await key('Escape');
  eq([blue[0], ...blue.slice(2)], [LINE, '0px', '-1px', '-1px', '0px', '-1px']); eq([red[0], ...red.slice(2)], [blue[0], ...blue.slice(2)], '파랑과 빨강 같은 자리'); yes(red[1] !== blue[1], '색은 다름');
  await page.evaluate(() => hadaTable.tbl.send({ type: 'pick', row: 's3', col: 'joined' })); await wait(); const d = await cell(2, 'joined'); await d.click(); if (!(await page.locator('hada-range').count())) await d.click(); await wait(250); await shot('line-date');
  eq(await d.locator('.ig:focus-within').evaluate((e) => { const s = getComputedStyle(e); return s.boxShadow; }), 'none', '표 칸의 날짜: 선은 표가 그린 하나뿐'); eq((await d.evaluate((e) => getComputedStyle(e, '::after').boxShadow.replace(/^.*?\) /, ''))), LINE); await key('Escape'); await key('Escape'); await key('Escape'); await scrollX(0);
  await (await cell(2, 'phone')).click(); await wait(); await page.locator(M + '.as [data-pg="expand"]').click(); await page.waitForSelector(I + '.if-r');
  const open = async (n, q) => { await line(I, n).click(); await line(I, n).click(); await wait(300); await shot('line-' + n); const r = await line(I, n).locator(q).evaluate((e) => { const s = getComputedStyle(e); return [s.boxShadow.replace(/^.*?\) /, ''), s.borderRadius, e.getBoundingClientRect().height]; }); await key('Escape'); await key('Escape'); return r; };
  await editOn(); const one = [LINE, '4px', 36]; eq(await open('보호자 전화', 'input'), one, '글'); eq(await open('성별', '.pk'), one, '고르기'); eq(await open('등록일', '.dt.on'), one, '날짜');
});

await t('+ 추가: 글자 자리를 눌러야 새 줄 · 줄의 빈 곳은 아무 일 없음(대표 261223)', async () => {
  const n = () => page.evaluate(() => hadaTable.tbl.state().rows.length), a = await n(); await page.locator(M + '.tbx').evaluate((e) => { e.scrollTop = e.scrollHeight; }); await wait(300);
  const b = await page.locator(M + '[data-add]').boundingBox(); yes(b.width < 100, '글자 폭: ' + b.width); await page.mouse.click(b.x + b.width + 200, b.y + b.height / 2); await wait(); eq(await n(), a, '빈 곳'); await page.locator(M + '[data-add]').click(); await wait(); eq(await n(), a + 1);
});
await t('탭과 표의 선(대표 261223): 표와 탭이 페이지 제목 시작선에서 시작하고, 오른쪽 끝까지 밀면 늘 같은 여백이 남음 · 머리 아래 진한 선 하나가 화면 왼쪽부터 보조창 위까지 이어지고 고른 탭의 파란 줄 · 표 · 보조창이 그 선에 붙음 · 정보 탭은 연한 선 그대로', async () => {
  const at = (q) => page.locator(M + q).first().evaluate((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return { l: r.left, r: r.right, t: r.top, b: r.bottom, bot: s.borderBottomColor }; });
  await (await cell(2, 'phone')).click(); await wait(400); const row = await at('.pt'), hr = await at('.tb-hr'), hd = await at('.pg-head'), as = await at('.as'); await shot('tab-line');
  const x = (await at('.pg-ic')).l, l = (q) => page.locator(M + q).first().evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().left; }); eq([hr.l, (await at('.pt-b')).l, row.b + 1, hd.b], [x, x, hr.t, hr.t]); eq([await l('.tb-hl'), (await at('.tb-c .ri')).l, (await at('[data-add] svg')).l], [x + 16, x + 16, x + 16]);
  eq(await page.locator(M + '.tbx').first().evaluate((e) => { e.scrollLeft = 1e6; const g = e.getBoundingClientRect().left + e.clientWidth - e.querySelector('.tb-hr').getBoundingClientRect().right, over = e.scrollWidth > e.clientWidth; e.scrollLeft = 0; return [over, Math.round(g)]; }), [true, 24]); yes(hd.bot !== hr.bot, '윗선이 줄 선보다 진함'); eq([as.t, hd.l < hr.l, hd.r >= as.r], [hr.t, true, true]);
  await page.locator(M + '.as [data-pg="expand"]').click(); await page.waitForSelector(I + '.if-r'); eq(await page.locator(I + '.pg-head').first().evaluate((e) => getComputedStyle(e).borderBottomColor), hr.bot, '정보 탭 = 연한 선');
});

if (errs.length) { fail++; console.log('  쪽 오류: ' + errs.join(' | ')); }
console.log('\n통과 ' + pass + ' · 실패 ' + fail + (bad.length ? '\n실패: ' + bad.join(' / ') : ''));
await browser.close(); server.close();
process.exit(fail ? 1 : 0);
