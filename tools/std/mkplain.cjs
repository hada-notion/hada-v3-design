// 일반 표 페이지 = 학생 파일(틀 · 표 구역) + 메뉴 명세(tools/db-specs.cjs)를 그대로 읽은 명세 블록(tools/std/plain-block.js)
//   node tools/std/mkplain.cjs <명세 id> <학생 파일> <나올 파일>   (예: node tools/std/mkplain.cjs note project/Screens.dc.html project/NoteStd.dc.html)
//   열 = 명세 cols(종류 num · date · sel · text), 탭 = 명세 tabs, 줄 = 명세 rows(시제품은 비어 있음). 261210 대표 "전부 옮기고"
//   시간표 · 수업 · 보강은 화면별 덧붙임(EX)이 붙음: 공용 시간표 저장 · 출결 공용 글 · 원천 줄(옛 vals의 stuData0 → srcData0)
const fs = require('fs'), path = require('path'), ID = process.argv[2], SC = process.argv[3], OUT = process.argv[4], D = __dirname;
const sp = require('../db-specs.cjs').concat(require('./base-specs.cjs')).find((x) => x.id === ID); if (!sp) throw new Error('명세에 없는 id: ' + ID);
const PS = { id: sp.id, title: sp.title, noun: sp.noun, unit: sp.unit, tn: sp.tn, tabs: sp.tabs, tabStore: sp.tabStore || null, tabKeys: sp.tabKeys || null, rows: sp.rows, tabCols: sp.tabCols || null, view: sp.view || 0, stChips: sp.stChips || null, cardOn: sp.cardOn || null, listOn: sp.listOn || null, feedOn: sp.feedOn || null, checkOn: sp.checkOn || null, dash: sp.dash || null, cal: sp.cal || null, menuLinks: sp.menuLinks || null, feed: sp.feed || null, doc: sp.doc || null, icon: sp.icon || null, rel: sp.rel || null, check: sp.check || null,
  cols: sp.cols.map((c, i) => ({ name: c, key: 'c' + i, ro: Object.prototype.hasOwnProperty.call(sp.ro || {}, c) && ID !== 'tt', calNo: (sp.calNo || []).includes(c) || undefined, type: (sp.num || []).includes(c) ? 'num' : (sp.date || []).includes(c) ? 'date' : (sp.sel || []).includes(c) ? 'sel' : 'text' })) };
{ const BS = require('./base-specs.cjs'), isB = BS.some((x) => x.id === ID) && !!sp.tabCols, GL = { '교과': ['opt', '교과'], '담당 교과': ['opt', '교과'] }, LK = {}, GLX = { 'tt/강의실': ['opt', '강의실'], 'tt/요일': ['opt', '요일'], 'makeup/사유': ['opt', '보강 사유'], 'bill/결제 방법': ['opt', '결제 방법'], 'cost/구분': ['opt', '비용 구분'], 'pay/결제 방법': ['opt', '결제 방법'], 'cost/결제 수단': ['opt', '결제 방법'], 'staff/역할': ['opt', '직원 역할'], 'staff/근무 형태': ['opt', '근무 형태'], 'todo/우선순위': ['opt', '우선순위'], 'note/종류': ['opt', '운영 기록 종류'], 'slog/평가': ['opt', '학습기록 평가'], 'exam/종류': ['opt', '시험 종류'], 'grade/학교 구분': ['opt', '학교 구분'], 'basesch/학교 구분': ['opt', '학교 구분'] };   /* 화면별 옵션 연결(열 이름이 겹치는 것은 화면 이름과 함께) */
  sp.cols.forEach((c) => { if (isB && sp.tabs.includes(c)) LK[c] = [ID, c]; else if (GLX[ID + '/' + c]) LK[c] = GLX[ID + '/' + c]; else if (GL[c]) LK[c] = GL[c]; else if (ID === 'leave' && c === '종류') LK[c] = ['opt', '휴가 종류']; });   /* 옵션 연동(대표 261211) — 다른 화면 옵션 = 기준 정보 화면 줄 */
  const DEF = {}; Object.values(LK).forEach(([sid, tab]) => { if (sid === ID) return; const b = BS.find((x) => x.id === sid), ci = b.cols.indexOf('색'), cu = b.cols.indexOf('사용'); DEF[sid] = DEF[sid] || {}; DEF[sid][tab] = b.rows.filter((r) => r[1] === tab).map((r) => ({ n: r[0], c: ci < 0 ? '' : r[ci + 2] || '', on: cu < 0 || r[cu + 2] !== '사용 중지' })); });
  PS.links = LK; PS.optDef = DEF; PS.master = isB; }
let s = fs.readFileSync(SC, 'utf8');
const cut = (a, b, rep, keepMarks = true) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('못 찾음 ' + a.slice(0, 40)); const ia = s.indexOf('\n', i) + 1; s = s.slice(0, keepMarks ? ia : i) + rep + (rep ? '\n' : '') + s.slice(j); };
s = s.replace('<title>학생 목록 시험 화면</title>', '<title>' + sp.title + ' — 표준 표 페이지</title>');
{ const a = 'this.frameInit(3, 2); }'; if (s.split(a).length !== 2) throw new Error('frameInit 못 찾음'); s = s.replace(a, 'this.frameInit(' + sp.m[0] + ', ' + sp.m[1] + '); }'); }
cut('<!-- ○자리:보조창-위', '<!-- ●자리:보조창-위 -->', ''); cut('<!-- ○자리:보조창-아래', '<!-- ●자리:보조창-아래 -->', '');
cut('<!-- ○자리:표-일괄', '<!-- ●자리:표-일괄 -->', '');
const a = s.indexOf('  // ○학생 —'), b = s.indexOf('  // ●학생'), be = s.indexOf('\n', b) + 1;
if (a < 0 || b < 0) throw new Error('학생 묶음 못 찾음');
const EX = require('../menus/load.cjs').extra({})[ID];   /* + 메뉴 폴더(tools/menus/<메뉴>/index.cjs)의 extra */
const WRAP = !!sp.period || !!(EX && EX.wrap);   /* wrap = 화면이 SPEC()을 감싸 보조창 탭 등을 바꿈(기본 틀 SPEC → SPEC0) */
const block = fs.readFileSync(path.join(D, 'plain-block.js'), 'utf8').split('__TITLE__').join(sp.title).split('__ID__').join(sp.id).replace('__PS__', () => JSON.stringify(PS)).replace(WRAP ? '  SPEC() {' : '\u0000', '  SPEC0() {');
const P0 = path.join(D, '../../project/'), NL = String.fromCharCode(10);
let XV = '';
if (EX) {
  if (EX.inj) XV += NL + require('../att-inj.cjs')(P0);
  XV += EX.files.map((f) => NL + (f.endsWith('.cjs') ? require(path.join(D, f))(P0) : fs.readFileSync(path.join(D, f), 'utf8'))).join('');
  if (EX.src) XV = XV.split('  stuData0() {').join(ID === 'today' ? '  srcData00() {' : '  srcData0() {');
}
if (sp.period) XV += NL + '  SPEC() { if (this._spX) return this._spX; const s = this.SPEC0(); s.period = ' + JSON.stringify(sp.period) + '; return (this._spX = s); }';   /* 명세 period = 기간 머리(‹ 2026년 12월 ›) — 메뉴 명세 값만 */
s = s.slice(0, a) + block + XV + NL + s.slice(be);
fs.writeFileSync(OUT, s); console.log('ok', OUT, s.length);
