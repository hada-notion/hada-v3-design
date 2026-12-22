// 여러 줄 붙여넣기 — 작동 층(그리기 없음). 넣은 표를 칸에 맞추고, 줄마다 살피고, 넣을 줄만 하나씩 보낸다. 어느 메뉴인지 모른다(받는 칸 · 같은 줄 · 보내기는 명세가 준다).
//   pasteModel(o) → 아래 함수 묶음
//     o = { cols [열 선언 + names 머리글로 볼 다른 이름], need [꼭 넣는 열], check(열 선언, 글) → { v, err } 값 꼴 검사, rule(값) → { 열: 까닭 } 여러 칸을 같이 봐야 아는 것,
//           keys(값) → [{ k 같은 줄로 볼 글, t 무엇이 같은지 }], have() → [열쇠 글] 이미 있는 줄들의 것, find(값) → Promise{ ok, why, net, hit } 보내기 직전에 한 번 더 찾기,
//           send(값) → Promise{ ok, row, why, net, unsure } 줄 하나 보내기 }
//     take(표) → 까닭 또는 ""(첫 줄이 머리글이면 저절로 짝 지음) · fill(표, [열 …]) → 까닭 또는 "" · 짝을 아는 채로 받음(표에서 넘친 줄) · head(켬) 첫 줄이 머리글인지 바꿈 · pair(파일의 열 번호, 열 또는 "") · lost() 아직 짝이 없는 꼭 넣는 열
//     view() → { head, fields [{ i, name, first 처음 나온 값, key, how }], total }(칸 맞추기) · rows() 줄 열쇠들 · line(줄) → { kind, say, on, bad { 열: 까닭 }, v 값 } · count() → { 종류: 수, on 넣을 줄 수 }
//     value(줄, 열) · set([{ row, col, v }]) → 바뀐 칸 수 · pick(줄, 넣기) → 안 되는 까닭 또는 "" · undo() · redo()
//     run(진행 알림(끝난 수, 보낼 수)) → Promise{ added [만들어진 줄], halt "" | "stop" | "net" } · stop() · sum(결과) → 결과 띠에 쓸 { left 못 넣은 줄 수, skip 뺀 줄 수, groups [{ why, rows, cells [[줄, 열]] }] }
//   줄의 종류: ok 넣을 줄 · bad 고칠 칸이 있음(보내지 않음) · same 이미 있음(기본으로 뺌) · refused 서버가 거절 · unsure 보냈는데 답이 없음(기본으로 뺌 — 저절로 다시 보내지 않음) · off 사람이 뺌
// 근거: 서버 저장소 docs/결정/화면/여러줄-붙여넣기-창.md · docs/기준/화면/입구-잠금-관-기획-261219.md P60 · P62. 짝 짓기 · 판정 원본 = tools/menus/students/stu-block.js bkAutoMap · bkJudge
import { tidy } from "./values.mjs";

export const MAX = 1000, EACH = 4;   /* 한 번에 받는 줄 수 · 동시에 보내는 수 */
const norm = (s) => String(s || "").replace(/[\s_\-·().*]/g, "").toLowerCase();
const blank = (r) => r.every((x) => x === "");
const many = (n) => "한 번에 " + MAX + "줄까지 넣을 수 있습니다 · 지금 " + n + "줄 — 나누어 넣어 주세요";
const UNSURE = "들어갔는지 확인 필요", REST = "아직 보내지 않음";

export function pasteModel(o) {
  const colOf = Object.fromEntries(o.cols.map((c) => [c.key, c])), nameOf = {};
  o.cols.forEach((c) => [c.label].concat(c.names || []).forEach((n) => { nameOf[norm(n)] = c.key; }));
  let grid = [], head = false, map = [], how = [], L = [], seq = 0, past = [], next = [], memo = null, busy = false, halt = "";
  const seen = new Map();   /* 같은 글을 거듭 살피지 않게 */

  // ── 받기 · 짝 짓기 ──
  function take(rows) {
    const g = rows.map((r) => r.map((x) => String(x == null ? "" : x).trim())).filter((r) => !blank(r)); if (!g.length) return "넣을 줄이 없습니다";
    const w = Math.max(...g.map((r) => r.length)), use = Array.from({ length: w }, (_, i) => i).filter((i) => g.some((r) => r[i]));
    const h = g[0].some((x) => nameOf[norm(x)]), n = g.length - (h ? 1 : 0); if (!n) return "머리글만 있고 넣을 줄이 없습니다"; if (n > MAX) return many(n);
    grid = g.map((r) => use.map((i) => r[i] || "")); headSet(h); return "";
  }
  function headSet(on) {
    head = on && grid.length > 1; const used = {}; how = [];
    map = grid[0].map((x, i) => { const k = head ? nameOf[norm(x)] : ""; if (!k || used[k]) return ""; used[k] = true; how[i] = norm(colOf[k].label) === norm(x) ? "이름이 같음" : "비슷한 이름"; return k; });
    build();
  }
  function fill(rows, keys) { grid = rows.map((r) => r.map((x) => x.trim())).filter((r) => !blank(r)); if (grid.length > MAX) return many(grid.length); head = false; map = keys.map((k) => (colOf[k] ? k : "")); how = []; build(); return ""; }
  function pair(i, key) { map = map.map((k, n) => (n === i ? key : k === key ? "" : k)); how[i] = ""; build(); }   /* 다른 열이 쓰던 칸을 고르면 그 열은 '넣지 않음'으로 */
  function build() {
    L = grid.slice(head ? 1 : 0).map((r) => ({ id: "p" + (++seq), t: Object.fromEntries(map.map((k, i) => [k, r[i] || ""]).filter((x) => x[0])) })); past = []; next = []; memo = null;
  }

  // ── 살피기 ──
  function look(c, t) {
    const id = c.key + "|" + t; if (seen.has(id)) return seen.get(id);
    const z = tidy(c, t), r = z.err || z.t === "" ? { v: "", err: z.err } : o.check(c, z.t); seen.set(id, r); return r;
  }
  function judge() {
    if (memo) return memo;
    const all = new Map(), old = new Set(o.have()), mine = new Set();
    L.forEach((x) => {
      const v = {}, bad = {}; o.cols.forEach((c) => { const z = look(c, x.t[c.key] || ""); v[c.key] = z.v; if (z.err) bad[c.key] = z.err; });
      o.need.forEach((k) => { if (!bad[k] && v[k] === "") bad[k] = "비어 있음"; }); if (o.rule) Object.entries(o.rule(v)).forEach(([k, why]) => { if (!bad[k]) bad[k] = why; });
      const B = Object.keys(bad), K = o.keys(v), a = K.find((q) => old.has(q.k)), b = K.find((q) => mine.has(q.k)), same = x.found || (a ? "이미 있음(" + a.t + " 같음)" : b ? "위 줄과 같음(" + b.t + " 같음)" : "");
      let kind = "ok", say = "";
      if (B.length) { kind = "bad"; say = B.map((k) => colOf[k].label + " " + bad[k]).join(" · "); }
      else if (same) { kind = "same"; say = x.unsure && !x.found && a ? "목록에 있음 · 들어간 것으로 보임" : same; }
      else if (x.unsure) { kind = "unsure"; say = UNSURE; }
      else if (x.why) { kind = "refused"; say = x.why; }
      const on = kind !== "bad" && (x.want == null ? kind === "ok" || kind === "refused" : x.want);
      if (on) K.forEach((q) => mine.add(q.k));
      const off = x.want === false && kind !== "bad"; all.set(x.id, { kind: off ? "off" : kind, was: kind, say: off ? "" : say, on, bad, v });   /* was = 사람이 빼지 않았다면의 종류 */
    });
    return (memo = all);
  }
  const get = (id) => L.find((x) => x.id === id);

  // ── 고치기(되돌리기 = 줄 목록을 통째로 앞의 것으로 — 보낸 뒤에는 처음부터) ──
  const keep = () => { past.push(L); next = []; memo = null; };
  function set(list) {
    const by = new Map(); list.forEach((q) => { const x = get(q.row), t = String(q.v == null ? "" : q.v), was = x && value(x.id, q.col); if (!x || !colOf[q.col] || was === t) return; const d = by.get(x.id) || {}; d[q.col] = t; by.set(x.id, d); });
    if (!by.size) return 0; keep();
    L = L.map((x) => { const d = by.get(x.id); return d ? { id: x.id, t: Object.assign({}, x.t, d), want: x.want === false ? false : undefined, unsure: x.unsure } : x; });   /* 고친 줄은 다시 살핌(거절 이유 · 찾은 것은 지움 — 들어갔는지 모르는 것은 그대로) */
    return [...by.values()].reduce((n, d) => n + Object.keys(d).length, 0);
  }
  function pick(id, on) {
    const j = judge().get(id); if (j.kind === "bad") return "빨간 칸을 먼저 고쳐 주세요"; if (j.on === on) return "";
    keep(); L = L.map((x) => (x.id === id ? Object.assign({}, x, { want: on ? (["same", "unsure"].includes(j.was) ? true : undefined) : false }) : x)); return "";
  }
  const back = (from, to) => { if (!from.length) return false; to.push(L); L = from.pop(); memo = null; return true; };
  const value = (id, col) => { const j = judge().get(id); return j.bad[col] || !(col in j.v) ? get(id).t[col] || "" : j.v[col]; };

  // ── 보내기: 줄마다 따로, 한 번에 EACH 개까지. 끊기거나 멈추면 새로 보내지 않고 보낸 것의 답만 기다림 ──
  async function run(tick) {
    const J = judge(), todo = L.filter((x) => J.get(x.id).on), total = todo.length, added = []; let done = 0; busy = true; halt = "";
    const mark = (x, d) => { L = d ? L.map((q) => (q.id === x.id ? Object.assign({ id: q.id, t: q.t }, d) : q)) : L.filter((q) => q.id !== x.id); };
    async function one(x) {
      const j = J.get(x.id), sure = x.want === true && j.kind === "same";   /* 이미 있는 줄을 알고도 넣기로 함 = 다시 묻지 않음 */
      if (o.find && !sure) {
        const f = await o.find(j.v); if (halt) return;
        if (!f.ok) { if (f.net) halt = "net"; else mark(x, { why: f.why, unsure: x.unsure }); return; }
        if (f.hit) { mark(x, { found: f.hit, unsure: x.unsure }); return; }
      }
      const r = await o.send(j.v);
      if (r.ok) { added.push(r.row); mark(x, null); } else if (r.unsure) mark(x, { unsure: true }); else if (!r.net) mark(x, { why: r.why, unsure: x.unsure });
      if (r.net) halt = "net";
    }
    const lane = async () => { while (!halt && todo.length) { const x = todo.shift(); await one(x); tick(++done, total); } };
    await Promise.all(Array.from({ length: EACH }, lane));
    busy = false; past = []; next = []; memo = null; return { added, halt };
  }
  function sum(r) {
    const by = new Map(); let skip = 0;
    const put = (why, id, col) => { const g = by.get(why) || { why, rows: [], cells: [] }; if (!g.rows.includes(id)) g.rows.push(id); g.cells.push([id, col]); by.set(why, g); };
    judge().forEach((j, id) => {
      const x = get(id), k0 = o.need[0];
      if (j.kind === "bad") Object.keys(j.bad).forEach((k) => put(colOf[k].label + " " + j.bad[k], id, k));
      else if (j.kind === "refused" || j.kind === "unsure" || (j.kind === "same" && (x.found || x.unsure))) put(j.say, id, k0);
      else if (j.on && r.halt) put(REST, id, k0); else skip++;
    });
    const groups = [...by.values()]; return { left: new Set(groups.flatMap((g) => g.rows)).size, skip, groups };
  }

  return {
    take, fill, pair, set, pick, value, run, sum, head: headSet, busy: () => busy, stop: () => { if (busy && !halt) halt = "stop"; },
    undo: () => back(past, next), redo: () => back(next, past), fresh: () => { memo = null; },
    lost: () => o.need.filter((k) => !map.includes(k)), rows: () => L.map((x) => x.id), line: (id) => judge().get(id),
    view: () => ({ head, total: L.length, fields: map.map((key, i) => ({ i, name: head ? grid[0][i] : "", first: (grid.slice(head ? 1 : 0).find((r) => r[i]) || [])[i] || "", key, how: how[i] || "" })) }),
    count() { const n = { ok: 0, bad: 0, same: 0, refused: 0, unsure: 0, off: 0, on: 0 }; judge().forEach((j) => { n[j.kind]++; if (j.on) n.on++; }); return n; },
  };
}
