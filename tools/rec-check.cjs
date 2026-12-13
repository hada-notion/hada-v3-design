// node tools/rec-check.cjs [캡처 폴더] — 기록 · 상담 · 일정 잇기(tools/rec-store.js) 확인: docs/app을 Edge headless(CDP)로 열어 눌러 보고 캡처(rec-*.png)
// 체험(demo) 재원생 김서연의 기록 탭: 상담 체크 · 기록 속성 태그 → 메모 · 상담(슬래시 블록 · 마크다운) → 상담 메뉴 피드 · 홈 캘린더에 보임 → 앞날 상담 카드 → 눌러 쓰고 남기면 같은 줄 완료 · 후속 필요 취소 · 375px · 콘솔 오류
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
  const ev0 = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result && r.result.exceptionDetails) throw new Error("평가 오류: " + JSON.stringify(r.result.exceptionDetails.exception || r.result.exceptionDetails.text).slice(0, 300) + " ← 식: " + String(expr).slice(0, 160)); return r.result && r.result.result ? r.result.result.value : undefined; };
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
  // 기록 탭은 재원생 서랍에만 있다(신규문의 학생은 상담 탭만 — 대표 261213). 학생 추가는 신규문의 → 수강등록으로만 되므로, 시험은 체험(demo) 데이터의 재원생을 쓰고 상담 · 메모 기록만 비워 시작한다.
  const enrTab = async () => { await ev(`window.postMessage({ hada: 1, goto: 1, rs: 3, ss: 2 }, '*')`); await until(`/^재원생/.test((document.querySelector('h1') || {}).textContent || '')`, 4000); await sleep(500); };   // 학생 메뉴 [3,2] = 재원생(앱 껍데기가 화면에 보내는 이동 신호와 같음)
  const open = async (scr, name) => { await go(scr); await ev(H); if (scr === "stu") await enrTab(); await ev(`(()=>{ const L = [...document.querySelectorAll('body *')].filter(x => window.__h.txt(x) === ${JSON.stringify(name)} && !x.closest('aside')); const e = L[L.length - 1]; e && window.__h.click(e); return !!e; })()`); await until(`!!window.__h.aside() && window.__h.aside().innerText.startsWith(${JSON.stringify(name)})`); await ev(`window.__h.click(window.__h.btn('기록', window.__h.aside()))`); await sleep(500); };
  const until = async (expr, ms) => { for (let i = 0; i < (ms || 3000) / 100; i++) { if (await ev(expr)) return true; await sleep(100); } return false; };
  const chipTab = async (t) => { if (t === "쓰기") t = "전체"; await ev(`window.__h.click([...window.__h.aside().querySelectorAll('[aria-label="기록 거르기"] button')].find(e => window.__h.txt(e).replace(/\\s*[0-9]+$/, '') === ${JSON.stringify(t)}))`); await sleep(900); };
  const openW = async () => { await ev(`window.__h.click(${A('[data-recbox]')})`); await until(`!!${A('button[aria-label="작성 도움말"]')}`, 3000); };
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
  const typeSlash = async () => { if (await ev(`!!${A('[data-rdd]')}`)) for (const type of ["keyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }); await sleep(300);   /* 진짜 Esc 키(열린 고르기 창 하나만 닫힘 — 창에 직접 쏘는 가짜 신호는 보조창까지 닫음, 규칙 5-9) */ const getR0 = () => ev(`(()=>{ const d = ${A("hada-doc")}; d.value = []; d.scrollIntoView({ block: 'center' }); const q = d.shadowRoot.querySelector('.ed').firstElementChild.getBoundingClientRect(); return { x: q.left + 4, y: q.top + q.height / 2 }; })()`);
    for (let t = 0; t < 3; t++) { const R0 = await getR0(); await sleep(200); if (!(await ev(`(()=>{ const e = document.elementFromPoint(${R0.x}, ${R0.y}); return !!e && !!window.__h.aside() && window.__h.aside().contains(e); })()`))) continue;   /* 점이 보조창 밖이면(줄이 아직 움직이는 중) 누르지 않음 — 밖을 누르면 보조창이 닫힘 */   /* 열린 고르기 창이 닫히며 줄이 움직일 수 있어 편집기에 포커스가 갈 때까지 다시 누름 */
      for (const type of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type, x: R0.x, y: R0.y, button: "left", clickCount: 1 });
      await sleep(300); if (await ev(`!!document.activeElement && document.activeElement.tagName === 'HADA-DOC'`)) break; }
    await sleep(200); await send("Input.insertText", { text: "/" }); await sleep(200); };
  const slashPop = `(${A("hada-doc")}.shadowRoot.querySelector('.pop[data-kind=block]'))`;
  const setAt = async (v) => { await ddOpen("at"); await ev(`(()=>{ const i = ${A("input[type=datetime-local]")}; i.value = ${JSON.stringify(v)}; i.dispatchEvent(new Event('input', { bubbles: true })); })()`); await sleep(300); };
  const save = async () => { await ev(`window.__h.key(${A("hada-doc")}, 'Enter', true)`); await sleep(900); };
  const aTxt = () => ev("window.__h.aside().innerText.split('\\n').join(' ')");
  // 체험(demo) 데이터로 시작: 입구(index.html?demo=1)를 한 번 열어 예시 학원을 채우고(김서연은 재원생), 상담 · 메모 기록(hada-v3-rec)만 비워 이 시험의 빈 상태 가정에 맞춤
  const seedStu = async () => { await send("Page.navigate", { url: base + "/index.html?demo=1" }); await sleep(1500); for (let i = 0; i < 60 && !(await ev("localStorage.getItem('hada-v3-demo') != null")); i++) await sleep(150);
    await ev("localStorage.setItem('hada-v3-rec', JSON.stringify({ v: 1, L: [] })); true");
    await go("stu"); await ev(H); await enrTab(); return !!(await ev(`new RegExp(${JSON.stringify(NAME)}).test(document.body.innerText)`)); };
  const dayAt = (o, hm) => { const x = new Date(Date.now() + o * 864e5), p = (n) => String(n).padStart(2, "0"); return { iso: x.getFullYear() + "-" + p(x.getMonth() + 1) + "-" + p(x.getDate()) + "T" + hm, dot: x.getFullYear() + "." + p(x.getMonth() + 1) + "." + p(x.getDate()) + " " + hm, m: x.getMonth() + 1, d: x.getDate() }; };
  const PAST = dayAt(-2, "15:00"), FUT = dayAt(3, "14:00"), OLD = dayAt(-9, "15:00");   // 지난 학부모 상담 · 앞으로의 학생 상담 · 후속 필요 줄
  try {
    ok("체험 데이터의 재원생 " + NAME + " 으로 시작(기록은 비움)", await seedStu());
    // 1) 빈 상태 — 기록 탭 쓰기 칩 · 전체 칩
    await open("stu", NAME);
    ok("처음엔 기록이 없음: 접힌 입력칸(편집기만) · 보기 방식 피드 · 목록 · 캘린더 · 거르기 전체 · 상담 · 메모 + 안내", (await cards()).length === 0 && /아직 기록이 없습니다/.test(await aTxt()) && !!(await ev(`!!${A("hada-doc")} && !${A('[data-rtag="sub"]')} && !${A('[role=checkbox]')} && ['피드', '목록', '캘린더'].every((t) => !!window.__h.btn(t, window.__h.aside()))`)) && !/단축키/.test(await aTxt()) && (await ev(`[...${A('[aria-label="기록 거르기"]')}.querySelectorAll('button')].map(e => window.__h.txt(e).replace(/\\s*[0-9]+$/, '')).join(',')`)) === "전체,상담,메모");
    await shot("rec-1-empty.png");
    await openW(); ok("입력칸을 누르면 펼침: 구분 태그(첫 값 = 메모 · 학습) · 상담 체크박스 없음 · ? · 취소 · 기록 남기기 · 도움말은 접힘", !!(await ev(`!${A('[role=checkbox]')} && /학습/.test(${A('[data-rtag="sub"]')}.textContent) && !${A('[data-rtag="how"]')} && !!${A('[data-rtag="sub"]')} && !!${A('button[aria-label="작성 도움말"]')} && !!window.__h.btn('취소', window.__h.aside()) && !!window.__h.btn('기록 남기기', window.__h.aside()) && !${A('[data-recbox] [role=note]')}`)));
    await ev(`window.__h.click(${A('button[aria-label="작성 도움말"]')})`); await sleep(400); ok("? 를 누르면 단축키 도움말이 펼침", /블록 고르기/.test(await ev(`(${A('[role=note]')}||{}).textContent||''`))); await ev(`window.__h.click(${A('button[aria-label="작성 도움말"]')})`); await sleep(300);
    // 2) 메모(생활) 남기기
    ok("구분 태그 한 칸이 종류까지 정함 — 누르면 상담(학생 · 학부모) 아래 메모(학습 · 생활 · 연락 · 행정)", (await ddOpts("sub")) === "학생 상담,학부모 상담,학습,생활,연락,행정");
    await clickIn("기록 구분", "생활"); await setText("점심시간 급식 알레르기 확인함."); await save();
    await chipTab("전체"); let c = await cards(); ok("메모를 남기면 전체 칩에 1건(메모 · 생활)", c.length === 1 && /생활/.test(c[0].t), c.length + "건");
    // 3) 학부모 상담(완료): 상담 → 학부모 상담 → 상대 · 방식 · 일시 · / 블록 · 마크다운
    await openW(); await clickIn("기록 구분", "학부모 상담"); await sleep(300);
    ok("학부모 상담이면 상대(어머니·아버지·기타)·방식·일시 태그가 나옴", !!(await ev(`!!${A('[data-rtag="how"]')} && !!${A('[data-rtag="at"]')}`)) && (await ddOpts("who")) === "어머니,아버지,기타");
    await clickIn("상담 상대", "아버지"); await clickIn("상담 방식", "방문"); await setAt(PAST.iso);
    await typeSlash(); ok("/ 를 치면 블록 고르기 메뉴(공용 편집기)", await until(`!!${slashPop}`, 4000), await ev(`${A("hada-doc")}.shadowRoot.querySelector(".ed").innerHTML.slice(0,120) + " / " + (document.activeElement && document.activeElement.tagName)`)); await shot("rec-2-slash.png");
    await ev(`[...${slashPop}.querySelectorAll('button')].find(e => /제목 1/.test(e.textContent)).click()`); await sleep(500);
    ok("블록을 고르면 그 줄이 제목 블록이 됨", await ev(`${A("hada-doc")}._read()[0].t === 'h1'`));
    await setText("# 진학 상담\n- 수학은 심화반 희망\n- 영어는 **독해** 보강\n1. 12월 말까지 결정\n2. 1월 시작\n[] 시간표 안내 문자 발송\n> 형제와 같은 시간대를 원하심\n---\n끝"); await save();
    await chipTab("상담"); c = await cards(); ok("상담 칩: 학부모 상담 1건 · 완료 · 아버지 · 방문", c.length === 1 && /학부모 상담/.test(c[0].t) && /완료/.test(c[0].t) && /아버지s*방문/.test(c[0].t), c[0].t.slice(0, 90));
    await ev(`window.__h.click(${A('article[data-recid="' + c[0].id + '"] [role=button]')})`); await sleep(500);
    ok("펼치면 마크다운이 블록(제목 · 목록 · 번호 · 체크 · 인용 · 구분선 · 굵게)", await ev(`(()=>{ const a = ${A('article[data-recid="' + c[0].id + '"]')}, t = a.innerText; return /진학 상담/.test(t) && /•/.test(t) && /1\\./.test(t) && /☐/.test(t) && !/\\*\\*/.test(t) && !!a.querySelector('div[style*="border-top:1px solid #E3E1DC"]') && !!a.querySelector('span[style*="font-weight:700"]'); })()`));
    await shot("rec-3-saved-expanded.png");
    await chipTab("메모"); ok("메모 칩 1건 · 전체 칩 2건(최신 위)", (await cards()).length === 1 && (await (async () => { await chipTab("전체"); const x = await cards(); return x.length === 2 && /생활/.test(x[0].t) && /학부모 상담/.test(x[1].t); })()));
    // 4) 학생 상담 예정(앞으로의 일시, 본문 없이) → 쓰기 칩 아래 고정 자리
    await openW(); await clickIn("기록 구분", "학생 상담"); await sleep(300);
    ok("학생 상담이면 상대 태그 없음, 방식·일시 태그는 있음", !(await ev(`!!${A('[data-rtag="who"]')}`)) && !!(await ev(`!!${A('[data-rtag="how"]')} && !!${A('[data-rtag="at"]')}`)));
    await clickIn("상담 방식", "전화"); await setAt(FUT.iso); await save();
    c = await cards(); ok("앞날 상담은 피드 맨 위에 예정 태그로(최신 순) · 지난 기록은 그 아래", c.length === 3 && /학생 상담/.test(c[0].t) && /예정/.test(c[0].t) && !/완료/.test(c[0].t) && /학부모 상담/.test(c[1].t + c[2].t), c[0] && c[0].t.slice(0, 80));
    await shot("rec-4-planned-pinned.png");
    // 5) 상담 메뉴
    await go("cnstd"); await ev(H); await ev(`window.__h.click([...document.querySelectorAll("[role=tab]")].find(e => /^피드/.test(window.__h.txt(e))))`); await sleep(1000);
    const cons = await ev("document.body.innerText");
    ok("상담 메뉴 피드에 두 상담(김서연 학부모 상담 · 김서연 상담)이 일시와 함께 보임, 메모는 없음", /김서연 학부모 상담/.test(cons) && /김서연 상담/.test(cons) && cons.includes(PAST.dot) && cons.includes(FUT.dot) && !/생활/.test(cons) && /학생 상담/.test(cons));
    ok("상담 메뉴 보기 탭(이번주 · 캘린더 · 피드 · 상담 현황)과 카드의 상태 태그(예정 · 완료)", ["이번주", "캘린더", "피드", "상담 현황"].every((t) => cons.includes(t)) && /예정/.test(cons) && /완료/.test(cons));
    await shot("rec-5-consult.png");
    // 6) 홈 › 캘린더(보기 전용, 옛 일정 Sched 은퇴 261212 뒤 상담 블록을 이어받음): 상담 두 건이 칩으로 보이고, 누르면 안내창(저장 · 삭제 단추 없음)
    await go("homecalstd"); await ev(H);
    const chips = await ev(`[...document.querySelectorAll('.cal-ev')].map(e => window.__h.txt(e))`);
    ok("홈 캘린더에 학부모 상담(이번 주의 지난 날)이 칩으로 보임(앞날 상담은 다음 주일 수 있어 상담 메뉴에서 확인)", chips.some((t) => /김서연.*학부모 상담/.test(t)), JSON.stringify(chips.slice(0, 8)));
    await shot("rec-6-homecal.png");
    for (let t = 0; t < 4; t++) { await ev(`window.__h.click([...document.querySelectorAll('.cal-ev')].find(e => /김서연.*학부모 상담/.test(e.textContent)))`); if (await until(`!!document.querySelector('[data-calsrcpop]')`, 4000)) break; }
    const pop = await ev(`((document.querySelector('[data-calsrcpop]') || {}).innerText || '').replace(/\\s+/g, ' ')`);
    ok("칩을 누르면 안내창에 상담 · 김서연 · 원본 이동이 보이고 저장 · 삭제 단추는 없음", /김서연/.test(pop) && /상담/.test(pop) && /원본/.test(pop) && !/저장|삭제/.test(pop), pop.slice(0, 120));
    await shot("rec-7-homecal-pop.png");
    // 7) 일정에서 상담 잡기는 옛 Sched와 함께 빠짐(홈 캘린더는 보기 전용). 뒤 단계(학생 기록 · 취소)가 쓰는 '후속 필요' 줄(12/2 15:00 학부모 상담, 지난 날짜)은 직접 저장해 둠.
    await go("stu");
    await ev(`(()=>{ const r = JSON.parse(localStorage.getItem('hada-v3-rec') || '{"v":1,"L":[]}'); r.L.push({ id: 'seed-sched-1202', kind: '상담', sub: '학부모 상담', at: '${OLD.iso}', st: '예정', stu: ['${NAME}'], who: '어머니', how: '전화', by: '강하다', md: '' }); localStorage.setItem('hada-v3-rec', JSON.stringify(r)); })()`);
    // 8) 학생 기록: 쓰기 칩 = 예정(위) → 후속 필요(아래). 눌러 쓰고 남기면 같은 줄이 완료
    await open("stu", NAME); c = await cards();
    const iP = c.findIndex((x) => /예정/.test(x.t) && !/후속/.test(x.t)), iF = c.findIndex((x) => /후속 필요/.test(x.t));
    ok("피드에 예정 상담(앞날)이 맨 위, 후속 필요(옛 날짜)가 그 아래", iP === 0 && iF > iP && c.filter((x) => /후속 필요/.test(x.t)).length === 1, c.map((x) => x.t.slice(0, 40)).join(" // "));
    c = [c[iP], c[iF]];
    await shot("rec-9-pinned-two.png");
    await chipTab("전체"); const n0 = (await cards()).length; const id0 = c[0].id;
    await ev(`window.__h.click(window.__h.btn('기록 작성', ${A('article[data-recid="' + id0 + '"]')}))`); await sleep(500);
    ok("카드의 [기록 작성]가 그 상담을 입력 줄에 엶(일시 · 구분 그대로)", /예정 상담을 열었습니다/.test(await aTxt()) && new RegExp(FUT.m + "월 " + FUT.d + "일 오후 2:00").test(await ev(`${A('[data-rtag="at"]')}.textContent`)) && /학생 상담/.test(await ev(`${A('[data-rtag="sub"]')}.textContent`)));
    await setText("진로 이야기. **다음 상담은 1월.**"); await ev(`window.__h.click(window.__h.btn('상담 완료로 남기기', window.__h.aside()))`); await sleep(900);
    await chipTab("전체"); c = await cards(); const same = c.find((x) => x.id === id0);
    ok("같은 줄이 완료로 변경되고 새 줄은 안 생김", same && /완료/.test(same.t) && c.length === n0, c.length + "건 / " + (same ? same.t.slice(0, 60) : "없음"));
    await shot("rec-10-completed.png");
    // 9) 취소
    await chipTab("전체"); const pc = (await cards()).filter((x) => /후속 필요/.test(x.t));
    if (pc.length) { await ev(`window.__h.click(window.__h.btn('취소', ${A('article[data-recid="' + pc[0].id + '"]')}))`); await sleep(900); }
    const rawC = JSON.parse(await ev("localStorage.getItem('hada-v3-rec')")), cx = pc.length ? rawC.L.find((x) => x.id === pc[0].id) : null;
    ok("후속 필요 카드 [취소] → 저장 st 취소 · 맨 위 자리에서 빠짐", cx && cx.st === "취소" && !(await cards()).some((x) => /후속 필요/.test(x.t)), cx && cx.st);
    // 10) 375px 폭 보조창(앱 화면은 데스크톱 틀 — 보조창을 375px로 줄여 넘침을 봄)
    await ev(`(()=>{ const a = window.__h.aside(); a.style.width = '375px'; a.style.minWidth = '375px'; a.style.maxWidth = '375px'; })()`); await sleep(400);
    await openW(); await clickIn("기록 구분", "학부모 상담"); await typeSlash(); await until(`!!${slashPop}`, 4000);
    const ov = await ev(`(()=>{ const a = window.__h.aside(), r = a.getBoundingClientRect(); const out = [...a.querySelectorAll('article,hada-doc,input,button,[role=listbox],[role=option]')].filter(e => e.getBoundingClientRect().width > 0 && (e.getBoundingClientRect().right > r.right + 0.5 || e.getBoundingClientRect().left < r.left - 0.5)); return { w: Math.round(r.width), asideScroll: a.scrollWidth, asideClient: a.clientWidth, kids: out.length, who: out.map((e) => e.tagName + ':' + e.textContent.trim().slice(0, 10) + ':' + Math.round(e.getBoundingClientRect().right)).join(' '), listbox: (()=>{ const P = a.querySelector('hada-doc').shadowRoot.querySelector('.pop'); if (!P) return false; const q = P.getBoundingClientRect(); return q.left >= 0 && q.right <= innerWidth; })() }; })()`);
    ok("375px 폭 보조창이 넘치지 않음(입력 줄 · 슬래시 메뉴 · 칩)", ov.w === 375 && ov.asideScroll <= ov.asideClient + 1 && ov.kids === 0 && ov.listbox, JSON.stringify(ov));
    await shot("rec-11-375.png");
  } catch (e) { ok("시험 중 예외", false, String(e.message || e).slice(0, 300)); }
  ok("콘솔 오류 0", errs.length === 0, errs.slice(0, 3).join(" / "));
  fs.writeFileSync(path.join(OUT, "rec-check.json"), JSON.stringify(res, null, 1));
  console.log(res.filter((r) => r[1]).length + "/" + res.length + " 통과 · 캡처 " + OUT);
  cp.spawnSync("taskkill", ["/pid", String(br.pid), "/T", "/F"]); srv.close();
  for (let i = 0; i < 10; i++) { try { fs.rmSync(ud, { recursive: true, force: true }); break; } catch (e) { await new Promise((r) => setTimeout(r, 300)); } }   /* 이 도구가 만든 임시 브라우저 프로필(rec-edge-*)만 지움 — regress와 같게, 브라우저가 파일을 놓을 때까지 잠깐 다시 시도 */
  process.exit(res.every((r) => r[1]) ? 0 : 1);
})();
