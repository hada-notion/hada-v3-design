// node tools/parts/p19-capture.cjs [PROBE=1] — C-P19 날짜 입력창 · 달력 조각 뜨기(앱 실제 화면: 학생 재원생 보조창 생년월일 · 같은 화면 표 칸)
// 앞에서 docs/index.html?srv=0&demo=1을 먼저 열어 예시 데이터를 채움. <hada-range>는 그림자 DOM이라 real-snap.js(p37-snap.js 사본 — 그림자 안쪽을 풀어서 뜸)를 씀.
// 조각 = tools/parts/p19/p19-*.html(env OUT으로 바꿈). 장에서 손으로 따로 그리지 않음.
const fs = require("fs"), path = require("path"), http = require("http"), cp = require("child_process");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "..", "..", "docs"), OUT = process.env.OUT || path.join(__dirname, "p19"), PROBE = !!process.env.PROBE;
fs.mkdirSync(OUT, { recursive: true });
const W = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : f.endsWith(".js") ? "text/javascript" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const saver = cp.spawn("node", [path.join(__dirname, "p37-save.cjs"), OUT, "5195"], { stdio: "ignore" }); await W(700);
  const b = await chromium.launch(), errs = [], base = "http://127.0.0.1:" + srv.address().port;
  const fresh = async (app, vp) => {
    const pg = await b.newPage({ viewport: vp || { width: 1440, height: 900 } }); pg.on("pageerror", (e) => errs.push(e.message));
    await pg.goto(base + "/index.html?srv=0&demo=1"); await W(3000);
    await pg.goto(base + "/app/" + app + ".html?srv=0"); await W(3200);
    await pg.addScriptTag({ path: path.join(__dirname, "p19-snap.js") }); await W(300); return pg;
  };
  const snapIn = async (pg, sel, name) => {   // sel = hada-range 그림자 안 요소 선택자(.row · .pop)
    const r = await pg.evaluate((sel) => { const h = document.querySelector("hada-range"), e = h && h.shadowRoot && h.shadowRoot.querySelector(sel); if (!e) return "none"; const x = e.getBoundingClientRect(); return Math.round(x.width) + "x" + Math.round(x.height); }, sel);
    console.log(name, r);
    if (r !== "none" && !PROBE) console.log(await pg.evaluate(async ([sel, name]) => window.SNAP(document.querySelector("hada-range").shadowRoot.querySelector(sel), name), [sel, name]));
  };
  const snapRows = async (pg, name) => {   // 입력창 두 줄(날짜 · 시각)만 — 달력(.pop)은 잠깐 숨기고 따로 뜸
    await pg.evaluate(() => { document.querySelector("hada-range").shadowRoot.getElementById("pop").style.display = "none"; });
    await snapIn(pg, ".rows", name);
    await pg.evaluate(() => { document.querySelector("hada-range").shadowRoot.getElementById("pop").style.display = ""; });
  };
  const snapEl = async (pg, js, name) => {   // 앱 화면 요소(그림자 밖) 하나 — js는 요소를 돌려주는 식
    const ok = await pg.evaluate(`!!(${js})`); console.log(name, ok ? "ok" : "none");
    if (ok && !PROBE) console.log(await pg.evaluate(async ([js, name]) => window.SNAP(eval(js), name), [js, name]));
  };
  // 학생(재원생) 보조창 생년월일
  let pg = await fresh("stu");
  await pg.mouse.click(420, 320); await W(800);
  await pg.mouse.click(1240, 557); await W(900);
  await snapIn(pg, ".row", "p19-single-row"); await snapIn(pg, ".pop", "p19-single-pop");
  await pg.keyboard.press("Control+A"); await pg.keyboard.type("2012.02.31"); await W(500);
  await snapIn(pg, ".row", "p19-typed-row");
  await pg.keyboard.press("Enter"); await W(700);   // 없는 날 + Enter = 받지 않고 원래 날짜로
  await snapEl(pg, "(()=>{let a=[...document.querySelectorAll('span,div')].find(e=>e.textContent.trim()==='생년월일'&&!e.children.length&&e.getBoundingClientRect().x>1000);while(a&&a.getBoundingClientRect().width<300)a=a.parentElement;return a})()", "p19-revert-row");
  await pg.keyboard.press("Control+A"); await pg.keyboard.type("2012.02.31"); await W(400);
  // 같은 화면 표 칸(생년월일 칸 두 번 누름) — 보조창과 같은 입력창이 칸 안에 꼭 맞게
  await pg.keyboard.press("Escape"); await W(500);
  await pg.mouse.dblclick(665, 320); await W(900);
  await snapIn(pg, ".row", "p19-cell-row"); await snapIn(pg, ".pop", "p19-cell-pop");
  await pg.close();
  // 기간 = 운영일정 표(레이아웃 > 표) 일시 칸 — 시작일 · 종료일 두 줄 입력창(<hada-range> 기간 꼴) + 달력 + 시각 목록
  pg = await fresh("cal", { width: 1440, height: 1100 });
  await pg.mouse.click(1246, 162); await W(600); await pg.mouse.click(1410, 210); await W(600); await pg.mouse.click(1052, 295); await W(1200);
  await pg.keyboard.press("Escape"); await W(300); await pg.mouse.click(700, 900); await W(300);
  await pg.addScriptTag({ path: path.join(__dirname, "p19-snap.js") }); await W(1000);
  for (let t = 0; t < 4 && !(await pg.$("hada-range")); t++) { await pg.mouse.dblclick(790, 495); await W(1200); }   // 2학기 성적 입력 마감(12.16 하루) 일시 칸
  await snapRows(pg, "p19-range-s-rows"); await snapIn(pg, ".pop", "p19-range-s-pop");
  await pg.evaluate(() => { const r = document.querySelector("hada-range").shadowRoot; const x = [...r.querySelectorAll("#pd button")].find((q) => q.dataset.k === "2026-12-18"); x.dispatchEvent(new MouseEvent("click", { bubbles: true, shiftKey: true })); }); await W(500);
  await snapRows(pg, "p19-range-se-rows"); await snapIn(pg, ".pop", "p19-range-se-pop");
  await pg.evaluate(() => document.querySelector("hada-range").shadowRoot.getElementById("i2").focus()); await W(200);
  await pg.keyboard.press("Control+A"); await pg.keyboard.type("2026.12.10"); await pg.keyboard.press("Enter"); await W(600);   // 끝이 시작보다 앞 → 자리를 바꿈
  await snapRows(pg, "p19-range-swap-rows");
  await pg.evaluate(() => document.querySelector("hada-range").shadowRoot.getElementById("t1").focus()); await W(600);   // 시각 칸 → 시 · 분 목록
  await snapIn(pg, ".pop", "p19-time-pop");
  await pg.close();
  // 화면 머리 날짜 이동 — 출결(날짜 ‹ ›, 누르면 월 고르기) · 운영일정(달 ‹ › [오늘])
  pg = await fresh("attck");
  const NAVJS = "(()=>{const b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='2026년 12월 14일 (월)');return b&&b.parentElement})()";
  await snapEl(pg, NAVJS, "p19-nav-day");
  await pg.mouse.click(1086, 165); await W(700);
  await snapEl(pg, "(()=>{const s=[...document.querySelectorAll('span')].find(e=>e.textContent.trim()==='2026년'&&!e.children.length);return s&&s.parentElement.parentElement})()", "p19-nav-day-pop");
  await pg.close();
  pg = await fresh("cal");
  await snapEl(pg, "(()=>{const b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='오늘');return b&&b.parentElement})()", "p19-nav-month");
  await pg.mouse.click(414, 225); await W(700);
  await snapEl(pg, "(()=>{const s=[...document.querySelectorAll('span')].find(e=>e.textContent.trim()==='2026년'&&!e.children.length);return s&&s.parentElement.parentElement})()", "p19-nav-month-pop");
  await pg.close();
  await b.close(); saver.kill(); srv.close(); console.log(errs);
})();
