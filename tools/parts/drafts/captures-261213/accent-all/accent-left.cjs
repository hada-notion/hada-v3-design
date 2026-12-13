// 학원 색(스킨) 남은 파랑 조사 (accent-all 261213)
//   node tools/parts/drafts/captures-261213/accent-all/accent-left.cjs <docs 폴더> <tag(앞|뒤)> [--shot]
//   stu · cal · dash · set (?srv=0)에서 --강조 · --강조-연한바탕 · --강조-누름을 초록으로 덮은 뒤
//   아직 파랑 계열인 요소(글자 · 바탕 · 테두리 · 윤곽 · fill · stroke · 그림자)를 세고 JSON으로 저장.
//   --all 이면 docs/app 전체 화면(캡처는 4화면만). --shot 이면 초록 덮은 화면 캡처도 저장(<tag>-<화면>.png). 브라우저는 require('playwright').
const fs = require("fs"), path = require("path"), http = require("http");
const { chromium } = require("playwright");
const ROOT = path.resolve(process.argv[2] || "docs"), TAG = process.argv[3] || "뒤", SHOT = process.argv.includes("--shot");
const OUT = __dirname, SHOTS = ["stu", "cal", "dash", "set"], ALL = process.argv.includes("--all"), SCREENS = ALL ? fs.readdirSync(path.join(ROOT, "app")).filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5)) : SHOTS;
const SK = require(path.join(__dirname, "../../../values/skin-lib.js")).make("#1E7B3C", "#E3F3E8");
const GREEN = { "--강조": SK.강조, "--강조-연한바탕": SK.연한바탕, "--강조-누름": SK.누름, "--강조-위글자": "#FFFFFF", "--강조-진함": SK.진함, "--강조-중간": SK.중간, "--강조-연함": SK.연함 };   /* 학원 색 = 초록, 나머지는 skin-lib 계산 */
const KNOWN = { "47,79,168": "#2F4FA8(강조)", "232,237,248": "#E8EDF8(강조-연한바탕)", "8,61,146": "#083D92(강조-누름)", "35,73,163": "#2349A3(진함)", "141,171,232": "#8DABE8(중간)", "220,228,247": "#DCE4F7(중간 연함)", "225,234,251": "#E1EAFB(연함)", "244,246,252": "#F4F6FC(아주 연함)" };
function isBlue(r, g, b) { return b > r + 25 && b >= g + 15 && b > 120 && !(r > 240 && g > 240); }
const mime = { ".html": "text/html;charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };
(async () => {
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html"; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": mime[path.extname(f)] || "application/octet-stream" }); r.end(fs.readFileSync(f)); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r)); const base = "http://127.0.0.1:" + srv.address().port;
  const br = await chromium.launch(); const res = {}; /* 화면별 요소 목록 */
  for (const sc of SCREENS) {
    const pg = await br.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await pg.route("**/app/*.html*", async (route) => { const r = await route.fetch(); let b = await r.text(); const st = '<style id="__green">:root{' + Object.entries(GREEN).map(([k, v]) => k + ":" + v + " !important").join(";") + "}</style>"; b = b.includes("<head>") ? b.replace("<head>", "<head>" + st) : st + b; await route.fulfill({ response: r, body: b }); });   /* 렌더 전에 덮음 — 학원 스킨은 틀 시작 때 정해지므로(accent를 hex로 한 번 푸는 자리도 따라감) */
    await pg.goto(base + "/app/" + sc + ".html?srv=0"); await pg.waitForTimeout(1800);
    await pg.evaluate((G) => { const s = document.createElement("style"); s.id = "__green"; s.textContent = ":root{" + Object.entries(G).map(([k, v]) => k + ":" + v).join(";") + "}"; document.head.appendChild(s); }, GREEN);
    await pg.waitForTimeout(300);
    if (SHOT && SHOTS.includes(sc)) await pg.screenshot({ path: path.join(OUT, TAG + "-" + sc + ".png") });
    res[sc] = await pg.evaluate(({ KNOWN }) => {
      const isBlue = (r, g, b) => b > r + 25 && b >= g + 15 && b > 120 && !(r > 240 && g > 240);
      const props = ["color", "backgroundColor", "borderTopColor", "borderRightColor", "borderBottomColor", "borderLeftColor", "outlineColor", "fill", "stroke", "boxShadow"];
      const out = [];
      for (const el of document.querySelectorAll("body, body *")) {
        const cs = getComputedStyle(el), r = el.getBoundingClientRect(); if (cs.display === "none" || cs.visibility === "hidden") continue;
        const vis = r.width > 0 && r.height > 0;
        for (const p of props) {
          let v = cs[p]; if (!v) continue;
          if (p.startsWith("border") && p.endsWith("Color")) { const side = p.replace("Color", ""); if (cs[side + "Style"] === "none" || parseFloat(cs[side + "Width"]) === 0) continue; }
          if (p === "outlineColor" && (cs.outlineStyle === "none" || parseFloat(cs.outlineWidth) === 0)) continue;
          if (p === "backgroundColor" && /rgba\(.*,\s*0\)$/.test(v)) continue;
          for (const m of v.matchAll(/rgba?\((\d+),\s*(\d+),\s*(\d+)/g)) {
            const [R, G, B] = [+m[1], +m[2], +m[3]]; if (!isBlue(R, G, B)) continue;
            const key = R + "," + G + "," + B;
            let cls = (typeof el.className === "string" ? el.className : el.getAttribute("class") || "").trim().split(/\s+/).slice(0, 3).join(".");
            const st = (el.getAttribute("style") || "").slice(0, 400);
            out.push({ prop: p, rgb: key, name: KNOWN[key] || "기타", tag: el.tagName.toLowerCase(), cls, id: el.id || "", part: (el.closest("[data-part]") || {}).dataset ? el.closest("[data-part]").dataset.part : "", text: (el.children.length ? "" : (el.textContent || "").trim().slice(0, 14)), vis, style: st });
          }
        }
      }
      return out;
    }, { KNOWN });
    await pg.close();
  }
  await br.close(); srv.close();
  fs.writeFileSync(path.join(OUT, TAG + (ALL ? "-all" : "") + "-left.json"), JSON.stringify(res, null, 1));
  let tot = 0, nz = 0; for (const sc of SCREENS) { const by = {}; for (const o of res[sc]) by[o.name] = (by[o.name] || 0) + 1; tot += res[sc].length; if (res[sc].length) nz++; if (!ALL || SHOTS.includes(sc)) console.log(TAG, sc, "남은 파랑", res[sc].length, JSON.stringify(by)); }
  console.log(TAG, "합", tot, "· 남은 파랑이 있는 화면", nz + "/" + SCREENS.length);
})();
