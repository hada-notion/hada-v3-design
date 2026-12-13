// 출결 · 수업 화면 공용 덧붙임 글: tools/att-enr.js(학생 예시 등록 · 클래스 · 학년 색을 빌드 때 옮겨 넣음) + tools/tt-store.js(공용 시간표 저장)
// build-app(출결 INJ att)이 씀(옛 gen-db는 261212 은퇴). 과제 261207-v3디자인캔버스
//   예시 학생 · 학년 색은 원본 stu-block.js에서 stu-seed.cjs 한 곳으로 읽음(Screens.dc.html을 글자로 자르지 않음, 대표 작업 261213)
const fs = require("fs"), path = require("path"), seed = require("./stu-seed.cjs");
module.exports = () => {
  const STU = seed(), GRC = seed.gradeC();
  return fs.readFileSync(path.join(__dirname, "att-enr.js"), "utf8").replace("__STU__", () => STU).replace("__GRC__", () => GRC) + "\n" + fs.readFileSync(path.join(__dirname, "tt-store.js"), "utf8");
};
