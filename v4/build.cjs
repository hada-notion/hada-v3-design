// node v4/build.cjs          — 값 한 장을 만들고(v4/values/), v4/ 를 docs/v4/ 로 옮김(서로를 부르는 길에 판 도장만 붙임 · 앱과 보고서의 첫 파일은 부르는 것을 모두 한 파일로 묶음)
// node v4/build.cjs --check  — 값 한 장 · docs/v4/ 가 원본과 같은지만 봄(쓰지 않음)
//   묶는 도구 = esbuild(package.json, 받기 npm ci). 없으면 값 한 장까지만 만들고 알림 — 원본(v4/)은 묶지 않아도 그대로 돎
// 원본: 값 = tools/parts/values/values.json(+ 값 표에 아직 없는 이름 v4/values/extra.json)
const fs = require("fs"), path = require("path");
const V4 = __dirname, ROOT = path.join(V4, ".."), OUT = path.join(ROOT, "docs", "v4");
const CHECK = process.argv.includes("--check"), t0 = Date.now();
const J = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/parts/values/values.json"), "utf8"));
const X = JSON.parse(fs.readFileSync(path.join(V4, "values/extra.json"), "utf8"));
const keys = (o) => Object.keys(o || {}).filter((k) => k[0] !== "_" && typeof o[k] !== "object");

// ── 값 한 장: 이름 → CSS 변수(values.css) · 숫자 값(values.js) ──
const css = [], num = {};
const cn = (n) => String(n).split(".").join("-");   // CSS 변수 이름에는 점을 못 씀: 회색-2.2 → --회색-2-2
const put = (n, v) => css.push("--" + cn(n) + ":" + v);
const tok = (s) => String(s).replace(/⟦값:([^⟧|]+)(?:\|글자)?⟧/g, (m, n) => "var(--" + cn(n) + ")");   // 값 속의 이름표 → 변수
keys(J.색).forEach((n) => put(n, J.색[n]));
keys(J.고정색).forEach((n) => put(n, J.고정색[n]));
keys(J.투명).forEach((n) => put(n, J.투명[n]));
keys(J.뜻).forEach((n) => put(n, "var(--" + cn(J.뜻[n]) + ")"));
keys(J.글꼴).forEach((n) => put(n, J.글꼴[n]));
Object.keys(J.글자꼴).filter((k) => k[0] !== "_").forEach((n) => { put(n + "-크기", J.글자꼴[n].크기 + "px"); put(n + "-굵기", J.글자꼴[n].굵기); put(n + "-줄높이", J.글자꼴[n].줄높이); });
["글자", "간격", "모서리", "폭"].forEach((g) => keys(J[g]).forEach((n) => { put(n, J[g][n] + "px"); num[n] = J[g][n]; }));
["굵기", "층", "줄높이"].forEach((g) => keys(J[g]).forEach((n) => { put(n, J[g][n]); num[n] = J[g][n]; }));
Object.keys(J.선).filter((k) => k[0] !== "_").forEach((n) => { const s = J.선[n]; put(n, s.굵기 + "px" + (s.색 ? " " + (s.모양 || "solid") + " var(--" + cn(s.색) + ")" : "")); });
keys(J.그림자).forEach((n) => put(n, tok(J.그림자[n])));
keys(J.시간).forEach((n) => put(n, J.시간[n]));
Object.keys(X).filter((k) => k[0] !== "_").forEach((n) => { if (css.some((l) => l.startsWith("--" + cn(n) + ":"))) throw new Error("extra.json 의 이름이 값 표와 겹침: " + n); put(n, tok(X[n].값)); const m = /^(-?[\d.]+)px$/.exec(X[n].값); if (m) num[n] = Number(m[1]); });
const HEAD = "생성물 — 손으로 고치지 않음. 원본 tools/parts/values/values.json + v4/values/extra.json, 만들기 node v4/build.cjs";
const files = {
  "values/values.css": "/* " + HEAD + " */\n:root{\n" + css.join(";\n") + "\n}\n",
  "values/values.js": "// " + HEAD + "\nexport const N = " + JSON.stringify(num, null, 1) + ";\n",
};
const bad = [];
for (const f of Object.keys(files)) { const p = path.join(V4, f), old = fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null;
  if (old === files[f]) continue; if (CHECK) bad.push("v4/" + f + " 가 원본 값과 다름"); else fs.writeFileSync(p, files[f]); }

const done = (n) => { const sec = ((Date.now() - t0) / 1000).toFixed(2);
  if (bad.length) { console.error("✗ " + bad.length + "곳이 다름 — node v4/build.cjs 로 다시 만드세요\n  " + bad.slice(0, 20).join("\n  ")); process.exit(1); }
  console.log((CHECK ? "모두 맞음" : "만듦") + " · 파일 " + n + "개 · " + sec + "초"); };
let pack; try { pack = require("esbuild").buildSync; } catch (e) { if (e.code !== "MODULE_NOT_FOUND") throw e; console.error("값 한 장까지만 " + (CHECK ? "봄" : "만듦") + " — 배포본을 묶으려면 저장소 폴더에서 npm ci"); process.exit(1); }

// ── 배포물: v4/ → docs/v4/ 그대로(조립 도구 · 검사 · 시험 · 설명 글은 빼고) ──
const SKIP = new Set(["build.cjs", "check.cjs", "README.md", "values/extra.json"]);
const walk = (d, base, out) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name), r = path.relative(base, f).split(path.sep).join("/");
  if (e.isDirectory()) walk(f, base, out); else out.push(r); } return out; };
const src = walk(V4, V4, []).filter((r) => !SKIP.has(r) && !/(\.test\.mjs|\.sample\.json|\.browser\.mjs|README\.md)$/.test(r)), dst = fs.existsSync(OUT) ? walk(OUT, OUT, []) : [];
// 판 도장: 원본 전체에서 낸 여덟 글자. 배포물이 서로를 부르는 길(import · @import · href)에 ?v=도장 을 붙인다 —
// 브라우저가 파일마다 따로 기억해 새 파일과 옛 파일이 섞여 도는 일이 없게(판이 바뀌면 길이 모두 같이 바뀜)
const STAMP = (() => { const h = require("crypto").createHash("sha1"); for (const r of src.slice().sort()) { h.update(r + "\0"); h.update(fs.readFileSync(path.join(V4, r))); } return h.digest("hex").slice(0, 8); })();
const stamp = (r, buf) => { if (!/\.(js|mjs|html|css)$/.test(r)) return buf;
  return Buffer.from(buf.toString("utf8")
    .replace(/(\bfrom\s*|\bimport\s*)(["'])(\.{1,2}\/[^"'?]+\.(?:mjs|js))\2/g, (m, a, q, f) => a + q + f + "?v=" + STAMP + q)
    .replace(/(url\(["']?|href=["']|<script[^>]*\ssrc=["'])((?!https?:)[^"')?#]+\.(?:css|mjs|js))/g, (m, a, f) => a + f + "?v=" + STAMP)); };
// 묶음: 브라우저가 처음 부르는 두 파일. .map = 오류가 난 줄을 원본 파일 · 줄로 찾는 표(원본 글은 저장소에 있어 안 넣음)
const ENTRY = ["app.js", "report/main.js"], made = new Map();
for (const r of ENTRY) pack({ entryPoints: [r], absWorkingDir: V4, bundle: true, minify: true, format: "esm", target: "es2022", charset: "utf8", legalComments: "none", sourcemap: true, sourcesContent: false, outfile: path.join(OUT, r), write: false, logLevel: "error" }).outputFiles.forEach((f) => made.set(path.relative(OUT, f.path).split(path.sep).join("/"), Buffer.from(f.contents)));
const all = src.concat([...made.keys()].filter((r) => !src.includes(r)));
for (const r of all) { const a = made.get(r) || stamp(r, fs.readFileSync(path.join(V4, r))), p = path.join(OUT, r), b = fs.existsSync(p) ? fs.readFileSync(p) : null;
  if (b && a.equals(b)) continue; if (CHECK) bad.push("docs/v4/" + r + (b ? " 가 원본과 다름" : " 없음")); else { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, a); } }
for (const r of dst) if (!all.includes(r)) { if (CHECK) bad.push("docs/v4/" + r + " 는 원본에 없는 파일"); else fs.unlinkSync(path.join(OUT, r)); }
done(all.length);
