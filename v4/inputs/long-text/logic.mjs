// 입력기 ② 긴 글 — 작동 층. 뼈대는 ① 글(../text/logic.mjs)과 한 벌이고, 여기서는 종류를 '긴글'로 못박는다.
// 다른 점: 고른 채 치면 끝에 이어 씀 · Enter = 줄 바꿈(글자 그대로) · Ctrl+Enter = 저장 · 손잡이(오른쪽 아래)로 높이.
import * as text from '../text/logic.mjs';

/* 보기 값(입력 전): 줄 바꿈 그대로, N 줄까지만 보이고 넘으면 '더 보기' */
export function clip(v, expanded, N) {
  const t = String(v == null ? '' : v).replace(/\r\n?/g, '\n').replace(/\s+$/, ''), L = t.split('\n'), n = N || 3, over = L.length > n;
  return { empty: !t.trim(), t: over && !expanded ? L.slice(0, n).join('\n') : t, clip: over && !expanded, moreOn: over, moreT: expanded ? '접기' : '더 보기', lines: L.length };
}

/* o = { v, ph, label, max, req, ro, frame, check, h 기억해 둔 높이(없으면 0), lines 접어 보일 줄 수(기본 3) } */
export function init(o) {
  o = o || {}; const s = text.init(Object.assign({}, o, { kind: '긴글', unit: '', align: '왼쪽' }));
  return Object.assign(s, { h: Math.max(0, Math.round(Number(o.h) || 0)), lines: Number(o.lines) || 3, more: false });
}

/* ev = ① 글의 이벤트 + { type:'more' } 더 보기 · 접기 + { type:'grip', h } 손잡이를 끈 높이 */
export function on(s, ev) {
  if (ev && ev.type === 'more') return { s: Object.assign({}, s, { more: !s.more }), fx: [] };
  return text.on(s, ev);
}

export function view(s) {
  const v = text.view(s), c = clip(s.v, s.more, s.lines);
  return Object.assign(v, s.mode === 'edit' ? { clip: false, moreOn: false, moreT: '' } : { text: c.t, clip: c.clip, moreOn: c.moreOn, moreT: c.moreT });
}
