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
import { SRV } from "/v4/server/server.js"; import { viewSet } from "/v4/view/set.js"; import { toast } from "/v4/frame/toast.js"; import { screenOf } from "/v4/menus/index.js"; const studentList = screenOf((await (await fetch("/v4/menus/menu-spec.sample.json")).json()).flatMap((g) => g.menus).map((m) => { delete m.sort; m.tabs.forEach((t) => delete t.show); return m; }).find((m) => m.key === "학생/학생 목록"), "학생", { all: false, at: () => null, twinOf: () => undefined, icon: () => "" }); import { BRANCH } from "/v4/server/branch.js";
window.hadaMe = { branches: [{ id: "b1", name: "예시 1관" }, { id: "b2", name: "예시 2관" }] };
const DB = {}, OUT = new Set(), F = window.F = { DB, OUT, sent: [], how: null, wait: 0, BRANCH }; let made = 5;
F.opts = [["gender", "남학생", "파랑"], ["gender", "여학생", "파랑"], ["student_status", "신규문의", "노랑"], ["student_status", "등록보류", "회색"], ["student_status", "등록예정", "초록"], ["student_status", "등록", "파랑"], ["student_status", "퇴원", "빨강"], ["inquiry_source", "전화", "파랑"], ["inquiry_source", "방문", "초록"], ["inquiry_source", "신청서", "주황"], ["guardian_relation", "어머니", ""], ["guardian_relation", "아버지", ""], ["guardian_relation", "할머니", ""]].map((x, i) => ({ id: "o" + i, list_key: x[0], name: x[1], color: x[2], ord: String(i) }));
const base = (o) => Object.assign({ name: null, birth: null, birth_estimated: "false", inquired_at: "2026-12-01 01:30:00+00", phone: null, on_hold: "false", school_id: null, gender: null, address: null, inquiry_source: null, remarks: null, memo: null, guardian: null, grade_from: null, status: "신규문의" }, o), HI = F.HI = {}, TODAY = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });   /* HI = 학적 줄 */
const G = F.G = {}; let gn = 0;   /* 보호자 줄 → 연락처들 */
const NM = { sc1: "하다중학교", sc2: "하다고등학교" }, COL = { "이름": "name", "생년월일": "birth", "생년추정": "birth_estimated", "문의일": "inquired_at", "학생번호": "phone", "보류": "on_hold", "학교id": "school_id", "성별": "gender", "주소": "address", "문의경로": "inquiry_source", "학년기준": "grade_from", "특이사항": "remarks", "메모": "memo" };
[["예시 하나", "등록"], ["예시 둘", "신규문의"], ["예시 셋", "퇴원"], ["예시 넷", "등록"], ["예시 다섯", "등록예정"]].forEach((x, i) => { DB["s" + (i + 1)] = base({ name: x[0], status: x[1], phone: "010-0000-000" + (i + 1), birth: i === 1 ? "2012-01-01" : "2013-05-06", birth_estimated: String(i === 1), grade_from: i === 1 ? "2018" : "2019" }); });
const row = (id) => { const d = DB[id], C = { "학생id": { v: id }, "상태": { v: d.status }, "학교": { v: NM[d.school_id] || null, src: { t: "schools", id: d.school_id, c: "name" } }, "학년": { v: hadaPreview.gradeLabel(hadaPreview.gradeN(d, TODAY)) } }; Object.keys(COL).forEach((k) => { C[k] = { v: d[COL[k]], src: { t: "students", id, c: COL[k] } }; }); C["보호자"] = { v: d.guardian }; C["학교id"].src = d.school_id ? { t: "schools", id: d.school_id, c: "id" } : null; if (F.lock) delete C[F.lock].src; return { row: id, cells: C }; };
const state = (id) => { const d = DB[id]; return { birth: d.birth, birth_estimated: d.birth_estimated === "true", grade_from: d.grade_from == null ? null : Number(d.grade_from), school_id: d.school_id, rows: (HI[id] || []).map((x) => Object.assign({}, x)) }; };
let hn = 0; const keep = (id, s) => { Object.assign(DB[id], { birth: s.birth, birth_estimated: String(s.birth_estimated), grade_from: s.grade_from == null ? null : String(s.grade_from), school_id: s.school_id }); HI[id] = s.rows.map((x) => ({ id: x.id || "h" + ++hn, level: x.level, school_id: x.school_id, starts_on: x.starts_on, ends_on: x.ends_on })); };
/* 맞추기: 서버와 같은 계산(hada-preview.js)으로 답함 */
const sync = (q) => { const P = q.ids.map((id) => ({ id, before: state(id), p: hadaPreview.sync(state(id), state(id).rows, q.by, q.over || null, TODAY) })), go = P.filter((x) => !x.p.skip), A = go.filter((x) => x.p.ask.length); if (A.length && !q.over) return { ok: false, need_over: true, why: "적어 둔 값이 바뀝니다", ask: A.map((x) => ({ id: x.id, changes: x.p.ask })) };
  go.forEach((x) => keep(x.id, x.p)); return { ok: true, items: go.map((x) => ({ id: x.id, before: x.before, after: state(x.id) })).filter((x) => JSON.stringify(x.before) !== JSON.stringify(x.after)), skipped: P.filter((x) => x.p.skip).map((x) => ({ id: x.id, why: x.p.skip })) }; };
const ans = (q) => { const f = F.how && F.how[q.op];
  if (f === "net") throw new Error("끊김"); if (f) return { ok: false, why: f };
  if (q.op === "slice") return { ok: true, rows: q.name === "학생목록" ? Object.keys(DB).filter((id) => !OUT.has(id) && (!q.eq || (q.eq["보호자"] ? q.eq["보호자"] === DB[id].guardian : q.eq["학생id"].includes(id)))).map(row)
    : q.name === "학적목록" ? (HI[q.eq["학생id"]] || []).map((x) => ({ row: x.id, cells: { "학교구분": { v: x.level }, "학교id": { v: x.school_id }, "시작달": { v: x.starts_on }, "끝달": { v: x.ends_on } } }))
    : q.name === "연락처목록" ? (G[q.eq["보호자id"]] || []).map((x) => ({ row: x.id, cells: { "관계": { v: x.relation }, "이름": { v: x.name }, "번호": { v: x.phone }, "우선": { v: String(x.is_primary) } } }))
    : q.name === "학교목록" ? Object.keys(NM).map((id) => ({ row: id, cells: { "이름": { v: NM[id] }, "학교구분": { v: id === "sc1" ? "중학교" : "고등학교" }, "사용": { v: "true" } } }))
    : q.name === "학년목록" ? ["6세", "7세", "초1", "초6", "중1", "중2", "중3", "고1", "고3", "N수", "모르는 학년"].map((n, i) => ({ row: "g" + i, cells: { "이름": { v: n }, "순서": { v: String(i) }, "사용": { v: String(n !== "고3") } } }))
    : F.opts.map((x) => ({ row: x.id, cells: { "목록": { v: x.list_key }, "값": { v: x.name }, "순서": { v: x.ord }, "색": { v: x.color, src: F.poor ? null : { t: "option_items", id: x.id, c: "color" } }, "사용": { v: "true" } } })) };
  /* 학적 · 가족: 서버와 같은 약속의 작은 흉내 */
  const T0 = q.items && q.items[0] && (q.items[0].t || (q.items[0].src && q.items[0].src.t)), cop = (x) => JSON.parse(JSON.stringify(x));
  if (T0 === "student_schools") { const sid = q.op === "create" ? q.items[0].values.student_id : Object.keys(HI).find((k) => HI[k].some((x) => x.id === (q.items[0].id || q.items[0].src.id))), st = state(sid), old = new Set(st.rows.map((x) => x.id)); let p = { school_id: st.school_id, rows: st.rows };
    const lv = (id) => (id === "sc1" ? "중학교" : "고등학교"), L = q.op === "create" ? q.items.map((x) => ({ kind: "add", school_id: x.values.school_id || null, level: x.values.school_id ? lv(x.values.school_id) : x.values.level, starts_on: x.values.starts_on || null, ends_on: x.values.ends_on || null })) : q.op === "trash" ? q.items.map((x) => ({ kind: "trash", id: x.id })) : q.items.map((x) => ({ kind: "edit", id: x.src.id, col: x.src.c, value: x.value, level: x.src.c === "school_id" && x.value ? lv(x.value) : undefined }));
    if (q.op === "edits" && q.items.some((x) => (HI[sid].find((y) => y.id === x.src.id)[x.src.c] || null) !== x.expect)) return { ok: false, why: "다른 곳에서 먼저 고쳤습니다" };
    L.forEach((op) => { p = hadaPreview.history(p.rows, op, TODAY, p.school_id); }); keep(sid, Object.assign(st, { school_id: p.school_id, rows: p.rows })); return { ok: true, made: q.op === "create" ? [{ t: "student_schools", id: HI[sid].find((x) => !old.has(x.id) && x.school_id === (q.items[0].values.school_id || null)).id }] : [] }; }
  const famOf = (sid) => ({ guardian: DB[sid].guardian, rows: cop(G[DB[sid].guardian] || []) }), done = (sid, was, more) => ({ ok: true, items: JSON.stringify(was) === JSON.stringify(famOf(sid)) ? [] : [{ id: sid, before: was, after: famOf(sid) }], siblings: Object.keys(DB).filter((k) => k !== sid && DB[k].guardian && DB[k].guardian === DB[sid].guardian).map((k) => ({ id: k, name: DB[k].name })), hidden: 0, same: [], ...more });
  if (q.op === "contactSave") { const sid = q.student, was = famOf(sid), g = DB[sid].guardian || (DB[sid].guardian = "g" + ++gn), L = G[g] || (G[g] = []); let same = [];
    if (q.items.some((it) => it.set && "memo" in it.set)) return { ok: false, why: "모르는 칸" };   /* 보호자 메모는 없앰(대표 261223) */
    for (const it of q.items) { if (it.trash) { G[g] = G[g].filter((x) => x.id !== it.id); continue; } let x = L.find((y) => y.id === it.id); if (x && Object.keys(it.expect).some((c) => String(x[c] == null ? "" : x[c]) !== String(it.expect[c] == null ? "" : it.expect[c]))) return { ok: false, why: "다른 곳에서 먼저 고쳤습니다" }; if (!x) L.push((x = { id: "c" + ++gn, name: null, is_primary: !L.length }));
      Object.keys(it.set).forEach((c) => { if (c === "is_primary") L.forEach((y) => { y.is_primary = y === x; }); else x[c] = it.set[c]; });
      if (it.set.phone) same = Object.keys(DB).filter((k) => k !== sid && DB[k].guardian && DB[k].guardian !== g && G[DB[k].guardian].some((y) => y.phone === it.set.phone)).map((k) => ({ id: k, name: DB[k].name })); }
    if (G[g].length && !G[g].some((x) => x.is_primary)) G[g][0].is_primary = true; return done(sid, was, { same }); }
  if (q.op === "siblingLink") { const was = famOf(q.student), a = DB[q.student].guardian || DB[q.with].guardian || "g" + ++gn, b = DB[q.with].guardian; G[a] = G[a] || []; if (b && b !== a) (G[b] || []).forEach((x) => { if (!G[a].some((y) => y.phone === x.phone)) G[a].push(Object.assign({}, x, { is_primary: !G[a].length })); }); DB[q.student].guardian = DB[q.with].guardian = a; return Object.assign(done(q.student, was), { items: [{ id: q.student, before: was, after: famOf(q.student), w: [q.with, b] }] }); }
  if (q.op === "siblingUnlink") { const sid = q.student, g = DB[sid].guardian, was = famOf(sid), n = "g" + ++gn; G[n] = cop(G[g]).map((x) => Object.assign(x, { id: "c" + ++gn })); DB[sid].guardian = n; return { ok: true, items: [{ id: sid, before: was, after: famOf(sid) }], siblings: [], hidden: 0, same: [] }; }
  if (q.op === "familyUndo") { q.items.forEach((x) => { DB[x.id].guardian = x.before.guardian; if (x.before.guardian) G[x.before.guardian] = cop(x.before.rows); if (x.w) DB[x.w[0]].guardian = x.w[1]; }); return { ok: true }; }
  const OI = (id) => F.opts.find((x) => x.id === id); F.OI = OI;
  if (q.op === "create" && q.items[0].t === "option_items") { const id = "n" + F.opts.length; F.opts.push(Object.assign({ id, color: null }, q.items[0].values)); return { ok: true, made: [{ t: "option_items", id }] }; }
  if (q.op === "edits" && q.items[0].src.t === "option_items") { if (q.items.some((x) => OI(x.src.id)[x.src.c] !== x.expect)) return { ok: false, why: "다른 곳에서 먼저 고쳤습니다" }; if (q.items.some((x) => x.src.c === "name" && OI(x.src.id).name === "신청서")) return { ok: false, why: "잠긴 항목" }; q.items.forEach((x) => { const o = OI(x.src.id), was = o.name; o[x.src.c] = x.value; if (x.src.c === "name") Object.values(DB).forEach((d) => { if (d.inquiry_source === was) d.inquiry_source = x.value; }); }); return { ok: true, results: [] }; }
  if (q.op === "tables") return { ok: true, optionLists: { gender: { closed: true }, inquiry_source: { closed: false }, guardian_relation: { closed: false } }, tables: { students: { icon: { "색": { "칸": "status", "목록": "student_status", "끝맞춤": { " 등록": "등록" }, "먼저": [{ "칸": "수강.paused", "열": "휴원중", "값": "true", "색": "회색" }] } } } } };
  if (q.op === "edits") { if (q.items.length > 20 || q.items.some((x) => DB[x.src.id][x.src.c] !== x.expect)) return { ok: false, why: "다른 곳에서 먼저 고쳤습니다" }; q.items.forEach((x) => { DB[x.src.id][x.src.c] = x.value; if (x.src.c === "on_hold") DB[x.src.id].status = x.value === "true" ? "등록보류" : "신규문의"; }); return { ok: true, results: [] }; }
  if (q.op === "schoolSync") return sync(q);
  if (q.op === "schoolSyncUndo") { if (q.items.some((x) => JSON.stringify(state(x.id)) !== JSON.stringify(x.after))) return { ok: false, why: "그 뒤에 값이 바뀌어 되돌릴 수 없음" }; q.items.forEach((x) => keep(x.id, x.before)); return { ok: true }; }
  if (q.op === "create") { const id = "s" + (++made); DB[id] = base(q.items[0].values); return { ok: true, made: [{ t: "students", id }] }; }
  if (q.op === "trashPreview") return { ok: true, rows: [{ t: "students", label: "학생", n: q.items.length }].concat(q.items.some((x) => x.id === "s4") ? [{ t: "scores", label: "성적", n: 3 }] : []) };
  if (q.op === "trash") { if (q.items.some((x) => x.id === "s4") && !q.confirm) return { ok: false, need_confirm: true, why: "휴지통에서 되살릴 수 있습니다", rows: [{ t: "enrollments", label: "수강", n: 2 }, { t: "scores", label: "성적", n: 3 }] }; q.items.forEach((x) => OUT.add(x.id)); return { ok: true }; }
  q.items.forEach((x) => OUT.delete(x.id)); return { ok: true }; };
SRV.call = (q) => { F.sent.push(JSON.parse(JSON.stringify(q))); return new Promise((ok) => setTimeout(ok, F.wait)).then(() => ans(q)); };
let set; const here = () => { const p = location.hash.split("/"); return { row: p[1] ? decodeURIComponent(p[1]) : null, tab: "" }; };
F.kept = {}; const prefs = { get: async (k) => F.kept[k], set: async (k, v) => { F.kept[k] = JSON.parse(JSON.stringify(v)); return { ok: true }; } };
F.open = () => { if (set) set.destroy(); set = viewSet(document.getElementById("set"), F.tabs ? studentList : Object.create(studentList, { cuts: { value: null } }), { hist: (h) => { F.hist = h; }, sign: () => ({ place: "예시 1관", name: "예시 사용자" }), notice: toast, prefs: F.keep ? prefs : undefined, go: (l) => { location.hash = "#/" + (l.row ? encodeURIComponent(l.row) : ""); } }); F.set = set; set.show(here()); return set.menu.ready(0).then(() => { F.tbl = set.menu.table(0); F.spec = studentList; /* 탭 조건을 뺀 채(모두 보임)로 시험 — 탭은 F.tabs 를 켠 시험에서 */ }); };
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
const page = await (await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })).newPage();
const errs = []; page.on('pageerror', (e) => errs.push(String(e)));

let pass = 0, fail = 0; const bad = [];
const eq = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error((what || '값') + ': ' + JSON.stringify(a) + ' ≠ ' + JSON.stringify(b)); };
const yes = (v, what) => { if (!v) throw new Error(what + ' 가 아님'); };
async function t(name, fn) {
  if (process.env.ONLY && !name.includes(process.env.ONLY)) return;
  await page.goto('about:blank'); await page.goto(URL0); await page.waitForFunction(() => window.F && F.tbl); await page.waitForSelector('.tb-row');
  try { await fn(); pass++; console.log('  통과  ' + name); } catch (e) { fail++; bad.push(name); console.log('  실패  ' + name + '\n        ' + String(process.env.ONLY ? e.stack : e.message).split('\n').slice(0, process.env.ONLY ? 4 : 1).join(' ')); }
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
const A = M + '.as ', subs = (k) => page.locator(A + '[data-part="' + k + ' 리스트"] .sl-r').evaluateAll((L) => L.map((e) => [...e.querySelectorAll('.sl-1,.sl-2,.sl-c')].map((x) => x.textContent).join(' | ') + (e.classList.contains('on') ? ' *' : '')));
const W = '.sw ', aside = async (ri) => { await (await cell(ri, '이름')).click(); await page.waitForSelector(A + '.sl-add'); await wait(300); }, plus = (k) => page.click(A + '[data-part="' + k + ' 리스트"] .sl-add'), pickRow = (k, i) => page.locator(A + '[data-part="' + k + ' 리스트"] .sl-b').nth(i).click();
const field = async (label, v) => { const f = page.locator(W + '.if-r', { has: page.locator('.if-l', { hasText: new RegExp('^' + label + '$') }) }); await f.locator('.if-v').click(); if (v == null) return; await page.keyboard.type(v); await key('Enter'); }, choose = async (label, t) => { await field(label); if (!(await page.locator(W + '.pk-pop').count())) await field(label); await page.locator(W + '.pk-row', { hasText: t }).click(); }, winT = () => page.evaluate(() => { const e = document.querySelector('.sw .sw-t'); return e ? e.textContent : ''; }), labels = (s) => page.locator(s + '.if-l').allInnerTexts();
const how = (h) => page.evaluate((h) => { F.how = h; }, h), db = (id, c) => page.evaluate(([id, c]) => F.DB[id][c], [id, c]);
const names = () => page.evaluate(() => F.tbl.state().rows.map((r) => F.spec.rowTitle(r)));
const asideX = async () => { await page.click(M + '[data-pg="asidex"]'); await wait(300); };   /* 추가하면 열린 보조창 닫기 */
const drop = async (ri) => { await (await cell(ri, '이름')).click({ button: 'right' }); await page.locator('.mn-pop .mn-b', { hasText: '삭제' }).click(); await wait(); };
const tone = (l) => l.first().evaluate((e) => getComputedStyle(e).backgroundColor), ink = (l) => l.first().evaluate((e) => getComputedStyle(e).color);   /* ink = 아이콘의 선 색: 머리는 상자 안의 선, 줄은 선만이라 선 색이 같아야 함 */
const NET = '연결에 문제가 있습니다';
/* 정보 줄의 읽기 모드 · 편집 모드(info/modes.js): R 자리의 「편집」 · 「저장」 · 「취소」 */
const im = async (R, k) => { await page.locator(R + '[data-im="' + k + '"]').click(); await wait(); };

console.log('학생 목록 + 가짜 창구');

await t('고치기: 보낸 말(칸 자리 · 값 · 옛 값) · 정상이면 알림 없음 · 되돌리기 · 다시 하기도 서버로', async () => {
  await clear(); await type(0, '이름', '예시 새이름'); await wait(); eq(await text(0, '이름'), '예시 새이름'); eq(await db('s1', 'name'), '예시 새이름'); eq(await note(), '없음');
  eq((await sent('edits'))[0], { op: 'edits', items: [{ src: { t: 'students', id: 's1', c: 'name' }, value: '예시 새이름', expect: '예시 하나' }] }); eq((await sent('slice')).filter((q) => q.name === '학생목록').map((q) => q.eq), [{ '학생id': ['s1'] }]);
  await key('Control+z'); await wait(); eq(await db('s1', 'name'), '예시 하나'); eq(await text(0, '이름'), '예시 하나'); await key('Control+y'); await wait(); eq(await db('s1', 'name'), '예시 새이름');
});
await t('고르기 · 체크 · 추정 생년월일: 학교는 id 로 · 생년월일을 고치면 추정이 꺼지고 학년은 그대로 · 되돌리면 추정도 돌아옴', async () => {
  await page.evaluate(() => F.tbl.send({ type: 'pick', row: 'srv:s1', col: '학교' })); await wait(); await page.locator(M + '.tbx').press('Enter'); await wait(250); await page.keyboard.type('하다중'); await key('Enter'); await wait(); eq(await db('s1', 'school_id'), 'sc1'); eq(await page.evaluate(() => F.spec.text('srv:s1', '학교')), '하다중학교');
  eq(await text(1, '생년월일'), '2012(추정)'); await clear(); await page.evaluate(() => { F.tbl.send({ type: 'pick', row: 'srv:s1', col: '생년월일' }); }); await wait(); await key('Control+c'); await key('ArrowDown'); await key('Control+v'); await wait(300);
  eq((await sent('edits'))[0].items.map((x) => [x.src.c, x.value, x.expect]), [['birth', '2013-05-06', '2012-01-01'], ['birth_estimated', 'false', 'true']]); eq(await text(1, '생년월일'), '2013.05.06'); eq(await page.evaluate(() => F.spec.text('srv:s2', '학년')), '중2', '학년은 그대로');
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
  await page.evaluate(() => { F.wait = 250; }); await clear(); await page.locator(M + '[data-add]').click(); await wait(); eq((await names()).length, 6); eq((await sent('create')).length, 0); await page.keyboard.type('예시 새학생'); await key('Enter'); await wait(60);
  await page.evaluate(() => { const T = F.tbl; T.send({ type: 'pick', row: T.state().rows[5], col: '주소' }); T.focus(); }); await page.keyboard.type('예시 주소'); await key('Enter'); await wait(1200); eq((await sent('create')).map((q) => q.items), [[{ t: 'students', values: { branch_id: 'b1', name: '예시 새학생' } }]]);
  eq((await names())[5], '예시 새학생'); eq(await text(5, '상태'), '신규문의'); eq(await text(5, '주소'), '예시 주소'); eq((await sent('edits')).length, 1); await page.evaluate(() => { F.wait = 0; }); await shot('2-added');
  await key('Control+z'); await wait(); eq(await text(5, '주소'), ''); await key('Control+z'); await wait(); eq((await names()).length, 5); eq((await sent('trash'))[0].items, [{ t: 'students', id: 's6' }]); await key('Control+y'); await wait(); eq((await names()).length, 6); eq((await sent('restore')).length, 1);
});
await t('추가 거절 = 적은 것 그대로 · 이유 · 고치면 다시 보냄 / 전체 관이면 줄을 만들지 않고 알림', async () => {
  await how({ create: '값이 맞지 않습니다' }); await page.locator(M + '[data-add]').click(); await wait(); await page.keyboard.type('예시 새학생'); await key('Enter'); await wait(); yes((await note()).startsWith('값이 맞지 않습니다'), await note()); eq((await names()).length, 6); eq(await page.locator(M + '.cl-bad .in-t-err').innerText(), '값이 맞지 않습니다');
  await how(null); await clear(); await key('Control+a'); await page.keyboard.type('예시 고침'); await key('Enter'); await wait(); eq((await sent('create')).length, 1); eq((await names())[5], '예시 고침'); eq(await page.locator(M + '.cl-bad').count(), 0);
  await page.evaluate(() => F.BRANCH.set(-1)); await page.locator(M + '[data-add]').click(); await wait(); yes((await note()).startsWith('전체 관에서는'), await note()); eq((await names()).length, 6); await page.evaluate(() => F.BRANCH.set(0));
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
  const his = () => page.evaluate(() => F.hist), line = (R, n) => page.locator(R + '.if-r', { hasText: n }).locator('input').first(), put = async (R, v) => { await im(R, 'edit'); await line(R, '학생 연락처').click(); await line(R, '학생 연락처').fill(v); await key('Enter'); await wait(); eq(await db('s1', 'phone'), was, '저장 전에는 안 보냄'); await im(R, 'save'); };
  eq(await his(), { undo: false, redo: false }); await (await cell(0, '학생번호')).click(); await wait(); const was = await db('s1', 'phone'); eq(await page.locator(M + '.as .if-r input:not([readonly])').count(), 0, '읽기 모드 = 적을 입력 없음');
  await put(M + '.as ', '010-0000-0009'); yes((await db('s1', 'phone')) !== was, '고쳐짐'); eq(await his(), { undo: true, redo: false }); await line(M + '.as ', '학생 연락처').click(); await line(M + '.as ', '학생 연락처').click(); await wait(); yes(await page.evaluate(() => !!document.activeElement.closest('.as')), '초점은 보조창'); { const L = page.locator(M + '.as .if-r', { hasText: '성별' }); await L.click(); await wait(300);  eq(await page.locator('.pk-pop').count(), 0, '고르기 판이 안 열림'); await line(M + '.as ', '학생 연락처').click(); } eq(await page.evaluate(() => F.set.menu.editing()), false, '읽기 모드 = 안 열림');
  await key('Control+z'); await wait(); eq(await db('s1', 'phone'), was); eq(await page.evaluate(() => F.set.menu.editing()), false, '입력창이 열리지 않음'); eq(await his(), { undo: false, redo: true }); await key('Control+y'); await wait(); yes((await db('s1', 'phone')) !== was, '다시 함');
  await im(M + '.as ', 'edit'); await line(M + '.as ', '주소').click(); await line(M + '.as ', '주소').click(); await page.keyboard.type('가나'); await key('Control+z'); await wait(); eq(await his(), { undo: true, redo: false }, '적는 중에는 표를 되돌리지 않음'); await key('Escape'); await wait();
  await page.evaluate(() => { location.hash = '#/' + encodeURIComponent('srv:s1'); }); await wait(300); await line(I, '학생 연락처').click(); await key('Control+z'); await wait(); eq(await db('s1', 'phone'), was); await page.evaluate(() => F.set.back('now')); await wait(); yes((await db('s1', 'phone')) !== was, '상단 바 단추 길');
});
await t('삭제에 확인이 필요함: 개수를 보여 주고 취소 = 그대로 · 확인 = confirm 으로 다시', async () => {
  await drop(3); eq(await page.locator('.ak-l li').allInnerTexts(), ['수강 2개', '성적 3개', '휴지통에서 되살릴 수 있습니다']); await shot('3-confirm'); await key('Escape'); await wait(); eq(await page.locator('.ak').count(), 0); eq((await names()).length, 5);
  await drop(3); await page.locator('.ak-b.ok').click(); await wait(); eq((await names()).length, 4); eq((await sent('trash')).at(-1).confirm, true); await key('Control+z'); await wait(); eq((await names())[3], '예시 넷');
});
const lines = () => page.evaluate(() => { const L = F.tbl.state().line; return L ? L.rows.map((r) => F.spec.rowTitle(r) || '새 줄') : []; }), lit = () => page.locator(M + '.tb-row.ls').count(), asks = () => page.locator('.ak-t').allInnerTexts(), go = async () => { await page.locator('.ak-b.ok').click(); await wait(); };
await t('줄 고름: 첫 Esc = 보조창 닫기 · 다음 = 줄 고름 · 또 한 번 = 풀림 · 고름 없이 Del 은 하는 일 없음', async () => {
  await (await cell(1, '이름')).click(); await wait(); await key('Escape'); eq(await page.locator(M + '.as').count(), 0); eq(await lines(), []); yes(await page.evaluate(() => !!F.tbl.state().sel), '칸은 고른 채');
  await key('Escape'); eq(await lines(), ['예시 둘']); eq(await lit(), 1); const on = await tone(page.locator(M + '.tb-row.ls')); eq(await tone(page.locator(M + '.tb-row.ls [data-ci="0"]')), on, '고정 열도 같은 바탕'); yes(on !== await tone(page.locator(M + '.tb-row[data-ri="0"]')), '또렷이');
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
  await (await cell(0, '이름')).click(); await key('Escape'); await key('Escape'); await key('Shift+ArrowDown'); await (await cell(1, '이름')).click({ button: 'right' }); eq((await page.locator('.mn-pop .mn-b').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ')), ['등록 보류 1명', '생년월일로 맞추기 2명', '삭제 2명']); await rows('4-menu');
  await page.locator('.mn-pop .mn-b', { hasText: '삭제' }).click(); await wait(); eq(await asks(), ['2명 삭제']); await key('Escape'); await wait(); await drop(2); eq(await asks(), []); eq(await names(), ['예시 하나', '예시 둘', '예시 넷', '예시 다섯']);
  await (await cell(0, '이름')).click(); await key('Escape'); await key('Escape'); await key('Delete'); await wait(); eq(await asks(), ['1명 삭제'], '한 줄이어도');
});
await t('막힘: 미리 보기 실패 · 막힌 줄 · 삭제 거절 = 까닭을 알리고 하나도 안 지움', async () => {
  const try1 = async () => { await (await cell(0, '이름')).click(); await wait(); await key('Escape'); await key('Escape'); await key('Shift+ArrowDown'); await key('Delete'); await wait(); };
  const off = async (why) => { yes((await page.locator('.ak [role="status"]').innerText()).includes(why), why); yes(await page.locator('.ak-b.ok').isDisabled(), '삭제 꺼짐'); await key('Enter'); await wait(); eq(await asks(), [], 'Enter = 취소'); };
  await how({ trashPreview: 'net' }); await try1(); await off(NET); await how({ trashPreview: '고정 기록이 가리킴' }); await try1(); await rows('5-blocked'); await off('고정 기록이 가리킴'); eq((await sent('trash')).length, 0);
  await how({ trash: '권한이 없습니다' }); await try1(); await go(); yes((await note()).includes('권한이 없습니다'), await note()); eq((await names()).length, 5); eq(await page.evaluate(() => F.hist.undo), false);
});
await t('확인 창은 답을 기다리지 않고 바로: 확인하는 중 → 같이 가는 기록 · 보기 전에 누르면 confirm 없이 보내고 서버가 되물음 · 되물음 취소 = 제자리로', async () => {
  const n0 = await names(), pick = async () => { await page.evaluate(() => F.tbl.send({ type: 'pick', row: 'srv:s3', col: '이름' })); await key('Escape'); if (!(await lines()).length) await key('Escape'); await key('Shift+ArrowDown'); eq(await lines(), ['예시 셋', '예시 넷']); await page.evaluate(() => { F.wait = 500; }); await clear(); await key('Delete'); };
  await pick(); eq(await asks(), ['2명 삭제'], '바로 뜸'); eq(await page.locator('.ak [role="status"]').innerText(), '확인하는 중'); await rows('6-wait'); await wait(700); eq(await page.locator('.ak-l li').allInnerTexts(), ['같이 휴지통으로 가는 기록: 성적 3개']); await go(); eq((await names()).length, 3); await wait(700); eq((await sent('trash')).map((q) => !!q.confirm), [true]); await key('Control+z'); await wait(1300); eq(await names(), n0);
  await pick(); await page.locator('.ak-b.ok').click(); eq((await names()).length, 3, '먼저 빠짐'); await wait(1300); eq((await sent('trash')).map((q) => !!q.confirm), [false]); eq(await page.locator('.ak-l li').allInnerTexts(), ['수강 2개', '성적 3개', '휴지통에서 되살릴 수 있습니다']); await key('Escape'); await wait(); eq(await names(), n0); eq(await page.evaluate(() => F.OUT.size), 0);
});
await t('지운 뒤 다른 창에서 줄이 더 빠져도 되돌린 줄은 위에 있던 줄 아래 제자리', async () => {
  await page.evaluate(() => F.tbl.send({ type: 'pick', row: 'srv:s4', col: '이름' })); await key('Escape'); if (!(await lines()).length) await key('Escape'); await key('Delete'); await wait(); await go(); eq((await names()).length, 4);
  await page.evaluate(() => { F.OUT.add('s1'); F.OUT.add('s2'); const D = Date.now; Date.now = () => D() + 1e7; window.dispatchEvent(new Event('focus')); Date.now = D; }); await wait(); eq(await names(), ['예시 셋', '예시 다섯']); await key('Control+z'); await wait(); eq(await names(), ['예시 셋', '예시 넷', '예시 다섯']);
});
await t('추가하고 아무것도 안 적은 채 보조창을 닫으면 그 빈 줄이 사라짐(되돌리기에도 없음) · 적은 것이 있으면 남음', async () => {
  const n = (await names()).length, add = () => page.locator(M + '[data-add]').click(); await add(); await wait(); eq((await names()).length, n + 1); await asideX(); await wait(); eq((await names()).length, n); eq(await page.locator(A).first().isVisible(), false); await key('Control+z'); await wait(); eq((await names()).length, n);
  await add(); await wait(); await page.keyboard.type('예시 적던 이름'); await asideX(); await wait(400); eq((await names()).length, n + 1);
});
await t('저장 안 된 새 줄이 섞임: 서버에는 있는 줄만 · 되돌리면 새 줄까지 제자리 · 새 줄만이면 서버에 안 보냄', async () => {
  for (let k = 0; k < 3; k++) await page.locator(M + '[data-add]').click(); await asideX(); const n0 = await page.evaluate(() => F.tbl.state().rows); await page.evaluate(() => F.tbl.send({ type: 'pick', row: 'srv:s5', col: '이름' })); await key('Escape'); await key('Shift+ArrowDown'); eq(await lines(), ['예시 다섯', '새 줄']);
  await clear(); await key('Delete'); await wait(); eq(await asks(), ['2명 삭제']); await go(); eq((await sent('trash'))[0].items.map((x) => x.id), ['s5']); eq((await names()).length, 5); await key('Control+z'); await wait(); eq(await page.evaluate(() => F.tbl.state().rows), n0);
  await page.evaluate(() => F.tbl.send({ type: 'pick', row: F.tbl.state().rows[6], col: '이름' })); await key('Escape'); await clear(); await key('Delete'); await wait(); await go(); eq((await names()).length, 6); eq(await page.evaluate(() => F.sent.length), 0);
});
await t('200줄 넘게 고르면 막고 까닭 · 화면 밖 줄은 따라 굴림', async () => {
  await page.evaluate(() => { for (let k = 0; k < 220; k++) F.DB['x' + k] = Object.assign({}, F.DB.s1, { name: '예시 줄' + k }); return F.open(); }); await wait(300); await (await cell(0, '이름')).click(); await key('Escape'); await key('Escape');
  for (let k = 0; k < 20; k++) await key('Shift+ArrowDown'); eq((await lines()).length, 21); yes(await page.locator(M + '.tb-row[data-ri="20"]').evaluate((e) => { const a = e.getBoundingClientRect(), b = e.closest('.tbx').getBoundingClientRect(); return a.top >= b.top && a.bottom <= b.bottom + 1; }), '보임');
  await clear(); await page.evaluate(() => F.tbl.send({ type: 'press', row: F.tbl.state().rows[210], col: '이름', shift: true })); await key('Delete'); await wait(); yes((await page.locator('.ak [role="status"]').innerText()).includes('한 번에 200줄까지 지울 수 있습니다 · 지금 고른 줄 211')); yes(await page.locator('.ak-b.ok').isDisabled(), '삭제 꺼짐'); eq(await page.evaluate(() => F.sent.length), 0);
});
await t('고칠 자리(src)가 없는 칸 = 못 고치는 칸', async () => { await page.evaluate(() => { F.lock = '주소'; return F.open(); }); await wait(); await type(0, '주소', '가'); await wait(); eq((await sent('edits')).length, 0); eq(await note(), '권한이 없습니다'); await page.evaluate(() => { F.lock = '성별'; return F.open(); }); await wait(); await (await cell(0, '이름')).click(); await wait(300); const L = page.locator('.if-r:visible').filter({ has: page.locator('.if-l', { hasText: /^성별$/ }) }); await L.click(); await wait(300); if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'lock.png') }); eq(await L.locator('[title="권한이 없습니다"] svg').count(), 1); });
// ── 학년 고르기 · 맞추기 ⟳ ──
const line = (R, n) => page.locator(R + '.if-r').filter({ has: page.locator('.if-l', { hasText: new RegExp('^' + n + '$') }) }), act = (n) => line(I, n).locator('.if-a'), state = (id) => page.evaluate((id) => { const d = F.DB[id]; return [d.birth, d.birth_estimated, d.grade_from, (F.HI[id] || []).map((x) => [x.level, x.starts_on, x.ends_on])]; }, id);
const item = async (id) => { await page.evaluate((r) => { location.hash = '#/' + encodeURIComponent(r); }, 'srv:' + id); await wait(250); }, act2 = async (n) => { await act(n).click(); await wait(); }, li = () => page.locator('.ak-l li').allInnerTexts(), btns = async () => (await page.locator('.ak .ak-b').allInnerTexts()).map((x) => x.trim());
const act1 = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'act-' + n + '.png') }); };
const HIST = (id, L) => page.evaluate(([id, L]) => { F.HI[id] = L.map((x, i) => ({ id: id + 'h' + i, level: x[0], school_id: null, starts_on: x[1], ends_on: x[2] })); }, [id, L]);
const pickRows = async (a, n) => { await (await cell(a, '이름')).click(); await wait(); await key('Escape'); await key('Escape'); for (let k = 1; k < n; k++) await key('Shift+ArrowDown'); }, menuGo = async (ri) => { await (await cell(ri, '이름')).click({ button: 'right' }); await page.locator('.mn-pop .mn-b', { hasText: '생년월일로 맞추기' }).click(); await wait(); };
await t('학년 고르기: 표 칸 · 개별 페이지 모두 grade_from 하나만 · 선택지 = 서버 학년목록에서 사용인 것 · 비우면 null · 되돌리기', async () => {
  await page.evaluate(() => F.tbl.send({ type: 'pick', row: 'srv:s1', col: '학년' })); await page.evaluate(() => F.tbl.focus()); await key('Enter'); await wait(250); eq(await page.locator('.pk-row').allInnerTexts(), ['6세', '7세', '초1', '초6', '중1', '중2', '중3', '고1', 'N수']);
  await clear(); await page.locator('.pk-row', { hasText: '고1' }).click(); await wait(); eq((await sent('edits')).map((q) => q.items), [[{ src: { t: 'students', id: 's1', c: 'grade_from' }, value: String((await page.evaluate(() => hadaPreview.schoolYear(new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' })))) - 10), expect: '2019' }]]); eq(await text(0, '학년'), '고1'); eq(await db('s1', 'birth'), '2013-05-06');
  await key('Control+z'); await wait(); eq(await text(0, '학년'), '중1'); await item('s1'); await line(I, '학년').hover(); eq(await line(I, '학년').locator('.if-x').isVisible(), false, '읽기 모드 = × 없음'); await im(I, 'edit'); await line(I, '학년').hover(); await line(I, '학년').locator('.if-x').click(); await wait(); eq(await db('s1', 'grade_from'), '2019', '저장 전에는 안 보냄'); await im(I, 'save'); eq(await db('s1', 'grade_from'), null); yes(await act('학년').isDisabled(), '비면 못 누름');
});
await t('줄 단추: 생년월일 · 학년 = 맞추기, 번호 = ↗ · 값 → × → 단추 · ×가 나타나도 안 움직임 · 모든 줄의 값 칸과 ×가 맞음 · 보조창도 같음', async () => {
  await (await cell(0, '생년월일')).click(); await wait(); eq(await page.locator(M + '.if-a').count(), 3, '보조창도 같은 단추(맞추기 둘 + 번호 ↗)'); await act1('4-aside'); await item('s1'); eq(await page.locator(I + '.if-a').count(), 3); await im(I, 'edit'); eq(await page.locator(I + '.if-a').count(), 3, '편집 모드도 같은 단추');
  eq(await act('생년월일').getAttribute('title'), '생년월일 기준으로 학년 · 학적 맞추기'); eq(await act('학년').getAttribute('aria-label'), '학년 기준으로 생년월일 · 학적 맞추기');
  await line(I, '주소').click(); const a0 = await act('학년').boundingBox(); await line(I, '학년').hover(); const a1 = await act('학년').boundingBox(), x = await line(I, '학년').locator('.if-x').boundingBox(), v = await line(I, '학년').locator('.if-v').boundingBox(); eq(a0, a1); yes(v.x + v.width <= x.x && x.x + x.width <= a1.x, '차례');
  yes(Math.abs(x.y + x.height / 2 - a1.y - a1.height / 2) <= 1, '세로 가운데'); await act1('1-page'); await line(I, '학생이름').hover(); await line(I, '학생 연락처').hover(); const x2 = await line(I, '학생 연락처').locator('.if-x').boundingBox(); eq(x2.x, x.x, '단추 없는 줄의 ×'); eq(new Set(await page.locator(I + '.if-v').evaluateAll((L) => L.map((e) => e.getBoundingClientRect().width))).size, 1);
});
await t('⟳ 생년월일: 물을 것이 없으면 바로 · 학년 · 학적이 맞춰짐 · 학년은 생년월일을 고칠 때 그대로 · Ctrl+Z 한 번 · Ctrl+Y · 이미 맞으면 알림만', async () => {
  await page.evaluate(() => { F.DB.s1.grade_from = '2016'; return F.open(); }); await item('s1'); const was = await state('s1'); await clear(); await act2('생년월일'); eq(await sent('schoolSync'), [{ op: 'schoolSync', ids: ['s1'], by: 'birth' }]); eq(await asks(), []);
  const now = await state('s1'); eq(now.slice(0, 3), ['2013-05-06', 'false', '2019']); eq(now[3].length, 2); eq(await line(I, '학년').locator('.pk-chip').innerText(), '중1'); yes((await note()).startsWith("'예시 하나' · 맞췄습니다"), await note());
  await key('Control+z'); await wait(); eq(await state('s1'), was); eq(await page.evaluate(() => F.hist), { undo: false, redo: true }); await key('Control+y'); await wait(); eq(await state('s1'), now); await key('Control+z'); await wait(); eq(await state('s1'), was); await key('Control+y'); await wait();
  const U = await sent('schoolSyncUndo'); eq(U[0].items, U[2].items); eq([U[1].items[0].before, U[1].items[0].after], [U[0].items[0].after, U[0].items[0].before]); await act2('생년월일'); eq(await note(), '이미 맞춰져 있습니다');
  await page.evaluate(() => F.set.back('was')); await wait(); eq(await state('s1'), was);
});
await t('⟳ 물음: 생년월일이 바뀌면 단추 셋(기본 = 학적만) · 달만이면 둘 · 앞 → 뒤 · 취소 = 그대로', async () => {
  await page.evaluate(() => { F.DB.s1.grade_from = '2016'; }); await HIST('s1', [['중학교', '2025-03-01', '2028-02-01'], ['초등학교', null, null]]); await page.evaluate(() => F.open()); await item('s1'); const was = await state('s1'); await clear(); await act2('학년');
  eq(await asks(), ['적어 둔 값이 바뀝니다']); eq(await li(), ['생년월일 2013.05.06 → 2010(추정)', '중학교 2025.03 ~ 2028.02 → 2023.03 ~ 2026.02']); eq(await btns(), ['취소', '생년월일도 바꾸기', '학적만 맞추기']); eq(await page.evaluate(() => document.activeElement.textContent.trim()), '학적만 맞추기'); await act1('2-ask');
  await key('Escape'); await wait(); eq(await state('s1'), was); eq(await page.evaluate(() => F.hist.undo), false); await act2('학년'); await key('Enter'); await wait(); eq((await sent('schoolSync')).at(-1), { op: 'schoolSync', ids: ['s1'], by: 'grade', over: 'school' }); eq(await db('s1', 'birth'), '2013-05-06');
  await key('Control+z'); await wait(); eq(await state('s1'), was); await act2('학년'); await page.locator('.ak-b', { hasText: '생년월일도 바꾸기' }).click(); await wait(); eq((await sent('schoolSync')).at(-1).over, 'all'); eq((await state('s1')).slice(0, 2), ['2010-01-01', 'true']); eq(await line(I, '생년월일').locator('.if-est').innerText(), '2010(추정)'); await key('Control+z'); await wait(); eq(await state('s1'), was);
  await act2('생년월일'); eq(await btns(), ['취소', '맞추기']); eq(await li(), ['중학교 2025.03 ~ 2028.02 → 2026.03 ~ 2029.02']); await key('Enter'); await wait(); eq((await sent('schoolSync')).at(-1), { op: 'schoolSync', ids: ['s1'], by: 'birth', over: 'school' });
});
await t('⟳ 를 저장하자마자 누름: 적던 값은 「저장」에 모여 가고 그 저장 답이 온 뒤에 맞춤 · 저장이 거절되면 안 보냄 · 그 뒤 Ctrl+Z 도 차례로 · 다른 줄을 적던 중이어도 / 저장 안 한 값이 있는 채 ⟳', async () => {
  await item('s1'); await page.evaluate(() => { F.wait = 150; }); const ops = async () => (await page.evaluate(() => F.sent.map((q) => q.op))).filter((x) => x !== 'slice'), type2 = async (v) => { await im(I, 'edit'); await line(I, '생년월일').click(); await page.keyboard.type(v); }, keep = async () => { await key('Enter'); await page.locator(I + '[data-im="save"]').click(); };   /* Enter 로 값을 모으고 「저장」 → 답을 안 기다리고 곧바로 ⟳ */
  await clear(); await type2('20120304'); await keep(); await act('생년월일').click(); await wait(60); await key('Control+z'); await wait(1400);
  eq(await ops(), ['edits', 'schoolSync', 'schoolSyncUndo']); eq((await state('s1')).slice(0, 3), ['2012-03-04', 'false', '2019']);
  await clear(); await im(I, 'edit'); await line(I, '주소').click(); await page.keyboard.type('예시 주소'); await keep(); await act('생년월일').click(); await wait(900); eq(await ops(), ['edits', 'schoolSync']); eq(await db('s1', 'address'), '예시 주소'); eq(await db('s1', 'grade_from'), '2018');
  await how({ edits: '안 됩니다' }); await clear(); await type2('20110304'); await keep(); await act('생년월일').click(); await wait(900); eq((await sent('schoolSync')).length, 0); eq(await note(), '안 됩니다'); await how(null);
  /* 편집 모드에서 저장 안 한 생년월일이 있는 채 ⟳: 옛 값으로 맞추면 안 됨(안 보내거나 · 적던 값을 먼저 저장) */
  await clear(); await type2('20100304'); await act('생년월일').click(); await wait(900); const O = await ops(); eq(O.includes('schoolSync') && O[0] !== 'edits', false, '저장 안 한 값이 있는데 옛 값으로 맞춤(' + O.join(' → ') + ')'); await page.evaluate(() => { F.wait = 0; });
});
await t('⟳ 키보드: 고른 줄에서 Tab = 단추 · Enter = 누름 · Tab = 다음 줄 · Shift+Tab · Esc = 값으로 / 입력 중 Tab = 다음 줄', async () => {
  await item('s1'); const on = () => page.evaluate(() => { const e = document.activeElement, r = e.closest('.if-r'); return [e.className.split(' ')[0] === 'if-a', r ? r.querySelector('.if-l').textContent : e.tagName + '.' + e.className]; });
  await line(I, '학년').click(); await key('Tab'); eq(await on(), [true, '학년']); await clear(); await key('Enter'); await wait(); eq((await sent('schoolSync')).map((q) => q.by), ['grade']); eq(await on(), [true, '학년']); await key('Escape'); eq(await on(), [false, '학년']); await key('Tab'); await key('Shift+Tab'); eq(await on(), [false, '학년']); await key('Tab'); await key('Tab'); eq((await on())[0], false); yes((await on())[1] !== '학년', '다음 줄');
  await im(I, 'edit'); await line(I, '학년').click(); await key('Tab'); eq(await on(), [true, '학년'], '편집 모드도 같음'); await key('Tab'); eq((await on())[0], false); yes((await on())[1] !== '학년', '편집 모드의 다음 줄');
  await clear(); await line(I, '생년월일').click(); await page.keyboard.type('20120304'); await key('Tab'); await wait(); eq((await on())[0], false); yes((await on())[1] !== '생년월일', '입력 중 Tab'); eq((await sent('edits')).length, 0, '저장 전에는 안 보냄'); await im(I, 'save'); eq(await db('s1', 'birth'), '2012-03-04');
});
await t('이름 옆 상태 배지: 보조창 · 개별 페이지 머리에 점 + 글자 · 정보 줄에는 상태 없음 · 새 줄에는 배지 없음 · 이름이 길면 이름이 줄어듦', async () => {
  await (await cell(0, '이름')).click(); await wait(); const st = await text(0, '상태'), of = (q) => page.locator(q); eq([await of(M + '.as-st').innerText(), await of(M + '.as-st .pk-dot').count(), await of(M + '.if-l', { hasText: /^상태$/ }).filter({ hasText: /^상태$/ }).count()], [st, 1, 0]);
  await page.evaluate(() => { F.DB.s1.name = '예시 ' + '긴이름'.repeat(12); return F.open(); }); await wait(); await (await cell(0, '이름')).click(); await wait(); eq(await of(M + '.as').evaluate((e) => { const n = e.querySelector('.as-t'), b = e.querySelector('.as-st'), x = e.querySelector('.as-btns'); return [n.scrollWidth > n.clientWidth, b.scrollWidth <= b.clientWidth, Math.abs(b.getBoundingClientRect().right - n.closest('.as-id').getBoundingClientRect().right + 24) <= 24 && b.getBoundingClientRect().top >= x.getBoundingClientRect().bottom]; }), [true, true, true]); await act1('5-state');
  await item('s1'); eq(await of(I + '.pg-st').innerText(), st); await page.screenshot({ path: (process.env.SHOTS || '/tmp') + '/student-item-state.png' }); eq(await of(I + '.if-l').filter({ hasText: /^상태$/ }).count(), 0);
});
await t('번호 옆 ↗: PC = 번호 복사 · 알림 · 고치기는 열리지 않음 · 번호가 비면 없음 · 보호자 작은 창에도', async () => {
  await page.evaluate(() => { F.DB.s1.phone = '010-0000-0001'; F.DB.s2.phone = null; return F.open(); }); await wait(); await (await cell(0, '이름')).click(); await wait(); const go = line(A, '학생 연락처').locator('.if-a'); eq(await go.getAttribute('title'), '번호 복사');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {}); await go.click(); await wait(200); eq([await note(), await page.evaluate(() => navigator.clipboard.readText()), await page.evaluate(() => document.activeElement.className)], ['번호를 복사했습니다', '010-0000-0001', 'if-a']);
  await (await cell(1, '이름')).click(); await wait(); eq(await line(A, '학생 연락처').locator('.if-a').isVisible(), false);
  await aside(0); await plus('보호자'); await field('번호', '01000000021'); await wait(400); await line(W, '번호').locator('.if-a').click(); await wait(200); eq([await note(), await page.evaluate(() => navigator.clipboard.readText())], ['번호를 복사했습니다', '010-0000-0021']);
});
await t('되돌리기 거절 = 까닭 · 서버 값으로 다시 읽음 · 목록에서 빠짐 / 끊김 = 목록에 남음 / 맞추기 거절 = 되돌릴 것 없음', async () => {
  await page.evaluate(() => { F.DB.s1.grade_from = '2016'; return F.open(); }); await item('s1'); await how({ schoolSync: '맞추기 권한이 없습니다' }); await act2('생년월일'); eq(await note(), '맞추기 권한이 없습니다'); eq(await page.evaluate(() => F.hist.undo), false); await how(null); await act2('생년월일');
  await how({ schoolSyncUndo: 'net' }); await key('Control+z'); await wait(); yes((await note()).startsWith(NET), await note()); eq(await page.evaluate(() => F.hist.undo), true); await how(null); await page.evaluate(() => { F.DB.s1.address = '다른 곳에서 고침'; F.DB.s1.grade_from = '2017'; });
  await key('Control+z'); await wait(); eq(await note(), '그 뒤에 값이 바뀌어 되돌릴 수 없음'); eq(await page.evaluate(() => [F.hist.undo, F.spec.text('srv:s1', '학년'), F.spec.text('srv:s1', '주소')]), [false, '중3', '다른 곳에서 고침']);
});
await t('표에서 고른 줄 우클릭 [생년월일로 맞추기]: 물음 한 번 · 빈 학생 수 · 새 줄은 안 보냄 · Ctrl+Z 한 번 · 200명 넘으면 막음 · 고르지 않은 줄 · 보조창 ⋯ 에는 없음', async () => {
  await page.evaluate(() => { F.DB.s1.grade_from = '2016'; F.DB.s3.birth = null; F.DB.s5.grade_from = null; }); await HIST('s1', [['중학교', '2025-03-01', '2028-02-01']]); await HIST('s4', [['중학교', '2025-03-01', '2028-02-01']]); await page.evaluate(() => F.open()); await wait(); const was = [await state('s1'), await state('s4'), await state('s5')];
  await (await cell(1, '이름')).click({ button: 'right' }); eq(await page.locator('.mn-pop .mn-b', { hasText: '맞추기' }).count(), 0); await key('Escape'); await (await cell(1, '이름')).click(); await wait(); await page.locator(M + '.as [data-pg="asidemore"]').click(); eq(await page.locator('.mn-pop .mn-b', { hasText: '맞추기' }).count(), 0); await key('Escape'); await key('Escape'); await wait();
  await page.locator(M + '[data-add]').click(); await wait(); await pickRows(0, 6); eq((await lines()).length, 6); await (await cell(1, '이름')).click({ button: 'right' }); eq((await page.locator('.mn-pop .mn-b').allInnerTexts()).map((x) => x.replace(/\s+/g, ' ')), ['등록 보류 1명', '생년월일로 맞추기 6명', '삭제 6명']); await act1('3-menu'); await key('Escape'); await clear(); await menuGo(1);
  eq((await sent('schoolSync'))[0].ids, ['s1', 's2', 's3', 's4', 's5']); eq(await asks(), ['적어 둔 값이 바뀝니다']); eq(await li(), ['예시 하나 · 중학교 2025.03 ~ 2028.02 → 2026.03 ~ 2029.02', '예시 넷 · 중학교 2025.03 ~ 2028.02 → 2026.03 ~ 2029.02']); await go(); eq(await asks(), []); yes((await note()).startsWith('4명 · 맞췄습니다 · 생년월일이 빈 학생 1명은 그대로 · 저장 안 된 1명은 그대로'), await note()); eq(await text(4, '학년'), '중1');
  await key('Control+z'); await wait(); eq((await sent('schoolSyncUndo')).length, 1); eq([await state('s1'), await state('s4'), await state('s5')], was); await page.evaluate(() => { for (let k = 0; k < 200; k++) F.DB['x' + k] = Object.assign({}, F.DB.s1, { name: '예시 줄' + k }); return F.open(); }); await wait(300);
  await pickRows(0, 1); await page.evaluate(() => F.tbl.send({ type: 'press', row: F.tbl.state().rows[200], col: '이름', shift: true })); await clear(); await page.evaluate(() => F.tbl.show('srv:s2', '이름')); await wait(); await menuGo(1); eq(await note(), '한 번에 200명까지 맞출 수 있습니다 · 지금 고른 학생 201명'); eq((await sent('schoolSync')).length, 0);
});
await t('아이콘: 표 줄 = 보조창 머리 = 개별 페이지 머리(상태 색) · 줄 · 상태가 바뀌면 같이 · 새 줄 · 메뉴 머리는 메뉴 색', async () => {
  const menu = await ink(page.locator(M + '.pg-ic')), ri = async (n) => ink((await cell(n, '이름')).locator('.ri')), as = () => ink(page.locator(M + '.as-ic')); const a = await ri(1), b = await ri(2); yes(a !== b, '상태마다 다른 색');
  await (await cell(1, '이름')).click(); await wait(); eq(await as(), a); await (await cell(2, '이름')).click(); await wait(); eq(await as(), b); eq(await ink(page.locator(M + '.pg-ic')), menu); await shot('4-icon');
  await (await cell(1, '이름')).click(); await wait(); await page.evaluate(() => F.tbl.send({ type: 'pick', row: 'srv:s2', col: '보류' })); await page.locator(M + '.as .if-r', { hasText: '등록 보류' }).locator('.in-k-b').click(); await wait(300); const c = await ri(1); yes(c !== a, '상태가 바뀌면 다른 색'); eq(await as(), c);
  await page.evaluate(() => { location.hash = '#/' + encodeURIComponent('srv:s2'); }); await wait(300); eq(await ink(page.locator(I + '.pg-ic')), c); await page.locator(I + '.if-r', { hasText: '등록 보류' }).locator('.in-k-b').click(); await wait(300); eq(await ink(page.locator(I + '.pg-ic')), a, '개별 페이지에서 바꿔도'); await shot('5-item');
  await page.evaluate(() => { location.hash = '#/'; }); await wait(300); eq(await ri(1), a); await page.locator(M + '[data-add]').click(); await wait(); await page.locator(M + '.tb-row').last().locator('[data-ci="0"]').click(); await wait(); yes(![menu, a, b].includes(await as()), '새 줄 = 회색');
});

await t('인쇄: 학생 한 명 = 정보 줄과 학적 · 보호자까지 한 장', async () => {
  await page.evaluate(() => { F.G.g9 = [{ id: 'c9', relation: '어머니', name: '예시 보호자', phone: '010-0000-0009', is_primary: true }]; F.DB.s1.guardian = 'g9'; F.HI.s1 = [{ id: 'h9', level: '중학교', school_id: 'sc1', starts_on: '2026-03-01', ends_on: null }]; return F.open().then(() => { location.hash = '#/' + encodeURIComponent('srv:s1'); }); }); await page.waitForSelector('[data-part="개별 페이지"] .if-r'); await page.click('[data-part="개별 페이지"] [data-k="print"]');
  await page.waitForSelector('.pr-p.card'); const x = await page.innerText('.pr-p'); for (const w of ['예시 하나', '010-0000-0009', '하다중학교', '예시 1관 ', '예시 사용자'].map((w) => w.trim())) yes(x.includes(w), w); await shot('print');
});
await t('자리 상태: 늦게 오면 불러오는 중 · 못 읽으면 까닭과 다시 읽기 · 비면 추가 단추만', async () => {
  await how({ slice: '권한이 없습니다' }); await page.evaluate(() => { F.tabs = true; F.wait = 700; F.open(); }); await wait(50); eq(await page.locator('.st-l').getAttribute('aria-label'), '불러오는 중'); await wait(500); await shot('loading');
  await page.waitForSelector('.st'); eq(await page.locator(M + '.st').innerText(), '목록을 읽지 못했습니다\n권한이 없습니다\n다시 읽기'); await shot('error'); await how(null); await page.evaluate(() => { F.wait = 0; Object.keys(F.DB).forEach((id) => F.OUT.add(id)); });
  await page.click(M + '.st-b'); await page.waitForSelector(M + '[data-add]'); await wait(); eq(await page.locator(M + '.st:visible').count(), 0, '빈 목록 = 안내 없이 추가 단추만(대표 261225)'); await shot('empty');
});
await t('필터가 걸린 채 [추가] = 그 값이 미리 들어감 · 이름만 적으면 같이 저장 · 저장한 필터는 옵션 이름을 바꿔도 따라감', async () => {
  await page.evaluate(() => { F.keep = true; return F.open(); }); await wait(); const f = () => page.evaluate(() => F.tbl.state().filter.rules), set = (v) => page.evaluate((v) => F.tbl.send({ type: 'filter', value: v }), v);
  await set({ any: false, rules: [['문의경로', 'is', ['방문']], ['보류', 'on', '']] }); await wait(); await page.click(M + '[data-add]'); await wait(); const n = await page.evaluate(() => F.tbl.state().rows.length - 1); eq(await page.evaluate(() => F.set.left()), 0, '적기 전에는 저장 안 된 줄이 아님'); await shot('add-fit');
  await page.keyboard.type('예시 여섯'); await key('Enter'); await wait(500); eq((await sent('create'))[0].items[0].values.inquiry_source, '방문'); await asideX(); await wait(); eq(await text(n, '문의경로'), '방문');
  await page.click(M + '[data-pg="tool"][data-k="settings"]'); await page.click(M + '.ps-t[data-k="save"]'); await wait();
  await (await cell(n, '문의경로')).click(); await key('Enter'); await wait(); await page.locator('.pk-pop [data-mo="방문"]').click(); await wait(); await key('Control+a'); await page.keyboard.type('직접 방문'); await key('Enter'); await wait(300); eq((await f())[0], ['문의경로', 'is', ['직접 방문']], '걸린 필터'); eq(await page.locator(M + '.ps-t[data-k="save"]').count(), 0, '저장 안 한 변경으로 보이지 않음');
  await page.evaluate(() => { F.OI('o8').name = '방문 상담'; Object.values(F.DB).forEach((d) => { if (d.inquiry_source === '직접 방문') d.inquiry_source = '방문 상담'; }); return F.open(); }); await wait(); eq((await f())[0], ['문의경로', 'is', ['방문 상담']], '다른 곳에서 바꾼 이름도 다시 열면 따라감'); eq(await page.evaluate(() => F.tbl.state().rows.length), 1);
});
await t('옵션 고치기: 표 칸 · 보조창의 고르기 판에서 이름 · 색 · 순서 · 새 값이 서버로 · 그 값을 쓰는 줄도 새 이름 · 거절이면 되돌림', async () => {
  await page.evaluate(() => { F.DB.s1.inquiry_source = '전화'; F.DB.s3.inquiry_source = '전화'; F.DB.s2.inquiry_source = '방문'; return F.open(); }); await wait(); await clear();
  const show = () => page.evaluate(() => { const T = F.tbl; T.send({ type: 'pick', row: 'srv:s1', col: '문의경로' }); T.show('srv:s1', '문의경로'); }), opt = (v) => page.locator('.pk-pop [data-mo="' + v + '"]'), chip = async (n) => (await cell(n, '문의경로')).innerText(), items = async () => (await sent('edits')).map((q) => q.items.map((x) => [x.src.id, x.src.c, x.value, x.expect])), rows = () => page.locator('.pk-pop .pk-row .pk-chip').allInnerTexts();
  await show(); await wait(); await key('Enter'); await wait(); eq(await rows(), ['전화', '방문', '신청서']); await shot('5-opt');
  await opt('전화').click(); await wait(); await shot('5-opt-menu'); await page.locator('.pk-menu [data-v="빨강"]').click(); await wait(200); eq(await page.locator('.pk-menu').count(), 1, '색을 골라도 판은 열려 있음'); await key('Control+a'); await page.keyboard.type('전화상담'); await key('Enter'); await wait(200);
  eq(await items(), [[['o7', 'color', '빨강', '파랑']], [['o7', 'name', '전화상담', '전화']]]); eq(await rows(), ['전화상담', '방문', '신청서']); eq([await chip(1), await chip(2)], ['방문', '전화상담']); eq((await page.evaluate(() => [F.DB.s1.inquiry_source, F.DB.s3.inquiry_source])), ['전화상담', '전화상담']);
  await clear(); const g = page.locator('.pk-grip'), a = await g.nth(1).boundingBox(), b = await page.locator('.pk-pop .pk-row').nth(0).boundingBox(); await page.mouse.move(a.x + 4, a.y + 4); await page.mouse.down(); await page.mouse.move(a.x + 4, b.y + 6, { steps: 4 }); await page.mouse.up(); await wait(200); eq(await rows(), ['방문', '전화상담', '신청서']); eq((await items()).flat().map((x) => x.slice(0, 3)), [['o8', 'ord', '1'], ['o7', 'ord', '2'], ['o9', 'ord', '3']]);
  await clear(); await opt('신청서').click(); await wait(); await page.keyboard.type('온라인'); await key('Enter'); await wait(200); eq(await rows(), ['방문', '전화상담', '신청서'], '거절 = 되돌림'); const why = await page.locator('.pk-cnt').innerText(); yes(why.includes('잠긴'), why);
  await clear(); await page.locator('.pk-find').click(); await page.keyboard.type('현수막'); await key('Enter'); await wait(300); eq((await sent('create'))[0].items, [{ t: 'option_items', values: { list_key: 'inquiry_source', name: '현수막', ord: '4' } }]); eq(await page.evaluate(() => F.DB.s1.inquiry_source), '현수막'); eq(await chip(0), '현수막');
  await page.locator(M + '[data-pg="tool"][data-k="aside"]').click(); await wait(400); const openLine = async (n) => { await line(M + '.as ', n).click(); await wait(600); if (!(await page.locator('.pk-pop').count())) await line(M + '.as ', n).click(); await wait(); }; await openLine('문의 경로'); eq(await page.locator('.pk-pop').count(), 0, '읽기 모드 = 고르기 판이 안 열림'); await im(M + '.as ', 'edit'); await openLine('문의 경로'); eq(await rows(), ['방문', '전화상담', '신청서', '현수막']); await shot('5-opt-aside'); await key('Escape');
  await openLine('성별'); await opt('남학생').click(); await wait(); eq(await page.locator('.pk-menu .pk-name, .pk-menu .pk-del').count(), 0, '정해진 값 = 색 · 순서만'); await key('Escape'); await key('Escape');
  await page.evaluate(() => { F.poor = true; return F.open(); }); await wait(); await show(); await wait(); await key('Enter'); await wait(); eq([await page.locator('.pk-pop .pk-row').count(), await page.locator('.pk-grip, .pk-more').count()], [4, 8], '권한이 없어도 같은 모양 — 고치려 하면 까닭');
});

await t('특이사항: 긴 글 · 긴 글 입력기(줄 바꿈 · 2000자) · remarks 로 저장 · 보조창 기본 묶음의 끝 줄', async () => {
  await page.evaluate(() => { F.poor = false; F.DB.s1.remarks = null; return F.open(); }); await wait(); await clear(); eq(await page.evaluate(() => F.tbl.state().order.slice(-2)), ['메모', '특이사항']);
  await page.evaluate(() => { F.tbl.send({ type: 'pick', row: 'srv:s1', col: '특이사항' }); F.tbl.show('srv:s1', '특이사항'); }); await wait(); await key('Enter'); await wait(); eq(await page.locator('textarea.in-lt, .in-lt textarea, textarea').first().getAttribute('maxlength'), '2000');
  await page.keyboard.type('첫 줄'); await key('Shift+Enter'); await page.keyboard.type('둘째 줄'); await shot('6-remarks'); await key('Tab'); await wait(200);
  eq((await sent('edits')).concat(await sent('edit')).flatMap((q) => q.items || [q]).map((x) => [x.src.t, x.src.c, x.value]), [['students', 'remarks', '첫 줄\n둘째 줄']]);
  await page.evaluate(() => F.tbl.send({ type: 'pick', row: 'srv:s1', col: '특이사항' })); await wait(); if (!(await page.locator(M + '.as .if-r').count())) { await page.locator(M + '[data-pg="tool"][data-k="aside"]').click(); await wait(400); }
  yes((await page.locator(M + '.as .if-g').first().locator('.if-r').last().innerText()).startsWith('특이사항'), '기본 묶음의 끝'); yes((await page.locator(M + '.as .if-g').last().locator('.if-r').last().innerText()).startsWith('요청사항'), '문의 묶음의 끝');
  await page.evaluate(() => { F.tbl.send({ type: 'pick', row: 'srv:s1', col: '메모' }); F.tbl.show('srv:s1', '메모'); F.tbl.focus(); }); await wait(); await sent('edits'); await key('Enter'); await wait(); await page.keyboard.type('요일을 바꾸고 싶음'); await key('Tab'); await wait(300); eq([await page.evaluate(() => F.DB.s1.memo), await page.evaluate(() => F.DB.s1.remarks)], ['요일을 바꾸고 싶음', '첫 줄\n둘째 줄']); eq(await page.evaluate(() => F.tbl.state().order.includes('남은보강')), false);
});
await t('고른 채 표 밖 아무 데나 누름 = 고름 풀림(보조창은 열린 채 그 줄의 고름도 풀림) · 보조창 안을 누르면 그대로 · 입력 중이면 저장한 다음 풀림', async () => {
  await aside(0); await clear(); const S = () => page.evaluate(() => { const s = F.tbl.state(); return [s.sel && s.sel.col, !!s.line]; }), on = () => page.locator(A + '.if-r.on').count(), pick = async () => { await (await cell(0, '이름')).click(); await wait(200); };
  for (const go of [() => page.locator(M + '.pg-h1').first().click(), async () => { const b = await page.locator(M + '.tb-row').last().boundingBox(); await page.mouse.click(b.x + 60, b.y + b.height + 160); }]) { await pick(); eq([await S(), await on()], [['이름', false], 1]); await go(); await wait(200); eq([await S(), await on(), await page.locator(M + '.as').count()], [[null, false], 0, 1]); }
  await pick(); await key('Escape'); await key('Escape'); eq(await S(), ['이름', true]); await page.locator(M + '.pg-h1').first().click(); await wait(200); eq(await S(), [null, false], '고른 줄도');
  await pick(); await page.locator(M + '.as-t').click(); await wait(200); eq((await S())[0], '이름', '보조창 안');
  await (await cell(1, '학생번호')).click(); await wait(200); await key('F2'); await key('Control+a'); await page.keyboard.type('01000000009'); await page.locator(M + '.pg-h1').first().click(); await wait(300); eq([await page.evaluate(() => F.DB.s2.phone), await S()], ['010-0000-0009', [null, false]], '입력 중'); await shot('unpick');
});
await t('보조창 묶음: 기본 → 학적 → 가족 → 문의 · 특이사항은 기본 끝 · 보호자 칸은 정보 줄에 없음', async () => {
  await aside(0); eq(await page.locator(A + '.if-h').allInnerTexts(), ['기본', '학적', '가족', '문의']); eq(await page.locator(A + '.sl-h').allInnerTexts(), ['보호자', '형제 / 자매']);
  const L = await labels(A); eq([L[0], L.indexOf('특이사항') + 1 === L.indexOf('문의 일시'), L.some((x) => /보호자|형제/.test(x))], ['학생이름', true, false]); eq([await subs('학적'), await subs('보호자'), await subs('형제')], [[], [], []]);
});
await t('보호자 추가: 번호를 넣는 순간 저장 · 창은 열린 채 새 줄 아래로 · 이어서 고른 관계도 저장 · 되돌리기', async () => {
  await aside(0); await clear(); await plus('보호자'); eq(await winT(), '보호자 추가'); eq(await labels(W), ['관계', '번호', '우선 연락']);
  await field('번호', '01000000021'); await wait(300); await choose('관계', '어머니'); await wait(400);
  eq((await sent('contactSave')).map((q) => q.items[0].set), [{ phone: '010-0000-0021' }, { relation: '어머니' }]); eq(await subs('보호자'), ['어머니 010-0000-0021 | 우선 *']); eq(await winT(), '보호자 추가');
  const mid = () => page.evaluate(() => { const r = document.querySelector('.sw').getBoundingClientRect(), l = document.querySelector('.sw-l'), q = document.querySelector('.sw-r'); return [Math.round(Math.abs(r.left + r.width / 2 - innerWidth / 2)), Math.round(Math.abs(r.top + r.height / 2 - innerHeight / 2)), r.width === l.offsetWidth + (q ? q.offsetWidth : 0), !!document.querySelector('.sw-v:popover-open')]; }); eq(await mid(), [0, 0, true, true], '화면 가운데 · 폭 = 왼쪽 칸 + 오른쪽 칸 · 뒤를 가림(넘김 뒤 163)'); await shot('aside-window');
  await key('Escape'); await wait(); eq(await winT(), ''); yes(await page.locator(A).first().isVisible(), '보조창은 그대로'); await key('Control+z'); await wait(400); eq(await subs('보호자'), ['010-0000-0021 | 우선']); await key('Control+z'); await wait(400); eq(await subs('보호자'), []); await key('Control+y'); await wait(400); eq((await subs('보호자')).length, 1);
});
await t('보호자: 번호 없이 닫으면 알림 한 줄 · 우선은 끌 수 없고 옮겨 감 · 삭제', async () => {
  await aside(0); await plus('보호자'); await choose('관계', '어머니'); await wait(); await key('Escape'); await wait(); eq([await note(), (await sent('contactSave')).length], ['번호가 비어 있어 추가하지 않았습니다', 0]);
  await plus('보호자'); await field('번호', '01000000021'); await wait(300); await key('Escape'); await plus('보호자'); await field('번호', '01000000031'); await wait(300); eq(await subs('보호자'), ['010-0000-0021 | 우선', '010-0000-0031 *']);
  await field('우선 연락'); await wait(400); eq(await subs('보호자'), ['010-0000-0021', '010-0000-0031 | 우선 *']); await field('우선 연락'); await wait(300); eq(await page.evaluate(() => Object.values(F.G)[0].map((x) => x.is_primary)), [false, true]); await key('Escape'); await wait();
  await pickRow('보호자', 1); eq(await winT(), '보호자'); await page.click(W + '[data-sw=drop]'); await wait(400); eq(await winT(), ''); eq(await subs('보호자'), ['010-0000-0021 | 우선']); yes((await note()).includes('휴지통'), '알림');
});
await t('관계 = 고치는 목록: 셋째는 비움 · 판에서 새 관계 추가 · 이름을 바꾸면 줄도 따라감 · 목록에 없는 관계도 그대로', async () => {
  await page.evaluate(() => { F.G.g9 = [['x1', '어머니'], ['x2', '아버지'], ['x3', '고모']].map(([id, relation], i) => ({ id, relation, name: null, phone: '010-0000-000' + (i + 1), is_primary: !i })); F.DB.s1.guardian = 'g9'; return F.open(); }); await aside(0); await wait(300); eq((await subs('보호자')).map((x) => x.split(' ')[0]), ['어머니', '아버지', '고모']);
  await clear(); await plus('보호자'); await field('번호', '01000000041'); await wait(400); eq((await sent('contactSave'))[0].items[0].set, { phone: '010-0000-0041' });
  await field('관계'); if (!(await page.locator(W + '.pk-pop').count())) await field('관계'); await wait(); eq(await page.locator(W + '.pk-row .pk-chip').allInnerTexts(), ['어머니', '아버지', '할머니']); await shot('relation'); await page.locator('.pk-find').click(); await page.keyboard.type('이모'); await key('Enter'); await wait(500);
  eq((await sent('create'))[0].items[0].values.name, '이모'); eq((await sent('contactSave')).slice(-1)[0].items[0].set, { relation: '이모' }); yes((await subs('보호자')).some((x) => x.startsWith('이모 010-0000-0041')), JSON.stringify(await subs('보호자')));
  if (!(await page.locator(W + '.pk-pop').count())) { await field('관계'); await wait(); } if (!(await page.locator(W + '.pk-pop').count())) await field('관계'); await wait(); await page.locator('.pk-pop [data-mo="이모"]').click(); await wait(); await key('Control+a'); await page.keyboard.type('큰이모'); await key('Enter'); await wait(400); yes((await subs('보호자')).some((x) => x.startsWith('큰이모 010-0000-0041')), JSON.stringify(await subs('보호자')));
});
await t('학적 추가: 학교를 모르면 학교구분만 골라도 저장 · 그 뒤 학교는 같은 구분만 · 고르면 채워짐 · 학교가 있으면 학교구분은 하나뿐', async () => {
  await aside(0); await clear(); await plus('학적'); await choose('학교구분', '중'); await wait(400); eq((await sent('create'))[0].items[0].values, { student_id: 's1', level: '중학교' }); let L = await subs('학적'); yes(L.some((x) => x.startsWith('학교 모름') && x.includes('중학교')), JSON.stringify(L)); await shot('aside-level');
  await choose('학교', '하다중'); await wait(400); eq((await sent('edits')).at(-1).items[0], { src: { t: 'student_schools', id: await page.evaluate(() => F.HI.s1.find((x) => x.level === '중학교').id), c: 'school_id' }, value: 'sc1', expect: null }); L = await subs('학적'); yes(L.some((x) => x.startsWith('하다중학교')), JSON.stringify(L));
  await field('학교구분'); if (!(await page.locator(W + '.pk-pop').count())) await field('학교구분'); await wait(); eq(await page.locator(W + '.pk-row').count(), 1); await key('Escape'); await key('Escape'); await wait(); await key('Control+z'); await wait(400); await key('Control+z'); await wait(400); eq(await subs('학적'), []);
});
await t('학적 추가: 학교를 고르는 순간 저장 · 있는 줄은 같은 학교구분만 · 바깥을 누르면 적던 값을 저장하고 닫음', async () => {
  await aside(0); await clear(); await plus('학적'); eq(await labels(W), ['학교', '학교구분', '입학 달', '졸업 달']); await choose('학교', '하다중'); await wait(400); const c = await sent('create'); eq(c[0].items[0].values, { student_id: 's1', school_id: 'sc1' }); const L = await subs('학적'); yes(L.length >= 1 && L.some((x) => x.startsWith('하다중학교 | ') && x.endsWith('중학교 *')), JSON.stringify(L)); await shot('aside-school');
  await field('학교'); if (!(await page.locator(W + '.pk-pop').count())) await field('학교'); await wait(); eq(await page.locator(W + '.pk-row .pk-link').allInnerTexts(), ['하다중학교']); await key('Escape'); eq(await winT(), '학적 추가', '첫 Esc 는 고르기 판만'); await key('Escape'); await wait(); eq(await winT(), '');
  await pickRow('학적', 0); await field('입학 달'); await field('입학 달'); await wait(100); const P = (q) => page.evaluate((q) => { const r = document.querySelector('.sw .dt-r').shadowRoot; return q === 'on' ? r.activeElement.getAttribute('aria-label') + r.activeElement.previousSibling.textContent : r.querySelector(q).textContent; }, q); eq(await P('on'), '달시작'); await shot('aside-pair-s'); await key('Tab'); await wait(400); eq([await P('on'), await page.locator('.sw .if-r.on, .sw .if-r:has(.dt-r)').count()], ['달종료', 1], 'Tab = 졸업 달 줄로'); yes((await page.locator('.sw .if-r:has(.dt-r)').innerText()).startsWith('졸업 달')); await shot('aside-pair-e'); await key('Escape'); await wait(100);
  await field('입학 달'); await field('입학 달'); await wait(100); await page.keyboard.type('202503'); eq(await page.evaluate(() => document.querySelector('.sw .dt-r').shadowRoot.activeElement.value), '2025.03', '적은 달'); await page.mouse.click(8, 8) /* 가림 막 = 바깥 */; await wait(500); eq([await winT(), (await sent('edits')).slice(-1)[0].items[0].value], ['', '2025-03-01']);
  await key('Control+z'); await wait(400); await key('Control+z'); await wait(400); eq(await subs('학적'), []);
});
await t('보조창 한 단계 들어가기: 형제 작은 창 단추 = 보조창 안에서 그 학생 · 돌아가기 = 보던 학생과 칸 · 처음에는 없음 · 표를 누르거나 닫으면 끝남', async () => {
  const t1 = () => page.locator(M + '.as-t').innerText(), back = page.locator(M + '.as-back'), into = async () => { await pickRow('형제', 0); await wait(200); eq(await page.locator(W + '[data-sw="go"]').innerText(), '학생 정보 열기'); await page.locator(W + '[data-sw="go"]').click(); await wait(300); };
  await aside(0); await plus('형제'); await choose('학생', '예시 둘'); await wait(400); eq([await t1(), await back.count()], ['예시 하나', 0]); await into(); eq([await t1(), await back.count(), await page.locator(I + '.pg').count()], ['예시 둘', 1, 0]); await act1('6-deep');
  await back.click(); await wait(200); eq([await t1(), await back.count(), await page.locator(A + '.if-r.on .if-l').innerText()], ['예시 하나', 0, '학생이름']);
  await into(); await (await cell(2, '이름')).click(); await wait(); eq(await back.count(), 0, '표에서 다른 줄');
  await aside(0); await into(); await page.locator(M + '[data-pg="asidex"]').click(); await wait(); await page.locator(M + '[data-pg="tool"][data-k="aside"]').click(); await wait(300); eq([await t1(), await back.count()], ['예시 하나', 0], '닫았다 열면 처음 학생');
});
await t('보조창 움직임: 오른쪽에서 나오고 들어감 · 들어간 뒤 사본이 남지 않음 · 한 단계도 움직임 · 움직임 줄이기면 없음', async () => {
  const run = (f) => page.evaluate(async (f) => { const q = (s) => document.querySelector('[data-part="메뉴 페이지"] ' + s), t = () => q('[data-pg="tool"][data-k="aside"]').click(); t(); const a = q('.as').getAnimations().map((x) => x.animationName), x0 = q('.as').getBoundingClientRect().left; await new Promise((r) => setTimeout(r, 400)); const x1 = q('.as').getBoundingClientRect().left, cls = q('.as').className; t(); const g = document.querySelectorAll('.as.mv-out').length, w = q('.pg-body').offsetWidth === q('.pg-main').offsetWidth; await new Promise((r) => setTimeout(r, 400)); return [a, x0 > x1, cls, g, w, document.querySelectorAll('.as').length]; }, f);
  eq(await page.evaluate(() => getComputedStyle(document.querySelector('.pg-main')).overflowY), 'visible', '표의 윗선이 1px 겹쳐 올라가므로 본문 틀은 자르지 않음');
  await aside(0); await page.locator(M + '[data-pg="asidex"]').click(); await page.emulateMedia({ reducedMotion: 'no-preference' }); eq(await run(), [['mv-r'], true, 'as', 1, true, 0]);
  await aside(0); await wait(300); await plus('형제'); await choose('학생', '예시 둘'); await wait(400); await pickRow('형제', 0); await wait(200); const kind = (q) => page.evaluate((q) => { document.querySelector(q).click(); const e = document.querySelector('.as'); return [e.className, e.querySelector('.as-id').getAnimations().map((x) => x.animationName)]; }, q);
  eq(await kind('.sw-go'), ['as go', ['as-turn']]); await wait(400); eq(await page.locator('.as').getAttribute('class'), 'as'); eq(await kind('.as-back'), ['as go', ['as-turn']]); await page.locator(M + '[data-pg="asidex"]').click(); await wait(400);
  await page.emulateMedia({ reducedMotion: 'reduce' }); eq(await run(), [[], false, 'as', 0, true, 0]);
});
await t('형제: 고르면 잇고 닫힘 · 줄을 누르면 보기만 하는 작은 창 → [학생 정보 열기] → 확대 = 그 학생 페이지 · 형제에게도 바뀜 알림', async () => {
  await aside(0); await plus('보호자'); await field('번호', '01000000021'); await wait(300); await key('Escape'); await wait(); await plus('형제'); eq(await winT(), '형제 / 자매 추가'); await choose('학생', '예시 둘'); await wait(500); eq(await winT(), ''); eq((await sent('siblingLink'))[0], { op: 'siblingLink', student: 's1', with: 's2' }); eq(await subs('형제'), ['예시 둘 | 중2 | 신규문의']); await shot('aside-list');
  await pickRow('보호자', 0); await choose('관계', '어머니'); await wait(400); yes((await note()).includes('형제 예시 둘에게도 바뀜'), await note()); await key('Escape'); await wait(); await pickRow('형제', 0); await wait(200); eq(await winT(), '형제 / 자매'); eq(await page.locator(W + '.if-l').allInnerTexts(), ['이름', '학교', '학년', '상태']); eq(await page.evaluate(() => location.hash.includes('srv')), false, '아직 안 옮김'); await shot('sibling'); await field('학년'); await wait(); eq(await page.locator(W + 'input:focus').evaluateAll((a) => a.filter((e) => !e.readOnly).length), 0, '못 고침'); await page.click('.sw-go'); await wait(300); await page.click(M + '.as [data-pg="expand"]'); await page.waitForSelector(I + '.pg'); eq(await winT(), ''); eq(await page.evaluate(() => decodeURIComponent(location.hash)), '#/srv:s2');
});
await t('개별 페이지: 같은 묶음 · 같은 목록과 작은 창 · 너비 = 정보 줄 · 창 332 · 형제 빼기 × 와 되돌리기 · 보조창이 바로 따라감', async () => {
  await aside(0); await plus('보호자'); await field('번호', '01000000021'); await wait(300); await key('Escape'); await plus('형제'); await choose('학생', '예시 둘'); await wait(500); await item('s1'); await page.waitForSelector(I + '.sl-r'); const in2 = (k) => page.locator(I + '[data-part="' + k + ' 리스트"] .sl-r');
  eq(await page.locator(I + '.if-h').allInnerTexts(), ['기본', '학적', '가족', '문의']); eq([await in2('보호자').count(), await in2('형제').count()], [1, 1]);
  await in2('보호자').first().locator('.sl-b').click(); await choose('관계', '어머니'); await wait(400); const w = await page.evaluate((I) => [document.querySelector('.sw').offsetWidth === document.querySelector('.sw-l').offsetWidth + (document.querySelector('.sw-r') ? document.querySelector('.sw-r').offsetWidth : 0), Math.round(document.querySelector(I + '.if-sub').getBoundingClientRect().width - (document.querySelector(I + '.if-r').getBoundingClientRect().width - 16))], I); eq(w[0], true, '가운데 창의 폭 = 왼쪽 칸 + 오른쪽 칸'); eq(w[1], 0, '목록 너비 = 정보 줄 너비'); await shot('item-window'); await key('Escape'); await wait();
  await clear(); await in2('형제').first().locator('.sl-x').click(); await wait(500); eq((await sent('siblingUnlink'))[0], { op: 'siblingUnlink', student: 's2' }); eq(await in2('형제').count(), 0); yes((await note()).includes('형제에서 뺐습니다'), await note()); await key('Control+z'); await wait(500); eq(await in2('형제').count(), 1);
  eq(await subs('보호자'), ['어머니 010-0000-0021 | 우선']); await page.locator(I + '.sl-add').first().click(); await key('PageDown'); await wait(300); eq(await winT(), '');
});
await t('번호가 같은 학생: 저절로 잇지 않고 물음 · 거절이면 창에 남고 까닭', async () => {
  await aside(1); await plus('보호자'); await field('번호', '01000000021'); await wait(300); await key('Escape'); await wait(); await aside(0); await how({ contactSave: '막힌 번호' }); await plus('보호자'); await field('번호', '01000000021'); await wait(300); eq([await note(), await winT(), await subs('보호자')], ['막힌 번호', '보호자 추가', []]);
  await how(null); await field('번호', '01000000021'); await page.waitForSelector('.ak'); yes((await page.innerText('.ak')).includes('형제로 이을까요?'), '물음'); eq((await sent('siblingLink')).length, 0); await key('Enter'); await wait(500); eq((await sent('siblingLink')).length, 1); eq((await subs('형제')).length, 1);
});

await t('나눔 탭의 보기 설정: 저장한 적 없으면 앞서 "전체"에 저장한 것 · 저장은 탭마다 · 바꾸던 꼴은 그 탭에 남음 · 상태는 필터에 없음', async () => {
  await page.evaluate(() => { F.keep = F.tabs = true; F.kept = { '학생/학생 목록/전체': { sort: [['이름', 'desc']], filter: { any: false, rules: [['상태', 'is', ['퇴원']]] }, group: [], hidden: ['주소'], order: [], pinned: '이름', width: {} } }; return F.open(); }); await wait();
  const v = () => page.evaluate(() => { const s = F.tbl.state(); return [s.sort.map((x) => x.join(' ')), s.filter.rules.length, s.all.filter((k) => s.cols[k].hidden)]; }), tab = async (n) => { await page.locator(M + '.pt-b').nth(n).click(); await wait(); };
  eq(await v(), [['이름 desc'], 0, ['주소']]); await tab(3); eq(await names(), ['예시 하나', '예시 넷']); eq(await v(), [['이름 desc'], 0, ['주소']]);
  await page.evaluate(() => { F.tbl.send({ type: 'sort', list: [['생년월일', 'asc']] }); F.tbl.send({ type: 'colHide', col: '성별' }); }); await tab(0); eq(await v(), [['이름 desc'], 0, ['주소']]); await tab(3); eq(await v(), [['생년월일 asc'], 0, ['성별', '주소']]);
  await page.locator(M + '[data-pg="tool"][data-k="settings"]').click(); await page.locator(M + '[data-pg="view"][data-k="save"]').click(); await wait(); eq(await page.evaluate(() => Object.keys(F.kept)), ['학생/학생 목록/전체', '학생/학생 목록/list:등록']);
  await page.evaluate(() => F.open()); await wait(); eq(await v(), [['이름 desc'], 0, ['주소']]); await tab(3); eq(await v(), [['생년월일 asc'], 0, ['성별', '주소']]);
  await page.locator(M + '[data-pg="tool"][data-k="settings"]').click(); await page.locator(M + '[data-pg="view"][data-k="filter"]').click(); await wait(); yes(!(await page.innerText('.pv-fl')).includes('상태'), '필터 판에 상태 없음');
});
await t('탭을 옮기면 그 탭에 없는 줄의 보조창은 닫힘 · 상태가 바뀐 줄은 옮길 때까지 흐리게 · 되돌리기는 탭을 넘어 이어짐', async () => {
  await page.evaluate(() => { F.tabs = true; return F.open(); }); await wait(); await (await cell(0, '이름')).click(); await page.waitForSelector(A + '.if-r'); await page.locator(M + '.pt-b').nth(3).click(); await wait(300); eq(await page.locator(M + '.as').count(), 0);
  await page.locator(M + '.pt-b').nth(0).click(); await wait(); await (await cell(0, '이름')).click(); await page.waitForSelector(A + '.if-r'); await page.locator(A + '.if-r', { hasText: '등록 보류' }).locator('.in-k-b').click(); await wait(400); eq(await db('s2', 'status'), '등록보류'); eq([await names(), await page.evaluate(() => [...F.tbl.state().dim])], [['예시 둘'], ['srv:s2']]);
  await page.locator(M + '.pt-b').nth(1).click(); await wait(); eq(await names(), ['예시 둘']); await key('Control+z'); await wait(400); eq(await db('s2', 'status'), '신규문의');
});

eq(errs, [], '쪽 오류');
console.log('\n통과 ' + pass + ' · 실패 ' + fail + (bad.length ? '\n실패: ' + bad.join(' / ') : ''));

await browser.close(); server.close();
process.exit(fail ? 1 : 0);
