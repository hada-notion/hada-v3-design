// 시안 전용(손 값 목록 — 고치지 않고 목록만): 부품 밖에 남은 글자 11.5 · 12.5px 와 간격 11 · 13px 를 파일 · 줄 · 무엇으로 셈.
//   node tools/parts/drafts/S-261213-size-apply/hand-vals.cjs [--json 파일]
// 범위 = git이 추적하는 손 원본(.js .cjs .html .css .txt). 뺌: 만들어진 파일(docs · project/*.dc.html) · 이 시안 · 값 폴더 · 이름표(⟦값:…⟧) 자리 · 부품 복사 구역(▼부품:… ~ ▲부품:…).
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, "../../../..");
const SKIP = /^docs\/|^project\/.*\.dc\.html$|^tools\/parts\/(drafts|values)\/|^tools\/regress|^tools\/(app\/)?tmp/;
const ZONE = /(?:<!--|\/\*) ▼부품:(\S+) 원본[\s\S]*?(?:<!--|\/\*) ▲부품:\1 ?(?:-->|\*\/)/g;
const FS = /font-size\s*:\s*(11\.5|12\.5)px/g, SP = /(?:^|[^-\w])((?:padding|margin|gap|row-gap|column-gap)(?:-(?:top|right|bottom|left|inline|block))?)\s*:\s*([^;"'}<>`\n]+)/g;
const area = (f) => /^project\/C-P|^tools\/parts\/(gen-p|parts-lib|p37|p21-|fixtures|spec\/)/.test(f) ? "시트(부품 그림)" : /^tools\/mobile|^tools\/app\/mobile-/.test(f) ? "휴대폰" : /^tools\/menus\/parts\/core\//.test(f) ? "기본틀 코어" : /^tools\/menus\/parts\//.test(f) ? "보기(엔진 조각)" : /^tools\/(menus|std)\//.test(f) ? "메뉴" : /^project\//.test(f) ? "기본틀(Full)" : /^tools\/(range|editor)\//.test(f) ? "값·부품 도구" : /^tools\//.test(f) ? "도구" : "기타";
const rows = [];
for (const f of cp.execSync("git ls-files", { cwd: ROOT, encoding: "utf8" }).split("\n").filter((x) => /\.(js|cjs|html|css|txt)$/.test(x) && !SKIP.test(x))) {
  let s; try { s = fs.readFileSync(path.join(ROOT, f), "utf8"); } catch (e) { continue; }
  const m = s.replace(ZONE, (z) => z.replace(/[^\n]/g, " "));   // 복사 구역은 글자만 지워 줄 번호 유지
  m.split(/\r?\n/).forEach((ln, i) => {
    let x; FS.lastIndex = 0; while ((x = FS.exec(ln))) rows.push({ f, n: i + 1, kind: "글자", v: x[1], what: "font-size:" + x[1] + "px", area: area(f), ln: ln.trim().slice(0, 110) });
    SP.lastIndex = 0; while ((x = SP.exec(ln))) { if (/⟦|var\(|calc\(/.test(x[2])) continue; const hits = (x[2].match(/(?<![\w.\-])(11|13)px/g) || []); if (hits.length) rows.push({ f, n: i + 1, kind: "간격", v: [...new Set(hits.map((h) => h.slice(0, 2)))].join("/"), what: x[1] + ":" + x[2].trim(), area: area(f), ln: ln.trim().slice(0, 110) }); }
  });
}
module.exports = rows;
if (require.main === module) {
  const by = {}; for (const r of rows) { const k = r.kind + " | " + r.f; by[k] = (by[k] || 0) + 1; }
  console.log("글자", rows.filter((r) => r.kind === "글자").length, "줄 · 간격", rows.filter((r) => r.kind === "간격").length, "줄");
  for (const [k, v] of Object.entries(by).sort((a, b) => b[1] - a[1])) console.log(String(v).padStart(4), k);
  const j = process.argv.indexOf("--json"); if (j > 0) fs.writeFileSync(process.argv[j + 1], JSON.stringify(rows, null, 1));
}
