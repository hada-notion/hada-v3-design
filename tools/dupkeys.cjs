// 같은 객체 리터럴에 같은 키가 두 번 있는지(한 단계) — 뒤 키가 이겨 앞 것이 사라지는 회귀(dash-mixed 261211 strip) 방지.
// 쓰는 곳: parts-check --std. 대상 = 파일 안 'return {' 로 시작하는 첫 객체.
const fs = require('fs');
module.exports = function dupKeys(file, marker = 'return {') {
  const t = fs.readFileSync(file, 'utf8'), i0 = t.indexOf(marker); if (i0 < 0) return [];
  let d = 0, q = '', prev = '{', seen = {}, dup = [];
  for (let i = i0 + marker.length; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = ''; continue; }
    if (c === '/' && t[i + 1] === '*') { i = t.indexOf('*/', i) + 1; continue; }
    if (c === '/' && t[i + 1] === '/') { i = t.indexOf('\n', i); if (i < 0) break; continue; }
    if (c === "'" || c === '"' || c === '`') { q = c; prev = 'x'; continue; }
    if (/\s/.test(c)) continue;
    if (d === 0 && (prev === ',' || prev === '{')) { const m = /^([A-Za-z_$][\w$]*)\s*:/.exec(t.slice(i, i + 80)); if (m) { if (seen[m[1]]) dup.push(m[1]); seen[m[1]] = 1; prev = ':'; i += m[0].length - 1; continue; } }
    if ('{[('.includes(c)) d++; else if ('}])'.includes(c)) { if (d === 0) break; d--; }
    prev = c;
  }
  return dup;
};
