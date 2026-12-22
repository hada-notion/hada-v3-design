// node v4/build.cjs          — 값 한 장 · 메뉴 한 장을 만들고(v4/values/), v4/ 를 docs/v4/ 로 옮김(서로를 부르는 길에 판 도장만 붙임)
// node v4/build.cjs --check  — 값 한 장 · 메뉴 한 장 · docs/v4/ 가 원본과 같은지만 봄(쓰지 않음)
// 원본: 값 = tools/parts/values/values.json(+ 값 표에 아직 없는 이름 v4/values/extra.json) · 메뉴 = tools/parts/p21-menu.json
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
// ── 메뉴 한 장 ──
{ const M = JSON.parse(fs.readFileSync(path.join(ROOT, "tools/parts/p21-menu.json"), "utf8"));
  const ON = JSON.parse(fs.readFileSync(path.join(V4, "values/menu-on.json"), "utf8")).메뉴, rail = [], menu = [];   // 붙인 메뉴만 — 원본의 순서대로
  M.menu.forEach(([g, its], i) => { const on = ON.find((x) => x[0] === g); if (!on) return; const keep = its.filter((it) => on[1].includes(it[0]));
    on[1].forEach((n) => { if (!its.some((it) => it[0] === n)) throw new Error("menu-on.json 의 하위 메뉴가 원본에 없음: " + g + " › " + n); });
    rail.push(M.rail[i]); menu.push([g, keep]); });
  ON.forEach((x) => { if (!M.menu.some((m) => m[0] === x[0])) throw new Error("menu-on.json 의 큰 메뉴가 원본에 없음: " + x[0]); });
  files["values/menu.js"] = "// 생성물 — 손으로 고치지 않음. 원본 tools/parts/p21-menu.json 에서 v4/values/menu-on.json 에 적힌 메뉴만, 만들기 node v4/build.cjs\nexport const RAIL = " + JSON.stringify(rail) + ";\nexport const MENU = " + JSON.stringify(menu) + ";\n"; }

const bad = [];
for (const f of Object.keys(files)) { const p = path.join(V4, f), old = fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null;
  if (old === files[f]) continue; if (CHECK) bad.push("v4/" + f + " 가 원본 값과 다름"); else fs.writeFileSync(p, files[f]); }

// ── 배포물: v4/ → docs/v4/ 그대로(조립 도구 · 검사 · 시험 · 설명 글은 빼고) ──
const SKIP = new Set(["build.cjs", "check.cjs", "README.md", "values/extra.json", "values/menu-on.json"]);
const walk = (d, base, out) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name), r = path.relative(base, f).split(path.sep).join("/");
  if (e.isDirectory()) walk(f, base, out); else out.push(r); } return out; };
const src = walk(V4, V4, []).filter((r) => !SKIP.has(r) && !/(\.test\.mjs|\.browser\.mjs|README\.md)$/.test(r)), dst = fs.existsSync(OUT) ? walk(OUT, OUT, []) : [];
// 판 도장: 원본 전체에서 낸 여덟 글자. 배포물이 서로를 부르는 길(import · @import · href)에 ?v=도장 을 붙인다 —
// 브라우저가 파일마다 따로 기억해 새 파일과 옛 파일이 섞여 도는 일이 없게(판이 바뀌면 길이 모두 같이 바뀜)
const STAMP = (() => { const h = require("crypto").createHash("sha1"); for (const r of src.slice().sort()) { h.update(r + "\0"); h.update(fs.readFileSync(path.join(V4, r))); } return h.digest("hex").slice(0, 8); })();
const stamp = (r, buf) => { if (!/\.(js|mjs|html|css)$/.test(r)) return buf;
  return Buffer.from(buf.toString("utf8")
    .replace(/(\bfrom\s*|\bimport\s*)(["'])(\.{1,2}\/[^"'?]+\.(?:mjs|js))\2/g, (m, a, q, f) => a + q + f + "?v=" + STAMP + q)
    .replace(/(url\(["']?|href=["']|<script[^>]*\ssrc=["'])((?!https?:)[^"')?#]+\.(?:css|mjs|js))/g, (m, a, f) => a + f + "?v=" + STAMP)); };
for (const r of src) { const a = stamp(r, fs.readFileSync(path.join(V4, r))), p = path.join(OUT, r), b = fs.existsSync(p) ? fs.readFileSync(p) : null;
  if (b && a.equals(b)) continue; if (CHECK) bad.push("docs/v4/" + r + (b ? " 가 원본과 다름" : " 없음")); else { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, a); } }
for (const r of dst) if (!src.includes(r)) { if (CHECK) bad.push("docs/v4/" + r + " 는 원본에 없는 파일"); else fs.unlinkSync(path.join(OUT, r)); }
const sec = ((Date.now() - t0) / 1000).toFixed(2);
if (bad.length) { console.error("✗ " + bad.length + "곳이 다름 — node v4/build.cjs 로 다시 만드세요\n  " + bad.slice(0, 20).join("\n  ")); process.exit(1); }
console.log((CHECK ? "모두 맞음" : "만듦") + " · 파일 " + src.length + "개 · " + sec + "초");
