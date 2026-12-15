// 짝 열(기간 시작 · 끝) 시험 — 클래스 › 수강학생 표 '수강 시작일' ↔ '수강 종료일': 한쪽을 고르면 같은 줄의 짝 칸에 data-csp 약한 테두리가 하나 들어가고, 짝이 아닌 칸을 고르면 없음.
//   node tools/pair-cols-check.cjs   (docs를 임시 http로 열고 rebuild 된 docs/app/enrstd.html을 씀. 브라우저 경로를 못 찾으면 알려 주고 멈춤)
const http = require("http"), fs = require("fs"), path = require("path");
const DOCS = path.join(__dirname, "..", "docs");
const srv = http.createServer((q, s) => { let f = path.join(DOCS, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); } else { s.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html; charset=utf-8" : f.endsWith(".js") ? "text/javascript; charset=utf-8" : "application/octet-stream" }); s.end(d); } }); });
(async () => {
  let chromium; try { ({ chromium } = require("playwright")); } catch (e) { console.error("playwright 없음 — 브라우저 경로를 알려 주고 멈춤"); process.exit(2); }
  await new Promise((r) => srv.listen(0, r)); const B = "http://localhost:" + srv.address().port;
  const br = await chromium.launch(), pg = await (await br.newContext({ viewport: { width: 1800, height: 900 } })).newPage(), bad = [];
  const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) bad.push(m); };
  try {
    await pg.goto(B + "/index.html?demo=1"); await pg.waitForTimeout(1200);
    await pg.goto(B + "/app/enrstd.html?srv=0"); await pg.waitForTimeout(1500);
    await pg.waitForTimeout(500);
    await pg.getByRole("tab", { name: /^수강 \d+/ }).first().click({ timeout: 6000 }).catch(() => {}); await pg.waitForTimeout(800);
    const row = pg.locator(".tbx-row[data-rsk]").first();
    const cells = await row.evaluate((r) => Array.from(r.querySelectorAll("[data-cs]")).map((c) => (c.innerText || "").trim()));
    const iS = 2, iE = 3;   /* 줄 칸 순서: 이름 · 클래스 · 수강 시작일 · 수강 종료일 · 수강 시간 … */
    ok(/\d+\/\d+/.test(cells[iS] || "") && cells.length >= 5, "줄 칸 순서가 시작일(날짜) 다음에 종료일");
    const at = (i) => row.locator("[data-cs]").nth(i);
    await at(iS).click(); await pg.waitForTimeout(500);
    ok((await pg.locator('[data-csp="1"]').count()) === 1, "시작일 고름 → 짝(종료일) 칸에 테두리 1개");
    const where = await row.evaluate((r) => Array.from(r.querySelectorAll("[data-cs]")).findIndex((c) => c.getAttribute("data-csp") === "1"));
    ok(where === iE, "그 칸이 같은 줄의 수강 종료일");
    await at(iE).click(); await pg.waitForTimeout(500);
    ok((await row.evaluate((r) => Array.from(r.querySelectorAll("[data-cs]")).findIndex((c) => c.getAttribute("data-csp") === "1"))) === iS, "종료일 고름 → 시작일에 테두리");
    await at(0).click(); await pg.waitForTimeout(500);
    ok((await pg.locator('[data-csp="1"]').count()) === 0, "짝 아닌 칸 고름 → 테두리 없음");
  } catch (e) { console.log("✗ 시험 실패: " + e.message.split("\n")[0]); bad.push("예외"); }
  await br.close(); srv.close(); console.log(bad.length ? "문제 " + bad.length + "개" : "문제 0개"); process.exit(bad.length ? 1 : 0);
})();
