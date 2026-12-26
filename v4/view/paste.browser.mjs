// 표에 바로 붙여넣기 · 저장 안 된 줄(paste/ · view/unsaved.mjs)을 학생 목록 명세에 붙여 브라우저로 눌러 보는 시험 — 서버를 부르지 않는다(SRV.call 을 바꿔 끼움). 돌리기: node v4/view/paste.browser.mjs   (캡처도 남기려면 SHOTS=<폴더>)
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const HTML = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><link rel="stylesheet" href="/v4/values/values.css"><style>html,body{height:100%;margin:0}#set{position:fixed;inset:0}</style></head><body><div id="set"></div><script type="module">
import { SRV } from "/v4/server/server.js"; import { viewSet } from "/v4/view/set.js"; import { toast } from "/v4/frame/toast.js"; import { screenOf } from "/v4/menus/index.js"; const studentList = screenOf((await (await fetch("/v4/menus/menu-spec.sample.json")).json()).flatMap((g) => g.menus).map((m) => { delete m.sort; m.tabs.forEach((t) => delete t.show); return m; }).find((m) => m.key === "학생/학생 목록"), "학생", { all: false, at: () => null, twinOf: () => undefined, icon: () => "" }); import { BRANCH } from "/v4/server/branch.js";
window.hadaMe = { branches: [{ id: "b1", name: "예시 1관" }, { id: "b2", name: "예시 2관" }] };
const F = window.F = { DB: {}, OUT: new Set(), sent: [], notes: [], how: null, wait: 5, away: [], live: 0, top: 0, spec: studentList }; let made = 0;
const NM = { sc1: "하다중학교", sc2: "하다고등학교" }, COL = { "이름": "name", "생년월일": "birth", "문의일": "inquired_at", "학생번호": "phone", "학교id": "school_id", "성별": "gender", "주소": "address", "문의경로": "inquiry_source", "보류": "hold", "생년추정": "birth_estimated" };
[["예시 하나", 1], ["예시 둘", 2]].forEach((x) => { F.DB["s" + ++made] = { name: x[0], phone: "010-0000-000" + x[1], birth: "2013-05-0" + x[1] }; });
const row = (id) => { const d = F.DB[id], g = {}, C = { "학생id": { v: id }, "상태": { v: "신규문의" }, "학교": { v: NM[d.school_id] || null }, "보호자관계": { v: g.relation || null }, "보호자이름": { v: g.name || null }, "보호자번호": { v: g.phone || null } }; Object.keys(COL).forEach((k) => { C[k] = { v: d[COL[k]] || (/^(보류|생년추정)$/.test(k) ? "false" : null), src: { t: "students", id, c: COL[k] } }; }); return { row: id, cells: C }; };
const put = (q) => ({ ok: true, made: q.items.map((x) => { const id = "s" + ++made; F.DB[id] = Object.assign({}, x.values); return { t: x.t, id }; }) });
const ans = (q) => {
  if (q.op === "slice") return { ok: true, rows: q.name === "학생목록" ? Object.keys(F.DB).filter((id) => !F.OUT.has(id) && (!q.eq || q.eq["학생id"].includes(id))).map(row)
    : q.name === "학교목록" ? Object.keys(NM).map((id) => ({ row: id, cells: { "이름": { v: NM[id] }, "학교구분": { v: "중등" }, "사용": { v: "true" } } }))
    : [["gender", "남학생"], ["gender", "여학생"], ["inquiry_source", "소개"]].map((v, i) => ({ row: "o" + i, cells: { "목록": { v: v[0] }, "값": { v: v[1] }, "순서": { v: String(i) }, "색": { v: "파랑" }, "사용": { v: "true" } } })) };
  if (q.op === "findSame") return F.off ? null : { ok: true, found: q.qs.map((p) => ({ q: p, rows: F.away.filter((x) => x.p === p).map((x) => ({ name: x.name, linked: false, branches: ["예시 2관"] })) })) };
  if (q.op === "create") { if (q.items.length > 10) return { ok: false, why: "생성할 줄 목록(1~10개)" }; const f = F.how && q.items.map((x) => F.how[x.values.name]).find(Boolean); if (f === "lost") { put(q); return null; } if (f === "net") return null; if (f) return { ok: false, why: f }; return put(q); }
  if (q.op === "trashPreview") return { ok: true, rows: [] };
  if (q.op === "trash") { q.items.forEach((x) => F.OUT.add(x.id)); return { ok: true }; }
  if (q.op === "restore") { q.items.forEach((x) => F.OUT.delete(x.id)); return { ok: true }; }
  if (q.op === "edits") { if (q.items.length > 20) return { ok: false, why: "많음" }; if (F.how && q.items.some((x) => F.how[x.value])) return { ok: false, why: F.how[q.items.find((x) => F.how[x.value]).value] }; q.items.forEach((x) => { F.DB[x.src.id][x.src.c] = x.value; }); return { ok: true, results: [] }; } };
SRV.call = (q) => { F.sent.push(JSON.parse(JSON.stringify(q))); if (q.op === "create") F.top = Math.max(F.top, ++F.live); return new Promise((ok) => setTimeout(ok, F.wait)).then(() => { if (q.op === "create") F.live--; const r = ans(q); if (!r) throw new Error("끊김"); return r; }); };
F.BR = BRANCH; F.SRV = SRV; F.boot = () => { const set = viewSet(document.getElementById("set"), studentList, { hist() {}, sign: () => ({ place: "예시 1관", name: "예시 사용자" }), notice: (m, u, l) => { const k = l && l.text(); F.notes.push([m, k].filter(Boolean).join(' · ')); return toast(m, u, l); }, go: () => {} }); set.show({}); set.menu.ready(0).then(() => { document.querySelector(".pl-c.cut").click(); F.tbl = () => set.menu.table(0); F.set = set; }); }; F.boot();
</script></body></html>`;
const server = http.createServer(async (q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/try') { r.writeHead(200, { 'content-type': MIME['.html'] }); r.end(HTML); return; }
  try { const f = path.join(ROOT, u); if (!f.startsWith(ROOT)) throw 0; const b = await readFile(f); r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); }
  catch (e) { r.writeHead(404); r.end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = 'http://127.0.0.1:' + server.address().port, URL0 = base + '/try', SHOTS = process.env.SHOTS || '';
const browser = await chromium.launch(), ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });   /* 클립보드 권한을 주지 않음 */
const page = await ctx.newPage(), errs = []; page.on('pageerror', (e) => { errs.push(String(e)); console.log('  쪽 오류 ' + e); });

page.setDefaultTimeout(5000);
let pass = 0, fail = 0; const bad = [];
const eq = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((what || '값') + ': ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b)); };
const same = (a, b) => eq(Object.entries(a).sort(), Object.entries(b).sort());
const yes = (v, what) => { if (!v) throw new Error(what + ' 가 아님'); };
async function t(name, fn) {
  if (process.env.ONLY && !name.includes(process.env.ONLY)) return;
  await page.goto('about:blank'); await page.goto(URL0); await page.waitForFunction(() => window.F && F.tbl); await page.waitForSelector('.tb-row'); await bar(); eq([await mode(), await held()], ['read', 0], '새로 들어가면 읽기 모드');
  try { await fn(); pass++; console.log('  통과  ' + name); } catch (e) { fail++; bad.push(name); if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'fail-' + fail + '.png') }); console.log('  실패  ' + name + '\n        ' + String(e.message).split('\n')[0]); }
}
const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'tpaste-' + n + '.png') }); };
const M = '[data-part="메뉴 페이지"] ', wait = (ms = 150) => page.waitForTimeout(ms), key = (k) => page.keyboard.press(k);
const sent = (op) => page.evaluate((op) => F.sent.filter((q) => q.op === op), op), clear = () => page.evaluate(() => { F.sent.length = 0; }), how = (h) => page.evaluate((h) => { F.how = h; }, h);
const names = () => page.evaluate(() => F.tbl().state().rows.map((r) => F.spec.rowTitle(r))), note = () => page.evaluate(() => F.notes.at(-1) || '없음');
const ph = (n) => '010-0000-000' + n, bare = (n) => '1000000' + '00' + n, packs = async () => (await sent('create')).map((q) => q.items.map((x) => x.values.name)), made = async () => (await packs()).flat(), kid = (q) => q.items[0].values;
/* 밖(엑셀 등)에서 복사한 것: 다른 글 칸에서 글만 복사해 둠 */
const outside = async (x) => { await page.evaluate((x) => { const e = document.createElement('textarea'); e.id = 'out'; e.value = x; document.body.appendChild(e); e.focus(); e.select(); }, x); await key('Control+c'); await page.evaluate(() => { document.getElementById('out').remove(); }); };
const pick = (row, col = '이름') => page.evaluate(([row, col]) => { const T = F.tbl(); T.send({ type: 'pressOut' }); T.send({ type: 'pick', row: T.state().rows[row], col }); T.focus(); }, [row, col]);
const drop = async (rows, ms = 200) => { await outside(rows.map((r) => r.join('\t')).join('\n')); await key('Control+v'); await wait(ms); };
const asks = () => page.locator('.ak-t').innerText(), asked = () => page.locator('.ak').count(), press = async (text, ms = 300) => { await page.locator('.ak-w .ak-b', { hasText: text }).click(); await wait(ms); };
const cell = (ri, col) => page.evaluate((col) => F.tbl().state().order.indexOf(col), col).then((ci) => page.locator(M + '.tb-row[data-ri="' + ri + '"] [data-ci="' + ci + '"]'));
const reds = () => page.locator(M + '.cl-bad').count(), whyOn = () => page.locator(M + '.cl-bad .in-t-err').allInnerTexts(), tip = async () => (await note()).split(' · ');
const undo = async () => { await key('Control+z'); await wait(300); };

/* 편집 모드 한 곳(대표 261227): 표 · 보조창 · 개별 페이지가 같은 모드이고 단추는 화면 하단 바(frame/bottombar.js)에만 있다.
   이 시험 쪽(/try)은 틀 없이 묶음만 여는 쪽이라 하단 바가 없다 — 틀(app.js)이 하는 그대로(하단 바를 그리고 · 단추를 받아 MODE 를 바꾸고 · <html data-mode>를 적음) 본문 아래에 붙여 그 단추로 모드를 바꾼다 */
const bar = () => page.evaluate(async () => {
  const [{ MODE }, { bottombar, bottombarCss }, { style }, { askCss }] = await Promise.all([import('/v4/info/mode.mjs'), import('/v4/frame/bottombar.js'), import('/v4/core/dom.js'), import('/v4/core/ask.js')]);
  style(askCss); style(bottombarCss); const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:0;right:0;bottom:0'; document.body.appendChild(box); document.getElementById('set').style.bottom = 'var(--크기-48)';
  const paint = () => { document.documentElement.dataset.mode = MODE.on() ? 'edit' : 'read'; box.innerHTML = bottombar([], { on: MODE.on(), n: MODE.count() }); }; paint(); MODE.watch(paint);
  document.addEventListener('mousedown', (e) => { if (e.target.closest && e.target.closest('[data-bb]')) e.preventDefault(); });
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-bb]'); if (!b) return; if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); setTimeout(() => { const k = b.dataset.bb; if (k === 'edit') MODE.set(true); else if (k === 'cancel') MODE.cancel(); else MODE.save(); }, 0); });
  F.MODE = MODE;
});
const bb = (k) => page.locator('.bb [data-bb="' + k + '"]');
const mode = () => page.evaluate(() => (F.MODE.on() ? 'edit' : 'read'));   /* 지금 모드 */
const held = () => page.evaluate(() => F.MODE.count());   /* 모아 둔 값 수 */
const editOn = async () => { if ((await mode()) === 'read') { await bb('edit').click(); await wait(); } eq([await mode(), await bb('edit').count(), await bb('save').count()], ['edit', 0, 1], '편집 모드'); };
const save = async () => { await bb('save').click(); await page.waitForFunction(() => !F.MODE.on()); await wait(); eq(await bb('edit').count(), 1, '저장 뒤 읽기 모드'); };   /* 「저장」(모아 둔 값이 없으면 「완료」) */
const cancel = async () => { await bb('cancel').click(); await wait(); eq([await mode(), await bb('edit').count()], ['read', 1], '취소 뒤 읽기 모드'); };   /* 「취소」는 모아 둔 값이 있을 때만 있음 */
const DB = (id, k) => page.evaluate(([id, k]) => F.DB[id][k] || '', [id, k]), idOf = (name) => page.evaluate((n) => Object.keys(F.DB).find((id) => F.DB[id].name === n), name);
const shown = async (ri, col) => (await (await cell(ri, col)).innerText()).trim();
console.log('표에 바로 붙여넣기 + 가짜 창구');

await t('빈 표 · 고른 칸 없음: 첫 보이는 열부터 새 줄 · 묻기 전에는 보내지 않음 · 취소하면 그대로', async () => {
  await page.evaluate(() => { F.DB = {}; F.set.destroy(); document.getElementById('set').innerHTML = ''; }); await page.evaluate(() => F.boot()); await wait(300); eq((await names()).length, 0); await clear();
  await drop([['예시 하나', '', '2013.05.01'], ['예시 둘', '', '']]); eq(await asks(), '2명 새로 추가할까요?'); eq((await page.evaluate(() => F.sent.length)), 0); await key('Escape'); await wait(); eq((await names()).length, 0);
  await drop([['예시 하나', '', '2013.05.01'], ['예시 둘', '', '']]); await key('Enter'); await wait(300); eq(await names(), ['예시 하나', '예시 둘']); eq(await made(), ['예시 하나', '예시 둘']); eq(await note(), '2명 추가');
});
await t('머리글까지 복사: 열 이름으로 맞춤 · 고른 칸과 상관없이 새 줄 · 값 다듬기 · 뺀 열 알림 · 목록 다시 읽기는 끝에 한 번 · Ctrl+Z 한 번 · Ctrl+Y', async () => {
  await pick(0, '주소'); await clear(); await drop([['성명', '생일', '학생 휴대폰', '학교명', '성별', '보호자 연락처', '비고'], ['예시 셋', '2012-3-4', bare(3), '하다중학교', '여학생', ph(4), '가'], ['예시 넷', '20120304', '', '', '', '', '']]);
  eq(await asks(), '2명 새로 추가할까요?'); yes((await page.locator('.ak-l').innerText()).includes('비고'), '뺀 열을 물음에도'); await shot('1-ask'); await press('추가');
  eq((await sent('create')).map((q) => q.items), [[{ t: 'students', values: { branch_id: 'b1', name: '예시 셋', birth: '2012-03-04', phone: ph(3) } }, { t: 'students', values: { branch_id: 'b1', name: '예시 넷', birth: '2012-03-04' } }]]);
  eq((await sent('slice')).filter((q) => q.name === '학생목록').length <= 2, true); eq(await note(), '2명 추가 · 고르는 칸이라 뺀 값 2개 · 넣지 않은 열: 보호자 연락처, 비고'); await shot('2-done'); eq(await names(), ['예시 하나', '예시 둘', '예시 셋', '예시 넷']);
  await undo(); eq(await names(), ['예시 하나', '예시 둘']); eq((await sent('trash')).map((q) => q.items.length), [2]); await key('Control+y'); await wait(300); eq((await names()).length, 4);
});
await t('넘친 줄: 겹친 줄은 고치고 넘친 줄은 물은 뒤 맨 아래에 · 되돌리기 한 번에 둘 다', async () => {
  await editOn(); await clear(); await pick(1, '주소'); await drop([['가 주소'], ['나 주소']]); eq(await asks(), '1명 새로 추가할까요?'); await press('추가'); eq(await made(), [], '이름이 없으면 보내지 않음'); eq((await names()).length, 3); eq(await tip(), ['1칸 고침', '고칠 칸 1개']);
  eq([await shown(1, '주소'), await DB('s2', 'address'), await held(), (await sent('edits')).length], ['가 주소', '', 1, 0], '겹친 칸은 모아 둠 — 저장 전에는 안 감');
  await undo(); eq((await names()).length, 2); eq([await shown(1, '주소'), await held()], ['', 0], '되돌리면 모아 둔 값도 빠짐'); await key('Control+y'); await wait(300); eq([(await names()).length, await held()], [3, 1]);
  await save(); eq([await DB('s2', 'address'), (await sent('edits')).length, (await names()).length], ['가 주소', 1, 3], '저장하면 감');
});
await t('이름이 바뀌는 자리: [새로 추가] · [이 자리에 덮어쓰기] · 취소', async () => {
  const L = [['예시 셋'], ['예시 넷'], ['예시 다섯']], go = async () => { await pick(0); await drop(L); eq(await asks(), '2명의 학생 이름이 바뀝니다'); }; await editOn(); await go(); await shot('3-clash'); await press('취소'); eq(await names(), ['예시 하나', '예시 둘']);
  await go(); await press('덮어쓰기'); eq(await asked(), 0, '한 번만 물음'); eq(await names(), ['예시 셋', '예시 넷', '예시 다섯']); eq(await note(), '1명 추가 · 2칸 고침'); eq([await DB('s1', 'name'), await DB('s2', 'name'), await held()], ['예시 하나', '예시 둘', 2], '덮어쓴 이름은 모아 둠'); await undo(); eq(await names(), ['예시 하나', '예시 둘']); eq([await DB('s1', 'name'), await held()], ['예시 하나', 0]);
  await go(); await press('새로 추가'); eq(await names(), ['예시 하나', '예시 둘', '예시 셋', '예시 넷', '예시 다섯']);
});
await t('읽기 모드: 이미 있는 줄은 지워도 · 붙여 넣어도 안 바뀜(서버로 안 감) — 편집을 누른 뒤에만', async () => {
  await clear(); await pick(0, '학생번호'); await key('Delete'); await wait(); eq([await shown(0, '학생번호'), await DB('s1', 'phone'), (await sent('edits')).length], [ph(1), ph(1), 0], '지우기');
  await pick(1, '주소'); await drop([['가 주소']]); eq([await shown(1, '주소'), await DB('s2', 'address'), (await sent('edits')).length, await reds()], ['', '', 0, 0], '붙여넣기');
  await pick(0, '생년월일'); await key('Control+c'); await pick(1, '생년월일'); await key('Control+v'); await wait(); eq([await shown(1, '생년월일'), await DB('s2', 'birth')], ['2013.05.02', '2013-05-02'], '우리 표에서 복사해 붙여넣기');
});
await t('틀린 값: 적힌 글 그대로 빨간 칸 · 고르면 까닭 · 맞는 칸은 저장 · 고치면 저장 · Esc = 원래 값 · Delete = 비움', async () => {
  const now = () => page.evaluate(() => [F.DB.s1.birth, F.DB.s2.birth, F.DB.s2.phone]); await clear();
  await editOn(); await pick(0, '생년월일'); await drop([['201206', '', '없는글'], ['2012.05.06', '', ph(5)]]); eq(await asked(), 0); eq(await reds(), 2); eq(await tip(), ['2칸 고침', '고칠 칸 2개']);
  eq([await now(), (await sent('edits')).length, await held(), await bb('save').innerText()], [['2013-05-01', '2013-05-02', ph(2)], 0, 2, '저장'], '맞는 칸은 모아 둠 — 저장 전에는 안 감'); eq([(await (await cell(1, '생년월일')).innerText()).trim(), (await (await cell(1, '학생번호')).innerText()).trim()], ['2012.05.06', ph(5)], '보이는 값은 바뀜');
  await pick(0, '생년월일'); await wait(); eq((await (await cell(0, '생년월일')).innerText()).startsWith('201206'), true); eq((await whyOn()).length, 1, '까닭'); await shot('4-red'); await key('Escape'); await wait(); eq((await (await cell(0, '생년월일')).innerText()).trim(), '2013.05.01'); eq(await reds(), 1, 'Esc');
  await pick(0, '학생번호'); await wait(); await key('Delete'); await wait(); eq(await reds(), 0, '비움'); eq((await (await cell(0, '학생번호')).innerText()).trim(), ''); await undo(); eq(await reds(), 1, '되돌림'); await pick(0, '학생번호'); await page.keyboard.type(ph(7)); await key('Enter'); await wait(); eq(await reds(), 0); eq([await DB('s1', 'phone'), await held()], [ph(1), 3], '고친 값도 모아 둠');
  await save(); eq([await now(), await DB('s1', 'phone'), (await sent('edits')).map((q) => q.items.length)], [['2013-05-01', '2012-05-06', ph(5)], ph(7), [3]], '저장 = 한 번에 감'); eq([(await (await cell(0, '학생번호')).innerText()).trim(), await reds()], [ph(7), 0]);
});
await t('붙은 틀린 칸의 선은 한 줄: 위아래 · 왼오른 칸의 테두리가 1px 겹침', async () => {
  await editOn(); await pick(0, '생년월일'); await drop([['201206', '010'], ['120302', '0101']]); await pick(1, '이름'); await wait(); const at = async (r, c) => (await cell(r, c)).locator('.cl-bad').boundingBox();
  const b = await Promise.all([[0, '생년월일'], [1, '생년월일']].map((x) => at(...x))), next = await page.evaluate(() => { const s = F.tbl().state().order; return s[s.indexOf('생년월일') + 1]; }), r = await at(0, next);
  eq(b[0].y + b[0].height - b[1].y, 1, '위아래'); eq(b[0].x + b[0].width - r.x, 1, '왼오른'); await shot('6-line');
});
await t('보조창의 빨간 칸: 편집 모드의 값 지우기 × = 틀린 값 비움', async () => {
  await pick(0, '생년월일'); if (!(await page.locator('.as .if-r').count())) await key('Alt+]'); await wait(); const r = page.locator('.as .if-r', { hasText: '생년월일' }); await r.hover(); yes(!(await r.locator('.if-x').isVisible()), '읽기 모드에는 × 없음');
  await editOn(); await pick(0, '생년월일'); await drop([['120520']]); eq(await reds(), 1); eq(await r.locator('.if-est.bad').innerText(), '120520');
  await r.hover(); await r.locator('.if-x').click(); await wait(300);
  eq(await reds(), 0); eq(await page.locator('.if-est.bad').count(), 0); eq(await DB('s1', 'birth'), '2013-05-01', '저장 전에는 안 감'); await save(); eq(await DB('s1', 'birth'), '', '저장하면 비워짐'); eq(await reds(), 0);
});
await t('이름 빈 새 줄: 빨간 이름 칸으로 남고 보내지 않음 · 이름을 적으면 그때 추가 · 저장 안 된 줄은 우클릭 삭제(서버 안 감) · 떠날 때 남은 수', async () => {
  await drop([['이름', '생년월일', '주소'], ['', '2012.06.01', '가 주소'], ['', '201206', ''], ['예시 셋', '2012.02.02', '']]); await press('추가'); eq(await made(), ['예시 셋']); eq(await tip(), ['1명 추가', '고칠 칸 3개']); eq(await page.evaluate(() => F.set.left()), 2);
  await pick(2); await wait(); eq(await whyOn(), ['학생이름을 적어야 저장됩니다']); await page.keyboard.type('예시 넷'); await key('Enter'); await wait(300); same(kid((await sent('create'))[1]), { branch_id: 'b1', name: '예시 넷', birth: '2012-06-01', address: '가 주소' }); eq(await page.evaluate(() => F.set.left()), 1);
  const n = (await names()).length, ri = await page.evaluate(() => F.tbl().state().rows.findIndex((r) => r.startsWith('new:'))); await clear(); await (await cell(ri, '이름')).click({ button: 'right' }); await page.locator('.mn-pop .mn-b', { hasText: '삭제' }).click(); await wait(); eq((await names()).length, n - 1); eq(await page.evaluate(() => [F.sent.length, F.set.left()]), [0, 0]); await undo(); eq((await names()).length, n);
});
await t('새로 고침: 저장 안 된 것이 남았을 때만 되물음', async () => {
  let n = 0; const ear = (d) => { n++; d.accept(); }; page.on('dialog', ear); const again = async () => { await page.reload(); await page.waitForFunction(() => window.F && F.tbl); await page.waitForSelector('.tb-row'); await bar(); };
  await page.locator(M + '[data-add]').click(); await wait(); await again(); eq(n, 0, '빈 줄은 묻지 않음'); eq(await mode(), 'read', '새로 고치면 읽기 모드'); await editOn(); await pick(0, '생년월일'); await drop([['120520']]); eq(await reds(), 1); await again(); eq(n, 1); page.off('dialog', ear);
});
await t('이미 있는 학생: 이름 + 번호 · 이름 + 생년월일 · 붙인 줄끼리도 뺌 · 다른 관 학생은 남기고 알림 · 그래도 추가', async () => {
  await page.evaluate((p) => { F.away = [{ name: '예시 넷', p }]; }, ph(4).replace(/-/g, '')); await drop([['이름', '생년월일', '학생 연락처'], ['예시 하나', '', ph(1)], ['예시 둘', '2013.05.02', ''], ['예시 셋', '', ph(3)], ['예시 셋', '', ph(3)], ['예시 넷', '', ph(4)]]);
  eq(await asks(), '2명 새로 추가할까요?'); yes((await page.locator('.ak-l').innerText()).includes('이미 있는 학생 3명 뺌'), '겹침 수'); await press('추가'); eq(await made(), ['예시 셋']); yes((await note()).startsWith('1명 추가 · ') && (await note()).includes('이미 있는 학생 3명 뺌'), await note()); eq(await reds(), 1);
  const ri = (await names()).length - 1; await (await cell(ri, '이름')).click({ button: 'right' }); await page.locator('.mn-pop .mn-b', { hasText: '그래도 추가' }).click(); await wait(300); eq(await made(), ['예시 셋', '예시 넷']); eq(await reds(), 0);
  await clear(); await drop([['이름', '학생 연락처'], ['예시 하나', ph(1)]]); eq(await asked(), 0); yes((await note()).includes('이미 있는 학생 1명 뺌'), await note()); eq((await sent('create')).length, 0);
});
await t('거절: 까닭과 함께 빨강으로 남고 나머지는 들어감 · 고치면 다시 보냄', async () => {
  await how({ '예시 셋': '값이 맞지 않습니다' }); await drop([['이름', '주소'], ['예시 셋', '가'], ['예시 넷', '나']]); await press('추가'); eq(await packs(), [['예시 셋', '예시 넷'], ['예시 셋'], ['예시 넷']], '묶음 거절 → 한 줄씩'); yes((await note()).startsWith('1명 추가 · ') && (await note()).includes('값이 맞지 않습니다 1줄'), await note()); eq(await reds(), 1);
  await pick(2); await wait(); eq(await whyOn(), ['값이 맞지 않습니다']); await page.keyboard.type('예시 다섯'); await key('Enter'); await wait(300); eq((await made()).at(-1), '예시 다섯'); eq(await reds(), 0);
});
await t('끊김: 들어가 있던 묶음은 목록에서 찾음 · 뒤의 줄은 보내지 않고 남음 · 다시 저장 · 모르는 줄은 확인 필요', async () => {
  const L = Array.from({ length: 12 }, (_, i) => '예시 ' + String(i + 3).padStart(2, '0')); await how({ '예시 04': 'lost' }); await drop([['이름', '주소']].concat(L.map((n) => [n, '가 ' + n]))); await press('추가', 500); eq(await packs(), [L.slice(0, 10)]); yes((await note()).startsWith('10명 추가 · '), await note()); eq(await reds(), 2); await how(null);
  await (await cell(12, '이름')).click({ button: 'right' }); await page.locator('.mn-pop .mn-b', { hasText: '다시 저장' }).click(); await wait(400); eq(await packs(), [L.slice(0, 10), L.slice(10)]); eq(await reds(), 0); eq((await names()).length, 14);
  await how({ '예시 20': 'net' }); await drop([['이름', '주소'], ['예시 20', '나']]); await press('추가', 500); yes((await note()).includes('들어갔는지 확인 필요 1줄'), await note()); await pick(14); await wait(); eq(await whyOn(), ['들어갔는지 확인이 필요합니다']);
});
await t('우리 표에서 복사: 성별 · 학교 · 체크도 같은 종류끼리 받음 · 성별 → 학교 안 받음 · 이름 글자로 · 값 하나를 범위에 · 권한 물음 없음', async () => {
  await page.evaluate(() => { Object.assign(F.DB.s1, { gender: '여학생', school_id: 'sc1', hold: 'true' }); F.set.destroy(); document.getElementById('set').innerHTML = ''; F.boot(); }); await wait(300); await clear(); const D = DB, on = async (ri, col) => (await cell(ri, col)).locator('.in-k-b.on').count();
  const copy = async (row, col, n = 0) => { await pick(row, col); for (let i = 0; i < n; i++) await key('Shift+ArrowRight'); await key('Control+c'); };
  await editOn(); await copy(0, '성별'); await pick(1, '성별'); await key('Control+v'); await wait(); eq([await shown(1, '성별'), await D('s2', 'gender'), await held()], ['여학생', '', 1], '모아 둠 — 저장 전에는 안 감'); eq(await note(), '1칸 고침'); await copy(0, '학교'); await pick(1, '학교'); await key('Control+v'); await wait(); eq([await shown(1, '학교'), await held()], ['하다중학교', 2]); await copy(0, '보류'); await pick(1, '보류'); await key('Control+v'); await wait(); eq([await on(1, '보류'), await held()], [1, 3]);
  await copy(0, '성별'); await pick(1, '학교'); await key('Control+v'); await wait(); eq([await shown(1, '학교'), await held()], ['하다중학교', 3]); eq(await note(), '바뀐 칸이 없습니다 · 고르는 칸이라 뺀 값 1개'); await copy(0, '학교'); await pick(0, '주소'); await key('Shift+ArrowDown'); await key('Control+v'); await wait(); eq([await shown(0, '주소'), await shown(1, '주소'), await held()], ['하다중학교', '하다중학교', 5]);
  eq((await sent('edits')).length, 0, '저장 전에는 안 감'); await save(); eq([await D('s2', 'gender'), await D('s2', 'school_id'), await D('s2', 'hold'), await D('s1', 'address'), await D('s2', 'address'), (await sent('edits')).map((q) => q.items.length)], ['여학생', 'sc1', 'true', '하다중학교', '하다중학교', [5]], '저장 = 한 번에 감');
  await editOn(); await pick(1, '성별'); await outside('남학생'); await key('Control+v'); await wait(); eq([await shown(1, '성별'), await held()], ['여학생', 0], '밖에서 온 같은 글은 안 받음'); eq(await note(), '바뀐 칸이 없습니다 · 고르는 칸이라 뺀 값 1개');
});
await t('추정 생년월일을 복사하면 추정인 채로 옮겨짐', async () => {
  await page.evaluate(() => { Object.assign(F.DB.s1, { birth: '2012-01-01', birth_estimated: 'true' }); F.set.destroy(); document.getElementById('set').innerHTML = ''; F.boot(); }); await wait(300); await editOn(); await pick(0, '생년월일'); await key('Control+c'); await pick(1, '생년월일'); await key('Control+v'); await wait(); eq(await shown(1, '생년월일'), '2012(추정)'); eq(await DB('s2', 'birth'), '2013-05-02', '저장 전에는 안 감'); await save(); eq(await page.evaluate(() => [F.DB.s2.birth, F.DB.s2.birth_estimated]), ['2012-01-01', 'true']); eq(await shown(1, '생년월일'), '2012(추정)');
});
await t('고칠 칸 n개: 누를 때마다 빨간 칸으로 차례로 · 맨 끝 다음은 처음 · 저절로 사라지지 않음 · 고치면 줄고 다 고치면 사라짐 · 닫기', async () => {
  const L = Array.from({ length: 40 }, (_, i) => ['예시 줄' + i, i === 5 || i === 38 ? '120520' : '2012-05-20', '']); await drop([['이름', '생년월일', '주소']].concat(L)); await press('추가', 500); const link = page.locator('.toast-l'), at = () => page.evaluate(() => { const S = F.tbl().state(); return [S.rows.indexOf(S.sel.row), S.sel.col]; }); eq(await link.innerText(), '고칠 칸 2개'); await shot('6-result');
  await link.click(); await wait(); eq(await at(), [7, '생년월일']); eq(await whyOn(), ['2012-05-20처럼 적어 주세요']); await link.click(); await wait(); eq(await at(), [40, '생년월일']); yes(await page.locator(M + '.tb-row[data-ri="40"]').isVisible(), '보이게 굴림'); await shot('7-next'); await link.click(); await wait(); eq((await at())[0], 7); await wait(5600); yes(await link.isVisible(), '남아 있음');
  const id = await idOf('예시 줄5'); await page.keyboard.type('2012.05.21'); await key('Enter'); await wait(); eq([await link.innerText(), await DB(id, 'birth')], ['고칠 칸 2개', ''], '읽기 모드: 이미 들어간 줄의 빨간 칸은 안 고쳐짐');
  await editOn(); yes(await link.isVisible(), '편집으로 바꿔도 남아 있음'); await link.click(); await wait(); await link.click(); await wait(); eq(await at(), [7, '생년월일']); await page.keyboard.type('2012.05.21'); await key('Enter'); await wait(); eq(await link.innerText(), '고칠 칸 1개'); eq([await DB(id, 'birth'), await held()], ['', 1], '저장 전에는 안 감'); await key('Control+c'); await wait(); eq(await link.count(), 0); await wait(3300); eq(await link.count(), 1, '다른 알림 뒤 다시 보임'); await link.click(); await wait(); eq((await at())[0], 40); await key('Escape'); await wait(300); eq(await page.locator('.toast.on').count(), 0);
  await pick(0, '생년월일'); await drop([['5월 20일']]); await page.locator('.toast-x').click(); await wait(300); eq(await page.locator('.toast.on').count(), 0); eq(await reds(), 1);
  await save(); eq(await DB(id, 'birth'), '2012-05-21', '저장하면 감'); eq(await reds(), 1, '빨간 칸은 저장 뒤에도 남음');
});
await t('칸 고치기도 20칸씩 · 거절된 묶음은 한 줄씩 다시 → 틀린 줄만 옛 값', async () => {
  await drop([['이름']].concat(Array.from({ length: 28 }, (_, i) => ['예시 줄' + i]))); await press('추가', 500); await clear(); await how({ '주소 7': '값이 맞지 않습니다' }); await editOn(); await pick(0, '주소'); await drop(Array.from({ length: 30 }, (_, i) => ['주소 ' + i]), 600); eq([(await sent('edits')).length, await held(), await note()], [0, 30, '30칸 고침'], '모아 둠 — 저장 전에는 안 감');
  await save(); await wait(600); eq((await sent('edits')).map((q) => q.items.length), [20].concat(Array(20).fill(1), 10)); eq([await note(), await shown(7, '주소'), await shown(8, '주소'), await page.evaluate(() => Object.values(F.DB).filter((d) => /^주소 /.test(d.address || '')).length)], ['값이 맞지 않습니다', '', '주소 8', 29], '틀린 줄만 옛 값');
});
await t('저장 중 Ctrl+Z = 다 끝난 뒤 한 번에 되돌림 · 300줄도 열 줄씩 차례대로 · 같은 때 한 묶음', async () => {
  await drop([['이름']].concat(Array.from({ length: 300 }, (_, i) => ['예시 학생 ' + i])), 400); await clear(); await press('추가', 100); eq((await names()).length, 302, '바로 보임'); yes((await sent('create')).length < 30, '뒤에서 저장'); await key('Control+z'); await page.waitForFunction(() => F.tbl().state().rows.length === 2, null, { timeout: 30000 });
  const N = await made(); eq(N, Array.from({ length: 300 }, (_, i) => '예시 학생 ' + i)); eq(await page.evaluate(() => F.top), 1); eq((await packs()).every((x) => x.length === 10), true); eq((await sent('trash')).map((q) => q.items.length).reduce((a, b) => a + b, 0), 300); yes((await sent('trash')).every((q) => q.items.length <= 200), '한 번에 200줄까지');
});
await t('전체 관: 넘친 줄은 까닭을 알리고 넣지 않음 · 겹친 칸은 고침', async () => {
  await page.evaluate(() => F.BR.set(-1)); await editOn(); await pick(1, '주소'); await drop([['가'], ['나']], 300); eq(await asked(), 0); eq((await names()).length, 2); yes((await note()).startsWith('1칸 고침 · 1명은 추가하지 못함 · 전체 관에서는'), await note()); eq([await shown(1, '주소'), await DB('s2', 'address'), await held()], ['가', '', 1], '저장 전에는 안 감'); await save(); eq(await DB('s2', 'address'), '가');
});
await page.evaluate(() => window.F && F.BR.set(0));   /* ONLY 로 앞 시험을 건너뛰면 빈 쪽 */
await t('추가 세 번 = 빈 줄 셋(빨강 아님 · 보내지 않음) · 바로 치면 적힘 · 저장돼도 맨 아래에 있다가 옮기면 제자리 · 보조창에서도 적음', async () => {
  await page.evaluate(() => F.tbl().send({ type: 'sort', list: [['이름', 'asc']] })); const add = page.locator(M + '[aria-label="학생 추가"]').first(); for (let i = 0; i < 3; i++) await add.click(); await wait(); eq((await names()).length, 5); eq([await reds(), (await sent('create')).length, await page.evaluate(() => F.set.left())], [0, 0, 0]); await shot('5-add'); if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'tpaste-add.png') });
  await page.keyboard.type('가 예시'); await key('Enter'); await wait(300); eq(await made(), ['가 예시']); eq(await names(), ['예시 둘', '예시 하나', '', '', '가 예시'], '맨 아래'); await pick(0); await wait(); eq(await names(), ['가 예시', '예시 둘', '예시 하나', '', ''], '제자리'); eq(await page.evaluate(() => F.notes.length), 0, '저장 알림 없음');
  await (await cell(4, '이름')).click(); await wait(); const box = page.locator(M + '.as .if-v').filter({ has: page.locator('input') }).first(); yes(await box.count(), '보조창 칸'); await page.evaluate(() => F.tbl().send({ type: 'pick', row: F.tbl().state().rows[4], col: '주소' })); await pick(4, '주소'); await page.keyboard.type('다 주소'); await key('Tab'); await wait(); eq(await reds(), 1); eq((await sent('create')).length, 1); eq(await page.evaluate(() => F.set.left()), 1);
});
await t('열린 보조창: 붙여 넣은 새 줄 · 추가한 빈 줄로 따라감 · 방향키로 옮기면 그대로', async () => {
  const head = () => page.locator(M + '.as [data-pslot="ahead"]').innerText();
  await (await cell(0, '이름')).click(); await wait(); yes((await head()).includes('예시 하나'), '앞 학생'); await drop([['이름', '주소'], ['예시 셋', '가 주소']]); await press('추가'); yes((await head()).includes('예시 셋'), await head());
  await key('ArrowUp'); await wait(); yes((await head()).includes('예시 셋'), '방향키 ' + await head()); await page.locator(M + '[aria-label="학생 추가"]').first().click(); await wait(); yes((await head()).includes('새 학생'), await head());
});
await t('되돌린 붙여넣기의 결과 글은 다시 나오지 않음 — 앞에서 남은 빨간 칸은 고칠 칸만', async () => {
  await editOn(); await pick(0, '생년월일'); await drop([['5월 20일']]); await drop([['이름'], ['예시 셋']]); await press('추가'); eq(await tip(), ['1명 추가', '고칠 칸 1개']);
  await key('Control+z'); await wait(300); await key('Control+z'); await wait(300); await key('Control+z'); await wait(3300); eq(await page.locator('.toast.on').count(), 0, '빨간 칸까지 되돌림');
  await pick(0, '생년월일'); await drop([['5월 20일']]); await drop([['이름'], ['예시 셋']]); await press('추가'); await key('Control+z'); await wait(3500); eq(await page.locator('.toast.on').innerText(), '고칠 칸 1개'); eq(await page.locator('.toast-b:not(.toast-x)').count(), 0);
});
await t('다른 창에서 지운 줄 · 넣은 줄: 이 창으로 돌아오면 맞춤 · 저장 안 된 줄은 남음 · 적는 중에는 안 함', async () => {
  const back = async () => { await page.evaluate(() => window.dispatchEvent(new Event('focus'))); await wait(200); }, later = () => page.evaluate(() => { const n = Date.now; Date.now = () => n() + 60000 * ++F.min; }); await page.evaluate(() => { F.min = 0; });
  await page.locator(M + '[aria-label="학생 추가"]').first().click(); await (await cell(0, '이름')).click(); await wait(); await page.evaluate(() => { F.OUT.add('s1'); F.DB.s9 = { name: '예시 아홉' }; }); await back(); eq(await names(), ['예시 하나', '예시 둘', ''], '방금 읽음');
  await later(); await pick(1, '주소'); await page.keyboard.type('적는 중'); await key('Enter'); await wait(); eq(await DB('s2', 'address'), '', '읽기 모드: 안 바뀜'); await key('Escape');
  await editOn(); await pick(1, '주소'); await page.keyboard.type('적는 중'); await back(); eq((await names()).length, 3); await key('Enter'); await wait(); eq([await DB('s2', 'address'), await held()], ['', 1], '저장 전에는 안 감'); await save(); await back(); eq(await names(), ['예시 둘', '예시 아홉', '']); eq(await DB('s2', 'address'), '적는 중'); eq(await page.locator(M + '.as').count(), 0, '지워진 줄의 보조창');
});
await t('지우기 답이 끊겼지만 서버에서는 지워짐: 목록에서 확인하고 지운 것으로', async () => {
  await page.evaluate(() => { const S = F.SRV, was = S.call; S.call = (q) => was(q).then((r) => { if (q.op === 'trash') throw new Error('net'); return r; }); }); await pick(0); await key('Escape'); await key('Delete'); await wait(200); await press('삭제'); eq(await names(), ['예시 둘']); yes((await note()).startsWith('1명 · 휴지통'), await note());
});

eq(errs, [], '쪽 오류');
console.log('\n통과 ' + pass + ' · 실패 ' + fail + (bad.length ? '\n실패: ' + bad.join(' / ') : ''));
await browser.close(); server.close();
process.exit(fail ? 1 : 0);
