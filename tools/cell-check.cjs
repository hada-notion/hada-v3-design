// node tools/cell-check.cjs [캡처 폴더] — 표 칸 고르기 · 칸에서 수정(대표 261208 "엑셀처럼" 1·2) · 바로 입력 · 붙여넣기 · Delete: 한 번 누름 = 칸 선택, 두 번 누름 = 칸 입력창 → Enter 저장 · Esc 취소 · 못 고치는 칸은 보조창 안내 — 할 일 · 학생
const fs = require("fs"), path = require("path"), http = require("http"), cp = require("child_process"), os = require("os");
const ROOT = path.join(__dirname, "..", "docs"), OUT = path.resolve(process.argv[2] || path.join(os.tmpdir(), "cell-check"));
const EDGE = require("./browser-path.cjs").need();   /* 브라우저 찾기 한 곳(browser-path.cjs — HADA_BROWSER · Windows · 리눅스, 261213) */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms * 2)); fs.mkdirSync(OUT, { recursive: true });
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json" };
(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html"; const f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); } fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); r.end(d); }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const base = "http://127.0.0.1:" + srv.address().port;
  const ud = fs.mkdtempSync(path.join(os.tmpdir(), "cc-edge-")), dport = 9200 + Math.floor(Math.random() * 700);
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
  /* 시작 화면(학생 메뉴가 신규문의 · 등록 학생 …으로 쪼개진 뒤엔 "처음 화면 = 추가되는 표"가 아님): regress.cjs와 같은 길 — 데이터 표지를 먼저 넣고(안 넣으면 저장이 비워짐) 화면을 연 뒤, 같이 쓰는 화면(stu · clsstd …)은 껍데기가 메뉴를 열 때 보내는 goto 메시지로 [rs, ss] 메뉴를 엶 */
  const SRC0 = fs.readFileSync(path.join(ROOT, "app", "stu.html"), "utf8"), DMARK = SRC0.match(/M='hada-v3-data',V='([^']+)'/)[1];
  const go = async (scr, rs, ss, tab) => { const pre = (await send("Page.addScriptToEvaluateOnNewDocument", { source: `try{ localStorage.setItem('hada-v3-data','${DMARK}'); }catch(e){}` })).result.identifier; await send("Page.navigate", { url: base + "/app/" + scr + ".html" }); await sleep(1200); for (let i = 0; i < 60 && !(await ev("document.body && document.body.innerText.length > 300")); i++) await sleep(100); await sleep(800); await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: pre });
    if (typeof rs === "number") { const m = await ev(`(async () => { const get = () => { try { return eval('comp'); } catch (e) { return null; } }; let c = get(); for (let i = 0; i < 100 && !(c && c.state); i++) { await new Promise((r) => setTimeout(r, 100)); c = get(); } if (!c) return 'comp 없음(10초)'; if (c.state.rs === ${rs} && c.state.ss === ${ss}) return 'ok'; window.postMessage({ hada: 1, goto: 1, rs: ${rs}, ss: ${ss} }, '*'); for (let i = 0; i < 30 && !(c.state.rs === ${rs} && c.state.ss === ${ss}); i++) await new Promise((r) => setTimeout(r, 100)); return c.state.rs === ${rs} && c.state.ss === ${ss} ? 'ok' : '메뉴 ' + c.state.rs + ',' + c.state.ss; })()`); if (m !== "ok") throw new Error("시작 메뉴를 못 엶 [" + rs + "," + ss + "]: " + m); await sleep(600); }
    if (tab) { const t = await ev(`(async () => { const t = [...document.querySelectorAll('[role=tab]')].find((x) => x.textContent.trim().startsWith(${JSON.stringify(tab)})); if (!t) return '탭 없음'; const r = t.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: r.left + 10, clientY: r.top + r.height / 2, button: 0, pointerId: 1, pointerType: 'mouse' }; if (t.__h && t.__h.pointerdown && !t.__h.click) { t.dispatchEvent(new PointerEvent('pointerdown', o)); await new Promise((r2) => setTimeout(r2, 80)); window.dispatchEvent(new PointerEvent('pointerup', o)); } else t.click(); return 'ok'; })()`); if (t !== "ok") throw new Error("시작 탭을 못 엶 " + tab + ": " + t); await sleep(800); } };   /* 신규문의 메뉴는 문의현황(대시) 탭으로 열려서 [+ 추가]가 되는 문의학생 탭을 눌러 둠 */
  const D = (js) => ev(`(async()=>{ const sl=(m)=>new Promise(r=>setTimeout(r,m)); const B=()=>document.querySelector('[data-addbtn]');
    const cell=(rn,col)=>{ const row=document.querySelector('.tbx-row[data-rn="'+rn+'"]'); if(!row) return null; if(col==='이름') return row.querySelector('[data-colid="-1"]'); const hs=[...document.querySelectorAll('.tbx-hc')]; const h=hs.find(x=>x.textContent.trim().startsWith(col)); if(!h) return null; return row.querySelector('[data-colid="'+h.dataset.colid+'"]'); };
    const VE=()=>{ const i=document.querySelector('input[data-ce]'); return !!i && getComputedStyle(i).opacity!=='0'; };
    const VEw=async(w)=>{ for(let t=0;t<20;t++){ if(VE()===w) return w; await sl(250); } return VE(); };
    const clk=(el,n)=>{ for(let i=1;i<=n;i++) el.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:i})); };
    const typ=async(v)=>{ const i=document.querySelector('input[data-ce]'); const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(i,v); i.dispatchEvent(new Event('input',{bubbles:true})); await sl(300); };
    const key=async(k)=>{ const i=document.querySelector('input[data-ce]'); i.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true})); await sl(1300); };
    ${js} })()`);
  // 할 일(바로 줄이 생기는 표)
  await go("todostd", 2, 2, "표");
  await D(`B().click(); for(let i=0;i<30&&!document.querySelector('.tbx-row[data-rn]');i++) await sl(1300); await sl(1300); return 1;`);
  const hd = await D(`return [...document.querySelectorAll('.tbx-hc')].map(x=>x.textContent.trim().split(/\\s/)[0]);`);
  ok("할 일: 새 줄 · 머리 열", (hd || []).length >= 3, JSON.stringify(hd));
  const s1 = await D(`for(let k=0;k<20;k++){ clk(cell('새 할 일','담당'),1); await sl(1300); if(cell('새 할 일','담당').dataset.cs==='1') break; }  const c2=cell('새 할 일','담당'); return { cs: c2.dataset.cs, ce: await VEw(false), sh: getComputedStyle(c2).boxShadow, ring: !!document.querySelector('[data-tbxring]') };`);
  ok("한 번 누름 → 칸 선택(파란 테두리 — 줄 · 입력창과 같은 색) · 줄 테두리 없음 · 입력창 없음", s1.cs === "1" && !s1.ce && /47, 79, 168/.test(s1.sh) && !s1.ring, JSON.stringify(s1));
  const s2 = await D(`const c=cell('새 할 일','이름'); clk(c,1); await sl(1300); return { a: cell('새 할 일','이름').dataset.cs, b: cell('새 할 일','담당').dataset.cs };`);
  ok("다른 칸을 누르면 선택이 이동(하나만)", s2.a === "1" && s2.b === "", JSON.stringify(s2));
  const s3 = await D(`const c=cell('새 할 일','담당'); clk(c,2); await sl(1300); const i=document.querySelector('input[data-ce]'); if(!i) return {no:1}; const b=i.getBoundingClientRect(), cb=cell('새 할 일','담당').getBoundingClientRect(); const rb=cell("새 할 일","담당").closest(".tbx-row").getBoundingClientRect(); return { foc: document.activeElement===i, l: Math.round(cb.left-b.left), r: Math.round(b.right-cb.right), t: Math.round(rb.top-b.top), btm: Math.round(b.bottom-rb.bottom) };`);
  ok("두 번 누름 → 칸에 딱 맞는 입력창(줄 높이 · 바깥 3px 옅은 파랑) · 포커스", s3.foc && s3.l === 0 && s3.r >= 0 && s3.t === 0 && s3.btm === 0, JSON.stringify(s3));
  await shot("cell-edit-open.png");
  const s4 = await D(`await typ('양가윤'); await key('Enter'); return { ce: await VEw(false), t: cell('새 할 일','담당').textContent.trim(), cs: cell('새 할 일','담당').dataset.cs };`);
  ok("Enter → 저장 · 칸에 값 · 선택은 그대로", !s4.ce && s4.t === "양가윤" && s4.cs === "1", JSON.stringify(s4));
  const s5 = await D(`clk(cell('새 할 일','담당'),2); await sl(1300); await typ('변경하지 않음'); await key('Escape'); return { ce: await VEw(false), t: cell('새 할 일','담당').textContent.trim() };`);
  ok("Esc → 취소 · 값 그대로", !s5.ce && s5.t === "양가윤", JSON.stringify(s5));
  const s6 = await D(`clk(cell('새 할 일','이름'),2); await sl(1300); await typ('교재 주문'); await key('Enter'); return { t: !!document.querySelector('.tbx-row[data-rn="교재 주문"]'), cs: (cell('교재 주문','이름')||{dataset:{}}).dataset.cs };`);
  ok("이름 칸 수정 → 줄 이름이 변경되고 선택도 따라감", s6.t && s6.cs === "1", JSON.stringify(s6));
  const s7 = await D(`clk(cell('교재 주문','이름'),2); await sl(1300); await typ(''); await key('Enter'); const i=document.querySelector('input[data-ce]'); const al=document.querySelector('div[role=alert], span[role=alert]'); const t=al?al.textContent:''; await key('Escape'); return { open: !!i, t };`);
  ok("이름을 비우면 저장 안 됨 · 빨간 안내", s7.open && /비울 수 없/.test(s7.t), JSON.stringify(s7));
  const s8 = await D(`clk(cell('교재 주문','담당'),1); await sl(1300); clk(cell('교재 주문','이름'),1); await sl(1300); clk(cell('교재 주문','담당'),2); await sl(1300); await typ('문하린'); document.querySelector('.tbx-hc').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); document.body.click(); document.querySelector('input[data-ce]').blur(); await sl(1300); return { ce: await VEw(false), t: cell('교재 주문','담당').textContent.trim() };`);
  ok("바깥으로 나가면(blur) 저장", !s8.ce && s8.t === "문하린", JSON.stringify(s8));

  const kk = await D(`const k=async(key,sh)=>{ (document.activeElement||window).dispatchEvent(new KeyboardEvent('keydown',{key,shiftKey:!!sh,bubbles:true})); await sl(1300); const e=document.querySelector('[data-cs="1"]'); return e?e.dataset.colid:'-'; };
    clk(cell('교재 주문','담당'),1); await sl(1300); const a=document.querySelector('[data-cs="1"]').dataset.colid; const r1=await k('ArrowRight'); const l1=await k('ArrowLeft'); const t1=await k('Tab'); const st=await k('Tab',true);
    await k('Enter'); const i=document.querySelector('input[data-ce]'); const ed=await VEw(true); if(i) i.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); await sl(500); const keep=!!document.querySelector('[data-cs="1"]');
    const esc=await k('Escape'); return {a,r1,l1,t1,st,ed,keep,esc};`);
  ok("키: → ← 한 칸 · Tab 오른쪽 · Shift+Tab 왼쪽 · Enter 입력창 · 입력창 Esc 뒤 선택 유지 · Esc 선택 풀기", kk.r1 !== kk.a && kk.l1 === kk.a && kk.t1 === kk.r1 && kk.st === kk.a && kk.ed && kk.keep && kk.esc === '-', JSON.stringify(kk));
  // 바로 입력 · 붙여넣기 · 비우기(대표 261208 "바로 입력 + 붙여넣기")
  const g1 = await D(`clk(cell('교재 주문','담당'),1); await sl(1300); const i=document.querySelector('input[data-ce]'); const gh={ has: !!i, op: i&&getComputedStyle(i).opacity, foc: document.activeElement===i };
    const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(i,'최'); i.dispatchEvent(new Event('input',{bubbles:true})); await sl(1300); const i2=document.querySelector('input[data-ce]'); gh.vis=await VEw(true); gh.v=i2&&i2.value; gh.same=i2===i;
    await typ('최유나'); await key('Enter'); gh.t=cell('교재 주문','담당').textContent.trim(); return gh;`);
  ok("바로 입력: 칸을 고르면 숨은 입력창에 포커스 → 글자를 치면 같은 입력창이 보이며 친 글자로 시작 → Enter 저장", g1.has && g1.op === "0" && g1.foc && g1.vis && g1.v === "최" && g1.same && g1.t === "최유나", JSON.stringify(g1));
  const g2 = await D(`B().click(); await sl(2000); const RE=()=>[...document.querySelectorAll('.tbx-row[data-rn]')]; const c2=(n,col)=>{ const h=[...document.querySelectorAll('.tbx-hc')].find(x=>x.textContent.trim().startsWith(col)); return RE()[n].querySelector('[data-colid="'+h.dataset.colid+'"]'); }; const rows=RE().map(r=>r.dataset.rn);
    clk(c2(0,'담당'),1); await sl(1300);
    const dt=new DataTransfer(); dt.setData('text/plain','문하린\\t12.24\\r\\n"양\\n가윤"\\t12.25\\r\\n'); document.activeElement.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true})); await sl(1500);
    const v=[c2(0,'담당').textContent.trim(), c2(0,'마감일').textContent.trim(), c2(1,'담당').textContent.trim(), c2(1,'마감일').textContent.trim()]; const msg=(document.body.innerText.match(/\\d+칸에 붙여넣었습니다/)||[''])[0];
    const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='되돌리기'); if(b) b.click(); await sl(1500); const u=[c2(0,'담당').textContent.trim(), c2(1,'담당').textContent.trim()]; return {rows,v,msg,u};`);
  ok("붙여넣기: 엑셀 2×2(따옴표 · 줄변경 칸 포함)를 고른 칸부터 채움 · 알림 · 되돌리기 한 번에 전부", g2.rows[0] !== g2.rows[1] && g2.v[0] === "문하린" && g2.v[2].replace(/\s/g, "") === "양가윤" && /12/.test(g2.v[1]) && /12/.test(g2.v[3]) && g2.msg === "4칸에 붙여넣었습니다" && g2.u[0] !== "문하린" && g2.u[1].replace(/\s/g, "") !== "양가윤", JSON.stringify(g2));
  const g3 = await D(`clk(cell('교재 주문','담당'),1); await sl(1300); const i=document.querySelector('input[data-ce]'); i.dispatchEvent(new KeyboardEvent('keydown',{key:'Delete',bubbles:true})); await sl(1500); return { t: cell('교재 주문','담당').textContent.trim(), msg: document.body.innerText.includes('칸을 비웠습니다') };`);
  ok("Delete: 고른 칸 비움", g3.t === "" && g3.msg, JSON.stringify(g3));
  // 고르기 칸 = 보조창 드롭다운과 같은 목록(대표 261208 "본관" 드롭다운) · 입력창 꼴 = 보조창 입력창
  const d1 = await D(`const hs=[...document.querySelectorAll('.tbx-hc')], h=hs.find(x=>x.textContent.trim().startsWith('상태')); const c=document.querySelector('.tbx-row[data-rn="교재 주문"] [data-colid="'+h.dataset.colid+'"]'); clk(c,2); await sl(1300);
    const d=document.querySelector('[data-cedd]'), i=document.querySelector('input[data-ce]'), st=i&&getComputedStyle(i); const o={ list: d?[...d.querySelectorAll('[role=option]')].map(x=>x.textContent.trim()):null, on: d&&(d.querySelector('[aria-selected="true"]')||{}).textContent, bd: st&&st.borderTopColor, rad: st&&st.borderTopLeftRadius, halo: st&&st.boxShadow };
    const x=d&&[...d.querySelectorAll('[role=option]')].find(b=>b.textContent.trim()==='완료'); if(x) x.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})); await sl(1500); o.t=c.isConnected?c.textContent.trim():document.querySelector('.tbx-row[data-rn="교재 주문"]')?'?':'(탭 밖으로 감)'; o.closed=!document.querySelector('[data-cedd]'); return o;`);
  ok("고르기 칸: 칸 아래 드롭다운(보조창 목록 그대로 · 지금 값 표시) · 입력창 1px 파랑 · 둥글기 6 · 바깥 옅은 파랑 · 누르면 저장하고 닫힘", d1.list && d1.list.join("|") === "할 일|진행 중|완료" && !!d1.on && /47, 79, 168/.test(d1.bd) && d1.rad === "6px" && /220, 229, 248/.test(d1.halo) && d1.closed, JSON.stringify(d1));
  // 날짜 칸 = 보조창 달력 그대로(부품관리 261208) · 자리표시 글
  const c1 = await D(`const RE=[...document.querySelectorAll('.tbx-row[data-rn]')]; const h=[...document.querySelectorAll('.tbx-hc')].find(x=>x.textContent.trim().startsWith('마감일')); const c=RE[RE.length-1].querySelector('[data-colid="'+h.dataset.colid+'"]'); clk(c,2); await sl(1800);
    const cal=document.querySelector('[data-cecal]'), i=document.querySelector('input[data-ce]'); const o={ ph: i&&i.placeholder, cal: !!cal, rad: cal&&getComputedStyle(cal).borderTopLeftRadius }; const d=cal&&[...cal.querySelectorAll('button')].find(b=>b.textContent.trim()==='17'); if(d){ d.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})); d.click(); } await sl(1500); const R2=[...document.querySelectorAll('.tbx-row[data-rn]')]; o.t=R2[R2.length-1].querySelector('[data-colid="'+h.dataset.colid+'"]').textContent.trim(); o.closed=!document.querySelector('[data-cecal]'); return o;`);
  ok("날짜 칸: 열면 보조창 달력이 칸 아래 바로 펼침 · 자리표시 '예: 2026.12.08' · 날을 누르면 저장하고 닫힘", c1.cal && c1.ph === '예: 2026.12.08' && c1.rad === '12px' && /17/.test(c1.t) && c1.closed, JSON.stringify(c1));
  const hv = await D(`const row=document.querySelector('.tbx-row[data-rn]'); row.dispatchEvent(new MouseEvent('mouseover',{bubbles:true})); await sl(300); return getComputedStyle(row).backgroundColor;`);
  ok("줄에 마우스를 올려도 줄 바탕은 그대로(흰색)", /255, 255, 255/.test(hv), hv);
  // 학생 표: 새 학생 저장 뒤 학교 칸 수정 · 상태 칸은 보조창 안내
  await go("stu", 3, 7, "신규문의");   /* 학생 › 학생 목록 › 신규문의(대표 261218 메뉴 합침) */
  await D(`B().click(); await sl(1300); const m=document.querySelector('[data-ami="0"]'); if(m) m.click(); await sl(700); const i=document.querySelector('[data-nw] input'); const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(i,'하시현'); i.dispatchEvent(new Event('input',{bubbles:true})); await sl(1300); document.querySelector('.nwft3').click(); await sl(700); return 1;`);
  const t0 = await D(`const tabs=[...document.querySelectorAll('[role=tab],button')].filter(b=>/^전체/.test(b.textContent.trim())); if(tabs[0]) tabs[0].click(); await sl(500); return !!document.querySelector('.tbx-row[data-rn="하시현"]');`);
  ok("학생: 새 학생 줄", t0, String(t0));
  const t1 = await D(`const c=cell('하시현','학교'); if(!c) return {no:'학교 열 없음', hd:[...document.querySelectorAll('.tbx-hc')].map(x=>x.textContent.trim())}; clk(c,2); await sl(1300); if(!document.querySelector('input[data-ce]')) return {no:'입력창 없음'}; await typ('서현중'); await key('Enter'); return { t: cell('하시현','학교').textContent.trim() };`);
  ok("학생: 학교 칸 두 번 누름 → 고쳐 저장", t1.t === "서현중", JSON.stringify(t1));
  const t2 = await D(`const c=cell('하시현','상태'); if(!c) return {no:1}; clk(c,2); await sl(1300); return { ce: await VEw(false), msg: document.body.innerText.includes('보조창에서 수정합니다') };`);
  ok("학생: 상태 칸(계산)은 입력창 대신 보조창 안내", !t2.ce && t2.msg, JSON.stringify(t2));
  // 표에서 치는 동안 보조창에도 같이 보임(대표 261208) · Esc면 원래대로
  const lv = await D(`const row=document.querySelector('.tbx-row[data-rn="하시현"]'); row.querySelector('[data-colid="-1"]').dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1})); await sl(1800); const c=cell('하시현','학교'); clk(c,2); await sl(1300);
    const i=document.querySelector('input[data-ce]'); const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(i,'새솔실시간중'); i.dispatchEvent(new Event('input',{bubbles:true})); await sl(1500); const on=document.body.innerText.includes('새솔실시간중');
    i.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); let off=false; for(let t=0;t<12&&!off;t++){ await sl(300); off=!document.body.innerText.includes('새솔실시간중'); } return {on,off};`);
  ok("표 칸에서 치는 동안 보조창 같은 칸에도 바로 보임 · Esc면 원래대로", lv.on && lv.off, JSON.stringify(lv));
  // 보조창이 열린 채 칸 입력창: 칸에 딱 붙고(밀린 자리 따라감) · 보조창 아래 층(대표 261208)
  const ly = await D(`const row=document.querySelector('.tbx-row[data-rn="하시현"]'); row.querySelector('[data-colid="-1"]').dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1})); await sl(1800); const c=cell('하시현','학교'); clk(c,2); await sl(1500);
    const i=document.querySelector('input[data-ce]'), as=document.querySelector('aside'); if(!i||!as) return {no:1}; const b=i.getBoundingClientRect(), cb=c.getBoundingClientRect(), ab=as.getBoundingClientRect(); const top=document.elementFromPoint(ab.left+20, b.top+b.height/2);
    const r={ asideOn: ab.width>0, dl: Math.round(cb.left-b.left), under: !!top && !i.contains(top) && as.contains(top) }; i.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true})); await sl(800); return r;`);
  ok("보조창이 열린 채 칸 입력창: 칸에 붙음 · 보조창 아래 층", ly.asideOn && ly.dl === 0 && ly.under, JSON.stringify(ly));
  await shot("cell-stu.png");
  ok("콘솔 오류 없음", errs.length === 0, errs.slice(0, 3).join(" / "));
  ws.close(); require("./browser-path.cjs").killTree(br.pid); srv.close(); const bad = res.filter((x) => !x[1]).length; console.log(`\n${res.length - bad}/${res.length} 통과`); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(String(e).slice(0, 600)); process.exit(2); });
