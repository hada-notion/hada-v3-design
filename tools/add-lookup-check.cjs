// 같은 학생 찾기(add.lookup) 시험 — 신규문의 › + 학생 추가: 이름 2자 이상 → 이름 칸 아래 후보 목록, 1자 → 없음, 후보 누름 → 그 학생 열림, '새 학생으로 저장' → 목록 닫힘.
//   node tools/add-lookup-check.cjs   (docs를 임시 http로 열고 rebuild 된 docs/app/stu.html을 씀. 브라우저 경로를 못 찾으면 알려 주고 멈춤)
const http = require("http"), fs = require("fs"), path = require("path");
const DOCS = path.join(__dirname, "..", "docs");
const srv = http.createServer((q, s) => { let f = path.join(DOCS, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); } else { s.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html; charset=utf-8" : f.endsWith(".js") ? "text/javascript; charset=utf-8" : "application/octet-stream" }); s.end(d); } }); });
(async () => {
  let chromium; try { ({ chromium } = require("playwright")); } catch (e) { console.error("playwright 없음 — 브라우저 경로를 알려 주고 멈춤"); process.exit(2); }
  await new Promise((r) => srv.listen(0, r)); const B = "http://localhost:" + srv.address().port;
  const br = await chromium.launch(), pg = await (await br.newContext({ viewport: { width: 1400, height: 900 } })).newPage(), bad = [];
  const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) bad.push(m); };
  const n = (sel) => pg.locator(sel).count();
  try {
    await pg.goto(B + "/index.html?demo=1"); await pg.waitForTimeout(1200);
    await pg.goto(B + "/app/stu.html?srv=0"); await pg.waitForTimeout(1500);
    await pg.getByRole("button", { name: "신규문의" }).first().click(); await pg.waitForTimeout(1200);
    await pg.getByRole("tab", { name: /^문의학생/ }).first().click(); await pg.waitForTimeout(800); await pg.getByRole("button", { name: /학생 추가/ }).first().click({ timeout: 5000 }); await pg.waitForTimeout(800);
    await pg.getByText("한 명 추가").first().click(); await pg.waitForTimeout(800);
    const nm = pg.locator("[data-nwname]").first(); await nm.waitFor({ timeout: 5000 });
    await nm.fill("시험생"); await pg.waitForTimeout(300); ok((await n("[data-addlk]")) === 0, "새 줄 자기 자신은 후보에 안 나옴(같은 이름 학생이 없으면 목록 없음)");
    await nm.fill("문"); await pg.waitForTimeout(300); ok((await n("[data-addlk]")) === 0, "1자 = 목록 없음");
    await nm.fill("문채"); await pg.waitForTimeout(300); ok((await n("[data-addlkrow]")) >= 1, "2자 = 후보 목록(이름 칸 아래)");
    const a = await pg.locator("[data-addlk]").boundingBox(), b = await nm.boundingBox(); ok(a && b && a.y >= b.y + b.height - 2, "목록이 이름 칸 아래에 놓임");
    await pg.locator("[data-addlknew]").dispatchEvent("mousedown"); await pg.waitForTimeout(300); ok((await n("[data-addlk]")) === 0, "'새 학생으로 저장' = 목록 닫힘");
    await nm.fill("문채원"); await pg.waitForTimeout(300); ok((await n("[data-addlkrow]")) >= 1, "글자 바뀌면 목록 다시");
    ok(await pg.evaluate(() => { const el = document.querySelector("[data-addlkrow]"), ev = new MouseEvent("mousedown", { bubbles: true, cancelable: true }); const noDef = el.dispatchEvent(ev) === false; return noDef; }), "후보 줄 mousedown = preventDefault(입력칸이 포커스를 잃어 목록이 먼저 사라지지 않음)");
    await pg.waitForTimeout(800); ok((await n("[data-addlk]")) === 0, "후보 누름 → 목록 닫힘");
  } catch (e) { console.log("✗ 시험 실패: " + e.message.split("\n")[0]); bad.push("예외"); }
  await br.close(); srv.close(); console.log(bad.length ? "문제 " + bad.length + "개" : "문제 0개"); process.exit(bad.length ? 1 : 0);
})();
