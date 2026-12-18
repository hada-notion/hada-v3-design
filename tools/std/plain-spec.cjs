// 일반 표 페이지의 '명세 → 표 값' 변환(공용) — build-std(부품 연결 방식)가 씀. 옛 build-std.cjs(복사 방식)는 261213 지움 — 복원: git show 4dfa8bd26:tools/std/build-std.cjs(일반 표)
const fs = require('fs'), path = require('path');
function spec(ID) {
const sp = require('../db-specs.cjs').concat(require('./base-specs.cjs')).find((x) => x.id === ID); if (!sp) throw new Error('명세에 없는 id: ' + ID);
// 메뉴 4차: 명세의 이 칸들은 값(JSON)으로만 화면에 넘어감 — 함수가 들어 있으면 조용히 빠지지 않게 여기서 멈춤(함수 꼴은 화면 덧붙임 SPEC에서 덮음). findAdd는 일반 표 값으로 못 넘김(add · src 함수가 필수). store는 JSON 값(key · wrap · seed 배열 · undoKey · readAlso 배열 · mask 객체)만 — srv.row · mask 함수 · seed 함수는 위 가드가 멈춤.
const fnAt = (v, p) => { if (typeof v === 'function') return p; if (v && typeof v === 'object') for (const k of Object.keys(v)) { const q = fnAt(v[k], p + '.' + k); if (q) return q; } return null; };
['noBulk', 'baseOnly', 'aside', 'perm', 'overview', 'colX', 'store'].forEach((k) => { const q = sp[k] !== undefined && fnAt(sp[k], k); if (q) throw new Error(ID + ': 명세 ' + q + ' 에 함수 꼴이 있어 값으로 못 넘김(화면 덧붙임 SPEC에서 덮을 것)'); });
['findAdd'].forEach((k) => { if (sp[k] !== undefined) throw new Error(ID + ': 명세 ' + k + ' 는 일반 표 값으로 못 넘김(화면 덧붙임 SPEC에서)'); });
const PS = { id: sp.id, title: sp.title, noun: sp.noun, unit: sp.unit, tn: sp.tn, tabs: sp.tabs, slots: sp.slots || null, tabStore: sp.tabStore || null, tabDash: sp.tabDash || null, tabKeys: sp.tabKeys || null, rows: sp.rows, tabCols: sp.tabCols || null, view: sp.view || 0, stChips: sp.stChips || null, tabColor: sp.tabColor || null, baseTab: sp.baseTab || undefined, baseAlt: sp.baseAlt || undefined, baseView: sp.baseView != null ? sp.baseView : undefined, infoCard: sp.infoCard || null, cardOn: sp.cardOn || null, listOn: sp.listOn || null, feedOn: sp.feedOn || null, checkOn: sp.checkOn || null, dash: sp.dash || null, cal: sp.cal || null, menuLinks: sp.menuLinks || null, feed: sp.feed || null, doc: sp.doc || null, icon: sp.icon || null, rel: sp.rel || null, check: sp.check || null, group: sp.group || undefined, rowHead: sp.rowHead || undefined, noAll: sp.noAll || undefined, list: sp.list || undefined,
  cols: sp.cols.map((c, i) => Object.assign({ name: c, key: 'c' + i, ro: Object.prototype.hasOwnProperty.call(sp.ro || {}, c) && ID !== 'tt', calNo: (sp.calNo || []).includes(c) || undefined, type: (sp.num || []).includes(c) ? 'num' : (sp.date || []).includes(c) ? 'date' : (sp.sel || []).includes(c) ? 'sel' : 'text' }, (sp.dateDecl || {})[c] || {}, (sp.colX || {})[c] || {}, (sp.numUnit || {})[c] !== undefined ? { numUnit: sp.numUnit[c] } : {})), noBulk: sp.noBulk || undefined, baseOnly: sp.baseOnly || undefined, aside: sp.aside || undefined, perm: sp.perm || undefined, overview: sp.overview || undefined, store: sp.store || undefined, variant: sp.variant || undefined };   /* 갈래(variant, 메뉴 요청 ⑨): 명세에 갈래가 있으면 화면 값(PS)에 실음 — 매니페스트 variant가 있을 때만 SPEC 끝이 읽음(options.json variant) */
{ const BS = require('./base-specs.cjs'), isB = BS.some((x) => x.id === ID) && !!sp.tabCols, GL = { '영역': ['opt', '영역'], '담당 영역': ['opt', '영역'] }, LK = {}, GLX = { 'tt/강의실': ['opt', '강의실'], 'tt/요일': ['opt', '요일'], 'makeup/사유': ['opt', '보강 사유'], 'bill/결제 방법': ['opt', '결제 방법'], 'cost/구분': ['opt', '비용 구분'], 'pay/결제 방법': ['opt', '결제 방법'], 'cost/결제 수단': ['opt', '결제 방법'], 'staff/역할': ['opt', '직원 역할'], 'staff/근무 형태': ['opt', '근무 형태'], 'todo/우선순위': ['opt', '우선순위'], 'note/종류': ['opt', '운영 기록 종류'], 'notice/종류': ['opt', '운영 기록 종류'], 'legal/결제 방법': ['opt', '결제 방법'], 'files/종류': ['opt', '자료 종류'], 'files/구분': ['opt', '자료 구분'], 'slog/평가': ['opt', '학습기록 평가'], 'exam/종류': ['opt', '시험 종류'], 'grade/학교 구분': ['opt', '학교 구분'], 'basesch/학교 구분': ['opt', '학교 구분'] };   /* 화면별 옵션 연결(열 이름이 겹치는 것은 화면 이름과 함께) */
  sp.cols.forEach((c) => { if (isB && sp.tabs.includes(c)) LK[c] = [ID, c]; else if (GLX[ID + '/' + c]) LK[c] = GLX[ID + '/' + c]; else if (GL[c]) LK[c] = GL[c]; else if (ID === 'leave' && c === '종류') LK[c] = ['opt', '휴가 종류']; });   /* 옵션 연동(대표 261211) — 다른 화면 옵션 = 기준 정보 화면 줄 */
  const DEF = {}; Object.values(LK).forEach(([sid, tab]) => { if (sid === ID) return; const b = BS.find((x) => x.id === sid), ci = b.cols.indexOf('색'), cu = b.cols.indexOf('사용'); DEF[sid] = DEF[sid] || {}; DEF[sid][tab] = b.rows.filter((r) => r[1] === tab).map((r) => ({ n: r[0], c: ci < 0 ? '' : r[ci + 2] || '', on: cu < 0 || r[cu + 2] !== '사용 중지' })); });
  PS.links = LK; PS.optDef = DEF; PS.master = isB; }
{ const RL = require('../menus/load.cjs').rulesOf(ID); if (RL.length) PS.rules = RL; }   /* 메뉴 업무 규칙(값만 — 화면 동작 0, 매뉴얼 · 점검용 선언) */
PS.linked = linkedOf(sp);   /* 개별 페이지 [+] 탭 추가(대표 261218 '연결된 DB 중에서 선택'): 이 DB를 가리키는 다른 DB 목록 */
  return { sp, PS };
}
// 연결된 DB(대표 261218): 다른 DB 중 이 DB 이름(title)과 같은 열 — 제목 칸(tn) · 일반 열 · '관련 ○○' 꼴 — 을 가진 것. 메뉴 자리(m)가 있는 것만, 한 자리에 둘이면 앞의 것.
//   [{ id, t: 그 DB 이름, at: '#/큰 메뉴/메뉴', by: 이 DB를 가리키는 열 }] — 개별 페이지 탭이 at 메뉴를 끼우고 by 열 = 이 줄 이름으로 거름
function linkedOf(sp) {
  const T = sp.title, MENU = require('../parts/p21-menu.json').menu, seen = new Set(), L = [];
  require('../db-specs.cjs').concat(require('./base-specs.cjs')).forEach((s) => { if (!s.m || s.id === sp.id) return; const k = s.m.join(','); if (seen.has(k)) return; seen.add(k);
    const by = [s.tn].concat(s.cols || []).find((c) => c === T || String(c).endsWith(' ' + T)), g = MENU[s.m[0]], sub = g && g[1][s.m[1]];
    if (by && sub) L.push({ id: s.id, t: s.title, at: '#/' + g[0] + '/' + sub[0], by }); });
  return L;
}
// 학생 묶음 자리에 들어가는 일반 표 블록 글(plain-block.js에 제목 · id · 명세 JSON을 채움). SPEC → SPEC0 감싸기는 options.json wrap 선언 한 곳(build-std가 씀, 이름표 engine-api.json hooks)
function block(sp, PS) {
  const D = __dirname;
  return fs.readFileSync(path.join(D, 'plain-block.js'), 'utf8').split('__TITLE__').join(sp.title).split('__ID__').join(sp.id).replace('__PS__', () => JSON.stringify(PS));
}
module.exports = Object.assign(spec, { spec, block });
