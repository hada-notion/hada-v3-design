// 메뉴 · 큰 메뉴 아이콘의 원본 = tools/parts/p21-menu.json 한 곳(예전 생성기 gen-menu12.cjs는 261212 폐기 — 다시 돌리면 고친 메뉴가 되돌아가기 때문).
// node tools/parts/apply-p21.cjs — C-P21에서 정한 메뉴·아이콘(p21-menu.json)을 화면 파일의 menu 줄 · RI(큰 메뉴) 줄에 넣는다
// 대상: project/*.dc.html, docs/app/*.html, docs/screens/*.html 중 menu 줄이 있는 파일. 메뉴 이름이 바뀐 곳(출결·보강 → 출결)도 함께.
const fs = require("fs"), path = require("path");
const DEV = path.join(__dirname, "../..");
const APP = require("./p21-menu.json");
const q = (s) => "'" + s + "'";
const row = (g, items) => `[${q(g)}, [${items.map(([n, d, o]) => `[${q(n)}, ${q(d)}${o ? ", { " + Object.keys(o).map((k) => k + ": " + JSON.stringify(o[k])).join(", ") + " }" : ""}]`).join(", ")}]]`;
const RAIL = APP.menu.map(([g]) => g);
const files = [];
const SKIP = (process.env.P21_SKIP || "").split(",").filter(Boolean);   // 다른 세션이 고치는 중인 파일은 빼고 돌릴 때(쉼표로)
for (const dir of ["project", "docs/app", "docs/screens"]) for (const f of fs.readdirSync(path.join(DEV, dir))) if (/\.html$/.test(f) && !SKIP.includes(dir + "/" + f)) files.push(dir + "/" + f);
let total = 0;
for (const f of files) {
  const p = path.join(DEV, f); let s = fs.readFileSync(p, "utf8"); const before = s; let n = 0;
  if (!/\r?\n\s*const menu = \[\r?\n\s*\['[^']+', \[\['/.test(s)) continue;
  /* 메뉴 블록 통째로 바꿈(메뉴 4판 261211 — 묶음 수 · 순서가 바뀌므로 줄별 바꿈 대신 const menu = [ ... ]; 안을 새로 씀) */
  s = s.replace(/(\r?\n)([ \t]*)const menu = \[(\r?\n)([ \t]*)\['[\s\S]*?\r?\n[ \t]*\];/g, (m, nl, ind, nl2, ind2) => { n++; return nl + ind + "const menu = [" + nl2 + APP.menu.map(([g, items]) => ind2 + row(g, items)).join("," + nl2) + nl2 + ind + "];"; });
  /* 큰 메뉴 아이콘 줄 */
  s = s.replace(/^(\s*)const RI = \[[^\n]*\];$/gm, (m, ind) => { n++; return ind + "const RI = [" + APP.rail.map(q).join(", ") + "];"; });
  /* 출결 화면 이름(출결·보강 → 출결) */
  s = s.split(">출결·보강</h1>").join(">출결</h1>").split('v.crumbB = "출결·보강";').join('v.crumbB = "출결";').split("출결·보강 화면").join("보강 화면");
  if (s !== before) { fs.writeFileSync(p, s); total++; console.log("ok", f, n); }
}
console.log("files", total);
