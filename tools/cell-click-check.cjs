// 표 칸 누름 시험(대표 261214: "열렸다 바로 닫혀 버려"가 다시 안 나오게) — 마우스 길을 직접 누른다.
//   node tools/cell-click-check.cjs            (docs를 임시 http로 열고, rebuild 된 docs/app/stu.html을 씀)
// 검사: 학생 › 신규문의 › 문의학생 탭 표 '문의일'(날짜+시각) 칸 — ① 한 번 누름 = 고르기만(편집 없음) ② 한 번 더 누름 = hada-range 1개가 열려 유지
//        ③ Esc 두 번 뒤 더블클릭 = hada-range 1개 유지 ④ 상태 칸 한 번 더 누름 = 보조창 열림(편집 없는 칸) ⑤ 상태 칸 첫 누름은 보조창 안 열림.
// 브라우저가 필요: playwright(chromium) — 경로를 못 찾으면 환경의 chromium 경로를 알려 주고 멈춘다.
const http = require("http"), fs = require("fs"), path = require("path");
const DOCS = path.join(__dirname, "..", "docs");
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };
const srv = http.createServer((q, s) => { let f = path.join(DOCS, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); s.end(d); }); });
(async () => {
  let chromium; try { ({ chromium } = require("playwright")); } catch (e) { console.error("playwright 없음 — 브라우저 경로를 알려 주고 멈춤"); process.exit(2); }
  await new Promise((r) => srv.listen(0, r)); const B = "http://localhost:" + srv.address().port;
  const br = await chromium.launch(), pg = await (await br.newContext({ viewport: { width: 1800, height: 900 } })).newPage(), bad = [];
  const st = () => pg.evaluate(() => ({ rg: document.querySelectorAll("hada-range").length, aside: (() => { const a = document.querySelector("aside[data-aside]"); return a ? Math.round(a.getBoundingClientRect().width) : 0; })() }));
  const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) bad.push(m); };
  try {
    const open = async () => { await pg.goto(B + "/index.html?demo=1"); await pg.waitForTimeout(1200);
      await pg.goto(B + "/app/stu.html?srv=0"); await pg.waitForTimeout(1500);
      await pg.getByRole("button", { name: "신규문의" }).first().click(); await pg.waitForTimeout(1200);
      await pg.getByRole("tab", { name: /^문의학생/ }).first().click({ timeout: 4000 }).catch(() => {}); await pg.waitForTimeout(1000); };
    await open();
    const date = pg.locator("text=/\\d{1,2}\\/\\d{1,2}\\(.\\) \\d{1,2}:\\d{2}/").first();
    await date.click(); await pg.waitForTimeout(700); let s = await st(); ok(s.rg === 0, "날짜 칸 첫 누름 = 고르기만(hada-range 0)");
    await date.click(); await pg.waitForTimeout(900); s = await st(); ok(s.rg === 1, "날짜 칸 한 번 더 누름 → hada-range 1개 유지");
    await pg.keyboard.press("Escape"); await pg.keyboard.press("Escape"); await pg.waitForTimeout(500);
    await date.dblclick(); await pg.waitForTimeout(900); s = await st(); ok(s.rg === 1, "날짜 칸 더블클릭 → hada-range 1개 유지");
    await pg.keyboard.press("Escape"); await pg.keyboard.press("Escape"); await pg.waitForTimeout(500);
    await open(); const stat = pg.locator(".tbx-row[data-rsk]").first().getByText(/^(신규문의|수강 예정|등록 보류)$/).first();
    await stat.click(); await pg.waitForTimeout(700); s = await st(); ok(s.aside === 0, "상태 칸 첫 누름 = 보조창 안 열림");
    await stat.click(); await pg.waitForTimeout(900); s = await st(); ok(s.aside > 0, "상태 칸 한 번 더 누름 = 보조창 열림(편집 없는 칸)");
  } catch (e) { bad.push("시험 실패: " + e.message); console.log("✗ 시험 실패: " + e.message); }
  await br.close(); srv.close(); console.log(bad.length ? "문제 " + bad.length + "개" : "문제 0개"); process.exit(bad.length ? 1 : 0);
})();
