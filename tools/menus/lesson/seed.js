// @order 80
// 수업 메뉴 예시 — 학습기록(나간 단원 · 학부모에게 보임) · 과제 · 테스트 · 루틴. 학생(40) · 클래스(60) · 등록(70)의 이름을 이름 표에서 고름(새 이름 없음).
//   수업 회차(수업 표)는 시간표(60) × 등록(70)으로 화면이 그린다 · 출결 줄과 보강 줄은 아직 화면 안의 예시 글(std/att-rows.js)이 그린다 — 출결을 이 조각에서 쓰려면 그 글이 등록에서 줄을 만들어야 함(총괄 보고).
//   교재 이름은 라이브러리(50) 조각이 X.books = { 클래스 이름: ['교재', ...] } 로 두면 그것을 읽고, 없으면 비워 둠(새 이름을 짓지 않음).
var books = X.books || {}, bk = function (c, i) { return (books[c] || [])[i || 0] || ''; };
var row = function (id, a) { var o = { nid: id, name: a[0], status: a[1] }; for (var i = 2; i < a.length; i++) o['c' + (i - 2)] = a[i]; return o; };

// ① 학습기록: [제목, 기간(이번 주 · 지난 기록), 학생, 수업(클래스), 날짜, 교재, 나간 단원, 과제, 평가, 학부모에게 보임, 내용]
// 기록 날짜 = 그 클래스 수업이 있는 날(시간표 hada-v3-tt 요일) — off에서 거꾸로 가장 가까운 수업 날(수업 없는 날 기록이 생기지 않게, 261213 교차 검수 ⑤)
var TTL = []; try { TTL = ((JSON.parse(LS.getItem('hada-v3-tt') || 'null') || {}).L) || []; } catch (e) { TTL = []; }
var onDay = function (cls, off) { var DK = '일월화수목금토', ds = TTL.filter(function (x) { return x.cls === NM('클래스', cls); }).map(function (x) { return x.day; }); if (!ds.length) return off; for (var o = off; o > off - 7; o--) { if (ds.indexOf(DK[day(o).getDay()]) >= 0) return o; } return off; };
var sl = function (st, stu, cls, off, unit, hw, ev, pub, body) { off = onDay(cls, off); return [NM('클래스', cls) + ' ' + Dd(off).slice(5), st, NM('학생', stu), NM('클래스', cls), D(off), bk(cls), unit, hw, ev, pub, body, X.enrIdOf(stu, cls)]; };
var slog = [
  sl('이번 주', '홍지민', '중2 수학 A반', 0, '3단원 일차함수', '제출', '잘함', '예', '그래프 그리기를 정확히 해요. 기울기 부호만 한 번 더 확인하면 좋아요.'),
  sl('이번 주', '김서연', '중2 수학 A반', 0, '3단원 일차함수', '제출', '보통', '예', '식을 세우는 데 시간이 걸렸어요. 숙제로 연습 문제를 더 풀어 오기로 했어요.'),
  sl('이번 주', '이도윤', '중2 수학 A반', 0, '3단원 일차함수', '미제출', '노력 필요', '아니오', '숙제를 못 해 와서 수업 중에 같이 풀었어요. 다음 시간에 확인해요.'),
  sl('이번 주', '정예린', '중1 영어 B반', -1, 'Day 17', '제출', '잘함', '예', '오늘 단어로 문장을 또렷하게 잘 만들어요.'),
  sl('이번 주', '박하은', '중1 영어 B반', -1, 'Day 17', '미제출', '보통', '아니오', '단어 시험은 18/20. 숙제는 다음 시간까지.'),
  sl('이번 주', '최준우', '중3 수학 심화반', -2, '2단원 근의 공식', '제출', '잘함', '아니오', '판별식 활용 문제를 스스로 정리했어요(내부 메모).'),
  sl('지난 기록', '강다은', '중3 영어 C반', -8, '3단원 관계대명사', '제출', '보통', '예', '관계대명사로 문장 잇기는 안정적이에요. 긴 문장 해석을 더 연습해요.'),
  sl('지난 기록', '신유나', '중3 수학 심화반', -9, '1단원 이차방정식', '제출', '잘함', '예', '인수분해 풀이가 빨라졌어요.'),
  sl('지난 기록', '윤서진', '중2 수학 A반', -12, '2단원 연립방정식', '제출', '보통', '아니오', '계산 실수가 잦아 검산 습관을 안내했어요.'),
  sl('지난 기록', '최민호', '중1 영어 B반', -14, 'Day 15', '미제출', '노력 필요', '아니오', '결석 후 첫 수업이라 앞 내용을 다시 설명했어요.')
];
scr('slogstd', { add: slog.map(function (a, i) { var o = row('demo-sl-' + (i + 1), a); o.enrId = a[11]; delete o.c11; return o; }) });   /* 줄의 수강id(판 90 진도목록 '수강id') = 표 칸이 아니라 줄 값 enrId */

// 명단 = 등록 저장(클래스 조각 70이 만든 hada-v3-enr)에서 오늘 수강 중인 학생 — 학생별 제출 · 점수 줄이 이 명단으로 만들어짐
var enrLx = {}; try { enrLx = (JSON.parse(LS.getItem('hada-v3-enr') || '{}') || {}).lx || {}; } catch (e) { enrLx = {}; } var enrBx = enrLx.bx || [], enrPz = enrLx.pause || {};
// 휴원 = 수강 줄의 휴원 기간 안(lx.pause[줄 열쇠], 휴원 끝 당일까지 휴원 — 학생 세션 판정과 같게, 261213). 수강 줄 '보류'는 서버 · 학생 7상태에 없어 보지 않음
var paused = function (e) { return (enrPz[e.k0] || enrPz[e.nid] || []).some(function (p) { return p && p.from && p.from <= D(0) && (!p.to || p.to >= D(0)); }); };
var roster = function (cls) { var out = []; enrBx.forEach(function (e) { var f = e.f || {}; if (f['클래스'] === NM('클래스', cls) && f['수강 시작일'] && f['수강 시작일'] <= D(0) && (!f['퇴원일'] || f['퇴원일'] >= D(0)) && !paused(e) && String(f['학생']).indexOf('\u2063') < 0 && out.indexOf(f['학생']) < 0) out.push(f['학생']); }); return out; };

// ② 과제: [제목, 단계, 클래스, 교재, 범위, 출제일, 마감일, 제출] — 제출 칸은 아래 학생별 제출 줄에서 센 값
var tk = function (t, st, cls, rng, from, to) { return [t, st, NM('클래스', cls), bk(cls), rng, D(from), D(to), '']; };
var task = [
  tk('일차함수 연습 문제', '진행 중', '중2 수학 A반', '3단원 1~12번', -2, 3),
  tk('단어 문장 쓰기', '진행 중', '중1 영어 B반', 'Day 16~17 워크북', -1, 4),
  tk('이차방정식 응용', '진행 중', '중3 수학 심화반', '2단원 심화', -1, 2),
  tk('독해 지문 요약', '채점 대기', '중3 영어 C반', '독해 3 지문 2~3', -6, -1),
  tk('연립방정식 단원 점검', '채점 대기', '중2 수학 A반', '2단원 점검 문제', -7, -2),
  tk('비교급 정리 노트', '완료', '중1 영어 B반', '4과 정리', -16, -10),
  tk('이차방정식 개념 확인', '완료', '중3 수학 심화반', '1단원 확인', -20, -14)
];
// 지각 = 마감이 지난 과제만, 제출일 = 마감 다음 날(마감 전 지각이 생기지 않게, 261213 교차 검수 ⑥)
// 학생별 제출 줄 hada-v3-task-sub = [{ tid, stu, day, st }]: 진행 중 = 앞 절반 제출 · 한 명 지각 · 나머지 미제출 / 채점 대기 · 완료 = 모두 제출(한 명 지각)
var subs = [];
task.forEach(function (a, i) { var who = roster(a[2] === NM('클래스', '중2 수학 A반') ? '중2 수학 A반' : a[2] === NM('클래스', '중1 영어 B반') ? '중1 영어 B반' : a[2] === NM('클래스', '중3 수학 심화반') ? '중3 수학 심화반' : '중3 영어 C반'), n = 0, half = Math.ceil(who.length / 2);
  who.forEach(function (stu, j) { var late = j === 1 && who.length > 2 && a[6] < D(0), miss = a[1] === '진행 중' && j >= half; if (!miss) n++; subs.push({ tid: 'demo-tk-' + (i + 1), stu: NM('학생', stu), day: miss ? '' : late ? (function () { var x = new Date(a[6] + 'T00:00:00'); x.setDate(x.getDate() + 1); return ymd(x) > D(0) ? D(0) : ymd(x); })() : a[6] > D(0) ? D(0) : a[6], st: miss ? '미제출' : late ? '일부 제출' : '제출' }); });
  a[7] = n + '/' + who.length; });
LS.setItem('hada-v3-task-sub', JSON.stringify(subs));
scr('taskstd', { add: task.map(function (a, i) { return row('demo-tk-' + (i + 1), a); }) });

// ③ 테스트(학원 테스트): [이름, 단계, 종류, 과목, 영역, 날짜, 대상 클래스, 응시, 평균] — 학교 시험성적(학교 메뉴)과 별개. 응시 · 평균은 학생별 점수 줄에서 센 값
var ex = function (t, st, kind, subj, off, cls) { return [t, st, kind, subj, '', D(off), NM('클래스', cls), '', '']; };
var exam = [
  ex('일차함수 단원평가', '예정', '단원', '공통수학', 5, '중2 수학 A반'),
  ex('현재완료 쪽지시험', '예정', '일일', '영어1', 2, '중1 영어 B반'),
  ex('이차방정식 단원평가', '채점 중', '단원', '공통수학', -2, '중3 수학 심화반'),
  ex('독해 모의 점검', '완료', '월간', '영어1', -9, '중3 영어 C반'),
  ex('연립방정식 단원평가', '완료', '단원', '공통수학', -13, '중2 수학 A반')
];
// 학생별 점수 줄 hada-v3-exam-score = [{ eid, stu, score, res }]: 채점 중 = 일부만 입력 · 완료 = 모두(한 명 결시) · 예정 = 없음. 통과 ≥ 70
var scs = [], clsOf = { 'demo-ex-3': '중3 수학 심화반', 'demo-ex-4': '중3 영어 C반', 'demo-ex-5': '중2 수학 A반' };
exam.forEach(function (a, i) { var id = 'demo-ex-' + (i + 1), c = clsOf[id]; if (!c) return; var who = roster(c), part = a[1] === '채점 중' ? Math.max(1, who.length - 1) : who.length, sum = 0, n = 0;
  who.slice(0, part).forEach(function (stu, j) { if (a[1] === '완료' && j === 2 && who.length > 3) { scs.push({ eid: id, stu: NM('학생', stu), score: null, res: '결시' }); return; } var sc = 58 + ((i * 17 + j * 13) % 40); sum += sc; n++; scs.push({ eid: id, stu: NM('학생', stu), score: sc, res: sc >= 70 ? '통과' : '재시험' }); });
  a[7] = n + '/' + who.length; a[8] = n ? String(Math.round(sum / n)) : ''; });
LS.setItem('hada-v3-exam-score', JSON.stringify(scs));
scr('examstd', { add: exam.map(function (a, i) { return row('demo-ex-' + (i + 1), a); }) });

// ④ 루틴: 클래스 아래 루틴 + 학생 체크(날짜는 오늘 기준)
var ck = function (stu, off) { return { stu: NM('학생', stu), day: D(off) }; };
LS.setItem('hada-v3-routine', JSON.stringify([
  { id: 'r1', cls: NM('클래스', '중2 수학 A반'), name: '오답 노트 3문제', ord: 1, note: '수업 시작 전', paused: false, checks: [ck('홍지민', -1), ck('김서연', -1), ck('홍지민', -3), ck('윤서진', -2)] },
  { id: 'r2', cls: NM('클래스', '중2 수학 A반'), name: '개념 정리 한 쪽', ord: 2, note: '', paused: false, checks: [ck('홍지민', -1)] },
  { id: 'r3', cls: NM('클래스', '중1 영어 B반'), name: '단어 20개 외우기', ord: 1, note: '단어 시험 전', paused: false, checks: [ck('이도윤', -2), ck('박하은', -2), ck('이도윤', 0), ck('정예린', -1)] },
  { id: 'r4', cls: NM('클래스', '중1 영어 B반'), name: '본문 소리 내어 읽기', ord: 2, note: '방학 동안 쉼', paused: true, checks: [] },
  { id: 'r5', cls: NM('클래스', '중3 영어 C반'), name: '듣기 한 회', ord: 1, note: '', paused: false, checks: [ck('최준우', -1), ck('강다은', -2)] },
  { id: 'r6', cls: NM('클래스', '중3 수학 심화반'), name: '심화 문제 1개', ord: 1, note: '', paused: false, checks: [ck('신유나', -1), ck('최준우', -3)] }
]));
X.slogRows = slog.length;

// ⑤ 보강: 보강 필요 줄 = 출결 표에서 '결석'인 줄(출결 줄 생성이 명단 두 번째 학생을 결석으로 둠 + 아래 고친 값 하나).
//   열쇠 = 날짜|수업|학생(출결 줄 열쇠). 날짜 = off에서 거꾸로 가장 가까운 그 반 수업 날(onDay — '어제'가 수업 없는 날이면 열쇠가 출결 줄과 안 맞아 배정 예가 안 붙던 것). 보강 상태 = 배정 전(오늘 A반 · 어제 국어 반) · 배정됨(어제 B반 박하은, 정규 수업에 함께) · 완료(어제 C반 최준우, 보강 안 함).
var AK = function (off, c, s) { return Dd(onDay(c, off)) + '|' + NM('클래스', c) + '|' + NM('학생', s); };
var ed = {}; ed[AK(-1, '중3 영어 C반', '최준우')] = { att: '결석', memo: '가족 여행' }; ed[AK(-1, '중1 영어 B반', '박하은')] = { att: '결석', memo: '감기' };   /* 배정됨 예(아래 mkx)가 붙을 결석 줄 */
scr('attck', { ed: ed });
var mkx = {}; mkx[AK(-1, '중1 영어 B반', '박하은')] = { s: 'plan', when: '12월 15일 (화) 17:00', what: '중1 영어 B반 정규 수업에 함께', reg: { b: 3, day: 6 }, n: NM('학생', '박하은'), g: '중1', note: '중1 영어 B반 결석분' };
mkx[AK(-1, '중3 영어 C반', '최준우')] = { s: 'skip', why: '개인 사정으로 보강 안 함' };
LS.setItem('hada-v3-screen-att', JSON.stringify({ v: 2, s: { mk: mkx } }));
