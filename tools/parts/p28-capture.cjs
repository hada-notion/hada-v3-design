// node tools/parts/p28-capture.cjs [PROBE=1] — C-P28 직원 초대 창 조각 뜨기(앱 실제 화면: 설정 › 권한 [직원 초대] — docs/app/permstd.html)
// 앞에서 docs/index.html?srv=0&demo=1을 먼저 열어 예시 데이터를 채움. 조각 = tools/parts/p28/p28-*.html(env OUT으로 바꿈). 장에서 손으로 따로 그리지 않음.
const fs = require("fs"), path = require("path"), http = require("http"), cp = require("child_process");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "..", "..", "docs"), OUT = process.env.OUT || path.join(__dirname, "p28"), PROBE = !!process.env.PROBE;
fs.mkdirSync(OUT, { recursive: true });
const W = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : f.endsWith(".js") ? "text/javascript" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const saver = cp.spawn("node", [path.join(__dirname, "p37-save.cjs"), OUT, "5195"], { stdio: "ignore" }); await W(700);
  const b = await chromium.launch(), errs = [], base = "http://127.0.0.1:" + srv.address().port;
  const pg = await b.newPage({ viewport: { width: 1440, height: 900 } }); pg.on("pageerror", (e) => errs.push(e.message));
  await pg.goto(base + "/index.html?srv=0&demo=1"); await W(3000);
  await pg.goto(base + "/app/permstd.html?srv=0"); await W(3200);
  await pg.addScriptTag({ path: path.join(__dirname, "p37-snap.js") }); await W(300);
  const DLG = "[...document.querySelectorAll('div')].filter(x=>x.textContent.includes('직원 초대')&&x.textContent.includes('초대 발송')&&x.getBoundingClientRect().width>=400&&x.getBoundingClientRect().width<=470).sort((a,b)=>a.textContent.length-b.textContent.length)[0]";
  const snap = async (name) => {
    const r = await pg.evaluate("(()=>{const e=" + DLG + ";return e?Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height):'none'})()");
    console.log(name, r);
    if (r !== "none" && !PROBE) console.log(await pg.evaluate("window.SNAP(" + DLG + ",'" + name + "')"));
  };
  await pg.evaluate(() => [...document.querySelectorAll("button")].filter((e) => e.textContent.trim() === "직원 초대" && e.getBoundingClientRect().width > 0)[0].click()); await W(900);
  await snap("p28-inv-empty");
  const inp = pg.locator("input[type=text],input:not([type])").first();
  await inp.click(); await pg.keyboard.type("seoyeon@example"); await W(500); await snap("p28-inv-bad");
  await pg.keyboard.type(".com"); await W(500); await snap("p28-inv-ready");
  const opts = await pg.evaluate(() => [...document.querySelectorAll("select")].map((s) => [...s.options].map((o) => o.textContent).join("/")));
  console.log("select 목록", JSON.stringify(opts));
  await b.close(); saver.kill(); srv.close(); console.log(errs);
})();
