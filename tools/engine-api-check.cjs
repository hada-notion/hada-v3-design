// 엔진 공개 메서드 이름표 검사(대표 261213 직접 그린 곳 교체 19) — 표: tools/parts/engine-api.json
//   ① 엔진 밖 호출처(callers)가 엔진 comp에서 부르는 c.<이름>( 이 모두 표에 있는가  ② 표의 이름이 엔진 원본(tools 아래 부품 글 · 틀 Full) 어딘가에 메서드로 있는가(setState는 틀 기본)
//   node tools/engine-api-check.cjs  → 어긋나면 종료 1
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const A = JSON.parse(fs.readFileSync(path.join(__dirname, 'parts', 'engine-api.json'), 'utf8')), N = Object.keys(A.names); let bad = 0;
for (const f of A.callers) { const s = fs.readFileSync(path.join(R, f), 'utf8'), used = new Set(); for (const m of s.matchAll(/\bc\.([A-Za-z_$][\w$]*)\s*\(/g)) used.add(m[1]);
  for (const u of used) if (!N.includes(u)) { console.error('✗ ' + f + ' 가 표에 없는 엔진 메서드를 부름: ' + u + ' — tools/parts/engine-api.json에 더하거나 부르지 않기'); bad++; } }
// 원본을 읽음(생성물 project/*.dc.html 이 아니라 — 원본만 바꾸고 다시 만들기 전이어도 잡히게, 261213 대표 작업 ②): tools 아래 부품 글 + 틀 원본 Full.dc.html
const SRC = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) { if (!/^(node_modules|out|\.)/.test(e.name)) walk(f); } else if (/\.(js|cjs|txt|html)$/.test(e.name) && f !== __filename) SRC.push(f); } })(__dirname);
SRC.push(path.join(R, 'project', 'Full.dc.html')); const src = SRC.filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
for (const n of N) { if (n === 'setState') continue; if (!new RegExp('\\n  ' + n.replace(/\$/g, '\\$') + '\\(').test(src)) { console.error('✗ 표의 이름이 엔진에 없음: ' + n + ' — 이름이 바뀌었으면 부르는 쪽과 표를 같이 고침'); bad++; } }
// ③ hooks: 빌드 때 이름으로 잡는 메서드 — 정의 파일에 있는가, 덧붙임 부품이 SPEC0을 부르면 그 매니페스트에 wrap/period가 있는가(반대도)
const H = A.hooks || {}; for (const n of Object.keys(H).filter((k) => k !== 'note')) { const f = path.join(R, H[n].def); if (!fs.existsSync(f) || !fs.readFileSync(f, 'utf8').match(new RegExp('\\n  ' + n + '\\s*\\(\\s*\\)\\s*\\{')) && !(n === 'SPEC0' && fs.readFileSync(f, 'utf8').match(/\n  SPEC\s*\(\s*\)\s*\{/))) { console.error('✗ hooks 이름이 정의 파일에 없음: ' + n + ' (' + H[n].def + ')'); bad++; } }
{ const OPT = JSON.parse(fs.readFileSync(path.join(__dirname, 'menus', 'parts', 'core', 'options.json'), 'utf8')), MD = path.join(__dirname, 'std', 'manifest');
  for (const mf of fs.readdirSync(MD).filter((x) => x.endsWith('.json'))) { const man = JSON.parse(fs.readFileSync(path.join(MD, mf), 'utf8')); if (man.base) continue;   /* 덧붙임 없이 wrap만 켠 매니페스트도 봄(SPEC 0개 = 명세 사라짐, 대표 작업 261213 ②) */
    const ex = (man.extras || []).map((e) => { const p = path.resolve(R, OPT.extras.root, e); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''; }).join('\n'), calls = /this\.SPEC0\(\)/.test(ex), on = !!(man.wrap || man.period);
    if (calls && !on) { console.error('✗ ' + mf + ': 덧붙임 부품이 this.SPEC0()을 부르는데 wrap · period가 꺼져 있음(SPEC0이 안 생김)'); bad++; }
    const nW = (ex.match(/\n  SPEC\s*\(\s*\)\s*\{/g) || []).length + (man.period ? 1 : 0);   /* 감싸는 SPEC() 수 = 덧붙임 부품 + period 틀(options.json period.tpl) */
    if (on && nW !== 1) { console.error('✗ ' + mf + ': wrap · period가 켜졌는데 감싸는 SPEC()이 ' + nW + '개(1개여야 함 — 0이면 화면 명세가 사라지고 2면 하나가 덮임)'); bad++; } } }
console.log(bad ? '엔진 이름표 어긋남 ' + bad : '엔진 이름표 ' + N.length + '개 · hooks ' + Object.keys(H).filter((k) => k !== 'note').length + '개 · 어긋남 0'); process.exit(bad ? 1 : 0);
