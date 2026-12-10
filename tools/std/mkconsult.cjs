// 상담 = 학생 파일(틀 · 표 구역) + 공용 기록 저장(rec-store.js) + 상담 명세(261209 공통틀표)
const fs = require('fs'), path = require('path'), SC = process.argv[2], OUT = process.argv[3], D = __dirname;
let s = fs.readFileSync(SC, 'utf8');
const cut = (a, b, rep, keepMarks = true) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('못 찾음 ' + a.slice(0, 40)); const ia = s.indexOf('\n', i) + 1; s = s.slice(0, ia) + rep + s.slice(j); };
s = s.replace('<title>학생 목록 시험 화면</title>', '<title>상담 — 표준 표 페이지</title>');
{ const a = 'this.frameInit(2, 0); }'; if (s.split(a).length !== 2) throw new Error('frameInit 못 찾음'); s = s.replace(a, 'this.frameInit(2, 2); }'); }   /* 처음 메뉴 = 학생 › 상담 */
// 보조창 아래 자리 = 학생 화면의 기록 탭 블록(showRec — 편집기 hada-doc 등)만 그대로 가져와 상담 '기록' 탭으로 씀(대표 261210, 편집기는 손대지 않고 가져다 씀)
const REC = (() => { const i = s.indexOf('<sc-if value="{{showRec}}"'), j = s.indexOf('<sc-if value="{{showReg}}"', i); if (i < 0 || j < 0) throw new Error('기록 탭 블록 못 찾음'); return s.slice(i, j); })();
cut('<!-- ○자리:보조창-위', '<!-- ●자리:보조창-위 -->', ''); cut('<!-- ○자리:보조창-아래', '<!-- ●자리:보조창-아래 -->', REC);   /* 보조창 = 공용 구역(▼표:보조창) 그대로, 화면 자리만 비움(261209 공용 보조창) */
cut('<!-- ○자리:표-일괄', '<!-- ●자리:표-일괄 -->', '');
const a = s.indexOf('  // ○학생 —'), b = s.indexOf('  // ●학생'), be = s.indexOf('\n', b) + 1;
if (a < 0 || b < 0) throw new Error('학생 묶음 못 찾음');
// 학생 칸 고르기 = 학생 표 학생(예시 + 학생 화면에서 더한 학생 · 고친 이름, stu-pick.js stuNames) — 대표 261210 '학생 검색이 안되는데'
{ const SS = fs.readFileSync(SC, 'utf8'), i0 = SS.indexOf('  stuData0() {'), r0 = SS.indexOf('return [', i0) + 7, r1 = SS.indexOf('].map((r)', r0) + 1; if (i0 < 0 || r0 < 7 || r1 < 1) throw new Error('예시 학생 못 찾음');
  const SP = fs.readFileSync(path.join(D, '../stu-pick.js'), 'utf8'), q0 = SP.indexOf('  stuNames() {'), q1 = SP.indexOf('  isStuCol('); if (q0 < 0 || q1 < 0) throw new Error('stuNames 못 찾음');
  var STUJ = '  attStu() { return ' + SS.slice(r0, r1) + '; }\n' + SP.slice(q0, q1); }
s = s.slice(0, a) + fs.readFileSync(path.join(D, '../rec-store.js'), 'utf8') + fs.readFileSync(path.join(D, 'consult-block.js'), 'utf8') + STUJ + s.slice(be);
fs.writeFileSync(OUT, s); console.log('ok', s.length);
