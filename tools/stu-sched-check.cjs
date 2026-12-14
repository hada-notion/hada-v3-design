// 학생 일정 합침 함수 검사(대표 261214): stu-block.js의 stuSchedWeek(+ stuSchedD10 · stuN · stuLS)를 떼어 예시 데이터로 돌림.
//   원천(시간표 lsRows · 출결 · 상담 · 보강 저장 · 학사일정)은 가짜 읽기 길로 대신 줌 — 합치는 규칙(종류 · 날짜 · 시간순 · 예외 state · 없으면 빠짐)만 확인. 걸리면 종료 1.
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const pick = (file, names) => { const s = fs.readFileSync(path.join(R, file), 'utf8').split('\n'); return names.map((nm) => { const i = s.findIndex((l) => l.startsWith('  ' + nm + '(')); if (i < 0) { console.log('✗ ' + file + ' 에 ' + nm + ' 없음'); process.exit(1); } let j = i + 1; while (j < s.length && (/^ {4}/.test(s[j]) || /^ {2}\}\s*$/.test(s[j]))) { j++; if (/^ {2}\}\s*$/.test(s[j - 1])) break; } return s.slice(i, j).join('\n'); }).join('\n'); };
const SB = pick('tools/menus/students/stu-block.js', ['stuSchedD10', 'stuSchedWeek', 'stuN', 'stuLS']);
const LS = {}; global.localStorage = { getItem: (k) => (k in LS ? LS[k] : null) };
const C = eval('(class{ rowKey(r){return r.nid} stuData(){return this.S} stuAttOf(){return this.A} recL(){return this.RC} recIsC(x){return x.kind==="상담"} slL(){return this.SC}\n' +
  'lsRows(pred,d0,d1){ const T=new Date(); const a=new Date(T.getFullYear(),T.getMonth(),T.getDate()+d0), out=[]; for(let i=0;i<=d1-d0;i++){ if(d0+i<-60||d0+i>120) continue; const d=new Date(a.getFullYear(),a.getMonth(),a.getDate()+i), s=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); this.TT.filter((x)=>x.dw===d.getDay()).forEach((x)=>{ const o={name:x.name,sb:x.name,d:s,tm:x.tm,who:x.who,skip:!!(x.skipOn||[]).includes(s)}; if(pred(o)) out.push(o); }); } return out; }\n' + SB + '})');
const o = new C(); let bad = 0, n = 0; const eq = (nm, got, want) => { n++; const g = JSON.stringify(got); if (g !== JSON.stringify(want)) { bad++; console.log('✗ ' + nm + ' → ' + g + ' (기대 ' + JSON.stringify(want) + ')'); } };
// 기준 주 = 2026-12-14(월) ~ 12-20(일). 시간표 시험 셈은 오늘과 무관하게 날짜로만 보도록 주 시작 = 오늘 + 0 으로 맞춤
const pd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), T = new Date(), W = (i) => pd(new Date(T.getFullYear(), T.getMonth(), T.getDate() + i)), A0 = W(0), dot = (s) => s.replace(/-/g, '.');
o.S = [{ nid: 's1', name: '홍지민', school: '하다중학교', grade: '중2', enr: [['중2 수학 A반', '2026-03-02', ''], ['중2 영어 B반', '2026-03-02', '']] }, { nid: 's2', name: '빈학생', school: '', grade: '', enr: [] }];
o.TT = [{ dw: T.getDay(), name: '중2 수학 A반', tm: '16:00–17:30', who: '김선생' }, { dw: T.getDay(), name: '중2 영어 B반', tm: '14:00–15:00', who: '박선생' }, { dw: new Date(T.getFullYear(), T.getMonth(), T.getDate() + 2).getDay(), name: '중2 수학 A반', tm: '16:00–17:30', who: '김선생', skipOn: [W(2)] }];
o.A = [{ date: dot(A0), att: '결석', k0: dot(A0) + '|중2 수학 A반|홍지민' }, { date: dot(W(1)), att: '출석', k0: dot(W(1)) + '|중2 수학 A반|홍지민' }];
o.RC = [{ kind: '상담', st: '예정', at: W(1) + 'T10:30', step: '학부모 상담', by: '강하다', stu: ['홍지민'] }, { kind: '상담', st: '취소', at: W(1) + 'T11:00', by: '강하다', stu: ['홍지민'] }, { kind: '상담', st: '완료', at: W(30) + 'T11:00', by: '강하다', stu: ['홍지민'] }, { kind: '상담', st: '예정', at: W(1) + 'T09:00', by: '강하다', stu: ['다른학생'] }];
LS['hada-v3-screen-att'] = JSON.stringify({ s: { mk: { [dot(A0) + '|중2 수학 A반|홍지민']: { s: 'plan', when: pd(new Date(T.getFullYear(), T.getMonth(), T.getDate() + 3)).slice(5, 7).replace(/^0/, '') + '월 ' + Number(W(3).slice(8)) + '일 (수) 17:00' }, [dot(W(-9)) + '|중2 영어 B반|홍지민']: { s: 'skip' } } } });
o.SC = [{ name: '하다중학교', events: [{ kind: '시험', name: '2학기 기말고사', on: W(2), end: W(4), grade: '1~3학년' }, { kind: '시험', name: '고등만 시험', on: W(2), end: W(2), grade: '3학년' }, { kind: '방학', name: '겨울방학', on: W(1), end: W(60) }] }, { name: '다른학교', events: [{ kind: '시험', name: '남의 시험', on: W(1), end: W(1) }] }];
let L = o.stuSchedWeek('s1', A0);
const S = (x) => x.date.slice(8) + ' ' + x.time + ' ' + x.kind + ' ' + x.title + ' ' + x.state, d2 = (i) => W(i).slice(8);
eq('종류별 한 목록 · 날짜 → 시간순', L.map(S), [d2(0) + ' 14:00 수업 중2 영어 B반 ', d2(0) + ' 16:00 수업 중2 수학 A반 보강', d2(1) + ' 10:30 상담 학부모 상담 예정', d2(2) + '  시험 2학기 기말고사 ', d2(3) + '  시험 2학기 기말고사 ', d2(3) + ' 17:00 보강 중2 수학 A반 보강 예정', d2(4) + '  시험 2학기 기말고사 ']);
eq('학년 거름 · 방학 · 남의 학교 뺌', L.some((x) => /고등만|겨울방학|남의/.test(x.title)), false);
eq('휴강 뺌(수 요일 수업 없음)', L.filter((x) => x.date === W(2) && x.kind === '수업').length, 0);
eq('담당 · 꼴', L[0], { date: W(0), time: '14:00', kind: '수업', title: '중2 영어 B반', staff: '박선생', state: '' });
eq('다른 주(상담 한 달 뒤)는 이 주에 없음', L.some((x) => x.date === W(30)), false);
eq('빈 주 · 없는 학생', [o.stuSchedWeek('s1', W(300)), o.stuSchedWeek('zz', A0), o.stuSchedWeek('s2', A0)], [[], [], []]);
eq('날짜 점 꼴 주 시작', o.stuSchedWeek('s1', dot(A0)).length, L.length);
o.TT = []; o.A = []; o.RC = []; LS['hada-v3-screen-att'] = '{}'; o.SC = [];
eq('원천 모두 없으면 []', o.stuSchedWeek('s1', A0), []);
console.log(bad ? '✗ ' + bad + '건 틀림(' + n + '건 중)' : '✓ 학생 일정 합침 ' + n + '건 맞음'); process.exit(bad ? 1 : 0);
