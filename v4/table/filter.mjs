// 필터 · 찾기 — 순수 계산(그리기 없음). 표가 받은 줄에서 무엇을 보일지만 정한다. 어느 메뉴의 표인지 모른다.
//   필터 값(보기 설정과 같이 저장) = { any 하나라도 맞으면(기본 = 모두 맞아야), rules [[열, 조건 이름, 값]] } — 값 = 글 · 고르기는 [값 …] · 사이 · 기간은 [처음, 끝](한쪽은 비워도 됨)
//   kindOf(열 선언) → 열 성격 text · num · date · sel · check · ""(거를 수 없음) · OPS[성격] = [[조건 이름, 글]] · first(열, 성격) → 처음 조건
//   clean(값, 성격(열)) → 다듬은 필터 값(없는 열 · 모르는 조건 · 망가진 칸은 버림) · live(조건) = 값이 다 적혀 실제로 거르는 조건인가
//   filterTest(필터 값, 성격(열), 값(줄, 열), 오늘 'YYYYMMDD') → (줄 → 맞음) 또는 null(거르지 않음) · sayRule(조건, 성격, 열 이름) → 칩 글
//   findTest(찾는 글, 조합 중) → ([{ t 칸에 보이는 글, name 이름 열, date 날짜 열 }] → 맞음) 또는 null
// 규칙: 서버 저장소 docs/기준/화면/모듈기획/3-01-검색 · 3-02-필터 · 보기-어긋남-261219.md 8장
// 작동 원리 원본: tools/menus/parts/core/06-js.txt(defRule · 조건 맞추기 — 이후 · 이전은 그날도 듦) · 05-js.txt(칩 글)
export const FILTER_MAX = 8;
const NUM = ['숫자', '금액', '단위'], EMPTY = [['empty', '비어 있음'], ['some', '비어 있지 않음']];
export const OPS = {
  text: [['has', '포함'], ['is', '이다'], ['not', '아님']].concat(EMPTY),
  num: [['ge', '이상'], ['le', '이하'], ['eq', '같음'], ['mid', '사이']].concat(EMPTY),
  date: [['ge', '이후'], ['le', '이전'], ['mid', '기간'], ['today', '오늘'], ['week', '이번 주'], ['month', '이번 달']].concat(EMPTY),
  sel: [['is', '이다'], ['not', '아님']].concat(EMPTY),
  check: [['on', '체크함'], ['off', '체크 안 함']],
};
const BARE = ['empty', 'some', 'today', 'week', 'month', 'on', 'off'];   /* 값 없이 되는 조건 */
export const shape = (kind, op) => (BARE.includes(op) ? '' : op === 'mid' ? 'two' : kind === 'sel' ? 'many' : 'one');
export function kindOf(c) {
  const I = c.input || '글';
  if (I === '고르기' || (I === '글' && c.opts)) return 'sel';
  if (I === '긴글') return 'text';
  return I === '글' ? (NUM.includes(c.kind) ? 'num' : 'text') : I === '체크' ? 'check' : I === '날짜' && c.kind !== '시각' ? 'date' : '';
}
const str = (v) => (v == null ? '' : Array.isArray(v) ? v.join(', ') : String(v));
const blank = (kind, op) => ({ '': '', one: '', two: ['', ''], many: [] })[shape(kind, op)];
export const first = (col, kind) => [col, OPS[kind][0][0], blank(kind, OPS[kind][0][0])];
/* 조건을 바꿈: 값의 꼴이 같으면 적은 값은 그대로 */
export const withOp = (r, kind, op) => [r[0], op, shape(kind, op) === shape(kind, r[1]) ? r[2] : blank(kind, op)];

export function clean(v, kind) {
  const rules = [];
  (v && Array.isArray(v.rules) ? v.rules : []).forEach((r) => {
    const k = Array.isArray(r) && typeof r[0] === 'string' ? kind(r[0]) : ''; if (!k || !OPS[k].some((x) => x[0] === r[1])) return;
    const s = shape(k, r[1]), one = (x) => (typeof x === 'string' || typeof x === 'number' ? String(x) : ''), L = Array.isArray(r[2]) ? r[2].map(one) : [];
    rules.push([r[0], r[1], s === 'one' ? one(r[2]) : s === 'two' ? [L[0] || '', L[1] || ''] : s === 'many' ? L.filter(Boolean) : '']);
  });
  rules.splice(FILTER_MAX); return { any: rules.length > 1 && !!v.any, rules };
}
export const live = (r) => BARE.includes(r[1]) || (Array.isArray(r[2]) ? r[2].some(Boolean) : r[2] !== '');

// ── 맞음 판정 ──
const low = (t) => t.toLowerCase(), slim = (t) => t.replace(/[-,\s]/g, '');
/* 글이 들었나: 줄표 · 쉼표 · 띄어쓰기는 빼고 쳐도 됨 */
const has = (t, q) => { t = low(t); q = low(q.trim()); const s = slim(q); return t.includes(q) || (s !== '' && slim(t).includes(s)); };
const same = (a, b) => { const k = (t) => (/^[\d\s-]+$/.test(t) ? t.replace(/\D/g, '') : low(t.trim())); return k(a) === k(b); };
const num = (t) => { const s = t.replace(/[^0-9.-]/g, ''); return s === '' ? NaN : Number(s); };
const day = (t) => { const m = t.match(/(\d{4})\D+(\d{1,2})(?:\D+(\d{1,2}))?/); return m ? m[1] + m[2].padStart(2, '0') + (m[3] || '01').padStart(2, '0') : ''; };
export const ymd = (d) => String(d.getFullYear()) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
/* 이번 주 = 월요일부터 일요일 */
function week(now) { const d = new Date(+now.slice(0, 4), now.slice(4, 6) - 1, +now.slice(6)), at = (n) => ymd(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)), m = -((d.getDay() + 6) % 7); return [at(m), at(m + 6)]; }
function pass(kind, op, want, v, now) {
  const t = str(v);
  if (op === 'empty') return t === ''; if (op === 'some') return t !== '';
  if (kind === 'check') return (v === true || t === 'true') === (op === 'on');
  if (kind === 'sel') { const L = Array.isArray(v) ? v.map(String) : t.split(', '), hit = L.some((x) => want.includes(x)); return op === 'is' ? hit : !hit; }
  if (kind === 'text') return op === 'has' ? has(t, want) : same(t, want) === (op === 'is');
  const of = kind === 'num' ? num : day, x = of(t); if (x === '' || Number.isNaN(x)) return false;
  if (op === 'today') return x === now; if (op === 'month') return x.slice(0, 6) === now.slice(0, 6);
  const [a, b] = op === 'week' ? week(now) : op === 'mid' ? want.map((w) => (w === '' ? null : of(w))) : [op === 'le' ? null : of(want), op === 'ge' ? null : of(want)];
  return (a === null || x >= a) && (b === null || x <= b);
}
export function filterTest(f, kind, value, now) {
  const R = f.rules.filter(live); if (!R.length) return null;
  const ok = (row) => (r) => pass(kind(r[0]), r[1], r[2], value(row, r[0]), now);
  return (row) => (f.any ? R.some(ok(row)) : R.every(ok(row)));
}
export function sayRule(r, kind, name) {
  const label = OPS[kind].find((x) => x[0] === r[1])[1], v = kind === 'num' ? [].concat(r[2]).map((x) => (x === '' ? '' : num(x).toLocaleString('ko'))) : r[2];
  return name + ' ' + (shape(kind, r[1]) === '' ? label : r[1] === 'mid' ? v.join(' ~ ') : kind === 'sel' && r[1] === 'is' ? v.join(' · ') : (Array.isArray(v) ? v.join(' · ') : v) + ' ' + label);
}

// ── 찾기 ──
const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], JUNG = 'ㅏ ㅐ ㅑ ㅒ ㅓ ㅔ ㅕ ㅖ ㅗ ㅗㅏ ㅗㅐ ㅗㅣ ㅛ ㅜ ㅜㅓ ㅜㅔ ㅜㅣ ㅠ ㅡ ㅡㅣ ㅣ'.split(' '), JONG = ' ㄱ ㄲ ㄱㅅ ㄴ ㄴㅈ ㄴㅎ ㄷ ㄹ ㄹㄱ ㄹㅁ ㄹㅂ ㄹㅅ ㄹㅌ ㄹㅍ ㄹㅎ ㅁ ㅂ ㅂㅅ ㅅ ㅆ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ'.split(' ');
const spell = (t, fn) => t.replace(/[가-힣]/g, (c) => { const n = c.charCodeAt(0) - 0xac00; return fn(CHO[Math.floor(n / 588)], JUNG[Math.floor(n / 28) % 21], JONG[n % 28]); });
const keys = (t) => spell(t, (a, b, c) => a + b + c), heads = (t) => spell(t, (a) => a);
/* 띄어 쓴 낱말은 모두 들어 있어야 함(칸은 달라도 됨) · 초성만 치면 이름 열에서도 · 조합 중(typing)에는 친 자모까지만 맞으면 됨(글자가 완성되기 전에 줄이 다 사라지지 않게) */
export function findTest(q, typing) {
  const W = q.trim().split(/\s+/).filter(Boolean); if (!W.length) return null;
  const hit = (w) => (c) => { const t = c.date ? c.t + ' ' + c.t.replace(/^\d{4}\D(\d{1,2}).*/, (_, m) => +m + '월') : c.t; return has(t, w) || (c.name && /^[ㄱ-ㅎ]+$/.test(w) && heads(t).includes(w)) || (typing && low(keys(t)).includes(low(keys(w)))); };
  return (cells) => W.every((w) => cells.some(hit(w)));
}
