// 시안 전용(대표 261213 "±1px 적용 앞뒤" — 크기 묶음 적용 096c004): 앞 = 096c004^ 빌드(docs) · 뒤 = 096c004 빌드(docs) 를 임시 폴더에 풀어 같은 화면을 1440에서 견줌.
//   node tools/parts/drafts/S-261213-size-apply/make.cjs [뒤커밋=096c004]
// 바뀐 곳 = 화면 첫 상태에서 보이는 칸 가운데 ① 칸 자신의 글자 크기 · 모서리 · 안쪽/바깥 간격이 달라진 것 ② 자기 값은 같은데 위치 · 크기가 밀린 것 — '위쪽 두 칸 이름 > 칸 이름 + 바뀐 값'이 같으면 한 곳.
// 눌러서 여는 것(메뉴 · 보조창 · 인쇄 창)은 첫 상태에 없어 셈에서 빠짐. 원본(앱 소스 · 부품 · docs)은 안 건드림. 손 값 목록은 hand-vals.cjs.
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const ROOT = path.join(__dirname, "../../../.."), OUT = __dirname, NEW = process.argv[2] || "096c004", OLDC = NEW + "^";
const EXE = require(path.join(ROOT, "tools/browser-path.cjs")).need();
let chromium; try { chromium = require("playwright").chromium; } catch (e) { chromium = require(path.join(cp.spawnSync("npm", ["root", "-g"], { encoding: "utf8" }).stdout.trim(), "playwright")).chromium; }
const mk = (c) => { const d = fs.mkdtempSync(path.join(os.tmpdir(), "size-apply-")); cp.execSync("git archive " + c + " docs | tar -x -C " + d, { cwd: ROOT, shell: "/bin/bash" }); return d; };
const A = mk(OLDC), B = mk(NEW), esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const pages = fs.readdirSync(B + "/docs/app").filter((f) => f.endsWith(".html")).sort();
const PROPS = ["fontSize", "borderTopLeftRadius", "borderTopRightRadius", "borderBottomRightRadius", "borderBottomLeftRadius", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "marginTop", "marginRight", "marginBottom", "marginLeft", "rowGap", "columnGap"];
const KO = { fontSize: "글자", borderTopLeftRadius: "모서리", borderTopRightRadius: "모서리", borderBottomRightRadius: "모서리", borderBottomLeftRadius: "모서리", paddingTop: "안쪽", paddingRight: "안쪽", paddingBottom: "안쪽", paddingLeft: "안쪽", marginTop: "바깥", marginRight: "바깥", marginBottom: "바깥", marginLeft: "바깥", rowGap: "간격", columnGap: "간격" };
const grab = (PROPS) => {
  const sg = (e) => e.tagName.toLowerCase() + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
  const o = [];
  for (const e of document.body.querySelectorAll("*")) {
    if (/^(SCRIPT|STYLE|LINK|META|HEAD|TEMPLATE|NOSCRIPT)$/.test(e.tagName)) continue;
    const cs = getComputedStyle(e), rs = e.getClientRects(), r = e.getBoundingClientRect(), vis = rs.length > 0 && r.width > 0 && r.height > 0 && cs.visibility !== "hidden";
    let anc = [], p = e.parentElement; while (p && anc.length < 2) { if (typeof p.className === "string" && p.className.trim()) anc.push(sg(p)); p = p.parentElement; }
    o.push({ key: anc.reverse().join(" > ") + (anc.length ? " > " : "") + sg(e), txt: e.children.length ? "" : (e.textContent || "").trim().slice(0, 14), s: PROPS.map((q) => cs[q]), r: [r.x, r.y, r.width, r.height].map((v) => Math.round(v * 10) / 10), vis, inView: vis && r.x >= 0 && r.y >= 0 && r.right <= innerWidth && r.bottom <= innerHeight });
  }
  return o;
};
const load = async (b, d, f) => { const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 3 }), p = await ctx.newPage(), u = "file://" + d + "/docs/app/" + f + "?srv=0"; await p.goto(u); await p.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} }); await p.goto(u); await p.waitForTimeout(900); return { ctx, p }; };
(async () => {
  const b = await chromium.launch({ executablePath: EXE, args: ["--no-sandbox"] }), res = [], groups = {};
  const jobs = pages.slice(), worker = async () => { for (let f; (f = jobs.shift());) {
    const da = await load(b, A, f), db = await load(b, B, f), a = await da.p.evaluate(grab, PROPS), c = await db.p.evaluate(grab, PROPS); await da.ctx.close(); await db.ctx.close();
    if (a.length !== c.length) { res.push({ f, domDiff: [a.length, c.length] }); continue; }
    for (let i = 0; i < a.length; i++) { const hidden = !a[i].vis && !c[i].vis;
      const diffs = []; PROPS.forEach((q, j) => { if (a[i].s[j] !== c[i].s[j]) diffs.push(KO[q] + " " + parseFloat(a[i].s[j]) + "→" + parseFloat(c[i].s[j])); });
      const sc = f.replace(".html", "");
      if (diffs.length) { const kind = hidden ? "hid" : "own", dtxt = [...new Set(diffs)].join(" · "), k = kind + "|" + a[i].key + "|" + dtxt, g = groups[k] = groups[k] || { kind, key: a[i].key, diff: dtxt, n: 0, screens: {}, ex: null };
        g.n++; g.screens[sc] = (g.screens[sc] || 0) + 1; if (!hidden && (!g.ex || (!g.ex.inView && c[i].inView))) g.ex = { f, txt: a[i].txt, ra: a[i].r, rb: c[i].r, inView: c[i].inView }; continue; }
      if (hidden) continue;
      const dx = Math.round((c[i].r[0] - a[i].r[0]) * 10) / 10, dy = Math.round((c[i].r[1] - a[i].r[1]) * 10) / 10, dw = Math.round((c[i].r[2] - a[i].r[2]) * 10) / 10, dh = Math.round((c[i].r[3] - a[i].r[3]) * 10) / 10;
      if (Math.abs(dx) + Math.abs(dy) + Math.abs(dw) + Math.abs(dh) < 0.5) continue;
      const g = groups["moved|" + sc] = groups["moved|" + sc] || { kind: "moved", key: sc, n: 0, maxDx: 0, maxDy: 0, minDx: 0, minDy: 0, screens: { [sc]: 1 }, ex: null };
      g.n++; g.maxDx = Math.max(g.maxDx, dx); g.minDx = Math.min(g.minDx, dx); g.maxDy = Math.max(g.maxDy, dy); g.minDy = Math.min(g.minDy, dy);
      const better = !g.ex || (!g.ex.inView && c[i].inView) || (g.ex.inView === c[i].inView && Math.abs(dx) > Math.abs(g.ex.dx) && c[i].inView);
      if (better) g.ex = { f, txt: a[i].txt, ra: a[i].r, rb: c[i].r, inView: c[i].inView, dx, dy, key: a[i].key };
    } } };
  await Promise.all(Array.from({ length: 5 }, worker));
  const all = Object.values(groups).sort((x, y) => (x.kind === y.kind ? Object.keys(y.screens).length - Object.keys(x.screens).length || y.n - x.n : x.kind === "own" ? -1 : 1));
  const own = all.filter((g) => g.kind === "own"), moved = all.filter((g) => g.kind === "moved").map((g) => ({ ...g, diff: g.n + "개 밀림 · 가로 " + g.minDx + "~" + g.maxDx + " · 세로 " + g.minDy + "~" + g.maxDy })), hid = all.filter((g) => g.kind === "hid");
  // 같은 자리 앞/뒤 조각(3배) — 보이는 자리(뷰포트 안)에 있는 예만
  let si = 0; const shots = [...own, ...moved].filter((g) => g.ex && g.ex.inView);
  for (const g of shots) { g.id = (g.kind === "own" ? "o" : "m") + String(++si).padStart(2, "0"); const x0 = Math.min(g.ex.ra[0], g.ex.rb[0]), y0 = Math.min(g.ex.ra[1], g.ex.rb[1]), x1 = Math.max(g.ex.ra[0] + g.ex.ra[2], g.ex.rb[0] + g.ex.rb[2]), y1 = Math.max(g.ex.ra[1] + g.ex.ra[3], g.ex.rb[1] + g.ex.rb[3]);
    const pad = 14, w = Math.max(x1 - x0 + pad * 2, 140), h = Math.max(y1 - y0 + pad * 2, 56), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, clip = { x: Math.max(0, Math.round(cx - w / 2)), y: Math.max(0, Math.round(cy - h / 2)), width: Math.min(Math.round(w), 1440), height: Math.min(Math.round(h), 900) };
    clip.width = Math.min(clip.width, 1440 - clip.x); clip.height = Math.min(clip.height, 900 - clip.y); g.clip = clip;
    for (const [k, d] of [["앞", A], ["뒤", B]]) { const o = await load(b, d, g.ex.f); await o.p.screenshot({ path: path.join(OUT, g.id + "-" + k + ".png"), clip }); await o.ctx.close(); } }
  // 앞/뒤 그림 다른 점(%)
  const pg = await (await b.newContext()).newPage(), u = (n) => "data:image/png;base64," + fs.readFileSync(path.join(OUT, n)).toString("base64");
  for (const g of shots) g.diffPct = await pg.evaluate(async ([a, c]) => { const L = (x) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = x; }); const X = await L(a), Y = await L(c), cv = document.createElement("canvas"); cv.width = X.width; cv.height = X.height; const q = cv.getContext("2d"); q.drawImage(X, 0, 0); const da = q.getImageData(0, 0, X.width, X.height).data; q.clearRect(0, 0, X.width, X.height); q.drawImage(Y, 0, 0); const db = q.getImageData(0, 0, X.width, X.height).data; let n = 0; for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 12) n++; return +(100 * n / (X.width * X.height)).toFixed(1); }, [u(g.id + "-앞.png"), u(g.id + "-뒤.png")]);
  await b.close(); fs.rmSync(A, { recursive: true, force: true }); fs.rmSync(B, { recursive: true, force: true });
  const hand = require("./hand-vals.cjs");
  fs.writeFileSync(path.join(OUT, "summary.json"), JSON.stringify({ old: OLDC, new: NEW, own: own.map(({ ex, ...g }) => ({ ...g, ex: ex && { f: ex.f, txt: ex.txt } })), moved: moved.map(({ ex, ...g }) => ({ ...g, ex: ex && { f: ex.f, txt: ex.txt, key: ex.key } })), hid, domDiff: res }, null, 1));
  require("./index.cjs")({ own, moved, hid, shots, pages: pages.length, hand, domDiff: res, OLDC, NEW });
  console.log("직접 바뀐 종류", own.length, "· 밀린 화면", moved.length, "· 첫 화면엔 안 보이는 종류", hid.length, "· 그림", shots.length, "· 손 값 글자", hand.filter((r) => r.kind === "글자").length, "간격", hand.filter((r) => r.kind === "간격").length);
})();
