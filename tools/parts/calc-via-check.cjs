// via 칸이 줄 값을 읽는 길 시험: node tools/parts/calc-via-check.cjs — r[from]이 없으면 r.f[from](다른 칸 읽기와 같은 순서). 브라우저 없이 계산 칸 부품(calc-lib.js)만 읽음
const fs = require("fs"), path = require("path");
const C = new Function("return (class {" + fs.readFileSync(path.join(__dirname, "../menus/parts/calc-lib.js"), "utf8") + "\n})")();
const o = new C(); o.optRows = () => [{ n: "수학", p: "수학 영역" }]; o.OPTD = () => ({});
let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log("✗ " + t); } else console.log("✓ " + t); };
const cols = o.cxCols([{ name: "과목", type: "text" }, { name: "영역", type: "text", via: { from: "과목", opt: "과목", empty: "?" } }]), g = (r) => cols[1].get(r);
ok(g({ 과목: "수학" }) === "수학 영역", "r[from]이 있으면 그 값");
ok(g({ f: { 과목: "수학" } }) === "수학 영역", "값이 r.f에만 있어도 읽음");
ok(g({ 과목: "", f: { 과목: "수학" } }) === "?", "r[from]이 빈 글이면 그 값 그대로(비어 있음) — r.f로 안 넘어감");
ok(g({ 과목: "수학", f: { 과목: "영어" } }) === "수학 영역", "둘 다 있으면 r[from] 먼저");
ok(g({}) === "?" && g({ f: {} }) === "?" && g(null) === "?", "어디에도 없으면 empty");
console.log(bad ? "\n어긋남 " + bad : "\nvia 읽기 시험 모두 맞음"); process.exit(bad ? 1 : 0);
