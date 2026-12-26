// 입력기 ⑦ 파일 · 사진 — 작동 층(그리기와 무관한 순수 계산).
//   끌어다 놓기 · 고르기 · 붙여넣기로 받은 파일을 거르고, 올리기는 효과로 자리에 맡긴다. 올린 뒤 줄로 보이고 ×로 뺀다.
//   꼴: init(o) → s / on(s, ev) → { s, fx } / view(s) → 그릴 값.

import { RO_ICON, roKindOf } from '../ro.mjs';
const str = (x) => String(x == null ? '' : x);
const MB = 1048576;
const T = {
  drop: '끌어다 놓거나 눌러서 고르기',
  skipPhoto: (n) => '그림 파일이 아니거나 너무 큰 파일 ' + n + '개는 올리지 않았습니다',
  skipFile: (n) => '꼴이나 크기가 맞지 않는 파일 ' + n + '개는 올리지 않았습니다',
  fail: (n) => n + ' 파일을 올리지 못했습니다',
  ro: '바꿀 수 없는 값입니다',
};

/* 파일 값 → [{ n 이름, ext 확장자, s 바이트, … }]. 값 = { n, s } 목록 또는 이름 글(쉼표 · 줄 나눔) */
export function files(v) {
  if (v == null || v === '') return [];
  const L = Array.isArray(v) ? v : (typeof v === 'string' ? v.split(/[,\n]/) : [v]);
  return L.map((x) => {
    const o = typeof x === 'object' && x ? x : { n: str(x).trim() };
    const n = str(o.n == null ? (o.name || '') : o.n);
    return n ? Object.assign({}, o, { n, ext: (n.indexOf('.') > 0 ? n.split('.').pop() : '').toLowerCase(), s: Number(o.s == null ? o.size : o.s) || 0 }) : null;
  }).filter(Boolean);
}
/* 크기 글: 12KB · 1.4MB (0이면 빈 글) */
export function sizeText(s) { s = Number(s) || 0; if (!s) return ''; return s < MB ? Math.max(1, Math.round(s / 1024)) + 'KB' : (Math.round(s / 104857.6) / 10) + 'MB'; }
/* 확장자 → 아이콘 이름 */
export function iconOf(ext) { return /^(jpe?g|png|gif|webp|bmp|heic)$/.test(ext) ? 'image' : /^(pdf|hwp|hwpx|docx?|txt|xlsx?|pptx?|csv)$/.test(ext) ? 'file-text' : 'file'; }
/* 받은 파일 거르기 → [쓸 파일들, 못 쓴 개수]. 사진 = 그림만, 파일 = 정한 확장자만, 크기 한도 안, 여럿이 아니면 첫 하나 */
export function sift(P, o) {
  const A = o.accept, ext = Array.isArray(A) ? A.map((t) => str(t).toLowerCase()) : null, img = A === 'image/*', max = (o.maxMB || 0) * MB, L = Array.from(P || []);
  const ok = L.filter((p) => (!max || p.size <= max) && (!ext || ext.includes(str(str(p.name).split('.').pop()).toLowerCase())) && (!img || /^image\//.test(p.type || '')));
  const use = o.many ? ok : ok.slice(0, 1);
  return [use, L.length - use.length];
}

/* o = { kind '사진' | '파일'(기본), v 지금 값(사진 = 그림 주소 글 · 파일 = { n, s } 목록 또는 이름 글), accept [확장자…](파일), many 여럿(파일만), maxMB 크기 한도,
         square 네모 틀(로고 · 도장) · round 동그란 틀(사람 사진, 대표 261225) — 틀이 있으면 고른 그림을 자르기 창(crop.js)에서 맞춤, name 사진 주인 이름(그림이 없을 때 첫 글자),
         ro true | 이유 글(못 고침), roKind '자동'(계산된 값) | '권한' | '고정'(기본) } */
export function init(o) {
  o = o || {};
  const photo = o.kind === '사진';
  return {
    photo, accept: photo ? 'image/*' : (o.accept || null), many: photo ? false : !!o.many,
    maxMB: Number(o.maxMB) || (photo ? 5 : 20), square: !!o.square, round: !!o.round, name: str(o.name),
    ro: o.ro || false, roKind: roKindOf(o),
    rows: photo ? (str(o.v) ? [{ id: 'f0', n: '', ext: '', s: 0, src: str(o.v), up: null }] : [])
      : files(o.v).map((f, i) => Object.assign({}, f, { id: 'f' + i, up: null })),   // up = 올리는 중이면 0~100, 다 올렸으면 null
    seq: files(photo ? '' : o.v).length + 1, over: false,
  };
}

const done = (s) => s.rows.filter((r) => r.up == null);
/* 저장할 값: 사진 = 그림 주소 글, 파일 = 올라온 줄 목록(화면용 값 id · ext · up은 뺌) */
function valOf(s) {
  if (s.photo) { const r = done(s)[0]; return r ? r.src : ''; }
  return done(s).map((r) => { const o = Object.assign({}, r); delete o.id; delete o.ext; delete o.up; return o; });
}

/* 파일을 받음(끌어 놓기 · 고르기 · 붙여넣기 모두 같은 길): 거르고 → 올리는 중 줄을 만들고 → 올리기는 효과로 */
function take(s, P) {
  const [use, skip] = sift(P, s), fx = [];
  if (skip) fx.push({ t: 'notice', text: s.photo ? T.skipPhoto(skip) : T.skipFile(skip) });
  let n = Object.assign({}, s, { over: false });
  if (!use.length) return { s: n, fx };
  const add = use.map((p, i) => { const nm = str(p.name); return { id: 'f' + (s.seq + i), n: nm, ext: (nm.indexOf('.') > 0 ? nm.split('.').pop() : '').toLowerCase(), s: Number(p.size) || 0, up: 0 }; });
  if (!s.many) s.rows.filter((r) => r.up != null).forEach((r) => fx.push({ t: 'cancelUpload', id: r.id }));   /* 하나만 받는 칸: 올리던 것은 그만두고 새것으로 */
  n = Object.assign(n, { rows: s.rows.filter((r) => s.many || r.up == null).concat(add), seq: s.seq + add.length });
  fx.push({ t: 'upload', files: use, ids: add.map((r) => r.id), photo: s.photo, shrink: s.photo ? (s.square ? { square: 96 } : { max: 800 }) : null });
  return { s: n, fx };
}

/* ev = { type:'drop' | 'choose' | 'paste', files }(파일을 받음) | { type:'open' }(자리를 누름 = 고르기 창) | { type:'key', key }(Enter · Space = 고르기 창)
        | { type:'dragover' } | { type:'dragleave' } | { type:'remove', id }(×) | { type:'progress', id, pct } | { type:'uploaded', id, file }(자리가 올린 뒤) | { type:'failed', id, text? } | { type:'set', v }(밖에서 바뀐 값) */
export function on(s, ev) {
  ev = ev || {};
  const browse = { t: 'browse', accept: s.accept, multiple: s.many };
  if (s.ro && ev.type !== 'set') {   // 못 고치는 칸: 고르기는 되고, 올리거나 빼려 하면 이유 한 줄(값은 그대로). 밖에서 바뀐 값(set)은 받음 — 늦게 오는 사진 주소
    const ask = ['drop', 'choose', 'paste', 'open', 'remove'].includes(ev.type) || (ev.type === 'key' && !ev.composing && (ev.key === 'Enter' || ev.key === ' '));
    return { s, fx: ask ? [{ t: 'notice', text: typeof s.ro === 'string' ? s.ro : T.ro }] : [] };
  }
  switch (ev.type) {
    case 'drop': case 'choose': case 'paste': return take(s, ev.files);
    case 'open': return { s, fx: [browse] };
    case 'key': return !ev.composing && (ev.key === 'Enter' || ev.key === ' ') ? { s, fx: [browse] } : { s, fx: [] };
    case 'set': {   // 밖에서 바뀐 값. 올리는 중이던 줄은 그대로 이어짐
      const n = init({ kind: s.photo ? '사진' : '', v: ev.v }).rows.map((r, i) => Object.assign(r, { id: 'f' + (s.seq + i) }));
      return { s: Object.assign({}, s, { rows: n.concat(s.rows.filter((r) => r.up != null)), seq: s.seq + n.length }), fx: [] };
    }
    case 'dragover': return { s: s.over ? s : Object.assign({}, s, { over: true }), fx: [] };
    case 'dragleave': return { s: s.over ? Object.assign({}, s, { over: false }) : s, fx: [] };
    case 'progress': return { s: Object.assign({}, s, { rows: s.rows.map((r) => (r.id === ev.id && r.up != null ? Object.assign({}, r, { up: Math.max(0, Math.min(100, Number(ev.pct) || 0)) }) : r)) }), fx: [] };
    case 'uploaded': {   // 다 올라옴 = 줄이 되고 바로 저장. 하나만 받는 칸은 앞서 있던 줄을 바꿔 넣음
      const r = s.rows.find((x) => x.id === ev.id && x.up != null);
      if (!r) return { s, fx: [] };
      const f = files([Object.assign({ n: r.n, s: r.s }, ev.file || {})])[0], row = Object.assign({}, f, { id: r.id, up: null });
      const rows = s.many ? s.rows.map((x) => (x.id === r.id ? row : x)) : s.rows.filter((x) => x.up != null && x.id !== r.id).concat([row]);
      const n = Object.assign({}, s, { rows });
      return { s: n, fx: [{ t: 'save', v: valOf(n) }] };
    }
    case 'failed': {
      const r = s.rows.find((x) => x.id === ev.id && x.up != null);
      return r ? { s: Object.assign({}, s, { rows: s.rows.filter((x) => x !== r) }), fx: [{ t: 'notice', text: str(ev.text) || T.fail(r.n) }] } : { s, fx: [] };
    }
    case 'remove': {   // × = 줄을 빼고 바로 저장(올리는 중이던 줄은 올리기만 멈춤)
      const r = s.rows.find((x) => x.id === ev.id);
      if (!r) return { s, fx: [] };
      const n = Object.assign({}, s, { rows: s.rows.filter((x) => x !== r) });
      return { s: n, fx: r.up != null ? [{ t: 'cancelUpload', id: r.id }] : [{ t: 'save', v: valOf(n) }] };
    }
    default: return { s, fx: [] };
  }
}

/* 그릴 값. 색은 값 이름으로만 */
export function view(s) {
  const top = s.rows.find((r) => r.up == null && r.src), busy = s.rows.some((r) => r.up != null);
  return {
    photo: s.photo, many: s.many,
    drop: { text: T.drop, over: s.over, bg: s.over ? '강조-연한바탕' : '없음', line: s.over ? '강조' : '회색-3' },
    rows: s.rows.map((r) => ({ id: r.id, t: r.n, size: sizeText(r.s), icon: iconOf(r.ext), src: str(r.src), upOn: r.up != null, up: r.up == null ? 0 : r.up, bar: '강조', ink: r.up != null ? '회색-6' : '회색-9' })),
    pic: s.photo ? { has: !!top, src: top ? top.src : '', ini: s.name.slice(0, 1), alt: s.name, square: s.square, round: s.round, busy } : null,
    empty: !s.rows.length, clearOn: false,   /* 지우기는 줄마다의 × · 사진 지우기 단추 — 정보 줄의 ×는 없음 */
    readOnly: !!s.ro, icon: s.ro ? RO_ICON[s.roKind] : '', iconTitle: s.ro ? (typeof s.ro === 'string' ? s.ro : T.ro) : '',
  };
}
