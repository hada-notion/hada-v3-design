// 화면별 계산 색 덤프 — 앞뒤 비교로 '기본 색 모양 변화 0' 확인 (accent-all 261213)
//   node color-dump.cjs <docs 폴더> <출력 json> [화면,화면…]   (기본 = docs/app 전체, ?srv=0, 1440x900, 기본 상태)
const fs = require("fs"), path = require("path"), http = require("http");
const { chromium } = require("playwright");
const ROOT = path.resolve(process.argv[2]), OUT = process.argv[3], ONLY = (process.argv[4] || "").split(",").filter(Boolean);
const mime = { ".html": "text/html;charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };
(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html"; const f = path.join(ROOT, p); if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": mime[path.extname(f)] || "application/octet-stream" }); r.end(fs.readFileSync(f)); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const base = "http://127.0.0.1:" + srv.address().port;
  const screens = fs.readdirSync(path.join(ROOT, "app")).filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5)).filter((s) => !ONLY.length || ONLY.includes(s));
  const br = await chromium.launch(), res = {};
  for (const sc of screens) {
    const pg = await br.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    try { await pg.goto(base + "/app/" + sc + ".html?srv=0", { timeout: 20000 }); await pg.waitForTimeout(1500);
      res[sc] = await pg.evaluate(() => { const P = ["color", "backgroundColor", "borderTopColor", "borderRightColor", "borderBottomColor", "borderLeftColor", "outlineColor", "fill", "stroke", "boxShadow"], out = []; let i = 0;
        for (const el of document.querySelectorAll("body, body *")) { const cs = getComputedStyle(el); if (cs.display === "none") continue; i++; const o = []; for (const p of P) { let v = cs[p]; if (p.startsWith("border") && p.endsWith("Color") && (cs[p.replace("Color", "Style")] === "none" || parseFloat(cs[p.replace("Color", "Width")]) === 0)) continue; if (p === "outlineColor" && cs.outlineStyle === "none") continue; o.push(p[0] + ":" + v); } out.push(el.tagName + "#" + i + "|" + o.join(";")); } return out; });
    } catch (e) { res[sc] = ["ERR " + e.message.slice(0, 80)]; }
    await pg.close();
  }
  await br.close(); srv.close(); fs.writeFileSync(OUT, JSON.stringify(res)); console.log("screens", Object.keys(res).length);
})();
