// 입력기 ④ 날짜 판 — 부품을 브라우저로 눌러 보는 시험. 돌리기: node v4/inputs/date-board/board.browser.mjs
// 작은 시험 쪽(keys/demo.html)을 열어 꼴 다섯마다 열기 · 고르기 · 숫자 치기 · 취소 · ✕ · Esc · 틀린 글 붙잡기를 확인한다.
// v4 폴더를 뿌리로 연다(값 한 장 · 아이콘 부품을 읽음). 작업 가지에 아직 없는 본줄 파일은 git 의 main 에서 읽는다.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
const require = createRequire(import.meta.url), HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../..');
const fs = require('node:fs');
const { chromium } = require('playwright');
const V4 = path.join(ROOT, 'v4');
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const cache = {}, readV4 = (rel) => { if (rel in cache) return cache[rel]; const f = path.join(V4, rel); let b = null; if (f.startsWith(V4 + path.sep) && fs.existsSync(f)) b = fs.readFileSync(f, 'utf8'); else { try { b = execFileSync('git', ['-C', ROOT, 'show', 'main:v4/' + rel], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { b = null; } } return (cache[rel] = b); };

const t0 = Date.now(), browser = await chromium.launch(), results = [];
const fresh = async () => {
  const page = await browser.newPage({ viewport: { width: 900, height: 1100 } });
  await page.route('http://v4.test/**', (route) => { const rel = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/+/, ''), b = /(^|\/)\.\.(\/|$)/.test(rel) ? null : readV4(rel); if (b == null) return route.fulfill({ status: 404, body: '' }); route.fulfill({ status: 200, contentType: TYPE[path.extname(rel)] || 'text/plain', body: b }); });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.goto('http://v4.test/inputs/date-board/keys/demo.html'); await page.waitForFunction(() => window.ST && window.ST.low);
  page.errs = errs; return page;
};
// 칸(자리 흉내) · 그 안의 부품을 들여다보는 도우미
const H = (page, id) => {
  const inEl = (fn, arg) => page.evaluate(([i, f, a]) => { const el = document.getElementById(i + '-in'); return el ? new Function('el', 'a', 'return (' + f + ')(el, a)')(el, a) : null; }, [id, fn.toString(), arg]);
  return {
    cell: () => page.locator('#' + id).focus(),
    openByClick: () => page.locator('#' + id + ' .v').click(),
    mounted: () => page.evaluate((i) => !!document.getElementById(i + '-in'), id),
    val: () => inEl((el) => el.value),
    txt: (f) => inEl((el, f) => el.shadowRoot.getElementById(f).value, f),
    open: () => inEl((el) => el.shadowRoot.getElementById('pop').classList.contains('on')),
    up: () => inEl((el) => el.shadowRoot.getElementById('pop').classList.contains('up')),
    nav: () => inEl((el) => el._nav()),
    mode: () => inEl((el) => { const sr = el.shadowRoot; return sr.getElementById('tp').classList.contains('on') ? 'time' : sr.getElementById('pd').classList.contains('mg') ? 'month' : 'day'; }),
    title: () => inEl((el) => el.shadowRoot.getElementById('pt').textContent),
    focused: () => inEl((el) => { const a = el.shadowRoot.activeElement; return a ? a.id : ''; }),
    foot: () => inEl((el) => { const p = el.shadowRoot.getElementById('pi'); return (p.classList.contains('er') ? '!' : '') + p.textContent; }),
    click: (sel, opt) => page.locator('#' + id + '-in ' + sel).click(opt),
    day: (k, opt) => page.locator('#' + id + '-in #pd button[data-k="' + k + '"]').click(opt),
    log: () => page.evaluate((i) => window.LOG[i].map((f) => f.t + (f.t === 'save' ? ':' + f.v : '')).join(','), id),
    saved: () => page.evaluate((i) => window.SAVED[i], id),
    shown: () => page.evaluate((i) => { const v = document.querySelector('#' + i + ' .v'); return v ? v.textContent : null; }, id),
    typed: () => page.evaluate((i) => { const v = document.querySelector('#' + i + ' input.ty'); return v ? v.value : null; }, id),
    errT: () => page.evaluate((i) => { const v = document.querySelector('#' + i + ' .er'); return v ? v.textContent : null; }, id),
  };
};
const tick = (page) => page.waitForTimeout(30);
const T = async (name, fn) => { const page = await fresh(); try { await fn(page); assert.deepEqual(page.errs, [], '쪽 오류'); results.push([true, name]); } catch (e) { results.push([false, name, e]); } await page.close(); };
const K = async (page, ...keys) => { for (const k of keys) { await page.keyboard.press(k); await tick(page); } };   // 키마다 한 박자(부품이 초점을 다음 박자에 잡음)
const eq = assert.equal, V = (s, ts, e, te) => ({ s, ts: ts || '', e: e || '', te: te || '' });
const ty = async (page, t) => { await page.keyboard.type(t); await tick(page); };

// ── 날짜 ──
await T('날짜: Enter = 판 열기(달력 · 값의 달)', async (p) => { const h = H(p, 'date'); await h.cell(); await K(p, 'Enter'); eq(await h.open(), true); eq(await h.mode(), 'day'); eq(await h.title(), '2027년 1월'); eq(await h.focused(), 'i1'); eq(await h.txt('i1'), '2027.01.04'); });
await T('날짜: 판에서 날을 누름 = 고르는 즉시 저장 + 닫힘', async (p) => { const h = H(p, 'date'); await h.openByClick(); await tick(p); await h.day('2027-1-11'); await tick(p); eq(await h.saved(), '2027.01.11'); eq(await h.mounted(), false); eq(await h.shown(), '2027.01.11 (월)'); eq(await h.log(), 'focus,live,save:2027.01.11,close'); });
await T('날짜: 숫자 20270120 → 2027.01.20, Enter = 저장 + 다음', async (p) => { const h = H(p, 'date'); await h.cell(); await K(p, 'Enter'); await ty(p, '20270120'); await K(p, 'Enter'); eq(await h.saved(), '2027.01.20'); eq(await h.shown(), '2027.01.20 (수)'); eq(await h.log(), 'focus,live,save:2027.01.20,close,next'); });
await T('날짜: → 하루 · ↓ 한 주, 판 머리 달 넘기기', async (p) => { const h = H(p, 'date'); await h.cell(); await K(p, 'Enter', 'ArrowRight'); assert.deepEqual(await h.val(), V('2027-01-05')); await K(p, 'ArrowDown'); assert.deepEqual(await h.val(), V('2027-01-12')); await h.click('#pn'); eq(await h.title(), '2027년 2월'); await h.click('#pp'); await h.click('#pp'); eq(await h.title(), '2026년 12월'); await h.day('2026-12-24'); await tick(p); eq(await h.saved(), '2026.12.24'); });
await T('날짜: 없는 날짜를 치고 Enter = 붙잡음(저장 · 닫기 없음)', async (p) => { const h = H(p, 'date'); await h.cell(); await K(p, 'Enter'); await ty(p, '20271340'); await K(p, 'Enter'); eq(await h.mounted(), true); eq(await h.open(), true); eq(await h.focused(), 'i1'); eq(await h.saved(), '2027.01.04'); eq(await h.log(), 'focus,hold'); eq(await h.foot(), '!없는 날짜·시각이에요'); });
await T('날짜: Esc 한 번 = 판 닫고 칸만 고른 채, 한 번 더 = 버리고 나감', async (p) => { const h = H(p, 'date'); await h.cell(); await K(p, 'Enter', 'ArrowRight', 'Escape'); eq(await h.open(), false); eq(await h.nav(), true); eq(await h.mounted(), true); await K(p, 'Escape'); eq(await h.mounted(), false); eq(await h.saved(), '2027.01.04'); eq(await h.shown(), '2027.01.04 (월)'); assert.match(await h.log(), /^focus(,live)+,cancel,close$/); });
await T('날짜: [취소] = 열기 전 값으로 닫음', async (p) => { const h = H(p, 'date'); await h.cell(); await K(p, 'Enter', 'ArrowRight', 'ArrowRight'); assert.deepEqual(await h.val(), V('2027-01-06')); await h.click('#pc'); await tick(p); eq(await h.mounted(), false); eq(await h.saved(), '2027.01.04'); eq(await h.shown(), '2027.01.04 (월)'); });
await T('날짜: ✕ = 값 비우기', async (p) => { const h = H(p, 'date'); await p.locator('#date .x').click(); await tick(p); eq(await h.saved(), ''); eq(await h.shown(), ''); eq(await h.log(), 'clear,save:'); });
await T('날짜: 칸을 고른 채 숫자를 침 = 글로 넣기, Enter 저장 · 틀리면 붙잡음 · Esc 버림', async (p) => { const h = H(p, 'date'); await h.cell(); await ty(p, '2027'); eq(await h.typed(), '2027'); await K(p, 'Enter'); eq(await h.errT(), '예: 2026.12.08 꼴로 적어 주세요'); eq(await h.saved(), '2027.01.04'); await ty(p, '0211'); await K(p, 'Enter'); eq(await h.saved(), '2027.02.11'); eq(await h.shown(), '2027.02.11 (목)');
  await ty(p, '99'); await K(p, 'Escape'); eq(await h.shown(), '2027.02.11 (목)'); eq(await h.saved(), '2027.02.11'); });
await T('날짜: 판 밖을 누름 = 저장 + 닫힘', async (p) => { const h = H(p, 'date'); await h.cell(); await K(p, 'Enter', 'ArrowRight'); await p.mouse.click(700, 20); await tick(p); eq(await h.saved(), '2027.01.05'); eq(await h.mounted(), false); });
await T('날짜: 판 머리 ‹ › 를 눌러도 초점은 입력 칸 — 그 뒤 Enter = 저장, Space 는 달을 넘기지 않음', async (p) => { const h = H(p, 'date'); await h.cell(); await K(p, 'Enter', 'ArrowRight'); await h.click('#pn'); await tick(p); eq(await h.title(), '2027년 2월'); eq(await h.focused(), 'i1'); await K(p, 'Space'); eq(await h.title(), '2027년 2월'); await h.click('#pp'); await h.click('#pp'); await tick(p); eq(await h.title(), '2026년 12월'); eq(await h.focused(), 'i1');
  await K(p, 'Enter'); eq(await h.saved(), '2027.01.05'); eq(await h.mounted(), false); eq(await h.log().then((x) => x.split(',').slice(-3).join(',')), 'save:2027.01.05,close,next'); });
await T('날짜: 판 머리 ‹ › 는 Tab 으로 가지 않음', async (p) => { const h = H(p, 'date'); await h.cell(); await K(p, 'Enter'); eq(await p.evaluate(() => [...document.getElementById('date-in').shadowRoot.querySelectorAll('.pn')].map((b) => b.tabIndex).join()), '-1,-1'); });
await T('날짜: 틀린 글인 채 밖을 누름 = 닫지 않고 붙잡음(오류 글 · 초점) → Esc = 틀린 글 버림 · 한 번 더 = 나감', async (p) => { const h = H(p, 'date'); await h.cell(); await K(p, 'Enter'); await ty(p, '20271340'); await p.mouse.click(700, 20); await tick(p); eq(await h.mounted(), true); eq(await h.open(), true); eq(await h.focused(), 'i1'); eq(await h.txt('i1'), '20271340'); eq(await h.foot(), '!없는 날짜·시각이에요'); eq(await h.saved(), '2027.01.04'); eq(await h.log(), 'focus,hold');
  await p.mouse.click(700, 20); await tick(p); eq(await h.mounted(), true); eq(await h.focused(), 'i1'); eq(await h.log(), 'focus,hold,hold');
  await K(p, 'Escape'); eq(await h.nav(), true); eq(await h.open(), false); eq(await h.txt('i1'), '2027.01.04'); await K(p, 'Escape'); eq(await h.mounted(), false); eq(await h.saved(), '2027.01.04'); eq(await h.shown(), '2027.01.04 (월)'); eq(await h.log(), 'focus,hold,hold,cancel,close'); });
await T('날짜: 붙잡힌 뒤 고쳐 치고 밖을 누름 = 저장 + 닫힘', async (p) => { const h = H(p, 'date'); await h.cell(); await K(p, 'Enter'); await ty(p, '2027'); await p.mouse.click(700, 20); await tick(p); eq(await h.foot(), '!예: 2026.12.08 꼴로 적어 주세요'); await ty(p, '0120'); eq(await h.foot(), '선택됨 · 2027.01.04 (월)'); await p.mouse.click(700, 20); await tick(p); eq(await h.saved(), '2027.01.20'); eq(await h.mounted(), false); });
await T('날짜: 틀린 글인 채 Tab = 붙잡음', async (p) => { const h = H(p, 'date'); await h.cell(); await K(p, 'Enter'); await ty(p, '20271340'); await K(p, 'Tab'); eq(await h.mounted(), true); eq(await h.focused(), 'i1'); eq(await h.open(), true); eq(await h.saved(), '2027.01.04'); eq(await h.log(), 'focus,hold'); });
await T('날짜: 틀린 글인 채 판에서 날을 누름 = 누른 날로 저장(틀린 글은 버림)', async (p) => { const h = H(p, 'date'); await h.cell(); await K(p, 'Enter'); await ty(p, '20271340'); await K(p, 'Enter'); await h.day('2027-1-11'); await tick(p); eq(await h.saved(), '2027.01.11'); eq(await h.mounted(), false); });
await T('아래쪽 칸: 판이 위로 열림', async (p) => { const h = H(p, 'low'); await p.setViewportSize({ width: 900, height: 760 }); await p.locator('#low').scrollIntoViewIfNeeded(); await h.openByClick(); await tick(p); eq(await h.open(), true); eq(await h.up(), true); const t = H(p, 'date'); await p.evaluate(() => scrollTo(0, 0)); await p.mouse.click(700, 20); await tick(p); await t.openByClick(); await tick(p); eq(await t.up(), false); });

// ── 날짜 + 시각 ──
await T('날짜+시각: 날을 눌러도 판이 남고, 시각 칸으로 가면 시 · 분 목록', async (p) => { const h = H(p, 'datetime'); await h.openByClick(); await tick(p); await h.day('2027-1-12'); await tick(p); eq(await h.open(), true); eq(await h.focused(), 'i1'); eq(await h.saved(), '2027.01.04 14:30'); await K(p, 'Tab'); eq(await h.focused(), 't1'); eq(await h.mode(), 'time'); });
await T('날짜+시각: 시 · 분을 눌러 고르고 Enter = 다 넣으면 저장', async (p) => { const h = H(p, 'datetime'); await h.openByClick(); await tick(p); await h.day('2027-1-12'); await K(p, 'Tab'); await h.click('#th button[data-h="16"]'); await h.click('#tm button[data-m="5"]'); await tick(p); assert.deepEqual(await h.val(), V('2027-01-12', '16:05')); await K(p, 'Enter'); eq(await h.saved(), '2027.01.12 16:05'); eq(await h.shown(), '2027.01.12 16:05 (화)'); });
await T('날짜+시각: 날짜 칸 Enter = 시각 칸으로 넘어감(저장 없음) → 시각 칸 Enter = 저장', async (p) => { const h = H(p, 'datetime'); await h.cell(); await K(p, 'Enter'); await ty(p, '20270115'); await K(p, 'Enter'); eq(await h.focused(), 't1'); eq(await h.mode(), 'time'); eq(await h.open(), true); eq(await h.nav(), false); eq(await h.saved(), '2027.01.04 14:30'); assert.deepEqual(await h.val(), V('2027-01-15', '14:30'));
  await ty(p, '16'); await K(p, 'Enter'); await ty(p, '05'); await K(p, 'Enter'); eq(await h.saved(), '2027.01.15 16:05'); eq(await h.mounted(), false); eq(await h.log().then((x) => x.split(',').slice(-3).join(',')), 'save:2027.01.15 16:05,close,next'); });
await T('날짜+시각: 날짜 칸이 틀린 글이면 Enter 로 넘어가지 않고 붙잡음', async (p) => { const h = H(p, 'datetime'); await h.cell(); await K(p, 'Enter'); await ty(p, '20271340'); await K(p, 'Enter'); eq(await h.focused(), 'i1'); eq(await h.mode(), 'day'); eq(await h.open(), true); eq(await h.saved(), '2027.01.04 14:30'); eq(await h.log(), 'focus,hold'); eq(await h.foot(), '!없는 날짜·시각이에요');
  await K(p, 'Control+a'); await ty(p, '20270116'); eq((await h.foot())[0] === '!', false); await K(p, 'Enter'); eq(await h.focused(), 't1'); });
await T('날짜+시각: 시각 칸이 틀린 글인 채 밖을 누름 = 붙잡음, 고치면 저장', async (p) => { const h = H(p, 'datetime'); await h.cell(); await K(p, 'Enter', 'Tab', 'Control+a'); await ty(p, '2575'); await p.mouse.click(700, 20); await tick(p); eq(await h.mounted(), true); eq(await h.open(), true); eq(await h.focused(), 't1'); eq(await h.foot(), '!예: 14:30 꼴로 적어 주세요'); eq(await h.saved(), '2027.01.04 14:30'); assert.match(await h.log(), /^focus(,live)*,hold$/);
  await K(p, 'Control+a'); await ty(p, '0910'); await p.mouse.click(700, 20); await tick(p); eq(await h.saved(), '2027.01.04 09:10'); eq(await h.mounted(), false); });
await T('날짜+시각: 시각 칸 ↑↓ = 한 시간 · 분은 5분씩', async (p) => { const h = H(p, 'datetime'); await h.cell(); await K(p, 'Enter', 'Tab', 'ArrowDown'); eq((await h.val()).ts, '15:30'); await K(p, 'ArrowRight', 'ArrowUp'); eq((await h.val()).ts, '15:25'); });
await T('날짜+시각: [취소] · Esc 두 번 = 열기 전 값', async (p) => { let h = H(p, 'datetime'); await h.openByClick(); await tick(p); await h.day('2027-1-20'); await h.click('#pc'); await tick(p); eq(await h.saved(), '2027.01.04 14:30'); eq(await h.shown(), '2027.01.04 14:30 (월)');
  await h.cell(); await K(p, 'Enter', 'ArrowRight', 'Escape', 'Escape'); eq(await h.mounted(), false); eq(await h.saved(), '2027.01.04 14:30'); });
await T('날짜+시각: ✕ = 날짜 · 시각 함께 비움', async (p) => { const h = H(p, 'datetime'); await p.locator('#datetime .x').click(); await tick(p); eq(await h.saved(), ''); });

// ── 기간 ──
await T('기간: 열면 시작 · 종료 두 줄, 누름 = 시작 · Shift+누름 = 종료, [확인] = 저장', async (p) => { const h = H(p, 'range'); await h.openByClick(); await tick(p); eq(await h.txt('i1'), '2027.01.04'); eq(await h.txt('i2'), '2027.01.08'); await h.day('2027-1-5'); await h.day('2027-1-20', { modifiers: ['Shift'] }); await tick(p); assert.deepEqual(await h.val(), V('2027-01-05', '', '2027-01-20')); eq(await h.saved(), '2027.01.04 ~ 2027.01.08'); await h.click('#po'); await tick(p); eq(await h.saved(), '2027.01.05 ~ 2027.01.20'); eq(await h.mounted(), false); });
await T('기간: 숫자로 시작 · 종료를 치고 Enter = 저장', async (p) => { const h = H(p, 'range'); await h.cell(); await K(p, 'Enter'); await ty(p, '20270110'); await K(p, 'Tab'); eq(await h.focused(), 'i2'); await ty(p, '20270112'); await K(p, 'Enter'); eq(await h.saved(), '2027.01.10 ~ 2027.01.12'); });
await T('기간: Shift+→ = 끝 날을 늘림', async (p) => { const h = H(p, 'range'); await h.cell(); await K(p, 'Enter', 'Shift+ArrowRight', 'Shift+ArrowRight'); assert.deepEqual(await h.val(), V('2027-01-04', '', '2027-01-10')); });
await T('기간: [취소] = 열기 전 값으로 닫음', async (p) => { const h = H(p, 'range'); await h.openByClick(); await tick(p); await h.day('2027-1-6'); await h.click('#pc'); await tick(p); eq(await h.saved(), '2027.01.04 ~ 2027.01.08'); eq(await h.shown(), '2027.01.04 ~ 2027.01.08'); assert.match(await h.log(), /^focus(,live)+,cancel,close$/); });
await T('기간: 줄 끝 ✕ = 그 줄 값만 비움', async (p) => { const h = H(p, 'range'); await h.openByClick(); await tick(p); await p.locator('#range-in #i2').hover(); await h.click('#c2'); await tick(p); assert.deepEqual(await h.val(), V('2027-01-04')); eq(await h.open(), true); await p.mouse.click(700, 20); await tick(p); eq(await h.saved(), '2027.01.04'); });
await T('기간: 틀린 글인 채 [확인] · 밖 누름 = 붙잡음, [취소] = 열기 전 값', async (p) => { const h = H(p, 'range'); await h.cell(); await K(p, 'Enter', 'Tab'); eq(await h.focused(), 'i2'); await ty(p, '20270140'); await h.click('#po'); await tick(p); eq(await h.mounted(), true); eq(await h.open(), true); eq(await h.focused(), 'i2'); eq(await h.foot(), '!없는 날짜·시각이에요'); await p.mouse.click(700, 20); await tick(p); eq(await h.mounted(), true); eq(await h.saved(), '2027.01.04 ~ 2027.01.08'); assert.match(await h.log(), /^focus(,live)*(,hold)+$/);
  await h.click('#pc'); await tick(p); eq(await h.mounted(), false); eq(await h.saved(), '2027.01.04 ~ 2027.01.08'); assert.match(await h.log(), /^focus(,live)*(,hold)+(,live)*,cancel,close$/); });
await T('기간: Esc = 선택 모드(판 닫힘) · ↓ 로 종료 줄 · Esc 한 번 더 = 나감', async (p) => { const h = H(p, 'range'); await h.cell(); await K(p, 'Enter', 'Escape'); eq(await h.open(), false); eq(await h.nav(), true); await K(p, 'ArrowDown'); eq(await h.focused(), 'i2'); await K(p, 'Escape'); eq(await h.mounted(), false); eq(await h.saved(), '2027.01.04 ~ 2027.01.08'); });

// ── 달 ──
await T('달: Enter = 판 열기(연도 머리 + 달 12개)', async (p) => { const h = H(p, 'month'); await h.cell(); await K(p, 'Enter'); eq(await h.open(), true); eq(await h.mode(), 'month'); eq(await h.title(), '2027년'); eq(await h.txt('i1'), '2027.01'); eq(await p.locator('#month-in #pd button').count(), 12); });
await T('달: 달을 누름 = 고르는 즉시 저장 + 닫힘 · 해 넘기기', async (p) => { const h = H(p, 'month'); await h.openByClick(); await tick(p); await h.click('#pn'); eq(await h.title(), '2028년'); await h.day('2028-3-1'); await tick(p); eq(await h.saved(), '2028.03'); eq(await h.mounted(), false); eq(await h.shown(), '2028.03'); });
await T('달: 숫자 202705 → 2027.05(점 자동), Enter = 저장', async (p) => { const h = H(p, 'month'); await h.cell(); await K(p, 'Enter'); await ty(p, '20275'); eq(await h.txt('i1'), '2027.05'); await K(p, 'Enter'); eq(await h.saved(), '2027.05'); eq(await h.log(), 'focus,live,save:2027.05,close,next'); });
await T('달: → 한 달 · ↓ 석 달(판 한 줄) · PgDn 한 해', async (p) => { const h = H(p, 'month'); await h.cell(); await K(p, 'Enter', 'ArrowRight'); eq((await h.val()).s, '2027-02'); await K(p, 'ArrowDown'); eq((await h.val()).s, '2027-05'); await K(p, 'PageDown'); eq((await h.val()).s, '2028-05'); eq(await h.title(), '2028년'); await K(p, 'PageUp', 'ArrowLeft'); eq((await h.val()).s, '2027-04'); });
await T('달: 판 머리 › 를 누른 뒤 Enter = 저장(해 넘기기로 먹지 않음) · 틀린 글 + 밖 누름 = 붙잡음', async (p) => { let h = H(p, 'month'); await h.cell(); await K(p, 'Enter', 'ArrowRight'); await h.click('#pn'); await tick(p); eq(await h.title(), '2028년'); eq(await h.focused(), 'i1'); await K(p, 'Enter'); eq(await h.saved(), '2027.02'); eq(await h.mounted(), false);
  await h.cell(); await K(p, 'Enter'); await ty(p, '20270'); await p.mouse.click(700, 20); await tick(p); eq(await h.mounted(), true); eq(await h.focused(), 'i1'); eq(await h.foot(), '!예: 2026.12 꼴로 적어 주세요'); eq(await h.saved(), '2027.02'); await K(p, 'Escape', 'Escape'); eq(await h.mounted(), false); eq(await h.saved(), '2027.02'); });
await T('달: [취소] · Esc 두 번 = 열기 전 값 / ✕ = 비움', async (p) => { const h = H(p, 'month'); await h.cell(); await K(p, 'Enter', 'ArrowRight'); await h.click('#pc'); await tick(p); eq(await h.saved(), '2027.01'); eq(await h.mounted(), false);
  await h.cell(); await K(p, 'Enter', 'ArrowRight', 'Escape'); eq(await h.nav(), true); await K(p, 'Escape'); eq(await h.saved(), '2027.01'); eq(await h.mounted(), false); await p.locator('#month .x').click(); await tick(p); eq(await h.saved(), ''); });
await T('달: 빈 칸에서 T = 이번 달', async (p) => { const h = H(p, 'month'); await p.locator('#month .x').click(); await tick(p); await h.cell(); await K(p, 'Enter'); await ty(p, 't'); const d = new Date(); eq((await h.val()).s, d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0')); });

// ── 시각 ──
await T('시각: Enter = 판 열기(시 · 분 목록, 분 단위 10)', async (p) => { const h = H(p, 'time'); await h.cell(); await K(p, 'Enter'); eq(await h.open(), true); eq(await h.mode(), 'time'); eq(await h.focused(), 't1'); eq(await h.txt('t1'), '14:30'); eq(await p.locator('#time-in #tm button').count(), 6); eq(await p.locator('#time-in #i1').isVisible(), false); });
await T('시각: 시 · 분을 눌러 고르고 Enter = 저장', async (p) => { const h = H(p, 'time'); await h.openByClick(); await tick(p); await h.click('#th button[data-h="16"]'); await h.click('#tm button[data-m="20"]'); await tick(p); eq((await h.val()).ts, '16:20'); eq((await h.val()).s, ''); eq(await h.saved(), '14:30'); await K(p, 'Enter'); eq(await h.saved(), '16:20'); eq(await h.shown(), '16:20'); });
await T('시각: 숫자 09 → 분으로 넘어감, 36 → 단위에 맞춰 09:40', async (p) => { const h = H(p, 'time'); await h.cell(); await K(p, 'Enter'); await ty(p, '09'); await K(p, 'Enter'); await ty(p, '36'); await K(p, 'Enter'); eq(await h.saved(), '09:40'); eq(await h.log().then((x) => x.split(',').slice(-3).join(',')), 'save:09:40,close,next'); });
await T('시각: 빈 칸에 숫자 0905 = 두 자리 뒤 쌍점 자동', async (p) => { const h = H(p, 'time'); await p.locator('#time .x').click(); await tick(p); await h.cell(); await K(p, 'Enter'); await ty(p, '0910'); eq(await h.txt('t1'), '09:10'); await K(p, 'Enter'); if (await h.mounted()) await K(p, 'Enter'); eq(await h.saved(), '09:10'); });
await T('시각: ↑↓ = 한 시간 · → 뒤 ↑↓ = 10분', async (p) => { const h = H(p, 'time'); await h.cell(); await K(p, 'Enter', 'ArrowUp'); eq((await h.val()).ts, '13:30'); await K(p, 'ArrowRight', 'ArrowDown'); eq((await h.val()).ts, '13:40'); });
await T('시각: 틀린 글인 채 Enter · 밖 누름 = 붙잡음 → Esc 두 번 = 열기 전 값', async (p) => { const h = H(p, 'time'); await h.cell(); await K(p, 'Enter', 'Control+a'); await ty(p, '2575'); await K(p, 'Enter'); eq(await h.mounted(), true); eq(await h.foot(), '!예: 14:30 꼴로 적어 주세요'); await p.mouse.click(700, 20); await tick(p); eq(await h.mounted(), true); eq(await h.focused(), 't1'); eq(await h.saved(), '14:30'); assert.match(await h.log(), /^focus(,hold)+$/); await K(p, 'Escape'); eq(await h.txt('t1'), '14:30'); await K(p, 'Escape'); eq(await h.mounted(), false); eq(await h.saved(), '14:30'); });
await T('시각: [취소] · Esc 두 번 = 열기 전 값 / ✕ = 비움', async (p) => { const h = H(p, 'time'); await h.cell(); await K(p, 'Enter', 'ArrowUp'); await h.click('#pc'); await tick(p); eq(await h.saved(), '14:30'); eq(await h.mounted(), false);
  await h.cell(); await K(p, 'Enter', 'ArrowUp', 'Escape'); eq(await h.nav(), true); await K(p, 'Escape'); eq(await h.saved(), '14:30'); eq(await h.mounted(), false); await p.locator('#time .x').click(); await tick(p); eq(await h.saved(), ''); });

await browser.close();
let bad = 0; for (const r of results) { console.log((r[0] ? 'ok   ' : 'FAIL ') + r[1]); if (!r[0]) { bad++; console.log('     ' + String(r[2] && r[2].message).split('\n').slice(0, 6).join('\n     ')); } }
console.log('\n시험 ' + results.length + '개 · 통과 ' + (results.length - bad) + ' · 실패 ' + bad + ' · ' + ((Date.now() - t0) / 1000).toFixed(1) + '초');
process.exit(bad ? 1 : 0);
