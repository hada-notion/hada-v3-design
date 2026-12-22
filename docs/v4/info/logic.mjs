// 정보 줄 묶음 — 작동 층(그리기 없음). "이름 | 값" 줄들 사이의 일만 맡는다: 어느 줄이 고른 줄인가 · 줄 사이 이동 · 입력기 효과를 자리 효과로 바꾸기.
// 값을 고치는 일은 입력기 몫이고, 어떤 입력기인지 모른다 — 입력기가 낸 효과(save · undo · next · prev · enter · cancel · drop · hold · notice)만 받는다.
// 꼴: init(o) → s / on(s, ev) → { s, fx } / view(s) → 그릴 값. 상태는 고치지 않고 늘 새로 만든다.
//   o = { rows [줄 열쇠 …], cur 고른 줄 }
//   ev = { type:'mark', row } 밖에서 고름(표 칸을 누르면 그 칸의 줄 · null = 고름 풀기) · { type:'in', row } 그 줄 입력기가 고름 · 입력 상태가 됨(누름 · 포커스)
//      · { type:'fx', row, f } 그 줄 입력기의 효과 · { type:'key', row, key } 고른 채(입력 중 아님) 누른 키 · { type:'rows', rows } 줄 목록이 바뀜
//   fx = { t:'save', row, v } 저장(자리 몫) · { t:'focus', row } 그 줄 입력기를 고름(포커스) · { t:'unmark', row } 그 줄 고름 풀기 · { t:'show', row } 그 줄이 보이게 굴림 · { t:'notice', text } · { t:'eat' }
// 규칙 원본: 서버 저장소 docs/기준/화면/단축키.md 1장(입력 칸 — 정보 탭 줄 · 보조창 줄) · 결정표-입력창-표기-261219.md B1 · B9 · B10(Enter 뒤 같은 줄에 머묾) · B14(못 고치는 칸 = 이유 한 줄)

/* 정보 줄의 묶음: G = [{ title, cols [열 열쇠] | subs [딸린 목록 선언] }] → [{ title, rows [열], subs }]. 어느 묶음에도 없는 열은 맨 끝 묶음 뒤에(새로 생긴 열이 빠지지 않게) · hide = 정보 줄로 두지 않는 열 · G 가 없으면 한 묶음 */
export function groupsOf(cols, G, hide, title) {
  if (!G) return [{ title, rows: cols, subs: [] }];
  const named = new Set((hide || []).concat(...G.map((g) => g.cols || []))), out = G.map((g) => ({ title: g.title, rows: (g.cols || []).map((k) => cols.find((c) => c.key === k)).filter(Boolean), subs: g.subs || [] }));
  const last = out[out.length - 1]; last.rows = last.rows.concat(cols.filter((c) => !named.has(c.key)));
  return out.filter((g) => g.rows.length || g.subs.length);
}
const up = (s, p) => Object.assign({}, s, p);
const none = (s) => ({ s, fx: [] });

export function init(o) {
  o = o || {}; const rows = (o.rows || []).slice();
  return { rows, cur: rows.includes(o.cur) ? o.cur : null, why: null };
}
/* 고른 줄을 row 로 바꿈: 앞서 고른 줄은 풀고(unmark) 이유 줄은 지움 */
function pick(s, row) {
  if (s.cur === row) return { s, fx: [] };
  return { s: up(s, { cur: row, why: null }), fx: s.cur != null ? [{ t: 'unmark', row: s.cur }] : [] };
}
/* 이웃 줄(d = -1 위 · 1 아래). 처음 · 끝에서는 그 자리 */
function near(s, row, d) { const i = s.rows.indexOf(row), j = Math.max(0, Math.min(s.rows.length - 1, i + d)); return s.rows[j]; }
function go(s, row, d) {
  const to = near(s, row, d); if (to === row) return { s, fx: [{ t: 'focus', row }] };   /* 끝 줄 = 그 줄을 고른 채 */
  const p = pick(s, to); return { s: p.s, fx: p.fx.concat([{ t: 'focus', row: to }, { t: 'show', row: to }]) };
}

export function on(s, ev) {
  if (!ev) return none(s);
  const T = ev.type, row = ev.row;
  if (T === 'rows') { const rows = (ev.rows || []).slice(); return none(up(s, { rows, cur: rows.includes(s.cur) ? s.cur : null, why: s.why && rows.includes(s.why.row) ? s.why : null })); }
  if (T === 'mark' && row == null) return { s: up(s, { cur: null, why: null }), fx: s.cur == null ? [] : [{ t: 'unmark', row: s.cur }] };   /* 표의 고름이 풀림 */
  if (!s.rows.includes(row)) return none(s);
  if (T === 'mark') { const p = pick(s, row); return { s: p.s, fx: p.fx.concat([{ t: 'focus', row, soft: true }, { t: 'show', row }]) }; }   /* soft = 포커스는 옮기지 않고 고른 꼴만(표가 키를 계속 받음) */
  if (T === 'in') return pick(s, row);
  if (T === 'key') {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { const r = go(s, row, ev.key === 'ArrowDown' ? 1 : -1); return { s: r.s, fx: [{ t: 'eat' }].concat(r.fx) }; }
    return none(s);
  }
  if (T !== 'fx' || !ev.f) return none(s);
  const f = ev.f;
  if (f.t === 'save' || f.t === 'undo') return { s: up(s, { why: null }), fx: [{ t: 'save', row, v: f.v }] };
  if (f.t === 'next') return go(up(s, { why: null }), row, 1);   /* Tab = 저장하고 다음 줄(저장은 입력기가 먼저 알림) */
  if (f.t === 'prev') return go(up(s, { why: null }), row, -1);
  if (f.t === 'mate') { const p = pick(up(s, { why: null }), ev.to); return { s: p.s, fx: p.fx.concat([{ t: 'show', row: ev.to }, { t: 'open', row: ev.to }]) }; }   /* 짝 칸으로(to = 짝 줄): 그 줄의 입력창을 바로 엶 */
  if (f.t === 'notice') return { s: up(s, { why: { row, text: String(f.text || '') } }), fx: [] };   /* 못 고치는 줄 = 이유 한 줄(그 줄 아래) */
  if (f.t === 'drop') return none(s.cur === row ? up(s, { cur: null, why: null }) : s);   /* 고름이 풀림(Esc 한 번 더 · 줄 밖) */
  if (f.t === 'cancel' || f.t === 'enter') return none(s.why ? up(s, { why: null }) : s);   /* Esc = 버리고 고른 채 · Enter = 저장하고 그 줄에 머묾 */
  return none(s);   /* hold(틀린 꼴 붙잡음)는 입력기가 스스로 포커스를 되찾는다 */
}

export function view(s) {
  return { rows: s.rows.map((key) => ({ key, cur: s.cur === key, why: s.why && s.why.row === key ? s.why.text : '' })), cur: s.cur, bg: '강조-연한바탕', whyInk: '회색-6' };
}
