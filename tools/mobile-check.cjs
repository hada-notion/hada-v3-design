// 모바일 층 시험(261213, 직접그린 분담표 18~20번): node tools/mobile-check.cjs [--keep] [--out <폴더>]
// regress.cjs · parts-check.cjs는 데스크톱 폭(1440~1600)만 돌아 모바일 층(tools/mobile.js, 679 이하)은 시험이 없었다 — 이 도구가 그 몫.
// 먼저 build-app이 돌아 있어야 한다(docs/index.html · docs/app). 폰 폭 390×844 · 날짜 고정(2026-12-10 17:30) · 예시 데이터(?demo=1).
// 잡는 것:
//   ① 엔진 이름 약속 — 모바일 어댑터(mobile.js 의 E)가 부르는 데스크톱 화면 메서드가 모두 있는지(이름이 바뀌면 모바일만 조용히 멈추던 곳)
//   ② 탭 5개(오늘·수업·학생·보강·메뉴)가 그려지는지 · "그리지 못했" 없음 · 가로 넘침 없음
//   ③ 출결 한 칸 찍기 → 저장 → 되돌리기 · 전원 출석 확인 창 열고 닫기 · 보강 배정 시트 열고 닫기 · 학생 상세 열기
//   ④ 입구(로그인 · 처음 설정)가 폰 폭에서 가로로 넘치지 않음(mobile.css 입구 규칙)
//   ⑤ 콘솔 오류 0
// 결과: 표준 출력 + <out>/mobile-check.json. 하나라도 걸리면 종료 1.
const fs = require("fs"), path = require("path"), http = require("http"), cp = require("child_process"), os = require("os");
const T = require("./tmpclean.cjs");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.resolve(arg("--docs", path.join(__dirname, "..", "docs")));   // --docs <폴더> = 다른 빌드와 비교할 때(예: 메인 폴더 docs)
const OUT = path.resolve(arg("--out", path.join(os.tmpdir(), "hada-mobile")));
const EDGE = require("./browser-path.cjs").need();   /* 브라우저 찾기 한 곳(browser-path.cjs — HADA_BROWSER · Windows · 리눅스, 261213) */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
if (!fs.existsSync(path.join(ROOT, "index.html"))) { console.error("docs/index.html 없음 — build-app 먼저"); process.exit(1); }
if (!EDGE) { console.error("Edge/Chrome 없음"); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });

// 모바일 어댑터(E)가 부르는 이름 — mobile.js 의 E 와 같이 고친다(공개 메서드 이름표가 생기면 그 표를 읽게 바꿀 것)
const NEED = {
  attck: ["attDay", "attData", "attCkSet", "rowKey", "setState"],
  makeupstd: ["rows", "rowKey", "setState"],
  stu: ["stuData", "rowKey", "attrText", "renderVals", "ENR", "stuEnrSt"],
  clsstd: ["ttL", "rows"],
  slogstd: ["rows"],
  snstd: ["rows", "rowKey"],
  dash: ["homeChecks"],
};
const SOFT = { attck: ["attSt", "OPTPAL"], makeupstd: ["COLS", "optChip"], stu: ["AT"], slogstd: ["PS|SPEC"] };   // 없으면 모바일이 빈 값으로 넘어가는 것(경고만)

const fails = [], warns = [], notes = [];
const fail = (m) => { fails.push(m); console.log("  ✗ " + m); };
const ok = (m) => { notes.push(m); console.log("  ✓ " + m); };

(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html"; const f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": /\.html$/.test(f) ? "text/html; charset=utf-8" : /\.js$/.test(f) ? "text/javascript" : /\.css$/.test(f) ? "text/css" : /\.json$/.test(f) ? "application/json" : /\.md$/.test(f) ? "text/plain; charset=utf-8" : "application/octet-stream" }); r.end(d); }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const base = "http://127.0.0.1:" + srv.address().port;
  const ud = T.dir("hada-mobile-edge-"), dport = 9200 + Math.floor(Math.random() * 700);
  const edge = T.proc(cp.spawn(EDGE, ["--headless=new", ...require("./browser-path.cjs").extraArgs(), "--disable-gpu", "--no-first-run", "--disable-backgrounding-occluded-windows", "--disable-renderer-backgrounding", "--disable-background-timer-throttling", "--user-data-dir=" + ud, "--remote-debugging-port=" + dport, "about:blank"], { stdio: "ignore" }));
  let tabs = []; for (let i = 0; i < 80; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${dport}/json`)).json(); if (tabs.find((x) => x.type === "page")) break; } catch (e) { } await sleep(250); }
  const ws = new WebSocket(tabs.find((x) => x.type === "page").webSocketDebuggerUrl); let id = 0; const wait = {};
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && wait[d.id]) { wait[d.id](d); delete wait[d.id]; } };
  await new Promise((r) => (ws.onopen = r));
  const send = (method, params = {}, ms = 60000) => new Promise((r) => { const i = ++id; const t = setTimeout(() => { delete wait[i]; r({ error: { message: "시간 초과 " + method } }); }, ms); wait[i] = (d) => { clearTimeout(t); r(d); }; ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr, ms) => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }, ms || 30000); if (r.error) return { __fail: r.error.message }; if (r.result.exceptionDetails) return { __fail: (r.result.exceptionDetails.exception || {}).description || r.result.exceptionDetails.text }; return r.result.result.value; };
  await send("Page.enable"); await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  // 모든 문서(입구 + 화면 iframe) 앞에: 날짜 고정 · 오류 모으기 · 막히는 창 막기. 로그인 상태는 top 문서에서만 넣음(IN=1일 때)
  const PRE = (inApp) => `(()=>{ const RD=Date, FIX=new RD('2026-12-10T17:30:00+09:00').getTime(), off=FIX-RD.now();
    window.Date=new Proxy(RD,{ construct(t,a){ return a.length?new RD(...a):new RD(RD.now()+off); }, apply(){ return new RD(RD.now()+off).toString(); }, get(t,k){ return k==='now'?()=>RD.now()+off:t[k]; } });
    const top0 = window.top===window; const E=(top0?window:window.top).__err||(window.__err=[]); if(top0) window.__err=E;
    addEventListener('error',e=>E.push(location.pathname.split('/').pop()+': '+String(e.message)+(e.lineno?' @'+e.lineno:'')));
    addEventListener('unhandledrejection',e=>E.push('promise: '+String(e.reason&&e.reason.message||e.reason)));
    const ce=console.error; console.error=function(){ E.push('console: '+[].map.call(arguments,String).join(' ').slice(0,300)); return ce.apply(console,arguments); };
    window.alert=()=>{}; window.confirm=()=>true; window.prompt=()=>null; window.print=()=>{}; window.open=()=>null;
    })();`;
  let preId = null;
  const load = async (inApp) => { if (preId) await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: preId }); preId = (await send("Page.addScriptToEvaluateOnNewDocument", { source: PRE(inApp) })).result.identifier;
    await send("Page.navigate", { url: base + "/index.html?demo=1" }); await sleep(2500);
    // 첫 열기에 체험 데이터(demo-seed)·데이터 초기화가 hada-v3* 저장을 비우므로, 로그인 상태는 그 뒤에 넣고 다시 연다
    { await ev(inApp ? `localStorage.setItem('hada-v3-app', JSON.stringify({user:'example@hada.test', name:'예시 관리자', br:0, lastBr:0})); sessionStorage.setItem('hada-v3-in','1'); 1` : `localStorage.removeItem('hada-v3-app'); sessionStorage.removeItem('hada-v3-in'); 1`); await send("Page.navigate", { url: base + "/index.html?demo=1" }); await sleep(2500); } };
  const H = String.raw`
    const sleep=ms=>new Promise(r=>setTimeout(r,ms));
    const vis=e=>!!e&&e.getBoundingClientRect().width>0&&!e.closest('[hidden]');
    const body=()=>document.getElementById('m-body');
    const ready=async(ms)=>{ for(let i=0;i<(ms||200);i++){ const b=body(); if(b&&!b.querySelector('.m-skel')&&b.innerHTML.trim()) return true; await sleep(100);} return false; };
    const tap=async el=>{ if(!el) return false; el.click(); await sleep(250); return true; };
    const over=()=>{ const v=document.getElementById('m-v'), d=document.documentElement; return Math.max(v?v.scrollWidth-v.clientWidth:0, d.scrollWidth-d.clientWidth); };`;

  // ── ⓪ 부품 규칙(대표 261213 "막히는 지점은 부품으로"): 모바일 마크업은 모바일 부품(tools/app/mobile-parts.js MP)에만 — mobile.js에는 이름표(c-l-a-s-s)·style 붙은 태그를 쓰지 않음
  console.log("모바일 층 (390×844, 2026-12-10 17:30, ?demo=1)");
  require("./mobile-rules.cjs")(ok, fail);   // ⓪ 글 규칙(마크업 MP로만 · 색 값 사본 · style 글 0 · 엔진은 E로만) — 읽기만 하는 정적 검사
  { const r = cp.spawnSync(process.execPath, [path.join(__dirname, "mobile-rules.cjs"), "--self"], { encoding: "utf8", env: Object.assign({}, process.env, { NODE_OPTIONS: ((process.env.NODE_OPTIONS || "") + " --require " + path.join(__dirname, "parts/values/inject-hook.cjs")).trim() }) }), last = String(r.stdout || "").trim().split("\n").pop();   // 시험의 시험(어긴 줄을 실제로 잡는지) — 원본이 ⟦값:…⟧이라 rebuild처럼 이름표 풀이(inject-hook)를 걸고 띄움(261221)
    if (r.status !== 0) fail("글 규칙 시험의 시험: " + last); else ok(last); }
  { const r = cp.spawnSync(process.execPath, [path.join(__dirname, "engine-api-check.cjs")], { encoding: "utf8" }), out = (String(r.stdout || "") + String(r.stderr || "")).trim();   // 표 세션의 엔진 이름표 검사(이름표 이름이 엔진에 있는가)
    if (r.status !== 0) fail("엔진 이름표 검사: " + out.split("\n").slice(0, 3).join(" | ")); else ok(out.split("\n").pop()); }
  await load(true);
  const shown = await ev(`(async()=>{ ${H} for(let i=0;i<100;i++){ const m=document.getElementById('m'); if(m&&!m.hidden) break; await sleep(100);} return { why: document.getElementById('m').hidden ? { app: localStorage.getItem('hada-v3-app'), inK: sessionStorage.getItem('hada-v3-in'), srv: !!window.hadaSrv, gateText: (document.getElementById('gate')||{}).textContent.slice(0,120), w: innerWidth } : null, m: !document.getElementById('m').hidden, gate: !!document.getElementById('gate')&&document.getElementById('gate').hidden, ready: await ready(300) }; })()`, 60000);
  if (!shown || shown.__fail || !shown.m) { fail("모바일 층이 안 켜짐 " + JSON.stringify(shown)); }
  else ok("모바일 층 켜짐 · 입구 지남 · 오늘 화면 그려짐=" + shown.ready);

  // ① 엔진 이름 약속
  const api = await ev(`(async()=>{ const NEED=${JSON.stringify(NEED)}, SOFT=${JSON.stringify(SOFT)}, out={miss:[],soft:[],notLoaded:[]};
    const get=id=>{ const f=document.getElementById('f-'+id); if(!f) return null; if(!f.getAttribute('src')&&f.dataset.src) f.setAttribute('src',f.dataset.src); try{ const w=f.contentWindow; if(!w||w.document.readyState!=='complete') return null; return w.Function('return typeof comp!=="undefined"?comp:null')(); }catch(e){ return null; } };
    for(const id of Object.keys(NEED)){ let c=null; for(let i=0;i<150&&!(c=get(id));i++) await new Promise(r=>setTimeout(r,100)); if(!c){ out.notLoaded.push(id); continue; }
      NEED[id].forEach(n=>{ if(typeof c[n]!=='function') out.miss.push(id+'.'+n); });
      (SOFT[id]||[]).forEach(n=>{ if(!n.split('|').some(x=>typeof c[x]==='function')) out.soft.push(id+'.'+n); });
      if(id==='stu'){ try{ const v=c.renderVals(); if(!Array.isArray(v.bellList)) out.miss.push('stu.renderVals().bellList'); if(typeof v.bellRead!=='function') out.miss.push('stu.renderVals().bellRead'); }catch(e){ out.miss.push('stu.renderVals() 오류 '+e.message); } }
      if(id==='attck'){ try{ const T=c.attDay(0), R=c.attData(); if(!Array.isArray(R)) out.miss.push('attck.attData() 배열 아님'); else if(R[0]&&!['date','lesson','s','e','name','att','k0'].every(k=>k in R[0])) out.miss.push('attck.attData() 줄 칸 바뀜: '+Object.keys(R[0]).join(',')); if(typeof T!=='string') out.miss.push('attck.attDay(0) 글 아님'); }catch(e){ out.miss.push('attck 오류 '+e.message); } }
    } return out; })()`, 90000);
  if (api.__fail) fail("엔진 이름 검사 실패 " + api.__fail);
  else { if (api.notLoaded.length) fail("화면을 못 불러옴: " + api.notLoaded.join(", "));
    if (api.miss.length) fail("모바일이 부르는 엔진 이름이 없음: " + api.miss.join(", ")); else ok("엔진 이름 약속 " + Object.values(NEED).flat().length + "개 모두 있음");
    if (api.soft.length) { warns.push("선택 이름 없음(빈 값으로 넘어감): " + api.soft.join(", ")); console.log("  ! " + warns[warns.length - 1]); } }

  // ② 탭 5개
  const tabsR = await ev(`(async()=>{ ${H} const out=[]; for(const t of ['today','cls','stu','mk','menu']){ await tap(document.querySelector('.m-tab button[data-v="'+t+'"]')); const r=await ready(200);
      const b=body(); out.push({ t, ready:r, title:(document.querySelector('.m-head h1')||{}).textContent||'', rows:b?b.querySelectorAll('.m-row').length:0, err:!!(b&&/그리지 못했/.test(b.textContent)), over:over() }); } return out; })()`, 120000);
  // --dump: 탭마다 보이는 모양(요소마다 계산된 색·크기·여백 + 제 글)을 out/dump.json에 — 부품 교체 앞뒤 빌드를 비교할 때(--docs 로 옛 빌드). 마크업이 달라도 모양이 같으면 같게 나옴
  if (process.argv.includes("--dump")) { const dump = await ev(`(async()=>{ ${H}
      const K=['backgroundColor','color','fontSize','fontWeight','height','width','paddingTop','paddingRight','paddingBottom','paddingLeft','marginTop','marginBottom','borderTopWidth','borderTopColor','borderLeftWidth','borderRadius','opacity','gap','whiteSpace','fontVariantNumeric','position'];
      const sig=()=>[...document.getElementById('m-v').querySelectorAll('*')].filter(e=>!e.closest('svg')||e.tagName==='svg').map(e=>{ const s=getComputedStyle(e), t=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join('').slice(0,24); return e.tagName.toLowerCase()+' '+K.map(k=>s[k]).join('|')+(t?' «'+t+'»':''); });
      const o={}; for(const t of ['today','cls','stu','mk','menu']){ await tap(document.querySelector('.m-tab button[data-v="'+t+'"]')); await ready(); o[t]=sig(); }
      await tap(document.querySelector('.m-tab button[data-v="cls"]')); await ready(); const r=body().querySelector('.m-row[data-a="lesson"]'); if(r){ await tap(r); await ready(); o.att=sig(); await tap(document.querySelector('[data-a="back"]')); await ready(); }
      await tap(document.querySelector('.m-tab button[data-v="today"]')); await ready(); return o; })()`, 120000); fs.writeFileSync(path.join(OUT, "dump.json"), JSON.stringify(dump, null, 1)); }
  // --shot: 폭 375(작은 폰)에서 오늘 · 출결 화면을 out/m375-*.png 로(눈 확인용)
  if (process.argv.includes("--shot")) { await send("Emulation.setDeviceMetricsOverride", { width: 375, height: 812, deviceScaleFactor: 2, mobile: true }); await sleep(600);
    const snap = async (name) => { const r = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(OUT, "m375-" + name + ".png"), Buffer.from(r.result.data, "base64")); };
    await ev(`(async()=>{ ${H} await tap(document.querySelector('.m-tab button[data-v="today"]')); await ready(); return 1; })()`, 30000); await snap("today");
    await ev(`(async()=>{ ${H} await tap(document.querySelector('.m-tab button[data-v="cls"]')); await ready(); await tap(body().querySelector('.m-row[data-a="lesson"]')); await ready(); return 1; })()`, 30000); await snap("att");
    await ev(`(async()=>{ ${H} await tap(document.querySelector('[data-a="back"]')); await ready(); return 1; })()`, 30000); await snap("cls");
    // 다른 날(다음 날 · 수업 표 기록) 목록과 그 기록 상세
    await ev(`(async()=>{ ${H} await tap(document.querySelector('.m-pna[data-a="dy"][data-v="1"]')); await ready(); return 1; })()`, 30000); await snap("cls-next");
    await ev(`(async()=>{ ${H} await tap(body().querySelector('.m-row[data-a="lsn"]')); await ready(); return 1; })()`, 30000); await snap("lsn");
    await ev(`(async()=>{ ${H} await tap(document.querySelector('[data-a="back"]')); await ready(); await tap(document.querySelector('.m-pnd')); await ready(); await tap(document.querySelector('.m-tab button[data-v="today"]')); await ready(); return 1; })()`, 30000);
    await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true }); await sleep(400); }
  if (tabsR.__fail) fail("탭 시험 실패 " + tabsR.__fail);
  else tabsR.forEach((r) => { if (!r.ready || r.err) fail("탭 " + r.t + " 안 그려짐"); else if (r.over > 1) fail("탭 " + r.t + " 가로 넘침 " + r.over + "px"); else ok("탭 " + r.t + " '" + r.title + "' 줄 " + r.rows); });
  const rowsOf = (t) => ((tabsR.find && tabsR.find((r) => r.t === t)) || {}).rows || 0;
  if (rowsOf("stu") === 0) fail("학생 탭에 줄이 없음(예시 데이터)");

  // ③ 출결 찍기 → 되돌리기 · 전원 출석 확인 창 · 보강 시트 · 학생 상세
  const att = await ev(`(async()=>{ ${H} await tap(document.querySelector('.m-tab button[data-v="cls"]')); await ready();
      const L=[...body().querySelectorAll('.m-row[data-a="lesson"]')]; if(!L.length) return {skip:'오늘 수업 없음'};
      let res={lessons:L.length};
      for(let i0=0;i0<L.length;i0++){ const row=body().querySelectorAll('.m-row[data-a="lesson"]')[i0]; if(!row) break; await tap(row); await ready();   /* 뒤로 가면 목록이 다시 그려져 처음 잡은 줄은 죽은 요소 — 차례마다 다시 찾음 */
        const btn=[...document.querySelectorAll('.m-seg button[data-a="mark"]')].find(b=>!b.disabled&&b.getAttribute('aria-pressed')==='false'&&b.dataset.v==='A');
        if(!btn){ await tap(document.querySelector('[data-a="back"]')); await ready(); continue; }
        const li=btn.dataset.li, si=btn.dataset.si, sel='.m-seg button[data-a="mark"][data-li="'+li+'"][data-si="'+si+'"][data-v="A"]';
        await tap(btn); await sleep(200);
        res.marked=(document.querySelector(sel)||{}).getAttribute&&document.querySelector(sel).getAttribute('aria-pressed');
        { const b=document.querySelector(sel), tk=document.getElementById('m-tok'), pt=document.getElementById('m-parts'); res.tok=!!(tk&&tk.textContent.length>100); res.parts=!!(pt&&/\\.ck-seg\\{/.test(pt.textContent)); res.markBg=b?getComputedStyle(b).backgroundColor:''; }
        const toast=document.getElementById('m-toast'); res.toast=!toast.hidden?toast.textContent:'';
        await tap(toast.querySelector('[data-a="undo"]')); await sleep(250);
        res.undone=document.querySelector(sel)&&document.querySelector(sel).getAttribute('aria-pressed');
        await tap(document.querySelector('[data-a="back"]')); await ready(); break; }
      // 전원 출석 확인 창: 아직 안 찍은 학생이 있는 수업을 찾아 열고 [닫기](아무것도 바꾸지 않음)
      for(let i=0;i<L.length;i++){ await tap(body().querySelectorAll('.m-row[data-a="lesson"]')[i]); await ready();
        const all=document.querySelector('[data-a="allA"]:not([disabled])');
        if(all){ await tap(all); const dl=document.getElementById('m-dlg'); res.dlg=!dl.hidden&&!!dl.querySelector('[role="alertdialog"]'); res.dlgBtns=[...dl.querySelectorAll('.m-btn')].map(b=>b.textContent);
          { const bx=dl.querySelector('.m-dl'), cs=bx&&getComputedStyle(bx), tc=bx&&bx.querySelector('b')&&getComputedStyle(bx.querySelector('b')); res.dlgShape=cs?[cs.paddingTop,cs.borderTopLeftRadius,cs.display,tc.fontSize].join(' '):''; }
          await tap([...dl.querySelectorAll('.m-btn')].find(b=>b.textContent==='닫기')); res.dlgClosed=dl.hidden; }
        await tap(document.querySelector('[data-a="back"]')); await ready(); if(all) break; }
      return res; })()`, 120000);
  if (att.__fail) fail("출결 시험 실패 " + att.__fail);
  else if (att.skip) { warns.push("출결: " + att.skip); console.log("  ! 출결: " + att.skip); }
  else { if (att.marked !== "true") fail("출결 찍기 안 됨 " + JSON.stringify(att)); else if (att.undone !== "false") fail("출결 되돌리기 안 됨 " + JSON.stringify(att)); else ok("출결 찍기 · 알림 '" + (att.toast || "").replace(/되돌리기$/, "") + "' · 되돌리기");
    if (!att.tok || !att.parts) fail("색 토큰(#m-tok) · 공용 부품 모양(#m-parts) 안 실림 " + JSON.stringify({ tok: att.tok, parts: att.parts }));
    else if (!att.markBg || /rgba\(0, 0, 0, 0\)|rgb\(255, 255, 255\)/.test(att.markBg)) fail("고른 출결 단추에 색 토큰이 안 먹음 " + att.markBg); else ok("색 토큰(엔진 팔레트) · 공용 체크 부품 모양 실림 — 고른 출석 " + att.markBg);
    if (att.dlg === undefined) { warns.push("오늘 수업마다 모두 찍혀 있어(전원 출석 단추 꺼짐) 확인 창은 못 봄"); console.log("  ! " + warns[warns.length - 1]); }
    else if (!att.dlg || !att.dlgClosed) fail("전원 출석 확인 창 " + JSON.stringify(att)); else ok("전원 출석 확인 창 열고 닫기 [" + att.dlgBtns.join(" | ") + "]");
    if (att.dlg !== undefined) { const VV = require("./parts/values/values.json"), DS = VV.간격["간격-틀"] + "px " + VV.모서리["모서리-큰"] + "px flex 16px";   /* 확인창 부품 = 값 규칙(상자 간격-틀 · 둥글기 모서리-큰, 261221) — 값 표에서 읽어 기대값이 낡지 않게 */ if (att.dlgShape !== DS) fail("확인 창 모양이 확인창 부품(confirm-box)에서 안 실림: " + att.dlgShape + " (기대 " + DS + ")"); else ok("확인 창 모양 = 확인창 부품(" + DS + ")"); } }

  const mk = await ev(`(async()=>{ ${H} await tap(document.querySelector('.m-tab button[data-v="mk"]')); await ready();
      const b=body().querySelector('[data-a="mkB"]'); if(!b) return {skip:'배정 전 보강 없음'}; await tap(b); await sleep(400);
      const sh=document.getElementById('m-sheet'), open=!sh.hidden&&!!sh.querySelector('.m-sh[role="dialog"]'), title=(sh.querySelector('.m-shh b')||{}).textContent||'', days=sh.querySelectorAll('[data-a="day"]').length;
      /* 기간 넘김 머리(공용 period-nav 모양): 기간 글 모양 · 다음 주 · 이번 주 */
      const pnt=sh.querySelector('.m-pnt'), cs=pnt&&getComputedStyle(pnt), pn={ t0: pnt&&pnt.textContent, shape: cs?[cs.fontSize,cs.fontWeight].join(' '):'' };
      if(pnt){ const d0=(sh.querySelector('[data-a="day"]')||{}).dataset||{}; const v0=d0.v; await tap(sh.querySelector('.m-pna[data-v="7"]')); await sleep(150); pn.t1=sh.querySelector('.m-pnt').textContent; pn.moved=((sh.querySelector('[data-a="day"]')||{}).dataset||{}).v!==v0;
        await tap(sh.querySelector('.m-pnd')); await sleep(150); pn.back=sh.querySelector('.m-pnt').textContent===pn.t0; }
      await tap(sh.querySelector('.m-shh [data-a="shx"]')); await sleep(200); return { open, title, days, pn, closed: sh.hidden, over: over() }; })()`, 60000);
  if (mk.__fail) fail("보강 시트 시험 실패 " + mk.__fail);
  else if (mk.skip) { warns.push("보강: " + mk.skip); console.log("  ! 보강: " + mk.skip); }
  else if (!mk.open || !mk.closed || mk.days !== 7) fail("보강 배정 시트 " + JSON.stringify(mk)); else ok("보강 배정 시트 '" + mk.title + "' 날짜 7칸 · 닫기");
  if (mk.pn) { if (mk.pn.shape !== "16px 700" || !mk.pn.moved || !mk.pn.back) fail("기간 넘김 머리(period-nav 모양 · 다음 주 · 이번 주) " + JSON.stringify(mk.pn)); else ok("기간 넘김 머리 = 공용 period-nav 모양(16px 700) · '" + mk.pn.t0 + "' → '" + mk.pn.t1 + "' → 이번 주"); }

  /* 메뉴 › 시작하기 입구 칸(PC 전용)의 안내 경로 = PC 레일의 실제 자리(base-links LINKS) · 합니다체 */
  { const B = require("./base-links.cjs"), WANT = B.LINKS["클래스"];
    const mn = await ev(`(async()=>{ ${H} await tap(document.querySelector('.m-tab button[data-v="menu"]')); await ready();
      const r=body().querySelector('.m-row[data-a="mn"][data-v="${B.GROUP}/클래스"]'); if(!r) return {skip:'입구 칸 없음'}; await tap(r); await sleep(250);
      const sh=document.getElementById('m-sheet'), t=sh.hidden?'':sh.textContent; await tap(sh.querySelector('.m-shh [data-a="shx"]')); await sleep(200);
      const lib=[...body().querySelectorAll('.m-row[data-a="mn"]')].map(x=>x.dataset.v).filter(v=>v.indexOf('라이브러리/')===0).map(v=>v.split('/')[1]);
      await tap(document.querySelector('.m-tab button[data-v="today"]')); await ready(); return { t, closed: sh.hidden, lib }; })()`, 60000);
    const want = "‘" + WANT[0] + " › " + WANT[1] + "’";
    if (mn.__fail) fail("메뉴 입구 안내 시험 실패 " + mn.__fail);
    else if (mn.skip) fail("메뉴 입구 안내: " + mn.skip);
    else if (!mn.t.includes(want + "는 ") || mn.t.includes(B.GROUP + " ›") || /요\./.test(mn.t) || !mn.closed) fail("메뉴 입구 안내(실제 경로 " + want + " · 조사 '는' · 합니다체) " + JSON.stringify(mn));
    else ok("메뉴 " + B.GROUP + " › 클래스 → PC 안내 '" + want + "는' · 합니다체");
    /* 메뉴 숨김 · 순서 = PC 레일(p21-menu.json hide · ord, 시험은 따로 계산해 맞춰 봄) — 라이브러리 묶음 */
    if (!mn.__fail && !mn.skip) { const it = require("./parts/p21-menu.json").menu.find(([g]) => g === "라이브러리")[1];
      const exp = it.map((x, j) => ({ n: x[0], o: x[2] || {}, j })).filter((x) => !x.o.hide).sort((a, b) => ((a.o.ord != null ? a.o.ord : a.j) - (b.o.ord != null ? b.o.ord : b.j)) || a.j - b.j).map((x) => x.n);
      if (JSON.stringify(mn.lib) !== JSON.stringify(exp)) fail("메뉴 라이브러리 숨김 · 순서가 PC 레일과 다름 " + JSON.stringify({ mobile: mn.lib, pc: exp })); else ok("메뉴 라이브러리 = PC 레일 숨김 · 순서(" + exp.join(" · ") + ")"); } }

  /* 수업 탭 날 넘김(공용 period-nav 꼴): 다음 날로 가면 제목이 바뀌고, 수업이 있는 다른 날의 출결 상세까지 열리고, 오늘로 돌아옴 */
  { const dy = await ev(`(async()=>{ ${H} await tap(document.querySelector('.m-tab button[data-v="cls"]')); await ready();
      const T=()=>(document.querySelector('.m-pnt')||{}).textContent||''; const t0=T(), shape=(()=>{ const e=document.querySelector('.m-pnt'); if(!e) return ''; const s=getComputedStyle(e); return s.fontSize+' '+s.fontWeight; })(); if(!t0) return {skip:'날 넘김 없음'};
      let opened=null, t1='';
      for(let i=1;i<=14&&!opened;i++){ await tap(document.querySelector('.m-pna[data-a="dy"][data-v="1"]')); await ready(); if(i===1) t1=T(); const r=body().querySelector('.m-row[data-a="lesson"]:not([disabled]),.m-row[data-a="lsn"]');
        if(r){ const day=T(); await tap(r); await ready(); opened={ day, title:(document.querySelector('.m-head h1')||{}).textContent||'', pills:body().querySelectorAll('[data-a="mark"],.ck-pill').length }; await tap(document.querySelector('[data-a="back"]')); await ready(); } }
      await tap(document.querySelector('.m-pnd')); await ready(); const back=T()===t0; await tap(document.querySelector('.m-tab button[data-v="today"]')); await ready(); return { t0, t1, shape, opened, back, over: over() }; })()`, 120000);
    if (dy.__fail) fail("수업 날 넘김 시험 실패 " + dy.__fail);
    else if (dy.skip) fail("수업 날 넘김: " + dy.skip);
    else if (dy.t1 === dy.t0 || !dy.back || dy.shape !== "16px 700" || dy.over > 1) fail("수업 날 넘김(다음 날 · 오늘 · 모양) " + JSON.stringify(dy));
    else if (!dy.opened || !dy.opened.title) { warns.push("수업 날 넘김: 14일 안에 다른 날 수업 없음"); console.log("  ! 14일 안 다른 날 수업 없음"); }
    else ok("수업 날 넘김 '" + dy.t0 + "' → '" + dy.t1 + "' · 다른 날(" + dy.opened.day + ") 수업 '" + dy.opened.title + "' 출결 열림 · 오늘로 돌아옴"); }

  /* 주소로 열기: 폰에 없는 메뉴 주소(#/라이브러리/교재)로 열면 오늘이 아니라 PC 안내 시트 */
  { await send("Page.navigate", { url: base + "/index.html?demo=1#/" + encodeURIComponent("라이브러리") + "/" + encodeURIComponent("교재") }); await sleep(3000);
    const hs = await ev(`(async()=>{ ${H} await ready(); await sleep(400); const sh=document.getElementById('m-sheet'); const t=sh.hidden?'':sh.textContent; if(!sh.hidden) await tap(sh.querySelector('.m-shh [data-a="shx"]')); return { t, hash: location.hash }; })()`, 60000);
    if (hs.__fail) fail("주소로 열기 시험 실패 " + hs.__fail);
    else if (!hs.t.includes("‘라이브러리 › 교재’")) fail("주소 #/라이브러리/교재 → PC 안내 시트 " + JSON.stringify(hs));
    else ok("주소 바꿔 넣기 #/라이브러리/교재 → PC 안내 시트 ‘라이브러리 › 교재’");
    await send("Page.reload", {}); await sleep(3500);   // 처음 열기(그 주소로 새로 엶)
    const hr = await ev(`(async()=>{ ${H} await ready(); await sleep(400); const sh=document.getElementById('m-sheet'); const t=sh.hidden?'':sh.textContent; if(!sh.hidden) await tap(sh.querySelector('.m-shh [data-a="shx"]')); return { t, hash: location.hash }; })()`, 60000);
    if (hr.__fail || !hr.t.includes("‘라이브러리 › 교재’")) fail("주소로 처음 열기 #/라이브러리/교재 → PC 안내 시트 " + JSON.stringify(hr)); else ok("주소로 처음 열기 #/라이브러리/교재 → PC 안내 시트");
    await send("Page.navigate", { url: base + "/index.html?demo=1" }); await sleep(3000);
    const h2 = await ev(`(async()=>{ ${H} await ready(); await sleep(400); return { open: !document.getElementById('m-sheet').hidden }; })()`, 60000);
    if (h2.__fail || h2.open) fail("주소 없이 열면 시트가 뜨면 안 됨 " + JSON.stringify(h2)); else ok("주소 없이 열면 시트 없음(첫 화면 그대로)"); }

  const sd = await ev(`(async()=>{ ${H} await tap(document.querySelector('.m-tab button[data-v="stu"]')); await ready();
      const r=body().querySelector('.m-row[data-a="stu"]'); if(!r) return {skip:'학생 없음'}; const nm=(r.querySelector('.m-n')||{}).textContent; await tap(r); await ready();
      const t=(document.querySelector('.m-head h1')||{}).textContent, tabs=document.querySelectorAll('.m-segt [data-a="dtab"]').length; const seen=[];
      for(const i of [1,2,0]){ await tap(document.querySelector('.m-segt [data-a="dtab"][data-v="'+i+'"]')); await ready(); seen.push(!/그리지 못했/.test(body().textContent)); }
      await tap(document.querySelector('[data-a="back"]')); return { nm, t, tabs, seen, over: over() }; })()`, 60000);
  if (sd.__fail) fail("학생 상세 시험 실패 " + sd.__fail);
  else if (sd.skip) fail("학생 상세: " + sd.skip);
  else if (sd.nm !== sd.t || sd.tabs !== 3 || sd.seen.includes(false)) fail("학생 상세 " + JSON.stringify(sd)); else ok("학생 상세 '" + sd.t + "' 정보 · 출결 · 학습 탭");

  const err1 = await ev("(window.__err||[]).slice(0,20)");

  // ④ 입구(로그인 · 처음 설정)
  await load(false);
  const gate = await ev(`(async()=>{ ${H} for(let i=0;i<50;i++){ const g=document.getElementById('gate'); if(g&&!g.hidden&&g.innerHTML) break; await sleep(100);} const g=document.getElementById('gate');
      const res={ login:{ on: !!g&&!g.hidden, over: over(), m: !document.getElementById('m').hidden } };
      const s=g.querySelector('[data-g="setup"]'); if(s){ s.click(); await sleep(400); const col=g.querySelector('.g-tall>.g-col'); res.setup={ on: !!col, w: col?Math.round(col.getBoundingClientRect().width):0, over: over() }; }
      return res; })()`, 30000);
  if (gate.__fail) fail("입구 시험 실패 " + gate.__fail);
  else { const l = gate.login; if (!l.on) fail("입구가 안 보임"); else if (l.m) fail("입구 위에 모바일 층이 켜짐"); else if (l.over > 1) fail("로그인 가로 넘침 " + l.over + "px"); else ok("로그인 입구 넘침 없음");
    if (!gate.setup) { warns.push("처음 설정 링크([data-g=setup])를 못 찾아 처음 설정 칸은 못 봄"); console.log("  ! " + warns[warns.length - 1]); }
    else if (!gate.setup.on) fail("처음 설정 칸(.g-tall>.g-col)을 못 찾음 — mobile.css 입구 규칙이 안 걸림");
    else if (gate.setup.w > 390 - 32 || gate.setup.over > 1) fail("처음 설정 칸 폭 " + gate.setup.w + "px · 넘침 " + gate.setup.over + "px"); else ok("처음 설정 칸 폭 " + gate.setup.w + "px(폰 폭 − 32) · 넘침 없음"); }
  const err2 = await ev("(window.__err||[]).slice(0,20)");

  // ⑤ 콘솔 오류
  const errs = [].concat(Array.isArray(err1) ? err1 : [], Array.isArray(err2) ? err2 : []);
  if (errs.length) fail("콘솔 오류 " + errs.length + "개: " + errs.slice(0, 5).join(" / ")); else ok("콘솔 오류 0");

  fs.writeFileSync(path.join(OUT, "mobile-check.json"), JSON.stringify({ fails, warns, notes, api, tabs: tabsR, att, mk, sd, gate }, null, 1));
  console.log("\n" + (fails.length ? "문제 " + fails.length + "개" : "문제 0") + (warns.length ? " · 못 본 것 " + warns.length + "개" : "") + " → " + path.join(OUT, "mobile-check.json"));
  // 끝정리: 띄운 Edge를 스스로 닫고(Browser.close → 끝날 때까지 기다림) 임시 폴더 hada-mobile-edge-*를 지운 뒤 끝냄 — Edge가 폴더를 잡고 있는 동안 지우면 남던 것(--keep 이면 남김)
  await send("Browser.close", {}, 5000); try { ws.close(); srv.close(); } catch (e) { }
  await new Promise((r) => { if (edge.exitCode != null) return r(); edge.once("exit", r); setTimeout(r, 8000); });
  T.sweep();
  if (!process.argv.includes("--keep")) { for (let i = 0; i < 40 && fs.existsSync(ud); i++) { try { fs.rmSync(ud, { recursive: true, force: true }); } catch (e) { await sleep(250); } }
    if (fs.existsSync(ud)) console.log("  ! 임시 폴더를 못 지움: " + ud); }
  process.exit(fails.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
