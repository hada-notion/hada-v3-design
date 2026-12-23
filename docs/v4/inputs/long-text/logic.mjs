// 입력기 ② 긴 글 — 작동 층. 뼈대는 ① 글(../text/logic.mjs)과 한 벌이고, 여기서는 종류를 '긴글'로 못박는다.
// 다른 점: 고른 채 치면 끝에 이어 씀 · Enter = 줄 바꿈(글자 그대로) · Ctrl+Enter = 저장 · 손잡이(오른쪽 아래)로 높이.
// 리스트: 줄 머리에 '* ' = 점(• 로 바뀜) · '1. ' = 숫자. Enter = 다음 줄에 이어짐 · 빈 줄에서 Enter = 끝냄 · 표시 바로 뒤에서 Backspace = 표시만 지움. 저장은 보통 글 그대로라 어디서나 같게 보인다.
// 채움 칸 꼴: fills(이름 목록)를 받으면 글 안의 #{이름} 자리를 표시하고, 입력 중에 이름을 눌러 커서 자리에 넣는다.
import * as text from '../text/logic.mjs?v=b6a31507';

/* 보기 값(입력 전): 줄 바꿈 그대로, N 줄까지만 보이고 넘으면 '더 보기' */
export function clip(v, expanded, N) {
  const t = String(v == null ? '' : v).replace(/\r\n?/g, '\n').replace(/\s+$/, ''), L = t.split('\n'), n = N || 3, over = L.length > n;
  return { empty: !t.trim(), t: over && !expanded ? L.slice(0, n).join('\n') : t, clip: over && !expanded, moreOn: over, moreT: expanded ? '접기' : '더 보기', lines: L.length };
}

/* 채움 칸 자리 나누기: 글 → [{ t 글, fill '' | 이름, known 목록에 있는 이름인가 }] — #{이름} 한 자리가 한 조각 */
export function marks(t, fills) {
  const out = [], names = (fills || []).map((f) => f.k), re = /#\{([^{}\n]+)\}/g; let at = 0, m; t = String(t == null ? '' : t);
  while ((m = re.exec(t))) { if (m.index > at) out.push({ t: t.slice(at, m.index), fill: '', known: false }); out.push({ t: m[0], fill: m[1], known: names.includes(m[1]) }); at = m.index + m[0].length; }
  if (at < t.length) out.push({ t: t.slice(at), fill: '', known: false });
  return out;
}

/* o = { v, ph, label, max, req, ro, frame, check, h 기억해 둔 높이(없으면 0), lines 접어 보일 줄 수(기본 3), fills 채움 칸 목록 [이름 | { k 이름, t 단추 글 }] } */
export function init(o) {
  o = o || {}; const s = text.init(Object.assign({}, o, { kind: '긴글', unit: '', align: '왼쪽' }));
  const fills = (Array.isArray(o.fills) ? o.fills : []).map((f) => (typeof f === 'object' ? { k: String(f.k), t: f.t == null ? String(f.k) : String(f.t) } : { k: String(f), t: String(f) }));
  return Object.assign(s, { h: Math.max(0, Math.round(Number(o.h) || 0)), lines: Number(o.lines) || 3, more: false, fills });
}

/* 채움 칸 넣기: 입력 중 = 커서 자리(at ~ end 고른 글을 바꿈) · 고른 채 = 입력을 열고 끝에. 글자 수 한도를 넘으면 넣지 않고 알린다 */
function fill(s, ev) {
  if (!s.fills.some((f) => f.k === ev.k) || !s.mode) return { s, fx: [] };
  if (s.ro) return text.on(s, { type: 'open' });
  const cur = s.mode === 'edit' ? s : text.on(s, { type: 'open' }).s, t = cur.t, n = t.length;
  const a = Math.min(n, Math.max(0, ev.at == null ? n : ev.at)), b = Math.min(n, Math.max(a, ev.end == null ? a : ev.end)), ins = '#{' + ev.k + '}';
  if (cur.max && n - (b - a) + ins.length > cur.max) return { s: cur, fx: [{ t: 'focus' }, { t: 'notice', text: '글자 수 한도(' + cur.max + '자)를 넘습니다' }] };
  const r = text.on(cur, { type: 'input', text: t.slice(0, a) + ins + t.slice(b) });
  return { s: r.s, fx: [{ t: 'focus' }, { t: 'caret', at: a + ins.length }] };
}

/* 줄(글, 앞줄) → 리스트 줄이면 { mark 표시, pre 들여 씀, n 숫자(점이면 0), rest 내용 }. 숫자는 1이거나 바로 앞줄에서 이어질 때만(날짜로 시작하는 줄을 리스트로 보지 않게) */
function item(line, prev) {
  const m = /^([ \t]*)(?:(•)|(\d{1,2})\.) (.*)$/.exec(line); if (!m) return null; const n = m[2] ? 0 : +m[3];
  if (n !== 1 && !m[2]) { const p = /^([ \t]*)(\d{1,2})\. /.exec(prev || ''); if (!p || p[1] !== m[1] || +p[2] !== n - 1) return null; }
  return { mark: line.slice(0, line.length - m[4].length), pre: m[1], n, rest: m[4] };
}
const lineAt = (t, at) => { const a = t.lastIndexOf('\n', at - 1) + 1, z = t.indexOf('\n', at), p = t.lastIndexOf('\n', a - 2) + 1; return { a, z: z < 0 ? t.length : z, t: t.slice(a, z < 0 ? t.length : z), prev: a ? t.slice(p, a - 1) : '' }; };
const put = (a, b, ins, at) => [{ t: 'put', a, b, ins, at }];   /* 글의 a ~ b 를 ins 로 바꾸고 커서를 at 에 — 친 것처럼 넣어 되돌리기(Ctrl+Z)가 이어짐 */
/* 방금 친 것(how = 입력 갈래)에 이어 할 일 */
function typed(t, at, how, max) {
  const L = lineAt(t, at);
  if (how === 'insertText') { const m = /^([ \t]*)\* $/.exec(t.slice(L.a, at)); return m ? put(L.a + m[1].length, at, '• ', at) : []; }
  if (how !== 'insertLineBreak' || !L.a) return [];
  const P = lineAt(t, L.a - 1), p = item(P.t, P.prev); if (!p) return [];
  if (!p.rest.trim()) return L.t.trim() ? [] : put(P.a, at, '', P.a);
  const mark = p.n ? p.pre + (p.n + 1) + '. ' : p.mark; let b = at, ins = mark;
  if (p.n) {   /* 아래에 이어지던 숫자는 하나씩 밀림 */
    const R = t.slice(L.z).split('\n').slice(1), out = []; let n = p.n + 1;
    for (const x of R) { const m = /^([ \t]*)(\d{1,2})\. /.exec(x); if (!m || m[1] !== p.pre || +m[2] !== n) break; n++; out.push(p.pre + n + '. ' + x.slice(m[0].length)); }
    if (out.length) { b = L.z + R.slice(0, out.length).join('\n').length + 1; ins = mark + t.slice(at, L.z) + '\n' + out.join('\n'); }
  }
  return max && t.length - (b - at) + ins.length > max ? [] : put(at, b, ins, at + mark.length);
}
/* 저장할 글: 끝에 내용 없이 남은 표시는 뺌 */
function tidy(t) { const L = lineAt(t, t.length), x = item(L.t, L.prev); return x && !x.rest.trim() ? t.slice(0, Math.max(0, L.a - 1)) : t; }

/* ev = ① 글의 이벤트 + { type:'more' } 더 보기 · 접기 + { type:'grip', h } 손잡이를 끈 높이 + { type:'fill', k, at?, end? } 채움 칸 넣기 */
export function on(s, ev) {
  if (ev && ev.type === 'more') return { s: Object.assign({}, s, { more: !s.more }), fx: [] };
  if (ev && ev.type === 'fill') return fill(s, ev);
  const edit = s.mode === 'edit';
  if (edit && ev && ev.type === 'key' && ev.key === 'Backspace' && !ev.composing && !ev.ctrl && !ev.alt && ev.at != null && ev.at === ev.end) {
    const L = lineAt(s.t, ev.at), x = item(L.t, L.prev); if (x && ev.at === L.a + x.mark.length) return { s, fx: [{ t: 'eat' }].concat(put(L.a, ev.at, '', L.a)) };
  }
  const r = text.on(s, ev);
  if (edit && r.fx.some((f) => f.t === 'save') && tidy(s.t) !== s.t) return text.on(Object.assign({}, s, { t: tidy(s.t) }), ev);
  if (ev && ev.type === 'input' && !ev.composing && ev.how && r.s.mode === 'edit' && r.s.t === ev.text) return { s: r.s, fx: r.fx.concat(typed(r.s.t, ev.caret, ev.how, s.max)) };
  return r;
}

export function view(s) {
  const v = text.view(s), c = clip(s.v, s.more, s.lines), edit = s.mode === 'edit';
  Object.assign(v, edit ? { clip: false, moreOn: false, moreT: '' } : { text: c.t, clip: c.clip, moreOn: c.moreOn, moreT: c.moreT });
  /* 글자 수: 한도가 있는 칸의 입력 중에만 '친 수/한도' · 채움 칸: 입력 중에 넣기 단추 줄, 보기에서는 자리 표시(목록에 없는 이름은 오류 색) */
  return Object.assign(v, { countOn: edit && !!s.max, countT: edit && s.max ? v.text.length + '/' + s.max : '',
    fillOn: edit && s.fills.length > 0, fills: s.fills, parts: marks(v.text, s.fills).map((p) => Object.assign(p, { bg: !p.fill ? '없음' : p.known ? '강조-연한바탕' : '빨강-2', ink: !p.fill ? '' : p.known ? '강조-진함' : '빨강-7', corner: p.fill ? '모서리-작은' : '' })) });
}
