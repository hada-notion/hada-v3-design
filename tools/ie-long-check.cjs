// ieSecs 줄 긴 글 편집기 시험 — 신규문의 › 등록보류 › 첫 줄 보조창 › 문의 탭: '보류 사유' 줄을 누르면 여러 줄 입력칸(data-lt-edit), Enter = 줄바꿈 · Ctrl+Enter = 저장 → 줄이 보기(data-lt-view)로.
//   node tools/ie-long-check.cjs   (docs를 임시 http로 열고 rebuild 된 docs/app/stu.html을 씀. 브라우저 경로를 못 찾으면 알려 주고 멈춤)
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
    await pg.getByRole("button", { name: "신규문의" }).first().click(); await pg.waitForTimeout(1200);
    await pg.getByRole("tab", { name: /^등록보류/ }).first().click({ timeout: 8000 }).catch(() => {}); await pg.waitForTimeout(800);
    await pg.locator(".tbx-row[data-rsk]").first().locator("text=/^[가-힣]{2,4}$/").first().click(); await pg.waitForTimeout(900);
    await pg.getByRole("tab", { name: /^문의/ }).last().click({ timeout: 5000 }).catch(() => {}); await pg.waitForTimeout(700);
    await pg.locator('[data-ierow="hw"]').first().click(); await pg.waitForTimeout(700);
    ok((await pg.locator("textarea[data-lt-edit]").count()) === 1, "보류 사유 줄을 누르면 여러 줄 입력칸");
    const ta = pg.locator("textarea[data-lt-edit]").first();
    await ta.type("첫째 줄"); await pg.keyboard.press("Enter"); await ta.type("둘째 줄"); await pg.waitForTimeout(200);
    ok((await ta.inputValue()) === "첫째 줄\n둘째 줄", "Enter = 줄바꿈(저장 아님)");
    await pg.keyboard.press("Control+Enter"); await pg.waitForTimeout(700);
    ok((await pg.locator("textarea[data-lt-edit]").count()) === 0, "Ctrl+Enter = 저장 → 입력칸 닫힘");
    const t = await pg.locator('[data-ierow="hw"]').first().innerText();
    ok(/첫째 줄/.test(t) && /둘째 줄/.test(t), "줄이 두 줄 그대로 보임");
  } catch (e) { console.log("✗ 시험 실패: " + e.message.split("\n")[0]); bad.push("예외"); }
  await br.close(); srv.close(); console.log(bad.length ? "문제 " + bad.length + "개" : "문제 0개"); process.exit(bad.length ? 1 : 0);
})();
