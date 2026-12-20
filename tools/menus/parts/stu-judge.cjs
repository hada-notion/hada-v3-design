// 학생 · 수강 상태 판정 — 노드 쪽(부품 견본 gen-p16 · gen-p31)이 쓰는 사본 없는 읽기. 원본 = val-lib.js 의 [학생상태] 묶음(enrState · stuState · STUC …, 화면 코드와 같은 곳).
// 쓰는 법: const J = require("../menus/parts/stu-judge.cjs")("2026-12-08"); J.enrState(시작, 종료, 휴원) · J.stuState(보류, 수강들, { br, mgr }) · J.STUC()
const fs = require("fs"), path = require("path");
const src = fs.readFileSync(path.join(__dirname, "val-lib.js"), "utf8"), a = src.indexOf("  /* [학생상태]"), b = src.indexOf("  // [학생상태] 끝");
if (a < 0 || b < a) throw new Error("stu-judge: val-lib.js 에서 [학생상태] 묶음을 못 찾음");
const one = (txt, name) => { const i = txt.indexOf("\n  " + name + "("); if (i < 0) throw new Error("stu-judge: " + name + " 못 찾음"); return txt.slice(i + 1, txt.indexOf("\n", i + 1)) + "\n"; };   // 묶음 밖 한 줄 함수(상태 장부 색이 읽는 STONE · valDot · OPTPAL0 — 사본 없이 원본에서)
const core4 = fs.readFileSync(path.join(__dirname, "core", "04-js.txt"), "utf8");
const C = eval("(class{ " + src.slice(a, b) + one(src, "STONE") + one(src, "valDot") + one(core4, "OPTPAL0") + "})");
module.exports = (today) => { const o = new C(); o.today = () => String(today || "").replace(/[./]/g, "-"); return o; };
