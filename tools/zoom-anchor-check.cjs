// 화면 크기(zoom) 어긋남 시험(대표 261215 zoom-anchor): build-app ZOOM_JS가 배율이 1이 아닐 때만 getBoundingClientRect · clientX를 CSS px로 바꿔 줌.
//   node tools/zoom-anchor-check.cjs      (docs를 임시 http로 열고 rebuild 된 docs/app/stu.html · docs/index.html을 씀. ZONLY=크게 처럼 배율 하나만도 가능)
// 검사: ① 배율 1 = 덧씌움 없음(원래 native 함수) · 배율 ≠1 = 덧씌움 ② 틀 index.html은 zoom을 쓰지 않아 덧씌움 없음
//        ③ 표 셀 입력창 ↔ 칸 ≤1.5px ④ 고르기 목록 · 날짜 달력이 입력창 바로 아래(≤14px) ⑤ 열 폭 끌기가 마우스 이동량만큼(±2px) ⑥ 페이지 오류 없음
const http = require("http"), fs = require("fs"), path = require("path");
const DOCS = path.join(__dirname, "..", "docs");
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };
const srv = http.createServer((q, s) => { let f = path.join(DOCS, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith("/")) f += "index.html"; fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); return; } s.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); s.end(d); }); });
(async () => {
  let chromium; try { ({ chromium } = require("playwright")); } catch (e) { console.error("playwright 없음"); process.exit(2); }
  await new Promise((r) => srv.listen(0, r)); const B = "http://localhost:" + srv.address().port, bad = [];
  const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) bad.push(m); };
  const br = await chromium.launch();
  const Zs = { "작게": 0.9, "보통": 1, "크게": 1.15, "아주 크게": 1.3 };
  for (const [W, H] of [[1440, 800], [1920, 900]]) for (const Z of Object.keys(Zs)) {
    if (process.env.ZONLY && Z !== process.env.ZONLY) continue;
    const T = `${W}${Z === "보통" ? "" : " " + Z}`;
    const pg = await (await br.newContext({ viewport: { width: W, height: H } })).newPage(); const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
    await pg.addInitScript((z) => { try { localStorage.setItem("hada-v3-zoom", z); } catch (e) {} }, Z);
    try {
      await pg.goto(B + "/index.html?demo=1"); await pg.waitForTimeout(1000);
      const nat = (p) => p.evaluate(() => [Element.prototype.getBoundingClientRect, Range.prototype.getBoundingClientRect, Document.prototype.elementFromPoint, Object.getOwnPropertyDescriptor(MouseEvent.prototype, "clientX").get].every((f) => /\[native code\]/.test(Function.prototype.toString.call(f))));
      ok(await nat(pg), `${T}: 틀 index.html은 zoom을 안 써서 위치 함수가 원래 그대로(Ctrl+K · 알림 팝오버 영향 없음)`);
      await pg.goto(B + "/app/stu.html?srv=0"); await pg.waitForTimeout(1500);
      const n1 = await nat(pg); ok(Z === "보통" ? n1 : !n1, `${T}: ` + (Z === "보통" ? "배율 1 = 위치 · 마우스 함수 원래 그대로(덧씌움 없음)" : "배율 " + Zs[Z] + " = 덧씌움 있음"));
      await pg.getByRole("button", { name: "재원생" }).first().click(); await pg.waitForTimeout(1200);
      const rows = pg.locator(".tbx-row[data-rsk]"); await rows.nth(1).locator("[data-cs]").nth(1).click(); await pg.waitForTimeout(900);
      const diff = (i) => pg.evaluate((i) => { const c = document.querySelectorAll(".tbx-row[data-rsk]")[1].querySelectorAll("[data-cs]")[i].getBoundingClientRect(), e = document.querySelector("hada-range[data-cerg]") || document.querySelector("input[data-ce]"); if (!e) return null; const b = e.getBoundingClientRect(); return { dx: +(b.left - c.left).toFixed(1), dy: +(b.top - c.top).toFixed(1) }; }, i);
      for (const [name, i] of [["이름", 1], ["학년", 3], ["생년월일", 4]]) {
        await rows.nth(1).locator("[data-cs]").nth(i).dblclick(); await pg.waitForTimeout(900);
        if (i !== 4 && !(await pg.locator("input[data-ce]").count())) { await rows.nth(1).locator("[data-cs]").nth(i).dblclick(); await pg.waitForTimeout(900); }
        if (i === 3 && !(await pg.locator("[data-cedd]").count())) { await rows.nth(1).locator("[data-cs]").nth(i).dblclick(); await pg.waitForTimeout(900); }
        if (i === 4 && !(await pg.evaluate(() => { const h = document.querySelector("hada-range[data-cerg]"), p = h && h.shadowRoot && h.shadowRoot.querySelector(".pop"); return !!p && getComputedStyle(p).display !== "none"; }))) { await rows.nth(1).locator("[data-cs]").nth(i).dblclick(); await pg.waitForTimeout(900); }   /* 앞 칸에서 넘어온 뒤 첫 누름이 열기만 되고 달력이 안 뜬 경우 한 번 더 */
        const g = await diff(i); ok(!!g && Math.abs(g.dx) <= 1.5 && Math.abs(g.dy) <= 1.5, `${T}: ${name} 입력창 ↔ 칸 ≤1.5px ` + JSON.stringify(g));
        if (i === 3) { await pg.waitForTimeout(300); const dd = await pg.evaluate(() => { const l = document.querySelector("[data-cedd]"), e = document.querySelector("input[data-ce]"); if (!l || !e) return null; const a = l.getBoundingClientRect(), b = e.getBoundingClientRect(); return { gap: Math.round(a.top - b.bottom), dx: Math.round(a.left - b.left) }; }); ok(dd && dd.gap >= -2 && dd.gap <= 14 && Math.abs(dd.dx) <= 2, `${T}: 학년 목록이 입력창 아래에 붙음 ` + JSON.stringify(dd)); }
        if (i === 4) { await pg.waitForFunction(() => { const h = document.querySelector("hada-range[data-cerg]"), p = h && h.shadowRoot && h.shadowRoot.querySelector(".pop"); return p && getComputedStyle(p).display !== "none"; }, null, { timeout: 2500 }).catch(() => {}); const cp = await pg.evaluate(() => { const h = document.querySelector("hada-range[data-cerg]"), p = h && h.shadowRoot && h.shadowRoot.querySelector(".pop"); if (!p || getComputedStyle(p).display === "none") return null; const a = h.getBoundingClientRect(), b = p.getBoundingClientRect(); return { gap: Math.round(b.top - a.bottom) }; }); ok(cp && cp.gap >= -2 && cp.gap <= 14, `${T}: 한 줄 날짜 달력이 입력창 바로 아래 ` + JSON.stringify(cp)); }
        await pg.keyboard.press("Escape"); await pg.keyboard.press("Escape"); await pg.waitForTimeout(300);
      }
      // 열 폭 끌기: 마우스를 80px 끌면 열 폭이 80px(CSS px) 늘어남
      const hd = pg.locator(".tbx-rs").nth(3), hb = await hd.boundingBox(), th = () => pg.evaluate(() => document.querySelectorAll(".tbx-rs")[3].parentElement.getBoundingClientRect().width);
      if (hb) { const w0 = await th(); await pg.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2); await pg.mouse.down(); await pg.mouse.move(hb.x + hb.width / 2 + 40, hb.y + hb.height / 2, { steps: 4 }); await pg.mouse.move(hb.x + hb.width / 2 + 80, hb.y + hb.height / 2, { steps: 4 }); await pg.mouse.up(); await pg.waitForTimeout(400); const w1 = await th(), z = Zs[Z]; ok(Math.abs((w1 - w0) - 80 / z) <= 3, `${T}: 열 폭 끌기 80px(화면) → ${(80 / z).toFixed(1)} CSS px 늘어남 (실제 ${(w1 - w0).toFixed(1)})`); } else ok(false, T + ": 열 폭 손잡이를 못 찾음");
      ok(errs.length === 0, T + ": 페이지 오류 없음 " + errs.slice(0, 2).join("|"));
    } catch (e) { bad.push(T + " 시험 실패: " + e.message); console.log("✗ " + T + " 시험 실패: " + e.message); }
    await pg.close();
  }
  await br.close(); srv.close(); console.log(bad.length ? "문제 " + bad.length + "개" : "문제 0개"); process.exit(bad.length ? 1 : 0);
})();
