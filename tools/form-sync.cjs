// 공용 설정 폼 부품 → 표 원본(Screens.dc.html) 복사 (대표 261211 개별 페이지: 학생 정보 탭 = 설정 폼 모양)
//   원본 = tools/parts/form-tpl.html(본문) · tools/parts/form-methods.js(메서드). 설정 화면은 gen-settings가 읽고, 표 엔진은 이 도구가 표지 사이에 복사.
//   표지: <!-- ▼부품:form-tpl --> … <!-- ▲부품:form-tpl -->  ·  /* ▼부품:form-methods */ … /* ▲부품:form-methods */
//   쓰는 법: node tools/form-sync.cjs (복사) · node tools/form-sync.cjs --check (다르면 종료 1). 부품을 고친 뒤 → form-sync → table-sync 순서.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), F = path.join(ROOT, 'project', 'Screens.dc.html');
const tpl = fs.readFileSync(path.join(__dirname, 'parts', 'form-tpl.html'), 'utf8').replace(/\n$/, '');
const met = fs.readFileSync(path.join(__dirname, 'parts', 'form-methods.js'), 'utf8').replace(/\n$/, '');
let s = fs.readFileSync(F, 'utf8'), n = 0;
const swap = (open, close, body) => {
  const a = s.indexOf(open), b = s.indexOf(close);
  if (a < 0 || b < a) { console.error('✗ 표지 없음:', open); process.exit(1); }
  const next = s.slice(0, a + open.length) + '\n' + body + '\n' + s.slice(b);
  if (next !== s) { s = next; n++; }
};
swap('<!-- ▼부품:form-tpl 원본 tools/parts/form-tpl.html · tools/form-sync.cjs가 복사 — 여기서 고치지 말 것 -->', '<!-- ▲부품:form-tpl -->', tpl);
swap('/* ▼부품:form-methods 원본 tools/parts/form-methods.js · tools/form-sync.cjs가 복사 — 여기서 고치지 말 것 */', '/* ▲부품:form-methods */', met);
if (process.argv.includes('--check')) { if (n) { console.error('✗ 설정 폼 부품이 Screens.dc.html 복사본과 다름 — node tools/form-sync.cjs'); process.exit(1); } console.log('같음 설정 폼 부품'); process.exit(0); }
if (n) fs.writeFileSync(F, s);
console.log(n ? '복사함 설정 폼 부품 → Screens.dc.html' : '같음 설정 폼 부품');
