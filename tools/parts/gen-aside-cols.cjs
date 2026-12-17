// 개별 페이지 탭 = 단(대표 261214 '대시 두 형태') 마크업 부품 aside-cols 생성기 — dash-cols(메뉴 탭 단)와 같은 모양의 사본.
//   원본 = tools/parts/tpl/dash-cols.html(틀) + tools/parts/tpl/aside-embed.html(단 안 블록). 사본 = tools/parts/tpl/aside-cols.html(변수 이름만 dc* → ac*, 단 안 블록은 aside-embed 내용 그대로).
//   손으로 고치지 않는다. 쓰는 법: node tools/parts/gen-aside-cols.cjs (쓰기) · --check (다르면 종료 1). tpl-sync 가 gen-cal-week-em 뒤에 부름.
const fs = require('fs'), path = require('path');
const TPL = path.join(__dirname, 'tpl'), check = process.argv.includes('--check');
const rawRead = (f) => { const fd = fs.openSync(f, 'r'); try { const n = fs.fstatSync(fd).size, b = Buffer.alloc(n); let o = 0; while (o < n) o += fs.readSync(fd, b, o, n - o, o); return b.toString('utf8'); } finally { fs.closeSync(fd); } };   /* 날 글로 읽음(값 풀기 hook이 걸려도 이름표 보존) */
const DC = rawRead(path.join(TPL, 'dash-cols.html')).replace(/\n+$/, ''), AE = rawRead(path.join(TPL, 'aside-embed.html')).replace(/\n+$/, '');
const a = DC.indexOf('<!-- ○자리:끼움'), a1 = DC.indexOf('-->', a) + 3, b = DC.indexOf('<!-- ●자리:끼움 -->');
if (a < 0 || b < a) { console.error('✗ dash-cols.html 에 끼움 자리가 없음'); process.exit(1); }
let out = DC.slice(0, a) + '\n' + AE + '\n' + DC.slice(b + '<!-- ●자리:끼움 -->'.length);
out = out.split('{{dcSegRow}}').join('{{dcSegOn}}').split('{{dcOn}}').join('{{acOn}}').split('{{dcGrid}}').join('{{acGrid}}').split('{{dcList}}').join('{{acList}}');
const T = path.join(TPL, 'aside-cols.html'), cur = fs.existsSync(T) ? rawRead(T).replace(/\n+$/, '') : '';
if (cur !== out) { if (check) { console.error('✗ 다름 aside-cols.html (dash-cols + aside-embed 사본) — node tools/parts/gen-aside-cols.cjs'); process.exit(1); } fs.writeFileSync(T, out + '\n'); console.log('썼음 aside-cols.html'); }
// 격자 카드 끼움(대표 261217 '격자 카드에 공용 보기 다'): card-em.html = 카드 틀(card-frame의 q) 안에 aside-embed 사본 하나 — 목록 카드(listCard)가 카드 · 갤러리 · 캘린더 · 교차표 · 피드 보기를 고르면 q.emL(끼움 값 하나)로 그림. 손으로 고치지 않는다.
{ const CR = rawRead(path.join(TPL, 'card-rows.html')), mI = CR.lastIndexOf('<sc-if value="{{q.moreOn}}"'); if (mI < 0) { console.error('✗ card-rows.html 에 모두 보기 단추가 없음'); process.exit(1); }
  const MORE = CR.slice(mI).replace(/\n+$/, '').split('{{q.moreOn}}').join('{{q.emMoreOn}}');
  const out2 = '<sc-if value="{{q.emOn}}" hint-placeholder-val="{{ false }}"><div data-cardem="1" style="flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column"><sc-for list="{{q.emL}}" as="em" hint-placeholder-count="1">\n' + AE + '\n</sc-for></div></sc-if>\n' + MORE;
  const T2 = path.join(TPL, 'card-em.html'), cur2 = fs.existsSync(T2) ? rawRead(T2).replace(/\n+$/, '') : '';
  if (cur2 !== out2) { if (check) { console.error('✗ 다름 card-em.html (aside-embed 사본) — node tools/parts/gen-aside-cols.cjs'); process.exit(1); } fs.writeFileSync(T2, out2 + '\n'); console.log('썼음 card-em.html'); } }
