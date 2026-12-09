// node tools/rec-check.cjs [캡처 폴더] — 기록 · 상담 · 일정 잇기(tools/rec-store.js) 확인: docs/app을 Edge headless(CDP)로 열어 눌러 보고 캡처(rec-*.png)
// 학생 보조창 기록 탭 피드 → 상담 기록(슬래시 블록 · 마크다운) → 상담 메뉴 · 일정에 보임 → 일정에서 상담 잡기 → 학생 기록 맨 위 예정 → 눌러 쓰고 남기면 같은 줄 완료 · 375px · 콘솔 오류
const fs = require("fs"), path = require("path"), http = require("http"), cp = require("child_process"), os = require("os");
const ROOT = path.join(__dirname, "..", "docs"), OUT = path.resolve(process.argv[2] || path.join(os.tmpdir(), "rec-check"));
const EDGE = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe"].find((p) => fs.existsSync(p));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms * 2)); fs.mkdirSync(OUT, { recursive: true });
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json" };
(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html"; const f = path.join(ROOT, p); if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); } fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); r.end(d); }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const base = "http://127.0.0.1:" + srv.address().port;
  const ud = fs.mkdtempSync(path.join(os.tmpdir(), "rec-edge-")), dport = 9200 + Math.floor(Math.random() * 700);
  const br = cp.spawn(EDGE, ["--headless=new", "--disable-gpu", "--no-first-run", "--remote-debugging-port=" + dport, "--user-data-dir=" + ud, "--window-size=1600,1000", "about:blank"], { stdio: "ignore" });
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
  const go = async (scr) => { await send("Page.navigate", { url: base + "/app/" + scr + ".html" }); await sleep(1200); for (let i = 0; i < 60 && !(await ev("document.body && document.body.innerText.length > 300")); i++) await sleep(100); await sleep(800); };
  // 눌러보기 도우미(화면 안)
  await ev(`0`); await send("Page.navigate", { url: base + "/app/stu.html" }); await sleep(800); await ev("localStorage.clear()");
  const H = `window.__h = { txt: (e) => (e.textContent || '').replace(/\\s+/g, ' ').trim(),
    btn: (t, root) => [...(root || document).querySelectorAll('button,[role=button],[role=option],[role=tab]')].find((e) => window.__h.txt(e) === t),
    click: (e) => { e.dispatchEvent(new MouseEvent('click', { bubbles: true })); },
    type: (ta, v, pos) => { ta.focus(); ta.value = v; ta.setSelectionRange(pos == null ? v.length : pos, pos == null ? v.length : pos); ta.dispatchEvent(new Event('input', { bubbles: true })); },
    key: (el, key, ctrl) => el.dispatchEvent(new KeyboardEvent('keydown', { key, ctrlKey: !!ctrl, bubbles: true, cancelable: true })),
    aside: () => document.querySelector('aside[aria-label="학생 상세 서랍"]') };`;
  const open = async (scr, name) => { await go(scr); await ev(H); await ev(`(()=>{ const L = [...document.querySelectorAll('body *')].filter(x => window.__h.txt(x) === ${JSON.stringify(name)} && !x.closest('aside')); const e = L[L.length - 1]; e && window.__h.click(e); return !!e; })()`); await until(`!!window.__h.aside() && window.__h.aside().innerText.startsWith(${JSON.stringify(name)})`); await ev(`window.__h.click(window.__h.btn('기록', window.__h.aside()))`); await sleep(500); };
  const until = async (expr, ms) => { for (let i = 0; i < (ms || 3000) / 100; i++) { if (await ev(expr)) return true; await sleep(100); } return false; };
  const chipTab = async (t) => { if (t === "쓰기") t = "전체"; await ev(`window.__h.click([...window.__h.aside().querySelectorAll('[aria-label="기록 보기"] [role=tab]')].find(e => window.__h.txt(e).replace(/[0-9]+$/, '') ===${JSON.stringify(t)}))`); await sleep(900); };
  const openW = async () => { await ev(`window.__h.click(${A('[data-recbox]')})`); await until(`!!${A('button[aria-label="쓰기 도움말"]')}`, 3000); };
  // 속성 태그(구분 · 상대 · 방식 · 일시) = 태그를 누르면 고르기 창(data-rdd) — 옛 칩 묶음 이름으로 부르면 태그로 바꿔 누름
  const TAG = { "기록 구분": "sub", "상담 상대": "who", "상담 방식": "how" };
  const ddOpen = async (k) => { await ev(`(()=>{ if (!${A('[data-rdd]')} || ${A('[data-rtag="' + k + '"]')}.getAttribute('aria-expanded') !== 'true') window.__h.click(${A('[data-rtag="' + k + '"]')}); })()`); await until(`!!${A('[data-rdd]')}`, 2000); };
  const ddOpts = async (k) => { await ddOpen(k); const t = await ev(`[...${A('[data-rdd]')}.querySelectorAll('[role=option]')].map(b => b.textContent.trim()).join(',')`); await ev(`window.__h.click(${A('[data-rtag="' + k + '"]')})`); await sleep(200); return t; };
  const cards = () => ev(`[...window.__h.aside().querySelectorAll('article[data-recid]')].map(a => ({ id: a.dataset.recid, t: window.__h.txt(a) }))`);
  const NAME = "김서연";   // 시험이 직접 넣는 예시 학생(seedStu)
  const A = (sel) => `window.__h.aside().querySelector('${sel}')`;
  const clickIn = async (grp, label) => { if (TAG[grp]) { await ddOpen(TAG[grp]); await ev(`window.__h.click(window.__h.btn(${JSON.stringify(label)}, ${A('[data-rdd]')}))`); await sleep(300); return; } await ev(`window.__h.click(window.__h.btn(${JSON.stringify(label)}, ${A('[aria-label="' + grp + '"]')}))`); await sleep(300); };
  const setText = async (v) => { await ev(`(()=>{ const d = ${A("hada-doc")}; d.value = window.HadaDocMd.fromMd(${JSON.stringify(v)}); d._last = ""; d._dirty(); d.flush(); })()`); await sleep(300); };
  const docMd = () => ev(`window.HadaDocMd.toMd(${A("hada-doc")}._read())`);
  // '/' 를 실제로 쳐 봄(편집기 안 입력) → 블록 고르기 창(편집기 그림자 안 .pop)
  const typeSlash = async () => { await ev(`window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }))`); await sleep(300); const R0 = await ev(`(()=>{ const d = ${A("hada-doc")}; d.value = []; d.scrollIntoView({ block: 'center' }); const q = d.shadowRoot.querySelector('.ed').firstElementChild.getBoundingClientRect(); return { x: q.left + 4, y: q.top + q.height / 2 }; })()`);
    for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: R0.x, y: R0.y, button: "left", clickCount: 1 });
    await sleep(200); await send("Input.insertText", { text: "/" }); await sleep(200); };
  const slashPop = `(${A("hada-doc")}.shadowRoot.querySelector('.pop[data-kind=block]'))`;
  const setAt = async (v) => { await ddOpen("at"); await ev(`(()=>{ const i = ${A("input[type=datetime-local]")}; i.value = ${JSON.stringify(v)}; i.dispatchEvent(new Event('input', { bubbles: true })); })()`); await sleep(300); };
  const save = async () => { await ev(`window.__h.key(${A("hada-doc")}, 'Enter', true)`); await sleep(900); };
  const aTxt = () => ev("window.__h.aside().innerText.split('\\n').join(' ')");
  // 앱은 빈 데이터로 시작(261208) — 예시 학생 한 명을 화면에서 직접 넣고 시작(+ 학생 추가 → 한 명 추가 → 이름 → 저장)
  const seedStu = async () => { for (let t = 0; t < 3; t++) { await go("stu"); await ev(H);
      if (await ev(`/${NAME}/.test(document.body.innerText)`)) return true;
      await ev(`window.__h.click(window.__h.btn('+ 학생 추가'))`); await until(`[...document.querySelectorAll('[role=menu] *')].some(e => /한 명 추가/.test(e.textContent))`, 3000);
      await ev(`(()=>{ const m = [...document.querySelectorAll('[role=menu] [role=menuitem],[role=menu] button')].find(e => /한 명 추가/.test(e.textContent)); if (m) window.__h.click(m); })()`);
      const SEL = "aside input[type=text],aside input:not([type])";
      if (!(await until(`!!document.querySelector(${JSON.stringify(SEL)})`, 4000))) continue;
      await ev(`(()=>{ const a = document.querySelector(${JSON.stringify(SEL)}); a.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(a, ${JSON.stringify(NAME)}); a.dispatchEvent(new Event('input', { bubbles: true })); })()`); await sleep(300);
      await ev(`window.__h.click([...window.__h.aside().querySelectorAll('button')].find(b => window.__h.txt(b) === '저장'))`); await sleep(800);
      if (await ev(`/${NAME}/.test(document.body.innerText)`)) return true; } return false; };
  try {
    ok("예시 학생 " + NAME + " 넣기(빈 데이터에서 시작)", await seedStu());
    // 1) 빈 상태 — 기록 탭 쓰기 칩 · 전체 칩
    await open("stu", NAME);
    ok("처음엔 기록이 없음: 종류 알약 · 태그 · 편집기 + 구분선 + 알약 거르기 전체 · 상담 · 메모 + 안내", (await cards()).length === 0 && /아직 기록이 없습니다/.test(await aTxt()) && !!(await ev(`!!${A("hada-doc")} && !!${A('[data-rtag="sub"]')} && !!${A('[aria-label="기록 종류"]')}`)) && !/단축키/.test(await aTxt()) && (await ev(`[...${A('[aria-label="기록 보기"]')}.querySelectorAll('[role=tab]')].map(e => window.__h.txt(e).replace(/[0-9]+$/, '')).join(',')`)) === "전체,상담,메모");
    await shot("rec-1-empty.png");
    await openW(); ok("입력칸을 누르면 펼침: 종류 · 구분 칩 한 줄 · 학생 · ? · 남기기 바닥 한 줄 · 도움말은 접힘", !!(await ev(`!!${A('[aria-label="기록 종류"]')} && !!${A('[aria-label="쓰기 도움말"]')} && !${A('[data-recbox] [role=note]')}`)));
    await ev(`window.__h.click(${A('button[aria-label="쓰기 도움말"]')})`); await sleep(400); ok("? 를 누르면 단축키 도움말이 펼침", /블록 고르기/.test(await ev(`(${A('[role=note]')}||{}).textContent||''`))); await ev(`window.__h.click(${A('button[aria-label="쓰기 도움말"]')})`); await sleep(300);
    // 2) 메모(생활) 남기기
    ok("종류 알약 [상담][메모] → 메모의 구분 태그를 누르면 학습 · 생활 · 연락 · 행정", (await ddOpts("sub")) === "학습,생활,연락,행정");
    await clickIn("기록 구분", "생활"); await setText("점심시간 급식 알레르기 확인함."); await save();
    await chipTab("전체"); let c = await cards(); ok("메모를 남기면 전체 칩에 1건(메모 · 생활)", c.length === 1 && /생활/.test(c[0].t), c.length + "건");
    // 3) 학부모 상담(완료): 상담 → 학부모 상담 → 상대 · 방식 · 일시 · / 블록 · 마크다운
    await openW(); await clickIn("기록 종류", "상담"); await clickIn("기록 구분", "학부모 상담"); await sleep(300);
    ok("학부모 상담이면 상대(어머니·아버지·기타)·방식·일시 태그가 나옴", !!(await ev(`!!${A('[data-rtag="how"]')} && !!${A('[data-rtag="at"]')}`)) && (await ddOpts("who")) === "어머니,아버지,기타");
    await clickIn("상담 상대", "아버지"); await clickIn("상담 방식", "방문"); await setAt("2026-12-08T15:00");
    await typeSlash(); ok("/ 를 치면 블록 고르기 메뉴(공용 편집기)", await until(`!!${slashPop}`, 4000), await ev(`${A("hada-doc")}.shadowRoot.querySelector(".ed").innerHTML.slice(0,120) + " / " + (document.activeElement && document.activeElement.tagName)`)); await shot("rec-2-slash.png");
    await ev(`[...${slashPop}.querySelectorAll('button')].find(e => /제목 1/.test(e.textContent)).click()`); await sleep(500);
    ok("블록을 고르면 그 줄이 제목 블록이 됨", await ev(`${A("hada-doc")}._read()[0].t === 'h1'`));
    await setText("# 진학 상담\n- 수학은 심화반 희망\n- 영어는 **독해** 보강\n1. 12월 말까지 결정\n2. 1월 시작\n[] 시간표 안내 문자 보내기\n> 형제와 같은 시간대를 원하심\n---\n끝"); await save();
    await chipTab("상담"); c = await cards(); ok("상담 칩: 학부모 상담 1건 · 완료 · 아버지 · 방문", c.length === 1 && /학부모 상담/.test(c[0].t) && /완료/.test(c[0].t) && /아버지s*방문/.test(c[0].t), c[0].t.slice(0, 90));
    await ev(`window.__h.click(${A('article[data-recid="' + c[0].id + '"] [role=button]')})`); await sleep(500);
    ok("펼치면 마크다운이 블록(제목 · 목록 · 번호 · 체크 · 인용 · 구분선 · 굵게)", await ev(`(()=>{ const a = ${A('article[data-recid="' + c[0].id + '"]')}, t = a.innerText; return /진학 상담/.test(t) && /•/.test(t) && /1\\./.test(t) && /☐/.test(t) && !/\\*\\*/.test(t) && !!a.querySelector('div[style*="border-top:1px solid #E3E1DC"]') && !!a.querySelector('span[style*="font-weight:700"]'); })()`));
    await shot("rec-3-saved-expanded.png");
    await chipTab("메모"); ok("메모 칩 1건 · 전체 칩 2건(최신 위)", (await cards()).length === 1 && (await (async () => { await chipTab("전체"); const x = await cards(); return x.length === 2 && /생활/.test(x[0].t) && /학부모 상담/.test(x[1].t); })()));
    // 4) 학생 상담 예정(앞으로의 일시, 본문 없이) → 쓰기 칩 아래 고정 자리
    await openW(); await clickIn("기록 종류", "상담"); await clickIn("기록 구분", "학생 상담"); await sleep(300);
    ok("학생 상담이면 상대 태그 없음, 방식·일시 태그는 있음", !(await ev(`!!${A('[data-rtag="who"]')}`)) && !!(await ev(`!!${A('[data-rtag="how"]')} && !!${A('[data-rtag="at"]')}`)));
    await clickIn("상담 방식", "전화"); await setAt("2026-12-12T14:00"); await save();
    c = await cards(); ok("예정 상담은 목록 맨 위(예정 · 후속 필요 아래) · 지난 기록은 그 아래", c.length === 3 && /학생 상담/.test(c[0].t) && /예정/.test(c[0].t) && /예정 · 후속 필요/.test(await aTxt()) && /지난 기록/.test(await aTxt()), c[0] && c[0].t.slice(0, 80));
    await shot("rec-4-planned-pinned.png");
    // 5) 상담 메뉴
    await go("consult"); await ev(H); await ev(`window.__h.click([...document.querySelectorAll('[role=tab]')].find(e => /^전체/.test(window.__h.txt(e))))`); await sleep(1000);
    const cons = await ev("document.body.innerText");
    ok("상담 메뉴에 두 상담(학부모 · 학생)이 같은 줄로 보임, 메모는 없음", /김서연 12\/8/.test(cons) && /김서연 12\/12/.test(cons) && !/생활/.test(cons) && /학부모/.test(cons) && /학생/.test(cons));
    ok("상담 메뉴 상태 탭: 예정 · 완료 · 후속 필요 · 취소", ["예정", "완료", "후속 필요", "취소"].every((t) => cons.includes(t)));
    await shot("rec-5-consult.png");
    // 6) 일정: 두 상담 블록, 누르면 보조창
    await go("sched"); await ev(H);
    const blk = await ev(`[...document.querySelectorAll('[data-recblk]')].filter(e => e.dataset.recblk).map(e => window.__h.txt(e))`);
    ok("일정 주간 시간 칸에 학부모 상담(12/8 15:00)과 학생 상담(12/12 14:00)", blk.some((t) => /학부모 상담 · 김서연15:00/.test(t)) && blk.some((t) => /학생 상담 · 김서연14:00/.test(t)), JSON.stringify(blk));
    await shot("rec-6-sched.png");
    for (let t = 0; t < 4; t++) { await ev(`window.__h.click([...document.querySelectorAll('[data-recblk]')].find(e => /학생 상담/.test(e.textContent)))`); if (await until(`/김서연/.test(document.querySelector('aside[aria-label="보조창"]').innerText)`, 1500)) break; }
    const as = await ev(`(()=>{ const a = document.querySelector('aside[aria-label="보조창"]'); return a.innerText.split('\\n').join(' ') + ' ' + [...a.querySelectorAll('input')].map(i => i.value).join(' '); })()`);
    ok("블록을 누르면 보조창에 종류 · 학생 · 일시 · 방식 · 상태", /상담 · 학생 상담/.test(as) && /김서연/.test(as) && /2026-12-12 14:00/.test(as) && /전화/.test(as) && /예정/.test(as), as.slice(0, 120));
    await shot("rec-7-sched-aside.png");
    // 7) 일정에서 상담 잡기(지난 날짜 = 후속 필요)
    let raw, made;
    for (let t = 0; t < 4 && !made; t++) {
      await ev(`window.__h.click(window.__h.btn('+ 일정 추가'))`); await until(`!!document.getElementById('f-recNew-stu')`);
      for (const [k, v] of [["stu", NAME], ["at", "2026-12-02 15:00"], ["who", "어머니"], ["how", "전화"]]) { await ev(`(()=>{ const i = document.getElementById('f-recNew-${k}'); i.value = ${JSON.stringify(v)}; i.dispatchEvent(new Event('input', { bubbles: true })); })()`); await sleep(400); }
      if (t === 0) await shot("rec-8-sched-new.png");
      await ev(`window.__h.click(window.__h.btn('저장', document.querySelector('aside[aria-label="보조창"]')))`); await sleep(900);
      raw = JSON.parse(await ev(`localStorage.getItem('hada-v3-rec')`)); made = raw.L.find((x) => x.at === "2026-12-02T15:00");
    }
    ok("일정에서 잡은 상담 = hada-v3-rec에 예정 줄(상담 · 학부모 상담)", made && made.kind === "상담" && made.sub === "학부모 상담" && made.st === "예정" && made.who === "어머니", JSON.stringify(made));
    // 8) 학생 기록: 쓰기 칩 = 예정(위) → 후속 필요(아래). 눌러 쓰고 남기면 같은 줄이 완료
    await open("stu", NAME); c = await cards();
    c = c.slice(0, 2); ok("목록 맨 위: 예정 상담이 위, 후속 필요가 아래", c.length === 2 && /예정/.test(c[0].t) && !/후속/.test(c[0].t) && /후속 필요/.test(c[1].t), c.map((x) => x.t.slice(0, 60)).join(" // "));
    await shot("rec-9-pinned-two.png");
    await chipTab("전체"); const n0 = (await cards()).length; const id0 = c[0].id;
    await ev(`window.__h.click(window.__h.btn('기록 쓰기', ${A('article[data-recid="' + id0 + '"]')}))`); await sleep(500);
    ok("카드의 [기록 쓰기]가 그 상담을 입력 줄에 엶(일시 · 구분 그대로)", /예정 상담을 열었습니다/.test(await aTxt()) && /12월 12일 오후 2:00/.test(await ev(`${A('[data-rtag="at"]')}.textContent`)) && /학생 상담/.test(await ev(`${A('[data-rtag="sub"]')}.textContent`)));
    await setText("진로 이야기. **다음 상담은 1월.**"); await ev(`window.__h.click(window.__h.btn('상담 완료로 남기기', window.__h.aside()))`); await sleep(900);
    await chipTab("전체"); c = await cards(); const same = c.find((x) => x.id === id0);
    ok("같은 줄이 완료로 바뀌고 새 줄은 안 생김", same && /완료/.test(same.t) && c.length === n0, c.length + "건 / " + (same ? same.t.slice(0, 60) : "없음"));
    await shot("rec-10-completed.png");
    // 9) 취소
    await chipTab("전체"); const pc = (await cards()).filter((x) => /후속 필요/.test(x.t));
    if (pc.length) { await ev(`window.__h.click(window.__h.btn('취소', ${A('article[data-recid="' + pc[0].id + '"]')}))`); await sleep(900); }
    const rawC = JSON.parse(await ev("localStorage.getItem('hada-v3-rec')")), cx = pc.length ? rawC.L.find((x) => x.id === pc[0].id) : null;
    ok("후속 필요 카드 [취소] → 저장 st 취소 · 맨 위 자리에서 빠짐", cx && cx.st === "취소" && !(await cards()).some((x) => /후속 필요/.test(x.t)), cx && cx.st);
    // 10) 375px 폭 보조창(앱 화면은 데스크톱 틀 — 보조창을 375px로 줄여 넘침을 봄)
    await ev(`(()=>{ const a = window.__h.aside(); a.style.width = '375px'; a.style.minWidth = '375px'; a.style.maxWidth = '375px'; })()`); await sleep(400);
    await openW(); await clickIn("기록 종류", "상담"); await clickIn("기록 구분", "학부모 상담"); await typeSlash(); await until(`!!${slashPop}`, 4000);
    const ov = await ev(`(()=>{ const a = window.__h.aside(), r = a.getBoundingClientRect(); const out = [...a.querySelectorAll('article,hada-doc,input,button,[role=listbox],[role=option]')].filter(e => e.getBoundingClientRect().width > 0 && (e.getBoundingClientRect().right > r.right + 0.5 || e.getBoundingClientRect().left < r.left - 0.5)); return { w: Math.round(r.width), asideScroll: a.scrollWidth, asideClient: a.clientWidth, kids: out.length, who: out.map((e) => e.tagName + ':' + e.textContent.trim().slice(0, 10) + ':' + Math.round(e.getBoundingClientRect().right)).join(' '), listbox: (()=>{ const P = a.querySelector('hada-doc').shadowRoot.querySelector('.pop'); if (!P) return false; const q = P.getBoundingClientRect(); return q.left >= 0 && q.right <= innerWidth; })() }; })()`);
    ok("375px 폭 보조창이 넘치지 않음(입력 줄 · 슬래시 메뉴 · 칩)", ov.w === 375 && ov.asideScroll <= ov.asideClient + 1 && ov.kids === 0 && ov.listbox, JSON.stringify(ov));
    await shot("rec-11-375.png");
  } catch (e) { ok("시험 중 예외", false, String(e.message || e).slice(0, 300)); }
  ok("콘솔 오류 0", errs.length === 0, errs.slice(0, 3).join(" / "));
  fs.writeFileSync(path.join(OUT, "rec-check.json"), JSON.stringify(res, null, 1));
  console.log(res.filter((r) => r[1]).length + "/" + res.length + " 통과 · 캡처 " + OUT);
  cp.spawnSync("taskkill", ["/pid", String(br.pid), "/T", "/F"]); srv.close(); process.exit(res.every((r) => r[1]) ? 0 : 1);
})();
