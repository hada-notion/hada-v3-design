// 틀의 펴고 접는 움직임(서브 메뉴 · 학원 칸 · 채팅)을 브라우저로 보는 시험 — 로그인 · 서버 없음. 돌리기: node v4/frame/frame.browser.mjs   (캡처도 남기려면 SHOTS=<폴더>)
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const HTML = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><base href="/v4/"><link rel="stylesheet" href="values/values.css"></head><body><div id="app"></div><script type="module">
import { style } from "/v4/core/dom.js"; import { iconBtnCss } from "/v4/core/iconbtn.js"; import { layout, layoutCss, place } from "/v4/frame/layout.js"; import { academy, academyCss } from "/v4/frame/academy.js"; import { sidebar, sidebarCss } from "/v4/frame/sidebar.js"; import { chat, chatCss } from "/v4/frame/chat.js";
[iconBtnCss, layoutCss, academyCss, sidebarCss, chatCss].forEach(style); const app = document.getElementById("app"); app.innerHTML = layout();
window.go = (o) => place(app, { side: o.side, chat: o.chat, nar: !!o.nar, drawer: false, chatW: o.nar ? 0 : o.chat ? 380 : 64, parts: { academy: academy({ name: "예시 1관" }), topbar: "", bottombar: "", over: "",
  sidebar: sidebar({ head: "학생", rail: [{ i: 0, label: "학생", icon: "users", cur: true }], subs: [{ j: 0, label: "학생 목록", icon: "user", cur: true }] }), chat: chat({ open: o.chat, nar: o.nar, name: "학생 목록", path: "학생", icon: "user" }) } });
go({ side: true, chat: false }); window.READY = true;
</script></body></html>`;
const srv = http.createServer(async (q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') return r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(HTML); try { const b = await readFile(path.join(ROOT, path.normalize(u))); r.writeHead(200, { 'content-type': MIME[path.extname(u)] || 'text/plain' }).end(b); } catch (e) { r.writeHead(404).end(); } });
await new Promise((ok) => srv.listen(0, ok));
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1400, height: 700 } }), errs = []; page.on('pageerror', (e) => errs.push(String(e)));
await page.goto('http://localhost:' + srv.address().port + '/'); await page.waitForFunction(() => window.READY);
/* 바꾼 바로 뒤: 움직이는 것들 [이름 · 사본인지] · 본문 폭. 한가운데(90ms)에 멈춰 캡처. 끝난 뒤: 남은 사본 · 움직임 표지 */
const act = async (o, name) => {
  const a = await page.evaluate((o) => { go(o); const L = document.getAnimations(); L.forEach((x) => { x.pause(); x.currentTime = 90; }); return [L.map((x) => x.animationName + (x.effect.target.classList.contains('mv-out') ? ' 사본' : '')).sort(), document.querySelector('.fr-wrap').offsetWidth]; }, o);
  if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, 'frame-' + name + '.png') });
  await page.evaluate(() => document.getAnimations().forEach((x) => x.finish())); await page.waitForTimeout(60);
  return a.concat(await page.evaluate(() => document.querySelectorAll('.mv-in,.mv-out').length));
};
let bad = 0; const t = async (name, f) => { try { await f(); console.log('  통과  ' + name); } catch (e) { bad++; console.log('  실패  ' + name + '\n        ' + String(e.message).split('\n').slice(0, 12).join('\n        ')); } };
await t('처음 놓을 때는 움직이지 않음', async () => assert.equal(await page.evaluate(() => document.getAnimations().length), 0));
await t('서브 메뉴: 접으면 사본이 들어가고 본문은 바로 넓어짐 · 펴면 밀려 나옴 · 끝나면 아무것도 안 남음', async () => {
  assert.deepEqual(await act({ side: false, chat: false }, 'side-out'), [['mv-l 사본', 'mv-w 사본'], 1400 - 81 - 64, 0]); assert.deepEqual(await act({ side: true, chat: false }, 'side-in'), [['mv-l', 'mv-w'], 1400 - 281 - 64, 0]); });
await t('채팅: 펴면 오른쪽에서 나오고 접으면 들어감 · 적던 글 · 입력창 자리도 사본에 그대로', async () => {
  assert.deepEqual(await act({ side: true, chat: true }, 'chat-in'), [['mv-r'], 1400 - 281 - 380, 0]); await page.fill('.ch-in', '적던 글');
  assert.equal(await page.evaluate(() => { const at = (e) => Math.round(e.getBoundingClientRect().top), was = at(document.querySelector('.ch-write')); go({ side: true, chat: false }); const g = document.querySelector('.mv-out'); return [g.querySelector('.ch-in').value, at(g.querySelector('.ch-write')) - was]; }).then((x) => x.join(' ')), '적던 글 0'); await page.waitForTimeout(400); assert.equal(await page.locator('.ch-in').count(), 0); });
await t('같은 상태로 다시 그리거나 좁은 꼴로 바뀔 때는 움직이지 않음 · 좁은 꼴의 채팅은 움직임', async () => {
  assert.deepEqual((await act({ side: true, chat: false }, 'same'))[0], []); assert.deepEqual((await act({ side: false, chat: false, nar: true }, 'nar'))[0].filter((x) => /^mv/.test(x)), []); assert.deepEqual((await act({ side: false, chat: true, nar: true }, 'nar-chat'))[0], ['mv-r']); });
await t('움직임 줄이기를 켠 기기에서는 없음 · 쪽 오류 없음', async () => { await page.emulateMedia({ reducedMotion: 'reduce' }); await act({ side: true, chat: true }, 'still'); assert.deepEqual((await act({ side: false, chat: false }, 'still'))[0], []); assert.deepEqual(errs, []); });
await browser.close(); srv.close(); console.log('\n' + (bad ? '실패 ' + bad : '모두 통과')); process.exit(bad ? 1 : 0);
