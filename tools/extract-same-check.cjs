// 뽑은 부품 조각 = 원본 글자 같음 검사(대표 작업 261213) — 표: tools/parts/extract-same.json
//   각 항목: copy 파일 안 [from … to] 조각이 src 파일 안 같은 조각과 한 글자도 다르지 않아야 함. 어긋나면 종료 1
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const J = JSON.parse(fs.readFileSync(path.join(__dirname, 'parts', 'extract-same.json'), 'utf8')); let bad = 0;
const cut = (f, a, b) => { const s = fs.readFileSync(path.join(R, f), 'utf8'), i = s.indexOf(a); if (i < 0) return null; const j = s.indexOf(b, i + a.length); return j < 0 ? null : s.slice(i, j + b.length); };
for (const it of J.items) { const x = cut(it.copy, it.from, it.to), y = cut(it.src, it.from, it.to);
  if (x == null || y == null) { console.error('✗ 조각 못 찾음: ' + it.name + ' (' + (x == null ? it.copy : it.src) + ')'); bad++; continue; }
  if (x !== y) { console.error('✗ 뽑은 조각이 원본과 다름: ' + it.name + ' — ' + it.copy + ' ↔ ' + it.src + ' (원본을 고쳤으면 사본도 같이)'); bad++; } }
console.log(bad ? '뽑은 조각 어긋남 ' + bad : '뽑은 조각 ' + J.items.length + '개 · 원본과 같음'); process.exit(bad ? 1 : 0);
