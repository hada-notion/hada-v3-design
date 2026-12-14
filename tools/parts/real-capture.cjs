// node tools/parts/real-capture.cjs --snap [--only p06,p33] [--shots <폴더>] — '앱 실제 모습' 카드용 조각 뜨기(p26-capture와 같은 방식, 장 여럿 공용)
// 실제 앱 화면(docs/app/<화면>.html?srv=0&demo=1)이 그린 DOM을 계산된 CSS 그대로 tools/parts/preal/<장>-<상태>-t · -b 로 저장. 대표가 설계(장 그림)와 앱 실제를 나란히 보고 어느 쪽이 최신 결정인지 가리게 하는 카드(대표 261214).
// 쓰는 법: node tools/rebuild.cjs 로 docs/app 이 만들어져 있어야 함. 상태 단계는 CASES — 새 장은 한 줄 더함. 예시 데이터 먼저 채움(index.html?srv=0&demo=1을 한 번 열어 둠).
const fs = require("fs"), path = require("path"), http = require("http"), cp = require("child_process");
const ROOT = path.join(__dirname, "..", ".."), A = process.argv.slice(2), SNAP = A.includes("--snap");
const SHOTS = A.includes("--shots") ? path.resolve(A[A.indexOf("--shots") + 1]) : null, ONLY = A.includes("--only") ? A[A.indexOf("--only") + 1].split(",") : null;
const SLEEP = (ms) => new Promise((r) => setTimeout(r, ms));
// 장 → { app: 화면 파일, states: { 상태: async (pg) => 만들기 } }
const CASES = {
  p06: { app: "noticestd", states: { real: async () => {} } },
  p16: { app: "stu", states: { real: async () => {} } },   // 학생 재원생 표 머리 = '‹관› 재원' · '다른 관 재원' 탭   // 공지사항 첫 화면 = 새 글 칸(펼침) + 글 카드
};
// iframe(같은 출처) 안 그림을 떠서 그 iframe 자리에 같은 크기 div 로 끼움(SNAP 이 iframe 을 건너뛰므로)
const inlineFrames = async (pg) => {
  const hs = await pg.$$("iframe");
  for (const h of hs) {
    const fr = await h.contentFrame(); if (!fr) continue;
    const bb = await h.boundingBox(); if (!bb || bb.width < 2 || bb.height < 2) continue;
    await fr.addScriptTag({ path: path.join(__dirname, "real-snap.js") });
    const html = await fr.evaluate(() => window.SNAP_HTML(document.body, { w: false }));
    await h.evaluate((f, a) => { const d = document.createElement("div"); d.setAttribute("style", "width:" + a.w + "px;height:" + a.h + "px;overflow:hidden;position:relative;" + (f.getAttribute("style") || "")); d.innerHTML = a.html; f.replaceWith(d); }, { w: bb.width, h: bb.height, html });
  }
};
(async () => {
  const { chromium } = require("playwright");
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, "docs", decodeURIComponent(q.url.split("?")[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": f.endsWith(".html") ? "text/html; charset=utf-8" : f.endsWith(".js") ? "text/javascript" : "application/octet-stream" }); r.end(d); } }); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + srv.address().port;
  let saver = null;
  if (SNAP) { saver = cp.spawn("node", [path.join(__dirname, "p37-save.cjs"), path.join(__dirname, "preal"), "5195"], { stdio: "ignore" }); await SLEEP(600); }
  const b = await chromium.launch(), log = [];
  try {
    for (const [ch, C] of Object.entries(CASES)) {
      if (ONLY && !ONLY.includes(ch)) continue;
      for (const [st, make] of Object.entries(C.states)) {
        const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }), pg = await ctx.newPage();
        pg.on("pageerror", (e) => log.push(ch + "/" + st + " pageerror " + e.message));
        await pg.goto(base + "/index.html?srv=0&demo=1"); await SLEEP(1200);
        await pg.goto(base + "/app/" + C.app + ".html?srv=0&demo=1"); await SLEEP(2200);
        await make(pg);
        await SLEEP(600);
        if (SNAP) {
          await pg.addScriptTag({ path: path.join(__dirname, "real-snap.js") });
          await inlineFrames(pg);   /* 피드 글 본문 · 편집기는 iframe 안에 그려져 SNAP이 건너뜀 → 안의 그림을 떠서 iframe 자리에 끼움 */
          const res = await pg.evaluate(async (name) => {
            const t = document.querySelector("h1").parentElement.parentElement, bd = t.nextElementSibling;
            return (await window.SNAP(t, name + "-t")) + " | " + (await window.SNAP(bd, name + "-b"));
          }, ch + "-" + st);
          console.log(res);
        }
        if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await pg.screenshot({ path: path.join(SHOTS, ch + "-" + st + ".png") }); }
        await ctx.close();
      }
    }
  } finally { await b.close(); srv.close(); if (saver) saver.kill(); console.log("log=" + JSON.stringify(log)); }
})().catch((e) => { console.error(e); process.exit(1); });
