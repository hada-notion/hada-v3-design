// 칸 편집 Enter 시험(재무 › 비용 261215): 숫자 칸에 친 값이 값 목록 후보로 바뀌지 않음 — 새 비용 줄 금액에 50000 → 50,000(후보 150,000 이 아님) · 고르기 칸(구분)은 첫 글자 + Enter = 첫 후보.
//   node tools/cell-enter-free-check.cjs   (docs를 임시 http로 열고 rebuild 된 docs/app/coststd.html을 씀. 브라우저 경로를 못 찾으면 알려 주고 멈춤)
const http = require("http"), fs = require("fs"), path = require("path");
const DOCS = path.join(__dirname, "..", "docs");
const srv = http.createServer((q, s) => { let f = path.join(DOCS, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); } else { s.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html; charset=utf-8" : f.endsWith(".js") ? "text/javascript; charset=utf-8" : "application/octet-stream" }); s.end(d); } }); });
(async () => {
  let chromium; try { ({ chromium } = require("playwright")); } catch (e) { console.error("playwright 없음 — 브라우저 경로를 알려 주고 멈춤"); process.exit(2); }
  await new Promise((r) => srv.listen(0, r)); const B = "http://localhost:" + srv.address().port;
  const br = await chromium.launch(), pg = await (await br.newContext({ viewport: { width: 1800, height: 950 } })).newPage(), bad = [];
  const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) bad.push(m); };
  try {
    await pg.goto(B + "/index.html?demo=1"); await pg.waitForTimeout(1200);
    await pg.goto(B + "/app/coststd.html?srv=0"); await pg.waitForTimeout(1800);
    await pg.getByRole("tab", { name: /^지출/ }).first().click(); await pg.waitForTimeout(700);
    await pg.getByRole("button", { name: "+ 비용 추가" }).first().click(); await pg.waitForTimeout(600); await pg.getByText(/^한 (개|건)/).first().click({ timeout: 4000 }).catch(() => {}); await pg.waitForTimeout(900);
    const row = pg.locator(".tbx-row[data-rsk]").filter({ hasText: "새 비용" }).first(), cell = (i) => row.locator("[data-cs]").nth(i);
    await cell(3).click(); await pg.waitForTimeout(300); await cell(3).click(); await pg.waitForTimeout(500);
    await pg.keyboard.type("50000", { delay: 60 }); await pg.keyboard.press("Enter"); await pg.waitForTimeout(800);
    ok(/^50,000/.test((await cell(3).innerText()).trim()), "금액 50000 + Enter = 50,000 (후보 150,000으로 안 바뀜) → '" + (await cell(3).innerText()).trim() + "'");
    await cell(2).click(); await pg.waitForTimeout(300); await cell(2).click(); await pg.waitForTimeout(500);
    await pg.keyboard.type("교", { delay: 60 }); await pg.keyboard.press("Enter"); await pg.waitForTimeout(800);
    ok(/교재/.test(await cell(2).innerText()), "고르기 칸(구분) '교' + Enter = 첫 후보 '교재' → '" + (await cell(2).innerText()).trim() + "'");
  } catch (e) { console.log("✗ 시험 실패: " + e.message.split("\n")[0]); bad.push("예외"); }
  await br.close(); srv.close(); console.log(bad.length ? "문제 " + bad.length + "개" : "문제 0개"); process.exit(bad.length ? 1 : 0);
})();
