// 입력기 ⑨ 주간 시각 틀 — 부품을 브라우저로 눌러 보는 시험. 돌리기: node v4/inputs/week-frame/week.browser.mjs
// 시험판(demo.html)을 열어 닫힌 모습 · 판 열기 · 끌어 만들기 · 옮기기 · 늘이기 · 고름 · 지우기 · 딸린 값 · 경고 줄 · 못 고침 · 닫기를 확인한다. v4 폴더를 뿌리로 연다.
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
  await page.goto('http://v4.test/inputs/week-frame/demo.html'); await page.waitForFunction(() => window.IN && window.IN.bad);
  page.errs = errs; return page;
};
const T = async (name, fn) => { const page = await fresh(); try { await fn(page); assert.deepEqual(page.errs, [], '쪽 오류'); results.push([true, name]); } catch (e) { results.push([false, name, e]); } await page.close(); };
const eq = assert.equal;
const H = (p, id) => {
  // 요일 칸 c 의 시각 h(시 · 소수) 자리의 화면 좌표
  const at = async (c, h) => { const b = await p.locator('#' + id + ' .in-wf-area').boundingBox(), st = await p.evaluate((i) => { const v = window.IN[i].view(); return { n: v.days.length, hours: v.hours, from: v.lines[0].hour }; }, id);
    return [b.x + (c + 0.5) * b.width / st.n, b.y + (h - st.from) * b.height / st.hours + 1]; };
  return { at, face: () => p.locator('#' + id + ' .in-pf'), faceT: () => p.locator('#' + id + ' .in-pf-t').textContent(), open: () => p.locator('#' + id + ' .in-pf-pop').isVisible(),
    drag: async (c0, h0, c1, h1) => { const a = await at(c0, h0), b = await at(c1, h1); await p.mouse.move(a[0], a[1]); await p.mouse.down(); await p.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); await p.mouse.move(b[0], b[1]); await p.mouse.up(); },
    tap: async (c, h) => { const a = await at(c, h); await p.mouse.click(a[0], a[1]); },
    log: () => p.evaluate((i) => window.LOG[i].map((f) => f.t + (f.text ? ':' + f.text : '')).join(','), id),
    val: () => p.evaluate((i) => window.IN[i].value().map((x) => x.d + x.s + '-' + x.e + (x.room ? '@' + x.room : '')).join(' '), id),
    blocks: () => p.locator('#' + id + ' .in-wf-bl').count() };
};

await T('닫힌 모습: 빈 값 = 안내 글 · 채운 값 = 이어진 요일을 묶은 한 줄 · 틀린 값 표시', async (p) => {
  eq(await H(p, 'empty').faceT(), '근무 시각 넣기'); eq(await H(p, 'full').faceT(), '월–금 09:00–18:00'); eq(await H(p, 'full').open(), false);
  eq(await H(p, 'bad').faceT(), '월 14:00–16:00, 15:00–17:00 · 수 14:00–16:00'); eq(await p.locator('#bad .in-pf-t.warn').count(), 1);
});
await T('판 열기: 요일 7칸 · 9시~22시 틀 · 구간 5개 · 읽기 전용 배경 1개 · 안내 줄', async (p) => { const h = H(p, 'full'); await h.face().click();
  eq(await h.open(), true); eq(await p.locator('#full .in-wf-d').count(), 7); eq(await h.blocks(), 5); eq(await p.locator('#full .in-wf-bg').textContent(), '예시 수업');
  const g = await p.locator('#full .in-wf-grid').boundingBox(), b = await p.locator('#full .in-wf-bl').first().boundingBox(); eq(Math.round(g.height), 13 * 28); eq(Math.round(b.height), 9 * 28 - 1); eq(Math.round(b.y - g.y), 0);
  eq(await p.locator('#full .in-wf-bl').first().textContent(), '09:00\n18:00'); assert.match(await p.locator('#full .in-wf-s').last().textContent(), /^빈 곳을 끌어 근무 구간을 추가/);
});
await T('빈 곳 끌기 = 새 구간(15분 맞춤) · 누르기만 = 한 시간짜리 · 닫힌 모습 글도 바뀜', async (p) => { const h = H(p, 'empty'); await h.face().click();
  await h.drag(0, 10, 0, 12.5); eq(await h.val(), '월10:00-12:30'); await h.tap(2, 14); eq(await h.val(), '월10:00-12:30 수14:00-15:00');
  eq(await h.log(), 'open,save,save'); eq(await h.faceT(), '월 10:00–12:30 · 수 14:00–15:00'); eq(await h.open(), true);
});
await T('구간 끌기 = 옮기기(요일 · 시각) · 맞닿으면 하나로 합침', async (p) => { const h = H(p, 'empty'); await h.face().click();
  await h.drag(0, 10, 0, 12); await h.drag(0, 11, 3, 15); eq(await h.val(), '목14:00-16:00');
  await h.drag(3, 16, 3, 18); eq(await h.val(), '목14:00-18:00'); eq(await h.blocks(), 1);
});
await T('위 · 아래 끝 끌기 = 늘이기(최소 15분 · 틀 끝에서 멈춤)', async (p) => { const h = H(p, 'empty'); await h.face().click();
  await h.drag(1, 10, 1, 12); await h.drag(1, 10, 1, 9.5); eq(await h.val(), '화09:30-12:00');
  const u = await p.locator('#empty .in-wf-e.u').boundingBox(), to = await h.at(1, 23.5); await p.mouse.move(u.x + u.width / 2, u.y + 2); await p.mouse.down(); await p.mouse.move(to[0], to[1] - 40); await p.mouse.move(to[0], to[1]); await p.mouse.up(); eq(await h.val(), '화09:30-22:00');
  await h.drag(1, 9.5, 1, 22.5); eq(await h.val(), '화21:45-22:00');
});
await T('구간 누르기 = 고름(× 보임) · 한 번 더 = 풂 · × = 지움', async (p) => { const h = H(p, 'full'); await h.face().click();
  await h.tap(0, 12); eq(await p.locator('#full .in-wf-bl.sel').count(), 1); eq(await p.locator('#full .in-wf-x').count(), 1); eq(await h.log(), 'open');
  await h.tap(0, 12); eq(await p.locator('#full .in-wf-bl.sel').count(), 0); await h.tap(0, 12);
  await p.locator('#full .in-wf-x').click(); eq(await h.val(), '화09:00-18:00 수09:00-18:00 목09:00-18:00 금09:00-18:00'); eq(await h.faceT(), '화–금 09:00–18:00'); eq(await h.log(), 'open,save');
});
await T('틀린 값: 합치지 않는 틀에서 겹치면 경고 줄 · 겹침을 풀면 사라짐', async (p) => { const h = H(p, 'bad'); await h.face().click();
  eq(await p.locator('#bad .in-wf-s.warn').textContent(), '같은 요일에 겹치는 수업 시간이 있습니다'); eq(await h.blocks(), 3);
  await h.drag(0, 16.5, 1, 16.5); eq(await h.val(), '월14:00-16:00@예시 1강의실 화15:00-17:00 수14:00-16:00'); eq(await p.locator('#bad .in-wf-s.warn').count(), 0); eq(await p.locator('#bad .in-pf-t.warn').count(), 0);
});
await T('딸린 값: 구간을 고르면 강의실 단추 · 누르면 그 구간에만 저장 · 구간 글 셋째 줄 · 색은 받은 값 이름', async (p) => { const h = H(p, 'bad'); await h.face().click();
  eq(await p.locator('#bad .in-wf-bl').first().textContent(), '14:00\n16:00\n예시 1강의실'); await h.tap(2, 15);
  eq(await p.locator('#bad .in-wf-pt').textContent(), '수요일 14:00–16:00'); eq(await p.locator('#bad .in-wf-chip[aria-pressed="true"]').textContent(), '없음');
  await p.locator('#bad .in-wf-chip', { hasText: '예시 2강의실' }).click(); eq(await h.val(), '월14:00-16:00@예시 1강의실 월15:00-17:00 수14:00-16:00@예시 2강의실');
  eq(await p.locator('#bad .in-wf-chip[aria-pressed="true"]').textContent(), '예시 2강의실'); eq(await p.locator('#bad .in-wf-bl.sel').count(), 1);
  eq(await p.evaluate(() => { const d = document.createElement('div'); d.style.color = 'var(--옵션-파랑-바탕)'; document.body.appendChild(d); const c = getComputedStyle(d).color; d.remove(); return c === getComputedStyle(document.querySelector('#bad .in-wf-bl')).backgroundColor; }), true);
});
await T('못 고침: 자물쇠가 보이고 눌러도 판이 안 열림 — 까닭 알림만', async (p) => { const h = H(p, 'ro');
  eq(await p.locator('#ro .in-pf-i svg').count(), 1); await h.face().click(); eq(await h.open(), false); eq(await h.log(), 'notice:퇴사한 직원은 근무 시각을 바꿀 수 없습니다'); eq(await h.faceT(), '월–금 09:00–18:00');
});
await T('닫기: Esc · 판 밖 누름 = 닫힘(고름은 내려놓음) · 끌다가 창 밖에서 떼도 끝남', async (p) => { const h = H(p, 'full'); await h.face().click(); await h.tap(0, 12);
  await p.keyboard.press('Escape'); eq(await h.open(), false); eq(await p.evaluate(() => document.activeElement.className), 'in-pf'); await p.keyboard.press('Enter'); eq(await p.locator('#full .in-wf-bl.sel').count(), 0);
  const a = await h.at(5, 10); await p.mouse.move(a[0], a[1]); await p.mouse.down(); await p.mouse.move(a[0] + 300, a[1] + 56); await p.mouse.up(); eq(await h.val(), '월09:00-18:00 화09:00-18:00 수09:00-18:00 목09:00-18:00 금09:00-18:00 토10:00-12:00');
  await p.mouse.click(880, 880); eq(await h.open(), false);
});
await T('걷어 내기: destroy 뒤에는 자리에 아무것도 남지 않음', async (p) => { await H(p, 'full').face().click(); eq(await p.evaluate(() => { window.IN.full.destroy(); return document.getElementById('full').childElementCount; }), 0); });

await browser.close();
for (const [ok, name, e] of results) console.log((ok ? '○ ' : '✗ ') + name + (ok ? '' : '\n    ' + String(e && e.message).split('\n').slice(0, 6).join('\n    ')));
const bad = results.filter((r) => !r[0]).length;
console.log('\n' + (bad ? '✗ ' + bad + '개 실패' : '모두 통과') + ' · ' + results.length + '개 · ' + ((Date.now() - t0) / 1000).toFixed(1) + '초');
process.exit(bad ? 1 : 0);
