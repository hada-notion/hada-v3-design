// 출결 · 수업 화면 공용 덧붙임 글: tools/att-enr.js(학생 예시 등록 · 클래스 · 학년 색을 빌드 때 옮겨 넣음) + tools/tt-store.js(공용 시간표 저장)
// build-app(출결 INJ att)과 gen-db(db-specs의 inj: true — 수업 > 수업 표)가 같이 씀. 과제 261207-v3디자인캔버스
const fs = require("fs"), path = require("path");
module.exports = (P) => {
  const scr = fs.readFileSync(P + "Screens.dc.html", "utf8"), vals = fs.readFileSync(path.join(__dirname, "gen-enroll-vals.js"), "utf8");
  const cutB = (s, a, b) => { const i = s.indexOf(a); if (i < 0) throw new Error("att 덧붙임: 못 찾음 " + a); const j = s.indexOf(b, i + a.length); if (j < 0) throw new Error("att 덧붙임: 못 찾음 " + b); return s.slice(i + a.length, j); };
  const STU = "[" + cutB(scr.slice(scr.indexOf("  stuData0() {")), "return [", "].map((r)") + "]";
  const GRC = "{" + cutB(scr, "gradeC() { return {", "}; }") + "}";
  const CLS = "{" + cutB(vals, "CLS() {\n    return {", "};") + "}";
  return fs.readFileSync(path.join(__dirname, "att-enr.js"), "utf8").replace("__STU__", () => STU).replace("__CLS__", () => CLS).replace("__GRC__", () => GRC) + "\n" + fs.readFileSync(path.join(__dirname, "tt-store.js"), "utf8");
};
