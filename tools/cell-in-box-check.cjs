// 표 셀 편집 입력창 = 표 스크롤 상자 안 덮기(대표 261215). 보조창 열림 + 가로·세로 스크롤 뒤에도 입력창과 칸 위치 차 ≤1.5px, 목록 · 달력이 입력창 아래에 붙음
//   node tools/cell-in-box-check.cjs      (docs를 임시 http로 열고 rebuild 된 docs/app/stu.html을 씀)
const http = require("http"), fs = require("fs"), path = require("path");
const DOCS = path.join(__dirname, "..", "docs");
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };
const srv = http.createServer((q, s) => { let f = path.join(DOCS, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); s.end(d); }); });
(async () => {
  let chromium; try { ({ chromium } = require("playwright")); } catch (e) { console.error("playwright 없음"); process.exit(2); }
  await new Promise((r) => srv.listen(0, r)); const B = "http://localhost:" + srv.address().port, bad = [];
  const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) bad.push(m); };
  const br = await chromium.launch();
  for (const [W, H, D, Z] of [[1920, 900, 1, "보통"], [1536, 826, 1.25, "보통"], [1920, 900, 1, "작게"], [1920, 900, 1, "크게"], [1920, 900, 1, "아주 크게"]]) {
    if (process.env.ZONLY && Z !== process.env.ZONLY) continue;
    const pg = await (await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: D })).newPage(); const errs = []; await pg.addInitScript((z) => { try { localStorage.setItem('hada-v3-zoom', z); } catch (e) {} }, Z); pg.on("pageerror", (e) => errs.push(e.message));
    try {
      await pg.goto(B + "/index.html?demo=1"); await pg.waitForTimeout(1000); await pg.goto(B + "/app/stu.html?srv=0"); await pg.waitForTimeout(1500);
      await pg.getByRole("button", { name: "재원생" }).first().click(); await pg.waitForTimeout(1200);
      const rows = pg.locator(".tbx-row[data-rsk]"); await rows.nth(1).locator("[data-cs]").nth(1).click(); await pg.waitForTimeout(900);   // 보조창 열림
      const scr = (x, y) => pg.evaluate(([x, y]) => { const b = document.querySelector("[data-tbxbox]"); b.scrollLeft = x; b.scrollTop = y; }, [x, y]);
      const diff = (i) => pg.evaluate((i) => { const c = document.querySelectorAll(".tbx-row[data-rsk]")[1].querySelectorAll("[data-cs]")[i].getBoundingClientRect(), e = document.querySelector("hada-range[data-cerg]") || document.querySelector("input[data-ce]"); if (!e) return null; const b = e.getBoundingClientRect(); return { dx: +(b.left - c.left).toFixed(1), dy: +(b.top - c.top).toFixed(1), inBox: !!e.closest("[data-tbxbox]"), tag: e.tagName }; }, i);
      for (const [name, i] of [["이름", 1], ["학년", 3], ["생년월일", 4]]) {
        for (const [x, y] of [[0, 0], [240, 0], [240, 60]]) {
          await scr(x, y); await pg.waitForTimeout(300); await rows.nth(1).locator("[data-cs]").nth(i).dblclick(); await pg.waitForTimeout(900);
          if (i !== 4 && !(await pg.evaluate(() => { const e = document.querySelector("input[data-ce]"); return !!(e && e.closest("[data-tbxbox]")); }))) { await rows.nth(1).locator("[data-cs]").nth(i).dblclick(); await pg.waitForTimeout(900); }   /* 첫 누름에 표가 밀려 두 번째 누름이 입력창으로 못 올라간 경우(타이핑 대기 상태)는 한 번 더 눌러 연다 */
          let g = await diff(i); ok(!!g && (g.inBox || g.tag === 'INPUT') && Math.abs(g.dx) <= 1.5 && Math.abs(g.dy) <= 1.5, `${W}${Z === '보통' ? '' : ' ' + Z}: ${name} 입력창(표 상자 안) ↔ 칸 차 ≤1.5px, 스크롤 ${x},${y} ` + JSON.stringify(g));
          if (i === 3) { const dd = await pg.evaluate(() => { const l = document.querySelector("[data-cedd]"), e = document.querySelector("input[data-ce]"); if (!l || !e) return null; const a = l.getBoundingClientRect(), b = e.getBoundingClientRect(); return { gap: Math.round(a.top - b.bottom), dx: Math.round(a.left - b.left) }; }); ok(dd && dd.gap >= -2 && dd.gap <= 14 && Math.abs(dd.dx) <= 2, `${W}${Z === '보통' ? '' : ' ' + Z}: 학년 목록이 입력창 아래에 붙음 ` + JSON.stringify(dd)); }
          await scr(x + 40, y + 20); await pg.waitForTimeout(500); g = await diff(i); ok(!!g && Math.abs(g.dx) <= 1.5 && Math.abs(g.dy) <= 1.5, `${W}${Z === '보통' ? '' : ' ' + Z}: ${name} 연 채 굴린 뒤에도 ≤1.5px ` + JSON.stringify(g));
          await pg.keyboard.press("Escape"); await pg.keyboard.press("Escape"); await pg.waitForTimeout(300);
        }
      }
      ok(errs.length === 0, W + ": 페이지 오류 없음 " + errs.slice(0, 2).join("|"));
    } catch (e) { bad.push(W + " 시험 실패: " + e.message); console.log("✗ " + W + " 시험 실패: " + e.message); }
    await pg.close();
  }
  await br.close(); srv.close(); console.log(bad.length ? "문제 " + bad.length + "개" : "문제 0개"); process.exit(bad.length ? 1 : 0);
})();
