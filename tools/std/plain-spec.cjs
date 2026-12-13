// 일반 표 페이지의 '명세 → 표 값' 변환(공용) — build-std(부품 연결 방식)가 씀. 옛 build-std.cjs(복사 방식)는 261213 지움 — 복원: git show 4dfa8bd26:tools/std/build-std.cjs(일반 표)
const fs = require('fs'), path = require('path');
function spec(ID) {
const sp = require('../db-specs.cjs').concat(require('./base-specs.cjs')).find((x) => x.id === ID); if (!sp) throw new Error('명세에 없는 id: ' + ID);
const PS = { id: sp.id, title: sp.title, noun: sp.noun, unit: sp.unit, tn: sp.tn, tabs: sp.tabs, slots: sp.slots || null, tabStore: sp.tabStore || null, tabKeys: sp.tabKeys || null, rows: sp.rows, tabCols: sp.tabCols || null, view: sp.view || 0, stChips: sp.stChips || null, tabColor: sp.tabColor || null, baseTab: sp.baseTab || undefined, baseAlt: sp.baseAlt || undefined, baseView: sp.baseView != null ? sp.baseView : undefined, cardOn: sp.cardOn || null, listOn: sp.listOn || null, feedOn: sp.feedOn || null, checkOn: sp.checkOn || null, dash: sp.dash || null, cal: sp.cal || null, menuLinks: sp.menuLinks || null, feed: sp.feed || null, doc: sp.doc || null, icon: sp.icon || null, rel: sp.rel || null, check: sp.check || null, group: sp.group || undefined, noAll: sp.noAll || undefined, list: sp.list || undefined,
  cols: sp.cols.map((c, i) => Object.assign({ name: c, key: 'c' + i, ro: Object.prototype.hasOwnProperty.call(sp.ro || {}, c) && ID !== 'tt', calNo: (sp.calNo || []).includes(c) || undefined, type: (sp.num || []).includes(c) ? 'num' : (sp.date || []).includes(c) ? 'date' : (sp.sel || []).includes(c) ? 'sel' : 'text' }, (sp.dateDecl || {})[c] || {}, (sp.numUnit || {})[c] !== undefined ? { numUnit: sp.numUnit[c] } : {})) };
{ const BS = require('./base-specs.cjs'), isB = BS.some((x) => x.id === ID) && !!sp.tabCols, GL = { '영역': ['opt', '영역'], '담당 영역': ['opt', '영역'] }, LK = {}, GLX = { 'tt/강의실': ['opt', '강의실'], 'tt/요일': ['opt', '요일'], 'makeup/사유': ['opt', '보강 사유'], 'bill/결제 방법': ['opt', '결제 방법'], 'cost/구분': ['opt', '비용 구분'], 'pay/결제 방법': ['opt', '결제 방법'], 'cost/결제 수단': ['opt', '결제 방법'], 'staff/역할': ['opt', '직원 역할'], 'staff/근무 형태': ['opt', '근무 형태'], 'todo/우선순위': ['opt', '우선순위'], 'note/종류': ['opt', '운영 기록 종류'], 'notice/종류': ['opt', '운영 기록 종류'], 'legal/결제 방법': ['opt', '결제 방법'], 'files/종류': ['opt', '자료 종류'], 'files/구분': ['opt', '자료 구분'], 'slog/평가': ['opt', '학습기록 평가'], 'exam/종류': ['opt', '시험 종류'], 'grade/학교 구분': ['opt', '학교 구분'], 'basesch/학교 구분': ['opt', '학교 구분'] };   /* 화면별 옵션 연결(열 이름이 겹치는 것은 화면 이름과 함께) */
  sp.cols.forEach((c) => { if (isB && sp.tabs.includes(c)) LK[c] = [ID, c]; else if (GLX[ID + '/' + c]) LK[c] = GLX[ID + '/' + c]; else if (GL[c]) LK[c] = GL[c]; else if (ID === 'leave' && c === '종류') LK[c] = ['opt', '휴가 종류']; });   /* 옵션 연동(대표 261211) — 다른 화면 옵션 = 기준 정보 화면 줄 */
  const DEF = {}; Object.values(LK).forEach(([sid, tab]) => { if (sid === ID) return; const b = BS.find((x) => x.id === sid), ci = b.cols.indexOf('색'), cu = b.cols.indexOf('사용'); DEF[sid] = DEF[sid] || {}; DEF[sid][tab] = b.rows.filter((r) => r[1] === tab).map((r) => ({ n: r[0], c: ci < 0 ? '' : r[ci + 2] || '', on: cu < 0 || r[cu + 2] !== '사용 중지' })); });
  PS.links = LK; PS.optDef = DEF; PS.master = isB; }
  return { sp, PS };
}
// 학생 묶음 자리에 들어가는 일반 표 블록 글(plain-block.js에 제목 · id · 명세 JSON을 채움). SPEC → SPEC0 감싸기는 options.json wrap 선언 한 곳(build-std가 씀, 이름표 engine-api.json hooks)
function block(sp, PS) {
  const D = __dirname;
  return fs.readFileSync(path.join(D, 'plain-block.js'), 'utf8').split('__TITLE__').join(sp.title).split('__ID__').join(sp.id).replace('__PS__', () => JSON.stringify(PS));
}
module.exports = Object.assign(spec, { spec, block });
