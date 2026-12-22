// 입력기 ⑦ 파일 · 사진 — 그리기 층을 브라우저로 눌러 보는 시험. 돌리기: node v4/inputs/file/file.browser.mjs
// 시험 쪽(keys/demo.html — 서버 없는 가짜 처리기)을 열어 끌어다 놓기 · 고르기 창 · 붙여넣기 · 올리는 중 막대 · × · 한도(꼴 · 크기 · 하나만) 이유 줄 · 사진 바꾸기 · 지우기 · 못 고침 · 빈 값 · 틀린 값을 확인한다.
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
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } });
  await page.route('http://v4.test/**', (route) => { const rel = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/+/, ''), b = /(^|\/)\.\.(\/|$)/.test(rel) ? null : readV4(rel); if (b == null) return route.fulfill({ status: 404, body: '' }); route.fulfill({ status: 200, contentType: TYPE[path.extname(rel)] || 'text/plain', body: b }); });
  const errs = [], reqs = []; page.on('pageerror', (e) => errs.push(String(e))); page.on('filechooser', () => {});   /* 처음부터 듣고 있어야 키로 연 창을 놓치지 않음 */ page.on('request', (r) => { if (!/^(http:\/\/v4\.test\/|blob:|data:)/.test(r.url())) reqs.push(r.url()); });
  await page.goto('http://v4.test/inputs/file/keys/demo.html'); await page.waitForFunction(() => window.API && window.API.noneRo);
  page.errs = errs; page.reqs = reqs; return page;
};
// 파일 = [이름, 바이트, 종류]. 끌어다 놓기 · 붙여넣기는 쪽 안에서 만든 파일로 일을 일으킨다
const give = (page, id, how, files, sel) => page.evaluate(([i, h, F, q]) => { const dt = new DataTransfer(); for (const [n, s, t] of F) dt.items.add(new File([new Uint8Array(s)], n, { type: t || '' }));
  const el = document.querySelector('#' + i + ' ' + (q || '.in-f'));
  el.dispatchEvent(h === 'paste' ? new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }) : new DragEvent(h, { dataTransfer: dt, bubbles: true, cancelable: true })); }, [id, how, files, sel]);
const H = (page, id) => ({
  rows: () => page.locator('#' + id + ' .in-f-row').evaluateAll((L) => L.map((r) => r.querySelector('.in-f-n').textContent + (r.querySelector('.in-f-size') ? ' ' + r.querySelector('.in-f-size').textContent : '') + (r.querySelector('[role=progressbar]') ? ' ↑' + r.querySelector('[role=progressbar]').getAttribute('aria-valuenow') : '') + (r.querySelector('.in-f-x') ? ' ×' : '')).join(' | ')),
  why: () => page.locator('#' + id + ' .in-f-why').textContent(),
  log: () => page.evaluate((i) => window.LOG[i].map((f) => f.t + (f.t === 'save' ? ':' + (typeof f.v === 'string' ? (f.v ? '주소' : '') : f.v.map((x) => x.n).join('+')) : f.text ? ':' + f.text : f.ids ? ':' + f.ids.join('+') : f.id ? ':' + f.id : '')).join(','), id),
  drop: page.locator('#' + id + ' .in-f-drop'),
  x: (n) => page.locator('#' + id + ' .in-f-x[aria-label="' + n + ' 빼기"]'),
  idle: () => page.waitForFunction((i) => !document.querySelector('#' + i + ' [role=progressbar]'), id),
  manual: () => page.evaluate(() => { window.MANUAL = true; }),
  at40: () => page.waitForFunction((i) => { const b = document.querySelector('#' + i + ' [role=progressbar]'); return b && b.getAttribute('aria-valuenow') === '40'; }, id),
  finish: (fid) => page.evaluate(([i, f]) => window.finish(i, f), [id, fid]),
  btns: () => page.locator('#' + id + ' .in-f-btn').allTextContents(),
  img: () => page.locator('#' + id + ' .in-f-pic img').evaluateAll((L) => (L[0] ? L[0].getAttribute('src').slice(0, 5) : '')),
  picText: () => page.locator('#' + id + ' .in-f-pic > span:not(.in-f-bar)').allTextContents(),
});
const T = async (name, fn) => { const page = await fresh(); try { await fn(page); assert.deepEqual(page.errs, [], '쪽 오류'); assert.deepEqual(page.reqs, [], '바깥 요청(서버를 부르지 않는다)'); results.push([true, name]); } catch (e) { results.push([false, name, e]); } await page.close(); };
const eq = assert.equal, MB = 1048576;

await T('올라와 있는 값 = 아이콘 + 이름 + 크기 줄 · ×, 놓는 자리는 점선 + 안내 글', async (p) => { const h = H(p, 'many'); eq(await h.rows(), '상담기록.hwp 47KB × | 성적표.xlsx 1.5MB × | 시험지.png 717KB ×'); eq((await h.drop.textContent()).trim(), '끌어다 놓거나 눌러서 고르기'); eq(await p.locator('#many .in-f-row svg').count(), 6); eq(await h.drop.evaluate((d) => getComputedStyle(d).borderTopStyle), 'dashed'); eq(await h.why(), ''); });
await T('끌고 있는 동안 자리 표시(강조 선 · 연한 바탕), 나가면 꺼짐', async (p) => { const h = H(p, 'many'); const line = () => h.drop.evaluate((d) => getComputedStyle(d).borderTopColor + '/' + getComputedStyle(d).backgroundColor), a = await line(); await give(p, 'many', 'dragover', []); eq(await p.locator('#many .in-f-drop.over').count(), 1); assert.notEqual(await line(), a); await give(p, 'many', 'dragleave', []); eq(await p.locator('#many .in-f-drop.over').count(), 0); eq(await line(), a); });
await T('여럿: 끌어다 놓기 = 올리는 중 줄(막대 0 → 40) → 다 올라오면 줄이 되고 저장', async (p) => { const h = H(p, 'many'); await h.manual(); await give(p, 'many', 'drop', [['안내문.pdf', 2048, 'application/pdf'], ['사진.png', 300000, 'image/png']]); eq(await h.log(), 'upload:f4+f5'); await h.at40(); eq(await h.rows(), '상담기록.hwp 47KB × | 성적표.xlsx 1.5MB × | 시험지.png 717KB × | 안내문.pdf 2KB ↑40 × | 사진.png 293KB ↑40 ×');
  await h.finish('f4'); eq(await h.log(), 'upload:f4+f5,save:상담기록.hwp+성적표.xlsx+시험지.png+안내문.pdf'); await h.finish('f5'); await h.idle(); eq(await h.log(), 'upload:f4+f5,save:상담기록.hwp+성적표.xlsx+시험지.png+안내문.pdf,save:상담기록.hwp+성적표.xlsx+시험지.png+안내문.pdf+사진.png'); eq(await h.rows(), '상담기록.hwp 47KB × | 성적표.xlsx 1.5MB × | 시험지.png 717KB × | 안내문.pdf 2KB × | 사진.png 293KB ×'); });
await T('한도 · 크기: 너무 큰 파일은 빼고 이유 줄(올릴 것만 올림), 다음에 잘 받으면 이유가 걷힘', async (p) => { const h = H(p, 'many'); await give(p, 'many', 'drop', [['큰파일.pdf', 2 * MB + 1, ''], ['작은파일.pdf', 1024, '']]); eq(await h.why(), '꼴이나 크기가 맞지 않는 파일 1개는 올리지 않았습니다'); await h.idle(); eq(await h.log(), 'upload:f4,save:상담기록.hwp+성적표.xlsx+시험지.png+작은파일.pdf'); eq(await p.locator('#many .in-f-why').getAttribute('role'), 'alert'); await give(p, 'many', 'drop', [['둘째.pdf', 10, '']]); eq(await h.why(), ''); });
await T('한도 · 형식: 정한 확장자가 아니면 올리지 않고 이유 줄', async (p) => { const h = H(p, 'one'); await give(p, 'one', 'drop', [['그림.png', 100, 'image/png']]); eq(await h.why(), '꼴이나 크기가 맞지 않는 파일 1개는 올리지 않았습니다'); eq(await h.log(), ''); eq(await h.rows(), '재학증명서.pdf 240KB ×'); });
await T('한도 · 개수: 하나만 받는 칸은 첫 파일만 받고 나머지는 이유 줄, 다 올라온 순간 앞 줄을 바꿈', async (p) => { const h = H(p, 'one'); await h.manual(); await give(p, 'one', 'drop', [['새증명서.pdf', 5000, ''], ['둘째.pdf', 5000, '']]); eq(await h.why(), '꼴이나 크기가 맞지 않는 파일 1개는 올리지 않았습니다'); await h.at40(); eq(await h.rows(), '재학증명서.pdf 240KB × | 새증명서.pdf 5KB ↑40 ×'); await h.finish('f2'); eq(await h.rows(), '새증명서.pdf 5KB ×'); eq(await h.log(), 'upload:f2,save:새증명서.pdf'); });
await T('고르기 단추: 놓는 자리 누름 · Enter · Space = 고르기 창(확장자 · 여럿), 고른 파일은 같은 길', async (p) => { const h = H(p, 'one');
  let [fc] = await Promise.all([p.waitForEvent('filechooser'), h.drop.click()]); eq(fc.isMultiple(), false); eq(await p.locator('#one .in-f-pick').getAttribute('accept'), '.pdf,.hwp');
  await fc.setFiles({ name: '고른파일.hwp', mimeType: 'application/x-hwp', buffer: Buffer.alloc(3000) }); await p.waitForFunction(() => window.LOG.one.some((f) => f.t === 'save')); eq(await h.rows(), '고른파일.hwp 3KB ×'); eq(await h.log(), 'upload:f2,save:고른파일.hwp');
  await h.drop.focus(); for (const k of ['Enter', ' ']) { [fc] = await Promise.all([p.waitForEvent('filechooser'), p.keyboard.press(k)]); await fc.setFiles([]); }
  const g = H(p, 'many'); [fc] = await Promise.all([p.waitForEvent('filechooser'), g.drop.click()]); eq(fc.isMultiple(), true); eq(await p.locator('#many .in-f-pick').getAttribute('accept'), ''); });
await T('붙여넣기 = 끌어 놓기와 같은 길', async (p) => { const h = H(p, 'one0'); await give(p, 'one0', 'paste', [['붙인파일.pdf', 4096, 'application/pdf']], '.in-f-drop'); await h.idle(); eq(await h.rows(), '붙인파일.pdf 4KB ×'); eq(await h.log(), 'upload:f1,save:붙인파일.pdf'); });
await T('× = 줄을 빼고 바로 저장, 올리는 중인 줄의 × = 올리기만 멈춤', async (p) => { const h = H(p, 'many'); await h.x('성적표.xlsx').click(); eq(await h.rows(), '상담기록.hwp 47KB × | 시험지.png 717KB ×'); eq(await h.log(), 'save:상담기록.hwp+시험지.png');
  await h.manual(); await give(p, 'many', 'drop', [['멈출파일.pdf', 100, '']]); await h.at40(); await h.x('멈출파일.pdf').click(); eq(await h.rows(), '상담기록.hwp 47KB × | 시험지.png 717KB ×'); eq(await h.log(), 'save:상담기록.hwp+시험지.png,upload:f4,cancelUpload:f4');
  const g = H(p, 'one'); await g.x('재학증명서.pdf').click(); eq(await g.rows(), ''); eq(await g.log(), 'save:'); });
await T('올리지 못함 = 줄이 빠지고 이유 줄', async (p) => { const h = H(p, 'many'); await give(p, 'many', 'drop', [['실패하는파일.pdf', 100, '']]); await p.waitForFunction(() => document.querySelector('#many .in-f-why').textContent !== ''); eq(await h.why(), '실패하는파일.pdf 파일을 올리지 못했습니다'); eq(await h.rows(), '상담기록.hwp 47KB × | 성적표.xlsx 1.5MB × | 시험지.png 717KB ×'); eq(await h.log(), 'upload:f4'); });
await T('빈 값(파일) = 놓는 자리만, 줄 없음', async (p) => { const h = H(p, 'one0'); eq(await h.rows(), ''); eq(await p.locator('#one0 .in-f-drop').count(), 1); eq(await p.locator('#one0 .in-f-rows').isVisible(), false); });
await T('틀린 값(이름 글) = 이름만 있는 줄(크기 없음 · 기본 아이콘), 뺄 수 있음', async (p) => { const h = H(p, 'wrong'); eq(await h.rows(), '메모 × | 옛자료.zip ×'); await h.x('메모').click(); eq(await h.log(), 'save:옛자료.zip'); });
await T('사진: 미리보기 + 사진 바꾸기 · 사진 지우기, 지우면 이름 첫 글자 + 사진 업로드', async (p) => { const h = H(p, 'photo'); eq(await h.img(), 'data:'); eq((await h.btns()).join(','), '사진 바꾸기,사진 지우기'); eq(await p.locator('#photo .in-f-pic img').getAttribute('alt'), '예시 학생');
  await p.locator('#photo .in-f-btn.del').click(); eq(await h.log(), 'save:'); eq(await h.img(), ''); eq((await h.picText()).join(), '예'); eq((await h.btns()).join(','), '사진 업로드'); eq(await p.evaluate(() => document.activeElement.textContent), '사진 업로드'); });
await T('사진: 바꾸기 = 고르기 창(그림만 · 하나) → 올리는 중 막대 → 새 그림 + 저장', async (p) => { const h = H(p, 'photo'); await h.manual(); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.locator('#photo .in-f-btn').first().click()]); eq(fc.isMultiple(), false); eq(await p.locator('#photo .in-f-pick').getAttribute('accept'), 'image/*');
  await fc.setFiles({ name: '새사진.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64') }); await h.at40(); eq(await h.img(), 'data:'); eq(await p.locator('#photo .in-f-pic').getAttribute('aria-busy'), 'true');
  const up = await p.evaluate(() => window.LOG.photo[0]); eq(up.t, 'upload'); eq(up.photo, true); assert.deepEqual(up.shrink, { max: 800 }); await h.finish('f1'); await h.idle(); eq(await h.img(), 'blob:'); eq(await h.log(), 'upload:f1,save:주소'); eq(await p.locator('#photo .in-f-pic').getAttribute('aria-busy'), null); });
await T('사진: 미리보기를 누름 · 끌어다 놓기도 같은 길, 그림이 아니면 이유 줄', async (p) => { const h = H(p, 'photo0'); eq((await h.picText()).join(), '예'); eq(await p.locator('#photo0 .in-f-pic.sq').count(), 1); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.locator('#photo0 .in-f-pic').click()]); await fc.setFiles([]);
  await give(p, 'photo0', 'dragover', []); eq(await p.locator('#photo0 .in-f-pic.over').count(), 1); await give(p, 'photo0', 'drop', [['문서.pdf', 100, 'application/pdf']]); eq(await h.why(), '그림 파일이 아니거나 너무 큰 파일 1개는 올리지 않았습니다'); eq(await p.locator('#photo0 .in-f-pic.over').count(), 0); eq(await h.log(), '');
  await give(p, 'photo0', 'drop', [['큰사진.png', 5 * MB + 1, 'image/png']]); eq(await h.log(), ''); await give(p, 'photo0', 'drop', [['사진.png', 2000, 'image/png']]); await p.waitForFunction(() => window.LOG.photo0.some((f) => f.t === 'save')); eq(await h.why(), ''); eq(await h.img(), 'blob:'); const up = await p.evaluate(() => window.LOG.photo0[0]); assert.deepEqual(up.shrink, { square: 96 }); eq((await h.btns()).join(','), '사진 바꾸기,사진 지우기'); });
await T('못 고침: 놓는 자리 · 단추 · × 없음, 한 번 누름 = 고르기만, 두 번 누름 · Enter · 끌어 놓기 = 이유 한 줄(값 그대로), 아이콘은 고른 동안만', async (p) => { const h = H(p, 'oneRo'); eq(await h.rows(), '출석부.pdf 89KB'); eq(await p.locator('#oneRo .in-f-drop').count(), 0); const ro = p.locator('#oneRo .in-f-ro'); eq(await ro.isVisible(), false);
  await p.locator('#oneRo .in-f').click(); eq(await h.log(), ''); eq(await ro.isVisible(), true); eq(await ro.getAttribute('title'), '출석에서 만들어지는 파일입니다'); await p.locator('#oneRo .in-f').dblclick(); eq(await h.log(), 'notice:출석에서 만들어지는 파일입니다'); await p.keyboard.press('Enter'); await give(p, 'oneRo', 'drop', [['새파일.pdf', 10, '']]); eq(await h.log(), Array(3).fill('notice:출석에서 만들어지는 파일입니다').join(',')); eq(await h.rows(), '출석부.pdf 89KB'); eq(await h.why(), '');
  const g = H(p, 'photoRo'); eq((await g.btns()).length, 0); eq(await g.img(), 'data:'); await p.locator('#photoRo .in-f').focus(); await p.keyboard.press(' '); eq(await g.log(), 'notice:바꿀 수 없는 값입니다');
  eq((await p.locator('#noneRo .in-f-none').textContent()), '파일 없음'); });
await T('부르는 쪽이 값을 읽고 걷어 냄(value · destroy)', async (p) => { eq(await p.evaluate(() => window.API.one.value()[0].n), '재학증명서.pdf'); await H(p, 'one').x('재학증명서.pdf').click(); eq(await p.evaluate(() => window.API.one.value().length), 0); await p.evaluate(() => window.API.one.destroy()); eq(await p.locator('#one > *').count(), 0); });

await browser.close();
let bad = 0; for (const r of results) { console.log((r[0] ? 'ok   ' : 'FAIL ') + r[1]); if (!r[0]) { bad++; console.log('     ' + String(r[2] && r[2].message).split('\n').slice(0, 6).join('\n     ')); } }
console.log('\n시험 ' + results.length + '개 · 통과 ' + (results.length - bad) + ' · 실패 ' + bad + ' · ' + ((Date.now() - t0) / 1000).toFixed(1) + '초');
process.exit(bad ? 1 : 0);
