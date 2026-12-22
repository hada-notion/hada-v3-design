// 학생 목록 명세(menus/student-list.js)를 가짜 창구에 붙여 브라우저로 눌러 보는 시험 — 서버를 부르지 않는다(SRV.call 을 바꿔 끼움). 돌리기: node v4/view/student.browser.mjs   (캡처도 남기려면 SHOTS=<폴더>)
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
const DB = {}, OUT = new Set(), F = window.F = { DB, OUT, sent: [], how: null, wait: 0, BRANCH }; let made = 5;
const base = (o) => Object.assign({ name: null, birth: null, birth_estimated: "false", inquired_at: "2026-12-01 01:30:00+00", phone: null, on_hold: "false", school_id: null, gender: null, address: null, inquiry_source: null, status: "신규문의" }, o);
const NM = { sc1: "하다중학교", sc2: "하다고등학교" }, COL = { "이름": "name", "생년월일": "birth", "생년추정": "birth_estimated", "문의일": "inquired_at", "학생번호": "phone", "보류": "on_hold", "학교id": "school_id", "성별": "gender", "주소": "address", "문의경로": "inquiry_source" };
[["예시 하나", "등록"], ["예시 둘", "신규문의"], ["예시 셋", "퇴원"], ["예시 넷", "등록"], ["예시 다섯", "등록예정"]].forEach((x, i) => { DB["s" + (i + 1)] = base({ name: x[0], status: x[1], phone: "010-0000-000" + (i + 1), birth: i === 1 ? "2012-01-01" : "2013-05-06", birth_estimated: String(i === 1) }); });
const row = (id) => { const d = DB[id], C = { "학생id": { v: id }, "상태": { v: d.status }, "학교": { v: NM[d.school_id] || null, src: { t: "schools", id: d.school_id, c: "name" } }, "학년": { v: d.birth && d.birth < "2013" ? "중2" : "중1" } }; Object.keys(COL).forEach((k) => { C[k] = { v: d[COL[k]], src: { t: "students", id, c: COL[k] } }; }); C["학교id"].src = d.school_id ? { t: "schools", id: d.school_id, c: "id" } : null; if (F.lock) delete C[F.lock].src; return { row: id, cells: C }; };
const ans = (q) => { const f = F.how && F.how[q.op];
  if (f === "net") throw new Error("끊김"); if (f) return { ok: false, why: f };
  if (q.op === "slice") return { ok: true, rows: q.name === "학생목록" ? Object.keys(DB).filter((id) => !OUT.has(id) && (!q.eq || q.eq["학생id"] === id)).map(row)
    : q.name === "학교목록" ? Object.keys(NM).map((id) => ({ row: id, cells: { "이름": { v: NM[id] }, "학교구분": { v: "중등" }, "사용": { v: "true" } } }))
    : [["gender", "남", "파랑"], ["gender", "여", "파랑"], ["student_status", "신규문의", "노랑"], ["student_status", "등록보류", "회색"], ["student_status", "등록예정", "초록"], ["student_status", "등록", "파랑"], ["student_status", "퇴원", "빨강"]].map((x, i) => ({ row: "o" + i, cells: { "목록": { v: x[0] }, "값": { v: x[1] }, "순서": { v: String(i) }, "색": { v: x[2] }, "사용": { v: "true" } } })) };
  if (q.op === "tables") return { ok: true, tables: { students: { icon: { "색": { "칸": "status", "목록": "student_status", "끝맞춤": { " 등록": "등록" }, "먼저": [{ "칸": "수강.paused", "열": "휴원중", "값": "true", "색": "회색" }] } } } } };
  if (q.op === "edits") { if (q.items.length > 20 || q.items.some((x) => DB[x.src.id][x.src.c] !== x.expect)) return { ok: false, why: "다른 곳에서 먼저 고쳤습니다" }; q.items.forEach((x) => { DB[x.src.id][x.src.c] = x.value; if (x.src.c === "on_hold") DB[x.src.id].status = x.value === "true" ? "등록보류" : "신규문의"; }); return { ok: true, results: [] }; }
  if (q.op === "create") { const id = "s" + (++made); DB[id] = base(q.items[0].values); return { ok: true, made: [{ t: "students", id }] }; }
  if (q.op === "trashPreview") return { ok: true, rows: [{ t: "students", label: "학생", n: q.items.length }].concat(q.items.some((x) => x.id === "s4") ? [{ t: "scores", label: "성적", n: 3 }] : []) };
  if (q.op === "trash") { if (q.items.some((x) => x.id === "s4") && !q.confirm) return { ok: false, need_confirm: true, why: "휴지통에서 되살릴 수 있습니다", rows: [{ t: "enrollments", label: "수강", n: 2 }, { t: "scores", label: "성적", n: 3 }] }; q.items.forEach((x) => OUT.add(x.id)); return { ok: true }; }
  q.items.forEach((x) => OUT.delete(x.id)); return { ok: true }; };
SRV.call = (q) => { F.sent.push(JSON.parse(JSON.stringify(q))); return new Promise((ok) => setTimeout(ok, F.wait)).then(() => ans(q)); };
let set; const here = () => { const p = location.hash.split("/"); return { row: p[1] ? decodeURIComponent(p[1]) : null, tab: "" }; };
F.open = () => { if (set) set.destroy(); set = viewSet(document.getElementById("set"), studentList, { hist: (h) => { F.hist = h; }, notice: toast, go: (l) => { location.hash = "#/" + (l.row ? encodeURIComponent(l.row) : ""); } }); F.set = set; set.show(here()); return set.menu.ready(0).then(() => { F.tbl = set.menu.table(0); F.spec = studentList; }); };
window.addEventListener("hashchange", () => set.show(here())); F.open();
</script></body></html>`;
const server = http.createServer(async (q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/try') { r.writeHead(200, { 'content-type': MIME['.html'] }); r.end(HTML); return; }
  try { const f = path.join(ROOT, u); if (!f.startsWith(ROOT)) throw 0; const b = await readFile(f); r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); }
  catch (e) { r.writeHead(404); r.end(); }
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const URL0 = 'http://127.0.0.1:' + server.address().port + '/try', SHOTS = process.env.SHOTS || '';
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })).newPage();
const errs = []; page.on('pageerror', (e) => errs.push(String(e)));

let pass = 0, fail = 0; const bad = [];
const eq = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((what || '값') + ': ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b)); };
const yes = (v, what) => { if (!v) throw new Error(what + ' 가 아님'); };
async function t(name, fn) {
  await page.goto('about:blank'); await page.goto(URL0); await page.waitForFunction(() => window.F && F.tbl); await page.waitForSelector('.tb-row');
  try { await fn(); pass++; console.log('  통과  ' + name); } catch (e) { fail++; bad.push(name); console.log('  실패  ' + name + '\n        ' + String(e.message).split('\n')[0]); }
}
const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'student-' + n + '.png') }); };
const rows = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'rows-' + n + '.png') }); };
const M = '[data-part="메뉴 페이지"] ', I = '[data-part="개별 페이지"] ';
const wait = (ms = 150) => page.waitForTimeout(ms), key = (k) => page.keyboard.press(k);
const cell = async (ri, col) => page.locator(M + '.tb-row[data-ri="' + ri + '"] [data-ci="' + (await page.evaluate((c) => F.tbl.state().order.indexOf(c), col)) + '"]');
const text = async (ri, col) => (await cell(ri, col)).innerText();
const type = async (ri, col, v) => { await (await cell(ri, col)).click(); await page.keyboard.type(v); await key('Enter'); };
const note = () => page.evaluate(() => { const e = document.querySelector('.toast'); return e ? e.textContent : '없음'; });
const sent = (op) => page.evaluate((op) => F.sent.filter((q) => q.op === op), op), clear = () => page.evaluate(() => { F.sent.length = 0; });
const how = (h) => page.evaluate((h) => { F.how = h; }, h), db = (id, c) => page.evaluate(([id, c]) => F.DB[id][c], [id, c]);
const names = () => page.evaluate(() => F.tbl.state().rows.map((r) => F.spec.rowTitle(r)));
const drop = async (ri) => { await (await cell(ri, '이름')).click({ button: 'right' }); await page.locator('.mn-pop .mn-b', { hasText: '삭제' }).click(); await wait(); };
const tone = (l) => l.first().evaluate((e) => getComputedStyle(e).backgroundColor);
const NET = '연결에 문제가 있습니다';

console.log('학생 목록 + 가짜 창구');

await t('고치기: 보낸 말(칸 자리 · 값 · 옛 값) · 정상이면 알림 없음 · 되돌리기 · 다시 하기도 서버로', async () => {
  await clear(); await type(0, '이름', '예시 새이름'); await wait(); eq(await text(0, '이름'), '예시 새이름'); eq(await db('s1', 'name'), '예시 새이름'); eq(await note(), '없음');
  eq((await sent('edits'))[0], { op: 'edits', items: [{ src: { t: 'students', id: 's1', c: 'name' }, value: '예시 새이름', expect: '예시 하나' }] }); eq((await sent('slice')).map((q) => q.eq), [{ '학생id': 's1' }]);
  await key('Control+z'); await wait(); eq(await db('s1', 'name'), '예시 하나'); eq(await text(0, '이름'), '예시 하나'); await key('Control+y'); await wait(); eq(await db('s1', 'name'), '예시 새이름');
});
await t('고르기 · 체크 · 추정 생년월일: 학교는 id 로 · 생년월일을 고치면 추정이 꺼지고 학년이 따라옴 · 되돌리면 추정도 돌아옴', async () => {
  await page.evaluate(() => F.tbl.send({ type: 'pick', row: 'srv:s1', col: '학교' })); await wait(); await page.locator(M + '.tbx').press('Enter'); await wait(250); await page.keyboard.type('하다중'); await key('Enter'); await wait(); eq(await db('s1', 'school_id'), 'sc1'); eq(await page.evaluate(() => F.spec.text('srv:s1', '학교')), '하다중학교');
  eq(await text(1, '생년월일'), '2012(추정)'); await clear(); await page.evaluate(() => { F.tbl.send({ type: 'pick', row: 'srv:s1', col: '생년월일' }); }); await wait(); await key('Control+c'); await key('ArrowDown'); await key('Control+v'); await wait(300);
  eq((await sent('edits'))[0].items.map((x) => [x.src.c, x.value, x.expect]), [['birth', '2013-05-06', '2012-01-01'], ['birth_estimated', 'false', 'true']]); eq(await text(1, '생년월일'), '2013.05.06'); eq(await page.evaluate(() => F.spec.text('srv:s2', '학년')), '중1', '학년이 따라옴');
  await key('Control+z'); await wait(); eq([await db('s2', 'birth'), await db('s2', 'birth_estimated')], ['2012-01-01', 'true']); eq(await text(1, '생년월일'), '2012(추정)');
});
await t('거절 = 옛 값으로 · 서버 글 그대로 · 되돌릴 것 없음 / 끊김 = 정한 글', async () => {
  await how({ edits: '실장 이상만 고칠 수 있습니다' }); await type(0, '이름', '안 될 이름'); await wait(); eq(await text(0, '이름'), '예시 하나'); eq(await note(), '실장 이상만 고칠 수 있습니다'); await shot('1-refused'); await how(null); await key('Control+z'); await wait(); eq(await note(), '되돌릴 것이 없습니다');
  await how({ edits: 'net' }); await type(0, '이름', '안 될 이름'); await wait(); eq(await text(0, '이름'), '예시 하나'); yes((await note()).startsWith(NET), await note());
});
await t('느린 답: 이어 고친 값이 앞 답에 덮이지 않음 · 정렬 중 거절된 줄은 옛 자리로', async () => {
  await page.evaluate(() => { F.wait = 120; }); await type(0, '이름', '가 이름'); await page.evaluate(() => F.tbl.send({ type: 'pick', row: 'srv:s1', col: '이름' })); await page.keyboard.type('나 이름'); await key('Enter'); eq(await text(0, '이름'), '나 이름'); await wait(170); eq(await text(0, '이름'), '나 이름'); await wait(600); eq(await text(0, '이름'), '나 이름'); eq(await db('s1', 'name'), '나 이름');
  await page.evaluate(() => { F.wait = 0; F.tbl.send({ type: 'sort', list: [['이름', 'asc']] }); }); await wait(); const n0 = await names(); await how({ edits: '안 됩니다' }); await type(0, '이름', '하하'); await wait(); await (await cell(3, '이름')).click(); await wait(); eq(await names(), n0, '거절된 줄은 옛 자리로');
});
await t('추가: 이름을 적으면 저절로 저장 · 답을 안 기다리고 이어 적음 · 보내는 동안 적은 칸도 저장 · 처음 값은 서버 것 · 되돌리기 = 휴지통 · 다시 하기 = 되살림', async () => {
  await page.evaluate(() => { F.wait = 250; }); await clear(); await page.locator(M + 'button.tb-end').click(); await wait(); eq((await names()).length, 6); eq((await sent('create')).length, 0); await page.keyboard.type('예시 새학생'); await key('Enter'); await wait(60);
  await page.evaluate(() => { const T = F.tbl; T.send({ type: 'pick', row: T.state().rows[5], col: '주소' }); T.focus(); }); await page.keyboard.type('예시 주소'); await key('Enter'); await wait(1200); eq((await sent('create')).map((q) => q.items), [[{ t: 'students', values: { branch_id: 'b1', name: '예시 새학생' } }]]);
  eq((await names())[5], '예시 새학생'); eq(await text(5, '상태'), '신규문의'); eq(await text(5, '주소'), '예시 주소'); eq((await sent('edits')).length, 1); await page.evaluate(() => { F.wait = 0; }); await shot('2-added');
  await key('Control+z'); await wait(); eq(await text(5, '주소'), ''); await key('Control+z'); await wait(); eq((await names()).length, 5); eq((await sent('trash'))[0].items, [{ t: 'students', id: 's6' }]); await key('Control+y'); await wait(); eq((await names()).length, 6); eq((await sent('restore')).length, 1);
});
await t('추가 거절 = 적은 것 그대로 · 이유 · 고치면 다시 보냄 / 전체 관이면 줄을 만들지 않고 알림', async () => {
  await how({ create: '값이 맞지 않습니다' }); await page.locator(M + 'button.tb-end').click(); await wait(); await page.keyboard.type('예시 새학생'); await key('Enter'); await wait(); yes((await note()).startsWith('값이 맞지 않습니다'), await note()); eq((await names()).length, 6); eq(await page.locator(M + '.cl-bad .in-t-err').innerText(), '값이 맞지 않습니다');
  await how(null); await clear(); await page.keyboard.type('예시 고침'); await key('Enter'); await wait(); eq((await sent('create')).length, 1); eq((await names())[5], '예시 고침'); eq(await page.locator(M + '.cl-bad').count(), 0);
  await page.evaluate(() => F.BRANCH.set(-1)); await page.locator(M + 'button.tb-end').click(); await wait(); yes((await note()).startsWith('전체 관에서는'), await note()); eq((await names()).length, 6); await page.evaluate(() => F.BRANCH.set(0));
});
await t('삭제: 바로 · 알림 띠 되돌리기 · 거절 = 줄 그대로 · 끊긴 되돌리기는 목록에 남아 다시 됨', async () => {
  await drop(1); eq(await names(), ['예시 하나', '예시 셋', '예시 넷', '예시 다섯']); await page.locator('.toast-b').click(); await wait(); eq((await names())[1], '예시 둘');
  await how({ trash: '관리자만 지울 수 있습니다' }); await drop(0); eq((await names()).length, 5); eq(await note(), '관리자만 지울 수 있습니다'); await how(null); await drop(0); await how({ restore: 'net' }); await key('Control+z'); await wait(); eq((await names()).length, 4); yes((await note()).startsWith(NET), await note()); await how(null); await key('Control+z'); await wait(); eq((await names())[0], '예시 하나');
});
await t('삭제는 답을 기다리지 않고 표에서 먼저 빠짐 · 이어서 지워도 됨 · 바로 Ctrl+Z = 방금 지운 줄 · 거절이면 제자리로', async () => {
  await page.evaluate(() => { F.wait = 500; }); await drop(1); eq((await names()).length, 4); eq((await sent('trash')).length, 1); await drop(1); eq(await names(), ['예시 하나', '예시 넷', '예시 다섯']); await key('Control+z');
  await wait(2400); eq(await names(), ['예시 하나', '예시 셋', '예시 넷', '예시 다섯']); eq((await sent('trash')).map((q) => q.items[0].id), ['s2', 's3']); eq((await sent('restore')).map((q) => q.items[0].id), ['s3']);
  await how({ trash: '관리자만 지울 수 있습니다' }); const n0 = await names(); await drop(2); eq((await names()).length, 3); await wait(600); eq(await names(), n0); eq(await note(), '관리자만 지울 수 있습니다');
});
await t('되돌리기는 초점 자리와 상관없음: 보조창 · 개별 페이지에서도 Ctrl+Z · Ctrl+Y, 적는 중이면 그 입력창 몫 · 되돌릴 것이 있는지 알림', async () => {
  const his = () => page.evaluate(() => F.hist), line = (R, n) => page.locator(R + '.if-r', { hasText: n }).locator('input').first(), put = async (R, v) => { await line(R, '학생 연락처').click(); await line(R, '학생 연락처').fill(v); await key('Enter'); await wait(); };
  eq(await his(), { undo: false, redo: false }); await (await cell(0, '학생번호')).click(); await wait(); const was = await db('s1', 'phone');
  await put(M + '.as ', '010-0000-0009'); yes((await db('s1', 'phone')) !== was, '고쳐짐'); eq(await his(), { undo: true, redo: false }); yes(await page.evaluate(() => !!document.activeElement.closest('.as')), '초점은 보조창');
  await key('Control+z'); await wait(); eq(await db('s1', 'phone'), was); eq(await page.evaluate(() => F.set.menu.editing()), false, '입력창이 열리지 않음'); eq(await his(), { undo: false, redo: true }); await key('Control+y'); await wait(); yes((await db('s1', 'phone')) !== was, '다시 함');
  await line(M + '.as ', '주소').click(); await line(M + '.as ', '주소').click(); await page.keyboard.type('가나'); await key('Control+z'); await wait(); eq(await his(), { undo: true, redo: false }, '적는 중에는 표를 되돌리지 않음'); await key('Escape'); await wait();
  await page.evaluate(() => { location.hash = '#/' + encodeURIComponent('srv:s1'); }); await wait(300); await line(I, '학생 연락처').click(); await key('Control+z'); await wait(); eq(await db('s1', 'phone'), was); await page.evaluate(() => F.set.back('now')); await wait(); yes((await db('s1', 'phone')) !== was, '상단 바 단추 길');
});
await t('삭제에 확인이 필요함: 개수를 보여 주고 취소 = 그대로 · 확인 = confirm 으로 다시', async () => {
  await drop(3); eq(await page.locator('.ak-l li').allInnerTexts(), ['수강 2개', '성적 3개', '휴지통에서 되살릴 수 있습니다']); await shot('3-confirm'); await key('Escape'); await wait(); eq(await page.locator('.ak').count(), 0); eq((await names()).length, 5);
  await drop(3); await page.locator('.ak-b.ok').click(); await wait(); eq((await names()).length, 4); eq((await sent('trash')).at(-1).confirm, true); await key('Control+z'); await wait(); eq((await names())[3], '예시 넷');
});
const lines = () => page.evaluate(() => { const L = F.tbl.state().line; return L ? L.rows.map((r) => F.spec.rowTitle(r) || '새 줄') : []; }), lit = () => page.locator(M + '.tb-row.ls').count(), asks = () => page.locator('.ak-t').allInnerTexts(), go = async () => { await page.locator('.ak-b.ok').click(); await wait(); };
await t('줄 고름: 첫 Esc = 보조창 닫기 · 다음 = 줄 고름 · 또 한 번 = 풀림 · 고름 없이 Del 은 하는 일 없음', async () => {
  await (await cell(1, '이름')).click(); await wait(); await key('Escape'); eq(await page.locator(M + '.as').count(), 0); eq(await lines(), []); yes(await page.evaluate(() => !!F.tbl.state().sel), '칸은 고른 채');
  await key('Escape'); eq(await lines(), ['예시 둘']); eq(await lit(), 1); const on = await tone(page.locator(M + '.tb-row.ls')); eq(await tone(page.locator(M + '.tb-row.ls [data-ci="0"]')), on, '고정 열도 같은 바탕'); yes(on !== await tone(page.locator(M + '.tb-row').first()), '또렷이');
  await page.keyboard.type('가'); await key('Enter'); await wait(); eq(await page.evaluate(() => F.set.menu.editing()), false); eq(await lines(), ['예시 둘']);
  await key('Escape'); eq(await lines(), []); eq(await lit(), 0); await clear(); await key('Delete'); await wait(); eq(await asks(), []); eq(await sent('trash'), []);
});
await t('여러 줄 지우기: Shift+↓ · Shift+누름 · Del = 경고 한 번(같이 가는 기록 수) · 취소 = 고름 그대로 · 확인 = trash 한 번 · Ctrl+Z 한 번 = restore 한 번', async () => {
  const n0 = await names(); await (await cell(1, '이름')).click(); await key('Escape'); await key('Escape'); await key('Shift+ArrowDown'); eq(await lines(), ['예시 둘', '예시 셋']); await (await cell(3, '이름')).click({ modifiers: ['Shift'] }); eq(await lines(), ['예시 둘', '예시 셋', '예시 넷']); await rows('1-picked');
  await clear(); await key('Delete'); await key('Delete'); await wait(); eq(await asks(), ['3명 삭제']); eq(await page.locator('.ak-s').innerText(), "'예시 둘' 외 2명 · 휴지통으로"); eq(await page.locator('.ak-l li').allInnerTexts(), ['같이 휴지통으로 가는 기록: 성적 3개']); await rows('2-ask'); eq((await sent('trash')).length, 0);
  await key('Escape'); await wait(); eq((await lines()).length, 3, '취소'); eq((await names()).length, 5); await key('Delete'); await wait(); await go(); eq(await names(), ['예시 하나', '예시 다섯']); eq(await asks(), [], '경고는 한 번'); yes((await note()).startsWith('3명 · 휴지통으로 이동했습니다'), await note()); await rows('3-done');
  const T = await sent('trash'); eq(T.length, 1); eq([T[0].confirm, T[0].items.map((x) => x.id)], [true, ['s2', 's3', 's4']]); await key('Control+z'); await wait(); eq(await names(), n0); eq((await sent('restore')).map((q) => q.items.length), [3]);
});
await t('우클릭: 고른 줄 위 = 고른 줄 모두(경고) · 고르지 않은 줄 = 그 줄 하나(경고 없음)', async () => {
  await (await cell(0, '이름')).click(); await key('Escape'); await key('Escape'); await key('Shift+ArrowDown'); await (await cell(1, '이름')).click({ button: 'right' }); eq((await page.locator('.mn-pop .mn-b').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ')), ['삭제 2명']); await rows('4-menu');
  await page.locator('.mn-pop .mn-b').click(); await wait(); eq(await asks(), ['2명 삭제']); await key('Escape'); await wait(); await drop(2); eq(await asks(), []); eq(await names(), ['예시 하나', '예시 둘', '예시 넷', '예시 다섯']);
  await (await cell(0, '이름')).click(); await key('Escape'); await key('Escape'); await key('Delete'); await wait(); eq(await asks(), ['1명 삭제'], '한 줄이어도');
});
await t('막힘: 미리 보기 실패 · 막힌 줄 · 삭제 거절 = 까닭을 알리고 하나도 안 지움', async () => {
  const try1 = async () => { await (await cell(0, '이름')).click(); await wait(); await key('Escape'); await key('Escape'); await key('Shift+ArrowDown'); await key('Delete'); await wait(); };
  await how({ trashPreview: 'net' }); await try1(); eq(await asks(), []); yes((await note()).includes(NET), await note()); await how({ trashPreview: '고정 기록이 가리킴' }); await try1(); yes((await note()).startsWith('지우지 않았습니다 · 고정 기록이 가리킴'), await note()); eq((await sent('trash')).length, 0);
  await how({ trash: '권한이 없습니다' }); await try1(); await go(); yes((await note()).includes('권한이 없습니다'), await note()); eq((await names()).length, 5); eq(await page.evaluate(() => F.hist.undo), false);
});
await t('저장 안 된 새 줄이 섞임: 서버에는 있는 줄만 · 되돌리면 새 줄까지 제자리 · 새 줄만이면 서버에 안 보냄', async () => {
  for (let k = 0; k < 2; k++) await page.locator(M + 'button.tb-end').click(); const n0 = await page.evaluate(() => F.tbl.state().rows); await page.evaluate(() => F.tbl.send({ type: 'pick', row: 'srv:s5', col: '이름' })); await key('Escape'); await key('Shift+ArrowDown'); eq(await lines(), ['예시 다섯', '새 줄']);
  await clear(); await key('Delete'); await wait(); eq(await asks(), ['2명 삭제']); await go(); eq((await sent('trash'))[0].items.map((x) => x.id), ['s5']); eq((await names()).length, 5); await key('Control+z'); await wait(); eq(await page.evaluate(() => F.tbl.state().rows), n0);
  await page.evaluate(() => F.tbl.send({ type: 'pick', row: F.tbl.state().rows[6], col: '이름' })); await key('Escape'); await clear(); await key('Delete'); await wait(); await go(); eq((await names()).length, 6); eq(await page.evaluate(() => F.sent.length), 0);
});
await t('200줄 넘게 고르면 막고 까닭 · 화면 밖 줄은 따라 굴림', async () => {
  await page.evaluate(() => { for (let k = 0; k < 220; k++) F.DB['x' + k] = Object.assign({}, F.DB.s1, { name: '예시 줄' + k }); return F.open(); }); await wait(300); await (await cell(0, '이름')).click(); await key('Escape'); await key('Escape');
  for (let k = 0; k < 20; k++) await key('Shift+ArrowDown'); eq((await lines()).length, 21); yes(await page.locator(M + '.tb-row[data-ri="20"]').evaluate((e) => { const a = e.getBoundingClientRect(), b = e.closest('.tbx').getBoundingClientRect(); return a.top >= b.top && a.bottom <= b.bottom + 1; }), '보임');
  await clear(); await page.evaluate(() => F.tbl.send({ type: 'press', row: F.tbl.state().rows[210], col: '이름', shift: true })); await key('Delete'); await wait(); eq(await asks(), []); yes((await note()).includes('한 번에 200줄까지 지울 수 있습니다 · 지금 고른 줄 211'), await note()); eq(await page.evaluate(() => F.sent.length), 0);
});
await t('고칠 자리(src)가 없는 칸 = 못 고치는 칸', async () => { await page.evaluate(() => { F.lock = '주소'; return F.open(); }); await wait(); await type(0, '주소', '가'); await wait(); eq((await sent('edits')).length, 0); eq(await note(), '바꿀 권한이 없는 칸입니다'); });
await t('아이콘: 표 줄 = 보조창 머리 = 개별 페이지 머리(상태 색) · 줄 · 상태가 바뀌면 같이 · 새 줄 · 메뉴 머리는 메뉴 색', async () => {
  const menu = await tone(page.locator(M + '.pg-ic')), ri = async (n) => tone((await cell(n, '이름')).locator('.ri')), as = () => tone(page.locator(M + '.as-ic')); const a = await ri(1), b = await ri(2); yes(a !== b, '상태마다 다른 색');
  await (await cell(1, '이름')).click(); await wait(); eq(await as(), a); await (await cell(2, '이름')).click(); await wait(); eq(await as(), b); eq(await tone(page.locator(M + '.pg-ic')), menu); await shot('4-icon');
  await (await cell(1, '이름')).click(); await wait(); await page.evaluate(() => F.tbl.send({ type: 'pick', row: 'srv:s2', col: '보류' })); await page.locator(M + '.as .if-r', { hasText: '등록 보류' }).locator('.in-k-b').click(); await wait(300); const c = await ri(1); yes(c !== a, '상태가 바뀌면 다른 색'); eq(await as(), c);
  await page.evaluate(() => { location.hash = '#/' + encodeURIComponent('srv:s2'); }); await wait(300); eq(await tone(page.locator(I + '.pg-ic')), c); await page.locator(I + '.if-r', { hasText: '등록 보류' }).locator('.in-k-b').click(); await wait(300); eq(await tone(page.locator(I + '.pg-ic')), a, '개별 페이지에서 바꿔도'); await shot('5-item');
  await page.evaluate(() => { location.hash = '#/'; }); await wait(300); eq(await ri(1), a); await page.locator(M + 'button.tb-end').click(); await wait(); await page.locator(M + '.tb-row').last().locator('[data-ci="0"]').click(); await wait(); eq(await as(), menu, '새 줄');
});

eq(errs, [], '쪽 오류');
console.log('\n통과 ' + pass + ' · 실패 ' + fail + (bad.length ? '\n실패: ' + bad.join(' / ') : ''));
await browser.close(); server.close();
process.exit(fail ? 1 : 0);
