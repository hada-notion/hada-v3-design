// node gen-p56.cjs <out> [높이] — C-P56 계산 칸(cols[].calc) 입력 값 규격 (2-1-62, 2-3-22 ⑱, 대표 261213 "부품 작업 쭉 진행")
// 코드 = tools/menus/parts/calc-lib.js (블록 '계산 칸' — cxNum · cxCalc · cxFn · cxCols). 코어는 안 바뀜 — 화면이 cols: this.cxCols([…]) 한 번 감쌈. 새 마크업 없음 — 값 · 규칙만.
const L = require("./parts-lib2.cjs");
const { card, note, tbl, page } = L;
const m = (t) => `<span style="font-family:ui-monospace,Consolas,monospace;font-size:11px">${t}</span>`;

const c01 = card("01", "계산 칸 calc — 입력 값 규격", "칸 명세에 <code>calc: { op, of, … }</code> 한 줄 — 학교 시험 성적의 평균 · 합계 · 등급 · 백분률을 저장하지 않고 줄을 읽을 때 계산한다.",
  "<code>cols: this.cxCols([ … ])</code>로 칸 목록을 한 번 감싸면 get이 없는 calc 칸이 get으로 바뀌고 읽기 전용(ro)이 된다. 정렬 · 거르기 · 카드 · 보조창이 같은 get을 읽음. 화면에 새 계산 코드를 쓰지 않는다(손글 평균 · 등급 계산은 이 한 줄로).",
  tbl(["op", "뜻", "of(칸 이름)", "빈 칸이 있으면"], [
    [m("sum · avg · min · max"), "합 · 평균 · 가장 작은 값 · 가장 큰 값", "여러 칸", "숫자가 든 칸만 셈(min 옵션으로 최소 개수)"],
    [m("count"), "숫자가 든 칸 수", "여러 칸", "0이면 빈 글(empty)"],
    [m("wavg"), "가중 평균 = Σ(값 × w) ÷ Σw", "여러 칸 + <code>w</code> 같은 길이", "빈 칸은 빼고 그 가중치도 뺌"],
    [m("diff"), "of[0] − of[1]", "정확히 둘", "하나라도 비면 빈 글"],
    [m("ratio"), "of[0] ÷ of[1] (<code>pct: true</code>면 ×100, 기본 소수 1자리). 서버 <code>school_scores.percent = round(rank ÷ takers × 100, 1)</code>와 같은 식", "정확히 둘", "하나라도 비거나 나누는 값이 0이면 빈 글"],
    [m("band"), "구간 글 — <code>bands: [[최소, '글'], …]</code> 큰 최소부터 첫 맞음 (예 등급 <code>'1등급'</code> 꼴, 서버 규칙 <code>^[1-5]등급$</code>)", "하나", "비면 빈 글, 어느 구간에도 안 맞으면 <code>below</code>"],
  ], [140, 300, 130, 190]) + `<div style="height:8px"></div>` +
  tbl(["옵션", "뜻", "없으면"], [
    [m("round"), "소수 자릿수(반올림). 0보다 크면 <code>toFixed</code> 글(예 '86.0')", "avg · wavg · diff = 그대로, ratio + pct = 1"],
    [m("min"), "숫자가 든 칸이 이만큼 이상일 때만(합 · 평균류)", "1"],
    [m("empty"), "계산할 수 없을 때 보일 글", "빈 글"],
    [m("unit"), "값 뒤에 붙일 글('점' · '%')", "없음"],
    [m("below"), "band — 어느 구간에도 안 맞을 때 글", "빈 글"],
  ], [110, 380, 170]) + `<div style="height:8px"></div>` + note("입력 값 읽기: <code>88</code> · <code>'88점'</code> · <code>'2등급'</code> 모두 숫자로 읽고, 빈 글 · 글 · null은 빈 칸. 명세를 만들 때 모르는 op · 없는 칸 이름 · 길이가 안 맞는 <code>w</code>는 오류(조용히 틀리지 않게)."));

const c02 = card("02", "점수 입력 격자에도 — cxFn", "공용 점수 입력 격자(명세 <code>grid.calc[].fn</code>)의 줄 끝 계산 칸도 같은 규칙으로.",
  "<code>calc: [{ h: '평균 등급', fn: this.cxFn({ op: 'avg', round: 1, empty: '-' }) }]</code> — 입력 칸 값 배열을 받아 값을 돌려줌(지금 시험성적의 손글 <code>(vals) =&gt; …toFixed(1)</code>과 같은 결과). 옮기기는 각 메뉴 몫 — 이 장은 부품까지.",
  tbl(["함수", "하는 일"], [
    [m("cxCols(칸 목록)"), "calc 칸 → get + ro. 칸 이름 확인 · 오류는 여기서"],
    [m("cxCalc(S, 값 배열)"), "규칙(S = calc 객체)과 숫자 배열(비면 null) → 값"],
    [m("cxFn(S)"), "값 배열(글 가능) → 값. 입력 격자 calc fn용"],
    [m("cxNum(값)"), "숫자 읽기('88점' → 88, 빈 글 · 글 → null)"],
  ], [160, 460]));

const c03 = card("03", "명세 예 · 쓰는 곳", "학교 › 시험성적 등 점수 · 등급 · 비율이 나오는 표.",
  "예 셋(한 칸에 한 줄):<br><code>{ name: '평균 %', type: 'text', calc: { op: 'ratio', of: ['평균', '만점'], pct: true, round: 0, unit: '%' } }</code><br><code>{ name: '평균 구간', type: 'text', calc: { op: 'band', of: ['평균'], bands: [[90, '1등급'], [80, '2등급'], [0, '5등급']] } }</code><br><code>{ name: '합', type: 'text', calc: { op: 'sum', of: ['국어', '영어'], empty: '-' } }</code>",
  tbl(["메뉴", "지금", "옮길 때"], [
    ["학교 › 시험성적", "exam-extra 손글 평균(<code>avg</code> 함수 · exList · 격자 calc fn)", "칸 계산 = <code>calc</code>, 격자 = <code>cxFn</code>"],
    ["수업 › 테스트", "시험 점수 평균 · 등급 표시", "같은 <code>calc</code> — 점수 칸은 그 표의 칸 이름"],
    ["서버 전환", "서버 <code>school_scores</code> 값 읽기", "서버가 주는 칸은 그대로 읽고, 서버가 계산하는 <code>percent</code>는 화면 계산과 같은 식(ratio + pct)이라 값이 같음"],
  ], [150, 250, 220]) + `<div style="height:8px"></div>` + note("서버 이름 확인(기록 저장소 읽기만): <b>school_scores</b> 칸 <code>score · rank · takers · percent(계산) · grade_rank('N등급') · grade_name · event_id · school_id · student_id · area_id</code>. 이 부품은 서버 이름 · 값을 바꾸지 않고, 계산은 화면 값(?srv=0)에서만 — 서버 모드(?srv=1)는 서버가 준 값을 읽는 칸이 먼저."));

L.fs.writeFileSync(process.argv[2], page("C-P56 · 계산 칸", "C-P56 · 계산 칸", "명세 칸 한 줄로 평균 · 합계 · 등급 · 백분률 — 저장하지 않고 읽을 때 계산한다.", [c01, c02, c03].join(""), +process.argv[3] || undefined));
console.log("ok");
