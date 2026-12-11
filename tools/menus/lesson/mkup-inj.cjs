// 수업 > 보강 표 덧붙임: 출결 화면(Attendance.dc.html)의 보강 계산 함수를 빌드 때 그대로 떼어 옴 — 출결 · 보강 표가 같은 목록을 씀
// 뗄 함수: mvFmt · mkSeed (보강 필요 줄 mkNeeds는 menus/lesson/mkup-vals.js 가 출결 표 저장에서 직접 만듦 · attDay는 att-rows.js 것)
const fs = require("fs");
module.exports = (P) => {
  const L = fs.readFileSync(P + "Attendance.dc.html", "utf8").split("\n"), isM = (s) => /^  [A-Za-z_$][\w$]*\(.*\{\s*(\/\/.*)?$|^  [A-Za-z_$][\w$]*\(.*\}\s*$/.test(s);
  return ["mvFmt", "mkSeed"].map((nm) => {
    const i = L.findIndex((s) => s.startsWith("  " + nm + "("));
    if (i < 0) throw new Error("보강 덧붙임: 출결 화면에 " + nm + " 없음");
    let j = i + 1; while (j < L.length && !isM(L[j]) && !/^  \/\/ /.test(L[j])) j++;
    return L.slice(i, j).join("\n");
  }).join("\n");
};
