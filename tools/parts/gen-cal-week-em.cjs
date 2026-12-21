// 캘린더 주간 마크업(cal-week) → 보조창 끼워 넣는 보기용 사본(대표 261213 '개별 페이지 = 레이아웃의 필터된 버전')
//   원본 = tools/parts/tpl/cal-week.html. 사본 = tools/parts/tpl/aside-embed.html 의 <!--cw:start-->…<!--cw:end--> 사이(변수 이름만 em.cw.* 로 바꿈 · 고정 머리 해제). 여기서 손으로 고치지 않는다.
//   기간 넘김 머리(이전 · 제목 · 다음 · 오늘)는 공용 부품 tools/parts/tpl/period-nav.html 의 사본: 보조창 주간 = em.cw.pn.* · 캘린더 막대(cal-bar.html <!--pn:start-->) = calPn.*
//   쓰는 법: node tools/parts/gen-cal-week-em.cjs (쓰기) · --check (다르면 종료 1). tpl-sync 가 먼저 부름. 02-markup.txt 의 aside-embed 복사본도 같이 맞춤.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), TPL = path.join(__dirname, 'tpl'), check = process.argv.includes('--check');
/* 원본을 날 글로 읽음(261214): rebuild가 값 풀기 hook(읽기 함수를 감쌈)을 걸고 이 생성기를 돌려도 이름표가 풀린 채 원본에 박히지 않게 — 읽기 · 비교 · 쓰기 모두 날 글 */
const rawRead = (f) => { const fd = fs.openSync(f, 'r'); try { const n = fs.fstatSync(fd).size, b = Buffer.alloc(n); let o = 0; while (o < n) o += fs.readSync(fd, b, o, n - o, o); return b.toString('utf8'); } finally { fs.closeSync(fd); } };
const src = rawRead(path.join(TPL, 'cal-week.html')).replace(/\n+$/, '');
const NAMES = ['calNcols', 'calWcols', 'calAdPadD', 'calAdPadH', 'calAdBars', 'calHours', 'calHourH', 'calTotalH', 'calH0', 'calH1'];
let body = src.replace(/^<sc-if value="\{\{calIsWeek\}\}"[^>]*>\n/, '').replace(/\n<\/sc-if>$/, '');
if (body === src) { console.error('✗ cal-week.html 꼴이 달라 사본을 못 만듦'); process.exit(1); }
NAMES.forEach((n) => { body = body.split('{{' + n + '}}').join('{{em.cw.' + n + '}}'); });
body = body.replace('position:sticky;top:var(--calbar-h,48px);z-index:6;', '');
const PN = rawRead(path.join(TPL, 'period-nav.html')).replace(/\n+$/, ''), pnCopy = (pre, pad) => PN.split('{{pn.').join('{{' + pre + '.').replace(/padding:0 0 (?:8px|\u27E6\uAC12:\uAC04\uACA9-\uAE30\uBCF8\u27E7px)/, pad);   /* 기간 넘김 머리 = 공용 부품 period-nav 사본(대표 261213 원본 하나) */
const NAV = pnCopy('em.cw.pn', 'padding:0 0 \u27E6\uAC12:\uAC04\uACA9-\uAE30\uBCF8\u27E7px');
/* 월간 사본(대표 261217 '개별페이지는 기본 공용 캘린더'): 원본 = cal-month.html, 변수만 em.cw.* · 고정 머리 해제 */
const MS = rawRead(path.join(TPL, 'cal-month.html')).replace(/\n+$/, ''), MN = ['calIsMonth', 'calCellH', 'calDows', 'calMcols', 'calTrayL', 'calTrayNoneD', 'calTrayOn', 'calTrayT', 'calWeeks'];
let mbody = MS; MN.forEach((n) => { mbody = mbody.split('{{' + n + '}}').join('{{em.cw.' + n + '}}'); }); mbody = mbody.split('position:sticky;top:var(--calbar-h,48px);z-index:6;').join('');
if (mbody.indexOf('{{em.cw.calIsMonth}}') < 0) { console.error('✗ cal-month.html 꼴이 달라 사본을 못 만듦'); process.exit(1); }
/* 보기 바꾸기(주간 · 월간) = 캘린더 막대 calViews 단추와 같은 꼴 — 회색 틀 묶음(대표 261218 보기 전환 한 꼴) */
const VS = '<sc-if value="{{em.cw.vsOn}}" hint-placeholder-val="{{ false }}"><div style="display:flex;gap:\u27E6\uAC12:\uAC04\uACA9-\uBD99\uC784\u27E7px;margin-left:auto"><span role="group" aria-label="\uBCF4\uAE30" style="display:inline-flex;flex:none;align-items:center;gap:\u27E6\uAC12:\uAC04\uACA9-2\u27E7px;padding:\u27E6\uAC12:\uAC04\uACA9-2\u27E7px;border-radius:\u27E6\uAC12:\uBAA8\uC11C\uB9AC-\uAE30\uBCF8\u27E7px;background:\u27E6\uAC12:\uD68C\uC0C9-2\u27E7"><sc-for list="{{em.cw.calViews}}" as="o" hint-placeholder-count="2"><button type="button" aria-pressed="{{o.on}}" onClick="{{o.pick}}" style="height:28px;min-width:40px;padding:0 \u27E6\uAC12:\uAC04\uACA9-\uAE30\uBCF8\u27E7px;border:0;border-radius:\u27E6\uAC12:\uBAA8\uC11C\uB9AC-\uC791\uC740\u27E7px;box-shadow:{{o.bd}};background:{{o.bg}};color:{{o.ink}};\u27E6\uAC12:\uAE00\uC790\uAF34-\uBCF8\uBB38\u27E7;font-weight:{{o.wt}};font-family:inherit;cursor:pointer">{{o.label}}</button></sc-for></span></div></sc-if>';
const NAV2 = NAV.replace(/<\/div><\/sc-if>$/, VS + '</div></sc-if>');
if (NAV2 === NAV) { console.error('✗ period-nav 끝 꼴이 달라 보기 단추를 못 붙임'); process.exit(1); }
const block = '<!--cw:start-->\n<sc-if value="{{em.cwOn}}" hint-placeholder-val="{{ false }}"><div data-emcw="1" style="display:flex;flex-direction:column">' + NAV2 + '\n<sc-if value="{{em.cw.calIsWeek}}" hint-placeholder-val="{{ true }}">' + body + '</sc-if>\n' + mbody + '\n</div></sc-if>\n<!--cw:end-->';
function put(file, label, k, blk) {
  k = k || 'cw'; blk = blk || block; const S0 = '<!--' + k + ':start-->', E0 = '<!--' + k + ':end-->';
  let s = rawRead(file); const a = s.indexOf(S0), b = s.indexOf(E0);
  if (a < 0 || b < a) return null;
  const next = s.slice(0, a) + S0 + (k === 'cw' ? blk.slice(S0.length, -E0.length) : blk) + E0 + s.slice(b + E0.length); return { s, next };
}
let bad = 0;
// 세그먼트 탭 = 원본 하나(대표 261218 '정보의 세그먼트 탭과 다른 탭의 세그먼트 탭 동일 소스로'): tools/parts/tpl/seg.html → <!--seg:<값 이름>:start-->…<!--seg:end--> 자리마다 사본(목록 값 이름만 바꿈). 값은 엔진 segMake 하나.
{ const SG = rawRead(path.join(TPL, 'seg.html')).replace(/\n+$/, '');
  for (const f of ['aside-embed.html', 'aside-props.html', '../../menus/parts/core/02-markup.txt']) { const F = path.join(TPL, f), s0 = rawRead(F);   /* 02-markup = 레이아웃 창 맨 위 데이터베이스 · 대시보드(lySeg = sbLy, 대표 261221) — 그 안 보조창 부품 사본(▼부품)의 세그먼트 자리도 같은 원본이라 같이 맞음 */
    const s1 = s0.replace(/<!--seg:([\w.]+):start-->[\s\S]*?<!--seg:end-->/g, (all, v) => '<!--seg:' + v + ':start-->' + SG.split('{{sgL}}').join('{{' + v + '}}') + '<!--seg:end-->');
    if (s1 !== s0) { if (check) { console.error('✗ 다름 ' + f + ' (세그먼트 탭 사본)'); bad++; } else { fs.writeFileSync(F, s1); console.log('썼음 ' + f + ' (세그먼트 탭)'); } } } }

const T1 = path.join(TPL, 'aside-embed.html'), r1 = put(T1);
if (!r1) { console.error('✗ aside-embed.html 에 <!--cw:start--> 자리가 없음'); process.exit(1); }
if (r1.next !== r1.s) { if (check) { console.error('✗ 다름 aside-embed.html (캘린더 주간 사본)'); bad++; } else { fs.writeFileSync(T1, r1.next); console.log('썼음 aside-embed.html'); } }
const M = path.join(ROOT, 'tools', 'menus', 'parts', 'core', '02-markup.txt'), r2 = put(M);
if (r2 && r2.next !== r2.s) { if (check) { console.error('✗ 다름 02-markup.txt (캘린더 주간 사본)'); bad++; } else { fs.writeFileSync(M, r2.next); console.log('썼음 02-markup.txt'); } }
// 보조창 월 달력(em.cal — 기록 탭 달력 보기)의 이전 · 제목 · 다음 · 이번 달 = 같은 공용 부품 사본(값 em.calPn, 대표 작업 261213)
for (const F2 of [T1, M]) { const r = put(F2, '', 'pnc', pnCopy('em.calPn', 'padding:0')); if (!r) continue;   /* 보조창 캘린더 머리는 제목 + 작은 ‹ › (대표 261217 작은 창 시안) — 기간 넘김 사본 자리 없으면 건너뜀 */ if (r.next !== r.s) { if (check) { console.error('✗ 다름 ' + path.basename(F2) + ' (보조창 월 달력 기간 넘김 사본)'); bad++; } else { fs.writeFileSync(F2, r.next); console.log('썼음 ' + path.basename(F2) + ' (pnc)'); } } }
// 개별페이지 탭 줄 오른쪽 = 같은 기간 넘김 · 보기 단추(값 ah.cw, 대표 261217 '공용 버튼들은 버튼 그룹 자리에')
{ const blk = '<sc-if value="{{ah.cwOn}}" hint-placeholder-val="{{ false }}"><div data-ahcw="1" style="margin-left:auto;align-self:center;display:flex;align-items:center">' + NAV2.split('{{em.cw.').join('{{ah.cw.').replace(/padding:0 0 \u27E6\uAC12:\uAC04\uACA9-\uAE30\uBCF8\u27E7px/, 'padding:0') + '</div></sc-if>'; const AH = path.join(TPL, 'aside-head.html'), r = put(AH, '', 'ahcw', blk); if (!r) { console.error('✗ <!--ahcw:start--> 자리가 없음'); bad++; } else if (r.next !== r.s) { if (check) { console.error('✗ 다름 aside-head.html (탭 줄 캘린더 단추)'); bad++; } else { fs.writeFileSync(AH, r.next); console.log('썼음 aside-head.html (탭 줄)'); } } }
// 캘린더 막대(cal-bar)의 이전 · 제목 · 다음 · 오늘 = 같은 공용 부품 사본(값 calPn)
for (const F2 of [path.join(TPL, 'cal-bar.html'), M]) { const r = put(F2, '', 'pn', pnCopy('calPn', 'padding:0')); if (!r) { console.error('✗ <!--pn:start--> 자리가 없음: ' + F2); bad++; continue; } if (r.next !== r.s) { if (check) { console.error('✗ 다름 ' + path.basename(F2) + ' (기간 넘김 사본)'); bad++; } else { fs.writeFileSync(F2, r.next); console.log('썼음 ' + path.basename(F2) + ' (기간 넘김)'); } } }
// 머리 줄 본문 전환 자리(title-row hpl = 탭 자리 · hpr = 필터칩 자리)의 이전 · 제목 · 다음 · 오늘 = 같은 공용 부품 사본(값 hp, 대표 261217 — 02-markup 사본은 rebuild가 title-row를 복사해 맞춤)
for (const k of ['hpl', 'hpr']) for (const F2 of [path.join(ROOT, 'tools', 'menus', 'parts', 'title-row.html')]) { const r = put(F2, '', k, pnCopy('hp', 'padding:0')); if (!r) { console.error('✗ <!--' + k + ':start--> 자리가 없음: ' + F2); bad++; continue; } if (r.next !== r.s) { if (check) { console.error('✗ 다름 ' + path.basename(F2) + ' (머리 줄 기간 넘김 사본)'); bad++; } else { fs.writeFileSync(F2, r.next); console.log('썼음 ' + path.basename(F2)); } } }
process.exit(bad ? 1 : 0);
