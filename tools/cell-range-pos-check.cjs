// 날짜 칸 입력창 자리·유지 시험(대표 261214 "열렸다 바로 닫혀 · 입력창이 칸이 아닌 곳에 떠") — 좁은 화면(1366×768)에서 보조창이 열려 표가 밀리는 길 포함.
//   node tools/cell-range-pos-check.cjs      (docs를 임시 http로 열고 rebuild 된 docs/app/stu.html을 씀)
// 검사: 재원생 '생년월일' 칸 — ① 다른 칸을 고른 뒤 이 칸을 한 번 더 눌러 연 입력창이 1.5초 뒤에도 남음 ② 입력창이 칸과 ±2px 안에 겹침
//        ③ 표를 옆으로 밀어도 입력창이 칸을 따라감 ④ Esc 두 번 뒤 더블클릭으로도 열려 유지됨
const http = require("http"), fs = require("fs"), path = require("path");
const DOCS = path.join(__dirname, "..", "docs");
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };
const srv = http.createServer((q, s) => { let f = path.join(DOCS, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); s.end(d); }); });
(async () => {
  let chromium; try { ({ chromium } = require("playwright")); } catch (e) { console.error("playwright 없음 — 브라우저 경로를 알려 주고 멈춤"); process.exit(2); }
  await new Promise((r) => srv.listen(0, r)); const B = "http://localhost:" + srv.address().port, bad = [];
  const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) bad.push(m); };
  const br = await chromium.launch();
  for (const [W, H] of [[1600, 960], [1366, 768]]) {
    const pg = await (await br.newContext({ viewport: { width: W, height: H } })).newPage();
    try {
      await pg.goto(B + "/index.html?demo=1"); await pg.waitForTimeout(1000); await pg.goto(B + "/app/stu.html?srv=0"); await pg.waitForTimeout(1500);
      await pg.getByRole("button", { name: "재원생" }).first().click(); await pg.waitForTimeout(1200);
      const cell = pg.getByText(/\d{4}\/\d{1,2}\/\d{1,2}\(.\)/).nth(2);
      const info = () => cell.evaluate((e) => { const c = e.closest("[data-colid]") || e.parentElement, r = document.querySelector("hada-range"); if (!r) return { rg: 0 }; const a = c.getBoundingClientRect(), b = r.getBoundingClientRect(); return { rg: document.querySelectorAll("hada-range").length, dx: Math.round(b.left - a.left), dy: Math.round(b.top - a.top), dw: Math.round(b.width - a.width), pi: (r.shadowRoot.getElementById('pi') || {}).textContent || '' }; });
      await pg.getByText(/^(남|여)학생$/).first().click(); await pg.waitForTimeout(400);
      await cell.click(); await pg.waitForTimeout(600); await cell.click(); await pg.waitForTimeout(1500);
      let g = await info(); const near = (x) => x.rg === 1 && Math.abs(x.dx) <= 2 && Math.abs(x.dy) <= 2;
      ok(g.rg === 1, W + ": 한 번 더 누른 날짜 입력창이 1.5초 뒤에도 남음"); ok(near(g), W + ": 입력창이 칸과 ±2px 겹침 " + JSON.stringify(g)); ok(g.dw <= 4, W + ": 날짜만인 칸은 입력창 폭이 칸 폭 안(시간 자리 없음) " + g.dw); ok(!/Shift/.test(g.pi), W + ": 날짜 하나 칸은 기간 안내 숨김 '" + g.pi + "'");
      await pg.evaluate(() => { const t = [...document.querySelectorAll("*")].find((x) => x.scrollWidth > x.clientWidth + 5 && /auto|scroll/.test(getComputedStyle(x).overflowX) && x.querySelector("[data-cs]")); if (t) t.scrollLeft += 60; });
      await pg.waitForTimeout(500); g = await info(); ok(near(g), W + ": 표를 밀어도 입력창이 칸을 따라감 " + JSON.stringify(g));
      await pg.keyboard.press("Escape"); await pg.keyboard.press("Escape"); await pg.waitForTimeout(500);
      await cell.dblclick(); await pg.waitForTimeout(1500); g = await info(); ok(g.rg === 1, W + ": Esc 뒤 더블클릭으로 열려 유지됨");
    } catch (e) { bad.push(W + " 시험 실패: " + e.message); console.log("✗ " + W + " 시험 실패: " + e.message); }
    await pg.close();
  }
  await br.close(); srv.close(); console.log(bad.length ? "문제 " + bad.length + "개" : "문제 0개"); process.exit(bad.length ? 1 : 0);
})();
