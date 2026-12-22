// 입력기 ⑤ 체크 — 작동 층(그리기 없음). 두 꼴:
//   예/아니오 = 체크 상자 하나(opts 없음, 값 true | false)
//   2~4개 상태 = 목록을 열지 않고 칩을 바로 누름(opts 2~4개). fold 면 칩 하나만 보이고 누를 때마다 다음 값.
// 누르는 즉시 저장(효과 save). 되돌리기는 Ctrl+Z(효과 undo — 되돌리는 일은 자리 몫).

const up = (s, p) => Object.assign({}, s, p);
const why = (s) => [{ t: 'notice', text: typeof s.ro === 'string' ? s.ro : '바꿀 수 없는 값입니다' }];

/* o = { v 값(예/아니오 = true | false, 상태 = 옵션 값), label 이름, ro true | 이유 글, roKind '자동'(계산 값) | '고정'(기본),
        opts [{ v, t 보일 글, bg 바탕 값 이름, ink 글자 값 이름 }] 2~4개(없으면 예/아니오), fold true = 칩 하나로 접어 누를 때마다 다음 값 } */
export function init(o) {
  o = o || {}; const opts = Array.isArray(o.opts) ? o.opts.map((x) => ({ v: x.v, t: x.t == null ? String(x.v) : String(x.t), bg: x.bg || '옵션-기본-바탕', ink: x.ink || '옵션-기본-글자' })) : null;
  if (opts && (opts.length < 2 || opts.length > 4)) throw new Error('체크의 상태는 2~4개입니다(더 많으면 고르기 판): ' + opts.length);
  return { opts, fold: !!(opts && o.fold), v: opts ? (o.v == null ? '' : o.v) : !!o.v, label: o.label || '', ro: o.ro || false, roKind: o.roKind === '자동' ? '자동' : '고정', last: null };
}

function save(s, v) { return v === s.v ? { s, fx: [] } : { s: up(s, { v, last: { was: s.v } }), fx: [{ t: 'save', v }] }; }

/* 붙여 넣은 글 → { v 저장할 값, err 오류 글 }. 예/아니오 = true · false · 예 · 아니오(빈 글 = 아니오) / 상태 = 옵션 값 또는 보이는 글 */
export function check(o, text) {
  const s = init(o), t = String(text == null ? '' : text).trim();
  if (s.opts) { const x = s.opts.find((q) => String(q.v) === t) || s.opts.find((q) => q.t === t); return x || t === '' ? { v: x ? x.v : '', err: '' } : { v: '', err: '고를 수 없는 값입니다' }; }
  if (t === '' || t === 'false' || t === '아니오') return { v: false, err: '' };
  return t === 'true' || t === '예' ? { v: true, err: '' } : { v: false, err: '예 · 아니오로 적어 주세요' };
}

/* ev = { type:'press' } 상자 · 접힌 칩 누름 / { type:'open', text? } 표 칸에서 엶 / { type:'pick', v } 펼친 칩 누름 / { type:'key', key, ctrl, shift, composing } / { type:'set', v } 밖에서 값이 바뀜 */
export function on(s, ev) {
  const none = { s, fx: [] }; if (!ev) return none;
  if (ev.type === 'set') return { s: up(s, { v: s.opts ? (ev.v == null ? '' : ev.v) : !!ev.v, last: null }), fx: [] };
  if (ev.type === 'press') {
    if (s.ro) return { s, fx: why(s) };
    if (!s.opts) return save(s, !s.v);
    if (!s.fold) return none;   /* 펼친 칩은 어느 칩인지 알아야 한다(pick) */
    const i = s.opts.findIndex((x) => x.v === s.v); return save(s, s.opts[(i + 1) % s.opts.length].v);   /* 누를 때마다 다음 값, 끝이면 처음으로 */
  }
  if (ev.type === 'open') {   /* 표 칸(고른 칸을 한 번 더 · Enter · F2): 누름과 같이 바뀌고 그 칸에 머묾 — 펼친 칩도 다음 값으로. 글자를 친 것은 값이 아니라 버림 */
    if (ev.text != null) return { s, fx: [{ t: 'cancel' }] };
    if (s.ro) return { s, fx: why(s).concat([{ t: 'cancel' }]) };
    const i = s.opts ? s.opts.findIndex((x) => x.v === s.v) : -1, r = save(s, s.opts ? s.opts[(i + 1) % s.opts.length].v : !s.v);
    return { s: r.s, fx: r.fx.concat([{ t: 'enter' }]) };
  }
  if (ev.type === 'pick') {
    if (!s.opts) return none; if (s.ro) return { s, fx: why(s) };
    return s.opts.some((x) => x.v === ev.v) ? save(s, ev.v) : none;
  }
  if (ev.type === 'key') {
    if (ev.composing || ev.key === 'Process') return none;
    if (ev.ctrl && !ev.shift && (ev.key === 'z' || ev.key === 'Z') && s.last && !s.ro) return { s: up(s, { v: s.last.was, last: null }), fx: [{ t: 'eat' }, { t: 'undo', v: s.last.was }] };
  }
  return none;
}

/* 그릴 값. 색 · 모서리는 값 이름 */
export function view(s) {
  const ro = !!s.ro;
  const lock = { clearOn: false, readOnly: ro, roKind: ro ? s.roKind : '', icon: ro ? (s.roKind === '자동' ? '계산' : '자물쇠') : '', iconTitle: ro ? (typeof s.ro === 'string' ? s.ro : '바꿀 수 없는 값') : '' };   /* clearOn = 정보 줄의 값 지우기 × 를 두지 않음(누르면 바로 바뀌는 칸) · 못 고치는 칸의 표지(B14): 자동 = 계산 · 고정 = 자물쇠 */
  if (!s.opts) return { shape: '상자', on: !!s.v, label: s.label, ...lock, mark: s.v ? '체크' : '', bg: s.v ? '강조' : '없음', border: s.v ? '강조' : '회색-4', ink: '강조-위글자', corner: '모서리-5' };
  const chip = (x) => ({ v: x.v, t: x.t, on: x.v === s.v, bg: x.v === s.v ? x.bg : '없음', ink: x.v === s.v ? x.ink : '회색-5', border: x.v === s.v ? '없음' : '회색-3', corner: '모서리-6' });
  const cur = s.opts.find((x) => x.v === s.v);
  return { shape: s.fold ? '칩-하나' : '칩-줄', label: s.label, ...lock, empty: !cur, chips: s.fold ? (cur ? [chip(cur)] : []) : s.opts.map(chip) };
}
