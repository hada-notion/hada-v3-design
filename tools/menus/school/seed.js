// @order 20
// 학교 메뉴 예시(학교 · 학사일정) — 학교 이름을 여기서 만든다(NM 세 번째 값 1). 학사일정 날짜는 오늘 기준 상대(D(n)) — 구분 4종 · 지난 것/이번 달/다음 달 · 나이스 가져옴 + 직접 입력. 성적은 학교/seed-score.js(100).
var seq = 0, ev = function (name, kind, on, end, grade, src) { seq++; return { id: 'e' + seq, name: name, kind: kind, on: D(on), end: end == null ? '' : D(end), grade: grade || '', src: src || '나이스' }; };
var mid = function (sem, on, end, g) { return ev(sem + ' 중간고사', '시험', on, end, g); }, fin = function (sem, on, end, g) { return ev(sem + ' 기말고사', '시험', on, end, g); };
var sync = function (st, at, err) { return { st: st, at: D(at) + 'T09:10', from: D(-285), to: D(80), err: err || '' }; };
var base = function (g) { return [
  ev('입학식 · 개학', '학교 행사', -280, null, g), ev('1학기 중간고사', '시험', -225, -223, g), ev('체육대회', '학교 행사', -215, null, g), ev('1학기 기말고사', '시험', -165, -162, g),
  ev('여름방학', '방학', -150, -112, g), ev('2학기 개학', '학교 행사', -111, null, g), ev('2학기 중간고사', '시험', -55, -53, g), ev('수학여행', '학교 행사', -40, -37, g)]; };
LS.setItem('hada-v3-schools', JSON.stringify([
  { id: 's1', name: NM('학교', '하다초등학교', 1), level: '초등학교', addr: '예시시 하다로 12', url: 'https://hadacho.example.com', office: 'X10', code: '7000101', inUse: true, sync: null, events: [] },
  { id: 's2', name: NM('학교', '하다중학교', 1), level: '중학교', addr: '예시시 하다로 40', url: 'https://hadajung.example.com', office: 'X10', code: '7000201', inUse: true, sync: sync('완료', -10),
    events: base('1~3학년').concat([fin('2학기', 3, 5, '1~3학년'), ev('학교 축제', '학교 행사', 12, null), ev('겨울방학', '방학', 20, 80), ev('학부모 상담 주간', '기타', 8, 10, '', '직접'), ev('졸업식', '학교 행사', 62, null, '3학년'), ev('1학기 중간고사', '시험', 100, 102, '1~3학년', '직접')]) },
  { id: 's3', name: NM('학교', '새봄중학교', 1), level: '중학교', addr: '예시시 새봄길 7', url: 'https://saebomjung.example.com', office: 'X10', code: '7000202', inUse: true, sync: sync('오류', -3, '나이스에 닿지 못함 — 잠시 뒤 다시'),
    events: base('1~3학년').concat([fin('2학기', -1, 1, '1~3학년'), ev('겨울방학', '방학', 12, 82), ev('방과후 설명회', '기타', 6, null, '', '직접'), ev('졸업식', '학교 행사', 58, null, '3학년')]) },
  { id: 's4', name: NM('학교', '하다고등학교', 1), level: '고등학교', addr: '예시시 하다로 88', url: 'https://hadago.example.com', office: 'X10', code: '7000301', inUse: true, sync: sync('완료', -9),
    events: base('1~2학년').concat([ev('6월 모의고사', '시험', -190, null, '1~2학년'), ev('9월 모의고사', '시험', -95, null, '1~2학년'), ev('11월 모의고사', '시험', -25, null, '1~2학년'), ev('12월 모의고사', '시험', -8, null, '1~2학년'),
      fin('2학기', 4, 7, '1~2학년'), ev('진로 박람회', '학교 행사', 9, null), ev('겨울방학', '방학', 21, 80), ev('수능 대비 특강', '기타', 25, 30, '3학년', '직접'), ev('3월 모의고사', '시험', 85, null, '1~2학년')]) },
  { id: 's5', name: NM('학교', '새봄고등학교', 1), level: '고등학교', addr: '', url: '', office: '', code: '', inUse: true, sync: null, events: [] },
  { id: 's6', name: NM('학교', '푸른숲중학교', 1), level: '중학교', addr: '예시시 숲길 3', url: 'https://purunsup.example.com', office: 'X10', code: '7000203', inUse: false, sync: null, events: [] }]));
