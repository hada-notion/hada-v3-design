// node tools/parts/apply-p21.cjs — C-P21에서 정한 메뉴·아이콘(p21-menu.json)을 화면 파일의 menu 줄 · RI(큰 메뉴) 줄에 넣는다
// 대상: project/*.dc.html, docs/app/*.html, docs/screens/*.html 중 menu 줄이 있는 파일. 메뉴 이름이 바뀐 곳(출결·보강 → 출결)도 함께.
const fs = require("fs"), path = require("path");
const DEV = path.join(__dirname, "../..");
const APP = require("./p21-menu.json");
const q = (s) => "'" + s + "'";
const row = (g, items) => `[${q(g)}, [${items.map(([n, d]) => `[${q(n)}, ${q(d)}]`).join(", ")}]]`;
const RAIL = APP.menu.map(([g]) => g);
const files = [];
const SKIP = (process.env.P21_SKIP || "").split(",").filter(Boolean);   // 다른 세션이 고치는 중인 파일은 빼고 돌릴 때(쉼표로)
for (const dir of ["project", "docs/app", "docs/screens"]) for (const f of fs.readdirSync(path.join(DEV, dir))) if (/\.html$/.test(f) && !SKIP.includes(dir + "/" + f)) files.push(dir + "/" + f);
let total = 0;
for (const f of files) {
  const p = path.join(DEV, f); let s = fs.readFileSync(p, "utf8"); const before = s; let n = 0;
  if (!/\n\s*const menu = \[\n\s*\['운영', \[\['홈'/.test(s)) continue;
  /* 메뉴 줄: 묶음 이름으로 시작하는 줄 하나씩(들여쓰기 · 끝 쉼표 유지) */
  APP.menu.forEach(([g, items], i) => {
    const re = new RegExp("^(\\s*)\\[" + q(g).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ", \\[\\[.*\\]\\]\\](,?)$", "gm");
    s = s.replace(re, (m, ind, comma) => { n++; return ind + row(g, items) + comma; });
  });
  /* 새 묶음(예: 매뉴얼): 줄이 없으면 앞 묶음 줄 바로 뒤에 끼움(앞 줄 끝에 쉼표) */
  APP.menu.forEach(([g, items], i) => {
    if (!i || s.includes("[" + q(g) + ", [[")) return;
    const pg = APP.menu[i - 1][0];
    const re = new RegExp("^(\\s*)(\\[" + q(pg).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ", \\[\\[.*\\]\\]\\])(,?)$", "gm");
    s = s.replace(re, (m, ind, line, comma) => { n++; return ind + line + ",\n" + ind + row(g, items) + comma; });
  });
  /* 큰 메뉴 아이콘 줄 */
  s = s.replace(/^(\s*)const RI = \[[^\n]*\];$/gm, (m, ind) => { n++; return ind + "const RI = [" + APP.rail.map(q).join(", ") + "];"; });
  /* 출결 화면 이름(출결·보강 → 출결) */
  s = s.split(">출결·보강</h1>").join(">출결</h1>").split('v.crumbB = "출결·보강";').join('v.crumbB = "출결";').split("출결·보강 화면").join("보강 화면");
  if (s !== before) { fs.writeFileSync(p, s); total++; console.log("ok", f, n); }
}
console.log("files", total);
