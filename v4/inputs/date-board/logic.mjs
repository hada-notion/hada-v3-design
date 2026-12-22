// 입력기 ④ 날짜 판 — 작동 층. 판(달력 · 시 분 목록)은 웹 부품 <hada-range>(같은 폴더 hada-range.js)가 스스로 그리고 돈다.
// 여기는 그 앞뒤만 맡는다: 자리가 넘긴 것 → 부품 속성 한 벌, 부품이 낸 사건 → 효과, 글로 친 날짜 · 기간 풀이.
// 꼴 다섯: date 날짜 · datetime 날짜 + 시각 · range 기간 · month 달 · time 시각.
// 값 글(자리와 주고받는 꼴): '2027.01.04' · '2027.01.04 14:30' · '2027.01.04 ~ 2027.01.08' · '2027.01' · '14:30'. 비움 = ''.
// 값 묶음(부품과 주고받는 꼴): { s 'YYYY-MM-DD'(달은 'YYYY-MM'), ts 'HH:mm', e, te }.

const KIND = { date: 'date', datetime: 'datetime', range: 'range', month: 'month', time: 'time', '날짜': 'date', '날짜시각': 'datetime', '기간': 'range', '달': 'month', '시각': 'time' };
const p2 = (n) => String(n).padStart(2, '0');
const W = ['일', '월', '화', '수', '목', '금', '토'];
const EMPTY = () => ({ s: '', ts: '', e: '', te: '' });

// ── 글로 친 날짜 풀이(표 칸 · 정보 줄이 받던 꼴 전부) ──
// 20270104 · 2027-1-4 · 2027/1/4 · 2027.01.04(월) · 2027 1 4 → '2027.01.04'. 시각을 받는 꼴이면 202701041430 · '2027.1.4 14:30' → '2027.01.04 14:30'.
// 못 읽으면 친 글 그대로 돌려준다(dayErr 가 막음).
export function dayNorm(v, withTime) {
  const x = String(v == null ? '' : v).trim().replace(/\s*\([일월화수목금토]\)/, '');
  const m = x.match(/^(\d{4})(\d{2})(\d{2})(?:\s*(\d{2}):?(\d{2}))?$/)
    || x.match(/^(\d{4})\s*[.\-/]\s*(\d{1,2})\s*[.\-/]\s*(\d{1,2})\.?(?:\s+(\d{1,2}):(\d{2}))?$/)
    || x.match(/^(\d{4})[.\-/ ]?(\d{1,2})[.\-/ ]?(\d{1,2})\.?(?:[ T]?(\d{1,2}):?(\d{2}))?$/);
  if (!m) return x;
  return m[1] + '.' + p2(m[2]) + '.' + p2(m[3]) + (withTime && m[4] != null ? ' ' + p2(m[4]) + ':' + m[5] : '');
}
// 저장 꼴인지 · 있는 날짜인지. 맞으면 ''.
export function dayErr(v) {
  const x = String(v || '').trim(); if (!x) return '';
  const m = x.match(/^(\d{4})\.(\d{2})\.(\d{2})(?: (\d{2}):(\d{2}))?$/);
  if (!m) return '예: 2026.12.08 14:30 꼴로 적어 주세요';
  const dt = new Date(+m[1], +m[2] - 1, +m[3]);
  if (dt.getMonth() !== +m[2] - 1 || dt.getDate() !== +m[3] || (m[4] && (+m[4] > 23 || +m[5] > 59))) return '없는 날짜·시각이에요';
  return '';
}
// 부품의 칸 하나(날짜 칸 'd' · 시각 칸 't')에 틀린 글이 남았을 때 보일 오류 글. lim = 꼴은 맞는데 고를 수 없는 날(min · max 밖).
export function fieldErr(kind, part, text, lim) {
  if (part === 't') return '예: 14:30 꼴로 적어 주세요';
  if (KIND[kind] === 'month') return lim ? '고를 수 없는 달입니다' : '예: 2026.12 꼴로 적어 주세요';
  if (lim) return '고를 수 없는 날짜입니다';
  const e = dayErr(dayNorm(text)); return e && !/꼴/.test(e) ? e : '예: 2026.12.08 꼴로 적어 주세요';
}
// 달: 202701 · 2027-1 · 2027.01 → '2027.01'. 못 읽으면 ''.
export function monthNorm(v) { const m = String(v == null ? '' : v).trim().match(/^(\d{4})\s*[.\-/]?\s*(\d{1,2})$/); return m && +m[2] >= 1 && +m[2] <= 12 ? m[1] + '.' + p2(m[2]) : ''; }
// 달을 치는 동안: 숫자만 쳐도 점이 붙음(202612 → 2026.12). 월 첫 자리가 2 이상이면 0을 붙이고, 1~12 밖 두 자리는 받지 않음.
export function monthTyping(t) {
  const d = String(t || '').replace(/\D/g, '').slice(0, 6); let out = d.length > 4 ? d.slice(0, 4) + '.' + d.slice(4) : d;
  if (d.length === 5 && +d[4] > 1) out = d.slice(0, 4) + '.0' + d[4];
  if (d.length === 6 && (+d.slice(4) < 1 || +d.slice(4) > 12)) out = out.slice(0, 6);
  return out;
}
// 시각: 1430 · 14:30 · 9:05 → 'HH:mm'. 분은 단위(step, 기본 5)에 가장 가까운 값으로. 못 읽으면 ''.
export function timeNorm(v, step) {
  const m = /^(\d{1,2}):?(\d{2})$/.exec(String(v == null ? '' : v).trim()); if (!m) return '';
  const h = +m[1]; let n = +m[2]; if (!(h < 24 && n < 60)) return '';
  const sp = step >= 1 && step <= 60 ? step : 5; n = Math.round(n / sp) * sp; if (n >= 60) n = Math.floor(59 / sp) * sp;
  return p2(h) + ':' + p2(n);
}

// ── 기간 풀이(글 ↔ 묶음, 점 꼴) ──
export const rngDay = (t) => { const d = String(t || '').replace(/\D/g, ''); return d.length >= 8 ? d.slice(0, 4) + '.' + d.slice(4, 6) + '.' + d.slice(6, 8) : ''; };
export const rngTime = (t) => { const m = String(t || '').match(/(\d{1,2}):(\d{2})/); return m ? ('0' + m[1]).slice(-2) + ':' + m[2] : ''; };
// '2027.01.04 09:00 ~ 2027.01.05 18:00' · '2027.01.04 10:00–11:00'(줄표) → { s, ts, e, te }(날짜는 점 꼴). 끝에 시각만 있으면 끝 날 = 시작 날.
export function rngParse(t) {
  const p = String(t || '').split(/~|–/), one = (x) => { const d = rngDay(x), m = String(x || '').match(/(\d{1,2}):(\d{2})/); return { d, t: m ? rngTime(x) : '' }; };
  const a = one(p[0]), b = p.length > 1 ? one(p[1]) : { d: '', t: '' };
  return { s: a.d, ts: a.t, e: b.d || (a.d && b.t ? a.d : ''), te: b.t };
}
// 묶음 → 글. 같은 날이면 끝 날짜를 줄임('2027.01.04 09:00 ~ 10:00'), 끝이 없으면 시작만.
export function rngJoin(o) { const e = o.e && o.e !== o.s ? o.e : '', a = o.s + (o.ts ? ' ' + o.ts : ''), b = (e ? e + (o.te ? ' ' + o.te : '') : (o.te || '')); return !b || b === a ? a : a + ' ~ ' + b; }
// 기간 글 확인: 시작 날짜 없음 · 끝이 시작보다 앞 = 오류. 맞으면 다듬은 글.
export function rngCheck(v) {
  v = String(v == null ? '' : v).trim(); if (!v) return { v: '', err: '' };
  const o = rngParse(v); if (!o.s) return { v, err: '시작 날짜를 적어 주세요 (예 2026.12.12)' };
  const a = o.s + ' ' + (o.ts || '00:00'), b = (o.e || o.s) + ' ' + (o.te || (o.e ? '23:59' : o.ts || '23:59'));
  if (b < a) return { v, err: '끝이 시작보다 앞입니다' };
  return { v: rngJoin(o), err: '' };
}

// ── 글 ↔ 묶음(꼴마다) ──
const dash = (t) => String(t || '').replace(/\./g, '-'), dot = (t) => String(t || '').replace(/-/g, '.');
export function toValue(kind, v) {
  kind = KIND[kind] || 'date';
  if (v && typeof v === 'object') return { s: dash(v.s), ts: v.ts || '', e: dash(v.e), te: v.te || '' };
  const x = String(v == null ? '' : v).trim(), E = EMPTY(); if (!x) return E;
  if (kind === 'time') { E.ts = timeNorm(x.match(/^\d{1,2}:?\d{2}/) ? x.match(/^\d{1,2}:?\d{2}/)[0] : '', 1); return E; }
  if (kind === 'month') { E.s = dash(monthNorm((x.match(/^\d{4}\s*[.\-/]?\s*\d{1,2}/) || [''])[0])); return E; }
  if (kind === 'range') { const o = rngParse(x); return { s: dash(o.s), ts: o.ts, e: dash(o.e), te: o.te }; }
  const n = dayNorm(x, kind === 'datetime'); if (dayErr(n)) return E;
  E.s = dash(n.slice(0, 10)); E.ts = kind === 'datetime' ? n.slice(11) : ''; return E;
}
export function toText(kind, x, time) {
  kind = KIND[kind] || 'date'; x = x || {};
  if (kind === 'time') return x.ts || '';
  if (!x.s) return '';
  if (kind === 'month') return dot(x.s).slice(0, 7);
  if (kind === 'date') return dot(x.s).slice(0, 10);
  if (kind === 'datetime') return dot(x.s).slice(0, 10) + (x.ts ? ' ' + x.ts : '');
  return rngJoin({ s: dot(x.s), ts: time ? x.ts || '' : '', e: dot(x.e), te: time ? x.te || '' : '' });
}
// 요일 글('(월)') — 날짜 · 날짜+시각 꼴의 보기 글 옆에 붙임.
export function weekday(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? '(' + W[new Date(+m[1], +m[2] - 1, +m[3]).getDay()] + ')' : ''; }

const lim = (t) => { const m = String(t || '').match(/^(\d{4})[.\-/](\d{1,2})(?:[.\-/](\d{1,2}))?/); return m ? m[1] + '-' + p2(m[2]) + (m[3] ? '-' + p2(m[3]) : '') : ''; };
const hasTime = (s) => s.kind === 'datetime' || s.kind === 'time' || (s.kind === 'range' && s.time);
const textOf = (s, val) => toText(s.kind, val || s.val, hasTime(s));

// o = { kind, v 값(글 또는 묶음), time(기간에 시각 칸 — 기본 끔), min, max('2027.01.04' · '2027-01-04'), step(시각 분 단위, 기본 5), lock(못 고치는 까닭 글 — 있으면 열리지 않음) }
export function init(o) {
  o = o || {}; const kind = KIND[o.kind] || 'date', val = toValue(kind, o.v);
  const s = { kind, time: kind === 'range' && !!o.time, step: +o.step >= 1 && +o.step <= 60 ? +o.step : 5, min: lim(o.min), max: lim(o.max), lock: o.lock ? String(o.lock) : '', val, v0: '', open: false, typing: false, text: '', err: '' };
  s.v0 = textOf(s); return s;
}

// 부품에 줄 속성 한 벌(모든 자리 같음). 크기 · 테두리 · 판이 위로 열리는 것은 그리기 층 몫.
export function attrs(s) {
  return { kind: s.kind, notime: hasTime(s) ? '0' : '1', step: String(s.step), min: s.min, max: s.max, value: JSON.stringify(s.val) };
}

const clearRow = (val, row, single) => (single || !row ? EMPTY() : row === 2 ? Object.assign({}, val, { e: '', te: '' }) : Object.assign({}, val, { s: '', ts: '' }));
// 글로 친 값 확인 → { v, err }
function checkTyped(s, t) {
  t = String(t == null ? '' : t).trim(); if (!t) return { v: '', err: '' };
  if (s.kind === 'range') { const r = rngCheck(t); if (r.err) return r; const o = rngParse(r.v); return { v: rngJoin({ s: o.s, ts: s.time ? o.ts : '', e: o.e, te: s.time ? o.te : '' }), err: dayErr(o.s) || (o.e ? dayErr(o.e) : '') }; }
  if (s.kind === 'month') { const v = monthNorm(t); return v ? { v, err: '' } : { v: t, err: '예: 2026.12 꼴로 적어 주세요' }; }
  if (s.kind === 'time') { const v = timeNorm(t, s.step); return v ? { v, err: '' } : { v: t, err: '예: 14:30 꼴로 적어 주세요' }; }
  const v = dayNorm(t, s.kind === 'datetime'), e = dayErr(v);
  return { v, err: e && s.kind === 'date' && /꼴/.test(e) ? '예: 2026.12.08 꼴로 적어 주세요' : e };
}
const outOfLim = (s, v) => { const d = dash(String(v).slice(0, s.kind === 'month' ? 7 : 10)); if (s.kind === 'time' || !d) return false; return (s.min && d < s.min.slice(0, d.length)) || (s.max && d > s.max.slice(0, d.length)); };

// ev: { type:'open' } · { type:'key', key, shift, ctrl, composing } · { type:'input', text } · { type:'blur' }
//     { type:'change', value }(부품 range-change) · { type:'done', kind:'enter'|'blur'|'pick'|'cancel', part:'d'|'t', value }(부품 range-done) · { type:'clear', row:1|2 }(줄 끝 ✕)
//     { type:'hold', text }(부품 range-hold — 틀린 글인 채 Enter · Tab · 밖 누름: 부품이 닫지 않고 초점을 붙잡고 있음)
// fx: save { v 글, value 묶음 } · cancel · close · next · prev · focus · clear { row } · live { v, value }(고르는 동안) · notice { text } · hold { text }(틀린 꼴 — 자리는 그 누름을 삼키고 닫지 않음)
export function on(s, ev) {
  ev = ev || {}; const T = ev.type, fx = [];
  const saveFx = (n, v, value) => { if (v !== n.v0) fx.push({ t: 'save', v, value }); n.v0 = v; };
  const shut = (n) => { n.open = false; n.typing = false; n.text = ''; n.err = ''; };
  if (T === 'open') {
    if (s.lock) return { s, fx: [{ t: 'notice', text: s.lock }] };
    if (s.open) return { s, fx };
    return { s: Object.assign({}, s, { open: true, typing: false, text: '', err: '', v0: textOf(s) }), fx: [{ t: 'focus' }] };
  }
  if (T === 'change') { const val = toValue(s.kind, ev.value || {}); return { s: Object.assign({}, s, { val, err: '' }), fx: [{ t: 'live', v: textOf(s, val), value: val }] }; }
  if (T === 'hold') return s.open ? { s: Object.assign({}, s, { err: String(ev.text || '') }), fx: [{ t: 'hold', text: String(ev.text || '') }] } : { s, fx };   // 틀린 글 = 붙잡음(B8): 저장 · 닫기 없음, Esc 로만 버림
  if (T === 'done') {
    if (!s.open) return { s, fx };   // 이미 닫은 뒤에 온 사건(취소 뒤 포커스 빠짐 등)은 흘려보냄
    const n = Object.assign({}, s), k = ev.kind;
    if (k === 'cancel') { n.val = toValue(n.kind, n.v0); shut(n); return { s: n, fx: [{ t: 'cancel' }, { t: 'close' }] }; }   // [취소] · Esc 두 번 = 열기 전 값으로 닫음
    if (ev.value) n.val = toValue(n.kind, ev.value);
    if (k === 'enter' && ev.part === 'd' && hasTime(n) && n.kind !== 'time') return { s: n, fx };   // 시각 칸이 있는 꼴: 날짜 칸 Enter 는 아직 다 넣지 않음(날짜 + 시각 꼴은 부품이 시각 칸으로 넘김) — 저장은 시각 칸 Enter
    const v = textOf(n);
    if (n.kind === 'range') { const c = rngCheck(v); if (c.err) { n.err = c.err; return { s: n, fx: [{ t: 'notice', text: c.err }, { t: 'focus' }] }; } }   // 오류면 붙잡음
    saveFx(n, v, n.val); shut(n); fx.push({ t: 'close' }); if (k === 'enter') fx.push({ t: 'next' });
    return { s: n, fx };
  }
  if (T === 'clear') {
    if (s.lock) return { s, fx: [{ t: 'notice', text: s.lock }] };
    const n = Object.assign({}, s, { val: clearRow(s.val, ev.row, s.kind !== 'range'), err: '' }), v = textOf(n); fx.push({ t: 'clear', row: ev.row || 1 });
    if (n.open) fx.push({ t: 'live', v, value: n.val }); else saveFx(n, v, n.val);
    return { s: n, fx };
  }
  if (T === 'input') {
    if (!s.typing) return { s, fx };
    return { s: Object.assign({}, s, { text: s.kind === 'month' ? monthTyping(ev.text) : String(ev.text == null ? '' : ev.text), err: '' }), fx };
  }
  const commitTyped = (after) => {
    const c = checkTyped(s, s.text), err = c.err || (c.v && outOfLim(s, c.v) ? '고를 수 없는 날짜입니다' : '');
    if (err) return { s: Object.assign({}, s, { err }), fx: [{ t: 'notice', text: err }, { t: 'focus' }] };   // 틀린 꼴 = 붙잡고 경고 유지, Esc 로만 버림
    const n = Object.assign({}, s, { val: toValue(s.kind, c.v) }); saveFx(n, textOf(n), n.val); shut(n); fx.push({ t: 'close' }); if (after) fx.push({ t: after });
    return { s: n, fx };
  };
  if (T === 'blur') return s.typing ? commitTyped('') : { s, fx };
  if (T === 'key') {
    if (ev.composing) return { s, fx }; const K = ev.key;
    if (s.typing) {
      if (K === 'Enter') return commitTyped('next');
      if (K === 'Tab') return commitTyped(ev.shift ? 'prev' : 'next');
      if (K === 'Escape') { const n = Object.assign({}, s); shut(n); return { s: n, fx: [{ t: 'cancel' }, { t: 'close' }] }; }   // 친 값 버리고 입력 끝
      return { s, fx };
    }
    if (s.open) return { s, fx };   // 판이 열려 있는 동안의 키는 부품이 받음
    if (K === 'Enter') return on(s, { type: 'open' });   // Enter = 판 열기
    if (K === 'Delete' || K === 'Backspace') return on(s, { type: 'clear' });
    if (K && K.length === 1 && /[0-9]/.test(K) && !ev.ctrl) {   // 숫자를 바로 침 = 글로 넣기(고른 채 치면 덮어씀)
      if (s.lock) return { s, fx: [{ t: 'notice', text: s.lock }] };
      return { s: Object.assign({}, s, { typing: true, text: s.kind === 'month' ? monthTyping(K) : K, err: '', v0: textOf(s) }), fx: [{ t: 'focus' }] };
    }
  }
  return { s, fx };
}

// 그릴 값 한 벌. 색은 값 이름.
export function view(s) {
  const text = textOf(s), on1 = s.open || s.typing;
  return { kind: s.kind, open: s.open, typing: s.typing, text, wd: s.kind === 'date' || s.kind === 'datetime' ? weekday(s.val.s) : '', input: s.text, empty: !text,
    ph: s.kind === 'month' ? 'YYYYMM' : s.kind === 'time' ? 'HHmm' : 'YYYYMMDD', errOn: !!s.err, err: s.err, locked: !!s.lock,
    ring: s.err ? '빨강-7' : on1 ? '강조' : '', ink: s.err ? '빨강-7' : text ? '회색-9' : '회색-5', clearOn: !!text && !s.lock, attrs: on1 && !s.typing ? attrs(s) : null };
}
