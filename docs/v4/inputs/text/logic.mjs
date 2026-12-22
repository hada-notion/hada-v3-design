// 입력기 ① 글 — 작동 층(그리기 없음). 한 줄 입력: 글 · 숫자 · 금액 · 전화 · 번호 · 이메일.
// 긴 글(②)도 같은 뼈대를 쓴다(kind '긴글' — ../long-text/logic.mjs 가 이 파일을 부른다).
// 꼴: init(o) → s / on(s, ev) → { s, fx } / view(s) → 그릴 값. 상태는 고치지 않고 늘 새로 만든다.
// 자리(표 칸 · 정보 줄 · 창 …)가 무엇인지 모른다. 저장 · 다음 칸 · 풀기 · 되돌리기는 효과(fx)로 알리고 자리가 한다.

export const KINDS = ['글', '숫자', '금액', '전화', '번호', '이메일'];
const SIZES = { '작게': '높이-입력-작게', '기본': '높이-입력-기본', '크게': '높이-입력-크게', '칸': '칸-높이' };
const IM = { '숫자': 'decimal', '금액': 'numeric', '전화': 'tel', '이메일': 'email' };

// ── 꼴 계산(부품 원본의 계산을 옮김) ──
/* 전화 숫자만: +82 는 0 으로 */
export function digits(t) { let s = String(t == null ? '' : t).trim(); if (s.indexOf('+82') === 0) s = '0' + s.slice(3).replace(/^\s*0/, ''); return s.replace(/\D/g, ''); }
/* 전화 하이픈 꼴(치는 중에도 같은 식): 02-000-0000 · 010-0000-0000 · 031-000-0000 · 1588-0000 */
export function phone(d) {
  d = String(d || '');
  if (d.charAt(0) === '1') return d.length > 4 ? d.slice(0, 4) + '-' + d.slice(4, 8) : d;
  const a = d.indexOf('02') === 0 ? 2 : 3, h = d.slice(0, a), r = d.slice(a, a + 8);
  if (!r) return h; if (r.length <= 3) return h + '-' + r; if (r.length <= 7) return h + '-' + r.slice(0, 3) + '-' + r.slice(3);
  return h + '-' + r.slice(0, 4) + '-' + r.slice(4);
}
/* 세 자리 쉼표 */
export function comma(s) { const m = /^(-?)(\d+)(\.\d+)?$/.exec(String(s)); return m ? m[1] + m[2].replace(/\B(?=(\d{3})+$)/g, ',') + (m[3] || '') : String(s); }
/* 저장된 값 → 칸에 보일 글 */
export function show(kind, v) {
  const t = String(v == null ? '' : v); if (t === '') return '';
  if (kind === '금액' || kind === '숫자') return comma(t.replace(/,/g, ''));
  if (kind === '전화') { const d = digits(t); return /^[\d\s+-]+$/.test(t) && d ? phone(d) : t; }
  return t;
}
/* 꼴 검사 한 곳: 친 글 → { v: 저장할 값, err: 오류 글 }
   저장 값 꼴: 숫자 · 금액 = 쉼표 없는 수 글자 / 전화 = 하이픈 꼴 / 번호 = 빈칸 없는 글 / 글 · 이메일 = 앞뒤 빈칸 뗀 글 / 긴 글 = 끝 빈 줄만 뗀 글 */
export function check(o, t) {
  const k = o.kind || '글'; let v = String(t == null ? '' : t), err = '';
  v = k === '긴글' ? v.replace(/\r\n?/g, '\n').replace(/\s+$/, '') : v.trim();
  if (v === '') { if (o.req) err = typeof o.req === 'string' ? o.req : '비울 수 없습니다'; }
  else if (k === '숫자') { const s = v.replace(/[,\s]/g, ''); if (!/^-?\d*\.?\d+$/.test(s)) err = '숫자로 적어 주세요'; else v = String(Number(s)); }
  else if (k === '금액') { const s = v.replace(/[,\s]/g, '').replace(/원$/, ''); if (!/^-?\d+$/.test(s)) err = '금액은 숫자로 적어 주세요'; else v = String(Number(s)); }
  else if (k === '전화') { const d = digits(v); if (!/^[\d\s+()-]+$/.test(v) || !(/^0\d{8,10}$/.test(d) || /^1[5-9]\d{6}$/.test(d))) err = '번호 꼴이 맞지 않습니다'; else v = phone(d); }
  else if (k === '번호') { v = v.replace(/\s+/g, ''); if (!/^[0-9A-Za-z-]+$/.test(v)) err = '번호 꼴이 맞지 않습니다'; }
  else if (k === '이메일') { if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) err = '이메일 꼴이 맞지 않습니다'; }
  if (!err && typeof o.check === 'function') err = String(o.check(v) || '');
  return { v, err };
}
/* 치는 중 꼴 맞춤(금액 쉼표 · 전화 하이픈). 숫자가 아닌 글자가 섞이면 그대로 두고 저장 때 오류로 알린다. → [글, 커서 자리] */
export function live(kind, t, c) {
  t = String(t == null ? '' : t); if (c == null) c = t.length;
  if ((kind !== '금액' && kind !== '전화') || !/^[\d\s,+-]*$/.test(t)) return [t, c];
  const isD = (ch) => ch >= '0' && ch <= '9', n = t.slice(0, c).split('').filter(isD).length, d = t.replace(/\D/g, '');
  const out = kind === '금액' ? (/^\s*-/.test(t) ? '-' : '') + comma(d.replace(/^0+(?=\d)/, '')) : (t.trim().charAt(0) === '+' ? t : phone(d.slice(0, 11)));
  let p = out.charAt(0) === '-' ? 1 : 0, seen = 0; while (p < out.length && seen < n) { if (isD(out.charAt(p))) seen++; p++; }
  return [out, p];
}

// ── 상태 ──
/* o = { v 저장된 값, kind, ph 빈 값 흐린 글, label 화면 읽기 이름, unit 단위(금액 기본 '원'), align '왼쪽' | '오른쪽'(금액 기본 오른쪽),
        size '작게' | '기본' | '크게' | '칸'(칸 높이를 따름), frame 늘 테두리, max 글자 수, req true | 글(비우면 오류), ro true | 이유 글(못 고침), roKind '자동'(계산 값) | '고정'(기본), check(값) → 오류 글 } */
export function init(o) {
  o = o || {}; const kind = o.kind || '글';
  if (kind !== '긴글' && !KINDS.includes(kind)) throw new Error('모르는 종류: ' + kind);
  return { kind, v: String(o.v == null ? '' : o.v), mode: '', t: '', err: '', last: null, h: 0,
    ph: o.ph || '', label: o.label || '', unit: o.unit || (kind === '금액' ? '원' : ''), align: o.align || (kind === '금액' ? '오른쪽' : '왼쪽'),
    size: SIZES[o.size] ? o.size : '기본', frame: !!o.frame, max: o.max ? Number(o.max) : 0, req: o.req || false, ro: o.ro || false, roKind: o.roKind === '자동' ? '자동' : '고정', check: typeof o.check === 'function' ? o.check : null };
}

const long = (s) => s.kind === '긴글';
const up = (s, p) => Object.assign({}, s, p);
/* 못 고치는 칸의 표지(B14): 자동 = 계산 · 고정 = 자물쇠 */
export const roIcon = (s) => (s.roKind === '자동' ? '계산' : '자물쇠');
const why = (s) => [{ t: 'notice', text: typeof s.ro === 'string' ? s.ro : '바꿀 수 없는 값입니다' }];
/* 입력 시작. first = 처음 친 글자(한 줄 = 덮어쓰기 · 긴 글 = 끝에 이어 씀) */
function open(s, first) {
  const cur = show(s.kind, s.v);
  let t = first == null ? cur : long(s) ? cur + first : first;
  if (first != null) t = live(s.kind, t, t.length)[0];
  return { s: up(s, { mode: 'edit', t, err: '' }), fx: [{ t: 'focus', caret: 'end' }] };
}
/* 저장 시도 한 곳. 틀린 꼴이면 저장하지 않고 오류 글 + 입력을 붙잡는다(null) */
function commit(s) {
  const z = check(s, s.t);
  if (z.err) return { ok: false, s: up(s, { err: z.err }), fx: [] };
  const changed = z.v !== s.v;
  return { ok: true, s: up(s, { v: z.v, t: '', err: '', last: changed ? { was: s.v } : s.last }), fx: changed ? [{ t: 'save', v: z.v }] : [] };
}

/* ev = { type:'press' } 누름 · { type:'focus' } Tab 으로 들어옴 · { type:'open', text? } 바로 입력 · { type:'compose' } 한글 조합 시작
      · { type:'input', text, caret?, composing? } · { type:'key', key, ctrl, shift, composing } · { type:'blur' } 칸 밖 · { type:'set', v } 밖에서 값이 바뀜 · { type:'grip', h } 긴 글 손잡이 */
export function on(s, ev) {
  const none = { s, fx: [] }; if (!ev) return none;
  const T = ev.type, edit = s.mode === 'edit', sel = s.mode === 'sel';
  if (T === 'set') return { s: up(s, { v: String(ev.v == null ? '' : ev.v), last: null }), fx: [] };
  if (T === 'focus') return s.mode ? none : { s: up(s, { mode: 'sel' }), fx: [] };
  if (T === 'press') {   /* 한 번 = 고름 · 고른 채 한 번 더 = 입력 */
    if (edit) return none;
    if (!sel) return { s: up(s, { mode: 'sel' }), fx: [{ t: 'focus' }] };
    return s.ro ? { s, fx: why(s) } : open(s);
  }
  if (T === 'open') { if (edit) return none; return s.ro ? { s, fx: why(s) } : open(s, ev.text == null ? null : String(ev.text)); }
  if (T === 'compose') {   /* 고른 채 한글을 치기 시작: 한 줄 = 전체를 골라 덮어쓰게 · 긴 글 = 끝에서 이어 쓰게 */
    if (!sel) return none; if (s.ro) return { s, fx: [{ t: 'eat' }].concat(why(s)) };
    return { s: up(s, { mode: 'edit', t: show(s.kind, s.v), err: '' }), fx: [{ t: 'select', how: long(s) ? 'end' : 'all' }] };
  }
  if (T === 'input') {
    if (s.ro) return none;
    let t = String(ev.text == null ? '' : ev.text); const fx = [];
    if (!ev.composing) { const L = live(s.kind, t, ev.caret == null ? t.length : ev.caret); if (L[0] !== t) { t = L[0]; fx.push({ t: 'caret', at: L[1] }); } }
    return { s: up(s, { mode: 'edit', t, err: s.err ? check(s, t).err : '' }), fx };
  }
  if (T === 'grip') { if (!long(s)) return none; const h = Math.max(0, Math.round(Number(ev.h) || 0)); return { s: up(s, { h }), fx: [{ t: 'height', h }] }; }
  if (T === 'blur') {
    if (!s.mode) return none;
    if (sel) return { s: up(s, { mode: '' }), fx: [{ t: 'drop' }] };
    const c = commit(s);   /* 칸 밖 = 저장. 틀린 꼴이면 붙잡음 — 자리는 그 누름을 삼킨다 */
    if (!c.ok) return { s: c.s, fx: [{ t: 'hold' }, { t: 'focus' }] };
    return { s: up(c.s, { mode: '' }), fx: c.fx.concat([{ t: 'drop' }]) };
  }
  if (T !== 'key') return none;
  if (ev.composing || ev.key === 'Process') return none;   /* 한글 조합 중의 Enter · Esc 는 키가 아니다 */
  const K = ev.key, mod = !!ev.ctrl;
  if (edit) {
    if (K === 'Escape') return { s: up(s, { mode: 'sel', t: '', err: '' }), fx: [{ t: 'eat' }, { t: 'cancel' }, { t: 'focus' }] };
    if (K === 'Enter' && (long(s) ? mod : !mod && !ev.shift)) {
      const c = commit(s); if (!c.ok) return { s: c.s, fx: [{ t: 'eat' }, { t: 'focus' }] };
      return { s: up(c.s, { mode: 'sel' }), fx: [{ t: 'eat' }].concat(c.fx, [{ t: 'enter' }, { t: 'focus' }]) };
    }
    if (K === 'Tab' && !mod) {
      const c = commit(s); if (!c.ok) return { s: c.s, fx: [{ t: 'eat' }, { t: 'focus' }] };
      return { s: up(c.s, { mode: '' }), fx: [{ t: 'eat' }].concat(c.fx, [{ t: ev.shift ? 'prev' : 'next' }]) };
    }
    return none;   /* 그 밖의 키(긴 글의 Enter 포함) = 글자 그대로 */
  }
  if (!sel) return none;
  if (K === 'Escape') return { s: up(s, { mode: '' }), fx: [{ t: 'eat' }, { t: 'drop' }] };
  if ((K === 'Enter' || K === 'F2') && !mod && !ev.shift) { if (s.ro) return { s, fx: [{ t: 'eat' }].concat(why(s)) }; const r = open(s); return { s: r.s, fx: [{ t: 'eat' }].concat(r.fx) }; }
  if (K === 'Tab' && !mod) return { s: up(s, { mode: '' }), fx: [{ t: 'eat' }, { t: ev.shift ? 'prev' : 'next' }] };
  if ((K === 'Delete' || K === 'Backspace') && !mod && !ev.shift && !ev.alt) {   /* 고른 채 지우기 = 값 비우기(대표 261222). 비울 수 없는 칸이면 꼴 검사가 붙잡는다 */
    if (s.ro) return { s, fx: [{ t: 'eat' }].concat(why(s)) };
    const c = commit(up(s, { t: '' }));
    if (!c.ok) return { s: up(c.s, { mode: 'edit' }), fx: [{ t: 'eat' }, { t: 'focus' }] };
    return { s: c.s, fx: [{ t: 'eat' }].concat(c.fx) };
  }
  if (mod && !ev.shift && (K === 'z' || K === 'Z')) {   /* 방금 저장 되돌리기 — 되돌리는 일은 자리 몫 */
    if (!s.last || s.ro) return none;
    return { s: up(s, { v: s.last.was, last: null }), fx: [{ t: 'eat' }, { t: 'undo', v: s.last.was }] };
  }
  if (K && K.length === 1 && !mod && !ev.alt) { if (s.ro) return { s, fx: [{ t: 'eat' }].concat(why(s)) }; const r = open(s, K); return { s: r.s, fx: [{ t: 'eat' }].concat(r.fx) }; }
  return none;
}

/* 그릴 값 한 벌. 색 · 높이 · 모서리는 값 이름으로만 낸다 */
export function view(s) {
  const edit = s.mode === 'edit', sel = s.mode === 'sel', ro = !!s.ro, err = s.err || '', L = long(s);
  return {
    mode: s.mode, kind: s.kind, multiline: L, text: edit ? s.t : show(s.kind, s.v), empty: !edit && s.v === '', ph: s.ph, label: s.label,
    inputMode: IM[s.kind] || 'text', max: s.max || 0, readOnly: ro, invalid: !!err, errOn: !!err, err, errIcon: err ? '경고' : '',
    unitOn: !!s.unit && !L, unit: L ? '' : s.unit, align: s.align,
    height: L ? '높이-입력-긴글' : SIZES[s.size], userHeight: L ? s.h : 0, lineHeight: L ? '줄높이-긴글' : '', corner: '모서리-8',
    border: err ? '빨강-7' : (edit || (sel && s.frame)) ? '강조' : s.frame ? '회색-3' : '없음',
    bg: (edit || err || s.frame) ? '회색-1' : sel ? (ro ? '회색-2' : '강조-연한바탕') : '없음',
    ring: err ? '초점-고리-오류' : (edit || (sel && s.frame)) ? '초점-고리' : '없음',
    ink: s.v === '' && !edit ? '회색-5' : '회색-9', caret: edit ? '강조' : '없음',
    icon: sel ? (ro ? roIcon(s) : '연필') : '', roKind: ro ? s.roKind : '', iconTitle: sel && ro ? (typeof s.ro === 'string' ? s.ro : '바꿀 수 없는 값') : '',
    gripOn: L && edit, grip: L ? '오른쪽-아래' : '',
  };
}
