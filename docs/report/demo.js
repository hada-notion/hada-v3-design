// 학부모 화면 예시 데이터(?demo=1) — 서버 academy-guardian과 같은 응답 꼴(academy-management-v3 0fee403 + 판 37: report 없이 열면 가장 최근 줄).
// 예시 학생 · 예시 반만. 실제 학원 · 학생 이름 없음. 서버 값 꼴 원본 = docs/화면-창구-연결.md 5장 보고서 · 20261210040000_academy_reports.sql
(function () {
  var n = 0;
  function id() { n++; return '00000000-0000-4000-8000-' + ('000000000000' + n.toString(16)).slice(-12); }
  var A = '중2 수학 A반', B = '중2 영어 클리닉', S = '윤서아';
  var BOOK = '쎈 중등 수학 2-2', BOOK0 = '개념원리 중학 수학 2-1';
  function pad(x) { return (x < 10 ? '0' : '') + x; }
  function ds(y, m, d) { return y + '-' + pad(m) + '-' + pad(d); }
  function add(s, k) { var p = s.split('-'), t = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + k)); return t.toISOString().slice(0, 10); }
  function sent(day, hm) { return day + 'T' + hm + ':00+09:00'; }
  var R = [];
  var units = ['2-3. 닮음의 응용', '2-4. 평행선과 선분의 길이의 비', '2-5. 닮음의 활용'];
  // 일일 — 수학 A반(10월 · 11월 첫 주). 10.9 한글날 쉼 → 10.10 보강, 10.16 지각, 11.6 지각 · 과제 미제출
  var days = [[10, 2], [10, 5], [10, 7], [10, 10, 'mk'], [10, 12], [10, 14], [10, 16, 'late'], [10, 19], [10, 21], [10, 23], [10, 26], [10, 28], [10, 30], [11, 2], [11, 4, 'test'], [11, 6, 'late', 'miss']];
  var page = 40;
  days.forEach(function (d, i) {
    var day = ds(2026, d[0], d[1]), late = d.indexOf('late') > 0, mk = d[2] === 'mk', test = d.indexOf('test') > 0, miss = d.indexOf('miss') > 0;
    var from = page; page += 6;
    var sm = {
      출석률: 100, 출석: '1/1', 결과: late ? '지각' : mk ? '출석(보강)' : '출석',
      한마디: i % 3 === 2 ? '비 문제에서 닮음비를 바로 떠올리기 시작했어요. 서술형 풀이 쓰는 연습을 더 해 볼게요.' : (late ? '버스가 늦었다고 해요. 수업은 끝까지 잘 따라왔어요.' : null),
      학습준비: [{ kind: '과제', title: BOOK, name: BOOK + ' ' + (from - 6) + '-' + (from - 1) + '쪽', state: miss ? '미제출' : '제출' }].concat(d[0] === 11 && d[1] === 4 ? [{ kind: '과제', when: '다음', title: BOOK, name: BOOK + ' ' + (from + 6) + '-' + (from + 11) + '쪽', due: '2026-11-06' }, { kind: '과제', when: '다음', name: '서술형 풀이 노트 정리 — 닮음의 활용 대표 문제 10개를 풀이 과정까지 꼼꼼히 써 오기', due: '2026-11-09' }, { kind: '과제', when: '다음', name: '단어장 암기' }] : []).concat(d[0] === 11 ? [{ kind: '루틴', name: '오답 노트 정리', done: !miss }, { kind: '루틴', name: '단어 20개', done: true }] : []),
      학습기록: [{ title: d[0] === 10 && i < 3 ? BOOK0 : BOOK, range: from + '-' + (from + 5) + '쪽', body: d[0] === 11 && d[1] === 4 ? '평행선 사이의 선분의 길이의 비를 "비례식 세우기 → 계산" 순서로 풀었어요.\n\n- 기본 유형 6문제 모두 정답\n- 서술형 1문제는 풀이를 한 줄 더 쓰기' : undefined, content: d[0] === 10 && i < 3 ? ['3-2. 일차함수의 그래프', '3-3. 일차함수의 활용', '3-3. 일차함수의 활용'][i] : units[d[0] === 11 ? 1 : (i < 7 ? 0 : 1)] }],
      학습결과: test ? [{ title: BOOK, name: '2-4 단원 확인 테스트', score: 90, avg: 84, comment: '서술형 한 문제만 풀이가 짧았어요.' }] : [],
      숨김: []
    };
    R.push({ id: id(), cycle: '일일', from: day, to: day, class: A, summary: sm, memo: null, class_memo: null, sent_at: sent(day, '19:12') });
  });
  // 주간 — 수학 A반
  [['2026-10-05', 100, '3/3', 100, '3/3', 33], ['2026-10-12', 100, '3/3', 100, '3/3', 40], ['2026-10-19', 100, '3/3', 100, '3/3', 40], ['2026-10-26', 100, '3/3', 100, '3/3', 47], ['2026-11-02', 100, '3/3', 67, '2/3', 53]].forEach(function (w, i) {
    var to = add(w[0], 6), recs = [], tests = [];
    R.filter(function (r) { return r.cycle === '일일' && r.from >= w[0] && r.from <= to; }).forEach(function (r) {
      r.summary.학습기록.forEach(function (x) { recs.push({ date: r.from, title: x.title, range: x.range, content: x.content }); });
      r.summary.학습결과.forEach(function (x) { tests.push({ name: x.name, date: r.from, score: x.score, avg: x.avg }); });
    });
    R.push({ id: id(), cycle: '주간', from: w[0], to: to, class: A,
      summary: { 출석률: w[1], 출석: w[2], 과제이행률: w[3], 과제: w[4], 진도: [{ title: BOOK, 진도: w[5] }], 학습기록: recs, 평가평균: tests.length ? 90 : null, 평가: tests, 숨김: [] },
      memo: i === 4 ? '금요일 과제를 못 냈지만 수업 중 풀이는 아주 좋았어요. 월요일까지 다시 내기로 했어요.' : null,
      class_memo: i === 4 ? '이번 주는 평행선과 선분의 길이의 비를 마쳤어요. 다음 주부터 닮음의 활용에 들어갑니다.' : '이번 주 진도를 계획대로 나갔어요.',
      sent_at: sent(add(to, 1), '10:05') });
  });
  // 월간 — 수학 A반 6~11월, 영어 클리닉 9~11월
  [[6, 82, 78, 100], [7, 85.5, 80, 92], [8, 88.3, 79, 100], [9, 86.4, 81, 92], [10, 87.7, 84, 100], [11, 87.5, 84, 92]].forEach(function (m) {
    var from = ds(2026, m[0], 1), to = add(ds(2026, m[0] + 1 > 12 ? 12 : m[0] + 1, 1), -1);
    R.push({ id: id(), cycle: '월간', from: from, to: to, class: A,
      summary: { 출석률: 100, 출석: (m[0] === 11 ? '12/12' : '13/13'), 과제이행률: m[3], 과제: (m[3] === 100 ? '12/12' : '11/12'), 진도: [{ title: m[0] >= 11 ? BOOK : BOOK0, 진도: m[0] >= 11 ? 53 : Math.min(100, (m[0] - 5) * 18) }], 학습기록: [],
        평가평균: m[1], 평가: [{ name: m[0] + '월 단원 테스트', date: ds(2026, m[0], 20), score: m[1], avg: m[2] }], 숨김: [] },
      memo: m[0] === 11 ? '테스트 점수가 꾸준히 80점대 후반이에요. 계산 실수를 줄이는 것이 다음 목표예요.' : null,
      class_memo: m[0] === 11 ? '11월에는 2-3, 2-4 단원을 마쳤어요. 기말 대비로 12월 둘째 주부터 서술형 연습을 늘립니다.' : null,
      sent_at: sent(ds(2026, m[0] + 1, 1), '18:40') });
  });
  [[9, 91, 100], [10, 88, 100], [11, 93, 100]].forEach(function (m) {
    R.push({ id: id(), cycle: '월간', from: ds(2026, m[0], 1), to: add(ds(2026, m[0] + 1, 1), -1), class: B,
      summary: { 출석률: 100, 출석: '8/8', 과제이행률: m[0] === 9 ? 0 : m[2], 과제: m[0] === 9 ? '0/0' : '8/8', 진도: [{ title: '영어 말하기 프로그램 2단계', 진도: (m[0] - 8) * 30 }], 학습기록: [], 평가평균: m[1], 평가: [{ name: '단어 테스트', date: ds(2026, m[0], 25), score: m[1], avg: null }], 숨김: [] },
      memo: null, class_memo: m[0] === 11 ? '관계대명사를 정리했어요.' : null, sent_at: sent(ds(2026, m[0] + 1, 1), '18:50') });
  });
  // 수료 — 수학 A반 개념원리 2-1
  R.push({ id: id(), cycle: '수료', from: '2026-09-01', to: '2026-10-30', class: A,
    summary: { 과정: BOOK0, 출석률: 100, 출석: '26/26', 과제이행률: 96, 과제: '25/26', 진도: [{ title: BOOK0, 진도: 100 }], 학습기록: [], 평가평균: 87.1, 평가: [{ name: '9월 단원 테스트', date: '2026-09-20', score: 86.4, avg: 81 }, { name: '10월 단원 테스트', date: '2026-10-20', score: 87.7, avg: 84 }], 숨김: [] },
    memo: '두 달 동안 한 번도 빠지지 않고 개념원리 2-1을 마쳤어요.', class_memo: null, sent_at: sent('2026-10-30', '20:10') });

  var LETTERS = {
    '2026-12': { student: S, classes: [A, B], memo: '12월 기말 대비 보충 수업이 있어요', body: '12.14(월)–12.18(금) 정규 수업 뒤 40분씩 보충 수업을 합니다. 따로 신청하지 않아도 돼요. 12월 25일 성탄절은 쉽니다.',
      events: [{ kind: '학원', title: '기말 대비 보충 수업', from: '2026-12-14', to: '2026-12-18' }, { kind: '학원', title: '기말 모의 테스트', from: '2026-12-19', to: null }, { kind: '학원', title: '성탄절 · 학원 쉼', from: '2026-12-25', to: null }, { kind: '학사', title: '2학기 기말고사', from: '2026-12-07', to: '2026-12-11' }],
      pauses: [{ class: B, from: '2026-12-21', to: '2026-12-31' }], note: '휴원 기간 동안 영어 클리닉 단어 과제를 집에서 해 오면 1월 첫 수업에 같이 확인할게요.', sent_at: '2026-12-01T17:30:00+09:00' },
    '2026-11': { student: S, classes: [A, B], memo: '11월 학부모 상담 주간이에요', body: '11.16–11.20 상담 주간입니다. 원하는 시간을 학원으로 알려 주세요.', events: [{ kind: '학원', title: '학부모 상담 주간', from: '2026-11-16', to: '2026-11-20' }], pauses: [], note: null, sent_at: '2026-11-02T17:00:00+09:00' },
    '2026-10': { student: S, classes: [A], memo: '10월 휴일 안내', body: '10.3 개천절 · 10.9 한글날은 쉽니다. 10.9 수업은 10.10(토) 13:00 보강으로 합니다.', events: [{ kind: '학원', title: '한글날 보강', from: '2026-10-10', to: null }], pauses: [], note: null, sent_at: '2026-10-01T17:00:00+09:00' }
  };
  var PLANS = {
    // 서버 판 55(서버-요청 15): 반 × 주(월요일 시작, 목요일이 속한 달) · 주제 + 내용 항목. 비운 주는 안 내려옴(화면이 달력으로 채움)
    '2026-12': [
      { class: A, memo: null, weeks: [
        { from: '2026-11-30', to: '2026-12-06', no: 1, topic: '평행선과 선분의 길이의 비', items: ['2-3 닮음의 응용 마무리', '2-4 평행선과 선분의 길이의 비', '단원 확인 테스트'] },
        { from: '2026-12-07', to: '2026-12-13', no: 2, topic: '삼각형의 무게중심, 닮음 시작', items: ['2-4 삼각형의 무게중심', '2-5 닮음의 활용 시작', '쪽지 시험 12.10 (수)'] },
        { from: '2026-12-14', to: '2026-12-20', no: 3, topic: '닮음의 활용', items: ['2-5 닮음의 활용', '기말 대비 오답 정리'] },
        { from: '2026-12-21', to: '2026-12-27', no: 4, topic: '기말 총정리', items: ['기말 범위 총정리 1회', '서술형 모의 테스트'] }] },
      { class: B, memo: null, weeks: [
        { from: '2026-12-07', to: '2026-12-13', no: 2, topic: '관계대명사', items: ['관계대명사 who · which · that', '문장 쓰기 연습'] },
        { from: '2026-12-14', to: '2026-12-20', no: 3, topic: '기말 서술형 대비', items: ['기말 서술형 대비 (12.18까지)'] }] }],
    '2026-11': [{ class: A, memo: null, weeks: [
      { from: '2026-11-02', to: '2026-11-08', no: 1, topic: '닮은 도형', items: ['2-1 닮은 도형', '2-2 삼각형의 닮음 조건'] },
      { from: '2026-11-09', to: '2026-11-15', no: 2, topic: '닮음의 응용', items: ['2-3 닮음의 응용'] },
      { from: '2026-11-16', to: '2026-11-22', no: 3, topic: '평행선과 선분', items: ['2-4 평행선과 선분의 길이의 비'] },
      { from: '2026-11-23', to: '2026-11-29', no: 4, topic: '단원 마무리', items: ['2단원 총정리', '단원 평가'] }] }],
    // 옛 값(weeks 없이 memo만) — 화면이 글 한 줄로 견디는지
    '2026-10': [{ class: A, memo: '2-1 닮은 도형 · 2-2 삼각형의 닮음 조건' }]
  };
  // 판 39 값(서버-요청 3 · 4): 날짜별 출결 · 진도 units/current/completed_on
  // 서버-요청 10(124b73c): 진도 줄 · 수료 요약 kind · unit — 영어 클리닉은 진도 프로그램(강) 예시
  var UNITS = {}; UNITS[BOOK] = 15; UNITS[BOOK0] = 12; UNITS['영어 말하기 프로그램 2단계'] = 12;
  var KIND = { '영어 말하기 프로그램 2단계': ['진도 프로그램', '강'] };
  // 서버-요청 11(f11db17): 일일 학습결과 · 과제 줄 title, 진도 줄 · 수료 요약 unit_names · cover(짧은 서명 주소 — 예시는 그림 데이터)
  var NAMES = {};
  NAMES[BOOK] = ['1-1. 이등변삼각형의 성질', '1-2. 직각삼각형의 합동', '1-3. 삼각형의 외심', '1-4. 삼각형의 내심', '1-5. 평행사변형', '1-6. 여러 가지 사각형', '2-1. 닮은 도형', '2-2. 삼각형의 닮음 조건', '2-3. 닮음의 응용', '2-4. 평행선과 선분의 길이의 비', '2-5. 닮음의 활용', '3-1. 피타고라스 정리', '3-2. 피타고라스 정리의 활용', '4-1. 경우의 수', '4-2. 확률'];
  NAMES[BOOK0] = ['1-1. 유리수와 순환소수', '1-2. 단항식의 계산', '1-3. 다항식의 계산', '2-1. 일차부등식', '2-2. 연립일차방정식', '2-3. 연립방정식의 활용', '3-1. 일차함수와 그래프', '3-2. 일차함수의 그래프', '3-3. 일차함수의 활용', '3-4. 일차함수와 일차방정식', '3-5. 연립방정식의 해와 그래프', '3-6. 총정리'];
  NAMES['영어 말하기 프로그램 2단계'] = ['자기소개하기', '하루 일과 말하기', '좋아하는 것 말하기', '길 묻고 답하기', '주문하기', '경험 말하기', '계획 말하기', '의견 말하기', '비교해 말하기', '이유 말하기', '짧은 발표', '종합 말하기'];
  var COVER = {};
  COVER[BOOK] = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 80"><rect width="60" height="80" fill="#2349A3"/><rect y="56" width="60" height="24" fill="#F2B233"/><text x="8" y="22" font-size="14" font-weight="700" fill="#fff" font-family="sans-serif">쎈</text><text x="8" y="40" font-size="8" fill="#fff" font-family="sans-serif">중등 수학</text><text x="8" y="71" font-size="9" font-weight="700" fill="#2349A3" font-family="sans-serif">2-2</text></svg>');
  R.forEach(function (r) {
    if (r.cycle === '일일') return;
    r.summary.출결 = R.filter(function (d) { return d.cycle === '일일' && d.class === r.class && d.from >= r.from && d.from <= r.to; }).map(function (d) { return { date: d.from, 결과: d.summary.결과 }; });
    r.summary.진도.forEach(function (x) { var u = UNITS[x.title]; if (u) { x.units = u; x.current = Math.round(x.진도 * u / 100); x.completed_on = x.진도 === 100 ? '2026-10-30' : null; } var k = KIND[x.title] || ['교재', '단원']; x.kind = k[0]; x.unit = k[1]; x.unit_names = NAMES[x.title] || null; x.cover = COVER[x.title] || null; });
    if (r.cycle === '수료') { r.summary.kind = '교재'; r.summary.unit = '단원'; r.summary.unit_names = NAMES[r.summary.과정] || null; r.summary.cover = COVER[r.summary.과정] || null; }
  });
  function trendOf(r) { // 판 39 trend — 그 반 최근 6달(월간) · 4주(주간), 보낸 보고서 값만
    function cav(x) { var a = (x.summary.평가 || []).map(function (z) { return z.avg; }).filter(function (z) { return z != null; }); return a.length ? Math.round(a.reduce(function (s, z) { return s + z; }, 0) / a.length * 10) / 10 : null; }
    var p = r.from.split('-'), mo = [], wk = [];
    for (var k = 5; k >= 0; k--) { var y = +p[0], m = +p[1] - k; while (m < 1) { m += 12; y--; } var f = ds(y, m, 1), t = add(ds(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1, 1), -1), hit = R.filter(function (x) { return x.cycle === '월간' && x.class === r.class && x.from === f; })[0];
      mo.push({ from: f, to: t, report: hit ? hit.id : null, avg: hit ? hit.summary.평가평균 : null, class_avg: hit ? cav(hit) : null }); }
    var d0 = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])), mon = add(r.from, -((d0.getUTCDay() + 6) % 7));
    for (var j = 3; j >= 0; j--) { var wf = add(mon, -7 * j), w = R.filter(function (x) { return x.cycle === '주간' && x.class === r.class && x.from === wf; })[0];
      wk.push({ from: wf, to: add(wf, 6), report: w ? w.id : null, avg: w ? w.summary.평가평균 : null, class_avg: w ? cav(w) : null }); }
    return { 월: mo, 주: wk };
  }
  function old(x) { var c = JSON.parse(JSON.stringify(x)); delete c.summary.출결; (c.summary.진도 || []).forEach(function (z) { delete z.units; delete z.current; delete z.completed_on; delete z.kind; delete z.unit; delete z.unit_names; delete z.cover; }); delete c.summary.kind; delete c.summary.unit; delete c.summary.unit_names; delete c.summary.cover; (c.summary.학습결과 || []).concat(c.summary.학습준비 || []).forEach(function (z) { delete z.title; }); return c; }
  // 수강료 · 영수증(5-15 feeView · receiptView)
  var RC = { a: '00000000-0000-4000-8000-00000000f001', b: '00000000-0000-4000-8000-00000000f002', c: '00000000-0000-4000-8000-00000000f003', x: '00000000-0000-4000-8000-00000000f004' };
  var MEMO = '입금 계좌: 예시은행 000-000000-00-000 (예금주 하다학원)\n학생 이름으로 넣어 주세요.';
  var FEE = { academy: '하다학원(예시)', branch: { name: '본관', phone: '02-000-0000' }, student: S, today: '2026-12-09', top: '💰 남은 금액 380,000원', left: 380000, back: 0, months: [
    { month: '2026-12', due: 380000, got: 0, left: 380000, back: 0, state: '미납', due_on: '2026-12-10', overdue: false, note: null, memo: MEMO,
      classes: [{ class: A, total: 280000, paid: 0, left: 280000, lines: [{ what: '교습비', amount: 260000 }, { what: '교재 ' + BOOK, amount: 20000 }] }, { class: B, total: 100000, paid: 0, left: 100000, lines: [{ what: '교습비', amount: 120000 }, { what: '이번 달 할인 (형제)', amount: -20000 }] }], payments: [] },
    { month: '2026-11', due: 380000, got: 380000, left: 0, back: 0, state: '완납', due_on: '2026-11-10', overdue: false, note: null, memo: MEMO,
      classes: [{ class: A, total: 260000, paid: 260000, left: 0, lines: [{ what: '교습비', amount: 260000 }] }, { class: B, total: 120000, paid: 120000, left: 0, lines: [{ what: '교습비', amount: 120000 }] }],
      payments: [{ on: '2026-11-05', class: A, what: '결제', amount: 260000, method: '카드', receipt_no: '2026-0041', receipt: RC.a, canceled: false }, { on: '2026-11-05', class: B, what: '결제', amount: 120000, method: '계좌이체', receipt_no: '2026-0042', receipt: RC.b, canceled: false }] },
    { month: '2026-10', due: 260000, got: 260000, left: 0, back: 0, state: '완납', due_on: '2026-10-10', overdue: false, note: null, memo: null,
      classes: [{ class: A, total: 260000, paid: 260000, left: 0, lines: [{ what: '교습비', amount: 260000 }] }],
      payments: [{ on: '2026-10-06', class: A, what: '결제', amount: 260000, method: '카드', receipt_no: '2026-0030', receipt: RC.x, canceled: true }, { on: '2026-10-06', class: A, what: '결제 취소', amount: -260000, method: null, receipt_no: null, receipt: null, canceled: false }, { on: '2026-10-07', class: A, what: '결제', amount: 260000, method: '카드', receipt_no: '2026-0031', receipt: RC.c, canceled: false }] }] };
  var BR = { name: '본관', address: '서울시 예시구 예시로 00', phone: '02-000-0000', biz_no: '000-00-00000', owner_name: '하다(예시)' };
  var RCP = {};
  RCP[RC.a] = { ok: true, canceled: false, receipt_no: '2026-0041', paid_on: '2026-11-05', method: '카드', student: S, subject: '수학', class: A, month: '2026-11-01', period_from: '2026-11-01', period_to: '2026-11-30', tuition: 260000, others: 0, total: 260000, outside: null, academy: '하다학원(예시)', branch: BR, seal_url: null };
  RCP[RC.b] = { ok: true, canceled: false, receipt_no: '2026-0042', paid_on: '2026-11-05', method: '계좌이체', student: S, subject: '영어', class: B, month: '2026-11-01', period_from: '2026-11-01', period_to: '2026-11-30', tuition: 120000, others: 0, total: 120000, outside: null, academy: '하다학원(예시)', branch: BR, seal_url: null };
  RCP[RC.c] = { ok: true, canceled: false, receipt_no: '2026-0031', paid_on: '2026-10-07', method: '카드', student: S, subject: '수학', class: A, month: '2026-10-01', period_from: '2026-10-01', period_to: '2026-10-31', tuition: 240000, others: 20000, total: 260000, outside: '교재비 15,000원은 영수증 밖(학원 확인서)', academy: '하다학원(예시)', branch: BR, seal_url: null };
  RCP[RC.x] = { ok: true, canceled: true, note: '취소된 결제', receipt_no: '2026-0030', paid_on: '2026-10-06', student: S };
  var GONE = { status: 404, body: { ok: false, why: '링크가 꺼졌습니다 — 학원에 문의' } };
  function live() { return R.slice().sort(function (a, b) { return a.from < b.from ? 1 : a.from > b.from ? -1 : (a.sent_at < b.sent_at ? 1 : -1); }); }
  window.HADA_GUARDIAN_DEMO = function (q) {
    if (!q || q.t === 'gone') return GONE;
    // 시험용: t=busy — 최근 줄 말고는 요청 한도(429) · t=edge — 반 하나 · 숨김(평가) · 특수문자 · 겹치는 일정
    if (q.t === 'busy' && q.op === 'reportView' && q.report) return { status: 429, body: { ok: false, why: '요청이 너무 많음 — 잠시 뒤 다시' } };
    if (q.t === 'edge' && q.op === 'reportView') {
      var one = live().filter(function (x) { return x.class === A && x.cycle === '일일'; }), top = one[0];
      var e = q.report ? one.filter(function (x) { return x.id === q.report; })[0] : top;
      if (!e) return GONE;
      var sm = JSON.parse(JSON.stringify(e.summary));
      if (e === top) { sm.숨김 = ['평가']; delete sm.학습결과; }
      return { status: 200, body: { ok: true, report: { id: e.id, cycle: e.cycle, from: e.from, to: e.to, student: S, class: e.class, summary: sm, memo: e === top ? '<img src=x onerror=alert(1)> 꺾쇠 & "따옴표"' : null, class_memo: null, sent_at: e.sent_at },
        list: one.map(function (x) { return { id: x.id, cycle: x.cycle, from: x.from, to: x.to, class: x.class }; }) } };
    }
    if (q.t === 'edge' && q.op === 'letterView') {
      var L = JSON.parse(JSON.stringify(LETTERS['2026-12']));
      L.events.push({ kind: '학원', title: '<img src=x onerror=alert(1)>특강', from: '2026-12-22', to: '2026-12-23' });
      // 공용 편집기 블록 값(글 칸) — 허용 서식만 남는지
      L.body = [{ t: 'h2', h: '보충 수업 안내' }, { t: 'p', h: '<b>굵게</b> 쓴 글 <script>alert(1)</script><a href="javascript:alert(1)">나쁜 링크</a> <a href="https://example.com">좋은 링크</a><img src=x onerror=alert(1)>' }, { t: 'ul', h: '첫째 줄' }, { t: 'ul', h: '둘째 줄' }, { t: 'todo', h: '준비물 챙기기', c: true }, { t: 'hr' }];
      return { status: 200, body: { ok: true, academy: '하다학원(예시)', branch: BR, month: '2026-12', letter: L, plans: [{ class: A, memo: null, weeks: [{ from: '2026-12-07', to: '2026-12-13', no: 2, topic: '<img src=x onerror=alert(1)>주제', items: ['<b>항목</b> & "따옴표"', '기말 총정리'] }] }], months: ['2026-12'] } };
    }
    if (q.op === 'reportView') {
      var all = live(), r = q.report ? all.filter(function (x) { return x.id === q.report; })[0] : all.slice().sort(function (a, b) { return a.sent_at < b.sent_at ? 1 : -1; })[0];
      if (!r) return GONE;
      var isOld = q.t === 'old', rr = isOld ? old(r) : r;
      var body = { ok: true, report: { id: r.id, cycle: r.cycle, from: r.from, to: r.to, student: S, class: r.class, summary: rr.summary, memo: r.memo, class_memo: r.class_memo, sent_at: r.sent_at },
        list: all.map(function (x) { var o = { id: x.id, cycle: x.cycle, from: x.from, to: x.to, class: x.class }; if (!isOld) { o.sent_at = x.sent_at; o.결과 = x.cycle === '일일' ? x.summary.결과 : null; } return o; }) };
      if (!isOld) body.trend = trendOf(r);
      return { status: 200, body: body };
    }
    if (q.op === 'feeView') { var F = JSON.parse(JSON.stringify(FEE)); F.ok = true; F.open = q.month && F.months.some(function (m) { return m.month === q.month; }) ? q.month : null; return { status: 200, body: F }; }
    if (q.op === 'receiptView') return RCP[q.receipt] ? { status: 200, body: RCP[q.receipt] } : GONE;
    if (q.op === 'letterView') {
      var months = Object.keys(LETTERS).sort().reverse(), mo = q.month || months[0];
      if (q.month && !LETTERS[mo] && !PLANS[mo]) return GONE;
      return { status: 200, body: { ok: true, academy: '하다학원(예시)', branch: BR, month: mo, letter: LETTERS[mo] || null, plans: PLANS[mo] || [], months: months } };
    }
    return GONE;
  };
  window.HADA_GUARDIAN_DEMO_IDS = function () { return live().map(function (x) { return { id: x.id, cycle: x.cycle, from: x.from, class: x.class }; }); };
})();
