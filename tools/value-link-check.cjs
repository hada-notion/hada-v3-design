// node tools/value-link-check.cjs [--write] [--list]  — 값 연결 자동 시험(대표 261213 "값 표의 한 값만 바꾸면 그 이름을 쓰는 곳이 일괄 바뀐다")
//   임시 값 사본(HADA_VALUES · 원본 values.json은 안 건드림)으로 이름표를 풀어, 값 한 곳을 바꿨을 때 안 따라오는 곳을 센다. 화면 · 원본 변화 0(읽기만).
//   (a) 강조 계열 색 바꿈: 색.파랑-7 · 파랑-2 · 파랑-9 · 파랑-7.2 · 파랑-4 · 파랑-1 → 임시 색(흰색 = 위글자는 뺌). 풀린 결과에 옛 hex가 남는 곳(이름표 밖 날 hex · 값 이름이 다른 칸)을 파일별로 센다.
//       섞임 = 틀 머리 변수(skin-css를 임시 값으로 돌린 결과)와 var(--강조…, 기본값)의 기본값이 다른 곳 → 0이어야 함.
//   (b) 간격 바꿈: 간격-붙임 4→6 · 간격-기본 8→10 → 바뀐 줄 수 · 안 바뀐 날 px(margin · padding · gap의 4px · 8px)와 숫자 이름 칸(간격-4 · 간격-8 = 별개 칸).
//   통과 = 섞임 0 · 안 바뀌는 곳이 기준선(parts/values/link-baseline.json)보다 늘지 않음(줄면 통과 → --write로 줄여 고정). 풀 때는 inject-hook과 같은 길(NODE_OPTIONS --require).
const fs = require("fs"), path = require("path"), cp = require("child_process"), os = require("os");
const ROOT = path.join(__dirname, ".."), VD = path.join(__dirname, "parts/values"), BASE = path.join(VD, "link-baseline.json"), HOOK = path.join(VD, "inject-hook.cjs");
const WRITE = process.argv.includes("--write"), LIST = process.argv.includes("--list");
if (process.argv[2] === "--child") {   /* 자식: inject-hook이 걸린 채 목록의 파일을 읽어 세어 JSON으로 냄 */
  const spec = JSON.parse(fs.readFileSync(process.env.LINK_SPEC, "utf8")), out = { hex: {}, px: {}, zt: {}, tok: {}, fb: [] };
  const RAWPX = /(?:margin|padding|gap)(?:-[a-z]+)?:\s*(?:[\d.]+px\s*)+/g, FB = /var\(--(강조(?:-[가-힣]+)?),\s*(#[0-9A-Fa-f]{6})\)/g, HX = new RegExp(spec.olds.join("|"), "gi");
  for (const [f, real] of Object.entries(spec.files)) {
    const s = fs.readFileSync(real, "utf8");
    const h = (s.match(HX) || []).length; if (h) out.hex[f] = h;
    let n = 0; for (const d of s.match(RAWPX) || []) n += (d.match(/(?<![\d.])(?:4|8)px/g) || []).length; if (n) out.px[f] = n;
    let zt = (s.match(/z-index:\s*(?:1|4|100|150|1200)(?![\d.])/g) || []).length; for (const d of s.match(/transition:[^;"'}\n]*/g) || []) zt += (d.match(/(?<![\d.])(?:\.15s|\.2s|\.3s)(?!\d)/g) || []).length; if (zt) out.zt[f] = zt;   /* (c) 층 · 시간 값을 바꿔 풀었는데 옛 숫자 그대로인 곳 */
    out.tok[f] = (s.match(/⟦값:/g) || []).length;
    for (const m of s.matchAll(FB)) out.fb.push([f, m[1], m[2].toUpperCase()]);
    if (spec.dump) { fs.mkdirSync(path.dirname(path.join(spec.dump, f)), { recursive: true }); fs.writeFileSync(path.join(spec.dump, f), s); }
  }
  console.log(JSON.stringify(out)); process.exit(0);
}
const files = cp.execSync("git -c core.quotepath=off ls-files tools project/Full.dc.html", { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(Boolean)
  .filter((f) => /\.(js|cjs|html|txt|css|json)$/.test(f) && !/(drafts|fixtures)\//.test(f) && !/^tools\/(editor|range)\//.test(f) && !/^tools\/screen-style-baseline\.json$/.test(f) && !/^tools\/parts\/(values\/(values|skins|scatter|connect|badges|routes|spacing-legacy|link-baseline)\.|values\/decide\.txt|p\d|preal\/|fixtures|spec\/|std-gens|spec-keys|parts-spec|real-check|view-sheets|sheet-parts)/.test(f) && f !== "tools/value-link-check.cjs" && !/^tools\/(app|std)\/.*\.html$/.test(f));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "hada-link-")), V0 = JSON.parse(fs.readFileSync(path.join(VD, "values.json"), "utf8"));
const writeVals = (name, fn) => { const V = JSON.parse(JSON.stringify(V0)); fn(V); const p = path.join(tmp, name); fs.writeFileSync(p, JSON.stringify(V)); return p; };
const ACC_NEW = { "파랑-7": "#0E7A5F", "파랑-2": "#E3F3EE", "파랑-9": "#04503E", "파랑-7.2": "#0A6650", "파랑-4": "#6FC2AB", "파랑-1": "#D2EEE6" };
const olds = Object.keys(ACC_NEW).map((n) => V0.색[n].toUpperCase()).filter((v, i, a) => a.indexOf(v) === i);
const vA = writeVals("a.json", (V) => Object.assign(V.색, ACC_NEW)), vB = writeVals("b.json", (V) => { V.간격["간격-붙임"] = 6; V.간격["간격-기본"] = 10; });
const vC = writeVals("c.json", (V) => { Object.assign(V.층, { "층-겹침": 11, "층-고정": 14, "층-팝오버": 110, "층-창": 160, "층-알림": 1210 }); Object.assign(V.시간, { "시간-빠름": ".17s", "시간-보통": ".22s", "시간-느림": ".33s" }); });   /* (c) 층 5 · 시간 3을 모두 다른 값으로 */
const frame = path.join(tmp, "Full.dc.html"); fs.copyFileSync(path.join(ROOT, "project/Full.dc.html"), frame);
const sk = cp.spawnSync(process.execPath, [path.join(VD, "skin-css.cjs")], { encoding: "utf8", env: Object.assign({}, process.env, { HADA_VALUES: vA, HADA_FRAME: frame }) });
if (sk.status !== 0) { console.log("✗ skin-css가 임시 값으로 안 돎: " + sk.stderr + sk.stdout); process.exit(1); }
const head = {}; for (const m of fs.readFileSync(frame, "utf8").matchAll(/--(강조(?:-[가-힣]+)?):(#[0-9A-Fa-f]{6})/g)) head[m[1]] = m[2].toUpperCase();
const map = Object.fromEntries(files.map((f) => [f, f === "project/Full.dc.html" ? frame : path.join(ROOT, f)]));
const runChild = (valuesPath, extra) => {   /* 값 사본 하나로 전부 풀어 셈 */
  const sp = path.join(tmp, "spec-" + Math.random().toString(36).slice(2) + ".json"); fs.writeFileSync(sp, JSON.stringify(Object.assign({ files: map, olds }, extra)));
  const r = cp.spawnSync(process.execPath, [__filename, "--child"], { encoding: "utf8", maxBuffer: 1 << 28, env: Object.assign({}, process.env, { NODE_OPTIONS: ((process.env.NODE_OPTIONS || "") + " --require " + HOOK).trim(), HADA_VALUES: valuesPath || "", LINK_SPEC: sp }) });
  if (r.status !== 0) { console.log("✗ 풀어 세기 실패: " + r.stderr.slice(0, 400)); process.exit(1); } return JSON.parse(r.stdout);
};
const base = runChild(path.join(VD, "values.json")), A = runChild(vA), B = runChild(vB, { dump: path.join(tmp, "dumpB") }), B0 = runChild(path.join(VD, "values.json"), { dump: path.join(tmp, "dumpB0") }), C = runChild(vC);
let changedLines = 0, changedFiles = 0;
for (const f of Object.keys(B.tok)) { const p1 = path.join(tmp, "dumpB0", f), p2 = path.join(tmp, "dumpB", f); if (!fs.existsSync(p1) || !fs.existsSync(p2)) continue;
  const x = fs.readFileSync(p1, "utf8").split("\n"), y = fs.readFileSync(p2, "utf8").split("\n"); let c = 0; for (let i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) c++; if (c) { changedLines += c; changedFiles++; } }
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const mix = A.fb.filter(([, n, h]) => head[n] && head[n] !== h);   /* 변수 기본값 ≠ 틀 머리 변수 */
const headBad = [["강조", "파랑-7"], ["강조-연한바탕", "파랑-2"], ["강조-누름", "파랑-9"], ["강조-진함", "파랑-7.2"], ["강조-중간", "파랑-4"], ["강조-연함", "파랑-1"]].filter(([v, c]) => head[v] !== ACC_NEW[c].toUpperCase());
const now = { a: A.hex, b: B.px, c: C.zt };
if (WRITE) { fs.writeFileSync(BASE, JSON.stringify({ _설명: "값 연결 시험 기준선(value-link-check.cjs --write) — (a) 강조 계열 색을 바꿔도 옛 hex가 남는 곳(파일별 개수 = 이름표 밖 날 hex · 별개 칸) · (b) 간격-붙임 4→6 · 간격-기본 8→10을 해도 안 바뀌는 날 px(margin · padding · gap의 4px · 8px, 숫자 이름 칸 포함) · (c) 층 5 · 시간 3 값을 다 바꿔도 옛 숫자(z-index 1 · 4 · 100 · 150 · 1200 · transition .15s · .2s · .3s)로 남는 곳. 늘면 ✗, 줄면 통과(→ --write로 줄여 고정).", a: now.a, b: now.b, c: now.c }, null, 1) + "\n"); console.log("기준선 씀 " + path.relative(ROOT, BASE)); }
const bl = JSON.parse(fs.readFileSync(BASE, "utf8")), bad = [];
for (const k of ["a", "b", "c"]) for (const [f, c] of Object.entries(now[k])) if (c > ((bl[k] || {})[f] || 0)) bad.push((k === "a" ? "강조 날 hex " : k === "c" ? "층·시간 날 숫자 " : "간격 날 px ") + f + " " + ((bl[k] || {})[f] || 0) + " → " + c);
if (LIST) { console.log("(a) 옛 hex가 남는 파일:"); for (const [f, c] of Object.entries(A.hex)) console.log("  " + f + " " + c); console.log("(b) 안 바뀌는 날 px 파일:"); for (const [f, c] of Object.entries(B.px)) console.log("  " + f + " " + c); }
console.log("(a) 강조 계열 색 6칸 바꿈 → 틀 머리 변수 " + (headBad.length ? "✗ 안 따름 " + headBad.map((x) => x[0]).join(",") : "모두 따름") + " · 섞임(변수 기본값 ≠ 틀 머리) " + mix.length + "곳 · 옛 hex 남는 곳 " + sum(A.hex) + "곳(" + Object.keys(A.hex).length + "개 파일, 기준선 " + sum(bl.a || {}) + ")");
console.log("(b) 간격-붙임 4→6 · 간격-기본 8→10 → 바뀐 줄 " + changedLines + "(" + changedFiles + "개 파일) · 안 바뀐 날 px(4 · 8) " + sum(B.px) + "곳(" + Object.keys(B.px).length + "개 파일, 기준선 " + sum(bl.b || {}) + ")");
console.log("(c) 층 5 · 시간 3 값 바꿈 → 안 따라오는 옛 숫자(z-index 1 · 4 · 100 · 150 · 1200 · transition .15s · .2s · .3s) " + sum(C.zt) + "곳(" + Object.keys(C.zt).length + "개 파일, 기준선 " + sum(bl.c || {}) + ")");
const fail = mix.length || headBad.length || bad.length || sum(B.tok) !== sum(B0.tok);   /* 간격을 바꿔도 안 풀린 이름표 수가 그대로여야(설명 글의 예시 이름표는 원래 남음) */
if (mix.length) mix.slice(0, 6).forEach(([f, n, h]) => console.log("  섞임: " + f + " var(--" + n + ", " + h + ") ≠ 틀 머리 " + head[n]));
if (bad.length) { console.log("✗ 안 바뀌는 곳이 기준선보다 늘었음 — 새 코드는 이름으로 쓴다"); bad.slice(0, 12).forEach((b) => console.log("  " + b)); }
else if (!fail) { const fewer = ["a", "b", "c"].some((k) => sum(now[k]) < sum(bl[k] || {})); console.log("✓ 값 연결 시험 통과(섞임 0 · 안 바뀌는 곳 기준선 안)" + (fewer ? " · 줄었음 → node tools/value-link-check.cjs --write 로 고정" : "")); }
fs.rmSync(tmp, { recursive: true, force: true });
process.exit(fail ? 1 : 0);
