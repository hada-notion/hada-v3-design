// 필터 · 찾기 · 속성 검색 · 주황 표시를 브라우저로 눌러 보는 시험(시험판 demo.html). 돌리기: node v4/view/filter.browser.mjs   (캡처도 남기려면 SHOTS=<폴더>)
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
const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
const page = await ctx.newPage(); page.setDefaultTimeout(5000);
const errs = []; page.on('pageerror', (e) => errs.push(String(e)));

let pass = 0, fail = 0; const bad = [];
const eq = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((what || '값') + ': ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b)); };
const yes = (v, what) => { if (!v) throw new Error(what + ' 가 아님'); };
async function t(name, fn) {
  if (process.env.ONLY && !name.includes(process.env.ONLY)) return;
  await page.goto('about:blank'); await page.goto(URL0); await page.waitForSelector('.tb-row'); await page.waitForFunction(() => !!window.hadaTable); await bar(); eq([await mode(), await held()], ['read', 0], '새로 들어가면 읽기 모드');
  try { await fn(); pass++; console.log('  통과  ' + name); } catch (e) { fail++; bad.push(name); console.log('  실패  ' + name + '\n        ' + String(e.message).split('\n').slice(0, process.env.ONLY ? 14 : 1).join('\n')); }
}
const shot = async (n) => { if (SHOTS) { await wait(); await page.screenshot({ path: path.join(SHOTS, 'filter-' + n + '.png') }); } };
const M = '[data-part="메뉴 페이지"] ', I = '[data-part="개별 페이지"] ', PLACE = '학생/학생 목록/전체';
const wait = (ms = 120) => page.waitForTimeout(ms), key = (k) => page.keyboard.press(k), type = (x) => page.keyboard.type(x);
const send = async (...L) => { await page.evaluate((L) => L.forEach((e) => hadaTable.tbl.send(e)), L); await wait(); };
const st = () => page.evaluate(() => { const s = hadaTable.tbl.state(); return { rows: s.rows, n: s.rows.length, sel: s.sel, filter: s.filter, dim: s.dim ? [...s.dim] : [] }; });
const D = (row, col) => page.evaluate(([r, c]) => hadaTable.data[r][c], [row, col]);
const cell = (ri, ci, P = M) => page.locator(P + '.tb-row[data-ri="' + ri + '"] [data-ci="' + ci + '"]');
const tool = (k, P = M) => page.locator(P + '[data-pg="tool"][data-k="' + k + '"]'), vb = (k) => page.locator(M + '.ps-b[data-k="' + k + '"]'), barB = (k) => page.locator(M + '.ps-t[data-k="' + k + '"]');
const chips = () => page.locator(M + '.ps-chip .ps-ct').allInnerTexts(), heads = () => page.locator(M + '.pl-c').evaluateAll((L) => L.map((e) => [...e.querySelectorAll('.pl-cn,.pl-cv')].map((x) => x.textContent).join(' ')));
const box = (P = M) => page.locator(P + '.pv-find'), pop = () => page.locator(M + '.vp.filter'), slot = (i, n) => page.locator(M + '.fp-r[data-i="' + i + '"]>div').nth(n);
const opt = (k) => page.locator('.pk-pop [data-pk="' + k + '"]'), none = () => page.locator(M + '.tb-end[role="status"]');
const kinds = async () => { const L = []; for (const k of ['filter', 'sort', 'group', 'hide']) L.push(await page.evaluate((k) => { const c = document.querySelector('[data-part="메뉴 페이지"] .ps-b[data-k="' + k + '"]').classList; return c.contains('dty') ? '주황' : c.contains('on') ? '강조' : '-'; }, k)); return L.concat(await page.evaluate(() => (document.querySelector('[data-part="메뉴 페이지"] [data-pg="tool"][data-k="settings"]').classList.contains('dty') ? '머리 주황' : '-'))); };
const says = (x) => page.waitForFunction((x) => { const e = document.querySelector('.toast.on'); return !!e && e.textContent.includes(x); }, x, { timeout: 2000 });
const F = (rules, any = false) => ({ type: 'filter', value: { any, rules } }), ime = async (fn) => { const c = await ctx.newCDPSession(page); await fn((text) => c.send('Input.imeSetComposition', { text, selectionStart: text.length, selectionEnd: text.length }), (text) => c.send('Input.insertText', { text })); };
const adv = () => page.locator('[data-fp="adv"]').click().then(() => wait()), openFilter = async () => { await tool('settings').click(); await vb('filter').click(); await wait(); await shot('3-filter-chips'); await adv(); };   /* 처음 = 필터 칩 고르기, 조건 줄은 「고급 필터 설정」(대표 261224) */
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
console.log('필터 · 찾기 · ' + URL0);

// ── 찾기 ──
await t('찾기: 돋보기 = 펼침 · 치는 대로 거름 · 돋보기 자리에 섬 · Esc 한 번 = 글 지움(원래 차례) · 두 번 = 접힘', async () => {
  const r0 = (await st()).rows; await tool('search').click(); await type('하루'); await wait(); eq((await st()).n, 10); eq(await tool('search').count(), 0); await shot('1-find');
  const b = await box().boundingBox(), s = await tool('settings').boundingBox(); eq([Math.round(b.y), b.width, b.height, b.x + b.width <= s.x], [Math.round(s.y), 200, 36, true], '돋보기 자리');
  await key('Escape'); await wait(); eq((await st()).rows, r0); eq(await box().isVisible(), true); await key('Escape'); await wait(); eq(await box().isVisible(), false);
  await key('ArrowDown'); await tool('settings').click(); await wait(); eq(await barB('save').count(), 0, '찾기는 보기 설정이 아님');
});
await t('찾기: 보이는 글(연락처 줄표 없이 · 금액 · 추정 값) · 빈 채로 밖을 누르면 접힘 · 글이 있으면 펼친 채 · Ctrl+F · × = 지우고 접음', async () => {
  await cell(0, 1).click(); await key('Control+f'); await wait(); eq(await box().isVisible(), true);
  for (const [q, n] of [['01000000003', 40], ['240,000원', 29], ['(추정)', 25], ['ㄱㅎㄹ', 2], ['하루 중2', 4]]) { await key('Control+a'); await type(q); await wait(); eq((await st()).n, n, q); }
  await cell(0, 1).click(); await wait(); eq(await box().isVisible(), true, '펼친 채'); await box().locator('.in-fd-x').click(); await wait(); eq((await st()).n, 200); eq(await box().isVisible(), false);
});
await t('찾기: 한글 조합 중에도 끊기지 않고 거름(머리를 다시 그려도 같은 입력칸)', async () => {
  await tool('search').click(); await ime(async (comp, put) => {
    for (const x of ['ㅎ', '하']) await comp(x); await wait(); await comp('할'); await wait(); yes((await st()).n > 0, '글자가 완성되기 전에도 줄이 남음'); await put('하'); await comp('ㄹ'); await comp('루'); await wait(); eq((await st()).n, 10); await put('루'); await wait();
  }); eq(await page.evaluate(() => document.activeElement.value), '하루'); eq((await st()).n, 10);
});

// ── 필터 판 ──
await t('필터 판: 빈 필터 = 열 고르기 · 고르기 값의 차례 · 색은 원본 그대로 · 여러 값 · 조건 추가 · 하나라도 · 삭제 · 전체 해제', async () => {
  await openFilter(); await shot('3-filter-empty'); eq((await page.locator('[data-vp="filterpick"] .vp-el').allInnerTexts()).length, 19);
  await page.locator('[data-vp="filterpick"][data-k="route"]').click(); await wait(); eq((await st()).n, 200, '값이 비면 거르지 않음'); await slot(0, 2).click(); await wait();
  eq(await page.locator('.pk-list .pk-chip').allInnerTexts(), await page.evaluate(() => hadaTable.COLS.find((c) => c.key === 'route').opts().map((x) => x.v))); await shot('4-filter-options');
  await opt('o:방문').click(); await opt('o:전화').click(); await wait(); const n1 = (await st()).n; yes(n1 > 0 && n1 < 60, String(n1)); eq(await pop().count(), 1); await key('Escape'); await wait(); eq(await pop().count(), 1, 'Esc 는 안쪽 목록만');
  await page.locator('[data-fp="add"]').click(); await wait(); await page.locator('[data-vp="filterpick"][data-k="fee"]').click(); await wait(); await slot(1, 2).click(); await type('280000'); await key('Enter'); await wait();
  eq((await st()).filter, { any: false, rules: [['route', 'is', ['방문', '전화']], ['fee', 'ge', '280000']] }); const n2 = (await st()).n; yes(n2 < n1, 'n2');
  await page.locator('.fp-h .fp-i').click(); await opt('o:any').click(); await wait(); yes((await st()).n > n1, '하나라도'); await shot('5-filter-two'); eq(await chips(), ['필터 · 수강료 280,000 이상']); eq(await heads(), ['문의 경로 방문 외 1'], '고르기 조건은 머리의 칩');
  await page.locator('[data-fp="del"]').first().click(); await wait(); eq((await st()).filter, { any: false, rules: [['fee', 'ge', '280000']] }); await page.locator(M + '.ps-chip[data-chip="filter"] .ps-x').click(); await wait(); eq((await st()).n, 200);
  await page.locator('[data-vp="filterpick"][data-k="hold"]').click(); await wait(); eq((await st()).n, 22, '체크'); await page.locator('[data-fp="clear"]').click(); await wait(); eq((await st()).n, 200); await key('Escape'); await wait(); await key('Escape'); await wait(); eq(await pop().count(), 0);
});
await t('열 머리 메뉴의 필터: 보기 설정 줄과 필터 판이 열리고 그 열의 조건이 놓임 · 다시 누르면 겹쳐 더하지 않음 · 걸린 열은 적용 중', async () => {
  const fm = page.locator(M + '.mn-b', { hasText: '필터' }), rules = async () => (await st()).filter.rules.map((r) => r[0]);
  const head = async (k) => { const i = await page.evaluate((k) => hadaTable.tbl.state().order.indexOf(k), k); await page.locator(M + '.tb-hc[data-ci="' + i + '"] .tb-hl').click(); await wait(); };
  await head('fee'); await shot('0-menu'); await fm.click(); await wait(); eq(await rules(), ['fee']); eq([await pop().count(), await page.locator(M + '.fp-r').count(), await page.locator(M + '.mn').count()], [1, 1, 0], '판 열림 · 조건 하나 · 메뉴 닫힘');
  await slot(0, 2).click(); await type('200000'); await wait(); yes((await st()).n < 200, '거름'); await shot('0-menu-open'); await key('Enter'); await cell(0, 1).click(); await wait(); await head('fee'); eq(await fm.locator('.mn-s').innerText(), '적용 중'); await fm.click(); await wait(); eq(await rules(), ['fee'], '겹쳐 더하지 않음');
});
await t('필터 판: 날짜 이후 · 기간 · 이번 달 · 치던 값은 [저장]을 눌러도 들어감 · 밖을 누르면 닫힘', async () => {
  await openFilter(); await page.locator('[data-vp="filterpick"][data-k="joined"]').click(); await wait(); await slot(0, 2).click(); await wait(300); await shot('6-filter-date'); await type('20261201'); await key('Enter'); await wait(300); eq((await st()).filter.rules, [['joined', 'ge', '2026.12.01']]); eq((await st()).n, 16);
  await key('Escape'); await wait(); if (!(await pop().count())) await vb('filter').click(); await wait(); if (!(await page.locator(M + '.fp-r').count())) await adv(); await slot(0, 1).click(); await opt('o:mid').click(); await wait(); eq(await page.locator('.fp-r>.fp-i').count(), 4); await shot('7-filter-range');
  await slot(0, 0).click(); await opt('o:name').click(); await wait(); await slot(0, 2).click(); await type('하루'); await barB('save').click(); await says('설정 저장'); eq((await st()).n, 10); await cell(0, 1).click(); await wait(); eq(await pop().count(), 0);
  eq(await page.evaluate((p) => hadaTable.FAKE.kept[1][p].filter, PLACE), { any: false, rules: [['name', 'has', '하루']] });
});

// ── 저장 · 주황 ──
await t('주황: 바꾼 도구만 · 머리 단추는 하나라도 · 저장 · 초기화 · 손으로 되돌리면 사라짐 · 너비 · 차례만 바꾸면 머리 단추만', async () => {
  await tool('settings').click(); await wait(); const OFF = ['-', '-', '-', '-', '-']; eq(await kinds(), OFF);
  const back = { filter: F([]), sort: { type: 'sort', list: [] }, group: { type: 'group', col: null }, hide: { type: 'colHideAll', hide: false } }, go = { filter: F([['gender', 'is', ['남학생']]]), sort: { type: 'sort', list: [['fee', 'asc']] }, group: { type: 'group', col: 'cls' }, hide: { type: 'colHide', col: 'memo' } }, K = Object.keys(go);
  for (let n = 0; n < 4; n++) { await send(go[K[n]]); eq(await kinds(), K.map((_, m) => (m === n ? '주황' : '-')).concat('머리 주황'), K[n]); eq(await page.locator(M + '.ps-chip:not(.dty)').count(), 0, '칩'); await send(back[K[n]]); eq(await kinds(), OFF, K[n] + ' 손으로 되돌림'); }
  const w = await page.evaluate(() => hadaTable.tbl.state().cols.grade.w); await tool('settings').click(); await send({ type: 'colResize', col: 'grade', w: 150 }); yes(await tool('settings').evaluate((e) => e.classList.contains('dty')), '설정 줄이 닫혀 있어도'); await shot('8-orange-head'); await tool('settings').click(); await wait(); eq(await kinds(), ['-', '-', '-', '-', '머리 주황'], '너비');
  await send({ type: 'colResize', col: 'grade', w }); eq(await kinds(), OFF); await send({ type: 'colHide', col: 'memo' }, { type: 'colHide', col: 'fee' }); await barB('save').click(); await says('설정 저장'); await wait(); eq(await kinds(), OFF, '저장'); await send({ type: 'colMove', col: 'school', to: 4 }); eq(await kinds(), ['-', '-', '-', '-', '머리 주황'], '차례');
  await send(go.filter, go.sort); await shot('9-orange'); await barB('reset').click(); await says('설정 초기화'); await wait(); eq(await kinds(), OFF, '초기화');
  await send(F([['route', 'is', ['전화', '방문']], ['gender', 'is', ['남학생']]])); await barB('save').click(); await says('설정 저장'); await wait(); await send(F([['route', 'is', ['방문', '전화']], ['gender', 'is', ['남학생']]])); eq((await kinds())[4], '-', '고른 차례만 다른 같은 필터'); await send(F([['gender', 'is', ['남학생']], ['route', 'is', ['방문', '전화']]])); eq((await kinds())[4], '머리 주황', '칩의 차례가 바뀌면 저장할 것'); await send(F([['route', 'is', ['방문']], ['gender', 'is', ['남학생']]])); eq((await kinds())[4], '머리 주황');
});
await t('저장한 필터로 새로 엶 = 거른 채 · 주황이 아니라 강조 · 머리의 필터 칩에서 값 바꿈 · 전체 · 칩으로 보이는 조건은 설정 줄에 없음', async () => {
  await send(F([['gender', 'is', ['남학생']], ['fee', 'ge', '200000'], ['from', 'is', ['하다중학교']], ['route', 'is', ['전화', '방문']]])); await tool('settings').click(); await barB('save').click(); await says('설정 저장'); const n = (await st()).n;
  await page.evaluate(() => hadaTable.open('1')); await wait(300); eq((await st()).n, n); eq(await heads(), ['성별 남학생', '다니는 학교 하다중학교', '문의 경로 전화 외 1']); const has = () => tool('settings').evaluate((e) => [e.classList.contains('has'), getComputedStyle(e).backgroundColor === 'rgba(0, 0, 0, 0)', e.getAttribute('aria-label')]);
  eq(await has(), [true, true, '보기 설정 (필터 걸림)'], '설정 줄을 닫아도 아이콘만 파랑'); await shot('10-head-blue'); await tool('settings').click(); await wait(); eq(await has(), [true, false, '보기 설정 (필터 걸림)'], '열면 연한 파란 바탕'); eq(await kinds(), ['강조', '-', '-', '-', '-']); eq(await chips(), ['필터 · 수강료 200,000 이상'], '고르기 · 이다 조건은 모두 머리의 칩(대표 261224 — 개수 제한 없음)'); await shot('10-chips');
  await page.locator(M + '.pl-c').first().click(); await wait(); await shot('11-chip-open'); eq(await page.locator('.pv-fc .pk').evaluate((e) => [getComputedStyle(e).backgroundColor, e.offsetWidth === e.closest('.pv').querySelector('.pl-c').offsetWidth]), ['rgba(0, 0, 0, 0)', true], '판이 떠도 칩이 그대로 보임'); await opt('o:여학생').click(); await wait(); eq((await st()).filter.rules[0], ['gender', 'is', []], '다 고르면 전체'); eq(await heads(), ['성별 전체', '다니는 학교 하다중학교', '문의 경로 전화 외 1']); eq(await page.locator('.pk-pop [aria-selected="true"]').allInnerTexts(), ['전체']);
  eq(await kinds(), ['주황', '-', '-', '-', '머리 주황']); eq(await has(), [false, false, '보기 설정 (필터 걸림 · 저장 안 한 변경 있음)'], '둘 다면 주황'); await opt('o:여학생').click(); await wait(); eq(await heads(), ['성별 여학생', '다니는 학교 하다중학교', '문의 경로 전화 외 1'], '전체에서 하나 = 그것만'); await opt('all').click(); await wait(); eq((await st()).filter.rules[0], ['gender', 'is', []]);
  await key('Escape'); await wait(); eq(await page.locator('.pv-fc').count(), 0); await tool('search').click(); await wait(); await shot('12-chips-find');
  await key('Escape'); await send(F([['route', 'is', ['전화', '방문']]])); await barB('save').click(); await wait(500); await page.evaluate(() => hadaTable.open('1')); await wait(300); eq(await heads(), ['문의 경로 전화 외 1']); await page.locator(M + '.pl-c').first().click(); await wait(); await shot('13-chip-many'); yes(await page.locator('.pk-pop .pk-grip').count() > 1, '순서 손잡이'); yes(await page.locator('.pk-pop .pk-more').count() > 1, '⋯ 색'); await key('Escape'); await wait(); await tool('settings').click(); await wait();
  await send(F([['gender', 'is', []]])); await barB('save').click(); await wait(500); eq(await has(), [false, false, '보기 설정'], '값이 빈 조건만 = 걸린 것 아님');
});
await t('필터 칩 여럿: 늘 이름 + 값(고르기 전 = 전체) · 자리가 모자라면 다음 줄로(단추는 한 덩어리 · 머리는 그때만 높아짐) — 1920 · 1280 · 휴대폰', async () => {
  const three = [['gender', 'is', []], ['from', 'is', ['하다중학교']], ['route', 'is', []]], keep = async (L) => { await send(F(L)); if (!(await barB('save').count())) await tool('settings').click(); await barB('save').click(); await says('설정 저장'); await page.evaluate(() => hadaTable.open('1')); await wait(300); };
  const seen = () => page.locator(M + '.pl-c').evaluateAll((L) => L.map((e) => [...e.querySelectorAll('.pl-cn,.pl-cv')].filter((x) => x.offsetParent).map((x) => x.textContent).join(' ')));
  const look = () => page.evaluate((m) => { const row = document.querySelector(m + '.pg-row'), b = row.getBoundingClientRect(), top = (q) => [...new Set([...document.querySelectorAll(m + q)].filter((x) => x.offsetParent).map((x) => Math.round(x.getBoundingClientRect().top)))].length; return { h: Math.round(b.height), chips: top('.pl-c'), keys: top('.pl-k>*'), out: [...row.querySelectorAll('.pl-c,.pl-k>*')].filter((x) => x.offsetParent).some((x) => { const r = x.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1 || r.bottom > b.bottom + 1; }) }; }, M);
  await keep(three.slice(0, 2)); eq(await seen(), ['성별 전체', '다니는 학교 하다중학교']); const h0 = (await look()).h; await keep(three); eq(await seen(), ['성별 전체', '다니는 학교 하다중학교', '문의 경로 전체']);
  await keep([...three, ...three, ...three.slice(0, 2)].map(([k, op, v], i) => [k, op, k === 'from' ? v : i % 2 ? [] : k === 'gender' ? ['남학생'] : ['전화']])); eq((await seen()).length, 8);
  await page.setViewportSize({ width: 1920, height: 900 }); await wait(300); const wide = await look(); eq([wide.h, wide.chips, wide.keys, wide.out], [h0, 1, 1, false], '1920'); await shot('14-chips-1920');
  await page.setViewportSize({ width: 1280, height: 720 }); await wait(300); const mid = await look(); eq([mid.keys, mid.out], [1, false], '1280'); yes((mid.chips > 1) === (mid.h > h0), '넘칠 때만 높아짐'); await shot('14-chips-1280');
  await page.setViewportSize({ width: 390, height: 844 }); await wait(300); eq((await look()).out, false, '휴대폰'); await shot('14-chips-phone'); await page.setViewportSize({ width: 1280, height: 720 });
});
await t('옛 저장값(필터 없음) · 망가진 필터에서도 열림', async () => {
  for (const filter of [undefined, 'x', { rules: [['gone', 'is', 'x'], null, ['name', 'ge', 3]] }, { any: 1, rules: {} }]) { await page.evaluate(([p, filter]) => { hadaTable.FAKE.kept[1] = { [p]: Object.assign({ sort: [['name', 'asc']] }, filter === undefined ? {} : { filter }) }; return hadaTable.open('1'); }, [PLACE, filter]); await wait(); const s = await st(); eq([s.n, s.filter], [200, { any: false, rules: [] }]); eq(await tool('settings').evaluate((e) => e.classList.contains('dty')), false); }
});

// ── 어울림 ──
await t('합계 줄: 보이는 줄의 합 · 체크는 켠 수 · 거르면 바로 바뀜 · 굴려도 머리 아래 · 0줄이면 없음', async () => {
  const sum = () => page.evaluate(() => { const T = hadaTable.tbl.state(), D = hadaTable.data, n = T.rows.reduce((a, r) => a + Number(D[r].fee || 0), 0), el = document.querySelector('.vs-pg:not(.off) .tb-sum'), L = [...el.children].map((x) => x.textContent); return [L[0], L.includes(n.toLocaleString('ko-KR') + '원'), L.filter((x) => x.startsWith('켬')).length > 0]; });
  eq(await sum(), ['합계', true, true]); await send(F([['grade', 'is', '초4']])); yes((await st()).n < 200, '걸러짐'); eq(await sum(), ['합계', true, true]); await shot('sum'); await send({ type: 'filter', value: null });
  await page.evaluate(() => { document.querySelector('.vs-pg:not(.off) .tbx').scrollTop = 900; }); await wait(); eq(await page.evaluate(() => { const q = (s) => document.querySelector('.vs-pg:not(.off) ' + s).getBoundingClientRect(); return Math.round(q('.tb-sum').top - q('.tb-hr').bottom); }), 0);
  await send(F([['name', 'is', '없는 이름']])); eq(await page.locator(M + '.tb-sum').isVisible(), false);
});

await t('거른 결과 0줄 = 안내 한 줄 + 지우기 단추(건 것만 지움)', async () => {
  await send(F([['name', 'is', '없는 이름']])); eq(await none().innerText(), '조건에 맞는 학생이 없습니다\n필터 1개\n필터 지우기'); await shot('13-none'); await none().locator('button').click(); await wait(); eq((await st()).n, 200); eq(await none().isVisible(), false);
  await tool('search').click(); await type('없는글'); await wait(); eq(await none().locator('button').innerText(), '찾는 글 지우기'); await send(F([['name', 'is', '없는 이름']])); eq(await none().locator('button').innerText(), '필터 · 찾는 글 지우기'); await none().locator('button').click(); await wait(); eq((await st()).n, 200); eq(await box().locator('.in-fd').inputValue(), '');
});
await t('고친 줄이 벗어나면 흐리게 남고 다른 줄로 옮기면 빠짐 · 되돌리면 돌아옴 · 여러 줄도 같음', async () => {
  await send(F([['grade', 'is', '초4']])); const r = (await st()).rows; await cell(1, 1).click(); await type('초5'); await key('Enter'); await wait(); eq([await D(r[1], 'grade'), (await st()).dim], ['초4', []], '읽기 모드: 글자를 쳐도 안 바뀜'); await key('Escape');
  await cell(0, 1).click(); await key('Shift+ArrowDown'); await key('Delete'); await wait(); eq([await D(r[0], 'grade'), await D(r[1], 'grade'), (await st()).dim], ['초4', '초4', []], '읽기 모드: 범위를 지워도 안 바뀜');
  await editOn(); await cell(1, 1).click(); await type('초5'); await key('Enter'); await wait(); eq(await D(r[1], 'grade'), '초5'); eq((await st()).dim, [r[1]]); eq((await st()).n, r.length); yes(await page.locator(M + '.tb-row[data-ri="1"]').evaluate((e) => e.classList.contains('dm')), '흐림'); await shot('14-late');
  await key('ArrowRight'); await wait(); eq((await st()).n, r.length, '같은 줄 안에서는 남음'); await key('ArrowDown'); await wait(); eq((await st()).rows, r.filter((x) => x !== r[1])); eq((await st()).sel.row, r[2]);
  await key('Control+z'); await wait(); eq((await st()).rows, r); await cell(0, 1).click(); await key('Shift+ArrowDown'); await key('Shift+ArrowDown'); await key('Delete'); await wait(); eq((await st()).dim, r.slice(0, 3)); await cell(5, 1).click(); await wait(); eq((await st()).n, r.length - 3);
});
await t('보이지 않는 줄은 안 바뀜: 범위 지우기 · 여러 줄 지우기 · 붙여넣기 · 채우기는 보이는 줄만', async () => {
  const before = await page.evaluate(() => JSON.parse(JSON.stringify(hadaTable.data))); await send(F([['grade', 'is', '초4']])); const r = (await st()).rows.slice(0, 4), same = async (ok) => eq(await page.evaluate(([b, ok]) => Object.keys(b).filter((k) => !ok.includes(k) && JSON.stringify(b[k]) !== JSON.stringify(hadaTable.data[k])), [before, ok]), []);
  const m = [await D(r[0], 'memo'), await D(r[1], 'memo')]; await cell(0, 9).click(); await type('예시'); await key('Enter'); await wait(); eq(await D(r[0], 'memo'), m[0], '읽기 모드: 글자를 쳐도 안 바뀜'); await key('Escape');
  await page.evaluate(([a, b]) => { const T = hadaTable.tbl; T.send({ type: 'drag', from: { row: a, col: 'memo' }, to: { row: a, col: 'memo' } }); T.send({ type: 'fillDrag', row: b }); T.send({ type: 'fillDrop' }); }, r); await wait(); eq(await D(r[1], 'memo'), m[1], '읽기 모드: 채우기로 안 바뀜'); await same([]);   /* 읽기 모드의 붙여넣기는 paste.browser.mjs 가 봄 */
  await editOn(); await cell(0, 9).click(); await type('예시'); await key('Enter'); await page.evaluate(() => hadaTable.tbl.send({ type: 'pressOut' })); await key('Shift+ArrowDown'); await key('Control+c'); await key('ArrowDown'); await key('ArrowDown'); await key('Control+v'); await wait(200); eq([await D(r[0], 'memo'), await D(r[2], 'memo')], ['예시', '예시']); await same(r);
  await page.evaluate(([a, b]) => { const T = hadaTable.tbl; T.send({ type: 'drag', from: { row: a, col: 'memo' }, to: { row: a, col: 'memo' } }); T.send({ type: 'fillDrag', row: b }); T.send({ type: 'fillDrop' }); }, [r[0], r[3]]); await wait(); eq(await D(r[3], 'memo'), '예시'); await same(r);
  await send({ type: 'asideClosed' }); await cell(1, 1).click(); await key('Escape'); await key('Escape'); await key('Shift+ArrowDown'); await key('Shift+ArrowDown'); await key('Delete'); await wait(200); yes((await page.locator('[role="dialog"],[role="alertdialog"]').last().innerText()).includes('3줄 삭제'), '3줄'); await shot('15-delete'); await page.locator('.ak-w .ak-b.ok').click(); await wait(300);
  const left = await st(); eq(r.slice(1).some((k) => left.rows.includes(k)), false); yes(left.rows.includes(r[0]), '고르지 않은 줄'); await send(F([])); const all = (await st()).rows, had = Object.keys(before); eq(had.filter((k) => !all.includes(k)), r.slice(1)); await key('Control+z'); await wait(300); eq((await st()).rows, left.rows, '필터가 먼저 되돌아옴'); await key('Control+z'); await wait(300); await send(F([])); eq((await st()).rows, had);
});
await t('줄을 고른 뒤 거르면 걸러진 줄은 고름에서 빠짐', async () => {
  await cell(0, 1).click(); await key('Escape'); await key('Escape'); for (let n = 0; n < 5; n++) await key('Shift+ArrowDown'); await send(F([['grade', 'is', '초4']])); eq(await page.evaluate(() => hadaTable.tbl.state().line.rows), ['s1', 's4']);
});
await t('새 빈 줄은 거름에 걸려도 보임 · 저장된 뒤 다른 줄로 옮기면 거름대로 · 정렬 · 2단계 그룹화와 함께', async () => {
  await send(F([['gender', 'is', ['남학생']], ['grade', 'has', '초']]), { type: 'group', col: 'grade' }, { type: 'group', col: 'cls' }, { type: 'sort', list: [['name', 'asc']] }); const n = (await st()).n; await tool('add').click(); await wait(); eq((await st()).n, n + 1); eq((await st()).dim, []); 
  await type('예시 새줄'); await key('Enter'); await wait(200); eq((await st()).n, n + 1); eq((await st()).dim.length, 1, '저장된 줄은 흐리게'); eq(await page.evaluate(() => { const L = Object.values(hadaTable.data), d = L[L.length - 1]; return [d.gender, d.grade || '']; }), ['남학생', ''], '하나로 정해지는 필터 값만 미리 들어감'); await page.evaluate(() => { const T = hadaTable.tbl; T.send({ type: 'pick', row: T.state().rows[0], col: 'name' }); T.focus(); }); await wait(); eq((await st()).n, n); await key('Control+z'); await wait(); eq((await st()).n, n);
  const g = await page.evaluate(() => { const s = hadaTable.tbl.state(), d = hadaTable.data, k = s.rows.map((r) => d[r].grade + d[r].cls), run = k.filter((x, i) => !i || k[i - 1] !== x); return [new Set(run).size === run.length, s.rows.every((r) => d[r].gender === '남학생')]; }); eq(g, [true, true]);
});
await t('틀린 값인 줄은 걸러지지 않음', async () => {
  await page.evaluate(() => { const T = hadaTable.tbl; T.send({ type: 'pick', row: 's2', col: 'phone' }); T.focus(); }); await page.evaluate(() => { const d = new DataTransfer(); d.setData('text/plain', '12가'); document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }); await wait(200); eq(await page.locator(M + '.cl-bad').count(), 1); await send(F([['grade', 'is', '초4']])); yes((await st()).rows.includes('s2'), '빨간 줄이 보임');
});
await t('줄 지우기 · 되돌리기: 걸러진 채 되살리면 보임 · 보조창 · 위아래 이동은 보이는 줄 차례', async () => {
  await send(F([['grade', 'is', '초4']])); const r = (await st()).rows; await cell(2, 1).click(); await wait(); eq(await page.locator(M + '.as-t').innerText(), await D(r[2], 'name')); await key('PageDown'); await wait(); eq((await st()).sel.row, r[3]); eq(await page.locator(M + '.as-t').innerText(), await D(r[3], 'name'));
  await cell(3, 1).click({ button: 'right' }); await page.locator('.mn-pop [data-mn="drop"]').click(); await wait(); eq((await st()).rows, r.filter((x) => x !== r[3])); await send(F([['grade', 'is', '중2']])); await key('Control+z'); await wait(); eq((await st()).rows, r.filter((x) => x !== r[3]), '필터가 먼저'); await key('Control+f'); await type(await D(r[0], 'name')); await wait(300); await page.evaluate(() => document.activeElement.blur()); await key('Control+z'); await wait(); yes((await st()).rows.includes(r[3]), '되살린 줄이 보임'); eq((await st()).dim, [r[3]]);
});
await t('걸러진 줄의 개별 페이지 주소도 열림 · 앞뒤 이동은 보이는 줄 차례 · 개별 페이지의 표 탭도 같은 찾기 · 필터', async () => {
  await send(F([['grade', 'is', '초4']])); const r = (await st()).rows; await page.evaluate(() => { location.hash = location.hash + '/s2'; }); await page.waitForSelector(I + '.if-r'); await key('PageDown'); await wait(200); eq(await page.evaluate(() => decodeURIComponent(location.hash).split('/').pop()), r[0], '걸러진 줄에서는 첫 줄로');
  await page.locator(I + '.pt-b').nth(1).click(); await page.waitForSelector(I + '.tb-row'); eq(await page.locator(I + '.tb-row').count(), 3); await key('Control+f'); await type('기초'); await wait(); eq(await page.locator(I + '.tb-row').count(), 1); await shot('16-item'); await key('Escape'); await key('Escape'); await wait(); eq(await page.evaluate(() => decodeURIComponent(location.hash).includes('수강')), true, 'Esc 가 페이지를 닫지 않음');
  await tool('settings', I).click(); await page.locator(I + '.ps-b[data-k="filter"]').click(); await page.locator(I + '[data-vp="filterpick"][data-k="cls"]').click(); await wait(); await page.locator(I + '.fp-r>.fp-i').nth(2).click(); await type('심화'); await key('Enter'); await wait(); eq(await page.locator(I + '.tb-row').count(), 1);
});
await t('필터 판에서 치는 중의 Ctrl+Z 는 표를 되돌리지 않음', async () => {
  const g = await D('s1', 'grade'); await cell(0, 1).click(); await type('초9'); await key('Enter'); await wait(); eq(await D('s1', 'grade'), g, '읽기 모드: 안 바뀜'); await key('Escape');
  await editOn(); await cell(0, 1).click(); await type('초9'); await key('Enter'); await wait(); eq(await D('s1', 'grade'), '초9'); await openFilter(); await page.locator('[data-vp="filterpick"][data-k="name"]').click(); await wait(); await slot(0, 2).click(); await type('가'); await key('Control+z'); await wait(); eq(await D('s1', 'grade'), '초9');
});

eq(errs, [], '쪽 오류');
console.log('\n통과 ' + pass + ' · 실패 ' + fail + (bad.length ? '\n실패: ' + bad.join(' / ') : ''));
await browser.close(); server.close();
process.exit(fail ? 1 : 0);
