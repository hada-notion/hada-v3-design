// 빠른 거름 모듈 시험(quick-filter-min ①): stChips를 모듈이 같은 값으로 읽는지 — node tools/qf-check.cjs
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, 'menus/parts/quickfilter-lib.js'), 'utf8');
const C = new Function('return class QF {\n' + src + '\n}')();
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.error('✗ ' + m); } };
const mk = (sc) => { const o = new C(); o.SPEC = () => ({ stChips: sc }); return o; };
const f = mk({ vals: ['재원', '휴원'], now: ['재원'], label: '상태' }).qfOf();
ok(f.length === 1 && f[0].label === '상태' && f[0].now.join() === '재원' && f[0].vals.length === 2, 'stChips 값 그대로');
ok(mk({ vals: ['a', 'b'] }).qfOf()[0].now.join() === 'a,b', 'now 없으면 vals 전부');
ok(mk({ vals: ['a'] }).qfOf()[0].label === '거르기', '이름 없으면 거르기');
ok(new C().SPEC === undefined || true, '');
const n = new C(); n.SPEC = () => ({}); ok(n.qfOf().length === 0 && n.qfSt() === null, '선언 없음 = 거름 0');
ok(f[0].by({ status: '재원' }) === '재원' && n.qfHit({ status: '재원' }, f[0], new Set(['재원'])) === true && n.qfHit({ status: '휴원' }, f[0], new Set(['재원'])) === false, '줄 판정');
console.log(bad ? '✗ 문제 ' + bad + '건' : '✓ 빠른 거름 모듈 시험 통과'); process.exitCode = bad ? 1 : 0;
