// 공용 마크업 부품 → 표 원본(Screens.dc.html) 복사 (대표 261212 블록 조립: 화면 보기는 부품 소스에서 조립)
//   원본 = tools/parts/tpl/<이름>.html (마크업 한 조각 = 파일 하나). Screens 에는 표지 사이에 복사됨 — 거기서 고치지 않는다.
//   표지: <!-- ▼부품:<이름> 원본 tools/parts/tpl/<이름>.html · tools/tpl-sync.cjs가 복사 — 여기서 고치지 말 것 --> … <!-- ▲부품:<이름> -->
//   쓰는 법: node tools/tpl-sync.cjs (복사) · --check (다르면 종료 1). 부품을 고친 뒤 → tpl-sync → table-sync(다른 표 화면에 복사) → parts-check --std --write.
//   form-tpl 은 기존 form-sync 가 맡음(같은 표지 꼴). 표지는 Screens 에 이미 있는 것만 처리하고, 원본 파일이 있는데 표지가 없으면 오류.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), F = path.join(ROOT, 'project', 'Screens.dc.html'), D = path.join(__dirname, 'parts', 'tpl');
const SC = require('./sync-core.cjs');
const check = process.argv.includes('--check');
{ const g = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'parts', 'gen-cal-week-em.cjs')].concat(check ? ['--check'] : []), { stdio: 'inherit' }); if (g.status) process.exit(1); }   /* 캘린더 주간 마크업 → 보조창 끼워 넣는 사본(aside-embed.html) */
{ const g2 = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'parts', 'gen-aside-cols.cjs')].concat(check ? ['--check'] : []), { stdio: 'inherit' }); if (g2.status) process.exit(1); }   /* 개별 페이지 탭 단 부품 aside-cols = dash-cols + aside-embed 사본(gen-aside-cols) */
{ const g3 = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'parts', 'gen-pick-rows.cjs')].concat(check ? ['--check'] : []), { stdio: 'inherit' }); if (g3.status) process.exit(1); }   /* 고르기 줄 pick-rows 사본(필터칩 · 표 칸 · 보조창 · 정보 줄 · 캘린더 막대 — 원본 하나) */
const PENDING = new Set(['seg', 'pick-rows', 'linked-val', 'rec-list', 'print-dialog', 'offline-band', 'toast', 'val-badges', 'form-notice', 'form-reg-card', 'tool-eye', 'tool-filter', 'tool-group', 'tool-sbrow', 'tool-sort', 'dash-tool', 'clip', 'more-chip', 'pop-shell', 'status-pop', 'phone-cell', 'file-cell', 'long-text']);   /* 아직 엔진에 안 끼운 부품(표지 없음이 정상) — 메뉴가 연결할 때 표지를 넣고 여기서 뺌(261213 rec-list: 기록 목록, 부품 시트 C-P10 · print-dialog: 인쇄 미리보기 대화창 = core 02-markup prShow 구역을 뜬 것, 부품 시트 C-P12 · offline-band: 연결 끊김 띠 = 틀 Full.dc.html offline 구역을 뜬 것, 부품 시트 C-P13) */
let s = fs.readFileSync(F, 'utf8'), n = 0, bad = 0;
for (const f of fs.readdirSync(D).filter((x) => x.endsWith('.html')).sort()) {
  const name = f.replace(/\.html$/, '');
  const body = fs.readFileSync(path.join(D, f), 'utf8').replace(/\n$/, '');
  const open = '<!-- ▼부품:' + name + ' 원본 tools/parts/tpl/' + f + ' · tools/tpl-sync.cjs가 복사 — 여기서 고치지 말 것 -->', close = '<!-- ▲부품:' + name + ' -->';
  const a = s.indexOf(open), b = s.indexOf(close);
  if ((a < 0 || b < a) && PENDING.has(name)) { if (!check) console.log('대기 ' + name + ' (엔진에 아직 안 끼움)'); continue; }
  if (a < 0 || b < a) { console.error('✗ 표지 없음:', name); bad++; continue; }
  const keep = SC.holes(s.slice(a + open.length, b)), body2 = body.replace(SC.HOLE, (all, n, x) => n in keep ? all.slice(0, all.length - x.length) + keep[n] : all);   // ○자리 ~ ●자리 안은 Screens에 있던 글을 그대로 둠
  const next = s.slice(0, a + open.length) + '\n' + body2 + '\n' + s.slice(b);
  if (next !== s) { s = next; n++; console.log(check ? '✗ 다름 ' + name : '복사함 ' + name); } else if (!check) console.log('같음 ' + name);
}
if (check) { if (n || bad) { console.error('✗ 마크업 부품이 Screens.dc.html 복사본과 다름 — node tools/tpl-sync.cjs'); process.exit(1); } console.log('같음 마크업 부품'); process.exit(0); }
if (n) fs.writeFileSync(F, s);
process.exit(bad ? 1 : 0);
