// 수업 > 보강 표 덧붙임: 출결 화면(Attendance.dc.html)의 보강 계산 함수를 빌드 때 그대로 떼어 옴 — 출결 · 보강 표가 같은 목록을 씀
// 뗄 함수: enrSlotDays · attDay · mvFmt · mkSeed · mkNeeds (enrRoster · attLS는 tools/att-inj.cjs 공용 글 것). 과제 261207-v3디자인캔버스
const fs = require("fs");
module.exports = (P) => {
  const L = fs.readFileSync(P + "Attendance.dc.html", "utf8").split("\n"), isM = (s) => /^  [A-Za-z_$][\w$]*\(.*\{\s*(\/\/.*)?$|^  [A-Za-z_$][\w$]*\(.*\}\s*$/.test(s);
  return ["enrSlotDays", "attDay", "mvFmt", "mkSeed", "mkNeeds"].map((nm) => {
    const i = L.findIndex((s) => s.startsWith("  " + nm + "("));
    if (i < 0) throw new Error("보강 덧붙임: 출결 화면에 " + nm + " 없음");
    let j = i + 1; while (j < L.length && !isM(L[j]) && !/^  \/\/ /.test(L[j])) j++;
    return L.slice(i, j).join("\n");
  }).join("\n");
};
