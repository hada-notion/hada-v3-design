// 수업 메뉴 대시보드(현황 탭) 명세 — 표준 표 페이지 dash(총괄 261211): 줄이 원천 self(칸 = 표 칸 + 상태). 다른 원천 att(출결)는 lesson-aside.js 가 더함.
// 눌러 가기 go = 이 표 탭 이름 또는 [메뉴 큰 번호, 작은 번호]. 날짜는 'YYYY-MM-DD'(내장 $today).
const g = { periods: [], months: 6, groups: [], grid: { cols: 3, gap: 16, cardH: 280, max: 12 }, fmt: {}, tok: {} };
const cnt = (src, where, not) => Object.assign({ src, agg: 'count' }, where ? { where } : {}, not ? { not } : {});
const list = (id, t, sub, none, where, line, cols, extra) => Object.assign({ id, type: 'list', grp: 0, t, sub, none, src: 'self', where, line, cols }, extra || {});
const chart = (id, t, x, kinds, kind, extra) => Object.assign({ id, grp: 0, t, sub: '건', x, src: 'self', kinds, kind }, extra || {});

module.exports = {
  lesson: Object.assign({}, g, { t: '현황', first: true, unit: '회',
    kpi: [
      { t: '오늘 수업', u: '회', now: cnt('self', { 날짜: '$today' }, { 상태: '휴강' }), sub: '예정 {a}회 · 완료 {b}회', subZero: '오늘은 수업이 없습니다', vals: { a: cnt('self', { 날짜: '$today', 상태: '예정' }), b: cnt('self', { 날짜: '$today', 상태: '완료' }) } },
      { t: '오늘 출석률', u: '%', ink: '⟦값:초록-6⟧', now: { op: 'pct', a: cnt('att', { 날짜: '$today', 출결: ['출석', '지각'] }), b: cnt('att', { 날짜: '$today' }, { 출결: '미체크' }) }, sub: '체크한 {n}명 중 {p}명 출석 · 지각 포함', subZero: '아직 체크한 출결이 없습니다', vals: { n: cnt('att', { 날짜: '$today' }, { 출결: '미체크' }), p: cnt('att', { 날짜: '$today', 출결: ['출석', '지각'] }) } },
      { t: '오늘 미체크', u: '명', ink: '⟦값:빨강-7⟧', now: cnt('att', { 날짜: '$today', 출결: '미체크' }), sub: '출결에서 체크', subZero: '모두 체크했습니다', go: ['수업', '출결'] },
      { t: '기록 작성 전', u: '회', drill: true, ink: '⟦값:주황-7⟧', now: cnt('self', { 상태: '완료', 기록: '작성 전' }), sub: '끝난 수업 중', subZero: '모두 기록했습니다', go: ['수업', '학습기록'] }],
    cards: [
      chart('l1', '클래스별 수업', '클래스', ['hbar', 'pie'], 'hbar'),
      chart('l2', '강사별 수업', '강사', ['hbar', 'pie'], 'hbar'),
      chart('l4', '상태별 수업', '상태', ['pie', 'bar'], 'pie'),
      list('l3', '기록 작성 전 수업', '{n}회 · 학습기록에서 씁니다', '작성 전인 수업이 없습니다', { 상태: '완료', 기록: '작성 전' }, { t: '{클래스} · {날짜}', s: '{시간} · {강사}', b: '작성 전', dot: '⟦값:주황-7⟧', go: ['수업', '학습기록'] }, [{ h: '클래스', col: '클래스' }, { h: '날짜', col: '날짜' }, { h: '강사', col: '강사' }])] }),
  makeup: Object.assign({}, g, { t: '현황', first: true, unit: '건',
    kpi: [
      { t: '배정 전', u: '건', drill: true, ink: '⟦값:빨강-7⟧', now: cnt('self', { 상태: '배정 전' }), sub: '캘린더에서 끌어 배정', subZero: '배정할 보강이 없습니다' },
      { t: '배정됨', u: '건', drill: true, ink: '⟦값:보라-7⟧', now: cnt('self', { 상태: '배정됨' }), sub: '앞으로 올 보강', subZero: '예정된 보강 없음' },
      { t: '완료', u: '건', drill: true, now: cnt('self', { 상태: '완료' }) },
      { t: '배정률', u: '%', now: { op: 'pct', a: cnt('self', { 상태: ['배정됨', '완료'] }), b: cnt('self') }, sub: '{n}건 중 {p}건 배정', subZero: '보강 줄이 없습니다', vals: { n: cnt('self'), p: cnt('self', { 상태: ['배정됨', '완료'] }) } }],
    cards: [
      chart('m1', '수업별 보강 필요', '원래 수업', ['hbar', 'pie'], 'hbar'),
      chart('m4', '상태별 보강', '상태', ['pie', 'bar'], 'pie'),
      list('m2', '배정 전 보강', '{n}건 · 캘린더에서 배정', '배정할 보강이 없습니다', { 상태: '배정 전' }, { t: '{학생}', s: '{원래 수업} · {사유}', b: '배정 전', dot: '⟦값:빨강-6⟧' }, [{ h: '학생', col: '학생' }, { h: '원래 수업', col: '원래 수업' }, { h: '사유', col: '사유' }]),
      list('m3', '배정된 보강', '{n}건', '배정된 보강이 없습니다', { 상태: '배정됨' }, { t: '{학생}', s: '{보강 날짜} {시간} · {강사}', b: '배정됨', dot: '⟦값:보라-7⟧' }, [{ h: '학생', col: '학생' }, { h: '보강 날짜', col: '보강 날짜' }, { h: '시간', col: '시간' }], { sort: ['보강 날짜'] })] }),
  slog: Object.assign({}, g, { t: '현황', unit: '건',
    kpi: [
      { t: '이번 주 기록', u: '건', now: cnt('self', { 상태: '이번 주' }) },
      { t: '학부모에게 보임', u: '%', ink: '⟦값:초록-6⟧', now: { op: 'pct', a: cnt('self', { '학부모에게 보임': '예' }), b: cnt('self') }, sub: '{n}건 중 {p}건 공개', subZero: '기록이 없습니다', vals: { n: cnt('self'), p: cnt('self', { '학부모에게 보임': '예' }) } },
      { t: '공개 전', u: '건', drill: true, ink: '⟦값:주황-7⟧', now: cnt('self', { '학부모에게 보임': '아니오' }), sub: '보조창에서 공개', subZero: '모두 공개했습니다' },
      { t: '과제 미제출', u: '건', ink: '⟦값:빨강-7⟧', now: cnt('sub', { 상태: '미제출' }), sub: '학생별 제출에서 체크', subZero: '미제출 없음', go: ['수업', '과제'] }],
    cards: [
      chart('s1', '평가별 기록', '평가', ['pie', 'bar'], 'pie'),
      chart('s2', '수업별 기록', '수업', ['hbar', 'pie'], 'hbar'),
      list('s3', '학부모에게 공개 전', '{n}건', '공개 전 기록이 없습니다', { '학부모에게 보임': '아니오' }, { t: '{학생}', s: '{수업} · {날짜}', b: '공개 전', dot: '⟦값:주황-7⟧' }, [{ h: '학생', col: '학생' }, { h: '수업', col: '수업' }, { h: '날짜', col: '날짜' }])] }),
  task: Object.assign({}, g, { t: '현황', unit: '건',
    kpi: [
      { t: '진행 중', u: '건', drill: true, now: cnt('self', { 상태: '진행 중' }) },
      { t: '마감 지남', u: '건', drill: true, ink: '⟦값:빨강-7⟧', now: cnt('self', { 상태: '마감 지남' }), sub: '아직 다 못 낸 과제', subZero: '마감 지난 과제 없음' },
      { t: '모두 제출', u: '건', drill: true, now: cnt('self', { 상태: '모두 제출' }) },
      { t: '전체 과제', u: '건', now: cnt('self') }],
    cards: [
      chart('t1', '교재별 과제', '교재', ['hbar', 'pie'], 'hbar'),
      chart('t5', '상태별 과제', '상태', ['pie', 'bar'], 'pie'),
      chart('t2', '클래스별 과제', '클래스', ['hbar', 'pie'], 'hbar'),
      list('t3', '마감 지난 과제', '{n}건', '마감 지난 과제가 없습니다', { 상태: '마감 지남' }, { t: '{클래스}', s: '{범위} · 마감 {마감일}', b: '마감 지남', dot: '⟦값:빨강-6⟧' }, [{ h: '클래스', col: '클래스' }, { h: '범위', col: '범위' }, { h: '마감일', col: '마감일' }]),
      list('t4', '마감 임박', '{n}건 · 진행 중', '진행 중인 과제가 없습니다', { 상태: '진행 중' }, { t: '{클래스}', s: '{범위} · 제출 {제출}', b: '{마감일}', dot: '⟦값:파랑-7|글자⟧' }, [{ h: '클래스', col: '클래스' }, { h: '마감일', col: '마감일' }, { h: '제출', col: '제출' }], { sort: ['마감일'] })] }),
  exam: Object.assign({}, g, { t: '현황', unit: '건',
    kpi: [
      { t: '예정', u: '건', drill: true, now: cnt('self', { 상태: '예정' }) },
      { t: '채점 중', u: '건', drill: true, ink: '⟦값:주황-7⟧', now: cnt('self', { 상태: '채점 중' }), sub: '점수 입력 필요', subZero: '채점할 테스트 없음' },
      { t: '완료', u: '건', drill: true, now: cnt('self', { 상태: '완료' }) },
      { t: '평균 점수', u: '점', ink: '⟦값:초록-6⟧', now: { src: 'self', agg: 'avg', col: '평균', where: { 상태: '완료' }, round: 1 }, sub: '끝난 테스트 평균', subZero: '점수가 없습니다' }],
    cards: [
      chart('e1', '종류별 테스트', '종류', ['pie', 'bar'], 'pie'),
      chart('e2', '영역별 테스트', '영역', ['hbar', 'pie'], 'hbar'),
      list('e3', '채점 중 테스트', '{n}건', '채점 중인 테스트가 없습니다', { 상태: '채점 중' }, { t: '{종류} · {영역}', s: '{대상 클래스} · 응시 {응시}', b: '채점 중', dot: '⟦값:주황-7⟧' }, [{ h: '종류', col: '종류' }, { h: '대상 클래스', col: '대상 클래스' }, { h: '날짜', col: '날짜' }]),
      list('e4', '예정된 테스트', '{n}건', '예정된 테스트가 없습니다', { 상태: '예정' }, { t: '{종류} · {영역}', s: '{대상 클래스}', b: '{날짜}', dot: '⟦값:파랑-7|글자⟧' }, [{ h: '종류', col: '종류' }, { h: '대상 클래스', col: '대상 클래스' }, { h: '날짜', col: '날짜' }], { sort: ['날짜'] })] }),
  // 출결(attck) 현황 — 옛 att-block.js 의 현황 선언을 그대로 옮김(261213 2-3-40): 줄 = 출결 줄. 칸 = 학생 · 수업 · 날짜 · 출결(att-extra.js 가 칸을 맞춰 줌)
  attck: Object.assign({}, g, { t: '현황', unit: '명',
    kpi: [
      { t: '오늘 출석', u: '명', ink: '⟦값:초록-6|글자⟧', now: cnt('self', { 날짜: '$today', 출결: ['출석', '지각'] }), sub: '지각 {n}명 포함', vals: { n: cnt('self', { 날짜: '$today', 출결: '지각' }) } },
      { t: '오늘 결석', u: '명', ink: '⟦값:빨강-7|글자⟧', now: cnt('self', { 날짜: '$today', 출결: '결석' }), sub: '보강 표에 보강 필요로 생깁니다', subZero: '결석 없음' },
      { t: '오늘 미체크', u: '명', ink: '⟦값:주황-7|글자⟧', now: cnt('self', { 날짜: '$today', 출결: '미체크' }), subZero: '모두 체크했습니다' },
      { t: '오늘 출석률', u: '%', now: { op: 'pct', a: cnt('self', { 날짜: '$today', 출결: ['출석', '지각'] }), b: cnt('self', { 날짜: '$today', 출결: ['출석', '지각', '결석'] }) }, sub: '체크한 {n}명 중 {p}명 출석', subZero: '아직 체크한 출결이 없습니다', vals: { n: cnt('self', { 날짜: '$today', 출결: ['출석', '지각', '결석'] }), p: cnt('self', { 날짜: '$today', 출결: ['출석', '지각'] }) } }],
    cards: [
      chart('c-a1', '수업별 출결', '수업', ['hbar', 'pie'], 'hbar', { span: 2, where: { 날짜: '$today' } }),
      list('c-a2', '결석 · 미체크', '{n}명 · 오늘', '결석이나 미체크가 없습니다', { 날짜: '$today', 출결: ['결석', '미체크'] }, { t: '{학생}', s: '{수업}', b: '{출결}', dot: '⟦값:빨강-6|글자⟧' }, [{ h: '학생', col: '학생' }, { h: '수업', col: '수업' }, { h: '출결', col: '출결' }], { span: 2 })] })
};

// 격자 = 한 줄 4칸(대표 261211): 한 줄 span 합이 4가 되게 — 차트 2 · 목록 2, 또는 차트 2+1+1 · 목록 4
const SP = { lesson: { l1: 2, l2: 1, l4: 1, l3: 4 }, makeup: { m1: 2, m4: 2, m2: 2, m3: 2 }, slog: { s1: 2, s2: 2, s3: 4 }, task: { t1: 2, t5: 1, t2: 1, t3: 2, t4: 2 }, exam: { e1: 2, e2: 2, e3: 2, e4: 2 } };
Object.keys(SP).forEach((k) => (module.exports[k].cards || []).forEach((c) => { if (SP[k][c.id]) c.span = SP[k][c.id]; }));
const NONE = { lesson: '아직 수업이 없습니다', makeup: '아직 보강이 없습니다', slog: '아직 기록이 없습니다', task: '아직 과제가 없습니다', exam: '아직 테스트가 없습니다' };
// 차트 부제 단위 = 값 단위 = 그 현황의 단위(수업 회 · 나머지 건, KPI와 같음 — 261213 교차 검수 ⑩) · 빈 차트 글(⑪)
Object.keys(module.exports).forEach((k) => { const D = module.exports[k]; (D.cards || []).forEach((c) => { if (c.type === 'list') return; c.sub = D.unit; c.u = D.unit; if (!c.none) c.none = NONE[k]; }); });
