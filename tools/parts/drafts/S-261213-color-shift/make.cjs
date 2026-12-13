// 시안 전용(대표 261213 색 확인 — 값 층 · 부품 가지 병합 길목): value-step2가 바꾼 색의 옛/새 견본 + 많이 보이는 화면 앞/뒤.
//   node tools/parts/drafts/S-261213-color-shift/make.cjs [옛커밋=acbf374]
// 옛 = 옛 커밋의 docs(git archive → 임시 폴더) · 새 = 지금 docs. 옛 색 글자 수가 줄어든 만큼이 '바뀐 곳'(docs/app 60장 + 입구 글자 수, 화면이 같은 코드를 나눠 써서 한 곳이 여러 장에 셈됨).
// 쌍 = values.json 버림 · 별칭 표(옛 hex → 값 이름 → 새 hex) + 강조-누름 #2349A3 → #083D92. 원본은 안 건드림.
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const ROOT = path.join(__dirname, "../../../.."), OUT = __dirname, OLD = process.argv[2] || "acbf374";
const EXE = require(path.join(ROOT, "tools/browser-path.cjs")).need();
let chromium; try { chromium = require("playwright").chromium; } catch (e) { chromium = require(path.join(cp.spawnSync("npm", ["root", "-g"], { encoding: "utf8" }).stdout.trim(), "playwright")).chromium; }
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "color-shift-"));
cp.execSync("git archive " + OLD + " docs | tar -x -C " + TMP, { cwd: ROOT, shell: "/bin/bash" });
const V = require(path.join(ROOT, "tools/parts/values/values.json")), col = V.색, pairs = {};
for (const [h, n] of Object.entries(V.버림)) pairs[h.toUpperCase()] = n;
for (const [a, t] of Object.entries(V.별칭)) if (col[a] && col[t]) pairs[col[a].toUpperCase()] = t;
pairs["#2349A3"] = "강조-누름"; const NEWHEX = (n) => n === "강조-누름" ? "#083D92" : col[n];
const files = (d) => [...fs.readdirSync(path.join(d, "docs/app")).map((f) => "docs/app/" + f), "docs/index.html"].filter((f) => fs.existsSync(path.join(d, f)));
const read = (d) => { const m = {}; for (const f of files(d)) m[f] = fs.readFileSync(path.join(d, f), "utf8").toUpperCase(); return m; };
const old = read(TMP), nw = read(ROOT), res = [];
for (const [h, n] of Object.entries(pairs)) { const to = NEWHEX(n); if (!to || to.toUpperCase() === h) continue;
  let d = 0; for (const f in old) d += old[f].split(h).length - (nw[f] || "").split(h).length; if (d > 0) res.push({ from: h, to, name: n, n: d }); }
res.sort((a, b) => b.n - a.n);
const SHOTS = [
  { id: "gate", label: "입구(로그인)", url: (d) => "file://" + d + "/docs/index.html?srv=0" },
  { id: "gate2", label: "입구 → 관 고르기(대문)", url: (d) => "file://" + d + "/docs/index.html?srv=0", click: ["계속하기"] },
  { id: "stu", label: "재원생 표", url: (d) => "file://" + d + "/docs/app/stu.html?srv=0" },
  { id: "cal", label: "운영일정 캘린더", url: (d) => "file://" + d + "/docs/app/cal.html?srv=0" },
];
(async () => {
  const b = await chromium.launch({ executablePath: EXE, args: ["--no-sandbox"] }), ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }), info = [];
  for (const s of SHOTS) for (const [k, d] of [["앞", TMP], ["뒤", ROOT]]) {
    const p = await ctx.newPage(); await p.goto(s.url(d)); await p.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} }); await p.goto(s.url(d)); await p.waitForTimeout(1500);
    for (const t of s.click || []) { try { await p.getByText(t, { exact: false }).first().click({ timeout: 3000 }); await p.waitForTimeout(1500); } catch (e) { s.fail = t; } }
    await p.screenshot({ path: path.join(OUT, s.id + "-" + k + ".png") }); await p.close(); }
  for (const s of SHOTS) { const p = await ctx.newPage(), u = (k) => "data:image/png;base64," + fs.readFileSync(path.join(OUT, s.id + "-" + k + ".png")).toString("base64");
    s.diff = await p.evaluate(async ([a, c]) => { const L = (x) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = x; }); const A = await L(a), B = await L(c), cv = document.createElement("canvas"); cv.width = A.width; cv.height = A.height; const g = cv.getContext("2d"); g.drawImage(A, 0, 0); const da = g.getImageData(0, 0, A.width, A.height).data; g.clearRect(0, 0, A.width, A.height); g.drawImage(B, 0, 0); const db = g.getImageData(0, 0, A.width, A.height).data; let n = 0; for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 12) n++; return +(100 * n / (A.width * A.height)).toFixed(1); }, [u("앞"), u("뒤")]); await p.close(); }
  await b.close(); fs.rmSync(TMP, { recursive: true, force: true });
  const total = res.reduce((t, r) => t + r.n, 0), top = res.slice(0, 23), esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const sw = (h) => `<span class="sw" style="background:${h}"></span><code>${h}</code>`;
  const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>색 바뀜 앞뒤 시안</title><style>
:root{--bg:#FAFAF8;--card:#fff;--ink:#1F1E1B;--sub:#6B6962;--line:#E3E1DC}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.55 "Noto Sans KR",system-ui,sans-serif;padding:24px 16px 64px}.w{max-width:1200px;margin:0 auto}h1{font-size:22px;margin:0 0 6px}h2{font-size:17px;margin:28px 0 8px}p.s{color:var(--sub);margin:0 0 12px}
table{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--line)}td,th{padding:6px 10px;border-bottom:1px solid var(--line);text-align:left;font-size:13px;white-space:nowrap}th{color:var(--sub);font-weight:600}.sw{display:inline-block;width:34px;height:20px;border:1px solid #0002;vertical-align:middle;margin-right:6px}code{font-size:12px;color:var(--sub)}td.n{text-align:right}
.pair{display:flex;gap:12px;flex-wrap:wrap;margin:8px 0 22px}figure{margin:0;flex:1 1 420px}figcaption{font-size:12px;color:var(--sub);margin-bottom:4px}img{max-width:100%;border:1px solid var(--line);display:block}.tw{overflow-x:auto}</style></head><body><div class="w"><h1>색이 바뀐 곳 — 앞/뒤 시안</h1>
<p class="s">대표 색 확인용(값 층 · 부품 가지 병합 길목). 값 층 2단계(value-step2)에서 색이 묶여 바뀐 것. <b>앞</b> = 옛 빌드(${OLD}, 값 층 2단계 전) · <b>뒤</b> = 지금 value-step3 빌드. 대비 4.5 아래 0(값 층 검수). 만든 법: <code>node tools/parts/drafts/S-261213-color-shift/make.cjs</code></p>
<h2>옛 → 새 견본 (바뀐 곳 많은 순 ${top.length}쌍 / 전체 ${res.length}쌍)</h2>
<p class="s">바뀐 곳 = 옛 색 글자가 줄어든 수(docs/app ${Object.keys(old).length - 1}장 + 입구 글자 수 합. 같은 코드를 여러 화면이 나눠 써서 한 곳이 여러 장에 셈됨 → 전체 ${total.toLocaleString()}곳). 큰 것: 테두리 #E3E1DC→#EFEEEB · 바탕 #F7F7F5→#FFFFFF · 강조-누름 #2349A3→#083D92.</p>
<div class="tw"><table><tr><th>#</th><th>옛</th><th>새</th><th>값 이름</th><th>바뀐 곳</th></tr>${top.map((r, i) => `<tr><td>${i + 1}</td><td>${sw(r.from)}</td><td>${sw(r.to)}</td><td>${esc(r.name)}</td><td class="n">${r.n.toLocaleString()}</td></tr>`).join("")}</table></div>
<h2>많이 보이는 화면 앞/뒤 (1440 폭)</h2>${SHOTS.map((s) => `<h3 style="font-size:14px;margin:14px 0 0">${esc(s.label)} — 그림 다른 점 ${s.diff}%${s.fail ? " (✗ '" + s.fail + "' 못 누름)" : ""}</h3><div class="pair"><figure><figcaption>앞(${OLD})</figcaption><img src="${s.id}-앞.png"></figure><figure><figcaption>뒤(value-step3)</figcaption><img src="${s.id}-뒤.png"></figure></div>`).join("")}
</div></body></html>`;
  fs.writeFileSync(path.join(OUT, "index.html"), html); fs.writeFileSync(path.join(OUT, "pairs.json"), JSON.stringify({ old: OLD, total, pairs: res }, null, 1));
  console.log("쌍", res.length, "곳", total, SHOTS.map((s) => s.id + ":" + s.diff + "%" + (s.fail ? "✗" : "")).join(" "));
})();
