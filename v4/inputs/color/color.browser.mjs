// 입력기 ⑥ 색 — 그리기 층을 브라우저로 눌러 보는 시험. 돌리기: node v4/inputs/color/color.browser.mjs
// 시험 쪽(keys/demo.html)을 열어 닫힌 칸 · 색 판 열기 · 고르기 · 키보드 · 색 추가 · 못 고침 · 빈 값 · 틀린 값 · 판이 위로 뜨기를 확인한다.
// v4 폴더를 뿌리로 연다(값 한 장 · 아이콘 부품을 읽음).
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
  const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
  await page.route('http://v4.test/**', (route) => { const rel = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/+/, ''), b = /(^|\/)\.\.(\/|$)/.test(rel) ? null : readV4(rel); if (b == null) return route.fulfill({ status: 404, body: '' }); route.fulfill({ status: 200, contentType: TYPE[path.extname(rel)] || 'text/plain', body: b }); });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto('http://v4.test/inputs/color/keys/demo.html'); await page.waitForFunction(() => window.API && window.API.low);
  page.errs = errs; return page;
};
const H = (page, id) => ({
  cell: page.locator('#' + id + ' .in-c'),
  pop: () => page.locator('#' + id + ' .in-c-pop').count(),
  sw: (v) => page.locator('#' + id + ' .in-c-sw[data-v="' + v + '"]'),
  names: () => page.locator('#' + id + ' .in-c-sw[data-v]').evaluateAll((L) => L.map((b) => b.getAttribute('data-v')).join(',')),
  on: () => page.locator('#' + id + ' .in-c-sw[aria-checked="true"]').evaluateAll((L) => L.map((b) => b.getAttribute('data-v')).join(',')),
  focused: () => page.evaluate(() => { const a = document.activeElement; return a ? (a.getAttribute('data-v') || a.getAttribute('data-in') || a.getAttribute('data-act') || a.className) : ''; }),
  text: () => page.locator('#' + id + ' .in-c-name').textContent(),
  dot: () => page.locator('#' + id + ' .in-c-dot').evaluate((d) => (d.classList.contains('none') ? '없음' : getComputedStyle(d).backgroundColor)),
  log: () => page.evaluate((i) => window.LOG[i].map((f) => f.t + (f.v != null ? ':' + f.v : f.n ? ':' + f.n + ' ' + f.hex : f.text ? ':' + f.text : '')).join(','), id),
  val: () => page.evaluate((i) => window.API[i].value(), id),
  err: () => page.locator('#' + id + ' .in-c-err').textContent(),
});
const T = async (name, fn) => { const page = await fresh(); try { await fn(page); assert.deepEqual(page.errs, [], '쪽 오류'); results.push([true, name]); } catch (e) { results.push([false, name, e]); } await page.close(); };
const K = async (page, ...keys) => { for (const k of keys) await page.keyboard.press(k); };
const eq = assert.equal;

await T('닫힌 칸 = 색 점 + 이름, 정해진 10색은 저마다 값 이름의 색(비지 않음)', async (p) => { const h = H(p, 'fixed'); eq(await h.text(), '주황'); eq(await h.pop(), 0);
  const want = await p.evaluate(() => { const d = document.createElement('i'); d.style.background = 'var(--칩-주황-바탕)'; document.body.appendChild(d); const c = getComputedStyle(d).backgroundColor; d.remove(); return c; }); eq(await h.dot(), want);
  await h.cell.click(); const bg = await p.locator('#fixed .in-c-sw .in-c-dot').evaluateAll((L) => L.map((b) => getComputedStyle(b).backgroundColor)); eq(bg.length, 10); assert.ok(bg.every((c) => c && c !== 'rgba(0, 0, 0, 0)'), bg.join(' ')); });
await T('칸을 누름 = 판 열기(고른 색에 ✓ · 초점), + 없음(더하기를 끈 꼴)', async (p) => { const h = H(p, 'fixed'); await h.cell.click(); eq(await h.pop(), 1); eq(await h.names(), '기본,회색,갈색,주황,노랑,초록,파랑,보라,분홍,빨강'); eq(await h.on(), '주황'); eq(await h.focused(), '주황'); eq(await p.locator('#fixed .in-c-sw.add').count(), 0); eq(await h.cell.getAttribute('aria-expanded'), 'true'); });
await T('색을 누름 = 바로 저장 + 닫힘, 닫힌 칸이 바뀜', async (p) => { const h = H(p, 'fixed'); await h.cell.click(); await h.sw('초록').click(); eq(await h.log(), 'save:초록,enter'); eq(await h.pop(), 0); eq(await h.text(), '초록'); eq(await h.val(), '초록'); eq(await h.focused(), 'in-c'); });
await T('같은 색을 누름 = 저장 없이 닫힘', async (p) => { const h = H(p, 'fixed'); await h.cell.click(); await h.sw('주황').click(); eq(await h.log(), 'enter'); eq(await h.pop(), 0); });
await T('키보드: Enter = 열기, 방향키 = 옮김(끝에서 돎), Enter = 고름', async (p) => { const h = H(p, 'fixed'); await h.cell.focus(); await K(p, 'Enter'); eq(await h.pop(), 1); await K(p, 'ArrowRight'); eq(await h.focused(), '노랑'); await K(p, 'ArrowLeft', 'ArrowLeft', 'ArrowUp'); eq(await h.focused(), '회색'); await K(p, 'ArrowLeft', 'ArrowLeft'); eq(await h.focused(), '빨강'); eq(await h.log(), ''); await K(p, 'Enter'); eq(await h.log(), 'save:빨강,enter'); eq(await h.text(), '빨강'); eq(await h.focused(), 'in-c'); });
await T('키보드: Space = 고름, Esc = 닫기만(저장 없음 · 초점은 칸)', async (p) => { const h = H(p, 'fixed'); await h.cell.focus(); await K(p, ' '); eq(await h.pop(), 1); await K(p, 'ArrowDown', 'Escape'); eq(await h.pop(), 0); eq(await h.log(), 'cancel'); eq(await h.text(), '주황'); eq(await h.focused(), 'in-c'); await K(p, 'Enter', 'ArrowRight', ' '); eq(await h.log(), 'cancel,save:노랑,enter'); });
await T('칸 밖을 누름 = 닫기만', async (p) => { const h = H(p, 'fixed'); await h.cell.click(); await p.mouse.click(700, 700); eq(await h.pop(), 0); eq(await h.log(), 'drop'); });
await T('더한 색: 판 = 고정 10 + 학원 색(사용 중지는 빠짐) + 새 색, 더한 색은 자료 색코드의 연한 바탕으로', async (p) => { const h = H(p, 'more'); eq(await h.text(), '하늘'); await h.cell.click(); eq(await h.names(), '기본,회색,갈색,주황,노랑,초록,파랑,보라,분홍,빨강,하늘,민트'); eq(await h.on(), '하늘'); eq(await p.locator('#more .in-c-sw.add').count(), 1);
  eq(await p.locator('#more .in-c-sw[data-v="민트"] .in-c-dot').evaluate((b) => getComputedStyle(b).backgroundColor), 'rgb(226, 245, 241)', '연한 바탕'); });
await T('색 추가: + = 폼이 열리고 이름 칸에 초점, 추천 색을 누르면 채워짐, 추가 = 효과 + 판에 보임(고르지는 않음)', async (p) => { const h = H(p, 'more'); await h.cell.click(); await p.locator('#more .in-c-sw.add').click(); eq(await h.focused(), 'n'); eq(await p.locator('#more .in-c-sw.add').count(), 0); eq(await p.locator('#more .in-c-pre button').count(), 5);
  await p.locator('#more .in-c-pre button[data-v="연두"]').click(); eq(await p.locator('#more [data-in="n"]').inputValue(), '연두'); const hx = await p.locator('#more [data-in="hex"]').inputValue(); assert.match(hx, /^#[0-9A-F]{6}$/); eq(await p.locator('#more .ca-n input').evaluateAll((L) => L.map((x) => (+x.value).toString(16).padStart(2, '0')).join('').toUpperCase()), hx.slice(1)); eq(await p.locator('#more .in-c-chip').textContent(), '연두');
  await p.locator('#more [data-act="add"]').click(); eq(await h.log(), 'addColor:연두 ' + hx); eq(await p.locator('#more .in-c-form').count(), 0); eq(await h.names(), '기본,회색,갈색,주황,노랑,초록,파랑,보라,분홍,빨강,하늘,민트,연두'); eq(await h.focused(), '연두'); eq(await h.text(), '하늘'); await K(p, 'Enter'); eq(await h.log(), 'addColor:연두 ' + hx + ',save:연두,enter'); });
await T('색 추가: 틀리면 붙잡고 이유(이름 없음 · 색코드 꼴 · 고정 색 이름 · 같은 이름 · 같은 색코드), 다시 치면 이유가 걷힘', async (p) => { const h = H(p, 'more'); await h.cell.click(); await p.locator('#more .in-c-sw.add').click(); await K(p, 'Enter'); eq(await h.err(), '색 이름을 입력합니다');
  await p.keyboard.type('바다'); eq(await h.err(), ''); await K(p, 'Enter'); eq(await h.err(), '#과 16진수 6자리(예 #RRGGBB)로 입력합니다');
  const n = p.locator('#more [data-in="n"]'), x = p.locator('#more [data-in="hex"]'); await x.fill('#12AB34'); await n.fill('주황'); await K(p, 'Enter'); eq(await h.err(), '고정 색과 같은 이름은 쓸 수 없습니다');
  await n.fill('은색'); await K(p, 'Enter'); eq(await h.err(), '같은 이름의 색이 이미 있습니다');
  const used = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--고르기-민트').trim()); await n.fill('바다'); await x.fill(used); await K(p, 'Enter'); eq(await h.err(), '같은 색코드가 이미 있습니다');
  const fix = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--상태-끝').trim()); await x.fill(fix); await K(p, 'Enter'); eq(await h.err(), '고정 색과 같은 색코드는 쓸 수 없습니다'); eq(await h.log(), ''); eq(await p.locator('#more .in-c-form').count(), 1);
  await x.fill('#12ab34'); await K(p, 'Enter'); eq(await h.log(), 'addColor:바다 #12AB34'); });
await T('색 추가: R G B 를 침 = 색코드 칸에 들어감, Esc · 취소 = 추가만 닫음(판은 그대로)', async (p) => { const h = H(p, 'more'); await h.cell.click(); await p.locator('#more .in-c-sw.add').click(); const N = p.locator('#more .ca-n input'); for (const [i, v] of ['10', '27', '44'].entries()) await N.nth(i).fill(v); eq(await p.locator('#more [data-in="hex"]').inputValue(), '#0A1B2C');
  await p.locator('#more [data-in="n"]').focus(); await K(p, 'Escape'); eq(await p.locator('#more .in-c-form').count(), 0); eq(await h.pop(), 1); eq(await h.focused(), '하늘'); await p.locator('#more .in-c-sw.add').click(); eq(await p.locator('#more [data-in="hex"]').inputValue(), ''); await p.locator('#more [data-act="cancel"]').click(); eq(await p.locator('#more .in-c-form').count(), 0); eq(await h.pop(), 1); await K(p, 'Escape'); eq(await h.pop(), 0); eq(await h.log(), 'cancel'); });
await T('빈 값 = 점선 점 + 고르지 않음, 열면 첫 색에 초점 · ✓ 없음', async (p) => { const h = H(p, 'empty'); eq(await h.text(), '고르지 않음'); eq(await h.dot(), '없음'); await h.cell.click(); eq(await h.on(), ''); eq(await h.focused(), '기본'); await h.sw('보라').click(); eq(await h.log(), 'save:보라,enter'); eq(await h.text(), '보라'); assert.notEqual(await h.dot(), '없음'); });
await T('틀린 값(판에 없는 색) = 받은 글 그대로 + 점선 점, 고르면 바뀜', async (p) => { const h = H(p, 'wrong'); eq(await h.text(), '청록'); eq(await h.dot(), '없음'); await h.cell.click(); eq(await h.on(), ''); await h.sw('초록').click(); eq(await h.log(), 'save:초록,enter'); });
await T('못 고침: 한 번 누름 = 고르기만, 한 번 더 · Enter = 이유 한 줄(판 안 열림 · 값 그대로), 아이콘은 고른 동안만', async (p) => { const h = H(p, 'auto'); const ro = p.locator('#auto .in-c-ro'); eq(await ro.isVisible(), false);
  await h.cell.click(); eq(await h.pop(), 0); eq(await h.log(), ''); eq(await ro.isVisible(), true); eq(await ro.getAttribute('title'), '상태에 따라 정해지는 색입니다');
  await h.cell.click(); eq(await h.log(), 'notice:상태에 따라 정해지는 색입니다'); await K(p, 'Enter'); eq(await h.log(), 'notice:상태에 따라 정해지는 색입니다,notice:상태에 따라 정해지는 색입니다'); eq(await h.pop(), 0); eq(await h.val(), '초록');
  const g = H(p, 'lock'); await g.cell.focus(); eq(await ro.isVisible(), false); await K(p, ' '); eq(await g.log(), 'notice:바꿀 수 없는 값입니다'); eq(await g.pop(), 0); });
await T('정보 줄에서처럼: 한 번 누름 = 고름, 한 번 더 = 엶 · 고른 채 Delete = 비움 · Tab = 다음 줄 · Esc = 고름 풀기', async (p) => {
  await p.goto('http://v4.test/inputs/color/demo.html'); const R = (i) => p.locator('.if-r').nth(i), pop = () => p.locator('.in-c-pop').count(), on = () => p.locator('.if-r').evaluateAll((L) => L.findIndex((x) => x.classList.contains('on'))); await R(0).waitFor();
  await R(0).click(); eq(await pop(), 0); eq(await on(), 0); await R(0).locator('.in-c').click(); eq(await pop(), 1); await p.locator('.in-c-sw[data-v="초록"]').click(); eq(await pop(), 0); assert.match(await R(0).innerText(), /초록/);
  await K(p, 'Delete'); assert.match(await R(0).innerText(), /고르지 않음/); await K(p, 'Tab'); await p.waitForTimeout(50); eq(await on(), 1); await K(p, 'Escape'); await p.waitForTimeout(50); eq(await on(), -1); });
await T('아래쪽 칸 = 판이 위로 뜸(쪽 안에 다 보임)', async (p) => { const h = H(p, 'low'); await p.setViewportSize({ width: 900, height: 560 }); await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await h.cell.click(); eq(await p.locator('#low .in-c-pop.up').count(), 1); const r = await p.locator('#low .in-c-pop').boundingBox(), c = await h.cell.boundingBox(); assert.ok(r.y >= 0 && r.y + r.height <= c.y, JSON.stringify([r, c])); eq(await p.locator('#fixed .in-c-pop.up').count(), 0); });
await T('부르는 쪽이 열고 닫고 걷어 냄(open · close · destroy)', async (p) => { const h = H(p, 'fixed'); await p.evaluate(() => window.API.fixed.open()); eq(await h.pop(), 1); await p.evaluate(() => window.API.fixed.close()); eq(await h.pop(), 0); await p.evaluate(() => { window.API.fixed.open(); window.API.fixed.destroy(); }); eq(await p.locator('#fixed > *').count(), 0); await p.mouse.click(700, 700); });

await T('색 영역 · 막대를 끎 = 색코드 · R G B 가 따라감, 직접 고르기 = 열면 바로 색 영역 · [선택] = 색코드 저장', async (p) => { const h = H(p, 'direct'); eq(await h.text(), '#3CBFA0'); await h.cell.click(); eq(await p.locator('#direct .in-c-sw:visible').count(), 0);
  const at = async (sel, x, y) => { const b = await p.locator('#direct ' + sel).boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await p.mouse.move(b.x + b.width * x, b.y + b.height * y, { steps: 3 }); await p.mouse.up(); }, hex = () => p.locator('#direct [data-in="hex"]').inputValue();
  await at('.ca-h', 0, 0.5); await at('.ca-sv', 1.2, -0.2); eq(await hex(), '#FF0000'); eq(await p.locator('#direct .ca-n input').first().inputValue(), '255'); await at('.ca-sv', 0.5, 1.5); eq(await hex(), '#000000');
  await p.locator('#direct [data-in="hex"]').fill('#12'); await p.locator('#direct [data-act="add"]').click(); eq(await h.pop(), 1); eq(await h.log(), ''); await p.locator('#direct [data-in="hex"]').fill('#8db83a'); await K(p, 'Enter'); eq(await h.log(), 'save:#8DB83A,enter'); eq(await h.text(), '#8DB83A'); eq(await h.pop(), 0);
  await K(p, 'Enter', 'Escape'); eq(await h.pop(), 0); eq(await h.log(), 'save:#8DB83A,enter,cancel'); });
await T('직접 고르기에 이름 적기: 코드로 저장 · 이름으로 보임 · 다시 열면 이름이 들어 있음', async (p) => { const h = H(p, 'direct'), n = p.locator('#direct [data-in="n"]'); await h.cell.click(); eq(await n.evaluate((e) => e === document.activeElement), true); await p.locator('#direct [data-in="hex"]').fill('#0E9AA7'); await n.fill('청록'); await K(p, 'Enter');
  eq(await h.log(), 'addColor:청록 #0E9AA7,save:#0E9AA7,enter'); eq(await h.text(), '청록'); eq(await h.val(), '#0E9AA7'); });

await browser.close();
let bad = 0; for (const r of results) { console.log((r[0] ? 'ok   ' : 'FAIL ') + r[1]); if (!r[0]) { bad++; console.log('     ' + String(r[2] && r[2].message).split('\n').slice(0, 6).join('\n     ')); } }
console.log('\n시험 ' + results.length + '개 · 통과 ' + (results.length - bad) + ' · 실패 ' + bad + ' · ' + ((Date.now() - t0) / 1000).toFixed(1) + '초');
process.exit(bad ? 1 : 0);
