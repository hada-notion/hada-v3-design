// 학부모 화면(docs/report/index.html) 시험 — 예시 데이터(?demo=1)로 화면 상태마다 열어 글자를 확인하고, --shot이면 390 폭 캡처도.
// 쓰는 법: node tools/report-test.cjs [--shot <폴더>]
// Chrome(또는 Edge) headless --dump-dom: 스크립트가 다 돈 뒤 DOM. 오류는 window.onerror가 body data-err에 남김(아래 주입).
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const PAGE = path.join(__dirname, '..', 'docs', 'report', 'index.html');
const BIN = require('./browser-path.cjs').need();   /* 브라우저 찾기 한 곳(browser-path.cjs, 261213) */
const id = (n) => '00000000-0000-4000-8000-' + n.toString(16).padStart(12, '0');
// demo.js 만든 차례: 일일 1–16 · 주간 17–21 · 월간 수학 22–27 · 영어 28–30 · 수료 31
const CASES = [
  { name: '01-daily', q: `open=report-${id(15)}`, has: ['보고서', '11월 4일 (수)', '✓ 출석', '과제 검사', '1 / 1건 제출', '루틴', '2 / 2개 함', '학습기록', '다음 과제', '마감 11월 6일', '테스트 결과', '2-4 단원 확인 테스트', '선생님 한마디', '✓ 받은 날'], not: ['undefined', 'NaN', 'null'] },
  { name: '02-daily-late', q: `open=report-${id(16)}`, has: ['! 지각', '× 미제출', '오답 노트 정리'], not: ['undefined', 'NaN'] },
  { name: '03-weekly', q: `open=report-${id(21)}`, has: ['주간', '11.2 – 11.8', '출석률', '과제 이행률', '▼ 전주대비 -33%p', '반 전체', '윤서아 학생', '이번 주 기록', '! 지각'], not: ['undefined', 'NaN'] },
  { name: '04-monthly', q: `open=report-${id(27)}`, has: ['2026년 11월', '테스트 평균', '87.5', '▼ 전월대비 -0.2점', '테스트 점수', '6월', '11월', '반 평균', '과제 이행', '이달 테스트'], not: ['undefined', 'NaN'] },
  { name: '26-program', q: `v=book&cls=${encodeURIComponent('중2 영어 클리닉')}`, has: ['프로그램 진도와 수료를 볼 수 있습니다', '영어 말하기 프로그램 2단계', '11 / 12강'], not: ['undefined', 'NaN', '교재 진도와', '/ 12단원'] },
  { name: '27-bookrec', q: `v=bkrec&cls=${encodeURIComponent('중2 수학 A반')}&bk=${encodeURIComponent('쎈 중등 수학 2-2')}`, has: ['‹ 교재', '쎈 중등 수학 2-2', '8 / 15단원', '진행 중', '단원 목록', '8 / 15단원 마침', '2-3. 닮음의 응용', '배우는 중', '학습 13', '과제 16', '테스트 1', '2-4 단원 확인 테스트', '11월 4일 (수)', '124-129쪽', '✓ 제출'], not: ['undefined', 'NaN', '개념원리', '수료 보고서 보기', '1-1. 이등변삼각형의 성질', '4-2. 확률'], count: ['class="cv big has"><img src="data:image/svg+xml', 1] },
  { name: '27c-bookrec-rows', q: `v=bkrec&xa=1&cls=${encodeURIComponent('중2 수학 A반')}&bk=${encodeURIComponent('쎈 중등 수학 2-2')}`, has: ['단원', '범위', '상태', '그날 보고서 보기 ›', '선생님 한마디', '반 평균', '비례식 세우기', '기본 유형 6문제 모두 정답'], not: ['undefined', 'NaN'] },
  { name: '27b-bookrec-open', q: `v=bkrec&ul=1&cls=${encodeURIComponent('중2 수학 A반')}&bk=${encodeURIComponent('쎈 중등 수학 2-2')}`, has: ['8 / 15단원 마침', '1-1. 이등변삼각형의 성질', '2-3. 닮음의 응용', '배우는 중', '4-2. 확률'], not: ['undefined', 'NaN'] },
  { name: '28-bookrec0', q: `v=bkrec&cls=${encodeURIComponent('중2 수학 A반')}&bk=${encodeURIComponent('개념원리 중학 수학 2-1')}`, has: ['개념원리 중학 수학 2-1', '✓ 수료 10.30', '3-2. 일차함수의 그래프', '12 / 12단원 마침', '수료 보고서 보기', '26/26', '학습 3', '10월 2일 (금)'], not: ['undefined', 'NaN', '11월 4일', '3-6. 총정리'] },
  { name: '28b-bookrec0-open', q: `v=bkrec&ul=1&cls=${encodeURIComponent('중2 수학 A반')}&bk=${encodeURIComponent('개념원리 중학 수학 2-1')}`, has: ['12 / 12단원 마침', '1-1. 유리수와 순환소수', '3-6. 총정리'], not: ['undefined', 'NaN'] },
  { name: '29-bookrec-old', q: `t=old&v=bkrec&cls=${encodeURIComponent('중2 수학 A반')}&bk=${encodeURIComponent('쎈 중등 수학 2-2')}`, has: ['쎈 중등 수학 2-2', '단원 목록', '배운 단원', '학습 13', '과제 16', '테스트 0'], not: ['undefined', 'NaN', '배우는 중'], domNot: ['<img src="data:image'] },
  { name: '30-book-cover', q: `v=book&bt=${encodeURIComponent('전체')}&cls=${encodeURIComponent('중2 수학 A반')}`, has: ['쎈 중등 수학 2-2', '개념원리'], not: ['undefined', 'NaN'], count: ['class="cv has"><img src="data:image/svg+xml', 1] },
  { name: '40-home', q: '', has: ['홈', '학습 리포트', '이번 주', '출석률', '과제 이행률', '평가 평균', '수강 중인 반', '선생님 한마디'], not: ['undefined', 'NaN'] },
  { name: '05-latest', q: 'v=report', has: ['2026년 11월', '중2 영어 클리닉'], not: ['undefined', 'NaN'] },
  { name: '06-cal', q: `v=cal&cls=${encodeURIComponent('중2 수학 A반')}&m=2026-10&day=2026-10-10`, has: ['캘린더', '2026년 10월', '출석', '지각', '보강', '중2 수학 A반'], not: ['undefined', 'NaN'] },
  { name: '07-book', q: `v=book&bt=${encodeURIComponent('전체')}&cls=${encodeURIComponent('중2 수학 A반')}`, has: ['교재', '쎈 중등 수학 2-2', '53%', '개념원리 중학 수학 2-1', '✓ 수료', '수료 보고서 보기', '주별', '8 / 15단원'], not: ['undefined', 'NaN'] },
  { name: '07b-book-default', q: `v=book&cls=${encodeURIComponent('중2 수학 A반')}`, has: ['쎈 중등 수학 2-2', '53%', '주별'], not: ['개념원리 중학 수학 2-1', '수료 보고서 보기', 'undefined', 'NaN'] },
  { name: '08-pop', q: `v=pop&cls=${encodeURIComponent('중2 수학 A반')}`, has: ['학생이 다니는 반', '일간 · 주간 · 월간 · 수료 보고서', '월간 보고서'], not: ['undefined'] },
  { name: '09-letter', q: 'open=letter-2026-12', has: ['가정통신문', '2026년 12월', '12월 기말 대비 보충 수업이 있어요', '12월 일정', '중2 영어 클리닉 휴원', '2학기 기말고사', '학생 안내', '12월 학습계획'], not: ['undefined', 'NaN'] },
  { name: '09b-plan', q: 'open=letter-2026-12&today=2026-12-10', has: ['12월 학습계획', '1주차', '11.30 – 12.6', '2주차', '이번 주', '12.7 – 12.13', '삼각형의 무게중심', '쪽지 시험 12.10 (수)', '5주차', '12.28 – 1.3', '아직 정해지지 않았어요', '중2 영어 클리닉'], not: ['undefined', 'NaN'], count: ['class="li pw ', 5] },
  { name: '10b-plan-legacy', q: 'open=letter-2026-10', has: ['10월 학습계획', '2-1 닮은 도형'], not: ['undefined', 'NaN', '주차'] },
  { name: '10-letter-old', q: 'open=letter-2026-10', has: ['2026년 10월', '한글날 보강'], not: ['undefined', 'NaN'] },
  { name: '11-completion', q: `open=report-${id(31)}`, has: ['수료 보고서', '‹ 교재', '개념원리 중학 수학 2-1', '87.1'], not: ['undefined', 'NaN'] },
  { name: '12-gone', q: 't=gone', has: ['링크가 꺼졌습니다'], not: [] },
  { name: '13-bad-key', q: '', demo: false, has: ['링크가 올바르지 않아요'], not: [] },
  // 다른 눈(checker) 지적 시험 — 숨김 · 반 하나 · 특수문자 · 겹치는 일정 · 요청 한도 · 꺼진 보고서 링크
  { name: '14-edge', q: 't=edge&v=report', has: ['! 지각', '<img src=x onerror=alert(1)> 꺾쇠 & "따옴표"', '과제'], not: ['학습결과', '테스트', 'undefined'], domNot: ['<img', 'class="pick'] },
  { name: '15-edge-letter', q: 't=edge&open=letter-2026-12', has: ['<img src=x onerror=alert(1)>특강', '중2 영어 클리닉 휴원'], not: ['undefined'], domNot: ['<img'], count: ['class="bar" style="top:', 5] },
  { name: '25-doc', q: 't=edge&open=letter-2026-12', has: ['보충 수업 안내', '굵게 쓴 글', '좋은 링크', '나쁜 링크', '첫째 줄', '준비물 챙기기', '기말 총정리'], not: ['undefined'], domNot: ['<img', 'javascript:', 'alert(1)</'], count: ['<li>', 4] },
  { name: '16-busy', q: 't=busy&v=report', has: ['일부를 못 불러왔어요'], not: ['undefined'] },
  { name: '18-zero', q: `open=report-${id(28)}`, has: ['내준 과제 없음', '2026년 9월'], not: ['undefined', 'NaN'] },
  // 수강료 · 영수증(feeView · receiptView) · 판 39 값이 없는 옛 보고서
  { name: '19-fee', q: 'open=fee-2026-12', has: ['수강료', '납부할 금액', '380,000원', '미납', '12월 10일까지', '교습비', '이번 달 할인 (형제)', '−20,000원', '입금 안내', '학원에 전화'], not: ['undefined', 'NaN'] },
  { name: '20-fee-nov', q: 'open=fee-2026-11', has: ['완납', '납부 확인서 ›', '카드', '계좌이체'], not: ['undefined', 'NaN'] },
  { name: '21-receipt', q: 'v=rcp&id=00000000-0000-4000-8000-00000000f003', has: ['교습비 납부 확인서', '현금영수증 또는 카드 결제 내역', '2026-0031', '260,000원', '240,000원', '교재비 15,000원은 영수증 밖', '인쇄 · PDF 저장', '‹ 수강료'], not: ['undefined', 'NaN'] },
  { name: '22-receipt-canceled', q: 'v=rcp&id=00000000-0000-4000-8000-00000000f004', has: ['취소된 결제', '2026-0030'], not: ['undefined'] },
  { name: '23-old-monthly', q: `t=old&open=report-${id(27)}`, has: ['테스트 점수', '87.5', '반 평균', '과제 이행', '▼ 전월대비 -0.2점'], not: ['undefined', 'NaN'] },
  { name: '24-old-cal', q: `t=old&v=cal&cls=${encodeURIComponent('중2 수학 A반')}&m=2026-10`, has: ['2026년 10월', '보강'], not: ['undefined', 'NaN'] },
  { name: '17-gone-open', q: 'open=report-' + id(999), has: ['링크가 꺼졌습니다'], not: ['이 보고서는 볼 수 없습니다'] },
];
function url(c) {
  const base = 'file:///' + PAGE.replace(/\\/g, '/');
  const qs = [c.demo === false ? '' : 'demo=1', c.q].filter(Boolean).join('&');
  return base + (qs ? '?' + qs : '');
}
function run(args) { return execFileSync(BIN, ['--headless=new', ...require('./browser-path.cjs').extraArgs(), '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--virtual-time-budget=4000', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); }
// 오류 잡기: 페이지 앞에 onerror를 붙인 사본을 만들어 엶
const tmp = path.join(path.dirname(PAGE), '_test.html');
const shotW = 390; // headless 창은 최소 폭이 500쯤이라, 캡처는 #app 폭을 390으로 묶어 찍음
fs.writeFileSync(tmp, fs.readFileSync(PAGE, 'utf8').replace('<script>', '<script>window.onerror=function(m){document.documentElement.setAttribute("data-err",String(m));};</script><script>'));
const tmpShot = path.join(path.dirname(PAGE), '_shot.html');
fs.writeFileSync(tmpShot, fs.readFileSync(tmp, 'utf8').replace('</head>', `<style>#app{max-width:${shotW}px!important;margin:0!important}body{background:#fff}</style></head>`));
let bad = 0;
const shot = process.argv.indexOf('--shot') >= 0 ? process.argv[process.argv.indexOf('--shot') + 1] : null;
try {
  for (const c of CASES) {
    const u = url(c).replace('index.html', '_test.html');
    const dom = run(['--dump-dom', u]);
    const err = /data-err="([^"]*)"/.exec(dom);
    const text = dom.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ');
    const miss = c.has.filter((s) => !text.includes(s)), extra = c.not.filter((s) => new RegExp('(^|[^A-Za-z])' + s + '($|[^A-Za-z])').test(text));
    const body = dom.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '');
    (c.domNot || []).forEach((x) => { if (body.includes(x)) extra.push('DOM ' + x); });
    if (c.count) { const k = body.split(c.count[0]).length - 1; if (k < c.count[1]) miss.push(`${c.count[0]} ${k}개(${c.count[1]}개 이상)`); }
    const ok = !err && !miss.length && !extra.length;
    if (!ok) bad++;
    console.log((ok ? 'ok   ' : 'FAIL ') + c.name + (err ? ' 오류: ' + err[1] : '') + (miss.length ? ' 없음: ' + miss.join(' | ') : '') + (extra.length ? ' 나오면 안 됨: ' + extra.join(' | ') : ''));
    if (shot) { fs.mkdirSync(shot, { recursive: true }); run(['--force-device-scale-factor=1', '--window-size=' + shotW + ',1500', '--screenshot=' + path.join(shot, c.name + '.png'), u.replace('_test.html', '_shot.html')]); }
  }
} finally { fs.unlinkSync(tmp); fs.unlinkSync(tmpShot); }
console.log(bad ? `\n${bad}개 틀림` : `\n${CASES.length}개 모두 맞음`);
process.exit(bad ? 1 : 0);
