// 빈 표 — 작동 층(그리기 없음 · 입력창 없음). 표는 칸을 고르고 옮기는 일만 한다.
//   값을 넣는 일은 입력기 몫: 입력창을 열어야 할 때 효과 open 만 낸다. 값을 바꾸는 일(지우기 · 붙여넣기 · 채우기 · 되돌리기)도 효과로만 알린다.
//   표는 자기가 어느 메뉴의 표인지 모른다. 메뉴마다 다른 것은 o(cols 선언)로만 받는다.
// 규칙 원본: 서버 저장소 docs/기준/화면/단축키.md 1 · 2장 · docs/결정/화면/칸-한번-보조창-두번-입력.md · 결정표 B6 · B7 · B10 · B14
// 작동 원리 원본: tools/menus/parts/grid-lib.js(cs* · col*) · core/05-js.txt(cellPick) · core/06-js.txt(ghKey · vWin · cWin) · tools/parts/win-rows-lib.js(range)

import { clean, live, sayRule } from './filter.mjs?v=5666e7e4';

const MAX_W = 420;      // 열 너비 상한(약 30자)
const MIN_W = 80;       // 열 너비 하한의 바닥(열 이름 폭은 자리가 minW 로 넘김)
const NARROW = 600;     // 표 상자가 이보다 좁으면 고정 열을 잠시 풂(설정은 그대로)
const AGAIN_MS = 600;   // 이 안의 둘째 누름(더블클릭)은 첫 누름의 칸으로 봄 — 첫 누름에 보조창이 열려 표가 밀려도 같은 칸
const WIN_ROWS = 40;    // 줄이 이 수 이상이면 보이는 줄만 그림
const WIN_BUF = 12;     // 보이는 줄 위아래 여유 줄
const WIN_COLS = 12;    // 열이 이 수를 넘으면 보이는 열만 그림(좌우 2칸 여유)
export const GROUP_MAX = 2;  // 표 그룹화는 고른 순서대로 2단계까지
export const SORT_MAX = 2;   // 정렬은 고른 순서대로 2단계까지

const up = (s, p) => Object.assign({}, s, p);
const NO_FILTER = { any: false, rules: [] };
const EAT = { t: 'eat' };   // 표가 이 키를 썼음(자리가 브라우저 기본 동작을 막음)
const none = (s) => ({ s, fx: [] });
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* o = { rows [줄 열쇠…], cols [{ key, kind 칸 종류 이름, ro 못 고침 이유 글, peek 못 고쳐도 열어서 고를 값을 봄, pinned 고정, w 너비, minW 최소 너비(열 이름 폭), maxW,
                                link 이어진 값 칸, bulk false = 범위 한꺼번에 넣기에서 뺌,
                                lead 이름 열(늘 보임 — 못 숨김), lock 못 숨기는 열, hidden 처음에 숨긴 열, group 묶을 수 있는 열(자리가 정함), filter 거를 때의 열 성격(filter.mjs kindOf — 없으면 거를 수 없음) }],
         sel { row, col } 처음 고른 칸, multiCol true = 범위가 여러 열에 걸침(기본 = 같은 열 안에서만), linkGo true = 이어진 값 칸의 한 번 더 누름 = 그 자료로(기본 끔 · Enter · F2 · 글자는 늘 입력창),
         leadAside true = 보조창은 이름 열(lead, 없으면 첫 열)을 눌렀을 때만 · 다른 칸은 한 번에 입력(이어진 값 칸은 고르기만) — 보조창 안의 표(대표 261226),
         rowH 줄 높이(보이는 줄 계산용 숫자) } */
export function init(o) {
  o = o || {};
  const cols = {}, order = [];
  (o.cols || []).forEach((c) => {
    const maxW = c.maxW || MAX_W, minW = Math.min(maxW, Math.max(MIN_W, c.minW || 0));
    cols[c.key] = { key: c.key, kind: c.kind || '글', ro: typeof c.ro === 'string' ? c.ro : (c.ro ? '여기서는 고칠 수 없는 값이에요' : ''), peek: !!c.peek, sub: c.ro ? c.sub || '' : '', pinned: !!c.pinned,
      w: clamp(Math.round(c.w || minW), minW, maxW), minW, maxW, link: !!c.link, bulk: c.bulk !== false, lead: !!c.lead, lock: !!c.lock, group: !!c.group && !c.extra, filter: c.filter || '', hidden: !!c.hidden || !!c.extra, extra: !!c.extra };
    order.push(c.key);
  });
  /* 고정 열은 늘 왼쪽에 모임(고정 = 왼쪽부터 어느 열까지) */
  const ord = order.filter((k) => cols[k].pinned).concat(order.filter((k) => !cols[k].pinned));
  const rows = (o.rows || []).slice();
  const sel = o.sel && rows.includes(o.sel.row) && cols[o.sel.col] ? { row: o.sel.row, col: o.sel.col } : null;
  /* all = 사람이 정한 열 차례(숨긴 열 포함) · order = 보이는 열 차례(묶은 열이 맨 앞) · sort [[열, asc | desc]] · filter 필터 값(filter.mjs) · dim 거름에서 벗어났지만 잠시 남겨 둔 줄(흐리게) · group [묶은 열 — 고른 순서대로 1 · 2단계] · heads [단계마다 묶음 첫 줄(줄 열쇠)] — 자리가 rowsChanged 로 넘김 · base = 선언한 처음 꼴(열 · 차례 — 저장한 보기 읽기 · 초기화가 여기서 시작) */
  return { rows, cols, base: { cols, all: ord }, all: ord, order: ord.filter((k) => !cols[k].hidden), sort: [], filter: NO_FILTER, dim: null, group: [], heads: null, sel, end: null, fd: null, cp: null, as: null, hold: null, line: null, vp: null,
    slots: null, groupMax: o.groupMax == null ? GROUP_MAX : o.groupMax,   /* slots = 줄 보기(board/)의 자리 — 표는 늘 null */
    multiCol: !!o.multiCol, linkGo: !!o.linkGo, leadAside: !!o.leadAside, rowH: o.rowH || 0 };
}

// ── 자리 계산 ──
const at = (s, c) => (c ? { ri: s.rows.indexOf(c.row), ci: s.order.indexOf(c.col) } : { ri: -1, ci: -1 });
const cellOf = (s, ri, ci) => ({ row: s.rows[ri], col: s.order[ci] });
const ok = (p) => p.ri >= 0 && p.ci >= 0;

/* 고른 범위(줄 · 열 번호). 끌어 채우는 중이면 미리 보기 범위 · 줄을 고른 채면 칸 범위는 없음 */
function baseRect(s) {
  const A = at(s, s.sel); if (!ok(A) || s.line) return null;
  let B = s.end ? at(s, s.end) : A; if (!ok(B)) B = A;
  const R = { r0: Math.min(A.ri, B.ri), r1: Math.max(A.ri, B.ri), c0: Math.min(A.ci, B.ci), c1: Math.max(A.ci, B.ci) };
  R.single = R.r0 === R.r1 && R.c0 === R.c1; return R;
}
function rect(s) { const R = baseRect(s); return R && s.fd ? Object.assign({ single: false }, s.fd) : R; }
const inRange = (s, c) => { const R = baseRect(s), p = at(s, c); return !!R && p.ri >= R.r0 && p.ri <= R.r1 && p.ci >= R.c0 && p.ci <= R.c1; };
const rowsOf = (s, a, b) => s.rows.slice(a, b + 1);
const colsOf = (s, a, b) => s.order.slice(a, b + 1);
const area = (s, R) => ({ rows: rowsOf(s, R.r0, R.r1), cols: colsOf(s, R.c0, R.c1) });

/* 시작 칸 A(기준) · 끝 칸 B 로 범위를 잡음. 여러 열을 켜지 않았으면 끝 칸의 열은 시작 열에 묶임 */
function setRange(s, A, B) {
  if (!s.multiCol) B = { ri: B.ri, ci: A.ci };
  const sel = cellOf(s, A.ri, A.ci), same = A.ri === B.ri && A.ci === B.ci;
  return up(s, { sel, end: same ? null : cellOf(s, B.ri, B.ci), fd: null, line: null });
}

/* 줄 고름 line = { from 시작 줄, rows [고른 줄 — 보이는 차례] }, 끝 줄 = sel.row. 고른 줄은 열쇠로 듦 — 줄 차례가 바뀌거나 다시 읽어도 고르지 않은 줄이 끼지 않음 */
function pickLines(s, from, to) {
  const a = s.rows.indexOf(from), b = s.rows.indexOf(to); if (a < 0 || b < 0) return none(s);
  return { s: up(s, { sel: { row: to, col: s.sel.col }, end: null, fd: null, hold: null, line: { from, rows: rowsOf(s, Math.min(a, b), Math.max(a, b)) } }), fx: [EAT, { t: 'scrollTo', row: to, col: s.sel.col }] };
}

/* 줄 열쇠가 바뀜: 상태가 든 옛 열쇠를 모두 새 열쇠로 */
function rename(s, was) {
  const to = (k) => (Object.prototype.hasOwnProperty.call(was, k) ? was[k] : k), c = (x) => (x ? Object.assign({}, x, { row: to(x.row) }) : x);
  return up(s, { rows: s.rows.map(to), sel: c(s.sel), end: c(s.end), as: c(s.as), cp: c(s.cp), line: s.line && { from: to(s.line.from), rows: s.line.rows.map(to) }, hold: s.hold ? Object.assign({}, s.hold, { rows: s.hold.rows.map(to) }) : null });
}

/* 한 칸 옮김. wrap = Tab: 줄 끝 칸이면 그 줄 첫 칸으로 돌아감(어느 줄이든). 방향키는 표 가장자리에서 그 자리 */
function step(p, dx, dy, wrap, nR, nC) {
  let ci = p.ci + dx, ri = p.ri + dy;
  if (wrap && ci >= nC) ci = 0;
  return { ri: clamp(ri, 0, nR - 1), ci: clamp(ci, 0, nC - 1) };
}
/* 그 칸의 보조창이 이미 열려 있나(누름 · Space 로 연 칸) */
const shown = (s, row, col) => !!(s.as && s.as.row === row && s.as.col === col);
function goTo(s, row, col, eat) {
  const s2 = up(s, { sel: { row, col }, end: null, fd: null, hold: null, line: null, as: shown(s, row, col) ? s.as : null });
  return { s: s2, fx: (eat ? [EAT] : []).concat([{ t: 'scrollTo', row, col }]) };
}
function move(s, dx, dy, wrap) {
  const A = at(s, s.sel); if (!ok(A)) return none(s);
  const B = step(A, dx, dy, wrap, s.rows.length, s.order.length);
  return goTo(s, s.rows[B.ri], s.order[B.ci], true);
}

/* 입력창이 닫힌 뒤의 칸: 입력창을 열 때 기억한 표(저장 전) 기준으로 옮김 —
   저장으로 줄이 정렬 자리로 옮겨 가거나 줄 열쇠가 바뀌어도 Enter = 그 칸 그대로(줄이 옮겨 가면 따라감), Tab = 같은 줄 옆 칸 */
function moveFrom(s, dx, dy, wrap) {
  const H = s.hold, A = at(s, s.sel);
  const p = H || (ok(A) ? { rows: s.rows, ri: A.ri, ci: A.ci } : null); if (!p || !s.rows.length || !s.order.length) return none(up(s, { hold: null }));
  const B = step(p, dx, dy, wrap, p.rows.length, s.order.length), key = p.rows[B.ri];
  let row = s.rows.includes(key) ? key : undefined;
  if (row === undefined && B.ri === p.ri) row = s.rows.find((x) => !p.rows.includes(x));   /* 같은 줄인데 열쇠가 바뀜 = 새로 생긴 열쇠가 그 줄 */
  if (row === undefined) row = s.rows[Math.min(s.rows.length - 1, B.ri)];
  return goTo(s, row, s.order[B.ci], false);
}

/* 입력창을 열라는 신호. 못 고치는 칸이면 이유 알림(고르기는 그대로 — 표 안에는 따로 그리지 않고 자리의 알림 띠 하나로, 대표 261222) */
function open(s, how, text) {
  const c = s.sel, col = c && s.cols[c.col], A = at(s, c); if (!col || !ok(A)) return none(s); const R = baseRect(s);
  if (col.sub && (!R || R.single)) return { s, fx: [EAT, { t: 'sub', row: c.row, col: c.col, key: col.sub }] };   /* 딸린 목록에서 고치는 칸(소속 관 · 직책) = 보조창의 그 목록으로 */
  if (col.ro && !(col.peek && (!R || R.single))) return { s, fx: [EAT, { t: 'notice', text: col.ro, row: c.row, col: c.col }] };
  const f = { t: 'open', row: c.row, col: c.col, how }; if (text !== undefined) f.text = text;
  if (R && !R.single && R.c0 === R.c1 && col.bulk) f.rows = rowsOf(s, R.r0, R.r1);   /* 같은 열 범위 = 범위 안 그 열 칸에 한꺼번에 넣기 */
  return { s: up(s, { hold: { rows: s.rows, ri: A.ri, ci: A.ci } }), fx: [EAT, f] };
}

const ARROW = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

function key(s, ev) {
  const K = ev.key, mod = !!(ev.ctrl || ev.meta), sh = !!ev.shift, alt = !!ev.alt;
  if (ev.composing || K === 'Process' || !K) return none(s);   /* 한글 조합 중의 키는 키로 보지 않음 */
  if (mod && /^[zZyY]$/.test(K)) return { s, fx: [EAT, { t: K === 'y' || K === 'Y' || sh ? 'redo' : 'undo' }] };   /* 고른 칸이 없어도 됨(줄이 하나도 안 남았을 때) */
  if (!s.sel || mod || alt) return none(s);   /* Ctrl+F(검색) 등 나머지 조합은 표의 키가 아님 · Ctrl+C · Ctrl+V 는 브라우저가 copy · paste 로 알려 줌 */
  if (s.line && K !== ' ') return lineKey(s, K, sh);
  if (K === 'Delete') { const R = baseRect(s); if (!R) return none(s); return { s, fx: [EAT, Object.assign({ t: 'clear' }, area(s, R))] }; }
  if (K === 'Backspace') return open(s, 'type', '');   /* 비우고 입력 */
  if (K === ' ') return sh ? none(s) : { s: up(s, { as: { row: s.sel.row, col: s.sel.col } }), fx: [EAT, { t: 'aside', row: s.sel.row, col: s.sel.col }] };   /* 그 줄 보조창(칸 고름은 그대로) */
  const mv = ARROW[K];
  if (mv && sh) {   /* 고른 칸(기준)은 두고 끝 칸만 한 칸씩 옮겨 범위를 넓히거나 줄임 */
    const A = at(s, s.sel); if (!ok(A)) return none(s); let B = s.end ? at(s, s.end) : A; if (!ok(B)) B = A;
    B = { ri: clamp(B.ri + mv[1], 0, s.rows.length - 1), ci: clamp(B.ci + mv[0], 0, s.order.length - 1) };
    const s2 = setRange(s, A, B), e = s2.end || s2.sel; return { s: s2, fx: [EAT, { t: 'scrollTo', row: e.row, col: e.col }] };
  }
  if (mv) return move(s, mv[0], mv[1], false);
  if (K === 'Tab') return sh ? { s, fx: [EAT] } : move(s, 1, 0, true);   /* Shift+Tab 으로 하는 일 없음 */
  if (K === 'Enter' && sh) { const A = at(s, s.sel); return { s, fx: A.ri === s.rows.length - 1 ? [EAT, { t: 'addRow', after: s.sel.row }] : [EAT] }; }   /* 마지막 줄 = 새 줄 신호, 다른 줄은 아무 일 없음 */
  if (K === 'Enter') return open(s, 'enter');   /* 고른 칸에서 한 번 = 바로 입력창(대표 261222, 보조창은 Space · 누름). 범위를 잡았으면 한꺼번에 넣기 */
  if (K === 'F2') return sh ? none(s) : open(s, 'f2');   /* F2 = 늘 입력창(이동 없음) */
  if (K === 'Escape') {   /* 한 겹씩: 범위 → 그 줄을 고름 → 고름 풀기(보조창이 열려 있으면 자리가 먼저 닫음) */
    if (s.end) return { s: up(s, { end: null, fd: null }), fx: [EAT] };
    return pickLines(s, s.sel.row, s.sel.row);
  }
  if (K.length === 1) return open(s, 'type', K);   /* 글자 = 값 덮어쓰기로 입력 */
  return none(s);
}

/* 줄을 고른 채의 키: ↑↓ 한 줄 옮김 · Shift+↑↓ 이어서 더 고름(줄임) · Delete 고른 줄 지우기 신호 · Esc 고름 풀기. 칸에 하는 키(글자 · Enter · F2 · ←→ …)는 하는 일 없음 */
function lineKey(s, K, sh) {
  if (K === 'Escape') return { s: up(s, { sel: null, line: null }), fx: [EAT] };
  if (K === 'Delete') return { s, fx: [EAT, { t: 'rowDelete', rows: s.line.rows }] };
  if (K === 'Tab') return { s, fx: [EAT] };
  if (K !== 'ArrowUp' && K !== 'ArrowDown') return none(s);
  const to = s.rows[clamp(s.rows.indexOf(s.sel.row) + ARROW[K][1], 0, s.rows.length - 1)]; return pickLines(s, sh ? s.line.from : to, to);
}

function press(s, ev) {
  if (s.line && ev.shift && !ev.ctrl && !ev.meta) return pickLines(s, s.line.from, ev.row);   /* 줄을 고른 채 Shift+누름 = 그 줄까지 */
  if (ev.shift || ev.ctrl || ev.meta) return none(s);   /* 그 밖의 Shift · Ctrl 누름으로 하는 일 없음(이동 지름길도 없음) */
  let row = ev.row, col = ev.col; const t = ev.t || 0, lp = s.cp;
  if ((ev.detail || 1) >= 2 && lp && t - lp.t < AGAIN_MS && (lp.row !== row || lp.col !== col) && s.rows.includes(lp.row) && s.cols[lp.col]) { row = lp.row; col = lp.col; }
  if (!s.rows.includes(row) || !s.cols[col]) return none(s);
  const was = !!(s.sel && !s.line && s.sel.row === row && s.sel.col === col);
  const s2 = up(s, { sel: { row, col }, end: null, fd: null, cp: { row, col, t }, as: { row, col }, line: null, hold: null });
  if (ev.box) { const r = open(s.as ? s2 : up(s2, { as: null }), 'again'); return { s: r.s, fx: (s.as ? [{ t: 'aside', row, col }] : []).concat(r.fx.filter((x) => x !== EAT)) }; }   /* 체크 상자를 누름 = 한 번에 바뀜(대표 261224). 닫힌 보조창은 열지 않고, 열려 있으면 그 줄로 */
  if (s.leadAside && !(s.cols[col].lead || (!Object.values(s.cols).some((c) => c.lead) && s.order[0] === col))) {   /* 보조창 안의 표: 이름 열이 아니면 보조창을 바꾸지 않음 — 값 칸은 한 번에 입력 */
    const s3 = up(s2, { as: null }); if (s.cols[col].link && !((ev.detail || 1) >= 2 || was)) return { s: s3, fx: [] }; if (s.linkGo && s.cols[col].link) return { s: s3, fx: [{ t: 'go', row, col }] };
    const r = open(s3, 'again'); return { s: r.s, fx: r.fx.filter((x) => x !== EAT) };
  }
  const fx = [{ t: 'aside', row, col }];   /* 어느 칸이든 한 번 = 고름 + 그 줄 보조창 */
  if (!((ev.detail || 1) >= 2 || was || ev.touch)) return { s: s2, fx };   /* 터치는 첫 탭에 바로 입력 */
  if (s.linkGo && s.cols[col].link) return { s: s2, fx: fx.concat([{ t: 'go', row, col }]) };
  const r = open(s2, 'again'); return { s: r.s, fx: fx.concat(r.fx.filter((x) => x !== EAT)) };
}

/* 열 너비: 하한 = 최소 너비(열 이름)와 내용 맞춤 폭(fit — 자리가 재서 넘김) 중 큰 쪽, 상한 = maxW */
function widthOf(c, w, fit) { const lo = Math.min(c.maxW, Math.max(c.minW, Math.ceil(fit || 0))); return Math.max(lo, Math.min(c.maxW, Math.round(w))); }
function setW(s, key, w, drag) {
  const c = s.cols[key]; if (w === c.w) return none(s);
  return { s: up(s, { cols: Object.assign({}, s.cols, { [key]: Object.assign({}, c, { w }) }) }), fx: [Object.assign({ t: 'colWidth', col: key, w }, drag && { drag })] };   /* drag = 몇 번째 끌기인가(되돌리기는 한 번 끈 것이 한 걸음) */
}
/* 고정 = 왼쪽부터 어느 열까지 — 묶은 열은 맨 앞이라 고정 열이 있으면 같이 붙음 */
const pinOn = (s, k) => s.cols[k].pinned || (s.group.includes(k) && s.order.some((x) => !s.group.includes(x) && s.cols[x].pinned));
const pinN = (s) => s.order.filter((k) => pinOn(s, k)).length;

// ── 정렬 · 묶음 · 열 숨기기(보기 상태) ──
/* 보기 상태를 바꿈: 보이는 열 차례를 다시 세우고(묶은 열 맨 앞 · 숨긴 열 뺌), 고른 칸의 열이 사라졌으면 고름을 풂. 줄 차례는 자리가 효과 view 를 받아 arrange 로 다시 세워 rowsChanged 로 넘김 */
function review(s, p) {
  const s2 = up(s, p), pin = (k) => s2.cols[k].pinned;
  s2.all = s2.all.filter(pin).concat(s2.all.filter((k) => !pin(k)));
  s2.order = s2.group.concat(s2.all.filter((k) => !s2.cols[k].hidden && !s2.group.includes(k)));
  const gone = (c) => !!c && !s2.order.includes(c.col);
  if (gone(s2.sel)) { s2.sel = null; s2.end = null; s2.hold = null; s2.line = null; }
  if (gone(s2.end)) s2.end = null;
  s2.fd = null;
  return { s: s2, fx: [{ t: 'view', sort: s2.sort, group: s2.group, hidden: s2.all.filter((k) => s2.cols[k].hidden) }] };
}
const hide = (s, on) => { const cols = {}; s.all.forEach((k) => { cols[k] = Object.assign({}, s.cols[k], { hidden: s.cols[k].extra || on(k, s.cols[k]) }); }); return cols; };
/* 정렬 목록 다듬기: 없는 열 · 겹친 열은 빼고 SORT_MAX 단계까지 */
const isCol = (C, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(C, k);
const list = (x) => (Array.isArray(x) ? x : []);
function sortList(C, L) {
  const seen = new Set(), out = [];
  list(L).forEach((x) => { if (Array.isArray(x) && isCol(C, x[0]) && !seen.has(x[0])) { seen.add(x[0]); out.push([x[0], x[1] === 'desc' ? 'desc' : 'asc']); } });
  return out.slice(0, SORT_MAX);
}
/* 저장할 보기 값: { sort [[열, asc | desc]], filter 필터 값, group [열], hidden [열], order [열 — 숨긴 열까지], pinned 고정한 끝 열(없으면 null), width { 열: 폭 — 선언한 폭에서 바꾼 열만 } } */
export function viewValue(s) {
  const width = {}; s.all.forEach((k) => { if (s.cols[k].w !== s.base.cols[k].w) width[k] = s.cols[k].w; });
  return { sort: s.sort.map((x) => x.slice()), filter: s.filter, group: s.group.slice(), hidden: s.all.filter((k) => s.cols[k].hidden && !s.cols[k].extra), order: s.all.slice(), pinned: s.all.filter((k) => s.cols[k].pinned).pop() || null, width, ...(s.slots ? { slots: s.slots } : {}) };
}
/* 저장한 보기 값 → 보기 상태. 늘 선언한 꼴에서 시작: 지금 없는 열은 버리고, 값에 없는 열(새로 생긴 열)은 선언에서 앞에 있던 열 바로 뒤에 보이게, 모르는 칸 · 망가진 칸은 선언한 꼴 그대로 */
function loadView(s, v) {
  v = v && typeof v === 'object' ? v : {};
  const { cols: C, all } = s.base, W = v.width || {}, own = (L, ok) => [...new Set(list(L).filter((k) => isCol(C, k) && ok(C[k])))];
  const order = own(v.order, () => true); all.forEach((k, i) => { if (!order.includes(k)) order.splice(order.indexOf(all[i - 1]) + 1, 0, k); });
  const group = own(v.group, (c) => c.group).slice(0, s.groupMax), fix = (c) => c.lead || c.lock || group.includes(c.key), hidden = own(v.hidden, (c) => !fix(c)).concat(all.filter((k) => C[k].hidden && !fix(C[k]) && !list(v.order).includes(k))), end = order.indexOf(v.pinned), cols = {};
  order.forEach((k, i) => { const c = C[k]; cols[k] = Object.assign({}, c, { hidden: c.extra || hidden.includes(k), pinned: end >= 0 ? i <= end : v.pinned !== null && c.pinned, w: Number.isFinite(W[k]) ? clamp(Math.round(W[k]), c.minW, c.maxW) : c.w }); });
  return review(s, { sort: sortList(C, v.sort), filter: filterOf(C, v.filter), group, cols, all: order, slots: v.slots && typeof v.slots === 'object' ? v.slots : null });
}
const filterOf = (C, v) => clean(v, (k) => (isCol(C, k) ? C[k].filter : ''));
const canHide = (s, k) => !s.cols[k].lead && !s.cols[k].lock && !s.group.includes(k);   /* 이름 열 · 묶은 열은 늘 보임 */

/* ev.type: key · copy · paste · press · pick · compose · asideClosed · pressOut · away · drag · fillDrag · fillDrop · pasted · closed · rowsChanged · colResize · colAutoFit · colMove · colPin · viewport
            · sortCol · sort · filter · group · colHide · colHideAll · viewLoad */
export function on(s, ev) {
  if (!ev) return none(s);
  switch (ev.type) {
    case 'key': return key(s, ev);
    case 'press': return press(s, ev);
    case 'pick': return s.rows.includes(ev.row) && s.order.includes(ev.col) ? (inRange(s, ev) || (s.line && s.line.rows.includes(ev.row)) ? none(s) : goTo(s, ev.row, ev.col, false)) : none(s);   /* 보조창 없이 고르기만(자리가 넣음). 고른 범위 안의 칸 · 고른 줄이면 그대로 */
    case 'compose': return s.sel && !s.line ? open(s, 'compose') : none(s);   /* 고른 칸에서 한글 조합이 시작됨(조합 중의 키는 키로 오지 않음) = 덮어쓰기로 입력창. 친 글은 입력기가 받음 */
    case 'asideClosed': return none(s.as ? up(s, { as: null }) : s);   /* 자리가 보조창을 닫음(닫기 단추 · Alt+] · Esc): 그 칸을 다시 누르면 다시 보조창부터 */
    case 'away': return none(s.sel ? up(s, { sel: null, end: null, fd: null, line: null }) : s);   /* 표 밖 · 줄 없는 빈 곳을 누름 = 고름 풀기(대표 261223). 보조창은 열린 채 */
    case 'pressOut': return none(s.end || s.line ? up(s, { end: null, fd: null, line: null }) : s);   /* 범위 · 줄 고름에서 빈 곳을 누르면 칸 하나로 풀림 */
    case 'drag': { const A = at(s, ev.from), B = at(s, ev.to); return ok(A) && ok(B) ? none(up(setRange(s, A, B), { hold: null })) : none(s); }
    case 'fillDrag': {   /* 채우기 손잡이는 위 · 아래로만. 범위 안쪽으로 끌면 범위를 줄임 */
      const R = baseRect(s), ri = s.rows.indexOf(ev.row); if (!R || ri < 0) return none(s);
      const d = { r0: R.r0, r1: R.r1, c0: R.c0, c1: R.c1 }; if (ri < R.r0) d.r0 = ri; else d.r1 = ri;
      return none(up(s, { fd: d }));
    }
    case 'fillDrop': {
      const R = baseRect(s), d = s.fd; if (!R || !d) return none(up(s, { fd: null }));
      const sel = up(s, { fd: null, sel: cellOf(s, d.r0, d.c0), end: d.r0 === d.r1 && d.c0 === d.c1 ? null : cellOf(s, d.r1, d.c1) });   /* 끝난 뒤 고를 범위 */
      if (d.r1 < R.r1) return none(sel);   /* 줄이기 = 고름만 줄임(값은 안 건드림) */
      if (d.r1 > R.r1) return { s: sel, fx: [{ t: 'fill', dir: 'down', from: area(s, R), to: area(s, { r0: R.r1 + 1, r1: d.r1, c0: R.c0, c1: R.c1 }) }] };
      if (d.r0 < R.r0) return { s: sel, fx: [{ t: 'fill', dir: 'up', from: area(s, R), to: area(s, { r0: d.r0, r1: R.r0 - 1, c0: R.c0, c1: R.c1 }) }] };
      return none(sel);
    }
    case 'copy': { const R = baseRect(s); if (!R && !s.line) return none(s); const a = R ? area(s, R) : { rows: s.line.rows, cols: s.order };   /* 고른 줄 = 보이는 칸 모두 */ return { s, fx: [EAT, Object.assign({ t: 'copy', n: a.rows.length * a.cols.length }, a)] }; }
    case 'paste': { if (s.line) return { s, fx: [EAT, { t: 'notice', text: '줄이 아니라 칸을 고르고 붙여 주세요' }] }; const R = baseRect(s); return { s, fx: [EAT, R ? Object.assign({ t: 'paste', row: s.rows[R.r0], col: s.order[R.c0] }, area(s, R)) : { t: 'paste', rows: [], cols: [] }] }; }   /* 고른 칸이 없어도 됨(줄이 하나도 없는 표) — 어디에 넣을지는 자리가 정함 */
    case 'pasted': {   /* 자리가 붙여넣은 뒤 알려 줌: 여러 칸이면 붙여넣은 자리를 범위로 고름(표 밖으로 넘치는 것은 버림) */
      const R = baseRect(s), h = ev.rows || 1, w = ev.cols || 1; if (!R || (h < 2 && w < 2)) return none(s);
      const B = { ri: Math.min(R.r0 + h - 1, s.rows.length - 1), ci: Math.min(R.c0 + w - 1, s.order.length - 1) }, A = { ri: R.r0, ci: R.c0 };
      return none(up(s, { sel: cellOf(s, A.ri, A.ci), end: A.ri === B.ri && A.ci === B.ci ? null : cellOf(s, B.ri, B.ci), fd: null }));
    }
    case 'closed': {   /* 입력창이 닫힘: Enter = 그 칸에 머묾 · Tab = 오른쪽(줄 끝 칸이면 그 줄 첫 칸) · Esc와 그 밖 = 고른 채 */
      if (ev.how === 'enter') return moveFrom(s, 0, 0, false);
      if (ev.how === 'tab') return moveFrom(s, 1, 0, true);
      if (s.sel && !s.rows.includes(s.sel.row)) return moveFrom(s, 0, 0, false);   /* 입력 중에 그 줄이 사라졌음 = 그 자리에 온 줄 */
      return none(up(s, { hold: null }));
    }
    case 'rowsChanged': {   /* 줄이 바뀜(정렬 · 필터 · 추가 · 삭제). 고른 칸은 줄 열쇠로 따라감. 입력 중(hold)이면 닫힐 때 자리를 정함. was { 옛 열쇠: 새 열쇠 } = 같은 줄인데 열쇠가 바뀜(고른 칸 · 범위 · 입력 중인 자리가 그대로 이어짐) · near = 줄이 지워진 것 — 고름은 옆 줄(다음 줄, 없으면 앞 줄)로 · dim = 흐리게 보일 줄들 */
      if (ev.was) s = rename(s, ev.was);
      const rows = (ev.rows || []).slice(), s2 = up(s, { rows, fd: null, dim: ev.dim || null, heads: ev.heads ? ev.heads.map((h) => h.slice()) : null });
      if (s.end && !rows.includes(s.end.row)) s2.end = null;
      if (s.sel && !rows.includes(s.sel.row) && !s.hold) {
        const i = s.rows.indexOf(s.sel.row), row = ev.near ? s.rows.slice(i).concat(s.rows.slice(0, i).reverse()).find((r) => rows.includes(r)) : undefined;
        s2.sel = row === undefined ? null : { row, col: s.sel.col }; s2.end = null;
      }
      if (s.line) {   /* 사라진 줄은 고름에서 빠짐 · 하나도 안 남으면 칸 고름으로 */
        const L = rows.filter((r) => s.line.rows.includes(r)), keep = (r) => (L.includes(r) ? r : L[0]);
        s2.line = L.length ? { from: keep(s.line.from), rows: L } : null; if (L.length) s2.sel = { row: keep(s.sel.row), col: s.sel.col };
      }
      return none(s2);
    }
    case 'colResize': { const c = s.cols[ev.col]; return c ? setW(s, ev.col, widthOf(c, ev.w, ev.fit), ev.drag) : none(s); }
    case 'colAutoFit': { const c = s.cols[ev.col]; return c ? setW(s, ev.col, widthOf(c, 0, ev.fit)) : none(s); }   /* 구분선 두 번 누르기 = 내용에 맞춤(최소 너비보다 좁지 않게 · 상한에서 끊음) */
    case 'colMove': {   /* 고정 열은 끌어 옮기지 않음 · 다른 열도 고정 구역 안으로 못 들어감 */
      const a = s.order.indexOf(ev.col); if (a < 0 || pinOn(s, ev.col) || s.group.includes(ev.col)) return none(s);   /* 묶은 열은 맨 앞 그대로 */
      const b = clamp(ev.to, Math.max(pinN(s), s.group.length), s.order.length - 1); if (b === a) return none(s);
      const order = s.order.slice(); order.splice(a, 1); order.splice(b, 0, ev.col);
      const seq = order.filter((k) => !s.group.includes(k)); let j = 0;
      const all = s.all.map((k) => (s.cols[k].hidden || s.group.includes(k) ? k : seq[j++]));   /* 숨긴 열 · 묶은 열은 제 차례 자리를 지킴 */
      return { s: up(s, { order, all }), fx: [{ t: 'colOrder', order }] };
    }
    case 'colPin': {   /* 여기까지 고정(col) · 고정 풀기(col 없음) */
      const k = ev.col == null ? -1 : s.order.indexOf(ev.col); if (ev.col != null && k < 0) return none(s);
      const cols = Object.assign({}, s.cols); s.order.forEach((key, i) => { if (!s.group.includes(key) || (k >= 0 && k < s.group.length)) cols[key] = Object.assign({}, s.cols[key], { pinned: i <= k }); }); if (k < 0) s.all.forEach((key) => { if (s.cols[key].hidden) cols[key] = Object.assign({}, s.cols[key], { pinned: false }); });   /* 숨긴 열도 풂 · 묶은 열은 제 고정 값을 두고 따라 붙기만 함(묶은 열까지만 고정할 때만 제 값) */
      const all = s.all.filter((x) => cols[x].pinned).concat(s.all.filter((x) => !cols[x].pinned));
      return { s: up(s, { cols, all }), fx: [{ t: 'colPin', cols: s.order.slice(0, k + 1) }] };
    }
    case 'sortCol': {   /* 열 머리 메뉴의 정렬: 없음 → 오름 → 내림 → 없음. 새로 건 열이 첫 기준 */
      if (!s.cols[ev.col]) return none(s);
      const cur = s.sort.find((x) => x[0] === ev.col), rest = s.sort.filter((x) => x[0] !== ev.col);
      return review(s, { sort: (!cur ? [[ev.col, 'asc']].concat(rest) : cur[1] === 'asc' ? [[ev.col, 'desc']].concat(rest) : rest).slice(0, SORT_MAX) });
    }
    case 'sort': return review(s, { sort: sortList(s.cols, ev.list) });   /* 정렬 판이 넘긴 목록 그대로(없는 열 · 겹친 열은 뺌) */
    case 'filter': return review(s, { filter: filterOf(s.cols, ev.value) });   /* 필터 판 · 필터 칩이 넘긴 값 그대로(없는 열 · 모르는 조건은 뺌) */
    case 'group': {   /* 고른 순서대로 2단계까지: 묶은 열을 다시 고르면 풂(첫 기준을 풀면 둘째가 첫째로) · 셋째는 안 됨 · col 없음 = 묶음 없음. 묶은 열은 맨 앞으로 오고 늘 보임 */
      const k = ev.col == null ? null : ev.col;
      if (k === null) return s.group.length ? review(s, { group: [] }) : none(s);
      if (!(s.cols[k] && s.cols[k].group)) return none(s);
      if (s.group.includes(k)) return review(s, { group: s.group.filter((x) => x !== k) });
      if (s.groupMax < 1) return none(s);
      if (s.groupMax > 1 && s.group.length >= s.groupMax) return { s, fx: [{ t: 'notice', text: '그룹화는 ' + s.groupMax + '단계까지입니다' }] };
      return review(s, { group: (s.groupMax === 1 ? [] : s.group).concat([k]), cols: Object.assign({}, s.cols, { [k]: Object.assign({}, s.cols[k], { hidden: false }) }) });
    }
    case 'colHide': { const c = s.cols[ev.col], on = ev.hide !== false; if (!c || c.hidden === on || (on && !canHide(s, ev.col))) return none(s); return review(s, { cols: hide(s, (k, x) => (k === ev.col ? on : x.hidden)) }); }
    case 'colHideAll': return review(s, { cols: hide(s, (k) => ev.hide !== false && canHide(s, k)) });   /* 모두 숨기기도 이름 열 · 묶은 열은 남김 */
    case 'slots': return review(s, { slots: ev.value });   /* 줄 보기의 자리 { 자리: 열 } */
    case 'viewLoad': return loadView(s, ev.value);   /* 저장한 보기 값(viewValue 꼴)대로 */
    case 'viewport': return none(up(s, { vp: { top: ev.top || 0, left: ev.left || 0, h: ev.h || 0, w: ev.w || 0, hh: ev.hh || 0 } }));   /* 표 상자의 굴림 · 크기(hh = 머리 줄 높이) */
    default: return none(s);
  }
}

// ── 보이는 줄 · 열(나눠 그리기) · 굴리기 계산 — 순수 계산 ──
/* 보이는 줄 범위: 줄이 문턱(100) 미만이면 전부. top = 위 빈 칸 높이, bottom = 아래 빈 칸 높이 */
export function rowWindow(n, rowH, vp, min = WIN_ROWS, buf = WIN_BUF) {
  if (!vp || !rowH || n < min) return { on: false, from: 0, to: n, top: 0, bottom: 0 };
  const y = Math.max(0, vp.top - (vp.hh || 0));
  const from = Math.max(0, Math.floor(y / rowH) - buf), to = Math.max(from + 1, Math.min(n, Math.ceil((y + vp.h) / rowH) + buf));
  return { on: true, from, to, top: from * rowH, bottom: Math.max(0, (n - to) * rowH) };
}
/* 보이는 열 범위: 열이 12개를 넘을 때만. 좌우 2칸 여유 */
export function colWindow(widths, vp, max = WIN_COLS) {
  const n = widths.length; if (!vp || n <= max) return { on: false, a: 0, b: n };
  let x = 0, a = -1, b = n;
  for (let i = 0; i < n; i++) { if (a < 0 && x + widths[i] > vp.left) a = i; if (x >= vp.left + vp.w) { b = i; break; } x += widths[i]; }
  if (a < 0) a = n - 1; a = Math.max(0, a - 2); b = Math.min(n, Math.max(a + 1, b + 2));
  return { on: true, a, b };
}
/* 아직 안 그린 줄(나눠 그리기)을 보이게 할 굴림 값. 이미 보이면 null */
export function rowScroll(i, rowH, vp) {
  const hh = vp.hh || 0, y = hh + i * rowH;
  if (y < vp.top + hh) return y - hh;
  if (y + rowH > vp.top + vp.h) return y + rowH - vp.h;
  return null;
}

/* 그릴 값. 색 · 선 · 층은 값 이름 */
export function view(s) {
  const narrow = !!(s.vp && s.vp.w && s.vp.w < NARROW); let x = 0;
  const cols = s.order.map((k) => { const c = s.cols[k], pinned = pinOn(s, k) && !narrow, o = { key: k, kind: c.kind, w: c.w, ro: !!c.ro, pinned, left: pinned ? x : null, movable: !pinOn(s, k) && !s.group.includes(k) }; if (pinned) x += c.w; return o; });
  const np = cols.filter((c) => c.pinned).length; cols.forEach((c, i) => { c.lastPinned = c.pinned && i === np - 1; });
  const R = rect(s), A = at(s, s.sel), widths = cols.map((c) => c.w);
  const hc = R ? s.cols[s.order[R.c1]] : null;
  /* 묶음(단계마다): start[단계][줄 번호] = 그 줄이 든 묶음의 첫 줄 번호 · open[단계] = 보조창에 연 줄의 묶음(그 묶음만 줄마다 묶음 값을 펼쳐 보임) · act = 보조창에 연 줄 */
  let group = null;
  if (s.group.length && s.heads && s.heads.length === s.group.length) {
    const act = s.as ? s.rows.indexOf(s.as.row) : -1;
    const start = s.heads.map((h) => { const H = new Set(h), a = []; s.rows.forEach((r, i) => { a.push(i === 0 || H.has(r) ? i : a[i - 1]); }); return a; });
    group = { cols: s.group, start, open: start.map((a) => (act < 0 ? -1 : a[act])), act };
  }
  return {
    cols, width: widths.reduce((a, b) => a + b, 0), pinnedOn: np > 0, pinnedLine: '회색-2.2', pinnedLayer: '층-고정',
    sel: s.sel, range: R, anchor: ok(A) ? A : null, group, groupLine: '회색-3', groupOuterLine: '회색-4',   /* 묶음 사이 선 > 줄 가로선 · 2단계의 바깥 묶음 선 > 안쪽 묶음 선 */
    lines: s.line ? new Set(s.line.rows) : null,   /* 고른 줄 = 줄 전체가 연한 강조 바탕(테두리 없음) */
    dim: s.dim,
    selBg: R && R.single ? '강조-연한바탕' : '',   /* 고른 칸 하나 = 연한 강조 바탕(테두리 없음). 범위는 바깥 테두리 */
    rangeLine: R && !R.single ? '선-초점' : '',
    handle: R && hc && !hc.ro ? { ri: R.r1, ci: R.c1 } : null,   /* 채우기 손잡이 = 범위 오른쪽 아래 끝 칸(못 고치는 열에는 없음) */
    filling: !!s.fd,
    win: { rows: rowWindow(s.rows.length, s.rowH, s.vp), cols: colWindow(widths, s.vp) },
  };
}
/* 칸 하나의 그릴 값(v = view(s), 줄 · 열 번호) */
export function cellAt(v, ri, ci) {
  const R = v.range, inR = !!R && ri >= R.r0 && ri <= R.r1 && ci >= R.c0 && ci <= R.c1, many = inR && !R.single, G = v.group;
  /* 묶은 열 칸(맨 앞 열들 — 열 번호 = 단계): first 묶음 첫 줄(값을 보임) · open 펼친 묶음 · act 보조창에 연 줄 — 그 밖의 줄은 값을 비움
     line = 이 칸 아래 가로선: row 줄의 선 그대로 · thin 옅은 선(펼친 묶음 안) · none 없음(같은 묶음이 이어짐). 묶음이 바뀌는 자리의 진한 선은 바뀌는 단계의 열부터 그음(원본 grid-lib.js 줄 선) */
  let g = null;
  if (G && ci < G.cols.length) {
    const n = G.start[0].length, nx = ri + 1, lv = G.cols.length;
    let line = 'row';
    if (nx < n) {
      let cut = -1, opened = 0;   /* cut = 다음 줄에서 묶음이 바뀌는 가장 바깥 단계 · opened = 다음 줄이 든 펼친 묶음 수 */
      for (let L = lv - 1; L >= 0; L--) { if (G.start[L][nx] === nx) cut = L; if (G.open[L] === G.start[L][nx]) opened++; }
      line = cut >= 0 ? (ci >= cut ? 'row' : opened ? 'thin' : 'none') : (opened ? 'row' : 'none');
    }
    g = { first: G.start[ci][ri] === ri, open: G.open[ci] === G.start[ci][ri], act: G.act === ri, line };
  }
  const q = { sel: !!v.anchor && v.anchor.ri === ri && v.anchor.ci === ci, inRange: inR,
    edge: many ? { t: ri === R.r0, b: ri === R.r1, l: ci === R.c0, r: ci === R.c1 } : null,
    handle: !!v.handle && v.handle.ri === ri && v.handle.ci === ci };
  if (g) q.g = g;
  return q;
}

// ── 정렬 · 묶음의 줄 차례 · 열 머리 메뉴 · 켜진 것 칩 — 순수 계산 ──
/* 정렬 비교(원본 core/05-js.txt cmpA): 숫자 칸 = 수 · 선택 칸 = 옵션 순번(목록에 없는 값은 맨 뒤, 그 안은 가나다) · 날짜 칸 = 값 · 그 밖 = 자연 순서(2반 < 10반) */
const numOf = (v) => { const n = Number(String(v).replace(/[^0-9.-]/g, '')); return isFinite(n) ? n : 0; };
const dateOf = (v) => { const m = String(v).match(/\d+/g); return m ? m.map((q) => ('00' + q).slice(-4)).join('') : ''; };
/* 값이 여럿인 칸은 옵션 순서로 앞에서부터 견줌 */
const many = (v, opts) => (opts.includes(v) ? [v] : v.split(', ').sort((a, b) => opts.indexOf(a) - opts.indexOf(b)));
function cmp(c, a, b) {
  c = c || {};
  if (c.num) return numOf(a) - numOf(b);
  if (c.opts) { const rk = (v) => { const i = c.opts.indexOf(v); return i < 0 ? 1000 : i; }, A = many(a, c.opts), B = many(b, c.opts); for (let i = 0; i < Math.min(A.length, B.length); i++) { const d = rk(A[i]) - rk(B[i]); if (d) return d; } if (A.length !== B.length) return A.length - B.length; }
  if (c.date) { const p = dateOf(a), q = dateOf(b); if (p !== q) return p < q ? -1 : 1; }
  return a.localeCompare(b, 'ko', { numeric: true });
}
/* arrange(줄 열쇠 목록, { sort, group [열 — 단계 차례], text(줄, 열) → 글, same(줄, 열) → 묶을 때 견줄 글(없으면 text — 이름이 같은 다른 사람을 나눌 때), cols { 열: { num, date, opts [옵션 값 — 정한 순서] } }, keep { row, at } }) → { rows, heads }
   정렬: 빈 값은 오름 · 내림 모두 맨 아래. 묶음: 빈 값 묶음은 단계마다 맨 아래, 정렬한 차례를 지킨 채 묶은 열 값으로 모음(heads[단계] = 그 단계 묶음마다 첫 줄 — 바깥 묶음이 바뀌면 안쪽도 바뀜).
   keep = 고친 줄은 그 줄을 고르는 동안 그 자리(묶음이 없을 때만) — 원본 grid-lib.js 줄 세우기 */
export function arrange(rows, o) {
  const text = o.text, same = o.same || text, cols = o.cols || {}, sort = o.sort || [], g = o.group || [], heads = g.map(() => []); let out = rows.slice();
  if (sort.length) out.sort((x, y) => { for (const [k, dir] of sort) { const a = text(x, k), b = text(y, k), ea = a === '', eb = b === ''; if (ea !== eb) return ea ? 1 : -1; if (ea) continue; const c = cmp(cols[k], a, b); if (c) return dir === 'asc' ? c : -c; } return 0; });
  if (o.keep && !g.length && sort.length) { const i = out.indexOf(o.keep.row); if (i >= 0) { out.splice(i, 1); out.splice(Math.min(o.keep.at, out.length), 0, o.keep.row); } }
  if (g.length) {
    out.sort((x, y) => { for (const k of g) { const a = text(x, k), b = text(y, k), ea = a === '', eb = b === ''; if (ea !== eb) return ea ? 1 : -1; const c = cmp(cols[k], a, b); if (c) return c; const p = same(x, k), q = same(y, k); if (p !== q) return p < q ? -1 : 1; } return 0; });
    out.forEach((r, i) => { let cut = i === 0; g.forEach((k, L) => { if (!cut && same(r, k) !== same(out[i - 1], k)) cut = true; if (cut) heads[L].push(r); }); });
  }
  return { rows: out, heads };
}
/* 열 머리를 누르면 뜨는 메뉴(원본 core/05-js.txt hmItems): 정렬 · 필터(거를 수 있는 칸만 — 대표 261223) · 여기까지 고정 · 이 열 숨기기 · 그룹화(선택 칸만). on = 켜짐(강조 글자) · off = 못 누름(흐린 글자) */
export function headMenu(s, col) {
  const c = s.cols[col]; if (!c || !s.order.includes(col)) return [];
  const so = s.sort.find((x) => x[0] === col), n = pinN(s), isTo = n > 0 && s.order[n - 1] === col, fl = s.filter.rules.some((r) => r[0] === col && live(r));
  const out = [{ k: 'sort', label: '정렬', sub: so ? (so[1] === 'asc' ? '오름차순' : '내림차순') : '', on: !!so },
    ...(c.filter ? [{ k: 'filter', label: '필터', sub: fl ? '적용 중' : '', on: fl }] : []),
    { k: 'pin', label: isTo ? '고정 풀기' : '여기까지 고정', sub: '', on: isTo },
    { k: 'hide', label: '이 열 숨기기', sub: c.lead || c.lock ? '항상 표시' : '', on: false, off: !canHide(s, col) }];
  if (c.group) out.push({ k: 'group', label: '그룹화', sub: s.group.includes(col) ? (s.group.indexOf(col) + 1) + '단계' : '', on: s.group.includes(col) });
  return out;
}
/* 켜진 것 칩(원본 core/05-js.txt onChips): 정렬 → 필터(조건마다 하나 — i = 몇째 조건) → 그룹화 → 숨김 차례. name(열) = 열 이름. 숨긴 열에 건 정렬 · 필터는 '(숨김)' */
export function chips(s, name) {
  const out = [], hid = s.all.filter((k) => s.cols[k].hidden && !s.cols[k].extra);   /* extra = 거르기에만 쓰는 열(시간표의 수강학생) — 열로는 켤 수 없음(대표 261224) */
  if (s.sort.length) out.push({ k: 'sort', t: '정렬 · ' + s.sort.map((x) => name(x[0]) + ' ' + (x[1] === 'asc' ? '↑' : '↓') + (s.cols[x[0]].hidden ? ' (숨김)' : '')).join(' › ') });
  s.filter.rules.forEach((r, i) => { if (live(r)) out.push({ k: 'filter', i, t: '필터 · ' + sayRule(r, s.cols[r[0]].filter, name(r[0])) + (s.cols[r[0]].hidden ? ' (숨김)' : '') }); });
  s.group.forEach((g) => out.push({ k: 'group', col: g, t: '그룹화 · ' + name(g) }));   /* 기준마다 칩 하나 */
  if (hid.length) out.push({ k: 'hide', t: '숨김 열 ' + hid.length });
  return out;
}
