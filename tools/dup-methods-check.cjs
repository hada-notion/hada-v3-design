// 조립 화면 같은 이름 메서드 검사(대표 작업 261213 — optKey · flash · libCat 겹침 사고)
//   project/*.dc.html 의 화면 클래스에서 같은 이름 메서드가 두 번 정의되면 뒤의 것이 앞의 것을 덮는다 → 실패(종료 1).
//   허용: ① 내용이 한 글자도 같은 두 벌(틀 Full + 표 구역 복사 등 — 덮어도 결과가 같음, 알림만)
//         ② 일부러 덮는 엔진 기본 훅 — tools/parts/dup-methods-ok.json { "화면 파일": ["메서드", …] } 에 적은 것만
//   node tools/dup-methods-check.cjs  [--all : 같은 두 벌도 목록으로]
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), P = path.join(R, 'project');
const OK = JSON.parse(fs.readFileSync(path.join(__dirname, 'parts', 'dup-methods-ok.json'), 'utf8')), ALL = process.argv.includes('--all');
const KW = new Set(['if', 'for', 'while', 'switch', 'catch', 'function', 'return', 'with']);
let bad = 0, same = 0, okN = 0;
for (const f of fs.readdirSync(P).filter((x) => x.endsWith('.dc.html')).sort()) {
  const L = fs.readFileSync(path.join(P, f), 'utf8').split('\n'), seen = Object.create(null);
  L.forEach((l, i) => { const m = /^  (?:async )?([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{/.exec(l); if (!m || KW.has(m[1])) return; (seen[m[1]] = seen[m[1]] || []).push({ i: i + 1, l }); });
  const allow = OK.screens[f] || [];
  for (const [n, a] of Object.entries(seen)) { if (a.length < 2) continue;
    if (allow.includes(n)) { okN++; continue; }
    if (a.every((x) => x.l === a[0].l) && a[0].l.trim().endsWith('}')) { same++; if (ALL) console.log('· 같은 두 벌 ' + f + ' ' + n + ' (' + a.map((x) => x.i).join(', ') + '행)'); continue; }
    bad++; console.error('✗ ' + f + ': 메서드 ' + n + ' 이 ' + a.length + '번 정의됨(' + a.map((x) => x.i).join(', ') + '행) — 뒤의 것이 앞의 것을 덮음. 한쪽 이름을 바꾸거나, 일부러 덮는 훅이면 tools/parts/dup-methods-ok.json 에'); } }
console.log(bad ? '메서드 겹침 ' + bad : '메서드 겹침 0 (허용 ' + okN + ' · 같은 두 벌 ' + same + ')'); process.exit(bad ? 1 : 0);
