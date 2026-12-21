// 고르기 줄 pick-rows — 원본 하나(대표 261220 '필터칩과 입력창을 한 부품으로'): tools/parts/tpl/pick-rows.html → <!--pick:<값 이름>:start-->…<!--pick:end--> 자리마다 사본(목록 값 이름만 바꿈). 값은 엔진 pkRow 하나(tools/menus/parts/pick-lib.js).
//   node tools/parts/gen-pick-rows.cjs          → 사본을 원본에 맞춤
//   node tools/parts/gen-pick-rows.cjs --check  → 다르면 ✗ · 종료코드 1
const fs = require('fs'), path = require('path');
const T = path.join(__dirname, '..'), check = process.argv.includes('--check');
const SRC = fs.readFileSync(path.join(__dirname, 'tpl', 'pick-rows.html'), 'utf8').replace(/\n+$/, '');
const FILES = ['menus/parts/title-row.html', 'parts/tpl/cal-bar.html', 'parts/tpl/aside-props.html', 'parts/tpl/info-rows.html', 'parts/tpl/opt-vals.html', 'parts/tpl/confirm-box.html', 'menus/parts/core/02-markup.txt'];
let bad = 0, n = 0;
for (const f of FILES) { const F = path.join(T, f), s0 = fs.readFileSync(F, 'utf8'); let k = 0;
  const s1 = s0.replace(/<!--pick:([\w.]+):start-->[\s\S]*?<!--pick:end-->/g, (all, v) => { k++; return '<!--pick:' + v + ':start-->' + SRC.split('{{pkL}}').join('{{' + v + '}}') + '<!--pick:end-->'; });
  if (!k) { console.error('✗ ' + f + ' 에 <!--pick:…:start--> 자리가 없음'); bad++; continue; } n += k;
  if (s1 !== s0) { if (check) { console.error('✗ 다름 ' + f + ' (고르기 줄 사본)'); bad++; } else { fs.writeFileSync(F, s1); console.log('썼음 ' + f + ' (고르기 줄)'); } } }
console.log((bad ? '✗ ' : '✓ ') + '고르기 줄 사본 ' + n + '곳' + (bad ? ' — 어긋남' : check ? ' 원본과 같음' : ''));
process.exit(bad ? 1 : 0);
