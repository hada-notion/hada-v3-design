// node tools/parts/p19-capture.cjs [PROBE=1] — C-P19 날짜 입력창 · 달력 조각 뜨기(앱 실제 화면: 학생 재원생 보조창 생년월일 · 같은 화면 표 칸)
// 앞에서 docs/index.html?srv=0&demo=1을 먼저 열어 예시 데이터를 채움. <hada-range>는 그림자 DOM이라 p19-snap.js(p37-snap.js 사본 — 그림자 안쪽을 풀어서 뜸)를 씀.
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
  const fresh = async (app) => {
    const pg = await b.newPage({ viewport: { width: 1440, height: 900 } }); pg.on("pageerror", (e) => errs.push(e.message));
    await pg.goto(base + "/index.html?srv=0&demo=1"); await W(3000);
    await pg.goto(base + "/app/" + app + ".html?srv=0"); await W(3200);
    await pg.addScriptTag({ path: path.join(__dirname, "p19-snap.js") }); await W(300); return pg;
  };
  const snapIn = async (pg, sel, name) => {   // sel = hada-range 그림자 안 요소 선택자(.row · .pop)
    const r = await pg.evaluate((sel) => { const h = document.querySelector("hada-range"), e = h && h.shadowRoot && h.shadowRoot.querySelector(sel); if (!e) return "none"; const x = e.getBoundingClientRect(); return Math.round(x.width) + "x" + Math.round(x.height); }, sel);
    console.log(name, r);
    if (r !== "none" && !PROBE) console.log(await pg.evaluate(async ([sel, name]) => window.SNAP(document.querySelector("hada-range").shadowRoot.querySelector(sel), name), [sel, name]));
  };
  // 학생(재원생) 보조창 생년월일
  let pg = await fresh("stu");
  await pg.mouse.click(420, 320); await W(800);
  await pg.mouse.click(1240, 557); await W(900);
  await snapIn(pg, ".row", "p19-single-row"); await snapIn(pg, ".pop", "p19-single-pop");
  await pg.keyboard.press("Control+A"); await pg.keyboard.type("2012.02.31"); await W(500);
  await snapIn(pg, ".row", "p19-typed-row");
  // 같은 화면 표 칸(생년월일 칸 두 번 누름) — 보조창과 같은 입력창이 칸 안에 꼭 맞게
  await pg.keyboard.press("Escape"); await W(500);
  await pg.mouse.dblclick(665, 320); await W(900);
  await snapIn(pg, ".row", "p19-cell-row"); await snapIn(pg, ".pop", "p19-cell-pop");
  await pg.close();
  await b.close(); saver.kill(); srv.close(); console.log(errs);
})();
