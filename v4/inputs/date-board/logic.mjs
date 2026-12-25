// 입력기 ④ 날짜 판 — 작동 층. 판(달력 · 시 분 목록)은 웹 부품 <hada-range>(같은 폴더 hada-range.js)가 스스로 그리고 돈다.
// 여기는 그 앞뒤만 맡는다: 자리가 넘긴 것 → 부품 속성 한 벌, 부품이 낸 사건 → 효과, 글로 친 날짜 · 기간 풀이.
// 꼴 넷: date 날짜 · datetime 날짜 + 시각 · month 달 · time 시각. 날짜 · 날짜 + 시각은 end 를 켜면 한 칸에 종료일까지(기간) — 기본은 한 줄, 판에서 [종료일 추가](대표 261223).
// 값 글(자리와 주고받는 꼴): '2027.01.04' · '2027.01.04 14:30' · '2027.01.04-01.08'(기간은 되도록 줄여 적음 — 대표 261223, 온전한 글은 판의 입력 줄) · '2027.01' · '14:30'. 비움 = ''.
// 값 묶음(부품과 주고받는 꼴): { s 'YYYY-MM-DD'(달은 'YYYY-MM'), ts 'HH:mm', e, te }.

const KIND = { date: 'date', datetime: 'datetime', month: 'month', time: 'time', '날짜': 'date', '날짜시각': 'datetime', '달': 'month', '시각': 'time' };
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
// '2027.01.04 09:00-01.05 18:00' · '2027.01.04 10:00-11:00' · '2027.01.04 ~ 2027.01.08' → { s, ts, e, te }(날짜는 점 꼴). 끝에 시각만 있으면 끝 날 = 시작 날, 달 · 날만 있으면 시작 해.
export function rngParse(t) {
  const x0 = String(t || '').trim(), p = x0.split(/^\d{4}\.\d{2}\.\d{2}/.test(x0) ? /[~–-]/ : /[~–]/), one = (x) => { const y = /^\s*(\d{2}\.\d{2})(?!\d|:)/.exec(x || ''), d = y ? x0.slice(0, 5) + y[1] : rngDay(x), m = String(x || '').match(/(\d{1,2}):(\d{2})/); return { d, t: m ? rngTime(x) : '' }; };
  const a = one(p[0]), b = p.length > 1 ? one(p[1]) : { d: '', t: '' };
  return { s: a.d, ts: a.t, e: b.d || (a.d && b.t ? a.d : ''), te: b.t };
}
// 묶음 → 글. 같은 날이면 끝 날짜를('2027.01.04 09:00-10:00'), 같은 해면 끝 해를('2027.01.04-01.08') 줄임. 끝이 없으면 시작만.
export function rngJoin(o) { const e = o.e && o.e !== o.s ? o.e : '', a = o.s + (o.ts ? ' ' + o.ts : ''), b = (e ? (e.slice(0, 5) === o.s.slice(0, 5) ? e.slice(5) : e) + (o.te ? ' ' + o.te : '') : (o.te || '')); return !b || b === a ? a : a + '-' + b; }
// 그 칸에 들어갈 가장 긴 글의 글자 수 — 표 열의 최소 너비(날짜 + 시각의 기간은 같은 해일 때)
export const textMax = (o) => ({ date: o.end ? '2027.01.04-2028.01.08' : '2027.01.04', datetime: o.end ? '2027.01.04 09:00-01.08 18:00' : '2027.01.04 09:00', month: '2027.01', time: '09:00' })[KIND[o.kind] || 'date'].length;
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
export function toValue(kind, v, end) {
  kind = KIND[kind] || 'date';
  if (v && typeof v === 'object') return { s: dash(v.s), ts: v.ts || '', e: dash(v.e), te: v.te || '' };
  const x = String(v == null ? '' : v).trim(), E = EMPTY(); if (!x) return E;
  if (kind === 'time') { E.ts = timeNorm(x.match(/^\d{1,2}:?\d{2}/) ? x.match(/^\d{1,2}:?\d{2}/)[0] : '', 1); return E; }
  if (kind === 'month') { E.s = dash(monthNorm((x.match(/^\d{4}\s*[.\-/]?\s*\d{1,2}/) || [''])[0])); return E; }
  if (end) { const o = rngParse(x), t = kind === 'datetime'; return { s: dash(o.s), ts: t ? o.ts : '', e: dash(o.e), te: t ? o.te : '' }; }
  const n = dayNorm(x, kind === 'datetime'); if (dayErr(n)) return E;
  E.s = dash(n.slice(0, 10)); E.ts = kind === 'datetime' ? n.slice(11) : ''; return E;
}
export function toText(kind, x, end) {
  kind = KIND[kind] || 'date'; x = x || {};
  if (kind === 'time') return x.ts || '';
  if (!x.s) return '';
  if (kind === 'month') return dot(x.s).slice(0, 7);
  if (end) return rngJoin({ s: dot(x.s), ts: kind === 'datetime' ? x.ts || '' : '', e: dot(x.e), te: kind === 'datetime' ? x.te || '' : '' });
  if (kind === 'date') return dot(x.s).slice(0, 10);
  return dot(x.s).slice(0, 10) + (x.ts ? ' ' + x.ts : '');
}
// 요일 글('(월)') — 날짜 · 날짜+시각 꼴의 보기 글 옆에 붙임.
export function weekday(iso) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? '(' + W[new Date(+m[1], +m[2] - 1, +m[3]).getDay()] + ')' : ''; }

const lim = (t) => { const m = String(t || '').match(/^(\d{4})[.\-/](\d{1,2})(?:[.\-/](\d{1,2}))?/); return m ? m[1] + '-' + p2(m[2]) + (m[3] ? '-' + p2(m[3]) : '') : ''; };
const textOf = (s, val) => toText(s.kind, val || s.val, s.end);

// o = { kind, v 값(글 또는 묶음), end(날짜 · 날짜 + 시각에 종료일을 더할 수 있음 — 기본 끔. 생년월일처럼 기간이 될 수 없는 칸은 켜지 않음), min, max('2027.01.04' · '2027-01-04'), step(시각 분 단위, 기본 5), lock(못 고치는 까닭 글 — 있으면 열리지 않음),
//       mate(짝이 되는 다른 칸, 대표 261223) { side 이 칸이 무엇인지, v 다른 칸의 값 글, go 그 칸으로 옮겨 갈 수 있음 }: 시작 ↔ 종료(떨어져 있는 기간) · 날짜 ↔ 시각(한쪽이 먼저 정해지는 일시) }
const SIDE = { '시작': 's', '종료': 'e', '날짜': 'd', '시각': 't' };
export function init(o) {
  o = o || {}; const kind = KIND[o.kind] || 'date', end = !!o.end && (kind === 'date' || kind === 'datetime'), val = toValue(kind, o.v, end), side = o.mate ? SIDE[o.mate.side] : '', m = !side ? null : toValue(side === 'd' ? 'time' : side === 't' ? 'date' : kind, o.mate.v), mate = m ? m.s || m.ts : '', go = !!(o.mate && o.mate.go);
  const s = { kind, end, step: +o.step >= 1 && +o.step <= 60 ? +o.step : 5, min: lim(o.min), max: lim(o.max), lock: o.lock ? String(o.lock) : '', val, v0: '', open: false, err: '', mate, side, go };
  s.v0 = textOf(s); return s;
}

/* 열 선언의 pair { side '시작' | '종료' | '날짜' | '시각', key 다른 칸의 열 } + 그 줄의 값 읽기 · 그 칸으로 갈 수 있나 → 입력기에 넘길 mate(표 칸 · 정보 줄이 같이 씀) */
export const mateOf = (c, value, can) => (c.pair ? { mate: () => ({ side: c.pair.side, v: value(c.pair.key), go: !!can && can(c.pair.key) }) } : {});
// 부품에 줄 속성 한 벌(모든 자리 같음). 크기 · 테두리 · 판이 위로 열리는 것은 그리기 층 몫.
export function attrs(s) {
  return { kind: s.kind, end: s.end ? '1' : '', step: String(s.step), min: s.min, max: s.max, mate: s.mate, side: s.side, go: s.go ? '1' : '', value: JSON.stringify(s.val) };
}

// ev: { type:'open', text? } · { type:'key', key, ctrl, composing }
//     { type:'change', value }(부품 range-change) · { type:'done', kind:'enter'|'blur'|'pick'|'mate'|'cancel', part:'d'|'t', value }(부품 range-done) · { type:'clear' }(고른 채 비움)
//     { type:'hold', text }(부품 range-hold — 틀린 글인 채 Enter · Tab · 밖 누름: 부품이 닫지 않고 초점을 붙잡고 있음)
// fx: save { v 글, value 묶음 } · cancel · close · next · prev · focus { text? — 판의 첫 칸에 넣고 시작할 글 } · live { v, value }(고르는 동안) · notice { text } · hold { text }(틀린 꼴 — 자리는 그 누름을 삼키고 닫지 않음)
export function on(s, ev) {
  ev = ev || {}; const T = ev.type, fx = [];
  const saveFx = (n, v, value) => { if (v !== n.v0) fx.push({ t: 'save', v, value }); n.v0 = v; };
  const shut = (n) => { n.open = false; n.err = ''; };
  if (T === 'open') {
    if (s.lock) return { s, fx: [{ t: 'notice', text: s.lock }] };
    if (s.open) return { s, fx };
    return { s: Object.assign({}, s, { open: true, err: '', v0: textOf(s) }), fx: [Object.assign({ t: 'focus' }, ev.text ? { text: ev.text } : {})] };
  }
  if (T === 'change') { const val = toValue(s.kind, ev.value || {}); return { s: Object.assign({}, s, { val, err: '' }), fx: [{ t: 'live', v: textOf(s, val), value: val }] }; }
  if (T === 'hold') return s.open ? { s: Object.assign({}, s, { err: String(ev.text || '') }), fx: [{ t: 'hold', text: String(ev.text || '') }] } : { s, fx };   // 틀린 글 = 붙잡음(B8): 저장 · 닫기 없음, Esc 로만 버림
  if (T === 'done') {
    if (!s.open) return { s, fx };   // 이미 닫은 뒤에 온 사건(취소 뒤 포커스 빠짐 등)은 흘려보냄
    const n = Object.assign({}, s), k = ev.kind;
    if (k === 'cancel') { n.val = toValue(n.kind, n.v0, n.end); shut(n); return { s: n, fx: [{ t: 'cancel' }, { t: 'close' }] }; }   // [취소] · Esc 두 번 = 열기 전 값으로 닫음
    if (ev.value) n.val = toValue(n.kind, ev.value);
    if (k === 'enter' && ev.part === 'd' && n.kind === 'datetime') return { s: n, fx };   // 시각 칸이 있는 꼴: 날짜 칸 Enter 는 아직 다 넣지 않음(날짜 + 시각 꼴은 부품이 시각 칸으로 넘김) — 저장은 시각 칸 Enter
    const v = textOf(n);
    if (n.end) { const c = rngCheck(v); if (c.err) { n.err = c.err; return { s: n, fx: [{ t: 'notice', text: c.err }, { t: 'focus' }] }; } }   // 오류면 붙잡음
    saveFx(n, v, n.val); shut(n); fx.push({ t: 'close' }); if (k === 'enter') fx.push({ t: 'next' });
    return { s: n, fx };
  }
  if (T === 'clear') {
    if (s.lock) return { s, fx: [{ t: 'notice', text: s.lock }] };
    const n = Object.assign({}, s, { val: EMPTY(), err: '' }); saveFx(n, '', n.val); return { s: n, fx };
  }
  if (T === 'key') {
    if (ev.composing) return { s, fx }; const K = ev.key;
    if (s.open) return { s, fx };   // 판이 열려 있는 동안의 키는 부품이 받음
    if (K === 'Enter') return on(s, { type: 'open' });   // Enter = 판 열기
    if (K === 'Delete' || K === 'Backspace') return on(s, { type: 'clear' });
    if (/^[0-9]$/.test(K) && !ev.ctrl) return on(s, { type: 'open', text: K });   // 숫자를 바로 침 = 그 글로 판의 입력 칸에서 이어 침(고른 채 치면 덮어씀)
  }
  return { s, fx };
}

// 그릴 값 한 벌. 색은 값 이름.
export function view(s) {
  const text = textOf(s);
  return { kind: s.kind, open: s.open, text, wd: (s.kind === 'date' || s.kind === 'datetime') && !/-/.test(text) ? weekday(s.val.s) : '', empty: !text, errOn: !!s.err, err: s.err, locked: !!s.lock,
    ink: text ? '회색-9' : '회색-6', clearOn: !!text && !s.lock, attrs: s.open ? attrs(s) : null };
}
