// node tools/font-tag.cjs [--write] — 원본의 font-family 손글자 중 values.json 글꼴 이름과 같은 값만 ⟦값:글꼴-…⟧로(다시 돌려도 같은 결과, 대표 위임 261215 ④)
//   'Noto Sans KR',system-ui,sans-serif · Noto Sans KR,system-ui,sans-serif → 글꼴-기본 / ui-monospace,Consolas,monospace → 글꼴-고정. 그 밖(Arial · Pretendard · inherit)은 건너뜀(목록만)
const fs = require("fs"), path = require("path"), cp = require("child_process");
//   제외: editor · range · fixtures(브라우저가 이름표를 못 풂) · values · 캡처 조각(p숫자/)
const ROOT = path.join(__dirname, ".."), WRITE = process.argv.includes("--write");
const files = cp.execSync("git -c core.quotepath=off ls-files tools project/Full.dc.html", { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(Boolean)
  .filter((f) => /\.(js|cjs|html|txt|css)$/.test(f) && !/(drafts|fixtures)\//.test(f) && !/^tools\/(editor|range)\/|fixtures-p\d/.test(f) && !/^tools\/parts\/(values\/|p\d|preal\/)/.test(f) && f !== "tools/font-tag.cjs");
const RULES = [[/font-family:\s*'?Noto Sans KR'?,\s*system-ui,\s*sans-serif(?=[;"'`}\s]|$)/g, "font-family:⟦값:글꼴-기본⟧"], [/font-family:\s*ui-monospace,\s*Consolas,\s*monospace(?=[;"'`}\s]|$)/g, "font-family:⟦값:글꼴-고정⟧"]];
let n = 0, nf = 0; const rest = {};
for (const f of files) {
  let s = fs.readFileSync(path.join(ROOT, f), "utf8"), o = s;
  for (const [re, to] of RULES) s = s.replace(re, () => { n++; return to; });
  if (s !== o) { nf++; if (WRITE) fs.writeFileSync(path.join(ROOT, f), s); }
  for (const m of s.matchAll(/font-family:\s*([^;"'`}\n]{3,60})/g)) if (!/⟦값|inherit/.test(m[1])) rest[m[1].trim()] = (rest[m[1].trim()] || 0) + 1;
}
console.log((WRITE ? "썼음 " : "(시험) ") + n + "곳 · " + nf + "개 파일"); console.log("남은 손글자:", JSON.stringify(rest).slice(0, 400));
