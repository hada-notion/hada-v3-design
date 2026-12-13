// 받침(조사) 계산 사본 검사(대표 작업 261213): 한글 받침 계산(0xAC00 · 44032)은 원본 하나 = core/06-js.txt josa(w, a, b).
//   다른 파일에 같은 계산이 새로 생기면 멈춤. 아직 옮기지 않은 사본은 tools/parts/josa-copy-ok.json에 주인과 함께(옮기면 목록에서 지움).
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), ORIG = 'tools/menus/parts/core/06-js.txt';
const OK = JSON.parse(fs.readFileSync(path.join(__dirname, 'parts', 'josa-copy-ok.json'), 'utf8')).items || [];
const RE = /0x[aA][cC]00|44032/, hits = [];
const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name);
  if (f.isDirectory()) { if (f.name !== 'node_modules' && f.name !== 'tmp') walk(p); continue; }
  if (!/\.(js|cjs|txt|html)$/.test(f.name) || f.name === 'josa-copy-check.cjs') continue;
  fs.readFileSync(p, 'utf8').split('\n').forEach((l, i) => { if (RE.test(l)) hits.push({ f: path.relative(R, p).split(path.sep).join('/'), n: i + 1, l }); }); } };
walk(path.join(R, 'tools'));
let bad = 0; const seen = new Set();
for (const h of hits) {
  if (h.f === ORIG && /^\s*josa\(w, a, b\)|^\s*if \(c >= 0xAC00/.test(h.l)) continue;
  const ok = OK.find((x) => x.file === h.f && h.l.includes(x.has)); if (ok) { seen.add(ok); continue; }
  console.error('✗ 받침 계산 사본: ' + h.f + ':' + h.n + ' — this.josa(낱말, 받침 있을 때, 없을 때)를 쓰세요(원본 ' + ORIG + ')'); bad++;
}
for (const x of OK) if (!seen.has(x)) console.log('· 목록의 사본이 없어짐(목록에서 지우세요): ' + x.file + ' ' + x.has);
console.log((bad ? '받침 계산 사본 ' + bad + '곳' : '받침 계산 사본 0') + ' (허용 ' + seen.size + ')');
process.exit(bad ? 1 : 0);
