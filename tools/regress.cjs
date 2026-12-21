// node tools/regress.cjs [--only stu,enr] [--out <폴더>] [--keep] [--fault]
// 앱 전체 회귀 시험(과제 261208-v3회귀시험): docs/app의 화면을 메뉴마다 열어 탭 → 표 줄(보조창) → 보조창 탭 →
// 눌러지는 것(메뉴·탭·드롭다운·달력·(?)·도구 버튼)을 하나씩 누르고, 줄 칸 수정 → 저장 → 되돌리기를 해 본다.
// 잡는 것: 콘솔 오류 · 빈 화면 · 넘침(가로 스크롤 · 화면 밖으로 삐져나감) · 보조창 44px 줄 어긋남 · 저장/되돌리기 실패.
// 결과: <out>/report.md(표) · result.json · 캡처(문제마다 다시 재현해 찍음). 기본 out = os.tmpdir()/hada-regress
// 삭제·보내기·로그아웃 같은 버튼은 누르지 않는다(DANGER). alert·confirm·print·내려받기는 막아 둔다.
const fs = require("fs"), path = require("path"), http = require("http"), cp = require("child_process"), os = require("os");
const T = require("./tmpclean.cjs");
const ROOT = path.join(__dirname, "..", "docs");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg("--out", path.join(os.tmpdir(), "hada-regress-" + path.basename(path.resolve(__dirname, "..")).replace(/[^A-Za-z0-9_.-]/g, "_"))));   /* 기본 보고서 폴더 = 작업 폴더 이름별(wt-v3-<이름> · hada-v3-design-cal) — 여러 세션이 한 폴더를 덮던 것(261213 대표 작업). --out으로 바꿀 수 있음 */
const ONLY = (arg("--only", "") || "").split(",").filter(Boolean);
const FAULT = process.argv.includes("--fault"); // 도구 자체 시험: 일부러 오류·넘침을 넣어 잡히는지
const EDGE = require("./browser-path.cjs").need();   /* 브라우저 찾기 한 곳(browser-path.cjs — HADA_BROWSER · Windows · 리눅스, 261213) */
const W = 1600, H = 1000, CLICK_MAX = 70, SHOT_MAX = 40;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(path.join(OUT, "shots"), { recursive: true });

// 메뉴 [rs,ss] → 화면 id (빌드가 각 화면에 넣은 OWNER 표)
const stu = fs.readFileSync(path.join(ROOT, "app", "stu.html"), "utf8");
const OWNER = JSON.parse(stu.match(/OWNER=(\{[^;]*\})/)[1]);
const mV = stu.match(/, VER=(\d+), OWNER=/); if (!mV) throw new Error("stu.html 에서 VER 못 찾음 — build-app 저장 판 꼴이 바뀜");
const SVER = +mV[1];   // 화면 저장 판(build-app VER) — 판이 다르면 저장 상태를 버려서 [rs,ss] 가 안 먹음(261213: 홈 · 손익처럼 한 화면을 두 메뉴가 쓰면 둘 다 기본 메뉴로 열렸음)
const mD = stu.match(/M='hada-v3-data',V='([^']+)'/); if (!mD) throw new Error("stu.html 에서 데이터 표지 못 찾음 — build-app DATA_RESET 꼴이 바뀜");
const DMARK = mD[1];   // 데이터 초기화 표지(build-app DATA_RESET) — 없으면 앱이 hada-v3* 를 다 지워 아래에서 넣은 화면 상태([rs,ss])도 사라짐
const PAGES = Object.entries(OWNER).map(([k, id]) => ({ id, rs: +k.split(",")[0], ss: +k.split(",")[1] }))
  .filter((p) => !ONLY.length || ONLY.includes(p.id)).sort((a, b) => a.rs - b.rs || a.ss - b.ss);

// 페이지보다 먼저 도는 것: 저장소 비우기 · 그 메뉴로 시작 · 오류 모으기 · 막히는 창 막기
const PRE = (p) => `(()=>{ try{ localStorage.clear(); sessionStorage.clear(); /* 앞 화면이 남긴 열기 요청(hada-v3-openreq · gotab)이 다음 화면을 그 줄로 열지 않게(261213) */ ${DMARK ? `localStorage.setItem('hada-v3-data', '${DMARK}'); ` : ""}localStorage.setItem('hada-v3-screen-${p.id}', JSON.stringify({v:${SVER},s:{rs:${p.rs},ss:${p.ss}}})); }catch(e){}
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
const DANGER = /삭제|휴지통|지우|비우|로그아웃|종료하기|종료 처리|퇴원 처리|^수강 종료$|발송|발송|다시 보내|내보내|초기화|복제|나가기|병합|합치기/;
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
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();   /* 누르기 전 포커스를 풀어 둠 — 앞서 누른 표 칸의 입력창이 남아 있으면 '줄을 눌러 한 층 들어가는' 보조창(옵션 칸 목록 등)을 입력칸으로 오인함(261214) */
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
/* 뒤로 · 앞으로(상단, 261219)는 누르지 않음 — 화면 하나만 연 시험에서는 history.back()이 진짜 이전 페이지(about:blank)로 가서 시험 문맥이 사라짐('Inspected target navigated or closed') */
const clickables = (root) => [...(root || out).querySelectorAll('*')].filter(e => e.__h && (e.__h.click || e.__h.pointerdown) && vis(e) && !e.closest('aside[aria-label="사이드 메뉴"]') && !e.closest('[data-nvback],[data-nvfwd]') && !DANGER.test(txt(e)) && e.tagName !== 'INPUT');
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
  if (tabPaths.length) { const hd = () => document.querySelector('[aria-label="화면 머리(제목·탭·도구)"]'); for (let w = 0; w < 15 && hd() && !hd().querySelector('[data-tmore]') && [...hd().querySelectorAll('[role=tab]')].some(e => !vis(e)); w++) await sleep(100);   /* 다시 그린 뒤에도 접힘 단추는 폭을 잰 뒤에 생김 — 기다림(7차-r legalstd: 마지막 탭 둘이 숨은 채라 못 찾고 건너뛰던 것) */
    let tp = tabPaths[ti]; if (!tp.startsWith('더§') && hd() && hd().querySelector('[data-tmore]')) { const nm = tp.split('§')[0]; if ([...hd().querySelectorAll('[role=tab]')].some(e => !vis(e) && txt(e) === nm)) tp = '더§' + nm; }   /* 접혀 숨은 탭은 '… N개 더' 메뉴로 누름 */
    await openMore(tp); const t = byPath(tp) || (!tp.startsWith('더§') && head ? [...head.querySelectorAll('[role=tab]')].filter(vis)[ti] : null); if (!t) continue;   /* 탭 이름에 붙은 줄 수가 빈 표 시험 줄 때문에 바뀌면 이름으로 못 찾음 → 같은 자리 탭(261213 enrstd 탭 0) */ tname = txt(t); rep0.push(tp); await press(t); await sleep(150); }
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
  const br = T.proc(cp.spawn(EDGE, ["--headless=new", ...require("./browser-path.cjs").extraArgs(), "--disable-gpu", "--no-first-run", "--disable-backgrounding-occluded-windows", "--disable-renderer-backgrounding", "--disable-background-timer-throttling", "--disable-features=CalculateNativeWinOcclusion", "--remote-debugging-port=" + dport, "--user-data-dir=" + ud, `--window-size=${W},${H}`, "about:blank"], { stdio: "ignore" }));
  let tabs = []; for (let i = 0; i < 80; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${dport}/json`)).json(); if (tabs.find((x) => x.type === "page")) break; } catch (e) { } await sleep(200); }
  const ws = new WebSocket(tabs.find((x) => x.type === "page").webSocketDebuggerUrl); let id = 0; const wait = {};
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && wait[d.id]) { wait[d.id](d); delete wait[d.id]; } };
  await new Promise((r) => (ws.onopen = r));
  const send = (method, params = {}, ms = 180000) => new Promise((r) => { const i = ++id; const t = setTimeout(() => { delete wait[i]; r({ error: { message: "시간 초과 " + method } }); }, ms); wait[i] = (d) => { clearTimeout(t); r(d); }; ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Page.enable"); await send("Runtime.enable"); await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] }); /* 열고 닫는 움직임(.24초) 중에 줄 높이를 재서 글이 줄바꿈된 채로 읽는 것 방지(261211) — 동작 줄이기면 움직임을 끔 */ await send("Browser.setDownloadBehavior", { behavior: "deny" }); await send("Page.setInterceptFileChooserDialog", { enabled: true }); // 파일 고르기 창(채팅 사진·파일 등)이 열리면 headless가 그리기를 멈춰 시험이 서 버림(261208) — 창을 가로챔
  let preId = null;
  /* 시험 탭을 앞으로(261213): 화면 시험이 target=_blank 링크를 누르면 새 탭이 열려 이 탭이 hidden이 됨 → 그리기가 멈춰 눌러도 메뉴가 안 열림(입구 '외관 사진' no-part의 원인). 화면 시험 뒤 입구 · 끼움 시험 전에 부름 */
  const front = async () => { await send("Page.bringToFront", {}); await send("Emulation.setFocusEmulationEnabled", { enabled: true }); };
  const open = async (p) => { if (preId) await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: preId }); preId = (await send("Page.addScriptToEvaluateOnNewDocument", { source: PRE(p) })).result.identifier;
    await send("Page.navigate", { url: base + "/app/" + p.id + ".html" }); await sleep(1500);
    /* 같이 쓰는 화면(SHARED: stu · optstd · lib · clsstd …)은 저장된 메뉴 자리(rs · ss)를 읽지 않음(build-app) — 껍데기가 메뉴를 열 때 보내는 것과 같은 goto로 그 메뉴를 엶(261213 대표 작업: 학생 [3,x]가 모두 기본 메뉴로 열려 '등록 학생 0') */
    if (typeof p.rs === "number") { const m = await evalv(`(async () => { const get = () => { try { return eval('comp'); } catch (e) { return null; } }; let c = get(); for (let i = 0; i < 100 && !(c && c.state); i++) { await new Promise((r) => setTimeout(r, 100)); c = get(); } if (!c) return 'comp 없음(10초)'; if (c.state.rs === ${p.rs} && c.state.ss === ${p.ss}) return 'ok'; window.postMessage({ hada: 1, goto: 1, rs: ${p.rs}, ss: ${p.ss} }, '*'); for (let i = 0; i < 30 && !(c.state.rs === ${p.rs} && c.state.ss === ${p.ss}); i++) await new Promise((r) => setTimeout(r, 100)); return c.state.rs === ${p.rs} && c.state.ss === ${p.ss} ? 'ok' : '메뉴 ' + c.state.rs + ',' + c.state.ss; })()`, 15000);
      p.menuOk = m === "ok" ? true : String(m && m.__fail || m); if (m !== "ok") await sleep(300); else await sleep(400); } };
  const evalv = async (expr, ms) => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }, ms); if (r.error) return { __fail: r.error.message }; const x = r.result; return x.exceptionDetails ? { __fail: (x.exceptionDetails.exception && x.exceptionDetails.exception.description || x.exceptionDetails.text).slice(0, 300) } : x.result.value; };
  // 빈 데이터(261208 예시 데이터 지움): 표에 줄이 없으면 [추가] → (한 명 추가) → 보조창 이름 칸에 실제 글자 입력(CDP) → [저장]으로 한 줄 넣고 시작 — 보조창 · 저장/되돌리기 시험이 빠지지 않게.
  // 가짜 input 이벤트로는 새 줄 이름이 안 들어가서 브라우저 입력(Input.insertText)을 씀
  const SEED_A = String.raw`(async () => { const sleep = ms => new Promise(r => setTimeout(r, ms)); const out = document.getElementById('out'); if (!out) return { skip: 'out 없음' };
    const ROWSEL = '.tbx-row[data-rn] [data-colid], .lbc[data-chk]'; if (document.querySelector(ROWSEL)) return { skip: 'has rows' };
    const DANGER = /삭제|휴지통|지우|비우|발송|발송|내보내|초기화|복제/; const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < innerHeight && r.left < innerWidth; };
    const txt = e => (e.textContent || '').replace(/\s+/g, ' ').trim();
    const cand = [...out.querySelectorAll('button,[role=button]')].filter(e => vis(e) && /추가$/.test(txt(e)) && !DANGER.test(txt(e)));
    const add = cand.find(e => e.closest('[aria-label="화면 머리(제목·탭·도구)"]')) || cand[0]; if (!add) return { skip: '추가 버튼 없음' };   /* 사람이 쓰는 기본 입구 = 화면 머리 추가 먼저(261213 직원 근무일정: 빈 안내 쪽을 먼저 골라 못 넣던 것) */
    const nRows = () => { try { return typeof comp !== 'undefined' && comp.rows ? comp.rows().length : (typeof comp !== 'undefined' && comp.stuData ? comp.stuData().length : -1); } catch (e) { return -1; } }, n0 = nRows();
    const wz = () => [...document.querySelectorAll('[data-wz="1"]')].some(vis);
    add.click(); await sleep(400);
    if (wz()) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(200); return { add: txt(add), wizard: 1 }; }   /* 줄을 단계 창으로만 넣는 화면(라이브러리 교재 · 프로그램) = 시드 건너뜀 — 화면마다 우회 길을 만들지 않음(261213 대표 작업) */
    const one = [...document.querySelectorAll('[data-ami="0"]')].filter(vis)[0] || [...document.querySelectorAll('[role=menuitem],[role=menu] button')].filter(vis)[0]; if (one) { one.click(); await sleep(400); }   /* 공용 추가 메뉴 = [data-ami] 줄(0 = 한 건 추가) — 감싸는 role=menu가 없어 전엔 못 찾음 */
    for (let i = 0; i < 10 && !wz(); i++) await sleep(100);
    if (wz()) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(200); return { add: txt(add), wizard: 1 }; }
    let d = null, ip = null; for (let i = 0; i < 30 && !ip; i++) { d = [...document.querySelectorAll('aside')].find(a => /상세|서랍|보조/.test(a.getAttribute('aria-label') || '') && vis(a));
      ip = (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement) || (d && d.querySelector('input[type=text],input:not([type]),textarea')); if (!ip) await sleep(100); }
    for (let i = 0; i < 15 && !ip && !document.querySelector(ROWSEL); i++) await sleep(100); if (!ip && document.querySelector(ROWSEL)) return { add: txt(add), ok: 1, direct: 1 };   /* 이름 칸 없이 [추가]가 줄을 바로 만드는 화면(수강학생 — 학생 · 클래스는 고르기 칸) = 이미 넣음 */
    if (!ip && d && n0 >= 0 && nRows() > n0) return { add: txt(add), ok: 1, direct: 1 };   /* 시드 성공 = 줄이 생기고 보조창이 열림(261213 대표 작업: 시즌 · 강의실 · 클래스처럼 보조창에 글자 칸이 없고 기본 보기가 표가 아닌 화면) */
    if (!ip) return { add: txt(add), skip: '입력칸 없음 · ' + (d ? '보조창 ' + d.getAttribute('aria-label') : '보조창 없음') + ' · 메뉴 ' + (one ? txt(one).slice(0, 12) : '-') + ' · 누른 단추 ' + txt(add).slice(0, 14) + (add.closest('[aria-label="화면 머리(제목·탭·도구)"]') ? '(머리)' : '(본문)') + ' · 줄 ' + n0 + '→' + nRows() };
    if (!ip) return { add: txt(add), skip: '입력칸 없음' }; ip.focus(); return { add: txt(add), ok: 1 }; })()`;
  const SEED_B = String.raw`(async () => { const sleep = ms => new Promise(r => setTimeout(r, ms)); const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const d = [...document.querySelectorAll('aside')].find(a => /상세|서랍|보조/.test(a.getAttribute('aria-label') || '') && vis(a)) || document;
    const sv = [...d.querySelectorAll('button')].filter(vis).find(b => /^(저장|추가|생성)$/.test((b.textContent || '').trim()));
    if (sv) sv.click(); else (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await sleep(500); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(300);
    const all = [...document.querySelectorAll('[role=tab]')].map(t => +(((t.textContent || '').match(/(\d+)\s*$/) || [0, 0])[1])).reduce((a, b) => a + b, 0);
    return { saved: sv ? (sv.textContent || '').trim() : 'Enter', rows: !!document.querySelector('.tbx-row[data-rn] [data-colid], .lbc[data-chk]'), tabSum: all }; })()`;
  // 줄이 안 느는 화면(권한 = 역할 권한 매트릭스, [추가] = 직원 초대 창): 줄 넣기 대신 [추가] → 창이 열리는지만 본다(261214 fix-permstd-regress)
  const OPEN_ONLY = { permstd: "직원 초대 창" };
  const SEED_OPEN = String.raw`(async () => { const sleep = ms => new Promise(r => setTimeout(r, ms)); const out = document.getElementById('out'); if (!out) return { skip: 'out 없음' };
    const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < innerHeight && r.left < innerWidth; }; const txt = e => (e.textContent || '').replace(/\s+/g, ' ').trim();
    const add = [...out.querySelectorAll('button,[role=button]')].filter(e => vis(e) && /추가$/.test(txt(e)))[0]; if (!add) return { skip: '추가 버튼 없음' };
    const opened = () => [...document.querySelectorAll('aside,[role=dialog],[data-wz="1"]')].some(vis);
    add.click(); let ok = false; for (let i = 0; i < 30 && !ok; i++) { await sleep(100); ok = opened(); }
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(300); return { add: txt(add), ok }; })()`;
  const seed = async (pg) => { if (pg && OPEN_ONLY[pg.id]) { const o = await evalv(SEED_OPEN, 15000); return { seed: (o && o.add) || "추가", seedOk: o && o.ok ? null : false, seedWhy: o && o.ok ? OPEN_ONLY[pg.id] + " 열림 확인(줄 넣기 아님)" : "추가를 눌러도 " + OPEN_ONLY[pg.id] + "이 안 열림" + (o && o.skip ? " · " + o.skip : "") }; }
    const a = await evalv(SEED_A, 15000); if (a && a.wizard) return { seed: a.add, seedOk: null, seedWhy: '단계 창 화면 — 시드 건너뜀' }; if (!a || !a.ok) return a && a.add ? { seed: a.add, seedOk: false, seedWhy: a.skip } : null; if (a.direct) return { seed: a.add, seedOk: true, seedWhy: '바로 만듦' };
    await send("Input.insertText", { text: "회귀시험 줄" }); await sleep(150); const b = await evalv(SEED_B, 15000);
    return { seed: a.add, seedOk: !!(b && (b.rows || b.tabSum > 0)), seedWhy: b && b.saved }; };
  const results = []; const t0 = Date.now();
  for (const p of PAGES) {
    const ts = Date.now(); await open(p);
    /* 대시(홈 · 손익) 머리 줄 = 공용 머리 줄 부품 — 메뉴마다 탭이 맞게 열리고 표 도구 · 추가가 안 보이는지(261213 손익에 표 도구가 뜬 회귀) */
    const DH = p.id !== "dash" ? null : await evalv(`(() => { const h = document.querySelector('[data-pghead]'); if (!h) return { bad: '머리 없음' }; const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
      const tabs = [...h.querySelectorAll('[data-tabl] [role=tab]')].map(t => (t.textContent || '').trim()), tool = [...h.querySelectorAll('button[aria-label]')].filter(vis).map(b => b.getAttribute('aria-label')).filter(l => /^(검색|필터|정렬|표시할 정보|보기|인쇄)$/.test(l)), add = [...h.querySelectorAll('[data-addbtn]')].some(vis);
      return { tabs, tool, add }; })()`, 15000);
    const dIss = []; if (DH) { const want = p.rs === 9 ? ["이번 달", "지난달", "올해"] : ["학원현황"]; if (DH.bad || DH.__fail) dIss.push(DH.bad || DH.__fail); else { if (DH.tabs.join("|") !== want.join("|")) dIss.push("탭 " + (DH.tabs.join("·") || "없음") + " (기대 " + want.join("·") + ")"); if (DH.tool.length) dIss.push("표 도구 보임: " + DH.tool.join("·")); if (DH.add) dIss.push("추가 단추 보임"); } }
    const SD = await seed(p); const R = await evalv(CRAWL.replace("${CLICK_MAX}", CLICK_MAX) + ";window.__R", 600000);
    const row = { ...p, ms: Date.now() - ts, ...(SD || {}), ...(R && !R.__fail ? R : { title: "", tabs: [], issues: [{ kind: "시험 실패", where: "-", detail: R ? R.__fail : "응답 없음", rep: null }], clicks: 0, pops: {} }) };
    dIss.forEach((d) => row.issues.push({ kind: "대시 머리 줄", where: "[" + p.rs + "," + p.ss + "]", detail: d, rep: null }));
    if (p.menuOk !== true && p.menuOk !== undefined) row.issues.push({ kind: "시험 준비", where: "[" + p.rs + "," + p.ss + "]", detail: "그 메뉴로 못 엶(" + p.menuOk + ") — 다른 메뉴를 시험한 결과", rep: null });
    if (SD && SD.seedOk === false) row.issues.push({ kind: "시험 준비", where: "[" + p.rs + "," + p.ss + "]", detail: "빈 화면에 줄 넣기 실패(" + (SD.seedWhy || "?") + ") — 보조창 · 저장 · 되돌리기 시험이 빠짐", rep: null });   /* 261213 대표 작업: 시드 실패를 통과로 세지 않음 */
    results.push(row); process.stdout.write(`${p.id} [${p.rs},${p.ss}] ${row.title} — 탭 ${row.tabs.length} · 누름 ${row.clicks} · 문제 ${row.issues.length} (${Math.round(row.ms / 1000)}s)\n`);
  }
  // 입구(로그인 + 대문) 최소안(261211): 로그인 → 관 고르기(관 2개: 본관·2관·전체 관) → 본관 선택 → 같은 탭 새로고침은 앱 유지 → 새 탭(sessionStorage 비움)은 다시 대문. 관 1개는 관 목록 주입 훅이 필요해 눈검수로 대신
  {
    const ts = Date.now(), gi = []; const bad = (d) => gi.push({ kind: "입구", where: "로그인·대문", detail: d, rep: null });
    if (preId) { await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: preId }); preId = null; }
    await front();
    const nav = async () => { await send("Page.navigate", { url: base + "/index.html?srv=0" }); await sleep(1500); };
    const gateText = () => evalv(`document.body.innerText`, 15000);
    /* 깨끗한 저장으로 시작(261213): 앞 화면 시험이 남긴 저장을 이어받지 않게 — 관 현황 시험이 관 줄을 지우고 '새 관 1'만 남기면 hadaBranch.list()가 그 한 줄이 되어 대문에 본관 · 2관 · 전체 관이 없었음(시험 순서 탓, 제품 결함 아님) */
    await nav(); await evalv(`localStorage.clear(); ${DMARK ? `localStorage.setItem('hada-v3-data', '${DMARK}'); ` : ""}sessionStorage.clear(); 1`, 5000); await nav();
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
          // 앱 관 메뉴: 틀 '관 정보' 줄(data-part "관 메뉴 줄") 바로 아래에 입구가 붙이는 '<관> 외관 사진' 줄(261213 — 틀 글이 바뀌어 안 붙던 결함이 다시 빠지지 않게)
          // 조건으로 기다림: 틀·전환 단추가 생길 때까지 → 메뉴가 안 열렸으면 누름 → 줄이 붙을 때까지, 최대 20초. 실패하면 이유 끝에 탭 보임 상태(hidden이면 그리기가 멈춰 메뉴가 안 열림 — front() 참고)
          const ph = await evalv(`(async()=>{const w=t=>new Promise(r=>setTimeout(r,t)); const end=Date.now()+20000; let st='no-frame', lastClick=0, sw=null, d=null;
            while(Date.now()<end){ const f=document.querySelector('#out iframe.on'); d=f&&f.contentDocument; sw=d&&d.querySelector('[aria-label="학원·관 전환"]');
              if(!d){st='no-frame';} else if(!sw){st='no-switch';} else { const r=d.querySelector('[data-part="관 메뉴 줄"]');
                if(!r){ st='no-part'; if(Date.now()-lastClick>1500){ sw.click(); lastClick=Date.now(); } }
                else { const n=r.nextElementSibling; if(n&&n.dataset.ph&&/본관 외관 사진/.test(n.textContent)){ sw.click(); return 'ok'; } st='no-row'; } }
              await w(200); }
            if(sw&&st==='no-row') sw.click(); return st+' · 탭 '+document.visibilityState; })()`, 25000);
          if (ph !== "ok") bad("앱 관 메뉴에 '본관 외관 사진' 줄이 안 붙음(" + ph + ")");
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
  // 개별 페이지 끼움(규칙 3-2·3-3, 261213): 끼움 탭 하나씩 열어 — 끼운 화면이 뜨는지 · 필터 칸 이름이 그 화면에 있는지 · 대상 줄만 나오는지(같은 메뉴의 다른 대상 이름이 본문에 0)
  if (!ONLY.length || ONLY.includes("emb")) {
    const ts = Date.now(), ei = []; const bad = (w, d) => ei.push({ kind: "끼움", where: w, detail: d, rep: null });
    await front();
    const nav = async () => { await send("Page.navigate", { url: base + "/index.html?demo=1" }); await sleep(1500); };   /* 예시 데이터가 있어야 '대상 줄만'을 볼 수 있음 */
    await nav(); await evalv(`localStorage.removeItem('hada-v3-app'); sessionStorage.clear(); 1`, 5000); await nav();
    await evalv(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>/계속하기/.test(b.textContent)); if(b) b.click(); return !!b})()`, 5000); await sleep(1800);
    await evalv(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>/본관/.test(b.textContent)&&!/사진/.test(b.textContent)); if(b) b.click(); return !!b})()`, 5000); await sleep(2500);
    require("./parts/scrc-check.cjs").check().forEach((x) => bad("card-lib SCRC", x));   /* 보조창 요약 칸 사본 = db-specs 칸 순서(261213 다른 눈 ③) — rebuild --check · merge-in에서도 같은 검사 */
    /* 개별 페이지 탭(페이지-단면과-탭 · 대표 261218) = 정보(자기 메뉴) + 다른 메뉴를 거른 탭 — 지금 다른 메뉴를 끼우는 탭은 학생 › 일정(학생일정을 그 학생으로 거름)뿐. 옛 수강학생 · 상담 · 학교 학생 · 담당 · 칩 탭은 없어져 뺌 */ const CASES = [["#/학생/학생 목록", "홍지민", "일정"], ["#/학생/학생 목록", "", "일정"]];
    const EMB = String.raw`(async (at, nm, tab) => { const sleep = ms => new Promise(r => setTimeout(r, ms)); const vf = () => [...document.querySelectorAll('iframe')].find(f => f.offsetParent && f.getBoundingClientRect().width > 500);
      location.hash = at; await sleep(2500); const f0 = vf(); if (!f0) return { err: '메뉴 화면 없음' }; const C0 = f0.contentWindow.eval('comp'); let R0 = (C0.rows ? C0.rows() : C0.stuData()).filter(r => !r.draft);
      if (nm && !R0.some(x => x.name === nm) && C0.rows && typeof C0.TL === 'function') { const n = (C0.TL() || []).length; for (let j = 0; j < n; j++) { const Rj = (C0.rows(j) || []).filter(x => !x.draft); if (Rj.some(x => x.name === nm)) { R0 = Rj; break; } } }   /* 이름으로 찾는 줄이 첫 탭에 없으면 다른 탭에서(홍지민 = 등록 탭 — 첫 탭은 신규문의) · 주소는 줄 열쇠(demo-stu-1)로 엶 */
      const r = nm ? R0.find(x => x.name === nm) : R0[0]; if (!r) return { err: '대상 줄 없음(' + (nm || '첫 줄') + ')' };
      location.hash = at + '/' + encodeURIComponent(C0.rowKey(r)) + '/' + encodeURIComponent(tab); let e = null; for (let i = 0; i < 60; i++) { await sleep(150); const f = vf(); try { f.contentWindow.eval('typeof draw === "function" && draw()'); } catch (x) { /* 그대로 */ }   /* 헤드리스는 그리기(rAF)가 멈춰 있을 수 있어 직접 그림(CRAWL과 같음) */ e = f && f.contentDocument.querySelector('[data-pgemb][data-ok]:not([data-pgoff="1"])'); const P = f && f.contentWindow.eval('comp'); if (e && P && (P._dtabs || [])[P.state.dtab] === tab && e.contentWindow.location.href === e.src && (() => { try { return e.contentWindow.eval('typeof comp') === 'object'; } catch (x) { return false; } })()) break; e = null; }   /* 그 탭 · 그 주소의 새 화면이 다 된 뒤(같은 iframe을 다시 쓰므로 — 주소만 바뀌고 글이 아직 안 돈 때를 거름) */
      if (e) for (let k = 0; k < 20 && !(((e.contentWindow.eval('comp').cfgOf(e.contentWindow.eval('comp').state.stab || 0) || {}).fl || {}).rules || []).length; k++) await sleep(150);   /* 필터가 걸릴 때까지(끼움 apply는 다음 차례에 검) */
      if (!e) { const f = vf(), d = f && f.contentDocument; return { err: '끼운 화면이 안 뜸 — ' + (f ? f.id : '틀 없음') + ' · 끼움 ' + (d ? d.querySelectorAll('[data-pgemb]').length : '-') + ' · ' + decodeURIComponent(location.hash) + (f ? ' · ' + JSON.stringify((S => ({ pg: S.pg, row: S.row, aside: S.aside, dtab: S.dtab, dtabL: S.dtabL }))(f.contentWindow.eval('comp').state)) + ' · route ' + typeof window.hadaRouteOf + ' · dtabs ' + JSON.stringify(f.contentWindow.eval('comp')._dtabs) + ' · src ' + (f.contentWindow.hadaPage ? f.contentWindow.hadaPage.embSrc('#/클래스/수강학생', []) : 'no hadaPage') : '') }; } const C = e.contentWindow.eval('comp'), j = C.state.stab || 0, F = (C.cfgOf(j) || {}).fl || {}, RL = F.rules || [];
      for (let k = 0; k < 4; k++) { try { e.contentWindow.eval('typeof draw === "function" && draw()'); } catch (x) { /* 그대로 */ } await sleep(400); }   /* 보기 탭 고르기 · 필터가 그려질 때까지(피드 · 캘린더는 한 번 더 그림) */
      const cols = (C.COLS() || []).map(c => c.name).concat([(C.SPEC() || {}).tn || '']), miss = RL.map(x => x[0]).filter(a => cols.indexOf(a) < 0 && !C.isNum(a));
      const n = C.tabCount(j), all = (C.rows(j) || []).filter(x => !x.draft).length; const wrap = (e.contentDocument.querySelector('[data-pgwrap]') || e.contentDocument.body).innerText;
      const tv = String((RL[0] || [])[2] || ''), others = tv === r.name ? R0.map(x => x.name).filter(x => x && x.length > 1 && x !== tv && tv.indexOf(x) < 0 && x.indexOf(tv) < 0 && wrap.indexOf(x) >= 0) : [];
      const off = (C.rows(j) || []).filter(x => !x.draft && RL.every(q => C.fHit(x, q))).filter(x => RL.some(q => { if (q[1] !== '이다') return false; const v = C.attrText(x, q[0]); return Array.isArray(q[2]) ? q[2].indexOf(v) < 0 : v !== String(q[2]); })).length;   /* '이다'만 값과 같은지 봄('포함'은 fHit이 이미 거름) */
      const pd = /[?&]pd=/.test(e.getAttribute('src')); const ovE = e.contentDocument.querySelector('[data-ovhead]'), ov = ovE ? ovE.innerText.replace(/\s*\n\s*/g, ' · ') : ''; return { app: e.getAttribute('src').split('.')[0], cal: (() => { try { return C.nvw(C.cfgOf(j).vw).mode === 3; } catch (x) { return false; } })(), rules: RL.length, pd, ov, dash: pd ? !!e.contentDocument.querySelector('[data-kpi], [data-dash]') || /\d/.test(wrap) : false, miss, n, all, others: others.slice(0, 5), off }; })`;
    for (const [at, nm, tab] of CASES) {
      const w = at + "/" + (nm || "첫 줄") + "/" + tab, o = await evalv(EMB + `(${JSON.stringify(at)},${JSON.stringify(nm)},${JSON.stringify(tab)})`, 30000);
      if (!o || o.__fail || o.err) { bad(w, (o && (o.err || o.__fail)) || "응답 없음"); continue; }
      if (o.pd) { if (!o.dash) bad(w, o.app + ": 페이지 대시보드가 안 그려짐"); if (tab === "개요" && !o.ov) bad(w, o.app + ": 개요 상태 머리가 없음"); process.stdout.write(`  끼움 ${w} → ${o.app} 대시보드\n`); if (tab === "개요") process.stdout.write(`    머리 ${o.ov}\n`); continue; }   /* 첫 칩 '한눈에' = 대상 몫 대시보드(필터 대신 hadaPage.rules) */
      if (!o.rules) bad(w, o.app + ": 필터가 안 걸림");
      if (o.miss.length && !o.cal) bad(w, o.app + ": 그 화면에 없는 칸으로 거름 — " + o.miss.join(", "));   /* 캘린더(합친 일정) = 표 칸이 아니라 일정 소스 칸으로 거름 — 다른 대상이 안 보이는지(others)로 봄 */
      if (o.others.length) bad(w, o.app + ": 다른 대상이 보임 — " + o.others.join(", "));
      if (o.off) bad(w, o.app + ": 필터 값과 다른 줄 " + o.off + "개");
      process.stdout.write(`  끼움 ${w} → ${o.app} ${o.n}/${o.all}줄\n`);
    }
    // 개별 페이지 탭 바꾸기 = 본문만 바뀜(페이지-단면과-탭 · 대표 261218): 정보 → 일정을 눌러도 미리 띄운 끼움 화면을 보이기만 바꿈 — 다시 읽지 않음(창에 남긴 표시가 그대로)
    { const o = await evalv(String.raw`(async () => { const sleep = ms => new Promise(r => setTimeout(r, ms)); const vf = () => [...document.querySelectorAll('iframe')].find(f => f.offsetParent && f.getBoundingClientRect().width > 500);
      location.hash = '#/학생/학생 목록/demo-stu-1/정보'; let F = []; for (let i = 0; i < 60 && F.length < 2; i++) { await sleep(150); const f = vf(); try { f.contentWindow.eval('typeof draw === "function" && draw()'); } catch (x) { /* 그대로 */ } F = f ? [...f.contentDocument.querySelectorAll('iframe[data-pgemb][data-ok]')] : []; }
      if (F.length < 2) return { err: '일정 탭 화면을 미리 띄우지 않음 — 끼움 ' + F.length }; F.forEach((e, i) => { e.contentWindow.__rgMk = 'm' + i; });
      const on = F.find(e => e.getAttribute('data-pgoff') !== '1'), b = on && [...on.contentDocument.querySelectorAll('[role=tab],button')].find(x => x.textContent.trim() === '일정'); if (!b) return { err: '일정 탭 단추 없음' }; b.click();
      let e = null; for (let i = 0; i < 30; i++) { await sleep(100); const f = vf(); try { f.contentWindow.eval('typeof draw === "function" && draw()'); } catch (x) { /* 그대로 */ } e = f && f.contentDocument.querySelector('iframe[data-pgemb][data-ok]:not([data-pgoff="1"])'); if (e && e.getAttribute('src').indexOf('stuschedstd.html') === 0) break; }
      if (!e || e.getAttribute('src').indexOf('stuschedstd.html') !== 0) return { err: '일정 탭으로 안 바뀜' }; let mk = null; try { mk = e.contentWindow.__rgMk || null; } catch (x) { /* 그대로 */ } return { mk }; })()`, 30000);
      const w = "#/학생/학생 목록/홍지민 정보 → 일정"; if (!o || o.__fail || o.err) bad(w, (o && (o.err || o.__fail)) || "응답 없음"); else if (!o.mk) bad(w, "탭을 바꾸면 끼운 화면을 다시 읽음(본문만 바뀌어야 함)"); else process.stdout.write(`  탭 바꾸기 ${w} → 다시 읽지 않음\n`); }
    // 칩 + 끼움(규칙 3-4 B안): 학생 수업 · 성적 · 재무 탭의 칩마다 — 그 메뉴 앱이 끼워지고 거르기가 걸리는지, '한눈에'는 학생 몫 대시보드인지 · 강사는 재무 탭이 없는지
    const ZC = [];   /* 칩 탭(성적 · 재무)은 개별 페이지에서 없어짐(대표 261218) — 칩 시험은 탭이 다시 생기면 채움 */
    const ZONE = String.raw`(async (tab, chip, app) => { const sleep = ms => new Promise(r => setTimeout(r, ms)); const f = document.getElementById('f-stu'), w = f.contentWindow;
      location.hash = '#/학생/학생 목록/demo-stu-1/' + encodeURIComponent(tab); let b = null; for (let i = 0; i < 40 && !b; i++) { await sleep(150); try { w.eval('draw()'); } catch (x) { /* 그대로 */ } b = [...f.contentDocument.querySelectorAll('[data-pgz="1"] button')].find(x => x.textContent.trim() === chip); }
      if (!b) return { err: '칩 없음 — ' + [...f.contentDocument.querySelectorAll('[data-pgz] button')].map(x => x.textContent.trim()).join(',') }; b.click(); let e = null;
      for (let i = 0; i < 60; i++) { await sleep(150); try { w.eval('draw()'); } catch (x) { /* 그대로 */ } e = f.contentDocument.querySelector('[data-pgemb][data-ok]:not([data-pgoff="1"])'); if (e && e.getAttribute('src').indexOf(app + '.html') === 0 && e.contentWindow.location.href === e.src && (() => { try { return e.contentWindow.eval('typeof comp') === 'object'; } catch (x) { return false; } })()) break; e = null; }
      if (!e) { const e2 = f.contentDocument.querySelector('[data-pgemb]'); return { err: '끼운 화면이 안 뜸 — ' + (e2 ? e2.getAttribute('src').split('?')[0] : '없음') }; }
      for (let k = 0; k < 6; k++) { try { e.contentWindow.eval('typeof draw === "function" && draw()'); } catch (x) { /* 그대로 */ } await sleep(300); }
      const C = e.contentWindow.eval('comp'), RL = ((C.cfgOf(C.state.stab || 0) || {}).fl || {}).rules || [], tx = e.contentDocument.body.innerText;
      return { rules: RL.length, dash: /최근 출석률/.test(tx) && /과제 미제출/.test(tx) }; })`;
    for (const [tab, chip, app] of ZC) {
      const w = "#/학생/학생 목록/홍지민/" + tab + " › " + chip, o = await evalv(ZONE + `(${JSON.stringify(tab)},${JSON.stringify(chip)},${JSON.stringify(app)})`, 30000);
      if (!o || o.__fail || o.err) { bad(w, (o && (o.err || o.__fail)) || "응답 없음"); continue; }
      if (chip === "한눈에" ? !o.dash : !o.rules) bad(w, app + (chip === "한눈에" ? ": 학생 몫 대시보드가 아님" : ": 필터가 안 걸림"));
      process.stdout.write(`  칩 ${w} → ${app}${chip === "한눈에" ? " 대시보드" : " 거르기 " + o.rules}\n`);
    }
    { const o = await evalv(String.raw`(async () => { const sleep = ms => new Promise(r => setTimeout(r, ms)); localStorage.setItem('hada-v3-role', '강사'); const f = document.getElementById('f-stu'), w = f.contentWindow; location.hash = '#/학생/학생 목록/demo-stu-1/정보'; let T = null; for (let i = 0; i < 30; i++) { await sleep(150); try { w.eval('draw()'); } catch (x) { /* 그대로 */ } T = w.eval('comp')._dtabs; if (T && T.length) break; } localStorage.removeItem('hada-v3-role'); return { tabs: T || [] }; })()`, 20000);
      if (!o || !o.tabs || !o.tabs.length) bad("강사 · 학생 페이지", "탭을 못 읽음"); else if (o.tabs.indexOf("재무") >= 0) bad("강사 · 학생 페이지", "강사에게 재무 탭이 보임 — " + o.tabs.join(","));
      else process.stdout.write(`  강사 학생 페이지 탭 → ${o.tabs.join(" · ")}\n`); }
    await evalv(`localStorage.removeItem('hada-v3-app'); sessionStorage.clear(); 1`, 5000);
    results.push({ id: "emb", rs: "-", ss: "-", title: "개별 페이지 끼움", tabs: [], clicks: 0, pops: {}, ms: Date.now() - ts, issues: ei });
    process.stdout.write(`emb [-,-] 개별 페이지 끼움 — 문제 ${ei.length} (${Math.round((Date.now() - ts) / 1000)}s)\n`);
  }
  // 화면 iframe 제한(LRU, 261215 성능): 메뉴 12개를 차례로 연 뒤 살아 있는 문서(최상위 + 화면 iframe + 그 안 끼움)가 8 이하인지, 처음 화면을 다시 열면 새로 읽혀 그려지는지(주소·저장값 복원). 숨은 iframe이 쌓이면 문서 70개+(2 측정)
  if (!ONLY.length || ONLY.includes("lru")) {
    const ts = Date.now(), li = []; const bad = (w, d) => li.push({ kind: "화면 iframe 제한", where: w, detail: d, rep: null });
    await front();
    await send("Page.navigate", { url: base + "/index.html?demo=1&srv=0" }); await sleep(2500);
    const PK = [["todaystd", 1, 0], ["dash", 1, 1], ["stu", 3, 2], ["cnstd", 3, 5], ["clsstd", 6, 0], ["attck", 7, 1], ["makeupstd", 7, 2], ["lessonstd", 7, 0], ["noticestd", 2, 0], ["notestd", 2, 3], ["feestd", 9, 0], ["staffstd", 10, 0]];
    const cnt = (t) => (t.frame && t.frame.url && !/about:blank/.test(t.frame.url) ? 1 : 0) + (t.childFrames || []).reduce((n, c) => n + cnt(c), 0);
    const live = async () => cnt((await send("Page.getFrameTree", {})).result.frameTree);
    for (const [id, rs, ss] of PK) { const r = await evalv(`(() => { const a = document.querySelector('iframe.on'); if (!a || !a.contentWindow.hadaGo) return 'no'; a.contentWindow.hadaGo(${JSON.stringify(id)}, ${rs}, ${ss}); return 'ok'; })()`, 5000); if (r !== "ok") { bad("메뉴 12개 열기", id + " 이동 실패: " + JSON.stringify(r)); break; } await sleep(1500); }
    const n = await live(); if (n > 8) bad("메뉴 12개 연 뒤", "살아 있는 문서 " + n + "개(8 이하여야 함)");
    const f0 = PK[0]; await evalv(`(() => { document.querySelector('iframe.on').contentWindow.hadaGo(${JSON.stringify(f0[0])}, ${f0[1]}, ${f0[2]}); })()`, 5000); await sleep(3000);
    const back = await evalv(`(() => { const f = document.getElementById('f-${f0[0]}'); const d = f && f.contentDocument; return !!(d && d.body && d.body.innerText.length > 20 && f.classList.contains('on')); })()`, 5000); if (back !== true) bad("처음 화면 다시 열기", "내려놓은 화면이 다시 안 그려짐");
    results.push({ id: "lru", rs: "-", ss: "-", title: "화면 iframe 제한", tabs: [], clicks: 0, pops: {}, ms: Date.now() - ts, issues: li });
    process.stdout.write(`lru [-,-] 화면 iframe 제한(문서 ${n}) — 문제 ${li.length} (${Math.round((Date.now() - ts) / 1000)}s)\n`);
  }
  // 머리 접힘(7차, 261214): 화면 크기 셋(기본 · 작게 · 세로 모니터)마다 대표 화면(표 · 캘린더 · 카드 · 피드)에서 — 본문 안 스크롤 칸을 아래로 내리면 머리가 접히고(제목 줄 사라짐, 머리 높이 44) 맨 위로 올리면 펼쳐지는지(134). 데이터와 무관하게 하려고 본문 안에 긴 스크롤 칸을 하나 끼워 시험(틀 약속: 본문 안 아무 스크롤 칸). 시험 브라우저는 동작 줄이기라 움직임 없이 바로 바뀜
  if (!ONLY.length || ONLY.includes("fold")) {
    const ts = Date.now(), fi = []; const bad = (w, d) => fi.push({ kind: "머리 접힘", where: w, detail: d, rep: null });
    await front();
    const SZ = [["기본", 1600, 1000], ["작게", 1280, 720], ["세로 모니터", 1080, 1920]], PG = [["표", "stu"], ["캘린더", "cal"], ["카드", "todaystd"], ["피드", "notestd"]];
    for (const [zn, zw, zh] of SZ) {
      await send("Emulation.setDeviceMetricsOverride", { width: zw, height: zh, deviceScaleFactor: 1, mobile: false });
      for (const [kn, id] of PG) {
        await open({ id }); await sleep(500);
        const r = await evalv(`(async () => { const sl = (ms) => new Promise((r) => setTimeout(r, ms)); const rt = document.querySelector('[data-root]'), h = document.querySelector('[data-pghead]'), m = document.querySelector('[data-pgmain]'); if (!rt || !h || !m) return { bad: '틀 없음' };
          const hh = () => Math.round(h.getBoundingClientRect().height), st = () => rt.dataset.hfold, bt = () => document.querySelector('[data-part="머리 접기"]');
          const box = document.createElement('div'); box.setAttribute('data-foldtest', '1'); box.style.cssText = 'flex:1 1 0;min-height:0;overflow:auto'; const inner = document.createElement('div'); inner.style.height = '4000px'; box.appendChild(inner); m.appendChild(box);
          const o = { }; try { localStorage.removeItem('hada-v3-hfold'); } catch (e) {}
          await sl(200); o.h0 = hh(); o.f0 = st(); o.btn = !!bt(); box.scrollTop = 300; await sl(400); o.hs = hh(); o.fs = st();   /* 넓은 꼴: 스크롤해도 머리는 그대로 */
          box.remove(); if (bt()) bt().click(); await sl(300); o.h1 = hh(); o.f1 = st(); o.tv = getComputedStyle(h.firstElementChild).visibility; o.ls1 = (() => { try { return localStorage.getItem('hada-v3-hfold'); } catch (e) { return null; } })();
          const rows = [...h.children].filter((c) => c.tagName !== 'BUTTON' && c !== h.firstElementChild && getComputedStyle(c).display !== 'none' && c.getBoundingClientRect().height > 0); o.gap = rows.length ? Math.round(rows[0].getBoundingClientRect().top - h.getBoundingClientRect().top) : -1;   /* 접었을 때 도구 줄 위 간격 = 간격-기본(8) */
          if (bt()) bt().click(); await sl(300); o.h2 = hh(); o.f2 = st(); o.ls2 = (() => { try { return localStorage.getItem('hada-v3-hfold'); } catch (e) { return null; } })(); return o; })()`, 20000);
        const w = zn + " · " + kn + "(" + id + ")";
        if (!r || r.__fail || r.bad) bad(w, (r && (r.__fail || r.bad)) || "읽지 못함");
        else { if (r.f0 !== "0" || r.h0 !== 134) bad(w, "처음 머리가 134 펼침이 아님: " + r.h0 + "/" + r.f0); if (!r.btn) bad(w, "접기 단추가 없음"); if (r.fs !== "0" || r.hs !== 134) bad(w, "스크롤했는데 머리가 변함(넓은 꼴은 단추로만): " + r.hs + "/" + r.fs); if (r.f1 !== "1" || r.h1 >= 134) bad(w, "단추를 눌렀는데 안 접힘: " + r.h1 + "/" + r.f1); if (r.tv !== "hidden") bad(w, "접힌 제목 줄이 안 숨겨짐(" + r.tv + ")"); if (r.gap < 7 || r.gap > 9) bad(w, "접힌 도구 줄 위 간격이 8(간격-기본)이 아님: " + r.gap);   /* 접힌 머리 위 간격 = 간격-기본(레이아웃 판 261221 — 펼치기는 탭 줄 맨 왼쪽 작은 단추) */ if (r.ls1 !== "1" || r.ls2 !== "0") bad(w, "접은 상태 저장이 안 됨: " + r.ls1 + "/" + r.ls2); if (r.f2 !== "0" || r.h2 !== 134) bad(w, "다시 눌렀는데 134로 안 펼쳐짐: " + r.h2 + "/" + r.f2); }
      }
    }
    await send("Emulation.clearDeviceMetricsOverride");
    results.push({ id: "fold", rs: "-", ss: "-", title: "머리 접힘", tabs: [], clicks: 0, pops: {}, ms: Date.now() - ts, issues: fi });
    process.stdout.write(`fold [-,-] 머리 접힘 — 문제 ${fi.length} (${Math.round((Date.now() - ts) / 1000)}s)\n`);
  }
  // 결함 줄(대표 261214 20:40 "대표가 찾은 결함마다 regress에 한 줄씩 · 마우스와 키보드 둘 다"): 한 번 잡은 결함이 다시 나오지 않게 하나씩 쌓는 자리. --only defect 로 이것만 돎.
  //   ① 날짜 칸 고른 셀(신규문의 › 신규학생 '문의일') — 한 번 더 누름 · 더블클릭 · Enter · F2 넷 다 날짜 입력창(hada-range)이 열려 3초 넘게 유지되고, 입력창이 셀 자리에 ±2px로 겹치는지(fix-range2 · fix-range3). 보조창은 같이 열려도 닫히지 않아야 함.
  //   새 결함이 나오면 아래 DEFECTS 에 한 줄(이름 · 화면 · 길)을 더하고 CASES 꼴로 시험을 붙임.
  if (!ONLY.length || ONLY.includes("defect")) {
    const ts = Date.now(), fi = []; const bad = (w, d) => fi.push({ kind: "결함 줄", where: w, detail: d, rep: null });
    await front();
    const mouse = async (x, y, n) => { await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y }); await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: n }); await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: n }); };
    const key = async (k, code, vk) => { await send("Input.dispatchKeyEvent", { type: "rawKeyDown", key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }); await send("Input.dispatchKeyEvent", { type: "keyUp", key: k, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk }); };
    const TXT = (t, minX) => `(() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; const e = [...document.querySelectorAll('*')].filter(x => (x.children.length === 0 || ${minX || 0} > 0) && vis(x) && ((x.textContent || '').trim() === ${JSON.stringify(t)} || (${minX || 0} > 0 && (x.textContent || '').trim().replace(/\\s+\\d+$/, '') === ${JSON.stringify(t)})) && x.getBoundingClientRect().left >= ${minX || 0}).sort((a, b) => a.getBoundingClientRect().width * a.getBoundingClientRect().height - b.getBoundingClientRect().width * b.getBoundingClientRect().height)[0]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`;
    const clickText = async (t, minX) => { const p = await evalv(TXT(t, minX), 5000); if (!p || p.__fail) return false; await mouse(p.x, p.y, 1); await sleep(1300); return true; };
    const CELL = `(() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; const row = document.querySelector('.tbx-row[data-rn]'); if (!row) return { err: '줄 없음' }; const t = [...row.querySelectorAll('*')].filter(e => vis(e) && /^(\\d{4}\\.)?\\d+[./]\\d+\\(.\\)\\s*\\d+:\\d+$/.test((e.textContent || '').trim())).sort((a, b) => a.getBoundingClientRect().width * a.getBoundingClientRect().height - b.getBoundingClientRect().width * b.getBoundingClientRect().height)[0]; if (!t) return { err: '문의일 셀 없음 — 줄 글: ' + (row.textContent || '').replace(/\\s+/g, ' ').slice(0, 80) }; const r = (t.closest('[data-colid]') || t).getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2), l: Math.round(r.left), t: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; })()`;   /* 칸(data-colid) 자리 — 입력창은 그 칸 안에 그려짐(B1 '칸마다 입력창 하나') */
    const RNG = `(() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; const a = [...document.querySelectorAll('hada-range')].filter(vis)[0]; if (!a) return { range: null, aside: 0 }; const r = a.getBoundingClientRect(); return { range: { l: Math.round(r.left), t: Math.round(r.top) }, aside: [...document.querySelectorAll('aside')].filter(x => /상세|서랍/.test(x.getAttribute('aria-label') || '') && vis(x)).length }; })()`;
    const CASES = [["고른 셀 한 번 더 누름", async (c) => { await mouse(c.x, c.y, 1); await sleep(900); await mouse(c.x, c.y, 1); }], ["더블클릭", async (c) => { await mouse(c.x, c.y, 1); await mouse(c.x, c.y, 2); }], ["클릭 + Enter", async (c) => { await mouse(c.x, c.y, 1); await sleep(700); await key("Enter", "Enter", 13); }], ["클릭 + F2", async (c) => { await mouse(c.x, c.y, 1); await sleep(700); await key("F2", "F2", 113); }]];
    for (const [cn, act] of CASES) {
      const w = "학생 목록 › 신규문의 문의일 · " + cn;
      await send("Page.navigate", { url: base + "/index.html?demo=1&srv=0" }); await sleep(1500);   /* 예시 데이터 채움 */
      await evalv(`localStorage.removeItem('hada-v3-app'); sessionStorage.clear(); 1`, 5000);
      await send("Page.navigate", { url: base + "/app/stu.html?srv=0" }); await sleep(1500);
      if (!(await clickText("학생 목록", 0))) { bad(w, "사이드 메뉴 '학생 목록'을 못 누름"); continue; }   /* 학생 목록 첫 탭 = 신규문의(문의일 칸 · 대표 261218 메뉴 합침) */
      await evalv(`comp.setCfg({ vw: Object.assign({}, comp.cfgOf().vw, { mode: 0 }) }); comp.setState({ aside: false, none: true }); 1`, 5000); await sleep(900);   /* 표 보기로(첫 화면 보기는 메뉴마다 다름) */
      const c = await evalv(CELL, 5000); if (!c || c.__fail || c.err) { bad(w, (c && (c.err || c.__fail)) || "셀 읽기 실패"); continue; }
      await act(c); await sleep(1200); const o1 = await evalv(RNG, 5000); await sleep(1800); const o2 = await evalv(RNG, 5000);
      if (!o1 || o1.__fail || !o1.range) { bad(w, "날짜 입력창(hada-range)이 안 열림"); continue; }
      if (o1.range.l < c.l - 2 || o1.range.l > c.l + c.w || o1.range.t < c.t - 2 || o1.range.t > c.t + c.h) bad(w, "입력창이 칸 밖: 입력창 " + o1.range.l + "," + o1.range.t + " · 칸 " + c.l + "," + c.t + " " + c.w + "×" + c.h);
      if (!o2 || o2.__fail || !o2.range) bad(w, "입력창이 3초 안에 사라짐(유지 안 됨)");
      process.stdout.write(`  결함 ${w} → 입력창 ${o1.range.l},${o1.range.t} · 셀 ${c.l},${c.t} · 보조창 ${o1.aside}\n`);
    }
    // ② 운영일정(cal) 월간 격자(대표 261214 · 조립 운영 asm-05-cal이 화면을 미니 달력 + 제목 없는 목록으로 바꿔 예시 일정이 사라졌던 결함): 처음 열면 월간 격자 칸 28개 이상 · 예시 일정 칩 1개 이상 · 칩마다 제목 글이 있어야 함. 월간이 아닌 새 꼴이 확정되면 이 기대값을 새 꼴에 맞게 고침(고치는 사람이 같은 자리에서).
    {
      const w = "운영일정(cal) 처음 화면";
      await send("Page.navigate", { url: base + "/index.html?demo=1&srv=0" }); await sleep(1500);
      await evalv(`localStorage.removeItem('hada-v3-app'); sessionStorage.clear(); 1`, 5000);
      await send("Page.navigate", { url: base + "/app/cal.html?srv=0" }); await sleep(1800);
      const o = await evalv(`(() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; const days = [...document.querySelectorAll('[data-day]')].filter(vis), chips = [...document.querySelectorAll('.cal-ev')].filter(vis); return { days: days.length, chips: chips.length, blank: chips.filter(c => !(c.textContent || '').trim()).length, none: (document.body.innerText.match(/이날은 없습니다/g) || []).length }; })()`, 8000);
      if (!o || o.__fail) bad(w, (o && o.__fail) || "읽지 못함");
      else {
        if (o.days < 28) bad(w, "월간 격자 칸이 " + o.days + "개(28개 이상이어야 함) — 미니 달력 · 목록 꼴로 바뀌었거나 달력이 안 그려짐");
        if (o.chips < 1) bad(w, "예시 일정이 한 개도 안 보임(일정 칩 0개)");
        if (o.blank > 0) bad(w, "제목 없는 일정 칩 " + o.blank + "개(칩 글이 비어 있음)");
      }
      process.stdout.write(`  결함 ${w} → 칸 ${o && o.days} · 일정 칩 ${o && o.chips} · 빈 칩 ${o && o.blank}\n`);
    }
    // ③ 표 범위 붙여넣기(C3 · 대표 261221 Q7): 여러 열 범위(상태 ~ 문의 경로, 2줄)에 같은 글을 붙이면 — 범위가 여러 열로 잡히고, 고칠 수 있는 칸(문의 경로)만 바뀌고, 잠긴 칸(상태 · 상담 단계)과 꼴이 틀린 칸(문의일에 글자)은 그대로, 알림에 '건너뜀', 되돌리면 전부 처음 값.
    {
      const w = "학생 목록 › 표 범위 붙여넣기";
      await send("Page.navigate", { url: base + "/index.html?demo=1&srv=0" }); await sleep(1500);
      await evalv(`localStorage.removeItem('hada-v3-app'); sessionStorage.clear(); 1`, 5000);
      await send("Page.navigate", { url: base + "/app/stu.html?srv=0" }); await sleep(1500);
      if (!(await clickText("학생 목록", 0))) bad(w, "사이드 메뉴 '학생 목록'을 못 누름");
      else {
        const V = `JSON.stringify((comp._flat || []).slice(0, 2).map((r) => ['상태', '문의일', '상담 단계', '문의 경로'].map((a) => comp.attrText(r, a))))`;
        await evalv(`comp.setCfg({ vw: Object.assign({}, comp.cfgOf().vw, { mode: 0 }) }); comp.setState({ aside: false, none: true }); 1`, 5000); await sleep(900);
        const v0 = await evalv(V, 5000);
        const rc = await evalv(`(() => { const C = comp._csCols || [], a = C.indexOf('상태'), b = C.indexOf('문의 경로'); if (a < 0 || b <= a) return { err: '열 없음' }; comp.csSetRange({ ri: 0, ci: a }, { ri: 1, ci: b }); const R = comp.csRect(); const o = (comp.optNames('문의 경로') || comp.srcList())[1]; comp.csPaste([0, 1].map(() => Array.from({ length: b - a + 1 }, () => o).join('\\t')).join('\\n')); return { c0: R && R.c0, c1: R && R.c1, o }; })()`, 5000); await sleep(900);
        const v1 = await evalv(V, 5000), msg = await evalv(`[...document.querySelectorAll('div')].filter((d) => /건너뜀/.test(d.textContent) && d.children.length < 4).map((d) => d.textContent).pop() || ''`, 5000);
        await evalv(`comp.undoRedo(false); 1`, 5000); await sleep(900); const v2 = await evalv(V, 5000);
        if (!rc || rc.__fail || rc.err) bad(w, (rc && (rc.err || rc.__fail)) || "범위를 못 잡음");
        else {
          const A = JSON.parse(v0), B = JSON.parse(v1);
          if (!(rc.c1 > rc.c0)) bad(w, "범위가 여러 열로 안 잡힘(" + rc.c0 + "~" + rc.c1 + ")");
          if (!B.every((r) => r[3] === rc.o)) bad(w, "고칠 수 있는 칸(문의 경로)에 안 들어감: " + v1);
          if (B.some((r, i) => r[0] !== A[i][0] || r[1] !== A[i][1] || r[2] !== A[i][2])) bad(w, "잠긴 칸 · 꼴이 틀린 칸이 바뀜: " + v0 + " → " + v1);
          if (!/건너뜀/.test(String(msg))) bad(w, "알림에 건너뜀이 없음");
          if (v2 !== v0) bad(w, "되돌리기 뒤 값이 처음과 다름: " + v2);
        }
        process.stdout.write(`  결함 ${w} → 범위 ${rc && rc.c0}~${rc && rc.c1} · ${String(msg).slice(0, 50)}\n`);
      }
    }
    await evalv(`localStorage.removeItem('hada-v3-app'); sessionStorage.clear(); 1`, 5000);
    results.push({ id: "defect", rs: "-", ss: "-", title: "결함 줄", tabs: [], clicks: 0, pops: {}, ms: Date.now() - ts, issues: fi });
    process.stdout.write(`defect [-,-] 결함 줄 — 문제 ${fi.length} (${Math.round((Date.now() - ts) / 1000)}s)\n`);
  }
  // 채팅 칸 펴기(7차, 261214): 좁은 자리에서 자동으로 접힌 채팅(chat:true인데 64) — ① 접힘 띠의 「채팅 펴기」가 눈에 보이고(opacity 1 · 아이콘) 진짜 마우스 클릭으로 펼쳐지는지 ② 키보드 ]가 보이는 상태 기준으로 펼치는지(다시 ]면 접힘). 보조창이 열려 자리가 모자란 것과 같은 상태를 좁은 창(1000)으로 재현
  if (!ONLY.length || ONLY.includes("chat")) {
    const ts = Date.now(), ci = []; const bad = (w, d) => ci.push({ kind: "채팅 펴기", where: w, detail: d, rep: null });
    await front();
    await send("Emulation.setDeviceMetricsOverride", { width: 1000, height: 700, deviceScaleFactor: 1, mobile: false });
    for (const [kn, id] of [["표", "stu"], ["캘린더", "cal"]]) {
      await open({ id }); await sleep(500);
      const w = kn + "(" + id + ")";
      const M = () => evalv(`(() => { const c = document.querySelector('[data-part="채팅 칸"]'), b = document.querySelector('aside[aria-label^="채팅 스레드 목록"] button[aria-label="채팅 펴기"]'); return { col: c ? Math.round(c.getBoundingClientRect().width) : -1, chat: comp.state.chat, cuser: comp.state.cuser, op: b ? getComputedStyle(b).opacity : null, ico: !!(b && b.querySelector('svg')), rect: b ? (() => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })() : null }; })()`, 10000);
      await evalv(`comp.setState({ chat: true, cuser: false }); 1`, 5000); await sleep(500);   /* 자동 접힘 상태 */
      let m = await M();
      if (!m || m.col !== 64 || !m.chat) bad(w, "자동 접힘 상태를 못 만듦: " + JSON.stringify(m));
      else {
        if (m.op !== "1" || !m.ico) bad(w, "접힘 띠 펴기 단추가 안 보임(opacity " + m.op + (m.ico ? "" : " · 아이콘 없음") + ")");
        await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: m.rect[0], y: m.rect[1] }); await send("Input.dispatchMouseEvent", { type: "mousePressed", x: m.rect[0], y: m.rect[1], button: "left", clickCount: 1 }); await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: m.rect[0], y: m.rect[1], button: "left", clickCount: 1 }); await sleep(500);
        m = await M(); if (m.col !== 340) bad(w, "마우스로 펴기 단추를 눌러도 안 펼쳐짐(칸 " + m.col + ")");
      }
      await evalv(`comp.setState({ chat: true, cuser: false }); 1`, 5000); await sleep(500);   /* 다시 자동 접힘 */
      const key = async () => { for (const type of ["rawKeyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: "\\", code: "Backslash", windowsVirtualKeyCode: 220, modifiers: 1 }); await sleep(500); };   /* 채팅 = Alt+\\ (대표 261221 — 처음 Alt+]) */
      await evalv(`(document.activeElement && document.activeElement.blur && document.activeElement.blur(), 1)`, 5000);
      await key(); m = await M(); if (m.col !== 340) bad(w, "키보드 Alt+\\가 자동 접힘 상태에서 안 펼침(칸 " + m.col + ")");
      await key(); m = await M(); if (m.col !== 64) bad(w, "펼친 뒤 다시 Alt+\\가 안 접음(칸 " + m.col + ")");
    }
    await send("Emulation.clearDeviceMetricsOverride");
    results.push({ id: "chat", rs: "-", ss: "-", title: "채팅 펴기", tabs: [], clicks: 0, pops: {}, ms: Date.now() - ts, issues: ci });
    process.stdout.write(`chat [-,-] 채팅 펴기 — 문제 ${ci.length} (${Math.round((Date.now() - ts) / 1000)}s)\n`);
  }
  // 화면 이동 시 창 닫기(급행 261215, 대표 "페이지를 옮길 때 열려 있던 창이 닫혀야 한다"): 등록 학생에서 개별 페이지를 연 채 왼쪽 메뉴 '학생현황'을 누르면 창 없는 새 화면 · 주소에 /<id> 없음, 뒤로 가기로 돌아오면 그 창이 다시 열림
  if (!ONLY.length || ONLY.includes("menuleave")) {
    const ts = Date.now(), mi = []; const bad = (w, d) => mi.push({ kind: "화면 이동 창 닫기", where: w, detail: d, rep: null });
    if (preId) { await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: preId }); preId = null; }   /* 앞 시험(open)이 건 '새 문서마다 저장소 비우기'를 걷음 — 껍데기 안 앱 창 · 개별 페이지 창이 뜰 때마다 저장소가 비워져 개별 페이지가 안 열리던 것(앞 시험 뒤에만 문제 2) */
    await front();
    await send("Page.navigate", { url: base + "/index.html?demo=1&srv=0#/%ED%95%99%EC%83%9D/%ED%95%99%EC%83%9D%20%EB%AA%A9%EB%A1%9D?stab=3" }); await sleep(3500);
    const FR = `(document.querySelector('iframe.on').contentWindow)`;
    const st = `(() => { const w = ${FR}, c = w.eval('comp'); return { hash: decodeURIComponent(location.hash), aside: (() => { const e = w.document.querySelector('aside[data-aside]'); return !!(e && e.getBoundingClientRect().width > 0); })(), pg: !!w.document.querySelector('aside[data-pg="1"]'), s: [c.state.rs, c.state.ss] }; })()`;
    const r0 = await evalv(`(async () => { const w = ${FR}, c = w.eval('comp'); c.setState({ row: 0, aside: true, none: false }); await new Promise((r) => setTimeout(r, 800)); const b = [...w.document.querySelectorAll('aside[data-aside] button')].find((x) => /개별 페이지|펼쳐|넓게/.test((x.getAttribute('aria-label') || '') + (x.title || ''))); if (!b) return 'no-btn'; b.click(); await new Promise((r) => setTimeout(r, 1200)); return 'ok'; })()`, 8000);
    if (r0 !== "ok") bad("개별 페이지 열기", "열지 못함: " + JSON.stringify(r0));
    else {
      const o = await evalv(st, 5000); if (!o || o.__fail || !o.pg || !/demo-stu-1/.test(o.hash)) bad("열린 상태", "개별 페이지·주소 id가 안 보임: " + JSON.stringify(o));
      await evalv(`(() => { const b = [...${FR}.document.querySelectorAll('[data-part="사이드 칸"] button')].find((x) => /학생현황/.test(x.textContent)); if (b) b.click(); return !!b; })()`, 5000); await sleep(1500);
      const n = await evalv(st, 5000); if (!n || n.__fail || n.aside || n.pg) bad("다른 메뉴 누른 뒤", "창이 안 닫힘: " + JSON.stringify(n)); if (n && n.hash && /demo-stu-1/.test(n.hash)) bad("다른 메뉴 누른 뒤", "주소에 id가 남음: " + n.hash);
      await send("Runtime.evaluate", { expression: "history.back()" }); await sleep(1800);
      const bk = await evalv(st, 5000); if (!bk || bk.__fail || !bk.aside) bad("뒤로 가기", "열려 있던 창이 다시 안 열림: " + JSON.stringify(bk));
    }
    results.push({ id: "menuleave", rs: "-", ss: "-", title: "화면 이동 창 닫기", tabs: [], clicks: 0, pops: {}, ms: Date.now() - ts, issues: mi });
    process.stdout.write(`menuleave [-,-] 화면 이동 창 닫기 — 문제 ${mi.length} (${Math.round((Date.now() - ts) / 1000)}s)\n`);
  }
  // 보조창 줄 높이: 모든 화면에서 가장 많은 높이를 기준으로, 다른 줄은 "줄 높이"
  const hc = {}; results.forEach((r) => (r.rows || []).forEach((x) => { hc[x.h] = (hc[x.h] || 0) + 1; }));
  const ROWH = +(Object.entries(hc).sort((a, b) => b[1] - a[1])[0] || [44])[0];
  results.forEach((r) => (r.rows || []).filter((x) => x.h !== ROWH).forEach((x) => r.issues.push({ kind: "줄 높이", where: x.where, detail: `보조창 "${x.label}" ${x.h}px (기준 ${ROWH}px)`, rep: x.rep, mark: x.label })));
  // 문제마다 다시 재현해 캡처
  let shots = 0;
  for (const row of results) for (const is of row.issues) { if (shots >= SHOT_MAX || !is.rep) continue;
    await open(row); await seed(row); const ok = await evalv(CRAWL.replace("${CLICK_MAX}", "0").replace("await restore(s0); return R;", "return R;") + ";window.__R.then(()=>__go(" + JSON.stringify(is.rep) + "))", 120000);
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
  try { ws.close(); } catch (e) { } try { srv.close(); } catch (e) { } T.sweep();   /* Edge 트리(pid /T)를 먼저 끄고 임시 폴더 — br.kill()은 부모만 꺼서 자식이 폴더를 잡고 남던 것(261213) */
  process.exit(0);
})();
