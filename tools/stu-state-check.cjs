// 학생 상태 판정 사례표 검사(대표 261213 "서버 7상태로 맞추고", 대표 작업 다른 눈 ④): 원본 = tools/menus/parts/val-lib.js [학생상태] 묶음.
//   서버 식 = academy-management-v3 supabase/migrations/20261210120000_academy_status_badges.sql 246~264 academy.student_status (창구 문서 664행).
//   ① 사례표: 그 묶음만 떼어 오늘 2026-12-13으로 돌려 서버 식과 같은 답인지(종료일 당일 · 휴원 끝 당일 포함, 시작일 없음 = 등록예정, 수강이 등록보류보다 먼저, 휴원은 상태 아님, ‹관› 등록 원장 · 실장만 — 판 117 대표 261221).
//   ② 사본: 다른 파일에 enrState · stuState · enrOnAt 정의가 새로 생기면 멈춤(부품 견본 tools/parts/gen-p* 은 제외).
//   걸리면 종료 1. merge-in · rebuild --check 가 부름.
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), SRC = 'tools/menus/parts/val-lib.js';
const VL = fs.readFileSync(path.join(R, SRC), 'utf8'), a = VL.indexOf('  /* [학생상태]'), b = VL.indexOf('  // [학생상태] 끝');
if (a < 0 || b < a) { console.log('✗ ' + SRC + ' 에 [학생상태] 묶음이 없음'); process.exit(1); }
const pick = (file, names) => { const s = fs.readFileSync(path.join(R, file), 'utf8').split('\n'); return names.map((nm) => { const i = s.findIndex((l) => l.startsWith('  ' + nm + '(')); if (i < 0) { console.log('✗ ' + file + ' 에 ' + nm + ' 없음'); process.exit(1); } let j = i, t = s[i]; while (!/\}\s*(\/\*.*\*\/)?\s*$/.test(t) || (t.match(/\{/g) || []).length !== (t.match(/\}/g) || []).length) { j++; t += '\n' + s[j]; } return t; }).join('\n'); };   /* 다른 부품 메서드(한 줄 또는 괄호가 맞을 때까지) 떼어 오기 */
const CAL = pick('tools/menus/parts/cal-lib.js', ['calLx', 'calLxRows']), CARD = pick('tools/menus/parts/card-lib.js', ['enrLx', 'enrAll', 'scrLxRows']);
let C; try { C = eval('(class{ today(){return "2026-12-13"} ' + VL.slice(a, b) + '\n' + CAL + '\n' + CARD + '})'); } catch (e) { console.log('✗ [학생상태] 묶음을 읽지 못함: ' + e.message); process.exit(1); }
const o = new C(); let bad = 0, n = 0;
const eq = (name, got, want) => { n++; if (got !== want) { bad++; console.log('✗ ' + name + ' → ' + got + ' (서버 식: ' + want + ')'); } };
const st = (name, hold, E, O, want) => eq('학생 · ' + name, o.stuState(hold, E, O), want);
const P = (from, to) => [{ from, to }];
// ── 학생 상태(stuState) — 서버 순서(판 117): 등록 → 등록예정 → ‹관› 등록(원장 · 실장) → 퇴원 → 등록보류 → 신규문의
st('등록보류 + 수강 중 = 수강이 앞섬', true, [{ s: '2026-01-01' }], {}, '등록');
st('등록보류 + 끝난 수강 = 퇴원', true, [{ s: '2025-01-01', e: '2025-06-01' }], {}, '퇴원');
st('등록보류 + 시작 전 수강 = 등록예정', true, [{ s: '' }], {}, '등록예정');
st('등록보류 + 수강 없음', true, [], {}, '등록보류');
st('수강 중(점 날짜)', false, [{ s: '2026.01.01', e: '' }], {}, '등록');
st('시작일 = 오늘', false, [{ s: '2026-12-13' }], {}, '등록');
st('종료일 당일', false, [{ s: '2026-01-01', e: '2026-12-13' }], {}, '등록');
st('종료일 어제', false, [{ s: '2026-01-01', e: '2026-12-12' }], {}, '퇴원');
st('모두 휴원(끝 미정)', false, [{ s: '2026-01-01', pz: P('2026-12-01', '') }], {}, '등록');
st('휴원 끝 당일', false, [{ s: '2026-01-01', pz: P('2026-12-01', '2026-12-13') }], {}, '등록');
st('휴원 끝 어제', false, [{ s: '2026-01-01', pz: P('2026-12-01', '2026-12-12') }], {}, '등록');
st('휴원 시작 내일', false, [{ s: '2026-01-01', pz: P('2026-12-14', '') }], {}, '등록');
st('하나 휴원 · 하나 수강 중', false, [{ s: '2026-01-01', pz: P('2026-12-01', '') }, { s: '2026-02-01' }], {}, '등록');
st('시작일 없음', false, [{ s: '' }], {}, '등록예정');
st('시작 앞날 + 끝난 수강', false, [{ s: '2027-01-01' }, { s: '2025-01-01', e: '2025-06-01' }], {}, '등록예정');
st('수강 없음', false, [], {}, '신규문의');
st('모든 수강 끝남', false, [{ s: '2025-01-01', e: '2025-06-01' }], {}, '퇴원');
st('다른 관만 · 원장', false, [{ s: '2026-01-01', br: 'B' }], { br: 'A', mgr: true }, 'B 등록');
st('다른 관만 · 강사', false, [{ s: '2026-01-01', br: 'B' }], { br: 'A' }, '신규문의');
st('이 관 끝남 + 다른 관 · 원장', false, [{ s: '2025-01-01', e: '2025-06-01', br: 'A' }, { s: '2026-01-01', br: 'B' }], { br: 'A', mgr: true }, 'B 등록');
st('이 관 끝남 + 다른 관 · 강사', false, [{ s: '2025-01-01', e: '2025-06-01', br: 'A' }, { s: '2026-01-01', br: 'B' }], { br: 'A' }, '퇴원');
st('다른 관 둘 · 원장(이름 순)', false, [{ s: '2026-01-01', br: '별관' }, { s: '2026-01-01', br: '2관' }], { br: '본관', mgr: true }, '2관·별관 등록');
st('기준일(지난날)', false, [{ s: '2026-01-01', e: '2026-06-01' }], { day: '2026-03-01' }, '등록');
// ── 수강 줄(enrState) · 오늘 수강 중(enrOnNow · enrOnAt)
const N = o.ENR();
eq('수강 줄 · 시작일 없음', o.enrState('', ''), N.plan);
eq('수강 줄 · 종료일 당일', o.enrState('2026-01-01', '2026-12-13'), N.on);
eq('수강 줄 · 종료일 어제', o.enrState('2026-01-01', '2026-12-12'), N.end);
eq('수강 줄 · 휴원 끝 당일 = 수강(휴원은 상태 아님)', o.enrState('2026-01-01', '', P('2026-12-01', '2026-12-13')), N.on);
eq('수강 줄 · 휴원 중 표시', o.enrPaused('2026-01-01', '', P('2026-12-01', '2026-12-13')), true);
eq('수강 줄 · 휴원 끝 어제 표시 없음', o.enrPaused('2026-01-01', '', P('2026-12-01', '2026-12-12')), false);
eq('학생 · 휴원 중 표시', o.stuPausedNow([{ s: '2026-01-01', pz: P('2026-12-01', '') }]), true);
eq('오늘 수강 중 · 학생 보류', o.enrOnNow('2026-01-01', '', [], true), false);
eq('오늘 수강 중 · 휴원', o.enrOnNow('2026-01-01', '', P('2026-12-10', '')), false);
eq('오늘 수강 중 · 보통', o.enrOnNow('2026-01-01', '', []), true);
eq('그날 수강 중 · 지난날은 보류 안 봄', o.enrOnAt('2026-01-01', '', [], true, '2026-11-01'), true);
eq('그날 수강 중 · 그날 휴원', o.enrOnAt('2026-01-01', '', P('2026-10-01', '2026-11-30'), false, '2026-11-01'), false);
eq('상태 종류 · ‹관› 등록', o.stuStKind('별관 등록'), '‹관› 등록');
eq('상태 종류 · 등록', o.stuStKind('등록'), '등록');
// ── 관별 세기(stuStMap · stuNamesBy · inquiryCount) — 빈 관 칸 = 첫 운영 관 몫 하나(대표 작업 261213), 관 이름 · 약칭 둘 다 같은 관
{ const LS = {}; global.localStorage = { getItem: (k) => (k in LS ? LS[k] : null), setItem: (k, v) => { LS[k] = String(v); } };
  LS['hada-v3-screen-brhomestd'] = JSON.stringify({ s: { lx: { add: [{ nid: 'b0', name: '하다학원 3관', status: '휴관', c0: '3관' }, { nid: 'b1', name: '하다학원 본관', status: '운영 중', c0: '본관' }, { nid: 'b2', name: '하다학원 2관', status: '운영 중', c0: '2관' }] } } });
  LS['hada-v3-inq'] = JSON.stringify({ L: [{ name: '문의' }] });
  o.enrAll = () => [{ stu: '빈칸', s: '2026-01-01', e: '', pz: [], br: '' }, { stu: '본관칸', s: '2026-01-01', e: '', pz: [], br: '본관' }, { stu: '이관', s: '2026-01-01', e: '', pz: [], br: '하다학원 2관' }];
  const S = (st, br) => o.stuNamesBy(st, br === undefined ? undefined : { br }).sort().join(',');
  eq('관별 · 관 안 줌 등록', S('등록'), '본관칸,빈칸,이관');
  eq('관별 · 첫 운영 관(약칭) 등록 = 빈 관 칸 + 본관 칸', S('등록', '본관'), '본관칸,빈칸');
  eq('관별 · 첫 운영 관(관 이름) 등록', S('등록', '하다학원 본관'), '본관칸,빈칸');
  eq('관별 · 빈 관 칸 + 2관 등록 = 2관 칸만', S('등록', '2관'), '이관');
  eq('관별 · 2관 문의 = 0(문의 기록은 첫 운영 관 몫)', o.inquiryCount({ br: '2관' }), 0);
  eq('관별 · 첫 운영 관 문의', o.inquiryCount({ br: '본관' }), 1);
  eq('첫 운영 관 열쇠(홈 brFirst)', o.stuBrMain().k, 'b1');
  LS['hada-v3-screen-brhomestd'] = JSON.stringify({ s: { lx: { add: [{ nid: 'b1', name: '하다학원 본관', status: '운영 중', c0: '본관' }, { nid: 'b2', name: '하다학원 2관', status: '운영 중', c0: '2관' }], mv: { b1: '휴관' } } } });
  eq('첫 운영 관 · 줄 메뉴로 휴관 이동(lx.mv)', o.stuBrMain().name, '하다학원 2관');
  delete LS['hada-v3-screen-brhomestd']; eq('관별 · 관 표 없음 = 빈 관 칸은 이 관', S('등록', '2관'), '빈칸');
  // ── 수강 줄 조립(enrAll — card-lib 한 곳): 예시 → 사본 → 새 수강 → 고친 값 → 종료하기 → 지움
  const o2 = new C(); LS['hada-v3-enr'] = JSON.stringify({ lx: { dup: [{ src: '가 · 수학', name: '가 · 수학 사본' }], bx: [{ name: 'n1', f: { '학생': '나', '클래스': '영어', '수강 시작일': '2026-01-01', '관': '2관' } }, { name: 'n2', f: { '학생': '', '클래스': '영어' } }, { name: 'n3', f: { '학생': '다', '클래스': '과학' } }],
    ed: { n1: { f: { '수강 시작일': '2026-02-01' } } }, end: { '가 · 수학': '2026-12-01' }, del: { n3: 1 }, pause: { n1: [{ from: '2026-12-01', to: '' }] } } });
  const EA = o2.enrAll({ src: [{ name: '가', enr: [['수학', '2026-01-01', '']] }] }), J = (r) => r ? [r.k0, r.stu, r.cls, r.s, r.e, r.pz.length, r.br].join('|') : '없음';
  eq('조립 · 줄 수(빈 학생 · 지운 줄 빠짐)', EA.length, 3);
  eq('조립 · 예시 + 종료하기', J(EA[0]), '가 · 수학|가|수학|2026-01-01|2026-12-01|0|');
  eq('조립 · 종료하기는 퇴원일 · 종료일 둘 다', EA[0].f['종료일'] + '/' + EA[0].f['퇴원일'], '2026-12-01/2026-12-01');
  eq('조립 · 사본은 원래 줄 바로 뒤(종료 안 따라감)', J(EA[1]), '가 · 수학 사본|가|수학|2026-01-01||0|');
  eq('조립 · 새 수강 + 고친 값 + 휴원 + 관', J(EA[2]), 'n1|나|영어|2026-02-01||1|2관');
  eq('조립 · all = 빈 학생 줄도(지운 줄은 빠짐)', o2.enrAll({ all: true }).map((r) => r.k0).join(','), 'n1,n2');
  delete global.localStorage; }
// ── 사본: 판정 함수 정의는 val-lib 한 곳
const DEF = /^\s{2}(enrState|stuState|enrOnAt|enrOnNow)\s*\(/, copies = [];
const ASM = /if \(end\[(a\.name|r\.k0)\]\)/, BRM = /calLxRows\('brhomestd'\)[^;]*휴관|휴관[^;]*calLxRows\('brhomestd'\)/;   /* 수강 줄 조립(종료하기 덧씌움)은 card-lib enrAll 하나 · 첫 운영 관 고르기는 val-lib stuBrMain 하나 */
const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name);
  if (f.isDirectory()) { if (!/^(node_modules|tmp)$/.test(f.name)) walk(p); continue; }
  if (!/\.(js|cjs|txt)$/.test(f.name) || /^gen-p/.test(f.name)) continue;
  const rel = path.relative(R, p).split(path.sep).join('/'); if (rel === SRC) continue;
  fs.readFileSync(p, 'utf8').split('\n').forEach((l, i) => { if (DEF.test(l) || (rel !== 'tools/menus/parts/card-lib.js' && ASM.test(l)) || (rel !== SRC && BRM.test(l))) copies.push(rel + ':' + (i + 1) + ' ' + l.trim().slice(0, 60)); }); } };
walk(path.join(R, 'tools'));
copies.forEach((c) => console.log('✗ 판정 사본(원본은 ' + SRC + ' 하나): ' + c)); bad += copies.length;
console.log(bad ? '학생 상태 판정: 어긋남 ' + bad + ' / 사례 ' + n : '학생 상태 판정: 사례 ' + n + '개 서버 식과 같음 · 사본 0');
process.exit(bad ? 1 : 0);
