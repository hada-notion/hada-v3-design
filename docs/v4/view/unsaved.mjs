// 저장 안 된 줄 · 칸 — 작동 층(그리기 없음). 표에 먼저 놓이고 아직 서버에 없는 새 줄과, 틀린 값이라 저장하지 못한 칸(빨강)을 들고, 새 줄을 하나씩 보낸다. 어느 메뉴인지 모른다.
//   unsaved(o) → 아래 함수 묶음
//     o = { value(줄, 열) → 서버 줄의 값, miss(열) → 꼭 넣는 값이 비었을 때의 까닭 글, make 추가할 수 있는 표면 { need [꼭 넣는 열], free?(열, 값) 그 줄에는 안 넣어도 되는가, add([값] 열 줄까지) → Promise{ ok, rows [{ row, left [같이 못 만든 열] }] 모두 들어가거나 하나도 안 들어감, why, net 연결 문제, unsure 들어갔는지 모름 }, find?([값]) → Promise[{ ok, why, net, hit 이미 있으면 그 글 }] 받은 차례 — 기다리는 줄까지 한꺼번에 물음 } }
//     새 줄 열쇠 = 'new:번호'. 서버에 만들어지면 서버 열쇠로 바뀜 — now(줄) = 지금 열쇠(옛 열쇠로 불러도 됨) · isNew(줄)
//     add(값, 미리 넣어 주는 값) → 새 줄 열쇠 · get(줄, 열) → 값 또는 틀린 값 · value(줄, 열) → 값 · put(줄, 열, 값 또는 틀린 값) → 서버로 보낼 줄인가 · bad(줄, 열) → { t 적힌 글, err 까닭 } 또는 null
//     틀린 값 = wrong(적힌 글, 까닭, 원래 값) → { bad, t, err, base }. 원래 값은 빨간 동안에도 서버에 그대로 있음
//     ready(줄) = 보낼 수 있음(꼭 넣는 값이 다 있음 · 보내는 중도 거절된 채도 아님) · send([줄], made(옛 열쇠, 새 열쇠, [나중에 저장할 칸])) → Promise{ made [줄], fail [{ row, why }], unsure [줄] } — 받은 차례대로 열 줄씩 묶어 한 묶음씩, 거절된 묶음은 한 줄씩 다시(서버의 줄 차례 = 만든 차례라 붙인 순서가 지켜지게)
//     again(줄, 보이는 줄들) → 다시 보낼 줄들(끊겨서 남은 줄이면 그런 줄 모두 · 이미 있다고 나온 줄은 알고도 넣는 것) · same(줄, 서버 줄) → 적은 값이 모두 같은가 · adopt(줄, 서버 줄) = 들어가 있던 줄로 봄 · rest(줄) = 적은 채 보내지 않고 둠 · stop()
//     state(줄) → "" 적는 중 | "go" 보내는 중 | "no" 못 넣음 | "unsure" 들어갔는지 모름 · left([줄]) → 적었는데 저장 안 된 줄 · 칸 수(빈 새 줄은 세지 않음)
//   답을 못 받은 줄은 두 번 들어갈 수 있어 저절로 다시 보내지 않는다. 끊기면 아직 안 보낸 줄도 보내지 않고 남긴다.
import { empty } from "../paste/logic.mjs?v=db92ca2f";

const EACH = 10, REST = "아직 저장하지 못했습니다", UNSURE = "들어갔는지 확인이 필요합니다";
export const isWrong = (x) => !!x && x.bad === true;
export const wrong = (t, err, base) => ({ bad: true, t, err, base });

export function unsaved(o) {
  const N = new Map(), B = new Map(), alias = new Map(), need = o.make ? o.make.need : [];   /* N 새 줄 → { v 값, st, why, sure 같은 줄이 있어도 넣음, hit } · B 줄 → { 열: 틀린 값 } */
  let seq = 0, todo = [], busy = false, dead = false;
  const now = (row) => (alias.has(row) ? alias.get(row) : row), isNew = (row) => N.has(row), wrongs = (row) => B.get(row) || {};
  const value = (row, col) => { row = now(row); const n = N.get(row); return n ? (n.v[col] == null ? "" : n.v[col]) : o.value(row, col); };
  const get = (row, col) => wrongs(now(row))[col] || value(row, col);
  const must = (row, k) => need.includes(k) && !(o.make.free && o.make.free(k, (c) => N.get(row).v[c]));   /* free(열, 이 줄의 값) = 이 줄에는 해당하지 않는 칸이라 비워도 됨(정규 클래스의 시즌) */
  const full = (row) => need.every((k) => !must(row, k) || !empty(N.get(row).v[k]));
  const some = (row) => { const n = N.get(row); return Object.keys(n.v).some((k) => !empty(n.v[k]) && n.v[k] !== n.pre[k]) || B.has(row); };   /* 미리 넣어 준 값은 적은 것으로 치지 않음 */
  const ready = (row) => isNew(row) && N.get(row).st === "" && full(row);
  function bad(row, col) {
    row = now(row); const b = wrongs(row)[col], n = N.get(row); if (b) return { t: b.t, err: b.err };
    if (!n || !must(row, col)) return null;
    if (n.why && col === need[0]) return { t: String(value(row, col)), err: n.why };
    return empty(n.v[col]) && some(row) ? { t: "", err: o.miss(col) } : null;
  }
  function put(row, col, x) {
    row = now(row); const L = Object.assign({}, wrongs(row)), n = N.get(row);
    if (isWrong(x)) L[col] = x; else delete L[col]; if (Object.keys(L).length) B.set(row, L); else B.delete(row);
    if (!n) return true;
    n.v[col] = isWrong(x) ? x.base : x; if (n.st === "no") Object.assign(n, { st: "", why: "", sure: false, hit: false });   /* 거절된 줄을 고침 = 다시 보낼 수 있음 */
    return false;
  }

  // ── 보내기: 줄마다 따로 ──
  function moveTo(row, to) { N.delete(row); alias.set(row, to); if (B.has(row)) { B.set(to, B.get(row)); B.delete(row); } }
  function send(rows, made) {
    const out = { made: [], fail: [], unsure: [] }, all = rows.filter(ready).map((row) => new Promise((done) => { N.get(row).st = "go"; todo.push({ row, made, out, done }); }));
    if (!busy) pump(); return Promise.all(all).then(() => out);
  }
  const no = (j, why, st) => { Object.assign(N.get(j.row), { st: st || "no", why }); if (st) j.out.unsure.push(j.row); else j.out.fail.push({ row: j.row, why }); };
  /* 차례대로 열 줄씩. 끊기면 남은 줄은 보내지 않고 남김 */
  async function pump() {
    busy = true;
    while (todo.length && !dead) { const L = todo.splice(0, EACH); if (await batch(L)) todo.splice(0).forEach((j) => { no(j, REST); j.done(); }); L.forEach((j) => j.done()); }
    busy = false;
  }
  /* 이미 있는지: 묻지 않은(또는 물은 뒤 고친) 줄이 있으면 뒤에서 기다리는 줄까지 모아 한 번에 묻고 답을 적어 둠 */
  async function seek(P, rest) {
    const old = (n) => !n.sure && !(n.seen && n.seen.of === JSON.stringify(n.v));
    if (!o.make.find) return P.map(() => ({ ok: true }));
    if (P.some((p) => old(p.n))) { const Q = P.concat(rest.map((j) => ({ n: N.get(j.row) }))).map((x) => x.n).filter(old), V = Q.map((n) => Object.assign({}, n.v)), A = await o.make.find(V); Q.forEach((n, k) => { n.seen = { of: JSON.stringify(V[k]), a: A[k] }; }); }
    return P.map((p) => { if (p.n.sure) return { ok: true }; const a = p.n.seen.a; p.n.seen = null; return a; });   /* 답은 한 번만 씀 — 다시 저장이면 다시 물음 */
  }
  /* → 끊겼는가 */
  async function batch(L) {
    const P = L.map((j) => ({ j, n: N.get(j.row), v: Object.assign({}, N.get(j.row).v) }));
    const F = await seek(P, todo); if (dead) return true;
    const cut = F.find((f) => !f.ok && f.net); if (cut) { P.forEach((p) => no(p.j, cut.why)); return true; }
    const go = P.filter((p, k) => { if (!F[k].ok) no(p.j, F[k].why); else if (F[k].hit) { p.n.hit = true; no(p.j, F[k].hit); } else return true; return false; });
    return go.length ? push(go) : false;
  }
  async function push(P) {
    const r = await o.make.add(P.map((p) => p.v)); if (dead) return true;
    if (r.ok) {
      P.forEach((p, k) => { const { row, left } = r.rows[k], v = p.n.v, later = Object.keys(v).filter((c) => (v[c] !== p.v[c] && !(empty(v[c]) && empty(p.v[c]))) || (left || []).includes(c)).map((c) => ({ row, col: c, v: v[c] }));   /* 보내는 동안 고친 칸 */
        moveTo(p.j.row, row); p.j.out.made.push(row); p.j.made(p.j.row, row, later); });
      return false;
    }
    if (r.net) { P.forEach((p) => (r.unsure ? no(p.j, UNSURE, "unsure") : no(p.j, r.why))); return true; }
    if (P.length > 1) { let off = false; for (const p of P) { if (off) no(p.j, REST); else off = await push([p]); } return off; }   /* 묶음은 하나만 틀려도 모두 거절됨 — 한 줄씩 다시 */
    const p = P[0]; if (!full(p.j.row)) { p.n.st = ""; return false; }
    if (JSON.stringify(p.v) === JSON.stringify(p.n.v)) { no(p.j, r.why); return false; }
    p.v = Object.assign({}, p.n.v); return push([p]);   /* 보내는 동안 고쳤으면 고친 값으로 한 번 더 */
  }

  return {
    now, isNew, get, value, bad, put, ready, send,
    add(v, pre = {}) { const row = "new:" + (++seq); N.set(row, { pre, v: Object.assign({}, pre, v), st: "", why: "", sure: false, hit: false }); return row; },
    state: (row) => (isNew(row) ? N.get(row).st : ""),
    hit: (row) => isNew(row) && N.get(row).hit,
    rest: (row) => { if (ready(row)) Object.assign(N.get(row), { st: "no", why: REST }); },
    again(row, rows) { const L = N.get(row).why === REST ? rows.filter((k) => isNew(k) && N.get(k).why === REST) : [row]; L.forEach((k) => { const x = N.get(k); Object.assign(x, { st: "", why: "", sure: x.sure || x.hit }); }); return L; },
    same: (row, to) => Object.keys(N.get(row).v).every((k) => empty(N.get(row).v[k]) || String(N.get(row).v[k]) === String(o.value(to, k))),
    adopt: moveTo,
    left: (rows) => rows.map(now).reduce((m, row) => m + (isNew(row) ? (some(row) ? 1 : 0) : Object.keys(wrongs(row)).length), 0),
    stop() { dead = true; todo = []; },
  };
}
