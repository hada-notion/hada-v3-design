// node tools/parts/p26-capture.cjs [--snap] [--shots <폴더>] — C-P26 표 줄 편집 장 조각 뜨기(p58 방식: 실제 앱 화면이 그린 DOM을 계산된 CSS 그대로)
// 화면 = docs/app/optstd.html(?srv=0&demo=1, 옵션 설정 표 — 줄 끝 '··· 줄 메뉴'가 있는 편집 표). 상태: 줄 올림(··· 보임) · 줄 메뉴 열림 · 줄 보조창 열림.
// 쓰기: node tools/rebuild.cjs 로 docs/app이 만들어져 있어야 함. 조각 = tools/parts/p26/p26-<상태>-t(타이틀 줄) · -b(본문). 장에서 손으로 따로 그리지 않음.
const fs = require("fs"), path = require("path"), http = require("http"), cp = require("child_process");
const ROOT = path.join(__dirname, "..", ".."), A = process.argv.slice(2), SNAP = A.includes("--snap"), SHOTS = A.includes("--shots") ? path.resolve(A[A.indexOf("--shots") + 1]) : null;
const SLEEP = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const { chromium } = require("playwright");
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, "docs", decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html; charset=utf-8" : f.endsWith(".js") ? "text/javascript" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  let saver = null;
  if (SNAP) { saver = cp.spawn("node", [path.join(__dirname, "p37-save.cjs"), path.join(__dirname, "p26"), "5195"], { stdio: "ignore" }); await SLEEP(600); }
  const b = await chromium.launch(), log = [];
  try {
    for (const st of ["row", "menu", "aside"]) {
      const pg = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
      pg.on("pageerror", (e) => log.push(st + " pageerror " + e.message));
      await pg.goto("http://127.0.0.1:" + srv.address().port + "/app/optstd.html?srv=0&demo=1"); await SLEEP(2200);
      const m = pg.locator('[aria-label="강의실 메뉴"]').first();
      if (st === "row" || st === "menu") { await m.scrollIntoViewIfNeeded(); await m.hover({ force: true }); await SLEEP(400); }
      if (st === "menu") { await m.click({ force: true }); await SLEEP(600); }
      if (st === "aside") {   // 줄 메뉴 ' 열기 · 보조창' 으로 엶(줄을 두 번 누르는 것과 같음)
        await m.hover({ force: true }); await SLEEP(300); await m.click({ force: true }); await SLEEP(500);
        await pg.getByText("열기", { exact: true }).first().click(); await SLEEP(1200);
        const open = await pg.evaluate(() => { const a = document.querySelector("aside[data-aside]"); return !!a && a.getBoundingClientRect().width > 100; });
        if (!open) log.push("aside 보조창이 안 열림");
      }
      if (SNAP) {
        await pg.addScriptTag({ path: path.join(__dirname, "p37-snap.js") });
        const res = await pg.evaluate(async (name) => {
          const t = document.querySelector("h1").parentElement.parentElement, bd = t.nextElementSibling;
          return (await window.SNAP(t, name + "-t")) + " | " + (await window.SNAP(bd, name + "-b"));
        }, "p26-" + st);
        console.log(res);
      }
      if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, st + ".png") }); }
      await pg.close();
    }
  } finally { await b.close(); srv.close(); if (saver) saver.kill(); console.log("log=" + JSON.stringify(log)); }
})().catch((e) => { console.error(e); process.exit(1); });
