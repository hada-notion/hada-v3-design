// 입력기 ⑤ 체크 — 작동 층(그리기 없음). 예/아니오 = 체크 상자 하나(값 true | false). 값이 여럿이면 고르기 판(대표 261223 — 칩 꼴은 두지 않음).
// 누르는 즉시 저장(효과 save). 되돌리기는 Ctrl+Z(효과 undo — 되돌리는 일은 자리 몫).

import { RO_ICON, roKindOf } from '../ro.mjs?v=774a0cb4';
const up = (s, p) => Object.assign({}, s, p);
const why = (s) => [{ t: 'notice', text: typeof s.ro === 'string' ? s.ro : '바꿀 수 없는 값입니다' }];
const flip = (s) => ({ s: up(s, { v: !s.v, last: { was: s.v } }), fx: [{ t: 'save', v: !s.v }] });

/* o = { v 값 true | false, label 이름, ro true | 이유 글, roKind '자동'(계산 값) | '고정'(기본) } */
export const init = (o) => { o = o || {}; return { v: !!o.v, label: o.label || '', ro: o.ro || false, roKind: roKindOf(o), last: null }; };

/* ev = { type:'press' } 상자 누름 / { type:'open' } 표 칸에서 엶 / { type:'key', key, ctrl, shift, composing } / { type:'set', v } 밖에서 값이 바뀜 */
export function on(s, ev) {
  const none = { s, fx: [] }; if (!ev) return none;
  if (ev.type === 'set') return { s: up(s, { v: !!ev.v, last: null }), fx: [] };
  if (ev.type === 'press') return s.ro ? { s, fx: why(s) } : flip(s);
  if (ev.type === 'open') {   /* 표 칸(고른 칸을 한 번 더 · Enter · F2): 누름과 같이 바뀌고 그 칸에 머묾 */
    if (s.ro) return { s, fx: why(s).concat([{ t: 'cancel' }]) };
    const r = flip(s); return { s: r.s, fx: r.fx.concat([{ t: 'enter' }]) };
  }
  if (ev.type === 'key' && !ev.composing && ev.ctrl && !ev.shift && (ev.key === 'z' || ev.key === 'Z') && s.last && !s.ro) return { s: up(s, { v: s.last.was, last: null }), fx: [{ t: 'eat' }, { t: 'undo', v: s.last.was }] };
  return none;
}

/* 그릴 값. 색 · 모서리는 값 이름. clearOn = 정보 줄의 값 지우기 × 를 두지 않음(누르면 바로 바뀌는 칸) · 못 고치는 칸의 표지 = inputs/ro.mjs */
export function view(s) {
  const ro = !!s.ro;
  return { on: s.v, label: s.label, clearOn: false, readOnly: ro, roKind: ro ? s.roKind : '', icon: ro ? RO_ICON[s.roKind] : '', iconTitle: ro ? (typeof s.ro === 'string' ? s.ro : '바꿀 수 없는 값') : '',
    mark: s.v ? '체크' : '', bg: s.v ? '강조' : '없음', border: s.v ? '강조' : '회색-4', ink: '강조-위글자', corner: '모서리-4' };
}
