// 값 층 연결 확인 (대표 261213 "보이는 모양 변화 0" + "값 파일 하나를 바꾸면 틀 색이 바뀜")
//   node tools/parts/values/connect-check.cjs [기준=origin/main] [--shots <폴더>]
// ① 보이는 모양: (가) 글자 — 기준과 지금 docs/app · docs/index.html의 다른 줄이 강조 변수 구역 · 폭 끌기 선 규칙 · 캐시 표지(?v=)뿐인지
//               (나) 그림 — 같은 크기로 찍어 픽셀 비교. 다르면 같은 기준을 한 번 더 찍어 흔들림(시계 · 깜박이는 글쇠 등)과 견줌: 차이 ≤ 흔들림 + 10이면 '흔들림'
// ② 값 바꾸면 틀이 바뀜: 지금 커밋을 임시 worktree에 풀고 values.json 강조를 다른 스킨(skins.json 후보 '초록')으로 바꿔 rebuild →
//    메뉴 편집 화면에서 틀 머리 변수 · 틀 폭 끌기 선(보조창 열고 올림) 색이 바뀌는지 찍음. 저장소 파일은 고치지 않음
// 결과: tools/parts/values/connect.json(+ --shots 폴더에 비교 그림)
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const ROOT = path.join(__dirname, "../../.."), args = process.argv.slice(2), si = args.indexOf("--shots"), SHOTS = si >= 0 ? args[si + 1] : null;
const BASE = args.find((a, i) => !a.startsWith("--") && i !== si + 1) || "origin/main";
const sh = (c, o) => cp.execSync(c, Object.assign({ encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] }, o));
const serve = (dir, port) => cp.spawn(process.execPath, [path.join(ROOT, "tools/parts/serve.cjs"), dir, String(port)], { stdio: "ignore" });
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "hada-connect-")), wb = path.join(tmp, "base"), wc = path.join(tmp, "skin"), procs = [], out = {};
  const { chromium } = require("playwright"); let b;
  try {
    sh(`git worktree add --detach "${wb}" ${BASE}`, { cwd: ROOT }); sh(`git worktree add --detach "${wc}" HEAD`, { cwd: ROOT });
    // ② 값 바꿈 — 임시 폴더에서 values.json 강조를 후보 스킨으로 바꾸고 rebuild
    const SK = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/parts/values/skins.json"), "utf8")), alt = SK.후보.find((x) => x.id === "초록") || SK.후보[0];
    const VP = path.join(wc, "tools/parts/values/values.json"), V = JSON.parse(fs.readFileSync(VP, "utf8"));
    Object.assign(V.색, { [V.뜻["강조"]]: alt.강조, [V.뜻["강조-연한바탕"]]: alt.연한바탕, [V.뜻["강조-누름"]]: alt.누름, [V.뜻["강조-위글자"]]: alt.그위글자 });   /* 묶음은 뜻 → 색에서 읽으므로 ① 색 값을 바꿈 */ fs.writeFileSync(VP, JSON.stringify(V, null, 1) + "\n");
    const rb = cp.spawnSync(process.execPath, ["tools/rebuild.cjs"], { cwd: wc, encoding: "utf8", maxBuffer: 1 << 26 });
    out.값바꿈 = { 스킨: alt.id, 강조: alt.강조, rebuild: rb.status === 0 ? "통과" : "실패", 바뀐_결과파일: sh("git status --porcelain -- docs/app project", { cwd: wc }).split("\n").filter(Boolean).length };
    procs.push(serve(path.join(wb, "docs"), 5181), serve(path.join(ROOT, "docs"), 5182), serve(path.join(wc, "docs"), 5183));
    await new Promise((r) => setTimeout(r, 900));
    b = await chromium.launch();
    const shot = async (port, file, fn) => { const p = await b.newPage({ viewport: { width: 1440, height: 900 } }), errs = []; p.on("pageerror", (e) => errs.push(e.message));
      await p.goto("http://localhost:" + port + "/app/" + file + "?srv=0"); await p.waitForTimeout(1800); let extra = null; if (fn) extra = await fn(p);
      const buf = await p.screenshot(); await p.close(); return { buf, errs, extra }; };
    const pg = await b.newPage();
    const diff = (A, B) => pg.evaluate(async ([a, c]) => { const load = (u) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = u; });
      const [x, y] = await Promise.all([load(a), load(c)]), cv = (i) => { const e = document.createElement("canvas"); e.width = i.width; e.height = i.height; const g = e.getContext("2d"); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
      const d1 = cv(x), d2 = cv(y); let n = 0; for (let i = 0; i < d1.length; i += 4) if (d1[i] !== d2[i] || d1[i + 1] !== d2[i + 1] || d1[i + 2] !== d2[i + 2]) n++; return n; }, ["data:image/png;base64," + A.toString("base64"), "data:image/png;base64," + B.toString("base64")]);
    // ① 보이는 모양 — 화면 전부
    const files = fs.readdirSync(path.join(ROOT, "docs/app")).filter((f) => /^[a-z].*\.html$/.test(f)).sort(), look = [];
    for (const f of files) { if (!fs.existsSync(path.join(wb, "docs/app", f))) { look.push({ 화면: f, 다른픽셀: null, 메모: "기준에 없음" }); continue; }
      const A = await shot(5181, f), B = await shot(5182, f); look.push({ 화면: f, 다른픽셀: await diff(A.buf, B.buf), 오류: B.errs.length }); }
    const ok = /▼값:강조|▲값:강조|:root\{--강조:|\.awh::after\{content|\?v=[0-9a-f]+/;
    const textOdd = files.map((f) => "app/" + f).concat(["index.html"]).filter((f) => { const a = path.join(wb, "docs", f), c = path.join(ROOT, "docs", f); if (!fs.existsSync(a)) return false;
      const A = fs.readFileSync(a, "utf8").split("><"), C = fs.readFileSync(c, "utf8").split("><"), sa = new Set(A), sc = new Set(C);
      return A.filter((l) => !sc.has(l)).concat(C.filter((l) => !sa.has(l))).some((l) => !ok.test(l)); });
    for (const x of look.filter((x) => x.다른픽셀)) { const A1 = await shot(5181, x.화면), A2 = await shot(5181, x.화면); x.흔들림 = await diff(A1.buf, A2.buf); }
    out.보이는모양 = { 글자_다른줄_딴곳: textOdd, 흔들림_넘는화면: look.filter((x) => x.다른픽셀 && x.다른픽셀 > (x.흔들림 || 0) + 10).map((x) => x.화면 + " " + x.다른픽셀 + "(흔들림 " + x.흔들림 + ")"), 기준: BASE + " " + sh(`git rev-parse --short ${BASE}`, { cwd: ROOT }).trim(), 화면: look.length, 다른화면: look.filter((x) => x.다른픽셀).map((x) => x.화면 + " " + x.다른픽셀 + (x.흔들림 != null ? "(흔들림 " + x.흔들림 + ")" : "")), 오류난화면: look.filter((x) => x.오류).map((x) => x.화면) };
    fs.writeFileSync(path.join(__dirname, "connect.json"), JSON.stringify(out, null, 1) + "\n");
    // ② 찍기 — 메뉴 편집 화면(예시 데이터에 줄이 있음): 둘째 줄의 둘째 칸을 눌러 보조창을 열고 폭 끌기 선에 올림
    const hov = async (p) => { const r = (await p.$$(".tbx-row"))[2], c = r ? (await r.$$(":scope > *"))[1] : null; if (c) { await c.click(); await p.waitForTimeout(900); }
      const v = await p.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--강조").trim());
      const h = await p.$(".awh"); let bg = null, box = null; if (h && (await h.boundingBox())) { await h.hover(); await p.waitForTimeout(400); bg = await h.evaluate((e) => getComputedStyle(e, "::after").backgroundColor); box = await h.boundingBox(); } return { v, bg, box }; };
    const N = await shot(5182, "menustd.html", hov), S = await shot(5183, "menustd.html", hov);
    out.값바꿈.화면 = "menustd(보조창 열고 폭 끌기 선에 올림)"; out.값바꿈.지금 = { v: N.extra.v, bg: N.extra.bg }; out.값바꿈.바꾼뒤 = { v: S.extra.v, bg: S.extra.bg }; out.값바꿈.다른픽셀 = await diff(N.buf, S.buf);
    if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); fs.writeFileSync(path.join(SHOTS, "skin-now.png"), N.buf); fs.writeFileSync(path.join(SHOTS, "skin-" + alt.id + ".png"), S.buf); }
  } finally { if (b) await b.close(); procs.forEach((p) => p.kill()); for (const w of [wb, wc]) { try { sh(`git worktree remove --force "${w}"`, { cwd: ROOT }); } catch (e) {} } fs.rmSync(tmp, { recursive: true, force: true }); }
  console.log(JSON.stringify(out, null, 1));
  fs.writeFileSync(path.join(__dirname, "connect.json"), JSON.stringify(out, null, 1) + "\n");
})();
