// node tools/parts/session-no-check.cjs — 공개되는 부품 장 본문에 내부 세션 번호 꼴이 없는지(2-1-65)
//   보는 곳: project/C-P*.dc.html + docs/parts/**/*.html(작업 트리 — 원본으로 만든 결과) (태그 · 속성 · script · style 안은 뺌 — SVG path 숫자 등)
//   걸리는 꼴: N-N-NN(예 2-3-22 · 2-1-55) · '차례 N' · 알맞은 말은 '메뉴 요청'처럼 뜻만. 매뉴얼 장 번호(6-7-N)는 허용.
//   고치는 곳: 장 생성기(tools/parts/gen-p*.cjs) 글 → node tools/parts/gen-p-check.cjs --write PNN → build-viewer. 손으로 산출물을 고치지 않음.
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, "../..");
const walk = (d, o) => { try { for (const e of fs.readdirSync(d, { withFileTypes: true })) e.isDirectory() ? walk(path.join(d, e.name), o) : /\.html$/.test(e.name) && o.push(path.relative(ROOT, path.join(d, e.name))); } catch (e) {} return o; };
const files = walk(path.join(ROOT, "docs/parts"), []).concat(fs.readdirSync(path.join(ROOT, "project")).filter((f) => /^C-P.*\.dc\.html$/.test(f)).map((f) => "project/" + f));   // 작업 트리(만든 결과) 본문
const strip = (s) => s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]*>/g, "\u0000");
const re = /(?<![\d.\-])(\d-\d{1,2}-\d{1,3})(?![\d\-A-Za-z])|차례 ?\d/g;
let bad = 0;
for (const f of files) {
  const t = strip(fs.readFileSync(path.join(ROOT, f), "utf8")); let m; re.lastIndex = 0; const hit = [];
  while ((m = re.exec(t))) { if (m[1] && /^6-7-\d+$/.test(m[1])) continue; hit.push(t.slice(Math.max(0, m.index - 10), m.index + 24).replace(/[\s\u0000]+/g, " ")); }
  if (hit.length) { bad++; console.log("  ✗ " + f + " — 세션 번호 꼴 " + hit.length + "곳: …" + hit[0] + "…"); }
}
console.log((bad ? "✗ " : "✓ ") + "세션 번호 꼴 없음 — 검사 " + files.length + "개" + (bad ? " · 걸린 파일 " + bad + "개 (생성기 글을 '메뉴 요청'처럼 뜻만으로 고치고 gen-p-check --write · build-viewer)" : ""));
process.exit(bad ? 1 : 0);
