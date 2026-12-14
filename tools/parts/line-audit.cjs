// node tools/parts/line-audit.cjs [files...] — 디자인 파일의 선(border·outline·inset shadow·구분선 div)을 모아 센다
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "../../project");
const files = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(dir).filter((f) => f.endsWith(".dc.html"));
const norm = (c) => c.toUpperCase().replace(/\{\{ACCENT\}\}/, "⟦값:파랑-7|글자⟧");
const tally = {}; // key -> {n, files:{f:[lines]}}
const add = (k, f, ln) => { const t = (tally[k] = tally[k] || { n: 0, files: {} }); t.n++; (t.files[f] = t.files[f] || []).push(ln); };
for (const f of files) {
  const lines = fs.readFileSync(path.join(dir, path.basename(f)), "utf8").split("\n");
  lines.forEach((s, i) => {
    let m;
    const re1 = /(border(?:-top|-bottom|-left|-right)?)\s*:\s*([\d.]+)px\s+(solid|dashed|dotted)\s+(#[0-9A-Fa-f]{3,6}|\{\{accent\}\}|transparent|currentColor)/g;
    while ((m = re1.exec(s))) add(`${m[2]}px ${m[3]} ${norm(m[4])} | ${m[1].replace("border", "테두리").replace("-top", "위").replace("-bottom", "아래").replace("-left", "왼쪽").replace("-right", "오른쪽")}`, f, i + 1);
    const re2 = /box-shadow\s*:\s*inset 0 0 0 ([\d.]+)px (#[0-9A-Fa-f]{3,6}|\{\{accent\}\})/g;
    while ((m = re2.exec(s))) add(`${m[1]}px solid ${norm(m[2])} | 안쪽 그림자 테두리`, f, i + 1);
    const re3 = /outline\s*:\s*([\d.]+)px solid (#[0-9A-Fa-f]{3,6}|\{\{accent\}\})/g;
    while ((m = re3.exec(s))) add(`${m[1]}px solid ${norm(m[2])} | outline`, f, i + 1);
    const re4 = /height:\s*1px;\s*background:\s*(#[0-9A-Fa-f]{3,6})/g;
    while ((m = re4.exec(s))) add(`1px solid ${norm(m[1])} | 구분선 div`, f, i + 1);
  });
}
const rows = Object.entries(tally).filter(([k]) => !/TRANSPARENT/.test(k)).sort((a, b) => b[1].n - a[1].n);
for (const [k, v] of rows) console.log(`${String(v.n).padStart(4)}  ${k}  ←  ${Object.entries(v.files).map(([f, l]) => `${f.replace(".dc.html", "")}:${l.slice(0, 4).join(",")}${l.length > 4 ? "…" : ""}`).join(" ")}`);
