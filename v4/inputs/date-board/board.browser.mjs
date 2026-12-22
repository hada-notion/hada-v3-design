// 입력기 ④ 날짜 판 — 부품을 브라우저로 눌러 보는 시험. 돌리기: node v4/inputs/date-board/board.browser.mjs
// 작은 시험 쪽(keys/demo.html)을 열어 꼴마다 열기 · 고르기 · 숫자 치기 · 취소 · Esc · 틀린 글 붙잡기 · 짝 칸을 확인한다.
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
  await page.goto('http://v4.test/inputs/date-board/keys/demo.html'); await page.waitForFunction(() => window.READY);
  page.errs = errs; return page;
};
// 칸 · 그 안의 부품을 들여다보는 도우미
const H = (page, id) => {
  const R = '#' + id + ' hada-range ', inEl = (fn, arg) => page.evaluate(([i, f, a]) => { const el = document.querySelector('#' + i + ' hada-range'); return el ? new Function('el', 'a', 'return (' + f + ')(el, a)')(el, a) : null; }, [id, fn.toString(), arg]);
  return {
    pick: () => page.locator('#' + id + ' .dt').click(),                                                     // 한 번 누름 = 고름
    enter: async () => { await page.locator('#' + id + ' .dt').click(); await K(page, 'Enter'); },           // 고르고 Enter = 판
    open: () => inEl((el) => el.shadowRoot.getElementById('pop').getBoundingClientRect().height > 100),
    val: () => inEl((el) => el.value), txt: (f) => inEl((el, f) => el.shadowRoot.getElementById(f).value, f),
    mode: () => inEl((el) => { const sr = el.shadowRoot; return sr.getElementById('tp').classList.contains('on') ? 'time' : sr.getElementById('pd').classList.contains('mg') ? 'month' : 'day'; }),
    title: () => inEl((el) => el.shadowRoot.getElementById('pt').textContent),
    focused: () => inEl((el) => { const a = el.shadowRoot.activeElement; return a ? a.id : ''; }),
    foot: () => inEl((el) => { const p = el.shadowRoot.getElementById('pi'); return (p.classList.contains('er') ? '!' : '') + p.textContent; }),
    marks: (c) => inEl((el, c) => [...el.shadowRoot.querySelectorAll('#pd .' + c)].map((b) => b.dataset.k).join(), c),
    click: (sel, opt) => page.locator(R + sel).click(opt), day: (k, opt) => page.locator(R + '#pd button[data-k="' + k + '"]').click(opt), loc: (sel) => page.locator(R + sel),
    log: () => page.evaluate((i) => window.LOG[i].map((f) => f.t + (f.t === 'save' ? ':' + f.v : '')).join(','), id), saved: () => page.evaluate((i) => window.SAVED[i], id),
    shown: () => page.evaluate((i) => document.querySelector('#' + i + ' .dt').innerText.replace(/\s+/g, ' '), id), sel: () => page.evaluate((i) => window.INP[i].view().mode, id),
  };
};
const tick = (page) => page.waitForTimeout(30), out = async (page) => { await page.mouse.click(700, 20); await tick(page); };
const T = async (name, fn) => { if (process.env.ONLY && !name.includes(process.env.ONLY)) return; const page = await fresh(); try { await fn(page); assert.deepEqual(page.errs, [], '쪽 오류'); results.push([true, name]); } catch (e) { results.push([false, name, e]); } await page.close(); };
const K = async (page, ...keys) => { for (const k of keys) { await page.keyboard.press(k); await tick(page); } };   // 키마다 한 박자(부품이 초점을 다음 박자에 잡음)
const eq = assert.equal, V = (s, ts, e, te) => ({ s, ts: ts || '', e: e || '', te: te || '' });
const ty = async (page, t) => { await page.keyboard.type(t); await tick(page); };

// ── 날짜 ──
await T('날짜: Enter = 판 열기 — 위 칸은 그대로 보이고, 판 맨 위 줄이 입력 칸', async (p) => { const h = H(p, 'date'); await h.enter(); eq(await h.open(), true); eq(await h.mode(), 'day'); eq(await h.title(), '2027년 1월'); eq(await h.focused(), 'i1'); eq(await h.txt('i1'), '2027.01.04'); eq(await h.shown(), '2027.01.04 (월)'); eq(await h.foot(), '');
  const box = await p.locator('#date .dt').boundingBox(), i = await h.loc('.ig').boundingBox(), cal = await h.loc('#cp').boundingBox(); assert.ok(i.y >= box.y + box.height && cal.y >= i.y + i.height, JSON.stringify([box, i, cal])); });
await T('날짜: 한 번 누름 = 고름, 한 번 더 = 판 · 판에서 날을 누름 = 저장 + 닫힘(칸은 고른 채)', async (p) => { const h = H(p, 'date'); await h.pick(); eq(await h.open(), null); eq(await h.sel(), 'sel'); await h.pick(); eq(await h.open(), true); await h.day('2027-1-11'); await tick(p); eq(await h.saved(), '2027.01.11'); eq(await h.open(), null); eq(await h.sel(), 'sel'); eq(await h.shown(), '2027.01.11 (월)'); eq(await h.log(), 'save:2027.01.11,enter'); });
await T('날짜: 열린 칸을 다시 눌러도 판 · 치던 글 그대로', async (p) => { const h = H(p, 'date'); await h.enter(); await ty(p, '20270120'); await h.pick(); await tick(p); eq(await h.open(), true); eq(await h.focused(), 'i1'); await K(p, 'Enter'); eq(await h.saved(), '2027.01.20'); });
await T('날짜: 고른 채 숫자를 침 = 판이 열리고 입력 줄에 이어서 들어감 · 틀리면 붙잡음', async (p) => { const h = H(p, 'date'); await h.pick(); await ty(p, '2027'); eq(await h.open(), true); eq(await h.txt('i1'), '2027'); await K(p, 'Enter'); eq(await h.foot(), '!예: 2026.12.08 꼴로 적어 주세요'); eq(await h.saved(), '2027.01.04'); await ty(p, '0211'); eq(await h.foot(), ''); await K(p, 'Enter'); eq(await h.saved(), '2027.02.11'); eq(await h.shown(), '2027.02.11 (목)');
  await ty(p, '99'); await K(p, 'Escape'); eq(await h.shown(), '2027.02.11 (목)'); eq(await h.saved(), '2027.02.11'); });
await T('날짜: → 하루 · ↓ 한 주(위 칸도 따라감) · 판 머리 달 넘기기', async (p) => { const h = H(p, 'date'); await h.enter(); await K(p, 'ArrowRight'); assert.deepEqual(await h.val(), V('2027-01-05')); eq(await h.shown(), '2027.01.05 (화)'); await K(p, 'ArrowDown'); assert.deepEqual(await h.val(), V('2027-01-12')); await h.click('#pn'); eq(await h.title(), '2027년 2월'); await h.click('#pp'); await h.click('#pp'); eq(await h.title(), '2026년 12월'); await h.day('2026-12-24'); await tick(p); eq(await h.saved(), '2026.12.24'); });
await T('날짜: Esc · [취소] = 판을 닫고 열기 전 값(칸은 고른 채), 한 번 더 Esc = 고름 풀림', async (p) => { const h = H(p, 'date'); await h.enter(); await K(p, 'ArrowRight', 'Escape'); eq(await h.open(), null); eq(await h.sel(), 'sel'); eq(await h.shown(), '2027.01.04 (월)'); eq(await h.log(), 'cancel'); await K(p, 'Escape'); eq(await h.sel(), ''); eq(await h.log(), 'cancel,drop');
  await h.enter(); await K(p, 'ArrowRight', 'ArrowRight'); await h.click('#pc'); await tick(p); eq(await h.open(), null); eq(await h.saved(), '2027.01.04'); eq(await h.shown(), '2027.01.04 (월)'); });
await T('날짜: 고른 채 Delete = 비움 · 빈 칸의 자리글', async (p) => { const h = H(p, 'date'); await h.pick(); await K(p, 'Delete'); eq(await h.saved(), ''); eq(await h.shown(), '비어 있음'); await K(p, 'Enter'); eq(await h.loc('#i1').getAttribute('placeholder'), '날짜 입력 · 20270104'); });
await T('날짜: 판 밖을 누름 = 저장 + 닫힘 + 고름 풀림', async (p) => { const h = H(p, 'date'); await h.enter(); await K(p, 'ArrowRight'); await out(p); eq(await h.saved(), '2027.01.05'); eq(await h.open(), null); eq(await h.sel(), ''); eq(await h.log(), 'save:2027.01.05,drop'); });
await T('날짜: Tab · Shift+Tab = 저장하고 옆 칸으로', async (p) => { const h = H(p, 'date'); await h.enter(); await K(p, 'ArrowRight', 'Tab'); eq(await h.log(), 'save:2027.01.05,next'); await h.enter(); await K(p, 'Shift+Tab'); eq(await h.log(), 'save:2027.01.05,next,prev'); });
await T('날짜: 판 머리 ‹ › 를 눌러도 초점은 입력 칸 — Enter = 저장, Space 는 달을 넘기지 않음', async (p) => { const h = H(p, 'date'); await h.enter(); await K(p, 'ArrowRight'); await h.click('#pn'); eq(await h.focused(), 'i1'); await K(p, 'Space'); eq(await h.title(), '2027년 2월'); await K(p, 'Enter'); eq(await h.saved(), '2027.01.05'); eq(await h.open(), null); });
await T('날짜: 틀린 글인 채 Enter · Tab · 밖 누름 = 닫지 않고 붙잡음(오류 글 · 초점) → Esc 로만 버림', async (p) => { const h = H(p, 'date'); await h.enter(); await ty(p, '20271340'); for (const go of [() => K(p, 'Enter'), () => K(p, 'Tab'), () => out(p), () => out(p)]) { await go(); eq(await h.open(), true); eq(await h.focused(), 'i1'); eq(await h.txt('i1'), '20271340'); eq(await h.foot(), '!없는 날짜·시각이에요'); eq(await h.saved(), '2027.01.04'); }
  assert.match(await h.log(), /^hold(,hold)+$/); await K(p, 'Escape'); eq(await h.open(), null); eq(await h.shown(), '2027.01.04 (월)'); });
await T('날짜: 붙잡힌 뒤 고쳐 치고 밖을 누름 = 저장 · 판에서 날을 누름 = 누른 날로 저장', async (p) => { const h = H(p, 'date'); await h.enter(); await ty(p, '2027'); await out(p); eq((await h.foot())[0], '!'); await ty(p, '0120'); eq(await h.foot(), ''); await out(p); eq(await h.saved(), '2027.01.20');
  await h.enter(); await ty(p, '20271340'); await K(p, 'Enter'); await h.day('2027-1-11'); await tick(p); eq(await h.saved(), '2027.01.11'); eq(await h.open(), null); });
await T('아래쪽 칸: 판이 위로 열림', async (p) => { const h = H(p, 'low'); await p.setViewportSize({ width: 900, height: 760 }); await p.locator('#low').scrollIntoViewIfNeeded(); await h.enter(); const a = await h.loc('#pop').boundingBox(), b = await p.locator('#low .dt').boundingBox(); assert.ok(a.y + a.height <= b.y + 1, JSON.stringify([a, b])); });

// ── 날짜 + 시각 ──
await T('날짜+시각: 입력 줄은 날짜 | 시각 — 날을 눌러도 판이 남고, 시각 칸으로 가면 시 · 분 목록', async (p) => { const h = H(p, 'datetime'); await h.enter(); const a = await h.loc('.ig').nth(0).boundingBox(), b = await h.loc('.ig').nth(1).boundingBox(); eq(a.y, b.y); await h.day('2027-1-12'); await tick(p); eq(await h.open(), true); eq(await h.focused(), 'i1'); eq(await h.saved(), '2027.01.04 14:30'); eq(await h.shown(), '2027.01.12 14:30 (화)'); await K(p, 'Tab'); eq(await h.focused(), 't1'); eq(await h.mode(), 'time');
  await h.click('#th button[data-h="16"]'); await h.click('#tm button[data-m="5"]'); await tick(p); assert.deepEqual(await h.val(), V('2027-01-12', '16:05')); await K(p, 'Enter'); eq(await h.saved(), '2027.01.12 16:05'); });
await T('날짜+시각: 날짜 칸 Enter = 시각 칸으로(저장 없음) → 시 Enter → 분 Enter = 저장', async (p) => { const h = H(p, 'datetime'); await h.enter(); await ty(p, '20270115'); await K(p, 'Enter'); eq(await h.focused(), 't1'); eq(await h.saved(), '2027.01.04 14:30'); assert.deepEqual(await h.val(), V('2027-01-15', '14:30')); await ty(p, '16'); await K(p, 'Enter'); await ty(p, '05'); await K(p, 'Enter'); eq(await h.saved(), '2027.01.15 16:05'); eq(await h.open(), null); });
await T('날짜+시각: 틀린 글 = 그 칸에 붙잡음, 고치면 넘어감 · 저장', async (p) => { const h = H(p, 'datetime'); await h.enter(); await ty(p, '20271340'); await K(p, 'Enter'); eq(await h.focused(), 'i1'); eq(await h.foot(), '!없는 날짜·시각이에요'); await K(p, 'Control+a'); await ty(p, '20270116'); await K(p, 'Enter'); eq(await h.focused(), 't1');
  await K(p, 'Control+a'); await ty(p, '2575'); await out(p); eq(await h.focused(), 't1'); eq(await h.foot(), '!예: 14:30 꼴로 적어 주세요'); await K(p, 'Control+a'); await ty(p, '0910'); await out(p); eq(await h.saved(), '2027.01.16 09:10'); });
await T('날짜+시각: 시각 칸 ↑↓ = 한 시간 · → 뒤에는 5분씩', async (p) => { const h = H(p, 'datetime'); await h.enter(); await K(p, 'Tab', 'ArrowDown'); eq((await h.val()).ts, '15:30'); await K(p, 'ArrowRight', 'ArrowUp'); eq((await h.val()).ts, '15:25'); });

// ── 기간 · 한 칸 ──
await T('기간: 판 안에 시작 · 종료 두 줄, 누름 = 시작 · Shift+누름 = 종료, [확인] = 저장', async (p) => { const h = H(p, 'range'); await h.enter(); eq(await h.txt('i1'), '2027.01.04'); eq(await h.txt('i2'), '2027.01.08'); eq(await h.foot(), '5일간'); const a = await h.loc('.ig').nth(0).boundingBox(), b = await h.loc('.ig').nth(1).boundingBox(); assert.ok(b.y >= a.y + a.height); await h.day('2027-1-5'); await h.day('2027-1-20', { modifiers: ['Shift'] }); await tick(p); assert.deepEqual(await h.val(), V('2027-01-05', '', '2027-01-20')); eq(await h.shown(), '2027.01.05-01.20'); eq(await h.foot(), '16일간'); eq(await h.saved(), '2027.01.04-01.08'); await h.click('#po'); await tick(p); eq(await h.saved(), '2027.01.05-01.20'); eq(await h.open(), null); });
await T('기간: 숫자로 시작 · Tab · 종료 · Enter = 저장 / 종료 칸에 있을 때 누름 = 종료', async (p) => { const h = H(p, 'range'); await h.pick(); await ty(p, '20270110'); await K(p, 'Tab'); eq(await h.focused(), 'i2'); await ty(p, '20270112'); await K(p, 'Enter'); eq(await h.saved(), '2027.01.10-01.12'); await K(p, 'Enter', 'Tab'); await h.day('2027-1-15'); await tick(p); assert.deepEqual(await h.val(), V('2027-01-10', '', '2027-01-15')); });
await T('기간: Shift+→ = 끝 날을 늘림 · 줄 끝 × = 그 줄만 비움', async (p) => { const h = H(p, 'range'); await h.enter(); await K(p, 'Shift+ArrowRight', 'Shift+ArrowRight'); assert.deepEqual(await h.val(), V('2027-01-04', '', '2027-01-10')); await h.click('#c2'); await tick(p); assert.deepEqual(await h.val(), V('2027-01-04')); eq(await h.open(), true); await out(p); eq(await h.saved(), '2027.01.04'); });
await T('기간: 틀린 글인 채 [확인] · 밖 누름 = 붙잡음, [취소] = 열기 전 값', async (p) => { const h = H(p, 'range'); await h.enter(); await K(p, 'Tab'); await ty(p, '20270140'); await h.click('#po'); await tick(p); eq(await h.focused(), 'i2'); eq(await h.foot(), '!없는 날짜·시각이에요'); await out(p); eq(await h.open(), true); await h.click('#pc'); await tick(p); eq(await h.open(), null); eq(await h.saved(), '2027.01.04-01.08'); });
await T('기간 + 시각: 줄마다 시각 칸 · Tab 차례 = 시작 → 시각 → 종료 → 시각', async (p) => { const h = H(p, 'span'); await h.enter(); await h.click('#pe'); await ty(p, '20270104'); await K(p, 'Tab'); eq(await h.focused(), 't1'); await ty(p, '0900'); await K(p, 'Tab'); eq(await h.focused(), 'i2'); await ty(p, '20270106'); await K(p, 'Tab'); eq(await h.focused(), 't2'); await ty(p, '1800'); await K(p, 'Enter'); if (await h.open()) await K(p, 'Enter'); assert.match(await h.saved(), /^2027\.01\.04 09:00-01\.06 18:00$/); });

await T('날짜 + 종료일: 처음은 한 줄(누르면 바로 저장) → [종료일 추가] = 두 줄 → × = 다시 한 줄', async (p) => { const h = H(p, 'one'); await h.enter(); eq(await h.loc('#i2').isVisible(), false); eq(await h.loc('.lb').first().isVisible(), false); eq(await h.shown(), '2027.01.04 (월)'); await h.click('#pe'); eq(await h.focused(), 'i2'); eq(await h.loc('#pe').isVisible(), false); eq(await h.loc('.lb').first().isVisible(), true); await h.day('2027-1-8'); await tick(p); eq(await h.open(), true); eq(await h.shown(), '2027.01.04-01.08'); eq(await h.foot(), '5일간');
  await h.click('#c2'); await tick(p); eq(await h.loc('#i2').isVisible(), false); eq(await h.focused(), 'i1'); eq(await h.shown(), '2027.01.04 (월)'); await h.day('2027-1-11'); await tick(p); eq(await h.saved(), '2027.01.11'); eq(await h.open(), null); });
await T('날짜 + 종료일: 빈 칸에서 [종료일 추가] → 시작을 누르면 종료 줄로 · 종료 없이 Enter = 하루 · Shift+누름 = 바로 기간', async (p) => { const h = H(p, 'one'); await h.pick(); await K(p, 'Delete', 'Enter'); await h.click('#pe'); eq(await h.focused(), 'i1'); await h.day(await h.marks('t')); await tick(p); eq(await h.focused(), 'i2'); await K(p, 'Enter'); eq(await h.open(), null); assert.match(await h.saved(), /^\d{4}\.\d\d\.\d\d$/);
  await h.enter(); await ty(p, '20270104'); await K(p, 'ArrowRight'); await h.day('2027-1-9', { modifiers: ['Shift'] }); await tick(p); eq(await h.shown(), '2027.01.05-01.09'); await h.click('#po'); await tick(p); eq(await h.saved(), '2027.01.05-01.09'); });
await T('날짜 하나만인 칸: 종료일 추가가 없고 Shift+누름도 날짜 하나', async (p) => { const h = H(p, 'date'); await h.enter(); eq(await h.loc('#pe').count(), 0); await h.day('2027-1-9', { modifiers: ['Shift'] }); await tick(p); eq(await h.saved(), '2027.01.09'); });

// ── 짝 칸 ──
await T('기간 · 따로: 시작 칸을 열면 시작 · 종료 두 줄(종료는 값만)과 사이가 보이고, 종료보다 뒤는 못 고름', async (p) => { const h = H(p, 'from'); await h.enter(); eq(await h.foot(), '117일간'); eq(await h.loc('.ig').allInnerTexts().then((x) => x.map((t) => t.replace(/\s+/g, ' ').trim()).join(' | ')), '시작 (월) | 종료 2027.02.26 (금)'); for (let i = 0; i < 3; i++) await h.click('#pn'); eq(await h.marks('mt'), '2027-2-26'); eq(await h.loc('#pd button[data-k="2027-2-27"]').isDisabled(), true); await ty(p, '20270301'); await K(p, 'Enter'); eq(await h.foot(), '!끝이 시작보다 앞입니다'); await K(p, 'Control+a'); await ty(p, '20270201'); await K(p, 'Enter'); eq(await h.saved(), '2027.02.01');
  const e = H(p, 'to'); await e.enter(); eq(await e.foot(), '26일간'); eq((await e.loc('#mv').innerText()), '2027.02.01'); assert.ok((await e.loc('#mt').boundingBox()).y < (await e.loc('#i1').boundingBox()).y, '시작이 늘 위'); eq(await e.marks('mt'), '2027-2-1'); await ty(p, '20270131'); await K(p, 'Enter'); eq(await e.foot(), '!끝이 시작보다 앞입니다'); });
await T('기간 · 따로: Tab = 넣고 종료 칸의 판으로 · Shift+Tab · 짝 줄 누름 = 돌아옴 · 틀린 글이면 안 넘어감 · 종료에서 Tab = 옆 칸', async (p) => { const h = H(p, 'from'), e = H(p, 'to'); await h.enter(); await ty(p, '2026'); await K(p, 'Tab'); eq((await h.foot())[0], '!'); eq(await e.open(), null); await K(p, 'Control+a'); await ty(p, '20261105'); await K(p, 'Tab');
  eq([await h.saved(), await h.open(), await h.sel(), await e.open(), await e.focused(), await e.txt('i1'), await e.loc('#mv').innerText()].join(), '2026.11.05,,,true,i1,2027.02.26,2026.11.05'); await ty(p, '20270301'); await K(p, 'Shift+Tab'); eq([await e.saved(), await h.open(), await h.focused()].join(), '2027.03.01,true,i1'); await h.click('#mt'); await tick(p); eq([await h.open(), await h.sel(), await e.open()].join(), ',,true'); await K(p, 'Tab'); eq((await e.log()).split(',').pop(), 'next'); eq(await e.open(), null); });
await T('일시 · 따로: 시각만 있으면 날짜 미정, 날짜가 정해지면 합쳐서 보임', async (p) => { const c = H(p, 'clock'), d = H(p, 'day'); await c.enter(); eq(await c.foot(), '날짜 미정 · 14:30'); await K(p, 'Escape'); await d.enter(); eq(await d.foot(), '날짜 미정 · 14:30'); await ty(p, '20270104'); await K(p, 'Enter'); eq(await d.saved(), '2027.01.04'); await c.enter(); eq(await c.foot(), '2027.01.04 (월) · 14:30'); await K(p, 'ArrowDown'); eq(await c.foot(), '2027.01.04 (월) · 15:30'); await K(p, 'Escape', 'Delete'); await d.enter(); eq(await d.foot(), '2027.01.04 (월) · 시각 미정'); });

// ── 달 ──
await T('달: 연도 머리 + 달 12개 · 달을 누름 = 저장 + 닫힘 · 해 넘기기', async (p) => { const h = H(p, 'month'); await h.enter(); eq(await h.mode(), 'month'); eq(await h.title(), '2027년'); eq(await h.txt('i1'), '2027.01'); eq(await h.loc('#pd button').count(), 12); await h.click('#pn'); await h.day('2028-3-1'); await tick(p); eq(await h.saved(), '2028.03'); eq(await h.open(), null); });
await T('달: 숫자 20275 → 2027.05(점 자동) · 틀린 글 = 붙잡음', async (p) => { const h = H(p, 'month'); await h.pick(); await ty(p, '20275'); eq(await h.txt('i1'), '2027.05'); await K(p, 'Enter'); eq(await h.saved(), '2027.05'); await K(p, 'Enter'); await ty(p, '20270'); await out(p); eq(await h.focused(), 'i1'); eq(await h.foot(), '!예: 2026.12 꼴로 적어 주세요'); });
await T('달: → 한 달 · ↓ 석 달(판 한 줄) · PgDn 한 해 · 빈 칸에서 T = 이번 달', async (p) => { const h = H(p, 'month'); await h.enter(); await K(p, 'ArrowRight'); eq((await h.val()).s, '2027-02'); await K(p, 'ArrowDown'); eq((await h.val()).s, '2027-05'); await K(p, 'PageDown'); eq((await h.val()).s, '2028-05'); eq(await h.title(), '2028년'); await K(p, 'PageUp', 'ArrowLeft'); eq((await h.val()).s, '2027-04'); await K(p, 'Escape', 'Delete', 'Enter', 't'); const d = new Date(); eq((await h.val()).s, d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0')); });

// ── 시각 ──
await T('시각: 시 · 분 목록(분 단위 10) · 눌러 고르고 Enter = 저장', async (p) => { const h = H(p, 'time'); await h.enter(); eq(await h.mode(), 'time'); eq(await h.focused(), 't1'); eq(await h.txt('t1'), '14:30'); eq(await h.loc('#tm button').count(), 6); eq(await h.loc('#i1').count(), 0); await h.click('#th button[data-h="16"]'); await h.click('#tm button[data-m="20"]'); await tick(p); assert.deepEqual(await h.val(), V('', '16:20')); eq(await h.saved(), '14:30'); await K(p, 'Enter'); eq(await h.saved(), '16:20'); });
await T('시각: 고른 채 0936 을 침 → 쌍점 자동 · 단위에 맞춰 09:40', async (p) => { const h = H(p, 'time'); await h.pick(); await ty(p, '0936'); eq(await h.txt('t1'), '09:36'); await K(p, 'Enter'); if (await h.open()) await K(p, 'Enter'); eq(await h.saved(), '09:40'); });
await T('시각: ↑↓ = 한 시간 · → 뒤 ↑↓ = 10분 · 틀린 글 = 붙잡음 → Esc = 열기 전 값', async (p) => { const h = H(p, 'time'); await h.enter(); await K(p, 'ArrowUp'); eq((await h.val()).ts, '13:30'); await K(p, 'ArrowRight', 'ArrowDown'); eq((await h.val()).ts, '13:40'); await K(p, 'Control+a'); await ty(p, '2575'); await K(p, 'Enter'); eq(await h.foot(), '!예: 14:30 꼴로 적어 주세요'); await out(p); eq(await h.focused(), 't1'); await K(p, 'Escape'); eq(await h.open(), null); eq(await h.shown(), '14:30'); });

await browser.close();
let bad = 0; for (const r of results) { console.log((r[0] ? 'ok   ' : 'FAIL ') + r[1]); if (!r[0]) { bad++; console.log('     ' + String(r[2] && r[2].message).split('\n').slice(0, 6).join('\n     ')); } }
console.log('\n시험 ' + results.length + '개 · 통과 ' + (results.length - bad) + ' · 실패 ' + bad + ' · ' + ((Date.now() - t0) / 1000).toFixed(1) + '초');
process.exit(bad ? 1 : 0);
