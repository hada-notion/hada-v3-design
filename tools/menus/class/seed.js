// @order 60
// 클래스 · 시간표 예시 — 클래스 이름을 여기서 만든다. 담당은 직원(30)에서 고름. 개강일은 X.sd0(정규반) · X.sdS(특강)로 뒤 단계(등록 · 일정)에 넘김.
// 9개: 운영 중 6(1:1 · 같은 시간 두 반 · 정원 초과 · 빈자리 많은 반 포함) · 개강 예정 2 · 종강 1. 시간표: 적용 중 · 예정 · 종료가 섞이고 같은 강의실 겹침 1건(1:1 ↔ 중2 수학 A반).
X.sd0 = mon1(-9); X.sdS = nextDow(1, 14); X.sdN = nextDow(1, 21);   /* 정규반 = 아홉 달 전 1일 개강, 특강 = 2주 뒤 첫 월요일, 초등 회화 = 3주 뒤 첫 월요일 */
X.eddOld = (function () { var t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate() - 10); })();   /* 종강한 반의 종강일(날짜 값) */
var sd0 = X.sd0, sdS = X.sdS, sdN = X.sdN;
// [이름, 과목, 학년, 담당, 정원, 수강료, 개강일, 종강일]
var cls = [
  ['중2 수학 A반', '공통수학', '중2', '양가윤', 8, 320000, sd0],
  ['중1 영어 B반', '영어1', '중1', '박도현', 3, 280000, sd0],   /* 정원 3 — 재원이 넘음(정원 초과 표시) */
  ['중3 영어 C반', '영어1', '중3', '박도현', 6, 300000, sd0],
  ['중3 수학 심화반', '공통수학', '중3', '양가윤', 6, 350000, mon1(-3)],
  ['중1 국어 독해반', '문학', '중1', '김미소', 8, 260000, mon1(-6)],   /* 중1 영어 B반과 같은 시간(다른 강의실) */
  ['고1 수학 1:1반', '공통수학', '고1', '이하늘', 1, 480000, mon1(-2)],   /* 1:1 — 정원 1, 꽉 참 */
  ['겨울방학 수학 특강', '공통수학', '중2', '양가윤', 10, 240000, sdS],
  ['초6 영어 회화반', '영어1', '초6', '', 8, 220000, sdN],   /* 담당 미정(개강 전) */
  ['중3 과학 종강반', '물리', '중3', '강하다', 6, 300000, mon1(-9), X.eddOld]
];
scr('clsstd', { add: cls.map(function (c, i) { return { nid: c[0], colorN: ['파랑', '초록', '주황', '보라', '노랑', '빨강', '갈색', '분홍'][i % 8], seaN: ({ '중3 수학 심화반': '이번 학기', '고1 수학 1:1반': '이번 학기', '겨울방학 수학 특강': '겨울 특강' })[c[0]] || '', br: ({ '중3 영어 C반': '2관', '중3 수학 심화반': '2관', '초6 영어 회화반': '2관' })[c[0]] || '본관',   /* 관 = 기본틀 관 목록 이름(hadaBranch · 약칭) — lcBrOf가 관 현황 이름으로 풂 */ name: NM('클래스', c[0], 1), subj: c[1], grade: c[2], tch: c[3] ? NM('직원', c[3]) : '', cap: c[4], fee: c[5], sd: dot(c[6]), edd: c[7] ? dot(c[7]) : '' }; }) });
var clsNames = {}; cls.forEach(function (c) { clsNames[c[0]] = c[0]; });
LS.setItem('hada-v3-cls', JSON.stringify(clsNames));
var RM = [['1강의실', 10, '2층', '파랑'], ['2강의실', 8, '2층', '초록'], ['3강의실', 8, '3층', '주황'], ['세미나실', 6, '3층', '보라'], ['온라인', 0, '', '분홍']];   /* 강의실 5개 — 시간표 줄이 이 방을 고름(rid) */
scr('roomstd', { add: RM.map(function (a, i) { return { nid: 'demo-room-' + (i + 1), name: a[0], status: '사용 중', c0: a[1] ? String(a[1]) : '', c1: a[2], c2: a[3] }; }) });
LS.setItem('hada-v3-room', JSON.stringify(RM.map(function (a, i) { return { id: 'demo-room-' + (i + 1), name: a[0], cap: a[1], on: true, color: a[3], floor: a[2] }; })));
var RID = {}; RM.forEach(function (a, i) { RID[a[0]] = 'demo-room-' + (i + 1); });
var tt = [], tk = 0;
var SEA = { '겨울방학 수학 특강': 'demo-season-3', '초6 영어 회화반': 'demo-season-3', '중3 과학 종강반': 'demo-season-2' };   /* 시간표 줄의 시즌 — 나머지는 지금 운영 중인 학기 */
var TCH = {}; cls.forEach(function (c) { TCH[c[0]] = c[3] ? NM('직원', c[3]) : ''; });   /* 시간표 줄의 강사(서버 timetables.staff_id) = 그 반 담당 — 담당 미정인 반은 빈칸. 예시 줄에 값이 없어 시간표 '강사' 칸이 모두 비던 것(대표 261221 Q39) */
var slot = function (c, days, s, e, room, from, to) { days.split('').forEach(function (d) { tk++; tt.push({ k: 'demo-tt-' + tk, cls: NM('클래스', c), season: SEA[c] || 'demo-season-1', day: d, s: s, e: e, room: room, rid: RID[room] || '', tch: TCH[c] || '', from: ymd(from), to: to ? ymd(to) : '' }); }); };
slot('중2 수학 A반', '월수금', '16:00', '17:30', '2강의실', sd0);
slot('중1 영어 B반', '화목', '17:00', '18:30', '3강의실', sd0);
slot('중1 국어 독해반', '화목', '17:00', '18:30', '세미나실', mon1(-6));
slot('중3 영어 C반', '화목', '19:00', '20:30', '3강의실', sd0);
slot('중3 수학 심화반', '월수', '19:00', '20:30', '2강의실', mon1(-3));
slot('고1 수학 1:1반', '월', '16:30', '17:30', '2강의실', mon1(-2));   /* 중2 수학 A반(월 16:00–17:30, 2강의실)과 겹침 — 겹침 경고 예시 */
slot('고1 수학 1:1반', '토', '10:00', '11:00', '세미나실', mon1(-2));
slot('겨울방학 수학 특강', '월화수목금', '10:00', '12:00', '1강의실', sdS);
slot('초6 영어 회화반', '월수', '16:00', '17:00', '1강의실', sdN);
slot('중3 과학 종강반', '화목', '15:00', '16:30', '1강의실', mon1(-9), X.eddOld);
LS.setItem('hada-v3-tt', JSON.stringify({ v: 1, L: tt }));
