// 예시 학생 줄 · 학년 색 읽기 한 곳(대표 261213 분담표 16): 원본 = tools/menus/students/stu-block.js 의 stuData0() 안 배열 글 · gradeC() 안 객체 글.
//   빌드 도구(att-inj · consult-stu 등)는 Screens.dc.html을 글자로 자르지 않고 이것만 부른다. 메서드 이름 stuData0은 tools/parts/engine-api.json "hooks" 이름표에 고정.
const fs = require('fs'), path = require('path');
const SRC = () => fs.readFileSync(path.join(__dirname, 'menus', 'students', 'stu-block.js'), 'utf8');
function stuSeed() {
  const s = SRC(), i0 = s.indexOf('  stuData0() {');
  if (i0 < 0) throw new Error('예시 학생: stu-block.js 에 stuData0() 없음 — 이름을 바꿨으면 engine-api.json hooks 표와 이 파일을 같이');
  const r0 = s.indexOf('return [', i0), r1 = s.indexOf('].map((r)', r0); if (r0 < 0 || r1 < 0) throw new Error('예시 학생: stuData0 안 return [ … ].map((r) 꼴을 못 찾음');
  return s.slice(r0 + 7, r1 + 1);   // '[ … ]' 배열 글
}
// 학년 색 { '중1': [바탕, 글자], … } 객체 글(att-inj가 출결 화면에 옮겨 넣음, 대표 작업 261213 ③)
stuSeed.gradeC = function gradeC() {
  const s = SRC(), a = '  gradeC() { return {', i0 = s.indexOf(a);
  if (i0 < 0) throw new Error('학년 색: stu-block.js 에 gradeC() { return { … }; } 꼴이 없음');
  const i1 = s.indexOf('}; }', i0 + a.length); if (i1 < 0) throw new Error('학년 색: gradeC 끝을 못 찾음');
  return '{' + s.slice(i0 + a.length, i1) + '}';
};
module.exports = stuSeed;
