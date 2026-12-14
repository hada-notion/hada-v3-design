// 학생 보조창 요약 숫자 네 함수 검사(대표 261214): stu-block.js의 stuKpiAtt · stuKpiTask · stuKpiExam · stuKpiBill을 떼어 예시 데이터로 돌림.
//   원천(출결 · 과제 · 시험 · 청구)은 가짜 읽기 길로 대신 줌 — 셈 규칙(미체크 제외 · 지각 = 출석 · 미납 = 남은 금액 합 · 원천 없으면 null)만 확인. 걸리면 종료 1.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const pick = (file, names) => { const s = fs.readFileSync(path.join(R, file), 'utf8').split('\n'); return names.map((nm) => { const i = s.findIndex((l) => l.startsWith('  ' + nm + '(')); if (i < 0) { console.log('✗ ' + file + ' 에 ' + nm + ' 없음'); process.exit(1); } let j = i + 1; while (j < s.length && /^ {4}/.test(s[j])) j++; return s.slice(i, j).join('\n'); }).join('\n'); };
const SB = pick('tools/menus/students/stu-block.js', ['stuKpiRow', 'stuKpiMon', 'stuKpiYm', 'stuKpiAtt', 'stuKpiTask', 'stuKpiExam', 'stuKpiBill', 'stuN', 'stuLS']);
const BL = pick('tools/bill-lib.js', ['billStView', 'billAll', 'billLeft']);
const LS = {}; global.localStorage = { getItem: (k) => (k in LS ? LS[k] : null) };
const C = eval('(class{ today(){return "2026-12-14"} rowKey(r){return r.nid} stuData(){return [{nid:"s1",name:"홍지민",enr:[["중2 수학 A반"]]},{nid:"s2",name:"빈학생",enr:[]}]} stuCls(r){return r.enr.map((e)=>e[0])} lcBrIs(b){return (c)=>!b||c!=="타관반"}\n' +
  'stuAttOf(){return this.A} stuTaskOf(){return this.T}\n' + SB + '\n' + BL + '})');
const o = new C(); let bad = 0, n = 0; const eq = (nm, got, want) => { n++; const g = JSON.stringify(got); if (g !== JSON.stringify(want)) { bad++; console.log('✗ ' + nm + ' → ' + g + ' (기대 ' + JSON.stringify(want) + ')'); } };
// ① 출결: 12월 출석 2 · 지각 1 · 결석 1 · 미체크 1, 11월 결석 1(이번 달 아님), 타관반 결석(관 거름)
o.A = [['2026.12.01', '출석'], ['2026.12.02', '출석'], ['2026.12.03', '지각'], ['2026.12.04', '결석'], ['2026.12.05', ''], ['2026.11.30', '결석']].map((x, i) => ({ date: x[0], att: x[1], k0: x[0] + '|중2 수학 A반|홍지민' }))
  .concat([{ date: '2026.12.06', att: '결석', k0: '2026.12.06|타관반|홍지민' }]);
eq('출결 전체 관', o.stuKpiAtt('s1', ''), { now: '60%', sub: '결석 2 · 지각 1', v: 60 });
eq('출결 관 거름', o.stuKpiAtt('s1', '본관'), { now: '75%', sub: '결석 1 · 지각 1', v: 75 });
o.A = []; eq('출결 없음', o.stuKpiAtt('s1', ''), null); eq('없는 학생', o.stuKpiAtt('zz', ''), null);
// ② 과제: 이번 달 마감(오늘까지) 3건 중 제출 · 지각 2건. 12/20 마감(아직)과 11월 마감은 셈에서 뺌
o.T = [['t1', '2026-12-03'], ['t2', '2026-12-10'], ['t3', '2026-12-12'], ['t4', '2026-12-20'], ['t5', '2026-11-28']].map((x) => ({ nid: x[0], '마감일': x[1], '클래스': '중2 수학 A반' }));
LS['hada-v3-task-sub'] = JSON.stringify([{ tid: 't1', stu: '홍지민', st: '제출' }, { tid: 't2', stu: '홍지민', st: '지각' }, { tid: 't3', stu: '홍지민', st: '미제출' }, { tid: 't1', stu: '다른학생', st: '미제출' }]);
eq('과제', o.stuKpiTask('s1', ''), { now: '2 / 3', sub: '67%', v: 67, n: 2, m: 3 });
o.T = []; eq('과제 없음', o.stuKpiTask('s1', ''), null);
// ③ 시험: 가장 나중 회차(2026학년도 2회차) 과목 평균 (3 + 2 + 2) / 3 = 2.3
LS['hada-v3-exgrade'] = JSON.stringify({ 's1|2026|1|문학': '2', 's1|2026|2|문학': '3', 's1|2026|2|영어1': '2', 's1|2026|2|공통수학': '2', 's2|2026|1|문학': '1' });
eq('시험', o.stuKpiExam('s1'), { now: '2.3등급', sub: '2026학년도 2회차', v: 2.3 });
eq('시험 없음', o.stuKpiExam('s2'), { now: '1등급', sub: '2026학년도 1회차', v: 1 }); LS['hada-v3-exgrade'] = '{}'; eq('시험 원천 비어 있음', o.stuKpiExam('s1'), null);
// ④ 청구: 미납 남은 금액 합(부분 납부 포함) · 완납 · 취소는 뺌 · 이번 달 상태 글
const bl = (id, mon, st, amt, got) => ({ id, name: '홍지민', cls: '중2 수학 A반', mon, st, amt, got });
LS['hada-v3-bill'] = JSON.stringify({ v: 1, L: [bl('a', '2026.12', '확정', 200000, 50000), bl('b', '2026.11', '확정', 180000, 0), bl('c', '2026.10', '완납', 180000, 180000), bl('d', '2026.09', '취소', 180000, 0)] });
eq('청구 미납', o.stuKpiBill('s1', ''), { now: '330,000원', sub: '이번 달 부분 납부', v: 330000 });
LS['hada-v3-bill'] = JSON.stringify({ v: 1, L: [bl('a', '2026.12', '완납', 200000, 200000)] }); eq('청구 완납', o.stuKpiBill('s1', ''), { now: '0원', sub: '이번 달 완납', v: 0 });
LS['hada-v3-bill'] = JSON.stringify({ v: 1, L: [bl('a', '2026.11', '확정', 100000, 0)] }); eq('이번 달 청구 없음', o.stuKpiBill('s1', ''), { now: '100,000원', sub: '이번 달 청구 없음', v: 100000 });
LS['hada-v3-bill'] = 'null'; eq('청구 없음', o.stuKpiBill('s1', ''), null);
console.log(bad ? '✗ ' + bad + '건 틀림(' + n + '건 중)' : '✓ 학생 요약 숫자 ' + n + '건 맞음'); process.exit(bad ? 1 : 0);
