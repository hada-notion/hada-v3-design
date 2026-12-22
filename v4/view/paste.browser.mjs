// 여러 줄 붙여넣기 창(paste/)을 학생 목록 명세에 붙여 브라우저로 눌러 보는 시험 — 서버를 부르지 않는다(SRV.call 을 바꿔 끼움). 돌리기: node v4/view/paste.browser.mjs   (캡처도 남기려면 SHOTS=<폴더>)
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const HTML = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><link rel="stylesheet" href="/v4/values/values.css"><style>html,body{height:100%;margin:0}#set{position:fixed;inset:0}</style></head><body><div id="set"></div><script type="module">
import { SRV } from "/v4/server/server.js"; import { viewSet } from "/v4/view/set.js"; import { toast } from "/v4/frame/toast.js"; import { studentList } from "/v4/menus/student-list.js"; import { BRANCH } from "/v4/server/branch.js";
window.hadaMe = { branches: [{ id: "b1", name: "예시 1관" }, { id: "b2", name: "예시 2관" }] };
const F = window.F = { DB: {}, G: {}, OUT: new Set(), sent: [], notes: [], how: null, wait: 5, away: [], live: 0, top: 0, spec: studentList }; let made = 0;
const NM = { sc1: "하다중학교", sc2: "하다고등학교" }, COL = { "이름": "name", "생년월일": "birth", "문의일": "inquired_at", "학생번호": "phone", "학교id": "school_id", "성별": "gender", "주소": "address", "문의경로": "inquiry_source" };
[["예시 하나", 1], ["예시 둘", 2]].forEach((x) => { F.DB["s" + ++made] = { name: x[0], phone: "010-0000-000" + x[1], birth: "2013-05-0" + x[1] }; });
const row = (id) => { const d = F.DB[id], g = F.G[d.guardian_id] || {}, C = { "학생id": { v: id }, "상태": { v: "신규문의" }, "학교": { v: NM[d.school_id] || null }, "보호자관계": { v: g.relation || null }, "보호자이름": { v: g.name || null }, "보호자번호": { v: g.phone || null }, "생년추정": { v: "false" } }; Object.keys(COL).forEach((k) => { C[k] = { v: d[COL[k]] || null, src: { t: "students", id, c: COL[k] } }; }); return { row: id, cells: C }; };
const put = (q) => { const id = "s" + ++made; let s; q.items.forEach((x) => { if (x.t === "guardian_contacts") F.G["g" + id] = x.values; if (x.t === "students") s = Object.assign({}, x.values); }); if (s.guardian_id) s.guardian_id = "g" + id; F.DB[id] = s; return { ok: true, made: q.items.map((x) => ({ t: x.t, id: x.t === "students" ? id : x.t[0] + id, as: x.as })) }; };
const ans = (q) => {
  if (q.op === "slice") return { ok: true, rows: q.name === "학생목록" ? Object.keys(F.DB).filter((id) => !F.OUT.has(id) && (!q.eq || q.eq["학생id"] === id)).map(row)
    : q.name === "학교목록" ? Object.keys(NM).map((id) => ({ row: id, cells: { "이름": { v: NM[id] }, "학교구분": { v: "중등" }, "사용": { v: "true" } } }))
    : [["gender", "남"], ["gender", "여"], ["inquiry_source", "소개"]].map((v, i) => ({ row: "o" + i, cells: { "목록": { v: v[0] }, "값": { v: v[1] }, "순서": { v: String(i) }, "색": { v: "파랑" }, "사용": { v: "true" } } })) };
  if (q.op === "findSame") return F.off ? null : { ok: true, rows: F.away.filter((x) => x.p === q.q).map((x) => ({ name: x.name, linked: false, branches: ["예시 2관"] })) };
  if (q.op === "create") { const n = q.items.at(-1).values.name, f = F.how && F.how[n]; if (f === "lost") { put(q); return null; } if (f === "net") return null; if (f) return { ok: false, why: f }; return put(q); }
  if (q.op === "trash") { q.items.forEach((x) => F.OUT.add(x.id)); return { ok: true }; }
  if (q.op === "restore") { q.items.forEach((x) => F.OUT.delete(x.id)); return { ok: true }; }
  if (q.op === "edits") { q.items.forEach((x) => { F.DB[x.src.id][x.src.c] = x.value; }); return { ok: true, results: [] }; } };
SRV.call = (q) => { F.sent.push(JSON.parse(JSON.stringify(q))); if (q.op === "create") F.top = Math.max(F.top, ++F.live); return new Promise((ok) => setTimeout(ok, F.wait)).then(() => { if (q.op === "create") F.live--; const r = ans(q); if (!r) throw new Error("끊김"); return r; }); };
const set = viewSet(document.getElementById("set"), studentList, { hist() {}, notice: (m, u) => { F.notes.push(m); toast(m, u); }, go: () => {} }); set.show({}); set.menu.ready(0).then(() => { F.tbl = () => set.menu.table(0); F.set = set; });
F.drop = (text) => { const d = new DataTransfer(); d.setData("text/plain", text); document.activeElement.dispatchEvent(new ClipboardEvent("paste", { clipboardData: d, bubbles: true, cancelable: true })); };
</script></body></html>`;
const server = http.createServer(async (q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/try') { r.writeHead(200, { 'content-type': MIME['.html'] }); r.end(HTML); return; }
  try { const f = path.join(ROOT, u); if (!f.startsWith(ROOT)) throw 0; const b = await readFile(f); r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); }
  catch (e) { r.writeHead(404); r.end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = 'http://127.0.0.1:' + server.address().port, URL0 = base + '/try', SHOTS = process.env.SHOTS || '';
const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 }); await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
const page = await ctx.newPage(), errs = []; page.on('pageerror', (e) => { errs.push(String(e)); console.log('  쪽 오류 ' + e); });

page.setDefaultTimeout(5000);
let pass = 0, fail = 0; const bad = [];
const eq = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((what || '값') + ': ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b)); };
const yes = (v, what) => { if (!v) throw new Error(what + ' 가 아님'); };
async function t(name, fn) {
  await page.goto('about:blank'); await page.goto(URL0); await page.waitForFunction(() => window.F && F.tbl); await page.waitForSelector('.tb-row');
  try { await fn(); pass++; console.log('  통과  ' + name); } catch (e) { fail++; bad.push(name); if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'fail-' + fail + '.png') }); console.log('  실패  ' + name + '\n        ' + String(e.message).split('\n')[0]); }
}
const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'paste-' + n + '.png') }); };
const M = '[data-part="메뉴 페이지"] ', wait = (ms = 150) => page.waitForTimeout(ms), key = (k) => page.keyboard.press(k);
const sent = (op) => page.evaluate((op) => F.sent.filter((q) => q.op === op), op), clear = () => page.evaluate(() => { F.sent.length = 0; }), how = (h) => page.evaluate((h) => { F.how = h; }, h);
const names = () => page.evaluate(() => F.tbl().state().rows.map((r) => F.spec.rowTitle(r))), note = () => page.evaluate(() => F.notes.at(-1) || '없음');
const open = async () => { await page.locator(M + '[aria-label="학생 추가"]').first().click(); await page.locator('.mn-pop .mn-b', { hasText: '여러 줄 붙여넣기' }).click(); await page.waitForSelector('.pw'); };
const drop = (rows) => page.evaluate((x) => F.drop(x), rows.map((r) => r.join('\t')).join('\n'));
const press = (text) => page.locator('.pw-f button', { hasText: text }).click();
const chips = () => page.locator('.pw-b>.pw-chips .pw-chip').allInnerTexts(), band = () => page.locator('.pw-band b').innerText(), groups = () => page.locator('.pw-band .pw-chip').allInnerTexts();
const pcell = (ri, ci) => page.locator('.pw .tb-row[data-ri="' + ri + '"] [data-ci="' + ci + '"]');   /* 창의 열: 0 넣기 · 1 살핌 · 2 이름 · 3 생년월일 … 값이 들어온 열이 앞 */
const gone = () => page.waitForSelector('.pw', { state: 'detached' }), ph = (n) => '010-0000-000' + n, bare = (n) => '1000000' + '00' + n;
const look = async (rows) => { await open(); await drop(rows); await press('확인하기'); };
const kid = (q) => q.items.at(-1).values;

console.log('여러 줄 붙여넣기 창 + 가짜 창구');

await t('입구: 추가 단추 = 메뉴 둘 · 한 명 추가 = 보조창 · 표 끝 + 추가는 바로 한 명 · 창은 붙여넣는 자리에 포커스', async () => {
  await page.locator(M + '[aria-label="학생 추가"]').first().click(); eq((await page.locator('.mn-pop .mn-b').allInnerTexts()).map((x) => x.trim()), ['한 명 추가', '여러 줄 붙여넣기']); await page.locator('.mn-pop .mn-b').first().click(); await wait(); yes(await page.locator(M + '.as-f.save').count(), '보조창 저장'); await key('Escape'); await wait();
  await page.locator(M + 'button.tb-end').click(); await wait(); yes(await page.locator(M + '.as-f.save').count(), '바로 한 명'); await key('Escape'); await key('Escape'); await wait();
  await open(); eq(await page.evaluate(() => document.activeElement.className), 'pw-in'); await shot('1-input'); await key('Escape'); await gone();
});
await t('붙여넣기 → 저절로 짝 → 확인 → 추가: [추가] 전에는 보내지 않음 · 값 다듬기 · 보호자까지 한 묶음 · 한 번만 다시 읽음 · 되돌리기 한 번', async () => {
  await clear(); await open(); await drop([['성명', '생일', '학생 휴대폰', '학교명', '성별', '보호자 관계', '학부모 연락처', '비고'], ['예시 셋', '2012-3-4', bare(3), '하다중학교', '여자', '엄마', ph(4), '없는 칸'], ['예시 넷', '40972', '', '', '', '', '', '']]);
  eq(await page.locator('.pw-m .pk').allInnerTexts(), ['이름', '생년월일', '학생 연락처', '학교', '성별', '보호자 관계', '보호자 연락처', '넣지 않음']); await shot('2-map'); await press('확인하기'); eq(await chips(), ['넣을 줄 2']); eq((await pcell(0, 3).innerText()).trim(), '2012.03.04'); eq((await pcell(1, 3).innerText()).trim(), '2012.03.04');
  eq(await page.evaluate(() => F.sent.length), 0, '[추가] 전 보낸 말'); await press('2명 추가'); await gone(); await wait();
  const C = await sent('create'); eq(C.length, 2); eq(C.find((q) => q.items.length === 3).items, [{ t: 'guardians', as: 'g', values: { branch_id: 'b1' } }, { t: 'guardian_contacts', values: { guardian_id: '$g', relation: '어머니', is_primary: 'true', phone: ph(4) } }, { t: 'students', values: { branch_id: 'b1', name: '예시 셋', birth: '2012-03-04', phone: ph(3), school_id: 'sc1', gender: '여', guardian_id: '$g' } }]);
  eq(C.find((q) => q.items.length === 1).items[0].values, { branch_id: 'b1', name: '예시 넷', birth: '2012-03-04' }); eq((await sent('slice')).filter((q) => q.name === '학생목록').length, 1); eq(await note(), '2명 추가'); eq((await names()).length, 4);
  await page.locator('.toast-b').click(); await wait(); eq((await sent('trash')).map((q) => q.items.length), [2]); eq(await names(), ['예시 하나', '예시 둘']); await page.locator(M + '.tbx').click({ position: { x: 300, y: 70 } }); await key('Control+y'); await wait(300); eq((await names()).length, 4);
});
await t('확인: 틀린 값 · 빈 이름 = 빨강 · 이미 있는 학생은 기본으로 뺌 · 다시 넣기 · 칸에서 바로 고침 · 되돌리기', async () => {
  await look([['이름', '생년월일', '학생 연락처', '학교'], ['예시 하나', '', ph(1), ''], ['', '201206', '', ''], ['예시 다섯', '2012.05.06', ph(5), '없는학교'], ['예시 둘', '2013.05.02', '', ''], ['예시 여섯', '', '', '']]);
  eq(await chips(), ['넣을 줄 1', '고칠 줄 2', '겹치는 줄 2']); eq(await page.locator('.pw .cl-bad').count() >= 3, true); yes((await pcell(0, 1).innerText()).includes('이름 · 번호 같음'), '겹친 까닭'); await shot('3-check');
  await pcell(0, 0).click(); await wait(); await press('2명'); await wait(300); eq((await sent('create')).map((q) => kid(q).name).sort(), ['예시 여섯', '예시 하나']); eq(await band(), '2명 추가 · 2줄 못 넣음 · 1줄 뺌'); await shot('4-result');
  const g = await groups(); yes(g.some((x) => x.startsWith('이름 비어 있음')), '까닭 묶음 ' + g); await page.locator('.pw-band .pw-chip', { hasText: '이름 비어 있음' }).click(); await page.keyboard.type('예시 일곱'); await key('Tab'); await wait(); await page.keyboard.type('2012.06.01'); await key('Enter'); await wait();
  eq(await chips(), ['넣을 줄 1', '고칠 줄 1', '겹치는 줄 1']); await key('Control+z'); await wait(); eq((await chips())[0], '고칠 줄 2'); await key('Control+y'); await wait(); await clear(); await press('1명 추가'); await wait(300); eq(kid((await sent('create'))[0]), { branch_id: 'b1', name: '예시 일곱', birth: '2012-06-01' }); eq((await sent('create')).length, 1);
});
await t('거절 · 다른 관 학생: 까닭과 함께 남음 · 나머지는 들어감 · 띠의 되돌리기 = 들어간 줄만', async () => {
  await how({ '예시 셋': '권한이 없습니다' }); await page.evaluate((p) => { F.away = [{ name: '예시 넷', p }]; }, ph(4).replace(/-/g, '')); await look([['이름', '학생 연락처'], ['예시 셋', ph(3)], ['예시 넷', ph(4)], ['예시 다섯', ph(5)]]); await press('3명'); await wait(300);
  eq(await band(), '1명 추가 · 2줄 못 넣음'); const g = await groups(); yes(g.includes('권한이 없습니다 1') && g.some((x) => x.includes('예시 2관에 이미 있는 학생')), g.join()); eq((await sent('create')).length, 2); await page.locator('.pw-band button', { hasText: '되돌리기' }).click(); await wait(); eq(await names(), ['예시 하나', '예시 둘']); yes(await page.locator('.pw').count(), '창은 그대로');
});
await t('연결 끊김: 멈춤 · 들어간 줄 / 확인 필요 / 남은 줄 · 다시 추가해도 확인 필요 줄은 안 감 · 실제로 들어간 줄은 목록에서 찾아 알림', async () => {
  await how({ '예시 03': 'lost', '예시 04': 'net' }); await look([['이름', '학생 연락처']].concat(Array.from({ length: 12 }, (_, i) => ['예시 ' + String(i + 1).padStart(2, '0'), i === 2 ? ph(3) : '']))); await press('12명'); await wait(400);
  const C = await sent('create'), n = (await names()).length; yes(C.length < 12, '새로 보내지 않음'); yes((await band()).startsWith('연결이 끊겨 멈췄습니다 · '), await band()); const g = await groups(); yes(g.some((x) => x.startsWith('들어갔는지 확인 필요')) && g.some((x) => x.startsWith('아직 보내지 않음')) && g.some((x) => x.startsWith('목록에 있음')), g.join()); await shot('5-net');
  await how(null); await clear(); await press('명 추가'); await wait(400); const N = (await sent('create')).map((q) => kid(q).name); yes(!N.includes('예시 03') && !N.includes('예시 04'), '다시 보내지 않음'); eq((await names()).length, n + N.length); eq(new Set(await names()).size, (await names()).length, '두 번 들어간 줄 없음');
});
await t('수백 줄: 동시에 넷 · 진행 수 · 멈춤 · 이어서 · 목록은 끝에 한 번', async () => {
  await page.evaluate(() => { F.wait = 8; }); await look([['이름']].concat(Array.from({ length: 300 }, (_, i) => ['예시 학생 ' + i]))); await clear(); await press('300명'); await wait(200); yes(/^\d+ \/ 300$/.test(await page.locator('.pw-f>span').innerText()), '진행 수'); await press('멈춤'); await wait(300); const a = (await sent('create')).length; yes(a > 4 && a < 300, '멈춤 ' + a); eq(await band(), a + '명 추가 · ' + (300 - a) + '줄 못 넣음');
  eq((await sent('slice')).filter((q) => q.name === '학생목록').length, 1); await press('명 추가'); await gone(); eq((await sent('create')).length, 300); eq((await names()).length, 302); eq(await page.evaluate(() => F.top), 4); await page.locator('.toast-b').click(); await wait(300); eq((await names()).length, 2 + a);
});
await t('표에 붙여 넣다 넘친 줄: 물음 → 그 줄만 담아 확인 단계 · 있는 줄은 고침 · 취소하면 그대로', async () => {
  const put = async () => { await page.evaluate(() => navigator.clipboard.writeText('예시 둘째\n예시 새하나\n예시 새둘')); await page.evaluate(() => F.tbl().send({ type: 'pick', row: 'srv:s2', col: '이름' })); await page.evaluate(() => F.tbl().focus()); await key('Control+v'); await wait(300); };
  await put(); eq(await page.locator('.ak-t').innerText(), '2줄 새로 추가?'); await key('Escape'); await wait(); eq(await page.locator('.pw').count(), 0); eq(await names(), ['예시 하나', '예시 둘째']); await put(); await key('Enter'); await page.waitForSelector('.pw'); eq(await chips(), ['넣을 줄 2']); eq((await sent('create')).length, 0); await press('2명'); await gone(); await wait(); eq(await names(), ['예시 하나', '예시 둘째', '예시 새하나', '예시 새둘']);
});
await t('파일: 고르기 · 머리글 켜고 끄기 · 칸 바꾸기 · 못 읽는 파일은 까닭 · 닫을 때 되물음', async () => {
  await open(); const set = (name, text) => page.locator('.pw input[type=file]').setInputFiles({ name, mimeType: 'text/plain', buffer: Buffer.from(text) }); await set('a.xlsx', '아님'); await wait(); yes((await page.locator('.pw-err').innerText()).startsWith('파일을 읽지 못했습니다'), '까닭'); await set('a.csv', '원생,메모\n예시 셋,하다시'); await page.waitForSelector('.pw-map');
  eq(await page.locator('.pw-f .ak-b.ok').isDisabled(), true); yes((await page.locator('.pw-f .pw-d').innerText()).startsWith('이름'), '꼭 넣는 칸'); await page.locator('.pw-ck button').click(); await wait(); eq(await page.locator('.pw-m .tb-t').first().innerText(), '원생');
  await page.locator('.pw-pick .pk').first().click(); await wait(); await page.locator('.pk-pop [role=option]', { hasText: '이름' }).first().click(); await wait(); eq(await page.locator('.pk-pop').count(), 0); eq(await page.locator('.pw-m .pk').first().innerText(), '이름'); await press('확인하기'); eq(await chips(), ['넣을 줄 1']);
  await page.locator('.pw [aria-label="닫기"]').click(); eq(await page.locator('.ak-t').innerText(), '창을 닫을까요?'); await key('Escape'); await wait(); eq(await page.locator('.pw').count(), 1); await page.locator('.pw [aria-label="닫기"]').click(); await key('Enter'); await gone(); eq(await page.evaluate(() => F.sent.filter((q) => q.op === 'create').length), 0);
});

eq(errs, [], '쪽 오류');
console.log('\n통과 ' + pass + ' · 실패 ' + fail + (bad.length ? '\n실패: ' + bad.join(' / ') : ''));
await browser.close(); server.close();
process.exit(fail ? 1 : 0);
