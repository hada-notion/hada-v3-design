// 줄 자체 색 x.c(e.sbc)는 출처가 rowC: true 를 선언했을 때만 분류 색보다 먼저 — 없으면 예전처럼 분류 색 (cal-lib 시험)
const fs = require("fs"), src = fs.readFileSync(__dirname + "/menus/parts/cal-lib.js", "utf8");
const m = /const c = SEL === e\.top && e\.sub \? \(\(sq && sq\.ov\) \? sq\.c : \(e\.sbc \|\| \(sq && sq\.c\) \|\| T\.c\)\) : \((e\.sbc \|\| T\.c)\);/.exec(src);
const m2 = /sbc: \(d\.rowC === true && x\.c\) \|\| null,/.exec(src);
if (!m || !m2) { console.error("✗ 줄 색 고르는 줄을 못 찾음"); process.exit(1); }
const pick = new Function("e", "T", "return " + m[1]);
const sb = new Function("d", "x", "return " + /sbc: (\(d\.rowC === true && x\.c\) \|\| null),/.exec(src)[1]);
const m3 = /if \(e\.sbc && c === e\.sbc\) e\.mild = (PDOT\(c\[0\]\) \|\| MILD\[c\[1\]\] \|\| c\[1\]);/.exec(src);
if (!m3) { console.error("✗ 막대 색 줄을 못 찾음"); process.exit(1); }
const mild = (e, c, Tc) => new Function("e", "c", "T", "PDOT", "MILD", "e.mild = T[2]; if (e.sbc && c === e.sbc) e.mild = " + m3[1] + "; return e.mild;")(e, e.sbc || c, { 2: Tc[2] }, (b) => b + "~", {});
const T = { c: ["#T", "#t"] }, X = { c: ["#R", "#r"] };
const r = [
  ["rowC 있음 = 줄 색", pick({ sbc: sb({ rowC: true }, X) }, T)[0] === "#R"],
  ["rowC 없음 = 분류 색(수업 칩 예전과 같음)", pick({ sbc: sb({}, X) }, T)[0] === "#T"],
  ["rowC:true 인데 줄 색 없음 = 분류 색", pick({ sbc: sb({ rowC: true }, {}) }, T)[0] === "#T"],
  ["rowC 가 true 가 아닌 값('1') = 선언 아님", pick({ sbc: sb({ rowC: "1" }, X) }, T)[0] === "#T"],
  ["rowC 가 이기면 왼쪽 막대도 줄 색(점 색 식)", mild({ sbc: ["#R", "#r"] }, ["#R", "#r"], ["#T", "#t", "#td"]) === "#R~"],
  ["rowC 선언 없으면 왼쪽 막대는 분류 색 그대로", mild({ sbc: null }, ["#T", "#t"], ["#T", "#t", "#td"]) === "#td"],
  ["시간표(클래스 tt) 출처 선언에 rowC: true = 반 색이 줄 색(main 과 같은 13칩 색)", /id: '수업', name: '수업',[^}]*rowC: true/.test(fs.readFileSync(__dirname + "/menus/class/index.cjs", "utf8"))],
];
r.forEach(([n, o]) => console.log((o ? "✓ " : "✗ ") + n));
process.exit(r.every((q) => q[1]) ? 0 : 1);
