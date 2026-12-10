// 체험 데이터(대표 261210 "공개 웹 ?srv=0으로 들어오면 예시 학원 데이터가 채워져 있게") — build-app이 입구(docs/index.html) 머리에서 DATA_RESET 바로 뒤에 넣음.
// 켜지는 때 = 체험 모드: 공개 웹(hada-notion.github.io) + 서버 연결 끔(주소 ?srv=0 또는 저장 hada-v3-srv=0). 로컬 시험은 주소 ?demo=1(이 브라우저에 기억, ?demo=0으로 끔).
//   서버 연결이 켜져 있으면(?srv=1 · 공개 웹 기본) 체험 모드가 아님. 로컬 기본(스위치 없음)도 아님 → 빈 데이터 그대로(작업 · 회귀 도구 기준).
// 채우는 때 = 체험 모드에서 표지 hada-v3-demo가 DEMO_V와 다를 때 한 번(처음 · 체험 데이터 판이 바뀜). 같으면 손대지 않음 → 사용자가 고친 것은 남음.
//   DATA_RESET이 hada-v3* 를 비우면 표지도 같이 지워지므로 그 뒤 다시 채움.
// 체험 모드가 아닌데 표지가 남아 있으면(체험하다가 서버 연결을 켬 · 로컬 ?demo=0) 체험 데이터를 비움(DATA_RESET과 같은 범위) → 서버 모드 · 로컬 작업은 빈 데이터로.
// 이름은 모두 지어낸 예시, 연락처는 010-0000-000n. 날짜는 채우는 날 기준 상대 날짜.
// 저장 꼴(화면이 읽는 곳): 학생 hada-v3-screen-stu .s.lx.add · 직원 hada-v3-screen-staffstd · 클래스 hada-v3-screen-clsstd + 이름 표 hada-v3-cls
//   · 시간표 hada-v3-tt · 등록 hada-v3-enr .lx.bx · 상담 · 메모 hada-v3-rec(tools/rec-store.js) · 일정 hada-v3-screen-cal · 할 일 hada-v3-screen-todostd
//   (출결 · 수강료 · 수업은 화면이 오늘 기준 예시 · 시간표 × 등록으로 그림 — 같은 학생 · 클래스 이름을 씀)
(function () {
  try {
    var DEMO_V = 'demo-261210d', MK = 'hada-v3-demo', ON = 'hada-v3-demo-on', LS = localStorage;
    var q = new URLSearchParams(location.search);
    if (q.get('demo') === '1') LS.setItem(ON, '1');
    if (q.get('demo') === '0') LS.removeItem(ON);
    var srv = q.get('srv') === '1' ? '1' : q.get('srv') === '0' ? '0' : LS.getItem('hada-v3-srv');
    var dep = /(^|\.)hada-notion\.github\.io$/.test(location.hostname);
    var demo = srv !== '1' && ((dep && srv === '0') || LS.getItem(ON) === '1');
    if (!demo) {
      if (LS.getItem(MK) == null) return;
      Object.keys(LS).forEach(function (k) { if (k.indexOf('hada-v3') === 0 && k !== 'hada-v3-auth' && k !== 'hada-v3-srv' && k !== 'hada-v3-keep' && k !== 'hada-v3-data') LS.removeItem(k); });
      Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf('hada-v3') === 0) sessionStorage.removeItem(k); });
      return;
    }
    if (LS.getItem(MK) === DEMO_V) return;

    // ── 날짜 ──
    var T = new Date(); T.setHours(0, 0, 0, 0);
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var day = function (o) { var x = new Date(T.getFullYear(), T.getMonth(), T.getDate() + o); return x; };
    var ymd = function (x) { return x.getFullYear() + '-' + p2(x.getMonth() + 1) + '-' + p2(x.getDate()); };
    var dot = function (x) { return ymd(x).replace(/-/g, '.'); };
    var D = function (o) { return ymd(day(o)); }, Dd = function (o) { return dot(day(o)); };
    var mon1 = function (o) { return new Date(T.getFullYear(), T.getMonth() + o, 1); };
    var nextDow = function (w, after) { var x = day(after || 1); while (x.getDay() !== w) x.setDate(x.getDate() + 1); return x; };   /* w: 0 일 … 6 토 */
    var SY = T.getFullYear() - (T.getMonth() < 2 ? 1 : 0);   /* 학년도 */
    var GN = { '초6': 6, '중1': 7, '중2': 8, '중3': 9, '고1': 10 };
    var bd = function (g, m, d) { return (SY - GN[g] - 6) + '.' + p2(m) + '.' + p2(d); };
    var ph = function (n) { return '010-0000-000' + (((n - 1) % 9) + 1); };

    // ── 직원 ──
    var staff = [
      ['강하다', '재직', '원장', '', '본관', '정규직', D(-2400)],
      ['양가윤', '재직', '강사', '수학', '본관', '정규직', D(-900)],
      ['박도현', '재직', '강사', '영어', '본관', '정규직', D(-620)],
      ['김미소', '재직', '실장', '', '본관', '정규직', D(-400)],
      ['이하늘', '입사 예정', '강사', '수학', '본관', '시간제', D(14)]
    ].map(function (a, i) { return { nid: 'demo-staff-' + (i + 1), name: a[0], status: a[1], c0: a[2], c1: a[3], c2: a[4], c3: a[5], c4: a[6] }; });

    // ── 클래스 · 시간표 (클래스 열쇠 = 이름) ──
    var sd0 = mon1(-9), sdS = nextDow(1, 14);   /* 정규반 = 아홉 달 전 1일 개강, 특강 = 2주 뒤 첫 월요일 개강 */
    var cls = [
      ['중2 수학 A반', '수학', '중2', '양가윤', 8, 320000, sd0],
      ['중1 영어 B반', '영어', '중1', '박도현', 8, 280000, sd0],
      ['중3 영어 C반', '영어', '중3', '박도현', 6, 300000, sd0],
      ['중3 수학 심화반', '수학', '중3', '양가윤', 6, 350000, mon1(-3)],
      ['겨울방학 수학 특강', '수학', '중2', '양가윤', 10, 240000, sdS]
    ];
    var clsRows = cls.map(function (c) { return { nid: c[0], name: c[0], subj: c[1], grade: c[2], tch: c[3], cap: c[4], fee: c[5], sd: dot(c[6]), edd: '' }; });
    var clsNames = {}; cls.forEach(function (c) { clsNames[c[0]] = c[0]; });
    var tt = [], tk = 0;
    var slot = function (c, days, s, e, room, from) { days.split('').forEach(function (d) { tk++; tt.push({ k: 'demo-tt-' + tk, cls: c, day: d, s: s, e: e, room: room, from: ymd(from), to: '' }); }); };
    slot('중2 수학 A반', '월수금', '16:00', '17:30', '2강의실', sd0);
    slot('중1 영어 B반', '화목', '17:00', '18:30', '3강의실', sd0);
    slot('중3 영어 C반', '화목', '19:00', '20:30', '3강의실', sd0);
    slot('중3 수학 심화반', '월수', '19:00', '20:30', '2강의실', mon1(-3));
    slot('겨울방학 수학 특강', '월화수목금', '10:00', '12:00', '1강의실', sdS);

    // ── 학생 [이름, 학교, 학년, 성별, 생일 월 · 일, 문의일(오늘부터 날 수), 문의 경로, 보류] + 등록 [클래스, 등록일, 종료일] ──
    var R0 = ymd(sd0);
    var stu = [
      ['홍지민', '하다중학교', '중2', '여학생', [3, 14], -290, '지인소개', false, [['중2 수학 A반', R0]]],
      ['김서연', '하다중학교', '중2', '여학생', [7, 2], -285, '블로그', false, [['중2 수학 A반', R0]]],
      ['이도윤', '새봄중학교', '중2', '남학생', [11, 21], -280, '전화', false, [['중2 수학 A반', R0], ['중1 영어 B반', D(-120)]]],
      ['윤서진', '하다중학교', '중2', '여학생', [5, 9], -200, '간판·전단', false, [['중2 수학 A반', D(-190)]]],
      ['박서준', '푸른숲중학교', '중2', '남학생', [1, 30], -150, '방문', false, [['중2 수학 A반', D(-140)]]],
      ['서시우', '하다중학교', '중2', '남학생', [9, 12], -12, '인스타그램', false, [['중2 수학 A반', D(-5)]]],
      ['박하은', '새봄중학교', '중1', '여학생', [4, 4], -270, '지인소개', false, [['중1 영어 B반', R0]]],
      ['정예린', '하다중학교', '중1', '여학생', [8, 17], -260, '신청서', false, [['중1 영어 B반', R0]]],
      ['최민호', '푸른숲중학교', '중1', '남학생', [12, 3], -60, '블로그', false, [['중1 영어 B반', D(-50)]]],
      ['최준우', '하다중학교', '중3', '남학생', [2, 25], -280, '전화', false, [['중3 영어 C반', R0], ['중3 수학 심화반', ymd(mon1(-3))]]],
      ['강다은', '새봄중학교', '중3', '여학생', [6, 6], -275, '방문', false, [['중3 영어 C반', R0]]],
      ['신유나', '하다중학교', '중3', '여학생', [10, 10], -100, '지인소개', false, [['중3 수학 심화반', ymd(mon1(-3))]]],
      ['류태오', '하다중학교', '중3', '남학생', [3, 3], -280, '전화', false, [['중3 영어 C반', R0, D(-20)]]],
      ['고하준', '새봄중학교', '중2', '남학생', [8, 8], -9, '신청서', false, [['겨울방학 수학 특강', ymd(sdS)]]],
      ['한소율', '하다중학교', '중1', '여학생', [9, 1], -2, '블로그', false, []],
      ['오지후', '하다초등학교', '초6', '남학생', [12, 19], -1, '전화', false, []],
      ['문채원', '하다고등학교', '고1', '여학생', [5, 28], 0, '인스타그램', false, []],
      ['조하람', '새봄중학교', '중3', '여학생', [11, 11], -40, '방문', true, []]
    ];
    var stuAdd = stu.map(function (s, i) {
      var iq = day(s[5]), t = s[5] === 0 ? p2(Math.max(9, new Date().getHours() - 1)) + ':10' : p2(14 + (i % 6)) + ':' + p2((i * 7) % 60);
      return { nid: 'demo-stu-' + (i + 1), name: s[0], school: s[1], grade: s[2], gender: s[3], bd: bd(s[2], s[4][0], s[4][1]), sp: s[2] === '초6' ? '' : ph(i + 1),
        gp: { '어머니': ph(i + 4) }, gpo: ['어머니'], ge: '어머니', pr: '어머니', pp: ph(i + 4), iq: dot(iq) + ' ' + t, src: s[6], want: '', addr: '', hold: s[7] };
    });
    var bx = [];
    stu.forEach(function (s) { s[8].forEach(function (e) { bx.push({ name: s[0] + ' · ' + e[0], f: { '학생': s[0], '클래스': e[0], '등록일': e[1], '종료일': e[2] || '', '보류': '', enrollment_slots: [] } }); }); });

    // ── 상담 · 메모(공용 기록) ──
    var at = function (o, hm) { return D(o) + 'T' + hm; };
    var rec = [
      { id: 'demo-r1', kind: '상담', sub: '학부모 상담', at: at(-8, '17:20'), st: '완료', stu: ['김서연'], who: '어머니', how: '전화', by: '양가윤', md: '영어 수업 시간을 금요일로 옮기고 싶다고 하심.\n- 다음 주 시간표 확인 뒤 다시 연락\n- 수학은 지금 반 유지' },
      { id: 'demo-r2', kind: '상담', sub: '학생 상담', at: at(-5, '18:40'), st: '완료', stu: ['이도윤'], how: '방문', by: '양가윤', md: '## 기말 대비\n오답 정리 방법을 같이 정함.\n[x] 오답 노트 양식 전달\n[] 다음 주 점검' },
      { id: 'demo-r3', kind: '상담', sub: '학부모 상담', at: at(-12, '19:00'), st: '완료', stu: ['최준우'], who: '아버지', how: '방문', by: '강하다', md: '심화반 진도와 고등 선행 계획 안내. **겨울방학 특강** 관심 있으심.' },
      { id: 'demo-r4', kind: '상담', sub: '학부모 상담', at: at(-6, '16:30'), st: '취소', stu: ['정예린'], who: '어머니', how: '전화', by: '박도현', md: '' },
      { id: 'demo-r5', kind: '상담', sub: '학부모 상담', at: at(-2, '19:00'), st: '예정', stu: ['박서준'], who: '아버지', how: '전화', by: '양가윤', md: '' },
      { id: 'demo-r6', kind: '상담', sub: '학부모 상담', at: at(1, '11:00'), st: '예정', stu: ['문채원'], who: '어머니', how: '방문', by: '김미소', md: '' },
      { id: 'demo-r7', kind: '상담', sub: '학부모 상담', at: at(2, '15:00'), st: '예정', stu: ['홍지민'], who: '어머니', how: '방문', by: '양가윤', md: '' },
      { id: 'demo-r8', kind: '상담', sub: '학부모 상담', at: at(3, '17:00'), st: '예정', stu: ['한소율'], who: '어머니', how: '전화', by: '김미소', md: '' },
      { id: 'demo-r9', kind: '메모', sub: '학습', at: at(-3, '18:05'), stu: ['김서연'], by: '양가윤', md: '수학 단원평가 92점. 오답은 함수 그래프 쪽.' },
      { id: 'demo-r10', kind: '메모', sub: '연락', at: at(-1, '13:40'), stu: ['박하은'], by: '박도현', md: '감기로 이번 주 한 번 결석 예정 — 어머니 문자 받음' },
      { id: 'demo-r11', kind: '메모', sub: '생활', at: at(-4, '17:50'), stu: ['서시우'], by: '양가윤', md: '새 반 첫 주. 숙제는 다 해 옴, 질문을 어려워함.' }
    ];

    // ── 일정(이 화면 추가 줄) ──
    var ev = [
      ['주간 강사 회의', '학원', Dd(1), '', '10:00', '11:00', '교무실', '강사 전체'],
      ['학부모 공개 수업', '학원', dot(nextDow(6, 7)), '', '14:00', '16:00', '2강의실', '재원생 학부모'],
      ['월말 테스트', '수업', dot(new Date(T.getFullYear(), T.getMonth() + 1, 0)), '', '16:00', '17:30', '2강의실', '중등 전체'],
      ['다음 달 수강료 청구', '할 일', dot(mon1(1)), '', '', '', '', '재원생'],
      ['겨울방학 수학 특강 개강', '수업', dot(sdS), '', '10:00', '12:00', '1강의실', '겨울방학 수학 특강']
    ].map(function (a, i) { return { nid: 'demo-ev-' + (i + 1), name: a[0], kind: a[1], date: a[2], end: a[3], st: a[4], et: a[5], place: a[6], who: a[7] }; });

    // ── 할 일 ──
    var todo = [
      ['박서준 학부모 상담 다시 잡기', '할 일', '양가윤', D(0), '박서준', '높음'],
      ['겨울방학 특강 안내문 쓰기', '할 일', '김미소', D(3), '', '높음'],
      ['신규 문의 상담 일정 잡기', '진행 중', '김미소', D(2), '한소율', '보통'],
      ['중2 수학 A반 학습지 인쇄', '진행 중', '양가윤', D(1), '', '보통'],
      ['지난달 출결 점검', '완료', '김미소', D(-2), '', '낮음']
    ].map(function (a, i) { return { nid: 'demo-td-' + (i + 1), name: a[0], status: a[1], c0: a[2], c1: a[3], c2: a[4], c3: a[5] }; });

    // ── 기록장(피드 보기 예시, 261210) — [제목, 탭, 날짜, 작성자, 관련 학생, 내용] ──
    var note = [
      ['겨울방학 운영 시간 안내', '공지', D(-4), '강하다', '', '12월 22일부터 방학 시간표로 운영합니다.\n- 평일 오전 10시 ~ 오후 9시\n- 토요일 오전 10시 ~ 오후 2시\n바뀐 시간표는 학생 안내 전에 담당 강사가 한 번 더 확인해 주세요.'],
      ['오늘 마감 인수인계', '인수인계', D(0), '양가윤', '한소율', '- 한소율 신규 문의 학부모 회신 대기(내일 오전 전화 약속)\n- 2강의실 프린터 토너 교체 필요\n- 중2 수학 A반 학습지 20부 인쇄해 둠(교무실 왼쪽 선반)'],
      ['겨울방학 특강 교실 배정', '업무', D(0), '김미소', '', '1강의실은 수학 특강, 2강의실은 영어 특강으로 씁니다.\n시간표는 다음 주 월요일까지 확정합니다.'],
      ['박서준 숙제 미제출 3회째', '학생', D(-1), '양가윤', '박서준', '이번 주 숙제를 세 번 연속 내지 않았습니다. 수업 태도는 좋아서 집에서 시간 관리가 문제로 보입니다. 학부모 상담 때 같이 이야기하기로 했습니다.'],
      ['2강의실 에어컨 점검 요청', '시설', D(-2), '김미소', '', '찬 바람이 약하게 나옵니다. 관리 사무소에 점검을 요청해 두었습니다.'],
      ['홍지민 오답 노트 습관 좋아짐', '학생', D(-3), '양가윤', '홍지민', '지난달부터 오답 노트를 꾸준히 씁니다. 단원 평가 점수도 올랐습니다.'],
      ['12월 상담 주간 준비', '업무', D(-5), '강하다', '', '상담 일정표를 강사별로 나누어 이번 주 안에 학부모께 안내합니다.']
    ].map(function (a, i) { return { nid: 'demo-nt-' + (i + 1), name: a[0], status: a[1], c0: a[2], c1: a[3], c2: a[4], c3: a[5] }; });

    // ── 저장 ──
    var scr = function (id, lx) { LS.setItem('hada-v3-screen-' + id, JSON.stringify({ v: 2, s: { lx: lx } })); };
    scr('stu', { add: stuAdd });
    scr('staffstd', { add: staff });
    scr('clsstd', { add: clsRows });
    scr('cal', { add: ev });
    scr('todostd', { add: todo });
    scr('notestd', { add: note });
    // 기록장 댓글 = 그 글의 채팅 스레드(화면 상태 added[글 제목], 채팅 send와 같은 꼴 — 261210)
    (function () { var k = 'hada-v3-screen-notestd', o = JSON.parse(LS.getItem(k)); o.s.added = {
      '겨울방학 운영 시간 안내': [{ day: '오늘', who: '김미소', at: '오전 9:12', text: '확인했습니다. 토요일 반 학부모님께는 제가 따로 안내할게요.' }, { day: '오늘', who: '양가윤', at: '오전 9:40', text: '중2 수학 A반 시간표 바뀐 것 반영해 두었습니다.' }, { day: '오늘', who: '나', at: '오전 10:02', text: '고마워요. 방학 첫 주는 출결 한 번 더 봐 주세요.', me: true }],
      '오늘 마감 인수인계': [{ day: '오늘', who: '김미소', at: '오후 9:05', text: '토너는 내일 아침에 제가 교체할게요.' }],
      '박서준 숙제 미제출 3회째': [{ day: '오늘', who: '나', at: '오후 2:20', text: '상담 때 숙제 양도 같이 조정해 봐요.', me: true }]
    }; LS.setItem(k, JSON.stringify(o)); })();
    LS.setItem('hada-v3-cls', JSON.stringify(clsNames));
    LS.setItem('hada-v3-tt', JSON.stringify({ v: 1, L: tt }));
    LS.setItem('hada-v3-enr', JSON.stringify({ lx: { bx: bx } }));
    LS.setItem('hada-v3-rec', JSON.stringify({ v: 1, L: rec }));
    LS.setItem(MK, DEMO_V);
  } catch (e) {}
})();
