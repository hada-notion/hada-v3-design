// 시안 전용(원으로 남길 것 되돌림): 앞 = main(round-keep 이전) docs · 뒤 = 지금 docs, 같은 자리 앞뒤 + 확대 조각. 원본은 안 건드림(앞은 git archive 임시 폴더).
//   node tools/parts/drafts/S-261213-round-keep/make.cjs [앞커밋=origin/main]
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const ROOT = path.join(__dirname, "../../../.."), OUT = __dirname, OLD = process.argv[2] || "origin/main";
const EXE = require(path.join(ROOT, "tools/browser-path.cjs")).need();
let chromium; try { chromium = require("playwright").chromium; } catch (e) { chromium = require(path.join(cp.spawnSync("npm", ["root", "-g"], { encoding: "utf8" }).stdout.trim(), "playwright")).chromium; }
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "round-keep-"));
cp.execSync("git archive " + OLD + " docs | tar -x -C " + TMP, { cwd: ROOT, shell: "/bin/bash" });
const circ = "const f=(w0,w1,h0,h1,t)=>{const o=[];[...document.querySelectorAll('*')].forEach((e,i)=>{const cs=getComputedStyle(e),r=e.getBoundingClientRect();if(r.width<w0||r.width>w1||r.height<h0||r.height>h1)return;const br=parseFloat(cs.borderTopLeftRadius)||0;if(br>0&&br>=Math.min(r.width,r.height)/2-0.5&&(!t||t(e)))o.push(i)});return o};";
const SHOTS = [
  { id: "p36", label: "부품 장 C-P36 · 프로필 아바타(44px)", page: "parts/p/C-P36-app-parts.html", crops: [{ id: "avatar", label: "프로필 아바타 44px: 둥근 사각 → 원", find: circ + "return f(42,46,42,46)[0]", pad: 14 }] },
];
(async () => {
  const b = await chromium.launch({ executablePath: EXE, args: ["--no-sandbox"] }), res = [];
  const open = async (ctx, d, pg) => { const u = "file://" + d + "/docs/" + (pg.includes("/") ? pg : "app/" + pg + ".html?srv=0"), p = await ctx.newPage(); await p.goto(u); await p.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} }); await p.goto(u); await p.waitForTimeout(1200); return p; };
  const c1 = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }), c3 = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 3 });
  for (const s of SHOTS) {
    const r = { id: s.id, label: s.label, crops: [] };
    for (const [k, d] of [["앞", TMP], ["뒤", ROOT]]) { const p = await open(c1, d, s.page); await p.screenshot({ path: path.join(OUT, s.id + "-" + (k === "앞" ? "before" : "after") + ".png") }); await p.close(); }
    for (const c of s.crops) {
      const po = await open(c3, ROOT, s.page), idx = await po.evaluate(new Function(c.find)); if (idx == null) { r.crops.push({ id: c.id, label: c.label, fail: 1 }); await po.close(); continue; }
      for (const [k, d] of [["앞", TMP], ["뒤", ROOT]]) { const p = k === "뒤" ? po : await open(c3, d, s.page);
        const bb = await p.evaluate((i) => { const r = document.querySelectorAll("*")[i].getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, idx);
        const W = 72, H = 72, cx = bb.x + bb.w / 2, cy = bb.y + bb.h / 2;
        await p.screenshot({ path: path.join(OUT, s.id + "-" + c.id + "-" + (k === "앞" ? "before" : "after") + ".png"), clip: { x: Math.max(0, cx - W / 2), y: Math.max(0, cy - H / 2), width: W, height: H } }); await p.close(); }
      r.crops.push({ id: c.id, label: c.label }); }
    res.push(r); }
  await b.close(); fs.rmSync(TMP, { recursive: true, force: true });
  fs.writeFileSync(path.join(OUT, "shots.json"), JSON.stringify(res, null, 1));
  console.log("그림", fs.readdirSync(OUT).filter((x) => x.endsWith(".png")).length, "· 조각 실패", res.flatMap((r) => r.crops).filter((c) => c.fail).length);
})();
