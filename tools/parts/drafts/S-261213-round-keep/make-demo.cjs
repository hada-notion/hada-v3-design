// 시안 전용(원 되돌림 + 단추·칩 이름 호출): 앞 = origin/main docs · 뒤 = 지금 docs, ?srv=0&demo=1(예시 데이터) 1440×900 같은 상태 앞뒤.
//   node tools/parts/drafts/S-261213-round-keep/make-demo.cjs [앞=origin/main]   (앞은 git archive 임시 폴더 — 원본은 안 건드림)
const http = require("http"), fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const ROOT = path.join(__dirname, "../../../.."), OUT = __dirname, OLD = process.argv[2] || "origin/main";
const EXE = require(path.join(ROOT, "tools/browser-path.cjs")).need();
let chromium; try { chromium = require("playwright").chromium; } catch (e) { chromium = require(path.join(cp.spawnSync("npm", ["root", "-g"], { encoding: "utf8" }).stdout.trim(), "playwright")).chromium; }
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "round-keep-"));
cp.execSync("git archive " + OLD + " docs | tar -x -C " + TMP, { cwd: ROOT, shell: "/bin/bash" });
const SCREENS = [["stu", "재원생"], ["attck", "출결"], ["feestd", "수강료"], ["dash", "대시(학원 현황)"]];
const serve = (root) => new Promise((r) => { const sv = http.createServer((q, res) => { const f = path.join(root, decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html;charset=utf-8" : f.endsWith(".js") ? "text/javascript" : f.endsWith(".css") ? "text/css" : f.endsWith(".svg") ? "image/svg+xml" : "application/octet-stream" }); res.end(d); }); }).listen(0, () => r(sv)); });
(async () => {
  const S1 = await serve(path.join(TMP, "docs")), S2 = await serve(path.join(ROOT, "docs"));
  const b = await chromium.launch({ executablePath: EXE, args: ["--no-sandbox"] });
  for (const [pg, label] of SCREENS) for (const [k, sv] of [["before", S1], ["after", S2]]) {
    const base = "http://127.0.0.1:" + sv.address().port, c = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }), p = await c.newPage();
    await p.goto(base + "/index.html?srv=0&demo=1"); await p.waitForTimeout(2500);   /* 입구가 예시 데이터를 채움(화면 파일만 열면 안 채워짐) */
    await p.goto(base + "/app/" + pg + ".html?srv=0&demo=1"); await p.waitForTimeout(2500);
    await p.screenshot({ path: path.join(OUT, pg + "-" + k + ".png") }); await c.close(); }
  await b.close(); S1.close(); S2.close(); fs.rmSync(TMP, { recursive: true, force: true });
  fs.writeFileSync(path.join(OUT, "shots.json"), JSON.stringify(SCREENS.map(([id, label]) => ({ id, label })), null, 1));
  console.log("그림", fs.readdirSync(OUT).filter((x) => x.endsWith(".png")).length);
})();
