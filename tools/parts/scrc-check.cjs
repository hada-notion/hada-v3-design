// node tools/parts/scrc-check.cjs — 보조창 요약이 칸 이름으로 읽는 표(menus/parts/card-lib.js SCRC) = db-specs 칸 순서인지(261213 다른 눈 ③)
//   SCRC는 db-specs를 손으로 옮긴 사본이라, 명세 칸 순서가 바뀌면 요약이 엉뚱한 칸을 읽음. 전엔 regress emb에서만 봄 → rebuild --check · merge-in 검사로(261213 대표 작업)
//   require("./scrc-check.cjs").check() = 어긋남 글 목록(regress emb도 이것을 씀)
const fs = require("fs"), path = require("path");
const ID = { examstd: "exam", taskstd: "task", slogstd: "slog", paystd: "pay", staffstd: "staff", leavestd: "leave", todostd: "todo", planstd: "plan", coststd: "cost", reportstd: "report", letterstd: "letter", certstd: "cert", notestd: "note", seasonstd: "season" };
function check() {
  const src = fs.readFileSync(path.join(__dirname, "..", "menus", "parts", "card-lib.js"), "utf8"), m = src.match(/SCRC\(\) \{ return (\{.*?\}); \}/), DS = require("../db-specs.cjs"), bad = [];
  if (!m) return ["card-lib SCRC: 표를 못 읽음(SCRC() { return {…}; } 꼴이 바뀜)"];
  const T = JSON.parse(m[1]);
  for (const k of Object.keys(T)) { if (!ID[k]) { bad.push("card-lib SCRC " + k + ": 이 검사의 화면 → 명세 표(ID)에 없음 — scrc-check.cjs ID에 한 줄"); continue; }
    const s = DS.find((x) => x.id === ID[k]); if (!s || JSON.stringify(s.cols.slice(0, T[k].length)) !== JSON.stringify(T[k])) bad.push("card-lib SCRC " + k + ": db-specs " + ID[k] + " 칸 순서와 다름 — 명세 " + (s ? s.cols.join("·") : "없음") + " / 사본 " + T[k].join("·")); }
  return bad;
}
module.exports = { check };
if (require.main === module) { const b = check(); b.forEach((x) => console.log("✗ " + x)); console.log("요약 칸 사본(SCRC) 검사: 어긋남 " + b.length); process.exit(b.length ? 1 : 0); }
