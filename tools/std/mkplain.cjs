// 일반 표 페이지 = 학생 파일(틀 · 표 구역) + 메뉴 명세(tools/db-specs.cjs)를 그대로 읽은 명세 블록(tools/std/plain-block.js)
//   node tools/std/mkplain.cjs <명세 id> <학생 파일> <나올 파일>   (예: node tools/std/mkplain.cjs note project/Screens.dc.html project/NoteStd.dc.html)
//   열 = 명세 cols(종류 num · date · sel · text), 탭 = 명세 tabs, 줄 = 명세 rows(시제품은 비어 있음). 261210 대표 "전부 옮기고"
//   시간표 · 수업 · 보강은 화면별 덧붙임(EX)이 붙음: 공용 시간표 저장 · 출결 공용 글 · 원천 줄(옛 vals의 stuData0 → srcData0)
const fs = require('fs'), path = require('path'), ID = process.argv[2], SC = process.argv[3], OUT = process.argv[4], D = __dirname;
const sp = require('../db-specs.cjs').concat(require('./base-specs.cjs')).find((x) => x.id === ID); if (!sp) throw new Error('명세에 없는 id: ' + ID);
const PS = { id: sp.id, title: sp.title, noun: sp.noun, unit: sp.unit, tn: sp.tn, tabs: sp.tabs, rows: sp.rows, tabCols: sp.tabCols || null, view: sp.view || 0, feed: sp.feed || null, icon: sp.icon || null, rel: sp.rel || null,
  cols: sp.cols.map((c, i) => ({ name: c, key: 'c' + i, ro: Object.prototype.hasOwnProperty.call(sp.ro || {}, c) && ID !== 'tt', type: (sp.num || []).includes(c) ? 'num' : (sp.date || []).includes(c) ? 'date' : (sp.sel || []).includes(c) ? 'sel' : 'text' })) };
let s = fs.readFileSync(SC, 'utf8');
const cut = (a, b, rep, keepMarks = true) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('못 찾음 ' + a.slice(0, 40)); const ia = s.indexOf('\n', i) + 1; s = s.slice(0, keepMarks ? ia : i) + rep + (rep ? '\n' : '') + s.slice(j); };
s = s.replace('<title>학생 목록 시험 화면</title>', '<title>' + sp.title + ' — 표준 표 페이지</title>');
{ const a = 'this.frameInit(2, 0); }'; if (s.split(a).length !== 2) throw new Error('frameInit 못 찾음'); s = s.replace(a, 'this.frameInit(' + sp.m[0] + ', ' + sp.m[1] + '); }'); }
cut('<!-- ○자리:보조창-위', '<!-- ●자리:보조창-위 -->', ''); cut('<!-- ○자리:보조창-아래', '<!-- ●자리:보조창-아래 -->', '');
cut('<!-- ○자리:표-일괄', '<!-- ●자리:표-일괄 -->', '');
const a = s.indexOf('  // ○학생 —'), b = s.indexOf('  // ●학생'), be = s.indexOf('\n', b) + 1;
if (a < 0 || b < 0) throw new Error('학생 묶음 못 찾음');
const block = fs.readFileSync(path.join(D, 'plain-block.js'), 'utf8').split('__TITLE__').join(sp.title).split('__ID__').join(sp.id).replace('__PS__', () => JSON.stringify(PS));
const P0 = path.join(D, '../../project/'), NL = String.fromCharCode(10);
const EX = { staff: { files: ['../srv-rows.js', 'staff-extra.js'], src: false }, enr: { files: ['../tt-store.js', 'enr-extra.js'] }, tt: { files: ['../tt-store.js', 'tt-extra.js'] }, lesson: { inj: true, files: ['../lesson-vals.js'], src: true }, makeup: { inj: true, files: ['../mkup-inj.cjs', '../mkup-vals.js'], src: true }, bill: { files: ['bill-note.js', 'bill-extra.js'] } }[ID];
let XV = '';
if (EX) {
  if (EX.inj) XV += NL + require('../att-inj.cjs')(P0);
  XV += EX.files.map((f) => NL + (f.endsWith('.cjs') ? require(path.join(D, f))(P0) : fs.readFileSync(path.join(D, f), 'utf8'))).join('');
  if (EX.src) XV = XV.split('  stuData0() {').join('  srcData0() {');
}
s = s.slice(0, a) + block + XV + NL + s.slice(be);
fs.writeFileSync(OUT, s); console.log('ok', OUT, s.length);
