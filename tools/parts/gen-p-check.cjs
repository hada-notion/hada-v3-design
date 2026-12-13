// 부품 생성기 ↔ 산출물 같음 검사(261213 — gen-p31을 고치고 산출물을 다시 만들지 않아 project/C-P31~34가 옛 글로 남은 일 뒤). rebuild.cjs 마무리 검사 · --check가 부름
//   node tools/parts/gen-p-check.cjs              — 생성기(tools/parts/gen-p*.cjs)를 임시 폴더로 돌려 project/C-P* 와 비교, 어긋나면 종료 1
//   node tools/parts/gen-p-check.cjs --write P24,P25 — 고른 산출물만 생성기 결과로 덮음(높이는 산출물에 있던 값 그대로)
//     먼저 어느 쪽이 늦은지 볼 것: 산출물이 늦음(생성기만 고침) = --write / 생성기가 늦음(산출물을 손으로 고침) = 생성기를 고침
// 비교에서 뺀 것: 넘겨 보기 높이("$preview":{… "height":N}) — 생성기를 돌릴 때 손으로 주는 인자라 산출물마다 다름
// 생성기 꼴 두 가지: ① gen-pNN.cjs <파일> [높이] → C-PNN-*.dc.html 한 장 ② <폴더> [높이…] → 여러 장(gen-p31 = C-P31~34, 파일 이름은 생성기 안)
const fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
const HERE = __dirname, PROJ = path.join(HERE, "..", "..", "project"), WI = process.argv.indexOf("--write");
const ONLY = WI >= 0 ? String(process.argv[WI + 1] || "").split(",").filter(Boolean).map((x) => "C-P" + x.trim().replace(/^p/i, "") + "-") : [];
if (WI >= 0 && !ONLY.length) { console.error("--write 뒤에 산출물을 고르세요(예: --write P24,P25) — 어긋남이 어느 쪽이 늦은 것인지 먼저 보고"); process.exit(2); }
// 알려진 어긋남(맡은 세션이 정리할 때까지 경고만): 산출물 앞 글 → { 까닭 · 맡은 곳, fp = 그 차이의 지문 }. 정리되면 지울 것(같아지면 '지워도 됨'으로 알림)
//   지문 = 산출물에만 있는 줄 + 생성기에만 있는 줄(높이 뺌)의 sha1 앞 12자 — 차이가 하나라도 늘거나 바뀌면 지문이 달라져 실패(파일 통째 면제 아님, 261213 대표 작업 다른 눈)
//   차이를 일부러 바꿨으면(정리 중 등) 실패 줄에 나온 새 지문으로 fp를 고칠 것
const KNOWN = {   // 예: "C-P37-": { why: "…", fp: "4e28e8fdb76b" } — 261213 P29 · P37 둘 다 정리돼 비어 있음
};
const H = /("\$preview":\{"width":\d+,"height":)(\d+)/;
const norm = (s) => s.replace(H, "$1#").replace(/\r\n/g, "\n");
const fpOf = (a, b) => { const cnt = (s) => { const m = new Map(); norm(s).split("\n").forEach((l) => m.set(l, (m.get(l) || 0) + 1)); return m; }, A = cnt(a), B = cnt(b), only = (X, Y, t) => [...X].flatMap(([l, c]) => Array(Math.max(0, c - (Y.get(l) || 0))).fill(t + l)).sort();
  return require("crypto").createHash("sha1").update(only(A, B, "-").concat(only(B, A, "+")).join("\n")).digest("hex").slice(0, 12); };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gen-p-check-"));
const P = fs.readdirSync(PROJ).filter((f) => /^C-P\d+[A-Za-z]?-.*\.dc\.html$/.test(f));
const GENS = fs.readdirSync(HERE).filter((f) => /^gen-p\d+[A-Za-z]?\.cjs$/.test(f)).sort();
let bad = 0, warn = 0, wrote = 0, n = 0; const out = [];
try {
  for (const g of GENS) {
    const src = fs.readFileSync(path.join(HERE, g), "utf8"), dirMode = /path\.join\(OUT,/.test(src), nn = g.match(/^gen-p(\d+[A-Za-z]?)\.cjs$/)[1];
    const td = path.join(tmp, g.replace(/\.cjs$/, "")); fs.mkdirSync(td);
    const tf = dirMode ? td : path.join(td, "out.html");
    const r = cp.spawnSync(process.execPath, [path.join(HERE, g), tf], { cwd: HERE, encoding: "utf8" });
    if (r.status !== 0) { bad++; out.push("✗ " + g + " 실행 실패: " + ((r.stderr || "") + (r.stdout || "")).trim().split("\n").slice(-2).join(" / ")); continue; }
    const made = dirMode ? fs.readdirSync(td).map((f) => [f, path.join(td, f)]) : [[P.find((f) => f.startsWith("C-P" + nn + "-")) || "", tf]];
    for (const [name, file] of made) {
      n++;
      if (!name || !P.includes(name)) { bad++; out.push("✗ " + g + " → " + (name || "C-P" + nn + "-*") + ": project에 산출물 없음"); continue; }
      const have = fs.readFileSync(path.join(PROJ, name), "utf8"), got = fs.readFileSync(file, "utf8"), kn = Object.keys(KNOWN).find((p) => name.startsWith(p));
      if (norm(have) === norm(got)) { if (kn) out.push("· " + name + ": 이제 같음 — gen-p-check.cjs KNOWN에서 지워도 됨"); continue; }
      if (ONLY.some((p) => name.startsWith(p))) { const m = have.match(H); fs.writeFileSync(path.join(PROJ, name), m ? got.replace(H, "$1" + m[2]) : got); wrote++; out.push("↻ " + g + " → " + name + " 다시 씀"); continue; }
      if (kn) { const fp = fpOf(have, got);
        if (fp === KNOWN[kn].fp) { warn++; out.push("⚠ " + g + " → " + name + ": 알려진 어긋남(지문 " + fp + ") — " + KNOWN[kn].why); continue; }
        bad++; out.push("✗ " + g + " → " + name + ": 알려진 어긋남의 지문이 달라짐(" + KNOWN[kn].fp + " → " + fp + ") — 새 차이가 생김. 일부러 바꾼 것이면 gen-p-check.cjs KNOWN fp를 " + fp + "로"); continue; }
      bad++; out.push("✗ " + g + " → " + name + ": 생성기 결과와 다름 — 산출물이 늦으면 node tools/parts/gen-p-check.cjs --write " + name.match(/^C-(P\d+[a-z]?)/)[1] + ", 생성기가 늦으면(산출물을 손으로 고침) 생성기를 고칠 것");
    }
  }
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
out.forEach((l) => console.log(l));
console.log("부품 생성기 검사: 생성기 " + GENS.length + "개 · 산출물 " + n + "장 · 어긋남 " + bad + (warn ? " · 알려진 어긋남 " + warn : "") + (wrote ? " · 다시 씀 " + wrote : ""));
process.exitCode = bad ? 1 : 0;
