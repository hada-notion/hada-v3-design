// 상담 화면의 학생 칸 고르기 부품 — 학생 표 학생(예시 + 학생 화면에서 더한 학생 · 고친 이름, stu-pick.js stuNames). 대표 261210 '학생 검색이 안되는데'
// 예시 학생 줄은 tools/stu-seed.cjs(원본 stu-block.js stuData0)에서, stuNames 는 tools/stu-pick.js 에서 읽어 옴(원본 한 곳). mkconsult 에서 옮김(261213).
const fs = require('fs'), path = require('path');
module.exports = (P) => {
  const STU = require(path.join(__dirname, '..', '..', 'stu-seed.cjs'))();   /* 예시 학생 = 한 곳(stu-seed.cjs, 분담표 16) */
  const SP = fs.readFileSync(path.join(__dirname, '..', '..', 'stu-pick.js'), 'utf8'), q0 = SP.indexOf('  stuNames() {'), q1 = SP.indexOf('  isStuCol('); if (q0 < 0 || q1 < 0) throw new Error('stuNames 못 찾음');
  return '  attStu() { return ' + STU + '; }\n' + SP.slice(q0, q1);
};
