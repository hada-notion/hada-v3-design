// 기준정보 › 교재 = 교재 표(카드·현황 없음). 원본은 라이브러리 교재(lib) 저장 한 곳 — 화면 선언 store:'lib'(tools/menus/base/index.cjs)로 같은 열쇠를 씀(복사 없음).
// 코드는 lib-block.js 를 그대로 읽어 몇 군데만 바꿈(특수 코드를 따로 두지 않음). 대표 261211 "기준정보는 현황 없이 표로 빠르게 등록".
const fs = require('fs'), path = require('path'), SC = process.argv[2], OUT = process.argv[3], D = __dirname;
let s = fs.readFileSync(SC, 'utf8');
const cut = (a, b, rep) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('못 찾음 ' + a.slice(0, 40)); const ia = s.indexOf('\n', i) + 1; s = s.slice(0, ia) + rep + s.slice(j); };
s = s.replace('<title>학생 목록 시험 화면</title>', '<title>기준정보 › 교재 — 표 입력 페이지</title>');
{ const a = 'this.frameInit(3, 2); }'; if (s.split(a).length !== 2) throw new Error('frameInit 못 찾음'); s = s.replace(a, 'this.frameInit(0, 4); }'); }
cut('<!-- ○자리:보조창-위', '<!-- ●자리:보조창-위 -->', ''); cut('<!-- ○자리:보조창-아래', '<!-- ●자리:보조창-아래 -->', ''); cut('<!-- ○자리:표-일괄', '<!-- ●자리:표-일괄 -->', '');
const a = s.indexOf('  // ○학생 —'), b = s.indexOf('  // ●학생'), be = s.indexOf('\n', b) + 1;
if (a < 0 || b < 0) throw new Error('학생 묶음 못 찾음');
let blk = fs.readFileSync(path.join(D, '../menus/library/lib-block.js'), 'utf8');
const rp = (x, y) => { if (!blk.includes(x)) throw new Error('lib-block 에 없음: ' + x.slice(0, 50)); blk = blk.replace(x, () => y); };
rp("view: 1, cardAr: 2,", "view: 0, cardAr: 2,");   /* 처음 보기 = 표 */
rp("}, this.libDash(), this.libDashM())); }", "})); }");   /* 현황·대시보드 없음 */
s = s.slice(0, a) + fs.readFileSync(path.join(D, 'lib-seed.js'), 'utf8') + blk + s.slice(be);
fs.writeFileSync(OUT, s); console.log('ok', s.length);
