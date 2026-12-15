// node tools/color-tag.cjs [--write]   — 원본의 직접 색(#RRGGBB) 중 values.json 색 이름과 값이 같은 것만 ⟦값:색-…⟧로(다시 돌려도 같은 결과)
//   대상: tools/ · project/ · tpl 의 원본(.js .cjs .html .css). 제외: tools/parts/values/ · drafts · fixtures · editor · range(브라우저가 그대로 읽음) · 생성물(docs/ · project/*.dc.html 중 틀 Full 말고는 조립 결과라 안 건드림) · 주석 · .json · .md
//   같은 값에 이름 둘 이상 / 이름 없는 색은 건너뛰고 tools/modules/기획/색-이름없음.md 에 목록만(--write 일 때 씀)
//   꼴: 따옴표 바로 뒤(JS 글자 · 비교 · 색 배열 · 속성)는 ⟦값:이름|글자⟧, CSS 자리는 ⟦값:이름⟧(강조 계열은 inject-hook이 var(--강조, …)로 내보냄)
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, ".."), WRITE = process.argv.includes("--write");
const V = require("./parts/values/values.json").색, byHex = {};
for (const [n, h] of Object.entries(V)) if (n[0] !== "_") (byHex[h.toUpperCase()] = byHex[h.toUpperCase()] || []).push(n);
/* 같은 값에 이름 둘 이상: 별칭 표(합쳐 없앤 이름 → 남은 기둥)에서 남은 기둥 이름 하나를 씀(대표 위임 261215). 별칭에 없으면 건너뜀 */
const AL = require("./parts/values/values.json").별칭 || {}, pillar = {};
for (const [h, ns] of Object.entries(byHex)) if (ns.length > 1) { const keep = ns.filter((n) => !AL[n]); if (keep.length === 1) pillar[h] = keep[0]; }
const files = cp.execSync("git ls-files tools project", { cwd: ROOT, encoding: "utf8" }).split("\n").filter((f) => /\.(js|cjs|html|css)$/.test(f) && !f.startsWith("tools/parts/values/") && !f.startsWith("tools/parts/drafts/") && !f.startsWith("tools/parts/fixtures") && !f.startsWith("tools/editor/") && !f.startsWith("tools/range/") && (f.startsWith("tools/") || f === "project/Full.dc.html"));
/* 주석 자리 가림(같은 길이의 공백으로) */
function mask(s, ext) {
  let o = s.split(""), m, re = /\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g;
  while ((m = re.exec(s))) for (let i = m.index; i < m.index + m[0].length; i++) if (o[i] !== "\n") o[i] = " ";
  if (/js|cjs/.test(ext)) {   /* // 줄 주석: 따옴표 밖(앞 글자 홀짝으로 가늠) */
    const t = o.join(""), lines = t.split("\n"); let pos = 0;
    for (const ln of lines) { const k = ln.search(/(^|[\s;,{}(])\/\//); if (k >= 0) { const at = ln.indexOf("//", k); const before = ln.slice(0, at); const q = (before.match(/(?<!\\)["'`]/g) || []).length; if (q % 2 === 0) for (let i = at; i < ln.length; i++) o[pos + i] = " "; } pos += ln.length + 1; }
  }
  return o.join("");
}
const HEX = /(?<![0-9A-Za-z&])#([0-9A-Fa-f]{6})(?![0-9A-Za-z])/g;
const stat = { tagged: 0, dupSkip: 0, noName: 0, lower: 0 }, dup = {}, none = {}, perFile = {};
for (const f of files) {
  const fp = path.join(ROOT, f), src = fs.readFileSync(fp, "utf8"); if (!/#[0-9A-Fa-f]{6}/.test(src)) continue;
  const M = mask(src, path.extname(f).slice(1)); let out = "", last = 0, m, n = 0; HEX.lastIndex = 0;
  const lines = src.split("\n");
  while ((m = HEX.exec(M))) {
    const hex = "#" + m[1].toUpperCase(), at = m.index; let names = byHex[hex];
    const lineNo = src.slice(0, at).split("\n").length;
    if (!names) { (none[hex] = none[hex] || []).push(f + ":" + lineNo); stat.noName++; continue; }
    if (names.length > 1 && pillar[hex]) names = [pillar[hex]];
    else if (names.length > 1) { (dup[hex] = dup[hex] || { names, at: [] }).at.push(f); stat.dupSkip++; continue; }
    if (m[1] !== m[1].toUpperCase()) { stat.lower++; continue; }   /* 소문자 = 생성물 바이트가 달라지므로 건너뜀 */
    if (/--강조[^:;{}]*:$/.test(src.slice(Math.max(0, at - 24), at))) { stat.head = (stat.head || 0) + 1; continue; }   /* 틀 머리 ▼값:강조 = 생성기가 값에서 써 넣는 자리 */
    const prev = src[at - 1], lit = /["'`]/.test(prev || "") ? "|글자" : "";
    out += src.slice(last, at) + "⟦값:" + names[0] + lit + "⟧"; last = at + 7; n++; stat.tagged++;
  }
  if (n) { perFile[f] = n; if (WRITE) fs.writeFileSync(fp, out + src.slice(last)); }
}
if (process.argv.includes("--files")) console.log(Object.entries(perFile).sort((a,b)=>b[1]-a[1]).slice(0,40).map(x=>x[1]+" "+x[0]).join("\n"));
console.log((WRITE ? "썼음 " : "(시험) ") + JSON.stringify(stat), Object.keys(perFile).length + "개 파일");
if (WRITE) {
  const md = ["# 색 이름 붙이기에서 건너뛴 색 (tools/color-tag.cjs)", "", "원본의 직접 색 중 이름을 못 붙인 것. 목록만 — 새 이름을 만들지 않음.", "", "## 같은 값에 이름 둘 이상 (건너뜀 " + stat.dupSkip + "곳)", ""];
  for (const [h, d] of Object.entries(dup).sort()) md.push("- `" + h + "` = " + d.names.join(" · ") + " — " + d.at.length + "곳");
  md.push("", "## 이름 없는 색 (건너뜀 " + stat.noName + "곳)", "");
  for (const [h, a] of Object.entries(none).sort((x, y) => y[1].length - x[1].length)) md.push("- `" + h + "` — " + a.length + "곳 (예: " + a.slice(0, 3).join(", ") + ")");
  md.push("", "## 소문자로 적힌 이름 있는 색 (건너뜀 " + stat.lower + "곳)", "", "소문자 hex는 값이 같아도 생성물 글자가 달라져 건드리지 않음.", "");
  fs.writeFileSync(path.join(__dirname, "modules/기획/색-이름없음.md"), md.join("\n"));
}
