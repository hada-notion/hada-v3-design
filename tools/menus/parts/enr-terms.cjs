// 수강 상태 이름 — 노드 쪽(화면 설정 index.cjs · 부품 견본 gen-p31)이 쓰는 사본 없는 읽기. 원본 = val-lib.js 의 ENR() 한 줄(화면 코드와 같은 곳).
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "val-lib.js"), "utf8");
const m = src.match(/ENR\(\) \{ return (\{.*?\}\}); \}/);
if (!m) throw new Error("enr-terms: val-lib.js 에서 ENR() 줄을 못 찾음");
module.exports = JSON.parse(m[1]);
