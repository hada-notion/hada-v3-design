// 입력기 ⑥ 색 — 작동 층(그리기와 무관한 순수 계산).
//   정해진 색 판 + 학원이 더한 색. 누르는 즉시 저장. 색 추가(+)는 이름 + 색코드를 받아 겹침을 가린 뒤 효과로 알린다.
//   정해진 색은 이름(값 이름)으로만 다룬다. 색코드는 학원이 더한 색 · 추천 색처럼 자리가 넘긴 자료에만 있다.
//   꼴: init(o) → s / on(s, ev) → { s, fx } / view(s) → 그릴 값.

import { RO_ICON, roKindOf } from '../ro.mjs?v=c144a2f2';
const str = (x) => String(x == null ? '' : x);
export const FIXED = ['기본', '회색', '갈색', '주황', '노랑', '초록', '파랑', '보라', '분홍', '빨강'];   // 정해진 색 판(이름 잠금)
const NAME_MAX = 20;
const T = {
  long: '이름은 20자까지입니다',
  name: '색 이름을 입력합니다',
  hex: '#과 16진수 6자리(예 #RRGGBB)로 입력합니다',
  fixName: '고정 색과 같은 이름은 쓸 수 없습니다',
  dupName: '같은 이름의 색이 이미 있습니다',
  fixHex: '고정 색과 같은 색코드는 쓸 수 없습니다',
  dupHex: '같은 색코드가 이미 있습니다',
  none: '고르지 않음',
  ro: '바꿀 수 없는 값입니다',
};

/* 색코드 꼴 맞추기: '#RRGGBB'만 받는다(#이 빠진 6자리는 붙여 줌). 아니면 빈 글 */
export function hex(v) {
  let t = str(v).trim();
  if (/^[0-9a-fA-F]{6}$/.test(t)) t = '#' + t;
  return /^#[0-9a-fA-F]{6}$/.test(t) ? t.toUpperCase() : '';
}

/* 색코드 ↔ [색상 0~360, 진하기 0~1, 밝기 0~1]. 무채색이면 색상은 받은 것(h0) 그대로 — 끄는 동안 막대가 튀지 않게 */
export function toHsv(h, h0) {
  const [r, g, b] = [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255), M = Math.max(r, g, b), d = M - Math.min(r, g, b);
  const H = !d ? h0 || 0 : (60 * (M === r ? (g - b) / d : M === g ? (b - r) / d + 2 : (r - g) / d + 4) + 360) % 360;
  return [H, M ? d / M : 0, M];
}
export function fromHsv(h, s, v) { return '#' + [5, 3, 1].map((n) => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0'); }).join('').toUpperCase(); }
/* 학원이 더한 색 → 칩의 { bg 연한 바탕, ink 잘 읽히는 진한 글자, calm 칩의 가라앉은 글자 } (원본: tools/menus/parts/core/04-js.txt clDerive) */
export function soft(h) {
  const bg = '#' + [1, 3, 5].map((k) => { const v = parseInt(h.slice(k, k + 2), 16); return Math.round(v + (255 - v) * 0.85).toString(16).padStart(2, '0'); }).join('').toUpperCase();
  const [H, s, v] = toHsv(h), l = v * (1 - s / 2), S = Math.min(0.6, (l > 0 && l < 1 ? (v - l) / Math.min(l, 1 - l) : 0) + 0.1);
  const ink = (S) => { const V = 0.24 * (1 + S); return fromHsv(H, 2 * (1 - 0.24 / V), V); };   /* 글자: 밝기 24% */
  return { bg, ink: ink(S), calm: ink(S * 0.55) };
}

/* 이름 · 색코드 겹침 판정 한 곳: 이름 = 대소문자 구분, 색코드 = 대소문자 무시, 사용 중지한 색도 견줌. 겹치지 않으면 빈 글 */
export function dup(s, n, h) {
  const N = str(n).trim(), H = hex(h);
  if (N) { if (s.fixed.includes(N)) return T.fixName; if (s.more.some((x) => x.n === N)) return T.dupName; }
  if (H) { if (s.fixedHex.includes(H)) return T.fixHex; if (s.more.some((x) => x.hex === H)) return T.dupHex; }
  return '';
}

/* 이름이 있는 색 = 정해진 색(색코드를 받은 것만) + 학원이 더한 색. 색코드 → 이름(없으면 빈 글) */
const named = (s) => s.fixed.map((n, i) => ({ n, hex: s.fixedHex[i] || '' })).concat(s.more).filter((x) => x.hex);
const nameOf = (s, h) => (named(s).find((x) => x.hex === hex(h)) || { n: '' }).n;
/* 직접 고르기의 이름 칸 ↔ 색코드(대표 261223 — 저장은 코드, 보이기는 이름): 아는 이름을 적으면 그 색으로, 색을 바꾸면 그 색의 이름으로. 새로 적은 이름은 색을 바꿔도 남음 */
function typed(s, F, k, t) {
  const G = Object.assign({}, F, { [k]: t, err: '' }); if (!s.direct) return G;
  if (k === 'n') { const x = named(s).concat(s.presets).find((y) => y.n === t.trim()); return x ? Object.assign(G, { hex: x.hex }) : G; }
  return !F.n.trim() || F.n.trim() === nameOf(s, F.hex) ? Object.assign(G, { n: nameOf(s, t) }) : G;
}

/* 꼴 둘: 이름으로 고름(기본) · kind '직접' = 색코드를 직접 고름(값 = '#RRGGBB', 이름이 있는 색이면 이름으로 보임)
   o = { v 지금 색 이름, fixed [정해진 색 이름…](없으면 고정 10색), no [고를 수 없게 뺄 정해진 색…](지금 값이면 보임), fixedHex [정해진 색의 색코드…](겹침 판정용 — 값 원본에서 자리가 넘김),
         more [{ n 이름, hex 색코드, off 사용 중지 }] | 그것을 돌려주는 함수(학원이 더한 색), presets [{ n, hex }](추천 색), addable + 보임(기본 켬), hex0 색 추가의 처음 색코드,
         ro true | 이유 글(못 고침), roKind '자동'(계산된 값) | '권한' | '고정'(기본) } */
export function init(o) {
  o = o || {};
  return {
    direct: o.kind === '직접', val: o.kind === '직접' ? hex(o.v) || str(o.v) : str(o.v),
    no: o.no || [], fixed: (o.fixed || FIXED).map(str), fixedHex: (o.fixedHex || []).map(hex),
    more: ((typeof o.more === 'function' ? o.more() : o.more) || []).map((x) => ({ n: str(x.n), hex: hex(x.hex), off: !!x.off })).filter((x) => x.n),
    presets: (o.presets || []).map((x) => ({ n: str(x.n), hex: hex(x.hex) })).filter((x) => x.n && x.hex),
    addable: o.addable !== false, hex0: hex(o.hex0),
    ro: o.ro || false, roKind: roKindOf(o),
    act: null, form: null,   // form = 색 추가가 열렸을 때 { n, hex, err }
  };
}

/* 판에 보이는 색: 정해진 색 → 학원이 더한 색(사용 중지는 지금 값일 때만) */
function listOf(s) {
  return s.fixed.filter((n) => !s.no.includes(n) || n === s.val).map((n) => ({ v: n, fixed: true, hex: '' }))
    .concat(s.more.filter((x) => !x.off || x.n === s.val).map((x) => ({ v: x.n, fixed: false, hex: x.hex })));
}
/* 지금 고를 수 있는 색 이름들 */
export const names = (o) => listOf(init(o)).map((x) => x.v);
const actOf = (s, L) => (s.act != null && L.some((x) => x.v === s.act) ? s.act : L.some((x) => x.v === s.val) ? s.val : (L[0] || {}).v);

/* 못 고치는 칸: 고르기는 되고, 색을 누르거나 더하려 하면 이유 한 줄(값은 그대로) */
const why = (s) => [{ t: 'notice', text: typeof s.ro === 'string' ? s.ro : T.ro }];

function pick(s, v) {
  v = str(v);
  if (s.ro) return { s, fx: why(s) };
  if (!listOf(s).some((x) => x.v === v)) return { s, fx: [] };
  const n = Object.assign({}, s, { val: v, act: v });
  return { s: n, fx: s.val === v ? [] : [{ t: 'save', v }] };   // 누르는 즉시 저장(같은 색이면 저장 없음)
}

function addNow(s) {
  const F = s.form, n = F.n.trim(), h = hex(F.hex);
  const known = s.direct && (!n || n === nameOf(s, h));   /* 직접 고르기: 이름은 안 적어도 됨 · 이미 있는 이름이면 더하지 않음 */
  const why = known ? (h ? '' : T.hex) : !n ? T.name : n.length > NAME_MAX ? T.long : !h ? T.hex : dup(s, n, h);
  if (why) return { s: Object.assign({}, s, { form: Object.assign({}, F, { err: why }) }), fx: [] };   // 틀리면 붙잡고 이유를 보임
  if (F.wait) return { s, fx: [] };
  if (s.direct) return { s: Object.assign({}, s, { val: h, more: known ? s.more : s.more.concat([{ n, hex: h, off: false }]) }), fx: (known ? [] : [{ t: 'addColor', n, hex: h }]).concat(h === s.val ? [] : [{ t: 'save', v: h }], [{ t: 'done' }]) };
  return { s: Object.assign({}, s, { form: Object.assign({}, F, { wait: true }) }), fx: [{ t: 'addColor', n, hex: h }] };   // 저장이 끝나면 added · 거절이면 refused
}

/* ev = { type:'pick', v }(색 누름) | { type:'key', key }(←→ 옮김 · Enter/Space 고름 · Esc 닫음)
        | { type:'set', v } | { type:'clear' }(비움) | { type:'close' }(판이 닫힘) | { type:'open' }(+ 누름 = 색 추가 열기) | { type:'input', field:'n'|'hex', text } | { type:'preset', n }(추천 색 누름) | { type:'add' }(더하기) | { type:'added', n, hex }(더한 색이 저장됨) | { type:'refused', why }(거절) | { type:'cancel' } */
export function on(s, ev) {
  ev = ev || {};
  const F = s.form;
  switch (ev.type) {
    case 'pick': return pick(s, ev.v);
    case 'set': return { s: Object.assign({}, s, { val: str(ev.v), act: null }), fx: [] };   // 밖에서 바뀐 값
    case 'clear': return s.ro ? { s, fx: why(s) } : { s: Object.assign({}, s, { val: '', act: null }), fx: s.val ? [{ t: 'save', v: '' }] : [] };   // 고른 채 Delete · × = 비움
    case 'open': return s.ro ? { s, fx: why(s) } : (s.addable || s.direct) && !F ? { s: Object.assign({}, s, { form: { n: s.direct ? nameOf(s, s.val) : '', hex: s.direct ? hex(s.val) : s.hex0, err: '' } }), fx: [{ t: 'focus', to: 'name' }] } : { s, fx: [] };
    case 'input': return F ? { s: Object.assign({}, s, { form: typed(s, F, ev.field === 'hex' ? 'hex' : 'n', str(ev.text)) }), fx: [] } : { s, fx: [] };
    case 'preset': { const p = s.presets.find((x) => x.n === str(ev.n)); return F && p ? { s: Object.assign({}, s, { form: { n: p.n, hex: p.hex, err: '' } }), fx: [] } : { s, fx: [] }; }
    case 'add': return F ? addNow(s) : { s, fx: [] };
    case 'added': return { s: Object.assign({}, s, { more: s.more.concat([{ n: ev.n, hex: ev.hex, off: false }]), form: null, act: ev.n }), fx: [] };
    case 'refused': return { s: F ? Object.assign({}, s, { form: Object.assign({}, F, { wait: false, err: str(ev.why) }) }) : s, fx: [] };
    case 'close': return s.act == null && !F ? { s, fx: [] } : { s: Object.assign({}, s, { act: null, form: null }), fx: [] };   // 판이 닫힘 = 옮겨 둔 자리 · 색 추가를 걷음(다음에 열면 지금 색부터)
    case 'cancel': return F && s.direct ? { s, fx: [{ t: 'close' }] } : F ? { s: Object.assign({}, s, { form: null }), fx: [] } : { s, fx: [] };
    case 'key': {
      if (ev.composing) return { s, fx: [] };
      const k = ev.key;
      if (F) {   // 색 추가 안: Enter = 추가, Esc = 추가만 닫음
        if (k === 'Enter') return addNow(s);
        if (k === 'Escape') return s.direct ? { s, fx: [{ t: 'close' }] } : { s: Object.assign({}, s, { form: null }), fx: [] };
        return { s, fx: [] };
      }
      const L = listOf(s), i = L.findIndex((x) => x.v === actOf(s, L));
      if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'ArrowLeft' || k === 'ArrowUp') {
        if (!L.length || s.ro) return { s, fx: [] };
        const j = (i + (k === 'ArrowRight' || k === 'ArrowDown' ? 1 : -1) + L.length) % L.length;
        return { s: Object.assign({}, s, { act: L[j].v }), fx: [] };
      }
      if (k === 'Enter' || k === ' ') return i >= 0 ? pick(s, L[i].v) : { s, fx: [] };
      if (k === 'Escape') return { s, fx: [{ t: 'close' }] };
      return { s, fx: [] };
    }
    default: return { s, fx: [] };
  }
}

/* 그릴 값. 정해진 색 = tone(값 이름 — 그리기 층이 값 원본에서 찾음), 학원이 더한 색 = hex(학원 자료) */
export function view(s) {
  const L = listOf(s), at = actOf(s, L), F = s.form;
  const cur = L.find((x) => x.v === s.val);
  return {
    text: cur ? cur.v : ((s.direct && nameOf(s, s.val)) || s.val || T.none), empty: !s.val, hex: s.direct ? hex(s.val) : '',
    swatches: L.map((x) => ({ v: x.v, t: x.v, fixed: x.fixed, tone: x.fixed ? x.v : '', hex: x.hex, on: x.v === s.val, act: x.v === at, line: x.v === s.val ? '회색-9' : '회색-2.2' })),
    addOn: s.addable && !F && !s.ro,
    readOnly: !!s.ro, icon: s.ro ? RO_ICON[s.roKind] : '', iconTitle: s.ro ? (typeof s.ro === 'string' ? s.ro : T.ro) : '',
    form: F ? {
      on: true, direct: s.direct, soft: hex(F.hex) ? soft(hex(F.hex)) : null, n: F.n, hex: F.hex, hexOk: !!hex(F.hex), err: F.err, errInk: '빨강-7',
      presets: s.presets.filter((p) => !s.more.some((x) => x.n === p.n)).map((p) => ({ n: p.n, hex: p.hex })),
    } : { on: false, n: '', hex: '', hexOk: false, err: '', errInk: '빨강-7', presets: [] },
  };
}
