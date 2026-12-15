// node tools/parts/p25-capture.cjs [PROBE=1] — C-P25 보강 잡기 창 조각 뜨기(앱 실제 화면: 수업 › 보강 — docs/app/makeupstd.html)
// 앞에서 docs/index.html?srv=0&demo=1을 먼저 열어 예시 데이터를 채움. 조각 = tools/parts/p25/p25-*.html(env OUT으로 바꿈). 장에서 손으로 따로 그리지 않음.
const fs = require("fs"), path = require("path"), http = require("http"), cp = require("child_process");
const { chromium } = require("playwright");
const ROOT = path.join(__dirname, "..", "..", "docs"), OUT = process.env.OUT || path.join(__dirname, "p25"), PROBE = !!process.env.PROBE;
fs.mkdirSync(OUT, { recursive: true });
const W = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : f.endsWith(".js") ? "text/javascript" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const saver = cp.spawn("node", [path.join(__dirname, "p37-save.cjs"), OUT, "5195"], { stdio: "ignore" }); await W(700);
  const b = await chromium.launch(), errs = [], base = "http://127.0.0.1:" + srv.address().port;
  const pg = await b.newPage({ viewport: { width: 1440, height: 900 } }); pg.on("pageerror", (e) => errs.push(e.message));
  await pg.goto(base + "/index.html?srv=0&demo=1"); await W(3000);
  await pg.goto(base + "/app/makeupstd.html?srv=0"); await W(3200);
  await pg.addScriptTag({ path: path.join(__dirname, "p37-snap.js") }); await W(300);
  const DLG = "[...document.querySelectorAll('div')].filter(x=>x.textContent.includes('보강 잡기')&&x.textContent.includes('이 일이 일으키는 것')&&x.getBoundingClientRect().width>=400&&x.getBoundingClientRect().width<=470).sort((a,b)=>a.textContent.length-b.textContent.length)[0]";
  const DONE = DLG.replace("'이 일이 일으키는 것'", "'배정했습니다'");
  const snap = async (name, D = DLG) => {
    const r = await pg.evaluate("(()=>{const e=" + D + ";return e?Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height):'none'})()");
    console.log(name, r);
    if (r !== "none" && !PROBE) console.log(await pg.evaluate("window.SNAP(" + D + ",'" + name + "')"));
  };
  const clickText = (t) => pg.evaluate((t) => { const e = [...document.querySelectorAll("button")].filter((x) => x.textContent.trim() === t && x.getBoundingClientRect().width > 0); e[e.length - 1].click(); }, t);
  const openRow = (nm) => pg.evaluate((nm) => { const r = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && e.textContent.trim() === nm); r[0].click(); }, nm);
  // 1) 새 보강 수업 추가(처음)
  await openRow("김서연"); await W(900); await clickText("보강 잡기"); await W(900);
  await snap("p25-new");
  // 2) 지난 날짜 → 경고 줄
  await pg.evaluate(() => { const d = document.querySelector("input[type=date]"); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(d, "2026-12-01"); d.dispatchEvent(new Event("input", { bubbles: true })); d.dispatchEvent(new Event("change", { bubbles: true })); }); await W(700);
  await snap("p25-past");
  // 3) 날짜를 미래로 되돌리고 배정 → 같은 반 다른 학생에서 '이미 잡힌 보강 수업' 고르기
  await pg.evaluate(() => { const d = document.querySelector("input[type=date]"); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(d, "2026-12-16"); d.dispatchEvent(new Event("input", { bubbles: true })); d.dispatchEvent(new Event("change", { bubbles: true })); }); await W(500);
  await clickText("배정"); await W(1200);
  await snap("p25-done", DONE); await clickText("닫기"); await W(700);
  await openRow("윤서진"); await W(900); await clickText("보강 잡기"); await W(900);
  console.log("select 목록", JSON.stringify(await pg.evaluate(() => [...document.querySelectorAll("select")].map((s) => [...s.options].map((o) => o.textContent).join("/")))));
  await pg.evaluate(() => { const s = document.querySelector("select"); const o = [...s.options].find((x) => x.value); if (o) { s.value = o.value; s.dispatchEvent(new Event("change", { bubbles: true })); } }); await W(700);
  await snap("p25-exist");
  await b.close(); saver.kill(); srv.close(); console.log(errs);
})();
