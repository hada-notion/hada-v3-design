// node tools/add-busy-check.cjs [캡처 폴더] — 추가 중 버튼(대표 261208): 새 줄을 열면 [+ X 추가]가 "X 추가 중"으로 막히고, 누르거나 N을 누르면 메뉴 대신 보조창 [저장]이 깜빡이고, 취소하면 돌아옴 — 학생(저장 전 새 줄이 있는 표). 클래스 · 상담 · 할 일은 누르면 바로 줄이 생겨 막지 않음(버튼 그대로인지만 봄)
const fs = require("fs"), path = require("path"), http = require("http"), cp = require("child_process"), os = require("os");
const ROOT = path.join(__dirname, "..", "docs"), OUT = path.resolve(process.argv[2] || path.join(os.tmpdir(), "add-busy-check"));
const EDGE = require("./browser-path.cjs").need();   /* 브라우저 찾기 한 곳(browser-path.cjs — HADA_BROWSER · Windows · 리눅스, 261213) */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms * 2)); fs.mkdirSync(OUT, { recursive: true });
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json" };
(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html"; const f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); } fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); r.end(d); }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const base = "http://127.0.0.1:" + srv.address().port;
  const ud = fs.mkdtempSync(path.join(os.tmpdir(), "ab-edge-")), dport = 9200 + Math.floor(Math.random() * 700);
  const br = cp.spawn(EDGE, ["--headless=new", ...require("./browser-path.cjs").extraArgs(), "--disable-gpu", "--no-first-run", "--remote-debugging-port=" + dport, "--user-data-dir=" + ud, "--window-size=1600,1000", "about:blank"], { stdio: "ignore" });
  let tabs = []; for (let i = 0; i < 80; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${dport}/json`)).json(); if (tabs.find((x) => x.type === "page")) break; } catch (e) { } await sleep(200); }
  const ws = new WebSocket(tabs.find((x) => x.type === "page").webSocketDebuggerUrl); let id = 0; const wait = {}, errs = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && wait[d.id]) { wait[d.id](d); delete wait[d.id]; } else if (d.method === "Runtime.exceptionThrown") errs.push("예외: " + ((d.params.exceptionDetails.exception || {}).description || d.params.exceptionDetails.text)); else if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") errs.push("console.error: " + d.params.args.map((a) => a.value || a.description || "").join(" ").slice(0, 200)); };
  await new Promise((r) => (ws.onopen = r));
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; wait[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Page.enable"); await send("Runtime.enable"); await send("Emulation.setFocusEmulationEnabled", { enabled: true }); await send("Page.bringToFront");
  const ev = async (expr) => { for (let t = 0; ; t++) { try { return await ev0(expr); } catch (e) { if (t >= 6 || !/dispatchEvent|요소 없음|null|undefined/.test(String(e.message))) throw e; await sleep(500); } } };
  const ev0 = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result && r.result.exceptionDetails) throw new Error("평가 오류: " + JSON.stringify(r.result.exceptionDetails.exception || r.result.exceptionDetails.text).slice(0, 300)); return r.result && r.result.result ? r.result.result.value : undefined; };
  const shot = async (name) => { const s = await send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(path.join(OUT, name), Buffer.from(s.result.data, "base64")); };
  const res = []; const ok = (name, cond, note) => { res.push([name, !!cond, note || ""]); console.log((cond ? "통과 " : "실패 ") + name + (note ? " — " + note : "")); };
  /* 시작 화면(학생 메뉴가 신규문의 · 재원생 …으로 쪼개진 뒤엔 "처음 화면 = 추가되는 표"가 아님): regress.cjs와 같은 길 — 데이터 표지를 먼저 넣고(안 넣으면 저장이 비워짐) 화면을 연 뒤, 같이 쓰는 화면(stu · clsstd …)은 껍데기가 메뉴를 열 때 보내는 goto 메시지로 [rs, ss] 메뉴를 엶 */
  const SRC0 = fs.readFileSync(path.join(ROOT, "app", "stu.html"), "utf8"), DMARK = SRC0.match(/M='hada-v3-data',V='([^']+)'/)[1];
  const go = async (scr, rs, ss, tab) => { const pre = (await send("Page.addScriptToEvaluateOnNewDocument", { source: `try{ localStorage.setItem('hada-v3-data','${DMARK}'); }catch(e){}` })).result.identifier; await send("Page.navigate", { url: base + "/app/" + scr + ".html" }); await sleep(1200); for (let i = 0; i < 60 && !(await ev("document.body && document.body.innerText.length > 300")); i++) await sleep(100); await sleep(800); await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: pre });
    if (typeof rs === "number") { const m = await ev(`(async () => { const get = () => { try { return eval('comp'); } catch (e) { return null; } }; let c = get(); for (let i = 0; i < 100 && !(c && c.state); i++) { await new Promise((r) => setTimeout(r, 100)); c = get(); } if (!c) return 'comp 없음(10초)'; if (c.state.rs === ${rs} && c.state.ss === ${ss}) return 'ok'; window.postMessage({ hada: 1, goto: 1, rs: ${rs}, ss: ${ss} }, '*'); for (let i = 0; i < 30 && !(c.state.rs === ${rs} && c.state.ss === ${ss}); i++) await new Promise((r) => setTimeout(r, 100)); return c.state.rs === ${rs} && c.state.ss === ${ss} ? 'ok' : '메뉴 ' + c.state.rs + ',' + c.state.ss; })()`); if (m !== "ok") throw new Error("시작 메뉴를 못 엶 [" + rs + "," + ss + "]: " + m); await sleep(600); }
    if (tab) { const t = await ev(`(async () => { const t = [...document.querySelectorAll('[role=tab]')].find((x) => x.textContent.trim().startsWith(${JSON.stringify(tab)})); if (!t) return '탭 없음'; const r = t.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: r.left + 10, clientY: r.top + r.height / 2, button: 0, pointerId: 1, pointerType: 'mouse' }; if (t.__h && t.__h.pointerdown && !t.__h.click) { t.dispatchEvent(new PointerEvent('pointerdown', o)); await new Promise((r2) => setTimeout(r2, 80)); window.dispatchEvent(new PointerEvent('pointerup', o)); } else t.click(); return 'ok'; })()`); if (t !== "ok") throw new Error("시작 탭을 못 엶 " + tab + ": " + t); await sleep(800); } };   /* 신규문의 메뉴는 문의현황(대시) 탭으로 열려서 [+ 추가]가 되는 문의학생 탭을 눌러 둠 */
  const D = (js) => ev(`(async()=>{ const sl=(m)=>new Promise(r=>setTimeout(r,m)); const B=()=>document.querySelector('[data-addbtn]'); ${js} })()`);
  for (const [scr, lab, rs, ss, tab] of [["stu", "학생", 3, 1, "문의학생"], ["clsstd", "클래스", 6, 0], ["cnstd", "상담", 3, 5], ["todostd", "할 일", 2, 2]]) {   /* 학생 = 신규문의 탭([3,1]) — 재원생 · 퇴원생은 읽기 전용이라 [+ 학생 추가]가 없음 */
    await go(scr, rs, ss, tab);
    if (scr !== "stu") { const t0 = await D(`return B().textContent.trim();`); await D(`B().click(); await sl(300); const m=document.querySelector('[data-ami="0"]'); if (m) m.click(); await sl(900); return 1;`); const r = await D(`return B().textContent.trim() + '|' + B().getAttribute('aria-disabled');`); ok(scr + ": 바로 줄이 생기는 표 — 버튼은 막지 않음", t0 === "+ " + lab + " 추가" && r === "+ " + lab + " 추가|false", t0 + " → " + r); continue; }
    const t0 = await D(`return B().textContent.trim();`);
    ok(scr + ": 처음 버튼 '+ " + lab + " 추가'", t0 === "+ " + lab + " 추가", t0);
    await D(`B().click(); await sl(300); const m=document.querySelector('[data-ami="0"]'); if (m) m.click(); await sl(900); return 1;`);
    const r = await D(`return { t: B().textContent.trim(), a: B().getAttribute('aria-disabled'), o: getComputedStyle(B()).opacity, sv: !!document.querySelector('.nwft3') };`);
    ok(scr + ": 새 줄을 열면 '" + lab + " 추가 중' · 막힘 표시", r.t === lab + " 추가 중" && r.a === "true" && r.o === "0.55" && r.sv, JSON.stringify(r));
    const c = await D(`B().click(); await sl(150); return { menu: !!document.querySelector('[data-am]'), fl: !!document.querySelector('.nwft3') && document.querySelector('.nwft3').classList.contains('nwflash'), f: (document.activeElement||{}).textContent };`);
    ok(scr + ": 막힌 버튼을 누르면 메뉴 없이 [저장] 깜빡임 · 포커스", !c.menu && c.fl && c.f === "저장", JSON.stringify(c));
    if (scr === "stu") await shot("add-busy-stu.png");
    await sleep(1200);
    const n = await D(`document.body.focus(); document.dispatchEvent(new KeyboardEvent('keydown',{key:'n',bubbles:true})); window.dispatchEvent(new KeyboardEvent('keydown',{key:'n',bubbles:true})); await sl(150); return { menu: !!document.querySelector('[data-am]'), t: B().textContent.trim(), nw: document.querySelectorAll('.nwft3').length };`);
    ok(scr + ": N 키도 새 줄을 더 생성하지 않음", !n.menu && n.t === lab + " 추가 중" && n.nw === 1, JSON.stringify(n));
    const x = await D(`const b=[...document.querySelectorAll('[data-nwfoot] button')].find(e=>e.textContent.trim()==='취소'); if(!b) return 'no-cancel'; b.click(); await sl(600); return B().textContent.trim() + '|' + B().getAttribute('aria-disabled');`);
    ok(scr + ": 취소하면 '+ " + lab + " 추가'로 돌아옴", x === "+ " + lab + " 추가|false", x);
  }
  ok("콘솔 오류 없음", errs.length === 0, errs.slice(0, 3).join(" / "));
  ws.close(); require("./browser-path.cjs").killTree(br.pid); srv.close(); const bad = res.filter((x) => !x[1]).length; console.log(`\n${res.length - bad}/${res.length} 통과`); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
