// 시안 전용(대표 261213 '동그란 면 → 둥근 사각'): 앞 = round-faces·engine-values 이전(둘이 갈라진 옛 main 699ad160) docs · 뒤 = 지금 docs, 1440 · 같은 자리 나란히 + 확대 조각 + 견본.
//   node tools/parts/drafts/S-261213-round-faces/make.cjs [앞커밋=699ad160]   (원본은 안 건드림 — 앞은 git archive 임시 폴더)
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const ROOT = path.join(__dirname, "../../../.."), OUT = __dirname, OLD = process.argv[2] || "699ad160";
const EXE = require(path.join(ROOT, "tools/browser-path.cjs")).need();
let chromium; try { chromium = require("playwright").chromium; } catch (e) { chromium = require(path.join(cp.spawnSync("npm", ["root", "-g"], { encoding: "utf8" }).stdout.trim(), "playwright")).chromium; }
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "round-faces-"));
cp.execSync("git archive " + OLD + " docs | tar -x -C " + TMP, { cwd: ROOT, shell: "/bin/bash" });
// 화면 · 확대 조각(앞 화면에서 찾는 식 → 같은 순서번호를 뒤 화면에서 잘라냄. 두 화면 DOM이 같아 번호가 같음)
const circ = "const f=(w0,w1,h0,h1,t)=>{const o=[];[...document.querySelectorAll('*')].forEach((e,i)=>{const cs=getComputedStyle(e),r=e.getBoundingClientRect();if(r.width<w0||r.width>w1||r.height<h0||r.height>h1)return;const br=parseFloat(cs.borderTopLeftRadius)||0;if(br>0&&br>=Math.min(r.width,r.height)/2-0.5&&(!t||t(e)))o.push(i)});return o};";
const SHOTS = [
  { id: "stu", label: "재원생 표 · 위 줄(아바타 · 점)", page: "stu", crops: [
    { id: "avatar", label: "아바타 원 → 둥근 사각(32px)", find: circ + "return f(30,34,30,34)[0]", pad: 14 },
    { id: "dot", label: "점 원 → 2px(6px)", find: circ + "return f(5,7,5,7)[0]", pad: 14 }] },
  { id: "notif", label: "알림 설정 · 토글", page: "notifstd", crops: [
    { id: "toggle", label: "토글 알약 → 4px 트랙 · 사각 손잡이", find: circ + "return f(34,38,18,22,(e)=>e.tagName==='BUTTON')[0]", pad: 16 }] },
  { id: "cal", label: "운영일정 · 날짜 원", page: "cal", crops: [
    { id: "day", label: "날짜 원 → 둥근 사각(24px)", find: circ + "return f(22,26,22,26,(e)=>/^\\d+$/.test((e.textContent||'').trim())&&getComputedStyle(e).backgroundColor!=='rgba(0, 0, 0, 0)')[0]", pad: 14 }] },
  { id: "notice", label: "공지 · 작성자 표시", page: "noticestd", crops: [
    { id: "badge", label: "작은 원형 표시(22px) → 둥근 사각", find: circ + "return f(20,24,20,24,(e)=>e.tagName==='I')[0]", pad: 14 }] },
  { id: "set", label: "학원 설정 · 위 줄(아바타)", page: "set", crops: [] },
];
(async () => {
  const b = await chromium.launch({ executablePath: EXE, args: ["--no-sandbox"] }), res = [];
  const open = async (ctx, d, pg) => { const u = "file://" + d + "/docs/app/" + pg + ".html?srv=0", p = await ctx.newPage(); await p.goto(u); await p.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} }); await p.goto(u); await p.waitForTimeout(1500); return p; };
  const c1 = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }), c3 = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 3 });
  for (const s of SHOTS) {
    const r = { id: s.id, label: s.label, crops: [] };
    for (const [k, d] of [["앞", TMP], ["뒤", ROOT]]) { const p = await open(c1, d, s.page); await p.screenshot({ path: path.join(OUT, s.id + "-" + (k === "앞" ? "before" : "after") + ".png") }); await p.close(); }
    for (const c of s.crops) {
      const po = await open(c3, TMP, s.page), idx = await po.evaluate(new Function(c.find)); if (idx == null) { r.crops.push({ id: c.id, label: c.label, fail: 1 }); await po.close(); continue; }
      for (const [k, d] of [["앞", TMP], ["뒤", ROOT]]) { const p = k === "앞" ? po : await open(c3, d, s.page);
        const bb = await p.evaluate((i) => { const r = document.querySelectorAll("*")[i].getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, idx);
        const W = 72, H = 72, cx = bb.x + bb.w / 2, cy = bb.y + bb.h / 2;
        await p.screenshot({ path: path.join(OUT, s.id + "-" + c.id + "-" + (k === "앞" ? "before" : "after") + ".png"), clip: { x: Math.max(0, cx - W / 2), y: Math.max(0, cy - H / 2), width: W, height: H } }); await p.close(); }
      r.crops.push({ id: c.id, label: c.label }); }
    res.push(r); }
  await b.close(); fs.rmSync(TMP, { recursive: true, force: true });
  fs.writeFileSync(path.join(OUT, "shots.json"), JSON.stringify(res, null, 1));
  console.log("그림", fs.readdirSync(OUT).filter((x) => x.endsWith(".png")).length, "· 조각 실패", res.flatMap((r) => r.crops).filter((c) => c.fail).length);
})();
