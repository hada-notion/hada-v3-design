// 검색 P04b 시험 — 재원생 표: 돋보기 → 입력 ① 입력창 안 '○건' 개수 ② 낱말을 띄어 쓰면 모두 맞는 줄만(낱말마다 어느 칸이든) ③ 맞는 글자 표시(CSS highlight 'srch') ④ 지우면 표시 사라짐.
//   node tools/search-p04b-check.cjs   (docs를 임시 http로 열고 rebuild 된 docs/app/stu.html을 씀. 브라우저 경로를 못 찾으면 알려 주고 멈춤)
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
    await pg.goto(B + "/app/stu.html?srv=0"); await pg.waitForTimeout(1500);
    await pg.getByRole("button", { name: "재원생" }).first().click(); await pg.waitForTimeout(1000);
    const n0 = await pg.locator(".tbx-row[data-rsk]").count();
    await pg.getByRole("button", { name: /검색/ }).first().click(); await pg.waitForTimeout(500);
    const inp = pg.locator("[data-tsin]").first();
    await inp.fill("하다중"); await pg.waitForTimeout(700);
    const nA = await pg.locator(".tbx-row[data-rsk]").count(), cA = (await pg.locator("[data-tscnt]").innerText()).trim();
    ok(nA > 0 && nA < n0 && cA === nA + "건", "한 낱말: 개수 '" + cA + "' = 줄 수 " + nA);
    const hl = await pg.evaluate(() => (CSS.highlights && CSS.highlights.get("srch") ? CSS.highlights.get("srch").size : -1));
    ok(hl > 0, "맞는 글자 표시 " + hl + "곳");
    await inp.fill("하다중 중2"); await pg.waitForTimeout(700);
    const nB = await pg.locator(".tbx-row[data-rsk]").count(), cB = (await pg.locator("[data-tscnt]").innerText()).trim();
    ok(nB > 0 && nB <= nA && cB === nB + "건", "두 낱말(모두 맞는 줄): '" + cB + "'");
    const rowsTxt = await pg.locator(".tbx-row[data-rsk]").allInnerTexts();
    ok(rowsTxt.every((t) => /하다중/.test(t) && /중2/.test(t)), "남은 줄마다 두 낱말이 다 있음");
    await inp.fill("중2"); await pg.waitForTimeout(700);
    const sg = pg.locator("[data-tssg] [role=option]"), sgN = await sg.count(), sgT = sgN ? (await sg.first().innerText()).replace(/\s+/g, " ") : "";
    ok(sgN > 0 && /학년/.test(sgT) && /중2/.test(sgT), "속성 제안: '" + sgT + "'");
    const want = +((/(\d+)건/.exec(sgT) || [])[1] || -1);
    await sg.first().dispatchEvent("mousedown"); await pg.waitForTimeout(900);
    ok((await inp.inputValue()) === "", "제안을 고르면 낱말이 검색어에서 빠짐");
    ok((await pg.locator(".tbx-row[data-rsk]").count()) === want, "그 칸 필터로 바뀌어 " + want + "줄만 남음");
    await inp.fill(""); await pg.waitForTimeout(700);
    const hl2 = await pg.evaluate(() => (CSS.highlights && CSS.highlights.get("srch") ? CSS.highlights.get("srch").size : 0));
    ok(hl2 === 0 && (await pg.locator("[data-tscnt]").count()) === 0, "지우면 표시 · 개수 사라짐");
  } catch (e) { console.log("✗ 시험 실패: " + e.message.split("\n")[0]); bad.push("예외"); }
  await br.close(); srv.close(); console.log(bad.length ? "문제 " + bad.length + "개" : "문제 0개"); process.exit(bad.length ? 1 : 0);
})();
