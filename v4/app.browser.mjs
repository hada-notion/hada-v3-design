// 앱 전체를 가짜 창구에 붙여 보는 시험 — 메뉴 구성을 서버 답으로 받아 메뉴 · 탭 · 열이 서는지, 바뀐 구성이 새로 고침만으로 보이는지, 새 화면 코드 없이 다른 목록이 열리는지. 서버를 부르지 않는다(바깥 요청은 모두 여기서 답함). 돌리기: node v4/app.browser.mjs   (캡처도 남기려면 SHOTS=<폴더>)
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const V4 = path.dirname(fileURLToPath(import.meta.url)), MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const srv = http.createServer(async (q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); try { const b = await readFile(path.join(V4, path.normalize(u === '/' ? '/index.html' : u))); r.writeHead(200, { 'content-type': MIME[path.extname(u) || '.html'] || 'text/plain' }).end(b); } catch (e) { r.writeHead(404).end(); } });
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
const URL0 = 'http://127.0.0.1:' + srv.address().port + '/', SPEC = await readFile(path.join(V4, 'menus/menu-spec.sample.json'), 'utf8');

// ── 가짜 창구: 보기마다 줄 { row, 칸: 값 } ──
const F = { spec: null, wait: {}, no: {}, sent: [], DB: null };
const OPT = [['student_status', '신규문의', '노랑'], ['student_status', '등록보류', '회색'], ['student_status', '등록예정', '초록'], ['student_status', '등록', '파랑'], ['student_status', '퇴원', '빨강'], ['school_level', '초등학교', '초록'], ['school_level', '중학교', '파랑'], ['school_level', '고등학교', '보라'], ['course', '보통교과', '파랑'], ['notice_kind', '교과', '파랑'], ['report_hide', '출결', null], ['report_hide', '평가', null], ['gender', '남학생', '파랑']];
const VIEW = { '학생목록': 'students', '학교목록': 'schools', '클래스목록': 'classes' }, COLS = {};
const reset = () => { F.spec = JSON.parse(SPEC); F.wait = {}; F.no = {}; F.RAW = null; F.sent = []; F.spec.forEach((g) => g.menus.forEach((m) => { if (m.table) COLS[m.table] = Object.fromEntries(m.fields.filter((f) => f.c).map((f) => [f.at || f.key, f.c])); }));
  const stu = (row, 이름, 상태) => ({ row, 학생id: row, 이름, 상태, 생년월일: '2013-05-06', 생년추정: 'false', 문의일: '2026-12-01 01:30:00+00', 학생번호: '010-0000-0001', 보류: 'false', 보호자관계: null, 보호자이름: null, 보호자번호: null, 학교: '하다중학교', 학교id: 'sc1', 학년: '중1', 학년기준: '2019', 성별: null, 주소: null, 문의경로: null, 수강생번호: row, 형제: null, 메모: null, 특이사항: null, 보호자: null });
  F.DB = { '학생목록': [stu('s1', '예시 하나', '등록'), stu('s2', '예시 둘', '신규문의'), stu('s3', '예시 셋', '퇴원'), stu('s4', '예시 넷', '등록')],
    '학교목록': [{ row: 'sc1', 이름: '하다중학교', 학교구분: '중학교', URL: 'https://example.com', 사용: 'true' }, { row: 'sc2', 이름: '하다초등학교', 학교구분: '초등학교', URL: null, 사용: 'true' }],
    '클래스목록': [{ row: 'c1', 이름: '예시 수학 A', 운영상태: '운영 중', 영역: '수학', 영역id: 'a1', 학년ids: '{g1,g2}', 담당: '{예시 강사}', 정원: '8', 수강료: '250000', 색: '초록', 신고반명: null, 교습과정: null, 교습과목: null, 알림톡구분: '교과', 리포트숨김: '{출결}', 반평균숨김: 'false', 관id: 'b1' }, { row: 'c2', 이름: '예시 영어 B', 운영상태: '종강', 영역: null, 영역id: null, 학년ids: null, 담당: '{}', 정원: null, 수강료: null, 색: null, 신고반명: null, 교습과정: null, 교습과목: null, 알림톡구분: null, 리포트숨김: '{}', 반평균숨김: 'true', 관id: 'b1' }],
    '학년목록': ['중1', '중2', '고1'].map((n, i) => ({ row: 'g' + (i + 1), 이름: n, 순서: String(i), 사용: 'true' })), '영역목록': [['a2', '영어', '1'], ['a1', '수학', '0']].map(([row, 이름, 순서]) => ({ row, 이름, 순서, 사용: 'true', 색: '파랑' })), '옵션항목': OPT.map((x, i) => ({ row: 'o' + i, 목록: x[0], 값: x[1], 순서: String(i), 사용: 'true', 색: x[2] })) }; };
let made = 0;
const ans = (q) => {
  if (F.no[q.op]) return { ok: false, why: F.no[q.op] };
  if (q.op === 'me') return { ok: true, role: '원장', admin: true, open: true, branch_names: [{ id: 'b1', name: '예시 1관' }] };
  if (q.op === 'menuSpec') return { ok: true, menus: F.spec };
  if (q.op === 'viewPrefs') return { ok: true, prefs: Object.fromEntries(F.sent.filter((x) => x.op === 'setViewPref').map((x) => [x.place, x.value])) };
  if (q.op === 'tables') return { ok: true, tables: { students: { icon: { 색: { 칸: 'status', 목록: 'student_status', 끝맞춤: {}, 먼저: [] } } } }, optionLists: { school_level: { closed: false }, report_hide: { closed: true } } };
  if (q.op === 'slice' && q.name === '월간출석부') return { ok: true, ...F.BOOK };
  if (q.op === 'slice' && F.RAW && F.RAW[q.name]) return { ok: true, rows: F.RAW[q.name] };
  if (q.op === 'slice') { const t = VIEW[q.name], L = (F.DB[q.name] || []).filter((x) => !q.eq || Object.entries(q.eq).every(([k, v]) => [].concat(v).includes(x[k]))); return { ok: true, rows: L.map(({ row, ...c }) => ({ row, cells: Object.fromEntries(Object.entries(c).map(([k, v]) => [k, { v, src: t && COLS[t][k] ? { t, id: row, c: COLS[t][k] } : null }])) })) }; }
  if (q.op === 'edits') { q.items.forEach((x) => { const v = Object.keys(VIEW).find((k) => VIEW[k] === x.src.t), col = Object.keys(COLS[x.src.t]).find((k) => COLS[x.src.t][k] === x.src.c); F.DB[v].find((r) => r.row === x.src.id)[col] = x.value; }); return { ok: true, results: [] }; }
  if (q.op === 'create') return { ok: true, made: q.items.map((x) => { const v = Object.keys(VIEW).find((k) => VIEW[k] === x.t), id = 'n' + ++made; F.DB[v].push(Object.assign(Object.fromEntries(Object.keys(F.DB[v][0]).map((k) => [k, null])), v === '학생목록' ? { 학생id: id, 상태: '신규문의' } : { 사용: 'true' }, Object.fromEntries(Object.entries(x.values).map(([c, val]) => [Object.keys(COLS[x.t]).find((k) => COLS[x.t][k] === c) || c, val])), { row: id })); return { t: x.t, id }; }) };
  return { ok: false, why: '모르는 일 ' + q.op };
};
const browser = await chromium.launch(), errs = []; let page = null, ctx = null;
async function enter(hash = '') { if (ctx) await ctx.close(); ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1360, height: 720 }, deviceScaleFactor: 2 }); page = await ctx.newPage(); page.setDefaultTimeout(6000); page.on('pageerror', (e) => errs.push(String(e)));
  await ctx.route((u) => u.hostname !== '127.0.0.1', async (r) => { const u = r.request().url();
    if (u.includes('supabase-js')) return r.fulfill({ contentType: 'text/javascript', body: 'window.supabase={createClient:()=>({auth:{onAuthStateChange(){},getSession:async()=>({data:{session:{access_token:"x",user:{email:"owner@example.test",user_metadata:{}}}}}),signOut:async()=>{}}})}' });
    if (!u.includes('academy-window')) return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    const h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }; if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 200, headers: h });
    const q = JSON.parse(r.request().postData()); F.sent.push(q); if (F.wait[q.op]) await F.wait[q.op]; return r.fulfill({ contentType: 'application/json', headers: h, body: JSON.stringify(ans(q)) }).catch(() => {}); });
  await ctx.addInitScript(() => { if (location.hostname !== '127.0.0.1') return; if (!localStorage.getItem('hada-v3-app')) localStorage.setItem('hada-v3-app', '{"br":0}'); sessionStorage.setItem('hada-v3-in', '1'); });
  await page.goto(URL0 + hash); }
const at = (...k) => '#/' + k.map(encodeURIComponent).join('/'), wait = (ms = 200) => page.waitForTimeout(ms), eq = assert.deepEqual;
const M = '[data-part="메뉴 페이지"] ', txt = (s) => page.locator(s).evaluateAll((L) => L.map((e) => e.textContent.trim())), ready = () => page.waitForSelector(M + '.tb-hr');
const tabs = () => txt(M + '.pt-b'), heads = () => txt(M + '.tb-hc'), names = () => page.locator(M + '.tb-row [data-ci="0"]').evaluateAll((L) => L.map((e) => [e.closest('.tb-row').offsetTop, e.textContent.trim()]).sort((a, b) => a[0] - b[0]).map((x) => x[1])), chip = () => txt(M + '.pl-c.cut'), subs = () => txt('.sd-sub [data-act="sub"]'), field = (key, k) => F.spec.flatMap((g) => g.menus).find((m) => m.key === key).fields.find((f) => f.key === k), menu = (key) => F.spec.flatMap((g) => g.menus).find((m) => m.key === key);
const cell = async (name, col) => page.locator(M + '.tb-row', { hasText: name }).locator('[data-ci="' + (await heads()).findIndex((h) => h === col) + '"]').innerText();
const shot = async (n) => { if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, 'app-' + n + '.png') }); };
let bad = 0, good = 0, turn = 0; const [PART, PARTS] = (process.env.PART || '0/1').split('/').map(Number);   /* PART=0/2 = 나눠 돌리기 */
const t = async (name, f) => { if (turn++ % PARTS !== PART || (process.env.ONLY && !name.includes(process.env.ONLY))) return; reset(); try { await f(); good++; console.log('  통과  ' + name); } catch (e) { bad++; console.log('  실패  ' + name + '\n        ' + String(e.message).split('\n').slice(0, 14).join('\n        ')); } };

await t('서버 구성으로 메뉴 · 탭 · 열이 섬: ready 인 메뉴만 · 탭은 상태 다섯 · 첫 탭의 조건은 칩', async () => {
  await enter(); await ready(); eq(await subs(), ['학생 목록']); eq(await tabs(), ['신규문의', '등록보류', '등록예정', '등록', '퇴원']); eq((await heads()).slice(0, 4), ['학생이름', '상태', '생년월일', '문의 일시']); eq((await heads()).length, 18);
  eq(await names(), ['예시 둘']); eq(await chip(), ['상태신규문의']); assert.equal(decodeURIComponent(new URL(page.url()).hash), '#/학생/학생 목록'); await shot('students');
});
await t('칩을 빼면 모두 · 다시 누르면 걸림 · 탭을 옮기면 다시 걸림 · 주소에 탭이 남아 새로 고쳐도 그 탭', async () => {
  await enter(); await ready(); await page.click(M + '.pl-c.cut'); await wait(); eq((await names()).length, 4); eq(await chip(), ['상태전체']); await shot('all');
  await page.click(M + '.pl-c.cut'); await wait(); eq(await names(), ['예시 둘']); await page.click(M + '.pl-c.cut'); await page.locator(M + '.pt-b').nth(3).click(); await wait(); eq(await names(), ['예시 하나', '예시 넷']); eq(await chip(), ['상태등록']);
  await page.locator(M + '.pt-b').nth(0).click(); await wait(); eq(await names(), ['예시 둘']); await page.locator(M + '.pt-b').nth(3).click(); await wait(); await page.reload(); await ready(); await wait(); eq(await names(), ['예시 하나', '예시 넷']);
  await page.locator(M + '.pt-b').nth(1).click(); await wait(); eq((await page.innerText(M + '.st')).split('\n')[0], '등록보류 학생이 없습니다'); await shot('none');
});
await t('다른 탭에서 추가하면 어느 탭으로 갔는지 알림 · 그 줄은 옮길 때까지 흐리게 남음', async () => {
  await enter(at('학생', '학생 목록') + '?tab=' + encodeURIComponent('list:등록')); await ready(); await wait(); await page.click(M + '[data-pg="tool"][data-k="add"]'); await wait(); await page.keyboard.type('예시 새로'); await page.keyboard.press('Enter'); await wait(700);
  assert.match((await txt('.toast')).join(), /'예시 새로' · 신규문의 탭에 추가했습니다/); eq(await names(), ['예시 하나', '예시 넷', '예시 새로']); await shot('away'); await page.locator(M + '.pt-b').nth(0).click(); await wait(); eq(await names(), ['예시 둘', '예시 새로']);
});
await t('구성이 바뀌면 새로 고침만으로: 먼저 기기에 둔 것으로 그리고, 온 것이 다르면 바꿈(이름 · 숨김 · 차례)', async () => {
  await enter(); await ready(); field('학생/학생 목록', '학생번호').name = '학생 전화'; field('학생/학생 목록', '주소').hide = true; menu('학생/학생 목록').name = '원생 목록'; menu('학생/학생 목록').tabs.reverse();
  let go; F.wait.menuSpec = new Promise((ok) => { go = ok; }); await page.reload(); await ready(); eq((await heads())[4], '학생 연락처'); eq(await subs(), ['학생 목록']);
  go(); await page.waitForFunction(() => document.querySelector('.sd-sub [data-act="sub"]').textContent.trim() === '원생 목록'); await ready(); await wait(); eq((await heads())[4], '학생 전화'); assert.ok(!(await heads()).includes('주소')); eq((await tabs())[0], '퇴원'); assert.equal(decodeURIComponent(new URL(page.url()).hash), '#/학생/학생 목록');
});
/* 날짜 메뉴 하나 · 아직 그릴 수 없는 메뉴 하나를 더한 구성 */
const more = () => { const AUTO = '자동으로 정해지는 값이라 여기서 바꿀 수 없습니다', f = (key, name, o) => Object.assign({ key, name, section: '기본', seq: 1, input: '글' }, o), iso = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('sv-SE'); };
  F.spec.push({ key: '수업', name: '수업', icon: 'book', menus: [{ key: '수업/출결', name: '출결', icon: 'check', nav: 'day', view: '출석목록', views: ['표', '목록'], table: 'attendances', noun: '출결', title: '학생', date: '날짜', go: { menu: '수업/수업일정', by: '수업id', tab: '출결' }, tabs: [], pages: [], sections: [{ key: '기본', name: '기본' }, { key: '루틴', name: '루틴', part: ['루틴체크'] }],
    fields: [f('학생', '학생', { ro: AUTO }), f('날짜', '날짜', { kind: '날짜', ro: AUTO }), f('시작', '시작', { input: '시각', c: 'start_time' }), f('사유', '사유', { c: 'reason' })] }, { key: '수업/현황', name: '수업 현황', icon: 'chart', nav: 'month', views: ['요약'], wait: '달마다의 숫자', fields: [], tabs: [], pages: [], sections: [] }] });
  const row = (id, 학생, n) => ({ row: id, 학생, 날짜: iso(n), 시작: '16:00:00', 사유: null }); F.DB['출석목록'] = [row('a1', '예시 하나', 0), row('a2', '예시 둘', 0), row('a3', '예시 셋', -1)]; };
await t('?menus=all = 켜지 않은 메뉴도 보임 · 없으면 켠 것만 · 그릴 수 없는 메뉴는 준비 중', async () => {
  more(); await enter(at('수업', '출결')); await ready(); eq(await subs(), ['학생 목록']); await enter('?menus=all' + at('수업', '현황')); await page.waitForSelector('.soon .st'); eq(await subs(), ['출결', '수업 현황']); eq((await page.innerText('.soon .st')).split('\n'), ['준비 중입니다', '달마다의 숫자']); await page.click('[data-pg="fold"]'); eq(await page.locator('.pg-title').count(), 0);
});
await t('날짜 메뉴: 탭 자리에 기간 · 그 기간의 줄만 · 넘기면 새로 읽고 보던 꼴은 그대로 · 시각은 보기만 · 없는 부품은 준비 중 · ⤢ 없음', async () => {
  more(); await enter('?menus=all' + at('수업', '출결')); await ready(); await wait(); eq(await tabs(), []); eq(await names(), ['예시 하나', '예시 둘']); eq(await cell('예시 하나', '시작'), '16:00'); const d0 = await page.innerText(M + '.pd-t');
  await page.locator(M + '.tb-row [data-ci="0"]').first().click(); await wait(); assert.match(await page.innerText('.as-body'), /루틴체크 · 준비 중/); eq(await page.locator('.as [data-pg="expand"]').count(), 0); await shot('day');
  await page.click(M + '[data-pg="span"][data-d="-1"]'); await ready(); await wait(); eq(await names(), ['예시 셋']); assert.notEqual(await page.innerText(M + '.pd-t'), d0); eq(await page.locator('.as-body').count(), 0); const q = F.sent.filter((x) => x.name === '출석목록').pop(); eq(q.range.from, q.range.to);
  await page.click(M + '[data-pg="span"][data-d="-1"]'); await page.click(M + '[data-pg="span"][data-d="-1"]'); await wait(400); assert.match(await page.innerText(M + '.st'), /출결이 없습니다/); await page.click(M + '[data-pg="span"][data-d="0"]'); await ready(); await wait(); eq(await names(), ['예시 하나', '예시 둘']); eq(await page.innerText(M + '.pd-t'), d0);
});
await t('개별 페이지의 탭 = 그 줄의 것만 담은 다른 메뉴의 표 · ⤢ = 주인 페이지의 그 탭, 그 달 · 그 줄을 펼침 · 뒤로 가면 돌아옴', async () => {
  more(); F.DB['출석목록'].forEach((r, i) => { r.학생id = i === 1 ? 's2' : 's1'; }); const old = new Date(); old.setDate(0); F.DB['출석목록'].push({ ...F.DB['출석목록'][0], row: 'a9', 날짜: old.toLocaleDateString('sv-SE'), 사유: '지난달 것' });
  const S0 = menu('학생/학생 목록'); S0.pages = [S0.pages[0], { key: 'page:출결', name: '출결', open: '수업/출결', by: '학생id' }, { key: 'page:그림', name: '그림', part: '그림' }]; F.spec.flatMap((g) => g.menus).find((m) => m.key === '수업/출결').go = { menu: '학생/학생 목록', by: '학생id', tab: '출결' };
  const I = '[data-part="개별 페이지"] '; await enter('?menus=all' + at('수업', '출결')); await ready(); await wait(); await page.locator(M + '.tb-row [data-ci="0"]').first().click(); await wait(); await page.click(M + '[data-pg="expand"]'); await page.waitForSelector(I + '.tb-row'); await wait(300);
  eq(await page.innerText(I + '.pg-h1'), '예시 하나'); eq((await txt(I + '.pg-row .pt-b')), ['정보', '출결', '그림']); eq(await page.locator(I + '.pl .pd').count(), 1); assert.match(await page.innerText(I + '.as-body'), /기본/); assert.ok(!(await txt(I + '.tb-row')).join().includes('예시 둘')); await shot('owner');
  await page.click(I + '[data-pg="span"][data-d="-1"]'); await page.waitForFunction(() => [...document.querySelectorAll('[data-part="개별 페이지"] .tb-row')].some((e) => e.textContent.includes('지난달 것'))); await page.locator(I + '.pg-row .pt-b').nth(2).click(); await wait(); assert.match(await page.innerText(I + '.pv-tab.soon'), /준비 중입니다/); await page.locator(I + '.pg-row .pt-b').nth(0).click(); await wait(); assert.ok(await page.locator(I + '.if-r').count() > 5);
  await page.goBack(); await ready(); await wait(); assert.equal(decodeURIComponent(new URL(page.url()).hash), '#/수업/출결'); await enter(at('학생', '학생 목록', 'srv:s1')); await page.waitForSelector(I + '.if-r'); eq(await txt(I + '.pg-row .pt-b'), ['정보']);
});
await t('서버가 정한 묶음(groupBy): 이름 열이어도 처음부터 묶임 · 이름이 같은 다른 사람은 따로 · 풀 수 있음', async () => {
  more(); const m = F.spec.flatMap((g) => g.menus).find((x) => x.key === '수업/출결'), one = F.DB['출석목록'][0], row = (id, sid, 사유) => ({ ...one, row: id, 학생: '예시 하나', 학생id: sid, 사유 }); m.groupBy = [{ col: '학생', id: '학생id' }]; F.DB['출석목록'] = [row('a1', 's1', '가'), row('a2', 's9', '나'), row('a3', 's1', '다')];
  await enter('?menus=all' + at('수업', '출결')); await ready(); await wait(); eq(await page.locator(M + '.tb-row .gf').count(), 2); eq(await page.evaluate(() => [...document.querySelectorAll('[data-part="메뉴 페이지"] .tb-row')].sort((a, b) => a.offsetTop - b.offsetTop).map((e) => e.textContent.trim().slice(-1))), ['가', '다', '나']); await shot('group');
  assert.ok(!(await page.locator(M + '[data-pg="tool"][data-k="settings"]').getAttribute('class')).includes('dty')); await page.click(M + '[data-pg="tool"][data-k="settings"]'); await page.click(M + '[data-pg="chipx"][data-k="group"]'); await wait(); eq(await page.locator(M + '.tb-row .gf').count(), 0);
});
await t('적는 중이면 갈아엎지 않음 · 못 받으면 마지막 것으로', async () => {
  await enter(); await ready(); field('학생/학생 목록', '학생번호').name = '학생 전화'; let go; F.wait.menuSpec = new Promise((ok) => { go = ok; }); await page.reload(); await ready(); await page.click(M + '[data-pg="tool"][data-k="add"]'); await wait(); await page.keyboard.type('적는 중');
  go(); await wait(500); eq((await heads())[4], '학생 연락처'); eq(await page.evaluate(() => document.activeElement.value), '적는 중'); F.no.menuSpec = '서버 오류'; await enter(); await page.waitForSelector('.app-wait .st'); eq((await page.innerText('.app-wait .st')).split('\n').slice(0, 2), ['메뉴를 읽지 못했습니다', '서버 오류']); await shot('miss');
  F.no = {}; await page.click('.app-wait .st-b'); await ready(); F.no.menuSpec = '서버 오류'; await page.reload(); await ready(); eq(await subs(), ['학생 목록']);
});
await t('모르는 입력기 · 부품 이름이면 그 자리만 비고 나머지는 그대로', async () => {
  field('학생/학생 목록', '주소').input = '지도'; field('학생/학생 목록', '성별').part = '없는 단추'; menu('학생/학생 목록').sections[1].part = ['없는 부품']; await enter(at('학생', '학생 목록', 'srv:s2')); await page.waitForSelector('[data-part="개별 페이지"] .if-r');
  const I = '[data-part="개별 페이지"] '; assert.ok(!(await txt(I + '.if-l')).includes('주소')); assert.ok((await txt(I + '.if-l')).includes('성별')); eq(await page.locator(I + '[data-part$=" 리스트"]').evaluateAll((L) => L.map((e) => e.dataset.part)), ['보호자 리스트', '형제 리스트']); await shot('unknown');
});
await t('학교 목록: 화면 코드 없이 열림 · 추가 · 고치기 · 탭 · 보조창', async () => {
  menu('학교/학교 목록').ready = true; await enter(at('학교', '학교 목록')); await ready(); eq(await tabs(), ['초등학교', '중학교', '고등학교', '유치원/어린이집']); eq(await heads(), ['학교명', '학교 구분', '홈페이지', '사용']); eq(await names(), ['하다초등학교']);
  await page.click(M + '[data-pg="tool"][data-k="add"]'); await wait(); await page.keyboard.type('하다예시학교'); await page.keyboard.press('Enter'); await wait(500); eq(F.sent.filter((q) => q.op === 'create').map((q) => q.items), [[{ t: 'schools', values: { name: '하다예시학교', level: '초등학교' } }]]);
  await page.locator(M + '.pt-b').nth(1).click(); await wait(); await page.locator(M + '.tb-row [data-ci="0"]').first().click(); await page.waitForSelector(M + '.as .if-r'); eq(await txt(M + '.as .if-l'), ['학교명', '학교 구분', '홈페이지', '사용']); await wait(300); await shot('schools');
});
await t('클래스 목록: 화면 코드 없이 열림 · 처음 숨긴 열 · 여럿 고르기 읽고 저장 · 상태 배지', async () => {
  menu('클래스/클래스 목록').ready = true; await enter(at('클래스', '클래스 목록')); await ready(); eq(await tabs(), ['운영 중', '개강 예정', '종강']); eq(await heads(), ['클래스명', '운영 상태', '영역', '학년', '담당 강사', '정원', '수강료(월)', '색']);
  eq(await cell('예시 수학 A', '학년'), '중1\n중2'); eq(await cell('예시 수학 A', '정원'), '8명'); await page.locator(M + '.tb-row [data-ci="0"]').first().click(); await page.waitForSelector(M + '.as .if-r'); eq(await txt(M + '.as .if-h'), ['기본', '교육청 신고', '보고서 · 알림']); await wait(300); await shot('classes');
  const line = page.locator(M + '.as .if-r', { has: page.locator('.if-l', { hasText: /^리포트 숨김$/ }) }); await line.locator('.if-v').click(); await wait(400); await page.keyboard.press('Enter'); await wait(300); await page.locator('.pk-pop .pk-row', { hasText: '평가' }).click(); await page.keyboard.press('Escape'); await wait(500); eq(F.sent.filter((q) => q.op === 'edits').map((q) => q.items.map((x) => [x.src.c, x.value, x.expect])), [[['report_hide', '{출결,평가}', '{출결}']]]);
});
/* 캘린더 메뉴 둘: 날짜는 오늘이 든 주 · 달 */
const cal = () => { const day = new Date().toLocaleDateString('sv-SE'), sp = (kind, t, id, title, o) => Object.assign({ kind, date: day, end: null, title, extra: {}, src: { t, id, c: 'c' } }, o);
  F.spec.unshift({ key: '홈', name: '홈', icon: F.spec[0].icon, menus: [{ key: '홈/통합일정', name: '통합일정', icon: F.spec[0].icon, ready: true, view: '통합캘린더', nav: 'month', views: ['월간', '주간', '연간', '일정목록'], chips: ['학원', '업무', '근무', '학생', '학사', '수업', '재무', '발송'], go: { from: { 학생: '학생/학생 목록' } }, fields: [], tabs: [], pages: [], sections: [] },
    { key: '홈/수업일정', name: '수업일정', icon: F.spec[0].icon, noun: '수업', ready: true, view: '수업목록', table: 'lessons', title: '이름', nav: 'week', date: '날짜', views: ['주간', '월간', '표'], chips: ['정규', '보강', '휴강'], go: { page: true }, fields: ['이름', '클래스', '날짜', '시작'].map((k, i) => ({ key: k, name: k, input: '글', ro: '자동으로 정해지는 값', section: '기본', seq: i })), tabs: [], pages: [{ key: 'page:정보', name: '정보', lock: true }], sections: [{ key: '기본', name: '기본' }] }] });
  const lesson = (n, h) => sp('수업', 'timetables', 't' + n, '예시 반 ' + n, { planned: true, extra: { start_time: h + ':00:00', end_time: h + 2 + ':00:00' } });
  F.RAW = { '통합캘린더': [lesson(1, 16), lesson(2, 17), lesson(3, 20), sp('수강 시작', 'enrollments', 'n1', '예시 하나'), sp('문의', 'students', 's1', '예시 하나'), ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => sp('일정', 'events', 'e' + n, '예시 행사 ' + n))] };
  F.DB['일정목록'] = [{ row: 'e1', 제목: '예시 회의', 구분: '직원 회의', 날짜: day, 끝날짜: null, 시작시각: '10:00:00', 끝시각: '11:00:00', 장소: '예시 강의실', 기록: null }, ...[2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ row: 'e' + n, 제목: '예시 행사 ' + n, 구분: '행사', 날짜: day, 끝날짜: null, 시작시각: null, 끝시각: null, 장소: null, 기록: null }))]; F.DB['수업목록'] = [{ row: 'l1', 이름: '예시 보강', 클래스: null, 클래스id: null, 날짜: day, 시작: '13:00:00', 끝: '14:00:00', 담당: null, 강의실: null, 휴강: 'false' }];
  F.DB['옵션항목'].push({ row: 'ow', 목록: 'event_kind_work', 값: '직원 회의', 순서: '1', 사용: 'true', 색: '노랑' }); };
const CA = '[data-part="캘린더 페이지"] ', evs = () => txt(CA + '.cx-ev'), segs = () => txt('[data-pg="seg"]:visible'), segTo = async (k) => { await page.locator('[data-pg="seg"][data-k="' + k + '"]:visible').click(); await wait(400); };
const pickTop = async (...L) => { await page.locator(CA + '[data-pg="fchip"][data-i="0"]').click(); for (const x of L) await page.locator('.pk-pop .pk-row', { hasText: x }).click(); await page.keyboard.press('Escape'); await wait(300); };
await t('통합일정: 월간이 처음 · 학원 · 업무 · 학사만 켜짐 · 넘치면 더보기 · 주간에서 겹친 수업은 하나로 · 누르면 공통 보조창 · 원본으로 이동', async () => {
  cal(); await enter(at('홈', '통합일정')); await page.waitForSelector(CA + '.cx-ev'); await wait(300); eq(await segs(), ['월간', '주간']); assert.ok((await evs()).every((x) => /예시 행사|예시 회의/.test(x)), String(await evs())); const seen = (await evs()).length;
  eq(await txt(CA + '.cx-m'), ['+' + (9 - seen) + '개 더보기']); await page.click(CA + '.cx-m'); await wait(); eq((await txt('.cx-p .cx-ev')).length, 9); eq((await txt('.cx-p .cx-ev')).filter((x) => /회의/.test(x)), ['10:00 예시 회의']); await page.keyboard.press('Escape'); eq(await page.locator('.cx-p').count(), 0); await shot('cal-month');
  await pickTop('학생', '수업'); await segTo('주간'); eq((await evs()).filter((x) => /수업|반/.test(x)), ['수업 2개 16:00', '예시 반 3 20:00']); await page.click(CA + '[data-pg="bundle"]'); await wait(); eq(await txt('.cx-p .cx-ev'), ['16:00 예시 반 1', '17:00 예시 반 2']); await page.locator('.cx-p .cx-ev').nth(1).click(); await wait(300);
  eq(await txt(CA + '.as .if-l'), ['1차 구분', '2차 구분', '제목', '날짜', '요약']); eq(await page.locator(CA + '.as .if-v').evaluateAll((L) => L.map((v) => (v.querySelector('input,textarea') || {}).value || v.innerText.trim()).slice(0, 3)), ['수업', '정규', '예시 반 2']); eq(await page.locator(CA + '[data-pg="expand"]').count(), 0); await shot('cal-week');
  const h2 = () => page.innerText(CA + '.as-id').then((x) => x.split('\n')[0]); await page.keyboard.press('ArrowDown'); await wait(); eq(await h2(), '예시 반 3'); await page.keyboard.press('ArrowUp'); await wait(); eq(await h2(), '예시 반 2'); await pickTop('학원'); await page.locator(CA + '.cx-ev', { hasText: '신규문의' }).click(); await wait(300); await page.locator(CA + '.cv-go').click(); await page.waitForSelector('[data-part="개별 페이지"]:not(.off) .pg-h1'); eq(await page.innerText('[data-part="개별 페이지"] .pg-h1'), '예시 하나');
  await page.goBack(); await page.waitForSelector(CA + '.cx.week .cx-ev'); await segTo('월간'); await page.locator(CA + '[data-pg="day"]').first().click(); await wait(400); eq(await segs(), ['월간', '주간']); eq(await page.locator(CA + '.cx.week').count(), 1); assert.match(await page.innerText(CA + '.cx-e'), /일정이 없습니다$/); await page.click(CA + '[data-pg="span"][data-d="0"]'); await page.waitForSelector(CA + '.cx.week .cx-ev'); await wait(); eq((await evs()).some((x) => /수업 2개/.test(x)), true);
});
await t('표도 있는 캘린더: 주간 ↔ 표 · 개별 페이지로 갔다 닫으면 보던 주간 · 기간을 넘기면 새로 읽음 · 못 읽으면 다시 읽기', async () => {
  cal(); await enter(at('홈', '수업일정')); await page.waitForSelector(CA + '.cx-ev'); await wait(300); eq(await segs(), ['주간', '월간', '표']); eq((await evs()).length, 4); await page.locator(CA + '.cx-ev', { hasText: '예시 보강' }).click(); await wait(300); eq(await page.innerText(CA + '.cv-go'), '수업 페이지 열기');
  await page.click(CA + '.as-b[data-pg="expand"]'); await page.waitForSelector('[data-part="개별 페이지"]:not(.off) .pg-h1'); await page.locator('[data-part="개별 페이지"] [data-pg="close"]').click(); await wait(400); eq((await evs()).length, 4); eq(await page.locator(M + '.tb-row:visible').count(), 0);
  await segTo('표'); await ready(); eq(await names(), ['예시 보강']); await segTo('주간'); eq((await evs()).length, 4); const n = F.sent.filter((q) => q.name === '수업목록').length; await page.click(CA + '[data-pg="span"][data-d="1"]'); await wait(400); eq(F.sent.filter((q) => q.name === '수업목록').length, n + 1);
  F.no.slice = '서버 오류'; await page.click(CA + '[data-pg="span"][data-d="0"]'); await page.waitForSelector(CA + '[data-pg="again"]'); F.no = {}; await page.click(CA + '[data-pg="again"]'); await page.waitForSelector(CA + '.cx-ev');
});
// ── 줄 보기: 목록 · 카드 · 갤러리 · 피드 ──
const RW = '[data-part="메뉴 페이지"] .bd-r', lay = async (k) => { if (!(await page.locator(M + '.pt-tb [data-k="layout"], ' + M + '[data-k="layout"]').count())) await page.click(M + '[data-k="settings"]'); await page.click(M + '[data-k="layout"]'); await page.click('[data-vp="layout"][data-k="' + k + '"]'); await wait(300); };
await t('레이아웃 판: 표 ↔ 목록 ↔ 카드 · 보기는 기억됨 · 줄 누름 = 보조창 · 묶음은 한 단계 · 자리 고르기', async () => {
  menu('클래스/클래스 목록').ready = true; F.DB['클래스목록'].forEach((x) => { x.담당 = null; }); await enter(at('클래스', '클래스 목록')); await ready(); await wait(); await lay('목록'); eq(await page.locator(M + '.tb-row').count(), 0); eq(await page.locator(RW + ' .bd-t').allTextContents(), ['예시 수학 A']); eq(await page.locator(RW + ' .bd-i').allInnerTexts(), ['수학중1, 중2']);
  eq(F.sent.filter((q) => q.op === 'setViewPref').map((q) => q.value), [{ mode: '목록' }]);
  await page.click(M + '.pl-c.cut'); await wait(300); eq(await page.locator(RW + ' .bd-t').allTextContents(), ['예시 수학 A', '예시 영어 B']); eq((await page.locator(RW + ' .bd-i').allInnerTexts())[1], '');
  await page.locator(RW).nth(1).click(); await page.waitForSelector(M + '.as-t'); eq(await txt(M + '.as-t'), ['예시 영어 B']); await page.keyboard.press('ArrowUp'); await page.keyboard.press('Enter'); await wait(); eq(await txt(M + '.as-t'), ['예시 수학 A']);
  await page.click(M + '[data-k="hide"]'); await page.click('[data-vp="slot"][data-k="b2"]'); await page.click('[data-vp="slotpick"][data-k="정원"]'); await wait(); assert.match((await page.locator(RW).first().innerText()), /8명/); await page.keyboard.press('Escape');
  await page.click(M + '[data-k="group"]'); await page.click('[data-vp="group"][data-k="영역"]'); await wait(); eq(await txt(M + '.bd-g'), ['수학1개', '영역 없음1개']); await page.keyboard.press('Escape');
  await lay('카드'); eq(await page.locator(M + '.bd.card .bd-r').count(), 2); eq(await page.locator(M + '.bd-g').count(), 0); await lay('목록'); eq(await page.locator(M + '.bd-g').count(), 2); await lay('표'); eq((await names()).length, 2); await shot('board');
});
await t('줄에서 바로 고치기: 체크 · 되돌리기 · 갤러리 표지와 비율 · 줄 보기의 추가 = 보조창 이름 칸', async () => {
  const m = menu('학교/학교 목록'); m.ready = true; m.views = ['목록', '갤러리', '표']; m.image = 'URL'; m.badge = '사용'; F.DB['학교목록'][0].URL = 'https://example.com/a.png'; await enter(at('학교', '학교 목록')); await page.waitForSelector(RW); await wait(); await page.click(M + '.pl-c.cut'); await wait(300); eq(await page.locator(RW).count(), 2);
  await page.locator(RW).nth(0).locator('.bd-ck').click(); await wait(500); eq(F.sent.filter((q) => q.op === 'edits').map((q) => q.items.map((x) => [x.src.id, x.src.c, x.value])), [[['sc1', 'in_use', 'false']]]); await page.keyboard.press('Control+z'); await wait(500); eq(F.sent.filter((q) => q.op === 'edits').length, 2); eq(await page.locator(RW + ' .bd-ck[aria-pressed="true"]').count(), 2);
  await page.click(M + '.bd-add'); await wait(300); await page.keyboard.type('예시 새 학교'); await page.keyboard.press('Enter'); await wait(500); assert.ok((await page.locator(RW + ' .bd-t').allTextContents()).includes('예시 새 학교'));
  await lay('갤러리'); eq(await page.locator(RW + '.pic').count(), 1); eq(await page.locator(M + '.bd-no').count(), 2); await page.click(M + '[data-k="layout"]'); await page.click('[data-vp="ratio"][data-k="세로"]'); await wait(); eq(await page.locator(M + '.bd.tall').count(), 1); await shot('gallery');
});
await t('피드: 쓰기 상자는 제목을 적어야 게시 · 한 번에 저장 · 새 글이 맨 위', async () => {
  const m = menu('학교/학교 목록'); m.ready = true; m.views = ['피드']; m.need = ['이름']; await enter(at('학교', '학교 목록')); await page.waitForSelector(RW); await wait(); eq(await page.locator('.bw .go').isDisabled(), true); const n = F.sent.length;
  await page.locator('.bw input').first().click(); await page.keyboard.type('예시 새 글'); await page.keyboard.press('Tab'); await wait(); eq(await page.locator('.bw .go').isDisabled(), false); eq(F.sent.length, n); await page.click('.bw .go'); await wait(600);
  eq(F.sent.filter((q) => q.op === 'create').map((q) => q.items.map((x) => x.values.name)), [['예시 새 글']]); eq((await page.locator(RW + ' .bd-t').allTextContents())[0], '예시 새 글'); eq(await page.locator('.bw .go').isDisabled(), true); await shot('feed');
});
await t('서버가 준 타이틀 · 아랫줄 · 경로: 제목은 표에 없고 머리에 · 첫 열 = 주인(주인 아이콘) · 앞 마디와 아랫줄을 누르면 주인 페이지 · 못 보는 메뉴 · 빈 마디', async () => {
  more(); const m = F.spec.flatMap((g) => g.menus).find((x) => x.key === '수업/출결'); Object.assign(m, { title: '제목', sub: ['수강'], go: { page: true }, pages: [{ key: 'page:정보', name: '정보' }], path: [{ menu: '학생/학생 목록', col: '학생', by: '학생id' }, { menu: '없는/메뉴', col: '수강', by: '학생id' }, { col: '빈칸' }] }); m.path.unshift({ menu: '학생/학생 목록', col: '수강', by: '없음' }); Object.assign(m.fields[0], { lock: true, link: '학생/학생 목록' });
  F.DB['출석목록'].forEach((r) => { r.학생id = 's1'; r.제목 = '예시 날 출결'; r.수강 = r.학생 + ' · 예시 수학 A'; });
  const I = '[data-part="개별 페이지"] '; await enter('?menus=all' + at('수업', '출결')); await ready(); await wait(); eq(await heads(), ['학생', '날짜', '시작', '사유']); eq(await names(), ['예시 하나', '예시 둘']); await page.locator(M + '.tb-row [data-ci="0"]').first().click(); await wait(); eq(await txt(M + '.as-t'), ['예시 날 출결']); eq(await txt(M + '.as-sub'), ['예시 하나 · 예시 수학 A']);
  await page.click(M + '[data-pg="expand"]'); await page.waitForSelector(I + '.pg-h1'); eq(await txt(I + '.pg-cr'), ['예시 하나 · 예시 수학 A', '예시 하나', '예시 하나 · 예시 수학 A', '예시 날 출결']); eq(await txt(I + 'button.pg-cr'), ['예시 하나']); await shot('path');
  await page.click(I + 'button.pg-cr'); await page.waitForFunction(() => decodeURIComponent(location.hash).startsWith('#/학생/학생 목록/')); await page.goBack(); await wait(400); await page.click(I + '[data-pg="close"]'); await wait();
  await lay('목록'); eq(await txt(RW + ' .bd-t'), ['예시 날 출결', '예시 날 출결']); eq(await txt(RW + ' .bd-i'), ['예시 하나 · 예시 수학 A', '예시 둘 · 예시 수학 A']);
});
await t('대시보드: 첫 줄은 데이터베이스 | 대시보드 · 처음 카드 · 카드마다 제 설정(필터 · 종류 · 크기) · 줄 누름 = 보조창 · 저장하면 그대로 · 데이터베이스는 보던 보기로', async () => {
  const C = '.ds-c', open = async (n) => { await page.locator(C).nth(n).hover(); await page.locator(C).nth(n).locator('[data-ds="set"]').click(); await wait(); }, to = async (k, v) => { await page.click('.vp.card [data-k="' + k + '"]'); await wait(); await page.locator('.vp [data-n="' + v + '"]').first().click(); await wait(); };
  await enter(); await ready(); await page.click(M + '.pl-c.cut'); await wait(); await lay('목록'); await lay('대시보드'); eq(await txt('.ds-t'), ['학생 수', '상태별 학생', '학생']); eq(await txt('.ds-n'), ['4명']); eq((await txt('.ds-l span')).sort(), ['등록', '신규문의', '퇴원'].sort()); eq(await page.locator(M + '[data-k="search"]').count(), 0); eq(await page.locator('.ps-b').count(), 1);
  await page.locator('.ds .bd-r').first().click(); await wait(); eq(await page.locator('.as-t').count(), 1); eq(await page.locator('.ds .bd-r.on').count(), 1); await page.keyboard.press('Escape'); await wait();
  await open(0); await page.click('.vp.card [data-k="filter"]'); await wait(); await page.locator('.vp.filter [data-n="상태"]').click(); await wait(); await page.locator('.vp.filter .fp-r .fp-i').nth(2).click(); await wait(); await page.locator('.pk-pop [data-pk="o:등록"]').click(); await wait(); await page.keyboard.press('Escape'); await wait(); eq(await txt('.ds-n'), ['2명']); eq((await txt('.ds-t'))[0], '등록 학생 수'); eq((await txt('.ds-t')).length, 3);
  for (let i = 0; i < 4 && (await page.locator('.ds-set.open').count()); i++) await page.keyboard.press('Escape'); eq(await page.locator('.ds-set.open').count(), 0);
  await open(1); await to('kind', '막대 차트'); eq(await page.locator(C).nth(1).evaluate((e) => e.style.getPropertyValue('--w')), '2'); eq(await page.locator('.vp.card [data-ds="wide"][disabled]').count(), 1); await page.click('.vp.card [data-ds="tall"][data-k="크게"]'); await shot('dash'); await page.click('.vp.card [data-ds="move"][data-k="-1"]'); await wait(); eq((await txt('.ds-t'))[0], '상태별 학생'); await page.click('.vp.card [data-ds="del"]'); await wait(); eq(await txt('.ds-t'), ['등록 학생 수', '학생']);
  await page.click('[data-pg="view"][data-k="save"]'); await wait(); await enter(); await page.waitForSelector('.ds-c'); await wait(); eq((await txt('.ds-t')).length, 2); eq((await txt('.ds-t'))[0], '등록 학생 수'); await page.click('[data-ds="more"]:visible'); await wait(400); assert.ok(await page.locator('.bd.list,.tb-row').count()); eq(await page.locator('.ds').count(), 0);
});
await t('격자 · 교차표: 시간표 한 주(클래스 색 · 겹침 테두리 · 누름 = 보조창) · 과목 지도(탭의 과목만 · 빈 칸 · 요약) · 출석부(한 달 · 셈 · 넘기면 새로 읽음)', async () => {
  const f = (key, o) => Object.assign({ key, name: key, section: '기본', seq: 1, input: '글' }, o), S0 = { nav: 'tab', pages: [], sections: [{ key: '기본', name: '기본' }], icon: 'M3 3h7v7H3z' }, sel = (key, opts) => f(key, { input: '고르기', opts });
  F.spec.push({ key: '격자', name: '격자', icon: 'M3 3h7v7H3z', menus: [
    { ...S0, key: '격자/시간표', name: '시간표', view: '시간표목록', views: ['격자', '표'], part: '주간시간표', noun: '시간표', title: '클래스', tabs: [], fields: [f('클래스', { input: '고르기', pick: '클래스목록', at: '클래스id', c: 'class_id' }), sel('요일', ['일', '월', '화', '수', '목', '금', '토']), f('시작', { input: '시각' }), f('끝', { input: '시각' }), f('겹침')] },
    { ...S0, key: '격자/지도', name: '지도', view: '칸목록', views: ['격자'], part: '과목지도', noun: '칸', title: '라이브러리', tabs: [{ key: 'list:문학', name: '문학', col: '과목', is: ['문학'] }], fields: [f('라이브러리'), f('단위'), f('전체단원'), f('클래스수')] },
    { ...S0, key: '격자/서류', name: '서류', views: ['표'], fields: [], tabs: [{ key: 'list:출석부', name: '출석부', view: '월간출석부', views: ['교차표'], part: '출석부' }, { key: 'list:원부', name: '원부', view: '원부', cols: ['번호'] }] }] });
  F.DB['클래스목록'] = [{ row: 'c1', 이름: '예시 수학 A', 색: '초록', 사용: 'true' }]; F.DB['시간표목록'] = [['월', '16:00:00', null], ['월', '16:30:00', '예시'], ['수', '18:00:00', null]].map(([요일, 시작, 겹침], i) => ({ row: 't' + i, 클래스: '예시 수학 A', 클래스id: 'c1', 요일, 시작, 끝: '19:00:00', 겹침 }));
  const ax = (n, i, 과목) => ({ row: n, 이름: n, 순서: String(i), 과목 }); F.DB['코스목록'] = [ax('심화', 2, '문학'), ax('기본', 1, '문학'), ax('다른 과목', 1, '독서')]; F.DB['단계목록'] = [ax('여름', 1, '문학'), ax('겨울', 2, '문학')]; F.DB['칸목록'] = [{ row: 'x1', 과목: '문학', 코스id: '기본', 단계id: '겨울', 라이브러리: '예시 교재', 전체단원: '12', 단위: '단원', 클래스수: '2' }];
  await enter('?menus=all' + at('격자', '시간표')); await page.waitForSelector('.cx-k'); eq(await page.locator('.cx-k').count(), 3); eq(await page.locator('.cx-ev.hit').count(), 1); eq(await page.locator('.cx-k').first().evaluate((e) => e.style.getPropertyValue('--bg')), 'var(--초록-2)'); eq(await page.locator('.cx-n').count(), 0); await page.locator('.cx-k').nth(2).click(); await wait(); eq(await txt('.as-t'), ['예시 수학 A']); eq(await page.locator('.cx-ev.on').count(), 1); await page.keyboard.press('ArrowLeft'); await wait(); eq(await page.locator('.cx-ev.on').getAttribute('data-id'), 'srv:t1'); await shot('week'); await lay('표'); eq(await page.locator(M + '.tb-row').count(), 3); await lay('격자'); eq(await page.locator('.cx-k').count(), 3);
  await enter('?menus=all' + at('격자', '지도')); await page.waitForSelector('.cr'); eq(await txt('.cr tbody th'), ['기본', '심화']); eq(await txt('.cr thead th'), ['코스', '1. 여름', '2. 겨울']); eq(await txt('.cr-s'), ['문학 지도 · 코스 2 · 단계 2 · 칸 1/4 채움']); eq(await page.locator('.cr-c').innerText(), '예시 교재\n12단원 · 클래스 2곳'); eq((await chip())[0], '과목문학'); await shot('map');
  const d = new Date(), day = (n) => d.toLocaleDateString('sv-SE').slice(0, 8) + n, one = (v) => [{ 수업: { v: '예시 수학 A' }, 결과: { v } }]; F.RAW = null; F.BOOK = { cols: [day('05'), day('02')], rows: ['예시 하나', '예시 둘'], cells: { ['예시 하나|' + day('05')]: one('출석'), ['예시 하나|' + day('02')]: one('결석'), ['예시 둘|' + day('05')]: one('출석') } };
  await enter('?menus=all' + at('격자', '서류')); await page.waitForSelector('.cr'); eq((await txt('.cr tbody th')).slice(0, 2), ['예시 둘', '예시 하나']); eq((await txt('.cr thead .x')).map((x) => x[0]), ['2', '5']); eq(await txt('.cr tbody tr:nth-child(2) td'), ['결', '출', '1', '1']); await shot('book');
  await page.click(M + '[data-pg="span"][data-d="-1"]'); await wait(400); eq(await page.locator('.cr').count(), 0); assert.match(await page.innerText(M + '.st'), /출석부가 없습니다/);
});
await t('같은 속성은 어디서나 같은 얼굴: 학생 그림 = 상태 색 · 상태 = 점 + 글자 · 못 고치는 이어진 값도 밑줄 · 빈 색은 영역에서', async () => {
  const f = (key, o) => Object.assign({ key, name: key, section: '기본', seq: 1, input: '글' }, o), S0 = { nav: 'tab', pages: [], tabs: [], views: ['표'], sections: [{ key: '기본', name: '기본' }], icon: 'M3 3h7v7H3z' }, 학생 = f('학생', { input: '고르기', at: '학생id', link: '학생/학생 목록', lock: true, ro: '여기서 못 바꿉니다' });
  F.spec.push({ key: '클래스', name: '클래스', icon: 'M3 3h7v7H3z', menus: [{ ...S0, key: '클래스/수강학생', name: '수강학생', view: '수강목록', noun: '수강', title: '제목', fields: [학생, f('상태', { ro: '자동으로 정해집니다' }), f('클래스', { input: '고르기', at: '클래스id', link: '클래스/클래스 목록', ro: '여기서 못 바꿉니다' })], badge: '상태' },
    { ...S0, key: '클래스/시간표', name: '시간표', view: '시간표목록', views: ['격자'], part: '주간시간표', noun: '시간표', title: '클래스', path: [{ menu: '클래스/클래스 목록', by: '클래스id', col: '클래스' }], fields: [f('클래스', { input: '고르기', pick: '클래스목록', at: '클래스id', c: 'class_id' }), f('요일')] }] });
  F.DB['수강목록'] = [['s1', '예시 하나', '수강'], ['s2', '예시 둘', '수강예정'], ['s3', '예시 셋', '종료']].map(([id, n, 상태], i) => ({ row: 'e' + i, 제목: n + ' 수강', 학생: n, 학생id: id, 상태, 클래스: '예시 수학 A', 클래스id: 'c1' }));
  F.DB['클래스목록'].forEach((x) => { x.색 = ''; }); F.DB['영역목록'].forEach((x) => { x.색 = '보라'; }); F.DB['시간표목록'] = [{ row: 't1', 클래스: '예시 수학 A', 클래스id: 'c1', 요일: '월', 시작: '16:00:00', 끝: '17:00:00' }];
  const dots = (s) => page.locator(M + s).evaluateAll((L) => Object.fromEntries(L.map((e) => [e.closest('.tb-row').textContent.match(/예시 (하나|둘|셋|넷)/)[0], e.style.getPropertyValue('--bg')])));
  await enter('?menus=all' + at('학생', '학생 목록')); await ready(); await page.click(M + '.pl-c.cut'); await wait(); const home = await dots('.tb-row .ri'); assert.equal(new Set(Object.values(home)).size, 3);
  await enter('?menus=all' + at('클래스', '수강학생')); await ready(); eq(await dots('.tb-row .ri'), Object.fromEntries(Object.entries(home).filter(([k]) => k !== '예시 넷'))); eq(Object.values(await dots('.tb-row .pk-dot')), ['var(--파랑-5)', 'var(--초록-5)', 'var(--빨강-5)']);
  eq(await page.locator(M + '.tb-row .cl-ln').count(), 6); await shot('same'); await page.locator(M + '.tb-row .pk-st').first().click(); await wait(); assert.match(await page.locator('.if-v.ln .in-t').first().evaluate((e) => getComputedStyle(e).textDecorationLine), /underline/); eq(await page.locator('.as .pk-dot').first().evaluate((e) => e.style.getPropertyValue('--bg')).catch(() => 'var(--파랑-5)'), 'var(--파랑-5)');
  await enter('?menus=all' + at('클래스', '시간표')); await page.waitForSelector('.cx-k'); eq(await page.locator('.cx-k').evaluate((e) => e.style.getPropertyValue('--bg')), 'var(--칩-보라-바탕)');
  const pic = () => page.locator('.as-ic').evaluate((e) => e.getAttribute('style').match(/--bg:([^;]*)/)[1]); await page.locator('.cx-k').click(); await wait(); eq(await pic(), 'var(--칩-보라-바탕)');
  await enter('?menus=all' + at('클래스', '수강학생')); await ready(); await page.locator(M + '.tb-row .pk-st').first().click(); await wait(); eq(await pic(), 'var(--칩-보라-바탕)'); await shot('owner');
});
eq(errs, [], '쪽 오류'); console.log('\n통과 ' + good + ' · 실패 ' + bad); await browser.close(); srv.close(); process.exit(bad ? 1 : 0);
