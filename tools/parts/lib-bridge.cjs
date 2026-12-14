// 견본 시트(gen-p*.cjs)가 엔진 부품 소스(tools/menus/parts/*.js)의 값을 그대로 읽어 가는 연결부(대표 261212: 견본이 엔진을 따라가게).
// 쓰는 법: const LB = require("./lib-bridge.cjs"); LB.optChipCss("S") · LB.fieldInCss("L") · LB.fieldBoxCss() …
// 소스 파일은 `이름(인자) { … }` 꼴 클래스 메서드 모음이라 class 로 감싸 읽는다. 값이 바뀌면 시트를 다시 만들면 따라온다.
const fs = require("fs"), path = require("path");
const dir = path.join(__dirname, "../menus/parts");
const out = {};
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith("-lib.js") || x === "narrow-rows.js")) {
  const txt = fs.readFileSync(path.join(dir, f), "utf8");
  const C = new Function("return (class {" + txt + "\n})")();
  for (const k of Object.getOwnPropertyNames(C.prototype)) { if (k === "constructor") continue; if (k in out) throw new Error("부품 이름 겹침: " + k); out[k] = C.prototype[k].bind(out); }
}
module.exports = out;
