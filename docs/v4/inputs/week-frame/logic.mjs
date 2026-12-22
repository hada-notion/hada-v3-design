// 입력기 ⑨ 주간 시각 틀 — 작동 층. 요일 × 시간 그림에서 끌어 구간을 만들고 · 옮기고 · 늘인다(시간표 · 근무).
// 빈 곳 끌기 = 새 구간 · 구간 끌기 = 옮기기 · 위 · 아래 끝 끌기 = 늘이기 · 구간 누르기 = 고름(× 로 지움).
// 같은 요일에 겹치거나 맞닿은 구간은 하나로 합쳐 저장한다(merge:false 면 그대로 둠).
// 좌표는 그리기 층이 칸 번호로 바꿔 넘긴다: c = 요일 칸 번호(0부터), h = 시(소수 — 9.5 = 9시 30분). 시각 글은 'HH:MM'.

const f2 = (n) => String(n).padStart(2, '0');
const tn = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? +m[1] + (+m[2]) / 60 : null; };   // 'HH:MM' → 시
const th = (h) => { let hh = Math.floor(h + 1e-9), mm = Math.round((h - hh) * 60); if (mm >= 60) { hh++; mm = 0; } return f2(hh) + ':' + f2(mm); };   // 시 → 'HH:MM'
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// o = { days('월화수목금토일'), from(9) · to(22)(시), snap(15분 — 맞춤 단위이자 최소 길이), rows [{ d 요일, s 'HH:MM', e, …딸린 값 }],
//       bg [{ d, s, e, t 글, out 근무 밖인가 }](읽기 전용 배경), merge(false = 합치지 않음) }
export function init(o) {
  o = o || {};
  return { days: String(o.days || '월화수목금토일').split(''), from: o.from != null ? o.from : 9, to: o.to != null ? o.to : 22, snap: (o.snap || 15) / 60,
    rows: (o.rows || []).map((x) => Object.assign({}, x)), bg: (o.bg || []).map((x) => Object.assign({}, x)), merge: o.merge !== false, sel: null, dg: null };
}

// 그릴 수 있는 줄만(요일이 맞고 끝이 시작보다 뒤) — i = 원래 줄 번호, s · e = 시(소수)
const baseOf = (s) => s.rows.map((x, i) => Object.assign({}, x, { i, s: tn(x.s), e: tn(x.e) })).filter((x) => s.days.includes(x.d) && x.s != null && x.e != null && x.e > x.s);
const snapTo = (s, h) => Math.round(h / s.snap) * s.snap;
// 같은 요일에서 겹치거나 맞닿으면 하나로
export function mergeRows(days, L) { const out = []; days.forEach((d) => { const A = L.filter((x) => x.d === d).sort((a, b) => a.s - b.s); let cur = null; A.forEach((x) => { if (cur && x.s <= cur.e + 1e-9) cur.e = Math.max(cur.e, x.e); else { cur = { d, s: x.s, e: x.e }; out.push(cur); } }); }); return out; }
// 겹침 판정: 같은 요일에서 시간이 겹치는 줄 짝([i, j]) — 맞닿기만 한 것은 겹침 아님
export function overlaps(rows) { const L = rows.map((x, i) => ({ i, d: x.d, s: typeof x.s === 'number' ? x.s : tn(x.s), e: typeof x.e === 'number' ? x.e : tn(x.e) })).filter((x) => x.s != null && x.e != null), out = []; for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++) if (L[a].d === L[b].d && L[a].s < L[b].e - 1e-9 && L[b].s < L[a].e - 1e-9) out.push([L[a].i, L[b].i]); return out; }
// 닫힌 모습의 요약 한 줄: 요일마다 'HH:MM–HH:MM'(여러 구간은 쉼표), 시각이 같은 이어진 요일은 '월–금'으로 묶음 — 예 '월–금 09:00–18:00' · '월 14:00–16:00 · 수 14:00–16:00'
export function sumText(days, rows) {
  const L = rows.map((x) => ({ d: x.d, s: typeof x.s === 'number' ? x.s : tn(x.s), e: typeof x.e === 'number' ? x.e : tn(x.e) })).filter((x) => days.includes(x.d) && x.s != null && x.e != null && x.e > x.s), out = [];
  days.forEach((d, c) => { const t = L.filter((x) => x.d === d).sort((a, b) => a.s - b.s).map((x) => th(x.s) + '–' + th(x.e)).join(', '); if (!t) return; const last = out[out.length - 1];
    if (last && last.t === t && last.c1 === c - 1) { last.c1 = c; last.d1 = d; } else out.push({ t, d0: d, d1: d, c1: c }); });
  return out.map((g) => (g.d0 === g.d1 ? g.d0 : g.d0 + '–' + g.d1) + ' ' + g.t).join(' · ');
}
const commit = (s, L) => { const L2 = L.filter((x) => x.e > x.s), rows = (s.merge ? mergeRows(s.days, L2) : L2).map((x) => { const z = Object.assign({}, x, { s: th(x.s), e: th(x.e) }); delete z.i; return z; });
  return { s: Object.assign({}, s, { rows, dg: null, sel: null }), fx: [{ t: 'save', v: rows.map((x) => Object.assign({}, x)) }] }; };

// ev: { type:'down', part:'g'(빈 곳)|'b'(구간 몸)|'t'(위 끝)|'u'(아래 끝)|'x'(지우기), i 줄 번호, c, h } · { type:'move', c, h } · { type:'up' }(손 뗌 · 끌기 끊김)
//     { type:'patch', patch }(고른 구간의 딸린 값 바꾸기 — 예 강의실)
// fx: save { v: rows }
export function on(s, ev) {
  ev = ev || {}; const T = ev.type, F = s.from, TO = s.to, SN = s.snap, D = s.days, base = baseOf(s);
  if (T === 'down') {
    const kd = ev.part || 'g', row = base.find((x) => x.i === ev.i), c = clamp(ev.c | 0, 0, D.length - 1), h = +ev.h;
    if (kd === 'x') return commit(s, base.filter((x) => x.i !== ev.i));
    let dg = null;
    if (kd === 'g') { const a = clamp(Math.floor(h / SN) * SN, F, TO - SN); dg = { k: 'new', d: D[c], s: a, e: Math.min(TO, a + SN), anc: a, moved: false }; }
    else if (row && kd === 'b') dg = { k: 'move', i: row.i, d: row.d, s: row.s, e: row.e, grab: h - row.s, len: row.e - row.s, moved: false };
    else if (row && kd === 't') dg = { k: 'top', i: row.i, d: row.d, s: row.s, e: row.e, e0: row.e, moved: false };
    else if (row && kd === 'u') dg = { k: 'bot', i: row.i, d: row.d, s: row.s, e: row.e, s0: row.s, moved: false };
    return dg ? { s: Object.assign({}, s, { dg }), fx: [] } : { s, fx: [] };
  }
  if (T === 'move') {
    const g = s.dg; if (!g) return { s, fx: [] };
    const c = clamp(ev.c | 0, 0, D.length - 1), h = +ev.h, n = Object.assign({}, g);
    if (g.k === 'new') { const x = clamp(snapTo(s, h), F, TO); if (x > g.anc) { n.s = g.anc; n.e = x; } else if (x < g.anc) { n.s = x; n.e = Math.min(TO, g.anc + SN); } else { n.s = g.anc; n.e = Math.min(TO, g.anc + SN); } }
    else if (g.k === 'move') { const s0 = clamp(snapTo(s, h - g.grab), F, TO - g.len); n.s = s0; n.e = s0 + g.len; n.d = D[c]; }
    else if (g.k === 'top') n.s = clamp(snapTo(s, h), F, g.e0 - SN);
    else n.e = clamp(snapTo(s, h), g.s0 + SN, TO);
    if (n.s === g.s && n.e === g.e && n.d === g.d) return { s, fx: [] };
    n.moved = true; return { s: Object.assign({}, s, { dg: n }), fx: [] };
  }
  if (T === 'up') {
    const g = s.dg; if (!g) return { s, fx: [] };
    if (g.k === 'new') return commit(s, base.concat([{ d: g.d, s: g.s, e: g.moved ? g.e : Math.min(TO, g.s + 1) }]));   // 끌지 않고 누르기만 = 한 시간짜리
    if (!g.moved) return { s: Object.assign({}, s, { dg: null, sel: s.sel === g.i ? null : g.i }), fx: [] };   // 누르기만 = 고름 · 한 번 더 = 풂
    return commit(s, base.map((x) => (x.i === g.i ? Object.assign({}, x, { d: g.d, s: g.s, e: g.e }) : x)));
  }
  if (T === 'patch') {
    if (s.sel == null || s.dg || !base.some((x) => x.i === s.sel)) return { s, fx: [] };
    const rows = base.map((x) => { const y = x.i === s.sel ? Object.assign({}, x, ev.patch) : x, z = Object.assign({}, y, { s: typeof y.s === 'number' ? th(y.s) : y.s, e: typeof y.e === 'number' ? th(y.e) : y.e }); delete z.i; return z; });
    const sel = base.findIndex((x) => x.i === s.sel);
    return { s: Object.assign({}, s, { rows, sel }), fx: [{ t: 'save', v: rows.map((x) => Object.assign({}, x)) }] };
  }
  return { s, fx: [] };
}

// 그릴 값 한 벌. 세로 자리 · 높이는 '시' 단위(top = 틀 맨 위에서 몇 시간 아래, h = 몇 시간) — 그리기 층이 한 시간 높이를 곱한다.
export function view(s) {
  const F = s.from, TO = s.to, D = s.days, base = baseOf(s), g = s.dg, sel = s.sel != null && !g ? s.sel : -1;
  const disp = g ? (g.k === 'new' ? base.concat([{ i: -1, d: g.d, s: g.s, e: g.e }]) : base.map((x) => (x.i === g.i ? Object.assign({}, x, { d: g.d, s: g.s, e: g.e }) : x))) : base;
  const box = (x) => { const a = Math.max(F, x.s), b = Math.min(TO, x.e); return b > a ? { c: D.indexOf(x.d), d: x.d, top: a - F, h: b - a } : null; };
  const lines = []; for (let h = F; h <= TO; h++) lines.push({ top: h - F, t: f2(h) + ':00', hour: h });
  const bg = []; s.bg.forEach((x) => { const s0 = tn(x.s), e0 = tn(x.e); if (!D.includes(x.d) || s0 == null || e0 == null) return; const q = box({ d: x.d, s: s0, e: e0 }); if (q) bg.push(Object.assign(q, { t: x.t || '', out: !!x.out, tip: (x.t || '수업') + ' · ' + x.s + '–' + x.e + ' (읽기 전용)' })); });
  const blocks = []; disp.forEach((x) => { const q = box(x); if (q) blocks.push(Object.assign(q, { i: x.i, sT: th(x.s), eT: th(x.e), sel: x.i === sel, drag: !!g && (x.i === -1 || x.i === g.i), xOn: x.i === sel, tip: x.d + '요일 ' + th(x.s) + '–' + th(x.e) })); });
  const sx = sel >= 0 ? base.find((x) => x.i === sel) : null;
  return { hours: TO - F, days: D.map((t, c) => ({ t, c, ink: t === '일' ? '빨강-7' : t === '토' ? '요일-토' : '회색-7' })), lines, bg, blocks, dragging: !!g, sumT: sumText(D, s.rows),
    sel: sx ? Object.assign({}, sx, { s: th(sx.s), e: th(sx.e) }) : null };
}
