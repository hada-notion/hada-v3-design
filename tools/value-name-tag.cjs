// node tools/value-name-tag.cjs <z|shadow|time> [--write] [--skip-core02] [--list]  — 같은 값만 값 표 이름표로(대표 261216 2단계, 다시 돌려도 같은 결과)
//   z      : z-index:1|4|100|150|1200 → ⟦값:층-겹침|고정|팝오버|창|알림⟧  (0 · 그 밖 숫자 · 동적 {{…}} · var(--z-…)는 안 건드림 → --list 로 목록)
//   shadow : box-shadow 글자가 값 표 그림자-작게|팝오버|창과 글자 그대로 같은 것만 → ⟦값:그림자-…⟧ (팝오버 고리는 ⟦값:회색-2⟧인 것만, 직접 #E3E1DC는 색 작업 때)
//   time   : transition 안의 .15s|.2s|.3s(앞에 숫자·점 없는 꼴) → ⟦값:시간-빠름|보통|느림⟧ (0.2s · .12s · 180ms · .25s · .4s · .7s는 안 건드림)
//   대상 파일 = value-check와 같은 필터(drafts · fixtures · editor · range · parts/values · parts/p숫자… 카드 사본 · preal · fixtures · view-sheets/frag 제외 — 앱 캡처를 구운 시험 카드라 이름표를 못 단다)
//   인쇄 후순위(대표 261216): tools/parts/tpl/print-dialog.html · tools/parts/gen-p12.cjs(인쇄 미리보기 부품)는 이름표를 안 입힘 — 인쇄 판 때 따로
//   --skip-core02: tools/menus/parts/core/02-markup.txt는 다른 가지(카드 마크업)와 겹쳐 마지막에 따로 함
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.join(__dirname, ".."), A = process.argv.slice(2), KIND = A[0], WRITE = A.includes("--write"), LIST = A.includes("--list"), SKIP = A.includes("--skip-core02");
const PRINT = new Set(["tools/parts/tpl/print-dialog.html", "tools/parts/gen-p12.cjs"]);   /* 인쇄 후순위 */
const files = cp.execSync("git -c core.quotepath=off ls-files tools project/Full.dc.html", { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter(Boolean)
  .filter((f) => /\.(js|cjs|html|txt|css)$/.test(f) && !/(drafts|fixtures)\//.test(f) && !/^tools\/(editor|range)\//.test(f) && !/^tools\/parts\/(values\/|p\d|preal\/|fixtures|view-sheets\/frag\/)/.test(f) && !/^tools\/(value-check|spacing-check|value-name-tag)\.cjs$/.test(f) && !PRINT.has(f) && !(SKIP && f === "tools/menus/parts/core/02-markup.txt"));
const Z = { 1: "층-겹침", 4: "층-고정", 100: "층-팝오버", 150: "층-창", 1200: "층-알림" };
const T = { ".15s": "시간-빠름", ".2s": "시간-보통", ".3s": "시간-느림" };
const SH = [[/(?<=box-shadow:\s*)0 1px 3px rgba\(31,30,27,0\.12\)(?=\s*(?:!important)?\s*[;"'}`\n]|$)/g, "그림자-작게"],
  [/(?<=box-shadow:\s*)0 8px 28px (?:rgba\(31,30,27,0\.16\)|⟦값:그림자-회색9-16⟧),0 0 0 1px ⟦값:회색-2⟧(?=\s*(?:!important)?\s*[;"'}`\n]|$)/g, "그림자-팝오버"],
  [/(?<=box-shadow:\s*)0 12px 40px rgba\(0,0,0,0\.2\)(?=\s*(?:!important)?\s*[;"'}`\n]|$)/g, "그림자-창"]];
let fixCount = 0;
const fix = (s) => {
  fixCount = 0; const R = (re, fn) => s.replace(re, (...a) => { fixCount++; return fn(...a); });
  if (KIND === "z") return R(/(?<=z-index:\s*)(1|4|100|150|1200)(?![\d.])/g, (m, n) => "⟦값:" + Z[n] + "⟧");
  if (KIND === "shadow") { for (const [re, n] of SH) s = s.replace(re, () => { fixCount++; return "⟦값:" + n + "⟧"; }); return s; }
  if (KIND === "time") return s.replace(/transition:[^;"'}\n]*/g, (d) => d.replace(/(?<![\d.])(\.15s|\.2s|\.3s)(?![\d])/g, (m, t) => { fixCount++; return "⟦값:" + T[t] + "⟧"; }));
  throw new Error("z | shadow | time");
};
// 이름표 풀이(inject-hook)가 읽는 길을 안 거치게 날로 읽고 씀
const raw = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
let n = 0, nf = 0; const per = [];
for (const f of files) { const s = raw(f), t = fix(s); if (s === t) continue; const c = fixCount; n += c; nf++; per.push([f, c]); if (WRITE) fs.writeFileSync(path.join(ROOT, f), t); }
console.log((WRITE ? "썼음 " : "바뀔 곳(쓰지 않음) ") + KIND + " — " + n + "곳 · " + nf + "개 파일");
if (LIST || !WRITE) per.sort((a, b) => b[1] - a[1]).forEach(([f, c]) => console.log("  " + c + " " + f));
