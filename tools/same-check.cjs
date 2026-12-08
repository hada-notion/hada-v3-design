// node tools/same-check.cjs save <파일.json> [id ...]  — 앱 화면마다 그려진 결과(DOM)를 떠 둠
// node tools/same-check.cjs cmp  <파일.json> [id ...]  — 지금 빌드를 떠서 떠 둔 것과 견줌(다르면 첫 다른 곳을 보여 주고 1로 끝남)
// 구조 공사(틀 · 표 엔진 한 벌로 묶기) 전후에 "화면이 하나도 안 바뀌었나"를 재는 도구. 과제 261208-v3공통틀표
// 화면마다 두 장면: 처음 열었을 때 · 첫 줄 보조창을 열었을 때(표 화면만). 폭 1440 · 1024.
const fs = require("fs"), path = require("path"), http = require("http"), cp = require("child_process"), os = require("os");
const [mode, file, ...only] = process.argv.slice(2);
if (!/^(save|cmp)$/.test(mode || "") || !file) { console.log("쓰는 법: node tools/same-check.cjs save|cmp <파일.json> [id ...]"); process.exit(2); }
const ROOT = path.join(__dirname, "../docs");
const EDGE = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => fs.existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const IDS = fs.readdirSync(ROOT + "/app").filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5)).filter((id) => !only.length || only.includes(id)).sort();
const SIZES = [[1440, 900], [1024, 768]];
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html; charset=utf-8" : f.endsWith(".js") ? "text/javascript" : "application/octet-stream" }); r.end(d); }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const base = "http://127.0.0.1:" + srv.address().port;
  const ud = fs.mkdtempSync(path.join(os.tmpdir(), "same-edge-")), dport = 9300 + Math.floor(Math.random() * 600);
  const br = cp.spawn(EDGE, ["--headless=new", "--disable-gpu", "--no-first-run", "--remote-debugging-port=" + dport, "--user-data-dir=" + ud, "about:blank"], { stdio: "ignore" });
  let tabs = []; for (let i = 0; i < 80; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${dport}/json`)).json(); if (tabs.find((x) => x.type === "page")) break; } catch (e) { } await sleep(200); }
  const ws = new WebSocket(tabs.find((x) => x.type === "page").webSocketDebuggerUrl); let id = 0; const wait = {};
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && wait[d.id]) { wait[d.id](d); delete wait[d.id]; } else if (d.method === "Page.javascriptDialogOpening") ws.send(JSON.stringify({ id: 900000 + (++id), method: "Page.handleJavaScriptDialog", params: { accept: false } })); };
  await new Promise((r) => (ws.onopen = r));
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; wait[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Page.enable"); await send("Runtime.enable"); await send("Page.setInterceptFileChooserDialog", { enabled: true });
  // 바깥 글꼴은 받지 않음(받는 시점에 따라 글 폭이 달라져 같은 화면도 다르게 잡힘)
  await send("Network.enable"); await send("Network.setBlockedURLs", { urls: ["*fonts.googleapis.com*", "*fonts.gstatic.com*"] });
  // 시계를 고정(날짜가 들어간 화면도 같게)
  await send("Page.addScriptToEvaluateOnNewDocument", { source: "(()=>{const T=new Date('2026-12-08T10:00:00+09:00').getTime(),D=Date;class F extends D{constructor(...a){super(...(a.length?a:[T]))}static now(){return T}};window.Date=F;Math.random=(()=>{let s=1;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();})()" });
  const ev = async (expr) => { const r = await Promise.race([send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }), sleep(120000).then(() => ({ result: { exceptionDetails: { text: "시간 초과" } } }))]); if (r.result && r.result.exceptionDetails) return "오류: " + JSON.stringify(r.result.exceptionDetails.exception || r.result.exceptionDetails.text).slice(0, 200); return r.result && r.result.result ? r.result.result.value : undefined; };
  // 그려진 것: 보이는 요소의 태그 · 글 · 자리(px 반올림) · 주요 꾸밈 값
  const DUMP = `(() => { const out = []; const K = ['display','position','width','height','padding','margin','gap','font-size','font-weight','color','background-color','border','border-radius','flex','grid-template-columns','overflow','white-space'];
    const walk = (e, d) => { const b = e.getBoundingClientRect(); if (!b.width && !b.height && e.children.length === 0) return; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return;
      const t = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').trim();
      const at = ['aria-label','role','title','placeholder','type','value'].map((a) => e.getAttribute(a) != null ? a + '=' + e.getAttribute(a) : '').filter(Boolean).join(' ');
      out.push(' '.repeat(d) + e.tagName.toLowerCase() + ' [' + [b.left, b.top, b.width, b.height].map(Math.round).join(',') + '] ' + K.map((k) => cs.getPropertyValue(k).replace(/(\d+\.\d+)px/g, (m, n) => Math.round(+n) + 'px')).join('|') + (at ? ' {' + at + '}' : '') + (t ? ' "' + t.slice(0, 80) + '"' : ''));
      for (const c of e.children) if (!/^(SCRIPT|STYLE|svg)$/i.test(c.tagName)) walk(c, d + 1); };
    walk(document.body, 0); return out; })()`;
  // 화면이 멈출 때까지(연달아 두 번 같게 떠질 때까지, 최대 6번) 기다렸다 뜸
  const DUMPS = `(async () => { const D = () => ${DUMP}; let a = D(); for (let i = 0; i < 6; i++) { await new Promise((r) => setTimeout(r, 400)); const b = D(); if (JSON.stringify(a) === JSON.stringify(b)) return b; a = b; } return a; })()`;
  // 움직임 끔(중간 장면이 찍히지 않게)
  await send("Page.addScriptToEvaluateOnNewDocument", { source: "(()=>{document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}';document.head.appendChild(s)})})()" });
  const SEED_A = String.raw`(async () => { const sleep = ms => new Promise(r => setTimeout(r, ms)); const out = document.getElementById('out'); if (!out) return { skip: 'out 없음' };
    if (document.querySelector('.tbx-row[data-rn] [data-colid]')) return { skip: 'has rows' };
    const DANGER = /삭제|휴지통|지우|비우|보내기|발송|내보내|초기화|복제/; const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.top < innerHeight && r.left < innerWidth; };
    const txt = e => (e.textContent || '').replace(/\s+/g, ' ').trim();
    if (!document.querySelector('.tbx-hc')) return { skip: '표 아님' };
    const cand = [...out.querySelectorAll('button,[role=button]')].filter(e => vis(e) && /추가$|새로 만들기$/.test(txt(e)) && !DANGER.test(txt(e)));
    const add = cand.find(e => !e.closest('[aria-label="화면 머리(제목·탭·도구)"]')) || cand[0]; if (!add) return { skip: '추가 버튼 없음' };
    add.click(); await sleep(500);
    const one = [...document.querySelectorAll('[role=menu] [role=menuitem],[role=menu] button')].filter(vis)[0]; if (one) { one.click(); await sleep(500); }
    if (document.querySelector('.tbx-row[data-rn] [data-colid]') && !(document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) return { ok: 1, direct: 1 };   // DB 표: [추가]가 바로 줄을 만듦
    let ip = null; for (let i = 0; i < 30 && !ip; i++) { const d = [...document.querySelectorAll('aside')].find(a => /상세|서랍|보조/.test(a.getAttribute('aria-label') || '') && vis(a));
      ip = (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement) || (d && d.querySelector('input[type=text],input:not([type]),textarea')); if (!ip) await sleep(100); }
    if (!ip) return { skip: '입력칸 없음' }; ip.focus(); await sleep(200); return { ok: 1 }; })()`;
  const SEED_B = String.raw`(async () => { const sleep = ms => new Promise(r => setTimeout(r, ms)); const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
    const d = [...document.querySelectorAll('aside')].find(a => /상세|서랍|보조/.test(a.getAttribute('aria-label') || '') && vis(a)) || document;
    const sv = [...d.querySelectorAll('button')].filter(vis).find(b => /^(저장|추가|만들기)$/.test((b.textContent || '').trim()));
    if (sv) sv.click(); else (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await sleep(600); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(500); return 1; })()`;
  const res = {};
  for (const sid of IDS) for (const [w, h] of SIZES) {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await send("Page.navigate", { url: base + "/app/" + sid + ".html" }); await sleep(2200);
    await ev("(()=>{try{localStorage.clear();sessionStorage.clear()}catch(e){}})()");
    await send("Page.navigate", { url: base + "/app/" + sid + ".html" }); await sleep(2200);
    const K = sid + "@" + w;
    res[K] = await ev(DUMPS);
    // 표 화면: [추가] → 새 줄 보조창(장면 +add) → 글자 넣고 저장 → 표에 한 줄(+row) → 그 줄 보조창(+aside) → 둘째 탭(+tab2)
    const a = await ev(SEED_A); if (process.env.DBG) console.log(sid, JSON.stringify(a));
    if (a && a.ok) {
      res[K + "+add"] = await ev(DUMPS);
      if (!a.direct) { await send("Input.insertText", { text: "같음시험 줄" }); await sleep(200); await ev(SEED_B); }
      else await ev("(async()=>{document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await new Promise(s=>setTimeout(s,400))})()");
      res[K + "+row"] = await ev(DUMPS);
      const op = await ev("(async()=>{const r=document.querySelector('.tbx-row[data-rn] [data-colid]');if(!r)return false;r.click();await new Promise(s=>setTimeout(s,700));return true})()");
      if (op === true) { res[K + "+aside"] = await ev(DUMPS); await ev("(async()=>{document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));await new Promise(s=>setTimeout(s,400))})()"); }
    }
    const t2 = await ev("(async()=>{const t=[...document.querySelectorAll('[role=tab]')].filter(e=>e.offsetWidth>0);if(t.length<2)return false;t[1].click();await new Promise(s=>setTimeout(s,700));return true})()");
    if (t2 === true) res[K + "+tab2"] = await ev(DUMPS);
    process.stdout.write(".");
  }
  console.log("");
  ws.close(); br.kill(); srv.close();
  if (mode === "save") { fs.writeFileSync(file, JSON.stringify(res)); console.log("떠 둠", Object.keys(res).length, "장면 →", file); process.exit(0); }
  const old = JSON.parse(fs.readFileSync(file, "utf8")); let bad = 0;
  for (const k of Object.keys(old)) {
    if (only.length && !only.includes(k.split("@")[0])) continue;
    const a = old[k], b = res[k];
    if (!b) { console.log("✗ " + k + ": 이번엔 없음"); bad++; continue; }
    if (JSON.stringify(a) === JSON.stringify(b)) continue;
    bad++; const n = Math.max(a.length, b.length); let i = 0; while (i < n && a[i] === b[i]) i++;
    console.log("✗ " + k + " (" + a.length + "→" + b.length + "줄) 첫 다른 곳 " + i + "번째 줄:\n   전: " + (a[i] || "(없음)").slice(0, 300) + "\n   뒤: " + (b[i] || "(없음)").slice(0, 300));
  }
  for (const k of Object.keys(res)) if (!old[k]) { console.log("+ " + k + ": 새로 생김"); }
  console.log(bad ? "다름 " + bad + "곳" : "모두 같음 (" + Object.keys(old).length + "장면)"); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
