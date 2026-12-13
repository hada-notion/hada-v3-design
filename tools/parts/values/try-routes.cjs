// 값을 화면에 넣는 길 — 실제 시험 (값 층 1단계 ③)
//   node tools/parts/values/try-routes.cjs [A] [B] [C]   — 다 기본. 결과를 찍고 tools/parts/values/routes.json에 씀
// A = 조립 때 글자로: 원본에는 이름표 ⟦값:이름⟧, 읽을 때 한 곳(inject-hook.cjs)에서 값으로 → 결과 파일은 지금과 바이트 같음이어야 함
//     임시 작업 폴더(git worktree)에서 손 원본의 기둥 색을 이름표로 바꾸고 rebuild 전체를 돌려 docs/app · docs/index.html · project 화면과 비교
//     대조: 같은 폴더에서 감싸기 없이 rebuild --check → 어긋나야 함(결과가 정말 원본에서 다시 만들어졌다는 증거)
// B = CSS 변수: 화면 하나(docs/app)의 기둥 색을 var(--이름)으로 바꾸고 :root에 값을 둬 그림 → 지금 화면과 픽셀 비교 · var로 못 덮는 곳 수
// C = A + 강조 묶음만 CSS 변수(학원 스킨, 대표 261213): 강조 · 연한바탕만 var(--강조…)로 바꾼 화면이 기본 스킨에서 지금과 픽셀 같은지,
//     실행 중 :root 값을 다른 스킨으로 바꾸면 화면이 바뀌는지(= 실행 중 스킨 바꿈) · var가 안 먹을 수 있는 꼴 수
// 기준 "실행 중 스킨 바꿈": A = 안 됨(값이 글자로 박힘 — 바꾸려면 다시 조립) · B = 됨(전부 변수) · C = 됨(강조 묶음만 변수)
// 이 시험은 저장소 파일을 고치지 않음(A = 임시 폴더, B = docs/app/_try-*.html 잠깐 만들고 지움)
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const ROOT = path.join(__dirname, "../../.."), V = require("./values.json"), { areaOf } = require("./survey.cjs");
const PIL = Object.entries(V.색), BY = Object.fromEntries(PIL.map(([n, v]) => [v, n]));
const HEXRE = /(^|[^&\w])(#[0-9A-Fa-f]{6})(?![0-9A-Za-z_-])/g;
const want = process.argv.slice(2).filter((x) => /^[ABC]$/.test(x)), RUN = want.length ? want : ["A", "B", "C"], OUT = {};
const sh = (c, o) => cp.execSync(c, Object.assign({ encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] }, o));

if (RUN.includes("A")) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "hada-routeA-")), wt = path.join(tmp, "wt");
  const t0 = Date.now(); let tok = 0, odd = 0, files = 0;
  try {
    sh(`git worktree add --detach "${wt}" HEAD`, { cwd: ROOT });
    const list = sh("git ls-files", { cwd: wt }).split("\n").filter((f) => /\.(js|cjs|html|css|txt|json)$/.test(f));
    for (const f of list) {
      const a = areaOf(f); if (!a || a === "시트" || /^docs\/(app|parts|range|editor)\/|^docs\/index\.html$/.test(f) || (/^project\//.test(f) && f !== "project/Full.dc.html")) continue;
      const p = path.join(wt, f), s = fs.readFileSync(p, "utf8"); let n = 0;
      const t = s.replace(HEXRE, (m, pre, h) => { if (BY[h]) { n++; return pre + "⟦값:" + BY[h] + "⟧"; } if (BY[h.toUpperCase()]) odd++; return m; });
      if (n) { fs.writeFileSync(p, t); tok += n; files++; }
    }
    const env = Object.assign({}, process.env, { NODE_OPTIONS: ((process.env.NODE_OPTIONS || "") + " --require " + path.join(__dirname, "inject-hook.cjs")).trim(), HADA_VALUES: path.join(__dirname, "values.json") });
    const r = cp.spawnSync(process.execPath, ["tools/rebuild.cjs"], { cwd: wt, env, encoding: "utf8", maxBuffer: 1 << 26 });
    const OUTS = ["docs/app", "docs/index.html", "project"];
    const changed = sh(`git status --porcelain -- ${OUTS.join(" ")}`, { cwd: wt }).split("\n").filter(Boolean).map((l) => l.slice(3)).filter((f) => !/^project\/Full\.dc\.html$/.test(f) && !(/^project\//.test(f) && f !== "project/Full.dc.html" && false));
    const outChanged = changed.filter((f) => /^docs\/(app\/|index\.html)/.test(f) || (/^project\/.*\.dc\.html$/.test(f) && !/^project\/(Full|C-P)/.test(f)));
    const leak = sh(`grep -rl "⟦값:" docs/app docs/index.html project --include=*.html || true`, { cwd: wt }).split("\n").filter(Boolean).filter((f) => !/Full\.dc\.html$/.test(f));
    const chk = cp.spawnSync(process.execPath, ["tools/rebuild.cjs", "--check"], { cwd: wt, encoding: "utf8", env: Object.assign({}, process.env, { NODE_OPTIONS: env.NODE_OPTIONS, HADA_VALUES: env.HADA_VALUES }) });
    const ctl = cp.spawnSync(process.execPath, ["tools/rebuild.cjs", "--check"], { cwd: wt, encoding: "utf8" });
    OUT.A = { 이름표: tok, 파일: files, 꼴다름_남김: odd, rebuild: r.status === 0 ? "통과" : "실패: " + ((r.stdout || "") + (r.stderr || "")).trim().split("\n").slice(-4).join(" / "),
      결과_바뀐_파일: outChanged, 결과에_이름표_샘: leak, check_감싸기: chk.status === 0 ? "모두 맞음" : "어긋남", 대조_감싸기없이: ctl.status === 0 ? "모두 맞음(대조 실패 — 결과가 원본을 안 따름)" : "어긋남(맞음 — 결과가 원본에서 만들어짐)", 초: Math.round((Date.now() - t0) / 1000) };
  } finally { try { sh(`git worktree remove --force "${wt}"`, { cwd: ROOT }); } catch (e) {} fs.rmSync(tmp, { recursive: true, force: true }); }
  console.log("A", JSON.stringify(OUT.A, null, 1));
}

if (RUN.includes("B") || RUN.includes("C")) {
  const SCREENS = ["billstd", "stu", "cal"], res = [], resC = [];
  const SK = require("./skins.json"), ACC = { [SK.기본.강조]: "강조", [SK.기본.연한바탕]: "강조-연한바탕" }, alt = SK.후보[Math.floor(SK.후보.length / 2)] || SK.후보[0];
  const kinds = (s) => { const k = { svg속성: 0, 이어붙임: 0, 함수인자: 0, css: 0 }; let m; HEXRE.lastIndex = 0;
    while ((m = HEXRE.exec(s))) { if (!BY[m[2].toUpperCase()]) continue; const b = s.slice(Math.max(0, m.index - 24), m.index + 1), a = s.slice(m.index + m[0].length, m.index + m[0].length + 6);
      if (/(fill|stroke|stop-color|flood-color)=["']?\s*$/.test(b) || /(fill|stroke)\s*[,:(]\s*['"]?$/.test(b) && /setAttribute|\.(fill|stroke)Style/.test(b)) k.svg속성++;
      else if (/['"]\s*\+/.test(a) || /\+\s*['"]?\s*$/.test(b)) k.이어붙임++;
      else if (/\(\s*['"]?\s*$/.test(b) && !/(rgba?|var|url)\(\s*['"]?\s*$/.test(b)) k.함수인자++;
      else k.css++; } return k; };
  (async () => {
    const { chromium } = require("playwright"), srv = cp.spawn(process.execPath, [path.join(ROOT, "tools/parts/serve.cjs"), path.join(ROOT, "docs"), "5179"], { stdio: "ignore" });
    await new Promise((r) => setTimeout(r, 800));
    const b = await chromium.launch(), made = [];
    try {
      const shotP = async (file, js) => { const p = await b.newPage({ viewport: { width: 1440, height: 900 } }), errs = []; p.on("pageerror", (e) => errs.push(e.message));
        await p.goto("http://localhost:5179/app/" + file + "?srv=0"); await p.waitForTimeout(2500); if (js) { await p.evaluate(js); await p.waitForTimeout(300); } const buf = await p.screenshot(); await p.close(); return { buf, errs }; };
      const pxDiff = async (A, B) => { const pg = await b.newPage(); const n = await pg.evaluate(async ([a, c]) => { const load = (u) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = u; });
          const [x, y] = await Promise.all([load(a), load(c)]), cv = (i) => { const e = document.createElement("canvas"); e.width = i.width; e.height = i.height; const g = e.getContext("2d"); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
          const d1 = cv(x), d2 = cv(y); let n = 0; for (let i = 0; i < d1.length; i += 4) if (d1[i] !== d2[i] || d1[i + 1] !== d2[i + 1] || d1[i + 2] !== d2[i + 2]) n++; return n; }, ["data:image/png;base64," + A.toString("base64"), "data:image/png;base64," + B.toString("base64")]); await pg.close(); return n; };
      if (RUN.includes("C")) for (const id of SCREENS) {
        const src = path.join(ROOT, "docs/app", id + ".html"); if (!fs.existsSync(src)) continue;
        const s = fs.readFileSync(src, "utf8"); let n = 0; const kc = { svg속성: 0, 이어붙임: 0, 함수인자: 0, css: 0 };
        const t = s.replace(HEXRE, (m, pre, h, off) => { const nm = ACC[h.toUpperCase()]; if (!nm) return m; n++;
          const bb = s.slice(Math.max(0, off - 24), off + 1), aa = s.slice(off + m.length, off + m.length + 6);
          if (/(fill|stroke|stop-color|flood-color)=["']?\s*$/.test(bb)) kc.svg속성++; else if (/['"]\s*\+/.test(aa) || /\+\s*['"]?\s*$/.test(bb)) kc.이어붙임++; else if (/\(\s*['"]?\s*$/.test(bb) && !/(rgba?|var|url)\(\s*['"]?\s*$/.test(bb)) kc.함수인자++; else kc.css++;
          return pre + "var(--" + nm + ")"; }).replace(/<head[^>]*>/i, (h) => h + "<style>:root{--강조:" + SK.기본.강조 + ";--강조-연한바탕:" + SK.기본.연한바탕 + "}</style>");
        const tf = path.join(ROOT, "docs/app", "_tryC-" + id + ".html"); fs.writeFileSync(tf, t); made.push(tf);
        const O = await shotP(id + ".html"), D = await shotP("_tryC-" + id + ".html"), S2 = await shotP("_tryC-" + id + ".html", "document.documentElement.style.setProperty('--강조','" + alt.강조 + "');document.documentElement.style.setProperty('--강조-연한바탕','" + alt.연한바탕 + "')");
        resC.push({ 화면: id, 바꾼곳: n, 기본스킨_다른픽셀: await pxDiff(O.buf, D.buf), 다른스킨: alt.id, 실행중_바꿈_픽셀: await pxDiff(D.buf, S2.buf), 오류: D.errs.concat(S2.errs).slice(0, 2), 바이트: { 지금: Buffer.byteLength(s), C: Buffer.byteLength(t) }, 꼴: kc });
      }
      if (RUN.includes("B")) for (const id of SCREENS) {
        const src = path.join(ROOT, "docs/app", id + ".html"); if (!fs.existsSync(src)) continue;
        const s = fs.readFileSync(src, "utf8"), k = kinds(s); let n = 0;
        const root = "<style>:root{" + PIL.map(([nm, v]) => "--" + nm.replace(/\./g, "_") + ":" + v).join(";") + "}</style>";
        const t = s.replace(HEXRE, (m, pre, h) => { const nm = BY[h.toUpperCase()]; if (!nm) return m; n++; return pre + "var(--" + nm.replace(/\./g, "_") + ")"; }).replace(/<head[^>]*>/i, (h) => h + root);
        const tf = path.join(ROOT, "docs/app", "_try-" + id + ".html"); fs.writeFileSync(tf, t); made.push(tf);
        const shot = async (file) => { const p = await b.newPage({ viewport: { width: 1440, height: 900 } }), errs = []; p.on("pageerror", (e) => errs.push(e.message));
          await p.goto("http://localhost:5179/app/" + file + "?srv=0"); await p.waitForTimeout(2500); const buf = await p.screenshot(); await p.close(); return { buf, errs }; };
        const A = await shot(id + ".html"), B = await shot("_try-" + id + ".html");
        const pg = await b.newPage();
        const diff = await pg.evaluate(async ([a, c]) => { const load = (u) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = u; });
          const [x, y] = await Promise.all([load(a), load(c)]), cv = (i) => { const e = document.createElement("canvas"); e.width = i.width; e.height = i.height; const g = e.getContext("2d"); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; };
          const d1 = cv(x), d2 = cv(y); let n = 0; for (let i = 0; i < d1.length; i += 4) if (d1[i] !== d2[i] || d1[i + 1] !== d2[i + 1] || d1[i + 2] !== d2[i + 2]) n++; return n; },
          ["data:image/png;base64," + A.buf.toString("base64"), "data:image/png;base64," + B.buf.toString("base64")]);
        await pg.close();
        res.push({ 화면: id, 바꾼곳: n, 다른_픽셀: diff, 오류: B.errs.slice(0, 2), 바이트: { 지금: Buffer.byteLength(s), B: Buffer.byteLength(t) }, 꼴: k });
      }
    } finally { await b.close(); srv.kill(); made.forEach((f) => fs.rmSync(f, { force: true })); }
    if (RUN.includes("B")) { OUT.B = res; console.log("B", JSON.stringify(res, null, 1)); }
    if (RUN.includes("C")) { OUT.C = resC; console.log("C", JSON.stringify(resC, null, 1)); }
    fs.writeFileSync(path.join(__dirname, "routes.json"), JSON.stringify(Object.assign(fs.existsSync(path.join(__dirname, "routes.json")) ? require("./routes.json") : {}, OUT), null, 1) + "\n");
  })();
} else fs.writeFileSync(path.join(__dirname, "routes.json"), JSON.stringify(Object.assign(fs.existsSync(path.join(__dirname, "routes.json")) ? require("./routes.json") : {}, OUT), null, 1) + "\n");
