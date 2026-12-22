// 입력기 ③ 고르기 판 — 작동 층(그리기와 무관한 순수 계산).
//   하나 고르기 · 여럿 고르기 · 상태 · 이어진 값(사람 · 학교 · 반) · 필터가 모두 이 한 벌을 쓴다.
//   자리(표 칸 · 정보 줄 · 창 · 필터)는 o만 넘기고, 저장 · 닫기 · 다음 칸 이동은 효과(fx)를 받아 스스로 한다.
//   꼴: init(o) → s / on(s, ev) → { s, fx } / view(s) → 그릴 값.

const str = (x) => String(x == null ? '' : x);
const FIND_OVER = 8;          // 후보가 이 수를 넘으면 찾기 칸을 켠다
const RECENT_MAX = 3;         // 최근 고른 값은 셋까지
const T = {
  find: '찾기',
  findAdd: '찾기 · 없으면 Enter로 추가',
  all: '전체',
  recent: '최근',
  none: '고를 값이 없습니다',
  noHit: (q) => "'" + q + "' 찾는 결과가 없습니다",
  add: (q) => "'" + q + "' 추가",
  make: (kind) => (kind ? kind + ' ' : '') + '새로 만들기',
  fixed: '이 목록의 순서는 여기서 바꿀 수 없습니다',
  moved: (label) => (label ? label + ' ' : '') + '순서를 바꿨습니다',
  count: (n) => n + '개 고름',
  ro: '바꿀 수 없는 값입니다',
};

/* 선택지 한 줄을 같은 꼴로: 글만 줘도 되고 { v, t, … }로 줘도 된다. kind = 이어진 값 종류(학교 · 학생 · 클래스 · 직원 · 교재 …) — 그대로 실어 보낸다 */
function optOf(x, kind) {
  const o = x && typeof x === 'object' ? x : { v: x };
  const v = str(o.v == null ? o.t : o.v);
  return {
    v, t: str(o.t == null ? v : o.t), kind: str(o.kind || kind || ''),
    c: o.c || '', dot: o.dot || '', mark: o.mark || '', meta: str(o.meta), sub: str(o.sub), rt: str(o.rt),
    off: !!o.off, tip: str(o.tip), group: str(o.group), more: !!o.more,
  };
}

/* 순서 = 옵션 원본의 순서 그대로. 고정 첫 값(lead)만 맨 앞에(lead에 적힌 차례로) */
function leadFirst(opts, lead) {
  if (!lead.length) return opts;
  const rk = (x) => (lead.includes(x.v) ? lead.indexOf(x.v) : lead.length);
  return opts.map((x, n) => [x, n]).sort((a, b) => (rk(a[0]) - rk(b[0])) || (a[1] - b[1])).map((p) => p[0]);
}

function valsOf(v) {
  const L = Array.isArray(v) ? v : str(v).split(/\s*,\s*/);
  return L.map(str).filter((x) => x !== '');
}

/* o = { v 지금 값(여럿이면 목록 또는 쉼표 글), opts 선택지, multi 여럿, kind 이어진 값 종류(줄마다 따로 주지 않을 때),
         find 'auto'(기본 — 후보 8개 넘으면 찾기 칸) | true | false, ph 찾기 칸 흐린 글, recent [최근 값…](자리가 기억해 둔 것 — 넘기면 최근 줄을 보임),
         add 목록 밖 글을 새 값으로 받음(옵션 칸), make 이어진 값 칸의 '○○ 새로 만들기' 줄(true 또는 { kind }), all 필터의 맨 위 '전체' 줄(true 또는 { t }),
         lead [고정 첫 값…], sort 손잡이로 순서 바꾸기, label 목록 이름(알림 글), empty 후보 없음 글,
         ro true | 이유 글(못 고침), roKind '자동'(계산된 값) | '고정'(기본) } */
export function init(o) {
  o = o || {};
  const multi = !!o.multi, lead = (o.lead || []).map(str), kind = str(o.kind);
  return {
    multi, val: multi ? valsOf(o.v) : str(o.v),
    opts: leadFirst((o.opts || []).map((x) => optOf(x, kind)), lead), lead, kind,
    find: o.find === true || o.find === false ? o.find : 'auto', ph: str(o.ph),
    recentOn: Array.isArray(o.recent), recent: (o.recent || []).map(str).slice(0, RECENT_MAX),
    add: !!o.add, make: o.make ? { kind: str((o.make && o.make.kind) || kind) } : null,
    all: o.all ? { t: str((o.all && o.all.t) || T.all) } : null,
    sort: !!o.sort, label: str(o.label), empty: str(o.empty),
    ro: o.ro || false, roKind: o.roKind === '자동' ? '자동' : '고정',
    open: false, q: '', act: null,
  };
}

const findOn = (s) => s.find === true || (s.find !== false && s.opts.length > FIND_OVER);
const has = (s, v) => (s.multi ? s.val.includes(v) : s.val === v);
const hit = (x, lo) => (x.t + ' ' + x.meta + ' ' + x.sub).toLowerCase().indexOf(lo) >= 0;

/* 지금 보일 줄: 찾는 글이 없으면 '전체'(필터) → 최근 → 묶음 차례대로 / 있으면 걸러진 줄만(묶음 머리 없음) + 추가 · 새로 만들기 줄 */
function rowsOf(s) {
  const qt = s.q.trim(), lo = qt.toLowerCase(), R = [];
  if (!lo) {
    if (s.all) R.push({ key: 'all', type: 'all', v: '', t: s.all.t, head: '' });
    const rec = s.recent.map((v) => s.opts.find((x) => x.v === v)).filter(Boolean);
    rec.forEach((x, i) => R.push({ key: 'r:' + x.v, type: 'opt', rec: true, x, head: i === 0 ? T.recent : '' }));
    let g = null;
    s.opts.forEach((x) => { R.push({ key: 'o:' + x.v, type: 'opt', x, head: x.group !== g && (x.group || rec.length) ? (x.group || T.all) : '' }); g = x.group; });
  } else {
    s.opts.filter((x) => hit(x, lo)).forEach((x) => R.push({ key: 'o:' + x.v, type: 'opt', x, head: '' }));
    if (!s.opts.some((x) => x.t === qt)) {
      if (s.add) R.push({ key: 'add', type: 'add', v: qt, t: T.add(qt), head: '' });
      if (s.make) R.push({ key: 'make', type: 'make', v: qt, t: T.make(s.make.kind), head: '' });
    }
  }
  return R;
}
const canOf = (R) => R.filter((r) => !(r.x && r.x.off));   // 방향키로 닿는 줄(흐린 줄은 건너뜀)

/* 방향키 자리: 옮긴 적이 있으면 그 줄, 없으면 지금 값(하나 고르기 · 찾는 글 없을 때), 그것도 없으면 첫 줄 */
function actOf(s, R) {
  const C = canOf(R);
  if (!C.length) return null;
  if (s.act != null && C.some((r) => r.key === s.act)) return s.act;
  if (!s.multi && !s.q.trim() && s.val !== '' && C.some((r) => r.key === 'o:' + s.val)) return 'o:' + s.val;
  return C[0].key;
}

/* 그 글자로 시작하는 다음 줄(지금 자리 다음부터 한 바퀴) */
function startsAt(s, ch, fromStart) {
  const R = rowsOf(s), C = canOf(R).filter((r) => r.type === 'opt'), lo = ch.toLowerCase();
  if (!C.length) return null;
  const i0 = fromStart ? -1 : C.findIndex((r) => r.key === actOf(s, R));
  for (let n = 1; n <= C.length; n++) { const r = C[(i0 + n + C.length) % C.length]; if (r.x.t.toLowerCase().indexOf(lo) === 0) return r.key; }
  return null;
}

const shut = (s) => Object.assign({}, s, { open: false, q: '', act: null });
/* 못 고치는 칸: 고르기는 되고, 열려고 하면 열지 않고 이유 한 줄 */
const why = (s) => [{ t: 'notice', text: typeof s.ro === 'string' ? s.ro : T.ro }];
const FX_BACK = [{ t: 'close' }, { t: 'focus', to: 'trigger' }];   // 닫히면 초점은 칸으로 돌아간다

function openUp(s, text) {
  if (s.ro) return { s, fx: why(s) };
  const q = findOn(s) ? str(text) : '';
  let n = Object.assign({}, s, { open: true, q, act: null });
  if (text) { const k = startsAt(n, str(text), true); if (k) n = Object.assign(n, { act: k }); }   // 글자로 열면 그 글자로 시작하는 값으로
  return { s: n, fx: findOn(s) ? [{ t: 'focus', to: 'find' }] : [] };
}

function pickRow(s, r) {
  if (!r) return { s, fx: [] };
  if (r.type === 'all') {   // 필터 '전체' = 고른 값을 모두 비움
    const v = s.multi ? [] : '', n = Object.assign({}, s, { val: v });
    return s.multi ? { s: n, fx: [{ t: 'save', v, all: true }] } : { s: shut(n), fx: [{ t: 'save', v, all: true }].concat(FX_BACK) };
  }
  if (r.type === 'make') return { s: shut(s), fx: [{ t: 'make', kind: s.make.kind, text: r.v }].concat(FX_BACK) };   // 목록 밖 글은 저장하지 않고 만들러 감
  let n = s, pre = [], x = r.x;
  if (r.type === 'add') {   // 옵션 칸: 없는 글 = 새 값으로 더하고 바로 고름
    x = optOf(r.v, s.kind);
    n = Object.assign({}, s, { opts: s.opts.concat([x]) });
    pre = [{ t: 'add', text: r.v }];
  } else if (x.off) return { s, fx: x.tip ? [{ t: 'notice', text: x.tip }] : [] };   // 흐린 줄 = 못 고름 + 이유 알림
  if (n.multi) {   // 여럿 = 넣고 빼며 열린 채(찾던 글은 비움)
    const v = n.val.includes(x.v) ? n.val.filter((y) => y !== x.v) : n.val.concat([x.v]);
    n = Object.assign({}, n, { val: v, q: '', act: 'o:' + x.v });
    return { s: n, fx: pre.concat([{ t: 'save', v: v.slice() }], findOn(n) ? [{ t: 'focus', to: 'find' }] : []) };
  }
  const fx = pre.concat(n.val === x.v ? [] : [{ t: 'save', v: x.v }]);   // 하나 = 고르는 즉시 저장하고 닫힘(같은 값이면 저장 없이 닫힘)
  if (n.recentOn) { const list = [x.v].concat(n.recent.filter((y) => y !== x.v)).slice(0, RECENT_MAX); n = Object.assign({}, n, { recent: list }); fx.push({ t: 'recent', list: list.slice() }); }
  return { s: shut(Object.assign({}, n, { val: x.v })), fx: fx.concat(FX_BACK) };
}

/* 끌어 순서 바꾸기: v 줄을 to 줄 자리로. 고정 첫 값 · 목록에 없는 값은 못 옮긴다 */
function moveRow(s, v, to) {
  v = str(v); to = str(to);
  const i = s.opts.findIndex((x) => x.v === v), j = s.opts.findIndex((x) => x.v === to);
  if (!s.sort || i < 0 || j < 0 || s.lead.includes(v) || s.lead.includes(to)) return { s, fx: [{ t: 'notice', text: T.fixed }] };
  if (i === j) return { s, fx: [] };
  const L = s.opts.slice(), [x] = L.splice(i, 1);
  L.splice(j, 0, x);
  const order = L.map((y) => y.v).filter((y) => !s.lead.includes(y));
  return { s: Object.assign({}, s, { opts: L }), fx: [{ t: 'reorder', v, to, order }, { t: 'notice', text: T.moved(s.label) }] };
}

/* Tab · Shift+Tab: 방향키 · 글자로 옮겨 둔 줄을 고르고 저장한 뒤 옆 칸으로. 옮긴 적이 없거나 줄이 없으면 고르지 않고 닫음.
   여럿 고르기는 넣고 빼지 않고 그대로 닫음(고를 때마다 이미 저장됨). 추가 · 새로 만들기 줄은 Enter와 같은 효과 뒤 옆 칸 */
function tabOut(s, R, go) {
  const r = s.act == null ? null : R.find((x) => x.key === s.act);
  if (r && r.x && r.x.off) return pickRow(s, r);   // 흐린 줄 = 못 고름 + 이유 알림, 닫지 않음
  if (!r || (s.multi && r.type !== 'add' && r.type !== 'make')) return { s: shut(s), fx: [{ t: 'close' }, { t: go }] };
  const p = pickRow(s, r);
  return { s: shut(p.s), fx: p.fx.filter((f) => f.t !== 'close' && f.t !== 'focus').concat([{ t: 'close' }, { t: go }]) };
}

function onKey(s, ev) {
  if (ev.composing) return { s, fx: [] };   // 한글 조합 중인 키는 건드리지 않음(글은 input으로 옴)
  const k = ev.key, ch = !!k && k.length === 1 && k !== ' ' && !ev.ctrl && !ev.meta && !ev.alt;
  if (!s.open) {   // 닫힌 칸: Enter · ↑↓ · 글자 = 목록 열기
    if (k === 'Enter' || k === 'ArrowDown' || k === 'ArrowUp') return openUp(s, '');
    if (ch) return openUp(s, k);
    return { s, fx: [] };
  }
  const R = rowsOf(s), C = canOf(R), at = actOf(s, R);
  if (k === 'ArrowDown' || k === 'ArrowUp') {
    if (!C.length) return { s, fx: [] };
    const i = C.findIndex((r) => r.key === at), j = (i + (k === 'ArrowDown' ? 1 : -1) + C.length) % C.length;
    return { s: Object.assign({}, s, { act: C[j].key }), fx: [{ t: 'see', key: C[j].key }] };
  }
  if (k === 'Enter') return pickRow(s, C.find((r) => r.key === at));
  if (k === 'Escape') return { s: shut(s), fx: FX_BACK.slice() };   // Esc = 목록만 닫음(값 · 칸 고름은 그대로)
  if (k === 'Tab') return tabOut(s, R, ev.shift ? 'prev' : 'next');
  if (ch) {   // 찾기 칸 밖에서 친 글자: 찾기가 켜져 있으면 찾는 글에 잇고, 아니면 그 글자로 시작하는 줄로
    if (findOn(s)) return { s: Object.assign({}, s, { q: s.q + k, act: null }), fx: [{ t: 'focus', to: 'find' }] };
    const key = startsAt(s, k, false);
    return key ? { s: Object.assign({}, s, { act: key }), fx: [{ t: 'see', key }] } : { s, fx: [] };
  }
  return { s, fx: [] };
}

/* ev = { type:'key', key, ctrl, shift, composing } | { type:'input', text }(찾기 칸 글 전체) | { type:'open', text? } | { type:'toggle' }(칸 누름)
        | { type:'pick', v } | { type:'pick', key }(줄 누름 — view 줄의 key) | { type:'move', v, to }(끌어 놓음) | { type:'more', v }(⋯) | { type:'blur' } */
export function on(s, ev) {
  ev = ev || {};
  switch (ev.type) {
    case 'key': return onKey(s, ev);
    case 'open': return s.open ? { s, fx: [] } : openUp(s, ev.text || '');
    case 'toggle': return s.open ? { s: shut(s), fx: FX_BACK.slice() } : openUp(s, '');
    case 'input': {
      const text = str(ev.text);
      if (s.ro) return { s, fx: why(s) };
      if (!s.open) return openUp(s, text);   // 닫힌 칸에서 조합 글자가 오면 그 글로 엶
      return { s: Object.assign({}, s, { q: text, act: null }), fx: [] };
    }
    case 'pick': {
      if (!s.open) return { s, fx: [] };
      const R = rowsOf(s), key = ev.key != null ? str(ev.key) : (ev.all ? 'all' : null);
      return pickRow(s, key != null ? R.find((r) => r.key === key) : R.find((r) => r.type === 'opt' && !r.rec && r.x.v === str(ev.v)) || R.find((r) => r.type === 'opt' && r.x.v === str(ev.v)));
    }
    case 'move': return moveRow(s, ev.v, ev.to);
    case 'more': { const x = s.opts.find((y) => y.v === str(ev.v)); return { s, fx: x && x.more ? [{ t: 'more', v: x.v }] : [] }; }
    case 'blur': return s.open ? { s: shut(s), fx: [{ t: 'close' }] } : { s, fx: [] };   // 판 밖으로 나감 = 목록만 닫음
    default: return { s, fx: [] };
  }
}

/* 그릴 값 한 벌. 색은 값 이름으로만 낸다(선택지에 실린 c · dot · mark · kind는 받은 그대로 넘김) */
export function view(s) {
  const R = s.open ? rowsOf(s) : [], at = s.open ? actOf(s, R) : null, lo = s.q.trim();
  const chip = (v) => { const x = s.opts.find((y) => y.v === v); return x ? { v, t: x.t, kind: x.kind, c: x.c, dot: x.dot, mark: x.mark } : { v, t: v, kind: s.kind, c: '', dot: '', mark: '' }; };
  const picked = s.multi ? s.val.map(chip) : (s.val === '' ? [] : [chip(s.val)]);
  const rows = R.map((r) => {
    const x = r.x || null, off = !!(x && x.off), on = r.type === 'all' ? (s.multi ? !s.val.length : s.val === '') : !!x && has(s, x.v);
    return {
      key: r.key, type: r.type, v: x ? x.v : r.v, t: x ? x.t : r.t, head: r.head,
      kind: x ? x.kind : '', c: x ? x.c : '', dot: x ? x.dot : '', mark: x ? x.mark : '', meta: x ? x.meta : '', sub: x ? x.sub : '', rt: x ? x.rt : '',
      on, act: r.key === at, off, tip: off ? x.tip : '',
      ink: off ? '회색-4' : '회색-9', bg: r.key === at ? '파랑-2' : '없음',
      drag: !!(x && s.sort && !lo && !r.rec && !s.lead.includes(x.v)), more: !!(x && x.more),
    };
  });
  return {
    open: s.open, multi: s.multi, picked, text: picked.map((p) => p.t).join(', '), empty: !picked.length,
    find: { on: s.open && findOn(s), text: s.q, ph: s.ph || (s.add ? T.findAdd : T.find) },
    rows, act: at,
    none: { on: s.open && !rows.length, text: s.empty || (lo ? T.noHit(lo) : T.none) },
    count: s.multi && s.val.length ? T.count(s.val.length) : '',
    readOnly: !!s.ro, icon: s.ro ? (s.roKind === '자동' ? '계산' : '자물쇠') : '', iconTitle: s.ro ? (typeof s.ro === 'string' ? s.ro : T.ro) : '',
  };
}
