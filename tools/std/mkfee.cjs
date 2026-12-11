// 수강료 = 학생 파일(틀 · 표 구역) + 수강료 명세(261209 공통틀표 — 표준 기간 페이지 첫 예시)
const fs = require('fs'), path = require('path'), SC = process.argv[2], OUT = process.argv[3], D = __dirname;
let s = fs.readFileSync(SC, 'utf8');
const cut = (a, b, rep, keepMarks = true) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('못 찾음 ' + a.slice(0, 40)); const ia = s.indexOf('\n', i) + 1; s = s.slice(0, ia) + rep + s.slice(j); };
s = s.replace('<title>학생 목록 시험 화면</title>', '<title>수강료 — 표준 기간 페이지</title>');
{ const a = 'this.frameInit(3, 2); }'; if (s.split(a).length !== 2) throw new Error('frameInit 못 찾음'); s = s.replace(a, 'this.frameInit(9, 0); }'); }   /* 처음 메뉴 = 재무 › 수강료 */
cut('<!-- ○자리:보조창-위', '<!-- ●자리:보조창-위 -->', ''); cut('<!-- ○자리:보조창-아래', '<!-- ●자리:보조창-아래 -->', '');   /* 보조창 = 공용 구역(▼표:보조창) 그대로, 화면 자리만 비움(261209 공용 보조창) */
cut('<!-- ○자리:표-일괄', '<!-- ●자리:표-일괄 -->', '');
const a = s.indexOf('  // ○학생 —'), b = s.indexOf('  // ●학생'), be = s.indexOf('\n', b) + 1;
if (a < 0 || b < 0) throw new Error('학생 묶음 못 찾음');
s = s.slice(0, a) + fs.readFileSync(path.join(D, '../menus/finance/fee-block.js'), 'utf8') + fs.readFileSync(path.join(D, '../menus/finance/bill-note.js'), 'utf8') + fs.readFileSync(path.join(D, '../menus/finance/bill-st.js'), 'utf8') + s.slice(be);   /* + 청구 메모 칸(tools/std/bill-note.js · 261210) */
fs.writeFileSync(OUT, s); console.log('ok', s.length);
