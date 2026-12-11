// 출결 = 학생 파일(틀 · 표 구역) + 출결 자리 · 명세(261209 공통틀표 — 표준 체크 페이지)
const fs = require('fs'), path = require('path'), SC = process.argv[2], OUT = process.argv[3], D = __dirname;
let s = fs.readFileSync(SC, 'utf8');
const cut = (a, b, rep, keepMarks = true) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('못 찾음 ' + a.slice(0, 40)); const ia = s.indexOf('\n', i) + 1; s = s.slice(0, ia) + rep + s.slice(j); };
s = s.replace('<title>학생 목록 시험 화면</title>', '<title>출결 — 표준 체크 페이지</title>');
{ const a = 'this.frameInit(3, 2); }'; if (s.split(a).length !== 2) throw new Error('frameInit 못 찾음'); s = s.replace(a, 'this.frameInit(7, 1); }'); }   /* 처음 메뉴 = 수업 › 출결 */
cut('<!-- ○자리:보조창-위', '<!-- ●자리:보조창-위 -->', ''); cut('<!-- ○자리:보조창-아래', '<!-- ●자리:보조창-아래 -->', '');   /* 보조창 = 공용 구역(▼표:보조창) 그대로, 화면 자리만 비움(261209 공용 보조창) */
cut('<!-- ○자리:표-일괄', '<!-- ●자리:표-일괄 -->', '');
const a = s.indexOf('  // ○학생 —'), b = s.indexOf('  // ●학생'), be = s.indexOf('\n', b) + 1;
if (a < 0 || b < 0) throw new Error('학생 묶음 못 찾음');
s = s.slice(0, a) + fs.readFileSync(path.join(D, '../menus/lesson/att-block.js'), 'utf8') + fs.readFileSync(path.join(D, 'att-rows.js'), 'utf8') + '\n' + require('../att-inj.cjs')(path.join(D, '../../project/')) + '\n' + s.slice(be);   /* 출결 줄 = 시간표 × 등록(att-rows.js attData0) — 시간표·등록 읽는 공용 글을 같이 넣음 */
fs.writeFileSync(OUT, s); console.log('ok', s.length);
