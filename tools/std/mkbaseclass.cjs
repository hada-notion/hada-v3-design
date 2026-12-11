// 기준정보 › 클래스 = 클래스 화면(clsstd)의 줄·저장을 그대로 쓰는 '클래스 한 보기'(대표 261212 "복사 방식, 탭은 바꿔") — 현황·대시보드 없음, 상태(운영 중·개강 예정·종강)는 칩(처음엔 전부 보임).
// 저장 = 화면 선언 store:'clsstd'(tools/menus/base/index.cjs). 시즌 · 시간표 · 교과는 원래 자리(수업 › 시즌·시간표, 설정 › 옵션 › 교과)에 둠.
const fs = require('fs'), path = require('path'), SC = process.argv[2], OUT = process.argv[3], D = __dirname;
let s = fs.readFileSync(SC, 'utf8');
const cut = (a, b, rep) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('못 찾음 ' + a.slice(0, 40)); const ia = s.indexOf('\n', i) + 1; s = s.slice(0, ia) + rep + s.slice(j); };
s = s.replace('<title>학생 목록 시험 화면</title>', '<title>기준정보 › 클래스 — 표 입력 페이지</title>');
{ const a = 'this.frameInit(3, 2); }'; if (s.split(a).length !== 2) throw new Error('frameInit 못 찾음'); s = s.replace(a, 'this.frameInit(0, 5); }'); }
cut('<!-- ○자리:보조창-위', '<!-- ●자리:보조창-위 -->', ''); cut('<!-- ○자리:보조창-아래', '<!-- ●자리:보조창-아래 -->', ''); cut('<!-- ○자리:표-일괄', '<!-- ●자리:표-일괄 -->', '');
const a = s.indexOf('  // ○학생 —'), b = s.indexOf('  // ●학생'), be = s.indexOf('\n', b) + 1;
if (a < 0 || b < 0) throw new Error('학생 묶음 못 찾음');
let blk = fs.readFileSync(path.join(D, '../menus/class/class-block.js'), 'utf8');
if (blk.split('  SPEC() { return this._spec ||').length !== 2) throw new Error('class-block SPEC 못 찾음');
blk = blk.replace('  SPEC() { return this._spec ||', '  SPECB() { return this._spec ||') + "\n  SPEC() { if (this._spBase) return this._spBase; const s = this.SPECB(); s.chartTab = undefined; s.chartFirst = undefined; s.dash = undefined; s.stChips = Object.assign({}, s.stChips, { now: s.stChips.vals.slice() }); return (this._spBase = s); }\n";
s = s.slice(0, a) + fs.readFileSync(path.join(D, '../tt-store.js'), 'utf8') + '\n' + blk + s.slice(be);
fs.writeFileSync(OUT, s); console.log('ok', s.length);
