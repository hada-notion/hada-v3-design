// '앱 실제 모습' 카드 공용 도우미(대표 261214 — 설계 그림과 앱 실제를 나란히 보고 어느 쪽이 최신 결정인지 가리게). 조각 = tools/parts/real-capture.cjs --snap 이 뜬 tools/parts/preal/<장>-<상태>-t · -b
const fs = require("fs"), path = require("path");
const DIR = path.join(__dirname, "preal");
const frame = (name) => `<div class="preal" style="width:1159px;max-width:100%;overflow:hidden;border:⟦값:선-구분⟧;border-radius:8px;background:#FFFFFF;display:block">${fs.readFileSync(path.join(DIR, name + "-t.html"), "utf8")}${fs.readFileSync(path.join(DIR, name + "-b.html"), "utf8")}</div>`;
const RESET = ":where(.preal) :where(button,input,select,textarea){border:0;font:inherit;color:inherit;text-align:inherit;white-space:nowrap}";
module.exports = { frame, RESET };
