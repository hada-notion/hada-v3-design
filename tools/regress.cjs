// node tools/regress.cjs [--only stu,enr] [--out <폴더>] [--keep] [--fault]
// 앱 전체 회귀 시험(과제 261208-v3회귀시험): docs/app의 화면을 메뉴마다 열어 탭 → 표 줄(보조창) → 보조창 탭 →
// 눌러지는 것(메뉴·탭·드롭다운·달력·(?)·도구 버튼)을 하나씩 누르고, 줄 칸 고치기 → 저장 → 되돌리기를 해 본다.
// 잡는 것: 콘솔 오류 · 빈 화면 · 넘침(가로 스크롤 · 화면 밖으로 삐져나감) · 보조창 44px 줄 어긋남 · 저장/되돌리기 실패.
// 결과: <out>/report.md(표) · result.json · 캡처(문제마다 다시 재현해 찍음). 기본 out = os.tmpdir()/hada-regress
// 지우기·보내기·로그아웃 같은 버튼은 누르지 않는다(DANGER). alert·confirm·print·내려받기는 막아 둔다.
const fs = require("fs"), path = require("path"), http = require("http"), cp = require("child_process"), os = require("os");
const T = require("./tmpclean.cjs");
const ROOT = path.join(__dirname, "..", "docs");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg("--out", path.join(os.tmpdir(), "hada-regress")));
const ONLY = (arg("--only", "") || "").split(",").filter(Boolean);
const FAULT = process.argv.includes("--fault"); // 도구 자체 시험: 일부러 오류·넘침을 넣어 잡히는지
const EDGE = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe"].find((p) => fs.existsSync(p));
const W = 1600, H = 1000, CLICK_MAX = 70, SHOT_MAX = 40;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(path.join(OUT, "shots"), { recursive: true });

// 메뉴 [rs,ss] → 화면 id (빌드가 각 화면에 넣은 OWNER 표)
const stu = fs.readFileSync(path.join(ROOT, "app", "stu.html"), "utf8");
const OWNER = JSON.parse(stu.match(/OWNER=(\{[^;]*\})/)[1]);
const PAGES = Object.entries(OWNER).map(([k, id]) => ({ id, rs: +k.split(",")[0], ss: +k.split(",")[1] }))
  .filter((p) => !ONLY.length || ONLY.includes(p.id)).sort((a, b) => a.rs - b.rs || a.ss - b.ss);

// 페이지보다 먼저 도는 것: 저장소 비우기 · 그 메뉴로 시작 · 오류 모으기 · 막히는 창 막기
const PRE = (p) => `(()=>{ try{ localStorage.clear(); localStorage.setItem('hada-v3-screen-${p.id}', JSON.stringify({v:2,s:{rs:${p.rs},ss:${p.ss}}})); }catch(e){}
window.__err=[]; addEventListener('error',e=>__err.push(String(e.message)+(e.lineno?' @'+e.lineno:'')));
addEventListener('unhandledrejection',e=>__err.push('promise: '+String(e.reason&&e.reason.message||e.reason)));
const ce=console.error; console.error=function(){ __err.push('console: '+[].map.call(arguments,String).join(' ').slice(0,300)); return ce.apply(console,arguments); };
window.alert=()=>{}; window.confirm=()=>true; window.prompt=()=>null; window.print=()=>{}; window.open=()=>null;
/* 새 탭으로 여는 링크(target · 내려받기)는 막음 — 새 탭이 앞에 오면 시험 화면이 숨김이 되어 그리기 신호가 멈춤(261208 기록장 · 보고 · 보강 · 학습기록 · 루틴 10분 시간 초과) */
document.addEventListener('click',e=>{ const a=e.target&&e.target.closest&&e.target.closest('a[target],a[download]'); if(a) e.preventDefault(); },true);
${FAULT ? `/* --fault: 시험 도구가 잡는지 보는 일부러 낸 문제(오류 · 넘침) */ let __n=0; document.addEventListener('click',()=>{ if(++__n===3) setTimeout(()=>{ throw new Error('회귀시험 일부러 낸 오류'); },0); },true);
addEventListener('load',()=>setTimeout(()=>{ const o=document.getElementById('out'); if(o){ const d=document.createElement('div'); d.style.cssText='position:fixed;left:1450px;top:300px;width:400px;white-space:nowrap'; d.textContent='회귀시험 일부러 낸 넘침'; o.appendChild(d); } },300));` : ""} })();`;

// 화면 안에서 도는 시험(문자열로 넣음)
const CRAWL = String.raw`
window.__R = (async () => {
// 그리기 두 번 기다림 — 화면이 숨김이면 그리기 신호가 안 오므로 0.3초 뒤 그냥 넘어감(멈추지 않게)
const fr = () => new Promise(r => { let d = false; const go = () => { if (!d) { d = true; r(); } }; requestAnimationFrame(() => requestAnimationFrame(go)); setTimeout(() => { if (!d) window.__stall = (window.__stall || 0) + 1; go(); }, 300); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const R = { title: '', tabs: [], issues: [], clicks: 0, pops: {}, saved: null, rows: [] };
const DANGER = /삭제|휴지통|지우|비우|로그아웃|종료하기|종료 처리|퇴원 처리|발송|발송|다시 보내|내보내|초기화|복제|나가기|병합|합치기/;
const txt = e => ((e.getAttribute && (e.getAttribute('aria-label') || e.getAttribute('title'))) || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40);
const vis = e => { const r = e.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth)) return false; const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && cs.opacity !== '0'; };
for (let i = 0; i < 60 && !document.getElementById('out'); i++) await sleep(100); const out = document.getElementById('out');
let errN = 0; const seen = new Set();
const issue = (kind, where, detail, rep) => { const k = kind + '|' + detail; if (seen.has(k)) return; seen.add(k); R.issues.push({ kind, where, detail: String(detail).slice(0, 200), rep }); };
const pathOf = e => { const p = []; while (e && e !== out) { const par = e.parentNode; if (!par) return null; p.unshift([].indexOf.call(par.childNodes, e)); e = par; } return e === out ? p.join('.') : null; };
const byPath = s => { if (s.startsWith('더§')) { const n = s.slice(2); return [...document.querySelectorAll('[data-tmenu] [role=menuitem]')].find(e => txt(e) === n) || null; } if (s.indexOf('§') >= 0) { const [n, k] = s.split('§'); const c = [...out.querySelectorAll('*')].filter(e => e.__h && (e.__h.click || e.__h.pointerdown) && vis(e) && txt(e) === n); return c[+k] || null; } let e = out; for (const i of s.split('.')) { if (!e || !e.childNodes[+i]) return null; e = e.childNodes[+i]; } return e && e.nodeType === 1 ? e : null; };
const keyOf = e => { const n = txt(e); const c = [...out.querySelectorAll('*')].filter(x => x.__h && (x.__h.click || x.__h.pointerdown) && vis(x) && txt(x) === n); const k = c.indexOf(e); return k >= 0 ? n + '§' + k : pathOf(e); };
const POPSEL = { 메뉴: '[role=menu]', 창: '[role=dialog]', 드롭다운: '[data-ddpop]', 달력: '[data-cal]', 도움말: '.hlpt[data-o="1"]', 팝오버: '[data-pop],[data-hm="1"][style*="absolute"]' };
const popCount = () => { const o = {}; for (const k in POPSEL) o[k] = [...document.querySelectorAll(POPSEL[k])].filter(vis).length; return o; };
const drawer = () => [...document.querySelectorAll('aside')].find(a => /상세|서랍|보조/.test(a.getAttribute('aria-label') || '') && vis(a));
const check = (where, rep) => {
  const e = __err.slice(errN); errN = __err.length; e.forEach(x => issue('오류', where, x, rep));
  if (document.body.dataset.built === '0') issue('빈 화면', where, '"이 화면은 다음 차례에 채웁니다"', rep);
  else if (document.body.dataset.built !== '2' && (out.innerText || '').replace(/\s/g, '').length < 40) issue('빈 화면', where, '글자가 거의 없음', rep);
  const de = document.documentElement; if (de.scrollWidth > de.clientWidth + 1) issue('넘침', where, '페이지 가로 스크롤 ' + de.scrollWidth + 'px', rep);
  let n = 0;
  for (const el of out.querySelectorAll('*')) {
    if (n >= 3) break; if (el.children.length || !(el.textContent || '').trim()) continue;
    const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0) || r.right <= innerWidth + 1 || r.left >= innerWidth) continue;
    let a = el.parentElement, clip = false; while (a && a !== document.body) { const cs = getComputedStyle(a); if (cs.overflowX !== 'visible' || cs.overflow !== 'visible') { if (a.getBoundingClientRect().right <= innerWidth + 1) { clip = true; break; } } if (cs.position === 'fixed') break; a = a.parentElement; }
    if (!clip && vis(el)) { n++; issue('넘침', where, '"' + txt(el) + '" 오른쪽 ' + Math.round(r.right) + 'px > ' + innerWidth, rep); }
  }
  const d = drawer(); if (d) { const w = d.getBoundingClientRect().width;
    // 보조창 속성 줄(data-ierow · 이름 칸 + 값 칸) 높이를 모음 — 제목·버튼·명단 줄은 빼고, 기준은 모든 화면에서 가장 많은 높이(학생 보조창 규칙), 다르면 node 쪽에서 "줄 높이"
    d.querySelectorAll('[data-ierow]').forEach(el => { if (el.children.length < 2 || el.closest('[role=tablist],[role=menu],[role=dialog]')) return; const r = el.getBoundingClientRect(); if (r.width < w * 0.6 || !(r.height > 0) || r.height >= 80) return;
      const lb = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 16), h = Math.round(r.height * 10) / 10; if (!R.rows.some(x => x.label === lb && x.h === h)) R.rows.push({ label: lb, h, where, rep }); }); }
};
const editRow = async (sD, from) => { // 보조창에서 글로 고치는 줄 하나를 찾아 입력칸을 연다(고르기 드롭다운·달력이 열리면 상태를 되돌리고 다음 줄 — Esc는 보조창까지 닫음)
  const rowsNow = () => { const d = drawer(); if (!d) return []; const w = d.getBoundingClientRect().width; return [...d.querySelectorAll('*')].filter(el => el.__h && el.__h.click && !el.closest('[role=tablist]') && el.getBoundingClientRect().width > w * 0.6 && el.getBoundingClientRect().height < 80 && vis(el)); };
  for (let i = from || 0; i < 18; i++) { const el = rowsNow()[i]; if (!el) break; const label = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 16);
    const name = ((el.querySelector('span,div,label') || el).textContent || '').trim();
    if (/\d{4}[./-]\d|\d{2,3}-\d{3,4}-\d{4}|\d+\s*(원|명|회|분|시간)/.test(el.textContent || '') || /(일|일시|날짜|시각|시간|기간|연락처|번호|금액|횟수)$/.test(name)) continue; // 날짜·전화·숫자 칸은 글이 거부되는 게 맞음 — 글 칸만
    el.click(); await fr(); await sleep(60); const ip = document.activeElement;
    const dd = [...document.querySelectorAll('[data-ddpop],[data-cal]')].some(vis);
    if (ip && (ip.tagName === 'INPUT' || ip.tagName === 'TEXTAREA') && !/checkbox|radio|date|number|tel/.test(ip.type) && !/YYYY|\d{4}|년|월|일/.test(ip.placeholder || '') && !dd) return { el, ip, label, i };
    comp.state = JSON.parse(JSON.stringify(sD)); draw(); await fr(); await sleep(60); }
  return null; };
const snap = () => JSON.parse(JSON.stringify(comp.state));
const esc = () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); };
const restore = async s => { esc(); comp.state = JSON.parse(JSON.stringify(s)); draw(); await fr(); };
const press = async el => { if (!el || el.nodeType !== 1) return; const r = el.getBoundingClientRect(), x = r.left + Math.min(r.width / 2, 20), y = r.top + r.height / 2, o = { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerId: 1, pointerType: 'mouse' };
  if (el.__h && el.__h.pointerdown && !el.__h.click) { el.dispatchEvent(new PointerEvent('pointerdown', o)); await fr(); window.dispatchEvent(new PointerEvent('pointerup', o)); } else el.click();
  await fr(); await sleep(40); };
const clickables = (root) => [...(root || out).querySelectorAll('*')].filter(e => e.__h && (e.__h.click || e.__h.pointerdown) && vis(e) && !e.closest('aside[aria-label="사이드 메뉴"]') && !DANGER.test(txt(e)) && e.tagName !== 'INPUT');
const openMore = async (st) => { if (!st.startsWith('더§') || document.querySelector('[data-tmenu]')) return; const b = document.querySelector('[data-tmore]'); if (b) { await press(b); await sleep(100); } };
window.__go = async (rep) => { const s0 = window.__s0; await restore(s0); for (const st of rep) { await openMore(st); const el = byPath(st); if (el) await press(el); await sleep(120); } await sleep(300); };

await sleep(600); for (let i = 0; i < 40 && !(typeof comp === 'object' && comp && comp.state); i++) await sleep(100);
const head = document.querySelector('[aria-label="화면 머리(제목·탭·도구)"]'); R.title = head ? txt(head.querySelector('h1,h2,[role=heading]') || head).slice(0, 30) : document.title;
check('처음', []);
const s0 = snap(); window.__s0 = s0;
if (head) for (let i = 0; i < 15 && !head.querySelector('[data-tmore]') && [...head.querySelectorAll('[role=tab]')].some(e => !vis(e)); i++) await sleep(100);   // 접힘 단추는 폭을 잰 뒤에 생김
const tabEls = head ? [...head.querySelectorAll('[role=tab]')].filter(vis) : [];
const tabPaths = tabEls.map(keyOf);
if (head && head.querySelector('[data-tmore]')) { await restore(s0); await openMore('더§'); [...document.querySelectorAll('[data-tmenu] [role=menuitem]')].forEach(e => tabPaths.push('더§' + txt(e))); await restore(s0); }   // 접힌 탭("… N개 더" 메뉴)도 누른다
const done = new Set();
for (let ti = 0; ti < Math.max(1, tabPaths.length); ti++) {
  await restore(s0); const rep0 = [];
  let tname = '(탭 없음)';
  if (tabPaths.length) { await openMore(tabPaths[ti]); const t = byPath(tabPaths[ti]); if (!t) continue; tname = txt(t); rep0.push(tabPaths[ti]); await press(t); await sleep(150); }
  check('탭 ' + tname, rep0.slice()); R.tabs.push(tname);
  const sT = snap();
  // 표 줄 → 보조창 → 보조창 탭
  const row = document.querySelector('.tbx-row[data-rn] [data-colid], .lbc[data-chk]');
  if (row) { const rp = keyOf(row.closest('[data-colid]') || row) ; await press(row); await sleep(150); check('탭 ' + tname + ' · 줄 열기', rep0.concat([rp]));
    const d = drawer(); if (d) {
      // 저장 → 되돌리기 (화면마다 한 번, 첫 탭에서): 글 칸 하나 고쳐 Enter → 보이나 → 되돌리기 → 돌아오나
      if (R.saved == null) { R.saved = '글 칸 없음'; const sD = snap(); let c = null, v = '', wh = '', rp2 = rep0.concat([rp]), shown = false, fails = [], from = 0;
        for (let k = 0; k < 3 && !shown; k++) { if (k) { await restore(sD); await sleep(60); } c = await editRow(sD, from); if (!c) break; from = c.i + 1;
          v = '회귀시험' + (Date.now() % 1000); wh = '탭 ' + tname + ' · 보조창 "' + c.label + '"';
          const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(c.ip), 'value').set; set.call(c.ip, v); c.ip.dispatchEvent(new Event('input', { bubbles: true })); await fr();
          (document.activeElement || c.ip).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); await fr(); await sleep(250);
          shown = ((drawer() || out).innerText || '').includes(v);
          if (!shown && /자기가 [^\n]{0,14}만 수정/.test(document.body.innerText || '')) { R.saved = '남의 줄(수정 거절 · 설계)'; c = null; break; }   // 올린 사람만 고치는 화면(자료 등)에서 남의 줄 = 거절 안내가 정답
          if (!shown) { const a = document.activeElement; if (a && /INPUT|TEXTAREA/.test(a.tagName) && a.isConnected) { k--; if (from > 17) break; continue; } fails.push(c.label); } } // 입력칸이 그대로면 칸이 글을 거부한 것(날짜·숫자 칸) — 실패로 세지 않고 다음 칸
        if (c || fails.length) { if (!shown) { R.saved = '저장 안 됨'; issue('저장', wh, 'Enter 뒤 수정한 값이 안 보임(글 칸 ' + fails.length + '개: ' + fails.join(' / ') + ')', rp2); }
          else { const undo = [...document.querySelectorAll('button')].find(b => /되돌리기|실행 취소/.test(b.textContent) && vis(b));
            if (!undo) { R.saved = '되돌리기 없음'; issue('되돌리기', wh, '저장 뒤 되돌리기 버튼이 안 보임', rp2); }
            else { undo.click(); await fr(); await sleep(250); const back = ((drawer() || out).innerText || '').includes(v); R.saved = back ? '되돌리기 안 됨' : 'ok'; if (back) issue('되돌리기', wh, '되돌리기 눌러도 수정한 값이 남음', rp2); } }
          check('저장·되돌리기', rp2); }
        await restore(sD); }
      for (const t of [...(drawer() || d).querySelectorAll('[role=tab]')].filter(vis)) { const tp = keyOf(t); const tn = txt(t); await press(t); check('탭 ' + tname + ' · 보조창 ' + tn, rep0.concat([rp, tp])); } }
    await restore(sT); }
  // 눌러지는 것 하나씩 (화면 안에서 같은 이름은 한 번만)
  const list = clickables().map(e => ({ p: keyOf(e), n: txt(e) || e.tagName })).filter(x => x.p && !done.has(x.n));
  for (const c of list.slice(0, ${CLICK_MAX})) { done.add(c.n); await restore(sT); const el = byPath(c.p); if (!el) continue;
    const p0 = popCount(); await press(el); R.clicks++; const p1 = popCount(); for (const k in p1) if (p1[k] > p0[k]) R.pops[k] = (R.pops[k] || 0) + 1;
    check('탭 ' + tname + ' · 누름 "' + c.n + '"', rep0.concat([c.p])); }
}
R.stall = window.__stall || 0; await restore(s0); return R; })();`;

(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html"; const f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": /\.html$/.test(f) ? "text/html; charset=utf-8" : /\.js$/.test(f) ? "text/javascript" : /\.css$/.test(f) ? "text/css" : /\.svg$/.test(f) ? "image/svg+xml" : /\.png$/.test(f) ? "image/png" : "application/octet-stream", "cache-control": "no-store" }); r.end(d); }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const base = "http://127.0.0.1:" + srv.address().port;
  const ud = T.dir("hada-regress-edge-"), dport = 9200 + Math.floor(Math.random() * 700);
  const br = T.proc(cp.spawn(EDGE, ["--headless=new", "--disable-gpu", "--no-first-run", "--disable-backgrounding-occluded-windows", "--disable-renderer-backgrounding", "--disable-background-timer-throttling", "--disable-features=CalculateNativeWinOcclusion", "--remote-debugging-port=" + dport, "--user-data-dir=" + ud, `--window-size=${W},${H}`, "about:blank"], { stdio: "ignore" }));
  let tabs = []; for (let i = 0; i < 80; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${dport}/json`)).json(); if (tabs.find((x) => x.type === "page")) break; } catch (e) { } await sleep(200); }
  const ws = new WebSocket(tabs.find((x) => x.type === "page").webSocketDebuggerUrl); let id = 0; const wait = {};
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && wait[d.id]) { wait[d.id](d); delete wait[d.id]; } };
  await new Promise((r) => (ws.onopen = r));
  const send = (method, params = {}, ms = 180000) => new Promise((r) => { const i = ++id; const t = setTimeout(() => { delete wait[i]; r({ error: { message: "시간 초과 " + method } }); }, ms); wait[i] = (d) => { clearTimeout(t); r(d); }; ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Page.enable"); await send("Runtime.enable"); await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] }); /* 열고 닫는 움직임(.24초) 중에 줄 높이를 재서 글이 줄바꿈된 채로 읽는 것 방지(261211) — 동작 줄이기면 움직임을 끔 */ await send("Browser.setDownloadBehavior", { behavior: "deny" }); await send("Page.setInterceptFileChooserDialog", { enabled: true }); // 파일 고르기 창(채팅 사진·파일 등)이 열리면 headless가 그리기를 멈춰 시험이 서 버림(261208) — 창을 가로챔
  let preId = null;
  const open = async (p) => { if (preId) await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: preId }); preId = (await send("Page.addScriptToEvaluateOnNewDocument", { source: PRE(p) })).result.identifier;
    await send("Page.navigate", { url: base + "/app/" + p.id + ".html" }); await sleep(1500); };
  const evalv = async (expr, ms) => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }, ms); if (r.error) return { __fail: r.error.message }; const x = r.result; return x.exceptionDetails ? { __fail: (x.exceptionDetails.exception && x.exceptionDetails.exception.description || x.exceptionDetails.text).slice(0, 300) } : x.result.value; };
  // 빈 데이터(261208 예시 데이터 지움): 표에 줄이 없으면 [추가] → (한 명 추가) → 보조창 이름 칸에 실제 글자 입력(CDP) → [저장]으로 한 줄 넣고 시작 — 보조창 · 저장/되돌리기 시험이 빠지지 않게.
  // 가짜 input 이벤트로는 새 줄 이름이 안 들어가서 브라우저 입력(Input.insertText)을 씀
  const SEED_A = String.raw`(async () => { const sleep = ms => new Promise(r => setTimeout(r, ms)); const out = document.getElementById('out'); if (!out) return { skip: 'out 없음' };
    const ROWSEL = '.tbx-row[data-rn] [data-colid], .lbc[data-chk]'; if (document.querySelector(ROWSEL)) return { skip: 'has rows' };
    const DANGER = /삭제|휴지통|지우|비우|발송|발송|내보내|초기화|복제/; const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < innerHeight && r.left < innerWidth; };
    const txt = e => (e.textContent || '').replace(/\s+/g, ' ').trim();
    const cand = [...out.querySelectorAll('button,[role=button]')].filter(e => vis(e) && /추가$|새로 생성$/.test(txt(e)) && !DANGER.test(txt(e)));
    const add = cand.find(e => !e.closest('[aria-label="화면 머리(제목·탭·도구)"]')) || cand[0]; if (!add) return { skip: '추가 버튼 없음' };
    add.click(); await sleep(400);
    const one = [...document.querySelectorAll('[role=menu] [role=menuitem],[role=menu] button')].filter(vis)[0]; if (one) { one.click(); await sleep(400); }
    let d = null, ip = null; for (let i = 0; i < 30 && !ip; i++) { d = [...document.querySelectorAll('aside')].find(a => /상세|서랍|보조/.test(a.getAttribute('aria-label') || '') && vis(a));
      ip = (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement) || (d && d.querySelector('input[type=text],input:not([type]),textarea')); if (!ip) await sleep(100); }
    if (!ip) return { add: txt(add), skip: '입력칸 없음 · ' + (d ? '보조창 ' + d.getAttribute('aria-label') : '보조창 없음') + ' · 메뉴 ' + (one ? txt(one).slice(0, 12) : '-') };
    if (!ip) return { add: txt(add), skip: '입력칸 없음' }; ip.focus(); return { add: txt(add), ok: 1 }; })()`;
  const SEED_B = String.raw`(async () => { const sleep = ms => new Promise(r => setTimeout(r, ms)); const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const d = [...document.querySelectorAll('aside')].find(a => /상세|서랍|보조/.test(a.getAttribute('aria-label') || '') && vis(a)) || document;
    const sv = [...d.querySelectorAll('button')].filter(vis).find(b => /^(저장|추가|생성)$/.test((b.textContent || '').trim()));
    if (sv) sv.click(); else (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await sleep(500); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(300);
    const all = [...document.querySelectorAll('[role=tab]')].map(t => +(((t.textContent || '').match(/(\d+)\s*$/) || [0, 0])[1])).reduce((a, b) => a + b, 0);
    return { saved: sv ? (sv.textContent || '').trim() : 'Enter', rows: !!document.querySelector('.tbx-row[data-rn] [data-colid], .lbc[data-chk]'), tabSum: all }; })()`;
  const seed = async () => { const a = await evalv(SEED_A, 15000); if (!a || !a.ok) return a && a.add ? { seed: a.add, seedOk: false, seedWhy: a.skip } : null;
    await send("Input.insertText", { text: "회귀시험 줄" }); await sleep(150); const b = await evalv(SEED_B, 15000);
    return { seed: a.add, seedOk: !!(b && (b.rows || b.tabSum > 0)), seedWhy: b && b.saved }; };
  const results = []; const t0 = Date.now();
  for (const p of PAGES) {
    const ts = Date.now(); await open(p); const SD = await seed(); const R = await evalv(CRAWL.replace("${CLICK_MAX}", CLICK_MAX) + ";window.__R", 600000);
    const row = { ...p, ms: Date.now() - ts, ...(SD || {}), ...(R && !R.__fail ? R : { title: "", tabs: [], issues: [{ kind: "시험 실패", where: "-", detail: R ? R.__fail : "응답 없음", rep: null }], clicks: 0, pops: {} }) };
    results.push(row); process.stdout.write(`${p.id} [${p.rs},${p.ss}] ${row.title} — 탭 ${row.tabs.length} · 누름 ${row.clicks} · 문제 ${row.issues.length} (${Math.round(row.ms / 1000)}s)\n`);
  }
  // 입구(로그인 + 대문) 최소안(261211): 로그인 → 관 고르기(관 2개: 본관·2관·전체 관) → 본관 선택 → 같은 탭 새로고침은 앱 유지 → 새 탭(sessionStorage 비움)은 다시 대문. 관 1개는 관 목록 주입 훅이 필요해 눈검수로 대신
  {
    const ts = Date.now(), gi = []; const bad = (d) => gi.push({ kind: "입구", where: "로그인·대문", detail: d, rep: null });
    if (preId) { await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: preId }); preId = null; }
    const nav = async () => { await send("Page.navigate", { url: base + "/index.html?srv=0" }); await sleep(1500); };
    const gateText = () => evalv(`document.body.innerText`, 15000);
    await nav(); await evalv(`localStorage.removeItem('hada-v3-app'); sessionStorage.clear(); 1`, 5000); await nav();
    let t = await gateText();
    if (!/계속하기/.test(t || "")) bad("처음 열면 로그인 화면이 아님");
    else {
      await evalv(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>/계속하기/.test(b.textContent)); if(b) b.click(); return !!b})()`, 5000); await sleep(1800);
      t = await gateText();
      if (!/어느 관으로/.test(t || "")) bad("로그인 뒤 관 고르기(대문)가 안 나옴");
      else {
        for (const w of ["본관", "2관", "전체 관"]) if (!(t || "").includes(w)) bad("대문에 '" + w + "' 줄이 없음");
        await evalv(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>/본관/.test(b.textContent)&&!/사진/.test(b.textContent)); if(b) b.click(); return !!b})()`, 5000); await sleep(1800);
        t = await gateText(); if (/어느 관으로/.test(t || "")) bad("본관을 눌러도 앱으로 안 들어감");
        else {
          await nav(); t = await gateText(); if (/어느 관으로|계속하기/.test(t || "")) bad("같은 탭 새로고침인데 앱이 유지되지 않음");
          await evalv(`sessionStorage.clear(); 1`, 5000); await nav(); t = await gateText();
          if (!/어느 관으로/.test(t || "")) bad("새 탭(세션 비움)으로 다시 열었는데 대문을 거치지 않음");
        }
      }
    }
    await evalv(`localStorage.removeItem('hada-v3-app'); sessionStorage.clear(); 1`, 5000);
    results.push({ id: "gate", rs: "-", ss: "-", title: "로그인 · 대문", tabs: [], clicks: 0, pops: {}, ms: Date.now() - ts, issues: gi });
    process.stdout.write(`gate [-,-] 로그인 · 대문 — 문제 ${gi.length} (${Math.round((Date.now() - ts) / 1000)}s)\n`);
  }
  // 보조창 줄 높이: 모든 화면에서 가장 많은 높이를 기준으로, 다른 줄은 "줄 높이"
  const hc = {}; results.forEach((r) => (r.rows || []).forEach((x) => { hc[x.h] = (hc[x.h] || 0) + 1; }));
  const ROWH = +(Object.entries(hc).sort((a, b) => b[1] - a[1])[0] || [44])[0];
  results.forEach((r) => (r.rows || []).filter((x) => x.h !== ROWH).forEach((x) => r.issues.push({ kind: "줄 높이", where: x.where, detail: `보조창 "${x.label}" ${x.h}px (기준 ${ROWH}px)`, rep: x.rep, mark: x.label })));
  // 문제마다 다시 재현해 캡처
  let shots = 0;
  for (const row of results) for (const is of row.issues) { if (shots >= SHOT_MAX || !is.rep) continue;
    await open(row); await seed(); const ok = await evalv(CRAWL.replace("${CLICK_MAX}", "0").replace("await restore(s0); return R;", "return R;") + ";window.__R.then(()=>__go(" + JSON.stringify(is.rep) + "))", 120000);
    if (is.mark) await evalv(`(()=>{const e=[...document.querySelectorAll('[data-ierow]')].find(e=>(e.textContent||'').replace(/\\s+/g,' ').trim().startsWith(${JSON.stringify(is.mark)}));if(e){e.scrollIntoView({block:'center'});e.style.outline='2px solid red';}})()`, 5000);
    const f =`shots/${row.id}-${row.rs}-${row.ss}-${++shots}.png`; const s = await send("Page.captureScreenshot", { format: "png" }); if (s.result) { fs.writeFileSync(path.join(OUT, f), Buffer.from(s.result.data, "base64")); is.shot = f; } }
  const all = results.flatMap((r) => r.issues.map((i) => ({ ...i, id: r.id, rs: r.rs, ss: r.ss, title: r.title })));
  const pops = {}; results.forEach((r) => { for (const k in r.pops) pops[k] = (pops[k] || 0) + r.pops[k]; });
  const commit = (() => { try { return cp.execSync("git -C " + JSON.stringify(path.join(__dirname, "..")) + " log -1 --format=%h", { encoding: "utf8" }).trim(); } catch (e) { return "?"; } })();
  const md = [`# v3 회귀 시험 — ${(() => { const d = new Date(), z = (n) => String(n).padStart(2, "0"); return d.getFullYear() % 100 + z(d.getMonth() + 1) + z(d.getDate()) + " " + z(d.getHours()) + ":" + z(d.getMinutes()); })()} · 커밋 ${commit}`, "",
    `화면 ${results.length}개 · 탭 ${results.reduce((a, r) => a + r.tabs.length, 0)} · 누름 ${results.reduce((a, r) => a + r.clicks, 0)} · 문제 ${all.length} · ${Math.round((Date.now() - t0) / 1000)}초`,
    `보조창 줄 기준 ${ROWH}px · 열린 팝오버: ${Object.entries(pops).map(([k, v]) => k + " " + v).join(" · ") || "없음"} · 저장/되돌리기: ${results.filter((r) => r.saved).map((r) => r.id + " " + r.saved).join(", ")} · 그리기 멈춤(400ms 넘김): ${results.reduce((a, r) => a + (r.stall || 0), 0)} · 빈 표에 넣은 줄: ${results.filter((r) => r.seed).map((r) => r.id + (r.seedOk ? "" : "(안 생김 " + (r.seedWhy || "") + ")")).join(", ") || "없음"}`, "",
    "| 화면 | 메뉴 | 탭 | 누름 | 문제 |", "|-|-|-|-|-|",
    ...results.map((r) => `| ${r.id} | ${r.rs},${r.ss} ${r.title} | ${r.tabs.length} | ${r.clicks} | ${r.issues.length ? r.issues.map((i) => i.kind).filter((v, k, a) => a.indexOf(v) === k).join("·") + " " + r.issues.length : "-"} |`), "",
    "## 문제", "", "| 화면 | 종류 | 어디서 | 무엇 | 캡처 |", "|-|-|-|-|-|",
    ...all.map((i) => `| ${i.id} (${i.rs},${i.ss}) | ${i.kind} | ${i.where.replace(/\|/g, "/")} | ${i.detail.replace(/\|/g, "/")} | ${i.shot || ""} |`)].join("\n");
  fs.writeFileSync(path.join(OUT, "report.md"), md); fs.writeFileSync(path.join(OUT, "result.json"), JSON.stringify({ commit, results }, null, 1));
  console.log(`\n문제 ${all.length}개 → ${path.join(OUT, "report.md")}`);
  ws.close(); br.kill(); srv.close(); try { if (!process.argv.includes("--keep")) fs.rmSync(ud, { recursive: true, force: true }); } catch (e) { }
  process.exit(0);
})();
