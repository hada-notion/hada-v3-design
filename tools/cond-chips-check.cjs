// 걸린 조건 칩 줄 시험(P04b 3차) — 재원생 표: 검색어 + 속성으로 좁히기 필터를 칩으로 보이고 ×로 풀기 · 모두 풀기.
//   node tools/cond-chips-check.cjs   (docs를 임시 http로 열고 rebuild 된 docs/app/stu.html을 씀. 브라우저 경로를 못 찾으면 알려 주고 멈춤)
const http = require("http"), fs = require("fs"), path = require("path");
const DOCS = path.join(__dirname, "..", "docs");
const srv = http.createServer((q, s) => { let f = path.join(DOCS, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); } else { s.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html; charset=utf-8" : f.endsWith(".js") ? "text/javascript; charset=utf-8" : "application/octet-stream" }); s.end(d); } }); });
(async () => {
  let chromium; try { ({ chromium } = require("playwright")); } catch (e) { console.error("playwright 없음 — 브라우저 경로를 알려 주고 멈춤"); process.exit(2); }
  await new Promise((r) => srv.listen(0, r)); const B = "http://localhost:" + srv.address().port;
  const br = await chromium.launch(), pg = await (await br.newContext({ viewport: { width: 1800, height: 900 } })).newPage(), bad = [];
  const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) bad.push(m); };
  const chips = () => pg.locator("[data-condchips] > span").evaluateAll((L) => L.map((e) => (e.innerText || "").trim()));
  try {
    await pg.goto(B + "/index.html?demo=1"); await pg.waitForTimeout(1200);
    await pg.goto(B + "/app/stu.html?srv=0"); await pg.waitForTimeout(1500);
    await pg.getByRole("button", { name: "재원생" }).first().click(); await pg.waitForTimeout(1000);
    ok((await pg.locator("[data-condchips]").count()) === 0, "조건 없음 = 칩 줄 없음");
    await pg.getByRole("button", { name: /검색/ }).first().click(); await pg.waitForTimeout(400);
    const inp = pg.locator("[data-tsin]").first(); await inp.fill("중2"); await pg.waitForTimeout(700);
    let c = await chips(); ok(c.length === 2 && /검색어 중2/.test(c[1] || ""), "검색어 칩: " + JSON.stringify(c));
    await pg.locator("[data-tssg] [role=option]").first().dispatchEvent("mousedown"); await pg.waitForTimeout(900);
    c = await chips(); ok(c.length === 2 && /학년 = 중2/.test(c[1] || "") && !c.some((t) => /검색어/.test(t)), "필터 칩(검색어는 빠짐): " + JSON.stringify(c));
    const n1 = await pg.locator(".tbx-row[data-rsk]").count();
    await pg.locator("[data-condchips] [aria-label$='풀기']").first().click(); await pg.waitForTimeout(900);
    ok((await pg.locator("[data-condchips]").count()) === 0 && (await pg.locator(".tbx-row[data-rsk]").count()) > n1, "칩 × = 조건 풀림(줄 늘어남 " + n1 + " → " + (await pg.locator(".tbx-row[data-rsk]").count()) + ")");
    if (!(await pg.locator("[data-tsin]").count())) { await pg.getByRole("button", { name: /검색/ }).first().click(); await pg.waitForTimeout(400); }
    await pg.locator("[data-tsin]").first().fill("중2"); await pg.waitForTimeout(600);
    await pg.locator("[data-tssg] [role=option]").first().dispatchEvent("mousedown"); await pg.waitForTimeout(700);
    await pg.locator("[data-tsin]").first().fill("하다중").catch(async () => { await pg.getByRole("button", { name: /검색/ }).first().click(); await pg.waitForTimeout(300); await pg.locator("[data-tsin]").first().fill("하다중"); }); await pg.waitForTimeout(700);
    c = await chips(); ok(c.length === 3, "검색어 + 필터 두 칩: " + JSON.stringify(c));
    await pg.getByRole("button", { name: "모두 풀기" }).first().click(); await pg.waitForTimeout(900);
    ok((await pg.locator("[data-condchips]").count()) === 0, "모두 풀기 = 칩 줄 사라짐 · 줄 " + (await pg.locator(".tbx-row[data-rsk]").count()));
  } catch (e) { console.log("✗ 시험 실패: " + e.message.split("\n")[0]); bad.push("예외"); }
  await br.close(); srv.close(); console.log(bad.length ? "문제 " + bad.length + "개" : "문제 0개"); process.exit(bad.length ? 1 : 0);
})();
