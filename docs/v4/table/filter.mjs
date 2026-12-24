// 필터 · 찾기 — 순수 계산(그리기 없음). 표가 받은 줄에서 무엇을 보일지만 정한다. 어느 메뉴의 표인지 모른다.
//   필터 값(보기 설정과 같이 저장) = { any 하나라도 맞으면(기본 = 모두 맞아야), rules [[열, 조건 이름, 값]] } — 값 = 글 · 고르기는 [값 …] · 사이 · 기간은 [처음, 끝](한쪽은 비워도 됨)
//   kindOf(열 선언) → 열 성격 text · num · date · sel · check · ""(거를 수 없음) · OPS[성격] = [[조건 이름, 글]] · first(열, 성격) → 처음 조건
//   clean(값, 성격(열)) → 다듬은 필터 값(없는 열 · 모르는 조건 · 망가진 칸은 버림) · alike(값, 성격(열)) → 견줄 꼴 · live(조건) = 값이 다 적혀 실제로 거르는 조건인가
//   filterTest(필터 값, 성격(열), 값(줄, 열), 오늘 'YYYYMMDD') → (줄 → 맞음) 또는 null(거르지 않음) · sayRule(조건, 성격, 열 이름) → 칩 글
//   findIn(찾는 글, 조합 중, 줄들, 줄 → 칸들) → (줄 → 맞음) 또는 null = 화면이 쓰는 것
//   findTest(찾는 글, 조합 중, 글 그대로) → ([{ t 칸에 보이는 글, name 이름 열, date 날짜 열 }] → 맞음) 또는 null
//   pinIds(필터 값, 선택지(열)) → 저장할 값(고른 옵션의 서버 번호를 넷째 칸에) · byIds(저장한 값, 선택지(열)) → 번호로 지금 이름을 찾은 값 · renamed(필터 값, 열, 앞 이름, 새 이름) — 옵션 이름을 바꿔도 저장한 필터가 따라감
//   given(필터 값, 성격(열)) → { 열: 값 } 걸린 필터가 하나로 정해 주는 값(새 줄에 미리 넣을 것) — 고르기 한 개 '이다' · 글 '이다' · 숫자 '같음' · 체크함
// 규칙: 서버 저장소 docs/기준/화면/모듈기획/3-01-검색 · 3-02-필터 · 보기-어긋남-261219.md 8장
// 작동 원리 원본: tools/menus/parts/core/06-js.txt(defRule · 조건 맞추기 — 이후 · 이전은 그날도 듦) · 05-js.txt(칩 글)
import { span } from "../core/span.mjs?v=dd1b7c71";
export const FILTER_MAX = 50;   /* 칩 개수는 막지 않음(대표 261224) — 망가진 저장값만 자름 */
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
  if (I === '고르기' || (I === '글' && (c.opts || c.sift))) return 'sel';
  if (I === '긴글') return 'text';
  return I === '글' ? (NUM.includes(c.kind) ? 'num' : 'text') : I === '체크' ? 'check' : I === '날짜' && c.kind !== '시각' ? 'date' : '';
}
/* 거를 때의 선택지 = 고르기의 선택지, 못 고치는 칸(담당강사 …)이면 지금 줄에 있는 값(sift) */
export const siftOpts = (c) => c.opts || c.sift;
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

/* 견줄 때의 꼴: 같은 조건이면 고른 차례 · 조건 차례가 달라도 같은 값. 조건이 없으면 null */
/* 조건의 차례는 뜻이 없지만 칩의 차례는 뜻이 있음(머리에 놓이는 차례) — line */
export const alike = (f, kind) => (f && f.rules.length ? { line: f.rules.filter((r) => isChip(r, kind)).map((r) => r[0]), any: f.rules.length > 1 && !!f.any, rules: f.rules.map((r) => (shape(kind(r[0]), r[1]) === 'many' ? [r[0], r[1], r[2].slice().sort()] : r)).map((r) => JSON.stringify(r)).sort() } : null);
const eachRule = (f, fn) => Object.assign({}, f, { rules: (f && Array.isArray(f.rules) ? f.rules : []).map(fn) }), idOf = (o) => (o && o.id) || '';
export const pinIds = (f, opts) => eachRule(f, (r) => { const L = Array.isArray(r[2]) ? opts(r[0]) || [] : [], ids = L.length ? r[2].map((v) => idOf(L.find((o) => o.v === v))) : []; return ids.some(Boolean) ? r.slice(0, 3).concat([ids]) : r; });
export const byIds = (f, opts) => eachRule(f, (r) => { if (!Array.isArray(r) || !Array.isArray(r[3]) || !Array.isArray(r[2])) return r; const L = opts(r[0]) || []; return [r[0], r[1], r[2].map((v, i) => { const o = r[3][i] && L.find((x) => x.id === r[3][i]); return o ? o.v : v; })]; });
export const renamed = (f, col, from, to) => eachRule(f, (r) => (r[0] === col && Array.isArray(r[2]) ? [r[0], r[1], r[2].map((v) => (v === from ? to : v))] : r));
export function given(f, kind) {
  const R = f.rules.filter(live), out = {}; if (f.any && R.length > 1) return out;
  R.forEach(([k, op, v]) => { const K = kind(k); if (K === 'sel' ? op === 'is' && v.length === 1 : (K === 'text' && op === 'is') || (K === 'num' && op === 'eq')) out[k] = K === 'sel' ? v[0] : v; else if (K === 'check' && op === 'on') out[k] = true; });
  return out;
}

// ── 맞음 판정 ──
const low = (t) => t.toLowerCase(), slim = (t) => t.replace(/[-,\s]/g, '');
/* 글이 들었나: 줄표 · 쉼표 · 띄어쓰기는 빼고 쳐도 됨 */
const has = (t, q) => { t = low(t); q = low(q.trim()); const s = slim(q); return t.includes(q) || (s !== '' && slim(t).includes(s)); };
const same = (a, b) => { const k = (t) => (/^[\d\s-]+$/.test(t) ? t.replace(/\D/g, '') : low(t.trim())); return k(a) === k(b); };
const num = (t) => { const s = t.replace(/[^0-9.-]/g, ''); return s === '' ? NaN : Number(s); };
const day = (t) => { const m = t.match(/(\d{4})\D+(\d{1,2})(?:\D+(\d{1,2}))?/); return m ? m[1] + m[2].padStart(2, '0') + (m[3] || '01').padStart(2, '0') : ''; };
export const ymd = (d) => String(d.getFullYear()) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
/* 이번 주 = 달력의 한 주와 같음(환경 설정의 한 주 시작 요일) */
function week(now) { const w = span("week", now.slice(0, 4) + "-" + now.slice(4, 6) + "-" + now.slice(6)), at = (d) => d.replace(/-/g, ""); return [at(w.from), at(w.to)]; }
function pass(kind, op, want, v, now) {
  const t = str(v);
  if (op === 'empty') return t === ''; if (op === 'some') return t !== '';
  if (kind === 'check') return (v === true || t === 'true') === (op === 'on');
  if (kind === 'sel') { const hit = want.some((x) => [', ', ' · '].some((s) => (s + t + s).includes(s + x + s))); return op === 'is' ? hit : !hit; }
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

// ── 필터 칩 = '고르기 · 이다' 조건 ──
//   isChip(조건, 성격(열)) · chipOn(필터 값, 열) → 그 열의 칩을 더함 · chipOff → 뺌 · bare(필터 값, 성격) → 칩은 두고 고른 값과 나머지 조건만 비움
//   chipVals(필터 값, 성격) → { 열: [값] } · withVals(필터 값, 성격, { 열: [값] }) → 칩의 값을 바꾼 필터 값(칩이 없으면 값이 있을 때만 더함)
export const isChip = (r, kind) => r[1] === 'is' && kind(r[0]) === 'sel';
export const chipOn = (f, k) => ({ any: f.any, rules: f.rules.concat([[k, 'is', []]]) });
export const chipOff = (f, k) => { const rules = f.rules.filter((r) => !(r[0] === k && r[1] === 'is')); return { any: rules.length > 1 && f.any, rules }; };
/* 칩의 차례를 keys 차례로 — 칩이 아닌 조건은 제자리 */
export function chipSort(rules, kind, keys) { const at = (r) => { const i = keys.indexOf(r[0]); return i < 0 ? keys.length : i; }, L = rules.filter((r) => isChip(r, kind)).sort((a, b) => at(a) - at(b)); return rules.map((r) => (isChip(r, kind) ? L.shift() : r)); }
export const bare = (f, kind) => ({ any: false, rules: f.rules.filter((r) => isChip(r, kind)).map((r) => [r[0], 'is', []]) });
export const chipVals = (f, kind) => Object.fromEntries(f.rules.filter((r) => isChip(r, kind)).map((r) => [r[0], r[2].filter(Boolean)]));
export function withVals(f, kind, V) {
  const seen = new Set(), rules = f.rules.map((r) => { if (!isChip(r, kind) || !V[r[0]] || seen.has(r[0])) return r; seen.add(r[0]); return [r[0], 'is', V[r[0]]]; });
  return { any: f.any, rules: rules.concat(Object.entries(V).filter(([k, L]) => L.length && !seen.has(k) && kind(k) === 'sel').map(([k, L]) => [k, 'is', L])) };
}

// ── 찾기 ──
const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], JUNG = 'ㅏ ㅐ ㅑ ㅒ ㅓ ㅔ ㅕ ㅖ ㅗ ㅗㅏ ㅗㅐ ㅗㅣ ㅛ ㅜ ㅜㅓ ㅜㅔ ㅜㅣ ㅠ ㅡ ㅡㅣ ㅣ'.split(' '), JONG = ' ㄱ ㄲ ㄱㅅ ㄴ ㄴㅈ ㄴㅎ ㄷ ㄹ ㄹㄱ ㄹㅁ ㄹㅂ ㄹㅅ ㄹㅌ ㄹㅍ ㄹㅎ ㅁ ㅂ ㅂㅅ ㅅ ㅆ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ'.split(' ');
const spell = (t, fn) => t.replace(/[가-힣]/g, (c) => { const n = c.charCodeAt(0) - 0xac00; return fn(CHO[Math.floor(n / 588)], JUNG[Math.floor(n / 28) % 21], JONG[n % 28]); });
const keys = (t) => spell(t, (a, b, c) => a + b + c), heads = (t) => spell(t, (a) => a);
/* 띄어 쓴 낱말은 모두 들어 있어야 함(칸은 달라도 됨) · 초성만 치면 이름 열에서도 · 조합 중(typing)에는 친 자모까지만 맞으면 됨(글자가 완성되기 전에 줄이 다 사라지지 않게) */
export function findTest(q, typing, whole) {
  const W = (whole ? [q.trim()] : q.trim().split(/\s+/)).filter(Boolean); if (!W.length) return null;
  const hit = (w) => (c) => { const t = c.date ? c.t + ' ' + c.t.replace(/^\d{4}\D(\d{1,2}).*/, (_, m) => +m + '월') : c.t; return has(t, w) || (c.name && /^[ㄱ-ㅎ]+$/.test(w) && heads(t).includes(w)) || (typing && low(keys(t)).includes(low(keys(w)))); };
  return (cells) => W.every((w) => cells.some(hit(w)));
}
/* 줄 여럿에서 찾기: 친 글이 띄어쓰기까지 한 칸에 그대로 든 줄이 있으면 그 줄만("학생 02"에 번호가 02인 다른 학생이 섞이지 않게), 없으면 낱말마다 */
export function findIn(q, typing, items, cells) {
  const all = findTest(q, typing), one = all && /\S\s+\S/.test(q) ? findTest(q, typing, true) : null, f = one && items.some((x) => one(cells(x))) ? one : all;
  return f && ((x) => f(cells(x)));
}
