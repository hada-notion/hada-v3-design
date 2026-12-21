// 끼움 줄 대조 시험(토대 ②-1 · 대표 261215 '선언 한 곳'): 끼움 거름을 zoneEm src + f 하나로 모은 뒤에도 보조창 끼움 줄이 모으기 전과 같은지.
//   node tools/embed-same-check.cjs            — 지금 docs에서 클래스 개별 페이지의 수업 · 과제 · 테스트 · 진도 칩 줄이 비지 않고 오류 없는지
//   EMBASE=<기준 docs 폴더> node tools/embed-same-check.cjs  — 기준(모으기 전 main 생성물)과 줄 글이 하나하나 같은지 대조 (기준 폴더 = 예: git worktree add ../wt-m origin/main 의 docs)
const http = require("http"), fs = require("fs"), path = require("path");
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };
const serve = (root) => http.createServer((q, s) => { let f = path.join(root, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); s.end(d); }); });
const CHIPS = ["수업", "과제", "테스트", "진도"];
async function grab(br, B, errs) {
  const pg = await (await br.newContext({ viewport: { width: 1800, height: 1000 } })).newPage(); pg.on("pageerror", (e) => errs.push(e.message)); const out = {};
  await pg.goto(B + "/index.html?demo=1"); await pg.waitForTimeout(1000); await pg.goto(B + "/app/clsstd.html?srv=0"); await pg.waitForTimeout(1800); await pg.getByRole("tab", { name: /^클래스( \d+)?$/ }).click(); await pg.waitForTimeout(1000);
  const rows = pg.locator(".tbx-row[data-rsk]"), n = Math.min(await rows.count(), 3);
  for (let i = 0; i < n; i++) {
    await rows.nth(i).locator("[data-cs]").nth(1).click(); await pg.waitForTimeout(500); await rows.nth(i).locator("[data-cs]").nth(0).click(); await pg.waitForTimeout(1000);
    await pg.locator("aside[data-aside] button[aria-label='확대']").locator("visible=true").first().click(); await pg.waitForTimeout(1500);   // ⤢ 개별 페이지 — 칩(수업 · 과제 · 테스트 · 진도)은 거기서 끼움
    for (const c of CHIPS) {
      const b = pg.getByRole("button", { name: new RegExp("^" + c + "( \\d+)?$") }).locator("visible=true").first();
      if (!(await b.count())) { out[i + ":" + c] = null; continue; }
      await b.click(); await pg.waitForTimeout(500); out[i + ":" + c] = (await pg.locator("body").innerText()).replace(/\s+/g, " ").trim();
    }
    await pg.goto(pg.url().split("#")[0]); await pg.waitForTimeout(1500); await pg.getByRole("tab", { name: /^클래스( \d+)?$/ }).click(); await pg.waitForTimeout(800);
  }
  await pg.close(); return out;
}
(async () => {
  let chromium; try { ({ chromium } = require("playwright")); } catch (e) { console.error("playwright 없음"); process.exit(2); }
  const bad = [], ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) bad.push(m); }, errs = [];
  const s1 = serve(path.join(__dirname, "..", "docs")); await new Promise((r) => s1.listen(0, r)); const br = await chromium.launch();
  const A = await grab(br, "http://localhost:" + s1.address().port, errs); const keys = Object.keys(A), got = keys.filter((k) => A[k]);
  ok(got.length >= 4 && !!A["0:과제"] && !!A["0:테스트"], "클래스 개별 페이지에서 끼움 칩(수업 · 과제 · 테스트 · 진도) " + got.length + "개를 읽음(" + keys.length + "칸 중)");
  ok(errs.length === 0, "페이지 오류 없음 " + errs.slice(0, 2).join("|"));
  if (process.env.EMBASE) {
    const s2 = serve(process.env.EMBASE); await new Promise((r) => s2.listen(0, r)); const Bs = await grab(br, "http://localhost:" + s2.address().port, []);
    const diff = keys.filter((k) => A[k] !== Bs[k]); ok(diff.length === 0, "기준과 끼움 줄 글이 같음(" + keys.length + "칸)" + (diff.length ? " · 다른 칸: " + diff.join(", ") : "")); s2.close();
  } else console.log("· 기준 대조는 EMBASE=<기준 docs 폴더> 로(모으기 전 main 생성물)");
  await br.close(); s1.close(); console.log(bad.length ? "문제 " + bad.length + "개" : "문제 0개"); process.exit(bad.length ? 1 : 0);
})();
