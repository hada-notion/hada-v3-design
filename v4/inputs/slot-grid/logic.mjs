// 입력기 ⑧ 시간 격자 — 작동 층. 줄 = 직원, 칸 = 시각. 바쁜 칸 · 근무 밖 칸이 배경으로 보이고, 한 번 눌러 일시 · 길이 · 담당을 함께 정한다.
// 바쁜 칸 · 근무 밖 칸도 막지 않는다 — 고르면 경고 줄만 낸다.
// 값 = { at 'YYYY-MM-DDTHH:MM'(시작), len 분, who 담당 이름 }.

const f2 = (n) => String(n).padStart(2, '0');
const tn = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? +m[1] * 60 + +m[2] : null; };   // 'HH:MM' → 분
const th = (m) => f2(Math.floor(m / 60)) + ':' + f2(m % 60);   // 분 → 'HH:MM'
const iso = (d) => d.getFullYear() + '-' + f2(d.getMonth() + 1) + '-' + f2(d.getDate());
const shiftDay = (day, n) => { const d = new Date(day + 'T00:00:00'); d.setDate(d.getDate() + n); return iso(d); };
const split = (v) => { const m = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}))?/.exec(String(v || '')); return { day: m ? m[1] : '', st: m && m[2] ? tn(m[2]) : null }; };

// o = { at 시작 값, len 길이(분), who 지금 담당, whoList [이름](줄), day0 처음 보일 날, today 오늘('YYYY-MM-DD' — 안 주면 지금 시계),
//       from(9) · to(21)(시), snap(30분 칸), lens([30,40,60,90]) 길이 단추, deflen(40) 길이를 안 줬을 때,
//       busy(day, who) → [{ s:'HH:MM', e, t 까닭 글, kind 'class'|'consult'|'leave' }], work(who, day) → [{ s, e }] | null(없으면 모두 근무) }
export function init(o) {
  o = o || {}; const snap = o.snap || 30, v = split(o.at);
  return { at: o.at ? String(o.at) : '', who: o.who ? String(o.who) : '', whoList: (o.whoList || []).slice(), snap,
    from: Math.round((o.from != null ? o.from : 9) * 60), to: Math.round((o.to != null ? o.to : 21) * 60), lens: (o.lens || [30, 40, 60, 90]).slice(),
    len: Math.max(snap, +(o.len || o.deflen || 40) || 40), day: v.day || o.day0 || o.today || iso(new Date()), hw: null, hm: null, busy: o.busy || null, work: o.work || null };
}

const colsOf = (s) => { const c = []; for (let m = s.from; m + s.snap <= s.to; m += s.snap) c.push(m); return c; };
const busyOf = (s, w) => ((s.busy ? s.busy(s.day, w) : null) || []).map((x) => ({ s: tn(x.s), e: tn(x.e), t: x.t || '', kind: x.kind || 'class' })).filter((x) => x.s != null && x.e != null && x.e > x.s);
const workOf = (s, w) => { const r = s.work ? s.work(w, s.day) : null; return r ? r.map((x) => ({ s: tn(x.s), e: tn(x.e) })).filter((x) => x.s != null && x.e != null) : null; };
const hover = (s, cols) => (s.hw != null && s.hm != null ? { w: Math.min(s.hw, Math.max(0, s.whoList.length - 1)), m: Math.min(s.hm, Math.max(0, cols.length - 1)) } : null);
const val = (s) => ({ at: s.at, len: s.len, who: s.who });

// ev: { type:'pick', wi 줄 번호, mi 칸 번호 }(칸 누름) · { type:'len', n }(길이 단추) · { type:'day', d:-1|1 }(‹ ›) · { type:'key', key, composing }
// fx: save { v:{ at, len, who } }
export function on(s, ev) {
  ev = ev || {}; const T = ev.type, cols = colsOf(s), st = split(s.at).st;
  const pick = (wi, mi) => { const n = Object.assign({}, s, { at: s.day + 'T' + th(cols[mi]), who: s.whoList[wi], hw: wi, hm: mi }); return { s: n, fx: [{ t: 'save', v: val(n) }] }; };
  if (T === 'pick') { if (!(ev.wi >= 0 && ev.wi < s.whoList.length && ev.mi >= 0 && ev.mi < cols.length)) return { s, fx: [] }; return pick(ev.wi, ev.mi); }
  if (T === 'len') { const n = Object.assign({}, s, { len: Math.max(s.snap, +ev.n || s.len) }); return { s: n, fx: [{ t: 'save', v: val(n) }] }; }
  if (T === 'day') {   // 보는 날을 옮김. 이미 시작을 골랐으면 같은 시각으로 날만 바뀌어 저장
    const nd = shiftDay(s.day, ev.d < 0 ? -1 : 1), n = Object.assign({}, s, { day: nd });
    if (st == null) return { s: n, fx: [] };
    n.at = nd + 'T' + th(st); return { s: n, fx: [{ t: 'save', v: val(n) }] };
  }
  if (T === 'key') {
    const K = ev.key; if (!K || ev.composing || !s.whoList.length) return { s, fx: [] };
    const hc = hover(s, cols), mv = (dw, dm) => { const w0 = hc ? hc.w : 0, m0 = hc ? hc.m : 0; return { s: Object.assign({}, s, { hw: Math.min(Math.max(0, w0 + dw), s.whoList.length - 1), hm: Math.min(Math.max(0, m0 + dm), cols.length - 1) }), fx: [] }; };
    if (K === 'ArrowLeft') return mv(0, -1); if (K === 'ArrowRight') return mv(0, 1); if (K === 'ArrowUp') return mv(-1, 0); if (K === 'ArrowDown') return mv(1, 0);
    if (K === 'Enter' && hc) return pick(hc.w, hc.m);
  }
  return { s, fx: [] };
}

const WHY = { leave: '휴가', consult: '상담 있음' }, WHY2 = { leave: '휴가', consult: '상담' };
// 그릴 값 한 벌. 칸 바탕은 값 이름: 고름 '강조' · 휴가 '주황-2' · 바쁨 '회색-3' · 근무 밖 '회색-2'(+ 빗금) · 빈 칸 '회색-1'.
export function view(s) {
  const cols = colsOf(s), SN = s.snap, st = split(s.at).st, hc = hover(s, cols), d = new Date(s.day + 'T00:00:00');
  const rows = s.whoList.map((w, wi) => { const bs = busyOf(s, w), wk = workOf(s, w); return { who: w, cells: cols.map((m, mi) => {
    const bz = bs.find((x) => x.s < m + SN && x.e > m), off = !!wk && !wk.some((x) => x.s <= m && m + SN <= x.e), sel = s.who === w && st != null && m >= st && m < st + s.len;
    const tip = th(m) + (bz ? ' · ' + (bz.t || WHY[bz.kind] || '수업 있음') : off ? ' · 근무 시간 아님' : '');
    return { wi, mi, t: th(m), sel, busy: !!bz, off, bg: sel ? '강조' : bz ? (bz.kind === 'leave' ? '주황-2' : '회색-3') : off ? '회색-2' : '회색-1', hatch: off && !bz && !sel, hatchInk: '회색-3', hover: !!hc && hc.w === wi && hc.m === mi, ring: !!hc && hc.w === wi && hc.m === mi ? '강조' : '', tip };
  }) }; });
  const hd = []; for (let i = 0; i < cols.length;) { const m = cols[i]; if (m % 60 === 0) { let n = 0; while (i + n < cols.length && cols[i + n] < m + 60) n++; hd.push({ t: String(Math.floor(m / 60)), span: n }); i += n; } else { hd.push({ t: '', span: 1 }); i++; } }
  const wn = []; if (s.who && st != null) { const en = st + s.len, ov = busyOf(s, s.who).find((x) => x.s < en && x.e > st), wk = workOf(s, s.who);
    if (ov) wn.push(s.who + ' ' + th(ov.s) + '~' + th(ov.e) + ' ' + (ov.t || WHY2[ov.kind] || '수업') + '와 겹칩니다');
    if (wk && !wk.some((x) => x.s <= st && en <= x.e)) wn.push(s.who + ' 근무 시간이 아닙니다'); }
  return { day: s.day, dayT: s.day.replace(/-/g, '.') + ' (' + '일월화수목금토'.charAt(d.getDay()) + ')', hd, rows, nCols: cols.length, noneOn: !s.whoList.length,
    lens: s.lens.map((n) => ({ n, t: n + '분', on: n === s.len, bg: n === s.len ? '강조-연한바탕' : '회색-1', ink: n === s.len ? '강조-진함' : '회색-7' })),
    sumOn: st != null && !!s.who, sumT: (s.who || '') + ' · ' + s.day.replace(/-/g, '.') + ' ' + (st != null ? th(st) + '~' + th(st + s.len) : ''), warnOn: wn.length > 0, warnT: wn.join(' · ') };
}
