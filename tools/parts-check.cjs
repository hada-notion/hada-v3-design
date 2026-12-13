// 부품-앱 일치 검사 (261211 부품 정리)
//   node tools/parts-check.cjs --learn [--apps lib,cal,...] [--depth 2]   앱을 눌러 보며 조각(p37)마다 앱에서 어디서 뜬 것인지 찾아 p37-recipes.json에 적음
//   node tools/parts-check.cjs [--p37] [--only 이름,이름] [--out 폴더]       레시피대로 앱을 다시 떠서 저장된 조각과 계산 스타일 비교 → report.md
//   node tools/parts-check.cjs --spec                                         parts-spec.json의 시트 숫자를 앱 계산값과 비교
// 도구는 "어긋남"만 보인다. 부품이 낡았는지 앱이 틀렸는지는 사람이 정한다.
// 앱은 1440×900, 날짜 고정(2026-12-10 09:00). docs/ 의 빌드된 화면(docs/app/*.html)을 읽는다 — 먼저 build-app이 돌아 있어야 한다.
const fs = require("fs"), path = require("path"), http = require("http"), cp = require("child_process"), os = require("os");
const T = require("./tmpclean.cjs");
const ROOT = path.join(__dirname, "..", "docs");
const P37 = path.join(__dirname, "parts", "p37");
const RECIPES = path.join(__dirname, "parts", "p37-recipes.json");
const SPEC = path.join(__dirname, "parts", "parts-spec.json");
const STAMP = path.join(__dirname, "parts", "parts-check.stamp");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const has = (k) => process.argv.includes(k);
const OUT = path.resolve(arg("--out", path.join(os.tmpdir(), "hada-parts")));
const ONLY = (arg("--only", "") || "").split(",").filter(Boolean);
const LEARN = has("--learn"), SPECMODE = has("--spec");
const APPS = (arg("--apps", "lib,cal,stu,attck,dash,sends") || "").split(",").filter(Boolean);
const DEPTH = +arg("--depth", 1);
const LIMIT = 1000 * +arg("--limit", 420); // 배우기 한도(초) — 넘으면 거기까지 찾은 것만 적음
const EDGE = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe"].find((p) => fs.existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });

/* ───── 조각 HTML 읽기 (노드 쪽) ───── */
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#123;/g, "{").replace(/&#39;/g, "'");
function splitStyle(s) { // 세미콜론으로 나누되 괄호·따옴표 안은 건너뜀
  const out = []; let d = 0, q = "", cur = "";
  for (const ch of s) {
    if (q) { if (ch === q) q = ""; cur += ch; continue; }
    if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
    if (ch === "(") d++; if (ch === ")") d--;
    if (ch === ";" && d === 0) { if (cur.trim()) out.push(cur); cur = ""; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur); return out;
}
function parseHtml(html) { // → 요소 목록(문서 순서) [{tag, depth, style:{}, attrs:{}, text}]
  const els = [], stack = []; const re = /<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>|([^<]+)/g; let m;
  const VOID = /^(br|hr|img|input|path|circle|rect|line|polyline|polygon|ellipse|meta|link)$/i;
  while ((m = re.exec(html))) {
    if (m[4] !== undefined) { if (stack.length && m[4].trim()) els[stack[stack.length - 1]].text += decode(m[4]).trim() + " "; continue; }
    const close = m[1], tag = m[2].toLowerCase();
    if (close) { for (let i = stack.length - 1; i >= 0; i--) if (els[stack[i]].tag === tag) { stack.length = i; break; } continue; }
    const attrs = {}, style = {}; const ar = /([\w:-]+)(?:="([^"]*)")?/g; let a;
    while ((a = ar.exec(m[3]))) { if (a[2] === undefined) { attrs[a[1]] = ""; continue; } if (a[1] === "style") { for (const kv of splitStyle(decode(a[2]))) { const k = kv.indexOf(":"); if (k > 0) style[kv.slice(0, k).trim()] = kv.slice(k + 1).trim(); } } else attrs[a[1]] = decode(a[2]); }
    els.push({ tag, depth: stack.length, style, attrs, text: "" });
    if (!VOID.test(tag) && !/\/\s*$/.test(m[3])) stack.push(els.length - 1);
  }
  return els;
}
const sigOf = (els) => { const root = els[0]; const tc = {}; els.forEach((e) => { tc[e.tag] = (tc[e.tag] || 0) + 1; });
  const w = parseFloat((root.style.width || "0")), h = parseFloat((root.style.height || "0"));
  return { tag: root.tag, w, h, text: els.map((e) => e.text).join(" ").replace(/\s+/g, " ").trim(), tc, n: els.length }; };
const CAT = (p) => /^(width|height|min-|max-|padding|margin|gap|row-gap|column-gap|top|left|right|bottom|border-.*-width|border-.*radius|grid-|flex)/.test(p) ? "치수" : /color|background|shadow|fill|stroke|opacity/.test(p) ? "색" : /^(font|line-height|letter|text|white-space|word)/.test(p) ? "글자" : "기타";
const num = (v) => { const m = /^(-?[\d.]+)px$/.exec(v); return m ? parseFloat(m[1]) : null; };
function diffEls(a, b) { // a = 저장된 조각, b = 지금 앱 → 줄 목록
  const out = [];
  if (a.length !== b.length || a.some((e, i) => e.tag !== b[i].tag)) {
    let i = 0; while (i < a.length && i < b.length && a[i].tag === b[i].tag) i++;
    out.push({ cat: "구조", where: "요소 " + a.length + " ↔ " + b.length + " · 처음 다른 곳 #" + i + " " + (a[i] ? a[i].tag : "-") + " ↔ " + (b[i] ? b[i].tag : "-") });
    a = a.slice(0, i); b = b.slice(0, i);
  }
  const ignore = /^(content|-webkit|transition|cursor|will-change)/;
  for (let i = 0; i < a.length; i++) {
    const keys = new Set([...Object.keys(a[i].style), ...Object.keys(b[i].style)]);
    const label = a[i].tag + "#" + i + (a[i].text ? "「" + a[i].text.trim().slice(0, 10) + "」" : "");
    for (const k of keys) {
      if (ignore.test(k)) continue; if (i > 0 && /^(width|height|top|left|right|bottom|grid-template-columns|grid-template-rows|perspective-origin|transform-origin)$/.test(k)) continue; /* 루트 아래는 배치가 계산한 값이라 데이터가 달라도 흔들림 — 겉모양 값(여백 · 둥글기 · 색 · 글자)만 비교 */ if (i === 0 && /^(position|width|height)$/.test(k)) { const x = num(a[i].style[k]), y = num(b[i].style[k]); if (k === "position" || (x != null && y != null && Math.abs(x - y) <= 1.5)) continue; }
      const x = a[i].style[k], y = b[i].style[k]; if (x === y) continue;
      if (k === "transform" && /^matrix\(1, 0, 0, 1, [-\d.e]+, [-\d.e]+\)$/.test(y || "") && (!x || /^matrix\(1, 0, 0, 1,/.test(x))) continue;   // 움직임 끝난 자리의 미세한 값
      if (k === "position" && x === undefined && y === "relative") continue;
      if (k === "opacity" && (x === undefined || y === undefined) && parseFloat(x || y) > 0.92) continue;
      if (k === "opacity" && Math.abs(parseFloat(x) - parseFloat(y)) < 0.08) continue;   // 나타나는 움직임 중간값
      if (x && y && k === "box-shadow" && x.replace(/(\d+\.\d)\d+/g, "$1") === y.replace(/(\d+\.\d)\d+/g, "$1")) continue;
      const nx = num(x), ny = num(y); if (nx != null && ny != null && Math.abs(nx - ny) <= 0.6) continue;
      out.push({ cat: CAT(k), where: label + " › " + k + "  " + (x === undefined ? "(없음)" : x) + " ↔ " + (y === undefined ? "(없음)" : y) });
    }
  }
  return out;
}

/* ───── 브라우저 ───── */
async function startBrowser() {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html"; const f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": /\.html$/.test(f) ? "text/html; charset=utf-8" : /\.js$/.test(f) ? "text/javascript" : /\.css$/.test(f) ? "text/css" : /\.svg$/.test(f) ? "image/svg+xml" : /\.png$/.test(f) ? "image/png" : "application/octet-stream", "cache-control": "no-store" }); r.end(d); }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const base = "http://127.0.0.1:" + srv.address().port;
  const ud = T.dir("hada-parts-edge-"), dport = 9200 + Math.floor(Math.random() * 700);
  const br = T.proc(cp.spawn(EDGE, ["--headless=new", "--disable-gpu", "--no-first-run", "--disable-backgrounding-occluded-windows", "--disable-renderer-backgrounding", "--disable-background-timer-throttling", "--disable-features=CalculateNativeWinOcclusion", "--remote-debugging-port=" + dport, "--user-data-dir=" + ud, "--window-size=1440,900", "about:blank"], { stdio: "ignore" }));
  let tabs = []; for (let i = 0; i < 80; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${dport}/json`)).json(); if (tabs.find((x) => x.type === "page")) break; } catch (e) { } await sleep(200); }
  const ws = new WebSocket(tabs.find((x) => x.type === "page").webSocketDebuggerUrl); let id = 0; const wait = {};
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && wait[d.id]) { wait[d.id](d); delete wait[d.id]; } };
  await new Promise((r) => (ws.onopen = r));
  const send = (method, params = {}, ms = 120000) => new Promise((r) => { const i = ++id; const t = setTimeout(() => { delete wait[i]; r({ error: { message: "시간 초과 " + method } }); }, ms); wait[i] = (d) => { clearTimeout(t); r(d); }; ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  const snapSrc = fs.readFileSync(path.join(__dirname, "parts", "p37-snap.js"), "utf8");
  const PRE = `(()=>{ const RD=Date, FIX=new RD('2026-12-10T09:00:00+09:00').getTime(), off=FIX-RD.now();
    class D extends RD{ constructor(...a){ if(a.length) super(...a); else super(RD.now()+off); } static now(){ return RD.now()+off; } } window.Date=D;
    try{ const s0=sessionStorage.getItem('__ls0'); if(s0!==null && location.pathname.indexOf('/app/')===0){ const o=JSON.parse(s0); Object.keys(localStorage).forEach(k=>localStorage.removeItem(k)); Object.keys(o).forEach(k=>localStorage.setItem(k,o[k])); const q=JSON.parse(sessionStorage.getItem('__ss0')||'{}'); Object.keys(sessionStorage).forEach(k=>{ if(k.indexOf('__')!==0) sessionStorage.removeItem(k); }); Object.keys(q).forEach(k=>sessionStorage.setItem(k,q[k])); } }catch(e){}   // 장면마다 처음 저장 상태로(앞 장면에서 저장된 보기 상태가 새지 않게)
    window.alert=()=>{}; window.confirm=()=>true; window.prompt=()=>null; window.print=()=>{}; window.open=()=>null;
    document.addEventListener('click',e=>{ const a=e.target&&e.target.closest&&e.target.closest('a[target],a[download]'); if(a) e.preventDefault(); },true); })();`;
  await send("Page.addScriptToEvaluateOnNewDocument", { source: PRE });
  const ev = async (expr, ms) => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }, ms || 60000); if (r.error) return { __fail: r.error.message }; const x = r.result; return x.exceptionDetails ? { __fail: ((x.exceptionDetails.exception && x.exceptionDetails.exception.description) || x.exceptionDetails.text || "").slice(0, 300) } : x.result.value; };
  let seeded = false;
  const open = async (app) => {
    if (!seeded) { seeded = true; await send("Page.navigate", { url: base + "/index.html" + (has("--demo") ? "?demo=1" : "") }); await sleep(2500); await ev("sessionStorage.setItem('__ss0', JSON.stringify(Object.fromEntries(Object.keys(sessionStorage).filter(k=>k.indexOf('__')!==0).map(k=>[k,sessionStorage.getItem(k)])))); sessionStorage.setItem('__ls0', JSON.stringify(Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))))"); if (has("--debug")) console.log("저장 키:", await ev("Object.keys(localStorage).map(k=>k+':'+localStorage.getItem(k).length).join(' ')")); }   // 체험 데이터(예시 학원)를 브라우저 저장에 채운 뒤 화면을 엶
    await send("Page.navigate", { url: base + "/app/" + app + ".html" }); await sleep(1800);
    return ev(`(async()=>{ for(let i=0;i<100&&!document.getElementById('out');i++) await new Promise(r=>setTimeout(r,100)); try{await document.fonts.ready;}catch(e){} await new Promise(r=>setTimeout(r,700)); { for(let i=0;i<60&&!(document.querySelector('main')&&(document.querySelector('main').textContent||'').length>20);i++) await new Promise(r=>setTimeout(r,150)); } { let L=-1,same=0; for(let i=0;i<40&&same<4;i++){ const n=document.body.innerHTML.length; same=(n===L)?same+1:0; L=n; await new Promise(r=>setTimeout(r,150)); } } ${snapSrc}
      const of=window.fetch; window.fetch=function(u,o){ if(String(u).indexOf(':5195/save')>=0){ window.__cap=o.body; return Promise.resolve({text:async()=>'ok'}); } return of.apply(this,arguments); };
      ${HELPERS} window.__s0=JSON.parse(JSON.stringify(comp.state)); return {ok:!!document.getElementById('out')}; })()`, 30000); };
  const close = () => { try { ws.close(); br.kill(); srv.close(); } catch (e) { } return ud; };
  return { send, ev, open, close, base };
}

// 화면 안 도우미 — 눌러지는 것 찾기 · 누르기 · 경로 · 후보 찾기 · 떠 오기
const HELPERS = String.raw`
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const fr=()=>new Promise(r=>{let d=false;const go=()=>{if(!d){d=true;r();}};requestAnimationFrame(()=>requestAnimationFrame(go));setTimeout(go,300);});
const DANGER=/삭제|휴지통|지우|비우|로그아웃|종료하기|종료 처리|퇴원 처리|발송|다시 보내|내보내|초기화|복제|나가기|병합|합치기/;
const txt=e=>((e.getAttribute&&(e.getAttribute('aria-label')||e.getAttribute('title')))||e.textContent||'').replace(/\s+/g,' ').trim().slice(0,40);
const vis=e=>{const r=e.getBoundingClientRect();if(!(r.width>0&&r.height>0))return false;const cs=getComputedStyle(e);return cs.visibility!=='hidden'&&cs.opacity!=='0';};
window.__txt=txt; window.__clickables=()=>[...document.body.querySelectorAll('*')].filter(e=>e.__h&&(e.__h.click||e.__h.pointerdown)&&vis(e)&&!e.closest('aside[aria-label="사이드 메뉴"]')&&!DANGER.test(txt(e))&&e.tagName!=='INPUT');
window.__press=async el=>{ if(!el||el.nodeType!==1)return; const r=el.getBoundingClientRect(),x=r.left+Math.min(r.width/2,20),y=r.top+r.height/2,o={bubbles:true,cancelable:true,clientX:x,clientY:y,button:0,pointerId:1,pointerType:'mouse'};
  if(el.__h&&el.__h.pointerdown&&!el.__h.click){el.dispatchEvent(new PointerEvent('pointerdown',o));await fr();window.dispatchEvent(new PointerEvent('pointerup',o));}else el.click(); await fr(); await sleep(40); };
window.__reset=async()=>{ document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); comp.state=JSON.parse(JSON.stringify(window.__s0)); draw(); await fr(); await sleep(60); };
window.__play=async steps=>{ for(const st of steps){ if(st.wait){await sleep(st.wait);continue;} if(st.js){ try{ await (new Function('return (async()=>{'+st.js+'})()'))(); }catch(e){ return 'js 오류 '+e.message; } await fr(); await sleep(st.after||80); continue; } if(st.key){document.dispatchEvent(new KeyboardEvent('keydown',{key:st.key,bubbles:true}));await fr();continue;}
  if(st.click){ const find=()=>st.click.has&&st.click.sel?Array.from(document.querySelectorAll(st.click.sel)).filter(e=>e.getBoundingClientRect().width>0&&(e.textContent||'').includes(st.click.has)):st.click.has?window.__clickables().filter(e=>(!st.click.tag||e.tagName===st.click.tag)&&(e.textContent||'').includes(st.click.has)).sort((a,b)=>(a.textContent||'').length-(b.textContent||'').length):st.click.sel?[document.querySelector(st.click.sel)].filter(Boolean):window.__clickables().filter(e=>txt(e)===st.click.label); let c=find(); for(let t=0;t<20&&!c[st.click.k||0];t++){ await sleep(150); c=find(); } const el=c[st.click.k||0]; if(!el) return 'no click '+st.click.label; await window.__press(el); await sleep(250); } } await sleep(450); return 'ok'; };
const pathOf=e=>{const p=[];while(e&&e!==document.body){const par=e.parentElement;if(!par)return null;p.unshift([].indexOf.call(par.children,e));e=par;}return e===document.body?p:null;};
window.__byPath=p=>{ if(!Array.isArray(p)){ const c=[...document.querySelectorAll(p.sel)].filter(e=>vis(e)&&(!p.has||(e.textContent||'').includes(p.has))); return c[p.k||0]||null; } let e=document.body;for(const i of p){e=e&&e.children[i];}return e||null;};
const tcOf=el=>{const tc={};tc[el.tagName.toLowerCase()]=1;el.querySelectorAll('*').forEach(x=>{const t=x.tagName.toLowerCase();tc[t]=(tc[t]||0)+1;});return tc;};
const tok=s=>new Set((s||'').split(/\s+/).filter(Boolean));
const jac=(a,b)=>{if(!a.size&&!b.size)return 1;let i=0;a.forEach(x=>{if(b.has(x))i++;});return i/(a.size+b.size-i||1);};
const tcSim=(a,b)=>{let s=0,t=0;const ks=new Set([...Object.keys(a),...Object.keys(b)]);ks.forEach(k=>{const x=a[k]||0,y=b[k]||0;s+=Math.min(x,y);t+=Math.max(x,y);});return t?s/t:1;};
// 저장된 조각 서명(sigs: {이름: {tag,w,h,text,tc,n}})마다 지금 화면에서 가장 닮은 요소를 찾음
window.__match=sigs=>{ const res={}; const all=[...document.body.querySelectorAll('*')].filter(vis);
  for(const [name,s] of Object.entries(sigs)){ let best=null;
    for(const e of all){ if(e.tagName.toLowerCase()!==s.tag)continue; const r=e.getBoundingClientRect(); const dw=s.w?Math.abs(r.width-s.w)/s.w:0,dh=s.h?Math.abs(r.height-s.h)/s.h:0; const sz=1-Math.min(1,(s.w&&s.h)?(dw+dh)/2:(dw+dh)); if(sz<0.55)continue;
      const tx=jac(tok(s.text),tok((e.innerText||'').replace(/\s+/g,' ').trim())); if(tx<0.5)continue;
      const sc=0.45*tx+0.2*sz+0.35*tcSim(s.tc,tcOf(e)); if(!best||sc>best.score){const p=pathOf(e); if(p)best={score:Math.round(sc*1000)/1000,path:p,w:Math.round(r.width),h:Math.round(r.height)};} }
    if(best)res[name]=best; } return res; };
window.__take=async(path,name,opt)=>{ const el=window.__byPath(path); if(!el)return null; window.__cap=null; await window.SNAP(el,name,opt); return window.__cap; };
`;

const loadStored = () => { const o = {}; for (const f of fs.readdirSync(P37).filter((x) => x.endsWith(".html"))) { const els = parseHtml(fs.readFileSync(path.join(P37, f), "utf8")); if (els.length) o[f.replace(/\.html$/, "")] = { els, sig: sigOf(els) }; } return o; };
const gitHead = () => { try { return cp.execSync("git -C " + JSON.stringify(path.join(__dirname, "..")) + " log -1 --format=%h", { encoding: "utf8" }).trim(); } catch (e) { return "?"; } };

/* ───── 배우기: 앱을 눌러 가며 조각마다 어디서 떴는지 찾음 ───── */
async function learn() {
  const stored = loadStored(); const have = fs.existsSync(RECIPES) ? JSON.parse(fs.readFileSync(RECIPES, "utf8")).recipes : {};
  const names = Object.keys(stored).filter((n) => (!ONLY.length || ONLY.includes(n)) && (!has("--missing") || !(have[n] && have[n].score >= 0.8)));   // --missing: 아직 못 찾았거나 닮음 0.8 아래인 것만
  const L1 = (arg("--l1", "") || "").split(",").filter(Boolean);   // --l1 "월간,연간": 첫 번째로 누를 것을 이 이름들로 줄임(깊이 2에서 시간 아낌)
  const sigs = {}; names.forEach((n) => (sigs[n] = stored[n].sig));
  const B = await startBrowser(); const found = {}; const t0 = Date.now();
  const consider = (res, app, steps) => { for (const [n, m] of Object.entries(res)) { const cur = found[n]; if (!cur || m.score > cur.score + 0.005 || (Math.abs(m.score - cur.score) <= 0.005 && steps.length < cur.steps.length)) found[n] = { app, steps, pick: m.path, score: m.score, size: m.w + "x" + m.h }; } };
  for (const app of APPS) {
    if (!fs.existsSync(path.join(ROOT, "app", app + ".html"))) { console.log("건너뜀(화면 없음)", app); continue; }
    const o = await B.open(app); if (!o || !o.ok) { console.log("열기 실패", app, o && o.__fail); continue; }
    const front = [[]]; // 눌러 본 길 목록 (깊이마다)
    consider(await B.ev("window.__match(" + JSON.stringify(sigs) + ")"), app, []);
    let level = [[]];
    for (let d = 1; d <= DEPTH; d++) {
      const next = [];
      for (const steps of level) {
        await B.ev("window.__reset().then(()=>window.__play(" + JSON.stringify(steps) + "))");
        const list = await B.ev("(()=>{const c=window.__clickables();const cnt={};return c.map(e=>{const n=window.__txt(e)||e.tagName;const k=cnt[n]=(cnt[n]===undefined?0:cnt[n]+1);return {n,k};});})()") || [];
        const seen = new Set();
        for (const c of list.slice(0, 80)) { if (seen.has(c.n)) continue; seen.add(c.n); if (d === 1 && L1.length && !L1.some((x) => c.n.includes(x))) continue; if (Date.now() - t0 > LIMIT) break;
          const st = steps.concat([{ click: { label: c.n, k: c.k } }]);
          await B.ev("window.__reset().then(()=>window.__play(" + JSON.stringify(st) + "))");
          consider(await B.ev("window.__match(" + JSON.stringify(sigs) + ")"), app, st); next.push(st); }
      }
      level = next; process.stdout.write(`${app} 깊이 ${d}: 상태 ${next.length} · 찾음 ${Object.keys(found).length}/${names.length} (${Math.round((Date.now() - t0) / 1000)}s)\n`);
      if (Date.now() - t0 > 540000) { console.log("시간 한도 — 여기까지"); break; }
    }
  }
  B.close();
  const old = fs.existsSync(RECIPES) ? JSON.parse(fs.readFileSync(RECIPES, "utf8")) : { note: "", recipes: {} };
  for (const [n, f] of Object.entries(found)) { const o = old.recipes[n]; if (o && (o.manual || o.score > f.score)) continue; old.recipes[n] = { app: f.app, steps: f.steps, pick: f.pick, score: f.score, size: f.size }; }
  old.note = "조각 p37 → 앱에서 뜬 자리. steps = 눌러 간 길(label=눌린 것의 글/이름, k=같은 이름 중 몇 번째), pick = body부터 자식 번호 길. manual:true면 --learn이 안 덮음. score는 닮은 정도(1=같음).";
  fs.writeFileSync(RECIPES, JSON.stringify(old, null, 1));
  const miss = names.filter((n) => !found[n]);
  console.log(`\n찾음 ${Object.keys(found).length}/${names.length} · 못 찾음 ${miss.length}: ${miss.join(", ")}\n→ ${RECIPES}`);
}

/* ───── 검사: 레시피대로 다시 떠서 비교 ───── */
async function check() {
  const stored = loadStored(); const rec = fs.existsSync(RECIPES) ? JSON.parse(fs.readFileSync(RECIPES, "utf8")).recipes : {};
  // 체험 데이터(--demo)가 필요한 장면(레시피 demo:true)은 --demo로, 나머지는 빈 데이터로 따로 돌림(같은 브라우저에서 섞을 수 없음)
  const names = Object.keys(stored).filter((n) => (!ONLY.length || ONLY.includes(n)) && (has("--demo") ? !!(rec[n] && rec[n].demo) : !(rec[n] && rec[n].demo)));
  let B = await startBrowser(); let nOpen = 0; const rows = []; let curApp = "";
  const byApp = {}; names.forEach((n) => { const r = rec[n]; (byApp[r ? r.app : "-"] = byApp[r ? r.app : "-"] || []).push(n); });
  for (const [app, list] of Object.entries(byApp)) {
    if (app === "-") { list.forEach((n) => rows.push({ n, status: "레시피 없음", diffs: [] })); continue; }
    const o = await B.open(app); if (!o || !o.ok) { list.forEach((n) => rows.push({ n, status: "화면 열기 실패 " + app, diffs: [] })); continue; }
    let first = true;
    for (const n of list) { const r = rec[n];
      if (nOpen++ > 0) { B.close(); B = await startBrowser(); first = true; const o4 = await B.open(app); if (!o4 || !o4.ok) { rows.push({ n, status: "화면 열기 실패 " + app, diffs: [] }); continue; } }   // 열 번마다 브라우저를 새로 띄움(오래 돌면 느려져 못 찾는 일이 생김)
      if (!first) { const o2 = await B.open(app); if (!o2 || !o2.ok) { rows.push({ n, status: "화면 다시 열기 실패", diffs: [] }); continue; } }   // 장면마다 화면을 새로 엶(앞 장면의 저장된 보기 상태가 새지 않게)
      first = false;
      let html = null;
      for (let at = 0; at < 3 && (!html || html.__fail); at++) {   // 못 찾으면 화면을 다시 열어 두 번까지 다시 시도(느린 순간)
        if (at) { await sleep(800); const o3 = await B.open(app); if (!o3 || !o3.ok) continue; }
        const pr = await B.ev("window.__reset().then(()=>window.__play(" + JSON.stringify(r.steps || []) + "))"); if (has("--debug") && pr !== "ok") console.log("재생 결과 " + n + ": " + JSON.stringify(pr) + " · 시도 " + at);
        html = await B.ev("window.__take(" + JSON.stringify(r.pick) + "," + JSON.stringify(n) + "," + JSON.stringify(stored[n].els[0].style.height ? {} : { h: false }) + ")");   // 조각 뿌리에 높이가 없으면(자동 높이) 같게 뜸
      }
      if ((!html || html.__fail) && has("--debug")) console.log("못 찾음 " + n + ": " + await B.ev("Array.from(document.querySelectorAll('button')).map(b=>(b.getAttribute('aria-label')||b.textContent||'').trim().slice(0,12)).filter(Boolean).slice(0,24).join('|') + ' || ss=' + Object.keys(sessionStorage).join(',') + ' || ls=' + Object.keys(localStorage).length + ' || main=' + ((document.querySelector('main')||{}).textContent||'none').slice(0,60) + ' || url=' + location.pathname"));
      if (!html || html.__fail) { rows.push({ n, status: "요소 못 찾음", diffs: [] }); continue; }
      const now = parseHtml(html); const d = diffEls(stored[n].els, now);
      if (ONLY.length) fs.writeFileSync(path.join(OUT, n + ".now.html"), html);
      let st = d.length ? "어긋남 " + d.length : "같음";
      if (has("--save")) { // 다시 뜨기: 닮음 0.85 이상(같은 요소로 본 것)만 조각 파일을 지금 앱 것으로 덮음
        if ((r.score >= 0.85 || r.ok) && now.length) { fs.writeFileSync(path.join(P37, n + ".html"), html); st = "다시 뜸(" + (d.length ? "바뀐 줄 " + d.length : "같음") + ")"; }
        else st = "건너뜀(닮음 " + r.score + ") · " + st; }
      rows.push({ n, status: st, diffs: d, score: r.score }); }
  }
  B.close();
  const bad = rows.filter((r) => r.diffs.length || /못|실패|없음/.test(r.status)), cnt = (c) => rows.reduce((a, r) => a + r.diffs.filter((d) => d.cat === c).length, 0);
  const head = gitHead(); const md = [`# 부품 일치 검사 (p37) — ${new Date().toISOString().slice(0, 16).replace("T", " ")} · 앱 커밋 ${head}`, "",
    `조각 ${rows.length} · 같음 ${rows.filter((r) => r.status === "같음").length} · 어긋남 ${rows.filter((r) => r.diffs.length).length} · 못 뜸 ${rows.filter((r) => /못|실패|없음/.test(r.status)).length} — 줄 수: 구조 ${cnt("구조")} · 치수 ${cnt("치수")} · 색 ${cnt("색")} · 글자 ${cnt("글자")} · 기타 ${cnt("기타")}`, "",
    "| 조각 | 상태 |", "|-|-|", ...rows.map((r) => `| ${r.n} | ${r.status} |`), "", "## 어긋난 줄 (조각 ↔ 앱)", "",
    ...bad.flatMap((r) => ["### " + r.n + " — " + r.status, ...r.diffs.slice(0, 40).map((d) => "- " + d.cat + " · " + d.where.replace(/\|/g, "/")), r.diffs.length > 40 ? "- … 외 " + (r.diffs.length - 40) : ""])].join("\n");
  fs.writeFileSync(path.join(OUT, "report.md"), md);
  console.log(`조각 ${rows.length} · 같음 ${rows.filter((r) => r.status === "같음").length} · 어긋남 ${rows.filter((r) => r.diffs.length).length} · 못 뜸 ${rows.filter((r) => /못|실패|없음/.test(r.status)).length} → ${path.join(OUT, "report.md")}`);
  if (!ONLY.length) fs.writeFileSync(STAMP, head + " " + new Date().toISOString() + "\n");
}

/* ───── 시트 숫자 대조 (parts-spec.json) ───── */
async function spec() {
  const READ = (s) => B.ev(`(()=>{ const el=document.querySelector(${JSON.stringify(s.app.pick)}); if(!el) return null; const cs=getComputedStyle(el), r=el.getBoundingClientRect(); const o={width:Math.round(r.width*10)/10,height:Math.round(r.height*10)/10}; for(const k of ${JSON.stringify(Object.keys(s.expect))}) if(!(k in o)) o[k]=cs.getPropertyValue(k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())); return o; })()`);
  const S = JSON.parse(fs.readFileSync(SPEC, "utf8")).items.slice(); const SD = path.join(__dirname, "parts", "spec"); if (fs.existsSync(SD)) fs.readdirSync(SD).filter((x) => /\.json$/.test(x)).sort().forEach((x) => { try { S.push(...(JSON.parse(fs.readFileSync(path.join(SD, x), "utf8")).items || [])); } catch (e) { console.log("치수 파일 읽기 실패 " + x + ": " + e.message); process.exitCode = 1; } });   /* 영역별 치수 = tools/parts/spec/<영역>.json (결과\부품-치수\README.md) */
  const B = await startBrowser(); const rows = []; const byApp = {};
  S.forEach((s) => (byApp[s.app.screen] = byApp[s.app.screen] || []).push(s));
  for (const [app, list] of Object.entries(byApp).sort((p, q) => ((p[1].every((z) => z.app.url) ? 2 : p[0] === "stu" ? 1 : 0) - (q[1].every((z) => z.app.url) ? 2 : q[0] === "stu" ? 1 : 0)))) {   /* 학생(stu: 줄을 열어 저장값이 바뀜) · url 방식(로그아웃으로 바꿈)은 뒤로 */
    const urlMode = list.every((s) => s.app.url);   /* 입구 등 docs/app/<id>.html 이 아닌 쪽(app.url, 예 /index.html?srv=0): 로그아웃 상태로 열어 읽기만(눌러 가기 없음) */
    const o = urlMode ? { ok: true } : await B.open(app); if (!o || !o.ok) { list.forEach((s) => rows.push({ s, got: "화면 열기 실패", ok: false })); continue; }
    for (const s of list) {
      if (urlMode) { await B.send("Page.navigate", { url: B.base + "/index.html" }); await sleep(1200); await B.ev("localStorage.removeItem('hada-v3-app'); 1"); await B.send("Page.navigate", { url: B.base + s.app.url }); await sleep(2500); } else await B.ev("window.__reset().then(()=>window.__play(" + JSON.stringify(s.app.steps || []) + "))");
      let got = null; for (let tr = 0; tr < 8 && !got; tr++) { if (tr) await sleep(500); got = await READ(s); }   /* 눌러 간 뒤 요소가 늦게 그려지면 최대 3.5초 기다리며 다시 읽음 */

      if (!got) { rows.push({ s, got: "요소 못 찾음", ok: false }); continue; }
      const bad = Object.entries(s.expect).filter(([k, v]) => String(got[k]).replace(/px$/, "") !== String(v).replace(/px$/, "") && !(typeof v === "number" && Math.abs(parseFloat(got[k]) - v) <= 0.6));
      rows.push({ s, got: bad.map(([k, v]) => k + " 시트 " + v + " ↔ 앱 " + got[k]).join(" · ") || "같음", ok: !bad.length });
    }
  }
  B.close();
  const md = ["# 부품 시트 숫자 대조", "", "| 시트 | 항목 | 결과 |", "|-|-|-|", ...rows.map((r) => `| ${r.s.sheet} | ${r.s.id} | ${r.ok ? "같음" : r.got} |`)].join("\n");
  fs.writeFileSync(path.join(OUT, "spec-report.md"), md); console.log(`시트 항목 ${rows.length} · 어긋남 ${rows.filter((r) => !r.ok).length} → ${path.join(OUT, "spec-report.md")}`);
  process.exitCode = rows.some((r) => !r.ok) ? 1 : 0;
}

/* ───── Std 복사본 ↔ Screens (260211 총괄 요청) — 브라우저 없이, 생성기를 임시 폴더에 돌려 지금 파일과 비교 ───── */
/* 생성기를 동시에 돌림(261213 병합 속도: 54개를 한 줄로 돌리면 12~22초, 병합 한 번에 다섯 번) — 화면마다 출력 파일이 따로라 순서와 상관없음, 결과 줄 순서는 목록 그대로 */
async function stdRun(items, SC, tmp) {
  const res = new Array(items.length), N = Math.max(2, Math.min(8, os.cpus().length - 1)); let k = 0;
  const one = (i) => new Promise((done) => { const it = items[i], o = path.join(tmp, it.out + ".html"); let err = "";
    const c = cp.spawn("node", [path.join(__dirname, "std", it.gen + ".cjs"), ...it.args, SC, o], { stdio: ["ignore", "ignore", "pipe"] });
    c.stderr.on("data", (d) => { err += d; }); c.on("close", (status) => { res[i] = { status, stderr: err }; done(); }); c.on("error", (e) => { res[i] = { status: 1, stderr: String(e.message) }; done(); }); });
  await Promise.all(Array.from({ length: Math.min(N, items.length) }, async () => { while (k < items.length) await one(k++); }));
  return res;
}
async function std() {
  const items = require("./menus/load.cjs").gens(JSON.parse(fs.readFileSync(path.join(__dirname, "parts", "std-gens.json"), "utf8")).items);   // 중앙 + 메뉴 폴더 gens
  const P = path.join(__dirname, "..", "project"), tmp = T.dir("hada-std-"), SC = path.join(P, "Screens.dc.html"), rows = [];
  const RUN = await stdRun(items, SC, tmp);
  for (const [ix, it] of items.entries()) {
    const o = path.join(tmp, it.out + ".html"), cur = path.join(P, it.out + ".dc.html");
    const r = RUN[ix];
    if (r.status !== 0 || !fs.existsSync(o)) { rows.push({ it, st: "생성기 실패 " + ((r.stderr || "").split("\n")[0] || "").slice(0, 80), bad: true }); continue; }
    if (has("--write")) fs.copyFileSync(o, cur); // --std --write: 다시 만든 것으로 덮음(그 뒤 build-app 필요)
    if (!fs.existsSync(cur)) { rows.push({ it, st: "파일 없음", bad: true }); continue; }
    const a = fs.readFileSync(cur, "utf8").split("\n"), b = fs.readFileSync(o, "utf8").split("\n"), sb = new Set(b), sa = new Set(a);
    const na = a.filter((l) => !sb.has(l)).length, nb = b.filter((l) => !sa.has(l)).length;
    rows.push({ it, st: na || nb ? "어긋남 — 지금 파일에만 " + na + "줄 · 다시 만들면 새로 " + nb + "줄" : "같음", bad: !!(na || nb) });
  }
  for (const bf of ["std/plain-block.js", "menus/class/class-block.js"]) { try { if (!fs.existsSync(path.join(__dirname, bf))) continue; const dup = require("./dupkeys.cjs")(path.join(__dirname, bf)); if (dup.length) rows.push({ it: { out: bf }, st: "어긋남 — 같은 객체에 같은 키 두 번(뒤 것이 이김): " + dup.join(", "), bad: true }); } catch (e) { console.log("dupkeys 오류", e.message); } }   /* 중복 키 검사(dash-mixed 261211 strip 회귀) */
  { const SCt = fs.readFileSync(SC, "utf8"), core = ["menus/parts/core/02-markup.txt", "menus/parts/core/05-js.txt"].map((f) => fs.readFileSync(path.join(__dirname, f), "utf8")).join("\n"), W = [["표 끝 흰 덮개(오른쪽)", "linear-gradient(to left,#FFFFFF 30%,rgba(255,255,255,0))"], ["표 끝 흰 덮개(왼쪽)", "linear-gradient(to right,#FFFFFF 30%,rgba(255,255,255,0))"], ["덮개 폭 = 상자 안쪽 폭(offsetWidth 금지 — 스크롤마다 상자가 넓어짐)", "fw = (f.style.width = b.clientWidth + 'px')"], ["스크롤 자리 덮개(그림자)", "data-' + k + ']"], ["호버 칸 테두리 위로", "[data-colid]:hover{box-shadow:inset 0 0 0 1px #CFCCC5;z-index:1!important}"]];   /* 표 끝 흐림·호버 테두리 고정 검사(대표 261213 "성공한 상태 유지") — 고치려면 Screens 와 tools/menus/parts/core 둘 다, 규칙은 결과\공통틀표-규칙.md */
    for (const [nm, f] of W) { const ok = SCt.includes(f) && (/호버/.test(nm) ? true : core.includes(f)); if (!ok) rows.push({ it: { out: "Screens", gen: "표 고정 검사", args: [] }, st: "고정 항목 빠짐 — " + nm, bad: true }); } }
  /* 공용 머리 줄 부품(menus/parts/title-row.html) = 코어 02-markup의 ▼부품:title-row 구역 원본(rebuild가 복사, 261213 표 세션) — 따로 맞대지 않음 */
  const bad = rows.filter((r) => r.bad); const md = ["# Std 복사본 ↔ Screens 일치 검사", "", `대상 ${rows.length} · 어긋남 ${bad.length}`, "", "| 화면 파일 | 생성기 | 결과 |", "|-|-|-|", ...rows.map((r) => `| ${r.it.out}.dc.html | ${r.it.gen} ${r.it.args.join(" ")} | ${r.st} |`)].join("\n");
  fs.writeFileSync(path.join(OUT, "std-report.md"), md);
  console.log(`Std 대상 ${rows.length} · 어긋남 ${bad.length}` + (bad.length ? "\n" + bad.slice(0, 8).map((r) => "  " + r.it.out + ": " + r.st).join("\n") + (bad.length > 8 ? "\n  … 외 " + (bad.length - 8) : "") + "\n→ Screens를 고쳤으면 tools/std/mk*.cjs로 다시 만들고 build-app까지 (" + path.join(OUT, "std-report.md") + ")" : ""));
  process.exitCode = bad.length ? 1 : 0;
}

/* ───── --try <화면> --steps <json 또는 @파일>: 그 장면을 만들어 놓고 어떤 조각과 닮은 요소가 있는지 보임(수동 레시피 쓸 때) ───── */
async function tryScene() {
  const app = arg("--try"), s = arg("--steps", "[]"); const steps = JSON.parse(s.startsWith("@") ? fs.readFileSync(s.slice(1), "utf8") : s);
  const stored = loadStored(); const names = Object.keys(stored).filter((n) => !ONLY.length || ONLY.includes(n)); const sigs = {}; names.forEach((n) => (sigs[n] = stored[n].sig));
  const B = await startBrowser(); const o = await B.open(app); if (!o || !o.ok) { console.log("열기 실패", o); B.close(); return; }
  const r = await B.ev("window.__reset().then(()=>window.__play(" + JSON.stringify(steps) + "))"); console.log("장면:", r);
  const m = await B.ev("window.__match(" + JSON.stringify(sigs) + ")");
  console.log(Object.entries(m).sort((a, b) => b[1].score - a[1].score).map(([n, x]) => `${n} ${x.score} ${x.w}x${x.h} [${x.path.join(",")}]`).join("\n") || "닮은 것 없음");
  if (has("--eval")) console.log(await B.ev(fs.readFileSync(arg("--eval").replace(/^@/, ""), "utf8")));   // 장면을 만든 뒤 살펴볼 스크립트
  if (has("--adopt")) { // --adopt 이름,이름: 이 장면에서 찾은 요소를 그 조각의 레시피로 적음(눈으로 같은 자리라고 확인한 것만 · manual/ok → --save가 닮음 점수와 상관없이 덮음)
    const old = fs.existsSync(RECIPES) ? JSON.parse(fs.readFileSync(RECIPES, "utf8")) : { note: "", recipes: {} };
    for (const n of arg("--adopt").split(",").filter(Boolean)) { if (!m[n]) { console.log("못 찾음, 건너뜀:", n); continue; } old.recipes[n] = { app, steps, pick: m[n].path, score: m[n].score, size: m[n].w + "x" + m[n].h, manual: true, ok: true, demo: has("--demo") }; console.log("적음:", n, m[n].score); }
    fs.writeFileSync(RECIPES, JSON.stringify(old, null, 1)); }
  if (has("--shot")) { const s2 = await B.send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(arg("--shot"), Buffer.from(s2.result.data, "base64")); }
  B.close();
}

// --batch @파일: [{app, steps, adopt?:[이름..]}] 여러 장면을 차례로 만들어 닮은 조각(0.8 이상)을 보임. adopt에 적은 이름은 바로 레시피로 적음
async function tryBatch() {
  const list = JSON.parse(fs.readFileSync(arg("--batch").replace(/^@/, ""), "utf8")); const stored = loadStored();
  const names = Object.keys(stored).filter((n) => !ONLY.length || ONLY.includes(n)); const sigs = {}; names.forEach((n) => (sigs[n] = stored[n].sig));
  const old = JSON.parse(fs.readFileSync(RECIPES, "utf8")); const B = await startBrowser(); let cur = "";
  for (const sc of list) {
    if (sc.app !== cur) { const o = await B.open(sc.app); if (!o || !o.ok) { console.log("열기 실패", sc.app); continue; } cur = sc.app; }
    const r = await B.ev("window.__reset().then(()=>window.__play(" + JSON.stringify(sc.steps) + "))"); const m = await B.ev("window.__match(" + JSON.stringify(sigs) + ")");
    const top = Object.entries(m).filter(([n, x]) => x.score >= 0.8).sort((a, b) => b[1].score - a[1].score).map(([n, x]) => n + " " + x.score);
    console.log("## " + (sc.label || sc.app) + " (" + r + "): " + top.join(" · "));
    for (const [n, p] of Object.entries(sc.pick || {})) { // 닮은 요소가 안 잡힐 때(글자가 달라진 조각): 선택자로 직접 지정 {sel,has,k}
      const el = await B.ev("(()=>{const e=window.__byPath(" + JSON.stringify(p) + ");if(!e)return null;const r=e.getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height),t:(e.textContent||'').replace(/\\s+/g,' ').slice(0,50)}})()");
      if (!el) { console.log("   직접 지정 못 찾음:", n); continue; }
      old.recipes[n] = { app: sc.app, steps: sc.steps, pick: p, score: 0, size: el.w + "x" + el.h, manual: true, ok: true, demo: has("--demo") }; console.log("   직접 지정:", n, el.w + "x" + el.h, el.t); }
    for (const n of sc.adopt || []) { if (!m[n]) { console.log("   못 찾음:", n); continue; } old.recipes[n] = { app: sc.app, steps: sc.steps, pick: m[n].path, score: m[n].score, size: m[n].w + "x" + m[n].h, manual: true, ok: true, demo: has("--demo") }; console.log("   적음:", n, m[n].score); }
  }
  fs.writeFileSync(RECIPES, JSON.stringify(old, null, 1)); B.close();
}

if (has("--slots")) { const rs = require("child_process").spawnSync(process.execPath, [require("path").join(__dirname, "slots-check.cjs")].concat(process.argv.slice(2).filter((x) => x !== "--slots")), { stdio: "inherit" }); process.exit(rs.status == null ? 2 : rs.status); }   /* 보조창 슬롯(pv · btns · send) 명세 형식 검사 = tools/slots-check.cjs */
(async () => { try { if (has("--batch")) { await tryBatch(); process.exit(0); } if (has("--try")) { await tryScene(); process.exit(0); } if (has("--std")) { await std(); process.exit(process.exitCode || 0); } if (LEARN) await learn(); else if (SPECMODE) await spec(); else await check(); } catch (e) { console.error(e); process.exitCode = 2; } process.exit(process.exitCode || 0); })();
