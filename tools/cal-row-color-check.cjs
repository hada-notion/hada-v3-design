// 줄 자체 색 x.c(e.sbc)가 분류 색보다 먼저 — 있으면 그 색 · 없으면 분류 색 (cal-lib 색 고르는 한 줄 시험)
const fs = require("fs"), src = fs.readFileSync(__dirname + "/menus/parts/cal-lib.js", "utf8");
const m = /const c = SEL === e\.top && e\.sub \? \(\(sq && sq\.ov\) \? sq\.c : \(e\.sbc \|\| \(sq && sq\.c\) \|\| T\.c\)\) : \((e\.sbc \|\| T\.c)\);/.exec(src);
if (!m) { console.error("✗ 줄 색 한 줄을 못 찾음"); process.exit(1); }
const pick = new Function("e", "T", "return " + m[1]);
const T = { c: ["#T", "#t"] }, ok = pick({ sbc: ["#R", "#r"] }, T)[0] === "#R" && pick({ sbc: null }, T)[0] === "#T";
console.log(ok ? "✓ 줄 색 x.c 있음 = 줄 색 · 없음 = 분류 색" : "✗ 줄 색 우선 어긋남"); process.exit(ok ? 0 : 1);
