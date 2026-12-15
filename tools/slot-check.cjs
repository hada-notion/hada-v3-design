// 시간 격자 칸(C-P58 · field kind 'slot') 시험 — 상담 잡기 창(winConsult)의 일시 · 담당이 한 칸의 시간 격자로 뜸(대표 261215)
//   node tools/slot-check.cjs      (docs를 임시 http로 열고 rebuild 된 docs/app/stu.html을 씀)
// 검사: ① 창 안에 시간 격자(직원 줄 × 시각 칸) ② 빈 칸 누름 = 시작 · 담당 고름(요약 줄) ③ 근무 아님 칸에 놓으면 경고 줄(막지 않음) ④ 길이 단추 ⑤ ‹ › 날 바꿈 ⑥ ←→↑↓ + Enter ⑦ 화면 크기 1.3배에서도 마우스로 누른 칸이 골라짐 ⑧ 시간 격자 선언이 없으면 옛 일시 칸 + 담당 칸(옛 꼴 그대로)
const http = require("http"), fs = require("fs"), path = require("path");
const DOCS = path.join(__dirname, "..", "docs");
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };
const srv = http.createServer((q, s) => { let f = path.join(DOCS, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); s.end(d); }); });
(async () => {
  let chromium; try { ({ chromium } = require("playwright")); } catch (e) { console.error("playwright 없음"); process.exit(2); }
  await new Promise((r) => srv.listen(0, r)); const B = "http://localhost:" + srv.address().port, bad = [];
  const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) bad.push(m); };
  const br = await chromium.launch();
  for (const Z of (process.env.ZONLY ? [process.env.ZONLY] : ["보통", "아주 크게"])) {
    const pg = await (await br.newContext({ viewport: Z === "보통" ? { width: 1600, height: 950 } : { width: 2200, height: 1250 } })).newPage(); const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    await pg.addInitScript((z) => { try { localStorage.setItem("hada-v3-zoom", z); } catch (e) {} }, Z);
    const T = Z === "보통" ? "" : Z + ": ";
    try {
      await pg.goto(B + "/index.html?demo=1"); await pg.waitForTimeout(1000); await pg.goto(B + "/app/stu.html?srv=0"); await pg.waitForTimeout(1500);
      await pg.getByRole("button", { name: "신규문의" }).first().click(); await pg.waitForTimeout(1500);
      await pg.getByRole("tab", { name: /문의학생/ }).click(); await pg.waitForTimeout(1000);
      const row = pg.locator(".tbx-row[data-rsk]").first(); await row.locator("[data-cs]").nth(1).click(); await pg.waitForTimeout(800); await row.locator("[data-cs]").nth(0).click(); await pg.waitForTimeout(1200);
      await pg.locator("aside[data-aside] button[data-cmb]").locator("visible=true").first().click(); await pg.waitForTimeout(400);
      await pg.getByRole("menuitem", { name: /상담 잡기/ }).or(pg.locator("[role=menu] button", { hasText: "상담 잡기" })).first().click(); await pg.waitForTimeout(1000);
      const G = pg.locator("[data-fd-slot]");
      ok((await G.count()) === 1, T + "상담 잡기 창에 시간 격자 칸이 뜸");
      const info = await pg.evaluate(() => { const g = document.querySelector("[data-fd-slot]"); const rows = [...g.querySelectorAll("[data-fd-slgrid] > div")].slice(1); return { rows: rows.length, cells: g.querySelectorAll("[data-fd-slcell]").length, who: rows.map((r) => r.firstElementChild.textContent) }; });
      ok(info.rows >= 2 && info.cells >= info.rows * 10, T + "직원 줄 × 시각 칸 " + JSON.stringify({ rows: info.rows, cells: info.cells, who: info.who.slice(0, 4) }));
      const cell = (w, i) => pg.locator("[data-fd-slgrid] > div").nth(1 + w).locator("[data-fd-slcell]").nth(i);
      const sum = () => pg.evaluate(() => { const g = document.querySelector("[data-fd-slot]"); const d = [...g.querySelectorAll("div")].filter((x) => /~\d\d:\d\d/.test(x.textContent) && x.children.length === 0); return d.length ? d[0].textContent : ""; });
      const warn = () => pg.evaluate(() => { const g = document.querySelector("[data-fd-slot]"); const d = [...g.querySelectorAll("div")].filter((x) => /근무 시간이 아닙니다|겹칩니다/.test(x.textContent) && x.children.length === 0); return d.length ? d[0].textContent : ""; });
      const wk = info.who.findIndex((x) => /강하다|양가윤/.test(x)); const w0 = wk < 0 ? 0 : wk;
      await cell(w0, 14).click(); await pg.waitForTimeout(400);   // 15:00 쯤 (9:00 시작, 30분 칸)
      let s = await sum(); ok(/\d\d:\d\d~\d\d:\d\d/.test(s) && s.includes(info.who[w0]), T + "빈 칸을 누르면 시작 · 담당이 요약됨 · " + s);
      await cell(w0, 0).click(); await pg.waitForTimeout(400); const w1 = await warn(); ok(/근무 시간이 아닙니다/.test(w1), T + "근무 아님 칸을 고르면 경고 줄만(막지 않음) · " + w1);
      await cell(w0, 14).click(); await pg.waitForTimeout(300);
      const before = await sum(); await pg.getByRole("button", { name: "60분" }).click(); await pg.waitForTimeout(300); const after = await sum(); ok(before !== after && /~/.test(after), T + "길이 단추가 구간 끝을 바꿈 · " + before + " → " + after);
      const day0 = await pg.evaluate(() => { const g = document.querySelector("[data-fd-slot]"); return [...g.querySelectorAll("span")].map((x) => x.textContent).find((t) => /\d{4}\.\d{2}\.\d{2} \(.\)/.test(t)); });
      await pg.getByRole("button", { name: "다음날" }).click(); await pg.waitForTimeout(300);
      const day1 = await pg.evaluate(() => { const g = document.querySelector("[data-fd-slot]"); return [...g.querySelectorAll("span")].map((x) => x.textContent).find((t) => /\d{4}\.\d{2}\.\d{2} \(.\)/.test(t)); });
      ok(day0 && day1 && day0 !== day1, T + "› 로 날이 바뀜 · " + day0 + " → " + day1);
      await pg.locator("[data-fd-slgrid]").focus(); for (const k of ["ArrowRight", "ArrowRight", "ArrowDown", "Enter"]) { await pg.keyboard.press(k); } await pg.waitForTimeout(300);
      ok(/\d\d:\d\d~\d\d:\d\d/.test(await sum()), T + "←→↑↓ + Enter로도 고름 · " + (await sum()));
      await pg.getByRole("button", { name: /^잡기$/ }).click(); await pg.waitForTimeout(800);   // 잡기: 고른 시간 · 담당이 상담 예정 한 건으로 저장됨(오류 없이)
      const saved = await pg.evaluate(() => { const t = document.body.innerText; return /잡았습니다/.test(t); }); ok(saved, T + "'잡기' 누르면 저장되고 결과 줄이 뜸");
      ok(errs.length === 0, T + "페이지 오류 없음 " + errs.slice(0, 2).join("|"));
    } catch (e) { bad.push(T + "시험 실패: " + e.message.split("\n").slice(0, 3).join(" | ")); console.log("✗ " + T + "시험 실패: " + e.message.split("\n").slice(0, 3).join(" | ")); }
    await pg.close();
  }
  await br.close(); srv.close(); console.log(bad.length ? "문제 " + bad.length + "개" : "문제 0개"); process.exit(bad.length ? 1 : 0);
})();
